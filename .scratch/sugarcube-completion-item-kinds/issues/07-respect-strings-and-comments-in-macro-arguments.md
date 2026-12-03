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
| `<<= ">>" + Sa\|>>` | `Save`: done by ticket 24, pinned in `sugarcube-completions.test.ts` | `Save` |
| `` <<= `${Sa\| `` | `Save` | `Save` (template substitutions are expressions, so this one is right today) |

SugarCube's macro parser lexes quoted arguments, so `<<= ">>">>` prints `>>`. The classifier from ticket 24 already honors this, so the `">>"` row needs no new work. Every other row stops API completions when the classifier's `argument` site has `in` of `string` or `comment`.

Passage-name completions inside `<<goto "` are a separate feature. This ticket only stops the API completions there.

**Blocked by:** 24 (Build a completion context classifier), done

**Status:** done

- [x] Each row of the table above has a test
- [x] Completions after a closed string (`<<= "a" + Sa|`) still work

## Comments

Done. Since ticket 24, `generateCompletions` takes the macro's argument site from the classifier, not a backward scan, so the fix is in the `argument` case: when `in` is `string` or `comment`, it completes as markup does, offering variables after a sigil and no APIs. Variables stay because SugarCube wikifies text such as a link's, so `<<link "$x|` still offers `$x`. The `<<goto "|">>` and `<<link "go" "|">>` rows are tested through the server's `generateCompletions` (`completions.test.ts`), with `<<= Sa|` as a positive control. The other rows are in the tables in `sugarcube-completions.test.ts`. The old row `"<<Sa` → `Save` there put the cursor inside a string, so it became `"<<" + Sa`, which still checks that a `<<` in a string doesn't open a macro.
