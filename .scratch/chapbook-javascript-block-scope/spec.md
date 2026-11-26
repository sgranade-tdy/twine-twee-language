# Story JavaScript declarations wrongly disqualify conditional references in `[JavaScript]` blocks

**Status:** needs-triage
**Category:** bug

Split out of `.scratch/story-js-declarations-unreachable/` during triage (2026-11-26).

Chapbook runs Story JavaScript in one `new Function`, and each `[JavaScript]`
modifier block in its own `new Function` (`docs/research/format-script-execution.md`
on branch `research/format-script-execution`, section 3). A root-level
declaration in Story JavaScript is local to that function, so it never binds a
bare name inside a `[JavaScript]` block.

`conditionalReferenceQualifier` in
`server/src/passage-text-parsers/chapbook/chapbook-references.ts` treats Story
JavaScript's root-level declarations as binding every document that isn't an
included script. `[JavaScript]` blocks are parsed through the same `parseScript`
as `script` passages (`chapbook-parser.ts`, `parseTextSubsection`), so their bare
names are conditional references, and the qualifier disqualifies them.

Example:

- Story JavaScript: `var gold = 0;`
- A vars section: `gold: 10`
- A later passage: `[JavaScript]` block with `gold += 5;`

At runtime `gold` in the block reaches the `window` state proxy, so it is the
story variable. Rename and find-references skip it today.

The same scoping question applies to `findVisibleDeclaration` in
`chapbook-renames.ts`, which also uses the shared script scope for every
non-included document.

## Comments
