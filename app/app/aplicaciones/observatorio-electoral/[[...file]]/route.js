import path from 'node:path';
import {pathToFileURL} from 'node:url';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export const maxDuration=240;
const origin=process.env.ELECTORAL_PUBLIC_ORIGIN||'https://mbainative.com';
let pending;
async function handler(request){
 const packageRoot=path.join(process.cwd(),'vendor/electoral');
 const storageRoot=process.env.ELECTORAL_DATA_DIR;
 if(!storageRoot)return Response.json({error:'El almacenamiento persistente no está configurado.'},{status:503});
 pending??=import(/* webpackIgnore: true */ pathToFileURL(path.join(packageRoot,'deployment/next-handler.mjs')).href).then(({createNextHandler})=>createNextHandler({packageRoot,storageRoot,origin,updateTtl:900000}));
 const response=await (await pending)(request);
 // MBAI website integration 2.0.1: keep the embedded app and its data unchanged.
 if(request.method!=='GET'||!response.headers.get('content-type')?.includes('text/html'))return response;
 const headers=new Headers(response.headers);headers.delete('content-length');
 const html=(await response.text()).replace('</head>','<style data-mbai-integration="2.0.1">@media(max-width:760px){.post-panel .post-switch{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}.post-panel .post-switch button{min-width:0;padding:12px 8px;overflow-wrap:normal}}</style></head>');
 return new Response(html,{status:response.status,headers});
}
export const GET=handler;
export const HEAD=handler;
export const POST=handler;
