# 02: Rename widgets

**What to build:** F2 on a widget's definition (`<<widget "w">>`) or on any use (`<<w>>`) renames the definition and every opening-tag use. After ticket 01, the index's regular rename logic should reach all of them. What's left is checking the new name, following the template-rename pattern in `sugarcube-renames.ts` (`isTemplateName` / `refuseRename`). See `../spec.md`.

Closing tags (`<</w>>`, `<<endw>>`) aren't references, so a plain index rename misses them. Decide whether rename finds and rewrites them in container widgets. A rename that leaves `<</w>>` behind breaks the story, so a working rename probably has to cover them. Settle this before building.

Check SugarCube's widget and macro name rules at the v2.37.3 tag (`Macro.add` name validation and the `<<widget>>` handler) in `~/repos/research-src`.

**Blocked by:** 01

**Status:** resolved

- [x] Rename from the definition or from a use rewrites the definition and every use, across files
- [x] Rename refuses a name SugarCube wouldn't accept as a widget name, with a message saying why
- [x] Rename refuses the name of a built-in macro
- [x] Container widgets: closing tags are handled as decided above
- [x] Renaming a built-in or T3LT-configured macro is still refused or does nothing, as it does today
- [x] CHANGELOG: Unreleased → Added entry

## Comments

Decided with the user (2026-12-21): rename records and rewrites closing tags. The parser records `<</name>>` for a macro that isn't built-in or configured as a `WidgetClose` reference. Nothing defines that kind, so F12, Find All References and rename do nothing from a closing tag. `<<endname>>` is already recorded as a use of a widget `endname`, so a widget rename rewrites those too, unless a widget named `endname` exists.

Implemented 2026-12-21. Name rule from SugarCube v2.37.3 `Patterns.macroName` (`[A-Za-z][\w-]*`; `=` and `-` are built-in macros). Rename also refuses a built-in or configured macro's name and an existing widget's name, matching the `<<widget>>` handler's `Macro.has` check. Renaming a built-in or configured macro used to rename every use of it; it's now refused, and `prepareRename` doesn't offer it. Tests are rows in the rename and refuse tables in `js-file-features.test.ts`, plus a cross-file rename test.

Not fixed: `<<endname>>` for a container widget still gets a false unknown-macro diagnostic, because the macro walker treats `end` as a closing prefix only for known containers.

After review: renaming from an `<<endname>>` closing tag is refused and points to the opening name. Otherwise it renamed only the `end` tags and broke the story. Rename also refuses a new name whose `end` form is an existing widget, when `<<endname>>` closing tags would turn into calls to that widget. `spec.md` notes the `WidgetClose` kind.
