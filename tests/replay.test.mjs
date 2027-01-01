import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const skill = fileURLToPath(new URL('../skills/pr-review-rebase/', import.meta.url));

function history(t) {
  const home = mkdtempSync(join(tmpdir(), 'review trial '));
  t.after(() => rmSync(home, { recursive: true, force: true }));
  const cwd = join(home, 'repo');
  mkdirSync(cwd);
  const env = { PATH: process.env.PATH, HOME: home, GIT_CONFIG_NOSYSTEM: '1', LC_ALL: 'C' };
  const options = { cwd, env, encoding: 'utf8', stdio: 'pipe' };
  const git = (...args) => execFileSync('git', args, options).trim();
  const head = () => git('rev-parse', 'HEAD');
  function commit(file, value) {
    writeFileSync(join(cwd, file), value + '\n');
    git('add', '--', file);
    git('commit', '-qm', value);
    return head();
  }
  function compare(status, ...ids) {
    const cli = join(skill, 'scripts', 'compare-replay.mjs');
    const result = spawnSync(process.execPath, [cli, ...ids], options);
    assert.equal(result.status, status, result.stderr || result.stdout);
    if (status !== 2) return JSON.parse(result.stdout);
    assert.equal(result.stdout, '');
    assert.match(result.stderr, /inconclusive/i);
    return result.stderr;
  }
  git('init', '-q', '-b', 'main');
  git('config', 'user.name', 'Reviewer');
  git('config', 'user.email', 'review@example.invalid');
  const base = commit('badge', 'none');
  git('switch', '-qc', 'feature');
  return { git, head, commit, compare, base, home, options };
}

test('a rebase can lose a merge-only decision while the change counts stay identical', t => {
  const { git, head, commit, compare, base } = history(t);
  commit('badge', 'bronze');
  git('switch', '-qc', 'course', base);
  commit('route', 'bridge');
  git('switch', '-q', 'feature');
  git('merge', '--no-ff', '--no-commit', 'course');
  const original = commit('badge', 'silver');
  git('switch', '-q', 'main');
  const target = commit('weather', 'clear');
  git('rebase', '-q', 'main', 'feature');
  const candidate = head();
  assert.equal(git('diff', '--shortstat', base, original), git('diff', '--shortstat', target, candidate));
  const result = compare(1, base, original, target, candidate);
  assert.deepEqual(result.merges, [original]);
  assert.equal(result.match, false);
  assert.equal(result.paths, 'M\tbadge');
  assert.equal(head(), candidate);
  assert.equal(git('status', '--porcelain'), '');

  const fixed = commit('badge', 'silver');
  const control = compare(0, base, original, target, fixed);
  assert.equal(control.match, true);
  assert.equal(control.actual, result.reference);
  assert.equal(control.paths, '');
});

test('a child replay after a squash keeps later changes to the parent file', t => {
  const { git, head, commit, compare } = history(t);
  commit('badge', 'bronze');
  const parent = commit('badge', 'silver');
  const child = commit('route', 'cave');
  git('switch', '-q', 'main');
  git('merge', '--squash', parent);
  git('commit', '-qm', 'Award a badge');
  const target = commit('badge', 'gold');
  git('rebase', '-q', '--onto', target, parent, 'feature');
  compare(2, parent, child, target, head());
  const result = compare(0, '--squashed-parent', parent, child, target, head());
  assert.equal(result.squashedParentAssumed, true);
  assert.equal(result.match, true);
  assert.equal(git('show', 'HEAD:badge'), 'gold');
  assert.equal(git('show', 'HEAD:route'), 'cave');
});

test('a conflicting reference merge is inconclusive even with a manual resolution', t => {
  const { git, commit, compare, base } = history(t);
  const original = commit('badge', 'silver');
  git('switch', '-q', 'main');
  const target = commit('badge', 'gold');
  const resolution = commit('badge', 'silver and gold');
  assert.match(compare(2, base, original, target, resolution), /conflict/i);
});

test('equal trees cannot hide a candidate built without the pinned target', t => {
  const { git, head, commit, compare, base } = history(t);
  const original = commit('route', 'lake');
  git('switch', '-q', 'main');
  const target = commit('weather', 'rain');
  git('cherry-pick', original);
  const control = compare(0, base, original, target, head());
  git('switch', '-q', 'feature');
  git('cherry-pick', target);
  assert.equal(git('rev-parse', 'HEAD^{tree}'), control.reference);
  assert.match(compare(2, base, original, target, head()), /target/i);
});

test('reject a non-commit, a short ID and a missing object', t => {
  const { git, commit, compare, base } = history(t);
  const original = commit('route', 'lake');
  git('switch', '-q', 'main');
  const target = commit('weather', 'rain');
  for (const id of [git('rev-parse', 'HEAD^{tree}'), target.slice(0, 8), '0'.repeat(target.length)]) {
    compare(2, base, original, target, id);
  }
});

test('a linked installation still rejects missing arguments', t => {
  const { home, options } = history(t);
  const link = join(home, 'installed');
  symlinkSync(skill, link, 'junction');
  const result = spawnSync(process.execPath, [join(link, 'scripts', 'compare-replay.mjs')], options);
  assert.equal(result.status, 2);
  assert.match(result.stderr, /usage/i);
});

test('report paths outside the current folder and preserve trailing spaces', { skip: process.platform === 'win32' }, t => {
  const { git, base, commit, compare, options } = history(t);
  const original = commit('badge ', 'silver');
  git('switch', '-q', 'main');
  const target = commit('weather', 'rain');
  git('config', 'diff.relative', 'true');
  options.cwd = join(options.cwd, 'examples');
  mkdirSync(options.cwd);
  const result = compare(1, base, original, target, target);
  assert.equal(result.paths, 'D\tbadge ');
});

test('attributes from the checked-out candidate cannot hide a conflict on the destination', t => {
  const { git, head, commit, compare, base } = history(t);
  commit('.gitattributes', 'badge merge=union');
  const original = commit('badge', 'silver');
  git('switch', '-q', 'main');
  const target = commit('badge', 'gold');
  git('rebase', '-q', 'main', 'feature');
  const candidate = head();
  assert.equal(git('show', 'HEAD:badge'), 'gold\nsilver');
  assert.match(compare(2, base, original, target, candidate), /conflict/i);
  git('switch', '-q', 'main');
  assert.match(compare(2, base, original, target, candidate), /conflict/i);
});
