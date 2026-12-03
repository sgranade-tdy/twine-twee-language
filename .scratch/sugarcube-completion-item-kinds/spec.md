# Give SugarCube API completions the right kind

**Status:** ready-for-agent
**Category:** enhancement

Split out of `../sugarcube-api-catalog/spec.md` (2026-12-02). Was blocked by that spec's ticket 04, now done.

`generateApiAndFunctionCompletions` (`sugarcube/sugarcube-completions.ts`) marks every API, function and story data object completion as `CompletionItemKind.Method`, with a TODO saying that's wrong. Once the API catalog gives each entry a kind, completions can map it: `object` to `Module` or `Class`, `property` and `config` to `Property`, `method` to `Method`, `function` to `Function`, `story-data-object` to `Variable`, and so on.

## Open questions

- Which `CompletionItemKind` for each catalog kind?
- A completion for a partial path (`Save.br` completes to `Save.browser`) names a namespace. Does it take the namespace's kind?
- Should deprecated entries that are still offered get `CompletionItemTag.Deprecated`? Today they're filtered out once the project's version deprecates them.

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
