# 24: Scrub and refactor the completion code

**What to build:** a scrub-and-refactor pass over the completion code once the completion tickets in this folder land: `sugarcube-completions.ts` (482 lines), the server-level `completions.ts` (587), and where it shares shape with them, `chapbook-completions.ts` (680).

## Current state (2026-12-02, after ticket 02)

- **Context is found by scanning characters.** SugarCube's `generateCompletions` walks back from the cursor one character at a time, and finds the enclosing macro with `lastIndexOf("<<")` and `lastIndexOf(">>")`, line by line. It ignores the parser's knowledge of strings, TwineScript tokens, macro nesting, widget ranges and embedded documents. Several tickets in this folder are holes in that scan: 07 (strings and comments), 09 (script code, where its `deferredEmbeddedDocuments` parameter goes unused), 10 (setters and attributes), 14 and 15 (which containers are open), 16 and 17 (which argument of which macro), and 20 (inside a widget).
- **The server-level scans have the same shape.** `generateTwineLinkCompletions` and `generatePassageTagCompletions` scan characters by hand. Ticket 12's hang is in one of them. Link completions run before the story format gets a turn, so they take over link setters (10).
- **Each generator builds its own list.** Edit range, dedupe (a `Set` of labels in two places, a `seenCompletions` filter in a third) and `CompletionList.create` are repeated per generator. The edit range stops at the cursor everywhere except macro names (08).
- **Results chain by null.** Variable completions win whenever they return a list, even an empty one, and only `null` falls through to API completions. The order of generators is the only thing that decides what an author sees.
- **Chapbook has its own `generateVariableAndPropertyCompletions`.** Compare it with SugarCube's during the scrub, and share what's the same.

## Suggested shape

One step that classifies the cursor's context (macro name, argument *n* of macro *m* with its parameter type, TwineScript expression, string, script, link passage, link setter, HTML attribute, passage header, tag list, widget body, open containers). Then one small generator per context, and one place that builds the `CompletionList` (edit range, dedupe, kinds, sort order). Use the `codebase-design` skill's vocabulary to settle where the seam goes.

## Open questions

- **When?** Many of 07, 10, and 14 through 20 add a context to the character scan. Building the classifier first would make each of them a small generator, and leave a smaller scrub at the end. Doing the refactor last means each ticket extends the scan, then the refactor rewrites that work. Recommendation: move the classifier ahead of 07, and keep a final scrub after the rest.

**Blocked by:** 05 through 23, unless the open question moves the classifier earlier

**Status:** needs-triage

- [ ] The context classifier is its own module, with tests that don't go through completion lists
- [ ] Every completion test in `sugarcube-completions.test.ts` and `completions.test.ts` passes unchanged, or changes only where a ticket here says the behavior should change
- [ ] No completion generator scans characters to find its context
