# Lexer and desugarer disagree on `$$x`

**Status:** needs-triage
**Category:** bug

Split out of `../sugarcube-api-catalog/spec.md` (2026-12-02).

`variableWithSigil` (`sugarcube/sc2/sc2-patterns.ts`, adapted from T3LT) rejects `$$x`: its `(?<!\$)\$[A-Za-z_]` won't match either `$`. The sigil branch of `desugarRegExp` (`sugarcube/sc2/sc2-twinescript.ts`), `(?<!\w)[$_](?=[A-Za-z$_])`, replaces both, turning `$$x` into `XXx`. So the passage-text scan finds no variable in `$$x` while the TwineScript tokenizer sees one.

## Open questions

- What does SugarCube itself do with `$$x` in TwineScript and in naked-variable markup? Check `src/markup/scripting.js` and the wikifier's variable pattern at commit ba17b12.
- Which of the two regexes is wrong, or are both wrong in different contexts?
- If the fix lands in `sc2-patterns.ts`, it's a T3LT change: record it under `## T3LT changes` per AGENTS.md.

## Comments
