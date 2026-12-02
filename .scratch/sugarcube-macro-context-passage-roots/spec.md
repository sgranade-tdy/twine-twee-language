# Trace MacroContext and Passage roots

**Status:** needs-triage
**Category:** enhancement

Split out of `../sugarcube-api-catalog/spec.md` (2026-12-02).

Nothing in the script extractors traces a path rooted at `this` inside a `Macro.add` handler (a MacroContext) or at a Passage value (`passage()`, `Story.get()`). `this.args` and `passage().tags` are never indexed, which is correct, since they aren't story data. They also get no completions and no version or deprecation diagnostics, although members like `<MacroContext>.contextHas` and `<Passage>.title` are deprecated and others were added in later versions.

Tracing those roots would let SugarCube's MacroContext and Passage members get the same completions and `api-not-available`/`deprecated-api` checks as API objects.

## Open questions

- Which expressions count as each root? `this` directly inside a handler function given to `Macro.add`, a never-reassigned alias of it, and the return value of `passage()`, `Story.get()` and similar calls?
- The API catalog is keyed by global path. These members need entries keyed by root type (`<MacroContext>.args`, `<Passage>.tags`). How does the catalog hold them?
- Do arrow functions and nested functions inside a handler lose `this`, and should that be modeled?

## Comments
