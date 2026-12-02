# 03: Desugar a sigil only at the start of a bareword

**Type:** task
**Status:** done
**Blocked by:** None (can start immediately)

**What to build:** Variables in TwineScript get the names SugarCube gives them when a sigil follows another sigil. See `../spec.md` and its `## Comments`.

SugarCube's desugarer (`src/markup/scripting.js` at ba17b12) splits code into barewords: runs of characters other than whitespace, quotes, and the operator characters `=+-*/%<>&|^~!?:,;()[]{}`. A bareword matching `Patterns.variable` has only its first character replaced. Our desugarer's sigil branch replaces any `$` or `_` that doesn't follow a word character, so it replaces every sigil in a run, and replaces a sigil after a `.`.

Probe results today:

| TwineScript | Indexed today | Should be |
| --- | --- | --- |
| `<<set $$x to 1>>` | `$Xx` | `$$x` (`State.variables.$x`) |
| `<<set $_x to 1>>` | `$Yx` | `$_x` (`State.variables._x`) |
| `<<set $o.$x to 1>>` | property `$o.$x` | unchanged |

Change the sigil branch so it only replaces a sigil that isn't preceded by a bareword character. Put that "bareword character" class somewhere ticket 04 can reuse for the word operators. Check that sigil restoration (resugaring labels and shape sources, and the sugared-position lookup) gives back the original text, so `$$x` comes back as `$$x`. `isTwineScriptExpression` uses the same desugarer and should get the fix without its own change.

**Acceptance:**

- [x] `<<set $$x to 1>>` indexes the story variable `$$x` with the right range, and `<<run State.variables.$x = 1>>` in another passage refers to the same variable.
- [x] `<<set $_x to 1>>` indexes `$_x`. `<<set _$x to 1>>` still indexes `_$x`.
- [x] `<<set $o.$x to 1>>` still gives the property `$o.$x` and no variable `$x`.
- [x] A sigil right after a closing quote or an operator is still desugared (`"a"+$x`, `[$x]`).
- [x] `isTwineScriptExpression("$$x")` is true.
- [x] `npm test` is green.

## Comments

- 2026-12-02: Done, ahead of ticket 02, whose `<<for __i, $$v range …>>` naming depends on this fix. The bareword character class is `barewordChar` in `sc2-twinescript.ts`, copied from SugarCube's bareword branch. SugarCube splits off spread syntax (`...`) before barewords, so a sigil after `...` that doesn't follow a bareword character is desugared too: SugarCube's own desugarer turns `[...$arr]` into `[...State.variables.arr]`. A backtick counts as a bareword character here, but SugarCube reads a whole non-empty template literal first and desugars its `${…}` groups separately; that's left to `../../sugarcube-template-literal-desugar/spec.md`. Restoration needed no change: only a bareword's first sigil is in the position mapping, so `X$x` resugars to `$$x`. The `$o.$x`, quote/operator and `isTwineScriptExpression("$$x")` tests pass with the old desugarer too; they guard the criteria phrased "still".
