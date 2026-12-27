# Warn when a tag in a comment closes a SugarCube container

**Status:** needs-triage

## Problem

SugarCube looks for a container's closing tag in the raw text of the passage (`parseBody` in `src/markup/parserlib.js`, v2.37.3), so comments and other unparsed text don't hide it. In

```
<<if $x>>Hello /* old: <</if>> */ there<</if>>
```

the `<<if>>` ends inside the comment. The player sees `/* old: ` and ` */ there`, and the last `<</if>>` is an error. Nothing tells the author why: the closing tag looks commented out, and the extension reports nothing at it.

An opening tag in a comment has the opposite effect. In `<<if $a>>/* <<if $b>> */x<</if>>`, SugarCube counts the `<<if $b>>`, so the `<<if $a>>` has no closing tag. The extension reports the missing closing tag, but not the cause.

## Proposal

Add a diagnostic on a container tag in unparsed text (`/* */`, `/% %/`, `<!-- -->`, `<nowiki>`, `{{{ }}}` and similar) that changes how a container pairs up. The message should say that SugarCube still counts the tag.

`MacroWalk` (`server/src/passage-text-parsers/sugarcube/sugarcube-macro-walk.ts`) already pairs tags this way. A closing tag that cuts off unparsed text comes out as an ordinary macro, so the work is noticing the text it cut off. Opening tags there come out as `inert`.

## To Decide

- Whether to report opening tags as well as closing tags. A commented-out pair (`/* <<if $b>>x<</if>> */`) in a container is harmless and shouldn't be reported.
- The diagnostic's code and default severity.
