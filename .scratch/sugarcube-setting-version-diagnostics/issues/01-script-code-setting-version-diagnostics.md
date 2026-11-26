# 01: Report too-new `Setting` calls in script code

**What to build:** When a SugarCube project's StoryData `format-version` is older than the version a `Setting` method was added in, a plain call to that method in script code is reported as an Error with a new `SugarCubeApiNotAvailable` diagnostic code. Script code here means Story JavaScript, `script`-tagged passages, `<<script>>` blocks and `.js` files. See the agent brief in `../spec.md` for the full rules.

| Method | Added in |
| --- | --- |
| `Setting.addHeader` | 2.7.1 |
| `Setting.addRange` | 2.26.0 |
| `Setting.addValue`, `Setting.getValue`, `Setting.setValue` | 2.37.0 |

This ticket includes the plumbing the check needs: the format version has to reach the script-code check, and the check's findings have to come back as diagnostics. Today `ScriptSymbolExtractor` returns only variables and properties. Build the detector so ticket 02 can reuse it for TwineScript. Keep the method-to-version table next to the existing `Setting` method table. Name the diagnostic code generally, since a later spec will reuse it for other SugarCube APIs. It uses the default severity (Error). The message follows the macro wording: `` `Setting.addValue` isn't available until SugarCube version 2.37.0 but your StoryFormat version is 2.36.1 ``.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] With `format-version` 2.36.1, `Setting.addValue("x", 1)` in Story JavaScript gives one Error diagnostic with code `SugarCubeApiNotAvailable`, whose range covers `addValue` and whose message names 2.37.0 and 2.36.1.
- [ ] The same applies to `getValue` and `setValue` at 2.36.1, `addRange` at 2.25.0 and `addHeader` at 2.7.0. None of them is reported at exactly its "added in" version.
- [ ] `addToggle` and `addList` are never reported.
- [ ] Reported in a `<<script>>` block, a `script`-tagged passage and a `.js` file.
- [ ] Reported for `SugarCube.Setting.addValue(…)` and `window.SugarCube.Setting.addValue(…)`.
- [ ] Not reported when a local binding shadows `Setting`.
- [ ] Not reported for `Setting.addValue?.(…)`, `if (Setting.addValue)` or `const f = Setting.addValue`.
- [ ] Reported for `Setting.addValue(key, …)` and `Setting.addValue("music-on", …)`.
- [ ] Not reported when StoryData has no `format-version`, or has one that doesn't parse.
- [ ] Settings indexing is unchanged: a too-new call still defines, sets or reads its setting (ADR-0008), and the existing settings tests pass.
- [ ] `npm test` is green.
