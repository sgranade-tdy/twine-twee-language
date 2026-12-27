# 06: Remove the extra `>>` typed in a template

**What to build:** when typing `>>` in a completed template gives `<<for x>>|>><</for>>`, delete the second `>>`. Uses 05's change listener and setting.

**Blocked by:** 02, 05

**Status:** ready-for-agent

**Start here:** `insertClosingTagOnChange` and `typedTagEnd` (`client/src/auto-close-containers.ts`), `closingTagToInsert` and `argumentStops` (`sugarcube-completions.ts`), and `typeInPassage` (`client/vscode-tests/startup.ts`). Read the spec's findings on the cursor first.

**Seams:** the typing tests in the `scripts` suite of `client/vscode-tests/startup.ts`. If the server decides what to delete, also the table of cases for `closingTagToInsert` in `sugarcube-completions.test.ts`.

- [ ] Completing `for`, then typing `x>>`, gives `<<for x>>|<</for>>`
- [ ] Applies only when the typed `>>` ends a container's opening tag and `>>` plus that container's closing tag come directly after it
- [ ] Doesn't also insert a second closing tag
- [ ] Nothing is deleted when the setting is off
- [ ] Tested in real VS Code
- [ ] CHANGELOG entry
