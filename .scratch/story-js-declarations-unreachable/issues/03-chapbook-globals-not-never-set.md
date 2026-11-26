# 03: Don't report Chapbook names that script code makes global as never set

**What to build:** In Chapbook, a bare name that script code makes global is no longer reported as `variable-never-set`, and neither are its properties. This includes the fix that ticket 02's `script-declaration-not-global` message suggests. Only the never-set check changes. Amend ADR-0005 and update the CHANGELOG.

**Blocked by:** 02

**Status:** open

Script code makes a name global when either of these is true:

- A story script file, `script` passage or included script writes it as `window.<name> = …` or `globalThis.<name> = …`. These are the `GlobalExport` records from ticket 02.
- An included script declares it at its root (a `RootDeclaration` in an included script).

A `window.<name>` write in a passage's `[JavaScript]` block doesn't count, since whether it has run depends on the order passages are visited (spec item 2).

- [ ] `function helper() {}` plus `window.helper = helper;` in a story script file, then `{helper()}` in a passage, gives no `variable-never-set` and no `script-declaration-not-global`
- [ ] The same holds for `globalThis.helper = …`, for the write in a `script` passage or an included script, and for `function helper() {}` at the root of an included script
- [ ] With `window.helper = { a: 1 };`, `{helper.a}` gives no `variable-never-set` on `a`
- [ ] `window.helper = 1;` in a passage's `[JavaScript]` block doesn't stop `{helper}` in another passage from getting `variable-never-set`
- [ ] Without any of those, a bare `{helper}` that's never set still gets `variable-never-set`
- [ ] Rename, find-references and conditional-reference behavior is unchanged
- [ ] ADR-0005: amend Consequences to say that a name script code makes global isn't reported as never set, while rename, references and conditional references still treat it as before
- [ ] CHANGELOG: Unreleased → Changed or Fixed entry
- [ ] `npm test` passes

## Comments
