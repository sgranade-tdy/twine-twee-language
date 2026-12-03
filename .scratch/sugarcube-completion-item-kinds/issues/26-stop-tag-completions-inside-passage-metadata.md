# 26: Stop tag completions inside passage metadata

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

**Status:** ready-for-agent

- [ ] Each row of the table above has a test
- [ ] Tag completions in a tag list are unchanged, including tags that contain `{`
