# Chapbook insert properties named after `Object.prototype` members aren't reported as ignored

**Category:** bug

**Status:** ready-for-agent

`{embed passage: 'x', constructor: 1}` doesn't get `insert-ignored-property`, though any other unknown property (`nosuch: 1`) does. `toString` and `valueOf` are missed too.

## Cause

`chapbook-parser.ts` looks properties up with `insert.requiredProps?.[propName]` and `insert.optionalProps?.[propName]`. Those are plain objects, so a name that `Object.prototype` has returns an inherited function and counts as a known property.

## Suggested fix

Check own properties only, with `hasOwnProperty` from `utilities.ts`, which the file already imports. A custom insert's properties go through the same lookups, so fix it there rather than in the insert tables.

## Acceptance criteria

- [ ] `constructor`, `toString` and `valueOf` as unknown insert properties get `insert-ignored-property`
- [ ] Known required and optional properties still don't
- [ ] CHANGELOG entry

## Comments

2026-12-21: Found while grilling `../sugarcube-inherited-macro-names/spec.md`, which is the same mistake in SugarCube's macro lookups. The user agreed to give it its own ticket.
