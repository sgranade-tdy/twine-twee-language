# 24: Build a completion context classifier

**What to build:** one step that tells SugarCube completions what the cursor is in, and the existing completions rebuilt on it with no change in behavior beyond the list under "Behavior changes". Today SugarCube's `generateCompletions` (`sugarcube-completions.ts`) finds its context by walking back from the cursor one character at a time, and finds the enclosing macro with `lastIndexOf("<<")` and `lastIndexOf(">>")`, line by line. Tickets 07, 09, 10, 14, 15, 16, 17 and 20 each need a context that scan can't see. Building them on a classifier keeps each one a small generator, instead of another special case in the scan.

## Current state (2026-12-03, after tickets 04, 05, 06, 11, 12, 13, 21 and 27)

- The scan ignores what the parser knows: strings, TwineScript tokens, macro nesting, widget ranges and embedded documents. The `deferredEmbeddedDocuments` parameter goes unused.
- Four generators sit behind the scan: macro names (`generateMacroNameCompletions`, version-gated by ticket 13's `isMacroOffered`), closing tags after `>>` (`generateMacroContainerCloseCompletions`), variables and properties (`generateVariableAndPropertyCompletions`), and APIs (`generateApiCompletions`, with ticket 02's catalog kinds, ticket 04's member-less objects and ticket 05's `SugarCube.` prefix).
- Each generator builds its own `CompletionList`, with its own edit range and dedupe: a `Set` of labels in the variable and API generators, and a `seenCompletions` filter in the macro name generator.
- Results chain by null. Variable completions win whenever they return a list, even an empty one (`<<= setup.zz|` returns an empty list, so APIs never get a turn), and only `null` falls through to API completions.
- The server-level `generateTwineLinkCompletions` (`server/src/completions.ts`) still scans characters, and runs before the story format gets a turn. `generatePassageTagCompletions` no longer does: ticket 27 rebuilt it on the parser's header rules. Ticket 21's `generatePassageNameCompletions` also runs before the story format.
- The tests in `sugarcube-completions.test.ts` call `generateCompletions` on an unparsed document with an empty `Index`, so nothing the parser records in the index is there to read.
- The parser can't supply the context directly. `parseAndRemoveMacros` (`sugarcube-parser.ts`) matches only complete macros (`SC2Patterns.fullMacro`), so it never sees the macro being typed, and it runs at index time. Its rules can be reused, though: `sc2MacroBody` (`shared/src/macros.ts`) for what a macro body skips, `tokenizeMacroArguments` (`sc2/sc2-lexer-parser.ts`) for arguments, `noParseRegex` and `commentRegex` for the blocks that hide macros, `SC2Patterns.scriptMacro` for a `<<script>>` body's language, and `openMetaCharRegex` and `closeTagListRegex` (`language.ts`) for header tags.

## Scope

The classifier answers, for a position in a SugarCube passage, which of these it's in:

- a macro name after `<<`, or a closing name after `<</`
- argument *n* of macro *m*: the macro's name and `MacroInfo`, the argument's index, and the argument tokens before it
- a TwineScript expression, a string or a comment inside a macro's arguments, and the identifier or property path before the cursor
- script code: a script passage or a `<<script>>` body, and its language
- which container macros are open around the position, innermost first, including whether it's in a widget body and which kind

It works across lines and honors quotes, so `<<= ">>" + Sa` is still in the macro.

Rebuild today's generators (macro names, closing macros after `>>`, variables and properties, API completions) on the classifier, and keep their behavior apart from the changes listed below. Other behavior changes belong to the tickets that ask for them. Put list building (edit range, dedupe, kind) in one place.

Also in scope (decided 2026-12-03): de-dupe the header tag-list rules that the server's `parsePassageHeader` (`parser.ts`), ticket 27's `generatePassageTagCompletions` (`completions.ts`) and the client's build parser (`client/src/build/twee-parser.ts`, also a `parsePassageHeader`) each write out, and have the classifier use the same helper for script passages. The helper and the Twee header regexes move to `shared/`, which both client and server import, as `shared/src/macros.ts` already does for SugarCube's macro patterns. See the header-tags row under "Reuse the parser's code".

