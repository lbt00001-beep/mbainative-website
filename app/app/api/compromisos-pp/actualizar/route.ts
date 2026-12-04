import { checkOrigin, rateLimit, jsonError, RequestError } from '@/lib/security';

// Botón «Actualizar»: lanza el workflow del motor con IA (GitHub Actions) si la
// última ejecución, programada o pedida, es más antigua que la espera mínima.
// Requiere COMPROMISOS_PP_GITHUB_TOKEN (token de grano fino con Actions: lectura y escritura).
export const dynamic = 'force-dynamic';

const REPO = process.env.COMPROMISOS_PP_REPO || 'lbt00001-beep/mbainative-website';
const WORKFLOW = 'compromisos-pp.yml';
const ESPERA_MS = Number(process.env.COMPROMISOS_PP_ESPERA_HORAS || 6) * 3_600_000;
let solicitadaEn = 0;
let cache: { hasta: number; valor: Situacion } | null = null;

type Situacion = { disponible: boolean; enCurso: boolean; ultima: string | null; resultado: 'ok' | 'fallo' | null; disponibleDesde: string | null };

async function github(ruta: string, init: RequestInit = {}) {
  const token = process.env.COMPROMISOS_PP_GITHUB_TOKEN;
  if (!token) return null;
  const r = await fetch(`https://api.github.com/repos/${REPO}/actions/workflows/${WORKFLOW}${ruta}`, {
    ...init, cache: 'no-store', signal: AbortSignal.timeout(10_000),
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...init.headers },
  });
  if (!r.ok) throw new RequestError('No se pudo consultar el motor de verificación.', 502);
  return r;
}

async function situacion(): Promise<Situacion> {
  if (cache && cache.hasta > Date.now()) return cache.valor;
  const r = await github('/runs?per_page=1');
  if (!r) return { disponible: false, enCurso: false, ultima: null, resultado: null, disponibleDesde: null };
  const run = (await r.json()).workflow_runs?.[0];
  const inicio = Math.max(run ? +new Date(run.created_at) : 0, solicitadaEn);
  const desde = inicio + ESPERA_MS;
  const valor: Situacion = {
    disponible: true,
    enCurso: (!!run && run.status !== 'completed') || Date.now() - solicitadaEn < 120_000,
    ultima: inicio ? new Date(inicio).toISOString() : null,
    resultado: run?.status === 'completed' ? (run.conclusion === 'success' ? 'ok' : 'fallo') : null,
    disponibleDesde: desde > Date.now() ? new Date(desde).toISOString() : null,
  };
  cache = { hasta: Date.now() + 15_000, valor };
  return valor;
}

export async function GET() {
  try {
    rateLimit('compromisos-pp:actualizar:consulta', 240, 60_000);
    return Response.json(await situacion(), { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    checkOrigin(request);
    rateLimit('compromisos-pp:actualizar:solicitud', 10, 60_000);
    const s = await situacion();
    const responder = (cuerpo: Record<string, unknown>, status = 200) => Response.json(cuerpo, { status, headers: { 'Cache-Control': 'no-store' } });
    if (!s.disponible) return responder({ estado: 'no_disponible', mensaje: 'La evaluación con IA bajo demanda no está activada.' });
    if (s.enCurso) return responder({ estado: 'en_curso', mensaje: 'Ya hay una evaluación en curso.' });
    if (s.disponibleDesde) return responder({ estado: 'reciente', mensaje: 'La última evaluación es reciente.', disponibleDesde: s.disponibleDesde });
    solicitadaEn = Date.now(); cache = null;
    await github('/dispatches', { method: 'POST', body: JSON.stringify({ ref: 'master' }), headers: { 'Content-Type': 'application/json' } })
      .catch((error) => { solicitadaEn = 0; throw error; });
    return responder({ estado: 'solicitada', mensaje: 'Evaluación con IA en marcha.' }, 202);
  } catch (error) {
    return jsonError(error);
  }
}
