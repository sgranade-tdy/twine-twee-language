# 02: Report too-new SugarCube global functions

**What to build:** Report plain calls to SugarCube's global functions newer than the project's `format-version`: `hasVisited` (2.7.0), `importScripts` and `importStyles` (2.16.0), `temporary` (2.19.0), `forget`, `memorize` and `recall` (2.29.0), and `triggerEvent` (2.37.0). Ticket 01 puts these rows in the introduced-in table; this ticket adds the matching in `findUnavailableApiCalls`. See the agent brief in `../spec.md`.

- The callee must be a bare identifier that isn't bound in scope. `window.recall(…)` and `SugarCube.recall(…)` aren't reported, since SugarCube doesn't export its functions on `SugarCube`.
- Only plain calls: `recall?.(…)` and `typeof triggerEvent` aren't reported.
- The range is the function name. Message: `` `triggerEvent` isn't available until SugarCube version 2.37.0 but your StoryFormat version is 2.36.1 ``.
- `temporary()` is also a state root (ADR-0005). Reporting it must not change what it indexes.
- Put tests in `sugarcube-script-symbols.test.ts` and `sugarcube-parser.test.ts`.

**Blocked by:** 01 (Report too-new SugarCube API-object methods)

**Status:** ready-for-agent

- [ ] `triggerEvent("x")` at 2.36.1, `recall("k")` at 2.28.0 and `hasVisited("p")` at 2.6.0 in Story JavaScript are each reported as `SugarCubeApiNotAvailable` Errors with the range on the function name.
- [ ] None is reported at exactly its introduced version.
- [ ] `function recall() {}` followed by `recall("k")` isn't reported.
- [ ] `recall?.("k")`, `typeof triggerEvent` and `window.recall("k")` aren't reported.
- [ ] `<<if hasVisited("p")>>` at 2.6.0 is reported, with the range on `hasVisited` in the passage text.
- [ ] `temporary().x` at 2.18.0 is reported, and still indexes `_x` as it does today.
- [ ] Nothing is reported without a usable `format-version`.
- [ ] `npm test` is green.

## Comments
