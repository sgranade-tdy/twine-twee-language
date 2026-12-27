# 10: Support passage names in `StoryInterface`

**What to build:** SugarCube shows passages in the `StoryInterface` elements that name them in a `data-passage` or `data-init-passage` attribute. The extension completes only the first and indexes neither, so renaming a passage breaks the interface without warning. Complete and index both.

**Blocked by:** none (09 is done)

**Status:** ready-for-agent

**Start here:** `parsePassageText` and `checkPassageTags` (`sugarcube-parser.ts`), `isNonMarkupPassage` (`sugarcube-special-names.ts`), and `classifyCompletionContext` and `dataPassageSiteAt` (`sugarcube-completion-context.ts`).

**Seams:** the tables of cases in `sugarcube-completions.test.ts`, and `sugarcube-parser.test.ts` for the references.

## What SugarCube does

In v2.37.3, `Engine.init` (`src/engine.js`) inserts the passage's text as HTML, then finds the elements with each attribute. It trims the value and looks it up with `Story.has`. If there's no such passage, it skips the element without an error.

In markup, `data-passage="$menu"` goes through `evalPassageId` (`src/markup/wikifier.js`), which uses the variable's value if no passage is named `$menu`. `StoryInterface` never does that, so there `$menu` is only a passage name. This is the same in every version checked, from v2.31.0.

`data-passage` works in `StoryInterface` from v2.28.0 and `data-init-passage` from v2.36.0 (`docs/core/special-names.md`).

## Decisions

- Index both attributes in every version, so that Rename never misses one.
- Offer completions only where the project's version supports the attribute. An unknown version supports both.
- `data-init-passage` counts only in `StoryInterface`. In other passages it's an ordinary attribute.
- Don't index the values with `parseSugarCubePassageRefOrTwinescriptExpr` (`sugarcube-parser.ts`), which the parser uses for `data-passage` in markup. It treats `$menu` as a variable.
- A name with no passage gets the usual "Cannot find this passage" (`MissingPassage`), which `validatePassageReferences` (`validator.ts`) gives any indexed passage reference. No new diagnostic says that variables don't work here, as that mistake should be rare.
- No warning for an attribute that the version doesn't support.
- The `StoryInterface` case in `classifyCompletionContext` stays.

## Acceptance

- [ ] Both attributes complete passage names in `StoryInterface`, in either kind of quotes
- [ ] `data-passage` isn't completed there before v2.28.0, nor `data-init-passage` before v2.36.0
- [ ] Both are indexed as passage references in every version, so Rename and Find References include them
- [ ] A value that starts with `$` or `_` is a passage name, both when completed and when indexed, and isn't indexed as a variable
- [ ] `data-passage="$menu"` and `data-init-passage="Typo"` get "Cannot find this passage" if there's no such passage
- [ ] Spaces around a name aren't part of the reference, and an empty value gives no reference or warning
- [ ] Nothing in an HTML comment is completed or indexed
- [ ] `data-init-passage` in other passages isn't completed or indexed
- [ ] Nothing else in `StoryInterface` is parsed as markup
- [ ] CHANGELOG entry
