import { type NextRequest } from 'next/server';
import { checkOrigin, readJson, userApiKey, RequestError, rateLimit, fingerprint, jsonError } from '@/lib/security';
import { dictaminar } from '@/lib/compromisos-pp/verificador.mjs';
import { compromisos, legislatura, estadoDe } from '@/lib/compromisos-pp/web';

// Verificación a fondo de un compromiso con la clave de OpenRouter del visitante.
// El resultado se devuelve al navegador y no modifica el estado publicado.
export async function POST(request: NextRequest) {
  try {
    checkOrigin(request);
    const apiKey = userApiKey(request.headers.get('x-openrouter-key'));
    const body = await readJson(request);
    const compromiso = compromisos.find((c) => c.id === body.id);
    if (!compromiso) throw new RequestError('Compromiso no encontrado.', 404);
    rateLimit('compromisos-pp:verificar:' + fingerprint(apiKey), 20, 3_600_000);
    rateLimit('compromisos-pp:verificar:global', 60, 60_000);
    const texto = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '');
    const evidencias = (Array.isArray(body.evidencias) ? body.evidencias : []).slice(0, 6).map((e: Record<string, unknown>) => ({
      tipo: e?.tipo === 'oficial' ? 'oficial' : 'medio', fuente: texto(e?.fuente, 80), titulo: texto(e?.titulo, 300),
      fecha: texto(e?.fecha, 10), organismo: texto(e?.organismo, 120),
    }));
    const resultado = await dictaminar({
      clave: apiKey, compromiso, web: true, evidencias, estadoActual: estadoDe(compromiso.id),
      contexto: `Fecha de hoy: ${new Date().toISOString().slice(0, 10)}. Elecciones: ${legislatura.elecciones}; investidura: ${legislatura.investidura || 'pendiente'}; toma de posesión: ${legislatura.tomaPosesion || 'pendiente'}.`,
    });
    return Response.json(resultado, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    if (error instanceof Error && !(error instanceof RequestError)) return jsonError(new RequestError(`No se pudo verificar: ${error.message}`, 502));
    return jsonError(error);
  }
}
