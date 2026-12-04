# SugarCube audio macros and `SimpleAudio` calls define audio IDs

Status: accepted; extends ADR-0009

SugarCube's audio macros name tracks, groups and playlists by ID, and nothing
indexed those IDs, so `<<audio "b` completed nothing. Audio tracks, audio
groups and playlists each get their own symbol kind, as templates did
(ADR-0009).

A literal ID defines one: the first argument of `<<cacheaudio>>` (track),
`<<createaudiogroup>>` (group) or `<<createplaylist>>` (playlist), as a quoted
string or a bareword SugarCube reads as a string, or the first argument of
`SimpleAudio.tracks.add`, `groups.add` or `lists.add` in script code, under
ADR-0008's rules for literals, spellings and shadowing. An ID SugarCube rejects
defines nothing: a track ID with a colon or whitespace, a group ID without a
leading `:` or with another colon or whitespace, or a reserved group (`:all`,
`:looped`, `:muted`, `:paused`, `:playing`, `:stopped`, `:not`). Definitions
are indexed whatever format version a project targets.

A literal ID is a reference in the first argument of `<<track>>` (track),
`<<playlist>>` and `<<removeplaylist>>` (playlist) and `<<removeaudiogroup>>`
(group). The first argument of `<<audio>>` and of `SimpleAudio.select` is an
audio selector: each whitespace-separated ID in it is a reference, including
group IDs written together (`:ui:sfx`) and the IDs inside `:not(…)`. Reserved
groups are offered as completions in a selector but never indexed.

Which kind of ID a macro's first argument takes comes from a table keyed by
macro name, not from new T3LT parameter types. No audio macro takes an ID in
a later argument, so the table has no argument index. Those would change
adapted T3LT code, which has to go upstream, and would mean typing
`<<audio>>`'s whole option list.

There is no diagnostic for an undefined ID. SugarCube fails on one at runtime,
but a project can define IDs with computed names (`<<cacheaudio _id …>>`),
which would be reported falsely. A diagnostic can be decided separately.
