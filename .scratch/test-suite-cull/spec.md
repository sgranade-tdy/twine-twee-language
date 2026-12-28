# Culling redundant tests

**Status:** done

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

For each deletion in any file but `js-parser.test.ts`, also break the code under test briefly and confirm that the surviving test fails. Undo the break afterwards.

Measure coverage with this command, which adds no dependency:

```sh
npx c8 --include 'server/src/**/*.ts' --exclude 'server/src/test/**' -r text -r json-summary \
    --temp-directory <dir>/tmp --reports-dir <dir>/report \
    node --no-experimental-require-module --import=tsx node_modules/mocha/bin/mocha.js \
    --no-config --extension ts --reporter dot 'server/src/test/**/*.test.ts'
```

Don't use `npm run coverage`, or `c8` around `npm test`. Mocha loads each test file with `require()` first. For many files that fails partway, on `vscode-json-languageservice`, and Mocha loads them again with `import()`. `nyc` measures only the failed load, so it reports 1% of `chapbook-parser.ts` covered. `c8` mixes up the two loads and reports 49%. `--no-experimental-require-module` skips the first load, and the same file then shows 97%.

The command leaves out the client tests because eight of them fail with that flag. They don't test server code.

## Lessons

Read these instead of the finished tickets. When you finish a ticket, update this list with anything the next one needs: change or replace a point before adding one, and keep it to ten. Details of one file belong in its ticket.

- Work through one `describe` at a time, and don't read the whole file at once.
- Most of the savings come from a helper that does the setup and returns results as strings. Write it first, then the tables.
- `server/src/test/passage-text-parsers/describe-results.ts` describes references, tokens, `passageTokens` entries, ranges and errors as strings. They include every property, so a merged test checks at least as much as the old ones. The exception is errors, which leave out `source`, `data` and any others besides severity, range, code, message and tags. `diagnose.ts`, beside it, runs a story format's diagnostics on an index and checks the rest.
- To check merges, use a throwaway script outside the repo to record each test's input and full results before and after. Every old test should match a new one, apart from deletions and the input changes you list. Run it with `node --no-experimental-require-module --import=tsx node_modules/mocha/bin/mocha.js`, as `--require tsx` fails outside the repo. A copy of a test file there must import packages by the path of their main file, such as `node_modules/vscode-languageserver/lib/node/main.js`.
- Change an input only if its table needs it, and list the change in the ticket.
- Tests with the same input may check different output, such as tokens and references. Delete one only once the other checks both.
- Compare the number of tests that run with the number in the file. In ticket 06, 15 tests were inside the body of another test, so Mocha never ran them.
- Check each title against its test when merging. Six so far were wrong or unclear, and one test passed even with the code in its title broken.
- The number of branches can differ by one between coverage runs, as V8 splits a `switch` differently. Compare which branches are uncovered.

## Order

All six tickets are done. The first three cut the test files from 56,610 lines to 46,641. Since then, 04 cut about 1,100 more, 05 cut 568 and 06 cut 1,368, counting its new helper.

## Decision: stop after 06

A second scan on 2026-12-28 found 371 repeated `it()` calls (about 5,200 lines) in 119 groups. The maintainer agreed to cull four more files, which hold about 1,600 of those lines, and leave the rest:

- `js-file-features.test.ts`: the repeated tests sampled are already short calls to a helper.
- `renames.test.ts`: nearly half its repeated lines are one pair of tests that share a fixture. Merge them when next working in the file.
- Other files: too little repetition to justify the proof.
- `script-file-corpus.test.ts`: stays as it is. Three feature or fix commits have changed it since it was added, by 19 lines in all. Its long lists are its only check that a whole story file yields exactly the right occurrences.
