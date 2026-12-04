# 17: Complete keywords in macro arguments and TwineScript

**What to build:** keyword completions where SugarCube expects a keyword:

- **Macro keyword arguments.** Several built-in macros take literal keywords, listed as quoted literals in their parameter definitions: `transition`/`t8n` (`<<timed>>`, `<<include>>`, `<<replace>>`, ...), `once`, `autofocus`, `autoselect`, `autocheck`/`checked`, `selected`, `container`, `element`/`tag` and more.
- **TwineScript operators.** `to`, `eq`, `neq`, `is`, `isnot`, `gt`, `gte`, `lt`, `lte`, `and`, `or`, `not`, `def` and `ndef` are TwineScript's own words. An author typing `<<set $x t` wants `to`.

Today both places offer API names, or nothing.

Reproduce in a passage, SugarCube 2.37.3 (`|` is the cursor):

| Typed | Today | Expected |
| --- | --- | --- |
| `<<timed 2s t\|` | `tags`, `temporary`, `time`, `triggerEvent`, `turns` | `t8n`, `transition` first, then the API names |
| `<<type 40ms \|` | 39 API names | the `<<type>>` keywords (`start`, `class`, `element`, `id`, `keep`, `none`, `skipkey`), then the API names |
| `<<set $gold t\|` | `tags`, `temporary`, `time`, `triggerEvent`, `turns` | `to` first, then the API names |
| `<<if $gold g\|` | nothing | `gt`, `gte` |
| `<<set $gold \|` | 39 API names | the TwineScript operators first |

Take the macro keywords from the parsed parameter definitions (`sc2/t3lt-parameters.ts`), so T3LT custom macros with literal parameters work too. Some built-ins have no parameter definitions: `<<type>>` declares `arguments: true` (`macros/display.ts`), and its keywords are only in its `syntax` string. Give it parameter definitions, or leave it out and say so here. Offer a macro keyword only at an argument position where the parameters allow it. Operators belong after a complete operand, not at the start of an expression. Use `CompletionItemKind.Keyword` and a `sortText` that puts keywords ahead of API names.

**Blocked by:** 24 (Build a completion context classifier), which supplies the argument's position and parameter type, and 07 (Respect strings and comments in macro arguments)

**Status:** ready-for-agent (first pass done in 8065f5d; the follow-up work below remains)

- [x] Each row of the table above has a test
- [x] A keyword isn't offered at an argument position that doesn't take it
- [x] A T3LT custom macro's literal parameters are offered

## T3LT changes

- `sc2/t3lt-parameters.ts`: new `Parameters.literalsAfter(args)` returns the literals any variant accepts as the argument after `args`. It's backed by new module functions `reachableArgIndexes`, `argMatchesLiteral` and `argMatchesType`. Why: completions need the literals allowed at a position, and `Parameters.validate` can't give them. Its crawl takes only the first branch of an `|` that succeeds, so `'a' | text` hides later literals, and when an `|`'s left side fails it copies that side's format types over the right side's. `reachableArgIndexes` follows every branch instead. `argMatchesLiteral` repeats the literal checks in `Variant.validate`'s crawl, which is unchanged. Nothing in T3LT corresponds to completing a literal, so this is new code, not a fix to send upstream. Example: `text |+ 'transition'|'t8n'` with the earlier argument `2s` gives `transition` and `t8n`.

## Comments

Done.

