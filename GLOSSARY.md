# Context

Shared vocabulary for this repository. Use these terms as defined; don't drift to
the synonyms listed under _Avoid_.

This file is grown lazily — terms are added when a design decision actually
resolves them, not upfront.

## JavaScript error reporting

Twine passages embed JavaScript, which the extension's JavaScript parser parses
with Acorn. When parsing fails, the extension turns Acorn's syntax error into
something a Twine author can act on.

**Parse failure context**: the structured picture of a failed parse: source
text, Acorn's error, the parser state and the tokens. Rules read it rather than
Acorn's internals.
_Avoid_: "error info", "parse result".

**Parser state**: what Acorn's parser knows when it reports a syntax error: the
failing token, its span, and the delimiters still open. See ADR-0001. Distinct
from the parse failure context, which is built _from_ it.

**Rule**: a pure function from a parse failure context to an improved diagnostic,
or `undefined` if it doesn't apply. Rules are nearly data: each recognizes one
shape of mistake and carries a **mistake kind** naming it.

**Arbitration**: choosing among the rules that matched. Picks the candidate whose
position is closest to, and not after, Acorn's reported error position, with rule
priority as the tiebreak. _Avoid_: "priority", "ranking" — those name only the
tiebreak, not the mechanism.

**Mistake kind**: the internal tag a rule gives its diagnostic, naming the
mistake it recognized (an unclosed delimiter, an incomplete expression). It
isn't a diagnostic code on purpose: users can disable diagnostic codes, and a
code per mistake would let them silence single syntax errors.
_Avoid_: bare "kind", which the code uses for many unrelated tags.

**Span**: a start and end offset delimiting the text a diagnostic refers to.

## JavaScript symbol extraction

The other half of the JavaScript parser's job: finding the names in a passage's
JavaScript that belong to the _story_, so they can be indexed, cross-referenced
and renamed.

**Story variable**: a name that holds story state the author controls. How a
story variable is spelled depends on the code it appears in. In Chapbook
expression code (vars sections, inserts), a name unbound within the snippet is a
story variable; see ADR-0003. In SugarCube TwineScript (macro arguments, `<<set>>`,
`<<run>>`), a story variable is a sigiled name or is reached through a state
root; see ADR-0006. In script code (Story JavaScript, `script` passages,
script blocks, story script files, included scripts), a story variable is
reached only through the format's state API (SugarCube `State.variables.x`,
Chapbook `engine.state.get('x')`). The one exception is Chapbook, where a bare
name also counts if the project already defines that variable. _Avoid_:
"global", which names the heuristic rather than the thing.

**Sigil**: the leading character of a SugarCube variable name in twee: `$` for a
story variable kept in story state, `_` for a temporary variable cleared on each
passage. The sigil picks the store, so it's part of the variable's identity, not
its spelling. In TwineScript, a `$` or `_` after the sigil is part of the name,
so `_$x` is a temporary variable whose name is `$x`. Script code reaches the same stores through different state roots
and doesn't write the sigil (except inside `getVar`/`setVar` strings).

**Naked variable**: a sigiled SugarCube variable (`$x`, `_x`, with optional
`.prop`, `[0]`, `["key"]` or `[$var]` accessors) written in passage markup,
not TwineScript. SugarCube prints its value. The name is SugarCube's own (its
markup parser is `nakedVariable`). Sigils follow different rules in markup and
TwineScript: in markup `$$` is an escape that prints a literal `$`, so `$$x` is
no variable, but in TwineScript `$$x` is a story variable of its own
(`State.variables.$x`), not `$x`. _Avoid_:
"bare variable", since "bare" means an unbound name.

**Conditional reference**: a bare name in Chapbook script code that refers to a
story variable only when the project sets that variable elsewhere and no
root-level declaration in Story JavaScript binds it. Whether it counts can change
when other files change, without the name itself changing. _Avoid_: "candidate".

**State root**: an expression the story format provides that reaches story state
from script code or SugarCube TwineScript: SugarCube `State.variables`, `State.active.variables`, `State.temporary`, `variables()`,
`temporary()`, `SugarCube.State.*`, `getVar`/`setVar`, and Chapbook
`engine.state`. A binding that is initialized to a state root and never
reassigned is also a state root. _Avoid_: "accessor", "prefix".

