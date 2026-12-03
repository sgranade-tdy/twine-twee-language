# 09: Complete APIs in script passages and `<<script>>` bodies

**What to build:** SugarCube API, function and story data object completions work in JavaScript: `script`-tagged passages (Story JavaScript) and `<<script>>` bodies. That's where most API use happens (`Config.*`, `Setting.add*`, `Macro.add`, `setup.*`), and SugarCube evaluates both with its APIs in scope. Today neither gets any.

Both become deferred `javascript` embedded documents (`parseAsJavaScript` in `sugarcube-parser.ts`). The server has no JavaScript language service (`getLanguageService` in `embedded-languages.ts` covers json, css and html), so those documents go to SugarCube's `generateCompletions`, which ignores its `deferredEmbeddedDocuments` parameter. Its line scan then looks for a macro's `<<`, finds none, and returns nothing.

Reproduce through the full server `generateCompletions` (`server/src/completions.ts`), SugarCube 2.37.3 (`|` is the cursor):

| Passage | Today | Expected |
| --- | --- | --- |
| `:: S [script]` / `Sa\|` | nothing | `Save` |
| `:: S [script]` / `Save.b\|` | nothing | `Save.base64`, `Save.browser` |
| `:: P` / `<<script>>` / `Sa\|` / `<</script>>` | nothing | `Save` |
| `:: S [script]` / `const a = "<<";` / `Sa\|` | `Save`, by accident: the scan takes the `"<<"` in the string for a macro opening | `Save`, found because it's script |

Version gating and the deprecation filter apply as they do in macros. Sigils aren't variables in plain JavaScript, so the `$`/`_` story variable completions don't belong in a script passage.

## Open questions

- Ticket 02 keeps task objects (`prerender`, ...) out of completions. In script code they're the pre-2.31.0 way to add tasks. Offer them in scripts before 2.31.0?
- `JSON.reviveWrapper` (deprecated in 2.37.0) is a SugarCube API that's only useful in script code (a class's `toJSON`). It's never completed, because `apiIntroducedIn` leaves out host-object members. Offer it in scripts before 2.37.0?
- `<<script>>` takes a language argument in 2.37.0 (`<<script TwineScript>>`). Does a TwineScript body also complete story variables?

**Blocked by:** 02 (Give API completions their catalog kind)

**Status:** needs-triage

- [ ] Each row of the table above has a test
- [ ] Completions in a script passage are version-gated and deprecation-filtered
