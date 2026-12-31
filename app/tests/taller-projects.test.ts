import test from 'node:test';
import assert from 'node:assert/strict';
import {catalog,categories,type TallerItem} from '../lib/taller';
import {groupTallerProjects,matchesTallerProject,projectForItem,sortTallerProjects} from '../lib/taller-projects';

const projects=groupTallerProjects(catalog);
test('agrupa formatos compartidos sin perder rutas ni mezclar obras',()=>{
  const slugs=projects.flatMap(p=>p.items.map(x=>x.slug)).sort();
  assert.deepEqual(slugs,catalog.map(x=>x.slug).sort());
  assert.equal(new Set(projects.map(p=>p.id)).size,projects.length);
  const bank=projectForItem(projects,'el-banco-que-se-quedo-sin-efectivo-video');
  assert.ok(bank);
  assert.deepEqual(bank.items.map(x=>x.kind),['video','interactivo']);
  assert.equal(projectForItem(projects,'el-banco-que-se-quedo-sin-efectivo-r91'),bank);
  const cell=projectForItem(projects,'la-celula-por-dentro-video');
  assert.equal(cell?.title,'La célula por dentro');
  assert.equal(cell?.items.length,2);
});
test('no confunde títulos parecidos ni recursos de distintas secciones',()=>{
  const base:TallerItem={slug:'a',title:'Mismo título',category:'ciencia',kind:'interactivo',description:'Prueba',date:'2026-01-01',resource:'a.html'};
  assert.equal(groupTallerProjects([base,{...base,slug:'b',resource:'b.html'},{...base,slug:'c',category:'historia'}]).length,3);
});
test('la sección ordena todas las obras y encuentra tildes y formatos',()=>{
  const section=projects.filter(p=>p.category==='economia');
  const sorted=sortTallerProjects(section,'title');
  const collator=new Intl.Collator('es',{sensitivity:'base',numeric:true,ignorePunctuation:true});
  for(let i=1;i<sorted.length;i++) assert.ok(collator.compare(sorted[i-1].title,sorted[i].title)<=0);
  const bank=projectForItem(projects,'el-banco-que-se-quedo-sin-efectivo-video')!;
  assert.ok(matchesTallerProject(bank,'BANCO','video',categories.economia));
  assert.ok(matchesTallerProject(bank,'economia','interactivo',categories.economia));
  assert.equal(matchesTallerProject(bank,'','ficha',categories.economia),false);
  assert.ok(projects.length<catalog.length);
});

test('agrupa recursos distintos de una misma obra solo con identidad explícita',()=>{
  const escalera=projectForItem(projects,'la-escalera-rota-r101')!;
  assert.deepEqual(escalera.items.map(x=>x.kind),['interactivo','ficha']);
  assert.equal(projectForItem(projects,'la-escalera-rota-r102'),escalera);
  const brujula=projectForItem(projects,'el-consejo-de-brujula-r103')!;
  assert.equal(projectForItem(projects,'el-consejo-de-brujula-r104'),brujula);
  assert.notEqual(brujula,escalera);
  assert.deepEqual(brujula.items.map(x=>x.formatLabel),['Abrir laboratorio','Guía del alumno']);
});
