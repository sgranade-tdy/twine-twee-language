# 39: Warn on macro tags a regex literal swallows

**What to build:** a warning when a `/` in a macro tag's arguments starts what SugarCube reads as a regex literal that runs past the tag's `>>`, so later macro tags become part of that tag's arguments. After 36, our tag pattern matches SugarCube's, so these tags silently disappear.

Examples (SugarCube's tag regex at ba17b12, run in node; our behavior after 36):

| Text | SugarCube |
| --- | --- |
| `<<set $x to 4/2>> a <<set $y to 6/3>>` | one `<<set>>` tag: `/2>> a <<set $y to 6/` is a regex literal |
| `<<if $x/2 gt 1>>a<</if>>` | one `<<if>>` tag with arguments `$x/2 gt 1>>a<</if`: the literal runs to the `/` in `<</if>>`, so the `<<if>>` has no closing tag |

Every closing tag contains a `/`, so a single division in a tag's arguments can be enough to set this off.

Found during ticket 38's triage.

**Open questions for triage:**

- Detection: warn whenever a matched tag's regex literal piece contains `>>`, or only when that swallows a complete tag for a known macro?
- The fix hint. Spaces and parentheses don't help, since the literal runs to the next `/` wherever it is. Moving the division into a variable or `Math` call, or using `*0.5`, may be the only general advice.
- Severity and code (new code, not `hidden-macro`).

**Blocked by:** 36 (runs after it in lane G; see `../spec.md`)

**Category:** enhancement

**Status:** needs-triage
