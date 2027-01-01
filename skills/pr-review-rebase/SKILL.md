---
name: "pr-review-rebase"
description: "Review a pull request, rehearse a rebase, check a stacked branch after a parent lands, or decide which findings and tests still apply after the base or head moves. Use in games and other Git projects. Skip routine implementation, standalone test debugging and automatic approval."
---

# Will the reviewed change survive integration?

Start with the recipient's promise. What should work after this change lands? What must keep working beside it? Follow the project's own instructions, ownership, test and approval rules. Keep a review read-only. Rehearse in a disposable copy if allowed. This skill grants no permission to rewrite, publish, approve or merge.

## 1. Pin what was reviewed

Record the repository, PR, issue, draft state, original head, named destination and its **live tip**. Resolve full commit IDs. Check the actual remote refs, including the correct fork. For a stack identify the parent, how it landed, the last parent commit incorporated by the child and the intended final destination. A change of target alone can alter the review.

Check the commits in the job logs and the parents of any hosted test merge. The PR metadata, a merge preview and the branch tip may describe different moments. A green check may have tested an older pairing or skipped the job of interest. Match review comments and unresolved findings to the revision. A quota error supplies no review. A completed review may appear separately.

## 2. Review the behaviour first

- Read the issue and the actual diff from the correct common ancestor. Trace one real action through the changed code, the caller, error handling and next use. Check ownership, data compatibility and recovery where relevant. Check claims and links in guides against current behaviour.
- Name the failure the test must detect. Locate the assertion, confirm the runner selected it and check the actual attempt, including skips or retries. For advice-only work, list missing evidence.
- Look at neighbouring changes, including callers, fixtures, dependencies and configuration. If one patch keeps a caught object on screen and another changes what a second press does, try pressing again while the object is still visible. Assert both the pending choice and the drawing on the next frame. Two green suites can miss that interaction.

## 3. Check what survived

For a branch update, follow the [rehearsal and tree comparison](references/rehearsal.md). Review three things separately.

1. **The destination change.** What moved underneath the patch? Check for new obligations and for a parent that was squashed, only partially included or later reverted.
2. **The patch series.** Compare old and new ranges. Account for dropped, added and changed commits. Inspect original merge resolutions explicitly. A patch already upstream can correctly disappear.
3. **The complete result.** Compare the candidate with an independently constructed integration, including files outside reported conflicts. Explain every difference. A clean replay and matching line counts can conceal a lost fix.

If the base alone advanced, keep the old head findings attached to that head. Check the interaction with the new destination. If the head changed, carry forward the reasons and unresolved questions. Recheck each finding on the new code and obtain any required fresh review. Treat a combined run as evidence about the exact inputs it exercised. Equal trees alone cannot transfer approvals, hosted statuses or environment-dependent results.

## 4. Report a decision someone can act on

Lead with any blocker, file and line, trigger, expected and actual outcome, smallest reproduction, and passing control. Run the same case on the original and the candidate when possible. A failure on both can block release even when the rebase preserved it perfectly. Report a reproduction in a simulation as such.

Give one short entry per important promise. Record what was reviewed and executed, what remains relevant, what must run again and why. Include the revision, environment and limits. For a small documentation change this might only require checking the changed facts and links. Shared persistence may require the project's full suite. Separate missing evidence from demonstrated defects. State who can act next.

Before any authorized delivery, recheck both tips and the destination name. If either moved, reassess the changed inputs. Verify the resulting remote revision and checks. Never treat this checklist or the optional helper as merge authority.
