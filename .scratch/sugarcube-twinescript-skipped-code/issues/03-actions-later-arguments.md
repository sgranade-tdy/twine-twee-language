# 03: Index every argument of `<<actions>>`, and define `<<choice>>`

**What to build:** `<<actions>>` indexes only its first argument. `<<actions $q $r>>` gives a variable reference to `$q` but not `$r`, and `<<actions "a" "b">>` gives a passage reference to `a` but not `b` (`b` gets only a string token). A back-ticked later argument (``<<actions $q `$r`>>``) is indexed, because back-ticked expressions are tokenized whatever parameter type they match.

Cause: `choiceMacro` in `server/src/passage-text-parsers/sugarcube/macros/links.ts` is declared with `name: "actions"`. `macros/index.ts` builds the built-in macro table with `Object.fromEntries(builtins.map((el) => [el.name, el]))`, and `choiceMacro` comes after `actionsMacro` in `builtins`, so it replaces the real `<<actions>>` definition. `<<actions>>` is then validated against `<<choice>>`'s signature (`"passage |+ text"`, `"link"`, `"image"`), and every argument after the first matches `text`. As a side effect, there is no built-in definition for `<<choice>>` at all: no hover, no argument validation and no passage references for its arguments.

A probe with `<<actions>>`'s own signature (`"passage &+ ...passage"`, `"link &+ ...link"`, `"image &+ ...image"`) passed through `getSugarCubeParser(undefined, { allMacros })` indexes every argument: `<<actions $q $r>>` gives `$q` and `$r`, and `<<actions a b c>>` gives passage references to `a`, `b` and `c`. The T3LT validator (`sc2/t3lt-parameters.ts`) handles the repeat correctly, so the fix should only need the macro definitions.

Found while reviewing `01-passage-argument-variables.md` (2026-11-26).

**Blocked by:** none

**Status:** done

- [x] `choiceMacro` is named `"choice"`, and both `<<actions>>` and `<<choice>>` resolve to their own definitions.
- [x] `<<actions $q $r>>` gives variable references to `$q` and `$r`, and no passage reference.
- [x] `<<actions "a" "b">>` and `<<actions a b>>` give passage references to `a` and `b`.
- [x] `<<choice $q>>`, `<<choice "Next">>` and `<<choice "Next" "text">>` produce the references their signature gives (a variable reference for `$q`, a passage reference for `Next`, no passage reference for `"text"`).
- [x] A test fails if two built-in macros share a name, so this can't happen again unnoticed.
- [x] `npm test` is green.

## Upstream (twee3-language-tools)

`sc2/t3lt-parameters.ts` is adapted from twee3-language-tools (its `parameters.ts` and parts of `arguments.ts`). If the fix for this ticket changes any T3LT-derived code, record each change (file, what changed and why, with a minimal reproducing example) under a `## T3LT changes` heading on this ticket, so it can be offered back to that code base. If the fix stays in our macro definitions, as the probe suggests, write "No T3LT changes" there instead.

## T3LT changes

No T3LT changes. The fix renames `choiceMacro` to `"choice"` in `macros/links.ts` and adds `builtInMacroList()` to `macros/index.ts`, which a test uses to check that no two built-in macros share a name.
