# 08: Replace the whole identifier on completion

**What to build:** accepting an API completion with the cursor inside an identifier replaces the whole identifier, not just the part before the cursor. Today the edit range ends at the cursor, so the text after it is kept.

Reproduce in a passage, SugarCube 2.37.3 (`|` is the cursor):

- Typed: `<<= Sa|ve.browser>>`
- Today: `Save` is offered with edit range `(1,4)-(1,6)`. Accepting it gives `<<= Saveve.browser>>`.
- Expected: accepting `Save` gives `<<= Save.browser>>`.

Macro-name completions already handle this: `generateMacroNameCompletions` scans forward from the cursor to the end of the word. API completions should replace through the end of the current path segment (word characters and `$`), not the rest of the path. Accepting `Save` at `Sa|ve.browser` keeps `.browser`.

LSP also allows an `{ insert, replace }` edit range, so the client's insert/replace setting can choose. Either approach closes the hole. Pick one and say which on this ticket.

Story variable and property completions (`generateVariableAndPropertyCompletions`) have the same edit range problem (`$fo|o`). Fix them too if the change is the same, or file a ticket for them.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] Completing at `Sa|ve.browser` leaves `Save.browser`
- [ ] Completing at the end of a word (`Sa|`) behaves as today
- [ ] Completing at `Save.b|rowser` leaves `Save.browser`, not `Save.browserrowser`
