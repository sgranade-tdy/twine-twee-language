# 06: Remove the extra `>>` typed in a template

**What to build:** when typing `>>` in a completed template gives `<<for x>>|>><</for>>`, delete the second `>>`. Uses 05's change listener and setting.

**Blocked by:** 02, 05

**Status:** ready-for-agent

- [ ] Completing `for`, then typing `x>>`, gives `<<for x>>|<</for>>`
- [ ] Applies only when the typed `>>` ends a container's opening tag and `>>` plus that container's closing tag come directly after it
- [ ] Doesn't also insert a second closing tag
- [ ] Nothing is deleted when the setting is off
- [ ] Tested in real VS Code
- [ ] CHANGELOG entry
