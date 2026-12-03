# 18: Complete story variables through `State` roots

**What to build:** story and temporary variables complete after the roots that reach them without a sigil: `State.variables.`, `variables().`, `State.temporary.` and `temporary().`. `State.variables.gold` is `$gold`, and the parser already records those reads as story variables (the comment above `tokenizeWithScratchState` in `sc2/sc2-twinescript.ts`). Completions don't offer them.

Reproduce in a passage, SugarCube 2.37.3, in a project whose `StoryInit` runs `<<set $gold to 1>><<set $player to {name: "x"}>>` and where some passage sets `_tmp` (`|` is the cursor):

| Typed | Today | Expected |
| --- | --- | --- |
| `<<= State.variables.\|` | nothing | `gold`, `player` |
| `<<= State.variables.go\|` | nothing | `gold` |
| `<<= State.variables.player.\|` | nothing | `name` |
| `<<= variables().go\|` | nothing | `gold` |
| `<<= State.temporary.\|` | nothing | `tmp` |
| `<<= temporary().\|` | nothing | `tmp` |

The same applies in script code once ticket 09 lands, where `State.variables.` is the usual way to reach story variables. Labels drop the sigil, and their kind is `Variable` (`Property` past the first segment), the same as sigiled completions.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] Each row of the table above has a test
- [ ] `State.v|` still offers the API path `State.variables`
