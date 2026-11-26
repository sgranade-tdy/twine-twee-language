# Warn on `Setting` methods newer than the project's SugarCube version

**Status:** needs-triage

`Setting.addValue`, `Setting.getValue` and `Setting.setValue` were added in SugarCube 2.37.0, `Setting.addRange` in 2.26.0 and `Setting.addHeader` in 2.7.1, per the History notes in SugarCube 2.37.3's docs (checked 2026-11-26). A story that targets an older version and calls them fails at runtime, but the extension gives no warning. ADR-0008 recognizes these calls whatever the format version, so it doesn't cover this.

The SugarCube parser already emits version-gated diagnostics in TwineScript (for example, `StoryShare` and `bookmark` deprecated as of 2.37.0). These calls usually appear in script code instead.

## Open questions

- Should the warning cover script code (Story JavaScript, `.js` files, `script` passages, `<<script>>` blocks), TwineScript, or both?
- Should it extend to other APIs added after the oldest supported 2.x version, rather than just `Setting`?
- What severity: warning or hint?

## Comments
