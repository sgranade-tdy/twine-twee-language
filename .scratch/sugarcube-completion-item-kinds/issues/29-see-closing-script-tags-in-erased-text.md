# 29: See `<</script>>` in text the macro walk erases

**What to build:** in a `<<script>>` body, a `<</script>>` or `<</` inside a `/* */` block comment counts as SugarCube counts it. Today `eraseNonParsedText` (`sugarcube-macro-walk.ts`) blanks block comments, `/% %/`, `<!-- -->` and the no-parse blocks across the whole passage before the macro walk runs. A `<<script>>` body is JavaScript, though, and SugarCube looks for its `<</script>>` in the raw body text. So the parser and the completion classifier both miss a closing tag that SugarCube would see.

Reproduce in a passage, SugarCube 2.37.3 (`|` is the cursor):

| Text | Today | Expected |
| --- | --- | --- |
| `<<script>>/* <</\| */` | completions: nothing | `script` (ticket 28's closing tag completion) |
| `<<script>>/* <</script>> */<<set $x to 1>>` | the parser reports the `<<script>>` as unclosed and skips the `<<set>>` | the `<<script>>` closes inside the comment, and `<<set>>` is parsed |
| `<<script>>/* note */ x = 1;<</script>>` | parsed correctly | unchanged |

Found by ticket 28's spec review.

**Open questions for triage:**

- Check SugarCube's source for how `<<script>>` finds its closing tag, and whether its markup comment parser ever runs inside a script body. Both expected rows assume it scans the raw text.
- Where the fix goes: erase non-parsed text only outside `<<script>>` bodies, or let the walk find a body's `<</script>>` in the raw text before erasing. Both affect the parser, so its diagnostics, references and tokens need regression rows.
- Whether the no-parse blocks (`{{{ }}}`, `"""`, `<nowiki>`) have the same problem in a script body, for example `'"""'` in a JavaScript string.

**Blocked by:** none (28 supplies the completion side)

**Status:** needs-triage
