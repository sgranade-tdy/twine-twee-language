# 38: Warn on macros SugarCube won't run

**What to build:** a warning on a macro tag that SugarCube treats as text because markup it matches first contains it. After 35, the macro walk hides such macros, so authors lose their references with no feedback. Today the only warning of this kind is `SugarCubeLinkSetterIgnoresMacros`, for link setters.

Examples (SugarCube 2.37.3, after 35):

| Text | Why SugarCube doesn't run the macro |
| --- | --- |
| `<a title="<<print $x>>">y</a>` | the `htmlTag` match includes the attribute value |
| `[[<<print $x>>\|P]]` | link text is evaluated, not wikified |
| `http://site/<<print $x>>` | the URL pattern takes `[^\s'"]+` |
| `$x["<<print 1>>"]` | the naked variable's accessor takes it |

Found during ticket 35's triage.

**Open questions for triage:**

- Which shields get the warning: all of them, or only link text and HTML attribute values, where authors likely expect the macro to run?
- One diagnostic code that widens `SugarCubeLinkSetterIgnoresMacros`, or a new one? Its severity and wording, including a hint toward attribute directives (`@title`) for HTML attributes.
- Whether it covers a `<<` that doesn't form a complete tag.
- Whether it also covers a macro tag that a regex literal in an earlier tag swallows, as in `<<set $x to 4/2>> a <<set $y to 6/3>>`, where SugarCube sees one tag (ticket 36).

**Blocked by:** 35 (runs after it in lane G; see `../spec.md`)

**Category:** enhancement

**Status:** needs-triage
