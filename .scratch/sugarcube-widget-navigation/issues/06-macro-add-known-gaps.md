# 06: Close ticket 03's known gaps for `Macro.add` story macros

**What to build:** Fix three gaps that ticket 03 left, all recorded in ADR-0011, and rename the two story macro diagnostic codes. See `../spec.md` and ADR-0011.

Decided with the user (grilling, 2026-12-21):

1. **Aliases are possible containers.** In SugarCube v2.37.3, `Macro.add("b", "a")` makes `b` inherit `a`'s definition, `tags` included (`Object.create(_macros[def])` in `src/macro/macro.js`). So `<<endb>>` closes `b` when `a` is a container, and `a` may be a built-in container (`Macro.add("when", "if")`). Treat every alias (a string second argument) as a container, the same lenient rule as an unreadable `tags` (`{ tags }`). The cost: `<<endb>>` for an alias of a non-container goes unreported.
2. **Report child-tag clashes under the existing codes.** SugarCube throws when a child tag has an existing non-child macro's name (`tagsRegister`: "cannot register tag for an existing macro"). It also throws when a macro, including a widget, takes an existing child tag's name (`macrosAdd`: "cannot clobber child tag"). Today `generateMacroDiagnostics` skips child tags entirely.
   - A child tag named after a built-in macro that isn't itself a child tag → the built-in-name diagnostic.
   - A child tag with the same name as a story macro that isn't a child tag → the duplicate diagnostic, on both definitions.
   - Still allowed: child tags shared between parents, and child tags named after a built-in child tag (`case`).
3. **`<<endw>>` closes `w` even when a child tag `endw` exists.** SugarCube shares the tag. `isStoryMacroEndTag` should ignore child-tag definitions when checking whether a macro `endw` exists. Rename already refuses a new name, or a new `end<name>`, that matches a child tag, because `storyMacroExists` counts child tags. When the clash is with a child tag, its message should say "a macro or child tag named …".
4. **Rename the codes**, which no release has shipped yet:
   - `no-multiple-widget-definitions` → `no-multiple-macro-definitions` (`SugarCubeNoMultipleMacroDefinitions`), message "Macros can't be defined more than once"
   - `no-widget-with-built-in-macro-name` → `no-macro-named-after-built-in` (`SugarCubeNoMacroNamedAfterBuiltIn`), message "Macros can't have the same name as a built-in macro"
   - Update any docs that list codes (check `docs/configuration-file.md`, the README and `package.json` schemas). `missing-widget-tag` and `unexpected-widget-variable` stay: they are widget-only.
5. **Test that rename can start from a `.js` file:** one row in `js-file-features.test.ts` that renames from the `Macro.add("shout", …)` string in the `.js` file and rewrites the string and `<<shout>>`.

Amend ADR-0011: the alias rule, the clash reporting (replacing the "known gap" sentences), and the code renames (replacing the sentence about keeping the codes).

**Blocked by:** 03

**Status:** resolved

- [x] `<<endb>>` after `Macro.add("b", "a")` gets no unknown-macro diagnostic
- [x] A child tag named after a built-in non-child macro gets the built-in-name diagnostic; `tags: ["case"]` doesn't
- [x] A child tag and a non-child story macro with the same name both get the duplicate diagnostic; two parents sharing a child tag don't
- [x] `<<endw>>` closes a container `w` when a child tag `endw` exists
- [x] Both codes and messages renamed, docs updated
- [x] Rename starting from the `Macro.add` string in a `.js` file works
- [x] ADR-0011 amended; CHANGELOG entries (the codes are in Unreleased, so edit those entries rather than adding Changed ones)

## Comments

Implemented 2026-12-21. SugarCube v2.37.3 defines `<<break>>`, `<<continue>>` and `<<stop>>` as macros, though our macro list gives them parents, so a child tag with one of those names gets the built-in-name diagnostic.
