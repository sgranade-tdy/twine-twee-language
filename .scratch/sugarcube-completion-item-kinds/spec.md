# Give SugarCube API completions the right kind

**Status:** ready-for-agent
**Category:** enhancement

Split out of `../sugarcube-api-catalog/spec.md` (2026-12-02). Was blocked by that spec's ticket 04, now done.

`generateApiAndFunctionCompletions` (`sugarcube/sugarcube-completions.ts`) marks every API, function and story data object completion as `CompletionItemKind.Method`, with a TODO saying that's wrong. Once the API catalog gives each entry a kind, completions can map it: `object` to `Module` or `Class`, `property` and `config` to `Property`, `method` to `Method`, `function` to `Function`, `story-data-object` to `Variable`, and so on.

## Open questions

- Which `CompletionItemKind` for each catalog kind?
- A completion for a partial path (`Save.br` completes to `Save.browser`) names a namespace. Does it take the namespace's kind?
- Should deprecated entries that are still offered get `CompletionItemTag.Deprecated`? Today they're filtered out once the project's version deprecates them.

## Ticket order

Agreed 2026-12-02. Before you pick up a ticket, check this order and the ticket's own `Blocked by` line.

The longest chain is 12 → 24 → 07 → 16 → 17 → 25, with 10 joining after 07. Land 12 (a hang) first, then start 24, the classifier that most later tickets build on.

Tickets are grouped into lanes, one worktree each, so tickets that edit the same code don't run in parallel. Run the tickets in a lane in the order given.

**Phase 1 (done):**

| Lane | Tickets | Main files |
| --- | --- | --- |
| A: passage headers | 12 → 27 → 21 | `completions.ts`, `sugarcube-parser.ts` |
| B: API catalog | 06 → 11 → 13 → 04 → 05 | `sugarcube-api.ts`, the API and macro-name generators |
| C: classifier | 24, once 12 lands | `sugarcube-completions.ts` |

Lanes B and C both edit `sugarcube-completions.ts`, but in different functions. Whichever lands second rebases.

**Phase 2 (done 2026-12-04; reviewed 2026-12-03):**

| Lane | Tickets | Why grouped |
| --- | --- | --- |
| C: macro arguments | 07 → 16 → 17 | 07 blocks 10, 16, 17 and 22. 16 and 17 both complete macro arguments. |
| D: open containers | 14 → 15 → 28 | All three use the classifier's open containers. 28 extends 15's generator. |
| E: script code | 09 | 09 edits `sugarcube-api.ts` (04 and 05 are done). It also routes `script` sites to the variable generator, so start it after lane F's 18 lands, or rebase on it. |
| F: variables | 19 → 18 → 20 → 08 | 19, 18 and 08 all edit `generateVariableAndPropertyCompletions` and its edit range. 20's examples assume 19 is done. 08 goes last: it gives the classifier's `Path` an end offset, which lanes C and E read. |
| A: link setters | 10, after 07 | Lane A already edits `generateTwineLinkCompletions`. 21 is done. |

**Phase 3 (now):** lanes A, G and H below, in parallel. Then 25 last.

| Lane | Tickets | Why grouped |
| --- | --- | --- |
| A: markup TwineScript | 32 → 33 → 34 → 23 → 22 | 32, 33 and 34 follow up ticket 10 and edit the markup sites: 32 the attribute regexes in the parser and the classifier, 33 the `twinescript` site's completions, 34 the link and `data-passage` completions. 23 adds a `template-name` site inside the `markup` site and `?name` references in the parser's markup pass, so it goes after 34. 22 adds symbol kinds in the same modules as 23, plus ID completions in the argument-value generator, so it goes last. 32 and lane G both edit `sugarcube-parser.ts`, in different functions. Whichever lands second rebases. |
| G: macro walk | 29 → 40 → 31 → 35 → 36 → 37 → 38 → 41 → 42 | All change how `sugarcube-macro-walk.ts` erases unparsed text or walks macros, which the parser and the classifier share, or what the parser takes from it. 40 makes the parser take `<style>` blocks from 29's walk. 31 builds on 29's walk-owned erasure. 35 extends 31's shielding to the markup SugarCube matches first. 36 lets quoted strings in the tag pattern the walk matches span newlines. 37 adds `<svg>` contents to unparsed text, 38 warns on the macros 35's shields and 37's SVG blocks hide. 41 parses image markup in the `<style>` blocks 40 hands the parser, and 42 reuses 41's masking for stylesheet passages. Nothing else edits the macro walk in parallel. |
| H: macro versions | 26 | 26 edits `isMacroOffered`, `checkMacroAvailability`, the macro token code and `sugarcube/macros/`, which no other open lane touches. Lane G edits the parser's macro loop that calls them, and lane A edits the parser's attribute regexes. Whichever lands second rebases. |

