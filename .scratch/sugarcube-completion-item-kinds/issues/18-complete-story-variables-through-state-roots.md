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

Script sites: ticket 09 says sigiled variable completions don't belong in plain JavaScript, but these roots do. This ticket runs first (lane F), so make the variable generator work from any `Path` and leave `script` sites to 09. When 09 lands it routes `script` sites to this generator for non-sigil roots only (plus sigils in a `<<script TwineScript>>` body). Add a test for `State.variables.` in a script passage in whichever ticket lands second.

**Blocked by:** None. It shares `generateVariableAndPropertyCompletions` with 19 and 08, so it runs in lane F after 19 (see `../spec.md`).

**Status:** done

- [x] Each row of the table above has a test
- [x] `State.v|` still offers the API path `State.variables`

## Comments

- 2026-12-03: Also cover the `SugarCube.` and `window.SugarCube.` prefixes from ticket 05. Ticket 05 completes API paths after them, but not what the variable generator offers. `<<= setup.d|` offers the project's `setup` properties, while `<<= SugarCube.setup.d|` offers nothing, because `generateVariableAndPropertyCompletions` only recognizes a story data object at the start of the text. The same goes for `SugarCube.State.variables.` once this ticket's roots work. Labels keep the prefix, as in ticket 05.
- 2026-12-03 (implementation): Sigiled property completions were all `Variable`, not `Property` past the first segment as this ticket assumed. They now take `Property` too, so `$player.na|` and `State.variables.player.na|` agree. Property labels are the last segment alone, so `<<= SugarCube.setup.d|` offers `difficulty` and replaces only `d`. The prefix stays in the text, as ticket 05's labels keep it. `pathEndingAt` now steps back over an empty `()` that a `.` follows, so `variables().go` is one path. The script-passage test for `State.variables.` is left to ticket 09, which lands second.
