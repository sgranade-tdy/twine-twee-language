# 26: Share the macro version check

**What to build:** one place that decides whether a SugarCube version has a macro and whether it's deprecated there, used by completions, diagnostics and semantic tokens. No change in behavior except where noted below.

Today the same checks against `MacroInfo.since`, `removed` and `deprecated` are written out three times:

- `isMacroOffered` (`sugarcube-completions.ts`), from ticket 13: since, removed and deprecated, plus "deprecated at or before 2.0.0 means deprecated at every version".
- `checkMacroAvailability` (`sugarcube-parser.ts`): since and removed, for the `SugarCubeMacroNotAvailable` and `SugarCubeMacroRemoved` diagnostics.
- The semantic token code just above `checkMacroAvailability` (`sugarcube-parser.ts`): deprecated, for the `deprecated` token modifier.

Chapbook already does this with `exists` and `isDeprecated` (`chapbook/types.ts`). Give `MacroInfo` the same pair, in `sugarcube/macros/`, and call them from all three places.

One behavior to settle while doing it: the semantic token check doesn't mark a T3LT custom macro with `deprecated: true` as deprecated when the project has no format version, but completions now drop it (ticket 13's comments). Should `isDeprecated` treat "deprecated at or before 2.0.0" as deprecated at every version, so the token agrees?

**Blocked by:** None (can start immediately). It edits `sugarcube-parser.ts`, which lane A also edits, so land it after lane A's 21 or rebase on it.

**Status:** needs-triage

- [ ] Completions, diagnostics and semantic tokens call the same `MacroInfo` checks
- [ ] Every existing macro version test still passes
