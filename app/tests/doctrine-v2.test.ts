import assert from 'node:assert/strict';
import test from 'node:test';
import { DOCTRINES } from '../data/doctrines';
import { REVIEWS, SOURCES, MODULES, SECTORS, reviewFor } from '../data/doctrine-v2';
test('each historic principle has exactly one reviewed principle',()=>{
 assert.deepEqual(REVIEWS.map(r=>r.id).sort((a,b)=>a-b),DOCTRINES.map(r=>r.id).sort((a,b)=>a-b));
 for(const d of DOCTRINES){const r=reviewFor(d.id);assert.ok(r);assert.ok(r.test.length>20);assert.ok(r.metric.length>5);assert.ok(r.refs.length>0);}
});
test('all references have HTTPS URLs and evidence classifications',()=>{
 for(const r of REVIEWS)for(const id of r.refs){assert.ok(SOURCES[id]);assert.equal(new URL(SOURCES[id].url).protocol,'https:');assert.ok(SOURCES[id].kind);}
});
test('curriculum and sectors have assessable outcomes',()=>{
 assert.equal(MODULES.length,6);assert.equal(SECTORS.length,6);
 for(const m of MODULES)assert.ok(m.deliverable);
 for(const s of SECTORS){assert.ok(s.control);assert.ok(s.metric);}
});
