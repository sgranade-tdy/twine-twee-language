# Quick fix titles

**Status:** needs-triage

Every fix is offered under the same title, "Replace with \`<new text>\`". For the receiver quote fix that reads "Replace with \`"$name"\`", which doesn't say what changes.

The LSP and VS Code only say a code action's title is "short, human-readable". TypeScript's 242 fix titles (`node_modules/typescript/lib/typescript.js`, `diag(9xxxx, 3 /* Message */, ...)`) start with a verb naming the change: Add (61), Convert (35), Remove (19), Extract (13), Wrap (8), Change (6). The four "Replace" titles name both sides ("Replace 'infer {0}' with 'unknown'"). ESLint's suggestion examples (https://eslint.org/docs/latest/extend/custom-rules) are worded the same way.

## Proposal

Each fix carries its own title, starting with a verb:

- Deprecated API: "Replace \`Save.slots.save\` with \`Save.browser.slot.save\`".
- Unquoted receiver: "Quote as \`"$name"\`".

"Replace with \`<new text>\`" stays as a fallback for a fix with no title.

## Comments

- 2026-12-09: Split out of the "Fix" glossary discussion.
