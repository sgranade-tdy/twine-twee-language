# Fix backwards `deprecated` and `since` version checks

**Status:** needs-triage

Four version checks compare in the wrong direction. Each one is right only when
the project's `format-version` equals the version it checks against, and that
equal case is the only one the existing tests cover.

| Location | Check | Current comparison | Expected |
| --- | --- | --- | --- |
| `sugarcube-parser.ts`, macro semantic token | macro deprecated | `version <= deprecated` | `version >= deprecated` |
| `chapbook-parser.ts`, insert semantic token | insert deprecated | `version <= deprecated` | `version >= deprecated` |
| `chapbook-parser.ts`, modifier semantic token | modifier deprecated | `version <= deprecated` | `version >= deprecated` |
| `chapbook-parser.ts`, function availability | not yet available | `version <= since` | `version < since` |

What users see:

- A macro, insert or modifier gets the `deprecated` semantic token modifier in
  every version *before* it was deprecated, and loses it in later versions.
- A Chapbook modifier or insert is reported as "isn't available until Chapbook
  version X" in version X itself.

The other checks (SugarCube macro `since`/`removed`, special passages, media
and `bookmark` tags, Chapbook `exists`/`isDeprecated`, Chapbook function
`removed`) compare correctly. They now go through `isVersionBefore` and
`isVersionAtLeast` in `utilities.ts` (commit 8d63d2a). These four were left
on raw `versionCompare` so that commit didn't change behavior.

## Proposed fix

Move the four sites to `isVersionBefore`/`isVersionAtLeast` with the expected
direction. Add tests at a version before and a version after each boundary, not
only at it.

## Open questions

- Has anyone relied on the current token behavior? (Unlikely, since it marks
  the wrong versions.)

## Comments
