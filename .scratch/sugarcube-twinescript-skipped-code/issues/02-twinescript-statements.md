# 02: Parse SugarCube TwineScript as statements wherever SugarCube evals it

**What to build:** SugarCube runs most TwineScript through a bare `eval` of the desugared text, so `;`-separated statements are legal and every statement runs. We currently parse that text as a single expression, so code after the first expression is dropped without any message. After this change, parse these sites as programs:

- `<<set>>`, `<<run>>`, `<<if>>`, `<<elseif>>`, `<<print>>`, `<<=>>`, `<<->>`, `<<switch>>`
- `<<for>>`'s single-condition form, and its range collection (but see below)
- link setters (`[[text|passage][setter]]`, including image links)
- `data-setter` and other evaluated HTML attributes
- back-ticked macro arguments

Every statement must be indexed and diagnosed, including `SugarCubeApiNotAvailable` for too-new `Setting` calls, and a syntax error anywhere in the code must be reported. Assignment context still applies per site and covers every statement in it.

Some sites stay single expressions because SugarCube wraps the code in parentheses or because the parser builds the code itself: the `<<for>>` range collection when it starts with `{`, and the synthetic code used to parse a quoted receiver. Any expression parse must report non-whitespace text after the expression as a syntax error, with the diagnostic covering that text.

`<<unset>>` follows its own list syntax: SugarCube splits its argument on commas, semicolons and whitespace. Every variable in the list must be indexed whichever separator is used, and the separators must not be reported as errors.

Code that starts with `{`, such as `<<print {a: 1, b: 2}>>`, is a block statement to `eval` and fails when the story runs. Report acorn's syntax error for it, with no special hint. See the agent brief in `../spec.md`.

**Blocked by:** none

**Status:** ready-for-agent

- [ ] With `format-version` 2.36.1, `<<set $a to "x"; $b to Setting.getValue("v")>>` gives assignments to `$a` and `$b` and one `SugarCubeApiNotAvailable` Error on `getValue`, with the range in the original passage text.
- [ ] `<<run $a.push(1); $b.push(2)>>` gives references to `$a`, `$a.push`, `$b` and `$b.push`.
- [ ] `<<if $a; $b>>x<</if>>`, `<<print $a; $b>>` and `<<switch $a; $b>><</switch>>` give read references to `$a` and `$b`, and no assignments.
- [ ] `[[go|P][$a to 1; $b to 2]]` and `<a data-setter="$a to 1; $b to 2">x</a>` give assignments to `$a` and `$b`.
- [ ] ``<<link `$a; $b`>><</link>>``, ``<<textbox `$a; $b` "">>`` and ``<<option `$a; $b`>>`` inside a `<<cycle>>` give references to `$b`.
- [ ] `<<set $a to 1 $b>>` reports a syntax error whose range starts at `$b`.
- [ ] `<<set $a to 1;>>` reports no error.
- [ ] `<<print {a: 1, b: 2}>>` reports a syntax error.
- [ ] `<<for _k, _v range {a: 1, b: 2}>><</for>>` reports no error.
- [ ] An expression-only site reports leftover text after the expression as a syntax error covering that text.
- [ ] `<<unset $a $b>>`, `<<unset $a; $b>>` and `<<unset $a, $b>>` each give references to both `$a` and `$b` and no errors.
- [ ] Ranges of references, semantic tokens and diagnostics are correct after desugaring for code on either side of a `;` (e.g. `<<set $x to $y and $z; $w to 1>>`).
- [ ] Existing single-expression behavior is unchanged, including `<<print $x = 1>>` being a read and `<<for>>`'s three-part form.
- [ ] `npm test` is green.
