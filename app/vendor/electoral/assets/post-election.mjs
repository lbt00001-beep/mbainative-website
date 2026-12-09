import {validatePostElection,comparePostElection,commonError,POST_CATEGORIES} from './post-election-calcs.mjs';
import {parliament} from './live-results.mjs';
const $=id=>document.getElementById(id),fmt=(v,d=2)=>Number.isFinite(v)?new Intl.NumberFormat('es-ES',{useGrouping:'always',maximumFractionDigits:d,minimumFractionDigits:d}).format(v):'—',signed=v=>Number.isFinite(v)?(v>0?'+':'')+fmt(v):'—',date=s=>s?.split('-').reverse().join('/')||'—';
function node(tag,text,cls){const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;}
function table(head,rows,caption){const wrap=node('div',null,'table-scroll');wrap.tabIndex=0;wrap.setAttribute('aria-label',caption);const t=node('table'),h=node('thead'),tr=node('tr');t.append(node('caption',caption));for(const label of head){const th=node('th',label);th.scope='col';tr.append(th);}h.append(tr);t.append(h);const b=node('tbody');for(const row of rows){const r=node('tr');row.forEach((value,i)=>{const c=node(i?'td':'th');if(!i)c.scope='row';if(value instanceof Node)c.append(value);else c.textContent=value??'—';r.append(c);});b.append(r);}t.append(b);wrap.append(t);return wrap;}
function sourceLink(url,label='Abrir fuente'){const a=node('a',label);if(/^https:\/\//.test(url)){a.href=url;a.target='_blank';a.rel='noopener noreferrer';}return a;}
function actualLabel(c){return c.actual!==null?fmt(c.actual)+' %':Number.isFinite(c.actualLow)?fmt(c.actualLow)+'–'+fmt(c.actualHigh)+' %':'No homologable';}
function errorLabel(c){return c.error!==null?signed(c.error):Number.isFinite(c.errorLow)?signed(c.errorLow)+' a '+signed(c.errorHigh):'—';}
let data,records;
function renderRecord(){
 const f=data.records.find(r=>r.id===$('post-record').value);if(!f)return;
 $('post-detail-title').textContent=f.name;
 const origin=node('p',`${f.dateRole}: ${date(f.referenceDate)}. ${f.sample?fmt(f.sample,0)+' entrevistas. ':''}${f.kind==='reestimate'?'Reestimación; no es una muestra independiente. ':''}${f.sourceLabel||''}`,'small muted');
 const rows=Object.keys(f.values).map(key=>{const c=comparePostElection(data,f,key);return [POST_CATEGORIES[key]||key,fmt(c.estimate)+' %',actualLabel(c),errorLabel(c),c.expectedSeats!==null&&c.expectedSeats!==undefined?fmt(c.expectedSeats,0):'No publicada',Number.isFinite(c.seatError)?signed(c.seatError):'—',c.note||'Mismo ámbito documentado'];});
 $('post-detail').replaceChildren(origin,node('p',f.note||'','post-note'),table(['Candidatura / agrupación','Estimación','Resultado de referencia','Δ voto · puntos','Escaños estimados','Δ escaños','Alcance de la comparación'],rows,'Detalle de '+f.name+' · diferencia = estimación menos resultado'),sourceLink(f.url));
}
function renderComparison(){
 const group=$('post-group').value,search=$('post-search').value.trim().toLocaleLowerCase('es');records=data.records.filter(r=>(group==='all'||r.group===group)&&r.name.toLocaleLowerCase('es').includes(search));
 records.sort((a,b)=>a.id==='own-mean-20261129'?-1:b.id==='own-mean-20261129'?1:a.name.localeCompare(b.name,'es'));
 $('post-coverage').textContent=`${records.length} entradas. Últimas recogidas por El País: 25 institutos y una reestimación. Archivo del 29N: 14 casas. Promedios: cuatro. Las fechas y la cobertura difieren; no son 44 muestras independientes.`;
 const rows=records.map(f=>{const p=comparePostElection(data,f,'psoe'),v=comparePostElection(data,f,'vox'),button=node('button','Ver detalle','quiet');button.type='button';button.addEventListener('click',()=>{$('post-record').value=f.id;renderRecord();$('post-detail-title').scrollIntoView({block:'start'});});return [f.name+(f.kind==='reestimate'?' · reestimación':''),date(f.referenceDate),Number.isFinite(f.values.pp)?fmt(f.values.pp)+' %':'—',Number.isFinite(p.estimate)?fmt(p.estimate)+' %':'—',Number.isFinite(v.estimate)?fmt(v.estimate)+' %':'—',errorLabel(p),errorLabel(v),fmt(commonError(data,f)),button];});
 $('post-comparison-table').replaceChildren(table(['Instituto o promedio','Referencia en fuente','PP publicado','PSOE estimado','Vox estimado','Δ PSOE · puntos','Δ Vox · puntos','Error absoluto medio · PSOE y Vox','Desglose'],rows,'Comparación con el escrutinio provisional de Interior del 30/11/2026'));
 const selected=$('post-record').value;$('post-record').replaceChildren(...records.map(f=>{const o=node('option',f.name);o.value=f.id;return o;}));if(records.some(f=>f.id===selected))$('post-record').value=selected;
 $('post-empty').hidden=records.length>0;$('post-record').disabled=!records.length;if(records.length)renderRecord();else $('post-detail').replaceChildren();
}
function showView(which){for(const id of ['actual','compare'])$('post-'+id).hidden=id!==which;document.querySelectorAll('[data-post-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.postView===which)));}
function exportCsv(){const lines=[['Grupo','Instituto o promedio','Fecha referencia','Categoría','Estimación %','Resultado %','Resultado mínimo %','Resultado máximo %','Diferencia puntos','Diferencia mínima puntos','Diferencia máxima puntos','Escaños estimados','Diferencia escaños','Nota','Fuente']];for(const f of records)for(const key of Object.keys(f.values)){const c=comparePostElection(data,f,key);lines.push([f.group,f.name,f.referenceDate,POST_CATEGORIES[key]||key,c.estimate,c.actual,c.actualLow,c.actualHigh,c.error,c.errorLow,c.errorHigh,c.expectedSeats,c.seatError,c.note,f.url]);}const csv='\ufeff'+lines.map(r=>r.map(v=>'"'+(typeof v==='number'?String(v).replace('.',','):String(v??'')).replaceAll('"','""')+'"').join(';')).join('\r\n'),url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'})),a=node('a');a.href=url;a.download='Resultados_y_sondeos_29N_comparacion_2026-12-09.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
async function initialize(){if(!$('post-results'))return;try{
 const response=await fetch('./data/post-election.json',{cache:'no-cache'});if(!response.ok)throw Error('Datos no disponibles.');data=validatePostElection(await response.json());
 $('post-status').textContent=`${data.result.label}. Corte: 30/11/2026, 03:12 (hora peninsular). Escrutinio: ${fmt(data.result.countedPct)} %. Revisado el ${date(data.preparedAt)}.`;
 $('post-result-notice').textContent=data.result.note;
 $('post-hemicycle').replaceChildren(parliament(data.result.rows));
 $('post-voters').textContent=fmt(data.result.voters,0);$('post-participation').textContent=fmt(100*data.result.voters/data.result.census)+' %';$('post-valid').textContent=fmt(data.result.validVotes,0);
 $('post-winners').replaceChildren(...data.result.rows.filter(r=>r.seats>0).sort((a,b)=>b.seats-a.seats||b.votes-a.votes).map(r=>{const card=node('div',null,'post-party');const stripe=node('span',null,'post-party-color');stripe.style.backgroundColor=r.color;card.append(stripe,node('strong',r.name),node('b',fmt(r.seats,0)),node('span',fmt(r.pct)+' % · '+fmt(r.votes,0)+' votos','small muted'));return card;}));
 $('post-all-results').replaceChildren(table(['Candidatura oficial','Votos','% del voto válido','Escaños'],[...data.result.rows].sort((a,b)=>b.votes-a.votes).map(r=>[r.name,fmt(r.votes,0),fmt(r.pct)+' %',fmt(r.seats,0)]),'49 candidaturas · porcentajes recalculados a partir de votos y total válido, redondeados para lectura'));
 $('post-blank').textContent=`Blancos: ${fmt(data.result.blankVotes,0)} · Nulos: ${fmt(data.result.nullVotes,0)}. Los blancos están incluidos en el voto válido; los nulos no.`;
 $('post-sources').replaceChildren(...data.sources.map(s=>{const li=node('li');li.append(sourceLink(s.url,s.label));return li;}));
 for(const b of document.querySelectorAll('[data-post-view]'))b.addEventListener('click',()=>showView(b.dataset.postView));
 $('post-own').addEventListener('click',()=>{showView('compare');$('post-group').value='means';$('post-search').value='';renderComparison();$('post-record').value='own-mean-20261129';renderRecord();$('post-detail-title').scrollIntoView({block:'start'});});
 $('post-group').addEventListener('change',renderComparison);$('post-search').addEventListener('input',renderComparison);$('post-record').addEventListener('change',renderRecord);$('post-csv').addEventListener('click',exportCsv);
 renderComparison();$('post-body').hidden=false;$('post-loading').hidden=true;
 }catch(e){$('post-loading').textContent='No se ha podido cargar la comparación. Consulta la fuente oficial y vuelve a intentarlo.';console.error('Informe postelectoral: '+e.message);}}
initialize();
