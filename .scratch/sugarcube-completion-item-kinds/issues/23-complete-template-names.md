# 23: Complete template names

**What to build:** `?name` template markup (SugarCube 2.29.0 on) completes the templates the project adds with `Template.add`. Today `?yo` offers nothing in a project whose script runs `Template.add("yolo", "YOLO")`. The parser doesn't index template names.

Reproduce in a passage, SugarCube 2.37.3 (`|` is the cursor):

| Typed | Today | Expected |
| --- | --- | --- |
| `?yo\|` | nothing | `?yolo` |
| `?yo\|`, at 2.28.0 | nothing | nothing (templates are from 2.29.0) |

`Template.add` takes a name or an array of names. Only literal string names can be indexed. Like ticket 22, this needs a new symbol kind, which could also give misspelled templates a diagnostic.

## Open questions

- Worth a new symbol kind? Templates are rarer than audio IDs.
- `?` doesn't trigger completions today (`triggerCharacters` in `server.ts`). Add it, or leave templates to an explicit request?

**Blocked by:** None (can start immediately)

**Status:** needs-triage

- [ ] Each row of the table above has a test
