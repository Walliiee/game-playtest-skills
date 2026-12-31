import test from 'node:test'
import assert from 'node:assert/strict'
import { runInNewContext } from 'node:vm'
import { inspectControls } from '../skills/game-first-play/scripts/controls.mjs'
import { projectToPane, yawDeltaDegrees } from '../skills/game-controls-camera/scripts/camera.mjs'

// Simulate the document boundary so the page function cannot capture Node state.
function pageWith({ targets, active, hit }) {
  const body = {}
  const document = {
    body,
    activeElement: active ?? body,
    querySelectorAll(selector) {
      if (selector === '[') throw new SyntaxError('invalid selector')
      return targets[selector] ?? []
    },
    elementFromPoint: hit
  }
  return {
    async evaluate(fn, items) {
      const result = runInNewContext(`(${fn.toString()})(items)`, {
        document, items, innerWidth: 320, innerHeight: 180,
        getComputedStyle: node => node.style
      })
      return structuredClone(result)
    }
  }
}

function button({ left = 20, top = 40, width = 60, opacity = 1, pressed, disabled, inert } = {}) {
  const icon = {}
  return {
    icon,
    style: { display: 'block', visibility: 'visible', opacity: String(opacity) },
    getBoundingClientRect: () => ({ left, top, width, height: 24 }),
    matches: selector => selector === ':disabled' && Boolean(disabled),
    closest: selector => inert && selector.includes('[inert]') ? {} : null,
    contains(node) { return node === this || node === icon },
    getAttribute(name) {
      assert.equal(name, 'aria-pressed')
      return pressed ?? null
    },
    get textContent() { assert.fail('Read text content') },
    get value() { assert.fail('Read a form value') },
    focus() { assert.fail('Moved focus') },
    click() { assert.fail('Clicked a control') }
  }
}

test('probe reports only selected control metrics, including a hit on a child', async () => {
  const control = button({ pressed: 'false' })
  const page = pageWith({
    targets: { '#hint': [control] }, active: control,
    hit(x, y) {
      assert.deepEqual([x, y], [50, 52])
      return control.icon
    }
  })
  assert.deepEqual(await inspectControls(page, { hint: '#hint' }), {
    focus: 'hint',
    controls: [{
      name: 'hint', matches: 1, focused: true, hasBox: true, inFrame: true,
      centerReceivesPointer: true, hiddenByStyle: false, disabled: false,
      pressed: false, width: 60, height: 24
    }]
  })
})

test('covered button keeps focus while an invisible overlay receives the pointer', async () => {
  const action = button({ pressed: 'true' })
  const cover = button({ pressed: 'mixed', opacity: 0, disabled: true })
  const page = pageWith({
    targets: { '#action': [action], '#cover': [cover] },
    active: action, hit: () => cover
  })
  const { focus, controls: [under, over] } = await inspectControls(page, { action: '#action', cover: '#cover' })
  assert.equal(focus, 'action')
  assert.equal(under.centerReceivesPointer, false)
  assert.equal(over.disabled, true)
  assert.equal(under.pressed, true)
  assert.equal(over.centerReceivesPointer, true)
  assert.equal(over.hiddenByStyle, true)
  assert.equal(over.pressed, null)
})

test('offscreen and empty boxes skip hit testing, including a centre on the right edge', async () => {
  const page = pageWith({
    targets: { '#edge': [button({ left: 290, inert: true })], '#empty': [button({ width: 0 })] },
    hit: () => assert.fail('Hit tested outside the viewport')
  })
  const { focus, controls: [edge, empty] } = await inspectControls(page, { edge: '#edge', empty: '#empty' })
  assert.equal(focus, 'body')
  assert.equal(edge.hasBox, true)
  assert.equal(edge.inFrame, false)
  assert.equal(edge.disabled, true)
  assert.equal(empty.hasBox, false)
  assert.equal(empty.centerReceivesPointer, false)
})

test('ambiguous and missing selectors disclose only match counts, including on unrelated focus', async () => {
  const page = pageWith({ targets: { '.item': [{}, {}] }, active: {} })
  assert.deepEqual(await inspectControls(page, { item: '.item', next: '#next' }), {
    focus: 'other', controls: [{ name: 'item', matches: 2 }, { name: 'next', matches: 0 }]
  })
})

test('bad mappings fail before entering the page and invalid CSS identifies its alias', async () => {
  const unused = { evaluate: () => assert.fail('Entered page') }
  for (const invalid of [null, [], {}, { body: '#a' }, { other: '#a' }, { 'bad alias': '#a' }, { a: ' ' }, { a: 2 }]) {
    await assert.rejects(inspectControls(unused, invalid), TypeError)
  }
  await assert.rejects(inspectControls(pageWith({ targets: {} }), { hint: '[' }), /Invalid CSS selector for hint/)
})

test('signed yaw changes cross zero, support multiple revolutions and settle half-turn ties', () => {
  assert.equal(yawDeltaDegrees(359, 2), 3)
  assert.equal(yawDeltaDegrees(2, 359), -3)
  assert.equal(yawDeltaDegrees(-720.5, 720.5), 1)
  assert.equal(yawDeltaDegrees(-359, 359), -2)
  assert.equal(yawDeltaDegrees(0, 180), -180)
  assert.equal(yawDeltaDegrees(180, 0), -180)
  assert.equal(yawDeltaDegrees(720, 0), 0)
  assert.equal(yawDeltaDegrees(0, -360), 0)
  assert.equal(yawDeltaDegrees(0, 0.001), 0.001)
  assert.throws(() => yawDeltaDegrees(0, NaN), TypeError)
})

const pane = { left: 640, top: 40, width: 640, height: 360 }

test('perspective division accounts for split pane offset and downward CSS y axis', () => {
  assert.deepEqual(projectToPane({ x: -1, y: 1, z: 0, w: 2 }, pane), { x: 800, y: 130, inFrustum: true })
  assert.deepEqual(projectToPane({ x: 1, y: -1, z: -1, w: 1 }, pane), { x: 1280, y: 400, inFrustum: true })
})

test('frustum checks cover depth, offscreen and points at or behind the camera', () => {
  const point = { x: 0, y: 0, z: 0, w: 1 }
  for (const axis of ['x', 'y', 'z']) {
    for (const value of [-1.01, 1.01]) {
      assert.equal(projectToPane({ ...point, [axis]: value }, pane).inFrustum, false)
    }
  }
  for (const w of [-1, 0]) {
    assert.deepEqual(projectToPane({ ...point, w }, pane), { x: null, y: null, inFrustum: false })
  }
  assert.throws(() => projectToPane({ ...point, x: Infinity }, pane), TypeError)
  assert.throws(() => projectToPane(point, { ...pane, width: 0 }), RangeError)
})
