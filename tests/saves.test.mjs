import test from 'node:test';
import assert from 'node:assert/strict';
import { scenarios, simulate } from '../skills/game-save-check/scripts/sale-replay.mjs';

test('normal, missing request and missing response all converge to the independent totals', () => {
  const cases = [...scenarios()];
  assert.equal(new Set(cases.map(s => [s.title, s.first, s.delivery].join('/'))).size, 21);
  for (const spec of cases) {
    const { mismatches, reads } = simulate(spec);
    assert.deepEqual(mismatches, []);
    assert.notEqual(reads.a.coins, reads.service.coins);
    assert.notEqual(reads.b, reads.fresh);
  }
});

test('retrying a committed payment is distinct from losing a request', () => {
  const failures = [...scenarios()].filter(s => simulate(s, true).mismatches.length);
  assert.equal(failures.length, 7);
  for (const s of failures) assert.equal(s.delivery, 'reply lost');
  const spec = failures.find(s => s.title === 'last shell' && s.first === 1);
  assert.deepEqual(simulate(spec).events, ['sale-1 committed', 'reply lost', 'sale-0 declined', 'sale-1 replayed']);
  assert.deepEqual(simulate(spec, true).reads.fresh.coins, [8, 2]);
  assert.deepEqual(simulate({ ...spec, delivery: 'request lost' }).events,
    ['request lost', 'sale-0 committed', 'sale-1 declined']);
});
