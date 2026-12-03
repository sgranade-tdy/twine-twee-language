# 07: Respect strings and comments in macro arguments

**What to build:** API completions in a macro skip string literals and comments, and a `>>` inside a string doesn't end the macro. Today the backward scan in `generateCompletions` (`sugarcube-completions.ts`) treats `"`, `'` and `/*` as any other non-identifier character, and looks for the macro's `<<` and `>>` with `lastIndexOf`, which can't see quotes.

That makes API completions pop up where they don't belong. `"` and `'` are completion trigger characters (`server.ts`), so typing the opening quote of a passage name pops up every top-level API.

Reproduce in a passage, SugarCube 2.37.3 (`|` is the cursor). The first rows go through the full server `generateCompletions` (`server/src/completions.ts`):

| Typed | Today | Expected |
| --- | --- | --- |
| `<<goto "\|">>` | 39 top-level APIs (`Config`, `Dialog`, ...) | no API completions |
| `<<link "go" "\|">><</link>>` | 39 top-level APIs | no API completions |
| `<<goto 'Sa\|` | `Save` | no API completions |
| `<<= /* Sa\|` | `Save` | no API completions |
| `<<= $x` / `// Sa\|` / `>>` (a multi-line macro) | `Save` | no API completions |
| `<<= ">>" + Sa\|>>` | nothing | `Save` |
| `` <<= `${Sa\| `` | `Save` | `Save` (template substitutions are expressions, so this one is right today) |

SugarCube's macro parser lexes quoted arguments, so `<<= ">>">>` prints `>>`. That's why the `">>"` row is a hole.

Passage-name completions inside `<<goto "` are a separate feature. This ticket only stops the API completions there.

**Blocked by:** 24 (Build a completion context classifier), which tells strings and comments apart from expressions

**Status:** ready-for-agent

- [ ] Each row of the table above has a test
- [ ] Completions after a closed string (`<<= "a" + Sa|`) still work
