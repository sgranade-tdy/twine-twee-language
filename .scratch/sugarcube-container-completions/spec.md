# Completing and closing SugarCube container macros

**Status:** ready-for-agent

## Problem

In a SugarCube passage (`|` is the cursor):

- Completing `<<for` gives `<<for>>|<</for>>`, so the author has to back up to type the loop's arguments. `<<if>>` and `<<switch>>` do the same. `macroCandidate` (`server/src/passage-text-parsers/sugarcube/sugarcube-completions.ts`) has a template with the cursor in the arguments, but uses it only for macros whose `MacroInfo.arguments` is truthy. These three leave it undefined because they validate their arguments another way.
- After typing `<<for _i range 3>>` by hand, nothing offers `<</for>>`. The server does have that completion (the `after-macro` site), but `>` isn't a trigger character, so only Ctrl+Space shows it.
- The `after-macro` completion offers `<</if>>` even in `<<if $x>>|<</if>>`, and never offers a closing tag for container widgets, as the classifier's `MacroRef.info` covers only known macros.
- Pressing Enter between the tags doesn't indent the body.

## Decisions

### Templates

A container's name completion inserts a snippet with a tab stop in the arguments and a final one in the body, so Tab goes from one to the other.

| Container | Inserted text |
| --- | --- |
| Requires arguments (`<<if>>`, `<<switch>>`, `<<link>>`, ...) | `<<if ${1}>>${0}<</if>>` |
| `<<for>>` | Same. Its arguments are optional, but an empty `<<for>>` is rare. |
| `<<do>>` (optional arguments) | `<<do${1}>>${0}<</do>>` |
| Unknown arguments: story macros, and custom macros with no `parameters` | `<<box${1}>>${0}<</box>>` |
| `<<script>>` | `<<script>>${0}<</script>>`. Its language argument is rare, and code typed into the tag would be a mess. |
| No arguments (`<<nobr>>`, `<<silent>>`, `<<silently>>`, `<<done>>`) | `<<nobr>>${0}<</nobr>>` |

With no space before the stop, an author types a space to add arguments or presses Tab to skip them.

### One line only

Inserted text never contains a newline. SugarCube turns each newline in a container body into a `<br>` unless `nobr` applies (`<<for>>` trims a few, `<<if>>` none), so a multi-line template would change the story's output.

Instead, Enter between an opening tag and a closing tag puts the body on its own indented line. The editor does this through an `onEnterRules` entry, so it works however the tags were typed.

### When a container is unclosed

Everything that inserts a closing tag uses one rule. Take the open containers of that name at the cursor, including the one being typed or completed. Read forward to the end of the passage, pairing up same-name tags that open and close after the cursor. The container is **unclosed** if fewer closing tags are left over than there are open containers.

