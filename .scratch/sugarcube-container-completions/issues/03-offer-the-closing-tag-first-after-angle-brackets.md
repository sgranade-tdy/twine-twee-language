# 03: Offer the closing tag first after `<<`

**What to build:** typing `<<` in an unclosed container lists its closing tag ahead of the other macros, per the spec's "Offering closing tags". `buildCompletionList`'s sort tiers (`server/src/completion-list.ts`) can put it first.

**Blocked by:** 01

**Status:** ready-for-agent

- [ ] `<<for _i range 3>>x<<|` lists `/for` first, then the other macros by name
- [ ] Accepting it gives `<</for>>`, whether or not `>>` already follows the cursor
- [ ] `<<for _i range 3>><<if $x>>y<<|` offers `/if`, not `/for`
- [ ] `<<for _i range 3>><<if $x>>y<<|<</if>>` offers neither: the `<<if>>` is closed, and `<</for>>` would be nested wrongly
- [ ] Nothing extra is offered with no container open
- [ ] CHANGELOG entry
