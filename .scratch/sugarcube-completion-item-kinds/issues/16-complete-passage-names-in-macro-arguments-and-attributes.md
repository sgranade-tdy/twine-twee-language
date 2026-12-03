# 16: Complete passage names in macro arguments and attributes

**What to build:** passage names complete wherever SugarCube takes one outside `[[...]]`: macro arguments whose parameter type is `passage` (`<<goto>>`, `<<include>>`, `<<link>>` and `<<button>>`'s second argument, `<<actions>>`, `<<choice>>`, ...), `data-passage` attributes, and the link part of image markup. Today only link markup gets passage names (`<<goto [[Ne|` works). Chapbook already completes passage names in insert arguments (`generatePassageCompletions` in `chapbook-completions.ts`).

Reproduce through the server's `generateCompletions` (`server/src/completions.ts`), SugarCube 2.37.3, in a project with a passage named `Next` (`|` is the cursor):

| Typed | Today | Expected |
| --- | --- | --- |
| `<<goto "Ne\|` | nothing | `Next` |
| `<<goto "\|` | 39 API names | every passage name |
| `<<include "Ne\|` | nothing | `Next` |
| `<<link "go" "Ne\|` | nothing | `Next` |
| `<<button "go" "Ne\|` | nothing | `Next` |
| `<<link "Ne\|` | nothing | nothing: the first argument is link text |
| `<a data-passage="Ne\|` | nothing | `Next` |
| `[img[x.png][Ne\|` | nothing | `Next` |
| `<<goto Ne\|` (bareword) | nothing | `Next` |

Use the macro's parsed parameter types (`MacroInfo.arguments`, `sc2/t3lt-parameters.ts`) to decide which argument takes a passage, so T3LT custom macros with `passage` parameters work too. Looking up the parameter type is this ticket's job (moved here from ticket 24). The classifier's `argument` site (`sugarcube-completion-context.ts`) gives the macro's `MacroInfo`, the `argumentIndex` and the `earlierArguments` tokens. The type at an index depends on which variant the earlier arguments match: `<<link "go" "Ne|` is `text |+ passage`, so match the earlier arguments against `MacroInfo.parsedArguments` (`Parameters.validate`) before reading the type. The edit replaces the text inside the quotes. A name with a quote in it needs escaping, or the other quote type.

**Blocked by:** 24 (Build a completion context classifier), done, and 07 (Respect strings and comments in macro arguments). 07 stops API completions inside strings, and this ticket puts passage names there.

**Status:** done

- [x] Each row of the table above has a test
- [x] A T3LT custom macro with a `passage` parameter completes passage names
- [x] A passage name containing `"` is escaped in a double-quoted argument

## T3LT changes

- `sc2/t3lt-parameters.ts`: `macroArgumentTokenToT3LTArg` is split in two. The new `argumentTokenToT3LTArg` converts a token using only the document and a markup parser that defaults to the side-effect-free `parseSquareBracketedMarkup`. `macroArgumentTokenToT3LTArg` now calls it with `parseSugarCubeTwineLink`, so parsing still captures references and semantic tokens. Why: completions need each earlier argument's T3LT type to choose a parameter variant, and they have no `ParsingState`. Behavior is unchanged. This function converts this repo's SugarCube lexer tokens and has no counterpart in T3LT's `arguments.ts`, so there is nothing to send upstream. Example: completing at `<<link "go" "Ne|` converts `"go"` with no parsing state.

## Comments

Done. The classifier's `argument` site now carries `currentArgument`, the token the position is in. To find the parameter type, completions convert the earlier arguments to T3LT args, add a string stand-in for the current one, and read the type that `parsedArguments.validate` assigns to its index. A `passage` type gets passage names:

- In a string: the edit replaces the text up to the closing quote, escaping that quote and backslashes.
- In a bareword: offered unless it starts with a sigil or has a `.`, so `<<goto $x|` still offers variables. A name that isn't a plain word, or is a word SugarCube reads as a keyword or number (`true`, `Infinity`), is inserted as a double-quoted string.
- In `data-passage` values: the quote is escaped as `&quot;` or `&#39;`.
- In image markup's link, in markup or a macro argument (`<<link [img[x.png][Ne|`): the edit runs to the next `]`.

Known limits:

- `<<actions [[A]] "Ne|` gets nothing, because its T3LT format (`passage &+ ...passage`, `link &+ ...link`) doesn't allow link markup and passage names to be mixed.
- The `data-passage` check reads from the last `<`, so an earlier attribute value containing `>` (`<a title="x>y" data-passage="Ne|`) hides it.

Ticket 07's `<<goto 'Sa|` row moved to `<<print 'Sa|`, since `<<goto` now offers passage names there.

Tests: the table rows are in the server's `completions.test.ts`, in one table with ticket 07's API rows. Rows that only repeat another row's code path are dropped: `<<include "Ne|` (the same first-argument `passage` as `<<goto`), `<<button "go" "Ne|` (the same format as `<<link`), `<<link "go" "Ne|` (covered by `<<link "go" "|">><</link>>`) and the unclosed `<<goto "|` (covered by `<<goto "Ne|`). The custom macro, escaping and edit range tests are in `sugarcube-completions.test.ts`.
