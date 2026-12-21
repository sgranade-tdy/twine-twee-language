# Passage names in SugarCube script code

**Status:** needs-triage

Passage names that script code passes to SugarCube's API aren't indexed as passage references. Examples include `Engine.play("X")`, `Story.get("X")`, `Story.has("X")`, `Engine.goTo` and `Config.passages.start = "X"`. This affects story JavaScript `.js` files, `script` passages and `<<script>>` alike. So:

- F12 on `"X"` doesn't reach passage `X`.
- Find All References and rename for passage `X` miss these uses, so a passage rename leaves them pointing at the old name.
- A name with no passage isn't reported as a missing passage.

Found while grilling ticket 03's gaps in `../sugarcube-widget-navigation/` (2026-12-21). It's a separate feature from those gaps, so it's left for triage.

## Open questions

- Which API calls and arguments take a passage name? Check SugarCube v2.37.3 (`Engine`, `Story`, `Config.passages`, `Save`, `UI`/`Dialog`, `State`), citing the tag.
- Should a literal name with no passage get the `MissingPassage` diagnostic? Script code may build names or test with `Story.has`, as with `Macro.has` in ADR-0011.
- Does this need an ADR alongside ADR-0008 through ADR-0011 (literal names in script code define or reference symbols)?

## Comments
