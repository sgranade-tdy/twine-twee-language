# 06: Cull the story format diagnostics tests

**What to build:** `chapbook-diagnostics.test.ts` and `sugarcube-diagnostics.test.ts` lose any duplicate tests, and tests that differ only in their literals become tables.

**Blocked by:** none

**Category:** enhancement

**Status:** ready-for-agent

**Seams:** `server/src/test/passage-text-parsers/chapbook/chapbook-diagnostics.test.ts` and `server/src/test/passage-text-parsers/sugarcube/sugarcube-diagnostics.test.ts`

**Start here:** Read `../spec.md`, including its lessons. Skip the finished tickets. No server code changes. Begin with the "variables" suite in each. Most of its tests build an `Index` with one reference and check how many warnings `generateDiagnostics` returns. Both files repeat many of the same cases, but they test different parsers, so a test in one doesn't cover a test in the other.

The largest groups of matching code, by first test:

| Tests | Lines | File | First test |
| --- | --- | --- | --- |
| 4 | 96 | Chapbook | "should warn on `$player.name` that is never set" |
| 2 | 94 | Chapbook | "should warn on a custom insert reference with an ignored first argument" |
| 4 | 84 | SugarCube | "should not warn on a property with no matching set property if it matches a built-in JS object's instance property" |
| 4 | 84 | SugarCube | "should warn on `$player.name` that is never set" |
| 3 | 72 | Chapbook | "should not warn on a property with no matching property setting if it matches a built-in JS object's instance property" |

## Acceptance

- [ ] Each group above is merged, or a note here says why not
- [ ] The rest of both files has been reviewed against the rules
- [ ] `## Culled tests` has the proof the spec asks for, including the check by breaking code
- [ ] The spec's lessons are up to date
- [ ] `npm test` and lint pass