**Alias**: a never-reassigned local binding that stands for the state root,
SugarCube story variable, story property, `setup` or `settings` object, or
property of those that it's initialized with (`const p = State.variables.player`,
`const { shop } = setup`). Its properties are the original's, so `p.hp` is a
reference to `$player.hp` and find-references and rename include it. Its own
name isn't a reference, so renaming `$player` doesn't change `p`. A copy
(`clone($player)`) isn't an alias, since it's another object.

**Host global**: a global the browser or a bundled library provides (`document`,
`location`, `$`), as opposed to JavaScript's own globals (`Math`, `parseInt`).
The JavaScript parser always excludes JavaScript's globals from story variables.
Each story format decides which host globals to exclude, because the answer
depends on how the format spells story variables. SugarCube's sigils can't
collide with a host global, but Chapbook's bare names can (`location`,
`history`).

**Story-format built-in**: a name the story format itself provides (`State`,
`setup`, SugarCube's `either()` and `visited()`). Not a host global. Per ADR-0003
the story-format parser decides which ones aren't story variables; it may hand
some to the JavaScript parser in the same exclusion set as its host globals.

**SugarCube export**: a member of the `window.SugarCube` object
(`SugarCube.State`, `SugarCube.setup`). Not every story-format built-in is an
export: `Template`, `LoadScreen` and `recall()` aren't, so
`SugarCube.Template` is `undefined`.

**API kind**: what sort of SugarCube API a catalog entry is: object, method,
property, `Config` setting, function, task object or story data object. A
namespace in an API object (`Save.browser`) is an object. The API kind
decides how a deprecated API's use is detected and which completion kind
the API is offered with. _Avoid_: bare "kind".

**MacroContext**: the object SugarCube passes as `this` to a custom macro's
handler, carrying the invocation's arguments, output and parse state
(`this.args`, `this.output`). It isn't a state root or story data, so its
members are never indexed. _Avoid_: "macro this", "macro object".

**Passage object**: SugarCube's runtime record of one passage (`Story.get()`'s
result), with members like `tags` and `text`. Not a passage name: `passage()`
and `State.passage` return the name, a string. It isn't story data, so its
members are never indexed. _Avoid_: bare "passage" for the object.

**Story script file**: a `.js` file matched by the project's `storySourceFiles`
(and not by `ignores`), compiled into the built story as Story JavaScript. Treated
as a `script`-tagged passage that happens to live in its own file. _Avoid_:
"external JS", "local JS".

**Included script**: a `.js` file that an `includeSourcePaths` entry names, holds
(if it's a folder) or matches (if it's a glob pattern), and that isn't matched by
`ignores` or in the build folder. It's copied alongside the built story, and runs
only if something loads it at runtime, such as SugarCube's `importScripts()`. _Avoid_:
"external JS", "local JS".

**Script-local declaration**: a root-level declaration (`var`, `let`, `const`,
`function`, `class`) in Story JavaScript: a story script file, a `script`
passage, or Twine's Story JavaScript. Both formats run Story JavaScript inside a
function, so the name stays local and passage code can't see it. A root-level
declaration in an included script isn't one, because the browser runs that file
as an ordinary script and the name becomes a global. _Avoid_: "global
declaration", "story global".

**Global export**: a static member write to `window` or `globalThis` in a story
script file, `script` passage or included script (`window.helper = helper`),
which makes the name a real global that passages can see. A write in a
Chapbook `[JavaScript]` block isn't one, since whether it has run depends on
which passages the reader has visited. Writes with a computed key or through
`Object.assign` don't count. _Avoid_: "re-export", "window assignment".

**Unbound name**: a bare name in passage code (SugarCube TwineScript or a
`<<script>>` body) that nothing in that code binds. It's never a story
variable; it matters only when it matches a script-local declaration that no
global export or included script makes global. _Avoid_: "bare variable",
"global reference".

In Chapbook, a bare name in passage code (an insert, a vars section or a
`[JavaScript]` block) can be a story variable (ADR-0005), so Chapbook has no
separate unbound name. Such a name is checked against script-local
declarations only when the project never sets a story variable with that name.

**Story property**: a member reached from a story variable, carried with the full
dotted path that reaches it. A property whose path can't be
spelled isn't a story property at all.

