# 12: Decode HTML entities in passage name attributes

**What to build:** The browser decodes HTML entities in an attribute before SugarCube reads it, so `data-passage="R&amp;D"` names the passage `R&D`. We index the undecoded text, so it gets a false "Cannot find this passage", and Rename and Find References miss it. Our own completions cause this when a name has the attribute's quote in it. Decode these names, and have Rename and completion write names that are safe in an attribute.

**Blocked by:** none (10 is done)

**Status:** done

**Start here:** `parseHtmlAttributesAndDirectives` and `parseStoryInterface` (`sugarcube-parser.ts`), `parsePassageReference` (`parser.ts`), `generateRenames` (`sugarcube-renames.ts`), and `generatePassageReferenceCompletions` (`sugarcube-completions.ts`). Read `docs/agents/symbol-pipeline.md` first.

**Seams:** `sugarcube-parser.test.ts` for the references, `sugarcube-renames.test.ts`, and the table of completed text in `sugarcube-completions.test.ts`.

## What happens now

- `data-passage="R&amp;D"` is indexed as `R&amp;D`. This applies to `data-passage` in markup, and to `data-passage` and `data-init-passage` in `StoryInterface`, where the false warning is new in ticket 10 and unreleased.
- Rename writes the new name as typed at every reference. Renaming `Menu` to `The "X"` turns `data-passage="Menu"` into broken HTML, and renaming it to `Main menu` turns `data-passage=Menu` into `data-passage=Main menu`, which names `Main`.
- Completion encodes only a quote that matches the attribute's. A passage named `A&amp;B` completes to a value that the browser reads as `A&B`.
- `parsePassageReference` uses the name's length for the reference's range and semantic token. Once decoded, the name is shorter than the text it came from, so the range needs the undecoded text.

## Decisions

- Decode numeric entities (`&#39;`, `&#x27;`) and `&amp;`, `&lt;`, `&gt;`, `&quot;`, `&apos;` and `&nbsp;`, all ending in `;`. Browsers know over 2,000 more, and a dependency for them isn't worth it.
- A reference's contents are the decoded name, and its range is the undecoded text.
- When writing a name in an attribute, encode a quote that matches the attribute's, and an `&` only where it would otherwise be decoded: before `#`, or before a name that ends in `;`, whether or not it's one we decode. `R&D` stays as it is. Rename and completion share one function for this.
- Rename adds double quotes to an unquoted value if the new name needs them.
- Rename needs to know how each reference is written: in double quotes, single quotes or no quotes in an attribute, or not in an attribute. Record that on the reference as a flag, like `shorthand`. `collateReferences` (`indexer.ts`) drops flags that it doesn't list.
- In markup, decide whether a `data-passage` value is TwineScript from its decoded text. If it is, and the value has entities, index nothing. Ticket 13 covers indexing it.
- `StoryInterface` never reads TwineScript, so there a decoded value is always a passage name. Trim it after decoding, as SugarCube does.
- Completion doesn't match a name against text typed with an entity it wouldn't write. Typing `R&amp;` doesn't offer `R&D`, but typing `R&` does.
- Links (`[[R&amp;D]]`) and macro arguments aren't attributes, so they stay as they are.

## Accepted costs

- A name written with another entity, like `&eacute;`, still gets the false warning.
- Browsers also decode some entities with no `;`, like `&copy 2`. We neither decode those nor encode an `&` that starts one.

## Acceptance

- [x] `data-passage="R&amp;D"` in markup, and in either attribute in `StoryInterface`, is a reference to `R&D`, with no warning if that passage exists
- [x] Each entity listed above is decoded, and any other is left as it is
- [x] The reference's range and semantic token cover the undecoded text
- [x] Find References and Rename include these references, from the passage's header or from any reference
- [x] Renaming to `The "X"` writes `The &quot;X&quot;` in double quotes, and `The "X"` in single quotes, in links and in headers
- [x] Renaming to `R&D` writes `R&D`, and renaming to `A&amp;B` writes `A&amp;amp;B` in attributes only
- [x] Renaming `data-passage=Menu` to `Main menu` writes `data-passage="Main menu"`, and to `Nav` writes `data-passage=Nav`
- [x] Completing a passage named `A&amp;B` in an attribute writes `A&amp;amp;B`
- [x] In markup, `data-passage="&quot;Room &quot; + $n"` gets no warning and no reference
- [x] Values without entities are indexed as before
- [x] CHANGELOG entry

## Comments

- Starting a rename from one of these attributes now offers the decoded name to edit (`prepareRename` in `renames.ts`). Editors otherwise offer the text in the range, so accepting `R&amp;D` would have renamed the passage to that.
- Numeric entities follow the browser's rules for odd codes: 128 to 159 are Windows-1252 characters, and invalid codes become U+FFFD.