- **Macro keywords** come from `Parameters.literalsAfter`, given the earlier arguments converted to T3LT args. They're offered when the argument being typed is a bareword, or the text of a string (`<<timed 2s "t|`), and that text is the whole word at the cursor.
- **`<<type>>`** now has parameter definitions: `text &+ ...(('class' &+ text) | ('element' &+ text) | ('id' &+ text) | 'keep' | 'none' | ('skipkey' &+ text) | ('start' &+ text))`. SugarCube's handler reads options in any order and allows repeats. `skipkey` isn't gated to the SugarCube version that added it. The validator doesn't report extra arguments for any macro, so `<<type 40ms bogus>>` still gets no diagnostic.
- **TwineScript operators** are offered in macros whose arguments are a TwineScript expression. A new `MacroInfo.twineScriptArguments` flag marks them: `<<set>>`, `<<run>>`, `<<if>>`, `<<elseif>>`, `<<switch>>`, `<<for>>`, `<<print>>`, `<<=>>` and `<<->>`. Binary operators (`to`, `eq`, ... `or`) come after whitespace that follows an operand: a word that isn't an operator or a JS operator keyword like `typeof`, or a closing `)`, `]`, `}` or quote. `not`, `def` and `ndef` are unary, so they're offered where an operand goes: the start of the expression, or after an operator, an opening bracket or `<<for>>`'s `range`. This reads "operators belong after a complete operand" as applying to the binary operators, since a unary operator comes before its operand.
- Keywords have `CompletionItemKind.Keyword` and a `sortText` of `0` plus the label. When keywords are in the list, every other item's `sortText` gets a `1` prefix. If the other items replace a different range (a passage name in a string), each keyword carries its own edit.

Known limits:

- The operand check reads the macro's text before the cursor, not a TwineScript parse. A postfix `++` or `--` before the cursor reads as an operator, so `<<set $x++ |` offers the unary operators instead of the binary ones. A trailing comment does the same: `<<if $x /* c */ |` offers `not`, `def` and `ndef`.
- Other built-ins with `arguments: true` still have no parameter definitions, so their keywords aren't offered: `<<audio>>`, `<<masteraudio>>` and `<<playlist>>` (`play`, `pause`, `fadein`, `loop`, `volume`, ...) and `<<track>>` (`own`).
- The ticket's list of macros taking `transition`/`t8n` names `<<include>>`, but SugarCube's `<<include>>` takes an element name there, not a transition. Its definition (`passage|linkNoSetter |+ text`) has no literals, so nothing is offered.
- Operators aren't offered in other macros' backtick or parenthesized expressions.

Tests: the ticket's rows and the positions that don't take a keyword are one table in the server's `completions.test.ts`. The T3LT custom macro rows are in `sugarcube-completions.test.ts`, and `sugarcube-parser.test.ts` checks that valid `<<type>>` options raise no error.

## Follow-up work

Decided in a design review after 8065f5d. Do it as two commits: the `|` overwrite bug first, since it stands alone, then one commit for the rest. Update this ticket's Comments when done, including the known limits this work fixes.

### 1. Before-operand operators depend on position

`not`, `def` and `ndef` produce booleans, so whether they help depends on where the cursor is in the expression, not on which macro it's in.

- [ ] At the start of a setter macro's expression (`<<set |`, `<<run |`), offer no before-operand operators. The author is typing an assignment target there, and `<<set not $x>>` means nothing.
- [ ] In a setter macro, a `,` or `;` outside brackets starts a new assignment (`<<set $a to 1, $b to 2>>`), so it counts as a start too. A `,` inside brackets (`setup.f($a, |`) is a value position.
- [ ] Offer all three everywhere else an operand goes: after `to` or any other operator, and at the start of `<<if>>`, `<<elseif>>`, `<<for>>`, `<<print>>`, `<<=>>`, `<<->>` and `<<switch>>`. At `<<for |`, the 3-part form (which starts with an assignment) and the condition-only form look the same, and the condition-only form wants `not`.
- [ ] Keep them sorted ahead of other completions.

### 2. Operand check from acorn tokens

Replace the regexes in `twineScriptOperatorsAt` (`sugarcube-completions.ts`). Reuse existing code rather than calling acorn directly:

