# 05: Match SugarCube's parser order for naked variables in markup

**Type:** task
**Status:** ready-for-agent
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

- [ ] `__Warning__` in markup gives no variable reference.
- [ ] `$$x` gives no reference. `$$$x` gives a reference to `$x` covering only `$x`. `$$$$x` gives none.
- [ ] `_x`, `$x.prop`, `$x[0]`, `$x["key"]`, `$x[$y]` and `_$x` give the same references as before.
- [ ] `$o[$$k]` references `$o` and `$$k`.
- [ ] `npm test` is green.
- [ ] `## T3LT changes` below records the pattern change with a minimal reproducing example for each case.

## T3LT changes

## Comments
