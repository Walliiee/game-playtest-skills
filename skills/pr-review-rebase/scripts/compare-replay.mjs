/** Compare a proposed replay to an independent whole-tree integration in a trusted scratch clone. */
import { spawnSync } from 'node:child_process';
import { existsSync, realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const usage = 'Usage: node compare-replay.mjs [--squashed-parent] BOUNDARY ORIGINAL TARGET CANDIDATE (full commit IDs)';
const oid = /^(?:[0-9a-f]{40}|[0-9a-f]{64})$/;

function git(args, allowConflict = false) {
  const result = spawnSync('git', ['--no-replace-objects', ...args], {
    encoding: 'utf8', env: { ...process.env, GIT_NO_LAZY_FETCH: '1', GIT_TERMINAL_PROMPT: '0' },
    maxBuffer: 8 * 1024 * 1024,
  });
  if (result.error) throw result.error;
  if (allowConflict && result.status === 1) {
    throw new Error('Reference merge conflicted. Inspect both sides manually. No automatic comparison.');
  }
  if (result.status !== 0) throw new Error(result.stderr.trim() || 'Cannot verify ' + args[0]);
  // A filename may end in spaces. Strip just the record terminator.
  return result.stdout.replace(/\n$/, '');
}

export function compare(args) {
  const squash = args[0] === '--squashed-parent';
  const ids = squash ? args.slice(1) : args;
  if (ids.length !== 4 || !ids.every(id => oid.test(id))) throw new Error(usage);
  const [boundary, original, target, candidate] = ids;
  if (git(['rev-parse', '--is-shallow-repository']) !== 'false') throw new Error('Need complete history.');
  const size = git(['rev-parse', '--show-object-format']) === 'sha256' ? 64 : 40;
  for (const id of ids) {
    if (id.length !== size || git(['cat-file', '-t', id]) !== 'commit') throw new Error('Need full commit IDs.');
  }

  const bases = (a, b) => git(['merge-base', '--all', a, b]);
  if (bases(boundary, original) !== boundary) throw new Error('Boundary is outside the original history.');
  if (bases(target, candidate) !== target) throw new Error('Candidate does not contain the pinned target.');
  const common = bases(target, original);
  if (!oid.test(common)) throw new Error('Ambiguous merge base. Inspect the graph.');
  if (!squash && common !== boundary) throw new Error('Boundary differs from the unique merge base. Check the stack.');
  if (squash && bases(boundary, target) === boundary) throw new Error('Parent is already in target history. Use normal mode.');

  const commits = git(['rev-list', '--merges', boundary + '..' + original]);
  const merges = commits ? commits.split('\n') : [];
  // Never let a candidate's own .gitattributes change the reference integration.
  const reference = git(['--attr-source=' + target, 'merge-tree', '--write-tree', '--no-messages', '--merge-base=' + boundary, target, original], true);
  if (!oid.test(reference)) throw new Error('No single reference tree.');
  const actual = git(['rev-parse', candidate + '^{tree}']);
  const match = actual === reference;
  const paths = match ? '' : git(['diff', '--no-relative', '--no-ext-diff', '--no-textconv', '--no-renames',
    '--ignore-submodules=none', '--name-status', reference, actual, '--']);
  return { boundary, original, target, candidate, squashedParentAssumed: squash, merges, reference, actual, match, paths };
}

const script = process.argv[1];
if (script && script !== '-' && existsSync(script) && realpathSync(script) === realpathSync(fileURLToPath(import.meta.url))) {
  try {
    const report = compare(process.argv.slice(2));
    console.log(JSON.stringify(report, null, 2));
    process.exitCode = report.match ? 0 : 1;
  } catch (error) {
    console.error('Inconclusive. ' + error.message);
    process.exitCode = 2;
  }
}
