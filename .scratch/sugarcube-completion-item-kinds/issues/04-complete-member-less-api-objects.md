# 04: Complete member-less API objects

**What to build:** API objects that the catalog lists without members are offered as completions. Today completions are built only from member paths, so `Uti` offers nothing. The affected objects: `Browser`, `DebugBar`, `Has`, `L10n`, `Passage`, `Scripting`, `Util`, `Visibility`, `Wikifier`, `l10nStrings`, `session`, `storage`, `version`. Each completes with the `object` kind (`Module`), version-gated and deprecation-filtered like every other API completion.

Check `l10nStrings` against SugarCube: it isn't on the `SugarCube` object, but it's still a global a story can use, so it should be offered unless SugarCube says otherwise.

**Blocked by:** 02 (Give API completions their catalog kind)

**Status:** done

- [x] `Uti` completes to `Util` with kind `Module`
- [x] Every member-less object in the catalog is completable by a prefix of its name
- [x] An object with members (`Save`) is still offered once, not twice
- [x] Objects keep their version gating, with a test for one introduced after 2.0.0 if the catalog has one

## Comments

- 2026-12-03: Checked `l10nStrings` against SugarCube's online docs (2.37.3). The Localization guide's history reads "`v2.10.0`: Added `l10nStrings` object. Deprecated `strings` object.", and nothing marks `l10nStrings` deprecated. The catalog now gives it `since: "2.10.0"`, which is the post-2.0.0 object the gating test uses. The catalog has no `strings` entry. `L10n` stays at 2.0.0: the online docs don't document it at all, so there's no version to go on.
