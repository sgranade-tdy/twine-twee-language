# 48: Read SugarCube links with its own markup parser

**What to build:** SugarCube link completions that find a link's target the way SugarCube's parser does. SugarCube's parser reads a link with `parseSquareBracketedMarkup` and indexes that target as the passage reference. Since ticket 25's phase 5, link completions in every format use `twineLinkTargetAt` (`parser.ts`), which splits the link with `parseLink`'s rules, Chapbook's (Chapbook 2.3.1, `src/runtime/template/links.ts`). So in SugarCube a completion can replace a different range from the one the index records as the target.

SugarCube's classifier reports `[[` links as a `passage-reference` site, as it does for image links since phase 4. It uses the same parse: `squareBracketMarkupAt`, `startsWithVariableSigil` and `generatePassageNameCompletions`. The shared Twine link generator in `completions.ts` steps aside for SugarCube. The `StoryFormatParser` hooks `linkSetterStart` and `linkTargetIsCode` then have no caller, so they go.

How the shared generator steps aside is decided while planning this ticket. The options:

- a flag on `StoryFormatParser` saying the format completes its own links
- running the format's completions before the shared link completions

**Blocked by:** none. Ticket 25's phases 6 to 9 are blocked by this one.

**Status:** done

- [x] SugarCube's classifier has a `passage-reference` site for a position in a `[[` link's target, and SugarCube's link completions come from it
- [x] The shared link generator doesn't run for SugarCube, and `linkSetterStart` and `linkTargetIsCode` are gone
- [x] Rows pin where SugarCube's markup lexer differs from `parseLink`:
  - the leftmost divider of any kind wins (`[[a -> b | c|]]` replaces ` b | c`, where phase 5 replaces ` c`)
  - a divider inside quotes or brackets doesn't divide the link
  - what a second `[[` on the line does (`[[x [[b|`), with the answer taken from the v2.37.3 wikifier
- [x] Every row in the "Links" block of `completions.test.ts` and the "which suggestions" table passes, or a changed row is recorded under Outcome

## Outcome

Done 2026-12-05. The shared generator steps aside through a flag: `StoryFormatParser.completesLinks`, which SugarCube sets. `twineLinkTargetAt` lost its setter parameter.

SugarCube's classifier gets `linkTargetSiteAt` (`sugarcube-completion-context.ts`). It finds the markup that holds the position with `squareBracketMarkupAt`, then parses that markup through the rest of its line, closing it at the line's end if it doesn't close sooner. A target the line's setter makes malformed (`[[Te|st][a][b]]`) ends at the first `][` or `]]` after the position where the markup up to it parses. If no reading of the line parses, the markup closes before the first `][`, `]]` or markup opening after the position, so a completion in `[[Te| [[c]]` doesn't swallow the later link. The site runs from the `[[` or the `|` or `->` to the `<-`, `][` or `]]`, spaces and all. A sigil at its start leaves the position as markup, which completes variables. It also runs for a `[[` macro argument (`<<link [[go->Ne|]]>>`), beside the image-link site. There the line ends at the macro's `>>`, for images too. The opening regex now skips a `[[` that a third `[` follows, as SugarCube's `link` match (`\[\[[^[]`) does, so `[[[Te|]]]` targets `Te`.

The Links table in `completions.test.ts` now runs each row twice: with no story format, and in SugarCube. A row gives a range for each; a row with no range for one doesn't run there. Rows whose SugarCube answer differs from phase 5:

- `[[ a -> b | c|]]` replaces ` b | c` (8-14), where phase 5 replaced ` c`
- `[[ a <- b | Te|]]` suggests no passage names: `<-` comes first, so the position is in the display text
- `[[ a| <- b | c]]` and `[[ a| <- b -> c]]` suggest passage names for ` a ` (3-6)
- `[[ go | Te|sty ][x]]` replaces ` Testy ` (8-15): in SugarCube the setter ends the target
- `[[x [[b|` replaces `b` (7-8), where phase 5 replaced `x [[b`. In the v2.37.3 wikifier the first `[[` lexes `x [[b]]` without closing before the line ends, so it fails. The `link` parser then outputs its match (`[[x`) as text and the second `[[` opens the link.

This ticket was wrong about brackets. In v2.37.3's `lexCoreComponents`, only a double-quoted string hides a divider. `|`, `->` and `<-` don't check the bracket depth, so `[[ a[b|c] Te|]]` divides at the `|` and the target is `c] Te`. Single quotes don't hide one either. Rows pin both the quote and the bracket case. Ticket 25's phase 5 notes make the same claim about brackets.

Other changed rows: in the classifier table, `[[go->Ne|][$x]]` and `[[?yo|` are now passage references. In the template-name completions, `[[?yo|` moved to `[[?yo|->P]]`, which is link text, still holds no templates, and still suggests nothing.

Left alone: `squareBracketMarkupAt` tries the innermost opening first, where SugarCube goes left to right. They differ only when the outer markup closes after the inner one, as in `[[x [[b|]]]]`.

## Comments

> *This was generated by AI while grilling ticket 25's phase 5 behavior changes, 2026-12-05.*
