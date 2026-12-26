# 02: Put a tab stop in container macros' arguments

**What to build:** the snippets in the spec's "Templates" table, so completing `<<for` leaves the cursor in its arguments and Tab moves to the body.

**Blocked by:** none (it changes `macroCandidate`, as 01 does, so whichever lands second rebases)

**Status:** done

- [x] Each row of the Templates table has a test
- [x] Every built-in container matches the table. Don't rely on `MacroInfo.arguments` alone, since `<<if>>`, `<<for>>`, `<<switch>>` and `<<script>>` leave it undefined.
- [x] A custom macro whose `parameters` make every argument optional gets the no-space form
- [x] A name with a `>>` after it still replaces that `>>`, and one that already has arguments still gets no snippet
- [x] Argument diagnostics are unchanged
- [x] CHANGELOG entry

## T3LT changes

- `sc2/t3lt-parameters.ts`: added `Parameters.acceptsNoArguments()`, which says whether any variant accepts having no arguments. It's an addition for completions, not a bug fix, and `validate` is unchanged. `validate([])` can't answer this, as it reports only the first of the variants that tie on rank. Example: for `["text", "|+ number"]`, `validate([])` gives an error from `text`, though the second variant accepts no arguments; `acceptsNoArguments()` returns true.

## Comments

- 2026-12-26: Done. `<<capture>>` also needed an explicit setting, besides the macros the ticket names: its `...var` parameters accept no arguments, but SugarCube v2.37.3 reports an error for an empty `<<capture>>`. The new `MacroInfo.usualArgumentUse` holds these settings and affects only completions, so argument diagnostics don't change. A custom macro with `parameters: []` gets the no-arguments form.
