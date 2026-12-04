# 31: Don't let erasure cut through a macro tag

**What to build:** a comment or no-parse opener inside a macro's arguments, such as `"/*"` in a string, doesn't hide the text after the macro. SugarCube matches a whole macro tag first, and its tag pattern consumes quoted strings, `/* */` comments and `[[links]]` inside the arguments. A `/*` there never starts a comment. Our erasure runs over the raw text before macro tags are matched, so an opener in the arguments erases everything up to the next closer, including later macros.

Reproduce in a passage, SugarCube 2.37.3:

| Text | Today | Expected |
| --- | --- | --- |
| `<<set $z to "/*">> text <<set $w to 1>> */` | `$w` is never seen | both `<<set>>` macros are parsed; ` */` is plain text |

Found during ticket 29's triage.

**Open questions for triage:**

- Which openers can appear in a macro's arguments without starting unparsed text: every comment and no-parse opener inside a string? A `"""` that closes inside the same tag?
- After 29, the macro walk owns erasure. Should the walk match macro tags before it looks for unparsed text, the way SugarCube's combined lookahead takes the earliest match?
- Whether the completion classifier, which shares the walk, has completion rows that change.

**Blocked by:** none (runs after 29 in lane G; see `../spec.md`)

**Status:** needs-triage
