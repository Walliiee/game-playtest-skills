---
name: "game-architecture"
description: "Find where a game action, panel or reward belongs before building or reviewing it. Trace ownership, input, persistence, view dependencies and loading boundaries. Use for codebase orientation, cross-module design and architecture reviews. Skip copy-only edits, ordinary playtesting and merge approval."
---

# Where does the action belong?

Name the player's action, visible outcome and what must survive a restart. Read the local instructions, relevant decisions, tests and open changes. Pin the revision. For advice, keep the investigation read-only.

## Map two real paths

1. **Start at the control.** Trace a working neighbour from the actual input through a stable action ID, handler, state change, save and feedback. Trace the load path back to the screen. Write down files and symbols. A translated label or audio filename is a poor identifier.
2. **Choose a contrast.** Find a similar action that belongs to a different owner. Separate temporary presentation, one player's progress, shared world state and device preferences. Identify who validates a stale choice, owns a pending request, settles a retry and restores the result after a player switch. Check both success and refusal.
3. **Check the existing boundaries.** Use the project's current shell, storage interfaces and domain modules. Compare a working neighbour with current rules before copying it. Inspect the merge or reconciliation path for assumptions the normal action never exercises. Check whether another change touches the same entry point.
4. **Follow what loads.** Trace dependencies from the entry, including side effects, re-exports, styles and shared assets. A type needed at startup can accidentally pull in a view. A helper may be shared between optional panels and still need to stay off the initial load. Check both the source graph and the actual built entry. See the [optional Vite example](references/startup.md).
5. **Test what would break.** Name the test and assertion for each consequential boundary. Check whether a list of covered modules includes the new view. In an authorized disposable copy, inject one wrong import or owner. Confirm the intended check fails for that reason. Restore and replay with a known-good neighbour. For a planning task, describe the experiment and the expected signal. Never ship an injected fault.

## Return a short implementation map

Give the smallest useful set of files, the owner of each state transition, reusable helpers, tests and any conflicting work. Identify one tempting mistake and what would catch it. Distinguish observed behaviour from proposals. Keep rules that can be enforced in the project's tests. If the task includes implementation, check the normal interaction, failure, recovery and return in the game.

## Two fictional examples

**A workshop makes a lantern.** A merchant displays an offer, a domain function rechecks the stock and a shared service records the result. Inspect the reader as well as the writer. If recovery identifies a recipe by its ingredient, adding a second recipe with that ingredient can replay the wrong order. Try a duplicate ingredient and confirm an ordinary sale still works. A shared workshop view may be loaded by two optional panels without being needed on the title screen.

**A time trial earns a ribbon.** The current lap is temporary. A ribbon belongs to the player and course. Trace the confirmation back to the visit that started the run. Lose the reply, switch players and return. Check which player owns the pending finish and whether a second claim pays twice. Reusing the merchant's inventory write here would miss the identity of the finish.
