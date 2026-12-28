# 01: Make `npm run coverage` report the right figures

**What to build:** `npm run coverage` reports correct, repeatable coverage of the client, server and shared code, and all the tests load each file once.

**Blocked by:** none

**Category:** bug

**Status:** ready-for-agent

**Seams:** `client/src/test/manage-storyformats.test.ts` and `client/src/test/sc2-enter-rules.test.ts`, which must pass however they're loaded. The coverage script is checked by running it.

**Start here:**

- `.mocharc.json`, and the `test` and `coverage` scripts in `package.json`
- the `fetch` mocks in "Story Format Downloading" in `manage-storyformats.test.ts`
- "should match the language configuration's when no macros are known" in `sc2-enter-rules.test.ts`
- `requireModule` in `node_modules/mocha/lib/nodejs/esm-utils.cjs`, to see how Mocha loads test files

## Problem

`npm run coverage` uses `nyc`, and reports 1% of the lines of `chapbook-parser.ts` covered. The real figure is 97%.

Mocha loads each test file with `require()` first. For many server tests that fails partway, because `vscode-json-languageservice` can only be imported, and Mocha loads the files again with `import()`. `nyc` measures only the failed load. `c8` around `npm test` measures both, but mixes them up and reports 49%.

## Approach

These were tried on 2026-12-28, but only on temporary copies:

1. In `.mocharc.json`, replace `"require": "tsx"` with `"node-option": ["no-experimental-require-module", "import=tsx"]`. Mocha then loads files only with `import()`. Keeping `"require": "tsx"` with the flag crashes Mocha at startup.
2. Fix the eight client tests that then fail. Both fixes also pass with the current config:
   - Seven tests in `manage-storyformats.test.ts` mock `fetch` with `ImportMock.mockFunction(globalThis, "fetch")`. Use `sinon.stub(globalThis, "fetch")` instead, in all nine places. Nothing else uses `ts-mock-imports`, so remove that dependency.
   - The test in `sc2-enter-rules.test.ts` uses `__dirname`. Use `import.meta.dirname` instead.
3. Replace `nyc` with `c8` in the `coverage` script and the dev dependencies. Leave the test files out of the report, and keep writing `coverage.lcov`.

With step 1 in place, `c8` reported 5,825 of 6,129 server branches (95.03%) and 98.46% of lines, the same as in four earlier runs with the flag passed directly to Node.

The `test` script also passes `--import=tsx`. Check whether it's still needed.

## Acceptance

- [ ] `npm test` passes with the same number of tests as before, and no test file is loaded twice
- [ ] `npm run coverage` covers client, server and shared code, and two runs give the same figures
- [ ] `npm run coverage` shows about 97% of the lines of `chapbook-parser.ts` covered
- [ ] `nyc` and `ts-mock-imports` are gone from `package.json`, and `.gitignore` lists what `c8` writes instead of `.nyc_output`
- [ ] "Running tests" in `AGENTS.md` mentions `npm run coverage`, and its commands for running one file still work. Its warning that `--import=tsx` fails on some tests has been rechecked
- [ ] The Proof section of `.scratch/test-suite-cull/spec.md` uses `npm run coverage` instead of its long command
- [ ] `npm run check-types`, `npm run lint` and `npm test` pass, and CI's `npm test -- --reporter spec` still prints test names
