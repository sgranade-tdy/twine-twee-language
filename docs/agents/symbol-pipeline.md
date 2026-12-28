# Symbol pipeline

How a name in story code becomes an indexed symbol, and what to change when you add a kind of symbol.

## Stages

1. **Extract.** An extractor walks the AST and returns **occurrences** (`ScriptVariableOccurrence`, `ScriptPropertyOccurrence`), positioned within the snippet.

    | Code                                                          | Extractor                                                     |
    | ------------------------------------------------------------- | ------------------------------------------------------------- |
    | SugarCube script code                                         | `createSugarCubeScriptExtractor`                              |
    | TwineScript                                                   | `createTwineScriptExtractor`, which includes `extractSymbols` |
    | Chapbook script code                                          | `createChapbookScriptExtractor`                               |
    | Chapbook expression code (vars sections, conditions, inserts) | `extractSymbols`, the default                                 |

2. **Label.** `tokenizeJavaScript` in `js-parser.ts` turns occurrences into labels positioned in the document. It copies fields one by one, so a new occurrence field is lost until it's copied here.
3. **Resugar** (TwineScript only). `tokenizeTwineScript` parses desugared text, then maps names and positions back. Every label field that holds a path or an offset needs mapping here. Labels that aren't story state are filtered out at the end. For an HTML attribute's value, `tokenizeTwineScriptAttribute` wraps this: it decodes HTML entities first, then maps positions back to the undecoded text, so a new label field that holds an offset needs mapping there too.
4. **Reference.** Each format has its own `createVariableAndPropertyReferences` (`sugarcube-utils.ts`, `chapbook-parser.ts`), which picks a label's symbol kind and emits it. It also copies fields one by one.
5. **Index.** `collateReferences` in `indexer.ts` groups references by kind, name and flags. A flag missing from its list is dropped.
6. **Use.** Features query the index by kind: never-set checks (`assignments.ts`, `shape-sources.ts`), completions, references, renames and definitions.

A write is its own kind (`VariableSet`, `PropertySet`), separate from a read, so a feature that covers a variable has to query both.

## Recording something that isn't a story variable

Give the occurrence a **role** (`ScriptOccurrenceRole`), which maps to its own symbol kind. `object-assign-target` is a worked example that touches every stage: search for it and for `ObjectAssignTarget`.

- Add the kind to `OSugarCubeSymbolKind` or `OChapbookSymbolKind`, after the existing ones. A position lookup returns the lowest-numbered kind there, so a later kind can't hide a variable.
- Map the role to the kind in stage 4: `roleKinds` or `roleSymbols` for SugarCube, the `role` checks for Chapbook.
- For TwineScript, handle the role in stage 3, or the final filter drops it.
- If users can't navigate from it or rename it, add it to `nonNavigableKinds` (SugarCube), or to `nonVariableScriptKinds` and the check at the top of `getReferencesToSymbolAt` (Chapbook).