**Worktree notes:**

- In a worktree, `@tt3/shared` resolves to the main checkout's `shared/` unless `client/` and `server/` get local `node_modules/@tt3/shared` symlinks. No ticket here should touch `shared/` as written. If one does (22 or 23 adding diagnostic codes), set up the links before trusting its tests.

**SugarCube source:** a clone of `tmedwards/sugarcube-2` is at `../research-src/sugarcube-2`, relative to the main checkout (`/home/sgranade/repos/research-src/sugarcube-2`). Use it instead of downloading SugarCube's source. It's checked out on `develop`, so read release code at its tag, such as `git -C ../research-src/sugarcube-2 show v2.37.3:src/markup/parserlib.js`, and cite the tag.

## Comments

- 2026-12-02: Notes for triage, written after `../sugarcube-api-catalog/` landed (branch `sugarcube-api-improvements`).
  - **Where the kinds are.** `sugarcube/sugarcube-api.ts` gives every entry a `SugarCubeApiKind`, but no export exposes kind by path. The flattened `SugarCubeApi` records (`path`, `kind`, `since`, …) are module-private, and the exported lookups carry only versions (`apiIntroducedIn`) or membership. Completions will need a new export, such as a `ReadonlyMap<string, SugarCubeApiKind>` or the flattened records.
  - **Where completions come from.** `generateApiAndFunctionCompletions` (`sugarcube-completions.ts`, around line 306) builds labels from three sources: `apiIntroducedIn` paths, `sugarCubeBuiltInFunctions`, and `storyDataObjects`. It dedupes them as a `Set` of label strings, then maps every label to `CompletionItemKind.Method`. To attach a kind, the dedupe has to key on label and keep a kind with it.
  - **Partial paths.** `apiIntroducedIn` excludes `object` entries, so a namespace label like `Save.browser` only appears when a member path is cut at the next `.`. Its kind has to come from a lookup of the cut path, which includes namespaces, not from the member it was cut from.
  - **Existing precedent.** Passage-name completions use `CompletionItemKind.Class` (`server/src/completions.ts`, `chapbook-completions.ts`), so mapping API objects to `Class` would look like passages. `Module` avoids that. Chapbook uses `Property` for insert properties and `Function` for inserts and modifiers. SugarCube variables use `Variable` and macros use `Function`.
  - **Suggested starting mapping** (for the grilling session to confirm): `object` → `Module`, `method` → `Method`, `function` → `Function`, `property` and `config` → `Property`, `story-data-object` → `Variable`. `task-object` is never completed today, because `apiIntroducedIn` leaves it out.
  - **Deprecation tag.** Deprecated entries are filtered out once the project's version reaches their deprecation version, so `CompletionItemTag.Deprecated` would only matter if that filter changes. Treat that as a separate decision. `deprecatedApis` has the data either way.
  - **Tests.** `sugarcube-completions.test.ts` has an `apiCompletionLabels(text, formatVersion)` helper in the "API" block. It returns labels only, so kind tests need a variant that returns `[label, kind]`. One existing test depends on item order (`Save.onLoad` before `Save.onSave`), and order follows catalog order.
  - **Unrelated gap** spotted in review: no test pins that `Config.navigation` isn't completed before 2.13.0 (its only member's version). It could be added in this work.
