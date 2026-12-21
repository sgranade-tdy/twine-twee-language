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

**Status:** open

- [ ] `Macro.add("m", …)` in each kind of script code stops `<<m>>` from warning as an unknown macro
- [ ] F12 on `<<m>>` lands on `m` inside the `Macro.add` string; Find All References includes it
- [ ] `SugarCube.Macro.add` and `window.SugarCube.Macro.add` count; a local binding named `Macro` shadows it
- [ ] A non-literal name defines nothing
- [ ] ADR records the decisions; GLOSSARY updated if the kind's name changes
- [ ] CHANGELOG: Unreleased → Added entry

## Comments
