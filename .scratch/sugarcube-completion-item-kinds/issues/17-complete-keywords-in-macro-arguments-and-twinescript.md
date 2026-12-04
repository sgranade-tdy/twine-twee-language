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

**Status:** ready-for-agent (first pass done in ef060f5 and the follow-up's main commit after it; the `Or` fix in ticket 30 remains)

- [x] Each row of the table above has a test
- [x] A keyword isn't offered at an argument position that doesn't take it
- [x] A T3LT custom macro's literal parameters are offered

## T3LT changes

- `sc2/t3lt-parameters.ts`: new `Parameters.literalsAfter(args)` returns the literals any variant accepts as the argument after `args`. It's backed by new module functions `reachableArgIndexes`, `argMatchesLiteral` and `argMatchesType`. Why: completions need the literals allowed at a position, and `Parameters.validate` can't give them. Its crawl takes only the first branch of an `|` that succeeds, so `'a' | text` hides later literals, and when an `|`'s left side fails it copies that side's format types over the right side's. `reachableArgIndexes` follows every branch instead. `argMatchesLiteral` repeated the literal checks in `Variant.validate`'s crawl, which this change left alone (the next entry shares them). Nothing in T3LT corresponds to completing a literal, so this is new code, not a fix to send upstream. Example: `text |+ 'transition'|'t8n'` with the earlier argument `2s` gives `transition` and `t8n`.
- `sc2/t3lt-parameters.ts`: the literal and type branches of `Variant.validate`'s crawl now call `argMatchesLiteral` and a new `checkArgType`, which `argMatchesType` is built on. `checkArgType` returns the type's message and whether it's an error, so the crawl keeps its error and warning messages. Why: completions and validation should match arguments the same way, and before this the literal checks were written twice. Behavior doesn't change. T3LT's own TODO about float literals moved with the number check into `argMatchesLiteral`. This is a refactor of SRG-added code paths, not a fix to send upstream.

## Comments

Done.

- **Macro keywords** come from `Parameters.literalsAfter`, given the earlier arguments converted to T3LT args. They're offered when the argument being typed is a bareword, or the text of a string (`<<timed 2s "t|`), and that text is the whole word at the cursor.
- **`<<type>>`** now has parameter definitions: `text &+ ...(('class' &+ text) | ('element' &+ text) | ('id' &+ text) | 'keep' | 'none' | ('skipkey' &+ text) | ('start' &+ text))`. SugarCube's handler reads options in any order and allows repeats. `skipkey` isn't gated to the SugarCube version that added it. The validator doesn't report extra arguments for any macro, so `<<type 40ms bogus>>` still gets no diagnostic.
- **TwineScript operators** are offered in macros whose arguments are a TwineScript expression. `MacroInfo.twineScriptArguments` marks them: `"setter"` for `<<set>>` and `<<run>>`, and `"expression"` for `<<if>>`, `<<elseif>>`, `<<switch>>`, `<<for>>`, `<<print>>`, `<<=>>` and `<<->>`. The same field tells the parser to parse the arguments as TwineScript, with assignments as writes for `"setter"`, unless the macro has its own `parseArgs` (only `<<for>>` does).
- **Where operators go** comes from acorn tokens. The macro's text up to the word being typed goes through `desugar()`, so `to` reads as `=`, then `tokenize()`. If the last token can come before an expression (acorn's `beforeExpr`), an operand goes next, so `not`, `def` and `ndef` are offered. Otherwise, if whitespace or a comment follows the last token, the binary operators are offered (`to`, `eq`, ... `or`). Acorn reads `range` as a name, so in `<<for>>` it counts as coming before an operand. A `++` or `--` with no operand before it is prefix, so an operand goes after it too. If a lexing fault stops the tokenizer, no operators are offered.
- **Setter assignments.** At the start of `<<set>>` or `<<run>>`, and after a `,` or `;` outside brackets, the author types an assignment target, so no operators are offered there. Bracket depth counts `(`, `[`, `{` and a template's `${` against their closers. A `,` inside brackets (`setup.f($a, |`) is a value position and gets the unary operators. At the start of `<<for>>` the unary operators are offered, since its condition-only form starts with a value.
- **`tokenize`** moved from `acorn-errors/parse-failure.ts` to a new `server/src/js-tokenize.ts`, not `js-parser.ts` as the follow-up planned: `js-parser.ts` imports `acorn-errors`, so importing back from it is a cycle that the `import-x/no-cycle` lint rule rejects. It returns `{ tokens, complete }`, and its `LexedToken` type declares the `value` and `type.beforeExpr` fields acorn sets but leaves out of its types.
- Keywords have `CompletionItemKind.Keyword` and a `sortText` of `0` plus the label. When keywords are in the list, every other item's `sortText` gets a `1` prefix. If the other items replace a different range (a passage name in a string), each keyword carries its own edit.

Known limits:

- Fixed by the follow-up: the first pass read the macro's text with regexes, so a postfix `++` (`<<set $x++ |`) or a trailing comment (`<<if $x /* c */ |`) got the unary operators instead of the binary ones, and an operator word in a string could confuse it.
- Other built-ins with `arguments: true` still have no parameter definitions, so their keywords aren't offered: `<<audio>>`, `<<masteraudio>>` and `<<playlist>>` (`play`, `pause`, `fadein`, `loop`, `volume`, ...) and `<<track>>` (`own`).
- The ticket's list of macros taking `transition`/`t8n` names `<<include>>`, but SugarCube's `<<include>>` takes an element name there, not a transition. Its definition (`passage|linkNoSetter |+ text`) has no literals, so nothing is offered.
- Operators aren't offered in other macros' backtick or parenthesized expressions.

