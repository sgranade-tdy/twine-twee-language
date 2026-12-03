# 24: Build a completion context classifier

**What to build:** one step that tells SugarCube completions what the cursor is in, and the existing completions rebuilt on it with no change in behavior. Today SugarCube's `generateCompletions` (`sugarcube-completions.ts`) finds its context by walking back from the cursor one character at a time, and finds the enclosing macro with `lastIndexOf("<<")` and `lastIndexOf(">>")`, line by line. Tickets 07, 09, 10, 14, 15, 16, 17 and 20 each need a context that scan can't see. Building them on a classifier keeps each one a small generator, instead of another special case in the scan.

## Current state (2026-12-02, after ticket 02)

- The scan ignores what the parser knows: strings, TwineScript tokens, macro nesting, widget ranges and embedded documents. The `deferredEmbeddedDocuments` parameter goes unused.
- Each generator builds its own `CompletionList`, with its own edit range and dedupe: a `Set` of labels in two places and a `seenCompletions` filter in a third.
- Results chain by null. Variable completions win whenever they return a list, even an empty one, and only `null` falls through to API completions. The generators' order decides what an author sees.
- The server-level `generateTwineLinkCompletions` and `generatePassageTagCompletions` (`server/src/completions.ts`) scan characters the same way, and run before the story format gets a turn.

## Scope

The classifier answers, for a position in a SugarCube passage, which of these it's in:

- a macro name after `<<`, or a closing name after `<</`
- argument *n* of macro *m*, with its parameter type from the parsed definition (`sc2/t3lt-parameters.ts`)
- a TwineScript expression, and the identifier or property path before the cursor
- a string or comment inside a macro's arguments
- script code: a script passage or a `<<script>>` body, and its language
- which container macros are open around the position, innermost first, including whether it's in a widget body and which kind

It works across lines and honors quotes, so `<<= ">>" + Sa` is still in the macro. Use the `codebase-design` skill's vocabulary to settle the interface and where the seam goes. The parser's macro and argument handling may already hold most of this.

Rebuild today's generators (macro names, closing macros after `>>`, variables and properties, API completions) on the classifier, and keep their behavior. Behavior changes belong to the tickets that ask for them. Put list building (edit range, dedupe, kind) in one place.

Link setters and HTML attributes (ticket 10), and the server-level link and tag scans, stay out of scope. Ticket 10 decides how the story format gets those positions before link completions take them.

**Blocked by:** 12 (Fix the tag completion hang at the end of a document), which is urgent and touches the same files

**Status:** ready-for-agent

- [ ] The classifier is its own module, with tests that call it directly, not through completion lists
- [ ] Every test in `sugarcube-completions.test.ts` passes unchanged
- [ ] SugarCube's `generateCompletions` no longer scans characters to find its context
- [ ] One function builds the `CompletionList` for every SugarCube generator
