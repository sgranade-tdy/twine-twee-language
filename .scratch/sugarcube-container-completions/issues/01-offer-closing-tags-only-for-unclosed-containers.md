# 01: Offer closing tags only for unclosed containers

**What to build:** the unclosed-container rule in `../spec.md`, as one function the later tickets reuse, applied to the completion after an opening tag and to container name completions.

**Blocked by:** none

**Status:** ready-for-agent

- [ ] Each row of the spec's "When a container is unclosed" table has a test
- [ ] `<<if $x>>|<</if>>` and `<<if $x>>|<<endif>>` offer nothing
- [ ] `<<box 1>>|` offers `<</box>>` when `box` is a container widget or container `Macro.add()` macro, and nothing when it isn't a container
- [ ] A `<</if>>` in a comment doesn't close `<<if $x>>|`
- [ ] Completing `if` in `<<i|>>x<</if>>` doesn't insert a second `<</if>>`
- [ ] Completing `if` in `<<if $a>><<i|>><</if>>` does insert one
- [ ] The list after `<</` is unchanged
- [ ] CHANGELOG entry
