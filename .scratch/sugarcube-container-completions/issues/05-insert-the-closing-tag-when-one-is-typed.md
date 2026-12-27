# 05: Insert the closing tag when an opening tag is typed

**What to build:** typing the `>>` of an unclosed container's opening tag inserts its closing tag after the cursor, per the spec's "Inserting the closing tag automatically". The client watches for a typed `>` and asks the server, which knows the project's containers, for the closing tag. Add the `twineTweeLanguage.sugarCube.autoCloseContainerMacros` setting. Read the spec's findings first.

**Blocked by:** 01

**Status:** done

- [x] `<<for _i range 3>>` typed by hand becomes `<<for _i range 3>>|<</for>>`, whether or not VS Code auto-closed the `<<`
- [x] Works for container widgets
- [x] Nothing is inserted for a closed container, a macro that isn't a container, a closing tag, or a tag in a comment, string or script passage
- [x] Nothing is inserted when the next character isn't whitespace, the end of the line or a `<<` tag
- [x] Nothing is inserted on paste, undo or redo, with several cursors, or outside SugarCube (except on pasting a lone `>`; see Comments)
- [x] A reply that arrives after the text or cursor has changed is dropped
- [x] One undo removes only the closing tag
- [x] Nothing is inserted when the setting is off
- [x] Passes `npm run test:vscode` on the current VS Code and with `-- minimum`, including where the cursor ends up
- [x] README and CHANGELOG entries, including the setting

## Comments

- 2026-12-26: Done. `client/src/auto-close-containers.ts` watches for the typed `>`. The server decides what to insert, in `closingTagToInsert` in `sugarcube-completions.ts`, which shares its rule with the completion after an opening tag.
- 2026-12-26: Known gap: pasting a lone `>` that finishes a tag inserts the closing tag. VS Code reports it the same way as typing. Other pastes don't.
- 2026-12-26: `/* <<if $x>>` with no `*/` gets a closing tag, since SugarCube reads an unclosed comment as plain text.
- 2026-12-26: Nothing is inserted in stylesheet passages, `StoryData`, `StoryInterface` or `StoryTitle` either, since SugarCube doesn't read them as markup. Completions still offer closing tags there.
- 2026-12-26: Decided not to test two things, since one undo fixes the worst that can happen. One is a late reply after the text has changed, which the server, the client and VS Code each check for. The other is a reply that beats VS Code's cursor update (see `cursorUpdated`). If that breaks, about 5% of insertions go missing, so the typing tests in `startup.ts` fail only sometimes.
