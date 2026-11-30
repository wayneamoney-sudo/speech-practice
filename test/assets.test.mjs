import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
const file = name => new URL(`../public/${name}`, import.meta.url);

test('phone entry point provides spoken help, Stop, practice choices and installation metadata', () => {
  assert.ok(existsSync(file('index.html')), 'phone entry point must exist');
  const html = readFileSync(file('index.html'), 'utf8');
  assert.match(html, /name="viewport"/);
  assert.match(html, /rel="manifest"/);
  assert.match(html, /id="hear"/);
  assert.match(html, /id="next"/);
  for (const id of ['stop','help','choose','choices','retry']) assert.ok(html.includes(`id="${id}"`), `missing ${id} control`);
  assert.ok(!html.includes('of 24'));
  assert.match(html, /app\.mjs\?v=2/);
  assert.match(html, /<audio[^>]*playsinline/);
  assert.match(html, /<noscript>/);
  assert.ok(!html.includes('user-scalable=no'));
  const manifest = JSON.parse(readFileSync(file('manifest.webmanifest'), 'utf8'));
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.start_url, './');
  for (const icon of manifest.icons) assert.ok(existsSync(file(icon.src)));
});
