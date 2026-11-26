# Analyse TwineScript that SugarCube macro arguments currently skip

**Status:** needs-triage

Found while reviewing `.scratch/sugarcube-setting-version-diagnostics/issues/02-twinescript-setting-version-diagnostics.md` (2026-11-26). Some TwineScript in macro arguments is never tokenized. Nothing in it is indexed, and no diagnostics are reported for it, including `SugarCubeApiNotAvailable` for too-new `Setting` calls. Both gaps existed before that ticket.

## Gap 1: code after a `;` in `<<set>>` and `<<run>>`

Observed (probe through `getSugarCubeParser(…).parsePassageText`, format-version 2.36.1):

| Passage text | Variable references | Diagnostics |
| --- | --- | --- |
| `<<set $a to "x"; $b to Setting.getValue("v")>>` | `$a` | none |
| `<<set $a to "x", $b to Setting.getValue("v")>>` | `$a`, `$b` | `api-not-available` |
| `<<run $a.push(1); $b.push(2)>>` | `$a`, `$a.push` | none |

Likely cause: `parseArgsAsTwineScriptExpression` (`server/src/passage-text-parsers/sugarcube/macros/types.ts`) tokenizes with `isProgram: false`, so `parseJSStrict` calls acorn's `parseExpressionAt`. That parses the first expression, stops at the `;` and reports no error, so the rest of the text is dropped without any message. `<<for>>`'s three-part form already wraps its text in `for(…){}` and parses it as a program.

## Gap 2: variables in passage-typed macro arguments

Observed (same probe, no format version):

| Passage text | Variable references |
| --- | --- |
| `<<goto $q>>` | none |
| `<<goto _q>>` | none |
| ``<<goto `$q`>>`` | none |
| ``<<goto `setup.next`>>`` | none |
| ``<<include `$q`>>`` | none |
| ``<<link "x" `$q`>><</link>>`` | none |

Likely cause: in the validated-arguments loop in `server/src/passage-text-parsers/sugarcube/sugarcube-parser.ts`, the `t3ltArgFormatType === "passage"` branch comes before the `T3LTArgType.Expression` branch in the same `if`/`else if` chain. A backtick expression matched to a `passage` parameter enters the passage branch, finds no passage name and is never tokenized. A bare `$q` or `_q` gets no variable reference either. The probe didn't check whether it is recorded as a passage reference to a passage named `$q`.

## Open questions

- Gap 1: does SugarCube run `<<set>>` and `<<run>>` arguments as statements, so that `;` separates them? Confirm this against SugarCube's macro source before changing the parse mode. Do any other expression-taking macros (`<<if>>`, `<<print>>`, link setters, `data-setter`) accept `;`?
- Gap 1: does parsing as a program change semantic tokens, error ranges or the "assignment context" rules for single-expression arguments?
- Gap 2: should a bare `$q` in a passage-typed argument be a variable reference, a passage reference, or both? Does it currently create a passage reference named `$q`?
- Gap 2: which other parameter types does the `if`/`else if` chain block in the same way (for example `receiver`, `link`, `linkNoSetter` given a backtick expression)?
- One ticket or two? The gaps have different causes and fixes.

## Comments
