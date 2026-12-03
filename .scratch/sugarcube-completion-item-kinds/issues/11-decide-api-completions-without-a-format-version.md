# 11: Decide API completions without a format version

**What to build:** a decision on what API completions offer when the project's StoryData has no `format-version`, then the change. Today they offer everything: version gating and the deprecation filter both drop out. So a deprecated API sits next to its replacement.

Reproduce in a passage with no format version (`|` is the cursor):

| Typed | Today |
| --- | --- |
| `<<= Save.o\|` | `Save.ok` (deprecated in 2.37.0), `Save.onLoad`, `Save.onSave` |
| `<<= Config.saves.a\|` | `Config.saves.autoload`, `Config.saves.autosave` (both deprecated in 2.37.0) |
| `<<= Story.t\|` | `Story.title` (deprecated in 2.37.0 for `Story.name`) |

The version and deprecation diagnostics skip a project with no version (`findUnavailableApiCalls` and `findDeprecatedApiUses` in `sugarcube-script-symbols.ts`). That's right for diagnostics, since a wrong guess would flag good code. Completions are suggestions, so a guess costs less.

Neither the Twee 3 spec nor Tweego's docs say which version a compiler uses without `format-version`. The spec marks it optional. Tweego picks "the greatest version that matches the specified major version" when one is given, and defaults the format to `sugarcube-2`. Twine 2 projects carry a version. So "newest" is likely, but no source says so.

## Open questions

- Without a version, treat the project as the newest version in the catalog (offer new APIs, hide deprecated ones), or keep offering everything?
- If everything stays, should deprecated entries get `CompletionItemTag.Deprecated` here? Ticket 02 put the tag out of scope for projects with a version.

**Blocked by:** None (can start immediately)

**Status:** needs-triage

- [ ] The decision is recorded on this ticket
- [ ] Each row of the table above has a test for the decided behavior
