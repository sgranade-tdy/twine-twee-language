# 14: Offer child macros only inside their parents

**What to build:** a macro that only works inside another macro (`<<else>>` in `<<if>>`, `<<case>>` in `<<switch>>`, `<<option>>` in `<<cycle>>` or `<<listbox>>`, `<<break>>` in `<<for>>`, `<<track>>` in `<<createaudiogroup>>` or `<<createplaylist>>`, ...) is offered only inside an open parent. SugarCube throws an error for a child macro outside its parent, and the parser already flags it. Each `MacroInfo` lists its `parents`.

Reproduce in a passage, SugarCube 2.37.3 (`|` is the cursor):

| Typed | Today | Expected |
| --- | --- | --- |
| `<<els\|` | `elseif`, `else` | nothing |
| `<<if true>><<els\|` | `elseif`, `else` | `elseif`, `else` |
| `<<cas\|` | `case` | nothing |
| `<<switch $x>><<cas\|` | `case` | `case` |
| `<<opt\|` | `option`, `optionsfrom` | nothing |
| `<<if true>><</if>><<els\|` | `elseif`, `else` | nothing: the `<<if>>` is closed |

A parent can be open across lines. The open-macro search has to follow the macro nesting in the passage, not just the current line. A `MacroParent` with `max` (`<<else>>` once per `<<if>>`) can stay out of scope.

**Blocked by:** None (can start immediately). Ticket 15 needs the same "which containers are open here" lookup, so build it once.

**Status:** ready-for-agent

- [ ] Each row of the table above has a test
- [ ] A child macro is offered in a multi-line parent (`<<if true>>` / text / `<<els|`)
