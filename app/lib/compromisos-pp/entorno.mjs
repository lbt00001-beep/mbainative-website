// Carga .env sin dependencias; las variables ya definidas tienen prioridad.
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

export async function cargarEntorno(raiz) {
  let texto = '';
  try { texto = await readFile(join(raiz, '.env'), 'utf8'); } catch { return; }
  for (const linea of texto.split(/\r?\n/)) {
    const m = linea.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}
