# 02: Report deprecated property reads and task-object references

**What to build:** Extend the `deprecated-api` Warning from ticket 01 to the table's property rows and task-object rows (`../spec.md`). Authors see `<<print Story.title>>` and `prerender["x"] = f` struck through, with messages naming `Story.name` or ending at the version.

- **Properties** (`Story.title`, `Story.domId`, `Save.slots.length`): any read is reported, including feature-detection reads (`if (Story.title)`). The range is the property name. Roots match as in ticket 01.
- **Task objects** (`predisplay`, `prerender`, `postrender`, `postdisplay`, `prehistory`, deprecated in 2.31.0): any reference to the bare, unbound name is reported, whether read, written, indexed or deleted. The range is the name. `SugarCube.prerender` and `window.prerender` aren't matched: the task objects aren't SugarCube exports, and SugarCube declares them with `let`, so they aren't on `window`.

**Blocked by:** 01 (Report deprecated SugarCube method calls)

**Status:** resolved

- [x] `Story.title` and `if (Story.title) {}` at 2.37.0 each give one `deprecated-api` Warning on `title`, tagged `Deprecated`, naming `Story.name`.
- [x] `Story.domId`, `SugarCube.Story.title` and `Save.slots.length` at 2.37.0 are reported. At 2.36.1 they aren't.
- [x] `<<print Story.title>>` at 2.37.0 is reported, with the range on `title` in the passage text.
- [x] `prerender["x"] = f`, `predisplay.x = f` and `delete postrender.x` at 2.31.0 are reported, with the range on the task-object name. At 2.30.0 they aren't.
- [x] `let prerender = {}; prerender.x = f` isn't reported. `SugarCube.prerender.x = f` and `window.prerender.x = f` aren't reported.
- [x] A `.js` story script file with `Story.title` at 2.37.0 gets `deprecated-api`.
- [x] Nothing is reported without a usable `format-version`.
- [x] Ticket 01's tests pass unchanged (except its "not reported yet" test, narrowed to `Config` rows; see Comments), and `npm test` is green.

## Comments

Ticket 01's "should not report property, Config or task-object rows yet" test asserted the behavior this ticket changes, so it now covers only `Config` rows (ticket 03). Its other tests are unchanged.

A write to a deprecated property (`Story.title = "x"`) is also reported: the detector reports any reference to a property path, not only reads. The spec's use table says "Any read"; its Property row should say "Any reference" if that's the intended behavior.
