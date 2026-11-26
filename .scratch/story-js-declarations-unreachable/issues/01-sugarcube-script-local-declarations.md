# 01: Warn on SugarCube passage uses of script-local declarations

**What to build:** Add the `script-declaration-not-global` diagnostic and report it for SugarCube TwineScript and `<<script>>` bodies, per the agent brief in `../spec.md`. This ticket builds the shared parts that ticket 02 reuses: the code, recording script-local declarations and `window`/`globalThis` re-exports, and the project-level check. Update the CHANGELOG.

**Blocked by:** none

**Status:** open

- [ ] `function helper() {}` in a story script file, then `<<set $y to helper()>>` in a passage, gives one `script-declaration-not-global` warning on `helper`, with related information at the declaration
- [ ] The same holds for `var`, `let`, `const` and `class` declarations, for a `script` passage as the source, and for `const { a } = obj` (a bare `a` in `<<print a>>` warns)
- [ ] `<<script>>helper();<</script>>` in a passage warns on `helper`
- [ ] `<<run [1].forEach(helper => helper)>>` doesn't warn
- [ ] Adding `window.helper = helper;` or `globalThis.helper = helper;` to any script code, including an included script, silences the warning
- [ ] `window[k] = helper` and `Object.assign(window, { helper })` don't silence it
- [ ] `function helper() {}` at the root of an included script doesn't make `helper` script-local, and silences a warning from a story script file's declaration of `helper`
- [ ] A declaration nested in a function or block (`(function () { var helper; })()`) doesn't count
- [ ] Bare `helper` in another story script file or `script` passage doesn't warn
- [ ] `var name = "Ann"` in Story JavaScript, then `<<print name>>`, warns
- [ ] The message suggests `window.helper` or `setup.helper`
- [ ] Editing the story script file to remove the declaration clears the warning in the passage file without re-parsing it
- [ ] The diagnostic appears with and without a format version
- [ ] `script-declaration-not-global` can be disabled like the other codes
- [ ] Bare names and script-local declarations still don't appear in rename, find-references or `variable-never-set`
- [ ] CHANGELOG: Unreleased → Added entry
- [ ] `npm test` passes

## Comments
