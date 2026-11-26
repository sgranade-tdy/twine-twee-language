## Agent skills

### Issue tracker

Issues are tracked as local Markdown files under `.scratch/`. See `docs/agents/issue-tracker.md`.

### Triage labels

Default triage label vocabulary (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). See `docs/agents/triage-labels.md`.

### Domain docs

This repository uses a single-context domain documentation layout. See `docs/agents/domain.md`.

### Running tests

`npm test` runs the whole suite. `.mocharc.json` lists every test file under `spec`, so `npx mocha --require tsx <file>` also runs all of them. To run one file, bypass the config: `npx mocha --no-config --extension ts --require tsx server/src/test/<file>.test.ts` (`--import=tsx` fails on tests that import `validator.ts`).
