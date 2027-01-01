# Check the intended titles against Playwright JSON

Use this optional, local Node.js 20+ helper when a green run might have missed a title. No installation or network access is required for the example. Work from the folder containing this skill's `SKILL.md`.

```sh
node scripts/check-run.mjs examples/intended.json examples/report.json
```

Expect one PASS, one SKIPPED and exit 1. In a disposable copy of the report, change the second test to match the first test's expectation, outcome and attempt while keeping its own title. The helper should then return 0. Editing synthetic input only checks the helper.

## Use a real report

1. Write down the revision, local edits, runner, intended assertion and command. Make your own [list of intended tests](../examples/intended.json) from source before the run. For `file`, use the collected entry file from the top-level suite, relative to the test directory. A shared module can declare the same test for two different files, so the declaration path in `spec.file` can be misleading. Include the project name (empty string for the unnamed project) and an array of enclosing group titles followed by the test title. Exclude the file suite and anonymous groups with an empty title. Do not generate the list from the results.
2. Use the project's existing runner, filters and configuration. If supported, collect with `--list`, then run **without** that flag. To save JSON locally, use the [JSON reporter](https://playwright.dev/docs/test-reporters#json-reporter). For example, in a trusted project on a POSIX shell, use a fresh private directory and the locally installed runner.

   ```sh
   work=$(mktemp -d) || exit 1
   PLAYWRIGHT_JSON_OUTPUT_FILE="$work/result.json" ./node_modules/.bin/playwright test tests/lift.spec.ts --reporter=list,json
   ```

   Substitute the real path. Check the runner exit status separately. Preserve required reporters and the original run conditions. Avoid redirecting banners into JSON. Reports can include sensitive content.
3. From the skill folder, pass your list and the complete report as two local paths to [check-run.mjs](../scripts/check-run.mjs). Check each runner and revision separately. Confirm any flags, build and revision from independent evidence.

## Interpret the result

- **0** means each intended identity matched once with a single first-attempt expected pass and no report-level errors. Unrelated failures can still fail the run. This checks only the requested titles. It cannot verify the revision, the assertion reached, the whole suite or game quality.
- **1** means a gap or report-level error. MISSING can mean the wrong filter, file, project, group, title or shard. NO ATTEMPT includes list-only reports. AMBIGUOUS includes repeated matches. Review interruptions, skips, retries, unexpected results and expected failures individually. Inspect the original attempts before rerunning.
- **2** means usage or input error. Check both JSON files and duplicate requests. The helper reads the fields it needs from the [sample report](../examples/report.json) shape. It is not a full schema validator.

The helper prints intended identities and attempt statuses. Keep output local. It was exercised with Playwright 1.65.1. Check your version's JSON fields when adapting it. See [test CLI](https://playwright.dev/docs/test-cli), [actionability](https://playwright.dev/docs/actionability) and [clock order](https://playwright.dev/docs/clock). A clickable control can still start asynchronous game work. Install a simulated clock before other clock calls.
