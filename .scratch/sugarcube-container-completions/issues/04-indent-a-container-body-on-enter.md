# 04: Indent a container's body on Enter

**What to build:** Enter between a container's opening and closing tags puts the cursor on an indented line of its own, with the closing tag on the line after. Add an `onEnterRules` entry to `syntaxes/twee3.sugarcube-2.language-configuration.json`.

**Blocked by:** none

**Status:** ready-for-agent

- [ ] `<<if $x>>|<</if>>` expands to three lines, using the editor's tab or space settings
- [ ] Works when the opening tag is already indented, and when its arguments contain `>` (`<<if $a > 1>>`)
- [ ] `<<if $x>>text|<</if>>` and `<<if $x>>|text<</if>>` get an ordinary new line
- [ ] Works between `<<script>>` tags, where VS Code may use the embedded JavaScript's rules. If it can't, record that here.
- [ ] Tested in real VS Code (`npm run test:vscode`)
- [ ] CHANGELOG entry
