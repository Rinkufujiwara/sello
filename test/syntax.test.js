// Every script the browser loads must parse: the unit tests import lib/, but app.js only runs in the page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';

test('every browser script parses', () => {
  const files = ['public/app.js', ...readdirSync('public/lib').filter(f => f.endsWith('.js')).map(f => `public/lib/${f}`)];
  for (const f of files) assert.doesNotThrow(() => execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' }), f);
});
