import test from 'node:test';
import assert from 'node:assert/strict';
import { createPractice } from '../public/practice.mjs';
const items = [
  {id:'w1',text:'Water.',kind:'word',group:'Needs',guided:'./audio/guided/w1.mp3',togetherAt:4,turnAt:8},
  {id:'w2',text:'Coffee.',kind:'word',group:'Food',guided:'./audio/guided/w2.mp3',togetherAt:4,turnAt:8},
  {id:'p1',text:'I need water.',kind:'phrase',group:'Needs',guided:'./audio/guided/p1.mp3',togetherAt:4,turnAt:8}
];
function setup() {
  let state;
  const player={pause(){},play(){return Promise.resolve();},currentTime:0};
  const app=createPractice(player,s=>{state=s;},items);
  return {app,player,get state(){return state;}};
}
test('Next mixes words and phrases instead of hiding phrases behind hundreds of words', async()=>{
  const c=setup();
  await c.app.next();
  assert.equal(c.state.text,'I need water.');
  await c.app.hear();
  assert.equal(c.state.text,'I need water.');
  await c.app.next();
  assert.equal(c.state.text,'Coffee.');
  await c.app.next();
  assert.equal(c.state.text,'Water.');
});
test('Stop cancels immediately and stale callbacks cannot restart or overwrite a later lesson', async()=>{
  const c=setup(); let pauses=0; c.player.pause=()=>{pauses++;};
  await c.app.hear(); const staleEnd=c.player.onended; const staleTime=c.player.ontimeupdate;
  c.app.stop();
  assert.equal(c.state.active,false);
  assert.equal(c.state.status,'Stopped. Tap Hear again when you are ready.');
  assert.ok(pauses>=2);
  staleEnd(); staleTime();
  assert.equal(c.state.status,'Stopped. Tap Hear again when you are ready.');
  await c.app.next(); staleEnd();
  assert.equal(c.state.text,'I need water.');
  assert.equal(c.state.status,'Listen first.');
});

test('a rejected or failed audio load remains retryable without advancing', async()=>{
  const c=setup(); c.player.play=()=>Promise.reject(new Error('blocked'));
  await c.app.hear();
  assert.equal(c.state.status,'No sound? Turn up volume, then tap Hear again.');
  assert.equal(c.state.index,0);
  c.player.play=()=>Promise.resolve(); await c.app.hear(); c.player.onerror();
  assert.equal(c.state.status,'Audio could not load. Reconnect, then tap Hear again.');
});

test('an old rejected play cannot overwrite a newer lesson', async()=>{
  const c=setup(); let rejectOld;
  c.player.play=()=>new Promise((_,reject)=>{rejectOld=reject;});
  const old=c.app.hear(); c.player.play=()=>Promise.resolve();
  await c.app.next(); rejectOld(new Error('interrupted')); await old;
  assert.equal(c.state.text,'I need water.'); assert.equal(c.state.status,'Listen first.');
});
test('choosing words, phrases, or a topic speaks the choice and filters the library', async()=>{
 const c=setup();
 assert.equal(await c.app.choose('phrase'),true);
 assert.equal(c.state.total,1); assert.equal(c.state.text,'I need water.');
 assert.equal(c.player.src,'./audio/guide/phrases.mp3');
 c.player.onended(); assert.equal(c.state.active,false);
 await c.app.hear(); assert.equal(c.player.src,'./audio/guided/p1.mp3');
 await c.app.choose('group:Needs'); assert.equal(c.state.total,2);
 assert.equal(c.player.src,'./audio/guide/group-needs.mp3');
 assert.equal(await c.app.choose('group:missing'),false); assert.equal(c.state.total,2);
 await c.app.choose('word'); assert.equal(c.state.total,2);
 await c.app.choose('all'); assert.equal(c.state.total,3);
});
test('spoken Help and Choose practice stop any current model', async()=>{
 const c=setup(); await c.app.hear(); const old=c.player.onended;
 await c.app.help(); assert.equal(c.player.src,'./audio/guide/help.mp3?v=3');
 old(); assert.equal(c.state.status,'Listen to the instructions.');
 await c.app.explainChoice(); assert.equal(c.player.src,'./audio/guide/choose.mp3');
});
test('restores the selected practice and position without autoplay, and ignores stale saved state',()=>{
 let state; let plays=0; const player={pause(){},play(){plays++;return Promise.resolve();}};
 createPractice(player,s=>{state=s;},items,{filter:'word',id:'w2'});
 assert.equal(state.text,'Coffee.'); assert.equal(state.filter,'word'); assert.equal(plays,0);
 createPractice(player,s=>{state=s;},items,{filter:'group:removed',id:'bad'});
 assert.equal(state.text,'Water.'); assert.equal(state.filter,'all');
});
