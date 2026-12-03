# 28: Complete `<</script>>` after `<</` in a `<<script>>` body

**What to build:** typing `<</` inside a `<<script>>` body offers `script`, completing to `<</script>>`. Today it offers nothing: the classifier (24) calls any position in a `<<script>>` body a `script` site, so ticket 15's closing-tag completions never run there.

SugarCube ends a `<<script>>` body at the first `<</script>>`, wherever it appears, even inside a JavaScript string or comment. Before that, any other closing tag is plain code and closes nothing. The extension misses one case, a `/* */` block comment (see Comments).

Reproduce in a passage, SugarCube 2.37.3 (`|` is the cursor):

| Typed | Today | Expected |
| --- | --- | --- |
| `<<script>>x<</\|` | nothing | `script` |
| `<<if true>><<script>>x<</\|` | nothing | `script` only: `<</if>>` would be code inside the body |
| `<<script>>x<</sc\|` | nothing | `script` |
| `<<script>>x<</i\|` | nothing | nothing |
| `<<script>>"<</\|"` | nothing | `script`: SugarCube doesn't lex the body's JavaScript |
| `:: P [script]` / `<</\|` | nothing | nothing: a script passage has no macros |

**Design:**

- Macro walk (`sugarcube-macro-walk.ts`): `MacroWalk.openScript` gives the open `<<script>>` whose body the walk is in. The walk owns the script body rule, and the classifier asks it, without looking at `openMacros` itself.
- Classifier (`sugarcube-completion-context.ts`, its script branch): in a `<<script>>` body, a position after `<</` and any word characters is a `macro-close-name` site, with `nameStart` and `nameEnd` as elsewhere. Every `macro-close-name` site has a `closable` list: only the open `<<script>>` in its body, and all open containers elsewhere. `openContainers` is unchanged.
- Generator (`generateMacroCloseNameCompletions` in `sugarcube-completions.ts`): offers the site's `closable` names, and knows nothing about script bodies.
- The `macro-close-name` site wins over ticket 09's script completions: `<</s|` in a body offers `script`, not `setup`. 09 isn't a blocker. Whichever of 09 and 28 lands second adds a test row showing the other still holds.

**Blocked by:** 15 (Complete the closing tag after `<</`), which supplies the generator

**Status:** done

- [x] Each row of the table above has a test in the completions table
- [x] The classifier's tests have rows for the new `macro-close-name` site in a script body

## Comments

- `<</` inside a `/* */` comment in a script body offers nothing. `eraseNonParsedText` blanks `/* */`, `/% %/` and `<!-- -->` before the macro walk, so the classifier never sees that `<</`, and neither does the parser, which also misses a `<</script>>` there. SugarCube scans the raw body and would end it there. Fixing it means changing the shared macro walk, not this ticket's code. Ticketed as 29.
