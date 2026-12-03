# 15: Complete the closing tag after `<</`

**What to build:** typing `<</` offers the closing tag for the innermost open container macro. Today it offers the 39 top-level API names instead, because the `/` sends the scan to API completions.

Reproduce in a passage, SugarCube 2.37.3 (`|` is the cursor):

| Typed | Today | Expected |
| --- | --- | --- |
| `<<if true>>x<</\|` | 39 API names (`Config`, `Dialog`, ...) | `if`, completing to `<</if>>` |
| `<<if true>><<for _i range 3>>x<</\|` | 39 API names | `for` first, then `if` |
| `<<if true>>x<</i\|` | API names that start with `i` | `if` |
| `<</\|` (nothing open) | 39 API names | nothing |
| `<<widget "w">>x<</\|` | 39 API names | `widget` |

If `>>` already follows the cursor, the completion inserts only the name. The existing completion after `>>` (`<<if>>|` offers `<</if>>`) is unchanged.

**Blocked by:** 24 (Build a completion context classifier), which recognizes `<</` and supplies the open containers

**Status:** done

- [x] Each row of the table above has a test
- [x] A container opened on an earlier line counts as open

## Comments

- `<</` inside a `<<script>>` body offers nothing, since the classifier calls the body a `script` site. Ticketed as 28.
