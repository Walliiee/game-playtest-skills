# Three worked investigations

These fictional examples use disposable sessions. Preserve the first failure and use a separate output directory for each comparison.

## The lift leaves late

A test presses Call and advances 20 game ticks. The lift should be on the next floor. The button disappears immediately, but the lift panel can still be downloading. An absent panel also passes a hidden check.

Install a local network delay **before** navigation so a preload cannot escape it. Verify the affected request was still pending at the press. Log wall time and simulated ticks separately at input, accepted call and arrival. Look for an affirmative change such as the lift entering its moving state.

| Start counting the 20 ticks | Ordinary delivery | Delayed panel |
| --- | --- | --- |
| Button press | Arrives | Still moving |
| Accepted call | Arrives | Arrives |

This supports a measurement error **if** the promise is travel time after acceptance. Keep the arrival, sound and camera assertions. If the promise is arrival within 20 ticks **from the press**, the delayed case still fails. Never move a player's deadline. Check the input-to-acceptance delay and feedback separately.

## The second round inherits a score

A fixture expects two distinct rounds but uses the clock as an identifier. In an isolated test hold the two start marks equal. Then move only the second mark by the smallest representable unit. Confirm the stored marks and observe the score on both devices and after a reload. Restore clock overrides even on failure. Avoid waiting for the real clock to tick.

If only the equal pair retains the score, check the contract. For a test about separate rounds, make that precondition explicit. Keep a separate example where two simultaneous contributions to one round must both survive. If real people can start distinct rounds with equal marks, the product question remains open. Test that path before calling it fixed.

## The result follows the browser

Record the executable and version that actually ran. Pin the server mode, build recipe, seed, graphics, worker count and timeouts. Changing a CI flag may switch several of these at once.

| Same check | System browser | Project browser |
| --- | --- | --- |
| Unchanged revision | Fails at Back | Passes |
| Candidate revision | Fails at Back | Passes |

The failure follows the browser in these runs. This weakens attribution to the candidate. It leaves compatibility with the system browser unresolved. Check supported versions, then replay the same comparison at the original load. If a different failure vanished in isolation and never returned, report that one separately as intermittent with cause unknown.
