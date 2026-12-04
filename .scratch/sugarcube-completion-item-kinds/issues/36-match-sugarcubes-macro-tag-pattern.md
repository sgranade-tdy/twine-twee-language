# 36: Match SugarCube's macro tag pattern

**What to build:** our macro tag pattern (`SC2Patterns.fullMacro`, built from `sc2MacroBody` in `shared/src/macros.ts`) finds the same tags as SugarCube's macro parser lookahead (`src/markup/parserlib.js`). It differs in three ways today:

- Ours repeats lazily (`*?`); SugarCube's repeats greedily (`*`), so a tag ends at the last `>>` the rest of the pattern allows, not the first.
- SugarCube's body includes a regex literal piece, `/(?:\\.|[^/\\])*/`; ours doesn't.
- Our quoted strings stop at a newline; SugarCube's don't.

Reproduce in a passage, SugarCube 2.37.3 (SugarCube's regex run in node):

| Text | Today | SugarCube |
| --- | --- | --- |
| `<<set $x to 4/2>> a <<set $y to 6/3>>` | two macros | one tag: `/2>> a <<set $y to 6/` reads as a regex literal |
| `<<set $x to 4/2>> a` | one macro | one macro |

Found during ticket 31's triage.

**Open questions for triage:**

- Whether to match SugarCube exactly, given that the greedy, regex-literal behavior surprises authors (the first row). A diagnostic could flag it instead.
- The client uses `sc2MacroBody` for its onEnter rules. Changing it changes the editor.
- This is code adapted from T3LT: record each change under `## T3LT changes` for upstream.

**Blocked by:** none (runs after 31 in lane G; see `../spec.md`)

**Status:** needs-triage
