# 02: Cull the Chapbook parser tests

**What to build:** `chapbook-parser.test.ts` loses any duplicate tests, and tests that differ only in their literals become tables.

**Blocked by:** none

**Category:** enhancement

**Status:** ready-for-agent

**Seams:** `server/src/test/passage-text-parsers/chapbook/chapbook-parser.test.ts`

**Start here:** Read the rules and proof in `../spec.md`. No server code changes. The scan found no identical bodies in this file, so expect merges more than deletions.

The largest groups of matching code, by first test:

| Tests | Lines | First test |
| --- | --- | --- |
| 4 | 116 | "should send the first arg to the matching insert" |
| 4 | 112 | "should capture the passage reference for a [[target]] link" |
| 4 | 104 | "should warn on a custom insert with non-string completions" |
| 3 | 72 | "should produce semantic tokens for a simple insert" |

## Acceptance

- [ ] Each group above is merged, or a note here says why not
- [ ] The rest of the file has been reviewed against the rules
- [ ] `## Culled tests` has the proof the spec asks for, including the check by breaking code
- [ ] `npm test` and lint pass
