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

**Status:** done

- [x] Each row of the table above has a test
- [x] Passage-name completions in a link's passage part are unchanged
- [x] Text outside these contexts (`Sa|` in passage prose) still gets nothing

## Comments

- 2026-12-04: Done. The classifier has a `twinescript` site for link setters (image setters too), `data-setter` values, and `@attr` and `sc-eval:attr` values. It routes the same way as macro arguments: APIs and variables in an expression, sigiled variables only in a string or comment. `generateTwineLinkCompletions` offers no passage names after a `][`, for every story format, and ends a passage name's edit range at `][`.
  Left out, now ticketed in lane A:
  - Attribute names match case-sensitively, but SugarCube's HTML parsing lowercases them, so `DATA-SETTER` works there (ticket 32).
  - TwineScript operator keywords (`to`, `eq`, ...) aren't offered in these sites (ticket 33).
  - `data-passage` values and link passage parts that are TwineScript get only passage names (ticket 34).
