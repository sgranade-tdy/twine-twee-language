# Warn on SugarCube script APIs newer than the project's SugarCube version

**Status:** needs-triage

Split out of `.scratch/sugarcube-setting-version-diagnostics/spec.md` (2026-11-26), which reports `Setting` methods that are newer than the project's `format-version`, using a general `SugarCubeApiNotAvailable` diagnostic code. Other SugarCube JavaScript APIs were added after 2.0.0 too, and a story that targets an older version and calls them also fails at runtime with no warning.

## Open questions

- Which APIs and members should be covered, and where do their "added in" versions come from (SugarCube's History notes for each API)?
- Should removed or deprecated APIs be reported as well?
- Do the decisions made for `Setting` carry over unchanged: script code and TwineScript, plain calls only (not optional calls or feature-detection reads), Error severity, range on the member name?

## Comments
