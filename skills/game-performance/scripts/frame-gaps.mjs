import { readFileSync, existsSync, realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export function frameGaps(timestamps, budgetMs) {
  if (!Array.isArray(timestamps) || timestamps.length < 2 || !timestamps.every(Number.isFinite)) {
    throw new TypeError('Expected at least two finite frame timestamps in milliseconds');
  }
  if (budgetMs !== undefined && (!Number.isFinite(budgetMs) || budgetMs <= 0)) {
    throw new RangeError('Frame budget must be positive and finite');
  }
  const intervals = [];
  let worst = 0;
  for (let i = 1; i < timestamps.length; i++) {
    const gap = timestamps[i] - timestamps[i - 1];
    if (!Number.isFinite(gap) || gap <= 0) throw new RangeError('Use one strictly increasing series');
    if (!intervals.length || gap > intervals[worst]) worst = intervals.length;
    intervals.push(gap);
  }
  const sorted = intervals.slice().sort((a, b) => a - b);
  const rank = q => sorted[Math.ceil(sorted.length * q) - 1];
  return {
    intervals: sorted.length, p50Ms: rank(.5), p95Ms: rank(.95), p99Ms: rank(.99),
    worst: { startMs: timestamps[worst], endMs: timestamps[worst + 1], gapMs: intervals[worst] },
    ...(budgetMs === undefined ? {} : { budgetMs, overBudget: intervals.filter(x => x > budgetMs).length }),
  };
}

const entry = process.argv[1];
if (entry && entry !== '-' && existsSync(entry) && realpathSync(entry) === fileURLToPath(import.meta.url)) {
  const [, , path, budget] = process.argv;
  if (!path) throw new Error('Supply a JSON file of frame timestamps or --demo, optionally followed by a budget in ms');
  const times = path === '--demo' ? [0, 16, 32, 48, 112, 128, 144] : JSON.parse(readFileSync(path, 'utf8'));
  console.log(JSON.stringify(frameGaps(times, budget === undefined ? undefined : Number(budget)), null, 2));
}