Out of scope:

- An argument's parameter type from the parsed T3LT definition (`sc2/t3lt-parameters.ts`). Moved to ticket 16, its first user (decided 2026-12-03). The type at argument *n* depends on which variant the earlier arguments matched (`<<link "go" "Ne|` is `text |+ passage`), and no generator here uses it.
- Link setters and HTML attributes (ticket 10), and the server-level link scan. Ticket 10 decides how the story format gets those positions before link completions take them. Ticket 25 moves the link scan if ticket 10 doesn't.
- `deferredEmbeddedDocuments` stays unused. Ticket 09 decides whether script completions read it.

## Design

Agreed 2026-12-03.

### Interface

A new module, `server/src/passage-text-parsers/sugarcube/sugarcube-completion-context.ts`:

```ts
classifyCompletionContext(
    document: TextDocument,
    position: Position,
    macros: Readonly<Record<string, MacroInfo>>, // api.allMacros()
): CompletionContext
```

```ts
interface CompletionContext {
    site: CompletionSite;
    openContainers: OpenContainer[]; // innermost first
    widget: "plain" | "container" | undefined; // innermost open <<widget>>
}

type CompletionSite =
    | { kind: "header" } // on a `::` passage header line
    | { kind: "markup"; path: Path } // passage prose
    | { kind: "macro-name"; nameStart: number; nameEnd: number }
    | { kind: "macro-close-name"; nameStart: number; nameEnd: number } // after `<</`
    | { kind: "after-macro"; macro: MacroRef } // cursor right after a macro's `>>`
    | {
          kind: "argument";
          in: "expression" | "string" | "comment";
          path: Path;
          macro: MacroRef;
          argumentIndex: number;
          earlierArguments: ArgumentToken[];
      }
    | { kind: "script"; language: "javascript" | "twinescript"; path: Path };

interface Path { text: string; start: number } // the [\w.$]* run that ends at the cursor
interface MacroRef { name: string; info?: MacroInfo; start: number; isClosing: boolean }
interface OpenContainer { name: string; info: MacroInfo; start: number }
```

Offsets are document offsets. Names are suggestions; the shape is what was agreed.

### Lex the passage, don't index the context

Reviewed 2026-12-03: the classifier lexes the cursor's passage on each request and reads nothing about the cursor's position from the index. Don't add macro structure (open containers, widget ranges, script bodies) to the index for it.

- **The index can't hold the main case.** The macro being typed is unclosed, so the parser's `fullMacro` never matches it and nothing about it reaches the index. The classifier has to lex the cursor's macro live either way. Indexing the rest would give it two sources to reconcile.
- **Lexing is cheap next to what already runs.** `onDidChangeContent` (`server.ts`) re-parses the whole document on every edit. The classifier lexes one passage, up to the cursor. Measured 2026-12-03: `fullMacro` over a 100 KB passage with 4,205 macros takes 0.22 ms per pass.
- **The index has none of it today.** `widgetMacroRanges` and the parser's open-macro list live in `SugarCubeParsingState` and are dropped after the parse. Indexing them would add new index fields, their upkeep, and a cursor-to-indexed-range lookup, all for one caller.
- **Tests stay simple.** `sugarcube-completions.test.ts` runs on an unparsed document with an empty `Index`, and the classifier's own tests need only text.

The index stays the source for project-wide facts the passage can't show: variables, properties, widget definitions, passage names and tags. Those are already indexed, and the generators keep reading them there.

### Reuse the parser's code

Build the classifier on the parser's code, not beside it. Where the classifier needs something the parser already does, move that code into a function both call, so there's one copy of each rule. Don't copy a regex or rewrite a rule the parser has. This list covers the known overlaps:

