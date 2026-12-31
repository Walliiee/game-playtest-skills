---
name: "game-3d-quality"
description: "Inspect or repair 3D gameplay animation, contact, foot sliding, floating props, clipping, occlusion, silhouettes, lighting and effects. Use after a rig, pose, mesh or material change, or when an action looks wrong in motion. Includes an offline frame viewer and optional point projection for any engine."
---

# Inspect 3D gameplay

Name what should touch, when it should separate and what the player needs to see. During a climb, a hand grips a rail while the foot moves to the next rung. The player should see the first step onto the deck. Check both promises.

## Reproduce the moment

1. Read the project’s playtest and asset guidance. Use a disposable local profile and the ordinary playing camera with controls and captions. Play the action before jumping into a fixture. Record build, level, seed or checkpoint, starting pose, loadout, actors, inputs and timing. Note any progress skipped.
2. Keep the viewport, device scale, renderer, requested and actual quality, lighting, weather and motion settings fixed. Confirm the scene painted. Capture the full view at entry, approach, contact, release and recovery. Keep personal data out of captures and store them outside version control.
3. Find the first bad frame. Replay a narrow interval on both sides. If the test clock allows it, compare poses immediately before and after the triggering input with zero simulated time elapsed. Then advance one update at a time. Pair each image with its actual draw ID, time, game state and tracked points. A stale or missing draw leaves a gap in the evidence.
4. Use the [measurement guide](references/measurement.md) to compare joints, surfaces and projected points. Inspect the playing view with markers off first. Use a side or overhead pass to explain a suspect gap. Choose a [route](references/routes.md) for riding, fishing, gardening, swimming, ladders, boats, construction, mining or harvesting.
5. Change one condition per replay. Try a different reach, stride phase, slope, companion, reduced motion or light. For rate-sensitive motion, compare the same elapsed times at 30, 60 and 120 updates per second where supported. Include an interruption, a retry and one nearby case that already works.

## Worked example

A scoop looks empty. At 304 ms the blade is approaching the soil. At 320 ms both project inside a caption. By 336 ms the blade has lifted. Pin the approach, step to contact, then check those same instants with real captures. If the grip stays aligned and the tip reaches the surface, replay with only the caption moved to test whether it masks the scoop.

The optional [viewer](scripts/review.mjs) uses Node.js built-ins. From this skill’s directory in a POSIX shell, try the [synthetic example](examples/scoop.json).

```sh
work=$(mktemp -d)
node scripts/review.mjs examples/scoop.json > "$work/review.html"
printf '%s\n' "$work/review.html"
```

Open the printed file in a browser. Use the arrow keys and **Pin reference**. The example contains projected points only. It demonstrates a possible overlap. A verdict on visibility needs the game’s rendered frames.

## Accept a change

- Reproduce the failure on the baseline. For a requested repair, fix the shared rig, attachment, material or camera rule responsible. Preserve intended inputs, speed, rewards and save behavior. Add a regression test at the layer that owns the rule, with a tolerance justified by scale or steady movement. Run the relevant project checks.
- Replay the same route on the candidate. Verify contact through support, clearance after release, readable action and feedback from the playing view, and normal recovery. Compare the worst sample and its neighbors on both builds with units and elapsed times. Include the passing control case.
- Lead the report with the player-visible consequence and the smallest useful change. Give a short replay, conditions and evidence. Separate measured geometry, rendered observations and interpretation. Name anything untested, including missing hardware, hidden surfaces or absent features. A scripted run cannot establish player reactions.

For input routing or camera controls use `game-controls-camera` when available. Use `game-performance` for timing or leaks with probes removed, `game-first-play` for discovery and `game-save-check` for persistence.
