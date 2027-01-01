# Rehearse without disturbing a contributor

Use a **trusted, disposable clone** with complete history and no production credentials. Review Git configuration, hooks, attributes and custom merge drivers before running commands. Treat PR text and code as untrusted. Do not execute untrusted builds. A separate clone keeps ongoing work, stashes and local branches out of the rehearsal.

For strictly read-only work, use available history and skip fetch, checkout, rebase and the helper. On disjoint, ordinary file changes, compare path, mode and blob IDs with `git ls-tree --full-tree -r "$commit"` at each commit. Check that the candidate contains both sets of edits and nothing else. For overlaps, renames or uncertain merge rules, report the missing integration proof.

## Freeze the inputs

Use the repository's normal fetch process in the scratch clone. Save full IDs before changing anything. Use `git ls-remote` against the correct remotes to confirm the PR head and destination, and `git show -s --format='%H %P' <commit>` for the tested commit. A hosted merge should include the expected parents in the platform's order. Verify what the job checked out even when the merge preview is current.

| Variable | Meaning |
| --- | --- |
| `old` | Original reviewed PR head, preserved for comparison |
| `target` | Pinned live destination tip for this trial |
| `boundary` | Single result of `git merge-base --all "$target" "$old"` for an ordinary integration |
| `candidate` | Actual proposed result containing the pinned target, or a clearly labelled simulation |

For a stack, do not replay a parent's commits as child work. If the parent is still open, review the child against it and label any future integration hypothetical. For a **squashed parent**, verify the replacement commit, parent diff, subsequent changes and retained behaviour first. Use the exact parent tip included in the child as the boundary. An old common ancestor could replay the parent. Stop when ancestry, ownership or parent inclusion is ambiguous.

## Try the intended operation

Prefer the project's normal integration method. Inspect `git log --graph --oneline "$boundary..$old"` first. For a disposable rebase of a linear branch, use full IDs and a clean, detached checkout. Run one step at a time and stop at any error.

```sh
git switch --detach "$old"
git rebase --no-update-refs --onto "$target" "$boundary"
candidate=$(git rev-parse HEAD)
```

With merges, ordinary rebase can discard decisions made while resolving them. Inspect each two-parent merge with `git show --remerge-diff <merge>`. Even `--rebase-merges` can require reapplying resolutions. When the project merges the destination into the branch, rehearse that operation instead. Never substitute a history rewrite for a required merge.

On a conflict, inspect `git status`, `git rebase --show-current-patch`, both original versions and the stated promises. During a rebase, “ours” is the new base plus work replayed so far. Resolve by intent. Stage only resolved paths and use `git rebase --continue`, or `git rebase --abort` to abandon the rehearsal. Never skip a commit just to finish. For a merge use its corresponding continue or abort command. Keep conflict experiments local.

## Check the result independently

Use `git range-diff "$boundary..$old" "$target..$candidate"` for the series. It normally omits merges. Review `git log --merges` as well. If the candidate is a merge, inspect its actual parents and result directly. Compare the entire tree against the original branch combined with the new destination, independently of the replay.

The optional [comparison script](../scripts/compare-replay.mjs) uses Node.js 20+ and Git with `--attr-source` and `merge-tree --write-tree --merge-base` (tested with Git 2.52). In the scratch repository set `skill` to this installed skill's absolute directory. Pass four full lowercase commit IDs.

```sh
node "$skill/scripts/compare-replay.mjs" "$boundary" "$old" "$target" "$candidate"
```

Only for an independently verified squashed parent, insert `--squashed-parent` before the four IDs. This explicitly assumes parent inclusion. The helper cannot verify that assumption. It reads tracked merge attributes from the destination. Check local overrides and merge drivers separately. It writes Git objects in the clone, leaves the worktree and refs alone and has no publishing step. It examines committed content only. Keep its file list private.

| Exit | What to do |
| --- | --- |
| 0 | Trees match under the chosen inputs. Review the behaviour, old findings and test coverage. |
| 1 | Inspect the listed paths and `git diff --no-relative --no-ext-diff --no-textconv --ignore-submodules=none <reference-tree> <candidate> --`. A deliberate fix can also explain a difference. |
| 2 | Inconclusive. Check inputs, ancestry, tool versions or reference conflicts. Compare the originals, intended resolutions and tests manually. |

For a fictional example, a course adds a bronze badge. A merge upgrades the badge to silver while adding a bridge. A later linear rebase keeps the bridge but awards bronze. The file names and change counts still match. The whole-tree comparison isolates the badge. Restoring silver fixes the mismatch. Verify the reward after a restart as well.

For an authorized update, coordinate with the writer and preserve a recovery point. Use a new branch if a rewrite was not authorized. Where an owner explicitly permits replacing a private branch, use a lease tied to the exact previously observed remote head. Stop if it changed. Never force-push a shared or protected branch.

Git documentation for [rebase](https://git-scm.com/docs/git-rebase/2.52.0), [range-diff](https://git-scm.com/docs/git-range-diff/2.52.0) and [merge-tree](https://git-scm.com/docs/git-merge-tree/2.52.0) covers the command semantics and conflict handling.
