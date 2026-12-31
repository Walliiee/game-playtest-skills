# Replay guide

## Keep the shortest useful trace

Choose one harmless interaction in a disposable build. Use a shared time source for input, state and rendered frames. Give each player and pane a stable label. Keep synthetic evidence free of account details.

| Moment | Input and recipient | DOM focus and game selection | Top hit and bounds | Player and camera | Visible result |
| --- | --- | --- | --- | --- | --- |
| At rest | | | | | |
| Press | | | | | |
| Held or dragged | | | | | |
| Release | | | | | |
| Settled | | | | | |
| Next fresh press | | | | | |

For example, a fictional colour palette closes on pointer-down. At pointer-up, a workbench tool occupies the same point. Try releasing immediately, waiting, dragging outside and cancelling from a matching start. Record which event starts the tool. A passing run closes the palette once, leaves the tool idle and lets a separate deliberate press start it.

## Web input

In a Playwright-compatible test, press Tab and Shift+Tab through `page.keyboard` or use the project’s equivalent input path. A locator can shift focus. Check both visible focus and the actual recipient after a transition. In a modal dialog, check that background actions stay inactive, the dialog can be dismissed and focus returns to a sensible place.

For a known control and reported viewport point, this read-only check distinguishes an overlay from a child icon. Use public game selectors in the target document. Recheck after layout changes.

```js
const result = await page.evaluate(({ x, y }) => {
  const targets = document.querySelectorAll('#palette-close')
  if (targets.length !== 1) return { matches: targets.length }
  const hit = document.elementFromPoint(x, y)
  return { matches: 1, receives: Boolean(hit && targets[0].contains(hit)) }
}, { x: 312, y: 80 })
```

Record CSS viewport coordinates after scrolling. A screenshot measured in physical pixels needs scaling to the CSS viewport. For an iframe, use its own document and local point. Shadow DOM, pointer capture and canvas hit regions can change event routing. Check the actual response. Avoid collecting raw markup, input values or event dumps.

## Camera math

Import from the skill root or adjust the path for the test. The module has no browser or engine dependency.

```js
import { yawDeltaDegrees, projectToPane } from './scripts/camera.mjs'

const turn = yawDeltaDegrees(359, 2) // +3 degrees
const pane = { left: 640, top: 40, width: 640, height: 360 }
const point = projectToPane({ x: -1, y: 1, z: 0, w: 2 }, pane)
// { x: 800, y: 130, inFrustum: true }
```

- Convert radians to degrees first. The shortest signed delta is in `[-180, 180)`. A half turn maps to −180. Sample often enough to keep each turn below 180 degrees if total rotation matters.
- Supply homogeneous WebGL clip coordinates after the final model, view and projection transforms and **before** dividing by `w`. The usual depth range here is `-w` to `w`. For an engine using zero to `w`, convert depth with `2 * z - w` before calling. Do not mix world coordinates with clip coordinates.
- Measure the actual rendered pane, excluding letterboxing. Use its top-left corner and size in viewport CSS pixels. For a bottom-left graphics viewport, convert the origin and scale from drawing-buffer pixels first. Use the matching camera for each pane.
- A nonpositive `w` yields null coordinates. Other out-of-frustum points retain projected coordinates so a missed edge is easy to spot. An exact edge is inside the mathematical frustum but can fall outside the last clickable pixel.
- A point in the frustum can still be covered. Check the projected edges against panel bounds. For scene geometry, compare nearer ray hits with the rendered frame. Layers, transparent materials and one-sided faces can give misleading ray hits.

## Further reading

- [Playwright actionability](https://playwright.dev/docs/actionability) and [clock control](https://playwright.dev/docs/clock) explain normal input checks and simulated timing.
- [MDN on elementFromPoint](https://developer.mozilla.org/en-US/docs/Web/API/Document/elementFromPoint) and the [WAI modal dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) cover viewport hits and focus handling.
- Xbox Accessibility Guidelines on [UI focus](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/113) and [motion](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/117) give game-specific checks.
- [Three.js Raycaster](https://threejs.org/docs/pages/Raycaster.html) explains intersection tests for that engine. Check the version used by the game.
