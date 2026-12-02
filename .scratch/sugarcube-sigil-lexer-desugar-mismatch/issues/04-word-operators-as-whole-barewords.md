# 04: Desugar word operators only as whole barewords

**Type:** task
**Status:** ready-for-agent
**Blocked by:** 03 (Desugar a sigil only at the start of a bareword)

**What to build:** A property or member named like a TwineScript word operator no longer produces a false parse error. See `../spec.md` and its `## Comments`.

SugarCube (`src/markup/scripting.js` at ba17b12) replaces `to`, `eq`, `neq`, `is`, `isnot`, `gt`, `gte`, `lt`, `lte`, `and`, `or`, `not`, `def` and `ndef` only when the whole bareword is that word. Barewords include `.`, so the `to` in `$p.to` is left alone. Our desugarer matches them with `\b…\b`, so `<<set $o to $p.to>>` desugars to `Xo = Xp.=` and reports "Missing property or method name after '.'".

Change the word-operator branch so a word operator is replaced only when neither the character before nor the character after it is a bareword character. Reuse the class ticket 03 adds.

**Acceptance:**

- [ ] `<<set $o to $p.to>>` gets no error, and references the property `$p.to`.
- [ ] `<<if $item.is and $x.not>>` and `<<run $list.and()>>` get no errors.
- [ ] Standalone operators still desugar: `<<if $a is $b and not $c>>`, `<<set $x to 1>>`, `<<if def $x>>` get the same tokens and references as before.
- [ ] `npm test` is green.

## Comments
