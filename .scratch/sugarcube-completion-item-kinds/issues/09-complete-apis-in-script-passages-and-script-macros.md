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

Version gating and the deprecation filter apply as they do in macros. Sigils aren't variables in plain JavaScript, so the `$`/`_` story variable completions don't belong in a script passage. Roots that reach story variables without a sigil (`State.variables.`, ticket 18) do belong there: route `script` sites to the variable generator for those paths. Ticket 18 lands first (lane F), so this ticket adds the routing and a `State.variables.` test in a script passage.

Also offered in script code, but not in macro expressions:

- **Task objects** (`prerender`, `postdisplay`, ...), the pre-2.31.0 way to add tasks. The deprecation filter hides them from 2.31.0 on. Their completion kind is `Variable`, the same as `setup` and `settings`, since a script adds properties to them the same way. Ticket 02 left `task-object` unmapped, so this ticket maps it.
- **`JSON.reviveWrapper`**, which a class's `toJSON` uses. The deprecation filter hides it from 2.37.0 on, when `Serial.createReviver` replaces it. `apiIntroducedIn` leaves out host-object members today, so this needs a way to include SugarCube's own members of `JSON` without offering the host object's (`JSON.parse`).

A `<<script TwineScript>>` body is TwineScript, so it also gets story variable and property completions, as a macro expression does. The repo's `<<script>>` definition (`macros/scripting.ts`) already models the language argument.

**Blocked by:** 24 (Build a completion context classifier), which recognizes script code and its language

**Status:** done

- [x] Each row of the table above has a test
- [x] Completions in a script passage are version-gated and deprecation-filtered
- [x] `prer|` in a script passage offers `prerender` (kind `Variable`) at 2.30.0, and nothing at 2.31.0
- [x] `JSON.re|` in a script passage offers `JSON.reviveWrapper` at 2.36.0, and nothing at 2.37.0
- [x] Neither task objects nor `JSON.reviveWrapper` are offered in a macro expression
- [x] `$go|` in a `<<script TwineScript>>` body offers `$gold` when the project sets it, and doesn't in a plain `<<script>>` body
- [x] `<</s|` in a `<<script>>` body still offers only `script` (ticket 28), not `setup`

## Comments

- 2026-12-03: Ticket 18 landed first. `generateVariableAndPropertyCompletions` takes any `Path` and handles the state roots (`State.variables.`, `variables().`, `State.temporary.`, `temporary().`), so route `script` sites to it for non-sigil roots. This ticket owns the test that `State.variables.go|` in a script passage offers `gold`; today it offers nothing.
- 2026-12-04: Ticket 28 has landed (lane D). In the classifier's script branch (`classifyCompletionContext` in `sugarcube-completion-context.ts`), `closeNameSiteAt` runs before the `script` site: a position after `<</` and any word characters in a `<<script>>` body is a `macro-close-name` site with `closable` holding only the open `<<script>>`. Keep that order when this ticket routes `script` sites to the API and variable generators, so `<</s|` offers `script` and not `setup`. Ticket 28 left the test row showing this to whichever of 09 and 28 landed second, which is this ticket: add `<<script>>x<</s|` → `["script"]` to the completions table, beside 28's rows. Script passages are unaffected: 28 keeps `<</` there a `script` site, since a script passage has no macros.
- 2026-12-04: Done in lane E. `generateScriptCompletions` in `sugarcube-completions.ts` handles `script` sites: TwineScript gets what a macro expression gets, and JavaScript gets the same minus paths that start with a sigil. Both add the script-only APIs, which `sugarcube-api.ts` exports as `scriptOnlyApiIntroducedIn` (task objects, and host-object members without the host object, so `JS|` doesn't offer `JSON` and `JSON.p|` doesn't offer `JSON.parse`). The `macro-close-name` site still comes first, so `<<script>>x<</s|` offers only `script`. In a script passage, ticket 28's `:: P [script]` / `<</|` row became `<</setu|` → `setup`, since an empty path in script code now offers every API, as `<<= |` already does. Not done: script sites have no lexical spot, so a path inside a string or comment in script code still gets APIs. The classifier would need `lexicalSpotAtEnd` for script code to fix that.
