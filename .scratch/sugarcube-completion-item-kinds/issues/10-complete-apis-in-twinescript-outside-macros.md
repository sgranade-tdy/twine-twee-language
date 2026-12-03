# 10: Complete APIs in TwineScript outside macros

**What to build:** API completions work in the TwineScript that SugarCube evaluates outside macros: link setters (`[[text|passage][setter]]`), `data-setter` attributes, and attribute directives (`@attr`, `sc-eval:attr`). The parser already treats all of these as TwineScript (`sugarcube-parser.ts`, the link setter check and `parseHtmlAttributes`), but completions only look inside `<<...>>`.

Reproduce through the full server `generateCompletions` (`server/src/completions.ts`), SugarCube 2.37.3 (`|` is the cursor):

| Typed | Today | Expected |
| --- | --- | --- |
| `[[go\|Next][$x to Sa\|]]` | passage names (`Next`, `P`, `StoryData`) | `Save` |
| `[[go->Next][$x to Sa\|]]` | passage names (`Next`, `P`, `StoryData`) | `Save` |
| `<a data-passage="Next" data-setter="$x to Sa\|">go</a>` | nothing | `Save` |
| `<span @title="Sa\|">x</span>` | nothing | `Save` |

Both link rows also hit a link completion bug: `generateTwineLinkCompletions` treats everything after the `|` or `->` up to the closing `]]` as the passage name, setter included, and it runs before the story format gets a turn. Fix that here, since the setter can't complete until it does.

**Blocked by:** 24 (Build a completion context classifier), and 07 (Respect strings and comments in macro arguments), since attribute values sit inside quotes and both change how completions find the expression.

**Status:** ready-for-agent

- [ ] Each row of the table above has a test
- [ ] Passage-name completions in a link's passage part are unchanged
- [ ] Text outside these contexts (`Sa|` in passage prose) still gets nothing
