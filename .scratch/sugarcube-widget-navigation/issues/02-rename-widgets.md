# 02: Rename widgets

**What to build:** F2 on a widget's definition (`<<widget "w">>`) or on any use (`<<w>>`) renames the definition and every opening-tag use. After ticket 01, the index's regular rename logic should reach all of them. What's left is checking the new name, following the template-rename pattern in `sugarcube-renames.ts` (`isTemplateName` / `refuseRename`). See `../spec.md`.

Closing tags (`<</w>>`, `<<endw>>`) aren't references, so a plain index rename misses them. Decide whether rename finds and rewrites them in container widgets. A rename that leaves `<</w>>` behind breaks the story, so a working rename probably has to cover them. Settle this before building.

Check SugarCube's widget and macro name rules at the v2.37.3 tag (`Macro.add` name validation and the `<<widget>>` handler) in `~/repos/research-src`.

**Blocked by:** 01

**Status:** open

- [ ] Rename from the definition or from a use rewrites the definition and every use, across files
- [ ] Rename refuses a name SugarCube wouldn't accept as a widget name, with a message saying why
- [ ] Rename refuses the name of a built-in macro
- [ ] Container widgets: closing tags are handled as decided above
- [ ] Renaming a built-in or T3LT-configured macro is still refused or does nothing, as it does today
- [ ] CHANGELOG: Unreleased → Added entry

## Comments
