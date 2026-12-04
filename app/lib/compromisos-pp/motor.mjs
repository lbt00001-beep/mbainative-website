// Motor programado: evalúa con IA las señales del radar y actualiza el estado
// oficial del observatorio (estado.json), el historial y las últimas señales.
// Uso: node engine/motor.mjs [--sin-ia] [--max N] [--desde AAAA-MM-DD]
import { readFile, writeFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ejecutarRadar, plazosVencidos, hoyISO } from './radar.mjs';
import { triar, dictaminar, aplicarGarantias, MODELOS } from './verificador.mjs';
import { cargarEntorno } from './entorno.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DATA = process.env.DATOS_DIR || join(ROOT, 'public', 'data');
await cargarEntorno(ROOT);

const args = process.argv.slice(2);
const opcion = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const SIN_IA = args.includes('--sin-ia') || !process.env.OPENROUTER_API_KEY;
const MAX_DICTAMENES = Number(opcion('--max') || process.env.MAX_DICTAMENES || 40);
const clave = process.env.OPENROUTER_API_KEY;

const leer = async (f) => JSON.parse(await readFile(join(DATA, f), 'utf8'));
const { compromisos } = await leer('compromisos.json');
const estado = await leer('estado.json');
const historial = await leer('historial.json');
// Evidencias ya evaluadas por compromiso: una actualización pedida antes de tiempo no vuelve a pagar por ellas.
const revisadas = await leer('revisadas.json').catch(() => ({}));
const porId = Object.fromEntries(compromisos.map((c) => [c.id, c]));

const desde = opcion('--desde') || estado.actualizado?.slice(0, 10) || estado.legislatura.elecciones;
console.log(`Radar desde ${desde}…`);
const radar = await ejecutarRadar({ compromisos, desde, forzar: true });
console.log(`  ${radar.analizadas} piezas analizadas, ${radar.senales.length} señales.`);

// Agrupa evidencias por compromiso; solo pasan a la IA las de relevancia media o alta.
const candidatos = new Map();
for (const s of radar.senales) {
  for (const m of s.coincidencias) {
    if (m.relevancia === 'baja') continue;
    const evidencia = { tipo: s.tipo, fuente: s.fuente, organismo: s.organismo, titulo: s.titulo, extracto: s.extracto, url: s.url, fecha: s.fecha, sentido: m.sentido };
    const lista = candidatos.get(m.id) || [];
    if (lista.length < 6) lista.push(evidencia);
    candidatos.set(m.id, lista);
  }
}
const prioridad = (evs) => evs.filter((e) => e.tipo === 'oficial').length * 3 + evs.filter((e) => e.sentido !== 'mencion').length * 2 + evs.length;
const nuevas = ([id, evs]) => evs.some((e) => !revisadas[id]?.includes(e.url));
const cola = [...candidatos].filter(nuevas).sort((a, b) => prioridad(b[1]) - prioridad(a[1])).slice(0, MAX_DICTAMENES);

const L = estado.legislatura;
const contexto = `Situación institucional a ${hoyISO()}: elecciones el ${L.elecciones}; investidura: ${L.investidura || 'pendiente'}; toma de posesión del Gobierno: ${L.tomaPosesion || 'pendiente'}.`;
const cambios = [];
let costeTotal = 0;

if (SIN_IA) {
  console.log('Sin clave de OpenRouter: se guardan las señales sin dictaminar.');
} else {
  for (const [id, evidencias] of cola) {
    const c = porId[id];
    const actual = estado.estados[id]?.estado || 'sin_iniciar';
    try {
      const t = await triar({ clave, compromiso: c, evidencias });
      costeTotal += t.coste || 0;
      const marcar = () => { revisadas[id] = [...new Set([...evidencias.map((e) => e.url), ...(revisadas[id] || [])])].slice(0, 40); };
      if (!t.relevantes.length) { marcar(); continue; }
      const relevantes = t.relevantes.map((i) => evidencias[i]);
      const d = await dictaminar({ clave, compromiso: c, evidencias: relevantes, estadoActual: actual, contexto });
      costeTotal += d.coste || 0;
      marcar();
      const usadas = d.usadas.map((i) => relevantes[i]);
      const g = aplicarGarantias(d, usadas);
      if (!g.aceptado) { console.log(`  ${id}: descartado (${g.motivo}).`); continue; }
      const previo = estado.estados[id] || { evidencias: [] };
      const evidenciasNuevas = usadas.filter((e) => !previo.evidencias.some((p) => p.url === e.url));
      estado.estados[id] = {
        estado: g.estado, confianza: g.confianza, justificacion: g.justificacion, motivo: g.motivo || null,
        actualizado: new Date().toISOString(), modelo: g.modelo,
        evidencias: [...evidenciasNuevas, ...previo.evidencias].slice(0, 12),
      };
      if (g.estado !== actual) { cambios.push({ id, de: actual, a: g.estado }); console.log(`  ${id}: ${actual} → ${g.estado}`); }
    } catch (e) {
      console.warn(`  ${id}: error de IA (${e.message}).`);
    }
  }
}

// Plazos vencidos sin cumplir: se marcan como incumplidos (reversible si después se cumple).
for (const p of plazosVencidos(compromisos, L)) {
  const actual = estado.estados[p.id]?.estado || 'sin_iniciar';
  if (p.vencido && ['sin_iniciar', 'en_marcha'].includes(actual)) {
    estado.estados[p.id] = { ...(estado.estados[p.id] || { evidencias: [] }), estado: 'incumplido', confianza: 1,
      justificacion: `Venció el plazo comprometido (${porId[p.id].plazo.texto}, ${p.limite}) sin haberse cumplido.`, actualizado: new Date().toISOString(), modelo: 'regla de plazo' };
    cambios.push({ id: p.id, de: actual, a: 'incumplido' });
  }
}

const conteo = { sin_iniciar: 0, en_marcha: 0, parcial: 0, cumplido: 0, incumplido: 0 };
for (const c of compromisos) conteo[estado.estados[c.id]?.estado || 'sin_iniciar']++;
estado.actualizado = new Date().toISOString();
estado.motor = { modo: SIN_IA ? 'señales sin IA' : 'IA', modelos: SIN_IA ? null : MODELOS, dictaminados: SIN_IA ? 0 : cola.length, costeUSD: +costeTotal.toFixed(4), ventana: radar.ventana, fuentes: radar.fuentes };
const hoy = hoyISO();
const previo = historial.findLast((h) => h.fecha === hoy);
const entrada = { fecha: hoy, conteo, cambios: [...(previo?.cambios || []), ...cambios] };
if (previo) Object.assign(previo, entrada); else historial.push(entrada);

await writeFile(join(DATA, 'estado.json'), JSON.stringify(estado, null, 1));
await writeFile(join(DATA, 'historial.json'), JSON.stringify(historial, null, 1));
await writeFile(join(DATA, 'senales.json'), JSON.stringify(radar));
if (!SIN_IA) await writeFile(join(DATA, 'revisadas.json'), JSON.stringify(revisadas));
console.log(`Hecho: ${cambios.length} cambios de estado, coste ${costeTotal.toFixed(4)} USD.`, conteo);
