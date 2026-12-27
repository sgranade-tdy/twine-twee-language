# 14: Escape passage names when renaming in macro arguments

**What to build:** Rename writes a passage's new name as typed in macro arguments. Renaming `Menu` to `The "X"` turns `<<goto "Menu">>` into `<<goto "The "X"">>`, and `<<goto Menu>>` into `<<goto The "X">>`. Escape or quote the name to suit each argument.

**Blocked by:** none (12 is done)

**Status:** needs-triage

**Start here:** `WrittenIn` (`project-index.ts`), `renamedReferenceText` (`sugarcube-html-entities.ts`), `parsePassageReference` (`parser.ts`), `parseMacroArgs` (`sugarcube-parser.ts`), and `passageNameArgument` (`sugarcube-completions.ts`).

## What happens now

- Completion already writes names correctly: `escapeStringText` for a string, and `passageNameArgument` for a bareword, which becomes a string if the name isn't a plain word (`sugarcube-completions.ts`). Rename uses neither.
- When indexing a string argument, `parseMacroArgs` (`sugarcube-parser.ts`) removes every backslash from the name. So `"a\\b"`, which names `a\b`, is indexed as `ab`.
- It also gives the reference the shortened name's length. In `<<goto "Say \"hi\"">>`, the range stops two characters early, so Rename leaves the end of the old name behind.

## Decisions

- This is separate from ticket 12, as it has nothing to do with HTML entities.
- Reuse ticket 12's flag for how a reference is written, with new values for macro strings and barewords.

## Open questions

- Whether Rename should share completion's two functions as they are. A rename from `The "X"` back to `Menu` would leave `"Menu"` in quotes, which works.
- Whether fixing the two indexing bugs above belongs here. Rename can't be right for escaped names without them.
- What to do in a link, where a new name with `]]` or `|` can't be escaped. This may belong in its own ticket.

## Acceptance

- [ ] Renaming to `The "X"` gives `<<goto "The \"X\"">>`, `<<goto 'The "X"'>>`, and `<<goto "The \"X\"">>` from `<<goto Menu>>`
- [ ] Renaming a bareword to another plain word leaves it a bareword
- [ ] Starting a rename on `<<goto "Say \"hi\"">>` offers `Say "hi"`, not the escaped text (`prepareRename` offers the name for any reference with `writtenIn`)
- [ ] CHANGELOG entry
