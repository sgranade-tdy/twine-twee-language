# 03: Offer the closing tag first after `<<`

**What to build:** typing `<<` in an unclosed container lists its closing tag ahead of the other macros, per the spec's "Offering closing tags". `buildCompletionList`'s sort tiers (`server/src/completion-list.ts`) can put it first.

**Blocked by:** 01

**Status:** done

- [x] `<<for _i range 3>>x<<|` lists `/for` first, then the other macros by name
- [x] Accepting it gives `<</for>>`, whether or not `>>` already follows the cursor
- [x] `<<for _i range 3>><<if $x>>y<<|` offers `/if`, not `/for`
- [x] `<<for _i range 3>><<if $x>>y<<|<</if>>` offers neither: the `<<if>>` is closed, and `<</for>>` would be nested wrongly
- [x] Nothing extra is offered with no container open
- [x] CHANGELOG entry

## Comments

- 2026-12-26: Done. `innermostUnclosedContainer` in `sugarcube-unclosed-containers.ts` finds the container to close. It counts container story macros, so `<<if $x>><<box>>y<<|` offers `/box` rather than a wrongly nested `/if`. The list after `<</` still leaves story macros out.
- 2026-12-26: `<<script>>` bodies get no offer after `<<`, which is JavaScript's shift operator there. `<</` still offers `script`.
- 2026-12-26: Known gap: `<<if $a>>/* <<if $b>> */y<<|<</if>>/* <</if>> */` should offer `/if` but doesn't. The unparsed-text exception tries the closing tag right after the opening tag instead of at the cursor. It matters only with an unmatched same-name opening tag in a comment before the cursor and the container's own closing tag in a later one.
