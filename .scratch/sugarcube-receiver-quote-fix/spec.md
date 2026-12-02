# SugarCube receiver quote fix

**Status:** needs-triage

The `unquoted-receiver` warning fires when a receiver argument isn't a quoted string, as in `<<textbox $name "">>`. Usually the author meant `"$name"`: the macro wants the variable's name, but gets its value. The warning's message says so, but there's no quick fix.

Diagnostics can already carry one quick fix (`fix` in `DiagnosticData`, `server/src/diagnostics.ts`).

## Proposal

Attach an "add quotes" fix that replaces the argument with it in double quotes, offered only when the argument is a naked variable (`$x`, `_x`, with optional accessors). Quoting anything else is unsafe: `$a + $b` quoted isn't a variable name.

## Open questions

- Which pattern decides "is a naked variable" here? The argument sits in a macro (TwineScript), but quoting it produces a receiver string that SugarCube reads as a variable name. Ticket 02 of `../sugarcube-sigil-lexer-desugar-mismatch/` adds `twineScriptVariable`, which may be the right fit.
- An argument with double quotes inside (`$a["b"]`) needs single quotes or escaping.

## Comments

- 2026-12-02: Split out of ticket 01 of `../sugarcube-sigil-lexer-desugar-mismatch/` while revising the `unquoted-receiver` message.
