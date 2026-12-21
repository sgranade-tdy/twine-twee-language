# 05: Go to a `Macro.add` definition from a T3LT-configured macro's use

**What to build:** T3LT users often declare their `Macro.add` macros in a T3LT config file as well, so that T3LT knows their arguments. The parser then classifies every use of such a macro as `KnownMacro`, not `StoryMacro`. F12, Find All References and rename from `<<m>>` never reach the `Macro.add("m", …)` definition that ticket 03 indexes. Make them reach it without losing the configured macro's hover and argument checks. See `../spec.md` and ADR-0011.

Open questions:

- Should a use of a configured macro that isn't built-in record a `StoryMacro` reference as well as (or instead of) `KnownMacro`? `sugarcube-hover.ts` reads `KnownMacro` references for configured-macro docs.
- Renaming a configured macro is refused today. Should rename be allowed when a `Macro.add` definition exists, even though the config file would still name the old macro?

**Blocked by:** 03

**Status:** open

- [ ] F12 on `<<m>>`, where `m` is configured and defined by `Macro.add`, lands on the `Macro.add` string
- [ ] Hover on `<<m>>` still shows the configured macro's documentation
- [ ] CHANGELOG entry

## Comments
