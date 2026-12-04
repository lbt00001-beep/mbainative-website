import { checkOrigin, rateLimit, jsonError } from '@/lib/security';
import { ultimaEvaluacion } from '@/lib/compromisos-pp/web';

// Botón «Actualizar»: anota una petición de evaluación con IA. El workflow
// compromisos-pp.yml consulta esta ruta cada 30 minutos y, si hay petición, ejecuta
// el motor; al publicarse el nuevo estado la web se redespliega y la petición se borra.
// Solo se aceptan peticiones si la última evaluación es más antigua que la espera mínima.
export const dynamic = 'force-dynamic';

const ESPERA_MS = Number(process.env.COMPROMISOS_PP_ESPERA_HORAS || 6) * 3_600_000;
const CADUCIDAD_MS = 3 * 3_600_000;
let pedidaEn = 0;

function situacion() {
  const ahora = Date.now();
  if (pedidaEn && ahora - pedidaEn > CADUCIDAD_MS) pedidaEn = 0;
  const desde = (ultimaEvaluacion ? +new Date(ultimaEvaluacion) : 0) + ESPERA_MS;
  return {
    disponible: true, pendiente: !!pedidaEn, enCurso: !!pedidaEn, ultima: ultimaEvaluacion, resultado: null,
    disponibleDesde: desde > ahora ? new Date(desde).toISOString() : null,
  };
}
const responder = (cuerpo: Record<string, unknown>, status = 200) => Response.json(cuerpo, { status, headers: { 'Cache-Control': 'no-store' } });

export async function GET() {
  try {
    rateLimit('compromisos-pp:actualizar:consulta', 240, 60_000);
    return responder(situacion());
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    checkOrigin(request);
    rateLimit('compromisos-pp:actualizar:solicitud', 10, 60_000);
    const s = situacion();
    if (s.pendiente) return responder({ estado: 'en_curso', mensaje: 'Ya hay una evaluación pedida.' });
    if (s.disponibleDesde) return responder({ estado: 'reciente', mensaje: 'La última evaluación es reciente.', disponibleDesde: s.disponibleDesde });
    pedidaEn = Date.now();
    return responder({ estado: 'solicitada', mensaje: 'Evaluación con IA pedida.' }, 202);
  } catch (error) {
    return jsonError(error);
  }
}
