# Warn on the deprecated `$args` widget variable

**Status:** needs-triage

Split out of `../sugarcube-api-deprecations/spec.md` (2026-11-26), which reports deprecated script APIs but leaves TwineScript special variables alone.

SugarCube's docs (`docs/core/special-names.md:658` in 2.38.0-alpha.10, commit ba17b12) mark the `$args` special variable as deprecated in 2.36.0, with `_args` as its replacement. Today the extension special-cases `$args`, `_args` and `_contents` inside `<<widget>>` bodies (`sugarcube-utils.ts`, around line 37) so they aren't reported as unset, but it doesn't warn that `$args` is deprecated.

## Open questions

- Use the `deprecated-api` code from `../sugarcube-api-deprecations/` (Warning, `Deprecated` tag), or a code of its own?
- Report every `$args` reference at `format-version` 2.36.0 and later, or only those inside a `<<widget>>` body, where it means the widget arguments? Outside a widget it's an ordinary story variable named `args`.
- Should a quick fix replace `$args` with `_args`? Are the two equivalent in every use (`$args[0]`, `$args.raw`, `$args.full`), and does `_args` exist in every version where `$args` is deprecated?
- Does it apply to `$args` written in script code (`State.variables.args`) or only to the TwineScript form?

## Comments