**Story data object**: a SugarCube story-format built-in whose members the author
defines and every passage shares: `setup` and `settings`. Its paths keep its name
as their root (`setup.items.sword`), unlike a state root's, which become sigiled
names. SugarCube's API objects (`Config`, `Save`) aren't story data objects, since
SugarCube fixes their members. _Avoid_: "object root", "indexed built-in variable".

**Setup property**: a member of the `setup` story data object, carried with its full
dotted path (`setup.items.sword`). Indexed like a story property, but it isn't
story state: SugarCube never saves it, and script code rebuilds it on every
page load. See ADR-0007. _Avoid_: "setup variable",
which suggests it's a story variable.

**Setting**: a member of the `settings` story data object (`settings.music`),
created in script code by a `Setting` call with a literal name
(`Setting.addToggle("music", …)`). The call is the setting's write, located on
the name inside the quotes. Indexed like a setup property. See ADR-0008.
_Avoid_: "setting variable", which suggests it's a story variable.

**Occurrence**: one appearance of a story variable or property at one location.
Every occurrence is indexed; the same name occurring five times is five
occurrences, because rename must rewrite all of them.

**Callee**: an occurrence of a story property that is the function being called,
by a call or `new` (`push` in `$arr.push(x)`). Callee-ness belongs to the
occurrence, not the name: `$quest.find(x)` and a bare `$quest.find` read are
indexed separately, so diagnostics can treat them differently.

**Built-in JS property**: a story property whose last path segment names
something every JavaScript value of some type already has, so a never-set
warning would be a false positive. Two kinds: **instance properties**
(`length`, `constructor`), exempt in any position; and **method names**
(`push`, `map`, `keys`), exempt only on a callee. A story format can add method
names of its own, as SugarCube does (`first`, `pushUnique`). Names an author
would naturally choose for their own data (`name`, `description`, `size`) are
deliberately left out, even though built-ins have them. Distinct from a host
global or story-format built-in, which are bare names, not properties.

**Assignment**: an occurrence the parser _counts_ as writing the name (`$x = 1`,
`$x.y = 1`), as evidence that the story variable gets set. Twine variables are
never declared, so this is the only creation signal the parser has. Three things
count: write-shaped syntax inside an **assignment context**, and occurrences a
story format forces to be writes (the Chapbook vars section, quoted SugarCube
receivers, `setVar`, `engine.state.set`). A quoted receiver (`"$p.stats"`)
writes its target path; its other names, like `_i` in `"$a[_i]"`, are reads. A
back-ticked or bare receiver names its target at runtime (`` `$target` `` holds
the name), so it records only reads. A write the parser doesn't count,
such as `<<print $x = 1>>`, is a read. _Avoid_: "definition", which implies a
declaration site that Twine JavaScript doesn't have.

**Removal**: an occurrence that deletes a story variable (`<<unset $x>>`,
`delete State.variables.x`). It isn't an **assignment**: deleting a variable
is no evidence that it gets set.

**Assignment context**: a construct whose purpose is to set state (`<<set>>`,
`<<run>>`, a setter link), so write-shaped syntax inside it (`=`, `++`/`--`,
destructuring and `for` targets) counts as an assignment. Outside one, an
assignment is more often a `==` typo or a side effect buried in a read, so the
parser under-reports.

**Declaration**: a JavaScript binding form: `var`/`let`/`const`, `function` or
`class`. Every story format keeps declarations out of story state, so a
declared name is never a story variable, even at the root of a script.

**Resolvable chain**: a member expression whose every segment has a statically
known name, rooted in an identifier. `$a.b['c']` is resolvable; `$a().b` and
everything after a computed segment in `$a[i].b` are not. Unresolvable segments
are dropped rather than guessed at, because a property indexed under the wrong
prefix renames the wrong thing.

**Opaque assignment**: an assignment whose value could be an object of unknown
shape — a call, `new`, a member access or identifier that isn't a story
variable, `this`, a `for…range` value, a quoted SugarCube receiver's target
path, or a conditional/logical expression with any such branch. It marks the
assigned path as **opaque**: never-set warnings are suppressed for every story
property beneath it, project-wide, even if a literal assignment elsewhere gives
the path a known shape. Literals, arithmetic, comparisons and string building
are not opaque, so `$x.foo` after `$x = 5` still warns. A branch that is the
assigned path itself (`$inv = $inv || {}`) is ignored. `Object.assign` judges
its sources the same way, so `Object.assign($inv, fn())` makes `$inv` opaque,
though it doesn't count as setting `$inv`. A state root never becomes
opaque, even as the target of `Object.assign`. _Avoid_: "untyped", "any", which
imply a type system the parser doesn't have.

