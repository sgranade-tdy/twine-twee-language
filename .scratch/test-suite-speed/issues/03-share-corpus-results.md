# 03: Index each unbroken corpus file once

**What to build:** `script-file-corpus.test.ts` reuses the result of indexing an unbroken file, instead of indexing it again for each mutation. No test, fixture, role, mutation or assertion goes away.

**Blocked by:** none

**Category:** enhancement

**Status:** ready-for-agent

**Seams:** `script-file-corpus.test.ts`, the "Broken Files" suite.

**Start here:**

- The `before` hook in "Broken Files" indexes the unbroken `text` for all three mutations. The result depends only on the fixture and format, so two of every three runs repeat work.
- `indexScriptFile` and `occurrences`, in the same file, produce that result.
- "Vendor Files" indexes `jquery.min.js` as a `story-script` under both formats too, which is the same work again. Sharing it as well is optional: do it only if the tests stay easy to read.
- `parseErrors` parses the broken text separately, to get its errors. Leave that alone.

## Acceptance

- [ ] "Broken Files" indexes each unbroken fixture once per format
- [ ] Indexing still happens in a hook or test, not while mocha loads the file
- [ ] No test can change a result another test uses
- [ ] The file has the same 55 tests, with the same titles
- [ ] Times before and after are recorded here, as the spec describes
