import {parse} from 'parse5';
import {loadTargetVoteChart} from './target-point.mjs';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {validateCatalog,estimate} from '../assets/polling.mjs';
import {ADAPTER_VERSION,articleDocument,extractArticle,extractPdf,canonical} from './poll-adapters.mjs';
import {readPdf} from './pdf-reader.mjs';
import {updateCis} from './cis-update.mjs';
import {feeds,contextReason,issueKind,reconcileRelatedArticles} from './source-policy.mjs';
import {withCatalogLock,commitCatalog,atomicWrite} from './catalog-store.mjs';
import {estimateForDate} from '../assets/freshness.mjs';
import {originalReports,reviewedCharts,verifyReviewedChart} from './original-reports.mjs';
import {update40db} from './40db-microdata.mjs';
import {isOriginal40dbReport,trackingReports} from './40db-tracking.mjs';
import {electograficaLinks} from './electografica.mjs';
import {mergeAdelaide} from './adelaide-tracking.mjs';
export {isOriginal40dbReport} from './40db-tracking.mjs';

const defaultRoot=fileURLToPath(new URL('../',import.meta.url));
const hosts=new Set([...feeds.map(([,u])=>new URL(u).hostname),'www.cis.es','ep00.epimg.net','cadenaser.com','www.rtve.es','datos.elconfidencial.com','datawrapper.dwcdn.net']);
const decode=s=>s.replaceAll('&amp;','&').replaceAll('&#8217;',"'").replaceAll('&quot;','"').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/&#(x[0-9a-f]+|[0-9]+);/gi,(whole,code)=>{const n=code[0].toLowerCase()==='x'?parseInt(code.slice(1),16):Number(code);return n>0&&n<=0x10ffff?String.fromCodePoint(n):whole;}).replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
export function isPollPublication(link,feedUrl){
 if(contextReason(link.title))return false;
 if(new URL(feedUrl).hostname==='www.imop.es'&&!/electoral|elecciones|voto|sondeo/i.test(link.title))return false;
 const imopPublisher=new URL(feedUrl).hostname==='www.elconfidencial.com'&&/\/encuesta-imop-elecciones-/i.test(link.url||'');
 const recognized=imopPublisher||/sondeo|encuesta|bar[oó]metro|electopanel|pulso electoral|tracking|40dB/i.test(link.title);
 const serElection=feedUrl==='https://cadenaser.com/tag/encuestas/a/'&&new URL(link.url).pathname.startsWith('/nacional/')&&/escaños|mayor[ií]a|voto|elecciones/i.test(link.title);
 return (recognized||serElection)&&!/auton[oó]mic|municipal|alcald|asamblea|junta general|empresari|alemania|valència|valencia|andaluc|catalu|castilla|europea|internacional|argentin|francia|portugal|chile/i.test(link.title);
}
export function links(html,base){
 if(new URL(base).hostname==='www.electografica.com'&&new URL(base).pathname.startsWith('/feeds/'))return electograficaLinks(html,base);
 const found=[];
 for(const m of html.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)){
  try{const u=new URL(decode(m[1]),base);if(u.protocol==='https:'&&u.hostname===new URL(base).hostname)found.push({url:u.href.split('#')[0],title:decode(m[2])});}catch{}
 }
 for(const item of html.matchAll(/<item\b[\s\S]*?<\/item>/gi)){
  const title=decode(item[0].match(/<title>([\s\S]*?)<\/title>/i)?.[1]||'');
  const url=decode(item[0].match(/<link>([\s\S]*?)<\/link>/i)?.[1]||'');
  try{const u=new URL(url);if(u.protocol==='https:'&&u.hostname===new URL(base).hostname)found.push({url:u.href,title});}catch{}
 }
 // A card may link its title, image and generic "Leer más" to the same URL.
 // Keep the descriptive title instead of letting the last generic link hide it.
 if(new URL(base).hostname==='www.eldebate.com'){
  const nodeText=n=>['script','style'].includes(n.nodeName)?'':n.nodeName==='#text'?n.value:(n.childNodes||[]).map(nodeText).join(' ');
  const walk=n=>{
   const attrs=Object.fromEntries((n.attrs||[]).map(a=>[a.name,a.value]));
   if(n.nodeName==='article'&&(attrs.class||'').split(' ').includes('c-article')){
    let label='',headlines=[];
    const cardWalk=c=>{const a=Object.fromEntries((c.attrs||[]).map(a=>[a.name,a.value]));if(c!==n&&(a.class||'').split(' ').includes('c-article'))return;if((a.class||'').split(' ').includes('c-article__epigraph'))label=nodeText(c).trim();if(c.nodeName==='h2'||c.nodeName==='h3'){const linksWalk=x=>{const attr=Object.fromEntries((x.attrs||[]).map(a=>[a.name,a.value]));if(x.nodeName==='a'&&attr.href)try{const u=new URL(attr.href,base);if(u.hostname===new URL(base).hostname&&u.protocol==='https:')headlines.push({url:u.href,title:nodeText(x).replace(/\s+/g,' ').trim()});}catch{}for(const child of x.childNodes||[])linksWalk(child);};linksWalk(c);}else for(const child of c.childNodes||[])cardWalk(child);};cardWalk(n);
    if(/^encuesta(?: de)? target point$/i.test(label))for(const headline of headlines.slice(0,1))found.push({...headline,title:label+' · '+headline.title});
   }
   for(const c of n.childNodes||[])walk(c);
  };walk(parse(html));
 }
 const unique=new Map();
 for(const link of found.filter(x=>x.title)){
  const key=canonical(link.url),previous=unique.get(key);
  if(!previous||link.title.length>previous.title.length)unique.set(key,{...link,url:key});
 }
 return [...unique.values()];
}
async function retrieve(url,binary=false){
 for(let redirects=0;redirects<4;redirects++){
  const u=new URL(url);if(u.protocol!=='https:'||!hosts.has(u.hostname)||u.username||u.password||u.port)throw Error('Destino externo no permitido.');
  const response=await fetch(url,{redirect:'manual',signal:AbortSignal.timeout(12000),headers:{'User-Agent':'ObservatorioElectoral/3.6 (consulta de fuentes publicas)'}});
  if(response.status>=300&&response.status<400){url=new URL(response.headers.get('location'),url).href;continue;}
  if(!response.ok)throw Error('HTTP '+response.status);
  const limit=binary?12000000:4000000,chunks=[];let bytes=0;
  for await(const chunk of response.body){bytes+=chunk.length;if(bytes>limit)throw Error('Documento demasiado grande.');chunks.push(chunk);}
  const buffer=Buffer.concat(chunks);return binary?buffer:buffer.toString('utf8');
 }throw Error('Demasiadas redirecciones.');
}
async function mapLimited(items,fn,limit=4){const results=[];for(let i=0;i<items.length;i+=limit)results.push(...await Promise.all(items.slice(i,i+limit).map(fn)));return results;}

