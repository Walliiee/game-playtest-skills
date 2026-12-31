---
name: "game-performance"
description: "Investigate slow first play, hitching, input delay, rising memory, repeated scene visits or leaked audio in games. Use for comparable before and after performance experiments, frame pacing and retention. Use game-3d-quality for visible pose errors."
---

# Measure the delay a player experiences

Start with one observable action, such as turning immediately after rejoining a room. Name the first visible response, the first usable action and a condition that must stay unchanged, such as image quality or a second player's updates. Check the project's existing benchmark and relevant tests first.

## Get comparable runs

1. Use a built game with a disposable local profile and synthetic saves. Keep the game foregrounded. Use a real clock, the normal camera and actual drawing. For controls that skip drawing, label exactly which layer they measure.
2. Record build, device, renderer, engine or browser version, display size, internal resolution, refresh rate, frame cap, players, scene, weather and input timing. Separate cold launches, warm restarts and longer sessions. Run one measurement at a time.
3. Reproduce the reported action first. Compare a quiet control with that action. Then vary one condition. For a change, alternate the baseline and candidate under matched conditions. Repeat runs and retain failures. Use an uninstrumented confirmation after tracing.
4. Check the same visual quality, interaction, sound and recovery. Reject comparisons that changed the work. Software rendering can reproduce a failure without predicting speed on the player's device.

## Choose a question

**Why is the first action late?** Trace input, required data, decode, simulation, submission, presentation and the first action that works. Find the last unmet dependency. If scene setup finishes at 800 ms and a connection at 770 ms, saving 100 ms of setup can save at most 30 ms at that join. Follow deferred work through the next movement. A loading screen can paint before play is possible.

**Why does motion hitch?** Record a repeatable move, turn and stop. Check input queueing, simulation time, CPU submission, GPU work and presentation separately. Record intervals between consecutive frames, the typical interval, the slow tail and worst timestamp. Compare with the real display or cap. Investigate long gaps on the timeline. Use a rendering trace to assess presentation. Callback times alone cannot prove what was displayed.

Use the [interval helper](scripts/frame-gaps.mjs) with Node 20 or newer. From this skill folder, run the following synthetic check.

```sh
node scripts/frame-gaps.mjs --demo
```

For real samples replace `--demo` with a local JSON file containing an array of strictly increasing timestamps in milliseconds. Supply a positive frame budget in ms as the optional second argument. Keep separate sessions in separate files. The helper uses nearest-rank percentiles. A few frames are useful for locating a jump, insufficient for estimating a stable tail. Compare per-run summaries and spread before combining samples.

**Is memory retained?** Warm up, leave the scene, let cleanup finish and collect a neutral baseline. Repeat the suspect loop in the same process about ten times. Sample at consistent checkpoints, including after returning to neutral. Repeat with an idle control. Compare post-collection retained bytes, live object counts, listeners, timers, audio outputs, textures and other engine resources. Look for an old scene that should have died or callbacks that fire twice. A bounded cache can grow then settle.

Take local memory snapshots at warm idle, in the scene and after repeated exits. Compare the last with the first. Track a survivor through its retaining path to a live owner. Inspect shutdown and disposal for that owner. Avoid holding scene objects in the console or observer. Release snapshots promptly. Avoid uploading heaps, traces, identifiers or profiles. Dispose only resources owned by the retiring scene. Rejoin to check shared assets, sound and input.

## Distinguish an audio leak from browser behaviour

The optional [silent audio control](scripts/audio-control.mjs) is for Chromium. Run it from a trusted project with Playwright and its Chromium browser already available, passing the path to this script to Node. It uses two disposable blank pages, ten pointer presses per condition and no game assets or sound sources. Allow about 75 seconds. It holds local snapshots in memory only. If needed, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to a trusted local browser binary.

Compare actual elapsed times, closed outputs, native objects and JavaScript wrappers immediately and after 30 seconds. A resolved close can precede native reclamation. Instrumentation may create prototype objects. An immediate press and a 30 ms hold may behave differently. Repeat on the same browser build in the game and check real retention before changing gameplay. Never add a delay solely to clear a diagnostic counter.

## Report

Give the player symptom, route, matched conditions, sample counts, units, typical and worst observations, spread across runs and the most useful next experiment. Identify the measured layer and which evidence supports the cause. Call it inconclusive if conditions differ, the symptom was absent or the effect falls inside the noise. Keep the regression in the owning project.

The dependency analysis draws on [GitHub's Web Performance Investigation](https://github.com/github/awesome-copilot/blob/ca2438a5999db6c6583827e284fa014d7274a07a/skills/web-performance-investigation/SKILL.md). The retention checks draw on [Chrome DevTools Memory Leak Debugging](https://github.com/ChromeDevTools/chrome-devtools-mcp/blob/4428c89944dc982281d341134e4c5943f22b720c/skills/memory-leak-debugging/SKILL.md) and [Chrome's heap snapshot guide](https://developer.chrome.com/docs/devtools/memory-problems/heap-snapshots/). Check tool versions and each source's history when updating this procedure.
