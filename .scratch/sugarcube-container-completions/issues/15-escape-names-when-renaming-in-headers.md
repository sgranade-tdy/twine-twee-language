# 15: Escape names when renaming in passage headers

**What to build:** Special characters in a passage header are escaped with a backslash, so `:: A \[b\]` names the passage `A [b]`. When a rename starts from a header, offer the real name to edit, not the escaped text. When Rename writes a name in a header, escape it. This covers passage names and tags, in every story format.

**Blocked by:** none

**Status:** needs-triage

**Start here:** `prepareRename` and `generateRenames` (`server/src/renames.ts`), `generateRenames` (`sugarcube-renames.ts`), `unescapeHeaderText` (`shared/src/twee-header.ts`), and the header parsing in `server/src/parser.ts`.

## What happens now

- On `:: A \[b\]`, the rename box shows `A \[b\]`. What's in the box is taken literally, so changing it to `A \[b\] 2` writes `[[A \[b\] 2]]` in links, which names a different passage.
- Renaming `Menu` to `A [b]` writes `:: A [b]`, which is a passage named `A` with the tag `b`.
- Tags have both problems: `[a\[b]` is the tag `a[b`, but the box shows `a\[b`, and a new tag is written without escapes.
- Nothing escapes header text today. `unescapeHeaderText` only removes escapes.
- Renaming `Menu` to ` a ` writes the spaces everywhere. The header and links drop them, but strings like `<<goto " a ">>` keep them, so those name a passage that doesn't exist.

## Decisions

- Fix both problems together. If only the box is fixed, editing the name it offers breaks the header.
- This is separate from ticket 12 (HTML attributes) and ticket 14 (macro arguments), as it affects every story format.
- Trim spaces from both ends of the new name in every passage rename, for every reference and not only the header.
- `prepareRename` can already return a `placeholder`. Ticket 12 uses it for references in HTML attributes.

## Open questions

- A tag can't contain a space, and no escape allows one. Should Rename refuse a new tag that has one?
- Which characters to escape: `[`, `]`, `{`, `}` and `\` everywhere, or only where they'd be misread?

## Acceptance

- [ ] Starting a rename on `:: A \[b\]` offers `A [b]`
- [ ] Renaming `Menu` to `A [b]` writes `:: A \[b\]` in the header, and `[[A [b]]]` in SugarCube links. Chapbook can't read that link, so ticket 16 refuses the rename there if the passage has one.
- [ ] A name with a backslash in it is the same name after it's renamed and indexed again
- [ ] Renaming `Menu` to ` a ` writes `a` in the header and in every reference
- [ ] The same works for tags
- [ ] It works in SugarCube, in Chapbook, and with no known story format
- [ ] CHANGELOG entry
