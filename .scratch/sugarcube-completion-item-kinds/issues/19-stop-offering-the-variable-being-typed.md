# 19: Stop offering the variable being typed

**What to build:** variable completions leave out the partial name the author is typing. The indexer records the half-typed `$go` as a variable reference, so completions offer it back as if it were a variable in the project.

Reproduce in a passage, SugarCube 2.37.3, in a project where `StoryInit` sets `$gold` (`|` is the cursor):

| Typed | Today | Expected |
| --- | --- | --- |
| `$go\|` (naked variable) | `$gold`, `$go` | `$gold` |
| `<<= _t\|` | `_tmpOther`, `_t` | `_tmpOther` |
| `<<widget "w">><<= _ar\|` | `_ar` | nothing from this ticket (ticket 20 adds `_args`) |
| `<<= $go\|` when `$go` is also used elsewhere | `$gold`, `$go` | `$gold`, `$go` |

Leave out only the reference at the cursor, not every reference with that name: the last row's `$go` exists elsewhere and stays.

Temporary variables set in other passages (`_tmpOther`) stay. `<<include>>` and widgets share the temporaries of the passage that runs them, so they aren't out of scope.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] Each row of the table above has a test
- [ ] Property completions (`$player.na|`) leave out the partial property the same way
