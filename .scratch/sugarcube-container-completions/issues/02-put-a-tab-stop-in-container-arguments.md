# 02: Put a tab stop in container macros' arguments

**What to build:** the snippets in the spec's "Templates" table, so completing `<<for` leaves the cursor in its arguments and Tab moves to the body.

**Blocked by:** none (it changes `macroCandidate`, as 01 does, so whichever lands second rebases)

**Status:** ready-for-agent

- [ ] Each row of the Templates table has a test
- [ ] Every built-in container matches the table. Don't rely on `MacroInfo.arguments` alone, since `<<if>>`, `<<for>>`, `<<switch>>` and `<<script>>` leave it undefined.
- [ ] A custom macro whose `parameters` make every argument optional gets the no-space form
- [ ] A name with a `>>` after it still replaces that `>>`, and one that already has arguments still gets no snippet
- [ ] Argument diagnostics are unchanged
- [ ] CHANGELOG entry
