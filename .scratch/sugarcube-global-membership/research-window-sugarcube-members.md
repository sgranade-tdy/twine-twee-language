# Members of `window.SugarCube` per SugarCube 2.x release

Answers open question 1 in `spec.md`.

## Sources

- Git history of github.com/tmedwards/sugarcube-2, cloned 2026-11-26. Branch `develop` head is `ba17b12` (2025-12-18, `package.json` version 2.38.0-alpha.10), the same commit as the local checkout. Branch `master` is at 2.37.3.
- Release tags on GitHub: v2.31.0, v2.31.1, v2.32.0, v2.33.0 through v2.33.4, v2.34.0, v2.34.1, v2.35.0, v2.36.0, v2.36.1, v2.37.0, v2.37.3. There are no tags for 2.37.1, 2.37.2 or any release before 2.31.0.
- The oldest commit is `0b330d6` (2019-12-25), "Initial Bitbucket→GitHub migration commit, based on release v2.30.0." History before 2.30.0 lived on Bitbucket and is not in this repository.
- Every commit on every branch that touches `src/sugarcube.js` was checked. Only four distinct member lists ever appear, listed under "Distinct member lists" below.
- The docs in the repo (`docs/`, `README.md`) at v2.37.3 and at `develop` never mention `window.SugarCube` or `SugarCube.<name>`. The repo has no changelog file. Commit messages are the only other record, and they agree with the source.

## Member table

"2.30.0" means the `0b330d6` migration commit, which the commit message says is based on release v2.30.0. It is not a tag.

| Member | First release on `window.SugarCube` | Removed or renamed |
| --- | --- | --- |
| Browser | 2.30.0 or earlier | never |
| Config | 2.30.0 or earlier | never |
| Dialog | 2.30.0 or earlier | never |
| Engine | 2.30.0 or earlier | never |
| Fullscreen | v2.31.0 | never |
| Has | 2.30.0 or earlier | never |
| L10n | 2.30.0 or earlier | never |
| Macro | 2.30.0 or earlier | never |
| Passage | 2.30.0 or earlier | never |
| Save | 2.30.0 or earlier | never |
| Scripting | 2.30.0 or earlier | never |
| Setting | 2.30.0 or earlier | never |
| SimpleAudio | 2.30.0 or earlier | never |
| State | 2.30.0 or earlier | never |
| Story | 2.30.0 or earlier | never |
| UI | 2.30.0 or earlier | never |
| UIBar | 2.30.0 or earlier | never |
| DebugBar | 2.30.0 or earlier | never |
| Util | 2.30.0 or earlier | never removed; marked deprecated on `develop` (unreleased 2.38.0) |
| Visibility | 2.30.0 or earlier | never |
| Wikifier | 2.30.0 or earlier | never |
| WikifierUtil | not in any release; only on `develop` (2.38.0 pre-release) | n/a |
| session | 2.30.0 or earlier | never |
| settings | 2.30.0 or earlier | never |
| setup | 2.30.0 or earlier | never |
| storage | 2.30.0 or earlier | never |
| version | 2.30.0 or earlier | never |

No member was ever removed or renamed in any tagged release.

## Citations

- 2.30.0 baseline: `0b330d6:src/sugarcube.js` lines 199-225 assign `window.SugarCube = { Browser, Config, Dialog, Engine, Has, L10n, Macro, Passage, Save, Scripting, Setting, SimpleAudio, State, Story, UI, UIBar, DebugBar, Util, Visibility, Wikifier, session, settings, setup, storage, version }`. Fullscreen is absent.
- v2.31.0: `v2.31.0:src/sugarcube.js` lines 202-229 hold the same list plus `Fullscreen` (line 207), wrapped in `Object.freeze(Object.assign(Object.create(null), {...}))`.
- v2.31.1 through v2.36.1: `src/sugarcube.js` lines 202-232 at each tag define the object with `Object.defineProperty(window, 'SugarCube', { value : Object.seal(...) })`. The member list is identical to v2.31.0; `version` is on line 230 at every one of these tags (v2.31.1, v2.32.0, v2.33.0 through v2.33.4, v2.34.0, v2.34.1, v2.35.0, v2.36.0, v2.36.1).
- v2.37.0 and v2.37.3: `src/sugarcube.js` lines 125-155 at both tags. Same member list as v2.31.0 (`Fullscreen` line 132, `Util` line 146, `version` line 153).
- `develop` (2.38.0-alpha.10, `ba17b12`): `src/sugarcube.js` lines 130-166. Adds `WikifierUtil` (line 153) and moves `Util` to the end under a `/* [DEPRECATED] */` comment (lines 160-164).

