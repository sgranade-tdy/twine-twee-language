# TwineScript desugaring ignores template literals

**Status:** ready-for-agent
**Category:** bug

Split out of `../sugarcube-sigil-lexer-desugar-mismatch/spec.md` (2026-12-02).

Our TwineScript desugarer (`sugarcube/sc2/sc2-twinescript.ts`) skips quoted strings but doesn't treat backticks specially. SugarCube (`src/markup/scripting.js` at ba17b12, `desugarTemplate`) leaves a template literal's text alone and desugars only the code inside each `${…}`, recursively. Ours differs in three ways:

- A quote in template text starts a false string. In `` <<set $m to `it's ${$x to 1}` + 'a'>> `` the text from `'s` to `'a` reads as a single-quoted string, so the `${…}` code isn't desugared. The result is "Unexpected token 'to'" and a second `$x` reference at the same position.
- A word operator right after a closing backtick isn't desugared (see `## Comments`). `` <<set $m to `a`is $z>> `` gives "Unexpected token 'is'" and a bogus `is` reference.
- Sigils and word operators in template text are desugared (`` `costs $x` `` becomes `` `costs Xx` ``). This has no visible symptom: the JavaScript tokenizer reads it as template text, so no `$x` reference is indexed.

Code inside `${…}` without a stray quote already desugars correctly, and so do `getVar`/`setVar` template keys.

## Open questions

- How should the desugarer skip template text while still desugaring `${…}` groups, including nested template literals and braces inside them?
- Does the position mapping (and sigil restoration) need changes for code inside `${…}`?
- Do any other passes (semantic tokens, `isTwineScriptExpression`) see template text as code today?

## Comments

- 2026-12-02: Also a template literal's boundaries, not just its contents. Since ticket 03 (sigils) and ticket 04 (word operators) of `../sugarcube-sigil-lexer-desugar-mismatch/`, sugar is replaced only where the neighboring characters aren't bareword characters (`barewordChar` in `sc2-twinescript.ts`), and a backtick counts as one. SugarCube reads a whole template literal as its own token, so the bareword after or before it is desugared. So ours leaves the `is` in `` `a`is $x `` alone where SugarCube desugars it, and the same goes for a sigil right after a closing backtick (`` `a`+$x `` is fine, `` `a`$x `` isn't valid code anyway). Before ticket 04 the word-operator branch used `\b` and did desugar `` `a`is ``. A fix that reads template literals as tokens should cover these cases.
- 2026-12-02: Corrected the description. The original said `` `costs $x` `` indexes `$x`, but it doesn't; the visible symptoms are the stray quote and the backtick boundary. Broken into one ticket, `issues/01-template-literals-as-tokens.md`.
