# 20: Complete widget special variables

**What to build:** inside a `<<widget>>` body, the widget's special variables complete: `_args` in every widget, and `_contents` in a container widget. SugarCube sets them for the widget's run, so no passage sets them, and they never reach the index as variables. Outside a widget they aren't offered. The parser already knows these names: `sugarcube-utils.ts` flags `$args`, `_args` and `_contents` outside a widget (`SugarCubeUnexpectedWidgetVariable`).

Reproduce in a passage, SugarCube 2.37.3 (`|` is the cursor):

| Typed | Today | Expected |
| --- | --- | --- |
| `<<widget "w">><<= _ar\|` | `_ar` | `_args` |
| `<<widget "w" container>><<= _co\|` | `_co` | `_contents` |
| `<<widget "w">><<= _co\|` | `_co` | nothing: not a container widget |
| `<<= _ar\|` (no widget) | `_ar` | nothing |
| `<<widget "w">>_ar\|` (naked variable) | `_ar` | `_args` |

Check SugarCube's docs for the version each variable arrived in, and for when `$args` was deprecated in favor of `_args`, then gate them like other completions. Record the versions on this ticket.

**Blocked by:** 24 (Build a completion context classifier), done. Its `widget` field says whether the position is in a widget and which kind. Ticket 19 removes the half-typed `_ar` from these lists, so land it first.

**Status:** ready-for-agent

- [ ] Each row of the table above has a test
- [ ] The versions are recorded here, with their source
- [ ] A widget opened on an earlier line counts
