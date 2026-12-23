# In script code, story variables are reached through state roots, not by being unbound

Status: accepted; ADR-0006 extends its SugarCube state roots to TwineScript; ADR-0007 adds SugarCube's `setup` as a root for setup properties; Chapbook global exports exempt from never-set, amended 2026-11-26; aliases of SugarCube variables followed, amended 2026-12-23

ADR-0003 treats any identifier left unbound in its snippet as a story variable.
That is right for expression code, such as SugarCube macro arguments and
Chapbook vars sections, where the format puts story variables in scope. It is
wrong for script code: Story JavaScript, `script` passages, SugarCube's JS
`<<script>>`, Chapbook's `[JavaScript]` blocks, story script files and included
scripts. Research on 2026-10 (`docs/research/format-script-execution.md` on
branch `research/format-script-execution`) found the following:

- SugarCube runs this code in a strict `eval`, where a bare name is never state.
- Chapbook mirrors a state variable onto `window` only once that variable exists.
- Both formats keep top-level declarations local.

On whole files the old rule turned vendor libraries into hundreds of junk
story variables.

In script code, therefore, a story variable is an occurrence reached through a
**state root**. The SugarCube state roots are `State.variables`/`State.temporary`,
`State.active.variables` (the same object as `State.variables`),
`variables()`/`temporary()`, `SugarCube.State.*` and `getVar`/`setVar` with a
string literal. Chapbook's are `engine.state.get`/`set`/`setDefault` with a
string literal. A state root also includes any never-reassigned binding whose
initializer is one of those. `State.active` can be bound the same way:
after `const m = State.active`, `m.variables` is a state root.

In SugarCube, a never-reassigned binding initialized with a story variable or
one of its properties is an **alias** of it (amended 2026-12-23). After
`const p = State.variables.player`, `p.hp` is a reference to `$player.hp`. The
alias's own name isn't a reference to `$player`, so renaming `$player` leaves
`p` alone, and assigning to `p` sets nothing.

In both formats, a destructured name is initialized with what it unpacks
(amended 2026-12-23): `const { player } = State.variables` binds an alias of
`$player`, and `const { state } = engine` a state root. A name with a default
isn't followed, since it could be the default instead.

Chapbook has one exception. A bare unbound name is a reference, never an
assignment, when the project defines that variable elsewhere and no root-level
declaration in any story script file or `script` passage binds that name. This
is because all of those run as one concatenated scope.

Declarations are never story variables in any context. This supersedes ADR-0003
for script code and strikes ADR-0004's "root-level declarations are story state"
consequence.

## Considered options

- **Keep "unbound ⇒ story variable" for script code.** This produced junk from
  UMD names and vendor globals, and in SugarCube it indexed bare names that can
  never be state.
- **Never treat Chapbook bare names as story variables.** That misses real
  references, and rename would skip them.

## Consequences

- Extracting Chapbook bare names depends on project-wide knowledge: which
  variables are defined, and which names are declared across the script blob.
  It is no longer a property of one snippet.
- SugarCube aliases are recognized only within one file. A cross-file alias is
  dropped, which loses a reference but never misindexes one.
- Since 2026-11-26, a Chapbook bare name that script code makes global isn't
  reported as never set, and neither are its properties (amended for
  `.scratch/story-js-declarations-unreachable/`, ticket 03). Script code makes
  a name global through a global export, or by declaring it at the root of an
  included script. Only the never-set check changes: rename, find-references
  and conditional references still treat the name as before. A `window` write
  in a `[JavaScript]` block isn't a global export, since whether it has run
  depends on which passages the reader has visited.
