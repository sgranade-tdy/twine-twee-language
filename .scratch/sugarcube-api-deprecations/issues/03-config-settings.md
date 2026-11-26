# 03: Report deprecated `Config` settings

**What to build:** Report the table's eight `Config` rows (`../spec.md`). Assigning a deprecated setting gives a `deprecated-api` Warning. Reading one that throws from its deprecated-in version on gives a `deprecated-api-removed` Error, so an author whose Story JavaScript reads `Config.saves.slots` in a 2.37.0 project sees the crash before running the story.

- **Assignment** (`Config.saves.slots = 4`): `deprecated-api` Warning, tagged `Deprecated`, naming the replacement when the table gives one.
- **Read** (`const n = Config.saves.slots`, `if (Config.saves.onLoad)`), including the read half of a compound assignment (`Config.saves.slots += 1`):
  - For a row marked "throws on read" (`macros.ifAssignmentError`, `passages.descriptions`, `saves.autosave`, `saves.onLoad`, `saves.onSave`, `saves.slots`): `deprecated-api-removed` Error, no tag. Message: `` `Config.saves.slots` can't be read as of SugarCube version 2.37.0; use `Config.saves.maxSlotSaves` instead ``.
  - For the other two (`saves.autoload`, `saves.tryDiskOnMobile`): `deprecated-api` Warning.
- A compound assignment gives one diagnostic: the Error for a throwing row, otherwise the Warning.
- Add the `deprecated-api-removed` code (`SugarCubeDeprecatedApiRemoved`, Error) to the diagnostic codes, the server's diagnostic metadata and the disableable-codes enum in the `tt3.config.json` schema.
- The range is the setting's final name (`slots`). Roots match as in ticket 01.

**Blocked by:** 01 (Report deprecated SugarCube method calls)

**Status:** ready-for-agent

- [ ] `Config.saves.slots = 4` at 2.37.0 gives one `deprecated-api` Warning on `slots`, tagged `Deprecated`, naming `Config.saves.maxSlotSaves`.
- [ ] `const n = Config.saves.slots;` and `Config.saves.slots += 1` at 2.37.0 each give one `deprecated-api-removed` Error on `slots` with the message above.
- [ ] `const a = Config.saves.autoload;` at 2.37.0 gives a `deprecated-api` Warning, not an Error.
- [ ] `Config.saves.onLoad = f` at 2.36.0 gives `deprecated-api`. At 2.35.0 it gives nothing.
- [ ] `SugarCube.Config.saves.slots = 4` is reported. `const Config = {…}; Config.saves.slots = 4` isn't.
- [ ] `<<set Config.saves.slots to 4>>` (or `<<run Config.saves.slots = 4>>`) at 2.37.0 is reported in the passage text.
- [ ] A `.js` story script file with `Config.saves.slots = 4` at 2.37.0 gets `deprecated-api`.
- [ ] Nothing is reported without a usable `format-version`.
- [ ] `deprecated-api-removed` can be disabled with a `tt3-disable` tag and in `tt3.config.json`, independently of `deprecated-api`.
- [ ] Ticket 01's tests pass unchanged, and `npm test` is green.
