# 06: Remove the extra `>>` typed in a template

**What to build:** when typing `>>` in a completed template gives `<<for x>>|>><</for>>`, delete the second `>>`. Uses 05's change listener and setting.

**Blocked by:** 02, 05

**Status:** done

**Start here:** `insertClosingTagOnChange` and `typedTagEnd` (`client/src/auto-close-containers.ts`), `closingTagToInsert` and `argumentStops` (`sugarcube-completions.ts`), and `typeInPassage` (`client/vscode-tests/startup.ts`). Read the spec's findings on the cursor first.

**Seams:** the typing tests in the `scripts` suite of `client/vscode-tests/startup.ts`. If the server decides what to delete, also the table of cases for `closingTagToInsert` in `sugarcube-completions.test.ts`.

- [x] Completing `for`, then typing `x>>`, gives `<<for x>>|<</for>>`
- [x] Applies only when the typed `>>` ends a container's opening tag and `>>` plus that container's closing tag come directly after it
- [x] Doesn't also insert a second closing tag
- [x] Nothing is deleted when the setting is off
- [x] Tested in real VS Code
- [x] CHANGELOG entry

## Comments

- 2026-12-26: Done. The server decides, in `closingTagToInsert`, which is now `closingTagEdit` and returns an edit: either inserting the closing tag or deleting the extra `>>`. `closeContainerOnChange` (was `insertClosingTagOnChange`) applies it.
- 2026-12-26: After a real completion, VS Code types over one of the two `>`, so the extra is a lone `>`. That's removed too. A snippet inserted without an auto-closed `>>` leaves both.
- 2026-12-26: `<<endif>>` counts as the closing tag, as in the spec's rule for unclosed containers.
