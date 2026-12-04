// Radar: barrido rápido que se lanza cada vez que alguien abre la app.
// Lee el BOE de los días posteriores a la última evaluación y la prensa
// reciente, y propone qué compromisos podrían haber cambiado. No altera el
// estado oficial del observatorio: eso lo hace el motor programado (motor.mjs).
import { boeDelDia, noticias, consultasPrensa, enParalelo } from './fuentes.mjs';
import { crearIndice, cruzar } from './cruce.mjs';

const DIA = 86400000;
const MAX_DIAS_BOE = 10;
const CACHE_MS = 30 * 60 * 1000;
let cache = null; // { clave, hasta, resultado }
const indices = new WeakMap();

export const hoyISO = () => new Date().toISOString().slice(0, 10);

export function plazosVencidos(compromisos, legislatura, hoy = new Date()) {
  const inicio = legislatura?.tomaPosesion ? new Date(legislatura.tomaPosesion) : null;
  return compromisos.filter((c) => c.plazo).map((c) => {
    const limite = c.plazo.fecha ? new Date(c.plazo.fecha) : (inicio && c.plazo.dias ? new Date(+inicio + c.plazo.dias * DIA) : null);
    return limite ? { id: c.id, limite: limite.toISOString().slice(0, 10), vencido: limite < hoy, diasRestantes: Math.ceil((limite - hoy) / DIA) } : null;
  }).filter(Boolean);
}

/** @param {{ compromisos: any[], desde?: string | null, alProgresar?: (p: { fase: string, detalle: string, hechas: number, total: number }) => void, forzar?: boolean }} opciones */
export async function ejecutarRadar({ compromisos, desde, alProgresar = () => {}, forzar = false }) {
  const hoy = new Date();
  // Ventana mínima de tres días para la prensa y máxima de diez para el BOE.
  const inicio = new Date(Math.max(Math.min(+new Date(desde || hoy), +hoy - 2 * DIA), +hoy - MAX_DIAS_BOE * DIA));
  inicio.setUTCHours(0, 0, 0, 0);
  const clave = `${inicio.toISOString().slice(0, 10)}|${hoyISO()}`;
  if (!forzar && cache && cache.clave === clave && Date.now() < cache.hasta) return { ...cache.resultado, desdeCache: true };

  let indice = indices.get(compromisos);
  if (!indice) indices.set(compromisos, (indice = crearIndice(compromisos)));

  const dias = [];
  for (let d = new Date(inicio); d <= hoy; d = new Date(+d + DIA)) dias.push(new Date(d));
  const consultas = consultasPrensa();
  const diasPrensa = Math.min(7, Math.max(1, Math.ceil((hoy - inicio) / DIA)));
  const total = dias.length + consultas.length;
  let hechas = 0;
  const avisar = (fase, detalle) => alProgresar({ fase, detalle, hechas: ++hechas, total });

  const [boe, prensa] = await Promise.all([
    enParalelo(dias.map((d) => async () => { const r = await boeDelDia(d); avisar('boe', d.toISOString().slice(0, 10)); return r; }), 4),
    enParalelo(consultas.map((c) => async () => { const r = await noticias(c.q, diasPrensa); avisar('medios', c.tema || c.q); return r.map((n) => ({ ...n, tema: c.tema })); }), 6),
  ]);

  // Une piezas repetidas (la misma noticia sale en varias consultas).
  const piezas = new Map();
  const titular = (t) => t.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, ' ').trim().slice(0, 90);
  for (const r of [...boe, ...prensa]) if (r.ok) for (const it of r.valor) { const k = it.tipo === 'oficial' ? it.id : titular(it.titulo); if (!piezas.has(k)) piezas.set(k, it); }

  const senales = [];
  for (const it of piezas.values()) {
    const coincidencias = cruzar(indice, it, { tema: it.tema });
    if (coincidencias.length) senales.push({ ...it, coincidencias });
  }
  senales.sort((a, b) => b.coincidencias[0].puntuacion - a.coincidencias[0].puntuacion || b.fecha.localeCompare(a.fecha));

  const resultado = {
    generado: new Date().toISOString(),
    ventana: { desde: inicio.toISOString().slice(0, 10), hasta: hoyISO() },
    fuentes: {
      boe: { dias: dias.length, piezas: boe.filter((r) => r.ok).reduce((s, r) => s + r.valor.length, 0), errores: boe.filter((r) => !r.ok).map((r) => r.error) },
      medios: { consultas: consultas.length, piezas: prensa.filter((r) => r.ok).reduce((s, r) => s + r.valor.length, 0), errores: prensa.filter((r) => !r.ok).map((r) => r.error) },
    },
    analizadas: piezas.size,
    senales: senales.slice(0, 250),
  };
  cache = { clave, hasta: Date.now() + CACHE_MS, resultado };
  return resultado;
}
