import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
const url=new URL('../public/conversation.mjs',import.meta.url);
async function setup(){
 assert.ok(existsSync(url),'listening controller must exist');
 const {createConversation}=await import(url);
 const recognizers=[],spoken=[],commands=[],states=[];
 const createRecognizer=()=>{
  const r={start(){this.started=true;},stop(){this.stopped=true;},abort(){this.aborted=true;}};
  recognizers.push(r);return r;
 };
 const c=createConversation({createRecognizer,speak:async text=>{spoken.push(text);return true;},render:s=>states.push(s),getTarget:()=> 'I need water.',onCommand:command=>commands.push(command),pauseMs:8000});
 return {c,recognizers,spoken,commands,states,get r(){return recognizers.at(-1)},get state(){return states.at(-1)}};
}
function result(r,text,isFinal=true){const item=[{transcript:text,confidence:.2}];item.isFinal=isFinal;r.onresult({results:[item],resultIndex:0});}

test('listens to actual recognition results and speaks back the words, not invented praise',async()=>{
 const t=await setup();t.c.listen();t.r.onstart();
 assert.equal(t.state.phase,'listening');assert.equal(t.r.lang,'en-US');assert.equal(t.r.continuous,true);
 result(t.r,'I need water');t.c.finish();t.r.onend();await new Promise(resolve=>setImmediate(resolve));
 assert.match(t.spoken[0],/I heard: I need water/);
 assert.ok(!/perfect|correct|clear speech|well done|good job/i.test(t.spoken[0]));
 assert.equal(t.state.phase,'connecting');
 assert.equal(t.state.mode,'choice');
 t.c.stop();
});
test('voice choices drive Next, Repeat, Slower and Stop without buttons',async()=>{
 for(const [text,command] of [['next please','next'],['again','again'],['slower','slower']]){
  const t=await setup();t.c.listen('choice');t.r.onstart();result(t.r,text);t.c.finish();t.r.onend();
  await new Promise(resolve=>setImmediate(resolve));assert.deepEqual(t.commands,[command]);assert.equal(t.r.stopped,true);t.c.stop();
 }
 const t=await setup();t.c.listen('choice');result(t.r,'stop practice');t.c.finish();t.r.onend();await new Promise(resolve=>setImmediate(resolve));
 assert.equal(t.c.enabled,false);assert.equal(t.spoken.length,0);
});
test('practice speech is not mistaken for a Next command',async()=>{
 const t=await setup();t.c.listen();result(t.r,'next');t.c.finish();t.r.onend();await new Promise(resolve=>setImmediate(resolve));
 assert.deepEqual(t.commands,[]);assert.match(t.spoken[0],/I heard: next/);t.c.stop();
});
test('microphone denial is spoken honestly and never claims to have heard a word',async()=>{
 const t=await setup();t.c.listen();t.r.onerror({error:'not-allowed'});await new Promise(resolve=>setImmediate(resolve));
 assert.equal(t.state.phase,'error');assert.match(t.spoken[0],/microphone permission/i);
 assert.ok(!t.spoken.some(s=>s.includes('I heard:')));assert.equal(t.c.enabled,false);
});
test('empty recognition is not replaced with the expected phrase',async()=>{
 const t=await setup();t.c.listen();t.c.finish();t.r.onend();await new Promise(resolve=>setImmediate(resolve));
 assert.match(t.spoken[0],/could not make out/i);assert.ok(!t.spoken[0].includes('I need water'));
 t.c.stop();
});
test('Stop suppresses stale results and all later spoken replies',async()=>{
 const t=await setup();t.c.listen();const oldResult=t.r.onresult,oldEnd=t.r.onend;
 t.c.stop();oldResult({results:[[{transcript:'I need water'}]]});oldEnd();await new Promise(resolve=>setImmediate(resolve));
 assert.equal(t.spoken.length,0);assert.equal(t.c.enabled,false);assert.equal(t.r.aborted,true);
});
test('permission setup stops its microphone before an example plays',async()=>{
 const t=await setup();const pending=t.c.prepare();t.r.onstart();assert.equal(t.r.aborted,true);t.r.onend();
 assert.equal(await pending,true);assert.equal(t.c.enabled,true);assert.equal(t.spoken.length,0);t.c.stop();
});
test('a browser pause does not rush the reply and keeps subsequent words',async()=>{
 const t=await setup();t.c.listen();result(t.r,'I need water');const first=t.r;first.onend();
 assert.equal(t.spoken.length,0);await new Promise(resolve=>setTimeout(resolve,200));
 assert.notEqual(t.r,first);result(t.r,'please');t.c.finish();t.r.onend();await new Promise(resolve=>setImmediate(resolve));
 assert.match(t.spoken[0],/I heard: I need water please/);t.c.stop();
});
test('switching away during permission setup leaves listening off',async()=>{
 const t=await setup();const pending=t.c.prepare();t.c.pause();
 assert.equal(await pending,false);assert.equal(t.c.enabled,false);assert.equal(t.r.aborted,true);
});
