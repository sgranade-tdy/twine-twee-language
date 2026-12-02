# 04: Introduce the SugarCube API catalog

**Type:** task
**Status:** resolved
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

- 2026-12-02: Done. The temporary equivalence test passed before the old tables went. `apiObjectIntroducedIn`, `sugarCubeExports`, `sugarCubeBuiltInFunctions` and `deprecatedApis` (kinds and fields included) matched entry for entry. Other differences come from the fuller coverage. The test pinned each one, and none changes a diagnostic:
  - `apiIntroducedIn` gains the 2.0.0 global functions and loses the `Config.navigation`/`passages`/`saves`/`ui` namespaces, which are objects now. Only completions read it for these, so the one visible change is that `Config.navigation` isn't offered before 2.13.0, when its only member arrived.
  - `nonExportedBuiltIns` gains `l10nStrings`, which `src/sugarcube.js` doesn't put on `window.SugarCube`.
  - `builtInVarsAndProperties` and `builtinVars` gain every top-level name, namespace, deprecated setting or property, and task object. Story properties only come from story variables and story data objects, so these never match one.
- Shape note: a node's children go under `members` (`Save: object({ browser: object({ … }, { since: "2.37.0" }) })`) instead of sitting beside `since`, so the node type has no index-signature clash. Duplicate keys still fail with TS1117 (checked by hand).
- `storyDataObjects` moved to `sugarcube-api.ts` with the rest of the data. The catalog builds its `setup`/`settings` entries from it, so the pair is still written once.
- `JSON` is a `host: true` node: its `reviveWrapper` member is SugarCube's but `JSON` isn't, so the lookups skip it.
- 2026-12-02 (review follow-up): Fixed data the old tables already had wrong. `Engine.state` is 2.7.0, not 2.0.0. Added `Config.saves.metadata` (2.37.0) and `Engine.State` with `Idle`/`Playing`/`Rendering`: it was internal from 2.0.0 and became a public API in 2.37.0, so it's listed at 2.37.0. Renamed the `setting()` helper to `config()` (GLOSSARY's "Setting" means a member of `settings`) and `fn()` to `globalFunction()`. `dropIn` now calls `replacedBy`. The lookups read a single non-host list (`sugarCubeApis`); only `deprecatedApis` reads host members. As a result `builtInVarsAndProperties` no longer has `JSON.reviveWrapper`, which nothing could have matched anyway.
