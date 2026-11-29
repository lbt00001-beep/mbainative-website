import {readFile,mkdir} from 'node:fs/promises';
import path from 'node:path';
import {atomicWrite} from './catalog-store.mjs';

export const LIVE_ELECTION='congreso-2026-11';
export const LIVE_START=Date.parse('2026-11-29T20:00:00Z'); // 21:00 Europe/Madrid
export const LIVE_THRESHOLD=20;
const MANIFEST='https://api.generales29n.com/v1/'+LIVE_ELECTION+'/manifest.json';
const OFFICIAL='https://resultados.29neleccionesgenerales.com/';
const number=(v,min=0,max=100)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
const integer=(v,max=100000000)=>Number.isInteger(v)&&v>=0&&v<=max;
const stamp=v=>typeof v==='string'&&/Z$|[+-]\d\d:\d\d$/.test(v)&&Number.isFinite(Date.parse(v));
const text=(v,max=160)=>typeof v==='string'&&v.trim()&&v.length<=max&&!/[\u0000-\u001f]/.test(v);
const attribution={label:'Fuente: Ministerio del Interior · Datos normalizados: Elecciones Generales 29N (Color Vivo)',providerUrl:'https://generales29n.com/',companyUrl:'https://colorvivo.com/',promotionUrl:'https://noticias.madrid/',officialUrl:OFFICIAL};
function base(now){return {schemaVersion:1,election:LIVE_ELECTION,threshold:LIVE_THRESHOLD,countedBasis:'tables',countedPct:null,updatedAt:null,checkedAt:new Date(now).toISOString(),sourceUrl:OFFICIAL,rows:[],stale:false,refreshSeconds:15};}
export function validateManifest(m,now){
 if(!m||m.election!==LIVE_ELECTION||m.official!==true||!integer(m.seq)||!['pre','turnout','results','provisional_final','final'].includes(m.phase)||typeof m.embargo!=='boolean'||typeof m.stale!=='boolean'||!stamp(m.generated_at)||Date.parse(m.generated_at)>now+120000)throw Error('Manifiesto no válido para esta elección.');
 if(m.counted_pct!==null&&!number(m.counted_pct))throw Error('Porcentaje de escrutinio inválido.');
 const u=new URL(m.base);if(u.origin!=='https://api.generales29n.com'||u.username||u.password||u.search||u.hash||u.pathname!==`/v1/${LIVE_ELECTION}/${m.seq}/`)throw Error('Ruta de publicación no permitida.');
 return m;
}
export function publicManifest(m,now){
 const result={...base(now),seq:m.seq,phase:m.phase,updatedAt:m.generated_at,countedPct:m.counted_pct,stale:m.stale,attribution};
 if(now<LIVE_START||m.embargo||['pre','turnout'].includes(m.phase))return {...result,status:'embargo',countedPct:null,message:'Esperando la difusión oficial del escrutinio. No se muestran resultados por partido.'};
 if(m.counted_pct===null||m.counted_pct<LIVE_THRESHOLD)return {...result,status:'belowThreshold',message:'Resultados por partido ocultos hasta alcanzar el 20 % de mesas escrutadas.'};
 return {...result,status:'ready'};
}
export function normalizeResults(m,d,now){
 validateManifest(m,now);const result=publicManifest(m,now);if(result.status!=='ready')return result;
 if(!d||d.seq!==m.seq||d.scope?.type!=='es'||String(d.scope.code)!=='00'||d.official!==true||!stamp(d.updated_at)||Date.parse(d.updated_at)<LIVE_START||Date.parse(d.updated_at)>now+120000||!number(d.counted?.pct)||Math.abs(d.counted.pct-m.counted_pct)>.011||!integer(d.counted.tables,1000000)||!integer(d.counted.total_tables,1000000)||!d.counted.total_tables||d.counted.tables>d.counted.total_tables||!Array.isArray(d.results)||!d.results.length||d.results.length>250)throw Error('Instantánea incompatible o incompleta.');
 if(d.counted.pct<LIVE_THRESHOLD)return {...result,status:'belowThreshold',countedPct:d.counted.pct,rows:[]};
 const ids=new Set();let sumVotes=0,sumPct=0,sumSeats=0;
 const rows=d.results.map(r=>{
  if(!text(r.candidacy,60)||ids.has(r.candidacy)||!text(r.acronym,80)||!text(r.name,300)||!integer(r.votes)||!number(r.pct))throw Error('Candidatura inválida o duplicada.');ids.add(r.candidacy);
  if(r.seats_source==='official'&&!integer(r.seats,350))throw Error('Escaños oficiales inválidos.');
  const seats=r.seats_source==='official'?r.seats:null;
  sumVotes+=r.votes;sumPct+=r.pct;sumSeats+=seats||0;
  return {id:r.candidacy,name:r.acronym,fullName:r.name,family:text(r.family,60)?r.family:null,color:/^#[0-9a-f]{6}$/i.test(r.color||'')?r.color:'#8494a9',votes:r.votes,pct:r.pct,seats};
 }).sort((a,b)=>b.votes-a.votes||a.name.localeCompare(b.name,'es'));
 if(sumPct>100.2||sumSeats>350||!integer(d.totals?.valid)||!d.totals.valid||!integer(d.totals?.blank)||!integer(d.totals?.null)||Math.abs(sumVotes+d.totals.blank-d.totals.valid)>2||Math.abs(d.counted.tables/d.counted.total_tables*100-d.counted.pct)>.02||rows.some(r=>Math.abs(r.votes/d.totals.valid*100-r.pct)>.03))throw Error('Totales nacionales incompatibles.');
 return {...result,status:['provisional_final','final'].includes(m.phase)?'finished':'live',updatedAt:d.updated_at,countedPct:d.counted.pct,tables:d.counted.tables,totalTables:d.counted.total_tables,validVotes:d.totals.valid,blankVotes:d.totals.blank,nullVotes:d.totals.null,turnoutPct:number(d.turnout?.pct)?d.turnout.pct:null,rows,assignedSeats:sumSeats,seatsComplete:rows.every(r=>r.seats!==null),message:rows.some(r=>r.seats===null)?'Los votos son los difundidos; los escaños sin dato oficial se mantienen pendientes.':'Escaños provisionales difundidos por la fuente; pueden cambiar durante el recuento y el escrutinio general.'};
}
export function createLiveResultsService({root,key=process.env.ELECTORAL_LIVE_API_KEY,fetchImpl=fetch,now=Date.now,ttl=15000}={}){
 let cached=null,inflight=null,nextCheck=0,lastSeq=null,lastSnapshot=null,loaded=false;
 const file=path.join(root,'.run/live-results.json');
 async function getJson(url){
  const u=new URL(url);if(u.origin!=='https://api.generales29n.com'||!u.pathname.startsWith(`/v1/${LIVE_ELECTION}/`)||u.username||u.password||u.hash)throw Error('Destino no autorizado.');
  const response=await fetchImpl(u.href,{headers:{'X-Api-Key':key,Accept:'application/json'},redirect:'error',signal:AbortSignal.timeout(10000)});
  if(response.status===429){const retry=Number(response.headers.get('retry-after'));nextCheck=now()+Math.max(15000,Math.min(3600000,Number.isFinite(retry)?retry*1000:60000));throw Error('Límite temporal del proveedor.');}
  if(!response.ok)throw Error('Fuente no disponible.');
  let bytes=0,text='';const decoder=new TextDecoder();for await(const part of response.body){bytes+=part.length;if(bytes>2000000)throw Error('Respuesta demasiado grande.');text+=decoder.decode(part,{stream:true});}return JSON.parse(text+decoder.decode());
 }
 async function refresh(){
  const time=now();if(!key)return {...base(time),status:'notConfigured',refreshSeconds:60,message:'El panel está preparado. Falta configurar un acceso autorizado a los datos en tiempo real; todavía no hay conexión activa.'};
  if(time<LIVE_START)return {...base(time),status:'embargo',message:'La difusión oficial está prevista desde las 21:00, hora peninsular. Después se esperará al 20 % de mesas escrutadas.'};
  if(!loaded){loaded=true;try{const saved=JSON.parse(await readFile(file,'utf8'));if(saved.election===LIVE_ELECTION&&stamp(saved.checkedAt)&&time-Date.parse(saved.checkedAt)<=86400000&&saved.countedPct>=20&&Array.isArray(saved.rows)){cached=saved;}}catch{}}
  try{
   const manifest=validateManifest(await getJson(MANIFEST),time),gate=publicManifest(manifest,time);let result;
   if(gate.status!=='ready'){lastSnapshot=null;lastSeq=null;result=gate;}
   else {if(lastSeq!==manifest.seq||!lastSnapshot){lastSnapshot=await getJson(manifest.base+'es.json');lastSeq=manifest.seq;}result=normalizeResults(manifest,lastSnapshot,time);}
   cached=result;await mkdir(path.dirname(file),{recursive:true});await atomicWrite(file,JSON.stringify(result));return result;
  }catch{
   nextCheck=Math.max(nextCheck,now()+30000);
   if(cached)return {...cached,stale:true,checkedAt:new Date(time).toISOString(),refreshSeconds:Math.ceil((nextCheck-time)/1000),message:'Sin actualizar: se conserva el último dato validado. La conexión o la validación de la fuente ha fallado.'};
   return {...base(time),status:'error',refreshSeconds:30,message:'No se ha podido obtener un dato válido de la fuente. No se muestran resultados inventados ni sondeos en su lugar.'};
  }
 }
 return async()=>{
  if(now()<nextCheck&&cached)return cached;
  inflight??=refresh().then(r=>{cached=r;nextCheck=Math.max(nextCheck,now()+ttl);return r;}).finally(()=>{inflight=null;});return inflight;
 };
}
