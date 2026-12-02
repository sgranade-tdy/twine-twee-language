# 02: One constant for the story data objects

**Type:** task
**Status:** open
**Blocked by:** 01

**What to build:** Make `setup` and `settings` a single constant, `storyDataObjects`, and derive the other spellings from it. Behavior doesn't change. See `../spec.md`.

- Rename `objectRoots` to `storyDataObjects`, `ObjectRoot` to `StoryDataObject`, and `objectRootPath`/`objectPathOf` to names that say story data object. Update comments that say "object root".
- Build `startIsVarRegexp`'s `set(tings|up)` alternative from `storyDataObjects`.
- Replace the `"setup"`/`"settings"` comparisons in `resugarShapeSources` with a lookup in `storyDataObjects`.
- `indexedBuiltInVariables` in `sugarcube-diagnostics.ts` uses `storyDataObjects`.
- Add the comments from the spec: a note in `sc2/sc2-patterns.ts`'s header that it holds T3LT-adapted patterns and that SugarCube-sourced facts live elsewhere, and a note next to `startIsVarRegexp` on what it filters and why it isn't `variableWithSigil`.

**Acceptance:**

- [ ] `grep -rn '"setup"\|"settings"\|set(tings|up)'` under `server/src/passage-text-parsers/sugarcube/` finds only the `storyDataObjects` definition and any API-table entries.
- [ ] No identifier or comment says "object root".
- [ ] `npm test` is green with no test changes beyond renamed imports.

## T3LT changes

- `sc2/sc2-patterns.ts`: header comment only (ours). Not upstreamed.

## Comments
