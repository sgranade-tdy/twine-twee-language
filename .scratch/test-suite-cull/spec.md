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
- Branch coverage of the server code before and after, from the full suite. It mustn't drop.

For each deletion in `sugarcube-parser.test.ts` or `chapbook-parser.test.ts`, also break the code under test briefly and confirm that the surviving test fails. Undo the break afterwards.

The repo has no coverage script. Use a tool such as `c8` through `npx`, without adding a dependency, and check first that it maps coverage back to the TypeScript.

## Order

One ticket per file, in any order. Then decide with the maintainer whether the rest is worth doing. That review includes `script-file-corpus.test.ts`: `test-suite-speed` keeps all its tests for now, but its upkeep, such as the long lists of expected occurrences, is still in question.
