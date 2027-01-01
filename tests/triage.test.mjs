import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkRun } from '../skills/game-test-triage/scripts/check-run.mjs';

const root = fileURLToPath(new URL('../skills/game-test-triage/', import.meta.url));
const json = name => JSON.parse(readFileSync(join(root, 'examples', name + '.json'), 'utf8'));
const intended = json('intended');
const report = json('report');
const group = report.suites[0].suites[0];
const pass = group.specs[0].tests[0];

test('the example catches a skip and verifies the repaired control', () => {
  const result = checkRun(intended, report);
  assert.deepEqual(result.rows.map(row => row.outcome), ['PASS', 'SKIPPED']);
  assert.equal(result.ok, false);
  const fixed = structuredClone(report);
  fixed.suites[0].suites[0].specs[1].tests[0] = pass;
  assert.equal(checkRun(intended, fixed).ok, true);
});

test('match exact project, file and complete title path even with identical leaf titles', () => {
  const other = structuredClone(group);
  other.title = 'other pier';
  other.specs[0].tests[0].results = [];
  const copy = structuredClone(report);
  copy.suites[0].suites.unshift(other);
  const one = intended[0];
  assert.equal(checkRun([one], copy).ok, true);
  for (const mismatch of [{ projectName: '' }, { file: 'another.spec.ts' },
    { titlePath: ['lift arrives'] }, { titlePath: ['pier', 'lift'] }]) {
    assert.equal(checkRun([{ ...one, ...mismatch }], copy).rows[0].outcome, 'MISSING');
  }
  assert.equal(checkRun([{ ...one, titlePath: ['other pier', 'lift arrives'] }], copy).rows[0].outcome, 'NO ATTEMPT');
  copy.suites.push(report.suites[0]);
  assert.equal(checkRun([one], copy).rows[0].outcome, 'AMBIGUOUS');
});

test('an unnamed project and ungrouped title match without a synthetic prefix', () => {
  const copy = structuredClone(report);
  const file = copy.suites[0];
  file.specs = file.suites[0].specs;
  delete file.suites;
  file.specs[0].tests[0].projectName = '';
  assert.equal(checkRun([{ ...intended[0], projectName: '', titlePath: ['lift arrives'] }], copy).ok, true);
});

test('anonymous describe blocks disappear from the title path, preserving named groups', () => {
  const anonymous = { title: '', specs: [], suites: [group] };
  const file = { title: 'lift.spec.ts', file: 'lift.spec.ts', specs: [], suites: [anonymous] };
  const nested = { errors: [], suites: [file] };
  assert.equal(checkRun([intended[0]], nested).ok, true);
  anonymous.suites = [{ ...group, title: '' }];
  const flat = [{ ...intended[0], titlePath: ['lift arrives'] }];
  assert.equal(checkRun(flat, nested).ok, true);
  assert.equal(checkRun([intended[0]], nested).ok, false);
  anonymous.title = null;
  assert.throws(() => checkRun(flat, nested), /group title/);
});

test('a shared declaration cannot satisfy a different entry file', () => {
  const withFile = file => ({ ...intended[0], file });
  const north = structuredClone(report.suites[0]);
  north.file = north.title = 'north.spec.ts';
  north.suites[0].specs[0].file = 'register.ts';
  const south = { ...north, title: 'south.spec.ts', file: 'south.spec.ts' };
  const expected = [withFile('north.spec.ts')];
  const both = { errors: [], suites: [north, south] };
  assert.equal(checkRun(expected, both).ok, true);
  const onlySouth = { errors: [], suites: [south] };
  assert.equal(checkRun(expected, onlySouth).rows[0].outcome, 'MISSING');
  assert.equal(checkRun([withFile('register.ts')], onlySouth).ok, false);
  assert.equal(checkRun([withFile('south.spec.ts')], onlySouth).ok, true);
  delete north.file;
  assert.throws(() => checkRun(expected, both), /collected file/);
});

test('collection, non-passes, retries and expected failures never become first-attempt passes', () => {
  const cases = [
    [{ results: [], status: 'skipped' }, 'NO ATTEMPT'],
    [{ status: 'flaky', results: [{ retry: 0, status: 'failed' }, { retry: 1, status: 'passed' }] }, 'RETRIED'],
    [{ results: [{ retry: 1, status: 'passed' }] }, 'RETRIED'],
    [{ expectedStatus: 'failed', results: [{ retry: 0, status: 'failed' }] }, 'OTHER EXPECTATION'],
    [{ expectedStatus: 'failed', status: 'unexpected' }, 'OTHER EXPECTATION'],
    [{ status: 'skipped', results: [{ retry: 0, status: 'interrupted' }] }, 'INTERRUPTED'],
    ...['failed', 'timedOut'].map(status => [
      { status: 'unexpected', results: [{ retry: 0, status }] }, 'NOT PASSED']),
  ];
  for (const [changes, outcome] of cases) {
    const copy = structuredClone(report);
    Object.assign(copy.suites[0].suites[0].specs[0].tests[0], changes);
    const result = checkRun([intended[0]], copy);
    assert.equal(result.rows[0].outcome, outcome);
    assert.equal(result.ok, false);
  }
  assert.equal(checkRun([intended[0]], { ...report, errors: [{}] }).ok, false);
});

test('guard against invalid inputs and duplicate requests', () => {
  for (const bad of [[], [{}], [null], [intended[0], intended[0]], [{ ...intended[0], titlePath: [] }]]) {
    assert.throws(() => checkRun(bad, report));
  }
  for (const bad of [{}, { ...report, suites: [null] }, { ...report, errors: null }]) {
    assert.throws(() => checkRun(intended, bad));
  }
  const bad = structuredClone(report);
  delete bad.suites[0].suites[0].specs[0].tests[0].results[0].retry;
  assert.throws(() => checkRun(intended, bad));
});

test('a symlink installation still checks results, returns distinct exit codes and keeps raw errors private', t => {
  const dir = mkdtempSync(join(tmpdir(), 'triage-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const link = join(dir, 'installed');
  symlinkSync(root, link, 'junction');
  const cli = (...args) => spawnSync(process.execPath, [join(link, 'scripts', 'check-run.mjs'), ...args],
    { cwd: dir, encoding: 'utf8' });
  const a = join(link, 'examples', 'intended.json');
  const b = join(link, 'examples', 'report.json');
  const run = cli(a, b);
  assert.equal(run.status, 1);
  assert.match(run.stdout, /SKIPPED/);
  writeFileSync(join(dir, 'one.json'), JSON.stringify([intended[0]]));
  assert.equal(cli('one.json', b).status, 0);
  assert.equal(cli().status, 2);
  for (const data of ['private secret', JSON.stringify({ ...report, errors: [{ message: 'private secret' }] })]) {
    writeFileSync(join(dir, 'input.json'), data);
    const result = cli('one.json', 'input.json');
    assert.equal(result.status, data.startsWith('{') ? 1 : 2);
    assert.doesNotMatch(result.stdout + result.stderr, /private secret/);
  }
});
