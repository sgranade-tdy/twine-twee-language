# 33: Complete operators in markup TwineScript

**What to build:** TwineScript operator keywords (`to`, `eq`, `and`, `not`, ...) complete at the classifier's `twinescript` sites (ticket 10), as they do in macro arguments. SugarCube runs link setters and `data-setter` values as statements (`WikifierUtil.shadowHandler(Scripting.desugar(setter))`), so they follow the `"setter"` rules: no `not`, `def` or `ndef` at the start of an assignment or after a `,` or `;` outside brackets. It runs `@attr` and `sc-eval:attr` values with `Scripting.evalTwineScript`, so they follow the `"expression"` rules.

`twineScriptOperatorsAt` (`sugarcube-completions.ts`) reads an argument site: the macro's start, name and `twineScriptArguments`. Rework it to take the text before the path, the kind (`"expression"` or `"setter"`), and whether `<<for>>`'s `range` applies, so both sites can call it. The `twinescript` site needs to say which kind it is.

Reproduce in a SugarCube 2.37.3 passage (`|` is the cursor; in the link rows it's the last `|`):

| Typed | Today | Expected keywords |
| --- | --- | --- |
| `[[go\|Next][$x t\|]]` | none | `to` |
| `[[go\|Next][n\|]]` | none | none (an assignment starts here) |
| `<a data-passage="Next" data-setter="$x to 1, \|">go</a>` | none | none |
| `<a data-passage="Next" data-setter="$x to n\|">go</a>` | none | `ndef`, `not` |
| `<span @title="$x \|">x</span>` | none | all binary operators |
| `<span @title="n\|">x</span>` | none | `ndef`, `not` |
| `<span @title="'a \|'">x</span>` | none | none (in a string) |

Add the rows to the keyword table in `completions.test.ts`'s SugarCube block.

Decided in ticket 10's follow-up grilling (2026-12-04).

**Blocked by:** none

**Status:** ready-for-agent

- [ ] Each row of the table above has a test
- [ ] Macro argument keyword rows are unchanged
