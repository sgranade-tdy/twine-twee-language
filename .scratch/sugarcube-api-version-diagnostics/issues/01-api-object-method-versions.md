# 01: Report too-new SugarCube API-object methods

**What to build:** Extend the `SugarCubeApiNotAvailable` check from `Setting` to every SugarCube API-object method in the agent brief's table (`../spec.md`). A plain call whose callee is a static member path rooted at a SugarCube global (`Save.browser.slot.save(…)`, `State.metadata.get(…)`, `Story.filter(…)`) is reported as an Error when the project's `format-version` is older than the method's introduced version. The rules carry over from `Setting`: roots are recognized as `isSugarCubeGlobal` does today, a local shadow of the root exempts the call, only plain calls count, arguments don't matter, and the range is the final member name.

- Replace `settingMethodsSince` in `sugarcube-script-symbols.ts` with one introduced-in table keyed by full path. Include the global-function rows too (`hasVisited`, `triggerEvent`, …) so ticket 02 only adds matching, but don't match them yet. Leave out every 2.38.0 entry.
- `findUnavailableApiCalls` already runs for script code and TwineScript, so both get the new methods.
- Message: `` `Save.browser.slot.save` isn't available until SugarCube version 2.37.0 but your StoryFormat version is 2.36.1 ``.
- Put tests in `sugarcube-script-symbols.test.ts` and `sugarcube-parser.test.ts`, not `js-file-features.test.ts` (the `js-file-diagnostics` branch is changing it).

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] With `format-version` 2.36.1, `Save.browser.slot.save(1)` in Story JavaScript gives one `SugarCubeApiNotAvailable` Error whose range covers `save` and whose message names `Save.browser.slot.save`, 2.37.0 and 2.36.1.
- [ ] `Story.filter(…)` at 2.36.1, `State.metadata.get("k")` at 2.28.0 and `Save.browser.auto.load()` at 2.36.1 are each reported. None is reported at exactly its introduced version.
- [ ] `Fullscreen.request()` at 2.30.0 and `Template.add(…)` at 2.28.0 are reported.
- [ ] `SugarCube.Save.browser.slot.save()` and `window.SugarCube.Story.filter()` are reported.
- [ ] `const Save = {…}; Save.browser.slot.save()` isn't reported.
- [ ] `Save.browser.slot.save?.()` and `if (Fullscreen.request)` aren't reported.
- [ ] `Story.get(…)`, `Save.slots.save()`, `State.random()` and `Save.browser.slot.foo()` are never reported.
- [ ] `<<run Save.browser.slot.save(0)>>` at 2.36.1 is reported, with the range on `save` in the passage text, including when desugaring shifts positions (`<<set $x to $y and Story.filter(f)>>`).
- [ ] Nothing is reported without a usable `format-version`.
- [ ] The existing `Setting` version tests and `State.getVar`/`setVar` and `Setting` indexing tests pass unchanged.
- [ ] `npm test` is green.

## Comments
