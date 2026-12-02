# 01: Name naked variables consistently

**Type:** task
**Status:** done
**Blocked by:** None (can start immediately)

**What to build:** A vocabulary cleanup with no behavior change, apart from one renamed diagnostic code and its message. See `../spec.md` and its `## Comments` for the decisions.

The code calls a sigiled variable in passage markup a "bare variable", but `GLOSSARY.md` reserves "bare" for unbound names and says to avoid "bare variable". SugarCube calls these naked variables (its markup parser is named `nakedVariable`). Use that term throughout.

- Add a **Naked variable** entry to `GLOSSARY.md`: a sigiled variable (`$x`, `_x`, with optional `.prop`, `[0]`, `["key"]`, `[$var]` accessors) written in passage markup, outside TwineScript, which SugarCube prints. Contrast it with TwineScript, where sigils follow different rules (`$$x` is the story variable `$x` in TwineScript, but `$$` is a literal-`$` escape in markup).
- Rename `variableWithSigil` in the T3LT-adapted patterns module to `nakedVariable`. Give it a doc comment saying it's for passage markup only, that it mirrors SugarCube's `nakedVariable` parser (`src/markup/parserlib.js` at ba17b12), and that TwineScript needs a different pattern (ticket 02 adds it). Update every reference, including the doc comment on `startIsVarRegexp` that names it.
- In the SugarCube passage-text parser, rename the regex and function that find naked variables in passage text (now `bareVariableRegex` and `parseBareVariables`), and the comments that say "bare variable", including the widget-variable comment in the SugarCube utilities.
- Rename the test names (about 38 across the SugarCube parser and TwineScript tests) that say "bare variable". Read each one first: rename it to "naked variable" only where it means markup. Where it means a sigiled TwineScript variable (for example the `isTwineScriptExpression` test "should return true for bare variables"), name it for what it tests.
- Rename the diagnostic code `unexpected-bare-variable` (`SugarCubeUnexpectedBareVariable`) to `unquoted-receiver` (`SugarCubeUnquotedReceiver`). It flags a receiver argument that isn't a quoted string. Change its message to: "Do you mean for this receiver's value to name the variable? If so, consider surrounding it with back-ticks: \`<the argument>\`". The config file hasn't shipped, so no deprecation path is needed. Regenerate the config schema with `npm run build-schema`.
- Leave "bare" where it means an unbound name or a bareword.

**Acceptance:**

- [x] `GLOSSARY.md` has a **Naked variable** entry.
- [x] No "bare variable" wording remains in the server, shared, or schema sources (case-insensitive search for `bare.?variable`), apart from uses that mean an unbound name.
- [x] `nakedVariable` has a doc comment naming its context and its SugarCube source.
- [x] The diagnostic code is `unquoted-receiver` in the shared codes, the server's diagnostic table, the parser, and the regenerated schema, with the new message. A test checks the code and message.
- [x] `npm test` is green with no test changed except names and the diagnostic code/message.
- [x] `## T3LT changes` below records the rename.

## T3LT changes

- `server/src/passage-text-parsers/sugarcube/sc2/sc2-patterns.ts`: renamed `variableWithSigil` to `nakedVariable` (and its uses in `forMacroRangeFormat`), with a doc comment saying it's for passage markup only and follows SugarCube's `nakedVariable` markup parser (`src/markup/parserlib.js` at ba17b12). Name and comment only; the pattern is unchanged, so there's no behavior to reproduce. Why: SugarCube calls a sigiled variable in markup a naked variable, and markup and TwineScript treat sigils differently (`$$x` prints `$x` in markup but is the story variable `$x` in TwineScript), so the name should say which context the pattern serves.

## Comments

- 2026-12-02: Done. 14 test names said "bare variable" (13 in the SugarCube parser tests, one in the TwineScript tests); "about 38" counted test-data matches too. The test-data identifiers `$bareVariable`, `$bare_variable` and `$bare_var` stay: "naked" is one character longer, so renaming them would shift expected ranges, which the no-test-changes rule forbids. They're the only `bare.?variable` matches left besides the glossary's _Avoid_ lines. The `nakedVariable` comment notes that `forMacroRangeFormat` and completions still use it until ticket 02 adds the TwineScript pattern.
- 2026-12-02: Revised the `unquoted-receiver` message after review. The ticket's wording asked only about the rare case (deliberately using a variable's value as the receiver name) and never mentioned quotes, the fix most authors need. It now leads with the common fix and keeps back-ticks as the opt-out: `Receivers take a variable's name as a quoted string, like "$x". If you mean for $x's value to be the variable's name, surround it with back-ticks: ` + "`$x`" + `. The diagnostic table's default message is now that first sentence. A reviewer's alternative ("Did you mean to pass the variable's name? If so, quote it with back-ticks") was rejected: back-ticks evaluate the argument, so they'd hide the warning without fixing the bug. An "add quotes" quick fix is split out to `../../sugarcube-receiver-quote-fix/spec.md`.
