# Trace MacroContext and Passage object roots

**Status:** ready-for-agent
**Category:** enhancement

Split out of `../sugarcube-api-catalog/spec.md` (2026-12-02).

Nothing in the script extractors traces a path rooted at a MacroContext (`this` in a `Macro.add` handler) or a Passage object (`Story.get()`'s result); see GLOSSARY.md for both terms. Their members are never indexed, which is correct, since they aren't story data. They also get no completions and no version or deprecation diagnostics, although several members were added or deprecated in 2.37.0.

The original draft of this spec gave `passage().tags` as an example. `passage()` returns the active passage's name, a string, not a Passage object (SugarCube v2.37.3 `docs/core/functions.md`).

## Background (SugarCube v2.37.3)

MacroContext (`docs/api/api-macrocontext.md`, `src/macro/macrocontext.js`):

- Since 2.0.0: `args` (with `args.full`, `args.raw`), `name`, `output`, `parent`, `parser`, `payload`, `self`, `error()`.
- Since 2.37.0: `contextFilter()`, `contextFind()`, `contextSome()`, `shadowHandler()`.
- Deprecated in 2.37.0, each a legacy alias that logs `[DEPRECATED]` and forwards to its replacement: `contextHas()` → `contextSome()`, `contextSelect()` → `contextFind()`, `contextSelectAll()` → `contextFilter()`, `createShadowWrapper()` (since 2.14.0) → `shadowHandler()`.

Passage object (`docs/api/api-passage.md`, `src/passage.js`):

- Since 2.0.0: `tags`, `text`, `processText()`.
- Since 2.37.0: `id`, `name`.
- Deprecated in 2.37.0: `domId` (getter returning `this.id`), `title` (getter returning `this.name`), `description()` (no replacement). No runtime warning.

SugarCube calls a macro's handler with `macro.handler.call(this.context)` (`src/markup/parserlib.js`), so `this` is the MacroContext. `Story.get()` and `Story.find()` return a Passage object; `Story.filter()`, `Story.lookup()` and `Story.lookupWith()` return arrays of them.

## Decisions

Settled in a grilling session on 2026-12-09.

- **MacroContext root:** `this` inside a non-arrow function that is the value of a `handler` property (`handler() {}` or `handler: function () {}`) of an object literal passed directly as the second argument of `Macro.add` (bare, `SugarCube.Macro.add` or `window.SugarCube.Macro.add`). Arrow functions nested in the handler keep its `this`; nested non-arrow functions don't. A definition object passed by variable (`Macro.add("x", def)`) isn't traced. Never-reassigned aliases (`var self = this`) are followed, as for `setup`.
- **Passage object root:** a call to `Story.get(...)` or `Story.find(...)` rooted at a SugarCube global as other API calls are, plus never-reassigned aliases of the result. Elements of `Story.filter()`/`lookup()` results, `ev.passage` in event handlers and callback parameters aren't traced.
- **Use rules match global APIs:** a deprecated method is reported on a call; a deprecated getter (`domId`, `title`) on any reference; `api-not-available` only on calls not guarded by `?.`. A read of a too-new property (`p.name` on 2.36) isn't reported, as with globals today.
- **Fixes:** every deprecated member except `<Passage>.description()` is a drop-in for its replacement and gets a drop-in fix that replaces the member name. `description()` gets only the warning.
- **Catalog:** `sugarcube-api.ts` gets one nested literal per root type, built with the same node helpers and fields, keyed `<MacroContext>.contextSome` and `<Passage>.title` as in SugarCube's docs. These entries stay out of every global-path lookup (`apiIntroducedIn`, `apiObjectIntroducedIn`, `builtInVarsAndProperties`, `completableApis`, `sugarCubeExports`, `deprecatedApis`) and get their own derived lookups. Diagnostic messages use the `<MacroContext>.contextHas` spelling. The catalog header's "Not covered" paragraph is rewritten to describe the new tables.
- **Completions:** at completion time, parse the script around the cursor (`parseJS`, which falls back to `acorn-loose` while `this.` is half typed) and run the same root tracer on the member expression at the cursor, so diagnostics and completions share one definition of each root. This doesn't conflict with ADR-0002, which bars the loose AST only as a signal for error messages. Offered only at JavaScript script sites (`script`-tagged passages and `<<script>>` bodies). Filtering matches `completableApis`: hide members newer than the format version, hide members deprecated as of it, and use the completion kind for the member's API kind.
- **Glossary:** MacroContext and Passage object added. No ADR: nothing here is hard to reverse.

## Out of scope

- Passage object completions at TwineScript sites (`<<print Story.get("A").>>`). Diagnostics already run on TwineScript, so `Story.get("A").title` there still gets the deprecation warning. A separate ticket if anyone asks.
- Hover for API members (hover covers only macros today).
- Reporting reads of too-new properties, for globals or these roots.
- Completions in `.js` files, which get none today.

## Tickets

Run in order; each is one commit.

1. `issues/01-root-member-catalog.md`
2. `issues/02-root-member-diagnostics.md`
3. `issues/03-root-member-completions.md`

## Comments

> *This was generated by AI during triage.*

Triaged 2026-12-09: enhancement, ready-for-agent. Not already implemented: the root tracer recognizes state roots, story data objects and SugarCube globals only, and the catalog header defers these members to this spec. No matching `.out-of-scope/` entry.
