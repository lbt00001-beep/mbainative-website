import test from 'node:test';import assert from 'node:assert/strict';import {mkdtemp,readFile} from 'node:fs/promises';import os from 'node:os';import path from 'node:path';import {fileURLToPath} from 'node:url';
import {normalizeResults,createLiveResultsService,LIVE_START,LIVE_ELECTION} from '../scripts/live-results.mjs';
import {createNextHandler} from '../deployment/next-handler.mjs';
const now=LIVE_START+600000;
const manifest=(pct=20,seq=1)=>({version:1,election:LIVE_ELECTION,seq,generated_at:new Date(now).toISOString(),phase:'results',counted_pct:pct,stale:false,embargo:false,base:`https://api.generales29n.com/v1/${LIVE_ELECTION}/${seq}/`});
const snapshot=(pct=20,seq=1)=>({seq,scope:{type:'es',code:'00'},updated_at:new Date(now).toISOString(),official:true,counted:{pct,tables:Math.round(pct*10),total_tables:1000},totals:{valid:10000,blank:100,null:20},turnout:{pct:72},results:[{candidacy:'a',acronym:'A',name:'Candidatura A',family:'a',color:'#12559b',votes:6000,pct:60,seats:210,seats_source:'official'},{candidacy:'b',acronym:'B',name:'Candidatura B',family:'b',color:'#d33050',votes:3900,pct:39,seats:140,seats_source:'official'}]});
// Synthetic examples are used only by tests; never added to a live response.
test('Directo: 19,999 % se oculta; 20 % se admite; embargo y simulacro nunca revelan partidos',()=>{
 const m={...manifest(),official:true};assert.deepEqual(normalizeResults({...m,counted_pct:19.999},snapshot(),now).rows,[]);assert.equal(normalizeResults(m,snapshot(),now).rows.length,2);
 assert.deepEqual(normalizeResults({...m,generated_at:new Date(LIVE_START-1000).toISOString()},snapshot(),LIVE_START-1).rows,[]);assert.deepEqual(normalizeResults({...m,embargo:true},snapshot(),now).rows,[]);assert.deepEqual(normalizeResults({...m,phase:'turnout'},snapshot(),now).rows,[]);
 assert.throws(()=>normalizeResults({...m,official:false},snapshot(),now));assert.throws(()=>normalizeResults({...m,election:'congreso-simulacro'},snapshot(),now));
});
test('Directo: identifica elección, ámbito, fechas, secuencia, totales y escaños oficiales',()=>{
 const m={...manifest(),official:true};const d=snapshot();assert.equal(normalizeResults(m,d,now).assignedSeats,350);
 for(const mutate of [d=>d.scope.type='prov',d=>d.seq=2,d=>d.official=false,d=>d.updated_at='2023-07-23T21:00:00Z',d=>d.results[0].seats=351,d=>d.results.push(d.results[0]),d=>d.totals.valid=20000,d=>d.results[0].pct=42,d=>d.counted.tables=40]){const bad=structuredClone(d);mutate(bad);assert.throws(()=>normalizeResults(m,bad,now));}
 const calc=structuredClone(d);calc.results[0].seats_source='calc';const r=normalizeResults(m,calc,now);assert.equal(r.rows[0].seats,null);assert.equal(r.assignedSeats,140);assert.equal(r.seatsComplete,false);
 assert.throws(()=>normalizeResults({...m,base:'https://evil.test/v1/'+LIVE_ELECTION+'/1/'},d,now));
});
test('Directo: caché compartida, cambio de secuencia descendente y corrección bajo el umbral',async()=>{
 const root=await mkdtemp(path.join(os.tmpdir(),'live-cache-'));let clock=now,pct=20,seq=8,calls=0;
 const service=createLiveResultsService({root,key:'TEST-SECRET',now:()=>clock,fetchImpl:async url=>{calls++;return Response.json(url.endsWith('manifest.json')?{...manifest(pct,seq),official:true}:snapshot(pct,seq));}});
 const all=await Promise.all(Array.from({length:20},()=>service()));assert.equal(calls,2);assert.ok(all.every(r=>r.rows.length===2));assert.ok(!JSON.stringify(all).includes('TEST-SECRET'));
 clock+=16000;seq=7;await service();assert.equal(calls,4);clock+=16000;pct=19.9;const low=await service();assert.equal(low.rows.length,0);assert.equal(low.status,'belowThreshold');assert.equal(calls,5);
});
test('Directo: conserva último dato válido como antiguo; respeta Retry-After y no expone clave',async()=>{
 const root=await mkdtemp(path.join(os.tmpdir(),'live-failure-'));let clock=now,fail=false,calls=0;
 const service=createLiveResultsService({root,key:'PRIVATE-KEY',now:()=>clock,fetchImpl:async url=>{calls++;if(fail)return new Response('',{status:429,headers:{'Retry-After':'120'}});return Response.json(url.endsWith('manifest.json')?{...manifest(),official:true}:snapshot());}});
 await service();clock+=16000;fail=true;const r=await service();assert.equal(r.stale,true);assert.equal(r.rows.length,2);assert.ok(r.refreshSeconds>=120);clock+=60000;await service();assert.equal(calls,3);assert.ok(!JSON.stringify(r).includes('PRIVATE-KEY'));
});
test('Directo: sin clave o antes del horario no hace peticiones al proveedor',async()=>{
 const root=await mkdtemp(path.join(os.tmpdir(),'live-no-key-'));const forbidden=()=>{throw Error('No debe consultar');};
 assert.equal((await createLiveResultsService({root,key:'',now:()=>now,fetchImpl:forbidden})()).status,'notConfigured');assert.equal((await createLiveResultsService({root,key:'x',now:()=>LIVE_START-1,fetchImpl:forbidden})()).status,'embargo');
});
test('Directo: endpoint público solo lectura, independiente del catálogo y con CSP intacta',async()=>{
 const root=await mkdtemp(path.join(os.tmpdir(),'live-route-')),origin='https://example.test',handle=createNextHandler({packageRoot:fileURLToPath(new URL('../',import.meta.url)),storageRoot:root,origin,liveOverride:async()=>({status:'notConfigured',rows:[]})});
 const r=await handle(new Request(origin+'/aplicaciones/observatorio-electoral/api/live'));assert.equal(r.status,200);const data=await r.json();assert.equal(data.rows.length,0);assert.ok(['notConfigured','embargo','error'].includes(data.status));assert.match(r.headers.get('cache-control'),/no-store/);
 assert.equal((await handle(new Request(origin+'/aplicaciones/observatorio-electoral/api/live',{method:'POST'}))).status,405);
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');assert.ok(html.indexOf('id="live-results"')<html.indexOf('class="hero"'));assert.ok(html.includes('id="help-live"'));assert.ok(html.includes('modelo de IA desconocido')===false);assert.ok(!html.includes('TEST-SECRET'));
});