Tests: the ticket's rows, the follow-up's operator rows and the positions that don't take a keyword are one table in the server's `completions.test.ts`. The T3LT custom macro rows are in `sugarcube-completions.test.ts`. `sugarcube-parser.test.ts` checks that valid `<<type>>` options raise no error, and has a table pinning that each `twineScriptArguments` macro parses its arguments as TwineScript, with assignments as writes only in `<<set>>` and `<<run>>`. `js-tokenize.test.ts` covers the `complete` flag.

## Follow-up work

Decided in a design review after ef060f5 (`8065f5d` before the rebase onto lanes D and F). Done as two commits: items 1, 2 and 4 and the first half of item 3 together, since 1 needs 2's bracket depth and 4's `"setter"`, then the `Or` overwrite fix on ticket 30. Update this ticket's Comments when done, including the known limits this work fixes.

### 1. Before-operand operators depend on position

`not`, `def` and `ndef` produce booleans, so whether they help depends on where the cursor is in the expression, not on which macro it's in.

- [x] At the start of a setter macro's expression (`<<set |`, `<<run |`), offer no before-operand operators. The author is typing an assignment target there, and `<<set not $x>>` means nothing.
- [x] In a setter macro, a `,` or `;` outside brackets starts a new assignment (`<<set $a to 1, $b to 2>>`), so it counts as a start too. A `,` inside brackets (`setup.f($a, |`) is a value position.
- [x] Offer all three everywhere else an operand goes: after `to` or any other operator, and at the start of `<<if>>`, `<<elseif>>`, `<<for>>`, `<<print>>`, `<<=>>`, `<<->>` and `<<switch>>`. At `<<for |`, the 3-part form (which starts with an assignment) and the condition-only form look the same, and the condition-only form wants `not`.
- [x] Keep them sorted ahead of other completions.

### 2. Operand check from acorn tokens

Replace the regexes in `twineScriptOperatorsAt` (`sugarcube-completions.ts`). Reuse existing code rather than calling acorn directly:

- [x] Move `tokenize` from `server/src/acorn-errors/parse-failure.ts` to `server/src/js-parser.ts`, export it, and import it in `parse-failure.ts`. (Done in `server/src/js-tokenize.ts` instead, to avoid an import cycle; see Comments.) It uses `ParseEcmaVersion`, and on a lexing fault it returns the tokens up to the fault.
- [x] Have it return `{ tokens, complete }`, where `complete` is false if a lexing fault stopped it. `parse-failure.ts` ignores the flag. The flag is needed because a partial token list looks the same as one that ends before a trailing comment.
- [x] Run the macro's text up to the path through the existing `desugar()` (`sc2/sc2-twinescript.ts`), so `and` becomes `&&` and `to` becomes `=`, then tokenize it. If the last token's `type.beforeExpr` is true, an operand goes next, so offer the before-operand operators. Otherwise, after whitespace, offer the binary operators.
- [x] Get bracket depth for item 1 from the `(`, `[` and `{` tokens and their closers (`${` in a template counts too).
- [x] Keep `range` (`<<for>>`'s range form) as a special word, because acorn reads it as a name. Drop `of`, which no SugarCube macro uses. Remove the other JS keywords from `operandPrecedingWords`, since acorn's `beforeExpr` already handles them.
- [x] If `complete` is false, offer no operators. API names and variables still appear.
- [x] Add rows to the keyword table in the server's `completions.test.ts` (not a new describe block):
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

- [x] Change the literal and type branches of `Variant.validate`'s crawl (`sc2/t3lt-parameters.ts`) to call `argMatchesLiteral` and `argMatchesType`, keeping their error messages. Behavior doesn't change. Record it under this ticket's `## T3LT changes`, and name it in the commit message.
- [ ] Separate commit, on a new ticket in this lane: in the crawl's `FormatKind.Or` branch, when the left side fails and the right succeeds, `Object.assign(infoRight.argFormatTypes, infoLeft.argFormatTypes)` copies the failed left side's format types over the right's. With `number | 'auto'` and the argument `auto`, the argument should come out as the literal match but probably comes out as `number`. That feeds the parser's semantic tokens and its `"text"` handling. Write a failing test first. If the bug is real and authors would see it, swap the assignment order and record it on the new ticket under `## T3LT changes` with that example, so it can go upstream. If it isn't, drop it and say so here.

### 4. One field for TwineScript arguments

`twineScriptArguments: true` duplicates `parseArgs: parseArgsAsTwineScript`. Replace both with one declarative field:

- [x] `twineScriptArguments?: "expression" | "setter"` in `MacroInfo` (`macros/types.ts`):
  - `"setter"` for `<<set>>` and `<<run>>` (today they pass `isSetterContext: true` through a wrapper).
  - `"expression"` for `<<if>>`, `<<elseif>>`, `<<switch>>`, `<<for>>`, `<<print>>`, `<<=>>` and `<<->>`.
  - `<<unset>>` stays out, since it takes `...var`, not an expression.
- [x] Before refactoring, confirm the parser tests cover argument parsing (references, semantic tokens) for `<<set>>` and `<<if>>`. (`<<if>>`, `<<elseif>>`, `<<switch>>`, `<<=>>` and `<<->>` had none, so a table in `sugarcube-parser.test.ts` now covers all eight macros.)
- [x] In `sugarcube-parser.ts`, call `parseArgsAsTwineScript` for a macro that has the field and no `parseArgs`, passing `isSetterContext` when the value is `"setter"`. Remove the nine `parseArgs` lines and the two wrappers. `<<for>>` keeps its custom `parseArgs` and has the field only for completions.
- [x] Add a step for the field to the parsing-order comment in `macros/types.ts`.
- [x] Completions read `"setter"` for item 1.
