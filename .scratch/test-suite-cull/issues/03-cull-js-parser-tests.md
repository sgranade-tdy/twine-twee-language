# 03: Cull the JavaScript parser tests

**What to build:** `js-parser.test.ts` loses any duplicate tests, and tests that differ only in their literals become tables.

**Blocked by:** none

**Category:** enhancement

**Status:** ready-for-agent

**Seams:** `server/src/test/js-parser.test.ts`

**Start here:** Read the rules and proof in `../spec.md`. No server code changes. The scan found no identical bodies in this file, so expect merges more than deletions.

The largest groups of matching code, by first test:

| Tests | Lines | First test |
| --- | --- | --- |
| 4 | 157 | "should return apparent variables in object assignments" |
| 6 | 156 | "should error on an unterminated string" |
| 2 | 126 | "should return properties that trace back to a root variable" |
| 4 | 96 | "should error on an unterminated template literal" |
| 3 | 84 | "should set a semantic token for an assignment operator" |

## Acceptance

- [ ] Each group above is merged, or a note here says why not
- [ ] The rest of the file has been reviewed against the rules
- [ ] `## Culled tests` has the proof the spec asks for
- [ ] `npm test` and lint pass
