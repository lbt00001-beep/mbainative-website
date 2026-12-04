// Fuentes públicas que consulta el motor: el BOE (API de datos abiertos) y los
// medios de comunicación a través de las búsquedas RSS de Google Noticias.
const UA = 'Mozilla/5.0 (compatible; CompromisosPP/1.0; +https://mbainative.com)';
const TIEMPO_MAX = 12000;

async function pedir(url, accept) {
  const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: accept }, signal: AbortSignal.timeout(TIEMPO_MAX) });
  if (!res.ok) throw new Error(`${res.status} en ${new URL(url).host}`);
  return accept.includes('json') ? res.json() : res.text();
}

const aLista = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);
export const yyyymmdd = (d) => d.toISOString().slice(0, 10).replaceAll('-', '');

// Secciones del BOE donde aparecen las decisiones de Gobierno y Cortes.
const SECCIONES_BOE = new Set(['1', '3']);
// Solo Cortes, Jefatura del Estado y ministerios: lo autonómico, local o
// universitario no materializa compromisos del Gobierno de España.
const AJENOS_BOE = /COMUNIDAD|COMUNITAT|ILLES|PRINCIPADO|REGI[OÓ]N|JUNTA|XUNTA|GENERALITAT|GOBIERNO VASCO|CIUDAD DE|UNIVERSIDAD|ADMINISTRACI[OÓ]N LOCAL|BANCO DE ESPA|CONSEJO GENERAL DEL PODER JUDICIAL|TRIBUNAL/;

export async function boeDelDia(fecha) {
  const id = yyyymmdd(fecha);
  let json;
  try { json = await pedir(`https://www.boe.es/datosabiertos/api/boe/sumario/${id}`, 'application/json'); }
  catch (e) { if (String(e.message).startsWith('404')) return []; throw e; } // sin BOE ese día
  const items = [];
  for (const diario of aLista(json?.data?.sumario?.diario)) {
    for (const sec of aLista(diario.seccion)) {
      if (!SECCIONES_BOE.has(sec.codigo)) continue;
      for (const dep of aLista(sec.departamento)) {
        if (AJENOS_BOE.test(dep.nombre || '')) continue;
        const epigrafes = aLista(dep.epigrafe);
        const sueltos = aLista(dep.item).map((item) => ({ nombre: '', item }));
        for (const ep of [...epigrafes, ...sueltos]) {
          for (const it of aLista(ep.item)) {
            items.push({
              tipo: 'oficial', fuente: 'BOE', organismo: dep.nombre, seccion: sec.nombre,
              titulo: it.titulo, extracto: ep.nombre || '', url: it.url_html,
              fecha: `${id.slice(0, 4)}-${id.slice(4, 6)}-${id.slice(6)}`, id: it.identificador,
            });
          }
        }
      }
    }
  }
  return items;
}

const entidades = (s) => s.replace(/<!\[CDATA\[|\]\]>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
const etiqueta = (xml, tag) => { const m = xml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`)); return m ? entidades(m[1]).trim() : ''; };

export async function noticias(consulta, dias = 3) {
  const q = encodeURIComponent(`${consulta} when:${Math.max(1, dias)}d`);
  const xml = await pedir(`https://news.google.com/rss/search?q=${q}&hl=es&gl=ES&ceid=ES:es`, 'application/rss+xml');
  return (xml.match(/<item>[\s\S]*?<\/item>/g) || []).map((it) => {
    const medio = etiqueta(it, 'source');
    const titulo = etiqueta(it, 'title').replace(new RegExp(`\\s+-\\s+${medio.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`), '');
    return {
      tipo: 'medio', fuente: medio || 'Medio', titulo, extracto: '',
      url: etiqueta(it, 'link'), fecha: new Date(etiqueta(it, 'pubDate')).toISOString().slice(0, 10),
      id: etiqueta(it, 'guid') || etiqueta(it, 'link'),
    };
  });
}

// Consultas de prensa: una general de acción de Gobierno y una por materia.
// El ancla política reduce el ruido de noticias que no tratan de compromisos.
const ANCLA = '(Feijóo OR Gobierno OR "Consejo de Ministros" OR Congreso OR PP)';
export const CONSULTAS_MATERIA = {
  vivienda: 'vivienda OR alquiler OR okupación', empleo: 'empleo OR autónomos OR "salario mínimo"',
  economia: 'pymes OR burocracia OR "gasto público" OR déficit', impuestos: 'IRPF OR IVA OR impuestos OR "rebaja fiscal"',
  pensiones: 'pensiones OR "Seguridad Social"', sanidad: 'sanidad OR "listas de espera" OR médicos',
  educacion: 'educación OR FP OR universidad OR becas', familia: 'natalidad OR conciliación OR dependencia',
  'proteccion-social': '"Ingreso Mínimo Vital" OR pobreza OR discapacidad', igualdad: '"violencia de género" OR igualdad OR aborto',
  inmigracion: 'inmigración OR fronteras OR regularización OR asilo', 'seguridad-justicia': 'Policía OR "Guardia Civil" OR "Código Penal" OR justicia',
  instituciones: 'RTVE OR "Tribunal Constitucional" OR CGPJ OR "Fiscalía" OR corrupción', territorial: '"financiación autonómica" OR Cataluña OR amnistía OR comunidades',
  energia: 'nuclear OR "factura eléctrica" OR energía', 'clima-medio-ambiente': 'agua OR trasvase OR incendios OR "medio ambiente"',
  rural: 'agricultores OR PAC OR pesca OR "mundo rural"', transporte: 'Renfe OR AVE OR "corredor mediterráneo" OR infraestructuras',
  'ciencia-digital': '"inteligencia artificial" OR ciencia OR I+D', 'cultura-deporte': 'cultura OR deporte OR patrimonio',
  'exterior-defensa': 'Defensa OR OTAN OR "política exterior" OR Marruecos',
};
export const CONSULTAS_GENERALES = [
  '"Consejo de Ministros" aprueba', 'Feijóo anuncia OR promete OR renuncia', 'Gobierno Feijóo "real decreto"',
  'PP "proposición de ley" Congreso', 'Feijóo investidura OR "primeros 100 días"',
];
export const consultasPrensa = () => [
  ...CONSULTAS_GENERALES.map((q) => ({ tema: null, q })),
  ...Object.entries(CONSULTAS_MATERIA).map(([tema, q]) => ({ tema, q: `${ANCLA} (${q})` })),
];

// Ejecuta tareas con concurrencia limitada y sin romper por un fallo aislado.
export async function enParalelo(tareas, limite = 6, alProgresar = () => {}) {
  const resultados = new Array(tareas.length);
  let siguiente = 0, hechas = 0;
  const trabajador = async () => {
    while (siguiente < tareas.length) {
      const i = siguiente++;
      try { resultados[i] = { ok: true, valor: await tareas[i]() }; }
      catch (e) { resultados[i] = { ok: false, error: e.message }; }
      alProgresar(++hechas, tareas.length);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limite, tareas.length) }, trabajador));
  return resultados;
}