| Need | Existing code | Consolidate as |
| --- | --- | --- |
| Complete macros before the cursor, `<<endname>>` handling, skipping macros in a `<<script>>` body, the open-container stack | `parseAndRemoveMacros` (`sugarcube-parser.ts`) | a macro walk that both the parser and the classifier run; the parser keeps its diagnostics, references and tokens on top |
| The unclosed macro at the cursor, which `fullMacro` can't match | `sc2MacroBody` (`shared/src/macros.ts`) | export the body's alternatives (comments, strings, `[[...]]`) as pieces that build `sc2MacroBody` and that the classifier steps through; no second copy of the patterns |
| Blocks that hide macros | `removeNonParsedText` (`noParseRegex`, `commentRegex`, `eraseMatches`) | a pure eraser that the parser wraps with its comment semantic tokens |
| Header tags, for script passages | `parsePassageHeader` (`parser.ts`) and `generatePassageTagCompletions` (`completions.ts`). Both find the list as the first unescaped `[` or `{` after the name (`openMetaCharRegex`), then the next unescaped `]` (`tagRegex` in one, `closeTagListRegex` in the other), and split tags on whitespace. They differ only when there's no `]`: the parser logs `IncorrectPassageTagFormat`, and completions run the list to the line's end. | one pure helper in a new `shared/src/twee-header.ts`, exported from `shared/src/index.ts`, that takes the header text after the name and returns the list's `[` offset, its `]` offset (or none), and each raw tag with its offset. Move the header regexes there too: `tagRegex`, `openMetaCharRegex`, `closeTagListRegex`, `closeMetaCharRegex` and `metadataRegex` from `server/src/language.ts`, and delete the client build parser's copies of the first four besides `closeTagListRegex`. The server parser keeps its diagnostic, unescaping and symbol references on top; the client build parser keeps its `TweeParseError` and unescaping; completions keep the cursor logic and the `tt3-disable` branch; the classifier checks for `script`. Once everything uses the helper, drop whichever of `tagRegex` and `closeTagListRegex` has no callers. |
| Argument index and earlier arguments | `tokenizeMacroArguments` | call as is |
| A `<<script>>` body's language | `SC2Patterns.scriptMacro`, `<</script>>` handling in `parseAndRemoveMacros` | the macro walk above |
| A widget's kind | the `<<widget>>` `parseArgs` (`macros/miscellaneous.ts`), `args.split(/\s+/)` then `"container"` | a helper both call |

Parser tests must pass unchanged. If an extraction would change what the parser reports, stop and record it here instead of changing the parser's behavior. Code adapted from T3LT (`shared/src/macros.ts` is) follows `AGENTS.md`'s upstream rules.

### How it classifies

From the passage start to the cursor, using the shared code above:

- **Passage.** The passage starts at the last line at or before the cursor that begins with `::`, or at the document start. A cursor on that header line is a `header` site. The passage is a script passage if its header tags (after the first unescaped `[`, to the next unescaped `]`, split on whitespace) include `script`.
- **Markup.** Skip what the parser erases before it looks for macros (`noParseRegex` and `commentRegex` matches). Any `<<` opens a macro, even `<< set` with a space, since today's tests complete there.
- **Macro name.** Right after `<<`, an optional `/` marks a closing macro, then SugarCube's name pattern `[A-Za-z][\w-]*` (or `=` or `-`). A cursor in a word name, or at `<<|` with no name yet, is `macro-name` (`macro-close-name` after `/`). `nameEnd` runs to the end of the word after the cursor. A cursor right after `=` or `-` is in the arguments.
- **Macro body.** Follow `sc2MacroBody`: block comments, `//` line comments, backtick strings, `"` and `'` strings that close on the same line, and `[[...]]` / `[img[...]]` are skipped whole; the first other `>>` ends the macro. A `"` or `'` that doesn't close before the line ends is an ordinary character, as in SugarCube's pattern. Inside a backtick string, a `${...}` substitution is an expression.
- **Arguments.** Run `tokenizeMacroArguments` on the body up to the cursor. `argumentIndex` is the token count if the cursor follows whitespace or there are no tokens, and the last token's index otherwise. An unterminated string at the cursor comes back as an error token, which is the current argument.
- **After `>>`.** A cursor directly after the `>>` that ended a macro is `after-macro`.
- **Open containers.** From the shared macro walk, with today's `parseAndRemoveMacros` rules: only macros in `macros` count; an opening container pushes; a closing macro (`<</name>>`, or `<<endname>>` when `name` is a known container) removes the innermost open one with that name. Macros inside a `<<script>>` body are ignored, except `<</script>>`.
- **Script.** A cursor in a `<<script>>` body is `script`, with language `twinescript` if the opening macro's argument is `TwineScript` (any case) and `javascript` otherwise. A cursor anywhere in a script passage is `script` with `javascript`.
- **Widget.** `widget` comes from the innermost open `<<widget>>`: `container` if its arguments include the bareword `container`, `plain` otherwise.

