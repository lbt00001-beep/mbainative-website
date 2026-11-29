import test from 'node:test';import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,cp} from 'node:fs/promises';import os from 'node:os';import path from 'node:path';
import {ADELAIDE_WAVES,mergeAdelaide,updateAdelaide} from '../scripts/adelaide-tracking.mjs';
import {estimateForDate} from '../assets/freshness.mjs';
import {createNextHandler} from '../deployment/next-handler.mjs';
import {fileURLToPath} from 'node:url';
const read=p=>readFile(new URL('../'+p,import.meta.url),'utf8').then(JSON.parse);
test('Adelaide: dos olas distintas, sin duplicar GESOP y sin inventar territoriales',async()=>{
 const current=await read('data/polls.json'),catalog={...current,polls:current.polls.filter(p=>!ADELAIDE_WAVES.some(w=>w.id===p.id))},before=structuredClone(catalog.polls);
 assert.equal(mergeAdelaide(catalog,{today:'2026-11-26'}).length,0);assert.equal(mergeAdelaide(catalog,{today:'2026-11-27'}).length,1);assert.equal(mergeAdelaide(catalog,{today:'2026-11-29'}).length,1);assert.equal(mergeAdelaide(catalog,{today:'2026-11-29'}).length,0);
 for(const p of before)assert.deepEqual(catalog.polls.find(c=>c.id===p.id),p);
 const latest=catalog.polls.find(p=>p.id==='gesop-20261127');assert.equal(latest.publishedAt,'2026-11-28');assert.equal(latest.sample,900);assert.equal(latest.values.pp,32.1);assert.equal(latest.values.sumar,8.7);assert.equal(latest.values.erc,2.9);assert.equal(latest.values.bildu,undefined);assert.equal(latest.sourceType,'secondary');
 const e=estimateForDate(catalog,await read('data/official-2023.json'),'2026-11-29');assert.equal(e.selected.filter(p=>p.institute==='GESOP').length,1);assert.equal(e.selected.find(p=>p.institute==='GESOP').id,latest.id);
 catalog.polls.find(p=>p.id===latest.id).values.pp=99;assert.throws(()=>mergeAdelaide(catalog,{today:'2026-11-29'}),/Conflicto/);
});
test('Adelaide: ruta Next exige mismo origen y sirve la actualización dirigida',async()=>{
 const root=await mkdtemp(path.join(os.tmpdir(),'adelaide-route-')),catalog=await read('data/polls.json');catalog.polls=catalog.polls.filter(p=>!ADELAIDE_WAVES.some(w=>w.id===p.id));await mkdir(path.join(root,'data'));await writeFile(path.join(root,'data/polls.json'),JSON.stringify(catalog));
 const origin='https://example.test',handle=createNextHandler({packageRoot:fileURLToPath(new URL('../',import.meta.url)),storageRoot:root,origin});
 const url=origin+'/aplicaciones/observatorio-electoral/api/update?source=adelaide';assert.equal((await handle(new Request(url,{method:'POST'}))).status,403);
 const r=await handle(new Request(url,{method:'POST',headers:{Origin:origin},body:'{}'}));assert.equal(r.status,200);const out=await r.json();assert.equal(out.catalog.polls.length,catalog.polls.length+2);assert.equal(out.report.summary.newPolls,2);
 assert.equal((await handle(new Request(origin+'/aplicaciones/observatorio-electoral/api/update?source=unknown',{method:'POST',headers:{Origin:origin},body:'{}'}))).status,400);
});
test('Adelaide: actualización persistente dirigida conserva todo el catálogo anterior',async()=>{
 const root=await mkdtemp(path.join(os.tmpdir(),'adelaide-')),catalog=await read('data/polls.json');catalog.polls=catalog.polls.filter(p=>!ADELAIDE_WAVES.some(w=>w.id===p.id));catalog.asOf='2026-11-23';await mkdir(path.join(root,'data'));await writeFile(path.join(root,'data/polls.json'),JSON.stringify(catalog));await cp(new URL('../data/official-2023.json',import.meta.url),path.join(root,'data/official-2023.json'));
 const r=await updateAdelaide({root,today:'2026-11-29'});assert.equal(r.report.summary.newPolls,2);assert.equal(r.catalog.polls.length,catalog.polls.length+2);for(const p of catalog.polls)assert.deepEqual(r.catalog.polls.find(c=>c.id===p.id),p);const again=await updateAdelaide({root,today:'2026-11-29'});assert.equal(again.report.summary.newPolls,0);
});
