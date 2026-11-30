import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
const url=new URL('../public/load-library.mjs',import.meta.url);
const item={id:'w001',text:'Water.',kind:'word',group:'Everyday words',audio:'./audio/library/w001.mp3'};
const cues={w001:{audio:'./audio/guided/w001.mp3',togetherAt:4,turnAt:8,duration:15}};
test('library loader binds each item to its verified guided recording',async()=>{
 assert.ok(existsSync(url),'library loader missing');
 const {prepareLibrary}=await import(url);
 const result=prepareLibrary([item],cues);
 assert.equal(result[0].guided,cues.w001.audio);
 assert.equal(result[0].turnAt,8);
});
test('library loader rejects missing cues, unsafe paths, duplicates and invalid timings',async()=>{
 assert.ok(existsSync(url),'library loader missing');
 const {prepareLibrary}=await import(url);
 for(const [data,meta] of [[[],{}],[[item],{}],[[item,item],cues],[[{...item,audio:'https://example.com/audio.mp3'}],cues],[[item],{w001:{...cues.w001,turnAt:2}}],[[{...item,text:''}],cues],[[{...item,id:'../escape'}],cues]]){
  assert.throws(()=>prepareLibrary(data,meta));
 }
});
