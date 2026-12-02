# 01: Fix drift in the SugarCube API tables

**Type:** task
**Status:** open
**Blocked by:** None (can start immediately)

**What to build:** Fix the three known errors in `apiIntroducedIn` (`sugarcube-script-symbols.ts`) so ticket 04 has correct data to preserve. See `../spec.md`.

- `Config.ui.updaetStoryElements` becomes `Config.ui.updateStoryElements`. Confirm its version against the docs.
- Remove the duplicate `Template` and `UIBar` member lists in the 2.29.0 entry.
- `Config.debug` appears under 2.0.0 and 2.2.0. Check SugarCube's `#### History:` line (and the motoslave.net docs if the GitHub history doesn't cover it) and keep only the right one.
- While there, check every path in `apiIntroducedIn` against `builtInVarsAndProperties` and `deprecatedApis` for other spelling mismatches, and fix any found.

**Acceptance:**

- [ ] `Config.ui.updateStoryElements` in a project whose version is older than its introduced version gets `api-not-available`, and the misspelled path is gone.
- [ ] A test pins `Config.debug`'s introduced version to the documented one.
- [ ] No path appears twice in the source table.
- [ ] `npm test` is green.

## Comments
