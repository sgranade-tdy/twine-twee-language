# 02: Give API completions their catalog kind

**What to build:** each SugarCube API, global function and story data object completion shows the icon for its catalog kind, not `Method` for all of them. The mapping:

| Catalog kind | `CompletionItemKind` |
| --- | --- |
| `object` | `Module` |
| `method` | `Method` |
| `function` | `Function` |
| `property`, `config` | `Property` |
| `story-data-object` | `Variable` |

`Module` is for what it means (a namespace of members, not something constructed with `new`), not for visual contrast with passage-name completions (`Class`), which never share a list with API completions.

A completion for a partial path (`Save.br` → `Save.browser`) names a namespace, so it takes the kind of the cut path, looked up in the catalog, not the kind of the member it was cut from. The catalog doesn't export kind by path yet. This ticket adds that export.

`task-object` isn't completed today and stays that way. Deprecated entries keep today's filtering; `CompletionItemTag.Deprecated` is out of scope.

**Blocked by:** 01 (Fix trailing-dot member completions)

**Status:** done

- [x] The catalog exports each API's kind by full path, namespaces included
- [x] Completions dedupe by label while keeping a kind for each
- [x] Every kind in the table above has a test that checks label and kind together (needs a test helper that returns `[label, kind]`)
- [x] A partial-path completion (`Save.br`, `Config.ui.u`) and a trailing-dot completion (`Save.`) are `Module` where the label is a namespace
- [x] `setup` and `settings` complete as `Variable`
- [x] A test pins that `Config.navigation` isn't completed before 2.13.0 (its only member's version)
- [x] The TODO on the hard-coded `Method` kind is gone

## Comments

- 2026-12-02: `Config.ui.u` completes to `Config.ui.updateStoryElements`, a `config` entry, so it's `Property`, not a namespace. The tests use `Config.u` → `Config.ui` and `Save.browser.sl` → `Save.browser.slot` for partial paths that name a namespace.
