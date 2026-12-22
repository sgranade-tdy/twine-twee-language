# In SugarCube script code, `Macro.add` calls define story macros

Status: accepted; extends ADR-0009

A SugarCube project defines its own macros two ways: `<<widget "name">>` in a
`widget`-tagged passage, and `Macro.add("name", definition)` in script code.
Only widgets were indexed, so every use of a `Macro.add` macro warned as an
unknown macro. Both now define one symbol kind, a **story macro**
(`OSugarCubeSymbolKind.StoryMacro`, renamed from `Widget`), so the index pairs
either kind of definition with the uses. The kind is broader than "widget", so
it gets the broader name. `<</name>>` closing tags are `StoryMacroClose`.

In SugarCube script code (story JavaScript, `script` passages, `<<script>>`),
a `Macro.add` call whose first argument is a string literal, a template literal
with no substitutions, or an array of those defines a story macro for each
literal, located on the text inside the quotes, as with `Template.add`
(ADR-0009). A non-literal name defines nothing. So does a name that doesn't
match SugarCube's `Patterns.macroName` (less `=` and `-`, which are built-in),
since `Macro.add` throws on it. The alias form `Macro.add("b", "a")` defines
`b`. Unlike `Template`, `Macro` is a SugarCube export, so `SugarCube.Macro.add`
and `window.SugarCube.Macro.add` count. A local binding named `Macro` shadows
it.

A definition argument that's an object literal with a `tags` property makes
the macro a container: SugarCube registers `<</name>>` and `<<endname>>` as its
closing tags. `tags: undefined` doesn't count, since SugarCube ignores it, but
any other value does, even one that can't be read (`{ tags }`), because then
the macro may be a container. Each valid literal name in a literal `tags` array
is a child tag. It's recorded as a story macro definition flagged `childTag`,
so `<<opt>>` doesn't warn as unknown and navigates to its name. Parents can
share child tags, and a child tag can share a built-in child tag's name
(`case`), so neither is reported. SugarCube throws when a child tag is an
existing macro's name (`tags: ["print"]`) or a macro takes a child tag's name,
so those clashes get the built-in-name and duplicate-definition diagnostics.
`<<break>>`, `<<continue>>` and `<<stop>>` only work inside another macro, but
SugarCube defines them as macros, so a child tag can't take their names. Child
tags aren't offered as macro completions outside their parent. A child tag
named `endw` doesn't stop `<<endw>>` from closing a container `w`, since
SugarCube shares the tag.

An alias, whose second argument is a string (`Macro.add("b", "a")`), is a
container if `a` is: in SugarCube it inherits `a`'s definition, `tags`
included. Decided 2026-12-21, for ticket 10 of `sugarcube-widget-navigation`:
the alias's symbol records only `a`'s name, and `macroContainment` looks `a` up
when the answer is needed, since `a` may be defined in another file or change
without the alias being reparsed. The lookup follows an alias of an alias to
the end of the chain. At each step, a macro is a container if any of its story
definitions or a T3LT config says so; child tags don't count as definitions.
The answer is unknown when `a`'s name can't be read, when nothing defines or
declares `a`, and when the aliases form a cycle. When it's unknown, completing
`b` adds no closing tag, but `<<endb>>` still counts as closing `b`, so it
isn't reported. A config that redeclares a built-in container doesn't stop it
being one. This replaces treating every alias as a container, which left
`<<endb>>` for an alias of a non-container unreported and completed its name
with a `<</b>>` that SugarCube never registers. Any other definition that isn't
an object literal, such as a variable, isn't treated as a container, and
neither are its aliases.

`Macro.delete`, `has` and `get` names aren't references. Each story macro
reference is checked by the unknown-macro diagnostic, and `Macro.has("x")` for
a macro that doesn't exist is a legitimate test.

An alias's target (the `"a"` in `Macro.add("b", "a")`) is a reference. Decided
2026-12-21, for ticket 11 of `sugarcube-widget-navigation`: unlike
`Macro.has("x")`, an alias of a macro that doesn't exist is always an error,
since SugarCube throws on it at startup. The reference is a `KnownMacro` if the
target is built-in and a `StoryMacro` otherwise, like any use, and a missing
target gets the unknown-macro diagnostic. That diagnostic is also published on
`.js` files, for the same reason as the definition errors below. A call makes
one reference however many names it defines, even if it defines none that can
be read (`Macro.add(name, "a")`). `Macro.add(...names, "a")` makes none, since
the string may not be the second argument. A target that isn't a valid macro
name is still a reference, so it's reported, but an empty string isn't. A target
named like a container's closing tag (`endbox`) isn't reported, though SugarCube
throws on it, because the check is shared with uses, where `<<endbox>>` is valid.

The duplicate-definition and built-in-name diagnostics cover `Macro.add`
macros as they do widgets, because SugarCube throws when a widget or
`Macro.add` reuses an existing macro's name. Their codes were renamed to
`no-multiple-macro-definitions` and `no-macro-named-after-built-in` to match;
no release had shipped the old names, which said "widget".

Those two diagnostics are also published on `.js` files, both story
script files and included scripts. Decided
2026-12-21, for ticket 07 of `sugarcube-widget-navigation`. This partly reopens
`js-file-variables` user story 57, which kept diagnostics off `.js` files so
that VS Code's JavaScript service stays the single source of JavaScript errors.
The reasoning is the same as for the story format parse diagnostics already
published there: these are SugarCube startup errors, which that service can't
know about. The other project-wide checks, such as `variable-never-set`, stay
off `.js` files. A clash depends on other files, so script files' diagnostics
are re-published whenever a Twee or script file is re-indexed, but only sent
when they've changed.

A story macro can also be declared in a T3LT config file, and T3LT users often
do so. Decided 2026-12-21, for ticket 05 of `sugarcube-widget-navigation`: a use
of any macro that isn't built-in is recorded as `StoryMacro`, declared in a
config or not, and `KnownMacro` means built-in only. The index then pairs uses
with definitions by itself, and the kind doesn't depend on a config that may
change after a file is parsed. We rejected recording both kinds, because
position lookups return only the first match, and linking the kinds at lookup
time, because every navigation feature would need its own linking code. A
built-in macro that a config redeclares is still built-in.

Renaming a macro that is both also renames it in every config file that declares
or lists it, in the same edit. Otherwise its uses would lose their documentation
and argument checks. Decided 2026-12-21, for ticket 08 of
`sugarcube-widget-navigation`. The rename works from each config's text at that
moment, unsaved edits included, and not from the custom macros loaded from disk.
It's refused when a config can't be edited safely (it can't be read or parsed,
the name is shared through a YAML merge or alias, or another entry already has
the new name as its key), or when configs declare both the old and the new name.
A config that can't be parsed counts as declaring the new name if its text has it.
A new name that only a config declares is allowed. A custom macro with no story
definition can't be renamed, because its real definition isn't indexed.

T3LT-style metadata in the definition (`skipArgs`) changes nothing.
