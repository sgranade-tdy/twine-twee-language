# 13: Version-gate macro name completions and drop deprecated macros

**What to build:** macro name completions offer a built-in macro only at SugarCube versions that have it, and drop deprecated macros at the version that deprecates them. This works the same way as for API completions. Today `generateMacroNameCompletions` (`sugarcube-completions.ts`) offers every macro at every version. Each `MacroInfo` already carries `since` and `deprecated`.

Reproduce in a passage (`|` is the cursor):

| Typed | Version | Today | Expected |
| --- | --- | --- | --- |
| `<<do\|` | 2.36.0 | `do`, `done` | `done` (`<<do>>` is from 2.37.0) |
| `<<do\|` | 2.37.3 | `do`, `done` | `do`, `done` |
| `<<act\|` | 2.37.3 | `actions` | nothing (deprecated in 2.37.0) |
| `<<act\|` | 2.36.0 | `actions` | `actions` |
| `<<do\|` | none | `do`, `done` | `do`, `done` (no version offers everything, as decided on 11) |

Widget names and T3LT custom macros (`*.twee-config.yaml`) keep their own `since` and `deprecated` if they have them, and are offered at every version if they don't.

The `<</...>>` completions after `>>` (`generateMacroContainerCloseCompletions`) close a macro that's already typed, so they don't filter.

**Blocked by:** None (can start immediately)

**Status:** done

- [x] Each row of the table above has a test
- [x] A widget defined in the project is offered at every version

## Comments

- 2026-12-02: Completions also drop a macro at or past its `removed` version, to agree with the parser's "removed" diagnostic. No built-in macro sets `removed` today; T3LT custom macros can.
- 2026-12-02: Decided: a T3LT custom macro marked `deprecated: true` is dropped even without a format version. This is an exception to ticket 11's "no version offers everything". T3LT's flag isn't tied to a version (`custom.ts` stores it as `"0.1"`), so it's deprecated at every version. `isMacroOffered` drops any macro deprecated at or before 2.0.0, SugarCube's first version. Built-in deprecations all come later, so without a version they're still offered.
