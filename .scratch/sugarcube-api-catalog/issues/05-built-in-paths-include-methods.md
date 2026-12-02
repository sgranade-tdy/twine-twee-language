# 05: Count SugarCube methods as built-in paths

**Type:** task
**Status:** open
**Blocked by:** 04

**What to build:** Derive `builtInVarsAndProperties` from every catalog path, methods included. Today it lists properties and namespaces only, so a method reference that isn't a call (`const f = Save.browser.slot.save`) is indexed as a story property. See `../spec.md`.

**Acceptance:**

- [ ] `const f = Save.browser.slot.save;` in Story JavaScript indexes no story property.
- [ ] `setup.save` and `$player.save` are still indexed.
- [ ] `npm test` is green.

## Comments
