# Go to definition, find references and rename for SugarCube widgets

**Status:** open

Pressing F12 on a widget use (`<<setinitvars>>`) doesn't jump to its `<<widget "setinitvars">>` definition. Find All References fails the same way.

## Cause

The definition and its uses are indexed under different symbol kinds:

- `<<widget "name">>` records a definition of kind `KnownMacro` (`sugarcube/macros/miscellaneous.ts`).
- A use records a reference of kind `UnknownMacro`, because the parser classifies macros against `allMacros()` (built-in plus T3LT-configured). A widget is defined in another passage, so the parser can't know about it while parsing a use (`sugarcube-parser.ts`, `captureMacroRefAndTokens`).
- The index pairs definitions and references by name *and* kind, so they never meet. The unknown-macro and duplicate-widget diagnostics work around this by matching names by hand.

## Decisions (grilling, 2026-12-21)

- **Unify the kinds; don't split them the way variables are.** Variables have no single declaration, so reads (`Variable`) and writes (`VariableSet`) are both references, linked by `assignmentKinds` / `linkedTypes`. A widget has exactly one declaration, which the index already stores as a definition. Once definition and uses share a kind, the index's own definition/reference pairing does the work, and no link table is needed.
- **Rename `UnknownMacro` to `Widget`.** It covers widget definitions plus every use of a macro missing from the built-in or configured list. `KnownMacro` then means only built-in or T3LT-configured macros. An *unknown macro* is a `Widget` reference with no `Widget` definition, which matches SugarCube's behavior.
- F12 works from the opening tag only. Closing tags (`<</w>>`, `<<endw>>`) aren't recorded as references (`makeMacroRef` is `isOpenMacro`), and that stays as it is for navigation. Ticket 02 later recorded `<</w>>` as a separate `WidgetClose` kind so rename can rewrite it; nothing defines that kind, so F12 and Find All References still do nothing from a closing tag.
- When a widget is defined in more than one passage, F12 offers every definition.
- A widget that shares a name with a T3LT-configured macro gets no diagnostic. Navigation from its uses was first ruled out of scope; ticket 05 now covers it, along with `Macro.add` macros.
- No ADR: unifying the kind is easy to reverse.
- GLOSSARY gains **Widget**. Don't call widgets "known macros."
- Ticket 03 later renamed the kind `StoryMacro` (and `WidgetClose` to `StoryMacroClose`) when `Macro.add` calls started defining it too. See ADR-0011.
- Ticket 05 narrows `KnownMacro` to built-in macros. Uses of T3LT-configured macros become `StoryMacro`, so the index pairs them with any definition. See ADR-0011.

## Tickets

- `01` Go to definition and find references for widgets
- `02` Rename widgets (blocked by 01)
- `03` Index `Macro.add` macros defined in script code (blocked by 01). The user wants this gap closed.
- `04` Don't report `<<endname>>` closing a container widget as an unknown macro (blocked by 02)
- `05` Go to a `Macro.add` definition from a T3LT-configured macro's use (blocked by 03)
- `06` Close ticket 03's known gaps: aliases, child-tag clashes, `<<endw>>` vs. a child tag, code renames (blocked by 03)
- `07` Report story macro definition errors in `.js` files (blocked by 06)
- `08` Rename a macro's T3LT config entry along with its story code (blocked by 05, 09)
- `09` Reparse story files when a T3LT config file changes
- `10` Work out whether an alias is a container by looking up its target (blocked by 06)
- `11` Rename a macro's aliases along with it

## Comments
