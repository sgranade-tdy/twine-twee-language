# 01: Read template literals as tokens when desugaring TwineScript

**Type:** task
**Status:** done
**Blocked by:** None (can start immediately)

**What to build:** Template literals in TwineScript (`<<set>>`, `<<run>>`, `<<if>>` and other macro expressions) desugar the way SugarCube's do, so a quote or word operator near a template literal no longer produces false parse errors or duplicate references. See `../spec.md` and its `## Comments`.

SugarCube (`src/markup/scripting.js` at ba17b12, `desugarTemplate`) reads a whole template literal as one token. It leaves the template text alone and desugars only the code inside each `${…}`, recursively. Our desugarer runs one regex over the whole expression, skipping only quoted strings. What that breaks today:

- A quote in template text starts a false string. In `` <<set $m to `it's ${$x to 1}` + 'a'>> `` the text from `'s` to `'a` reads as a single-quoted string, so the `${…}` code isn't desugared. The result is "Unexpected token 'to'" and a second `$x` reference at the same position.
- A backtick counts as a bareword character, so a word operator after a closing backtick isn't desugared. `` <<set $m to `a`is $z>> `` gives "Unexpected token 'is'" and a bogus `is` reference.
- Template text is desugared (`` `costs $x` `` becomes `` `costs Xx` ``). There's no visible symptom since the JavaScript tokenizer sees it as text, but it doesn't match SugarCube.

Suggested approach: have the desugarer scan the expression into code runs, quoted strings, and template literals, and apply the sigil and word-operator regexes to each code run on its own. A run boundary then ends a bareword naturally, which fixes the backtick case. Code inside `${…}` is a code run (scanned recursively for nested strings, templates, and braces) that keeps its absolute offsets, so the position mapping and sigil restoration shouldn't need to change. Since `isTwineScriptExpression` and semantic tokens both go through the desugarer, they pick up the fix.

**Acceptance:**

- [x] `` <<set $m to `it's ${$x to 1}` + 'a'>> `` has no error and exactly one `$x` reference, at the right position.
- [x] `` <<set $m to `a`is $z>> `` and `` <<set $m to `a ${$x} b`is 1>> `` have no errors, and `is` isn't a reference.
- [x] Template text isn't desugared: desugaring `` $msg to `costs $x` `` leaves `` `costs $x` `` unchanged.
- [x] Nested templates work: `` `a ${`b ${$y is 1}`}` `` desugars the `$y` and the `is`, and references `$y`.
- [x] Braces and strings inside `${…}` don't end it early: `` `${ {a: '}'}.a } ${$x}` `` references `$x`.
- [x] An unterminated template literal or `${` doesn't throw.
- [x] `isTwineScriptExpression` agrees with the cases above.
- [x] Reference, semantic-token, and error positions inside `${…}` map back to the sugared text.
- [x] Existing desugar behaviour is unchanged outside template literals, including quote-adjacent cases like `"a"is $x`, and `getVar`/`setVar` template keys still index their variables.
- [x] `npm test` is green.

## Comments

- 2026-12-02: Done. `desugar` in `sc2-twinescript.ts` now ports SugarCube's lexer (`desugarRE`, `desugarTemplate` and `templateGroupParseRE` in `src/markup/scripting.js` at ba17b12, checked against the local checkout). It records where the sugar is in the original text instead of rewriting it, so the position mapping and sigil restoration didn't change. Following SugarCube:
  - A template literal ends at its first unescaped backtick, so SugarCube doesn't handle nested template literals (its source says so). The ticket's nested example still desugars the `$y` and the `is`, since the inner part reads as code, but text in a nested literal is desugared too: `` `a ${`costs $x`}` `` becomes `` `a ${`costs Xx`}` ``.
  - An unterminated template literal's backtick is part of a bareword, and lexing carries on: `` $x to `a $y `` desugars `$y`, and `` `$y `` isn't a variable.
  - A quote with no closing quote is skipped, so `$x.match(/'/) and $y` and `/* it's */ $x is 1` desugar as before.
  - Every `${` starts a group, even an escaped `` \${ ``, and a group with no closing brace is skipped.
  - Regex literals and comments aren't tokens, so a `}` in a regex inside `${…}` ends the group early, as it does in SugarCube.
  - `''` is a string, as it is in SugarCube (the old regex needed at least one character).

  One approximation: after desugaring a group, SugarCube resumes its `${` search at the group's start plus the desugared group's change in length, which depends on SugarCube's own replacements (`$` becomes `State.variables.`). We resume at the group's start. That only matters for a `${` inside a group's code or strings. The `getVar`/`setVar` template key case is covered by the existing test in `sugarcube-script-symbols.test.ts`.
