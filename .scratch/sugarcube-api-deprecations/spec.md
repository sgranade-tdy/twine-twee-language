# Warn on deprecated SugarCube script APIs

**Status:** needs-triage

Split out of `.scratch/sugarcube-api-version-diagnostics/spec.md` (2026-11-26), which reports SugarCube APIs that are newer than the project's `format-version` but leaves deprecated and removed APIs alone.

Many SugarCube APIs are deprecated as of a version, mostly in 2.37.0: the old `Save.slots.*` and `Save.autosave.*` methods, `Story.lookup` and `Story.lookupWith`, `UIBar.update`, `UI.jumpto`, `UI.share`, `Dialog.setup`, `<Passage>.title`, `<MacroContext>.contextHas` and others. SugarCube's docs mark each one with a `<span class="deprecated">` heading and a `* \`vX.Y.Z\`: Deprecated…` History line, often naming the replacement.

Today the extension reports deprecation only for the `StoryShare` special passage, the `bookmark` tag and `<<end…>>` closers, as Warnings. Deprecated macros get a strikethrough semantic token and no diagnostic.

## Open questions

- Report deprecated script APIs at all, or only give them a strikethrough the way macros get one?
- If they're reported: Warning or Hint severity, a `Deprecated` diagnostic tag, and a new diagnostic code (one for all APIs, or reuse an existing one)?
- Should the message name the replacement API when the docs give one?
- Are any 2.x APIs actually removed (not just deprecated), and should those be Errors?
- Same coverage as the introduced-in check (API-object methods and global functions, plain calls), or also properties like `Story.title` and `Config.saves.slots`?

## Comments
