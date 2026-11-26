# 01: Index setup properties in SugarCube script code

**What to build:** Make `setup` a root for setup properties in SugarCube script code (`extractSugarCubeScriptSymbols` in `server/src/passage-text-parsers/sugarcube/sugarcube-script-symbols.ts`), per ADR-0007. Update the CHANGELOG. See `../spec.md`.

**Blocked by:** none

**Status:** resolved

- [x] `setup.maxHp = 10` in a story script file, a `script` passage, a JS `<<script>>` block and an included script each count as a write of `setup.maxHp`; `<<print setup.maxHp>>` in another file doesn't warn
- [x] `<<print setup.maxHP>>` (typo) still warns
- [x] `setup.items = { sword: 1 }` sets `setup.items.sword`
- [x] `SugarCube.setup.x = 1` and `window.SugarCube.setup.x = 1` count; `window.setup.x = 1` doesn't
- [x] A local binding named `setup` (`function f(setup) { setup.x = 1 }`) shadows it
- [x] `const s = setup; s.x = 1` writes `setup.x`
- [x] `Object.assign(setup, { a: 1 })` writes `setup.a`; `Object.assign(setup.items, { b: 1 })` writes `setup.items.b`
- [x] `setup.items = loadItems()` makes `setup.items` opaque
- [x] `setup.items[k] = 1`, `Object.assign(setup, x)` and `fn(setup.items)` set nothing: `setup.items.sword` still warns
- [x] Reads of `setup.*` in script code are indexed: find-references, rename and go-to-definition on `setup.maxHp` reach the `.js` file
- [x] CHANGELOG: Unreleased → Fixed entry

## Comments

2026-11-26, after code review: fixed self-reference (`setup.x = setup.x || {}`) making `setup.x` opaque in script code, and indexed destructured reads of `setup`. Copies of setup properties are now shape sources in script code and TwineScript (Q14), so `<<set $x to setup.items.sword>>` is checked against `setup.items.sword`'s writes; see ADR-0007's Consequences.
