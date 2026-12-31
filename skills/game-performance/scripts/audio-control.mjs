// Run from a trusted project with Playwright available. This blank-page comparison makes no game or network requests.
// Count native Chrome objects separately from script wrappers. Never save a raw snapshot.
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

const { chromium } = createRequire(resolve('package.json'))('playwright');

async function countContexts(cdp) {
  await cdp.send('HeapProfiler.collectGarbage');
  const chunks = [];
  const receive = ({ chunk }) => chunks.push(chunk);
  cdp.on('HeapProfiler.addHeapSnapshotChunk', receive);
  try {
    await cdp.send('HeapProfiler.takeHeapSnapshot', { reportProgress: false });
  } finally {
    cdp.off('HeapProfiler.addHeapSnapshotChunk', receive);
  }
  const { snapshot: { meta }, nodes, strings } = JSON.parse(chunks.join(''));
  const fields = meta.node_fields, type = fields.indexOf('type'), name = fields.indexOf('name');
  const kinds = meta.node_types[type];
  if (name < 0 || !kinds?.includes('native')) throw Error('Unsupported Chrome snapshot format');
  let native = 0, wrappers = 0;
  for (let i = 0; i < nodes.length; i += fields.length) {
    if (strings[nodes[i + name]] !== 'AudioContext') continue;
    const kind = kinds[nodes[i + type]];
    if (kind === 'native') native++;
    if (kind === 'object') wrappers++;
  }
  return { native, wrappers };
}

async function trial(browser, delay) {
  // Start each condition in a new tab. Leave it open through all ten cycles and the last collection.
  const page = await browser.newPage({ viewport: { width: 240, height: 120 } });
  try {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('HeapProfiler.enable');
    await page.setContent('<button>Leave</button>');
    await page.evaluate(() => {
      window.replies = [];
      window.addEventListener('pointerdown', () => {
        const start = performance.now();
        const audio = new AudioContext();
        if (audio.state !== 'running') void audio.resume().catch(() => {});
        window.addEventListener('click', () => {
          const ms = performance.now() - start;
          void audio.close().then(() => window.replies.push(Math.round(ms)));
        }, { once: true });
      });
    });
    const report = async point => {
      const elapsedMs = await page.evaluate(() => window.replies);
      console.log(JSON.stringify({ delay, point, closed: elapsedMs.length, elapsedMs, ...await countContexts(cdp) }));
    };
    await report('start');
    for (let i = 1; i <= 10; i++) {
      await page.getByRole('button').click({ delay });
      await page.waitForFunction(n => window.replies.length === n, i, { timeout: 5000 });
      await sleep(200);
      if ([1, 5, 10].includes(i)) await report(i);
    }
    await sleep(30000);
    await report('after 30s');
  } finally {
    await page.close();
  }
}

const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined });
try {
  console.log(JSON.stringify({ browser: browser.version() }));
  for (const delay of [0, 30]) await trial(browser, delay);
} finally {
  await browser.close();
}
