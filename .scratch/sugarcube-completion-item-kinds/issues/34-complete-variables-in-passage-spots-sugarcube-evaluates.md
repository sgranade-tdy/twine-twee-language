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

**Status:** ready-for-agent

- [ ] Each row of the table above has a test
- [ ] Only SugarCube implements the hook
