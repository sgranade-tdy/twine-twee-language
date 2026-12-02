# 03: Move jQuery out of the SugarCube built-ins

**Type:** task
**Status:** resolved
**Blocked by:** 02

**What to build:** `builtInVarsAndProperties` (`sugarcube-variables.ts`) lists `$` and `jQuery`, which are jQuery's, not SugarCube's. Remove them and have `builtinVars` include `jQueryGlobals` from `host-globals.ts` instead. Behavior doesn't change. See `../spec.md`.

**Acceptance:**

- [ ] `builtInVarsAndProperties` has no jQuery names.
- [ ] `builtinVars` still contains `$` and `jQuery`.
- [ ] `npm test` is green.

## Comments

- 2026-12-02: Done. `builtinVars` now spreads `jQueryGlobals` from `host-globals.ts`.
