# 07: Offer no macros in passages that SugarCube doesn't read as markup

**What to build:** SugarCube doesn't read a `stylesheet` passage, `StoryData`, `StoryInterface` or `StoryTitle` as markup, but `classifyCompletionContext` treats their text as markup. So after `<<if $x>>` in a stylesheet, completions offer `<</if>>`. Have the classifier recognize these passages, as it does script passages, so that everything that uses it agrees.

**Blocked by:** none

**Status:** ready-for-agent

**Start here:** `classifyCompletionContext`, `isScriptPassageHeader` and `CompletionSite` (`sugarcube-completion-context.ts`), and `closingTagToInsert` and `nonMarkupPassageNames` (`sugarcube-completions.ts`).

**Seams:** the tables of cases for completions and `closingTagToInsert` in `sugarcube-completions.test.ts`.

- [ ] No SugarCube completions are offered in these passages: macros, closing tags, variables or templates
- [ ] CSS completions in stylesheets, and JSON completions in `StoryData`, still work
- [ ] Other special passages, like `StoryCaption`, are still markup
- [ ] `closingTagToInsert` drops its own check for these passages, and its tests still pass
- [ ] Checked against SugarCube v2.37.3 for any other passages that it doesn't read as markup
- [ ] CHANGELOG entry
