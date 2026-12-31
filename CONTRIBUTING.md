# Improve a skill

Start with a real failure that the current method would miss. Reproduce it in a small fictional example. Keep private evidence, player data and any game implementation outside this repository.

1. Try the current instructions first. Write down what the recipient needed and where the instructions failed.
2. Change the closest skill. Keep the trigger and boundaries clear. Each skill should still work when installed by itself.
3. Try the revised steps on the miss and on a case that already worked. Add a test for a reusable calculation or helper. Check adjacent tasks that should select a different skill.
4. Ask a fresh agent or reviewer to follow the steps on a second example. Share the results and limits in your pull request. Link the original source for any external method and check its version and terms.
5. Run `node --test tests/*.test.mjs` with Node.js 20 or newer. If you change packaging, try an isolated installation from a clean checkout. For a release, update the version in both plugin manifests together.

Use local fixtures, standard APIs and read-only probes where possible. Explain any optional dependency at the point of use. Keep credentials, raw traces, analytics and deployment commands out of the tools. Pin evidence to the revision that was reviewed.

## Verify installation before a release

From a clean checkout on macOS or Linux, try the current checkout as a local source. This test uses Skills CLI 1.13.1 and separate project directories. Review the CLI and the skills you are installing first.

```sh
root="$PWD"
trial=$(mktemp -d)
(
  set -eu
  cd "$trial"
  mkdir pack single
  cd pack
  npx --yes skills@1.13.1 add "$root" --agent codex claude-code cursor --skill '*' --copy -y --no-telemetry
  diff -qr "$root/skills" .agents/skills
  diff -qr "$root/skills" .claude/skills
  cd ../single
  npx --yes skills@1.13.1 add "$root" --agent codex --skill game-save-check --copy -y --no-telemetry
  test "$(find .agents/skills -name SKILL.md | wc -l)" -eq 1
  diff -qr "$root/skills/game-save-check" .agents/skills/game-save-check
)
```

After publishing, repeat the installation using the tagged GitHub URL in place of the local source argument. Compare the installed files to the tagged checkout. Check each plugin in a fresh profile as well. A cached copy can mask a missing file.
