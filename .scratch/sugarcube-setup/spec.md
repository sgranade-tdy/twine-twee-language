# SugarCube setup properties set in script code

**Status:** resolved

## Problem

A setup property written in SugarCube script code (a story script file, a
`script` passage, a JS `<<script>>` block or an included script) isn't indexed.
So every read of it in a passage is reported as never set:

```js
// story.js
setup.maxHp = 10;
```

```
:: Start
<<set $hp to setup.maxHp>>   ← "This isn't set in any <<set>> macro…"
```

Confirmed on 2026-11-26: `.js` files and `script` passages both produce the
warning, while `<<set setup.x to 1>>` in TwineScript doesn't.

## Decision

See ADR-0007 and the **setup property** glossary entry. In summary:

- In SugarCube script code, `setup`, `SugarCube.setup` and
  `window.SugarCube.setup` are roots for setup properties. `window.setup` is
  not, because SugarCube doesn't put `setup` on `window`. A local binding named
  `setup` shadows it.
- Reads and writes are both indexed, so never-set checks, find-references,
  rename and go-to-definition span `.tw` and `.js` files.
- Opacity works as it does for story properties: only a named write of an
  unknown-shape value makes a path opaque. Computed-key writes, non-literal
  `Object.assign` sources and passing `setup` to a call set nothing.
  `Object.assign(<setup path>, {literal})` and never-reassigned aliases are
  resolved.

## Out of scope

- `settings` properties: `.scratch/sugarcube-settings/`.
- `Object.assign` literal keys on story variables:
  `.scratch/object-assign-story-variables/`.
- Warning on Story JavaScript declarations used from passages:
  `.scratch/story-js-declarations-unreachable/`.
- Indexing other bare JS globals in TwineScript: ADR-0006 rejected it, and the
  runtime spike in ADR-0007 confirmed they never reach story state.
