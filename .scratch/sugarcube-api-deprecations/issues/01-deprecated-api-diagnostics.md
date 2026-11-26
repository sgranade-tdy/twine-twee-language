# 01: Report deprecated SugarCube script APIs

**What to build:** The `deprecated-api` Warning and the `deprecated-api-removed` Error described in the agent brief (`../spec.md`), driven by the deprecation table there. A use of a table entry is reported when the project's `format-version` is at least the entry's deprecated-in version. Uses are calls (plain and optional) for methods, any read for properties, assignments and reads for `Config` settings, and any reference to a bare task-object name.

- Add the deprecation table as data, keyed by full path, separate from the matching logic and from the introduced-in table. Include each entry's drop-in replacement path now, so ticket 02 only adds the code action.
- Add `SugarCubeDeprecatedApi: "deprecated-api"` (Warning) and `SugarCubeDeprecatedApiRemoved: "deprecated-api-removed"` (Error) to `DiagnosticCodes`, the server's diagnostic metadata table and the `tt3.disabledDiagnostics` enum in `schema/tt3.config.schema.json`.
- Add a way to set `DiagnosticTag.Deprecated` on the published `Diagnostic` for `deprecated-api`. No diagnostic sets tags today.
- Build the detector next to `findUnavailableApiCalls`, reusing the root tracer, so script code and TwineScript both get it.
- Put tests in `sugarcube-script-symbols.test.ts` and `sugarcube-parser.test.ts`, plus one `.js` story script file test in `js-file-features.test.ts`.

**Blocked by:** None (can start immediately)

**Status:** open

- [ ] At `format-version` 2.37.0, `Save.slots.save(1)` in Story JavaScript gives one `deprecated-api` Warning, tagged `Deprecated`, whose range covers `save` and whose message is `` `Save.slots.save` is deprecated as of SugarCube version 2.37.0; use `Save.browser.slot.save` instead ``.
- [ ] At 2.36.1, `Save.slots.save(1)` gives nothing. At 2.36.0, `Config.saves.onLoad = f` gives `deprecated-api`; at 2.35.0 it gives nothing.
- [ ] `UI.jumpto()` at 2.37.0 gives a message that ends after the version.
- [ ] `Save.slots.save?.(1)` is reported. `if (Save.slots.save) {}` and `typeof UI.jumpto` aren't.
- [ ] `Story.title` and `if (Story.title) {}` at 2.37.0 are reported, with the range on `title`.
- [ ] `Config.saves.slots = 4` at 2.37.0 gives `deprecated-api`. `const n = Config.saves.slots;` and `Config.saves.slots += 1` give one `deprecated-api-removed` Error each, with the range on `slots` and a message naming `Config.saves.maxSlotSaves`. `const a = Config.saves.autoload;` gives `deprecated-api`.
- [ ] `JSON.reviveWrapper("code")` and `window.JSON.reviveWrapper("code")` at 2.37.0 are reported. `const JSON = …; JSON.reviveWrapper()` isn't.
- [ ] `prerender["x"] = f` at 2.31.0 is reported, with the range on `prerender`. At 2.30.0 it isn't. `let prerender = {}; prerender.x = f` isn't. `SugarCube.prerender` and `window.prerender` aren't.
- [ ] `SugarCube.Save.slots.save(1)` and `window.SugarCube.Story.lookup("tags", "x")` at 2.37.0 are reported. `const Save = {…}; Save.slots.save()` isn't.
- [ ] `Save["slots"].save(1)` is reported.
- [ ] TwineScript: `<<print Story.title>>` and `<<run Save.slots.save(0)>>` at 2.37.0 are reported, with ranges on the names in the passage text, including when desugaring shifts positions.
- [ ] A `.js` story script file with `UIBar.update()` at 2.37.0 gets `deprecated-api`.
- [ ] Nothing is reported without a usable `format-version`.
- [ ] Both codes can be disabled with `tt3-disable` and `tt3.config.json`.
- [ ] Existing introduced-in and indexing tests pass unchanged, and `npm test` is green.
