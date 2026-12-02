# 02: Add a TwineScript variable pattern for `<<for>>` ranges and completions

**Type:** task
**Status:** ready-for-agent
**Blocked by:** 01 (Name naked variables consistently)

**What to build:** `<<for>>` range loop variables and the completion trigger follow SugarCube's TwineScript variable rules, not the markup ones. See `../spec.md` and its `## Comments`.

In TwineScript, SugarCube treats any bareword matching its `Patterns.variable` (`[$_][$A-Za-z_][\w$]*`, `src/lib/patterns.js` at ba17b12) as a variable and desugars only its first character. So `$$v` is the story variable `$v` and `__i` is the temporary variable `_i`. The `<<for>>` macro (`src/macro/macros/for-break-continue.js`) desugars its arguments and then matches `State.(variables|temporary).<identifier>`, so `<<for __i, $$v range $list>>` is valid. Today the range format uses the markup pattern and reports a false range-format error.

- Add `twineScriptVariable` beside `nakedVariable` in the T3LT-adapted patterns module, equal to SugarCube's `Patterns.variable`. Give it a doc comment saying it's for TwineScript (macro arguments, `<<set>>`, `<<run>>`, `<<for>>`), with its SugarCube source.
- Use it in the `<<for>>` range format.
- Use it in the completion trigger for sigiled variables. The trigger can't tell markup from TwineScript, so the looser pattern is the safer one: at worst it offers completions after `$$` in markup.

**Acceptance:**

- [ ] `<<for __i, $$v range $list>><</for>>` gets no range-format error, and its loop variables get the same treatment `<<for _i, $v range $list>>` gives `_i` and `$v`, named `__i` and `$$v` (matching how script code names `State.variables.$v`).
- [ ] `<<for _i, $v range $list>>` still parses as before.
- [ ] Typing `$$` in TwineScript triggers variable completions.
- [ ] `npm test` is green.
- [ ] `## T3LT changes` below records the new pattern and the range-format change, each with a minimal reproducing example.

## T3LT changes

## Comments
