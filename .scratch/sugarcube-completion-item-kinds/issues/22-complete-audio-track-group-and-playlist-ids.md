# 22: Complete audio track, group and playlist IDs

**What to build:** the audio macros complete the IDs the project defines: track IDs from `<<cacheaudio>>`, group IDs from `<<createaudiogroup>>`, and playlist IDs from `<<createplaylist>>`. Today none of these IDs is indexed, so `<<audio "b` offers nothing, and an author has to remember each ID's spelling.

Reproduce in a passage, SugarCube 2.37.3, in a project with `<<cacheaudio "bgm" "a.mp3">>` and `<<createplaylist "pl">><<track "bgm">><</createplaylist>>` (`|` is the cursor):

| Typed | Today | Expected |
| --- | --- | --- |
| `<<audio "b\|` | nothing | `bgm` |
| `<<audio "\|` | 39 API names | the track and group IDs |
| `<<track "\|` (inside `<<createplaylist>>`) | 39 API names | the track IDs |
| `<<playlist "\|` | 39 API names | `pl` |

This needs new indexed symbols for the IDs. With those, misspelled IDs could get a diagnostic, and IDs could get go-to-definition. Those are separate tickets if wanted. Check SugarCube's docs for the ID rules (group IDs and their `:` prefix, which macros take which kind of ID) before building.

## Open questions

- Is this worth new symbol kinds, given how many stories use SugarCube's audio macros?

**Blocked by:** 07 (Respect strings and comments in macro arguments)

**Status:** needs-triage

- [ ] Each row of the table above has a test
