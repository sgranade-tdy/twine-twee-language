# 01: Go to definition and find references for widgets

**What to build:** Make widget definitions and widget uses share one symbol kind so the index pairs them. Rename `OSugarCubeSymbolKind.UnknownMacro` to `Widget`. The `<<widget>>` handler in `sugarcube/macros/miscellaneous.ts` records its definition as `Widget`, not `KnownMacro`. Then F12 on `<<setinitvars>>` jumps to the name in `<<widget "setinitvars">>`, and Find All References works from the definition or from any use. See `../spec.md`.

Sites that read the kinds today and must move to `Widget` definitions:

- `sugarcube-diagnostics.ts` `generateMacroDiagnostics`: built-in-name and duplicate-widget checks (`index.getDefinitions(…, KnownMacro)`, `getSugarCubeDefinitions(KnownMacro, …)`) and the unknown-macro check (`UnknownMacro` references not in `allMacros()` and with no definition)
- `sugarcube-completions.ts`: the widget names offered as macro completions (`getSugarCubeDefinitions(KnownMacro, …)`)
- `sugarcube-hover.ts` reads `KnownMacro` *references* for built-in or configured macro docs. It shouldn't change, but confirm a widget use gets no hover and doesn't throw.
- `DiagnosticCodes.SugarCubeUnknownMacro` in `shared/src/diagnostics.ts` is a diagnostic code, not the symbol kind. Leave it.

Add rows to the existing parser, diagnostics, completions, definition and references test tables rather than new describe blocks.

**Blocked by:** None (can start immediately)

**Status:** resolved

- [x] F12 on `<<w>>` in one passage lands on `w` inside `<<widget "w">>` in a `widget`-tagged passage, in the same file and across files
- [x] F12 on `<<w>>` with two `<<widget "w">>` definitions offers both locations
- [x] F12 on `<</w>>` / `<<endw>>` returns nothing (closing tags aren't references)
- [x] Find All References from a use or from the definition returns every opening-tag use, plus the definition when it's included
- [x] F12 on a built-in macro (`<<set>>`) and on a T3LT-configured macro still returns nothing
- [x] `<<nosuchmacro>>` still gets the unknown-macro diagnostic, and `<<w>>` with a definition still doesn't
- [x] The duplicate-widget and widget-named-after-built-in diagnostics behave as before
- [x] Widget names are still offered as macro completions
- [x] CHANGELOG: Unreleased → Added entry

## Comments

Implemented 2026-12-21. Tests are rows in the "SugarCube templates, audio IDs, widgets and passages across files" tables in `js-file-features.test.ts`, plus tests for a widget defined in another `.tw` file and for references with the declaration left out. Not covered by tests, checked by reading the code: a T3LT-configured macro returns no definition, and a widget use gets no hover (hover acts only on `KnownMacro` references).

Decided with the user after the review: duplicate definitions of *every* kind are offered by F12, included in Find All References and renamed together (`ProjectIndex.getDefinitionsBySymbolAt` / `getSymbolDefinitionsByName`). Before, the index picked one definition based on file order. CHANGELOG has a Changed entry for this.
