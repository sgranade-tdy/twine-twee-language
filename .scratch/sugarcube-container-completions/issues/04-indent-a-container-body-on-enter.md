# 04: Indent a container's body on Enter

**What to build:** Enter between a container's opening and closing tags puts the cursor on an indented line of its own, with the closing tag on the line after. Add an `onEnterRules` entry to `syntaxes/twee3.sugarcube-2.language-configuration.json`.

**Blocked by:** none

**Status:** done

- [x] `<<if $x>>|<</if>>` expands to three lines, using the editor's tab or space settings
- [x] Works when the opening tag is already indented, and when its arguments contain `>` (`<<if $a > 1>>`)
- [x] `<<if $x>>text|<</if>>` and `<<if $x>>|text<</if>>` get an ordinary new line
- [x] Works between `<<script>>` tags, where VS Code may use the embedded JavaScript's rules. If it can't, record that here.
- [x] Tested in real VS Code (`npm run test:vscode`)
- [x] CHANGELOG entry

## Comments

- 2026-12-26: Done, but the JSON entry wasn't enough. The extension already registered its own Enter rules (`setLanguageConfiguration`) when the server sent the macro list, and VS Code uses those *instead of* the JSON's. They split `<<if $x>>text|<</if>>` and didn't know story macros. They're now in `client/src/sc2-enter-rules.ts`, which starts with the same rule as the JSON. The JSON's applies until the macro list arrives.
- They were also lost if the macro list arrived before the client had worked out the story format's language, which happened every time in the tests on VS Code 1.91. They're now always registered for `twee3-sugarcube-2`.
- `<<script>>` works. The SugarCube grammar doesn't treat its body as embedded JavaScript, so VS Code uses the SugarCube rules.
- The rule can't check that the two tags have the same name. The extension's version skips known macros that aren't containers, so `<<set $y to 1>>|<</if>>` gets an ordinary new line. A story macro that isn't a container still makes three lines there.
- Decided after review: in `<<if $a>>|<<if $b>>x<</if>>` the outer `<<if>>` is still open, so Enter indents. This pairs up one level of same-name tags; deeper nesting on one line gets an ordinary new line. After a child tag whose container closes on the same line (`<<else>>b|<</if>>`), Enter also adds an ordinary new line.
- For 05 and 06, whose tests also type: typing needs window focus, so `run.ts` runs the suites that type one at a time. VS Code ignores Enter rules until it has tokenized the lines above the cursor, so `pressEnter` in `startup.ts` changes only the text below the passage header.