export function incorporatePoll(catalog,result,{hash,today,url}){
 if(!['known','extracted'].includes(result.status))return false;
 const poll=result.poll;
 if(result.status==='known')return false;
 const evidence={adapter:ADAPTER_VERSION,sha256:hash,checkedAt:today,fragments:result.evidence};
 const newPoll={...poll,extraction:evidence};
 const sameId=catalog.polls.find(p=>p.id===newPoll.id);
 if(sameId&&canonical(sameId.url)!==canonical(newPoll.url))throw Error('Conflicto de identidad de estudio; no se sobrescribe otra fuente.');
 const candidate={...catalog,polls:[...catalog.polls.filter(p=>p.id!==newPoll.id),newPoll],asOf:poll.publishedAt>catalog.asOf?poll.publishedAt:catalog.asOf};
 validateCatalog(candidate);
 catalog.polls=candidate.polls;catalog.asOf=candidate.asOf;return true;
}
async function processPublications(catalog,report,publications,today,root,depth=0){
 const deduped=[...new Map(publications.map(p=>[canonical(p.url),p])).values()],downloadedHashes=new Map();
 const fetched=await mapLimited(deduped,async p=>{
  try{const bytes=await retrieve(p.url,true),hash=createHash('sha256').update(bytes).digest('hex');const ext=bytes.subarray(0,5).toString()==='%PDF-'?'.pdf':'.html';
   const dir=path.join(root,'research/automatic');await mkdir(dir,{recursive:true});const file=path.join(dir,hash+ext);await writeFile(file,bytes);
   if(ext==='.pdf'){const {pages}=await readPdf(file);return {p,hash,result:extractPdf(pages,p.url,{today,catalog:catalog.polls,publishedAt:p.publishedAt})};}
   const html=bytes.toString('utf8'),chart=reviewedCharts.find(c=>canonical(c.url)===canonical(p.url));
   const reviewedChart=chart?verifyReviewedChart(chart,html,await retrieve(chart.dataUrl||chart.imageUrl,true)):undefined;
   const document=articleDocument(html,p.url);
   const voteChart=new URL(p.url).hostname==='www.eldebate.com'&&document.voteCharts.length?await loadTargetVoteChart(document,retrieve):undefined;
   if(voteChart){const dir=path.join(root,'research/automatic');await writeFile(path.join(dir,voteChart.sha256+'.csv'),voteChart.csv);}
   const result=extractArticle(html,p.url,{today,catalog:catalog.polls,reviewedChart,voteChart});return {p,hash,result,document:result.document||articleDocument(html,p.url)};
  }catch(e){return {p,result:{status:'pending',reason:e.message}};}
 });
 const follow=[];
 for(const {p,hash,result,document} of fetched){
  if(hash&&downloadedHashes.has(hash)){report.processed.push({...p,status:'duplicate',reason:'Mismo documento que '+downloadedHashes.get(hash)});continue;}
  if(hash)downloadedHashes.set(hash,p.url);
  const row={...p,status:result.status==='unsupported'?'pending':result.status,kind:result.kind,verification:result.verification,matched:result.matched,expected:result.expected,reason:result.reason,sha256:hash,original:result.original,relatedInstitute:result.relatedInstitute,publishedAt:result.publishedAt||p.publishedAt,observedValues:result.observedValues};
  if(result.document?.discoveryOriginals?.length&&!result.document.discoveryOriginals.some(l=>hosts.has(new URL(l.url).hostname))){row.status='pending';row.reason='Electográfica localiza el estudio, pero su editor original no tiene un adaptador autorizado. Revisión necesaria; no se importan cifras de otra casa desde el agregador.';}
  if(result.status==='extracted')try{
   const before=structuredClone(catalog);incorporatePoll(catalog,result,{hash,today,url:p.url});
   const official=JSON.parse(await readFile(path.join(root,'data/official-2023.json'),'utf8'));
   try{estimate(catalog,official);}catch(error){Object.assign(catalog,before);throw error;}
   row.status='incorporated';row.values=result.poll.values;row.fieldworkEnd=result.poll.fieldworkEnd;
   report.incorporated.push({url:p.url,institute:result.poll.institute,measure:'voteEstimate',id:result.poll.id});
  }catch(e){row.status='pending';row.reason='Validación rechazada: '+e.message;}
  report.processed.push(row);
  if(row.status==='pending')report.candidates.push(row);
  if(depth<2&&document?.discoveryOriginals)for(const link of document.discoveryOriginals)if(hosts.has(new URL(link.url).hostname)&&!deduped.some(p=>canonical(p.url)===canonical(link.url)))follow.push({...link,institute:p.institute,publishedAt:document.publishedAt});
  if(depth<2 && document && ['landing','context','pending'].includes(row.status)){
   // Resolve portals and summaries to original reports, not their quoted figures.
   for(const link of document.links){
    const host=new URL(link.url).hostname;
    if(/\/category\/|\/temas\/|cis|auton[oó]mic|andaluc|catalu/i.test(link.url+' '+link.title)||!hosts.has(host)||deduped.some(p=>canonical(p.url)===canonical(link.url))||contextReason(link.title))continue;
    if(document.publishedAt&&(Date.parse(today)-Date.parse(document.publishedAt))/86400000>60)continue;
    if(host==='ep00.epimg.net'&&/^\/infografias\/encuestas40db\//.test(new URL(link.url).pathname)&&/descargables\.zip$/i.test(new URL(link.url).pathname)&&document.publishedAt<=today){report.microdataTargets.push({sourceUrl:link.url,publishedAt:document.publishedAt,studyUrl:p.url,reportUrl:document.links.find(l=>isOriginal40dbReport(l.url))?.url});continue;}
    if((host==='moreincommon.es'&&/\/pdfs\/pulso-electoral\/.*\.pdf/.test(link.url))||isOriginal40dbReport(link.url)||(host==='elpais.com'&&/consulte-todos-los-datos-internos-de-la-encuesta/.test(link.url))||((['www.lasexta.com','www.20minutos.es','www.sigmados.com','www.gad3.com','electomania.es','www.elperiodico.com','gesop.net','www.lavanguardia.com','www.ipsos.com','www.abc.es','www.imop.es','www.elconfidencial.com'].includes(host))&&/bar[oó]metro|estimaci[oó]n de voto|electopanel|encuesta.{0,50}generales|sondeo.{0,50}generales/i.test(link.title))){
     follow.push({...link,institute:p.institute,publishedAt:document.publishedAt});
    }
   }
  }
 }
 // At most two link hops: publisher -> download page -> original report.
 if(follow.length){
  const seen=new Set(report.processed.map(p=>canonical(p.url)));
  const unique=[...new Map(follow.map(p=>[canonical(p.url),p])).values()].filter(p=>!seen.has(canonical(p.url))).slice(0,20);
  if(unique.length)await processPublications(catalog,report,unique,today,root,depth+1);
 }
}
export function searchSources({root=defaultRoot}={}){return withCatalogLock(root,()=>searchUnlocked(root));}
async function searchUnlocked(root){
 const originalText=await readFile(path.join(root,'data/polls.json'),'utf8'),catalog=JSON.parse(originalText);
 const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid'}).format(new Date());
 const report={checkedAt:new Date().toISOString(),sources:[],candidates:[],processed:[],incorporated:[],microdataTargets:[],note:'Extracción de originales HTML y PDF reconocidos. Electográfica ayuda a descubrir originales y permite consultar GESOP mediante barras actuales y ficha explícita como fuente secundaria identificada. Se valida identidad, ámbito, fechas y porcentajes, y se conservan fuente, evidencia y huella del documento. Las guías, agregados, duplicados y estudios antiguos se clasifican sin contarlos como nuevos. Un bloqueo o formato ambiguo conserva los datos anteriores; la cobertura no es exhaustiva.'};
 const adelaideReview=JSON.parse(await readFile(new URL('./adelaide-review.json',import.meta.url),'utf8'));
 for(const p of mergeAdelaide(catalog,{today,review:adelaideReview})){report.incorporated.push({id:p.id,url:p.url,institute:p.institute,measure:'voteEstimate'});report.processed.push({url:p.url,institute:p.institute,status:'incorporated',verification:'partial',reason:'Contraste secundario revisado 29/11; original no leído íntegramente.'});}
 const publications=[...catalog.polls.filter(p=>p.extraction?.adapter!=='adelaide-reviewed-20261129').map(p=>({url:p.url,institute:p.institute,title:p.id})),...originalReports.filter(p=>p.publishedAt<=today&&(Date.parse(today)-Date.parse(p.publishedAt))/86400000<=60),...trackingReports(today)];
 const known=new Set(catalog.polls.map(p=>p.url.replace(/\/$/,'')));
 await Promise.allSettled(feeds.map(async([name,url])=>{
  try{const html=await retrieve(url),discovered=links(html,url);const candidates=discovered.filter(x=>isPollPublication(x,url));
   for(const p of discovered.filter(x=>contextReason(x.title)))report.processed.push({...p,institute:name,status:'context',reason:contextReason(p.title)});
   report.sources.push({name,url,status:'ok',found:candidates.length});
   for(const c of candidates.slice(0,new URL(url).hostname==='www.electografica.com'?20:8))if(!known.has(c.url.replace(/\/$/,'')))publications.push({...c,institute:name});
  }catch(e){report.sources.push({name,url,status:'error',error:e.message});}
 }));
 await processPublications(catalog,report,publications,today,root);
 const archives=[...originalReports.filter(p=>p.microdataUrl&&p.publishedAt<=today&&(Date.parse(today)-Date.parse(p.publishedAt))/86400000<=60).map(p=>({sourceUrl:p.microdataUrl,publishedAt:p.publishedAt,studyUrl:p.publicationUrl,reportUrl:p.url})),...report.microdataTargets.filter(p=>p.reportUrl)];
 await update40db({root,catalog,report,archives,fetchDocument:retrieve});
 delete report.microdataTargets;
 for(const issue of report.microdata.filter(x=>x.status==='pending'))report.candidates.push({url:issue.sourceUrl,title:'Microdatos 40dB',institute:'40dB',reason:issue.reason});
 await updateCis({root,catalog,report,today,retrieve});
 reconcileRelatedArticles(report,catalog);
 validateCatalog(catalog);const official=JSON.parse(await readFile(path.join(root,'data/official-2023.json'),'utf8'));estimate(catalog,official);
 report.candidates=[...new Map(report.candidates.map(x=>[x.url,{...x,kind:issueKind(x)}])).values()];
 report.sources.sort((a,b)=>a.name.localeCompare(b.name));
 const current=estimateForDate(catalog,official,today),before=estimateForDate(JSON.parse(originalText),official,today);
 report.estimateChange={calculatedAt:today,before:before.values,after:current.values,changed:JSON.stringify(before.values)!==JSON.stringify(current.values),note:'Mismo día de cálculo y método: compara el catálogo antes y después de consultar. Una nueva ola sustituye al estudio anterior del mismo instituto; los microdatos no se añaden como otra encuesta.'};
 report.summary={newCisComparisons:report.incorporated.filter(p=>p.measure==='cisComparisonOnly').length,accessBlocked:report.candidates.filter(p=>p.kind==='access').length,networkErrors:report.candidates.filter(p=>p.kind==='network').length,extractionPending:report.candidates.filter(p=>p.kind==='extraction').length,newMicrodata:report.microdata.filter(p=>p.status==='incorporated').length,updatedMetadata:report.metadataUpdates.length,newPolls:report.incorporated.filter(p=>p.measure==='voteEstimate').length,newCis:report.incorporated.filter(p=>p.measure==='directVote').length,known:report.processed.filter(p=>p.status==='known').length,fullyVerified:report.processed.filter(p=>p.verification==='full').length,partiallyVerified:report.processed.filter(p=>p.verification==='partial').length,accessOnly:report.processed.filter(p=>p.verification==='accessOnly').length,duplicates:report.processed.filter(p=>p.status==='duplicate').length,context:report.processed.filter(p=>['context','landing'].includes(p.status)).length,old:report.processed.filter(p=>p.status==='old').length,pending:report.candidates.length,activePolls:current.expired?0:current.selected.length,calculatedAt:today,lastPublication:current.lastPublication,lastFieldwork:current.lastFieldwork,expired:current.expired};
 // Never overwrite a catalog changed by a concurrent manual review.
 if(report.incorporated.length||report.metadataUpdates.length)await commitCatalog(root,originalText,catalog);
 await atomicWrite(path.join(root,'data/update-status.json'),JSON.stringify(report,null,2)+'\n');
 return {catalog,report};
}
if(process.argv[1]===fileURLToPath(import.meta.url))console.log(JSON.stringify((await searchSources()).report,null,2));
