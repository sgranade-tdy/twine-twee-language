# 01: Print dots instead of every test name

**What to build:** `npm test` prints a dot per test and full details of any failure. CI logs still name every test.

**Blocked by:** none

**Category:** enhancement

**Status:** ready-for-agent

**Seams:** none. This is test configuration, checked by running it.

**Start here:** `.mocharc.json`, the `Test` step in the GitHub workflow that runs `npm test`, and "Running tests" in `AGENTS.md`. There are no tests to extend.

## Acceptance

- [ ] `.mocharc.json` sets `"reporter": "dot"`
- [ ] The CI step runs `npm test -- --reporter spec`, and that still prints test names
- [ ] A temporarily broken test still shows its full title, diff and stack under `npm test`
- [ ] "Running tests" in `AGENTS.md` says how to get test names back. Single-file runs with `--no-config` keep printing them
- [ ] Times before and after are recorded here, as the spec describes
