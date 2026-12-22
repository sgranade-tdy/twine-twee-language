# An exception while parsing one file can take down the language server

**Category:** bug

**Status:** needs-triage

If a parser throws on a file's contents, the damage isn't limited to that file:

- **Open file:** the exception escapes the async `documents.onDidChangeContent` handler in `server.ts`. It becomes an unhandled rejection, and the server process exits.
- **Closed file:** `IndexingQueue.indexAllTweeFiles` wraps its whole pass in one `try`, so the remaining files aren't parsed or validated. It logs "Client couldn't find Twee files", which is misleading.

Both were reproduced on 2026-12-21 by driving the bundled server over stdio with a file containing `<<constructor>>`. `../sugarcube-inherited-macro-names/spec.md` fixes that trigger, but the next parser bug would do the same.

By reading the code, `IndexingQueue.run` has no `catch` around its single-file pass either. The file would stay in `requestedFileIndexes`, so it would throw again on the next pass.

## Open questions

- Where should the exception be caught: per file in `parseTextDocument` and the script file equivalent, or in each caller?
- What happens to the file's old index data: keep it (stale positions) or remove it (its passages show as missing elsewhere)?
- Is the author told, beyond a log line with the file's name and the stack?
- Should validation, hover and completion exceptions be contained too?

## Comments

2026-12-21: Found while grilling `../sugarcube-inherited-macro-names/spec.md`. The user agreed to open this for triage.
