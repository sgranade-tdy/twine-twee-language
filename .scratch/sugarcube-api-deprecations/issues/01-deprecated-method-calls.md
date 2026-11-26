# 01: Report deprecated SugarCube method calls

**What to build:** The tracer bullet for the agent brief in `../spec.md`. A call to a deprecated SugarCube method, plain or optional, is reported as a `deprecated-api` Warning tagged `Deprecated` when the project's `format-version` is at least the method's deprecated-in version. Authors see `Save.slots.save(1)` struck through in a 2.37.0 project, with a message naming `Save.browser.slot.save`. This works in Story JavaScript, `.js` story script files, `script` passages, `<<script>>` blocks and TwineScript macro arguments.

- Add the whole deprecation table from the brief as data, keyed by full path and kept separate from the matching logic and from the introduced-in table. Include every row (methods, properties, `Config` settings, task objects) with its kind, version, replacement text, throws-on-read flag and drop-in path, even though only method rows are matched here.
- Add the `deprecated-api` code (`SugarCubeDeprecatedApi`, Warning) to the diagnostic codes, the server's diagnostic metadata and the disableable-codes enum in the `tt3.config.json` schema.
- Add a way to carry `DiagnosticTag.Deprecated` through to the published diagnostic. No diagnostic sets tags today.
- Match method paths with the existing root tracer: a bare unbound root or a **SugarCube export** under `SugarCube.` / `window.SugarCube.`, static members including literal computed keys, local shadowing exempts. `JSON.reviveWrapper` has its own root: bare unbound `JSON` or `window.JSON`.
- The range is the method name, located in the original text for TwineScript.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] At `format-version` 2.37.0, `Save.slots.save(1)` in Story JavaScript gives one `deprecated-api` Warning, tagged `Deprecated`, whose range covers `save` and whose message is `` `Save.slots.save` is deprecated as of SugarCube version 2.37.0; use `Save.browser.slot.save` instead ``.
- [ ] At 2.36.1, `Save.slots.save(1)` gives nothing.
- [ ] `UI.jumpto()` at 2.37.0 gives `` `UI.jumpto` is deprecated as of SugarCube version 2.37.0 ``, with no replacement clause.
- [ ] `Save.slots.save?.(1)` is reported. `if (Save.slots.save) {}` and `typeof UI.jumpto` aren't.
- [ ] `SugarCube.Save.slots.save(1)`, `window.SugarCube.Story.lookup("tags", "x")` and `Save["slots"].save(1)` are reported. `const Save = {…}; Save.slots.save()` isn't.
- [ ] `JSON.reviveWrapper("c")` and `window.JSON.reviveWrapper("c")` at 2.37.0 are reported. `const JSON = {…}; JSON.reviveWrapper("c")` isn't.
- [ ] `<<run Save.slots.save(0)>>` at 2.37.0 is reported, with the range on `save` in the passage text, including when desugaring shifts positions.
- [ ] A `.js` story script file with `UIBar.update()` at 2.37.0 gets `deprecated-api`.
- [ ] Property, `Config` and task-object rows aren't reported yet (`Story.title`, `Config.saves.slots = 4`, `prerender.x = f` give nothing).
- [ ] Nothing is reported without a usable `format-version`.
- [ ] `deprecated-api` can be disabled with a `tt3-disable` tag and in `tt3.config.json`.
- [ ] Existing introduced-in and indexing tests pass unchanged, and `npm test` is green.