### Dispatch, keeping today's behavior

`R` is the site's `path`. The edit range for variable and API completions is `R.start` to the cursor, as today (ticket 08 changes it).

| Site | Generator |
| --- | --- |
| `header` | nothing |
| `markup` | if `R` starts with a sigil, variables and properties; otherwise nothing |
| `macro-name` | macro names, edit range `nameStart` to `nameEnd`, with today's container snippet rules |
| `macro-close-name` | as `argument` (today the `/` sends the scan to API completions; ticket 15 changes it) |
| `after-macro` | `<</name>>` if the macro is an opening container (see Behavior changes) |
| `argument`, any `in` | if `R` starts with a sigil, variables and properties only; otherwise variables and properties, then APIs if that returns null. Strings and comments keep API completions until ticket 07 stops them. |
| `script` | nothing (ticket 09 adds completions) |

Keep the null chain as it is: an empty variable list still blocks APIs.

### List building

One function builds every SugarCube `CompletionList`, for example `buildCompletionList(document, candidates, editRange?)`. Generators return their candidates (label, kind, and a `textEdit` and `insertTextFormat` for container snippets) or null, and stop building lists themselves. The builder drops later duplicate labels, sets `itemDefaults.editRange` when there is a range, and sets `textEditText` to the label on candidates without a `textEdit`.

### Behavior changes

Decided 2026-12-03 or following from the classifier honoring quotes and the parser's rules. Pin each with a test and list them under an Outcome section:

