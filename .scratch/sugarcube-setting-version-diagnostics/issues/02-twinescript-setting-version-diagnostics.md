# 02: Report too-new `Setting` calls in TwineScript

**What to build:** The check from ticket 01 also runs on TwineScript, meaning macro arguments such as `<<set>>`, `<<run>>` and `<<if>>`. A plain call to a `Setting` method newer than the project's `format-version` gets the same `SugarCubeApiNotAvailable` Error. Its range is on the method name in the original passage text, not the desugared expression. Reuse ticket 01's detector rather than writing a second copy. The recognition rules are unchanged: bare unbound `Setting`, `SugarCube.Setting` or `window.SugarCube.Setting`, a local shadow exempts the call, only plain calls are reported, and the arguments don't matter. See the agent brief in `../spec.md`.

**Blocked by:** 01 (Report too-new `Setting` calls in script code)

**Status:** ready-for-agent

- [ ] With `format-version` 2.36.1, `<<run Setting.setValue("muted", true)>>` gives one `SugarCubeApiNotAvailable` Error whose range covers `setValue` in the passage text.
- [ ] With `format-version` 2.36.1, `<<set _v to Setting.getValue("volume")>>` gives the same, with the range on `getValue`.
- [ ] The range is correct when desugaring shifts positions before the call (e.g. `<<set $x to $y and Setting.getValue("volume")>>`).
- [ ] Reported for `SugarCube.Setting.getValue(…)` in TwineScript.
- [ ] Not reported for `<<if Setting.addValue>>` or `Setting.addValue?.(…)` in TwineScript.
- [ ] Not reported at 2.37.0 or later, or when there's no usable `format-version`.
- [ ] TwineScript variable and property indexing is unchanged.
- [ ] `npm test` is green.
