// Verificación con IA vía OpenRouter, en dos etapas:
//  1) triaje barato: ¿la pieza trata de verdad del compromiso?
//  2) dictamen: estado del compromiso con justificación y evidencias.
// La búsqueda a fondo añade el complemento web de OpenRouter para un compromiso.
export const ESTADOS = ['sin_iniciar', 'en_marcha', 'parcial', 'cumplido', 'incumplido'];
export const MODELOS = {
  triaje: process.env.MODELO_TRIAJE || 'anthropic/claude-haiku-5.5',
  dictamen: process.env.MODELO_DICTAMEN || 'anthropic/claude-sonnet-5.5',
};

async function llamar({ clave, modelo, sistema, usuario, web = false, maxTokens = 700 }) {
  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${clave}`, 'Content-Type': 'application/json',
      'HTTP-Referer': 'https://mbainative.com/aplicaciones/compromisos-pp', 'X-Title': 'Compromisos PP 2026',
    },
    body: JSON.stringify({
      model: modelo, temperature: 0, max_tokens: maxTokens,
      response_format: { type: 'json_object' },
      ...(web ? { plugins: [{ id: 'web', max_results: 6 }] } : {}),
      messages: [{ role: 'system', content: sistema }, { role: 'user', content: usuario }],
    }),
    signal: AbortSignal.timeout(web ? 90000 : 45000),
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(j?.error?.message || `OpenRouter ${res.status}`);
  const texto = j.choices?.[0]?.message?.content || '{}';
  const anotaciones = j.choices?.[0]?.message?.annotations || [];
  const datos = JSON.parse(texto.slice(texto.indexOf('{'), texto.lastIndexOf('}') + 1));
  return { datos, coste: j.usage?.cost ?? null, citas: anotaciones.filter((a) => a.type === 'url_citation').map((a) => a.url_citation) };
}

const fichaCompromiso = (c) => `Compromiso ${c.id} del programa electoral del PP (elecciones generales del 29-N de 2026):
«${c.titulo}»
Resumen: ${c.resumen}
Cita literal del programa (pág. ${c.pagina}): «${c.cita}»${c.plazo ? `\nPlazo: ${c.plazo.texto}` : ''}`;

const fichaEvidencias = (evs) => evs.map((e, i) =>
  `[${i}] ${e.fecha} · ${e.tipo === 'oficial' ? `BOE (${e.organismo || ''})` : e.fuente} · ${e.titulo}${e.extracto ? ` — ${e.extracto}` : ''}`).join('\n');

const CRITERIOS = `Criterios (sé conservador; ante la duda, no cambies el estado):
- sin_iniciar: solo hay promesas, entrevistas o declaraciones; o el Gobierno aún no está constituido y no hay iniciativa formal.
- en_marcha: hay un paso formal verificable (anteproyecto o proyecto aprobado en Consejo de Ministros, proposición de ley registrada, real decreto en tramitación, convocatoria o plan aprobado).
- parcial: la medida se ha adoptado, pero con un alcance claramente menor que el prometido.
- cumplido: la norma o decisión que materializa el compromiso está publicada en el BOE o en vigor con el contenido prometido.
- incumplido: renuncia o rechazo explícito, voto en contra, medida de efecto contrario, o plazo vencido sin cumplir.
Un titular de prensa solo basta para «en_marcha»; para «cumplido» hace falta una evidencia oficial.
Solo cuentan las acciones del Gobierno presidido por el PP, del Grupo Popular en las Cortes o de las Cortes a su iniciativa.
Lo que haga un Gobierno anterior o en funciones, una comunidad autónoma u otro partido es contexto, no cumplimiento.
Las peticiones de terceros («piden al futuro Gobierno…») y los resúmenes del programa no cambian el estado.`;

export async function triar({ clave, compromiso, evidencias }) {
  const { datos, coste } = await llamar({
    clave, modelo: MODELOS.triaje, maxTokens: 300,
    sistema: 'Eres un documentalista que filtra noticias para un observatorio de cumplimiento de promesas electorales. Respondes solo JSON.',
    usuario: `${fichaCompromiso(compromiso)}

Piezas encontradas:
${fichaEvidencias(evidencias)}

¿Qué piezas tratan específicamente de este compromiso (no solo del mismo tema general)?
Devuelve {"relevantes":[índices]}`,
  });
  return { relevantes: (datos.relevantes || []).filter((i) => Number.isInteger(i) && evidencias[i]), coste };
}

export async function dictaminar({ clave, compromiso, evidencias, estadoActual = 'sin_iniciar', contexto = '', web = false }) {
  const { datos, coste, citas } = await llamar({
    clave, modelo: MODELOS.dictamen, web, maxTokens: 900,
    sistema: 'Eres analista de un observatorio independiente y neutral que evalúa el cumplimiento de compromisos electorales en España. Te basas solo en hechos verificables y citas tus fuentes. Respondes solo JSON.',
    usuario: `${fichaCompromiso(compromiso)}

Estado actual en el observatorio: ${estadoActual}
${contexto}
${evidencias.length ? `Evidencias recogidas por el motor:\n${fichaEvidencias(evidencias)}` : 'No hay evidencias previas recogidas por el motor.'}
${web ? '\nBusca además en la web información reciente y fiable (BOE, Congreso, La Moncloa, medios de referencia) sobre este compromiso.' : ''}

${CRITERIOS}

Devuelve {"estado":"${ESTADOS.join('|')}","confianza":0-1,"justificacion":"máx. 280 caracteres, neutral","evidencias":[índices usados]${web ? ',"fuentes_web":[{"titulo":"","url":"","fecha":"AAAA-MM-DD"}]' : ''}}`,
  });
  if (!ESTADOS.includes(datos.estado)) throw new Error(`Estado no válido: ${datos.estado}`);
  return {
    estado: datos.estado, confianza: Math.max(0, Math.min(1, Number(datos.confianza) || 0)),
    justificacion: String(datos.justificacion || '').slice(0, 400),
    usadas: (datos.evidencias || []).filter((i) => Number.isInteger(i) && evidencias[i]),
    fuentesWeb: [...(datos.fuentes_web || []), ...citas.map((c) => ({ titulo: c.title, url: c.url }))]
      .filter((f) => /^https?:\/\//.test(f.url || '')).slice(0, 8),
    modelo: MODELOS.dictamen, coste,
  };
}

// Reglas de garantía que se aplican siempre, diga lo que diga el modelo.
export function aplicarGarantias(dictamen, evidenciasUsadas) {
  const oficiales = evidenciasUsadas.filter((e) => e.tipo === 'oficial').length;
  const medios = new Set(evidenciasUsadas.filter((e) => e.tipo !== 'oficial').map((e) => e.fuente)).size;
  if (dictamen.confianza < 0.6) return { ...dictamen, aceptado: false, motivo: 'Confianza insuficiente' };
  if (dictamen.estado === 'cumplido' && !oficiales) return { ...dictamen, estado: 'en_marcha', aceptado: true, motivo: 'Sin evidencia oficial: se rebaja a «en marcha»' };
  if (dictamen.estado === 'incumplido' && !oficiales && medios < 2) return { ...dictamen, aceptado: false, motivo: 'Incumplimiento sin dos medios distintos ni fuente oficial' };
  return { ...dictamen, aceptado: true };
}
