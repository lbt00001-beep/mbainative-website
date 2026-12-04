import { type NextRequest } from 'next/server';
import { jsonError, rateLimit } from '@/lib/security';
import { ejecutarRadar } from '@/lib/compromisos-pp/radar.mjs';
import { compromisos, desdeValido } from '@/lib/compromisos-pp/web';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    rateLimit('compromisos-pp:radar', 120, 60_000);
    const desde = desdeValido(request.nextUrl.searchParams.get('desde'));
    return Response.json(await ejecutarRadar({ compromisos, desde }), { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return jsonError(error);
  }
}
