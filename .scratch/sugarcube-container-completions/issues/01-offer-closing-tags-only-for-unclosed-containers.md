# 01: Offer closing tags only for unclosed containers

**What to build:** the unclosed-container rule in `../spec.md`, as one function the later tickets reuse, applied to the completion after an opening tag and to container name completions.

**Blocked by:** none

**Status:** done

- [x] Each row of the spec's "When a container is unclosed" table has a test
- [x] `<<if $x>>|<</if>>` and `<<if $x>>|<<endif>>` offer nothing
- [x] `<<box 1>>|` offers `<</box>>` when `box` is a container widget or container `Macro.add()` macro, and nothing when it isn't a container
- [x] A `<</if>>` in a comment doesn't close `<<if $x>>|`
- [x] Completing `if` in `<<i|>>x<</if>>` doesn't insert a second `<</if>>`
- [x] Completing `if` in `<<if $a>><<i|>><</if>>` does insert one
- [x] The list after `<</` is unchanged
- [x] CHANGELOG entry

## Comments

- 2026-12-26: Done. The rule is `unclosedContainersAt` in `sugarcube-unclosed-containers.ts`.
- 2026-12-26: The spec said tags in comments don't count, but SugarCube v2.37.3 (`parseBody`) counts them. Following the story format matters more, so the rule pairs tags as SugarCube does and the spec now says so. The one exception is a container whose own closing tag is in unparsed text, as in this ticket's comment case. `../../sugarcube-closing-tag-in-unparsed-text/spec.md` covers warning about such tags.
