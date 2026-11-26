# 01: Warn on SugarCube passage uses of script-local declarations

**What to build:** Add the `script-declaration-not-global` diagnostic and report it for SugarCube TwineScript and `<<script>>` bodies, per the agent brief in `../spec.md`. This ticket builds the shared parts that ticket 02 reuses: the code, recording script-local declarations and `window`/`globalThis` re-exports, and the project-level check. Update the CHANGELOG.

**Blocked by:** none

**Status:** resolved

- [x] `function helper() {}` in a story script file, then `<<set $y to helper()>>` in a passage, gives one `script-declaration-not-global` warning on `helper`, with related information at the declaration
- [x] The same holds for `var`, `let`, `const` and `class` declarations, for a `script` passage as the source, and for `const { a } = obj` (a bare `a` in `<<print a>>` warns)
- [x] `<<script>>helper();<</script>>` in a passage warns on `helper`
- [x] `<<run [1].forEach(helper => helper)>>` doesn't warn
- [x] Adding `window.helper = helper;` or `globalThis.helper = helper;` to any script code, including an included script, silences the warning
- [x] `window[k] = helper` and `Object.assign(window, { helper })` don't silence it
- [x] `function helper() {}` at the root of an included script doesn't make `helper` script-local, and silences a warning from a story script file's declaration of `helper`
- [x] A declaration nested in a function or block (`(function () { var helper; })()`) doesn't count
- [x] Bare `helper` in another story script file or `script` passage doesn't warn
- [x] `var name = "Ann"` in Story JavaScript, then `<<print name>>`, warns
- [x] The message suggests `window.helper` or `setup.helper`
- [x] Editing the story script file to remove the declaration clears the warning in the passage file without re-parsing it
- [x] The diagnostic appears with and without a format version
- [x] `script-declaration-not-global` can be disabled like the other codes
- [x] Bare names and script-local declarations still don't appear in rename, find-references or `variable-never-set`
- [x] CHANGELOG: Unreleased → Added entry
- [x] `npm test` passes

## Comments
