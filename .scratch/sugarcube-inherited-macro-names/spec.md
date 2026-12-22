# A macro named after an `Object.prototype` member crashes the SugarCube parser

**Category:** bug

**Status:** needs-triage

`<<constructor>>` in a SugarCube passage makes the parser throw, so the file isn't indexed. `<<toString>>`, `<<valueOf>>` and `<<hasOwnProperty>>` do the same, with or without arguments:

```
TypeError: 'caller', 'callee', and 'arguments' properties may not be accessed on strict mode functions …
    at parseMacroArgs (sugarcube-parser.ts)
    at parseAndRemoveMacros (sugarcube-parser.ts)
```

## Cause

`allMacros()` and `allBuiltInMacros()` return plain objects, and callers look names up with `macros[name]`. A name that `Object.prototype` has returns an inherited function, which is then treated as a `MacroInfo`. `parseMacroArgs` throws when it reads `.arguments` from that function.

The same lookup gives wrong diagnostics where it doesn't throw (reproduced for the same four names):

- `<<widget "constructor">>` is reported as having a built-in macro's name (`no-widget-with-built-in-macro-name`; ticket 06 of `../sugarcube-widget-navigation/` renames the code).
- `<</constructor>>` is reported as `macro-has-no-closing-macro`.

By reading the code, the unknown-macro check in `sugarcube-diagnostics.ts` would also skip these names once the parser stops throwing.

Lookups by name are in `sugarcube-macro-walk.ts`, `sugarcube-diagnostics.ts`, `sugarcube-hover.ts` and `sugarcube-completion-context.ts`. `isBuiltInMacro` and `isCustomMacro` (`macros/index.ts`) already check own properties only.

SugarCube itself treats these as ordinary names: `macrosHas` in `src/macro/macro.js` (v2.37.3) uses `Object.hasOwn(_macros, name)`, so a story can define them, and an undefined one is an unknown macro.

## Suggested fix

Have `allMacros()` and `allBuiltInMacros()` return objects with no prototype, which fixes every lookup at once. Tests that inject their own `allMacros` still pass plain objects, so a parser test has to use the real one.

## Acceptance criteria

- [ ] `<<constructor>>`, `<<toString>>`, `<<valueOf>>` and `<<hasOwnProperty>>` parse without throwing, with and without arguments
- [ ] Each is reported as an unknown macro when nothing defines it, and isn't when a widget or `Macro.add` does
- [ ] `<<widget "constructor">>` doesn't get the built-in-name diagnostic
- [ ] CHANGELOG entry

## Comments

Found by the review of ticket 05 of `../sugarcube-widget-navigation/` (2026-12-21). The crash predates that ticket's change.
