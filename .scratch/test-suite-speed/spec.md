# Speeding up `npm test`

**Status:** done

## Problem

The full `npm test` run is slow, most of all on the slower of the maintainer's two machines, where it was reported at 9 to 13 seconds. Both run WSL2 with 8 cores and the repo on WSL's own filesystem.

Measured on 2026-12-28, 4,863 tests:

| What | Faster machine | Slower machine |
| --- | --- | --- |
| `npm test`, printing every test | 4.8 to 5.5 s | 7.8 s |
| Mocha's own time with `--reporter dot` (excludes loading) | 4 s | 5 s |
| Mocha's own time with `--parallel` (includes loading) | 3 s | 6 s |

On the faster machine:

- Loading and transpiling take about 1.3 s, or 2.4 s without tsx's cache. Reading files is the largest single cost.
- `script-file-corpus.test.ts` takes about 1.3 s including its hooks. Mocha's per-test times show only 0.7 s, as they leave hooks out.
- The two "At the end of the document" tests in `completions.test.ts` take about 0.3 s each, as each starts a worker that loads the server code.
- The other tests average about 0.3 ms each, so deleting tests saves little time. `.scratch/test-suite-cull/` covers that work, for maintenance.

The default `spec` reporter prints over 5,300 lines a run. The slower machine's maintainer attributes the time difference there to that output.

## Decisions

- The full `npm test` run is what has to be fast. A script for single-file runs is out of scope.
- The fixes are a fixed list: print less, share the worker, and share the corpus results.
- Every test still runs in `npm test`. None move to CI only.
- The suite stays serial. `--parallel` helps the faster machine but not the slower one, and uses twice the CPU.
- There's no time target and no time limit in CI, whose machines vary too much.
- The corpus keeps every fixture, role, mutation and assertion.

## Finishing

Each ticket records `time npm test` before and after, in a terminal, using the second of two runs so tsx's cache is warm. Time only on the machine doing the work: the slower machine's numbers above are background, and no ticket needs new ones. Compare before and after on the same machine. Printing less may barely show on the faster machine, and that doesn't count against ticket 01. Once all three are done, decide with the maintainer whether loading time is worth tackling.

## Outcome

On 2026-12-28, the three fixes took `npm test` from about 4.6 s to 4.35 s on the faster machine. The slower one wasn't timed again.

The maintainer decided to leave loading time, about 1.3 s, as it is. The main way to cut it is to bundle the tests first, which adds a build step and makes failures harder to trace.
