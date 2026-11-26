# 02: Warn on Chapbook passage uses of script-local declarations

**What to build:** Report `script-declaration-not-global` for Chapbook passage code, per the agent brief in `../spec.md`, reusing the code, re-export recording and project-level check from ticket 01, and Chapbook's existing `RootDeclaration` records. Update the CHANGELOG.

**Blocked by:** 01

**Status:** open

- [ ] `function helper() {}` in Story JavaScript (a story script file or `script` passage), then `{helper()}` in an insert, gives one `script-declaration-not-global` warning on `helper` with related information at the declaration, and no `variable-never-set`
- [ ] The same holds for a vars-section value (`x: helper()`), a vars-section condition (`x (helper()): 1`) and a `[JavaScript]` block (`helper();`)
- [ ] If the project sets `helper` as a story variable anywhere (a vars section, or `engine.state.set('helper', …)`), none of those warn
- [ ] `window.helper = helper;` in any script code silences the warning; a root-level `function helper() {}` in an included script does too
- [ ] Bare `helper` in another story script file or `script` passage doesn't warn
- [ ] The message suggests only `window.helper`, not `setup`
- [ ] Existing conditional-reference, rename and find-references behavior is unchanged
- [ ] CHANGELOG: Unreleased → Added entry
- [ ] `npm test` passes

## Comments
