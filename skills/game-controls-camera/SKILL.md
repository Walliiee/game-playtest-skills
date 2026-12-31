---
name: "game-controls-camera"
description: "Reproduce missed clicks, keyboard traps, stuck movement, input leaking through menus, camera drift, clipping, obscured actions and split-screen framing in a game. Use to identify which input reached which player or layer, isolate the first bad frame and define a replayable regression test."
---

# Controls and camera

Write one sentence naming the action, the player or panel that should receive it, what should remain still and what must stay visible. For example, “While player two chooses a colour, the wheel scrolls their palette, both cameras stay still and player one can see the workbench.”

## Match the failing run

1. Read the project’s setup and test instructions. Use an isolated test build and disposable profiles. Choose a reversible action. Keep real saves, private screenshots and production accounts out of the replay.
2. Record revision, scene, entry pose, input device, bindings, sensitivity, viewport in CSS pixels, device scale, zoom, camera settings and player layout. Add frame rate, weather or companions if relevant. Match the report before narrowing it down.
3. Use the existing harness and ensure the renderer is drawing. Check the first frame for the actual scene. A state-only fixture can hide a visual regression. If a controllable clock is available, set it up before navigation, step frames through readiness and motion, and skip time only during idle waits. Repeat timing failures on a normal clock.
4. Save matched observations at rest, just after the event and after settling. For a held input include press, release and the next fresh press. Record time, focus, top hit, intended and actual response, player pose and view. Release all inputs before resetting, including on failure.

For missed actions, start with the input path. If the correct action fires but the player cannot see it, start with the view.

## Trace the input

- **Focus** — Before any click, record DOM focus, game selection and the visible indicator separately. Check the accessible name, enabled state and control bounds. Navigate with actual key or controller events. Cross both ends of a choice list, reverse direction, scroll, resize and close the panel. Verify the expected return focus. A direct focus or locator press can conceal a trap.
- **Pointer** — Compare a normal click with the reported point in viewport CSS pixels. Check the top hit and whether it is the target or a descendant. Use an ordinary input without force. Compare immediate release with a held press. After a panel changes, check what moved under the stationary pointer and whether one press committed two actions.
- **Input ownership** — For a blocking menu, try wheel, drag, movement keys and a controller stick as applicable. Verify only the intended layer responds. Check whether a covered control can take Enter. Release a drag outside its starting area, return and move without pressing. Try cancel or focus loss while held. Check that the camera and character stop.
- **Access** — Check focus visibility against moving scenery and at large UI scale. Verify a keyboard or controller route to the same action, including a way out. Test a reduced-motion or camera-shake setting where offered. Record unavailable alternatives.

For a web game, the optional `game-first-play` skill includes a read-only DOM control probe. The [replay guide](references/replay.md) gives a standalone procedure.

## Isolate the view

- Match approach, contact, visible result and recovery. Confirm the hand, tool and target meet in view. Repeat with a sidestep, smaller window or companion, changing one condition per run. In split play check both panes and any banner or modal that changes the usable area.
- For drift, turn manually, release and stand still. Restart and run diagonally past the configured follow delay. Compare signed heading changes across the wrap point. Separate intended recentering from movement while a blocking panel owns input.
- For clipping, compare requested camera distance with actual distance on approach to a wall or slope, then after returning to level ground. Check recovery time and sudden jumps. For a hidden target, project its centre and edges into the correct pane and compare them with the HUD. Inspect nearer geometry, then confirm in the rendered image.
- The optional [camera math module](scripts/camera.mjs) measures wrapped turns and maps WebGL clip coordinates into a CSS pane. See [examples and limits](references/replay.md#camera-math) before interpreting the numbers.

## Decide and retest

Report the shortest failing sequence, first bad frame, expected and actual recipients, a comparison that isolates the failure and any untested devices. Preserve a minimal synthetic trace. Keep private captures out of reports.

Set the acceptance check using the game’s rules. For the palette example, one wheel step scrolls only player two’s menu, both views hold their headings, and closing returns control without a stuck drag. Replay the original sequence and a nearby passing case from the same start. Use a pure test for a math invariant and an actual browser or game run for focus, hit testing and visual evidence.

A projection cannot establish legibility or visibility through geometry. If the question is whether players can discover the action, use `game-first-play` when available. For broader scene quality, use `game-3d-quality`.
