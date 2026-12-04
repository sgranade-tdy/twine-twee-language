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
  Left out:
  - Attribute names match case-sensitively (`DATA-SETTER` gets nothing), the same as the parser's `sc2AttrsAndDirectives`. Browsers lowercase attribute names, so SugarCube probably honors `DATA-SETTER`. Change both together if that matters.
  - TwineScript operator keywords (`to`, `eq`, ...) aren't offered in these sites. `twineScriptOperatorsAt` reads a macro argument site.
  - `data-passage` values that are TwineScript still get only passage names.
