# 35: Let links and HTML tags protect unparsed-text openers

**What to build:** a comment or no-parse opener inside a link or an HTML tag doesn't start unparsed text, as in SugarCube. SugarCube's wikifier takes the earliest parser match, and its link and HTML-tag parsers match at `[[` and `<tag`, consuming the opener inside. Our macro walk, after 31, shields openers only inside macro tags.

Reproduce in a passage, SugarCube 2.37.3:

| Text | Today | Expected |
| --- | --- | --- |
| `[[a/*b\|P]] text <<set $w to 1>> */` | an "unterminated link markup" error; no reference to `P`, `<<set>>` or `$w`; one comment token from `/*` to `*/` | the link to `P` and `<<set $w to 1>>` are parsed, with no error or comment token; ` */` is plain text |
| `<a title="/*">x</a> <<set $w to 1>> */` | no reference to `<<set>>` or `$w`; one comment token from `/*` to `*/` | `<<set $w to 1>>` is parsed, with no comment token |

Both "Today" columns come from `parsePassageText` on 2026-12-04. On SugarCube's side (`src/markup/parserlib.js`, `develop`), the `link` parser matches `\[\[[^[]` at index 0 and the `htmlTag` parser's pattern takes the whole tag, attribute values included. Both match before the `/*`, so the wikifier's earliest-match rule gives them the text first.

Found during ticket 31's triage.

**Open questions for triage:**

- Which other SugarCube parsers that match before a comment can shield an opener: image markup, `@@` styles, verbatim HTML, others?
- Where the walk gets link and HTML-tag syntax from, given the parser's later markup passes already match them.
- Which completion rows change.

**Blocked by:** 31 (runs after it in lane G; see `../spec.md`)

**Status:** needs-triage
