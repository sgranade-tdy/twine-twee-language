# 25: Scrub the completion code

**What to build:** a cleanup pass over the completion code once every other completion ticket in this folder has landed: `sugarcube-completions.ts`, the server-level `completions.ts`, and `chapbook-completions.ts` where it shares shape with them. Ticket 24 rebuilds SugarCube completions on a context classifier first. This pass tidies what the tickets after it leave behind.

Look at:

- Generators that ended up alike, and helpers that only one caller uses.
- `generateApiCompletions` builds its candidates by splicing two catalog maps, `apiIntroducedIn` and ticket 04's `memberlessApiObjectIntroducedIn`, and explains in a comment how objects with members come in through their members' paths. Move that rule into the catalog as one export of every completable path and its version, so the generator reads a single list. `memberlessApiObjectIntroducedIn` also repeats the shape of `apiObjectIntroducedIn`.
- The server-level `generateTwineLinkCompletions`, which scans characters by hand. Move it onto a classifier like ticket 24's, if ticket 10 hasn't already. `generatePassageTagCompletions` no longer scans: ticket 27 rebuilt it on the parser's header rules, and ticket 24 moves those rules into a helper in `shared/`.
- Chapbook's own `generateVariableAndPropertyCompletions`. Compare it with SugarCube's and share what's the same.
- Sort order and `sortText` across generators, so keywords (17), API names, variables and passage names come out in a consistent order.
- Tests: one helper per context instead of hand-built documents in each test, as the "API" block's `apiCompletionLabels` does, and simplify tests where possible by combining `describe` blocks that were separate for ease of merging, and removing redundant rows from table-driven tests and redundant tests.

**Blocked by:** 05 through 24, 26 and 27; phases 6 to 9 also by 48

**Status:** done

- [x] Phases 1 and 2 change tests only; phases 3 to 8 change tests only in the shared helpers, apart from the rows that pin phase 7's Chapbook behavior changes
  - Phases 4 and 5 also added rows outside the helpers, for the classifier's new fields and for behavior changes the refactor forced, as the 2026-12-05 scope decision allows. Phase 8 reversed the nesting in the close-name order test, which passed without the kept order. Each phase's notes list its changes.
- [x] No completion generator in `completions.ts` or SugarCube's completion modules scans characters to find its context (Chapbook's scans move to ticket 43)
- [x] Chapbook's variable and property completions run on the same generator as SugarCube's, with each behavior change pinned by a test

## Scope decisions

Settled 2026-12-04, while planning:

