# 04: Don't report `<<endname>>` closing a container widget as an unknown macro

**What to build:** `<<w>>…<<endw>>`, where `w` is defined with `<<widget "w" container>>`, warns that `endw` is an unknown macro. SugarCube v2.37.3 accepts `end<name>` as a closing tag (`src/markup/parserlib.js`, `closeAlt`), so the warning is wrong. See `../spec.md`.

Cause: `resolveMacroName` (`sugarcube-macro-walk.ts`) reads `end` as a closing prefix only for built-in or configured containers. A widget is defined in another passage, so the walker can't know it's a container. `<<endw>>` is recorded as a use of a widget named `endw`. No such widget exists, so `generateMacroDiagnostics` reports it.

Fix it in the diagnostics stage (`sugarcube-diagnostics.ts`, `generateMacroDiagnostics`), not the walker: making the walker aware of widgets would make parsing one file depend on the rest of the project. Skip a `Widget` reference named `end<name>` when no widget `end<name>` exists and a widget `<name>` exists that was defined as a container (the `container` flag on its definition, set in `macros/miscellaneous.ts`).

Share the rule with rename. `closingTagLocations` in `sugarcube-renames.ts` applies the same rule but doesn't check `container`, so it also rewrites `<<endsay>>` for a non-container `say`. Use one helper in both places.

The walker still treats `<<endw>>` as an opening macro. Nothing depends on that for widgets today (there's no container nesting check or child-macro check for them), so it stays.

**Blocked by:** 02

**Status:** resolved

- [x] `<<w>>x<<endw>>` with `<<widget "w" container>>` gets no unknown-macro diagnostic, in the same file and across files
- [x] `<<endw>>` still gets the diagnostic when `w` isn't a container, or isn't defined
- [x] A widget actually named `endw` is still a widget: its uses get no diagnostic and aren't treated as closing tags
- [x] Renaming a non-container widget `say` leaves `<<endsay>>` alone
- [x] Renaming a container widget still rewrites `<<endname>>`
- [x] CHANGELOG: Unreleased → Fixed entry

## Comments

Implemented 2026-12-21. `isWidgetEndTag` in `sugarcube-widgets.ts` holds the rule. Both `generateMacroDiagnostics` and the widget rename (`closingTagLocations`, and the refusal to rename from a closing tag) use it. Tests are a row table in the `macros` describe block of `sugarcube-diagnostics.test.ts`, which covers definitions in the same file and in another file. As agreed with the user, the rename side has no new test: a non-container `say` keeping `<<endsay>>` was checked by reading the code. The existing container-rename rows in `js-file-features.test.ts` still pass.

After review, these known approximations were accepted:
- At v2.37.3, `parseBody` in `src/markup/parserlib.js` treats `<<endw>>` inside a `<<w>>` body as the closing tag even when a widget `endw` exists. Outside one, `<<endw>>` calls that widget. `isWidgetEndTag` is project-wide, so it can't tell the two apart; when a widget `endw` exists, it treats `<<endw>>` as that widget. The diagnostic is right either way, because a defined `endw` never warns. A rename in a story that defines both a container `w` and a widget `endw` can miss closing tags or rewrite too many.
- An unpaired `<<endw>>` with no opening `<<w>>` gets no warning, although SugarCube would report that `endw` doesn't exist.
- When duplicate definitions of `w` disagree about `container`, any container definition makes `<<endw>>` a closing tag. The duplicate-widget diagnostic already flags this.