| Text | Unclosed? |
| --- | --- |
| `<<if $a>>\|` | Yes |
| `<<if $a>>\|x<</if>>` | No |
| `<<if $a>><<if $b>>\|<</if>>` | Yes |
| `<<if $a>>\|x<</if>> <<if $c>>y` | No (the later `<<if>>` doesn't count) |
| `<<if $a>>\|<<if $b>>x<</if>>` | Yes |

`<<endif>>` counts as a closing tag. Pair tags as SugarCube does: it reads a container's body as raw text, so tags in comments and other unparsed text there count, but tags in macro arguments and `<<script>>` bodies don't.

One exception: if the container's own closing tag is in unparsed text, it's still unclosed, as long as adding a closing tag leaves none of that name over after it. In `<<if $x>>|/* <</if>> */`, SugarCube ends the `<<if>>` partway through the comment, so the player sees `/*` and `*/`. Adding `<</if>>` at the cursor fixes that. In `<<if $a>>|<<if $b>>/* <</if>> */<</if>>`, it would leave the last `<</if>>` over, so offer nothing.

### Offering closing tags

- **After an opening tag** (`<<if $x>>|`): offer `<</if>>` only if the container is unclosed. Include story macros that are containers.
- **After `<<`**: if the innermost open container is unclosed, offer `/name` ahead of the other macros. Accepting it completes `<</name>>`. It's first only until a letter is typed. After `<<fo`, the client ranks by match, so `for` comes first, and nesting a `<<for>>` in another stays easy.
- **After `<</`**: unchanged. Offer every open container, innermost first.
- **Completing a name whose closing tag exists** (`<<|>>x<</if>>`): insert only the name, plus a space if arguments are expected, and leave any `>>` alone. VS Code then types over a `>>` that it auto-closed. Macros completed without arguments, like `<<nobr>>`, still get their `>>` and a cursor after it. See ticket 08.

### Inserting the closing tag automatically

When the author types the `>>` that ends an unclosed container's opening tag, insert its closing tag after the cursor. The result matches the template.

- Only for a typed `>`, not for paste, undo or redo, and only with a single cursor.
- Only if the next character is whitespace, the end of the line, or the start of a `<<` tag. Typing `<<if $x>>` directly before other text usually means wrapping that text.
- One undo removes only the closing tag.

A `>` trigger character was rejected. Its popup would accept on Enter by default, so pressing Enter for a new line would insert the closing tag instead.

### Extra `>>`

VS Code doesn't type over a `>>` that a snippet inserted, so typing `>>` in a template gives `<<for x>>|>><</for>>`. After a completion that replaced an auto-closed `>>`, it types over one `>`, which gives `<<for x>>|><</for>>`. The extension deletes the extra `>>` or `>`.

### Setting

`twineTweeLanguage.sugarCube.autoCloseContainerMacros` (boolean, default `true`) controls automatic insertion and removing the extra `>>`. It doesn't affect completions or Enter.

## Findings from VS Code 1.91.1 and 1.151.1

Tested with a throwaway extension that used this repo's SugarCube language configuration:

- VS Code auto-closes `<<` to `<<|>>`. Typing over that `>>` still sends a change event for each `>`, with `rangeLength` 1. With no auto-closed `>>`, `rangeLength` is 0. Handle both.
- After `insertSnippet("$0<</for>>")`, 1.91.1 left the cursor before the closing tag and 1.151.1 reported it after. Only the report is wrong: the cursor is before the tag, and 1.151.1 reports it correctly after the next edit or cursor move. Don't set the cursor, which could move it back if the author has typed since. Tests should type a character to find the cursor.
- VS Code reports a change's text before the cursor that goes with it. A quick reply from the server can come in between, so wait for the cursor before checking it.
- An `onEnterRules` entry with `indentOutdent` works, including straight after tabbing to a snippet's final stop. A `beforeText` that uses `[^>]*` misses `<<if $a > 1>>`.
- `onEnterRules` that the extension registers replace the JSON's, so `client/src/sc2-enter-rules.ts` has the same rule. See ticket 04.

## Work Order

02, 04, 01, 03, 05, 06, 07, 08, 09, 10, 11, 12, 13, 14, 15, 16, 17.

- 02 and 04 have no blockers and fix the most common annoyances.
- 04 also adds typing tests in real VS Code, which 05 and 06 need.
- 01 comes before 03 and 05, which use its rule. It rebases on 02's change to `macroCandidate`.
- 06 needs both 02 and 05.
- 07 came out of 05's review. It has no blockers but is minor.
- 08 came out of 06. It has no blockers.
- 09 and 10 came out of 07's review. They cover parsing, not container completions. 10 needs 09.
- 11 came out of 09. It has no other blockers.
- 12 came out of 10's review, and 13 and 14 came out of planning 12. They cover how names are written in attributes and macro arguments, not container completions. 13 and 14 need 12. Do 12 before the next release, as 10 added a false warning that it fixes.
- 15 and 16 came out of planning and triaging 12 to 14, and have no blockers. 17 was split from 14, and needs it.

## Out of Scope

- Chapbook.
- Indenting on Enter when no closing tag follows. Automatic insertion makes this rare, and an editor rule can't recognize the project's own containers.
- Outdenting `<<else>>`, `<<case>>` and similar tags. See `../sugarcube-child-tag-outdent/spec.md`.
