# Lexer and desugarer disagree on `$$x`

**Status:** done
**Category:** bug

Split out of `../sugarcube-api-catalog/spec.md` (2026-12-02).

`variableWithSigil` (`sugarcube/sc2/sc2-patterns.ts`, adapted from T3LT) rejects `$$x`: its `(?<!\$)\$[A-Za-z_]` won't match either `$`. The sigil branch of `desugarRegExp` (`sugarcube/sc2/sc2-twinescript.ts`), `(?<!\w)[$_](?=[A-Za-z$_])`, replaces both, turning `$$x` into `XXx`. So the passage-text scan finds no variable in `$$x` while the TwineScript tokenizer sees one.

## Open questions

- What does SugarCube itself do with `$$x` in TwineScript and in naked-variable markup? Check `src/markup/scripting.js` and the wikifier's variable pattern at commit ba17b12.
- Which of the two regexes is wrong, or are both wrong in different contexts?
- If the fix lands in `sc2-patterns.ts`, it's a T3LT change: record it under `## T3LT changes` per AGENTS.md.

## Comments

- 2026-12-02: Triaged and split into `issues/01` to `issues/05`. Answers to the open questions, from SugarCube at ba17b12:
  - **What SugarCube does.** TwineScript (`src/markup/scripting.js`): code splits into barewords (runs of anything but whitespace, quotes and `=+-*/%<>&|^~!?:,;()[]{}`). A bareword matching `Patterns.variable` (`[$_][$A-Za-z_][\w$]*`) has only its first character desugared, so `$$x` is `State.variables.$x` and `$_x` is `State.variables._x`. Word operators are replaced only as whole barewords, so the `to` in `$p.to` stays. Markup (`src/markup/parserlib.js`): `formatByChar` (`__` underline) and `doubleDollarSign` (`$$` prints `$`) run before `nakedVariable`, so `$$x` and `__x` aren't variables but `$$$x` is `$x`. `<<for>>` desugars its arguments and then matches `State.(variables|temporary).<identifier>`, so `<<for __i, $$v range …>>` is valid.
  - **Which regex is wrong.** Both, each in its own context. The desugarer indexes `<<set $$x to 1>>` as `$Xx` and `<<set $_x to 1>>` as `$Yx`, and `<<set $o to $p.to>>` gets a false parse error. The markup pattern misses `$$$x`, indexes `__Warning__` as a temporary variable, and, reused for `<<for>>` ranges, gives `<<for __i, $$v range $list>>` a false range-format error.
  - **Decisions.** Follow SugarCube per context. In TwineScript, `$$x` is indexed as `$$x`, the name script code already gives `State.variables.$x`. Rename `variableWithSigil` to `nakedVariable` (markup only) and add `twineScriptVariable` for `<<for>>` ranges, completions, and naked-variable `[$var]` accessors. Add **Naked variable** to the glossary and drop "bare variable" from the code now, including renaming the unreleased diagnostic code `unexpected-bare-variable` to `unquoted-receiver`. No diagnostic for `$$x` in markup. Template literals are split out to `../sugarcube-template-literal-desugar/spec.md`.
  - **T3LT.** Tickets 01, 02 and 05 change `sc2-patterns.ts` and record it under `## T3LT changes`.
- 2026-12-02: Done. Tickets 01 to 05 are complete. `$$x` is the variable `$$x` in TwineScript and no variable in passage markup, where `$$$x` gives `$x` and `__Warning__` is underline. The template literal gap is tracked separately in `../sugarcube-template-literal-desugar/spec.md`.
