# 01: Index SugarCube settings defined and used in script code

**What to build:** In SugarCube script code (a story script file, a `script` passage, a JS `<<script>>` block or an included script), a `Setting.add*` call with a string-literal name defines `settings.<name>`. So `<<if settings.music>>` stops warning when Story JavaScript calls `Setting.addToggle("music", …)`, and go-to-definition, find-references and rename on `settings.music` reach every `.tw` and `.js` use. `settings` also becomes a root in script code, as `setup` is (ADR-0007), so reads and writes of `settings.*` there are indexed too. See `../spec.md`.

Decisions from triage (2026-11-26), answering the spec's open questions:

- A `Setting.add*` call is a write of `settings.<name>`, located on the text inside the quotes, the way `State.setVar("x", …)` literal keys are already handled. That's where go-to-definition lands and what rename rewrites.
- These variants define a setting: `addToggle`, `addList`, `addRange` (2.26.0+) and `addValue` (2.37.0+). `addHeader` defines nothing. `Setting.getValue("x")` and `Setting.setValue("x", v)` (2.37.0+) are a literal-key read and write. Every variant is recognized no matter which format version the project targets. Check these versions against SugarCube's docs before relying on them.
- A non-literal name (`Setting.addToggle(key, …)`) sets nothing, and `settings` doesn't become opaque. This follows ADR-0007's handling of computed-key writes, so reads with no named write still warn.
- The `setup` root machinery in the SugarCube script-symbol extractor can be generalized a little so `setup` and `settings` share it.

**Blocked by:** None (can start immediately)

**Status:** resolved

- [x] `Setting.addToggle("music", …)` in a story script file, a `script` passage, a JS `<<script>>` block and an included script each stop `<<if settings.music>>` from warning
- [x] `addList`, `addRange` and `addValue` with a literal name each define the setting; `addHeader("music")` doesn't
- [x] `SugarCube.Setting.addToggle(…)` and `window.SugarCube.Setting.addToggle(…)` count; a local binding named `Setting` shadows it
- [x] `<<if settings.musc>>` (typo) still warns
- [x] `Setting.addToggle(key, …)` with a non-literal name sets nothing: `<<if settings.music>>` with no other definition still warns
- [x] Go-to-definition on `settings.music` in a passage lands on `music` inside the `Setting.addToggle` string; rename rewrites that string's contents and every passage use
- [x] Reads and writes of `settings.music` in script code are indexed (bare `settings`, `SugarCube.settings`, `window.SugarCube.settings`, never-reassigned aliases), so find-references and rename reach them; a direct `settings.music = true` in script code counts as a write
- [x] `Setting.getValue("music")` is a read and `Setting.setValue("music", v)` is a write of `settings.music`
- [x] ADR-0008 records these decisions; GLOSSARY gains a **setting** entry; ADR-0007's pointer to `.scratch/sugarcube-settings/` still makes sense
- [x] CHANGELOG: Unreleased → Fixed entry

## Comments
