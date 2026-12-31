import test from 'node:test';
import assert from 'node:assert/strict';
import { frameGaps } from '../skills/game-performance/scripts/frame-gaps.mjs';

test('marks the first worst interval, excludes exact budget hits and preserves the trace', () => {
  const times = Object.freeze([1, 17, 81, 97, 161, 177]);
  assert.deepEqual(frameGaps(times, 16), {
    intervals: 5, p50Ms: 16, p95Ms: 64, p99Ms: 64,
    worst: { startMs: 17, endMs: 81, gapMs: 64 }, budgetMs: 16, overBudget: 2,
  });
});

test('nearest rank preserves a rare stall separately from the median', () => {
  const times = Array.from({length: 100}, (_, i) => i * 10);
  times.push(1120);
  assert.equal(frameGaps(times).p99Ms, 10);
  assert.equal(frameGaps(times).worst.gapMs, 130);
  assert.equal(frameGaps(times).overBudget, undefined);
});

test('rejects unusable runs instead of hiding dropped or reset samples', () => {
  for (const bad of [[], [0], [1, 1], [1, 0], [0, null], [NaN, 1], ['0', '1'], [-1e308, 1e308]]) {
    assert.throws(() => frameGaps(bad));
  }
  for (const bad of [0, -1, Infinity, NaN]) assert.throws(() => frameGaps([1, 2], bad));
});
