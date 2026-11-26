# 02: Report deprecated property reads and task-object references

**What to build:** Extend the `deprecated-api` Warning from ticket 01 to the table's property rows and task-object rows (`../spec.md`). Authors see `<<print Story.title>>` and `prerender["x"] = f` struck through, with messages naming `Story.name` or ending at the version.

- **Properties** (`Story.title`, `Story.domId`, `Save.slots.length`): any read is reported, including feature-detection reads (`if (Story.title)`). The range is the property name. Roots match as in ticket 01.
- **Task objects** (`predisplay`, `prerender`, `postrender`, `postdisplay`, `prehistory`, deprecated in 2.31.0): any reference to the bare, unbound name is reported, whether read, written, indexed or deleted. The range is the name. `SugarCube.prerender` and `window.prerender` aren't matched: the task objects aren't SugarCube exports, and SugarCube declares them with `let`, so they aren't on `window`.

**Blocked by:** 01 (Report deprecated SugarCube method calls)

**Status:** ready-for-agent

- [ ] `Story.title` and `if (Story.title) {}` at 2.37.0 each give one `deprecated-api` Warning on `title`, tagged `Deprecated`, naming `Story.name`.
- [ ] `Story.domId`, `SugarCube.Story.title` and `Save.slots.length` at 2.37.0 are reported. At 2.36.1 they aren't.
- [ ] `<<print Story.title>>` at 2.37.0 is reported, with the range on `title` in the passage text.
- [ ] `prerender["x"] = f`, `predisplay.x = f` and `delete postrender.x` at 2.31.0 are reported, with the range on the task-object name. At 2.30.0 they aren't.
- [ ] `let prerender = {}; prerender.x = f` isn't reported. `SugarCube.prerender.x = f` and `window.prerender.x = f` aren't reported.
- [ ] A `.js` story script file with `Story.title` at 2.37.0 gets `deprecated-api`.
- [ ] Nothing is reported without a usable `format-version`.
- [ ] Ticket 01's tests pass unchanged, and `npm test` is green.
