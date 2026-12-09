# SugarCube receiver back-tick fix

**Status:** needs-triage

The `unquoted-receiver` warning's message suggests two repairs: quote the argument (the author meant the variable's name) or surround it with back-ticks (the author meant its value to be the name). Only quoting is offered as a fix (`../sugarcube-receiver-quote-fix/`).

## Proposal

Offer back-ticking as a second fix. It's always correct by the "Fix" rule in `GLOSSARY.md`: SugarCube evaluates a back-ticked argument and uses its value, which is what the unquoted argument does today, so the fix keeps behavior and states the intent. When the quote fix is also offered, it stays preferred, since a missing quote is the usual mistake. When it isn't (`setup.x`, `$x+1`), the back-tick fix may be the only one, and whether to prefer it is open.

This is the first diagnostic with two fixes. Diagnostics today carry at most one fix, so the fix data needs to become a list, with a way to mark the preferred one. The decision to allow several fixes (2026-12-09) put off that change until a real case like this one.

## Open questions

- Should a lone back-tick fix be preferred? Auto-fix would then lock in behavior that's often a mistake.
- Text that already contains a back-tick can't be wrapped in back-ticks.

## Comments

- 2026-12-09: Split out of the "Fix" glossary discussion. Decided there: a diagnostic can offer several fixes, at most one preferred.