- [ ] Move `tokenize` from `server/src/acorn-errors/parse-failure.ts` to `server/src/js-parser.ts`, export it, and import it in `parse-failure.ts`. It uses `ParseEcmaVersion`, and on a lexing fault it returns the tokens up to the fault.
- [ ] Have it return `{ tokens, complete }`, where `complete` is false if a lexing fault stopped it. `parse-failure.ts` ignores the flag. The flag is needed because a partial token list looks the same as one that ends before a trailing comment.
- [ ] Run the macro's text up to the path through the existing `desugar()` (`sc2/sc2-twinescript.ts`), so `and` becomes `&&` and `to` becomes `=`, then tokenize it. If the last token's `type.beforeExpr` is true, an operand goes next, so offer the before-operand operators. Otherwise, after whitespace, offer the binary operators.
- [ ] Get bracket depth for item 1 from the `(`, `[` and `{` tokens and their closers (`${` in a template counts too).
- [ ] Keep `range` (`<<for>>`'s range form) as a special word, because acorn reads it as a name. Drop `of`, which no SugarCube macro uses. Remove the other JS keywords from `operandPrecedingWords`, since acorn's `beforeExpr` already handles them.
- [ ] If `complete` is false, offer no operators. API names and variables still appear.
- [ ] Add rows to the keyword table in the server's `completions.test.ts` (not a new describe block):
  - a trailing comment: `<<if $x /* c */ |` gets the binary operators
  - postfix `++`: `<<set $x++ |` gets the binary operators
  - a string containing an operator word: `<<if $x is "and" |` gets the binary operators
  - a top-level `,` in `<<set>>`: `<<set $a to 1, |` gets none
  - a `,` inside brackets: `<<set $a to setup.f($b, |` gets the before-operand operators
  - the start of `<<set>>`: `<<set |` gets none
  - `range`: `<<for _v range |` gets the before-operand operators (this row already exists)

The review found that the current text check offers the before-operand operators after `<<if $x /* c */ |` and `<<set $x++ |`. Authors don't see a diagnostic when the check is wrong, only the wrong keywords or none.

### 3. Share the match helpers with `validate` (T3LT code)

Keep `reachableArgIndexes`. `Parameters.validate` answers how well arguments match, keeping only the best-ranked variant and the first `|` branch that succeeds, so it can't list what could come next. For example, it never reports a literal after a type in an `|` (`text | 'fast'`).

- [ ] Change the literal and type branches of `Variant.validate`'s crawl (`sc2/t3lt-parameters.ts`) to call `argMatchesLiteral` and `argMatchesType`, keeping their error messages. Behavior doesn't change. Record it under this ticket's `## T3LT changes`, and name it in the commit message.
- [ ] Separate commit, on a new ticket in this lane: in the crawl's `FormatKind.Or` branch, when the left side fails and the right succeeds, `Object.assign(infoRight.argFormatTypes, infoLeft.argFormatTypes)` copies the failed left side's format types over the right's. With `number | 'auto'` and the argument `auto`, the argument should come out as the literal match but probably comes out as `number`. That feeds the parser's semantic tokens and its `"text"` handling. Write a failing test first. If the bug is real and authors would see it, swap the assignment order and record it on the new ticket under `## T3LT changes` with that example, so it can go upstream. If it isn't, drop it and say so here.

### 4. One field for TwineScript arguments

`twineScriptArguments: true` duplicates `parseArgs: parseArgsAsTwineScript`. Replace both with one declarative field:

- [ ] `twineScriptArguments?: "expression" | "setter"` in `MacroInfo` (`macros/types.ts`):
  - `"setter"` for `<<set>>` and `<<run>>` (today they pass `isSetterContext: true` through a wrapper).
  - `"expression"` for `<<if>>`, `<<elseif>>`, `<<switch>>`, `<<for>>`, `<<print>>`, `<<=>>` and `<<->>`.
  - `<<unset>>` stays out, since it takes `...var`, not an expression.
- [ ] Before refactoring, confirm the parser tests cover argument parsing (references, semantic tokens) for `<<set>>` and `<<if>>`.
- [ ] In `sugarcube-parser.ts`, call `parseArgsAsTwineScript` for a macro that has the field and no `parseArgs`, passing `isSetterContext` when the value is `"setter"`. Remove the nine `parseArgs` lines and the two wrappers. `<<for>>` keeps its custom `parseArgs` and has the field only for completions.
- [ ] Add a step for the field to the parsing-order comment in `macros/types.ts`.
- [ ] Completions read `"setter"` for item 1.
