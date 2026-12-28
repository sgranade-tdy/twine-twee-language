# 04: Cull the Twine parser tests

**What to build:** `parser.test.ts` loses any duplicate tests, and tests that differ only in their literals become tables.

**Blocked by:** none

**Category:** enhancement

**Status:** ready-for-agent

**Seams:** `server/src/test/parser.test.ts`

**Start here:** Read `../spec.md`, including its lessons. Skip the finished tickets. No server code changes. Begin with the "Links" and "Errors" suites, which hold the two largest groups. The "Links" tests read `passageTokens`, whose entries have `text`, `at`, `type` and `modifiers`. `describeToken` in `describe-results.ts` takes a `SemanticToken` instead, so add a function there for these entries. Ticket 05 needs it too.

The largest groups of matching code, by first test:

| Tests | Lines | First test |
| --- | --- | --- |
| 4 | 132 | "should capture the passage reference for a [[target]] link" |
| 5 | 113 | "should flag passages with metadata before tags" |
| 2 | 82 | "should set semantic tokens for a [[display\|target]] link" |
| 2 | 66 | "should call back with the passage's tag names and locations captured" |
| 3 | 54 | "should call back with the passage's scope" |

## Acceptance

- [ ] Each group above is merged, or a note here says why not
- [ ] The rest of the file has been reviewed against the rules
- [ ] `## Culled tests` has the proof the spec asks for, including the check by breaking code
- [ ] The spec's lessons are up to date
- [ ] `npm test` and lint pass
