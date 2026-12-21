# 03: Index `Macro.add` macros defined in script code

**What to build:** A `Macro.add("name", …)` call with a string-literal name in SugarCube script code (a story script file, a `script` passage, a JS `<<script>>` block or an included script) defines a macro. Record it as a definition of the same kind ticket 01 gives widgets. Then `<<name>>` stops warning as an unknown macro, and F12, Find All References (and rename, once 02 lands) reach the `Macro.add` string. This follows the `Template.add` precedent (ADR-0009, `sugarcube-script-symbols.ts`, `sugarcube-templates.ts`). See `../spec.md`.

The user wants this gap closed. It was split out of the widget-navigation grilling (2026-12-21).

Open questions to settle first:

- Once it also covers `Macro.add`, is "Widget" still the right name for the kind? If not, pick a broader name (and a GLOSSARY term) for "a macro the author defines".
- Should a `Macro.add` macro be a container (its `tags` option)? Should T3LT-style metadata such as `skipArgs` affect anything?
- Do `Macro.delete` and the `Macro.add(["a", "b"], …)` array form matter? Check SugarCube v2.37.3.
- A non-literal name (`Macro.add(name, …)`) defines nothing, as with `Template.add`.
- Does the duplicate-widget diagnostic also fire on a widget and a `Macro.add` macro with the same name?

**Blocked by:** 01

**Status:** resolved

- [x] `Macro.add("m", …)` in each kind of script code stops `<<m>>` from warning as an unknown macro
- [x] F12 on `<<m>>` lands on `m` inside the `Macro.add` string; Find All References includes it
- [x] `SugarCube.Macro.add` and `window.SugarCube.Macro.add` count; a local binding named `Macro` shadows it
- [x] A non-literal name defines nothing
- [x] ADR records the decisions; GLOSSARY updated if the kind's name changes
- [x] CHANGELOG: Unreleased → Added entry

## Comments

Decided with the user (2026-12-21):
- The shared kind is now **story macro**: `OSugarCubeSymbolKind.Widget` became `StoryMacro`, and `WidgetClose` became `StoryMacroClose`. The helpers in `sugarcube-story-macros.ts` (renamed from `sugarcube-widgets.ts`) were renamed to match. GLOSSARY gains **Story macro**. "Widget" still names the `<<widget>>` kind.
- Containers and child tags are in scope. A definition with `tags` makes the macro a container, so `<<endm>>` and `<</m>>` work as they do for container widgets. Literal child-tag names are recorded as story macro definitions flagged `childTag` and are exempt from the duplicate and built-in-name diagnostics.
- A `Macro.add` macro also declared in a T3LT config file is out of scope, as it was for widgets. Follow-up: ticket 05.

Implemented 2026-12-21. ADR-0011 records the rules: the array and alias forms define names, `Macro.delete`/`has`/`get` aren't references, `skipArgs` is ignored, and the duplicate diagnostic fires between a widget and a `Macro.add` macro. The messages for the duplicate and built-in-name diagnostics now say "Widgets and Macro.add macros"; their codes didn't change. Tests: a "Macro Object" row table in `sugarcube-script-symbols.test.ts`, a child-tag test in `sugarcube-diagnostics.test.ts`, and definition rows plus an unknown-macro test in `js-file-features.test.ts` (story JavaScript). As agreed with the user, coverage is lean: `script` passages and `<<script>>` (with `SugarCube.Macro`) were spot-checked with a throwaway test, not added to the suite.

After review: child tags are no longer offered as top-level macro completions. ADR-0011 now lists the known gaps: an alias of a container isn't a container, and child tags that clash with an existing macro go unreported. Not fixed: rename doesn't check whether `end<newName>` matches a child tag.

Grilled the known gaps with the user (2026-12-21). Ticket 06 closes the alias, child-tag clash and `<<endw>>` gaps and renames the two story macro diagnostic codes. Ticket 07 publishes story macro definition errors on `.js` files. Passage names in script code (`Engine.play("X")`) went to their own spec, `../../sugarcube-script-passage-references/spec.md`.