**Shape source**: a story variable, story property or setup property whose
shape another path copies, by plain assignment (`_p = $player`), `clone()`,
object spread (`{...$base, a: 1}`), or `Object.assign`
(`Object.assign($inv, $base)`). A path can have several shape sources; a
property beneath it counts as set if any source sets it, and the path is opaque if any source is.
It affects never-set warnings and property completion, but doesn't make the two
paths the same symbol, so find-references, go-to-definition and rename never
follow it. _Avoid_: "alias", which is a local binding to the same object.

## SugarCube markup

**Non-markup passage**: a passage whose text SugarCube never reads as markup,
because it's something else (a `script` or `stylesheet` passage, a media
passage, `StoryData`, `StoryTitle`, or `StoryInterface`, which is HTML) or
because it's skipped (tagged `annotation` or `Twine.private`). Its name and tags
still count as the project's. _Avoid_: "raw passage", "ignored passage", which
fits only the skipped ones.

**Container body**: the text between a SugarCube container macro's opening
tag and the closing tag that ends it. A `<<script>>` body is a container
body whose text is code, not markup. _Avoid_: "contents", "inner text".

**Body boundary**: the raw closing macro tag (`<</X>>` or `<<endX>>`) that
ends the body of a container X open at a position, after raw same-name
macro tags inside the body nest. SugarCube looks for it in the raw text, so
a comment or no-parse block can't hide it.

**Claimed markup**: markup SugarCube takes whole when it starts before any
unparsed text or macro tag: a link, image, HTML tag, `<svg>` tag, `@@`
style's CSS, naked variable with its accessors, URL, or `//` italics. A link
or image SugarCube rejects claims only the opener its pattern matched
(`[[x`, `[img[`). _Avoid_: "shield", "first-matched markup".

**Unparsed text**: a comment (`/* */`, `/% %/`, `<!-- -->`) or no-parse
block (`{{{ }}}`, `"""`, `<nowiki>`, `<html>`, `<script>`, `<style>`) that
hides markup and macros. It counts only if it starts outside any complete
macro tag or claimed markup and ends before the next body boundary. An
opener inside a macro tag or claimed markup is part of it, and one cut off
by a boundary is plain text.
_Avoid_: "erased text", which names our implementation.

**SVG block**: an `<svg>` element through its matching `</svg>`, counting
nested `<svg>` tags. SugarCube inserts it as raw HTML: macros and markup
inside don't run, and only `<a>` and `<image>` elements with a
`data-passage` attribute get SugarCube's special attributes and attribute
directives. That exception is why it isn't unparsed text, unlike an
`<html>` block. An `<svg>` with no matching close is dropped, and what
follows it is parsed. _Avoid_: "SVG tag", which is only the opening tag.

**Hidden macro**: a complete tag for a known macro that starts inside
claimed markup or sits inside an SVG block. SugarCube outputs it as text and
never runs it. A tag whose first `<` a rejected link's opener claimed
(`[[<<print 1>>`) is hidden too. _Avoid_: "ignored macro", "shielded
macro".

**Special attribute**: an HTML attribute SugarCube acts on: `data-passage`
(a link or media passage) and `data-setter` (TwineScript run when the link
is used). In `StoryInterface`, it's an attribute that names a passage to show
in the element: `data-passage` or `data-init-passage`. Names match in any case.

**Attribute directive**: an `@` or `sc-eval:` prefix on an HTML attribute
name, which makes SugarCube evaluate the value as TwineScript and set the
attribute without the prefix (`@title="$name"`). Not allowed on
`data-setter`.

**Inert macro tag**: a same-name opening tag of an open container that
SugarCube counts while it looks for that container's body boundary but never
runs, because unparsed text, claimed markup, an SVG block or a `<<script>>`
body hides it; or the closing tag that pairs with one. A hidden tag of any
other name doesn't count at all. A hidden macro can also be inert.
_Avoid_: "dead macro", "skipped macro".

