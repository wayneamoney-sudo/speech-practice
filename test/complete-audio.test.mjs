import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync,statSync} from 'node:fs';
import {prepareLibrary} from '../public/load-library.mjs';
const file=name=>new URL(`../public/${name}`,import.meta.url);
test('every example has a complete guided recording and spoken group choice',()=>{
 assert.ok(existsSync(file('guided.json')),'guided recordings must be built');
 const data=JSON.parse(readFileSync(file('library.json'),'utf8'));
 const cues=JSON.parse(readFileSync(file('guided.json'),'utf8'));
 const items=prepareLibrary(data,cues);
 assert.ok(items.length>=600);
 assert.equal(Object.keys(cues).length,items.length);
 for(const item of items){
  assert.ok(statSync(file(item.guided)).size>1000,`missing guided audio: ${item.id}`);
 }
 const names=['listen','together','turn','help','choose','all','words','phrases',...[...new Set(items.map(i=>i.group))].map(g=>'group-'+g.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''))];
 for(const name of names) assert.ok(statSync(file(`audio/guide/${name}.mp3`)).size>1000,`missing spoken guidance: ${name}`);
});
