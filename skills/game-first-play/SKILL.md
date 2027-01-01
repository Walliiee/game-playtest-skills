---
name: "game-first-play"
description: "Playtest the first few minutes of a game, an unfamiliar activity, a tutorial or a word returning in a later session. Use to check whether players can proceed without reading or sound, follow picture and speech cues, recover from wrong turns, claim rewards and return after a break. Also use to plan voluntary caregiver and child observations."
---

# First play

Pick one goal the player can recognize, one action that should change the scene and one visible consequence. For a learning game, add one word or idea to try again later. A useful verdict names the earliest place the player could get stuck and how to check a fix.

## Choose a starting point

- For a plan, give the steps and signs to look for. For a playtest, use a rendered test build and a fresh disposable profile. Follow the project’s setup and safety instructions. Keep real accounts, existing saves, personal media and production services out of the trial.
- Record the build, entry point, device, viewport, input, sound and motion settings. Include companions, difficulty, starting items, time controls and anything the fixture skips. Check that the game is actually drawing. If all you have is source or a scripted trace, label what remains unobserved.
- Before reading a solution, pause on the first playable frame if possible. With sound off and instructions unread, name the strongest cue, the action you would try and a competing action. Record that guess before moving. Label a route guided if you already know the answer, use coordinates or inject progress.
- Now check the intended rules. Decide which choices should be reversible and what the player should keep after leaving. Use the [trial sheet](references/field-guide.md) for one row per attempt, including repeated actions.

## Play three passes

### 1. Find the next action

Start from the initial view. Try steering by the picture alone, without speech input, text instructions or replay. At each change of goal, compare the pictured object, the destination, the visible control and what the next press actually does. Check a target behind the player, approach from both sides, overshoot and come back. When the marker disappears, can the player and target still be seen together?

From a matching start, use the hint. Compare the sound switch, position, inventory and progress before and after the hint, closing the panel and reloading. Separate a requested clip from confirmed playback. If timing matters, try during the line and after it ends. Check the equivalent visual cue or captions with sound off.

### 2. Make a plausible mistake

Try a wrong turn, missing item or early press. Record the first available way back, its cost and whether the next cue explains the remedy. When a timer matters, compare waiting in the panel with returning when ready. Check the selected action, visible focus and remaining items each time.

Follow the real keyboard or controller path before clicking. At a transition, release the last successful key, then press it once more. Compare holding through the transition, a fresh confirmation and a pointer choice in separate runs. Use reversible choices. Check that a repeated key cannot silently commit a new decision.

Watch approach, contact, visible result and reward. Record when a prompt or another actor covers the result. Repeat the suspect step with reduced motion or a second actor, changing one condition per run. Check whether a nonmoving cue still conveys success.

### 3. Leave and return

Pause midway, leave, reload and continue. Compare the next expected step, count and owner. Distinguish noticing a reward, logging it, keeping it and spending it. Try leaving a choice open too. Complete the loop, check the right player received the result and retry once to rule out accidental duplicates. Record intended resets and mark network simulations explicitly.

For a word that returns later, [compare teaching, reopening and picture identity](references/returning-words.md). A new speaker or a longer delay can still leave the player looking at the same drawing.

## Decide and replay

Lead with the most consequential observed result. Give the shortest replay from a named start, what worked, the first discrepancy and its likely consequence. Separate a frame, state reading or test result from an interpretation. Label unresolved questions. Keep synthetic evidence outside the repository unless the project requests a test fixture.

For each proposed change, name a visible acceptance check and repeat the failing path plus a nearby passing case. For example, after a wrong turn the pictured exit stays visible until arrival, using help leaves the item count unchanged and one delivery awards one stamp after reload. A guided success establishes that the path works under those conditions. Independent discovery needs an unprompted attempt.

## Human observations and scope

For a caregiver plan, offer the [short voluntary session](references/field-guide.md#voluntary-caregiver-session). Leave contact and facilitation to the caregiver. Never present an automated path as a child’s reaction. Let the child decline observation and still play. Stop at discomfort and collect no identifiers, images, voices or recordings.

The optional [web probe](scripts/controls.mjs) samples selected DOM controls. See the [usage notes](references/field-guide.md#optional-web-probe) for its limits. If available, use `game-controls-camera` to investigate focus, hit testing or framing, and `game-save-check` for conflicting writes or reconnects.
