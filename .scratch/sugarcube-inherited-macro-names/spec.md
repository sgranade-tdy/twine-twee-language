# A macro named after an `Object.prototype` member crashes the SugarCube parser

**Category:** bug

**Status:** resolved

`<<constructor>>` in a SugarCube passage makes the parser throw. Opening a file that contains it crashes the language server. If the file is closed, workspace indexing stops early for the whole project, and logs "Client couldn't find Twee files". `<<toString>>`, `<<valueOf>>` and `<<hasOwnProperty>>` do the same, with or without arguments:

```
TypeError: 'caller', 'callee', and 'arguments' properties may not be accessed on strict mode functions …
    at parseMacroArgs (sugarcube-parser.ts)
    at parseAndRemoveMacros (sugarcube-parser.ts)
```

## Cause

`allMacros()` returns a plain object, and callers look names up with `macros[name]`. A name that `Object.prototype` has returns an inherited function, which is then treated as a `MacroInfo`. `parseMacroArgs` throws when it reads `.arguments` from that function.

The same lookup gives wrong diagnostics where it doesn't throw (reproduced for the same four names):

- `<<widget "constructor">>` is reported as having a built-in macro's name (`no-macro-named-after-built-in`). *Fixed in `../sugarcube-widget-navigation/issues/07-js-story-macro-diagnostics.md`, which also removed `allBuiltInMacros()`.*
- `<</constructor>>` is reported as `macro-has-no-closing-macro`.

By reading the code, the unknown-macro check in `sugarcube-diagnostics.ts` would also skip these names once the parser stops throwing.

Lookups by name are in `sugarcube-macro-walk.ts`, `sugarcube-diagnostics.ts`, `sugarcube-hover.ts` and `sugarcube-completion-context.ts`. `isBuiltInMacro` and `isCustomMacro` (`macros/index.ts`) already check own properties only.

SugarCube itself treats these as ordinary names: `macrosHas` in `src/macro/macro.js` (v2.37.3) uses `Object.hasOwn(_macros, name)`, so a story can define them, and an undefined one is an unknown macro.

## Suggested fix

Have `allMacros()` return an object with no prototype, which fixes every lookup at once. Tests that inject their own `allMacros` still pass plain objects, so a parser test has to use the real one.

## Acceptance criteria

- [x] `<<constructor>>`, `<<toString>>`, `<<valueOf>>` and `<<hasOwnProperty>>` parse without throwing, with and without arguments
- [x] Each is reported as an unknown macro when nothing defines it, and isn't when a widget or `Macro.add` does
- [x] `<<widget "constructor">>` doesn't get the built-in-name diagnostic
- [x] `<</constructor>>` doesn't get `macro-has-no-closing-macro`
- [x] CHANGELOG entry

## Comments

Found by the review of ticket 05 of `../sugarcube-widget-navigation/` (2026-12-21). The crash predates that ticket's change.

2026-12-21: Triaged to `ready-for-agent`. The user agreed to the suggested fix. The same mistake in Chapbook's insert properties is `../chapbook-inherited-insert-properties/spec.md`, and keeping one file's parser exception from taking down the server is `../parser-exception-containment/spec.md`.

Implemented 2026-12-21. The tests are a table in `js-file-features.test.ts`, which uses the real parser and macro table.
