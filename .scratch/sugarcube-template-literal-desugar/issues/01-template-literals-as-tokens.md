# 01: Read template literals as tokens when desugaring TwineScript

**Type:** task
**Status:** ready-for-agent
**Blocked by:** None (can start immediately)

**What to build:** Template literals in TwineScript (`<<set>>`, `<<run>>`, `<<if>>` and other macro expressions) desugar the way SugarCube's do, so a quote or word operator near a template literal no longer produces false parse errors or duplicate references. See `../spec.md` and its `## Comments`.

SugarCube (`src/markup/scripting.js` at ba17b12, `desugarTemplate`) reads a whole template literal as one token. It leaves the template text alone and desugars only the code inside each `${…}`, recursively. Our desugarer runs one regex over the whole expression, skipping only quoted strings. What that breaks today:

- A quote in template text starts a false string. In `` <<set $m to `it's ${$x to 1}` + 'a'>> `` the text from `'s` to `'a` reads as a single-quoted string, so the `${…}` code isn't desugared. The result is "Unexpected token 'to'" and a second `$x` reference at the same position.
- A backtick counts as a bareword character, so a word operator after a closing backtick isn't desugared. `` <<set $m to `a`is $z>> `` gives "Unexpected token 'is'" and a bogus `is` reference.
- Template text is desugared (`` `costs $x` `` becomes `` `costs Xx` ``). There's no visible symptom since the JavaScript tokenizer sees it as text, but it doesn't match SugarCube.

Suggested approach: have the desugarer scan the expression into code runs, quoted strings, and template literals, and apply the sigil and word-operator regexes to each code run on its own. A run boundary then ends a bareword naturally, which fixes the backtick case. Code inside `${…}` is a code run (scanned recursively for nested strings, templates, and braces) that keeps its absolute offsets, so the position mapping and sigil restoration shouldn't need to change. Since `isTwineScriptExpression` and semantic tokens both go through the desugarer, they pick up the fix.

**Acceptance:**

- [ ] `` <<set $m to `it's ${$x to 1}` + 'a'>> `` has no error and exactly one `$x` reference, at the right position.
- [ ] `` <<set $m to `a`is $z>> `` and `` <<set $m to `a ${$x} b`is 1>> `` have no errors, and `is` isn't a reference.
- [ ] Template text isn't desugared: desugaring `` $msg to `costs $x` `` leaves `` `costs $x` `` unchanged.
- [ ] Nested templates work: `` `a ${`b ${$y is 1}`}` `` desugars the `$y` and the `is`, and references `$y`.
- [ ] Braces and strings inside `${…}` don't end it early: `` `${ {a: '}'}.a } ${$x}` `` references `$x`.
- [ ] An unterminated template literal or `${` doesn't throw.
- [ ] `isTwineScriptExpression` agrees with the cases above.
- [ ] Reference, semantic-token, and error positions inside `${…}` map back to the sugared text.
- [ ] Existing desugar behaviour is unchanged outside template literals, including quote-adjacent cases like `"a"is $x`, and `getVar`/`setVar` template keys still index their variables.
- [ ] `npm test` is green.
