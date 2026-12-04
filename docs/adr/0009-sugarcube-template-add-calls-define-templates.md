# In SugarCube script code, `Template.add` calls define templates

Status: accepted; extends ADR-0008

SugarCube 2.29.0 added templates: `Template.add("yolo", "YOLO")` in script
code, then `?yolo` in markup. Nothing indexed them, so `?yo` completed
nothing. Templates get their own symbol kind, since no existing kind fits.

In SugarCube script code, therefore, a `Template.add` call whose first
argument is a string literal, a template literal with no substitutions, or an
array of those names a **template** for each literal, located on the text
inside the quotes, as a `Setting` call's name is (ADR-0008). Go-to-definition
lands there and rename rewrites it. A literal `Template.delete`, `has` or
`get` name is a reference. A name that doesn't match SugarCube's template
name pattern (`[A-Za-z][\w-]*`) names nothing, since SugarCube throws on it.

`Template` is recognized as a bare unbound name, `SugarCube.Template` or
`window.SugarCube.Template`, so a local binding named `Template` shadows it.
Calls are indexed whatever format version a project targets, as `Setting`
calls are.

Each `?name` in markup is a reference, from 2.29.0 on, or when the format
version is missing or doesn't parse. Before 2.29.0 `?name` isn't markup.
Macro arguments, TwineScript, script code, link text and unparsed text hold no
template references: there `?` is the ternary operator or plain text.

There is no diagnostic for a `?name` that no `Template.add` defines.
SugarCube prints an unknown `?name` as plain text without an error, so prose
such as `Really?Yes` is valid and would be reported falsely.
