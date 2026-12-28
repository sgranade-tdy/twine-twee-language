# 02: Share one worker between the completion hang tests

**What to build:** The two "At the end of the document" tests in `completions.test.ts` use one worker instead of starting one each. They still catch a hang.

**Blocked by:** none

**Category:** enhancement

**Status:** ready-for-agent

**Seams:** `completions.test.ts`, the "At the end of the document" suite.

**Start here:**

- `generateCompletionsInWorker` in `server/src/test/completions.test.ts` starts a worker per call and terminates it after 10 seconds without an answer.
- `server/src/test/completions-worker.ts` takes one request through `workerData`. It needs to take requests as messages instead.
- Tests: "should suggest tags in an unclosed tag list" and "should not suggest tags after the closing bracket". Their assertions don't change.
- Why a worker: a hang blocks the event loop, so mocha's timeout can't fire. See `.scratch/sugarcube-completion-item-kinds/issues/12-fix-tag-completion-hang-at-end-of-document.md`.

## Acceptance

- [ ] Both tests pass using one worker
- [ ] After a hang or a worker error, that test fails and the next one gets a new worker
- [ ] Checked by making `generateCompletions` loop forever for the first test's input only: the first test fails with the "didn't return" message and the second passes. Undo that change afterwards
- [ ] The worker is terminated when the suite ends, so mocha exits by itself
- [ ] Times before and after are recorded here, as the spec describes
