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

**Status:** ready-for-agent

- [ ] Each row of the table above has a test
- [ ] A widget defined in the project is offered at every version
