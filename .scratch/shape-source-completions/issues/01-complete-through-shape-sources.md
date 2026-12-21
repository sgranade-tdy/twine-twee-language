# 01: Complete story properties through shape sources

**What to build:** Make property completion offer a path's shape-source properties, per `../spec.md`. Pull the shape-source walk out of `PropertySetResolver` (`server/src/passage-text-parsers/assignments.ts`) into a module that both the never-set check and `generateIndexedPathCompletions` (`server/src/completion-list.ts`) use. Update the CHANGELOG.

**Blocked by:** none

**Status:** done

- [x] `<<set _v to setup.vars.tempy>>` then `_v.d|` offers `setup.vars.tempy`'s properties that start with `d`
- [x] `<<set _p to $player>>` then `_p.|` offers `$player`'s properties, set or only read, plus properties referenced directly on `_p`, each name once
- [x] Chains: `_q = _p`, `_p = $player`, so `_q.|` offers `$player`'s properties; a cycle (`_a = _b`, `_b = _a`) terminates
- [x] Ancestors: `_v = setup.vars.tempy`, so `_v.descs.|` offers `setup.vars.tempy.descs.*`; `_v.descs = $x`, so `_v.descs.|` also offers `$x.*`
- [x] `clone($player)` and `{...$base, a: 1}` count as sources
- [x] Not reversed: with `_p = $player` and `_p.extra = 1`, `$player.|` doesn't offer `extra`; with `_p = $player` and `_p = $enemy`, `$player.|` doesn't offer `$enemy`'s properties
- [x] An opaque source still contributes its known properties
- [x] A source in an unindexed built-in variable adds nothing (a source contributes only properties indexed beneath it; SugarCube's `setup` and `settings` are both indexed)
- [x] Works in SugarCube script code (`State.variables.p.|`) and in Chapbook (`{p.|`)
- [x] Never-set diagnostics are unchanged (existing tests pass)
- [x] Find-references and rename still don't follow shape sources
- [x] CHANGELOG: Unreleased → Added entry
