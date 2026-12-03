# 27: Stop tag completions inside passage metadata

**What to build:** a cursor inside a passage header's metadata (`{...}`) gets no tag completions, even when the metadata contains a `[`. Today the server offers the project's tags there, and accepting one overwrites part of the metadata.

Reproduce with any story format, or none, through the server's `generateCompletions` (`server/src/completions.ts`), with the project's other passages tagged `wide` (`|` is the cursor):

| Header | Today | Expected |
| --- | --- | --- |
| `:: P {"p":"[\|"}` | `wide`, `tt3-disable`, edit range over `"}` (12–14) | no tag completions |
| `:: P {"p":"[a b\|"}` | `wide`, `tt3-disable`, edit range over `b"}` (14–17) | no tag completions |
| `:: P [tag] {"p":"[\|"}` | `wide`, `tt3-disable`, edit range over `"}` (18–20) | no tag completions |
| `:: P [tag] {"po\|` | no tag completions (fixed in ticket 12) | unchanged |
| `:: P [t\|] {"p":1}` | `wide`, `tt3-disable`, edit range over `t` (6–7) | unchanged |
| `:: P [a{b\|]` | `wide`, `tt3-disable`, edit range over `a{b` (6–9) | unchanged |

Cause: the backward scan in `generatePassageTagCompletions` looks for the `[` that opens the tag list, and stops only at a line break or (since ticket 12) a `]`. A `[` inside the metadata's JSON comes before either, so the scan takes it for the tag list. The `]` check doesn't help in row 3, because the metadata's `[` is reached first.

Stopping the scan at a `{` would break the last row. The parser accepts a `{` inside a tag (`tagRegex` in `server/src/language.ts`), so `a{b` is a valid tag. Follow the parser's header structure instead: after the passage name, the first unescaped `[` or `{` (`openMetaCharRegex`) decides whether a tag list exists, and the cursor is in the tags only between that `[` and its closing unescaped `]`. The forward scan also ends a tag at `{`, so it cuts the last row's range short once the cursor is before the `{`. Check it against the parser at the same time.

Ticket 12's tests are in the `Tags` block of `server/src/test/completions.test.ts`. Put this ticket's tests there too, since the bug isn't specific to a story format.

**Blocked by:** 12 (Fix the tag completion hang at the end of a document)

**Status:** done

- [x] Each row of the table above has a test
- [x] Tag completions in a tag list are unchanged, including tags that contain `{`

## Outcome

`generatePassageTagCompletions` now follows `parsePassageHeader` instead of scanning character by character. After the passage name, the first unescaped `[` or `{` (`openMetaCharRegex`) decides whether there's a tag list. The list runs to the next unescaped `]` (`closeTagListRegex`, new in `language.ts`), or to the end of the line if there isn't one. A cursor outside that span gets no tag completions. Inside it, the tag being typed is bounded by whitespace or the ends of the list.

Rows 1–3, 5 and 6 have tests in the `Tags` block's "In a header with metadata" group. Row 4 is the existing "should not suggest tags in the metadata after the tags" test.

Changes beyond the table:

- A `{` no longer ends a tag. In `:: P [a|{b]`, the edit range was 6–7 and is now 6–9, the whole tag. (Tested.)
- An escaped `\]` no longer ends the tag list. `:: P [a\]b|]` got no completions before and now gets them, with the edit range over `a\]b`. (Tested.)
- Tags split on any whitespace, as the parser splits them, not only on spaces. So a tab now separates tags, and the `tt3-disable` check works after a tab. (Not tested.)
- The scan starts at the passage name's end, taken from the index. If a completion request arrives before the re-parse that follows an edit, that range can be stale. Ticket 21's header-name completions use the same range.
- Ticket 12's worker tests still pass, though there's no longer a loop for them to guard.
