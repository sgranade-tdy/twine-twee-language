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

**Status:** ready-for-agent

- [ ] Each row of the table above has a test that would time out if the loop came back
- [ ] Tag completions mid-document are unchanged
