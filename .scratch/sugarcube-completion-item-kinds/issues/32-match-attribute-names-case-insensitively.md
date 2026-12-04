# 32: Match attribute names case-insensitively

**What to build:** SugarCube honors `data-passage`, `data-setter`, `href`, `@attr` and `sc-eval:attr` in any letter case, so the parser and completions should too. SugarCube puts an HTML tag's text into an element's `innerHTML` (`parserlib.js`, `htmlTag` parser) and an SVG tag's through jQuery's `.append()`, and the browser's HTML parser lowercases attribute names in both cases. `processAttributeDirectives` and `processDataAttributes` then read the lowercased names.

Four places match lowercase only:

- `sc2AttrsAndDirectives` in `sugarcube-parser.ts`, along with its `attrName === "data-passage"` and `attrName.endsWith("data-setter")` checks
- `hrefAttr` in `sugarcube-parser.ts`
- `twineScriptAttributeValueRegex` in `sugarcube-completion-context.ts`
- `dataPassageValueRegex` in `sugarcube-completions.ts`

Reproduce in a SugarCube 2.37.3 passage (`|` is the cursor):

| Text | Today | Expected |
| --- | --- | --- |
| `<a DATA-PASSAGE="Next">go</a>` | no reference to `Next` | a reference to `Next` |
| `<a DATA-PASSAGE="Ne\|">go</a>` | no completions | passage names |
| `<a data-passage="Next" DATA-SETTER="$x to Sa\|">go</a>` | no completions | `Save` |
| `<span @TITLE="Sa\|">x</span>` | no completions | `Save` |
| `<span SC-EVAL:Title="$y">x</span>` | no reference to `$y` | a reference to `$y` |
| `<a DATA-PASSAGE="Next" HREF="x">go</a>` | no diagnostic | `SugarCubeEitherDataPassageOrHref` |
| `<a data-passage="Next" @DATA-SETTER="$x to 1">go</a>` | no diagnostic | `SugarCubeNoEvaluationDirective` |

Decided in ticket 10's follow-up grilling (2026-12-04).

**Blocked by:** none

**Status:** ready-for-agent

- [ ] Each row of the table above has a test
- [ ] All four places match attribute names in any case
