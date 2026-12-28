# Issue tracker: Local Markdown

Issues and specs for this repo live as markdown files in `.scratch/`.

## Conventions

- One feature per directory: `.scratch/<feature-slug>/`
- The spec is `.scratch/<feature-slug>/spec.md`
- Implementation issues are one file per ticket at `.scratch/<feature-slug>/issues/<NN>-<slug>.md`, numbered from `01`, never a single combined tickets file
- Comments and conversation history append to the bottom of the file under a `## Comments` heading

## Finding open specs and tickets

Finished work stays in place, marked `done`, `resolved`, `closed` or `wontfix`. To list only what's open, run this from the repo root:

```sh
grep -rniE '^\**Status:' --include='*.md' .scratch | grep -viE 'Status:\**[[:space:]]*(done|resolved|closed|wontfix)'
```

## Seams and starting points

**Before you start a ticket whose seams are missing or proposed, ask the user to agree them, then update its `Seams` line.**

A `ready-for-agent` ticket has a `**Seams:**` line and a `**Start here:**` line, whichever skill wrote or triaged it. Each ticket has its own, even if another ticket or the spec says the same.

**Seams** are the test files or suites where the work is tested, as agreed with the user. Write the line as `**Seams (proposed):**` until they agree.

**Start here** is what to read first. For each seam, name:

- the functions to change, with their files
- the tests to extend: a table of cases, or else the nearest `describe` or test. If there are none, say so.

The pointers are complete when each acceptance criterion leads to at least one of them. Use names, not line numbers, and search for each name to check that it exists. If only a symbol's signature matters, say so.

When you finish a ticket, write or refresh this line on each ticket it unblocks, since names chosen earlier go stale.

## Ticket size

Split a ticket if its acceptance criteria need two features that share little code, such as parsing and completions. Put the shared code in the first ticket.

## When a skill says "publish to the issue tracker"

Create a new file under `.scratch/<feature-slug>/` (creating the directory if needed).

## When a skill says "fetch the relevant ticket"

Read the file at the referenced path. The user will normally pass the path or the issue number directly.

## Wayfinding operations

Used by `/wayfinder`. The **map** is a file with one **child** file per ticket.

- **Map**: `.scratch/<effort>/map.md` (the Notes / Decisions-so-far / Fog body).
- **Child ticket**: `.scratch/<effort>/issues/NN-<slug>.md`, numbered from `01`, with the question in the body. A `Type:` line records the ticket type (`research`/`prototype`/`grilling`/`task`); a `Status:` line records `claimed`/`resolved`.
- **Blocking**: a `Blocked by: NN, NN` line near the top. A ticket is unblocked when every file it lists is `resolved`.
- **Frontier**: scan `.scratch/<effort>/issues/` for files that are open, unblocked, and unclaimed; first by number wins.
- **Claim**: set `Status: claimed` and save before any work.
- **Resolve**: append the answer under an `## Answer` heading, set `Status: resolved`, then append a context pointer (gist + link) to the map's Decisions-so-far in `map.md`.
