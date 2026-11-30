import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { phrases } from '../public/practice.mjs';
const file = name => new URL(`../public/${name}`, import.meta.url);

test('phone entry point provides two usable controls and installation metadata', () => {
  assert.ok(existsSync(file('index.html')), 'phone entry point must exist');
  const html = readFileSync(file('index.html'), 'utf8');
  assert.match(html, /name="viewport"/);
  assert.match(html, /rel="manifest"/);
  assert.match(html, /id="hear"/);
  assert.match(html, /id="next"/);
  assert.match(html, /<audio[^>]*playsinline/);
  assert.match(html, /<noscript>/);
  assert.ok(!html.includes('user-scalable=no'));
  const manifest = JSON.parse(readFileSync(file('manifest.webmanifest'), 'utf8'));
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.start_url, './');
  for (const icon of manifest.icons) assert.ok(existsSync(file(icon.src)));
});

test('every word and phrase has a real audio file', () => {
  assert.equal(new Set(phrases).size, phrases.length);
  assert.ok(phrases.some(p => p.split(' ').length > 3));
  for (let i = 0; i < phrases.length; i++) {
    const audio = file(`audio/${String(i + 1).padStart(2, '0')}.mp3`);
    assert.ok(existsSync(audio), `missing audio for ${phrases[i]}`);
    assert.ok(statSync(audio).size > 1000, `empty audio for ${phrases[i]}`);
  }
});
