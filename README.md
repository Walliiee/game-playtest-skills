# Game Playtest Skills

Nine agent skills for testing player experiences, reviewing changes and improving repeated work.

Suppose a ladder test passes. The player starts in the water and ends on the pier. But the visible character stays near the water until the last frame, then jumps onto the deck. A better check follows the head and the controller during the climb. That's the kind of investigation these skills teach.

The guides work with any engine. Each folder is self-contained. Optional tools use JavaScript, and some browser examples use Playwright. No account, game assets or external service is required to try the examples.

## Pick a starting point

| When you notice this | Start with | What you get |
| --- | --- | --- |
| You need to place a new action or verify what loads at startup | [Game architecture](skills/game-architecture/SKILL.md) | A map of state ownership, dependencies and an optional Vite manifest check |
| Someone gets stuck or a word returns later | [First play](skills/game-first-play/SKILL.md) | A silent, no-reading pass, recovery checks, learning across sessions and voluntary observation guidance |
| A menu steals a click, movement sticks or the camera drifts | [Controls and camera](skills/game-controls-camera/SKILL.md) | A replay that separates input ownership, focus, camera behaviour and framing |
| A tool floats, a foot slides or a character jumps | [3D quality](skills/game-3d-quality/SKILL.md) | Contact checks, nine action guides and an offline frame viewer |
| An interaction stalls or rejoining grows memory | [Performance](skills/game-performance/SKILL.md) | A matched experiment, frame interval summary and a silent browser audio control |
| A reward disappears or pays twice | [Save integrity](skills/game-save-check/SKILL.md) | A local two-device experiment with 21 replay cases and an intentional fault |
| A green run missed a check or a failure vanished on rerun | [Test triage](skills/game-test-triage/SKILL.md) | A controlled comparison and an optional Playwright report checker |
| A pull request needs review, its base moved or its history changed | [PR review and rebase](skills/pr-review-rebase/SKILL.md) | A check for lost changes, stale evidence and interactions between patches |
| A fix keeps coming up, in any project | [Improve workflows](skills/improve-workflows/SKILL.md) | A way to choose between a test, a template, an existing skill or a new one |

## Install

Choose one method per agent. Review the files first. Install in a scratch project if you already have skills with the same names.

### Skills CLI

From the target project, install the collection with [Skills CLI](https://github.com/vercel-labs/skills). Choose the agents and skills you want in its prompts.

```sh
npx skills add Walliiee/game-playtest-skills
```

For just the first-play check in Codex, use the following command.

```sh
npx skills add Walliiee/game-playtest-skills --agent codex --skill game-first-play
```

A downloaded or cloned copy also works. Give the CLI the absolute path to the folder containing this README instead of the GitHub name.

To keep a project on a particular version, use a tagged URL. For example, this installs the first release.

```sh
npx skills add https://github.com/Walliiee/game-playtest-skills/tree/v1.0.0
```

### Codex plugin

For a Codex CLI with plugin support, add the marketplace and install the pack. In the first command you can also use an absolute path to a local copy.

```sh
codex plugin marketplace add Walliiee/game-playtest-skills
codex plugin add game-playtest-skills@playtest-tools
```

### Claude Code plugin

In Claude Code, use the marketplace commands.

```text
/plugin marketplace add Walliiee/game-playtest-skills
/plugin install game-playtest-skills@playtest-tools
```

### Other agents and offline use

Copy any complete folder inside [skills](skills) to the agent's skill directory. Keep its references and scripts beside `SKILL.md`. Common project directories are `.agents/skills/` and `.claude/skills/`. If your agent reads only Markdown, start it with the relevant `SKILL.md` and supply the linked files as needed.

Start a fresh session. Ask the agent which skill it would use and what would count as a pass. Try this prompt.

> Use game-first-play to try the first task without reading or sound. Use a disposable save. Report the first place the next action is unclear. Test a wrong turn and recovery. Tell me what you actually observed and what still needs human playtesting.

## Try it without a game

From a local copy of this repository, use Node.js 20 or newer. The examples use synthetic data. The full test suite also needs Git 2.52 or a compatible version.

```sh
node --test tests/*.test.mjs
node skills/game-performance/scripts/frame-gaps.mjs --demo 16
node skills/game-save-check/scripts/sale-replay.mjs
node skills/game-save-check/scripts/sale-replay.mjs --fault
```

The timing example finds a 64 ms gap. The save example first passes 21 cases. The last command deliberately returns status 1 with seven failures. It shows what an accepted write looks like when a lost reply causes a second payment.

For the frame viewer on macOS or Linux, run these commands and open the printed file in a browser.

```sh
work=$(mktemp -d)
node skills/game-3d-quality/scripts/review.mjs skills/game-3d-quality/examples/scoop.json > "$work/review.html"
echo "$work/review.html"
```

Pin the first frame and step through the next two. The sample contains points and rectangles. Use your own local frames to judge visibility.

To [rehearse a branch update](skills/pr-review-rebase/references/rehearsal.md), use a trusted disposable Git clone. The optional helper and its tests use Git with `--attr-source` and `merge-tree --write-tree --merge-base` support (tested with Git 2.52).

For a feature with an optional panel, [trace the startup route](skills/game-architecture/references/startup.md). For a learning game, [compare a familiar drawing with a new example after reopening](skills/game-first-play/references/returning-words.md).

For a test run that looks green, try the [report checker](skills/game-test-triage/references/playwright.md). One intended test passed. The other was skipped, so this example exits with status 1.

```sh
cd skills/game-test-triage
node scripts/check-run.mjs examples/intended.json examples/report.json
```

For a save upgrade, [try a second purchase after syncing](skills/game-save-check/references/upgrade.md). The example shows how two devices can display the right balance but still let a player spend it twice.

## Make the method stick

[Copy the standing prompt](skills/improve-workflows/references/agent-instructions.md) into your agent’s persistent instructions for work across projects, or add it to a project guide such as `AGENTS.md` or `CLAUDE.md` for one repository. Keep the existing rules. The prompt works by itself. Installing a skill makes it available but leaves those instructions unchanged.

For an agent with limited space, use this shorter version.

> Look for repeated friction and misleading successes as you work. Use existing checks first. Try the ordinary path and inspect what the recipient gets. Replay a miss alongside a working case. Keep the lesson in the smallest useful test, script, template, guide or skill. Try another example and let a fresh agent use the method without hints. Keep private details local, follow review and release rules, and verify any authorized delivery. Skip extra process for one-offs.

Try it on a recurring task without naming a skill. Ask for the usual deliverable and check whether the agent catches the old miss, leaves a reusable improvement and handles a one-off without extra steps. See the [trial card](skills/improve-workflows/references/trial.md) for a document example and a game example.

## Scope and contributing

Use synthetic saves and authorized local fixtures. Automated checks cannot establish what children understand, enjoy or remember. Never commit real profiles, private recordings, children's information, screenshots from private games, traces or memory dumps. The offline viewer embeds any PNGs you supply. Treat its output as private too.

See [how to contribute](CONTRIBUTING.md) and the [MIT license](LICENSE). References to third-party documentation remain under their respective terms.
