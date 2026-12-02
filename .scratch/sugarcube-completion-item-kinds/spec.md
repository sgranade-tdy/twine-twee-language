# Give SugarCube API completions the right kind

**Status:** needs-triage
**Category:** enhancement

Split out of `../sugarcube-api-catalog/spec.md` (2026-12-02). Was blocked by that spec's ticket 04, now done.

`generateApiAndFunctionCompletions` (`sugarcube/sugarcube-completions.ts`) marks every API, function and story data object completion as `CompletionItemKind.Method`, with a TODO saying that's wrong. Once the API catalog gives each entry a kind, completions can map it: `object` to `Module` or `Class`, `property` and `config` to `Property`, `method` to `Method`, `function` to `Function`, `story-data-object` to `Variable`, and so on.

## Open questions

- Which `CompletionItemKind` for each catalog kind?
- A completion for a partial path (`Save.br` completes to `Save.browser`) names a namespace. Does it take the namespace's kind?
- Should deprecated entries that are still offered get `CompletionItemTag.Deprecated`? Today they're filtered out once the project's version deprecates them.

## Comments
