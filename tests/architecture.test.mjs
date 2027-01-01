import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { trace } from '../skills/game-architecture/scripts/trace-startup.mjs';

const root = fileURLToPath(new URL('../skills/game-architecture/', import.meta.url));
const file = join(root, 'examples', 'manifest.json');
const example = () => JSON.parse(readFileSync(file, 'utf8'));
const entry = 'start.html';
const asset = 'assets/offers.css';

test('a shared view stays dynamic until an early import makes it static', () => {
  const data = example();
  assert.equal(trace(data, entry, asset).result, 'DYNAMIC ROUTE');
  assert.equal(trace(data, entry, 'assets/offers.js').result, 'DYNAMIC ROUTE');
  assert.equal(trace(data, entry, 'assets/hud.css').result, 'STATIC ROUTE');
  data.hud.imports = ['bridge'];
  data.bridge = { file: 'bridge.js', imports: ['hud', 'offers'] };
  assert.deepEqual(trace(data, entry, asset), {
    result: 'STATIC ROUTE', path: [entry, 'hud', 'bridge', 'offers'],
  });
  assert.equal(trace(data, entry, 'assets/shop.js').result, 'DYNAMIC ROUTE');
});

test('a startup stylesheet alone can make a deferred view partly eager', () => {
  const data = example();
  data.hud.css.push(asset);
  assert.deepEqual(trace(data, entry, asset).path, [entry, 'hud']);
  assert.equal(trace(data, entry, 'assets/offers.js').result, 'DYNAMIC ROUTE');
});

test('a missing asset, invalid entry or broken graph cannot pass as deferred', () => {
  const data = example();
  assert.throws(() => trace(data, entry, 'stale.css'));
  assert.throws(() => trace(data, 'shop', asset));
  data[entry].dynamicImports = [];
  assert.equal(trace(data, entry, asset).result, 'UNREACHABLE');
  for (const bad of [null, 'hud', ['absent'], [{}]]) {
    data.hud.imports = bad;
    assert.throws(() => trace(data, entry, asset));
  }
});

test('the installed CLI distinguishes dynamic, static and inconclusive results', t => {
  const dir = mkdtempSync(join(tmpdir(), 'game-architecture-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const link = join(dir, 'installed');
  symlinkSync(root, link, 'junction');
  const cli = path => spawnSync(process.execPath, [join(link, 'scripts', 'trace-startup.mjs'),
    file, entry, path], { cwd: dir, encoding: 'utf8' });
  assert.equal(cli(asset).status, 0);
  assert.equal(cli('assets/hud.css').status, 1);
  assert.equal(cli('absent').status, 2);
});
