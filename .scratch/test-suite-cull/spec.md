# Culling redundant tests

**Status:** ready-for-agent

## Problem

The test files total about 56,600 lines, and that's a maintenance burden. Many tests repeat the same code with different literals. The goal is fewer lines to maintain, not speed, which `.scratch/test-suite-speed/` covers.

A scan on 2026-12-28 compared the bodies of all 1,987 `it()` calls within each file. With string, template and number literals ignored, 563 of them (about 10,000 lines) fall into 181 groups of matching code. Half of those lines are in three files:

| File | Repeated `it()` calls | Lines |
| --- | --- | --- |
| `sugarcube-parser.test.ts` | 120 of 291 | 2,586 of 7,316 |
| `chapbook-parser.test.ts` | 59 of 194 | 1,405 of 5,308 |
| `js-parser.test.ts` | 44 of 77 | 1,081 of 1,740 |

## Rules

1. **Delete** a test if another one runs the same code on equivalent input and checks at least as much.
2. **Merge** tests that differ only in their literals into a table, keeping every distinct case. Add to an existing table where one fits.
3. **Keep** a test that pins a past bug or SugarCube or Chapbook behavior, even if it looks redundant.

When it's unclear, keep the test.

Matching code is only a lead, as setup can differ. The scan found 7 pairs with identical bodies, and most aren't duplicates. In `script-local-declarations.test.ts`, for example, two pairs differ only in the enclosing suite's `build`, which makes one SugarCube and the other Chapbook.

## Proof

Each ticket records, under `## Culled tests`:

- Every deleted test, beside the test that covers it.
- Test counts before and after. The drop must equal the number of deleted tests, as merging keeps every case.
- Branch coverage of the server code before and after, from all the server tests. It mustn't drop.

For each deletion in `sugarcube-parser.test.ts` or `chapbook-parser.test.ts`, also break the code under test briefly and confirm that the surviving test fails. Undo the break afterwards.

Measure coverage with this command, which adds no dependency:

```sh
npx c8 --include 'server/src/**/*.ts' --exclude 'server/src/test/**' -r text -r json-summary \
    --temp-directory <dir>/tmp --reports-dir <dir>/report \
    node --no-experimental-require-module --import=tsx node_modules/mocha/bin/mocha.js \
    --no-config --extension ts --reporter dot 'server/src/test/**/*.test.ts'
```

Don't use `npm run coverage`, or `c8` around `npm test`. Mocha loads each test file with `require()` first. For many files that fails partway, on `vscode-json-languageservice`, and Mocha loads them again with `import()`. `nyc` measures only the failed load, so it reports 1% of `chapbook-parser.ts` covered. `c8` mixes up the two loads and reports 49%. `--no-experimental-require-module` skips the first load, and the same file then shows 97%.

The command leaves out the client tests because eight of them fail with that flag. They don't test server code.

## Order

One ticket per file, in any order. Then decide with the maintainer whether the rest is worth doing. That review includes `script-file-corpus.test.ts`: `test-suite-speed` keeps all its tests for now, but its upkeep, such as the long lists of expected occurrences, is still in question.
