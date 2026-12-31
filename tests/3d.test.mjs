import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { projectPoint } from '../skills/game-3d-quality/scripts/points.mjs'

const identity = [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]
const view = { viewport: [10, 30, 800, 400], clipFromWorld: identity }
const project = (point, options) => projectPoint({ ...view, point, ...options })

test('instance precedes scaled parent, with viewport offset and top-down pixels', () => {
  const instance = [1,0,0,0, 0,1,0,0, 0,0,1,0, 0.25,0,0,1]
  const parent = [2,0,0,0, 0,2,0,0, 0,0,2,0, 0,0,0,1]
  const point = [0, 0.25, 0]
  assert.deepEqual(project(point, { toWorld: [instance, parent] }),
    { world: [0.5, 0.5, 0], pixel: [610, 130], inFrame: true })
  assert.deepEqual(point, [0, 0.25, 0])
})

test('camera distance, sides and both clip depth conventions matter', () => {
  const clipFromWorld = [1,0,0,0, 0,1,0,0, 0,0,-1.25,-1, 0,0,-2.25,0]
  assert.deepEqual(project([1, 0, -2], { clipFromWorld }).pixel, [610, 230])
  for (const z of [-10, -0.5, 0, 1]) {
    const sample = project([0, 0, z], { clipFromWorld })
    assert.equal(sample.inFrame, false)
    if (z >= 0) assert.equal(sample.pixel, null)
  }
  assert.equal(project([-1, 1, -1]).inFrame, true)
  assert.equal(project([-1, 1, -1], { depth: 'zero-to-one' }).inFrame, false)
  assert.equal(project([1.01, 0, 0]).inFrame, false)
})

test('missing samples, malformed matrices and empty viewports fail', () => {
  assert.throws(() => project(null), /finite numbers/)
  assert.throws(() => project([0, 0, NaN]), /finite numbers/)
  assert.throws(() => project([0, 0, 0], { clipFromWorld: [1] }), /16 finite/)
  assert.throws(() => project([0, 0, 0], { viewport: [0, 0, 0, 1] }), /positive viewport/)
})

const skill = fileURLToPath(new URL('../skills/game-3d-quality/', import.meta.url))
const review = path => spawnSync(process.execPath, [join(skill, 'scripts/review.mjs'), path], { encoding: 'utf8' })

test('the three synthetic frames flag a single possible overlap at contact', () => {
  const { status, stderr, stdout } = review(join(skill, 'examples/scoop.json'))
  assert.equal(status, 0, stderr)
  assert.equal(stdout.match(/<figure hidden>/g).length, 3)
  assert.equal(stdout.match(/Inspect blade in caption, soil in caption/g).length, 1)
  assert.match(stdout, /Contact · 320 ms · Points only/)
})

test('review embeds local PNGs, escapes labels and rejects mismatched or unsafe inputs', t => {
  const dir = mkdtempSync(join(tmpdir(), '3d-review-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const file = join(dir, 'take.json')
  const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII='
  writeFileSync(join(dir, 'scene.png'), Buffer.from(png, 'base64'))
  const run = (image, size = [1, 1], points = {}) => {
    const frames = [{ ms: 1, label: '<script>bad()</script>', image, points }]
    writeFileSync(file, JSON.stringify({ size, frames }))
    return review(file)
  }
  const { status, stdout, stderr } = run('scene.png')
  assert.equal(status, 0, stderr)
  assert.ok(stdout.includes('data:image/png;base64,' + png))
  assert.ok(!stdout.includes('<script>bad()'))
  assert.match(run('scene.png', [2, 1]).stderr, /2 × 1 PNG/)
  assert.match(run('../scene.png').stderr, /local PNG/)
  assert.match(run('scene.png', [1, 1], { hand: [0] }).stderr, /Invalid pixel pair/)
})
