# 08: Leave the auto-closed `>>` alone when the closing tag exists

**What to build:** when a container's closing tag is already further on, completing its name and then typing `>>` leaves an extra `>` or `>>` before the body, which shows up in the story. Have the completion fill in only the name, so that VS Code types over its own `>>`.

**Blocked by:** none (06 is done)

**Status:** done

**Start here:** `generateMacroNameCompletions` (its `macroCandidate` and `snippetRange`), `argumentStops` and `closingTagEdit` (`sugarcube-completions.ts`), and `typeInPassage` and the test "typing >> in a completed container macro doesn't leave an extra one" (`client/vscode-tests/startup.ts`).

**Seams:** the completion cases in `sugarcube-completions.test.ts`, and the typing tests in the `scripts` suite of `client/vscode-tests/startup.ts`.

## Cause

VS Code types over a `>` only while it still recognizes it as one that it auto-closed. The completion replaces the name and the `>>` with its own copy. How many `>` VS Code still recognizes depends on how much of the name was typed. Seen with real completions in 1.91.0 and 1.151.1, completing before `⏎body⏎` and the closing tag:

| Typed, then completed | Left over after typing `>>` |
| --- | --- |
| `<<box` to `box` | none |
| `<<bo` to `box`, `<<if` to `if` (which adds a space) | `>` |
| `<<i` to `if` | `>>` |

Replacing only the name left nothing over in both versions. That was tried with `insertSnippet` from a test, not yet with a real completion.

## Decisions

These apply only when the container's closing tag already exists.

- **Macros with an arguments tab stop** (`expected` and `optional` in `argumentStops`): insert only the name, plus a space if arguments are expected. Never replace or add `>>`, even if there's none after the name. Completing a macro that isn't a container already works that way.
- **Macros without one** (`<<nobr>>`, `<<script>>` and similar): unchanged. The cursor goes after the tag, and `>>` is added if it's missing.
- Nothing is deleted, so the `autoCloseContainerMacros` setting doesn't apply.

Rejected: deleting a `>` or `>>` after the opening tag. Going by the text alone, it could delete the author's own, as in finishing `<<if $x` before `> quoted`. Having the client remember the completion avoids that but takes more code.

Accepted costs:

- Tab no longer goes from the arguments to the body in this case.
- An extra `>>` stays if the `<<>>` was there before the cursor was put in it, as VS Code didn't just add it.
- If no `>>` follows the name, the tag is unfinished until the author types it.

## Acceptance

- [x] In real VS Code, with the closing tag further on, completing after `<<i`, `<<if`, `<<bo` and `<<box` and then typing arguments and `>>` leaves nothing extra
- [x] With no `>>` after the name, the completion doesn't add one
- [x] `<<nobr>>` and `<<script>>` complete as before
- [x] New containers complete as before, and 06's tests still pass
- [x] Passes `npm run test:vscode` on the current VS Code and with `-- minimum`
- [x] CHANGELOG entry

## Comments

- 2026-12-26: Done, in `macroCandidate`. A real completion leaves nothing over in 1.91.0 and 1.151.1, as `insertSnippet` did.
