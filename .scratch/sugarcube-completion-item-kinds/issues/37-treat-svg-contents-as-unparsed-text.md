# 37: Treat `<svg>` contents as unparsed text

**What to build:** macros and markup inside `<svg>…</svg>` aren't parsed, as in SugarCube. SugarCube's `svgTag` parser (`src/markup/parserlib.js`, `develop` at ba17b12) matches `<svg[^>]*>`, counts nested `<svg>` and `</svg>` tags to find the matching close, and appends the whole element as raw HTML without wikifying it. We parse what's inside.

Reproduce in a passage, SugarCube 2.37.3:

| Text | Today | Expected |
| --- | --- | --- |
| `<svg><<set $w to 1>></svg>` | references to `<<set>>` and `$w` | no macro or variable reference |

"Today" comes from `parsePassageText` on 2026-12-04.

Found during ticket 35's triage.

**Open questions for triage:**

- SugarCube still runs attribute directives (`@attr`, `sc-eval:`) and `data-passage` on the elements inside the `<svg>`. Should the parser keep finding those, while hiding macros, links and naked variables?
- An `<svg>` with no matching `</svg>` outputs nothing in SugarCube and scanning goes on after the opening tag. Does that need a diagnostic?
- Does the glossary's **Unparsed text** list `<svg>`, given that SugarCube still reads some attributes inside it?
- Which completion rows change.

**Blocked by:** 35 (runs after it in lane G; see `../spec.md`)

**Category:** bug

**Status:** needs-triage
