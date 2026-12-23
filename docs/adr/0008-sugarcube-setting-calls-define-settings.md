# In SugarCube script code, `Setting` calls define settings

Status: accepted; extends ADR-0007; aliases of settings followed, amended 2026-12-23

ADR-0006 indexes `settings.*` in TwineScript, but nothing recorded where a
setting is created. SugarCube authors don't write `settings.music = …`. They
call `Setting.addToggle("music", …)` in Story JavaScript, so every
`<<if settings.music>>` was reported as never set.

In SugarCube script code, therefore, a `Setting` call whose first argument is a
string or template literal with no substitutions names a **setting**
(`settings.music`), located on the text inside the quotes. That location is
where go-to-definition lands, and it's the text rename rewrites, the same way a
literal `State.setVar("$x", …)` key is handled (ADR-0005).

- `addToggle`, `addList` (both 2.0.0), `addRange` (2.26.0) and `addValue`
  (2.37.0) write the setting. The value an `add*` call gives a setting has a
  known shape.
- `setValue` (2.37.0) writes it with its second argument's shape, as
  `State.setVar` does, so the keys of an object literal it writes are
  indexed too. `getValue` (2.37.0) reads it.
- `addHeader` (2.7.1) names no setting.

Versions come from SugarCube 2.37.3's documentation. Every method is recognized
whatever format version a project targets: a call to a method the version
lacks fails at runtime, and reporting that is a separate concern
(`.scratch/sugarcube-setting-version-diagnostics/spec.md`).

`Setting` is recognized as a bare unbound name, `SugarCube.Setting` or
`window.SugarCube.Setting`, so a local binding named `Setting` shadows it.

`settings` is also a root in script code, as `setup` is (ADR-0007), with the
same spellings: bare `settings`, `SugarCube.settings`,
`window.SugarCube.settings` and never-reassigned aliases, but not
`window.settings`. An alias of a setting is followed too (amended 2026-12-23),
by ADR-0005's rules. Reads and writes through it are indexed, so a direct
`settings.music = true` counts as a write. A copy of `settings` is a shape
source, as a copy of `setup` is.

A literal name that isn't an identifier (`Setting.addToggle("music-on", …)`)
names no setting, since `settings.<name>` can't spell it.

A `Setting` call with a non-literal name (`Setting.addToggle(key, …)`) sets
nothing, and `settings` doesn't become opaque. That follows ADR-0007's handling
of computed-key writes, so reads with no named write still warn.

## Considered options

- **Make `settings` opaque on a non-literal `Setting.add*` name.** Rejected for
  the reason ADR-0007 gives for `setup`: story variables get no such leniency,
  and it would turn off typo detection in projects that build settings in a
  loop.
- **Recognize only the methods the targeted format version has.** Rejected. A
  method the version lacks is a runtime error, not a reason to report every
  read of the setting as never set.

## Consequences

- The object-root machinery in the SugarCube script-symbol extractor is shared
  by `setup` and `settings`.
- A project that defines settings with computed names gets a never-set warning
  at each passage read of them.
