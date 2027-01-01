---
name: "game-test-triage"
description: "Check whether the intended game test actually ran, investigate a flaky or skipped check, or isolate a change in timing, fixtures, load or browser version. Use for green runs missing a test, intermittent failures and disagreements between runners. Skip ordinary playtesting, routine successful runs and merge decisions."
---

# Did the intended check run?

Start with one behaviour, one revision and one test that should catch a specific mistake. Keep the first evidence before rerunning anything. Respect the project's test and review rules. Use authorized local builds and disposable players. Keep reports, traces, credentials, screenshots and saves private.

## 1. Follow the intended test

Choose the expected runner, project, file and complete title from the change **before** reading the totals. Name the assertion that would catch the mistake. Record the revision, local edits, exact command and filters.

| Question | Evidence | If missing |
| --- | --- | --- |
| Was it selected? | Runner configuration, selected files and scheduled jobs | Check exclusions, fixtures, platform tags and shards. One browser fixture can exclude a whole file from a fast runner. |
| Was it collected? | Listed title, including groups and project, on this revision | Check the path, title filter and configuration. Search other runners separately. |
| Did it execute? | Actual attempt and outcome for that exact test | Distinguish skipped, interrupted, expected failure, failed, retried and passed. Preserve each attempt. |
| Did it check the promise? | The assertion was reached and would catch the wrong behaviour | In a disposable copy try the known broken behaviour. Confirm the intended failure, then replay on the repair and a working neighbour. |

Stop at the first missing link. Give the smallest check that could fill it. If a browser case belongs elsewhere, preserve its coverage when separating the files. A case can be missing from one runner and covered by another.

For Playwright, the optional [report check](references/playwright.md) compares intended titles against a local JSON report. Use your own runner's equivalents elsewhere. A file list or suite total alone cannot establish execution. Even a recorded pass can be hollow. A “tickets checked” test that compares two constants never asks the game about a ticket. Follow the actual assertion back to the behaviour.

## 2. If the result changed, isolate one condition

1. Keep the original error, first wrong state and output directory. Capture versions, actual executable, build and server, graphics mode, workers, timeouts, seed, starting data and clock. Record anything unknown.
2. Repeat the same case alone in a fresh directory. Compare unchanged and candidate code with matching conditions, including the original load. A passing rerun leaves the original failure open. Compare failure signatures, even when both runs fail.
3. Pick one suspect from the first disagreement. Change just that variable. Repeat on both revisions where available. Confirm that the experiment really changed the intended condition. If several variables moved together, separate them before assigning a cause.
4. Keep the original time limit, assertions and player-facing goal. Use a nearby known-good case and an opposing case that must still work. Check the relevant subset again under the original conditions. Follow the project's wider verification policy.

See [three worked investigations](references/investigations.md) for a download race, event timestamps and browser drift. Keep retries, weaker assertions and longer sleeps out of the fix. If a real player can reproduce the symptom, investigate it even when the harness also has a bug.

## 3. Report the narrowest supported conclusion

Give one line per intended check. Include revision, runner, title, first result, controlled comparison, what remains unknown and the next check. Separate **observed** from **inferred**. A test setup correction can restore measurement without improving the game. A report check cannot approve a pull request.
