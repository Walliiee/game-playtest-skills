import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const statuses = new Set(['passed', 'failed', 'skipped', 'interrupted', 'timedOut']);
const outcomes = new Set(['expected', 'unexpected', 'flaky', 'skipped']);
const text = value => typeof value === 'string' && value.trim().length > 0;
const key = (file, projectName, titlePath) => JSON.stringify([file, projectName, ...titlePath]);

// Playwright JSON uses a file suite at the root and a nested suite per describe.
export function checkRun(intended, report) {
  if (!Array.isArray(intended) || !intended.length || !Array.isArray(report?.errors)
      || !Array.isArray(report.suites)) throw new Error('Need intended tests and a Playwright JSON report.');
  const wanted = new Map();
  for (const entry of intended) {
    if (!text(entry?.file) || typeof entry.projectName !== 'string'
        || !Array.isArray(entry.titlePath) || !entry.titlePath.length || !entry.titlePath.every(text)) {
      throw new Error('Each intent needs file, projectName and a nonempty titlePath array.');
    }
    const id = key(entry.file, entry.projectName, entry.titlePath);
    if (wanted.has(id)) throw new Error('Duplicate intended test.');
    wanted.set(id, []);
  }

  function visit(suite, groups, file) {
    if (!Array.isArray(suite?.specs) || (suite.suites !== undefined && !Array.isArray(suite.suites))) {
      throw new Error('Invalid suite.');
    }
    for (const spec of suite.specs) {
      if (!text(spec?.file) || !text(spec.title) || !Array.isArray(spec.tests)) throw new Error('Invalid spec.');
      for (const test of spec.tests) {
        if (typeof test?.projectName !== 'string' || !Array.isArray(test.results)
            || !statuses.has(test.expectedStatus) || !outcomes.has(test.status)
            || !test.results.every(r => statuses.has(r?.status) && Number.isInteger(r.retry) && r.retry >= 0)) {
          throw new Error('Invalid test or attempt.');
        }
        // A shared declaration helper can give unrelated entry files the same spec.file.
        wanted.get(key(file, test.projectName, [...groups, spec.title]))?.push(test);
      }
    }
    for (const child of suite.suites ?? []) {
      if (typeof child?.title !== 'string') throw new Error('Invalid group title.');
      // Anonymous describe blocks are in the report but absent from Playwright's title path.
      visit(child, child.title === '' ? groups : [...groups, child.title], file);
    }
  }
  for (const suite of report.suites) {
    if (!text(suite?.file)) throw new Error('Missing collected file.');
    visit(suite, [], suite.file);
  }

  const rows = [];
  for (const [id, matches] of wanted) {
    let outcome;
    if (!matches.length) outcome = 'MISSING';
    else if (matches.length > 1) outcome = 'AMBIGUOUS';
    else {
      const { results, expectedStatus, status } = matches[0];
      if (!results.length) outcome = 'NO ATTEMPT';
      else if (results.length !== 1 || results[0].retry !== 0 || status === 'flaky') outcome = 'RETRIED';
      else if (results[0].status === 'interrupted') outcome = 'INTERRUPTED';
      else if (results[0].status === 'skipped' || status === 'skipped') outcome = 'SKIPPED';
      else if (expectedStatus !== 'passed') outcome = 'OTHER EXPECTATION';
      else if (results[0].status === 'passed' && status === 'expected') outcome = 'PASS';
      else outcome = 'NOT PASSED';
    }
    const attempts = matches.map(t => t.results.map(r => r.status).join(' → ') || 'none');
    rows.push({ id, outcome, attempts });
  }
  const errors = report.errors.length;
  return { rows, errors, ok: errors === 0 && rows.every(row => row.outcome === 'PASS') };
}

const entry = process.argv[1];
if (entry && entry !== '-' && existsSync(entry) && realpathSync(entry) === realpathSync(fileURLToPath(import.meta.url))) {
  try {
    if (process.argv.length !== 4) throw new Error('Usage: node check-run.mjs intended.json report.json');
    const read = path => JSON.parse(readFileSync(path, 'utf8'));
    const result = checkRun(read(process.argv[2]), read(process.argv[3]));
    for (const { id, outcome, attempts } of result.rows) {
      console.log(outcome, id, attempts.join(' | '));
    }
    if (result.errors) console.error('Report-level errors:', result.errors);
    if (!result.ok) process.exitCode = 1;
  } catch {
    // Never echo raw report data or private paths on a parse error.
    console.error('Usage: node check-run.mjs intended.json report.json. Check the files, format and duplicate intents.');
    process.exitCode = 2;
  }
}
