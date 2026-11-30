import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';

const moduleURL = new URL('../public/practice.mjs', import.meta.url);

test('Next advances and speaks; replay stays put; the full sequence wraps', async () => {
  const { createPractice, phrases } = await import(moduleURL);
  let state; let plays = 0;
  const player = { pause() {}, play() { plays++; return Promise.resolve(); } };
  const app = createPractice(player, s => { state = s; });
  assert.equal(typeof app.next, 'function');
  await app.next();
  assert.equal(state.text, phrases[1]);
  assert.equal(plays, 1);
  await app.hear();
  assert.equal(state.text, phrases[1]);
  assert.equal(plays, 2);
  for (let i = 1; i < phrases.length; i++) await app.next();
  assert.equal(state.index, 0);
  assert.equal(state.text, phrases[0]);
});
test('failed audio is actionable and can be retried without advancing', async () => {
  const { createPractice } = await import(moduleURL);
  let state;
  const player = { pause() {}, play() { return Promise.reject(new Error('blocked')); } };
  const app = createPractice(player, s => { state = s; });
  await app.hear();
  assert.equal(state.status, 'No sound? Turn up volume, then tap Hear again.');
  assert.equal(state.index, 0);
  player.play = () => Promise.resolve();
  await app.hear();
  assert.equal(state.status, 'Listen…');
  player.onerror();
  assert.equal(state.status, 'Audio could not load. Reconnect, then tap Hear again.');
});

test('a superseded playback failure cannot overwrite the new phrase', async () => {
  const { createPractice } = await import(moduleURL);
  let state; let rejectOld;
  const player = { pause() {}, play() { return new Promise((_, reject) => { rejectOld = reject; }); } };
  const app = createPractice(player, s => { state = s; });
  const old = app.hear();
  const oldEnd = player.onended;
  player.play = () => Promise.resolve();
  await app.next();
  rejectOld(new Error('interrupted'));
  await old;
  oldEnd();
  assert.equal(state.text, 'Yes.');
  assert.equal(state.status, 'Listen…');
});

test('practice starts with one word, silently, until Hear is pressed', async () => {
  assert.ok(existsSync(moduleURL), 'practice module must exist');
  const { createPractice } = await import(moduleURL);
  let state; let plays = 0;
  const player = { pause() {}, play() { plays++; return Promise.resolve(); }, currentTime: 0 };
  const app = createPractice(player, s => { state = s; });
  assert.equal(state.text, 'Hello.');
  assert.equal(state.status, 'Tap Hear it to begin.');
  assert.equal(plays, 0);
  await app.hear();
  assert.equal(plays, 1);
  assert.match(player.src, /audio\/01\.mp3$/);
  player.onended();
  assert.equal(state.status, 'Your turn. Take your time.');
  assert.equal(state.text, 'Hello.');
});
