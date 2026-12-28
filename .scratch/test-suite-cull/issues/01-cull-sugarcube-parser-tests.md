# 01: Cull the SugarCube parser tests

**What to build:** `sugarcube-parser.test.ts` loses its duplicate tests, and tests that differ only in their literals become tables.

**Blocked by:** none

**Category:** enhancement

**Status:** ready-for-agent

**Seams:** `server/src/test/passage-text-parsers/sugarcube/sugarcube-parser.test.ts`

**Start here:** Read the rules and proof in `../spec.md`. No server code changes.

Known cases:

- "should not error on link values" appears twice in the "macro arguments" suite, with identical bodies. Delete one.
- "should capture a variable reference and no passage reference for a variable in" and "should capture a variable reference for a back-ticked passage expression in" are tables with identical bodies. Merge them.

The largest groups of matching code, by first test:

| Tests | Lines | First test |
| --- | --- | --- |
| 10 | 246 | "should capture a variable reference for a naked variable" |
| 8 | 216 | "should capture a passage reference in an a tag's data-passage attribute" |
| 10 | 158 | "should not capture a variable reference for text with underscores" |
| 6 | 156 | "should not capture a macro reference inside a {{{no-wiki block}}}" |
| 4 | 144 | "should capture the passage reference for a [[target][setter]] link" |
| 4 | 112 | "should capture the passage reference for a [[target]] link" |

## Acceptance

- [ ] Both known cases are done
- [ ] Each group above is merged, or a note here says why not
- [ ] The rest of the file has been reviewed against the rules
- [ ] `## Culled tests` has the proof the spec asks for, including the check by breaking code
- [ ] `npm test` and lint pass
