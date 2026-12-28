## Agent skills

### Issue tracker

Issues are tracked as local Markdown files under `.scratch/`. Read `docs/agents/issue-tracker.md` before writing a spec, or writing, triaging, starting or finishing a ticket.

### Triage labels

Default triage label vocabulary (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). See `docs/agents/triage-labels.md`.

### Domain docs

This repository uses a single-context domain documentation layout. See `docs/agents/domain.md`.

### Symbol pipeline

How story variables and properties get from code to the index, stage by stage. Read before changing what an extractor records, or adding a symbol kind, role or flag. See `docs/agents/symbol-pipeline.md`.

### Running tests

`npm test` runs the whole suite, printing dots and any failures. To see test names, add `-- --reporter spec`. `.mocharc.json` lists every test file under `spec`, so `npx mocha <file>` also runs all of them. To run one file, bypass the config: `npx mocha --no-config --extension ts --require tsx server/src/test/<file>.test.ts`.

`npm run coverage` runs the whole suite, prints each file's coverage and writes `coverage.lcov`. Files that no test loads, like `extension.ts` and `server.ts`, are left out. The figures are right only while each file loads once, which `no-experimental-require-module` in `.mocharc.json` ensures. `mochaExplorer.nodeArgv` in `.vscode/settings.json` repeats the `node-option` flags, so change both together. For the totals of one part afterwards, run `npx c8 report --include 'server/src/**' --reporter=text-summary`.

`npm run test:vscode` runs the startup tests (`client/vscode-tests`) in real VS Code, which `npm test` doesn't. Run it after changing `extension.ts`, the build tasks or how the config loads. On Linux without a display, prefix it with `xvfb-run -a`. To test the oldest VS Code that `package.json` allows, add `-- minimum`. To run only some suites, list them after the version, as in `-- stable scripts`.

### Upstream T3LT changes

Code adapted from twee3-language-tools (T3LT) says so in a header comment (`sc2/t3lt-parameters.ts`, `sc2/sc2-patterns.ts`, `shared/src/macros.ts`). Fixes there go back upstream: when a change edits that code, record each edit on its ticket under `## T3LT changes` (file, what changed and why, a minimal reproducing example), and name the T3LT change in the commit message.
