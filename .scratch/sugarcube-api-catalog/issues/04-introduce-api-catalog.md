# 04: Introduce the SugarCube API catalog

**Type:** task
**Status:** open
**Blocked by:** 03

**What to build:** A new `sugarcube/sugarcube-api.ts` holding one nested catalog of SugarCube's APIs, with every existing lookup derived from it. It replaces `sugarcube-deprecations.ts`, `sugarcube-variables.ts` and the data tables in `sugarcube-script-symbols.ts`. Behavior doesn't change. The shape, fields, kinds, version inheritance, coverage and provenance are in `../spec.md` under "Decisions".

Steps:

1. Write the catalog and the flattening code. Derive `apiIntroducedIn`, `apiObjectIntroducedIn`, `sugarCubeExports`, `sugarCubeBuiltInFunctions`, `nonExportedBuiltIns`, `deprecatedApis`, `builtInVarsAndProperties` and `builtinVars` under their current names and types.
2. Add a temporary test asserting each derived lookup equals the old literal table, entry for entry. Run it green.
3. Point callers at `sugarcube-api.ts`, delete the old tables and files, and delete the temporary test. Note in the commit message that it ran green.

Notes:

- `builtInVarsAndProperties` stays properties and namespaces only in this ticket; ticket 05 adds methods.
- `DeprecatedApiKind` is replaced by the catalog's kind type. The deprecation check compares against an entry's kind.
- Shared method sets (`SimpleAudio.tracks`/`groups`/`lists`, `Save.browser.auto`/`slot`) are spread objects.

**Acceptance:**

- [ ] The temporary equivalence test passed before the old tables were deleted.
- [ ] `sugarcube-deprecations.ts` and `sugarcube-variables.ts` are gone; `sugarcube-script-symbols.ts` has no API data tables and no `members()` helper.
- [ ] Adding a duplicate key to the catalog fails type-checking.
- [ ] The catalog header cites both sources and explains why MacroContext and Passage members aren't covered.
- [ ] `npm test` is green with no expectation changes.

## Comments
