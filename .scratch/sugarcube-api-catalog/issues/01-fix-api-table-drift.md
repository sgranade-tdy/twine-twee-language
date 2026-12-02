# 01: Fix drift in the SugarCube API tables

**Type:** task
**Status:** resolved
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

- 2026-12-02: Done. SugarCube's docs at ba17b12 list `Config.debug` as introduced in v2.2.0 and `Config.ui.updateStoryElements` in v2.0.0, so the GitHub history covered both and motoslave.net wasn't needed. The path cross-check found no other misspellings. It found a fourth drift: `deprecatedApis` listed `Dialog.setup` twice, and the later entry (which the `Map` kept) made `Dialog.create` a drop-in. It isn't one (`Dialog.setup` returns an `HTMLElement`, `Dialog.create` the `Dialog` object, as the table's own comment says), so I dropped that entry and `Dialog.setup` no longer gets a quick fix. Acceptance note: `api-not-available` only covers calls, and `Config.ui.updateStoryElements` is a 2.0.0 setting, so no project version can trigger it. The completions tests pin both settings' versions instead (`sugarcube-completions.test.ts`).
