# `SugarCube.<export>` is `undefined` at the top level of Story JavaScript in 2.30.0 to 2.36.1

**Status:** needs-triage

Split out of `.scratch/sugarcube-global-membership/` (2026-11-26), found while researching which members `window.SugarCube` exposes. Details and citations are in `../sugarcube-global-membership/research-window-sugarcube-members.md`.

From 2.30.0 through 2.36.1, `window.SugarCube` is an empty `{}` until the end of startup, when it's replaced with the populated object (`v2.36.1:src/sugarcube.js`, lines 105 and 202). Story JavaScript runs earlier than that, inside `Story.init()` (`v2.36.1:src/story.js` 290). So `SugarCube.State.variables.x` at the top level of Story JavaScript throws in those versions, but the same code inside a handler or macro that runs later works. Starting with 2.37.0, the object is defined before user scripts run (commit `3e79724`).

The extension doesn't report this. Catching it would mean telling apart code that runs at load time from code in deferred callbacks. That's a different analysis from export membership.

## Open questions

- Is this worth reporting, given that only 2.30.0 to 2.36.1 are affected and bare names (`State`) work there?
- If so, how conservative should "runs at load time" be: only statements at the top level of Story JavaScript, or also code in functions that are called at the top level?

## Comments
