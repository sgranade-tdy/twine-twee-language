# 06: Version-gate global function completions

**What to build:** global functions are offered only at SugarCube versions that have them. Today a function is offered at every version.

Reproduce in a passage (`|` is the cursor):

| Typed | Version | Today | Expected |
| --- | --- | --- | --- |
| `<<= trig\|` | 2.36.0 | `triggerEvent` | nothing (since 2.37.0) |
| `<<= forg\|` | 2.28.0 | `forget` | nothing (since 2.29.0) |
| `<<= trig\|` | 2.37.0 | `triggerEvent` | `triggerEvent` |

Cause: `generateApiAndFunctionCompletions` (`sugarcube-completions.ts`) adds functions twice. `apiIntroducedIn` already includes them (its `memberKinds` has `function`), and that loop gates them by version. A second loop over `sugarCubeBuiltInFunctions` then adds every function that matches the prefix, with no version check. Dropping the second loop should be enough. Ticket 02 also rewrites this function, so whichever lands second has to keep the gating.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] Each row of the table above has a test
- [ ] Functions introduced in 2.0.0 (`clone`) still complete at every version