- `>>` offers `<</name>>` only after an opening container macro. Today `<<set $x to 1>>|` offers `<</set>>`, and `<</if>>|` offers `<</if>>` again.
- A `>>` inside a string or comment no longer ends a macro: `<<= ">>" + Sa|` offers `Save` (ticket 07's row; 07 keeps its test). A `<<` inside a string in a macro no longer opens one.
- A `<<` inside a comment, `{{{...}}}`, `"""..."""`, `<nowiki>`, `<html>`, `<script>` or `<style>` block no longer opens a macro.
- A `<<script>>` body and a script passage get nothing, including the accidental `Save` in ticket 09's last row, which 09 then restores on purpose.
- A cursor on a `::` header line gets nothing from SugarCube (today `:: P $x|` offers variables).
- Hyphenated macro names complete as macro names: `<<my-wi|` offers macros starting `my-wi` (today, API names starting `wi`).

## Testing

- `sugarcube-completion-context.test.ts` calls `classifyCompletionContext` directly. Use a table with `|` marking the cursor, one row per site, plus rows for quotes, comments, multi-line macros, nesting, `<<endif>>`, `<<script>>` bodies and languages, script passages, and both widget kinds.
- Add the behavior changes above as rows in the existing `sugarcube-completions.test.ts` tables or blocks, not a new describe block.

This ticket touches `shared/`, which `spec.md`'s worktree notes say no ticket did as first written. In a worktree, give `client/` and `server/` local `node_modules/@tt3/shared` links before trusting the tests, or they test the main checkout's `shared/`.

**Blocked by:** None. Ticket 12 is done.

**Status:** done

- [x] The classifier is its own module, with tests that call it directly, not through completion lists
- [x] Every test in `sugarcube-completions.test.ts` passes unchanged
- [x] Each behavior change above has a test
- [x] SugarCube's `generateCompletions` no longer scans characters to find its context
- [x] The classifier and the parser share the code in the Reuse table, and every parser test passes unchanged
- [x] The server's and the client's `parsePassageHeader` and `generatePassageTagCompletions` share one header tag-list helper in `shared/`, no Twee header regex is defined twice, and every header, build-parser and tag completion test passes unchanged
- [x] One function builds the `CompletionList` for every SugarCube generator
- [x] Ticket 16 is updated once this lands: the parameter-type lookup is now its job; the classifier's `argument` site gives the macro's `MacroInfo`, `argumentIndex` and `earlierArguments`; and the type at an index depends on the variant the earlier arguments match (`MacroInfo.parsedArguments`, `Parameters.validate`)

## Outcome

`classifyCompletionContext` (`sugarcube-completion-context.ts`) lexes the cursor's passage and returns the agreed `CompletionContext`. SugarCube's `generateCompletions` dispatches on its site, and `buildCompletionList` builds every SugarCube list. `sugarcube-completion-context.test.ts` calls the classifier directly, with a table of sites and a table of open containers and widget kinds.

Shared code, per the Reuse table:

- `sugarcube-macro-walk.ts` holds what the parser and the classifier share: `eraseNonParsedText` (the parser's `removeNonParsedText` wraps it with comment tokens), `resolveMacroName` (`<</name>>` and `<<endname>>`), `scriptMacroLanguage`, and `MacroWalk`, which walks `fullMacro` matches, marks the ones in a `<<script>>` body, and opens and closes containers when told to. The parser calls `update()` where it used to push and splice, and passes a callback for `parseChildren`, which runs before the closed macro leaves the open list as before. The walk also hands out the macro IDs, since a parser test pins child IDs drawn from the same counter as open macros.
- `shared/src/macros.ts` exports `sc2MacroBodyPieces`, and builds `sc2MacroBody` from them. The pattern string is unchanged (checked character for character). The classifier steps through the pieces to find the cursor's macro and what the cursor is in.
- `splitWidgetArguments` (`macros/miscellaneous.ts`) is the widget's `parseArgs` split, which the classifier reuses for `widget`.
- `sc2MacroNamePattern` (`sc2-patterns.ts`) is now exported for the classifier's macro head.
- `shared/src/twee-header.ts` holds `findHeaderTagList` and the header regexes: `openMetaCharRegex`, `closeTagListRegex`, `closeMetaCharRegex`, `metadataRegex`, and `passageHeaderRegex` (`^::([^:].*?|)$`, which the server and client parsers each wrote out too). The server parser, the client build parser and tag completions call the helper. `tagRegex` had no callers left and is gone, as are the client's copies.

Behavior changes, each with a test in `sugarcube-completions.test.ts`:

- `>>` offers `<</name>>` only after an opening container: `<<set $x to 1>>|` gets nothing. `<<if $x>><</if>>|` and `<<if $x>><<endif>>|` have rows too, but got nothing before as well: the old scan returned null when it met the `/`, and didn't know `endif`.
- `<<= ">>" + Sa|` offers `Save`, and `<<= "<<Sa|` offers `Save` instead of looking for macro names.
- A `<<` in a comment (`/* */`, `/% %/`, `<!-- -->`), `{{{ }}}`, `""" """`, `<nowiki>`, `<html>`, `<script>` or `<style>` block gets nothing.
- A `<<script>>` body and a script passage get nothing, including ticket 09's accidental `Save`.
- `:: P $x|` gets nothing.
- `<<my-wi|` offers `my-widget`.

Things to know:

- **Where the cursor's macro ends.** `fullMacro` matches a macro with no closing `>>` outside its strings by backtracking, so `<<= ">>" + Sa` matches as `<<= ">>`. The classifier checks each walked macro before the cursor by stepping through its body. If the stepping doesn't close it before the cursor, the cursor is in that macro. Without a later `>>`, a macro whose string holds a `>>` therefore runs to the end of the passage, where SugarCube would end it inside the string.
- **Unclosed strings and comments.** Following `sc2MacroBody`, a `"` or `'` that doesn't close on its line doesn't hide a `>>`. For `in`, though, the classifier reads the body up to the cursor: an unclosed `"` or `'` on the cursor's line, an unclosed backtick string outside a `${...}`, or an unclosed `/*` or `//` holds the cursor. So `<<goto 'Sa|` is a string and `<<= /* Sa|` a comment, as ticket 07 wants.
- **Erased text.** Macro boundaries and argument tokens come from the passage with unparsed text erased, as the parser sees it. `in` and paths come from the document text, so `/* $fo| */` in markup still offers variables, as before.
- **Argument tokens.** `tokenizeMacroArguments` runs as is. It lexes an unclosed `/*` or `//` as a bareword, so `<<= /* Sa|` has argument index 1 with `/*` before it, and an unclosed `"` that runs onto the next line becomes one error token.
- **A `<<` that the pattern doesn't match** (`<< set`) still opens a macro for the classifier, after the last walked macro before the cursor. A stray `<<` before that is ignored, as the parser ignores it.
- **Header regexes left in `parser.ts`.** `/^::\s*StoryData\b.*?\r?\n/gm` and `/^::/gm` find the StoryData passage and the next passage start during a partial parse. They do different jobs from `passageHeaderRegex` and aren't defined anywhere else, so they stay.
- **A run of `<`.** `<<<se|` opens the macro at the last two `<`, as SugarCube's pattern does, so it's still a macro name.
- **`macro-close-name` has no `path`.** The dispatcher takes the path from the name's start with `pathEndingAt`, as `argument` sites get theirs.

## Decisions after review

Settled 2026-12-03, after the code review:

- **The parser locates tags by the helper's offsets.** It used to place each tag at its first `indexOf` in the list, which put `a` in `:: P [ab a]` inside `ab`. Tags are rename targets, so renaming `a` there would have edited `ab`. This changes what the parser reports, which this ticket otherwise avoided: the old locations were a rename bug, not behavior to keep.
- **A repeated tag has one reference per use.** `passage.tags` keeps one entry per distinct tag, at its first use, so renaming `a` in `[a b a]` changes both. Tags are now told apart after unescaping, so `a` and `\a` are one tag.
- **No empty tags.** `findHeaderTagList` skips them, so `[ a ]` and `[]` no longer yield an empty tag. The server parser no longer reports one or sends it to the index's tag list (and from there to tag completions), and the client build no longer writes `tags=" a"`.
- **The classifier keeps calling `tokenizeMacroArguments`.** Tickets 16 and 17 need `argumentIndex` and `earlierArguments`, and the cost is one lex of the body up to the cursor. Tokens come from the erased text, as the parser's do. An unclosed `/*` or `//` stays a bareword token: `in` is `comment` there, and ticket 07 stops completions inside comments, so nothing reads that index.

Tests: a table of tag locations and references in `parser.test.ts` (`[ab a]`, `[a b a]`, `[ a ]`, `[]`), and rows for `[ tag-1 ]` and `[]` in the client's `twee-parser.test.ts`.

## T3LT changes

- `shared/src/macros.ts`: `sc2MacroBody` is now built from the exported `sc2MacroBodyPieces`, so the completion classifier can step through the body's alternatives one at a time. The pattern string is unchanged, so nothing changes in behavior and there's nothing to reproduce. Upstream only if T3LT wants the pieces too.
- `sc2/sc2-patterns.ts`: `sc2MacroNamePattern` is exported. No change in behavior.
