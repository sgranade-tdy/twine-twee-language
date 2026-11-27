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

**Status:** resolved

- [x] `Save.slots.save(1)` at 2.37.0 offers "Replace with `Save.browser.slot.save`", which produces `Save.browser.slot.save(1)`.
- [x] `Story.title`, `UIBar.update()`, `Save.slots.length` and `Config.saves.slots = 4` get fixes producing `Story.name`, `UI.update()`, `Save.browser.slot.size` and `Config.saves.maxSlotSaves = 4`.
- [x] `SugarCube.Save.slots.save(1)` becomes `SugarCube.Save.browser.slot.save(1)`. `Save.slots.save?.(1)` becomes `Save.browser.slot.save?.(1)`.
- [x] `window.JSON.reviveWrapper("c", d)` becomes `Serial.createReviver("c", d)`.
- [x] `Story.lookup(…)`, `Save.slots.load(0)`, `Save.autosave.has()`, `const n = Config.saves.slots;`, `Save["slots"].save(1)` and `Save?.slots.save(1)` get no fix.
- [x] `<<run Save.slots.save(0)>>` gets a fix whose edit lands on the right passage text, including when desugaring shifts positions.
- [x] A `.js` story script file gets the fix.
- [x] The existing "disable" code actions are still offered alongside the fix.
- [x] `npm test` is green.

## Comments

The fix travels as `data.fix` (an LSP `TextEdit`) on the published diagnostic, and `getCodeActionsAt` turns any Twine diagnostic carrying one into a "Replace with `<newText>`" action. Fix actions are offered outside passages too, so `.js` story script files get them; the "disable" actions are still passage-only.

`delete Config.saves.slots` gets no fix, since a `Config` row is drop-in only for an assignment. `Config.saves.slots ??= 4` reads first, so it gets none either. `SugarCube?.Save.slots.save(1)` keeps its fix: the `?.` sits in the prefix that stays as written. `window?.JSON.reviveWrapper(…)` and `window["JSON"].reviveWrapper(…)` get none, since the whole `window.JSON.reviveWrapper` path is replaced.
