// Adaptador del motor de Compromisos PP para las rutas de la web.
import datos from '@/public/compromisos-pp/data/compromisos.json';
import estado from '@/public/compromisos-pp/data/estado.json';

export const compromisos = datos.compromisos;
export const legislatura = estado.legislatura;
export const ultimaEvaluacion = estado.actualizado as string | null;
export const estadoDe = (id: string) =>
  (estado.estados as Record<string, { estado?: string }>)[id]?.estado || 'sin_iniciar';

// Fecha AAAA-MM-DD o ISO; cualquier otra cosa se sustituye por la última evaluación.
export function desdeValido(valor: string | null) {
  return valor && /^\d{4}-\d{2}-\d{2}(T[\d:.]+Z?)?$/.test(valor) ? valor : ultimaEvaluacion || legislatura.elecciones;
}
