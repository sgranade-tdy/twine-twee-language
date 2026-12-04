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

**Status:** done

- [x] Each row of the table above has a test
- [x] The versions are recorded here, with their source
- [x] A widget opened on an earlier line counts

## Versions

From SugarCube's `docs/core/special-names.md` (`develop` branch) and the `<<widget>>` history in the 2.37.3 docs (motoslave.net, "v2.36.0: Added the container keyword, `_args` variable, and `_contents` variable. Deprecated the `$args` variable in favor of `_args`."):

| Variable | Introduced | Deprecated | Only in |
| --- | --- | --- | --- |
| `_args` | 2.36.0 | | any widget |
| `_contents` | 2.36.0 | | container widgets |
| `$args` | 2.0.0 | 2.36.0 (no removal documented) | any widget |

## Comments

- 2026-12-04 (implementation): the variable generator takes the classifier's `widget` and adds the special variables the version offers. A missing or unparseable version offers all three, as macro completions treat versions. The special variables also complete through state roots (`State.temporary.ar|` offers `args`). A bare sigil (`<<= _|`) still offers nothing, in a widget or out, because the generator needs a letter after the sigil.
- 2026-12-04 (follow-up): the widget special variables now live in one table, `widgetSpecialVariables` in `sugarcube-special-names.ts`, as `SugarCubeSpecialName`s with an `isContainerOnly` flag. Completions filter it by widget kind and pass it to `completableNames`. The `SugarCubeUnexpectedWidgetVariable` check in `sugarcube-utils.ts` looks names up with `findWidgetSpecialVariable` in place of its own hardcoded list, and its behavior is unchanged: it still warns about any of the three outside a widget, whatever the version or widget kind. Warning on `_args` or `_contents` before 2.36.0, or on `_contents` in a widget that isn't a container, is left unticketed.
