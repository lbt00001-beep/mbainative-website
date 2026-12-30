import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {join} from 'node:path';

const catalog=JSON.parse(readFileSync('data/taller-catalog.json','utf8'));
const categories=new Set(['industria','empresa','economia','ciencia','historia','educacion']);

test('el catálogo del taller tiene identificadores únicos y categorías conocidas',()=>{
  assert.equal(new Set(catalog.map(x=>x.slug)).size,catalog.length);
  for(const item of catalog){
    assert.match(item.slug,/^[a-z0-9-]+$/);
    assert.ok(categories.has(item.category));
    assert.ok(['interactivo','ficha','video'].includes(item.kind));
    assert.ok(item.title && item.description);
  }
});
test('cada recurso publicado existe y los vídeos tienen reproductor',()=>{
  for(const item of catalog){
    if(item.kind==='video'){
      assert.ok(item.driveId || (item.media && existsSync(join('public',item.media))));
      if(item.poster)assert.ok(existsSync(join('public',item.poster)));
    }else{
      assert.match(item.resource,/^[a-z0-9-]+\.html$/);
      assert.ok(existsSync(join('taller-content',item.resource)),item.slug);
    }
  }
});
test('los recursos públicos no contienen enlaces privados ni nombres personalizados',()=>{
  for(const item of catalog.filter(x=>x.resource)){
    const content=readFileSync(join('taller-content',item.resource),'utf8');
    assert.doesNotMatch(content,/\bLuis\b|lbt00001|chatgpt\.com|libfile_/i,item.slug);
  }
});
