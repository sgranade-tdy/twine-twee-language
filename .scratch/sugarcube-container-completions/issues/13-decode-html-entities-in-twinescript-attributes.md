# 13: Decode HTML entities in TwineScript attributes

**What to build:** The browser decodes HTML entities in an attribute before SugarCube evaluates it, so `data-setter="$n to &quot;a&quot;"` sets `$n` to `"a"`. We parse the undecoded text. Decode it first, and map every position back to the source.

**Blocked by:** none (12 is done)

**Status:** needs-triage

**Start here:** `decodeHtmlEntities` and `splitAttributeValue` (`sugarcube-html-entities.ts`), `parseHtmlAttributesAndDirectives` (`sugarcube-parser.ts`), and `tokenizeTwineScript` (`sc2/sc2-twinescript.ts`).

## What happens now

- `data-setter="$n to &quot;a&quot;"` gets a false "Incomplete expression after the operator 'to'". `quot` and `a` are indexed as if they were names in the code.
- `@title="$n &gt; 1"` gets a false "Incomplete expression after the operator '&'".
- After ticket 12, `data-passage="&quot;Room &quot; + $n"` in markup is indexed as nothing, so Find References and Rename miss `$n`.

## Decisions

- This covers `data-setter`, attribute directives (`@attr`, `sc-eval:attr`), and a `data-passage` value in markup that decodes to TwineScript.
- `StoryInterface` isn't affected, as SugarCube doesn't evaluate its attributes.
- Decode the same entities as ticket 12.

## Open questions

- How to map positions back. `tokenizeTwineScript` already maps desugared text to its source, so the decoder may be able to feed the same mapping. Replacing an entity with its character and padding with spaces doesn't work, as it splits operators like `&amp;&amp;`.
- Whether completions inside these attributes should decode the text before the cursor too.

## Acceptance

- [ ] The examples above get no warning, and `$n` is a reference at its place in the source
- [ ] Diagnostics after an entity in the value are at the right place
- [ ] Find References and Rename include variables in these values, and Rename leaves the entities alone
- [ ] Values without entities are parsed as before
- [ ] CHANGELOG entry
