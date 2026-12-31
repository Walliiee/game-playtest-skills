# First-play field guide

## Trial sheet

Copy one sheet per goal. Fill unknowns with “unobserved”. Keep one row per input if event order matters.

- **Goal** — Give the player’s goal, visible consequence and optional word or concept.
- **Start** — Identify build, entry, controls, viewport, sound, motion, starting state and any assistance. Say what a normal start includes.
- **Evidence** — Mark each claim as a rendered frame, measured state, source rule, caregiver observation, prediction or open question. Supply a test name or synthetic frame time where useful.
- **Decision** — Keep one thing. Investigate or change one thing. State what would count as success on the next attempt.

| Attempt | Cue and competing action | Focus and sound | Input or help given | Visible response | Count and owner |
| --- | --- | --- | --- | --- | --- |
| First look | | | | | |
| Wrong choice | | | | | |
| Recovery | | | | | |
| Repeat | | | | | |
| Return | | | | | |
| Result and next press | | | | | |

## Pick a comparison

| Uncertainty | Compare two attempts |
| --- | --- |
| Finding the destination | Inspect the starting view, then turn around. Match the picture to the actual landmark and check the last few steps after the marker fades. |
| A panel catches the last key | Hold through the change, then retry with a fresh press. Record default focus before navigating. Check the focus indicator at the actual game scale. |
| Help changes progress | Compare tapping the image, pressing the speaker and continuing without help. Check mute and progress separately. |
| A line appears to cut off | Time the request, start, input and end. Repeat with a normal advancing clock and isolate the scene. A delayed input can miss the relevant interval. |
| Waiting changes the next choice | Compare waiting in the panel and reopening it at the same game time. Check default focus separately from a deliberate selection. |
| Another actor hides the action | Compare matched frames at approach, contact, release and reward. Record the time source and the actual actor positions. |
| A choice might cost an item | Compare leaving undecided and explicitly accepting. Check count, owner, confirmation and reload against the intended rules. |

## Fictional examples

**A lantern relay** requires two deliveries. Start with one light, deliver, reload and find the next light. Check whether the player can still see the matching lantern after the arrow disappears. Replay the instruction halfway through the second trip. Expect the light to remain in hand and the tally to advance exactly once on delivery.

**A postcard desk** shows a stamp preview. Try leaving the preview open, then compare confirming the stamp and starting another card. Check the album entry and remaining stamps separately. Identify the first irreversible press and whether a player can back out before it.

**A wind-up kite** becomes ready after a short wait. Check the default action before and after the wait, then reopen the panel. Compare a held launch key with a fresh press. With reduced motion enabled, look for a persistent sign that the kite has launched.

A sample finding for the relay might read “On the second trip the arrow vanished one turn before the lantern came into view. Turning left revealed it. The route was guided. Keep the matching lantern symbol until the destination is visible. Replay from both directions with sound off.” The remaining caregiver question is “What did the player try when the arrow disappeared?”

## Optional web probe

Use an existing Playwright-compatible page or frame on a disposable test build. Import from this skill’s root, adjusting the path for your harness. The adjacent declaration file supports TypeScript. Choose stable CSS selectors for public game controls and simple aliases starting with a letter. Reserve `body` and `other` for focus. Avoid user names, account screens, form values and selectors derived from private content.

```js
import { inspectControls } from './scripts/controls.mjs'

const ui = { help: '#hint', sound: '#audio-toggle', next: '#continue' }
const before = await inspectControls(page, ui)
await page.keyboard.press('Tab')
const after = await inspectControls(page, ui)
```

The probe itself performs no input, storage access, screenshot or network request. It returns an alias for exact DOM focus, `body` or `other`, plus one row per alias. Ambiguous or absent controls return only the alias and match count. An invalid CSS selector throws. A matching row reports dimensions rounded to CSS pixels and the following checks.

- `hasBox` requires positive dimensions. `inFrame` tests the box centre against the current viewport. A clipped corner can still be missing.
- `hiddenByStyle` checks the element’s computed visibility, display and opacity. Ancestor opacity and scene occlusion can escape this check.
- `centerReceivesPointer` tests whether the top hit at the centre is the control or a descendant. A disabled or transparent element can still intercept a pointer.
- `disabled` checks native disabled state and the closest inert or ARIA-disabled ancestor, including the control. `pressed` reports true, false or null for a missing, mixed or unrecognized ARIA pressed state. Check what the toggle means in this game.

The probe stays in the supplied document. It cannot traverse shadow roots, read canvas controls or prove keyboard operation, accessible naming or legibility. Check the rendered frame and try a real input.

## Voluntary caregiver session

Offer this only as a plan for a caregiver who chooses to try it. The caregiver follows applicable consent requirements, checks that the child wants to take part and keeps the activity optional. No outreach, sign-up, identifying details, photos, audio or video are needed.

1. Give one neutral goal, such as “Can we light both lanterns? You can stop whenever you like.” Avoid pointing at the answer.
2. Allow time for the game’s cue. Help on request or at the first signs of frustration. Stop if the child wants to stop or seems uncomfortable.
3. If useful, keep anonymous notes on the first action, cue used, first help needed, recovery and outcome. Mark each assisted step. Offer a second attempt only if welcome.
4. To explore a word, try it later in a changed scene without highlighting the answer. Record independent play, understanding and enjoyment as separate questions. One success leaves all three open to further observation.

For formal studies, consult [UNICEF’s Ethical Research Involving Children](https://www.unicef.org/innocenti/reports/ethical-research-involving-children) and the project’s applicable requirements.
