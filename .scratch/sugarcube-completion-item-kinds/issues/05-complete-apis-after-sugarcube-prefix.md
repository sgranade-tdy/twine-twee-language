# 05: Complete APIs after the `SugarCube.` prefix

**What to build:** API completions work after `SugarCube.`, the global that SugarCube exports its APIs on, and offer only what's on that object. Today nothing completes after `SugarCube.`, and `SugarCube` itself never completes.

Reproduce in a passage, SugarCube 2.37.3 (`|` is the cursor):

| Typed | Today | Expected |
| --- | --- | --- |
| `<<= SugarCube.Sa\|` | nothing | `SugarCube.Save` |
| `<<= SugarCube.Save.b\|` | nothing | `SugarCube.Save.base64`, `SugarCube.Save.browser` |
| `<<= SugarCube.\|` | nothing | each top-level name that `<<= \|` offers at the version and that's a SugarCube export (`SugarCube.Config`, `SugarCube.Save`, `SugarCube.setup`, ...) |
| `<<= SugarCube.Lo\|` | nothing | nothing: `LoadScreen` isn't exported |
| `<<= SugarCube.cl\|` | nothing | nothing: global functions aren't exported |
| `<<= Sug\|` | nothing | `SugarCube` |
| `<<= window.SugarCube.Sa\|` | nothing | `window.SugarCube.Save` |

What's exported comes from `sugarCubeExports` in `sugarcube-api.ts`: `LoadScreen`, `Serial`, `Template`, `l10nStrings`, the global functions and the task objects aren't. Members under an exported object complete the same way they do without the prefix, with the same version gating and deprecation filter. The edit range covers the whole path, prefix included, so labels keep the `SugarCube.` or `window.SugarCube.` prefix.

Member-less objects (`Util`, `Browser`, ...) show up after the prefix once ticket 04 makes them complete without it.

**Blocked by:** 02 (Give API completions their catalog kind), since both change how labels are built. `SugarCube` itself takes the `object` kind (`Module`).

**Status:** done

- [x] Each row of the table above has a test
- [x] Version gating and the deprecation filter apply after the prefix (`SugarCube.Save.br` offers nothing at 2.36.0)
- [x] Completions without the prefix are unchanged

## Comments

- 2026-12-03: The prefix covers API paths only. The project's own properties under a story data object (`SugarCube.setup.d`) come from the variable generator, which ticket 24 rebuilds, so that case moved to ticket 18's comments. Without a prefix, `SugarCube` itself now completes from any text it starts with, including an empty `<<= |`.
