import test from 'node:test';
import assert from 'node:assert/strict';
import { createPractice } from '../public/practice.mjs';

const items = [
  {id:'w001',text:'Water.',kind:'word',group:'Everyday words',audio:'./audio/library/w001.mp3',guided:'./audio/guided/w001.mp3',togetherAt:4,turnAt:8},
  {id:'w002',text:'Coffee.',kind:'word',group:'Food and drink',audio:'./audio/library/w002.mp3',guided:'./audio/guided/w002.mp3',togetherAt:4,turnAt:8},
  {id:'p001',text:'I need some water.',kind:'phrase',group:'Everyday phrases',audio:'./audio/library/p001.mp3',guided:'./audio/guided/p001.mp3',togetherAt:4,turnAt:8}
];
function setup() {
  let state;
  const player = { pause(){},play(){return Promise.resolve();},currentTime:0,paused:true };
  const app = createPractice(player, s => {state=s;}, items);
  return {player,app,get state(){return state;}};
}
test('starts silent, then plays a complete spoken lesson from the supplied library', async () => {
  const ctx=setup();
  assert.equal(ctx.state.text,'Water.');
  assert.equal(ctx.state.total,3);
  assert.equal(ctx.state.active,false);
  await ctx.app.hear();
  assert.equal(ctx.player.src,'./audio/guided/w001.mp3');
  assert.equal(ctx.state.status,'Listen first.');
  ctx.player.currentTime=4.5;
  ctx.player.ontimeupdate();
  assert.equal(ctx.state.status,'Say it with me.');
  ctx.player.currentTime=8.5;
  ctx.player.ontimeupdate();
  assert.equal(ctx.state.status,'Now you try. Take your time.');
  ctx.player.onended();
  assert.equal(ctx.state.active,false);
  assert.equal(ctx.state.text,'Water.');
});
