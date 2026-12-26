# 05: Insert the closing tag when an opening tag is typed

**What to build:** typing the `>>` of an unclosed container's opening tag inserts its closing tag after the cursor, per the spec's "Inserting the closing tag automatically". The client watches for a typed `>` and asks the server, which knows the project's containers, for the closing tag. Add the `twineTweeLanguage.sugarCube.autoCloseContainerMacros` setting. Read the spec's findings first.

**Blocked by:** 01

**Status:** ready-for-agent

- [ ] `<<for _i range 3>>` typed by hand becomes `<<for _i range 3>>|<</for>>`, whether or not VS Code auto-closed the `<<`
- [ ] Works for container widgets
- [ ] Nothing is inserted for a closed container, a macro that isn't a container, a closing tag, or a tag in a comment, string or script passage
- [ ] Nothing is inserted when the next character isn't whitespace, the end of the line or a `<<` tag
- [ ] Nothing is inserted on paste, undo or redo, with several cursors, or outside SugarCube
- [ ] A reply that arrives after the text or cursor has changed is dropped
- [ ] One undo removes only the closing tag
- [ ] Nothing is inserted when the setting is off
- [ ] Passes `npm run test:vscode` on the current VS Code and with `-- minimum`, including where the cursor ends up
- [ ] README and CHANGELOG entries, including the setting
