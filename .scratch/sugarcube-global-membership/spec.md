# Recognize only the SugarCube globals that `window.SugarCube` actually exposes

**Status:** needs-triage

Split out of `.scratch/sugarcube-api-version-diagnostics/` (2026-11-26), found while researching namespace versions for ticket 03.

`isSugarCubeGlobal` in `server/src/passage-text-parsers/sugarcube/sugarcube-script-symbols.ts` treats `SugarCube.<name>` and `window.SugarCube.<name>` as the global `<name>`, for any name. In SugarCube 2.38.0-alpha.10 (`~/repos/research-src/sugarcube-2`, commit ba17b12), `src/sugarcube.js:130-166` defines `window.SugarCube` with Config, Dialog, Engine, Fullscreen, Save, Setting, SimpleAudio, State, Story, UI and UIBar, plus Browser, Has, L10n, Macro, Passage, Scripting, DebugBar, Visibility, Wikifier, WikifierUtil, session, settings, setup, storage, version and the deprecated Util. It doesn't include LoadScreen, Serial or Template.

So `SugarCube.Template.add(…)` is matched as `Template.add` and reported only when the format version is older than 2.29.0, but it throws in every version, because `SugarCube.Template` is `undefined`. Indexing through `SugarCube.setup` and `SugarCube.settings` is unaffected, since both are on the object.

## Open questions

- Did `window.SugarCube` hold different members in older releases (for example, was Fullscreen added to it in 2.31.0)? The local checkout has one commit and no tags, so it can't answer this.
- Should `SugarCube.<name>` for a name that isn't exposed be reported (a new diagnostic, any version), just not matched as the global, or both?

## Comments
