# Merge the "not available yet" diagnostic codes

**Status:** needs-triage
**Category:** enhancement

Split out of the decision in `../deprecation-diagnostic-codes/spec.md` (2026-12-09): a diagnostic code groups problems by what the author would do about them, not by the kind of thing they're in (`GLOSSARY.md`, **Diagnostic code**).

Five codes report something too new for the project's story format version, one per kind of thing:

| Code | Severity | What it reports |
| --- | --- | --- |
| `api-not-available` | Error | A SugarCube API newer than `format-version` |
| `macro-not-available` | Error | A SugarCube macro newer than `format-version` |
| `unsupported-special-passage` | Warning | A SugarCube special passage newer than `format-version` |
| `unsupported-media-passage-tags` | Warning | Media passage tags newer than `format-version` |
| `function-not-available` | Error | A Chapbook function newer than the Chapbook version |

The severities already follow the consequence: calling a missing API or macro fails, so it's an Error, while an unsupported special passage or media tag is quietly treated as an ordinary passage or tag, so it's a Warning. That suggests two codes, not one.

None of these codes has shipped, so renaming them is free until the next release.

## Open questions

- Two codes, split by whether the use fails or is quietly ignored? What are they named (`not-available` for the Error, something like `ignored-in-this-version` for the Warning)?
- Are there other codes that report "too new for this version" and belong in the set?
- Does anything in the five codes' messages or fixes depend on their being separate?

## Comments
