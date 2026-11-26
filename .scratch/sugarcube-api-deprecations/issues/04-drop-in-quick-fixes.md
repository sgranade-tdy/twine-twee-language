# 04: Quick fixes for drop-in replacements

**What to build:** A "Replace with `<replacement>`" quick fix on each `deprecated-api` diagnostic whose table row (`../spec.md`) is flagged drop-in. An author with `Save.slots.save(1)` in a 2.37.0 project can turn it into `Save.browser.slot.save(1)` in one click. Rows without the flag keep the diagnostic with no fix. The fix applies to one diagnostic at a time; there's no fix-all.

What the fix rewrites:

- The path from the root name on (`Save.slots.save` → `Save.browser.slot.save`, `UIBar.update` → `UI.update`, `Config.macros.ifAssignmentError` → `Config.enableOptionalDebugging`). A `SugarCube.` or `window.SugarCube.` prefix stays as written.
- `JSON.reviveWrapper` and `window.JSON.reviveWrapper` are replaced whole with `Serial.createReviver`, since `Serial` isn't on `window`.
- Arguments and a trailing optional call (`Save.slots.save?.(1)` → `Save.browser.slot.save?.(1)`) are kept.
- No fix is offered when the replaced part of the path uses a computed member (`Save["slots"].save()`) or contains `?.` (`Save?.slots.save()`).
- `Config` rows are drop-in only for assignments. A read gets no fix.
- In TwineScript, the edit lands on the passage text's original positions, as the diagnostic range does.

Code actions are built from the diagnostics the client sends back, so the diagnostic has to carry the edit (for example in its `data` field).

**Blocked by:** 01 (Report deprecated SugarCube method calls), 02 (Report deprecated property reads and task-object references), 03 (Report deprecated `Config` settings)

**Status:** ready-for-agent

- [ ] `Save.slots.save(1)` at 2.37.0 offers "Replace with `Save.browser.slot.save`", which produces `Save.browser.slot.save(1)`.
- [ ] `Story.title`, `UIBar.update()`, `Save.slots.length` and `Config.saves.slots = 4` get fixes producing `Story.name`, `UI.update()`, `Save.browser.slot.size` and `Config.saves.maxSlotSaves = 4`.
- [ ] `SugarCube.Save.slots.save(1)` becomes `SugarCube.Save.browser.slot.save(1)`. `Save.slots.save?.(1)` becomes `Save.browser.slot.save?.(1)`.
- [ ] `window.JSON.reviveWrapper("c", d)` becomes `Serial.createReviver("c", d)`.
- [ ] `Story.lookup(…)`, `Save.slots.load(0)`, `Save.autosave.has()`, `const n = Config.saves.slots;`, `Save["slots"].save(1)` and `Save?.slots.save(1)` get no fix.
- [ ] `<<run Save.slots.save(0)>>` gets a fix whose edit lands on the right passage text, including when desugaring shifts positions.
- [ ] A `.js` story script file gets the fix.
- [ ] The existing "disable" code actions are still offered alongside the fix.
- [ ] `npm test` is green.
