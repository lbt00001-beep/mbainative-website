import test from 'node:test';
import assert from 'node:assert/strict';
import {calculateCosts,calculateOrganisation,decideAutonomy,costDefaults,organisationDefaults,autonomyDefaults} from '../lib/mbai-labs';
import {CURRICULUM} from '../data/curriculum';
import {DOCTRINE_EXTENSIONS} from '../data/doctrine-extensions';
import {PRINCIPLES_EN} from '../data/principles-en';
import {SOURCES,REVIEWS} from '../data/doctrine-v2';
import {learningRoutes} from '../lib/mbai-locale';
import {pages,pageMetadata} from '../lib/seo';
test('cost model accounts for every component and manual fallback without double counting',()=>{
 const v={...costDefaults,n:100,manual:60,wage:60,input:1000000,output:1000000,inputPrice:2,outputPrice:8,cached:50,cachePrice:0,attempts:2,review:6,accept:80,fixed:100,error:5,tools:1,setup:1200,months:12};
 const r=calculateCosts(v);assert.equal(r.baseline,6000);assert.equal(r.inference,1800);assert.equal(r.tools,200);assert.equal(r.review,600);assert.ok(Math.abs(r.fallback-1300)<1e-8);assert.ok(Math.abs(r.total-4100)<1e-8);assert.ok(Math.abs(r.perCase!-41)<1e-8);
});
test('zero volume retains fixed costs but has no per-case denominator; rejection still requires manual work',()=>{
 const zero=calculateCosts({...costDefaults,n:0});assert.equal(zero.perCase,null);assert.equal(zero.inference,0);assert.equal(zero.total,costDefaults.fixed+costDefaults.setup/costDefaults.months);
 const rejected=calculateCosts({...costDefaults,accept:0});assert.ok(rejected.total>rejected.baseline);
 assert.throws(()=>calculateCosts({...costDefaults,accept:101}),RangeError);assert.throws(()=>calculateCosts({...costDefaults,attempts:0}),RangeError);assert.throws(()=>calculateCosts({...costDefaults,n:NaN}),RangeError);assert.throws(()=>calculateCosts({...costDefaults,months:0}),RangeError);
});
test('organisation model exposes a human bottleneck including delegated exception work',()=>{
 const r=calculateOrganisation({...organisationDefaults,daily:100,minutes:20,delegated:100,exceptions:50,review:5,people:1,hours:5});assert.equal(r.humanHours,25);assert.equal(r.capacity,20);assert.equal(r.backlog,80);assert.equal(r.stable,false);assert.equal(r.requiredFte,5);
 const noPeople=calculateOrganisation({...organisationDefaults,people:0});assert.equal(noPeople.utilisation,null);assert.equal(noPeople.backlog,100);
 assert.equal(calculateOrganisation({...organisationDefaults,daily:0}).humanHours,0);
});
test('stop, identity, evidence, reservation and budget override human approval and autonomy',()=>{
 for(const mode of ['draft','approval','bounded'] as const){
  const v={...autonomyDefaults,mode,approved:true};
  assert.equal(decideAutonomy({...v,stop:true}),'stopped');assert.equal(decideAutonomy({...v,identity:false}),'blocked-identity');assert.equal(decideAutonomy({...v,evidence:false}),'blocked-evidence');assert.equal(decideAutonomy({...v,reserved:true}),'reserved');assert.equal(decideAutonomy({...v,amount:501}),'over-budget');
 }
 assert.equal(decideAutonomy({...autonomyDefaults,mode:'draft'}),'draft');assert.equal(decideAutonomy({...autonomyDefaults,reversible:false}),'needs-approval');assert.equal(decideAutonomy({...autonomyDefaults,reversible:false,approved:true}),'execute-approved');assert.equal(decideAutonomy(autonomyDefaults),'execute-bounded');
});
test('curriculum hours, evidence references, translations and route pairs remain coherent',()=>{
 assert.equal(CURRICULUM.reduce((n,m)=>n+m.hours,0),240);
 for(const m of CURRICULUM){assert.equal(m.guidedHours+m.practiceHours+m.readingHours,m.hours);assert.equal(m.units.length,4);for(const id of m.refs)assert.ok(SOURCES[id]);assert.ok(m.assessment.en&&m.assessment.es);}
 assert.deepEqual(PRINCIPLES_EN.map(p=>p.id),REVIEWS.map(p=>p.id));assert.deepEqual(DOCTRINE_EXTENSIONS.map(p=>p.id),[21,22,23,24,25]);for(const p of DOCTRINE_EXTENSIONS)for(const id of p.refs)assert.ok(SOURCES[id]);
 for(const [es,en] of Object.values(learningRoutes)){assert.ok(pages[es]&&pages[en]);assert.deepEqual(pageMetadata(es).alternates?.languages,pageMetadata(en).alternates?.languages);}
});

test('cyber resilience hypothesis and governance training reference appropriate sources',()=>{
 const p=DOCTRINE_EXTENSIONS.find(p=>p.id===25);assert.ok(p);assert.ok(p.test.es.includes('restauración'));assert.ok(p.test.en.includes('recovery'));assert.ok(p.refs.includes('csf'));
 const governance=CURRICULUM.find(m=>m.id==='gobernanza');assert.ok(governance);assert.ok(governance.refs.includes('csf'));assert.ok(governance.assessment.es.includes('recuperación'));
});