**Story macro**: a macro the project itself defines, either a widget or a
`Macro.add` call in script code. A `Macro.add` macro whose definition has
`tags` is a container, and the names in `tags` are its child tags. An alias
(`Macro.add("b", "a")`) is a container if the macro it copies is. A story macro
can also be declared in a T3LT config file, which makes it a custom macro too.
_Avoid_: "custom macro" for a macro that no config file declares.

**Widget**: a macro the author defines in a passage tagged `widget` with
`<<widget "name">>`, as opposed to a built-in macro or a custom macro
declared in a T3LT config file. A widget is defined once and used by name
like any other macro. _Avoid_: "known macro" or "custom macro" for widgets.

**Unknown macro**: a macro tag, or the target of an alias (the `"a"` in
`Macro.add("b", "a")`), whose name is neither a built-in macro, a custom macro
declared in a T3LT config file, nor a story macro defined anywhere in the
project. SugarCube reports an unknown tag as an error when the passage renders,
and throws on an unknown alias target at startup.

**Template**: a named piece of markup or a function a SugarCube project adds
with `Template.add` (2.29.0 on) and inserts in markup as `?name`. An unknown
`?name` is plain text, not an error. _Avoid_: "template literal", which is the
JavaScript string form.

**Audio track**: a SugarCube sound a project caches under an ID
(`<<cacheaudio>>`, `SimpleAudio.tracks.add`). A track ID has no colons or
whitespace.

**Audio group**: a named set of audio tracks (`<<createaudiogroup>>`,
`SimpleAudio.groups.add`). A group ID starts with `:`. SugarCube reserves
`:all`, `:looped`, `:muted`, `:paused`, `:playing`, `:stopped` and `:not`.

**Playlist**: an ordered list of audio tracks (`<<createplaylist>>`,
`SimpleAudio.lists.add`), with its own ID. _Avoid_: "list", which the
`SimpleAudio` API uses but is too generic.

**Audio selector**: the string `<<audio>>` and `SimpleAudio.select` take:
track and group IDs separated by whitespace, with `:not(…)` to exclude
tracks from a group.

## Diagnostics

**Diagnostic code**: a named kind of diagnostic, with a default message,
severity and tags (such as deprecated). User-facing and individually
disableable, which is why codes stay coarse. A code groups problems by what
the author would do about them, not by the kind of thing they're in: one code
covers every deprecated item that still works, whether it's a macro, a
variable or an API, and a deprecated item that fails at runtime gets a
different code so that disabling deprecation warnings can't hide it.
Something too new for the project's story format version splits the same
way: one code when using it fails, another when the story format quietly
ignores it.

**Fix**: a text replacement that a diagnostic offers as a quick fix to repair
the problem it reports. Offered only when applying it gives code the story
format accepts; otherwise the diagnostic offers none, and its message doesn't
suggest one. A diagnostic can offer several fixes, and at most one is
preferred: the one an editor's auto-fix applies. Disabling a diagnostic isn't a
fix.

**Drop-in replacement**: a SugarCube API path, variable or macro that can
replace a deprecated one without changing behavior (`Save.browser.slot.save`
for `Save.slots.save`, `<<silent>>` for `<<silently>>`). A replacement that's
only suggested, such as a custom macro's suggested alternatives, isn't a
drop-in. Only deprecations with one get a fix; for a `Config`
setting, only an assignment does, unless the new setting also reads the
same value as the old one. `_args` is one for `$args` only in a widget that
never assigns a new value to `$args` as a whole.

## Story builds

**Content passage**: a passage that the built story has as a passage (a
`tw-passagedata` element), so the only sort that can be the starting passage.
`passageKind` is the rule. The story format may still skip it, as SugarCube does
one tagged `annotation`, so a content passage can be a **non-markup passage**.
_Avoid_: "ordinary passage", "normal passage".

**Special passage**: `StoryTitle` or `StoryData`, which tell the build about the
story and aren't in it as passages. Passages that a story format gives a meaning
to, like SugarCube's `StoryInit`, are content passages; what's special is the
name, so call it a **special passage name**.

## Workspace files

**Resolved file sets**: the three URI lists the client resolves from the
project's configuration: Twee files, story script files and included scripts.
_Avoid_: "project files", which suggests every file in the folder.