- 2026-12-02: Triaged and ticketed under `issues/`. Answers to the open questions:
  - **Kind mapping.** `object` → `Module`, `method` → `Method`, `function` → `Function`, `property` and `config` → `Property`, `story-data-object` → `Variable` (ticket 02). `Module` was picked for its meaning, a namespace of members rather than something constructed with `new`. Visual contrast with passage-name completions (`Class`) doesn't matter, since the two never share a list.
  - **Partial paths.** A completion that names a namespace (`Save.br` → `Save.browser`) takes the namespace's kind, looked up by the cut path (ticket 02).
  - **Deprecation tag.** Out of scope. Deprecated entries keep today's filtering.
  - **Found while triaging.** Typing a trailing dot (`Save.`) offers no members, because every member is cut back to `Save` (ticket 01, which blocks 02). API objects without members in the catalog (`Util`, `Browser`, `session`, ...) are never completed (ticket 04). Ticket 03 audits the API completions for other holes.
- 2026-12-02: Ticket 03's audit widened past API completions at the author's request. Tickets 05–24 in `issues/` now cover SugarCube completion holes in general (macro names, passage names, keywords, variables, passage headers), a tag completion hang that affects every story format (12), a context classifier that the context tickets build on (24), and a final scrub (25).
- 2026-12-02: Ticket 12's review found tag completions offered inside passage metadata when no tag list comes first. Ticketed as 27, in lane A between 12 and 21, since all three edit `generatePassageTagCompletions`.
- 2026-12-03: Ticket 15's review found `<</` in a `<<script>>` body offers nothing. Ticketed as 28, in lane D after 15. Decided in grilling: offer only `script` there, count any `<</` in the body (SugarCube doesn't lex it), keep script passages at nothing, and let the `macro-close-name` site win over ticket 09's script completions.
- 2026-12-03: Ticket 28's review found that a `<</script>>` or `<</` in a `/* */` comment in a `<<script>>` body is erased before the macro walk, so the parser and the classifier miss it. Ticketed as 29, needs triage.
- 2026-12-03: Amended ticket 28's decision that the closing tag generator infers a script body from the innermost open container. The script body rule stays in the macro walk (`MacroWalk.openScript`). The classifier puts a `closable` list on each `macro-close-name` site, so the closing tag generator no longer infers a script body from `openContainers`.
- 2026-12-04: Ticket 17's follow-up confirmed that an argument failing an `|`'s left side took that side's type, so `<<checkbox>>` values such as `"off"` were highlighted as keywords. Fixed as ticket 30 in lane C.
- 2026-12-04: Triaged 29. SugarCube finds every container's closing tag in the raw text, not only `<<script>>`'s, so 29 widens to all container bodies. Decided in grilling: unparsed text counts only if it ends before the next body boundary (terms in `GLOSSARY.md`), same-name opening tags nest even where they never run, and the macro walk owns erasure. Crossed nesting stays a known difference. Commenting out a macro's arguments was ticketed as 31. Both are in the new lane G.
- 2026-12-04: Ticket 10's follow-up grilling. SugarCube's HTML parsing lowercases attribute names, so `DATA-SETTER`, `@TITLE` and the like work there. Decided: match attribute names in any case in the parser and completions (ticket 32). Complete operators at the `twinescript` site, with setter rules for link setters and `data-setter` and expression rules for attribute directives (ticket 33). In the spots SugarCube passes to `evalPassageName` (a link's passage part, an image's link and source, `data-passage`), a path that starts with `$` or `_` completes variables only. Other paths keep passage names, and no APIs or operators are offered there. An optional parser hook lets SugarCube take link passage parts from the shared link code (ticket 34). All three are in lane A.
- 2026-12-04: Triaged 26. Decided in grilling: `MacroInfo.deprecated` becomes `string | true`, so a T3LT `deprecated: true` no longer needs the `"0.1"` sentinel or the 2.0.0 rule; `MacroInfo.availability` returns a reason the diagnostics can use, and `MacroInfo.isDeprecated` a boolean. In the new lane H.
- 2026-12-04: Triaged 23. Decided in grilling: templates get their own symbol kind, defined by literal `Template.add` names and referenced by `?name` in markup from 2.29.0 (ADR-0009, glossary **Template**). There's no undefined-template diagnostic, since SugarCube prints an unknown `?name` as text, and `?` isn't a trigger character. In lane A after 34.
- 2026-12-04: Triaged 22. Decided in grilling: audio tracks, groups and playlists get a symbol kind each, defined by the audio macros and literal `SimpleAudio` collection `add` calls, referenced in the audio macros and in audio selectors (ADR-0010, glossary terms). No undefined-ID diagnostic, and a macro-and-argument table instead of T3LT parameter types. In lane A after 23; lane C is finished.
- 2026-12-04: Phase 2 is complete. Every ticket in lanes C (07, 16, 17, 30), D (14, 15, 28), E (09), F (19, 18, 20, 08) and A (10) is done and on `sugarcube-api-improvements`. Phase 3 starts: lanes A, G and H can run in parallel. Lane G can start 29 now, but 31 still needs triage before G reaches it.
- 2026-12-04: Triaged 31. Decided in grilling: the macro walk takes whichever starts first, a complete macro tag or unparsed text, so openers inside a tag are part of it, and in the classifier a tag still being typed shields its own openers. Links and HTML tags shield openers too (ticketed as 35), and our tag pattern differs from SugarCube's (ticketed as 36). Both need triage and run after 31 in lane G.
- 2026-12-04: Triaged 35, retitled "Let markup SugarCube matches first protect unparsed-text openers". Decided in grilling: the macro walk's earliest-match scan also takes eight shields whole (links, images, HTML tags, `<svg>` tags, `@@` style CSS, naked variables with accessors, URLs, `//` italics), so they hide openers and macro tags alike, as in SugarCube. Only complete markup shields, body boundaries still come from the raw text, and the walk owns the matchers. The glossary's **Unparsed text** lists them. `<svg>` contents as unparsed text is ticket 37, and a warning on macros a shield hides is ticket 38. Both need triage and run after 35 in lane G.
- 2026-12-04: Triaged 37. Decided in grilling: follow SugarCube 2.37.3 for every version, where an SVG block hides everything inside it except the special attributes and attribute directives of `<a>` and `<image>` elements with a `data-passage` attribute (the 2.38 alpha rewrites this and is left out). The macro walk takes SVG blocks in its earliest-match scan, with the same body-boundary rules as 35's shields, and the parser's attribute pass is unchanged. New glossary terms: **SVG block**, **Special attribute**, **Attribute directive**.
- 2026-12-04: Triaged 36. The tag pattern gains SugarCube's regex literal piece and lets quoted strings span newlines; the client's onEnter rules follow. The lazy-versus-greedy difference was dropped: it can't change which tags match, and a greedy body would break self-closing tags. Whether to warn when a regex literal swallows a `>>` went to ticket 38 as an open question.
- 2026-12-04: Triaged 38. Decided in grilling: a new `hidden-macro` warning goes on every hidden macro (new glossary term), a complete tag for a known macro inside any of 35's shields or 37's SVG blocks, with a message per location. Link setters keep `link-setter-ignores-macros`. 38 now waits on 37 too. Macro tags a regex literal swallows (from 36) are ticket 39, which needs triage and runs last in lane G.
- 2026-12-04: Triaged 39 and closed it as wontfix. The regex literal piece in SugarCube's macro tag regex is only in the 2.38 alpha; no release from 2.31.0 through 2.37.3 has it. 36 was retitled "Let quoted strings in macro tags span newlines" and now follows 2.37.3, as 37 does. The 2.38 alpha findings went to `.out-of-scope/sugarcube-2.38-alpha-behavior.md`. 39 left lane G.
- 2026-12-04: Lanes A and H of phase 3 are finished. Every ticket in lane A (32, 33, 34, 23, 22) and lane H (26) is done and on `sugarcube-api-improvements`. Lane G is still open.
- 2026-12-04: Ticket 29 is done on `lane-g-macro-walk`. The body boundary now follows SugarCube's nesting: it's the closing tag that ends an open container's body after same-name tags nest, not the first raw opening or closing tag (ticket text and glossary corrected, glossary adds **Inert macro tag**). The macro walk's scanning moved into a private `UnparsedTextScanner`. Not covered: the shared `findAndParseHtml` still blanks `<style>` blocks before the walk.
- 2026-12-04: Opened and triaged 40 from 29's review. The SugarCube parser's `findAndParseHtml` pass blanks `<style>` blocks before the macro walk, hiding closing tags inside them. Decided in grilling: the parser drops that pass and makes CSS embedded documents from the walk's `<style>` spans, following SugarCube 2.37.3's `styleTag` (attributes and any case accepted, an unclosed `<style>` hides nothing). Chapbook keeps `findAndParseHtml`. In lane G between 29 and 31. `[img[…]]` inside `<style>`, whose source SugarCube 2.37.3 evaluates like any image source, is ticket 41, which needs triage and runs last in lane G. The glossary's **Inert macro tag** no longer lists "hidden macro" under _Avoid_, since **Hidden macro** (from 38) is a different concept.
- 2026-12-04: Ticket 40 is done on `lane-g-macro-walk`. The SugarCube parser no longer calls `findAndParseHtml`; the macro walk marks `<style>` blocks with a `style` span kind, and the parser makes CSS embedded documents from those spans. A `<style>` block that a body boundary cuts off, or one with no `</style>`, is plain text and gets no CSS document.
- 2026-12-04: Opened 42 from 41's triage. SugarCube 2.37.3's `StyleWrapper` rewrites `[img[…]]` in `stylesheet`-tagged passages (the Story Stylesheet in twee) to `url("…")`, using the source as literal text, but the extension hands the raw text to the CSS service, which reports errors on it. The shared parser handles stylesheet passages before the story format sees them, so the SugarCube parser's own `stylesheet` branch never runs. 42 needs triage and runs after 41 in lane G.
- 2026-12-04: Triaged 41. Decided: mask each fully parsed `[img[…]]` in a `<style>` block's CSS document with a same-length `url(…)`, reuse the image-source handling without the link, setter or malformed-link diagnostic, and leave matches that don't parse fully alone, as SugarCube 2.37.3 does.
- 2026-12-04: Triaged 42. Decided: `StoryFormatParser` gets an optional `parseStylesheetPassage` hook that the shared parser calls for stylesheet passages, falling back to today's CSS document. SugarCube's hook masks `[img[…]]` with 41's masking, and its unreachable `stylesheet` branch is removed. Chapbook and Harlowe are unchanged.
- 2026-12-04: Ticket 31 is done on `lane-g-macro-walk`. The macro walk takes whichever starts first, a complete macro tag or unparsed text, so an opener inside a tag no longer hides the text after it. The classifier reads a named tag being typed from the raw text. A `/* */` inside a complete tag is now part of the tag's arguments rather than erased.
- 2026-12-04: Ticket 35 is done on `lane-g-macro-walk`. The macro walk's earliest-match scan also takes shields whole (links, images, HTML and `<svg>` tags, `@@` style CSS, naked variables with accessors, URLs, `//`), so they hide comment and no-parse openers and macro tags. The classifier skips a `<<` inside a complete shield.
- 2026-12-04: Domain-modeling after 35: the glossary adds **Claimed markup** for what the tickets called shields (macro tags excluded; a rejected link or image's opener included), and **Hidden macro** now means a tag that starts inside claimed markup, so `[[<<print 1>>` is hidden. Completions still offer macro names at `[[<<pr|`. The code and tickets 37 and 38 use the new term, and 38 gains a row for it.
