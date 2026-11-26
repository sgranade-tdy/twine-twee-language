# SugarCube `settings` properties are reported as never set

**Status:** ready-for-agent

TwineScript indexes `settings.x` as a property (`startIsVarRegexp`, ADR-0006), but nothing records where a setting is created. SugarCube creates settings in script code with string-literal calls (`Setting.addToggle("name", …)`, `Setting.addList`, `Setting.addRange`, `Setting.addValue`), not with `settings.name = …`. So `<<if settings.music>>` warns as never set even when Story JavaScript calls `Setting.addToggle("music", …)`.

Split out of the `setup` never-set work (2026-11-26), which handles `setup.*` writes in script code. `settings` needs its own recognition of the `Setting.add*` calls, so it isn't covered there.

## Open questions

- Does a `Setting.add*` call count as an assignment of `settings.<name>`, so go-to-definition and rename reach it?
- Which `Setting.add*` variants exist in the SugarCube versions we support?
- What happens to a non-literal name (`Setting.addToggle(key, …)`): should `settings` become opaque?

## Comments
