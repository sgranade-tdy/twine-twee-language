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

**Status:** done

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
