# 25: Scrub the completion code

**What to build:** a cleanup pass over the completion code once every other completion ticket in this folder has landed: `sugarcube-completions.ts`, the server-level `completions.ts`, and `chapbook-completions.ts` where it shares shape with them. Ticket 24 rebuilds SugarCube completions on a context classifier first. This pass tidies what the tickets after it leave behind.

Look at:

- Generators that ended up alike, and helpers that only one caller uses.
- `generateApiCompletions` builds its candidates by splicing two catalog maps, `apiIntroducedIn` and ticket 04's `memberlessApiObjectIntroducedIn`, and explains in a comment how objects with members come in through their members' paths. Move that rule into the catalog as one export of every completable path and its version, so the generator reads a single list. `memberlessApiObjectIntroducedIn` also repeats the shape of `apiObjectIntroducedIn`.
- The server-level `generateTwineLinkCompletions`, which scans characters by hand. Move it onto a classifier like ticket 24's, if ticket 10 hasn't already. `generatePassageTagCompletions` no longer scans: ticket 27 rebuilt it on the parser's header rules, and ticket 24 moves those rules into a helper in `shared/`.
- Chapbook's own `generateVariableAndPropertyCompletions`. Compare it with SugarCube's and share what's the same.
- Sort order and `sortText` across generators, so keywords (17), API names, variables and passage names come out in a consistent order.
- Tests: one helper per context instead of hand-built documents in each test, as the "API" block's `apiCompletionLabels` does, and simplify tests where possible by combining `describe` blocks that were separate for ease of merging, and removing redundant rows from table-driven tests and redundant tests.

**Blocked by:** 05 through 24, 26 and 27

**Status:** ready-for-agent

- [ ] Every completion test passes, with test changes limited to the shared helpers
- [ ] No completion generator in the server scans characters to find its context
