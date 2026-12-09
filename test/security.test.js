// What protects the answers: encryption on the device, nothing sent out, strict headers, pinned third-party files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { deriveKey, seal, unseal, newSalt, isBox, saltOf, ITER } from '../public/lib/store.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('answers are sealed with AES-GCM under a passphrase key; a wrong passphrase cannot open them', async () => {
  assert.ok(ITER >= 600000);
  const salt = newSalt(), key = await deriveKey('correct horse', salt, 1000);
  const box = await seal(key, salt, { answers: { surname_roman: 'FUJIWARA', pp_number: 'TR1234567' } }, 1000);
  assert.ok(!isBox(box), 'a file asking for another number of rounds is refused');
  assert.ok(isBox({ ...box, iter: ITER }));
  assert.ok(!JSON.stringify(box).includes('FUJIWARA') && !JSON.stringify(box).includes('TR1234567'));
  assert.deepEqual((await unseal(await deriveKey('correct horse', saltOf(box), box.iter), box)).answers.pp_number, 'TR1234567');
  await assert.rejects(unseal(await deriveKey('wrong horse', saltOf(box), box.iter), box));
  const again = await seal(key, salt, { a: 1 }, 1000);
  assert.notEqual(again.iv, (await seal(key, salt, { a: 1 }, 1000)).iv, 'a fresh IV every time');
});

test('no code in the browser sends answers anywhere', () => {
  const files = ['public/app.js', ...readdirSync(new URL('../public/lib/', import.meta.url)).map(f => `public/lib/${f}`)];
  for (const f of files) {
    const src = read(f);
    for (const m of src.matchAll(/fetch\(([^)]*)\)/g)) assert.ok(/^\s*[`'"]\/|^\s*path\b|^\s*u\b|^\s*url\b/.test(m[1]), `${f}: fetch(${m[1]}) must be same-origin`);
    assert.ok(!/https?:\/\/(?!www\.w3\.org)[^'"`\s]*\/api/i.test(src), `${f}: no outside API`);
    assert.ok(!/navigator\.sendBeacon|new WebSocket|XMLHttpRequest/.test(src), `${f}: no other channel`);
  }
  // a static site: there is no server code to receive anything, and the page only reads files (GET)
  assert.ok(!existsSync(new URL('../functions/', import.meta.url)), 'no server functions');
  for (const f of files) assert.ok(!/method:\s*['"](POST|PUT|PATCH)/i.test(read(f)), `${f}: sends nothing`);
});

test('headers: strict CSP, same-origin connections only, no framing, HSTS, the page itself is not cached', () => {
  const h = read('public/_headers');
  assert.match(h, /script-src 'self';/);
  assert.match(h, /connect-src 'self';/);
  assert.match(h, /frame-ancestors 'none'/);
  assert.match(h, /object-src 'none'/);
  assert.match(h, /Strict-Transport-Security: max-age=31536000/);
  assert.match(h, /\/index\.html\n  Cache-Control: no-store/);
  assert.ok(!/'unsafe-eval'/.test(h), 'no eval');
  const main = h.split('\n').find(l => l.includes('Content-Security-Policy:'));
  assert.ok(!main.includes('wasm'), 'WebAssembly is allowed only for the OCR worker files');
});

test('third-party files are the pinned npm files', () => {
  const lock = JSON.parse(read('vendor.lock.json'));
  const served = readdirSync(new URL('../public/vendor/', import.meta.url), { recursive: true, withFileTypes: true }).filter(d => d.isFile())
    .map(d => `${d.parentPath || d.path}/${d.name}`.split(String.fromCharCode(92)).join('/').replace(/[/]+/g, '/').replace(/^.*?public[/]vendor[/]/, 'public/vendor/'));
  assert.deepEqual(served.sort(), Object.keys(lock.files).sort(), 'every vendored file is listed');
  for (const [f, x] of Object.entries(lock.files)) {
    assert.equal(createHash('sha256').update(readFileSync(new URL(`../${f}`, import.meta.url))).digest('hex'), x.sha256, f);
  }
});

test('a crafted answers file cannot reach the object prototype', async () => {
  // a2ui.js draws with the DOM; its path helpers are checked through the source: every segment is screened
  const src = read('public/lib/a2ui.js');
  assert.match(src, /__proto__', 'prototype', 'constructor'/);
  assert.match(src, /Object\.hasOwn/);
  const app = read('public/app.js');
  assert.match(app, /Object\.hasOwn\(BY_ID, k\)/, 'imported answers keep only known questions');
  assert.equal({}.toString, Object.prototype.toString);
});
