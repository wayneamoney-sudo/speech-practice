import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const libraryURL = new URL('../public/library.json', import.meta.url);
const groups = ['Everyday words', 'Food and drink', 'Around home', 'People and places', 'Actions', 'Feelings and needs', 'Everyday phrases', 'Conversations'];

test('library offers at least 600 unique adult everyday practice models', () => {
  assert.ok(existsSync(libraryURL), 'library.json must exist');
  const items = JSON.parse(readFileSync(libraryURL, 'utf8'));
  assert.ok(Array.isArray(items));
  assert.ok(items.length >= 600, `only ${items.length} models`);
  const ids = new Set();
  const texts = new Set();
  for (const item of items) {
    assert.deepEqual(Object.keys(item).sort(), ['audio', 'group', 'id', 'kind', 'text']);
    assert.match(item.id, /^[wp]\d{3,}$/);
    assert.ok(!ids.has(item.id), `duplicate ID: ${item.id}`);
    ids.add(item.id);
    assert.equal(typeof item.text, 'string');
    assert.equal(item.text.trim(), item.text);
    const normalized = item.text.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, '').replace(/\s+/g, ' ').trim();
    assert.ok(normalized.length > 0);
    assert.ok(!texts.has(normalized), `duplicate text: ${item.text}`);
    texts.add(normalized);
    assert.ok(groups.includes(item.group), `unknown group: ${item.group}`);
    assert.ok(['word', 'phrase'].includes(item.kind));
    assert.equal(item.id[0], item.kind === 'word' ? 'w' : 'p');
    assert.equal(item.audio, `./audio/library/${item.id}.mp3`);
    assert.match(item.audio, /^\.\/audio\/library\/[wp]\d{3,}\.mp3$/);
    if (item.kind === 'word') assert.match(item.text, /^\p{L}+(?:[-’']\p{L}+)*$/u);
    else assert.ok(item.text.split(/\s+/).length >= 2, `phrase is only one word: ${item.text}`);
  }
  assert.ok(items.filter(item => item.kind === 'word').length >= 250);
  assert.ok(items.filter(item => item.kind === 'phrase').length >= 250);
  for (const group of groups) assert.ok(items.filter(item => item.group === group).length >= 20, `${group} needs examples`);
});

test('every model and spoken guide has valid MP3 audio', () => {
  const items = JSON.parse(readFileSync(libraryURL, 'utf8'));
  const guideNames = ['intro', 'listen', 'together', 'turn', 'help', 'choose', 'all', 'words', 'phrases', ...groups.map(group => `group-${group.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`)];
  const paths = [...items.map(item => item.audio), ...guideNames.map(name => `./audio/guide/${name}.mp3`)];
  for (const path of paths) {
    const url = new URL(path, new URL('../public/', import.meta.url));
    assert.ok(existsSync(url), `missing audio: ${path}`);
    assert.ok(statSync(url).size > 1000, `undersized audio: ${path}`);
    const probe = spawnSync('/opt/homebrew/bin/ffprobe', ['-v', 'error', '-show_entries', 'format=duration:stream=codec_name,codec_type', '-of', 'json', url.pathname], { encoding: 'utf8', timeout: 15000 });
    assert.equal(probe.status, 0, `ffprobe failed: ${path}: ${probe.stderr}`);
    const metadata = JSON.parse(probe.stdout);
    assert.ok(Number(metadata.format.duration) > 0, `no duration: ${path}`);
    assert.ok(metadata.streams.some(stream => stream.codec_type === 'audio' && stream.codec_name === 'mp3'), `not MP3 audio: ${path}`);
  }
});
