# 08: Replace the whole identifier on completion

**What to build:** accepting an API completion with the cursor inside an identifier replaces the whole identifier, not just the part before the cursor. Today the edit range ends at the cursor, so the text after it is kept.

Reproduce in a passage, SugarCube 2.37.3 (`|` is the cursor):

- Typed: `<<= Sa|ve.browser>>`
- Today: `Save` is offered with edit range `(1,4)-(1,6)`. Accepting it gives `<<= Saveve.browser>>`.
- Expected: accepting `Save` gives `<<= Save.browser>>`.

Macro-name completions already handle this: the classifier's `macro-name` site carries `nameStart` and `nameEnd`, and the end runs to the end of the word after the cursor. API and variable completions take their edit range from the `argument` and `markup` sites' `Path`, which ends at the cursor (`{ text, start }`). Give `Path` an end offset (or a second field for the identifier's end) and have the dispatch in `generateCompletions` use it, since `buildCompletionList` already sets the edit range in one place. Lanes C and E read `Path`, so land this last in lane F and keep `text` and `start` as they are. API completions should replace through the end of the current path segment (word characters and `$`), not the rest of the path. Accepting `Save` at `Sa|ve.browser` keeps `.browser`.

LSP also allows an `{ insert, replace }` edit range, so the client's insert/replace setting can choose. Either approach closes the hole. Pick one and say which on this ticket.

Story variable and property completions (`generateVariableAndPropertyCompletions`) have the same edit range problem (`$fo|o`). Fix them too if the change is the same, or file a ticket for them.

**Blocked by:** None as a hard block. Run it last in lane F, after 19, 18 and 20, which edit the same generator (see `../spec.md`).

**Status:** done

- [x] Completing at `Sa|ve.browser` leaves `Save.browser`
- [x] Completing at the end of a word (`Sa|`) behaves as today
- [x] Completing at `Save.b|rowser` leaves `Save.browser`, not `Save.browserrowser`

## Comments

- 2026-12-04: Ticket 20's review suggested passing the classified context to the variable generator rather than one field at a time. 20 added a `widget: CompletionContext["widget"]` parameter to `generateVariableAndPropertyCompletions` and `generatePathCompletions`, next to `document`, `path` and `index`, and threads it through the `markup`, `macro-close-name` and `argument` calls in `generateCompletions`. This ticket changes those same signatures to carry the path's end, so do both at once: have the generators take what they read from the context (the site's `Path` with its new end, and `widget`) as one argument, so the next context field doesn't need the same edits at each call site.
- 2026-12-04 (implementation): `Path` has an `identifierEnd`: `pathEndingAt` runs it forward from the position over `[\w$]`, so it stops at the next `.`, and it equals the position when nothing follows. API and variable completions end their edit range there, so `Sa|ve.browser` and `Save.b|rowser` both complete to `Save.browser`, and `$go|ld` to `$gold`. The edit range is a plain `Range`, not `{ insert, replace }`: VS Code's `editor.suggest.insertMode` defaults to `insert`, so an insert/replace range would leave `Saveve.browser` for most users. Variable completions take the same fix here, with no separate ticket. As the comment above asks, the two variable generators take a `PathSite` (`{ path, widget }`) in place of separate `path` and `widget` parameters, and `generateCompletions` builds it in one place. `generateApiCompletions` still takes a `Path`, since it doesn't read the widget.
