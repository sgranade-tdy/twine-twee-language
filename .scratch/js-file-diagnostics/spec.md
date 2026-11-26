# Diagnostics in `.js` files: suppression and Chapbook coverage

**Status:** needs-triage

Since commit 8d63d2a, a `.js` script file keeps the diagnostics its story
format's parser raises, except JavaScript syntax errors (`IncorrectJavaScript`,
which the editor's own JavaScript support reports). The server publishes them
for each `.js` file and clears them when the file stops being a script file.
Before that commit they were dropped.

Two gaps came out of review.

## 1. Diagnostics in `.js` files can't be suppressed

`tt3-disable <code>` works through passage tags, and the code action that
offers to disable a diagnostic adds that tag to the passage header. A `.js`
file is parsed as a synthetic `script` passage with no tags, so neither works
there. This affects SugarCube's `api-not-available` and every Chapbook
diagnostic listed below.

Options to weigh:

- A comment directive in the `.js` file, e.g. `// tt3-disable api-not-available`.
- A project-level setting that disables a code everywhere.
- Leave `.js` diagnostics unsuppressible.

Also check what the disable code action does today on a `.js` diagnostic: it
should either work or not be offered.

## 2. Chapbook's `.js` diagnostics are untested

Chapbook's script-passage path now reports these in `.js` files, as it already
did in `script` passages in Twee files:

- `ChapbookStoryFormatVersionMismatch`, `ChapbookNonNumericEngineExtensionVersion`
  and `ChapbookUnknownEngineTemplateFunction`, from `engine.extend(...)`.
- `ChapbookVariableShadowedByBrowser`, from `engine.state.set("name", …)`.

These look correct for `.js` code, but no test shows them reaching a `.js`
file's parse errors. Add tests next to the SugarCube one in
`js-file-features.test.ts`.

## Open questions

- Which suppression mechanism, if any?
- Should the server code that publishes and clears `.js` diagnostics
  (`indexScriptFile`, `clearRemovedScriptDiagnostics` in `server.ts`) get a
  test with a stubbed connection?

## Comments
