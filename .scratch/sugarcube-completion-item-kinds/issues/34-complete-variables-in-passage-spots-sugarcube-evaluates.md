# 34: Complete variables in passage spots SugarCube evaluates

**What to build:** where SugarCube reads a passage name that it evaluates as TwineScript if no such passage exists, a path that starts with `$` or `_` completes variables, and passage names drop out. SugarCube calls `WikifierUtil.evalPassageName` for:

- a link's passage part
- an image's link part
- `data-passage`
- an image's source

Paths without a sigil keep today's passage-name completions. APIs and operators aren't offered in these spots. That matches the parser, whose `isTwineScriptExpression` treats this text as TwineScript only if every identifier is a SugarCube variable, and matches `<<goto $d|`, which completes variables.

A link's passage part is completed by `generateTwineLinkCompletions` (`completions.ts`), which runs for every story format before the format gets a turn. Harlowe and Chapbook don't evaluate link targets. Add an optional `StoryFormatParser` hook (`passage-text-parsers/types.ts`), such as `linkTargetIsCode?(text: string): boolean`, that only SugarCube implements. When it returns true for the passage part's text up to the cursor, the shared link code returns nothing, and SugarCube's markup site completes the variables. `generateDataPassageCompletions` and `generateImageLinkCompletions` in `sugarcube-completions.ts` return null for a value that starts with a sigil, so the markup site's sigil path completions take over.

Reproduce with a project where another passage has `<<set $dest to "Next">>`, SugarCube 2.37.3 (`|` is the cursor; in link rows it's the last `|`):

| Typed | Today | Expected |
| --- | --- | --- |
| `[[go\|$d\|]]` | passage names | `$dest` |
| `[[go->$d\|]]` | passage names | `$dest` |
| `[[$d\|]]` | passage names | `$dest` |
| `<a data-passage="$d\|">go</a>` | passage names | `$dest` |
| `[img[x.png][$d\|]]` | passage names | `$dest` |
| `[img[$d\|]]` | check first, probably `$dest` already | `$dest` |
| `[[go\|Ne\|]]` | passage names | passage names (unchanged) |
| Harlowe: `[[go\|$d\|]]` | passage names | passage names (unchanged) |

Decided in ticket 10's follow-up grilling (2026-12-04).

**Blocked by:** none

**Status:** done

- [x] Each row of the table above has a test
- [x] Only SugarCube implements the hook

## Comments

- 2026-12-04: Dropped the Harlowe row's test. The hook is optional and only SugarCube implements it, so nothing else needs to pin Harlowe's behavior. Decided in a follow-up grilling: sigil text completes variables only, even when a passage's name starts with a sigil, to match the parser, which reads such text as TwineScript without checking passage names. Matching SugarCube's `Story.has` check would need parser and completions to change together, in a ticket of its own. `<<link [img[x.png][$d` completes variables, since SugarCube runs a macro argument's image link through `evalPassageName` too; it has a test row.
- 2026-12-04: Known limitation, no ticket. A passage whose name starts with a sigil (`_Under`) works in SugarCube, which checks `Story.has` before evaluating, but in a link or other evaluated spot the parser reads it as a variable. The link gets a `sugarcube-variable-never-set` warning (silence it with a `[tt3-disable sugarcube-variable-never-set]` tag), go-to-definition, references and rename don't reach the passage, and completions don't offer it. Two fixes if a user reports it: index-aware consumers (diagnostics, definitions, references, completions) treat a variable that matches a passage name as the passage, or the parser checks passage names first, which needs the passage list at parse time and re-parsing when passages change. Neither is worth it for a rare naming pattern without a report.
