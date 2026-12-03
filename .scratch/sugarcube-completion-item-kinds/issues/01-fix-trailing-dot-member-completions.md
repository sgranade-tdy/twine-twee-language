# 01: Fix trailing-dot member completions

**What to build:** typing an API object's name and a dot (`Save.`) offers that object's members (`Save.browser`, `Save.onLoad`, ...) inside a macro. Today every member's label is cut back to the object's own name (`Save`). The cut looks for the next `.` starting at the dot just typed, so the editor filters every item out against `Save.` and the user sees nothing. Partial paths without a trailing dot (`Save.b` → `Save.browser`) already work and must keep working.

Simulating the current cut logic shows the bug:

```
"Save."  -> [ 'Save', 'Save' ]
"Save.b" -> [ 'Save.browser' ]
```

**Blocked by:** None (can start immediately)

**Status:** done

- [x] `Save.` completes to the next path segment of each available member (`Save.browser`, `Save.onLoad`, ...), deduplicated
- [x] A nested trailing dot (`Save.browser.`) completes to the next segment under that namespace
- [x] Version gating and the deprecation filter apply the same way they do for `Save.b`
- [x] Existing partial-path and top-level completions (`Sa`, `Save.b`, `Config.ui.u`) are unchanged
- [x] Tests cover the trailing-dot cases