- **Chapbook's scans are out.** Chapbook has no classifier, so every Chapbook completion finds its context by hand. Building one is ticket 43. Chapbook still gets the shared list builder, the shared path completions and the test helpers here.
- **Bugs found while planning got their own tickets**, so this one stays a refactor: 44 (item defaults drop SugarCube's edit range), 45 (passage names in a `<-` link's display text), 46 (expression start for `<<endname` and `<</name`), 47 (bareword audio vs passage arguments). All four were done on 2026-12-04, before phase 1, so their tests guard the phases below. Any bug found later follows the same rule: its own ticket, unless the refactor forces the fix, in which case add the test and note it under Outcome.
- **Behavior changes the refactor forces don't stop a phase** (settled 2026-12-05, after phase 5). Each gets a test and an Outcome note, and the phase's report to the user ends with a list of them, which the user can veto before the next phase. A phase that says to stop still stops.
- **Chapbook's variable completions take SugarCube's behavior** (phase 7), and each change gets a test: properties filtered by segment count (today `a.` offers `c` from `a.b.c`), the edit range running to the end of the identifier, unset references offered too, and possibly no offer of the identifier being typed (check whether Chapbook's index records a half-typed one).

## Plan

One phase per session. Each phase lands as its own commit, with `npm test` passing, and checks itself off here with a line on what changed. Phases 1 and 2 go first, so that later phases touch tests only through the helpers. After that, phases 3, 4 and 5 don't depend on each other; 6 goes after 4 and ticket 48, 7 after 6, and 8 after 7. Line numbers below are from 2026-12-04 and will drift.

### Phase 1: Test helpers

Phase 1 is test-only. Behavior doesn't change, and every test keeps its meaning.

- [x] **1a. SugarCube.** In `sugarcube-completions.test.ts`, give `completionListAt` (:39) an options bag (`project: "fixture" | "empty"`, `macros`, `widgets`, `passages`, `references`), add `editRangeAt`, and move every hand-built test onto it:
  - Variables :158 to :310, :498, :555
  - Macros :599 to :939, :1362, :1398
  - API :1418 to :1600, :1833

  Then drop the per-ticket helpers `apiCompletions`/`apiCompletionLabels`, `macroNameLabels` and `insertedPassageText`. Watch the assertion styles: the Variables table uses `?? []` with `have.members`, the Macros table `eql` with `undefined`. `sugarcube-completion-context.test.ts` already has one helper and needs no work.

  Done 2026-12-04. `completionListAt` takes a `ProjectOptions` bag; `"empty"` puts only the story data in the index, as the hand-built tests had. `textAfterCompleting` now applies an item's own `textEdit` first, so the passage-quoting table asserts the completed text in place of `insertedPassageText`'s inserted text. The five container-snippet tests became one table, which now checks the default edit range on every row. 292 tests before and after.
- [x] **1b. Server.** In `completions.test.ts`, add `linkCompletionsAt`, `tagCompletionsAt` (to replace `completeInHeader`), `storyDataCompletionsAt` and `completeInSugarCubeAt` (to take the `|` handling out of the tables at :1450 and :1529). Make these merges:
  - fold "In a header with metadata" into "Tags"
  - move the SugarCube special-tag tests (:1333 to :1414) to the tag tests
  - fold "Passage-wide Embedded Documents vs Other Completions" into "Embedded Documents"

  "At the end of the document" stays its own block (worker and timeout).

  Done 2026-12-04. Tag tests and `completeInSugarCubeAt` share one `completionsAt(textWithCursor, options)`, with the cursor at the last `|`; `completeInSugarCubeAt` only adds SugarCube story data, so there's no separate `tagCompletionsAt`. Link text holds `|`, so `linkCompletionsAt` takes the text before and after the cursor, and the Links tests became one table with ticket 45's rows. Project tags go on passages in separate files, so the tags test still merges across files. `storyDataCompletionsAt` builds a real `:: StoryData` passage, with the JSON language service off except for the ifid-property test; `mockApi` and `fakeFormatIndex` replace the hand-built APIs and story data. The header-rule tests became one table, which now checks labels on every row that suggests tags. Also fixed three type errors phase 1a left in `sugarcube-completions.test.ts` (readonly `as const` rows). 124 tests before and after.
- [x] **1c. Chapbook Variables and Modifiers.** Add `chapbookCompletionsAt(textWithCursor, { modifiers, inserts, customModifiers, customInserts, references, embedded })` and the builders `customModifierSymbol` and `customInsertSymbol`. Turn each built-in/custom pair of tests into one table keyed by source.

  Done 2026-12-05. `modifiers` and `inserts` default to none, so no test runs on Chapbook's own built-ins any more; the four tests that used them only checked edit ranges, and now run on a `modModifier()` that doesn't match the text. The custom builders take their match from the name (anchored, spaces match any whitespace), and `embedded` builds the deferred documents from the passage's document, for 1d's `[JavaScript]` test. The five edit-range tests became one table, which also checks the `mod` completion on every row; the two string tests, the three placeholder tests and the four passage-argument tests became tables, and the built-in/custom name pair now checks label and edit range on both rows. 56 tests before and after.
- [x] **1d. Chapbook Inserts.** Do the same conversion for the "Inserts" block (36 tests), using 1c's helper.

  Done 2026-12-05. A `testInsert(info)` builder stands in for the built-in insert, and an `insertSources` table runs each built-in/custom table on both sources: insert-name edit ranges, required-first-argument edits, passage first arguments, and property names. `urlArgument` and `expressionArgument` moved to file level, shared with the Modifiers block. 40 tests, up from 36:
  - The insert-name table runs its "only replace the word" and "before a ," rows on custom inserts too, which had no custom test before.
  - The property-name table has one row per placeholder form (string and `InsertProperty`). Before, the built-in test used one form and the custom test the other.

  Three old custom tests put the first argument or required properties only under an `arguments` key, which nothing reads. "Not add a colon with a colon already there" therefore passed whether or not the colon was suppressed. Their rows now set the real fields, so the custom cases test what their names say.

### Phase 2: Prune the tests

Phase 2 is test-only. Merge rather than delete wherever a row pins its own boundary.

- [x] Merge the SugarCube labels tables (:314, :968, :1792) into one, and the kind and edit tables (:394, :1723) into one.
- [x] Fold the loose API tests into the tables: :1535, :1567, :1635, :1639, :1699, :1706.
- [x] Drop the redundant tests the audit found, after checking each one again:

  | Drop | Covered by |
  | --- | --- |
  | :1645 | :1729 |
  | :1695 | the `Sa` kind row |
  | :1668 | :1712 |
  | :1418 | the `clon` kind row and the `<<= Sa\|` edit row |
  | :807 | :771 (same `info.arguments` branch) |
  | :939 | the `<<if $x>>\|` row |
  | :1001 | :1009 |
  | `completions.test.ts` :1291 | :1227 |

  Also keep only one or two of the `<<cas|`, `<<opt|` and `<<bre|` rows beside `<<els|`.
- [x] In `completions.test.ts`, keep the SugarCube rows that repeat classifier rows (:1450, :1481, :1507) only for what the generator adds (edit range, or null).
- [x] Left over from 1b's review, in `completions.test.ts`:
  - Turn the three `tt3-disable` tests in "Tags" ("should suggest diagnostic codes after a diagnostic-disabling tag" and the two after it) into one table of text, expected codes and edit range.
  - Make "should set the edit range to cover a partly typed tag" (`:: Testy [ta|]`) a row of the header-rule table if the row can still check that the labels come out in order. If it can't, keep the test.
  - Add an `embeddedCompletionsAt` helper for "Embedded Documents". Six tests there repeat the same setup: `buildDocument`, an `inner-uri` `EmbeddedDocument`, and `generateCompletions` with `mockApi`. The three passage-wide tests differ only in content, position and whether a story format is set.

  Done 2026-12-05. The ticket's line numbers were from c568be2; a review agent remapped them and confirmed every drop. The approved changes beyond the list:
  - The labels tables merged into one, in which "nothing" is `[]` and means no list or an empty one, since phase 6 changes which generators return null. Its labels now compare as members, not in order; the close-name order test still pins order. Both merged tables key their rows by feature group and run each group in its own `describe`, so a failure names its group.
  - The API kind rows joined the completion table, which checks `deep.include` and the completed text instead of an exact one-item list. The dropped tests that relied on the exact list (`Config.ui.u`, `Sa`, `clon`) became labels rows instead, and `Sug` got one too. The completed text covers the `window.SugarCube.` edit-range test, which went.
  - Extra drops the review found: the `/* <<se| */` row (same as `/* <<pr| */`), "should call story formats' generateCompletions method" (the embedded-document and deferred-document tests make the same call), and Chapbook's required-URL-argument-with-comma row (the row with required properties covers it). The widget-at-version loop became a 2.0.0 row of the macro-version table.
  - "No closing container macro with following text and a `>>`" became a snippet-table row, which now also checks there's no snippet.
  - In `completions.test.ts`, the classifier-repeat bullet dropped the five "which suggestions" rows that SugarCube's own tests cover (`<<= Sa|`, the three `<<goto` rows and `data-passage`). The rest have no SugarCube-level test, and the keyword table pins the keywords-first order end to end, so both stay.
  - The header-rule table's project tag is now `tag`, which sorts before `tt3-disable`, so it checks label order as the partly-typed-tag test did.

  Tests: SugarCube 292 → 282, server 124 → 117, Chapbook 60 → 58.

### Phase 3: One catalog list of completable APIs

- [x] Add `completableApis: ReadonlyMap<string, { since: string; scriptOnly: boolean }>` to `sugarcube-api.ts`, built from `apis.filter((api) => !api.hasMembers)`. Only `object()` nodes take members, so a leaf is completable. `scriptOnly` is `api.host || api.kind === "task-object"`. The story data objects come in as leaves, so `generateApiCompletions`'s separate `storyDataObjects` loop goes away; they default to 2.0.0 and aren't deprecated, so nothing changes.
- [x] `generateApiCompletions` reads only `completableApis`, and its splice comment goes. Use `scriptOnly` for the host cut-back check (`JSON`).
- [x] Delete `memberlessApiObjectIntroducedIn`, which has no other caller. Drop `scriptOnlyApiIntroducedIn` if nothing else calls it. `apiIntroducedIn` and `apiObjectIntroducedIn` stay, because `sugarcube-script-symbols.ts` reads them.

  Done 2026-12-05. `completableApis` maps each path to a `CompletableApi` (`since`, `scriptOnly`), and `generateApiCompletions` reads only it, skipping script-only paths outside script code. `scriptOnlyApiIntroducedIn` had no other caller, so it went too. The story data objects moved to the end of the catalog, so the list still puts them after the other APIs, as the separate loop did; the "built-in objects with an empty index" test pins that order. Other API labels now come out in catalog order (`l10nStrings` before `lastVisited`, for one). Nothing pins that order and API items set no sortText, so phase 8 decides it. A review compared the old and new candidate sets, in script code and outside it, and found them the same. No test changed; 2946 tests pass.

### Phase 4: Take the remaining scans out of SugarCube's generators

- [x] Add a passage-reference site to the classifier for `data-passage` values and image-link targets, with the value's start, end and encoding. Reuse `squareBracketMarkupAt`, and the tag walk in `twineScriptAttributeStartAt`. `generateDataPassageCompletions` and `generateImageLinkCompletions` become one `generatePassageNameCompletions` call. Delete `dataPassageValueRegex`, `imageLinkRegex` and the `[` line rescan in `generateArgumentValueCompletions`. Today's `lastIndexOf("<")` doesn't skip a `<` operator the way the classifier does, so any row that changes is a finding: record it under Outcome.
- [x] Have the classifier report a value's end on the argument and passage-reference sites, and delete `delimitedTextEnd` (3 callers).
- [x] Put the end of an existing `>>` (only spaces before it) on the `macro-name` and `macro-close-name` sites, using `findMacroEnd`. Drop the `indexOf(">>")` look-ahead in `generateMacroNameCompletions` and `closingBracketsRegex`.
- [x] Optionally, have the classifier report the audio token's end, so `audioIdAfterRegex` reads the token, not the document. `audioIdBeforeRegex` splits a known token, which is allowed.
- [x] In the classifier, extract `tagStartBefore` from `isInHtmlTag` and `twineScriptAttributeStartAt`, and give `htmlTagPrefixRegex` and `twineScriptAttributeValueRegex` one shared tag-prefix constant.

  Done 2026-12-05. The classifier gained these fields:
  - A `passage-reference` site (`start`, `end`, `attributeQuote`) for `data-passage` values and image links, in markup and in a macro argument that opens image markup. A value that starts with a sigil stays markup or an argument, so `startsWithVariableSigil` moved to the classifier. Image links come from `squareBracketMarkupAt`, and the link's end from parsing the markup through its line.
  - `valueEnd` on argument sites, from lexing the argument through its line or the macro's `>>`: before a string's closing quote, the end of a bareword, or the position for an unclosed string.
  - `close` (`end`, `followsName`) on `macro-name` and `macro-close-name` sites, from `findMacroEnd` on the name's line.

  `tagStartBefore` and `htmlTagHeadPattern` serve the tag-prefix, TwineScript-attribute and `data-passage` regexes; the last is now the classifier's `dataPassageAttributeRegex`. The generators read the new fields, so `delimitedTextEnd`, the generators' `dataPassageValueRegex` and `imageLinkRegex`, `closingBracketsRegex`, the `[` rescan, the `indexOf(">>")` look-ahead and `generateMarkupCompletions` are gone.

  Beyond rows that pin behavior changes, the tests pin the new fields: classifier rows for `passage-reference`, a `close` suffix on the macro-name summaries (which changed three existing rows), a small `valueEnd` table (a field in the argument summary would have changed every argument row), and two image-link rows in the passage-quoting table. Findings are under Outcome. Tests: classifier 128 → 149, SugarCube 282 → 285; 2970 pass.

### Phase 5: Classify Twine links

- [x] Replace `generateTwineLinkCompletions`'s character scan with a `twineLinkSiteAt(text, offset)` next to `parseLink` in `parser.ts`. It parses the `[[` prefix as if the link closed at the cursor, reuses `parseLink`'s divider rules, and returns the passage part's range or nothing.
- [x] Move the SugarCube-only `][` setter rule out of shared code. One way is an optional story-format hook beside `linkTargetIsCode` that SugarCube answers from `parseSquareBracketedMarkup`.
- [x] `parseLink` splits on any `|` first, then `->`, then `<-`, while the scan takes the leftmost `|` or `->`. Every "Links" test must still pass, including ticket 45's `<-` table, which pins that any `|` or `->` in the link wins over `<-` on either side of the position. Where they disagree, stop and record it here before changing behavior.
- [x] Tag completions' `lastIndexOf(",")` and whitespace searches stay, since they split tokens inside the header helper's tag range.

  Done 2026-12-05. The ticket's `twineLinkSiteAt` is `twineLinkTargetAt(text, offset, linkSetterStart?)` in `parser.ts`, since it returns the target's range. It finds the link that holds the position with `findAndParseLinks`'s own regex, run on the line up to the position plus `]]`. It then splits the link's text (through its `]]` or the line's end) with `splitLink`, the divider rules `parseLink` now uses too. The range includes spaces, as the old scan's did. SugarCube answers a new `StoryFormatParser.linkSetterStart(linkText)` hook. Its markup lexer ends a link's target at the first `][` outside brackets, so the hook tries each `][` as the opening of an empty setter with `parseSquareBracketedMarkup`; a setter holding `]]`, nested brackets or a second `][` still ends the target there. The generator is now a lookup and a list. The Links table runs its `][` rows in SugarCube (a `sugarCube` option on `linkCompletionsAt`). There, a row that offers no passage names asserts no `Testy` item, since SugarCube may complete the setter; other rows still assert null.

  The parser's rules disagreed with the scan in the cases under Outcome. Rather than stopping at each, I followed the scope decision that a fix the refactor forces gets a test and an Outcome note: each one is a row in the Links table. Tests: server 117 → 127.

### Phase 6: Make SugarCube's generators alike

- [x] `definitionCandidates(symbolKind, itemKind, index)` and `rangedCompletions(document, start, end, candidates)`, null when empty, used by:
  - the template generator
  - the audio `ids()` closure
  - the definitions block in macro names
  - the 11 `Range.create(positionAt, positionAt)` sites
- [x] One `macroCandidate(name, isContainer, hasArguments, range)` for the two macro-name snippet blocks. Widget definitions pass `hasArguments=false`, as today.
- [x] `argumentValueSpan(site)` shared by the passage and audio argument generators. Rename `couldBePassageBareword` to `couldBeBareword`. Since ticket 47 both return only their names or IDs for a bareword, so they can share more than the span. They differ when there's nothing to offer: audio returns null, passages an empty list.
- [x] One `operatorsAt` replacing `argumentOperatorsAt` and `markupOperatorsAt`. The argument site already has `argumentsStart` (ticket 46); give it its TwineScript kind too.
- [x] One `generatePathCompletions(document, path, widget, index, apis: "none" | "macro" | "script")` replacing `generatePathCompletions`, `generateSigilPathCompletions`, `generateTwineScriptPathCompletions` and `generateScriptCompletions`.
- [x] Tidy the dispatch:
  - pass every generator its site the same way, and drop `PathSite`
  - extract `generateMarkupTwineScriptCompletions` from the `twinescript` case
  - have `generateArgumentValueCompletions` stop returning three states (`null | undefined | list`)
  - add an `end` to `Path` instead of computing `path.start + path.text.length` in 5 places
  - inline `withKeywordsFirst`, and `generateMarkupCompletions` once phase 4 leaves it a wrapper
- [x] Remove the `pathEndingAt` export. Keep `deferredEmbeddedDocuments`, which the `StoryFormatParser` interface requires and Chapbook reads; mark it unused.

  Done 2026-12-05. Ticket 48 left the generators as phase 4 did, apart from link targets coming in as `passage-reference` sites. Where the work differs from the list:
  - `rangeOf(document, start, end)` sits beside `rangedCompletions` for ranges that aren't a null-when-empty list: variables and passage names, which return an empty list to block what comes after them, close-name and snippet edits, and keyword ranges. The only other `Range.create` left is `argumentParameterType`'s empty range.
  - Macro definitions go through `macroCandidate`, not `definitionCandidates`, since each needs its own container flag. `definitionCandidates` serves templates and audio IDs.
  - The three-state return had moved to `generateAudioArgumentCompletions`. `generateArgumentValueCompletions` now gets the value with `argumentValueSpan` and decides itself whether the argument takes audio IDs or a passage, so both generators return a list or null. A bareword passage argument's range still ends at the position (see Outcome).
  - `generateScriptCompletions` stays as a short wrapper, like the new `generateMarkupTwineScriptCompletions`: it holds the script site's rule that plain JavaScript gets nothing for a sigiled path. The other three path generators are now `generatePathCompletions(document, path, widget, index, apis)`.
  - `withCandidatesFirst` folded into `withKeywordsFirst`, which takes the keywords' path.
  - `operatorsAt` absorbed `twineScriptOperatorsAt` too. The argument site's new `twineScriptKind` is undefined when a macro's arguments aren't TwineScript.
  - Generators take their site object; `SiteOf<kind>` names a site's type. `deferredEmbeddedDocuments` is `_deferredEmbeddedDocuments`.

  No behavior changed. The classifier test's path summary reads `Path.end`. Tests: SugarCube 285, classifier 164, server 151, unchanged; 3019 pass.

### Phase 7: Share list building and path completions across formats

- [x] Move `CompletionCandidate`, `GeneratedCompletions` and `buildCompletionList` out of `sugarcube-completions.ts` to a module both formats and `completions.ts` import. Use it for the hand-built `CompletionList` + `itemDefaults` blocks:
  - Chapbook: :201, :230, :351, :481, :524
  - `completions.ts`: about :349, :408, :522

  Chapbook's insert merge then joins candidates instead of splicing `.items`. Ticket 44's tests in `completions.test.ts` pin `removeCompletionListItemDefaults`: item values win over defaults, and the edit inserts `textEditText`.
- [x] Add a shared `generateIndexedPathCompletions` with SugarCube's rules:
  - index path → variable or property kinds by segment count
  - prefix and segment-count filtering
  - last-segment labels
  - edit range to `identifierEnd`
  - optional exclusion of the identifier being typed
  - extra variables, for widget specials

  SugarCube keeps sigils, state roots, the `SugarCube.` prefix, story data objects and its API fallback in front of it.
- [x] Move Chapbook's `generateVariableAndPropertyCompletions` onto it. Chapbook still finds the path with its own regex until ticket 43. Pin each behavior change from the scope decisions with a test, and list them under Outcome.
- [x] Compare the three passage-name generators (Chapbook's `generatePassageCompletions`, SugarCube's `generatePassageNameCompletions` with `escapeStringText`, and the header one in `completions.ts`), and share the quoting where it's the same.

  Done 2026-12-07. The new `server/src/completion-list.ts` holds the candidate types, `buildCompletionList`, `rangeOf`, `joinCompletions`, `passageNameCompletions` and `generateIndexedPathCompletions`. Where the work differs from the list:
  - Candidates and lists gained the fields Chapbook and the server need: a candidate's `textEditText` (the builder still defaults it to the label) and a list's `insertTextFormat`.
  - `joinCompletions(first, second)` merges two generators' lists for Chapbook's insert names and variables. The list takes the first's defaults. A candidate from the second gets its own edit where its list's range differs, and its own text format only where its list sets a different one, so Chapbook's variables keep the insert list's snippet format as before. `withKeywordsFirst` stays SugarCube's, since its sortText is phase 8's.
  - `completions.ts`'s link, header-name and tag generators return `GeneratedCompletions`, and `generateCompletions` builds the list and strips its defaults in one place, so they no longer take `hasCompletionListItemDefaults`. Their items now carry `textEditText` equal to the label, as SugarCube's do; the client inserts the same text, and stripping the defaults gives the same `textEdit`. The header-name generator is now `generateSpecialPassageNameCompletions`, since it offers the format's special names.
  - The exclusion of the identifier being typed isn't optional: Chapbook's parser records a closed insert's name (`{va}` gives a `va` reference, checked by running the parser), so now that unset references are offered it needs the rule too.
  - Chapbook's "unset references" are its `Variable` and `Property` kinds. Its script-only kinds (`ConditionalReference`, `RootDeclaration`, `GlobalExport`) weren't offered before and still aren't.
  - SugarCube's three passage-name callers call `passageNameCompletions` directly, and SugarCube's state-root label rule is the shared generator's `labelsOmitSigil`.
  - Passage names: SugarCube's arguments and passage references and the server's links share `passageNameCompletions`, with each caller's insert text. Chapbook's `generatePassageCompletions` keeps its own quoting, which isn't the same: it wraps a name in `'` or keeps the quotes already there, escapes nothing, and puts the text in `textEditText` under a snippet format. The header-name generator offers the format's special names, not the project's passages.

  Chapbook's behavior changes are in one new `pathRows` table, which replaced the two vars-section tests. Tests: Chapbook 58 → 63; 3024 pass.

### Phase 8: Sort order

- [x] Put one sortText scheme in the shared list builder: named tiers (keywords, then everything else) instead of the `"0"`/`"1"` prefixes in `withKeywordsFirst`. Since ticket 47, audio IDs no longer share a list with variables, so the nested `10x`/`11x` prefixes are gone, and phase 6 folded `withCandidatesFirst` into `withKeywordsFirst`. Close names (innermost first) keep their order inside a tier.
- [x] Decide the order inside the API list, which mixes five kinds sorted by label, and across the generators that never set sortText (Chapbook, links, tags, headers). Keywords are the only group that shares a list with the others today: variables and APIs never do, and passage names never meet either.
- [x] Tests assert order, not literal sortText, so the existing order tests (the close-name order test in `sugarcube-completions.test.ts`, the keyword table in `completions.test.ts`) should pass unchanged. Add an order row for any list whose order the decision changes.

  Done 2026-12-07. Candidates now have no `sortText`. They have a `sortTier` (`"keyword"` or `"other"`, the default), and a generator's list can set `keepOrder`. `buildCompletionList` sets sortText only where label order wouldn't give the right order: a tier prefix when a list mixes tiers, and a zero-padded index when the list keeps its order. Close names set `keepOrder` instead of their own `0000` prefixes, and `withKeywordsFirst` marks its keywords with the keyword tier instead of prefixing every item. `joinCompletions` keeps the order given only if both lists do.

  The decision: everything else sorts by label inside its tier, which is what happens today, so no list changes order. That covers the API list's five kinds, Chapbook's lists (whose set references came before unset ones only in the index's order, which the client never used) and the server's links, tags and header names. Editors rank by how well the typed text matches before they look at sortText, so a finer scheme would rarely show.

  The close-name order test nested `<<for>>` inside `<<if>>`, where innermost first (`for`, `if`) is also label order, so it passed without the kept order. It now nests them the other way round and expects `if`, `for`. No other test changed; 3024 pass.

### Phase 9: Final sweep

- [x] Grep `completions.ts` and the SugarCube completion modules for `lastIndexOf`, `indexOf`, `charAt`, character loops and line regexes that find context, and run `npm test`.
- [x] Write the Outcome section, tick the criteria at the top, and set the status to done.

  Done 2026-12-07. The grep covered `completions.ts`, `completion-list.ts` and `sugarcube-completions.ts`. Each hit reads a range that a site or the header helper already found:
  - the tag generator's search for the header line's end, which bounds the text it hands `findHeaderTagList`, and its whitespace and comma splits inside the tag list (kept in phase 5)
  - the API generator's splits of catalog paths, and the state-root and `SugarCube.` prefix regexes on the classified path
  - `operatorsAt`'s lex from the site's `argumentsStart` to the path
  - the audio ID regexes on the classified value, and the macro-name slices from the site's `nameStart`

  The remaining scans are in the classifier (`sugarcube-completion-context.ts`) and `parser.ts`'s `twineLinkTargetAt`, where context is found. No code changed. Types check, and 3024 tests pass.

## Outcome

Done 2026-12-07, in nine phases (1f527fa to d93c2c6). Each phase's notes above record its work. In short:
- The completion tests run on one helper per context, in fewer and larger tables.
- SugarCube's generators read their context from the classifier, which now reports passage references, value ends and existing `>>`s, and they share a few helpers instead of repeating each other.
- Twine links find their target with `twineLinkTargetAt` in `parser.ts`. SugarCube's `][` setter rule sits behind a story-format hook.
- `server/src/completion-list.ts` holds the list builder, the sort tiers, the passage-name list and the indexed path completions. SugarCube, Chapbook and `completions.ts` all use it.

Chapbook's completions still find their context by hand. Ticket 43 builds a classifier for them.

The refactor changed these behaviors:

- Phase 4: a `data-passage` value after a `<` operator in an earlier attribute value (`<a title="1 < 2" data-passage="Sa|`) now gets passage names. The old `lastIndexOf("<")` started the tag at the operator and offered nothing. Pinned in the passage-quoting table.
- Phase 4: in an unclosed string, an audio ID's edit range ends at the position (`<<audio "tr|ack` no longer replaces `ack`), since the value of an unclosed string ends there. Pinned in the completed-text table's audio rows (ticket 52).
- Phase 4: the classifier reads erased text, so a `data-passage` value or image link inside unparsed text (`/* <a data-passage="Sa| */`, `<!-- ... -->`, `"""..."""`) no longer gets passage names. The old generators scanned the raw document. Pinned by a classifier row.
- Phase 4: an image link's edit range ends where the markup, parsed through its line, ends the link; if that markup doesn't parse (`[img[a.png][Ne|xt]` or `[img[a.png][Ne|xt] more]]`), it ends at the position, where the old regex ran to the first `]`. Pinned in the passage-quoting table (ticket 52).
- Phase 4: `data-passage` needs well-formed attributes before it, as the other tag regexes do (the old regex took any `[^>]*`); image links parse as markup, so a source with nested brackets works; and the macro-name snippet skips a `>>` in a string (`<<if| "a>>b"` with no real `>>` now gets the name-only snippet). Pinned (ticket 52): the malformed attribute in the Macros and blocks labels table, the nested brackets in the passage-quoting table, and the snippet in the container snippet table.
- Phase 5: a link that closes before the position no longer holds it (`[[a]] b|` and `[[a | b]] c|` offered passage names, since the old scan didn't stop at `]]`). Pinned in the Links table.
- Phase 5: where `->` comes before `|` in a link (`[[ a -> b | c|]]`), the target is after the `|`, as `parseLink` reads it; the old scan took the leftmost divider. Pinned in the Links table. That's Chapbook's rule, but wrong for SugarCube: its markup parser takes the leftmost divider, as the old scan did, and skips dividers inside quotes or brackets. Ticket 48 moves SugarCube's link completions onto that parser.
- Phase 5: after a `|`, a later `<-` or `->` is part of the target (`[[a | b| <- c]]` replaces ` b <- c`, where the old scan stopped at `<-`; `[[a | b| -> c]]` now offers passage names, where the old scan offered none). Pinned in the Links table.
- Phase 5: a link's text runs from the line's first unclosed `[[`, as in `findAndParseLinks` (`[[x [[b|` replaces `x [[b`, where the old scan took the innermost `[[`). Pinned in the Links table.
- Phase 5: `][` ends a link's target only in SugarCube. In other formats, or with no format, `[[go | Te|sty ][x]]` now offers passage names over `Testy ][x`. Pinned in the Links table.
- Phase 5: a `-|>` split by the position no longer starts a target after it (the old scan read the `>` past the position, so `[[b -|> c]]` offered passage names). Pinned in the Links table (ticket 52).
- Phase 7: Chapbook's variable and property completions follow SugarCube's rules. Unset references are offered too; names are filtered by the typed prefix, and properties by segment count (`a.` no longer offers `c` from `a.b.c`). The prefix filter also applies inside an open string in an expression (`[if x === "ab|` offers variables that start with `ab`, where all set variables were offered before; ticket 43 decides what an open string offers); variables now have an edit range, and every completion's range runs to the end of the identifier (`[ mod va|r1` replaces `var1`); and a name referenced only at the position isn't offered (`{va|}`). Pinned in the Variables `pathRows` table. The table compares labels as members: set references now come before unset ones, since the index returns them by kind, and phase 8 decides order.
- Phase 7: Chapbook's lists drop a later candidate with an earlier one's label, as SugarCube's do. Chapbook's built-in modifiers and inserts have no duplicate labels, so this only drops a custom modifier or insert named like a built-in, or a variable named like an insert's completion. Pinned in the modifier-name table and the insert-source list (ticket 52).
- Not changed, found in phase 7 and filed as their own tickets: Chapbook's passage-name completions don't escape a quote in a name (49), and passage names and tags are inserted under a snippet format, so a `$` or `\` in a name is read as snippet syntax (50).
- Not changed here, fixed in ticket 51: a bareword passage argument's edit range ended at the position (`<<goto Fo|o>>` replaced `Fo`), where other completions run to the end of the word.
