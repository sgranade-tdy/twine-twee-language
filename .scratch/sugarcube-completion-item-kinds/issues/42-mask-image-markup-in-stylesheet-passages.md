# 42: Mask image markup in stylesheet passages

**What to build:** in a SugarCube story, `[img[…]]` in a `stylesheet`-tagged passage no longer gets CSS errors. SugarCube 2.37.3 rewrites that markup to a CSS `url("…")` before it adds the stylesheet, but the extension hands the raw passage text to the CSS language service, which reports errors on the markup and sometimes on the rule after it.

In twee, a `stylesheet`-tagged passage is how a story writes its Story Stylesheet: the build puts every such passage into the Twine HTML `twine-user-stylesheet` element. So this covers both.

Reproduce in a `stylesheet`-tagged passage, SugarCube 2.37.3:

| Text | Today | Expected |
| --- | --- | --- |
| `body{background:[img[bg.png]];color:red}` | CSS errors `] expected` (twice) and `{ expected` | no CSS errors |
| `body{background:[img[$bg]]}` | CSS errors | no CSS errors, and no reference to `$bg` |

"Today" comes from running the CSS language service on the passage text on 2026-12-04. Replacing each match with `url(` + spaces + `)` of the same length gave no errors.

Found during ticket 41's triage.

**Checked against SugarCube's source** (`src/lib/stylewrapper.js`, `src/story.js` and `src/engine.js`, `v2.37.3`): `Story` collects `stylesheet`-tagged passages and the HTML's user stylesheet into its styles. At startup, `Engine` passes them to `StyleWrapper.add`, which finds image markup with `Patterns.cssImage` and parses each match with `Wikifier.helpers.parseSquareBracketedMarkup`. A match it can't parse completely is left alone. Unlike the `<style>` handler (ticket 41), it doesn't call `evalPassageId`: the source is used as literal text, so `[img[$bg]]` becomes `url("$bg")` and isn't a variable reference. A `Twine.image` passage's text replaces the source, and the markup becomes `url("…")`.

**Codebase notes:**

- The shared parser (`parsePassageText` in `server/src/parser.ts`) sends every passage with `isStylesheet` to `parseStylesheetPassage`, which makes a CSS embedded document of the raw text. Story format parsers never see these passages, so the `stylesheet` branch in the SugarCube parser's `checkPassageTags` doesn't run.
- Ticket 41 masks image markup in the CSS document of a `<style>` block. This ticket should use the same masking.

**Open questions for triage:**

- How does SugarCube-specific masking reach stylesheet passages, given the shared parser handles them before the story format: a hook on the story format parser, or SugarCube taking over stylesheet passages?
- Should the dead `stylesheet` branch in the SugarCube parser be removed or become the path that runs?
- Chapbook and Harlowe don't rewrite `[img[…]]` in stylesheets. Their stylesheet passages should stay unchanged; which test rows pin that?

**Blocked by:** 41 (shares its masking; runs after it in lane G; see `../spec.md`)

**Category:** bug

**Status:** needs-triage

**Out of scope:**
- References to variables or passages from image markup in a stylesheet passage. SugarCube uses the source as literal text there.
- Looking up `Twine.image` passages by name.
- Parsing Twine HTML files. The extension reads twee, where the Story Stylesheet is `stylesheet`-tagged passages.
