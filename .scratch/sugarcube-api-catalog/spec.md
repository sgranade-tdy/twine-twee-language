# Consolidate SugarCube API data into one catalog

**Status:** ready-for-agent
**Category:** refactor

The SugarCube passage-text code spells the same facts in several places, and the copies have drifted.

## Background

The duplication in `server/src/passage-text-parsers/sugarcube/` falls into two groups.

**Same fact, written more than once (consolidate):**

- The story data objects (`setup`, `settings`; see GLOSSARY.md) are written four times: `objectRoots` (`sugarcube-script-symbols.ts`), the `set(tings|up)` half of `startIsVarRegexp` (`sc2/sc2-twinescript.ts`), literal comparisons in `resugarShapeSources` (`sc2/sc2-twinescript.ts`), and `indexedBuiltInVariables` (`sugarcube-diagnostics.ts`).
- SugarCube API data is in seven hand-synced tables: `sugarCubeExports`, `sugarCubeBuiltInFunctions`, `nonExportedBuiltIns`, `apiIntroducedIn` and `apiObjectIntroducedIn` (`sugarcube-script-symbols.ts`), `deprecatedApis` (`sugarcube-deprecations.ts`), and `builtInVarsAndProperties`/`builtinVars` (`sugarcube-variables.ts`). `generateApiAndFunctionCompletions` (`sugarcube-completions.ts`) joins several of them by path at runtime. Drift found so far:
  - `apiIntroducedIn` has `Config.ui.updaetStoryElements` (typo); `sugarcube-variables.ts` spells it right.
  - The 2.29.0 entry lists the `Template` and `UIBar` members twice.
  - `Config.debug` is listed under 2.0.0 and under 2.2.0. The `Map` silently keeps 2.2.0.

**Looks similar, different jobs (leave alone):**

- Sigil recognition: `variableWithSigil` (`sc2/sc2-patterns.ts`) finds variables in raw twee text, the sigil branch of `desugarRegExp` rewrites them, `startIsVarRegexp` filters resugared labels, and `isSigil` is a type guard. They disagree on `$$x`; that's `../sugarcube-sigil-lexer-desugar-mismatch/spec.md`, not this work.
- `SC2Patterns.identifier` (an ASCII scanning regex) and `isIdentifierName` (JS name validity).
- `sc2/sc2-patterns.ts` is adapted from T3LT, and AGENTS.md routes fixes there upstream. Nothing sourced from SugarCube moves into it, and its patterns aren't rebuilt from our constants.

This reverses one decision in `../sugarcube-api-deprecations/issues/01-deprecated-method-calls.md`, which kept the deprecation table separate from the introduced-in table. Both now share kinds and paths, and splitting them is what let them drift.

## Decisions

Settled in a grilling session on 2026-12-02.

- **One catalog** in a new `sugarcube/sugarcube-api.ts`, replacing `sugarcube-deprecations.ts` and `sugarcube-variables.ts`. `sugarcube-script-symbols.ts` keeps only analysis code. Every existing lookup (`apiIntroducedIn`, `apiObjectIntroducedIn`, `sugarCubeExports`, `sugarCubeBuiltInFunctions`, `nonExportedBuiltIns`, `deprecatedApis`, `builtInVarsAndProperties`, `builtinVars`) keeps its name and is derived from the catalog, so callers don't change.
- **Shape:** a nested TypeScript object literal mirroring the API (`Save: { browser: { since: "2.37.0", slot: { save: … } } }`), flattened once at load into path-keyed lookups. This follows the macro catalog (`sugarcube/macros/*.ts`, typed literals with `since`). Namespaces are real nodes, so `apiObjectIntroducedIn` is derived instead of hand-synced. TypeScript rejects duplicate keys in an object literal (TS1117), which catches the duplicate-entry bug class. The `members()` helper and the separate method arrays go away; shared method sets become spread objects. No new dependency.
- **Versions inherit:** a node with no `since` takes its nearest ancestor's, falling back to `"2.0.0"`. Nodes set `since` only when it differs.
- **Fields follow `MacroInfo`:** `since` is the introduced-in version. Deprecation is nested: `deprecated: { since, replacement?, dropIn?, throwsOnRead? }`.
- **Kinds:** `object` (API objects and namespaces), `method`, `property`, `config` (`Config` settings), `function` (global functions), `task-object`, `story-data-object`. This replaces `DeprecatedApiKind`.
- **Coverage:** everything SugarCube provides, and nothing else: API objects, global functions, task objects, `l10nStrings`, and the story data objects. Non-exported built-ins (`Template`, `LoadScreen`, `Serial`, the global functions) carry `exported: false`. jQuery's `$` and `jQuery` move out of `builtInVarsAndProperties` to `jQueryGlobals` in `host-globals.ts`, and `builtinVars` includes `jQueryGlobals`.
- **Not covered:** MacroContext (`this.*` in macro handlers) and Passage (`passage().*`) members. Nothing traces those roots, so entries would have no consumer. Move the explanation at the bottom of `sugarcube-variables.ts` into the catalog's header. See `../sugarcube-macro-context-passage-roots/spec.md`.
- **Provenance:** one header comment citing both sources: SugarCube's GitHub docs and source at commit ba17b12 (`#### History:` lines, `warnDeprecated` calls), and the online docs at https://www.motoslave.net/sugarcube/2/docs/ for versions older than the GitHub history. Individual entries get a source comment only when they come from somewhere unusual. Keep the deprecation table's explanation of non-drop-in replacements.
- **Story data objects:** rename `objectRoots` to `storyDataObjects` (and `ObjectRoot`, `objectRootPath`, `objectPathOf` to match). It's the one place the pair is written. `startIsVarRegexp`, `resugarShapeSources`, `indexedBuiltInVariables` and completions derive from it.
- **Built-in paths include methods:** the derived `builtInVarsAndProperties` is every catalog path, methods included, so `const f = Save.browser.slot.save` no longer indexes a story property. This is the one behavior change and gets its own commit.
- **Why sigils stay separate:** explained in comments, not an ADR: a short note in `sc2/sc2-patterns.ts`'s header (it's T3LT-adapted; SugarCube-sourced facts live in `sugarcube-api.ts`) and next to `startIsVarRegexp` (what it filters and why it isn't `variableWithSigil`). The header note is ours, not a T3LT code change, so it isn't upstreamed. Record it under `## T3LT changes` on ticket 02 as comment-only.
- **Out of scope:** completion item kinds (`../sugarcube-completion-item-kinds/spec.md`) and the `$$x` disagreement.

## Tickets

Run in order; each is one commit.

1. `issues/01-fix-api-table-drift.md`
2. `issues/02-single-story-data-objects-constant.md`
3. `issues/03-move-jquery-to-host-globals.md`
4. `issues/04-introduce-api-catalog.md`
5. `issues/05-built-in-paths-include-methods.md`

## Comments
