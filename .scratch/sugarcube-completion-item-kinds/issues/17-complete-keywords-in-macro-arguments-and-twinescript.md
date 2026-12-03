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

**Status:** ready-for-agent

- [ ] Each row of the table above has a test
- [ ] A keyword isn't offered at an argument position that doesn't take it
- [ ] A T3LT custom macro's literal parameters are offered
