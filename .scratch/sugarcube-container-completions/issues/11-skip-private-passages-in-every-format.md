# 11: Skip `Twine.private` passages in every story format

**What to build:** Tweego and our own builder leave `Twine.private` passages out of the story, whatever the story format or other tags. The parser skips them only in SugarCube, and not if they're also tagged `script` or `stylesheet`. So `State.variables.zz = 1` in a `[Twine.private script]` passage, or a vars section in a private Chapbook passage, can still hide a "never defined" warning. Skip them everywhere. Also, parse a passage tagged both `script` and `stylesheet` as a script, as both builders do.

**Blocked by:** none (09 is done)

**Status:** done

**Start here:** `parsePassageText` (`parser.ts`), `generateCompletions` (`completions.ts`), `classifyCompletionContext` (`sugarcube-completion-context.ts`), and `storyToHtml` (`client/src/build/story-output.ts`).

**Seams:** `parser.test.ts` and `completions.test.ts` for every format, `sugarcube-parser.test.ts`, and the table in `sugarcube-completion-context.test.ts`.

## Decisions

- `Twine.private` wins over `script` and `stylesheet`. This replaces ticket 09's decision that `script` always comes first.
- `annotation` stays a SugarCube rule, and `[annotation script]` is still a script. Only SugarCube skips `annotation` passages, and it does so after the builder has taken out the scripts.
- `StoryTitle` and `StoryData` go by name, whatever their tags. Tweego reads both even if they're private or tagged `script`. Completions treat one tagged `script` as a script, a mismatch we accept.
- SugarCube's tag and special-passage diagnostics no longer appear on private passages, as SugarCube never gets them.
- Accepted cost: as in 09, renaming a variable or passage leaves the old name in a private draft, now in Chapbook too.

## Acceptance

- [x] The text of a `Twine.private` passage isn't indexed, diagnosed or completed in any story format, including when it's also tagged `script` or `stylesheet`
- [x] Private passages' names and tags are still indexed, and completions still work in their headers
- [x] A private `StoryTitle` or `StoryData` is still read
- [x] `[script stylesheet]` is parsed as a script
- [x] CHANGELOG entry
