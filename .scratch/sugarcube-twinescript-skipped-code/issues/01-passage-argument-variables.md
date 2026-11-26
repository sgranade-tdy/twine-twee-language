# 01: Index variables and expressions in passage-typed macro arguments

**What to build:** When a SugarCube macro with a parameter definition matches an argument to a `passage` parameter, the argument is currently only read as a passage name (bareword, string, number or NaN). Anything else in that slot is ignored. After this change:

- A bare story or temporary variable (`$q`, `_q`, `$q.next`) gets the same variable and property references and semantic tokens it would get in any other argument.
- A setup access (`setup.next`) gets a setup property reference.
- A back-ticked expression (`` `$q` ``) is tokenized as TwineScript, like back-ticked expressions matched to any other parameter type.

None of these create a passage reference: the passage name is only known at runtime. Passage names given as barewords, strings, numbers or NaN keep working as they do now. See the agent brief in `../spec.md`.

**Blocked by:** none

**Status:** done

- [x] `<<goto $q>>` gives a variable reference to `$q` and no passage reference.
- [x] `<<goto _q>>` gives a variable reference to `_q` and no passage reference.
- [x] `<<goto setup.next>>` gives a setup property reference to `setup.next` and no passage reference.
- [x] ``<<goto `$q`>>`` and ``<<include `$q`>>`` give a variable reference to `$q` with the correct range (inside the back-ticks) and no passage reference.
- [x] ``<<link "x" `$q`>><</link>>``, ``<<button "x" `$q`>><</button>>`` and ``<<actions `$q`>>`` give a variable reference to `$q`.
- [x] ``<<goto `setup.next`>>`` gives a setup property reference.
- [x] A too-new `Setting` call in a back-ticked passage argument reports `SugarCubeApiNotAvailable` (e.g. ``<<goto `Setting.getValue("p")`>>`` at `format-version` 2.36.1).
- [x] `<<goto "Next">>`, `<<goto Next>>` and `<<link [[x|$q]]>><</link>>` produce the same references as before.
- [x] `npm test` is green.

## Comments

### Implementation notes (2026-11-26)

`settings.x` in a passage-typed argument also gets a property reference, the same as in any other argument.

Not fixed here, because it was there before this ticket: in `<<actions>>` (`passage &+ ...passage`), only the first argument is indexed. `<<actions $q $r>>` indexes `$q` but not `$r`, and `<<actions "a" "b">>` gives a passage reference only to `a`. The T3LT validator doesn't seem to assign a `passage` format type to the variadic arguments after the first. This needs its own ticket.
