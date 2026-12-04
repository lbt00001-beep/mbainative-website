// Cruce léxico entre noticias o disposiciones y los 705 compromisos.
// Ponderación tipo TF-IDF sobre raíces de seis letras: rápido, sin
// dependencias y suficiente para proponer candidatos que luego verifica la IA.
const VACIAS = new Set(`a al algo ante antes asi aun bajo cada como con contra cual cuando de del desde donde dos e el ella ellas ellos en entre era es esa ese eso esta este esto estos estas fue ha han hasta hay la las le les lo los mas me mi mientras mismo muy ni no nos o otra otro otros para pero poco por porque que quien se sea segun ser si sin sino sobre solo su sus tambien tan tanto te tiene todo todos tras un una uno unos unas y ya
gobierno gobiernos espana espanol espanola espanoles nacional estado publico publica publicos ley leyes plan planes medida medidas nuevo nueva nuevos nuevas mayor mejor mejorar garantizar impulsar promover reforzar crear aprobar establecer favorecer fomentar desarrollar asegurar
pp partido popular feijoo psoe sanchez vox ministro ministra ministerio consejo ministros congreso senado real decreto orden resolucion anuncio anuncia dice afirma segun tras sera seran podra todas toda millones euros ano anos dia dias primer primera`.split(/\s+/));

const normal = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
export const raices = (texto) => {
  const out = [];
  for (const w of normal(texto || '').split(/[^a-z0-9ñ]+/)) {
    if (w.length < 4 || VACIAS.has(w) || /^\d+$/.test(w)) continue;
    out.push(w.slice(0, 6));
  }
  return out;
};

// Verbos que indican el sentido de la noticia respecto al compromiso.
const AVANCE = /\b(aprueba|aprobad[oa]|aprobó|entra en vigor|publica|deroga|derogad[oa]|elimina|suprime|registra|presenta|activa|pone en marcha|firma|convalida|bajará|rebaja)\b/i;
const RETROCESO = /\b(renuncia|descarta|aparca|aplaza|retrasa|rechaza|tumba|congela|incumpl|da marcha atrás|olvida|frena|no habrá|no aplicará)\b/i;
export const sentido = (t) => (RETROCESO.test(t) ? 'retroceso' : AVANCE.test(t) ? 'avance' : 'mencion');

export function crearIndice(compromisos) {
  const df = new Map();
  const docs = compromisos.map((c) => {
    const tf = new Map();
    for (const r of raices(c.titulo)) tf.set(r, (tf.get(r) || 0) + 2);
    for (const r of raices(c.resumen)) tf.set(r, (tf.get(r) || 0) + 1);
    for (const r of tf.keys()) df.set(r, (df.get(r) || 0) + 1);
    return { c, tf };
  });
  const N = compromisos.length;
  const idf = (r) => Math.log(1 + N / (df.get(r) || N));
  for (const d of docs) d.masa = Math.sqrt([...d.tf].reduce((s, [r, n]) => s + (n * idf(r)) ** 2, 0)) || 1;
  const porRaiz = new Map();
  docs.forEach((d, i) => { for (const r of d.tf.keys()) (porRaiz.get(r) || porRaiz.set(r, []).get(r)).push(i); });
  return { docs, idf, porRaiz };
}

// Devuelve los compromisos con los que una pieza informativa guarda relación.
export function cruzar(indice, item, { tema = null, maximo = 3, umbral = 0.6 } = {}) {
  const texto = `${item.titulo} ${item.extracto || ''}`;
  const propias = [...new Set(raices(texto))];
  const acumulado = new Map();
  for (const r of propias) {
    // Términos demasiado comunes (más de 40 compromisos) no discriminan.
    const lista = indice.porRaiz.get(r);
    if (!lista || lista.length > 40) continue;
    for (const i of lista) {
      const a = acumulado.get(i) || { peso: 0, comunes: [] };
      a.peso += indice.docs[i].tf.get(r) * indice.idf(r);
      a.comunes.push(r);
      acumulado.set(i, a);
    }
  }
  const sentidoTxt = sentido(texto);
  return [...acumulado].map(([i, a]) => {
    const d = indice.docs[i];
    let puntuacion = a.peso / d.masa;
    if (tema && d.c.tema === tema) puntuacion *= 1.25;
    if (item.tipo === 'oficial') puntuacion *= 1.1;
    return { id: d.c.id, puntuacion: +puntuacion.toFixed(3), comunes: a.comunes, sentido: sentidoTxt };
  })
    .filter((m) => m.comunes.length >= 2 && m.puntuacion >= umbral)
    .sort((x, y) => y.puntuacion - x.puntuacion)
    .slice(0, maximo)
    .map((m) => ({ ...m, relevancia: m.puntuacion >= 1.3 ? 'alta' : m.puntuacion >= 0.9 ? 'media' : 'baja' }));
}
