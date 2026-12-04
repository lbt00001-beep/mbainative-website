import { type NextRequest } from 'next/server';
import { rateLimit } from '@/lib/security';
import { ejecutarRadar } from '@/lib/compromisos-pp/radar.mjs';
import { compromisos, desdeValido } from '@/lib/compromisos-pp/web';

export const dynamic = 'force-dynamic';

// Radar con progreso en vivo (Server-Sent Events).
export async function GET(request: NextRequest) {
  const desde = desdeValido(request.nextUrl.searchParams.get('desde'));
  const codificador = new TextEncoder();
  const flujo = new ReadableStream({
    async start(controlador) {
      const enviar = (evento: string, datos: unknown) => controlador.enqueue(codificador.encode(`event: ${evento}\ndata: ${JSON.stringify(datos)}\n\n`));
      try {
        rateLimit('compromisos-pp:radar', 120, 60_000);
        const resultado = await ejecutarRadar({ compromisos, desde, alProgresar: (p: unknown) => enviar('progreso', p) });
        enviar('resultado', resultado);
      } catch (error) {
        enviar('fallo', { error: error instanceof Error ? error.message : 'Error' });
      }
      controlador.close();
    },
  });
  return new Response(flujo, {
    headers: { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no' },
  });
}
