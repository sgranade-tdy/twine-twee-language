# Glossary implementation details

**Status:** needs-triage

`GLOSSARY.md` should define domain terms without implementation details (the domain-modeling skill's rule), but many entries name files, types and functions: `server/src/js-parser.ts`, `DiagnosticMetadata`, `SugarCubeApiKind`, `acorn-errors/rules.ts` and others, about 140 backticked spans in all. Some backticks are domain text (SugarCube API paths, macro names) and belong there.

Names in the glossary drift when code changes. The "Fix" entry named an `OffsetFix` type that never existed; the type was always `DiagnosticFix`. That entry was rewritten without type names on 2026-12-09.

## Proposal

Go through the glossary entry by entry. Keep backticked story-format text (API paths, macros, special passages, tags). Drop file paths and type or function names, or move them to the code's doc comments or an ADR where a reader needs them.

## Comments

- 2026-12-09: Split out of the "Fix" glossary discussion while triaging `../sugarcube-receiver-quote-fix/`.
