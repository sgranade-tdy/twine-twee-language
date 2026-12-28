# 05: Cull the TwineScript tests

**What to build:** `sc2-twinescript.test.ts` loses any duplicate tests, and tests that differ only in their literals become tables.

**Blocked by:** none (04 is done)

**Category:** enhancement

**Status:** ready-for-agent

**Seams:** `server/src/test/passage-text-parsers/sugarcube/sc2/sc2-twinescript.test.ts`

**Start here:** Read `../spec.md`, including its lessons. Skip the finished tickets. No server code changes. The "tokenize TwineScript" suite is most of the file. It calls `tokenizeTwineScript` and reads `passageTokens`, which `describePassageTokens` in `describe-results.ts` describes as strings. The "desugar" and "is TwineScript" suites already have tables to add to.

The largest groups of matching code, by first test:

| Tests | Lines | First test |
| --- | --- | --- |
| 2 | 156 | "should set semantic tokens for equality operators" |
| 3 | 73 | "should capture diagnostic errors" |
| 2 | 66 | "should desugar equality operators" |
| 3 | 63 | "should desugar variable sigils" |
| 6 | 42 | "should return false for bare words" |

## Acceptance

- [ ] Each group above is merged, or a note here says why not
- [ ] The rest of the file has been reviewed against the rules
- [ ] `## Culled tests` has the proof the spec asks for, including the check by breaking code
- [ ] The spec's lessons are up to date
- [ ] `npm test` and lint pass
