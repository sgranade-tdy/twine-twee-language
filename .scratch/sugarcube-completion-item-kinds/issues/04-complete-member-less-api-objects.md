# 04: Complete member-less API objects

**What to build:** API objects that the catalog lists without members are offered as completions. Today completions are built only from member paths, so `Uti` offers nothing. The affected objects: `Browser`, `DebugBar`, `Has`, `L10n`, `Passage`, `Scripting`, `Util`, `Visibility`, `Wikifier`, `l10nStrings`, `session`, `storage`, `version`. Each completes with the `object` kind (`Module`), version-gated and deprecation-filtered like every other API completion.

Check `l10nStrings` against SugarCube: it isn't on the `SugarCube` object, but it's still a global a story can use, so it should be offered unless SugarCube says otherwise.

**Blocked by:** 02 (Give API completions their catalog kind)

**Status:** ready-for-agent

- [ ] `Uti` completes to `Util` with kind `Module`
- [ ] Every member-less object in the catalog is completable by a prefix of its name
- [ ] An object with members (`Save`) is still offered once, not twice
- [ ] Objects keep their version gating, with a test for one introduced after 2.0.0 if the catalog has one
