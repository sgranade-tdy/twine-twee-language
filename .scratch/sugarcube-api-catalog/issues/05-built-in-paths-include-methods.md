# 05: Count SugarCube methods as built-in paths

**Type:** task
**Status:** resolved
**Blocked by:** 04

**What to build:** Derive `builtInVarsAndProperties` from every catalog path, methods included. Today it lists properties and namespaces only, so a method reference that isn't a call (`const f = Save.browser.slot.save`) is indexed as a story property. See `../spec.md`.

**Acceptance:**

- [ ] `const f = Save.browser.slot.save;` in Story JavaScript indexes no story property.
- [ ] `setup.save` and `$player.save` are still indexed.
- [ ] `npm test` is green.

## Comments

- 2026-12-02: The premise didn't hold. Before this change, `const f = Save.browser.slot.save;` already indexed no story property, in a script passage, a `<<script>>` block, `<<set>>`, `<<run>>`, `<<if>>`, `<<print>>`, or a backtick argument (checked with a throwaway probe). The Story JavaScript extractor emits properties rooted only at state roots and story data objects, and TwineScript labels are filtered by `startIsVarRegexp`, so no SugarCube API path ever reaches the `builtInVarsAndProperties` check. The derivation is now "every catalog path" anyway (simpler, and right if a SugarCube root is ever traced). The two acceptance cases are pinned in `sugarcube-parser.test.ts` ("SugarCube API methods in JavaScript"). They passed before and after, so this commit changes no behavior.
- 2026-12-02: Removed the two pinning tests after review. They passed with and without the change, so they guarded nothing.
