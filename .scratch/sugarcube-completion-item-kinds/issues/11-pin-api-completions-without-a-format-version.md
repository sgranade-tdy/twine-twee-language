# 11: Pin API completions without a format version

**What to build:** tests that pin today's behavior for a project whose StoryData has no `format-version`: API completions offer everything, with no version gating and no deprecation filter. That's the decided behavior, so this ticket changes no code. Today no test covers the no-version case, so a refactor could change it unnoticed.

Reproduce in a passage with no format version (`|` is the cursor):

| Typed | Expected (and today) |
| --- | --- |
| `<<= Save.o\|` | `Save.ok`, `Save.onLoad`, `Save.onSave` |
| `<<= Save.b\|` | `Save.base64`, `Save.browser` |
| `<<= Config.saves.a\|` | `Config.saves.autoload`, `Config.saves.autosave` |
| `<<= Story.t\|` | `Story.title` |
| `<<= trig\|` | `triggerEvent` |

The same holds where other tickets add completions: macro names (13), and task objects and `JSON.reviveWrapper` in scripts (09). Each of those tickets tests its own no-version case.

`CompletionItemTag.Deprecated` stays out of scope, as ticket 02 decided.

## Decision

2026-12-02: without a format version, offer everything. Neither the Twee 3 spec nor Tweego's docs say which version a compiler uses when `format-version` is missing, so completions don't guess. This matches the version and deprecation diagnostics, which skip a project with no version (`findUnavailableApiCalls` and `findDeprecatedApiUses` in `sugarcube-script-symbols.ts`).

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] Each row of the table above has a test with no format version in StoryData
