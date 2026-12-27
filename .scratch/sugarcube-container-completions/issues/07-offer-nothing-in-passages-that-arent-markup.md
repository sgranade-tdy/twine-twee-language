# 07: Offer no macros in passages that SugarCube doesn't read as markup

**What to build:** SugarCube doesn't read a `stylesheet` passage, `StoryData`, `StoryInterface` or `StoryTitle` as markup, but `classifyCompletionContext` treats their text as markup. So after `<<if $x>>` in a stylesheet, completions offer `<</if>>`. Have the classifier recognize these passages, as it does script passages, so that everything that uses it agrees.

**Blocked by:** none

**Status:** done

**Start here:** `classifyCompletionContext`, `isScriptPassageHeader` and `CompletionSite` (`sugarcube-completion-context.ts`), and `closingTagEdit` and `nonMarkupPassageNames` (`sugarcube-completions.ts`).

**Seams:** the tables of cases for completions and `closingTagEdit` in `sugarcube-completions.test.ts`.

- [x] No SugarCube completions are offered in these passages: macros, closing tags, variables or templates
- [x] CSS completions in stylesheets, and JSON completions in `StoryData`, still work
- [x] Other special passages, like `StoryCaption`, are still markup
- [x] `closingTagEdit` drops its own check for these passages, and its tests still pass
- [x] Checked against SugarCube v2.37.3 for any other passages that it doesn't read as markup
- [x] CHANGELOG entry

## Comments

- 2026-12-26: Done. The classifier gives these passages a `not-markup` site.
- 2026-12-26: v2.37.3 also doesn't read these as markup, so they're included: passages tagged `Twine.private` or `annotation`, which `story.js` skips when it loads the story, and media passages (`Twine.image`, `Twine.audio`, `Twine.video`, `Twine.vtt`), whose text is a media source.
- 2026-12-26: `StorySettings` is still markup. SugarCube doesn't use it, but in a Twine 2 build it's an ordinary passage.
- 2026-12-26: Passage names are still offered in a `data-passage` attribute in `StoryInterface`, as `engine.js` shows those passages.
