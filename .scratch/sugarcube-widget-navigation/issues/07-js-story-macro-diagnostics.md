# 07: Report story macro definition errors in `.js` files

**What to build:** A `.js` story file publishes only its parse-time diagnostics (`ScriptDiagnosticsPublisher`). The index-level checks in `generateDiagnostics` (`validator.ts`) run only on Twee documents. So a `Macro.add` in a `.js` file is never flagged as a duplicate, a built-in name or a child-tag clash. The exception is when the other definition is in a Twee file, and then the error shows only there. Two clashing `Macro.add` calls in `.js` files are never reported. Publish the story macro *definition* diagnostics on `.js` files too. See `../spec.md` and ADR-0011.

Decided with the user (grilling, 2026-12-21):

- **Only the definition errors:** the duplicate, built-in-name and child-tag-clash diagnostics from ticket 06 (`no-multiple-macro-definitions`, `no-macro-named-after-built-in`). `variable-never-set` and the other index-level checks stay off `.js` files.
- This partly reopens `js-file-variables` user story 57 ("no diagnostics reported on my `.js` files, so that VS Code's JS service stays the single source of JS errors"). It uses the same reasoning `js-file-diagnostics` used for parse-time format diagnostics: these are SugarCube startup errors that VS Code's JS service can't know about. Record this in ADR-0011 and add a note to `../../js-file-variables/spec.md`.
- **Freshness:** these errors depend on other files (a `<<widget "m">>` added in a `.tw` file makes `Macro.add("m")` a duplicate). Each time `revalidateOpenTweeDocuments` runs, re-publish every script file's diagnostics: its stored parse errors plus its definition diagnostics. Do this for every script file, open or not, as the publisher does today. The check reads only definitions already in the index.
- **Also re-publish after a Twee edit.** Typing in an open Twee file doesn't run `revalidateOpenTweeDocuments`: `documents.onDidChangeContent` (`server.ts`) reparses and validates only the edited file. Re-publish the script files' diagnostics after that reparse too.
- **Send only what changed.** Skip a script file whose diagnostics are the same as the ones last sent, so that typing doesn't send a message per script file.
- **Publish both sets together.** `indexScriptFile` publishes only parse errors today. If it stayed that way, a `.js` file's definition errors would vanish on each edit until the next revalidation. Every publish sends the parse errors plus the definition diagnostics.
- The project-wide `tt3.disabledDiagnostics` setting already filters `.js` diagnostics in the client. There's no per-file disable, as `js-file-diagnostics` decided.

**Blocked by:** 06

**Status:** resolved

- [x] Two `Macro.add("m", …)` calls in `.js` files each get the duplicate diagnostic
- [x] `Macro.add("print", …)` in a `.js` file gets the built-in-name diagnostic
- [x] Adding `<<widget "m">>` in a `.tw` file makes a `.js` file's `Macro.add("m")` report the duplicate without editing the `.js` file, and removing the widget clears it
- [x] That holds while typing in an open `.tw` file, without saving it
- [x] Editing a `.js` file that has a definition error doesn't publish a set without that error in between
- [x] A script file whose diagnostics haven't changed isn't sent again
- [x] No `variable-never-set` or other index-level diagnostics appear on `.js` files
- [x] ADR-0011 and `js-file-variables/spec.md` note the reopened decision
- [x] CHANGELOG: under Unreleased, ticket 06's entry starting "SugarCube: Widgets, `Macro.add` macros and child tags whose names clash are reported in Twee files" says "in Twee files" only because of this gap. Change that to "in Twee and `.js` files" rather than adding an entry. If ticket 06 has already been released, leave its entry alone and add a new one.

## Comments

2026-12-21: Triaged to `ready-for-agent`. The original freshness rule relied on `revalidateOpenTweeDocuments` alone, which missed edits to an open Twee file. The user agreed to the decisions on re-publishing after a Twee edit, sending only what changed, and publishing both sets together.

Implemented 2026-12-21. Script files' diagnostics are also re-published when a workspace index finishes, because that doesn't run `revalidateOpenTweeDocuments`. The index itself publishes nothing for script files until then, so clashes don't disappear and come back partway through. The `server.ts` wiring has no automated test; it was checked by driving the bundled server over stdio. `revalidateOpenTweeDocuments` is now `refreshDiagnostics`, since it covers script files too.
