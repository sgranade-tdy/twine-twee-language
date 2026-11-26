# Warn when a passage uses a name that Story JavaScript only declares locally

**Status:** needs-triage

SugarCube runs Story JavaScript in a strict direct `eval`. Top-level `var`,
`let`, `const`, `function` and `class` declarations stay local to that eval, so
passages can't see them. A runtime spike on SugarCube 2.37.3 (2026-11-26)
confirmed this:

- `var storyGlobal = 7;` in Story JavaScript, then
  `<<set $player to { height: storyGlobal }>>` gives
  `bad evaluation: storyGlobal is not defined`.
- The same thing happens with `function helper() {}` and `<<set $y to helper()>>`.
- `window.storyGlobal = 7;` works.

This is an easy mistake to make, and we can detect it statically. ADR-0005
already analyzes declarations in script code, and a bare name in TwineScript
that matches a top-level declaration in a story script file or `script` passage
is almost certainly this mistake. The fix to suggest is assigning to `window`
or to `setup`.

Split out of the `setup` never-set work (ADR-0007). Bare names in TwineScript
are otherwise unindexed (ADR-0006), so this needs a new diagnostic.

## Open questions

- Does it need a new diagnostic code, or does it fit an existing one?
- Does it apply to Chapbook? Chapbook's `new Function` also keeps declarations
  local, but its bare names can be story variables (ADR-0005).

## Comments
