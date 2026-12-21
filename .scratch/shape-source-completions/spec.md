# Property completion through shape sources

**Status:** ready-for-agent

## Problem

The never-set check follows **shape sources** (GLOSSARY), but property
completion doesn't. Completion offers only properties referenced directly on
the typed path. So in SugarCube:

```
<<set _v to setup.vars.tempy>>
<<set $tempy.descs to _v.d|>>     ← no completion for setup.vars.tempy's properties
```

`generateIndexedPathCompletions` (`server/src/completion-list.ts`) matches index
references whose text starts with the typed path. It never looks at
`shapeSources`.

## Decision

Property completion follows shape sources. Navigation (find-references,
go-to-definition, rename) still doesn't. The opaque-assignments spec ("Navigating
shape sources") rejected following shape sources only for navigation, because
find-references would then disagree with rename. Completion only makes
suggestions, so a union of sources is harmless and no rename can disagree with
it.

- **What's offered**: completing `_p.` offers every property referenced beneath
  each of `_p`'s shape sources, whether set or not (the same rule as direct
  completion), plus the properties referenced directly on `_p`.
- **Forward only, transitively**: follow a path's sources and their sources
  (`_q ← _p ← $player`). Never follow a link in reverse: completing `$player.`
  doesn't offer properties set only on a copy, and `$enemy.` doesn't reach
  `$player` through a shared copy.
- **Ancestors**: walk ancestors the way the never-set check does. With
  `_v = setup.vars.tempy`, `_v.descs.` offers `setup.vars.tempy.descs.*`; with
  `_v.descs = $x`, it also offers `$x.*`. Cycles stop. A source rooted in a
  built-in variable whose properties aren't indexed adds nothing. `setup`'s
  properties are indexed, so `setup` sources do add properties.
- **Opaque sources**: an opaque source or ancestor doesn't suppress anything.
  Offer whatever properties are known.
- **Scope**: shape sources are keyed by path across the whole project, like the
  never-set check. A `_v` in another passage contributes its sources as well.
- **Presentation**: a name that comes both directly and from a source is listed
  once. Completions from sources look the same as direct ones, with no detail
  naming the source.
- **Formats**: SugarCube and Chapbook, in passage markup and in script code
  (`_p.`, `State.variables.p.`, Chapbook `{p.`).

The never-set check and completion should share one shape-source module
that answers both "is this property set?" and "what's beneath this path?", so
the two can't drift apart. `PropertySetResolver` in
`server/src/passage-text-parsers/assignments.ts` holds the walk today.

## Out of Scope

- Navigation following shape sources (still rejected; see above).
- Completing a source that's a built-in variable other than `setup`
  (`_s = settings`).
- Guessing a link from matching names (`$tempy` and `setup.vars.tempy`).
