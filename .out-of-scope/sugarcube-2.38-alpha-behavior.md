# SugarCube 2.38 alpha behavior

We follow the latest SugarCube release, 2.37.3, for every story format version. Behavior that exists only on SugarCube's `develop` branch (2.38.0-alpha.10 at ba17b12) isn't modeled, and requests that depend on it wait until 2.38 ships.

## Why this is out of scope

An alpha can change before release, and authors can't run it in a released Twine. Modeling it now risks diagnostics and parsing that match neither the version authors run nor the one that finally ships. When 2.38 is released, revisit each item below and decide whether to version-gate it.

## Known 2.38 alpha differences

**Regex literals in macro tags.** The 2.38 alpha's macro tag regex (`src/markup/parserlib.js`) has a regex literal piece, `/(?:\\.|[^/\\])*/`, that no release from 2.31.0 through 2.37.3 has. A single `/` in a tag's arguments then starts a literal that runs to the next `/` anywhere in the passage, including the one in `<</if>>` or `</span>`. If a `>>` follows, everything in between becomes the first tag's arguments:

| Text | 2.38 alpha |
| --- | --- |
| `<<set $x to 4/2>> a <<set $y to 6/3>>` | one `<<set>>` tag |
| `<<if $x/2 gt 1>>a<</if>>` | one `<<if>>` tag with arguments `$x/2 gt 1>>a<</if`, so no closing tag |

With the piece applied to our tag pattern, our parser reported an error on each case tried, but none named the cause (`incorrect-javascript` on a token in the swallowed text, or "Unterminated regular expression"). A warning that explains it would need a fix hint, and spaces and parentheses don't help.

**SVG blocks.** The 2.38 alpha rewrites the `svgTag` handler (ticket 37 of `sugarcube-completion-item-kinds` follows 2.37.3).

## Prior requests

- `sugarcube-completion-item-kinds` ticket 36 (regex literal part, dropped)
- `sugarcube-completion-item-kinds` ticket 39: "Warn on macro tags a regex literal swallows"