## Distinct member lists

Across every commit on every branch that touches `src/sugarcube.js`, the object only ever had these four lists:

1. The 2.30.0 list (25 members, no Fullscreen). Last seen before commit `2c92b02`.
2. The 2.30.0 list plus Fullscreen (26 members). Every tag from v2.31.0 through v2.37.3.
3. List 2 plus WikifierUtil. Added by `3abf886` (2025-03-08, "chore: moving `markup` things around"), which `git tag --contains` places in no tag.
4. List 3 with Util moved to a deprecated block at the end. From `1c55a9f` (2025-04-09, "refactor: sugarcube.js") onward on `develop`.

## LoadScreen, Serial and Template

None of the three was ever on `window.SugarCube`. They appear in no member list in any commit on any branch (checked by extracting the object literal from every revision of `src/sugarcube.js`). `LoadScreen` is used inside `src/sugarcube.js` (for example `v2.36.1:src/sugarcube.js` line 123 `LoadScreen.lock()`), but it is not exported on the object.

## Members added later than their globals

- Fullscreen: the global and the object member arrived in the same commit, `2c92b02` (2020-03-12, "[New] Added `Fullscreen` API."). That commit adds `src/lib/fullscreen.js` (`var Fullscreen` at line 11 of `v2.31.0:src/lib/fullscreen.js`) and adds `Fullscreen` to the object in `src/sugarcube.js`. The first tag containing it is v2.31.0. So Fullscreen was on `window.SugarCube` from 2.31.0, the same release as the global.
- WikifierUtil: the global `var WikifierUtil` (`develop:src/markup/wikifier-util.js` line 13) and the object member both exist only on `develop`. Neither is in a tagged release, so there is no release where the global exists without the member.
- No other member has a gap. Every other member is present in the oldest available source (2.30.0).

## Timing caveat for 2.31.0 through 2.36.1

The member list is the same from 2.31.0 to 2.37.3, but when the members exist differs.

- Through v2.36.1, `src/sugarcube.js` line 105 sets `window.SugarCube = {};` (an empty object) at load, and the full object is only assigned at the end of startup (line 202). Story JavaScript runs earlier, during `Story.init()` (`v2.36.1:src/sugarcube.js` line 145, which calls `Scripting.evalJavaScript` at `v2.36.1:src/story.js` line 290). So code that runs at the top level of a Story JavaScript passage in 2.30.0 through 2.36.1 sees an empty `window.SugarCube`; `SugarCube.State` there is `undefined`. Code that runs later (event handlers, macros, passage code) sees the full object.
- From v2.37.0, the object is defined at the top level of `src/sugarcube.js` (lines 125-155) before startup, and user scripts run later through `Engine.runUserScripts()` (`v2.37.0:src/sugarcube.js` line 202). The commit that removed the empty placeholder is `3e79724` (2022-09-13, "FEAT: Blocking loadscreen at startup (#183)"), first tagged in v2.37.0.
- From v2.37.0, `storage` and `session` start as `null` on the object and are replaced during startup (`v2.37.0:src/sugarcube.js` lines 186-187, `SugarCube.storage = storage = SimpleStore.create(...)`). `settings` is replaced by `Setting` code (`v2.37.0:src/setting.js` line 50; `v2.36.1:src/setting.js` lines 38, 98, 102). These are value changes, not membership changes.
- The object is sealed from v2.31.1 on (`Object.seal`), and frozen at v2.31.0 (`Object.freeze`), so no member can be added at run time. Commit `5105f8b` (2020-03-27, "[Update] Lock the `SugarCube` object down.", in v2.31.0) made the first change and `8970e0c` (2020-04-03, "[Fix] Fixed `window.SugarCube` being non-writable. Resolves #30.", in v2.31.1) the second. At 2.30.0 the object was a plain, extensible object literal.

## What the sources could not settle

- Releases before 2.30.0 (2.0.0 through 2.29.0). Their history is not on GitHub. The 2.30.0 list is a lower bound only: those members were there by 2.30.0, but this source can't say when each was added.
- 2.30.0 itself is inferred from the migration commit message, not from a tag. Commits between `0b330d6` and v2.31.0 other than `2c92b02` and `5105f8b` don't change the member list.
- 2.37.1 and 2.37.2 have no tags. Both fall between v2.37.0 and v2.37.3, which have identical member lists, and no commit in `v2.37.0..v2.37.3` touches the object's member list, so they almost certainly match.
- 2.38.0 is unreleased. The `develop` list (with WikifierUtil and deprecated Util) could still change before release.
