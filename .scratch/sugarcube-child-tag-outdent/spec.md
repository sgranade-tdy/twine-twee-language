# Outdenting SugarCube child tags as they're typed

**Status:** needs-triage

## Problem

With an indented container body, a child tag starts at the body's indentation, and the author has to outdent it by hand:

```
<<if $x>>
	Yes
	<<else>>|      ← usually wanted level with <<if>>
<</if>>
```

This affects `<<else>>`, `<<elseif>>`, `<<case>>`, `<<default>>` and `<<next>>`, as well as closing tags typed on a line of their own.

Split off from `../sugarcube-container-completions/spec.md`, which covers indenting the body on Enter.

## Open Questions

- **Which tags outdent?** `<<else>>` and `<<elseif>>` are usually level with `<<if>>`. Authors differ on `<<case>>` and `<<default>>`: SugarCube's syntax summary indents them inside `<<switch>>`.
- **How?** VS Code's `indentationRules` in the language configuration are the simplest way, but they also affect pasting, moving lines and Reindent Lines. The alternative is for the extension to outdent the line itself when the tag is finished.
- **Custom macros?** Editor rules are fixed patterns, so they can't cover child tags that the project defines.
- **A setting?** Is one needed, and should it be on by default?

## When to Triage

After `../sugarcube-container-completions/issues/05-insert-the-closing-tag-when-one-is-typed.md` is done. That ticket builds the client code that reacts to a typed `>`, which decides how practical it is for the extension to outdent the line itself.
