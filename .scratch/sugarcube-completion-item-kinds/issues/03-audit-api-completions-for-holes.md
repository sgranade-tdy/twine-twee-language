# 03: Audit SugarCube API completions for holes and edge cases

**What to build:** a review of SugarCube API, function and story data object completions that finds where they offer nothing, offer the wrong thing, or offer something they shouldn't. This is investigation only: each confirmed hole is filed as its own ticket in this folder, with a reproducing input (the text typed and the story format version) and the expected completions. Don't file tickets for holes already ticketed here (01, 04).

Leads to check first:

- The `SugarCube.` prefix (`SugarCube.Sa` → `SugarCube.Save`), and that non-exported built-ins aren't offered after it.
- A namespace that is itself deprecated, or whose members are all deprecated: is it still offered?
- Behavior when the project has no story format version: are deprecated and not-yet-introduced APIs offered?
- Where completions are offered at all: macro expressions only, or also in script passages, `<<script>>` bodies, and naked-variable text?
- Empty input, and input with characters before the identifier.
- How API completions interact with story variable and property completions in the same macro, since the latter win when they return anything.

Follow SugarCube's actual behavior when deciding what's a hole, not the current implementation.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] Each lead above is checked, with the result recorded on this ticket under `## Comments` (hole or not, and why)
- [ ] Any other hole found along the way is recorded the same way
- [ ] Each confirmed hole has its own ticket in this folder, numbered after the existing ones, with a reproducing input and expected completions
