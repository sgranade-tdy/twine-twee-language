# In SugarCube script code, `setup` is a root for setup properties

Status: accepted; amends ADR-0005 for SugarCube; extended by ADR-0008; literal `Object.assign` rule widened 2026-11-26; its non-literal rule reversed 2026-12-23; aliases of setup properties followed, amended 2026-12-23

SugarCube authors put constants and helpers on `setup` in Story JavaScript and
read them from passages (`<<set $hp to setup.maxHp>>`). ADR-0006 indexes
`setup.*` in TwineScript, but ADR-0005 only follows state roots in script code,
so a `setup.maxHp = 10` in a `.js` file or `script` passage was invisible, and
every read of it in a passage was reported as never set.

In SugarCube script code, therefore, `setup` is a root for **setup properties**,
alongside the state roots. It isn't a state root, because it doesn't reach
story state. A runtime spike on SugarCube 2.37.3 (2026-11-26) confirmed that
`setup` is never saved. It also showed that `setup` is a `let` in the engine
bundle and not a `window` property. So the recognized spellings are a bare,
unbound `setup`, `SugarCube.setup` and `window.SugarCube.setup`, but not
`window.setup`. These are recognized in every kind of script code, including
included scripts, the same way `State` is. Reads and writes are both indexed,
so rename and find-references span `.tw` and `.js` files.

Setup properties follow the same rules as story properties. Only a write the
parser can name counts as setting one, and only a named write of a value with
unknown shape (`setup.items = loadItems()`), or an `Object.assign` of one
(amended 2026-12-23, see Consequences), makes a path opaque. A write with a
computed key (`setup.items[k] = …`) and passing `setup` to a call set nothing,
so reads with no matching named write still warn. `Object.assign(setup.items, { a: 1 })` with an object
literal counts as writes of its keys (`setup.items.a`). A never-reassigned
alias (`const s = setup`) is followed, as aliases of state roots are. So is an
alias of a setup property (amended 2026-12-23): after `const s = setup.shop`,
`s.hp` is `setup.shop.hp`. The rules are those for aliases of story variables
in ADR-0005.

## Considered options

- **Treat all of `setup` as opaque.** Trivial, but it drops typo detection on
  the object where SugarCube authors keep most of their constants.
- **Make unresolvable writes and escapes opaque at the narrowest nameable
  path** (`setup[k] = …` or `fn(setup)` silences all of `setup`;
  `setup.items[k] = …` silences `setup.items`). Accepted at first, then
  rejected. Story variables get no such leniency (`$inv[_k] = 1` and
  `fill($inv)` leave `$inv.sword` warning), and the warning is right when no
  named write exists. It would also have needed a new non-write symbol kind,
  because `setup` itself is never indexed and an escape isn't a definition.

## Consequences

- The literal `Object.assign` rule isn't specific to `setup` (amended
  2026-11-26). Each key of an object-literal source is a named write of
  `<target>.<key>` wherever a static member write to that target would count:
  setup properties and story variables, in script code and TwineScript, in
  SugarCube and Chapbook. So `Object.assign($inv, { sword: 1 })`,
  `Object.assign(State.variables.inv, { sword: 1 })` and
  `Object.assign(engine.state.get('inv'), { sword: 1 })` all set `inv.sword`.
  A target that a member write wouldn't index (a Chapbook bare name in script
  code, which is only a conditional reference per ADR-0005) still sets
  nothing. A source that could be a literal (`c ? { a: 1 } : {}`,
  `c && { a: 1 }`) counts as one: a key is set if any branch has it (amended
  2026-12-23).
- Non-literal `Object.assign` sources used to set nothing. Now (amended
  2026-12-23) every source is judged like an assigned value, because we know as
  little about the target's properties after `Object.assign($inv, data)` as
  after `$inv = data`. A story path is a shape source of the target, and any
  other unknown value makes the target opaque, including all of `setup` for
  `Object.assign(setup, data)`. The target still doesn't count as set. The
  exception is a state root (`Object.assign(State.variables, data)`), which
  sets and silences nothing, since silencing it would turn the warning off for
  the whole story.

- Bare JavaScript globals stay unindexed in TwineScript (ADR-0006). The same
  spike showed SugarCube resolves them as ordinary JS globals and never puts
  them in story state.
- A copy of a setup property (`setup.copy = setup.base`,
  `<<set $x to setup.items>>`) is a shape source, checked against the
  source's writes, in script code and TwineScript alike. Before this decision
  it was opaque, because the never-set check treats a copy of any story-format
  built-in as having unknown shape. That rule still holds for the other
  built-ins (`Config`, `Story`, …), whose properties the format sets where we
  can't see them, but not for `setup`, whose writes are now indexed. A project
  that fills `setup` from code we can't see gets a warning at each copy as
  well as at each direct read.
- `settings` has the same gap but is populated through `Setting.add*` calls, so
  it's tracked separately in `.scratch/sugarcube-settings/` and decided in
  ADR-0008.
