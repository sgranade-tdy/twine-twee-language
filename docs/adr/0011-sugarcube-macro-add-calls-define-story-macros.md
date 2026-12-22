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
share child tags, and a child tag can share a built-in child macro's name
(`case`), so child tags are exempt from the duplicate and built-in-name
diagnostics, and aren't offered as macro completions outside their parent.
The exemption is broader than SugarCube: it throws when a child tag is an
existing macro's name (`tags: ["print"]`) or a later macro takes a child tag's
name, and those clashes go unreported. A definition that isn't an object
literal, such as a variable, isn't treated as a container. Neither is an alias
(`Macro.add("b", "a")`), although in SugarCube an alias of a container
inherits its `tags`; that's a known limitation, so `<<endb>>` warns as an
unknown macro.

`Macro.delete`, `has` and `get` names aren't references. Each story macro
reference is checked by the unknown-macro diagnostic, and `Macro.has("x")` for
a macro that doesn't exist is a legitimate test.

The duplicate-definition and built-in-name diagnostics cover `Macro.add`
macros as they do widgets, because SugarCube throws when a widget or
`Macro.add` reuses an existing macro's name. Their codes keep "widget" in their
names (`no-multiple-widget-definitions`) so existing configurations keep
working.

A story macro can also be declared in a T3LT config file, and T3LT users often
do so. Decided 2026-12-21, for ticket 05 of `sugarcube-widget-navigation`: a use
of any macro that isn't built-in is recorded as `StoryMacro`, declared in a
config or not, and `KnownMacro` means built-in only. The index then pairs uses
with definitions by itself, and the kind doesn't depend on a config that may
change after a file is parsed. We rejected recording both kinds, because
position lookups return only the first match, and linking the kinds at lookup
time, because every navigation feature would need its own linking code. Renaming
a macro that is both is refused: the config would still name the old macro, so
its uses would lose their documentation and argument checks. A new name that
only a config declares is allowed, so the config can be renamed first and the
story code second. A built-in macro that a config redeclares is still built-in.

T3LT-style metadata in the definition (`skipArgs`) changes nothing.
