import test from 'node:test';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = path => readFileSync(resolve(root, path), 'utf8');
const json = path => JSON.parse(read(path));
const expected = ['game-3d-quality', 'game-architecture', 'game-controls-camera', 'game-first-play',
  'game-performance', 'game-save-check', 'game-test-triage', 'improve-workflows', 'pr-review-rebase'];

test('the manifest, folders and README agree on all standalone skills', () => {
  assert.deepEqual(readdirSync(resolve(root, 'skills')).sort(), expected);
  for (const name of expected) {
    const path = 'skills/' + name + '/SKILL.md';
    const match = read(path).replaceAll('\r\n', '\n').match(/^---\nname: "([a-z0-9-]+)"\ndescription: "([^"\n]+)"\n---\n/);
    assert.ok(match, path);
    assert.equal(match[1], name);
    assert.ok(match[2].length <= 1024);
    assert.ok(read('README.md').includes('(' + path + ')'));
  }
});

test('each relative reference is bundled with its skill', () => {
  function check(dir, boundary) {
    for (const item of readdirSync(dir, { withFileTypes: true })) {
      const file = resolve(dir, item.name);
      assert.ok(!item.isSymbolicLink(), file);
      if (item.isDirectory()) check(file, boundary);
      if (!file.endsWith('.md')) continue;
      for (const [, ref] of read(file).matchAll(/\]\(([^)]+)\)/g)) {
        if (ref.startsWith('https://') || ref.startsWith('#')) continue;
        const dest = resolve(dirname(file), ref.split('#')[0]);
        assert.ok(!relative(boundary, dest).split(sep).includes('..'), ref);
        assert.ok(existsSync(dest), ref);
      }
    }
  }
  for (const name of expected) {
    const dir = resolve(root, 'skills', name);
    check(dir, dir);
  }
});

test('both plugins install from the same local marketplace root', () => {
  const codex = json('.codex-plugin/plugin.json');
  const claude = json('.claude-plugin/plugin.json');
  assert.equal(claude.version, codex.version);
  assert.equal(codex.skills, './skills/');
  for (const [platform, path] of [['codex', '.agents/plugins'], ['claude', '.claude-plugin']]) {
    const manifest = json(path + '/marketplace.json');
    assert.equal(manifest.name, 'playtest-tools');
    assert.equal(manifest.plugins.length, 1);
    const [plugin] = manifest.plugins;
    assert.equal(plugin.name, 'game-playtest-skills');
    assert.equal(plugin.name, claude.name);
    assert.equal(plugin.name, codex.name);
    assert.equal(platform === 'codex' ? plugin.source.path : plugin.source, './');
  }
});

test('CLI helpers can be imported from stdin without running a demo', () => {
  const output = execFileSync(process.execPath, ['--input-type=module', '-'], {
    cwd: root,
    encoding: 'utf8',
    input: `
      import './skills/game-performance/scripts/frame-gaps.mjs';
      import './skills/game-architecture/scripts/trace-startup.mjs';
      import './skills/game-save-check/scripts/sale-replay.mjs';
      import './skills/pr-review-rebase/scripts/compare-replay.mjs';
      import './skills/game-test-triage/scripts/check-run.mjs';
    `,
  });
  assert.equal(output, '');
});
