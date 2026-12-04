# 41: Parse image markup inside `<style>` blocks

**What to build:** `[img[…]]` inside a `<style>` block gets the same source handling as image markup elsewhere in a passage. SugarCube 2.37.3 rewrites it to a CSS `url("…")`, evaluating the source the way its `image` parser does, but the extension parses nothing inside a `<style>` block. So a story variable that names an image there is missing from find-references, rename and never-set warnings.

Reproduce in a passage, SugarCube 2.37.3:

| Text | Today | Expected |
| --- | --- | --- |
| `<style>[img[$portrait]]</style> [img[$pic]]` | a reference to `$pic` only | references to `$portrait` and `$pic` |

"Today" comes from `parsePassageText` on 2026-12-04, on `lane-g-macro-walk` after 29.

Found during ticket 40's triage.

**Checked against SugarCube's source** (`src/markup/parserlib.js` and `src/lib/patterns.js`, `v2.37.3`): the `styleTag` handler finds image markup with `Patterns.cssImage` (`\[[<>]?[Ii][Mm][Gg]\[(?:\s|\S)*?\]\]+`) and parses each match with `Wikifier.helpers.parseSquareBracketedMarkup`. It passes the source through `Wikifier.helpers.evalPassageId`: a passage name is kept as it is, and anything else goes through `evalText`, which evaluates it as TwineScript and falls back to the literal text. A `Twine.image` passage's text then replaces the source. Only the source is used: the link and setter parts are dropped, and the markup becomes `url("…")`. The ordinary `image` parser treats the source the same way, but it keeps the link, setter, title and alignment.

**Open questions for triage:**

- The CSS embedded document (ticket 40) holds the raw `[img[…]]`, which isn't valid CSS. Does the CSS language service report errors on it, and should those regions be masked in the embedded document?
- Should the source use the existing image-source code (`sc2-lexer-parser.ts`), and with what positions?
- A match that `parseSquareBracketedMarkup` can't parse fully is left alone. Which malformed forms need test rows?

**Blocked by:** 40 (runs after it in lane G; see `../spec.md`)

**Category:** bug

**Status:** needs-triage

**Out of scope:**
- Looking up `Twine.image` passages by name. The extension doesn't do that for image markup anywhere.
- Passage references from an image's link part, which SugarCube drops inside `<style>`.
