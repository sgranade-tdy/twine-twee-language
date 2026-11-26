# Report deprecated SugarCube macros as diagnostics

**Status:** needs-triage

Split out of `../sugarcube-api-deprecations/spec.md` (2026-11-26), which reports deprecated script APIs as `deprecated-api` Warnings tagged `Deprecated` but leaves macros alone.

Today a deprecated macro gets only a `deprecated` semantic-token modifier (`sugarcube-parser.ts`, around line 796), so it shows as strikethrough with no Problems-panel entry, no hover message and no way to disable it per code. The `deprecated` field on `MacroInfo` (`macros/types.ts`) holds the version it was deprecated in:

- `<<silently>>` (`macros/display.ts`): 2.37.0, in favor of `<<silent>>`.
- `<<actions>>` and `<<choice>>` (`macros/links.ts`): 2.37.0, no replacement named.

Custom macros from a T3LT macro config can set `deprecated: true`; `macros/custom.ts` turns that into the fake version `"0.1"`.

SugarCube 2.38.0-alpha.10 (`~/repos/research-src/sugarcube-2`, commit ba17b12) also calls `warnDeprecated` for `<<display>>` in `src/macro/macros/include.js:16`, but `<<display>>` isn't documented and no registration for it turned up in `src/`, and the extension doesn't define it.

## Open questions

- Report them as diagnostics at all, given the token already exists? If so, the same `deprecated-api` code and Warning + `Deprecated` tag, or a macro-specific code?
- Should the macro data gain a replacement field (`<<silent>>`) so the message can name it, and should `<<silently>>` → `<<silent>>` get a quick fix (opening and closing tags both)?
- Should custom T3LT macros marked deprecated be reported too, with no version gating since their version is fake?
- Is `<<display>>` still registered in any 2.x release, and should the extension know about it?

## Comments
