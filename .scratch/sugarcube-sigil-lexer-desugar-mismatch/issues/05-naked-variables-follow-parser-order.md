# 05: Match SugarCube's parser order for naked variables in markup

**Type:** task
**Status:** done
**Blocked by:** 01 (Name naked variables consistently), 02 (Add a TwineScript variable pattern)

**What to build:** Naked variables in passage markup are found where SugarCube prints them, and only there. See `../spec.md` and its `## Comments`.

SugarCube's wikifier (`src/markup/parserlib.js` at ba17b12) tries its parsers in order at each position, and two run before `nakedVariable`:

- `formatByChar` matches `__` (underline markup), so a leading `__` is never a temporary variable.
- `doubleDollarSign` matches `$$` and prints a literal `$`. Pairs are consumed from the left, so `$$x` has no variable, `$$$x` has the variable `$x`, and `$$$$x` has none.

Probe results today:

| Markup | Indexed today | Should be |
| --- | --- | --- |
| `__Warning__` | temporary variable `__Warning__` | nothing |
| `$$$x` | nothing | story variable `$x` |
| `$$x` | nothing | nothing |

Change `nakedVariable` so a `$` sigil counts only after an even run of `$` (zero included), and a `_` sigil doesn't count when it's followed by another `_`. An odd run of underscores before a name (`___x`) means underline then `_x`.

Inside a naked variable's `[$var]` accessor, SugarCube uses `Patterns.variable`, since `State.getVar` desugars the whole match as TwineScript. Use `twineScriptVariable` there, so `$o[$$k]` references `$o` and `$$k`.

Keep the parser's existing guard against a sigil right after a word character. SugarCube has no such guard, but an unset variable prints as its own text, and the guard keeps words like `snake_case` from becoming temporary variables.

**Acceptance:**

- [x] `__Warning__` in markup gives no variable reference.
- [x] `$$x` gives no reference. `$$$x` gives a reference to `$x` covering only `$x`. `$$$$x` gives none.
- [x] `_x`, `$x.prop`, `$x[0]`, `$x["key"]`, `$x[$y]` and `_$x` give the same references as before.
- [x] `$o[$$k]` references `$o` and `$$k`.
- [x] `npm test` is green.
- [x] `## T3LT changes` below records the pattern change with a minimal reproducing example for each case.

## T3LT changes

- `server/src/passage-text-parsers/sugarcube/sc2/sc2-patterns.ts`: changed `nakedVariable` from `(?:(?<!\$)\$[A-Za-z_]|_[A-Za-z$_])[\w$]*` to `(?:(?<=(?<!\$)(?:\$\$)*)\$[A-Za-z_]|(?<=(?<!_)(?:__)*)_[A-Za-z$])[\w$]*`, and rewrote its doc comment. Why: SugarCube's wikifier (`src/markup/parserlib.js` at ba17b12) runs `doubleDollarSign` and `formatByChar` before `nakedVariable`, so `$$` pairs and `__` pairs are consumed from the left before a variable can start. Minimal examples, in passage markup:
  - `$$$x`: before, no variable; now `$x` (SugarCube prints `$` and then `$x`'s value).
  - `$$$$x`: no variable before or after (prints `$$x`).
  - `__Warning__`: before, the temporary variable `__Warning__`; now no variable (underline).
  - `___x`: before, the temporary variable `___x`; now `_x` (underline, then `_x`).

## Comments

- 2026-12-02: Done. The parser's word guard was `(?<!\w)`, which blocked `___x` because `_` is a word character. It's now `(?:(?<!\w)|(?<=(?<!_)(?:__)+))`: a sigil can't come right after a word character, but an even run of `_` before it is underline markup, not part of a word. `snake_case`, `x__y`, `a$x`, `a_$x` and `word_$x` still give no variable. Where markup sits between a word and the sigil, the result matches SugarCube: `a$$$x` gives `$x`, `a___x` and `snake___case` give `_x` and `_case`, and `__$x` and `a__$x` give `$x`. A trailing `__` belongs to the name, as in SugarCube: `___name__` is the variable `_name__`, so the test uses `___name here__`.
- 2026-12-02: An earlier version of the guard also blocked `a$$$x`. Changed at the user's request: matching SugarCube matters more than keeping the old guard's behavior.
