# 09: Don't parse passages as markup that SugarCube doesn't

**What to build:** completions treat `annotation`, `Twine.private` and media passages as not markup (07), but the parser still parses them as markup. So `<<set $zz to 1>>` in an `annotation` passage counts as setting `$zz`, though SugarCube never runs it, and that could hide a "never defined" warning. Have the parser and the completions share one rule.

**Blocked by:** none (07 is done)

**Status:** done

**Start here:** `isNonMarkupPassage`, `nonMarkupPassageNames` and `nonMarkupPassageTags` (`sugarcube-completion-context.ts`), `findSpecialTag` and `completableNames` (`sugarcube-special-names.ts`), and `parsePassageText`, `checkPassageTags` and `checkForSpecialPassages` (`sugarcube-parser.ts`).

**Seams:** `sugarcube-parser.test.ts` for what's parsed, and the existing tables in `sugarcube-completions.test.ts`, which should pass unchanged.

## Decisions

- The rule moves to `sugarcube-special-names.ts` as a function of its own. `StoryData`, `annotation` and `Twine.private` don't go in `specialPassageNames` or `specialPassageTags`, as `completableNames` would then offer them.
- Nothing in these passages' text is indexed or diagnosed: no variables, macros, templates or passage links. The passages' names and tags still are.
- Accepted cost: renaming a variable or passage leaves the old name in a parked draft. Rejected: keeping only the references so that Rename updates drafts, as that needs a third kind of passage, read but never run.
- This applies in every SugarCube version. SugarCube has skipped `annotation` and `Twine.private` passages since at least v2.31.0, the oldest version checked. Before v2.24.0, `Twine.audio`, `Twine.video` and `Twine.vtt` aren't supported, but their text is still a media source.
- `script` still comes first: a passage tagged `script` is a script, except that `Twine.private` wins over it and `StoryTitle` and `StoryData` go by name (corrected by 11).
- `readPassageHeader` stays in `sugarcube-completion-context.ts`. `parser.ts` and `twee-parser.ts` read headers too, but they mix in positions, metadata and errors, and only about three lines are repeated.

## Acceptance

- [x] `<<set $zz to 1>>[[Nope]]` in an `annotation`, `Twine.private` or media passage gives no variable, macro or passage references, and no diagnostics
- [x] Those passages' names and tags are still indexed
- [x] The diagnostics for unsupported media tags, more than one media tag, and special passages and tags that are deprecated or unsupported still work
- [x] The parser and `classifyCompletionContext` use the same function
- [x] `annotation`, `Twine.private` and `StoryData` aren't newly offered as names or tags
- [x] Stylesheets, scripts and `StoryInterface` parse as before
- [x] CHANGELOG entry
