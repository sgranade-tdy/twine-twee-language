# 02: Add a TwineScript variable pattern for `<<for>>` ranges and completions

**Type:** task
**Status:** done
**Blocked by:** 01 (Name naked variables consistently)

**What to build:** `<<for>>` range loop variables and the completion trigger follow SugarCube's TwineScript variable rules, not the markup ones. See `../spec.md` and its `## Comments`.

In TwineScript, SugarCube treats any bareword matching its `Patterns.variable` (`[$_][$A-Za-z_][\w$]*`, `src/lib/patterns.js` at ba17b12) as a variable and desugars only its first character. So `$$v` is the story variable `$v` and `__i` is the temporary variable `_i`. The `<<for>>` macro (`src/macro/macros/for-break-continue.js`) desugars its arguments and then matches `State.(variables|temporary).<identifier>`, so `<<for __i, $$v range $list>>` is valid. Today the range format uses the markup pattern and reports a false range-format error.

- Add `twineScriptVariable` beside `nakedVariable` in the T3LT-adapted patterns module, equal to SugarCube's `Patterns.variable`. Give it a doc comment saying it's for TwineScript (macro arguments, `<<set>>`, `<<run>>`, `<<for>>`), with its SugarCube source.
- Use it in the `<<for>>` range format.
- Use it in the completion trigger for sigiled variables. The trigger can't tell markup from TwineScript, so the looser pattern is the safer one: at worst it offers completions after `$$` in markup.

**Acceptance:**

- [x] `<<for __i, $$v range $list>><</for>>` gets no range-format error, and its loop variables get the same treatment `<<for _i, $v range $list>>` gives `_i` and `$v`, named `__i` and `$$v` (matching how script code names `State.variables.$v`).
- [x] `<<for _i, $v range $list>>` still parses as before.
- [x] Typing `$$` in TwineScript triggers variable completions.
- [x] `npm test` is green.
- [x] `## T3LT changes` below records the new pattern and the range-format change, each with a minimal reproducing example.

## T3LT changes

- `server/src/passage-text-parsers/sugarcube/sc2/sc2-patterns.ts`: added `twineScriptVariable` (`[$_][$A-Za-z_][\w$]*`), equal to SugarCube's `Patterns.variable` (`src/lib/patterns.js` at ba17b12), with a doc comment saying it's for TwineScript. Why: in TwineScript, SugarCube desugars only a variable bareword's first character, so `$$v` is the story variable `$v` and `__i` is the temporary variable `_i`. T3LT's markup pattern rejects `$$v`. This repo uses the new pattern for the variable completion trigger. Reproduce: with `$$v` in the index, typing `<<set $$` offered no completions. Also trimmed `nakedVariable`'s doc comment to point to the new pattern.
- Same file: `forMacroRangeFormat` uses `twineScriptVariable` for its index and value variables instead of `nakedVariable`. Why: SugarCube's `<<for>>` (`src/macro/macros/for-break-continue.js`) desugars its arguments and then matches `State.(variables|temporary).<identifier>`, so doubled sigils are valid. Reproduce: `<<for __i, $$v range $list>><</for>>` got a false "Range format syntax is `[[index,] value] range collection`" error.

## Comments

- 2026-12-02: Done. `__i` and `$$v` get their names from the desugarer, so the naming criterion needed ticket 03, done first in its own commit. The completion test types `<<set $$` with `$$var1` and `$var2` in the index and gets only `$$var1`; before the change, it got no completions. `<<for _i, $v range $list>>` is covered by the existing `_i, _n range $l` test.
