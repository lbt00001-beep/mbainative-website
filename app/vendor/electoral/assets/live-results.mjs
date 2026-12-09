const $=id=>document.getElementById(id),el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;};
const format=(v,d=0)=>new Intl.NumberFormat('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d,useGrouping:'always'}).format(v);
const time=s=>s?new Intl.DateTimeFormat('es-ES',{timeZone:'Europe/Madrid',hour:'2-digit',minute:'2-digit',second:'2-digit'}).format(new Date(s)):'Sin dato';
const svgNS='http://www.w3.org/2000/svg';
export function parliament(rows){
 const svg=document.createElementNS(svgNS,'svg');svg.setAttribute('viewBox','0 0 700 380');svg.setAttribute('role','img');svg.setAttribute('aria-label','Escaños provisionales del Congreso. Orden por votos, sin agrupación ideológica.');
 const positions=[];for(let ring=0;ring<10;ring++){const n=17+ring*4,r=120+ring*21;for(let j=0;j<n;j++){const a=Math.PI-Math.PI*j/(n-1);positions.push({a,r,x:350+r*Math.cos(a),y:335-r*Math.sin(a)});}}
 positions.sort((a,b)=>b.a-a.a||a.r-b.r);const colors=[];for(const r of rows)for(let i=0;i<(r.seats||0);i++)colors.push(r.color);
 positions.forEach((p,i)=>{const dot=document.createElementNS(svgNS,'circle');dot.setAttribute('cx',p.x);dot.setAttribute('cy',p.y);dot.setAttribute('r','5.2');dot.setAttribute('fill',colors[i]||'#38485f');svg.append(dot);});
 return svg;
}
function rowTable(rows){
 const wrap=el('div',null,'table-scroll'),table=el('table'),head=el('thead'),tr=el('tr');for(const h of ['Candidatura','Votos','% voto válido','Escaños oficiales']){const th=el('th',h);th.scope='col';tr.append(th);}head.append(tr);table.append(head);const body=el('tbody');
 for(const r of rows){const tr=el('tr'),label=el('th',r.name);label.scope='row';tr.append(label,el('td',format(r.votes)),el('td',format(r.pct,2)+' %'),el('td',r.seats===null?'Pendiente':format(r.seats)));body.append(tr);}table.append(body);wrap.append(table);return wrap;
}
export function renderLive(data){
 const rows=Array.isArray(data.rows)?data.rows:[],allowed=['live','finished'].includes(data.status)&&data.election==='congreso-2026-11'&&data.countedBasis==='tables'&&Number.isFinite(data.countedPct)&&data.countedPct>=20&&rows.length;
 $('live-badge').textContent=paused?'PAUSADO':data.stale?'SIN ACTUALIZAR':allowed?(data.status==='finished'?'RECUENTO COMPLETADO':'EN DIRECTO'):'A LA ESPERA';$('live-badge').classList.toggle('is-live',Boolean(allowed&&!data.stale&&!paused));
 $('live-message').textContent=data.message||'Esperando información validada.';
 $('live-count').textContent=Number.isFinite(data.countedPct)?format(data.countedPct,data.countedPct<20?3:2)+' %':'—';
 $('live-progress').value=Number.isFinite(data.countedPct)?data.countedPct:0;
 $('live-source-time').textContent=data.updatedAt?'Hora del dato: '+time(data.updatedAt)+' · Consulta: '+time(data.checkedAt)+' · Hora peninsular.':'Todavía no se ha recibido una instantánea de resultados.';
 $('live-update').textContent=data.status==='notConfigured'?'Comprobar conexión':'Actualizar ahora';
 $('live-visuals').hidden=!allowed;$('live-totals').hidden=!allowed;$('live-feed-credit').replaceChildren();
 if(data.attribution){const credit=el('p',data.attribution.label,'small muted');for(const [label,url]of [['Elecciones Generales 29N',data.attribution.providerUrl],['Color Vivo',data.attribution.companyUrl],['noticias.madrid',data.attribution.promotionUrl]]){if(!['https://generales29n.com/','https://colorvivo.com/','https://noticias.madrid/'].includes(url))continue;const a=el('a',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';credit.append(' · ',a);}$('live-feed-credit').append(credit);}
 if(!allowed){$('live-hemicycle').replaceChildren();$('live-parties').replaceChildren();$('live-table').replaceChildren();$('live-seats-total').textContent='—';return;}
 $('live-seats-total').textContent=format(data.assignedSeats)+' / 350';
 $('live-valid').textContent=format(data.validVotes);$('live-blank').textContent=format(data.blankVotes);$('live-null').textContent=format(data.nullVotes);
 $('live-turnout').textContent=Number.isFinite(data.turnoutPct)?format(data.turnoutPct,2)+' %':'Pendiente';
 $('live-hemicycle').replaceChildren(parliament(rows));$('live-parties').replaceChildren();
 for(const r of rows){const card=el('div',null,'live-party'),top=el('div',null,'live-party-top'),name=el('strong',r.name),seats=el('strong',r.seats===null?'—':format(r.seats),'live-party-seats'),bar=el('div',null,'live-bar'),fill=el('span');fill.style.width=Math.max(0,Math.min(100,r.pct))+'%';fill.style.backgroundColor=/^#[0-9a-f]{6}$/i.test(r.color)?r.color:'#8494a9';bar.append(fill);top.append(name,seats);card.append(top,bar,el('p',format(r.pct,2)+' % · '+format(r.votes)+' votos','small muted'));$('live-parties').append(card);}
 $('live-table').replaceChildren(rowTable(rows));
}
let timer=null,busy=false,last=null,paused=false;
async function refresh(force=false){
 if(busy||document.hidden||(paused&&!force))return;busy=true;$('live-update').disabled=true;
 try{const response=await fetch('./api/live',{cache:'no-store',signal:AbortSignal.timeout(15000)});if(!response.ok)throw Error('Fuente no disponible');const data=await response.json();last=data;renderLive(data);schedule(data.refreshSeconds);}
 catch{renderLive(last?{...last,stale:true,message:'Sin actualizar: se conserva el último dato recibido. No se ha podido contactar con nuestro servidor.'}:{status:'error',rows:[],message:'No se puede comprobar la conexión. Los resultados permanecen ocultos.'});schedule(30);}
 finally{busy=false;$('live-update').disabled=false;}
}
function schedule(seconds=15){clearTimeout(timer);if(!paused&&!document.hidden)timer=setTimeout(refresh,Math.max(15,Math.min(3600,seconds))*1000);}
export function initializeLiveResults(){
 if(!$('live-results')||$('post-results'))return;$('live-update').addEventListener('click',()=>{clearTimeout(timer);refresh(true);});$('live-pause').addEventListener('click',()=>{paused=!paused;$('live-pause').textContent=paused?'Reanudar seguimiento':'Pausar seguimiento';$('live-pause').setAttribute('aria-pressed',String(paused));if(paused){clearTimeout(timer);$('live-badge').textContent='PAUSADO';$('live-badge').classList.remove('is-live');}else refresh();});document.addEventListener('visibilitychange',()=>{if(document.hidden)clearTimeout(timer);else refresh();});refresh();
}
initializeLiveResults();
