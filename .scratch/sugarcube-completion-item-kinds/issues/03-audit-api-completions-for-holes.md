# 03: Audit SugarCube API completions for holes and edge cases

**What to build:** a review of SugarCube API, function and story data object completions that finds where they offer nothing, offer the wrong thing, or offer something they shouldn't. This is investigation only: each confirmed hole is filed as its own ticket in this folder, with a reproducing input (the text typed and the story format version) and the expected completions. Don't file tickets for holes already ticketed here (01, 04).

Leads to check first:

- The `SugarCube.` prefix (`SugarCube.Sa` → `SugarCube.Save`), and that non-exported built-ins aren't offered after it.
- A namespace that is itself deprecated, or whose members are all deprecated: is it still offered?
- Behavior when the project has no story format version: are deprecated and not-yet-introduced APIs offered?
- Where completions are offered at all: macro expressions only, or also in script passages, `<<script>>` bodies, and naked-variable text?
- Empty input, and input with characters before the identifier.
- How API completions interact with story variable and property completions in the same macro, since the latter win when they return anything.

Follow SugarCube's actual behavior when deciding what's a hole, not the current implementation.

**Blocked by:** None (can start immediately)

**Status:** done

- [x] Each lead above is checked, with the result recorded on this ticket under `## Comments` (hole or not, and why)
- [x] Any other hole found along the way is recorded the same way
- [x] Each confirmed hole has its own ticket in this folder, numbered after the existing ones, with a reproducing input and expected completions

## Comments

- 2026-12-02: Audit results. Each input was run through SugarCube's `generateCompletions` and, for contexts outside macros, the server's `generateCompletions` with a fully indexed document. Code read at `e90c443`, with ticket 01's fix (`ef6af9a`) in the tree.

  **Leads**

  - **`SugarCube.` prefix: hole (05).** `SugarCube.Sa`, `SugarCube.`, `window.SugarCube.Sa` and `Sug` complete nothing. Non-exported built-ins aren't offered after the prefix today, but only because nothing is.
  - **Deprecated namespaces: not a hole.** No catalog namespace is deprecated itself. `Save.autosave` and `Save.slots`, whose members are all deprecated in 2.37.0, are offered at 2.36.0 (`Save.au` → `Save.autosave`) and dropped at 2.37.0, which matches SugarCube.
  - **No format version: needs a decision (11).** Gating and the deprecation filter both drop out, so `Save.o` offers `Save.ok` next to `Save.onLoad`. Neither the Twee 3 spec nor Tweego's docs say which version a compiler uses without `format-version`, so the expected behavior is an open question on 11, not a stated fact. Its expected completions wait on that decision.
  - **Where completions are offered: holes (09, 10).** Only inside `<<...>>`. Script passages and `<<script>>` bodies get nothing (09). Neither do `data-setter` or `@`/`sc-eval:` attribute directives, and link setters get passage names, though SugarCube evaluates all of them as TwineScript (10). Naked-variable text is not a hole: a naked variable starts with a sigil, so an API name can't begin one, and `$x.` already goes to property completions.
  - **Empty input: not a hole.** `<<= |` offers the 39 top-level APIs, functions and story data objects available at the version, which is right for an explicit request. The bad case is a quote triggering it inside a string (07).
  - **Characters before the identifier: mostly fine, two holes.** `1+Sa`, `!Sa`, `(Sa`, `$x + Sa` and `` `${Sa `` all offer `Save`. `x.Sa` and `window.Sa` correctly offer nothing. String literals and comments are holes: `<<goto "Sa` offers `Save`, and `<<= ">>" + Sa` offers nothing (07). Completing mid-identifier keeps the text after the cursor: `Sa|ve.browser` → `Saveve.browser` (08).
  - **Interaction with story variable and property completions: not a hole.** Variable completions claim the input only when it starts with a sigil or a story data object. `set` offers `setPageElement`, `setup` and `settings`. `setup.` returns the indexed `setup` properties, as an empty list when there are none, which stops the API pass, but the catalog has no members under `setup` or `settings`, so nothing is lost. `_Sa` returns an empty list, which is right for a temporary variable. The story data object regex isn't anchored at the end (`setupX.` counts as `setup`), which does no harm today.

  **Other findings**

  - **Global functions skip version gating: hole (06).** `trig` offers `triggerEvent` at 2.36.0, and `forg` offers `forget` at 2.28.0. They're added by a second, ungated loop.
  - **Task objects and `JSON.reviveWrapper` are never offered.** Ticket 02 keeps task objects out, and both only make sense in script code, so they're open questions on 09, not separate tickets.
  - **Version gating of objects is correct:** `LoadScreen` from 2.15.0, `Fullscreen` from 2.31.0, `Config.navigation` from 2.13.0, `Engine.State` from 2.37.0. Version strings like `2.37` and `2.37.3-beta` work.
  - **Outside API completions, not ticketed here:** `<<goto "Ne` offers no passage names, and `State.variables.` offers no story variables. Both are gaps in other completions.

- 2026-12-02: Decisions and a wider audit.
  - **Decided.** Without a format version, completions offer everything (11 now pins that with tests). Task objects and `JSON.reviveWrapper` are offered in script code at the versions that have them, and a `<<script TwineScript>>` body completes story variables (09).
  - **Scope widened** to any completion that would help an author, not just API completions. Each candidate was run through the server's `generateCompletions` on an indexed SugarCube 2.37.3 project.
  - **Holes, ticketed:**
    - 12: tag completion loops forever when the tag list is on the document's last line with no final newline (`:: P [w]` at the end of a file). The language server stops answering. Worst finding; do it first.
    - 13: macro names ignore `since` and `deprecated` (`<<do` at 2.36.0, `<<act` offers deprecated `actions` at 2.37.3).
    - 14: child macros are offered outside their parents (`<<els` with no `<<if>>`).
    - 15: `<</` offers API names, not the closing tag of the open container.
    - 16: passage names don't complete in `passage` macro arguments (`<<goto "Ne`), `data-passage`, or image links.
    - 17: no keyword completions for macro keyword arguments (`t8n`) or TwineScript operators (`to`, `gte`).
    - 18: `State.variables.`, `variables().`, `State.temporary.` and `temporary().` don't complete story or temporary variables.
    - 19: the half-typed variable is offered back (`$go` offers `$gold` and `$go`).
    - 20: widget special variables `_args` and `_contents` don't complete in widget bodies.
    - 21: no special passage names (`StoryInit`) or special tags (`nobr`, `Twine.audio`) in passage headers.
    - 22 (needs-triage): audio track, group and playlist IDs don't complete.
    - 23 (needs-triage): `?name` templates from `Template.add` don't complete.
  - **Not holes:**
    - Temporary variables set in other passages are offered. `<<include>>` and widgets share the temporaries of the passage that runs them, so they're in scope.
    - Widget names, `$player.` properties, `settings.` toggles and `setup.` properties all complete.
    - Passage names complete in `<<goto [[...` link markup.
  - **Refactor.** The completion code finds the cursor's context by scanning characters, and most of the holes above are gaps in that scan. Decided: build a context classifier first (24), ahead of 07 and the other tickets that add a context (09, 10, 14–17, 20), and scrub the code after everything else (25).
