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

**Status:** ready-for-agent

- [ ] Each row of the table above has a test
- [ ] A T3LT custom macro with a `passage` parameter completes passage names
- [ ] A passage name containing `"` is escaped in a double-quoted argument
