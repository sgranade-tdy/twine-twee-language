# 30: Keep the matching side's argument types in an `|`

**What to build:** when a macro argument fails the left side of an `|` in a parameter definition and matches the right side, the parser types the argument by the right side. Today `Variant.validate`'s crawl (`sc2/t3lt-parameters.ts`) copies the failed left side's format types over the right side's, so the argument takes the type it failed. The parser's semantic tokens read those types, so authors see the wrong highlighting.

Reproduce in a passage, SugarCube 2.37.3:

| Text | Today | Expected |
| --- | --- | --- |
| `<<checkbox "$x" "off" "on">>` | `"off"` and `"on"` highlighted as keywords | strings |
| `<<checkbox "$x" 0 1>>` | `0` and `1` highlighted as keywords | numbers |
| `<<a auto>>`, where `a` takes `number \| 'auto'` | `auto` highlighted as a number | no highlighting, as for any bareword literal |

`<<checkbox>>`'s values are `bool|text|null|undefined|number|NaN`, so every value that isn't `true` or `false` fails `bool` first.

Found by ticket 17's design review.

**Blocked by:** none

**Status:** done

- [x] A failing test for each row
- [x] Each row comes out as expected

## T3LT changes

- `sc2/t3lt-parameters.ts`: in the crawl's `FormatKind.Or` branch, when the left side fails and the right side succeeds, the right side's info is returned without `Object.assign(infoRight.argFormatTypes, infoLeft.argFormatTypes)`. Why: the assignment overwrote the types of the arguments the right side matched with the types the left side failed on. Ticket 17 planned to swap the assignment's order instead. That would still keep a failed left side's types for arguments the right side never reached, as in `('a' &+ number) | text` with the arguments `a x`, where the left side matches `a` and then fails on `x`, so `x` would keep `number`. Example: `number | 'auto'` with the argument `auto` typed `auto` as `number`. Format types (`argFormatTypes`) were added in this repo, not in T3LT, so there's nothing to send upstream.

## Comments

Done. Tests: a table in `sugarcube-parser.test.ts`'s "T3LT macro arguments" block, with the formats `number | 'auto'`, `bool | text` and `bool | number`. Rows for the built-in `<<checkbox>>` aren't needed, since its values hit the same `bool | ...` shape.

`bool | var` with `$x` isn't this bug. A variable matches any type, so `bool` matches it and the right side never runs. The existing "base argument types" test pins that `$testy` comes out as a keyword for that reason.
