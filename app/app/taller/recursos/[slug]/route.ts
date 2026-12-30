import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {findItem} from '@/lib/taller';

export const dynamic='force-dynamic';
const policy="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; font-src data:; connect-src 'none'; frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; sandbox allow-scripts allow-downloads allow-popups allow-popups-to-escape-sandbox";
export async function GET(_request:Request,{params}:{params:Promise<{slug:string}>}){
  const item=findItem((await params).slug);
  if(!item?.resource || !/^[a-z0-9-]+\.html$/.test(item.resource))return new Response('Recurso no encontrado',{status:404});
  try {
    const html=await readFile(path.join(process.cwd(),'taller-content',item.resource),'utf8');
    return new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':policy,'X-Content-Type-Options':'nosniff','Cache-Control':'public, max-age=0, must-revalidate','Referrer-Policy':'no-referrer'}});
  } catch {return new Response('Recurso no disponible',{status:404});}
}
