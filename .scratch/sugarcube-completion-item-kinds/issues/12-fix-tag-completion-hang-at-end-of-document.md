# 12: Fix the tag completion hang at the end of a document

**What to build:** passage tag completions return instead of looping forever when the tag list is on the document's last line. Today the server hangs, and since a language server handles one request at a time, every later request (completions, hovers, diagnostics) hangs with it.

Reproduce with any story format, or none, through the server's `generateCompletions` (`server/src/completions.ts`). The document ends right after the header, with no final newline, and the cursor is at the end (`|`):

| Document | Today | Expected |
| --- | --- | --- |
| `:: P [w]\|` | never returns | the project's tags that start with `w` |
| `:: P []\|` | never returns | no completions, since the cursor is after the `]` |
| `:: Q` / `x` / (blank) / `:: P [w]\|` | never returns | as the first row |
| `:: P [w]\|` followed by a newline | returns | unchanged |

An author hits this while typing tags on a new passage at the end of a file.

Cause: the forward scan in `generatePassageTagCompletions` tests the wrong variable:

```ts
for (
    tagEndOffset = completionOffset;
    tagBeginOffset < text.length;   // never changes inside the loop
    tagEndOffset++
) {
```

The loop only exits on `]`, `{`, a space or a line break. At the end of the document `text[tagEndOffset]` is `undefined`, and the condition is always true. Testing `tagEndOffset < text.length` fixes it. Also check what the rows above should return once the loop ends. With the cursor after `]`, the tag range may come out wrong, so pin it with a test.

**Blocked by:** None (can start immediately). Do this first: the hang is the worst finding in this audit.

**Status:** done

- [x] A test would time out if the loop came back (the rows share two tests; see Outcome)
- [x] Tag completions mid-document are unchanged, apart from the two fixes under Outcome

## Outcome

Fixed in `generatePassageTagCompletions`. The forward scan now tests `tagEndOffset`, and the tests run `generateCompletions` in a worker thread (`server/src/test/completions-worker.ts`). A hang blocks the event loop, so mocha's own timeout can't fire; the helper terminates the worker after 10 s and fails the test.

Row 1 of the table expected tags, but its cursor is after the `]`, like row 2's, and the same text mid-document (row 4) returns no completions. Rows 1 to 3 now return no completions. The end-of-document case an author does hit is an unclosed `:: P [w|`, which also hung; it now returns the project's tags with an edit range covering `w`.

Rows 1 to 4 now all return at a `]` check in the backward scan, before the forward loop runs, so one test (row 1) covers them. The test that guards the loop itself is the unclosed `:: P [w|`: with the old loop condition restored, it times out. Both run in the worker. Earlier passages (row 3) take the same path, so they get no test of their own.

Mid-document changes, agreed with the user:

- The edit range dropped the last character of a partly typed tag: `:: P [w|]` gave 6–6, which ends before the cursor. It now gives 6–7. A stray `tagEndOffset--` after the forward scan caused it; the old tests only covered empty tags, where a clamp hid it.
- The backward scan started on the character at the cursor and ignored `]`, so a cursor in the metadata after the tags (`:: P [tag] {"po|`) got tag completions. It now starts before the cursor and stops at a `]`. Metadata with a `[` before the cursor still gets them: in `:: P {"p":"[|"}` and `:: P [tag] {"p":"[|"}` the scan finds that `[` before any `]`, as before this change. Ticket 27 covers it.
- Starting the backward scan before the cursor also fixes a cursor just before a space: `:: P [ta| other]` gave an empty range after the space, past the cursor. It now covers `ta`.
- With the range fix, the `tt3-disable` branch's list of codes already present widened to include the code being typed, so `[tt3-disable missing-passage,missing-close-paren|]` stopped suggesting `missing-close-paren`. That list now stops at the comma before the cursor.
