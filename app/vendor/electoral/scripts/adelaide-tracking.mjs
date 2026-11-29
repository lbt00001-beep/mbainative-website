import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {withCatalogLock,commitCatalog,atomicWrite} from './catalog-store.mjs';
import {validateCatalog} from '../assets/polling.mjs';
import {estimateForDate} from '../assets/freshness.mjs';

// Reviewed public secondary transcriptions, 29/11/2026. Not a live original reader.
// Fieldwork/sample and all eight values agree with the Wikipedia row linked to
// each exact original; Vote-Scope independently displays the six national values.
// Agora also corroborates Friday's eight values and the joint FA category.
const wiki='https://en.wikipedia.org/wiki/Opinion_polling_for_the_2026_Spanish_general_election';
const scope='https://vote-scope.com/es/spain/';
export const ADELAIDE_WAVES=[
 {id:'gesop-20261126',publishedAt:'2026-11-27',fieldworkStart:'2026-11-24',fieldworkEnd:'2026-11-26',sample:900,values:{pp:33,psoe:28,vox:16.4,sumar:8,podemos:.7,salf:1.8,erc:2.7,junts:1},url:'https://www.moncloa.com/2026/11/28/sondeo-australiano-vox-pp-29n-3476404/',originalUrl:'https://encuestas.adelaidereview.com.au/cuarto-sondeo-elecciones-generales-espana-2026-29n-przj-Z3c7H2d.html',secondaryUrls:[wiki,scope,'https://agora.vedratic.com/es/polls/all/']},
 {id:'gesop-20261127',publishedAt:'2026-11-28',fieldworkStart:'2026-11-25',fieldworkEnd:'2026-11-27',sample:900,values:{pp:32.1,psoe:27.8,vox:16.6,sumar:8.7,podemos:.7,salf:1.6,erc:2.9,junts:1.1},url:'https://www.libertaddigital.com/espana/2026-11-28/ultimo-sondeo-australiano-bajan-pp-y-psoe-mientras-suben-vox-y-frente-amplio-7499005/',originalUrl:'https://encuestas.adelaidereview.com.au/quinto-sondeo-elecciones-generales-espana-2026-29n-przj-7mQ4d9W.html',secondaryUrls:[wiki,scope]}
];
export function mergeAdelaide(catalog,{today,review}={}){
 const added=[];
 for(const wave of ADELAIDE_WAVES){
  if(wave.publishedAt>today||(Date.parse(today)-Date.parse(wave.fieldworkEnd))/86400000>60)continue;
  const previous=catalog.polls.find(p=>p.id===wave.id||p.institute==='GESOP'&&p.fieldworkEnd===wave.fieldworkEnd);
  if(previous){if(Object.entries(wave.values).some(([id,v])=>previous.values[id]!==v))throw Error('Conflicto con una entrega GESOP ya conservada: '+wave.id);continue;}
  const poll={...structuredClone(wave),institute:'GESOP',verified:true,measure:'voteEstimate',denominator:'unspecified',sourceType:'secondary',sourceLabel:'Contraste secundario',retrievedAt:'2026-11-29',reviewedAt:'2026-11-29',note:'Tracking GESOP / The Adelaide Review. Transcripción secundaria contrastada el 29/11/2026: fechas, muestra y ocho cifras en Wikipedia enlazada al original; seis cifras y muestra en Vote-Scope; prensa para los principales. Original no leído íntegramente: HTTP406 o redirección a El Periódico. La fecha publicada es la del sondeo, no la de la noticia secundaria. Muestra de 900 de la ventana móvil; no se sustituye por las 3.000 acumuladas del seguimiento. Frente Amplio se armoniza con Sumar, sin añadir otra vez Compromís; desglose territorial no verificado. No se inventan valores ausentes. Denominador no contrastado en original: reducción de peso. Una sola ola por GESOP en la media.',methodology:{mode:'telephone',recruitment:'unknown',quotas:'unknown',weighting:'unknown',sourceUrl:'https://www.elperiodico.com/es/politica/20261128/encuesta-prohibida-elecciones-generales-espana-136676282',evidence:['El editor describe entrevistas telefónicas diarias; la ficha íntegra del original no se ha recuperado.']},extraction:{adapter:'adelaide-reviewed-20261129',checkedAt:'2026-11-29',sha256:review?.wikiSha256||null,fragments:{values:'Fila GESOP/The Adelaide Review, campo '+wave.fieldworkStart+' a '+wave.fieldworkEnd,sourceAccess:'Original bloqueado/redirigido; contraste secundario explícito.',review:review||{}}}};
  catalog.polls.push(poll);catalog.asOf=wave.publishedAt>catalog.asOf?wave.publishedAt:catalog.asOf;added.push(poll);
 }
 validateCatalog(catalog);return added;
}
export async function updateAdelaide({root,today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid'}).format(new Date())}={}){
 return withCatalogLock(root,async()=>{
  const file=path.join(root,'data/polls.json'),original=await readFile(file,'utf8'),catalog=JSON.parse(original),official=JSON.parse(await readFile(path.join(root,'data/official-2023.json'),'utf8'));
  const review=JSON.parse(await readFile(new URL('./adelaide-review.json',import.meta.url),'utf8'));
  const before=estimateForDate(catalog,official,today),added=mergeAdelaide(catalog,{today,review}),after=estimateForDate(catalog,official,today);
  const report={checkedAt:new Date().toISOString(),sources:[{name:'GESOP / Adelaide · contraste secundario revisado 29/11',url:scope,status:'ok'}],processed:ADELAIDE_WAVES.filter(p=>p.publishedAt<=today).map(p=>({url:p.url,institute:'GESOP',status:added.some(a=>a.id===p.id)?'incorporated':'known',verification:'partial',reason:'Revisión secundaria conservada del 29/11; no se afirma acceso al original.'})),candidates:[],incorporated:added.map(p=>({id:p.id,url:p.url,institute:'GESOP',measure:'voteEstimate'})),microdata:[],metadataUpdates:[],note:'Actualización dirigida a las entregas GESOP / Adelaide del 27 y 28 de noviembre. No consulta otras casas ni modifica los microdatos. Original inaccesible o redirigido: se conserva la revisión secundaria, con fuentes y huellas. No es un lector automático de futuras entregas.',summary:{newPolls:added.length,newCis:0,newCisComparisons:0,newMicrodata:0,known:2-added.length,partiallyVerified:2,activePolls:after.selected.length,lastPublication:after.lastPublication,lastFieldwork:after.lastFieldwork,calculatedAt:today,expired:after.expired},estimateChange:{calculatedAt:today,before:before.values,after:after.values,changed:JSON.stringify(before.values)!==JSON.stringify(after.values),note:'Mismo día y método. La última ola sustituye a la anterior de GESOP; no se suman como casas independientes.'}};
  if(added.length)await commitCatalog(root,original,catalog);
  await atomicWrite(path.join(root,'data/update-status.json'),JSON.stringify(report,null,2)+'\n');
  return {catalog,report};
 });
}
