# 03: Exempt API calls that an optional chain guards

**What to build:** Ticket 01 skips a too-new API-object method only when the call itself is optional (`Save.browser.slot.save?.()`). An optional link earlier in the path also guards the call when it sits where the path starts to be missing: at 2.36.1, `Save.browser` is `undefined`, so `Save.browser?.slot.save()` short-circuits and doesn't throw. Exempt those calls, and keep reporting the ones that still throw.

- `?.` short-circuits only when the value to its left is `undefined`. So a call is exempt exactly when the link right after the first part of the path the project's version lacks is optional: the member access that reads from that part, or the call itself when that part is the method. Examples:
  - `Save.browser?.slot.save()` at 2.36.1: exempt. `Save.browser` is the first missing part, and the `?.` comes right after it.
  - `State.metadata.entries?.()` at 2.35.0: exempt. `entries` is the first missing part (2.36.0), and the call right after it is optional.
  - `State.metadata?.entries()` at 2.35.0: reported. `State.metadata` exists (2.29.0), so it isn't `undefined`, and calling the missing `entries` throws.
  - `Save?.browser.slot.save()` at 2.36.1: reported. `Save` is never `undefined`, so reading `.slot` of the missing `Save.browser` throws.
  - `Save.browser.slot?.save()` and `Save.browser.slot.save?.()` at 2.36.1: reported. Reading `.slot` of the missing `Save.browser` throws before either `?.` is reached. This reverses ticket 01, which treats every optional call as exempt.
- A bare root that doesn't exist yet is reported whatever `?.` follows it, because the name itself throws a ReferenceError: `Fullscreen?.request()`, `Fullscreen.request?.()` and `Fullscreen.request()` at 2.30.0 are all reported. This narrows ticket 01's rule that an optional call is never reported.
- Through `SugarCube.<root>` or `window.SugarCube.<root>` a missing root is a missing property, so the rules above apply to it: `SugarCube.Fullscreen?.request()` at 2.30.0 is exempt.
- The message and range don't change: the full method path from the table, with the range on the final name (`save` in `Save.browser.slot?.save()`), even when the first missing part is a namespace.
- Add the introduced-in versions of objects and namespaces newer than 2.0.0 to the data in `sugarcube-script-symbols.ts`, next to the method table. None has a `#### History:` line of its own, so each version is the earliest "Introduced" line among its documented members. Say so in a code comment, as this ticket does, so the versions are easy to correct. Objects and namespaces not listed are 2.0.0.
- Put tests in `sugarcube-script-symbols.test.ts` and `sugarcube-parser.test.ts`.

| Path | Introduced | Evidence (SugarCube 2.38.0-alpha.10 `docs/`) |
| --- | --- | --- |
| `LoadScreen` | 2.15.0 | `api/api-loadscreen.md:18` |
| `UIBar` | 2.17.0 | `api/api-uibar.md:14` |
| `SimpleAudio` | 2.28.0 | `api/api-simpleaudio.md:39` |
| `SimpleAudio.tracks` | 2.28.0 | `api/api-simpleaudio.md:252` |
| `SimpleAudio.groups` | 2.28.0 | `api/api-simpleaudio.md:398` |
| `SimpleAudio.lists` | 2.28.0 | `api/api-simpleaudio.md:523` |
| `Template` | 2.29.0 | `api/api-template.md:14` |
| `State.metadata` | 2.29.0 | `api/api-state.md:356` |
| `State.prng` | 2.29.0 | `api/api-state.md:547` |
| `Fullscreen` | 2.31.0 | `api/api-fullscreen.md:40` |
| `Save.onLoad` | 2.36.0 | `api/api-save.md:1404` |
| `Save.onSave` | 2.36.0 | `api/api-save.md:1540` |
| `Serial` | 2.37.0 | `core/methods.md` (`Serial.createReviver`, its only member) |
| `Save.browser` | 2.37.0 | `api/api-save.md:123` |
| `Save.browser.auto` | 2.37.0 | `api/api-save.md:283` |
| `Save.browser.slot` | 2.37.0 | `api/api-save.md:621` |
| `Save.disk` | 2.37.0 | `api/api-save.md:960` |
| `Save.base64` | 2.37.0 | `api/api-save.md:1210` |

**Blocked by:** None (01 is done)

**Status:** done

- [x] At 2.36.1, `Save.browser?.slot.save()` and `SugarCube.Save.browser?.auto.load()` aren't reported. At 2.35.0, `State.metadata.entries?.()` isn't reported.
- [x] `State.metadata?.entries()` at 2.35.0, and `Save?.browser.slot.save()`, `Save.browser.slot?.save()` and `Save.browser.slot.save?.()` at 2.36.1, are each reported, with the range on the method name and ticket 01's message.
- [x] Ticket 01's test "should not report optional calls or member reads" in `sugarcube-script-symbols.test.ts` expects `Save.browser.slot.save?.()` at 2.36.1 not to be reported. Replace it there with an optional call that does guard, `State.metadata.entries?.()` at 2.35.0. The `Setting.addValue?.(…)` tests are unaffected, since `Setting` always exists.
- [ ] `Fullscreen?.request()`, `Fullscreen.request?.()` and `Fullscreen.request()` at 2.30.0 are each reported. `SugarCube.Fullscreen?.request()` and `window.SugarCube.Fullscreen.request?.()` at 2.30.0 aren't. (Done except `window.SugarCube.Fullscreen.request?.()`, which is reported; see Comments.)
- [x] `Template?.add("t", f)` at 2.28.0 is reported.
- [x] TwineScript: `<<run Save.browser?.slot.save(0)>>` at 2.36.1 isn't reported and `<<run State.metadata?.entries()>>` at 2.35.0 is, with the range on `entries` in the passage text.
- [x] Nothing is reported without a usable `format-version`.
- [x] `npm test` is green.

**Out of scope:**
- Reads of a missing bare root (`if (Fullscreen.request)` or `const f = Fullscreen` at 2.30.0) also throw a ReferenceError, but they aren't reported. That would be a new check on non-call references, not part of the call matcher.
- Which objects are on `window.SugarCube` (`../../sugarcube-global-membership/spec.md`).

## Comments

**2026-11-26, implementation:** One criterion contradicted the ticket's own rule. It said `window.SugarCube.Fullscreen.request?.()` at 2.30.0 isn't reported. But `SugarCube.Fullscreen` is the first missing part there, and the link after it (`.request`) isn't optional, so reading `.request` of `undefined` throws before `?.()` is reached. That's the same case as `Save.browser.slot.save?.()`, which the ticket reports. The code follows the rule: `window.SugarCube.Fullscreen.request?.()` is reported, and the test for an exempt `window.SugarCube` call uses `window.SugarCube.Fullscreen?.request()` instead.
