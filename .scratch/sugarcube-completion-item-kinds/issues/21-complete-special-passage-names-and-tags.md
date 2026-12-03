# 21: Complete SugarCube's special passage names and tags

**What to build:** passage header completions for SugarCube's special passage names (`StoryInit`, `StoryCaption`, `PassageReady`, ...) and special tags (`nobr`, `widget`, `script`, `stylesheet`, `bookmark`, `Twine.audio`, ...). Today passage names complete nowhere in a header, and tag completions offer only tags the project already uses. A new project gets no help with either.

Reproduce through the server's `generateCompletions` (`server/src/completions.ts`), SugarCube 2.37.3 (`|` is the cursor):

| Typed | Today | Expected |
| --- | --- | --- |
| `:: Story\|` | nothing | the special passages starting with `Story` (`StoryInit`, `StoryCaption`, `StoryMenu`, ...) |
| `:: Passage\|` | nothing | `PassageReady`, `PassageDone`, `PassageHeader`, `PassageFooter` |
| `:: P [\|` | the project's tags only | the project's tags plus SugarCube's special tags |
| `:: P [Twine.\|` | the project's tags that start with `Twine.` | `Twine.audio`, `Twine.image`, `Twine.video`, `Twine.vtt` |
| `:: Story\|`, at 2.17.0 | nothing | no `StoryInterface` (from 2.18.0) |

Take the names, their versions and their deprecations from SugarCube's `docs/core/special-names.md`, the source the API catalog used. Put them in one table that the parser's existing special-passage checks can share. Those checks are scattered today: `StoryDisplayTitle` (2.31.0), `StoryInterface` (2.18.0), `StoryShare` and the media tags in `sugarcube-parser.ts`. A passage that already exists in the project isn't offered as a header name again. Special passages use `CompletionItemKind.Class`, like other passage names.

The story format adds these through its parser (`StoryFormatParser`), the way it adds other completions, so Chapbook and Harlowe can add their own later.

Note: until ticket 12 lands, `:: P [Twine.|` at the end of a document hangs the server.

**Blocked by:** 12 (Fix the tag completion hang at the end of a document)

**Status:** ready-for-agent

- [ ] Each row of the table above has a test
- [ ] The special names have one source table, with versions
- [ ] Existing tag completions (project tags, `tt3-disable` codes) are unchanged
