# A workspace reindex builds a new index and swaps it in

Status: accepted, 2026-12-22

A workspace reindex reads every file in the project again, across many awaits.
It used to do that in the live index: it removed every closed file, then added
them back one by one. Anything that read the index meanwhile saw part of the
project. Typing showed false "Cannot find this passage" warnings, and a rename
changed only some of the files that used the name.

A workspace reindex now fills a separate index. Once every file is parsed, it
reparses the open files from memory and replaces the live index's contents, all
without yielding. Until then the live index stays as it was and still takes
edits. If the reindex fails, the live index is kept.

This works because parsing a file depends only on its text, the story format
and the custom macros, not on the rest of the index. Keep it that way: a parser
that read other files' index entries would depend on the order they're parsed.

## Considered options

- **Hold back diagnostics during a reindex.** A smaller change, but it needs
  rules for validations already running and for failed reindexes, and it leaves
  renames, completions, hover and references to be handled separately.
- **Keep each file's old entry until it's parsed again.** Old and new entries
  would mix, and finding `StoryData` again relies on starting without the old
  one.

## Consequences

- There are briefly two indexes in memory.
- At startup there's no earlier index to keep, so the live index is still
  incomplete until the first workspace index is swapped in.
- Custom macros aren't part of the index. Parsing needs them, so they change
  before the closed files are parsed, not at the swap.
