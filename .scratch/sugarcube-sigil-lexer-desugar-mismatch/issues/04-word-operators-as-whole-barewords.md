# 04: Desugar word operators only as whole barewords

**Type:** task
**Status:** done
**Blocked by:** 03 (Desugar a sigil only at the start of a bareword)

**What to build:** A property or member named like a TwineScript word operator no longer produces a false parse error. See `../spec.md` and its `## Comments`.

SugarCube (`src/markup/scripting.js` at ba17b12) replaces `to`, `eq`, `neq`, `is`, `isnot`, `gt`, `gte`, `lt`, `lte`, `and`, `or`, `not`, `def` and `ndef` only when the whole bareword is that word. Barewords include `.`, so the `to` in `$p.to` is left alone. Our desugarer matches them with `\b…\b`, so `<<set $o to $p.to>>` desugars to `Xo = Xp.=` and reports "Missing property or method name after '.'".

Change the word-operator branch so a word operator is replaced only when neither the character before nor the character after it is a bareword character. Reuse the class ticket 03 adds.

**Acceptance:**

- [x] `<<set $o to $p.to>>` gets no error, and references the property `$p.to`.
- [x] `<<if $item.is and $x.not>>` and `<<run $list.and()>>` get no errors.
- [x] Standalone operators still desugar: `<<if $a is $b and not $c>>`, `<<set $x to 1>>`, `<<if def $x>>` get the same tokens and references as before.
- [x] `npm test` is green.

## Comments

- 2026-12-02: Done. The word-operator branch now uses `barewordChar` on both sides, so it also stops desugaring the `to` in a variable named `$to` (`<<set $to to 1>>` used to fail to parse). Two small gaps with SugarCube remain. SugarCube splits spread syntax off before barewords, so it desugars `...not`; we don't, but `...not` isn't valid JavaScript either way. A backtick counts as a bareword character here, so `` `a`is `` keeps `is` undesugared while SugarCube desugars it; that's left to `../../sugarcube-template-literal-desugar/spec.md`. The standalone-operator and quote-adjacent tests pass with the old desugarer too; they guard the "same tokens and references as before" criterion.
