# Paradox Town: how a short gets made (and checked)

> **Working on AIRunsEverything? Read `AI-CHANNEL.md` first.** It says which parts of this file apply there.

> **Before planning any shot list, read `FAULTS.md`** (Daniel, Dec 30, 2026): the faults that failed reviews and the fix that cleared each one. After every fix round, add the new faults and their fixes there.

This file and the Claude project doc `claude/production-checklist.md` hold the same checklist (synced Dec 4, 2026).

## Long-forms are back, on Paradox Town, made before the Short (Daniel, Dec 22, 2026)
Daniel, Dec 22, 2026: "For the videos that can be longforms we need to make it and then the shorts from it." On where they go: the main Paradox Town channel. On how many: "Just do it the way it needs to be done. Still 1 short and however many longforms. If there is a big break then we can go back to other shorts that have enough for a longform." This replaces the Dec 3 pause.
- **Still one Short a day** at 10:00 AM Central. Long-forms are extra: as many as the week's stories can carry, never a Short day skipped for one.
- **Which stories get one:** decide at the topic step. A story gets a long-form when it has at least **6 minutes of verified material that is not padding**: several distinct beats past the Short's hook, people with reasons for what they did, a turn or twist the Short has no room for, and real sources for each. Write that call and its reason under the topic in `topic-backlog.md`. A thin story is a Short only; never stretch one.
- **Order:** research and fact check the whole story once (`FACTCHECK.md` covers the long-form script; the Short's script is checked against the same file), then **build the long-form first** (16:9, 1920 x 1080): its world, sets, characters and props. **Then make the Short on those sets.** The Short is **re-shot in 9:16** on the long-form's world with its own cameras, not cropped out of the 16:9 frames.
- **The Short is written for itself,** with its own hook and voice line. It is not a 60-second slice of the long-form narration: a slice opens mid-story, and our Shorts lose viewers between 0:04 and 0:15 when lines 2 to 4 are weak (see "What the numbers say"). All Short rules below still apply to it unchanged.
- **Length of a long-form:** as long as the material holds, usually 6 to 10 minutes. Two subscribe asks (see the subscribe section). Chapters as before.
- **Upload:** both on `"channel": "shorts"` (Paradox Town). The long-form goes up first so its id exists; it publishes at **12:00 PM Central**, on or before the day of its Short. Its title does **not** carry `#shorts`. The Short's description then links it ("Full story:" + link), as the Nov 14 rule says; a Short with no long-form has no link. Each upload still needs its `"comment"`.
- **Review:** the long-form goes through the same plan check, contact sheet gate and independent review as a Short (`REVIEW.md`); `upload.yml` refuses any `shorts`-channel release without a `PASS` (or Daniel's override). The 3-failed-review cap counts per video, so the long-form and its Short each have their own.
- **Gaps:** when the schedule has a big break and no new story, go back to an already-posted Short whose story has enough for a long-form (Bomber Mountain, School Buses and Crater are the strongest so far) and make that long-form.
- **Credits:** a long-form voice is about 5,200 to 7,300 ElevenLabs credits against about 1,300 for a Short. Check the balance before the long-form voice; if it would not leave enough for the week's Shorts, the Shorts come first.
- **Measure it:** log each long-form's views and average view duration 7 days after it goes public (`/mnt/project-files/results/longform-results.csv`). The 20 old long-forms (on the channel now called AIRunsEverything, median about 5 views) had no audience behind them; these go to Paradox Town's. If the first four still sit near zero, tell Daniel with the numbers.
- The `explained` key stays retired: `upload.json` takes `"shorts"` (Paradox Town) or `"ai"` (AIRunsEverything, AI-experiment videos only). The 20 old history long-forms stay unlisted there.
- Older long-form lessons further down (16:9 boards on 1920, subscribe card on the right, captions, chapter tags, tracking shots) apply again. Where they speak of a long-form re-using a Short's shots (`R()`), the order is now the other way round: the Short re-uses the long-form's world.

## Long-form title and thumbnail (Dec 31, 2026)
Daniel approved this "thumbnail fix" on Dec 31: long-form browse and search traffic lives on title and thumbnail click-through, so every long-form gets a set title and thumbnail step.
- **3 titles and 3 thumbnail concepts per long-form.** Titles: under about 60 characters, curious but plain about the subject (a viewer knows it is school buses, a B-17, a diamond field), no `#shorts`, every claim backed by the video's `factcheck.md`, nothing the video doesn't deliver. Thumbnails: 1280 x 720 JPG, at most about 4 words of big text, each concept a different scene, framing or people, the thing people know shown big, faces whole, nothing through a head, the bottom-right corner (duration badge) clear. Look at each at full size and at 320 x 180.
- **Art from the video's own 3D sets.** Each long-form has `<Comp>Thumb`, `<Comp>Thumb2`, `<Comp>Thumb3` (specs `thumb`, `thumb2`, `thumb3` in its `story.ts`, usually a story shot held at one frame and re-aimed). `BROWSER_EXE=/opt/pw-browsers/chromium node scripts/stills.mjs <Comp>Thumb2 1 4 <dir>`, then `python3 scripts/thumb_longform.py <folder> 2 <dir>/f0004.jpg concept-2.jpg` adds the text (concepts listed in the script, with their factcheck claims); `--sheet <dir>` makes the side-by-side sheet, full size and small.
- **When:** for new long-forms, **before the script is written** (right after the topic and fact check), so the video delivers what the title and thumbnail promise. Long-forms already built (School Buses, Bomber Mountain, Crater, Dec 31) do it before upload.
- **Who picks:** an independent judge agent that did not make the options picks one title and one thumbnail. The builder never picks. Options and sheets go to `/mnt/project-files/longforms/titles-thumbs/<folder>/` (`options.md`, `concept-1/2/3.jpg`, `sheet.jpg`).
- **The pick goes in `thumbs/longform/<folder>.jpg`**, and its title into `upload.json`.
- **No long-form is uploaded without a finished title and thumbnail** (see "Uploading").

## What the numbers say: read before picking a topic or writing a script (Studio, Dec 21, 2026)
Lifetime Studio numbers for 42 Shorts. The per-Short table is `/mnt/project-files/results/shorts-results.csv` (project files, not this public repo). Small sample: treat the causes below as things to test.
- **The bar: stayed to watch 80% or more AND average percentage viewed 80% or more.** Only three Shorts cleared both (School Buses, Bomber, Crater), and they are our three most-watched. A good hook alone is not enough: seven Shorts had 78 to 85% stayed to watch but under 80% viewed, and none passed 1,600 views.
- **The viewers who stay past the first swipe leave between about second 4 and second 15.** In all eight retention curves checked, the steep drop is there and the line is nearly flat afterwards until the end card. Still watching at 0:30: Bomber 94%, Buses 92%, Crater 84%, Old Man 75%, Lake Mead 62%, Lost City 60%, Blimp 49%, Clark 49%.
- **So lines 2 to 4 get the same care as the hook (hypothesis, test it).** They keep showing the strange thing from line 1 and make it stranger. They do not restart the story with a biography or an itinerary. Weak: Clark ("His name was John J. Clark. Born in Canada in 1844, he enlisted..."), Blimp ("That morning in August 1942, the L-8 had lifted off from Treasure Island..."). Strong: Buses ("Kids rode to school in farm trucks, in buses of every color... in horse-drawn wheat wagons").
- **Script check before the fact check:** read only the lines spoken before 0:15. Each one must add a new surprise, problem or picture about the thing in line 1. Move birthplaces, ranks, full dates, second names and place names later, or cut them. At most one proper name and one date before 0:15 unless the name is the subject.
- **Topic:** a familiar everyday thing or a big physical object or event at the centre. Judge a topic by line 1 plus line 2, not by how good the full story is.
- **Log every Short** once it has been public 48 hours: add its row to the results table, and compare the 0:30 number with the opening that was used.

## First frame: the strangest moment, readable with the sound off (Daniel, Dec 26, 2026)
- **Frame 0 shows the strangest moment of the story**, not the setup before it: the drill going into the Liberty Bell's crack, the piano leg coming through the ceiling, the cows grazing round a half-built monument. If the strange thing happens late in the story, show it first and go back.
- **It makes sense with the sound off.** A viewer scrolling muted must see what is odd from the picture alone: the familiar thing big and recognisable, and the wrong or surprising detail visible on it. At most one short on-screen word or number may help (for example "1846"); it must not carry the idea alone, and it never sits on the subject (Hook rules below).
- **Check it at the plan check and again on the render:** look at frame 0 alone, small, without the narration, and write in one line what a muted viewer would think is happening. If that line isn't the strange thing, change the shot.
- Topic test running with this rule (Dec 26): five Shorts in a row on "a familiar thing people instantly picture, with a hidden story behind it" (School Buses is the model). Each is compared with the 1,275-view median after 7 days; about 3,800+ is a hit.

## What the review can block (Daniel, Dec 21, 2026)
Only a factual error or a fault a viewer would notice watching once on a phone blocks a Short. Everything smaller is a note: logged in the run's `notes-for-next-build.md`, not fixed for this Short. The test and the list are in `REVIEW.md`. Wherever a section below says "weak spot", "every fault" or "do not upload with a list of weak spots", it means **blocking** faults. The digest is still the builder's guide while building.

## Workflow stages added Dec 9, 2026 (Daniel adopted them from a 12-stage workflow; these come first)
Order for every new Short: **idea -> script -> fact check -> artifacts -> voice + align -> plan check -> contact sheet gate -> music -> render -> final pass -> independent review -> upload.** Everything below this section still applies. **Align with `public/<folder>/norender` in place**, so the Align workflow does not start the render before the plan check, the contact sheet gate and the music are done.
- **Ideas:** when pitching, score each idea out of 10 on hook strength, visual fit (can our characters show it in our world), artifact availability (real public-domain photos or documents to use as props) and crowding (the overlap check). Recommend only ideas at 8 or more on all four, each with a one-line cold-open hook.
- **Script:** stays at about 210-230 words for ~60 s (about 220 wpm; Daniel, Dec 9: "keep 220", not the workflow's 150). Word count under the script. One concrete visual moment per sentence; the hook in the first sentence.
- **Fact check (a gate, before the voice):** a fresh agent that did not write the script follows `FACTCHECK.md` and writes `src/videos/<folder>/factcheck.md`, first line `VERIFIED` or `NOT VERIFIED`, every claim and every on-screen label with its status and source. No voice until it says `VERIFIED`. On `NOT VERIFIED`: rewrite, new checker.
- **Real artifacts as props (optional, per Short):** a real photo, document, newspaper or map may appear only **inside the world**: a paper a character holds, a framed photo on a wall, a poster on a post, a slide on an in-world screen. Never a full-screen archival photo or a Ken Burns pan; if a beat can't be shown in-world, rewrite the beat. Each artifact once.
  - Code: `src/videos/bridge/artifact.ts`. `loadArtifact(folder, file)` + `makeArtifact(tex, kind)` builds it **at its real size** (photo 16.5 cm, letter 27.9 cm, newspaper 58 cm, framed 40 cm + frame, poster 91 cm, map 1.2 m, book 40 cm, screen 2.4 m on the long side; the picture keeps its own proportions), lit like the set (`twoTone`). Never scale it up to read better: move the camera in. A paper held by a standing figure is centred at `HOLD_Y` (0.9 m) with its top under `CHIN_Y` (1.2 m), hands on its side edges (checked on look-B cards Dec 9: at these heights a newspaper reads as a newspaper and the face stays clear).
  - In the world's `qa()`: `artifactScreen(name, artifactRect(a, cam), isSubject, people)` (fails full screen, too small to read when it is the subject, cut by the frame, or covering a face) and `artifactSize(a)` (fails a scaled artifact).
  - Sources: files in `public/<folder>/artifacts/`, logged in `public/<folder>/artifacts/sources.json`: `[{"file", "kind", "shows", "primary", "backup", "license", "licensePage", "licenseCheckedOn", "shot", "word"}]`. Licence must be public domain, CC0 or US government work, **read on the source page itself** (never from memory). No Getty, Alamy, Shutterstock or other stock sites. Long side 1000 px or more.
- **Plan check (before the contact sheet; Stage 7):** `node scripts/plancheck.mjs <folder> --stills`. Writes `shots.md` (every shot with its frames, time and words), `public/<folder>/timing.json` (words, cuts, labels) and `stills.json` (the middle frame of every shot). Fails on: the same camera angle twice in a row (same set, page and people, same direction, place and lens), a shot over 6 s whose camera does not move, `factcheck.md` missing or not `VERIFIED`, a label not listed as verified in it, and any artifact problem above. Fix and re-run until `PASS`. (Our pacing rule, a new setup every ~1.5 s, still applies; the 6 s rule is only a backstop.)
- **Contact sheet gate (before the render; Daniel, Dec 9: Claude approves it, not him):** push `stills.json` (Preview stills workflow; or locally `node scripts/stills.mjs <Comp> 0.5 <frames> <dir>` with `BROWSER_EXE`), then tile them: `python3 scripts/sheet.py <dir> contact_sheet.jpg 6 public/<folder>/contact-labels.json`. A **fresh** reviewer (`REVIEW.md`, "Contact sheet review") gets the sheet, the stills, the narration with shot numbers and the digest, and writes `reviews/<folder>-contact.md` with `PASS` or `FAIL` and fixes by shot number. Fix every fault, re-run the plan check and the stills of the changed shots, new reviewer, until `PASS`. Then render without waiting for Daniel. This does not replace the framing check, the by-eye pass or the independent review of the rendered MP4.
- **Music (Daniel, Dec 9: "yes background music"):** after aligning and before rendering, `python3 scripts/mix_short.py <folder> [bed]` writes `public/<folder>/mix.m4a`: one bed from the YouTube Audio Library set (pick it by mood; the script lists them) ducked 9 dB under the voice (about 16 dB below it; if the printed "music under voice" is less than ~15 dB below the voice, lower the bed with `--bed-db`, e.g. `--bed-db -12`), a whoosh on each whip cut, a thud on each stamp, mastered to -14 LUFS. Commit it before `render.json`; `render.yml` uses `mix.m4a` in place of `voice.mp3`. Open question: the Audio Library licence is for YouTube; check the track's licence before the same file goes to Facebook or Instagram.
- **Fixes:** one bad shot is re-rendered alone and spliced in (`render.json` range + `splice.json`), never the whole Short.
- **Outputs per Short:** `timeline.ts` (script), `factcheck.md`, `shots.md`, `public/<folder>/artifacts/` + `sources.json` (when used), `voice.mp3`, `timing.json`, the contact sheet review in `reviews/`, the rendered release.

## Start here: every mistake so far, by kind (digest, Dec 4, 2026)
Thirty Shorts and twenty long-forms went out with faults that Daniel caught afterwards, and one Short (Desmond Doss) was stopped before it went public. This is the short form of every lesson; the dated sections further down have the detail and the code. **Read this list before scripting, again before the first render, and tick it shot by shot before uploading.** Goal (Daniel, Dec 4): every video better than the last.

- (Yerkes fix 5, Dec 13) New fault kinds: see-through shadow-box wedges on far objects; black or unlit first frames after a light switch; beards that read as masks; near-identical setups in nearby shots; idle look-alike extras; secondary characters in the hero's colours; signs cut by any edge (roofs, stamps); objects behind sitting on heads (roof gaps, vanishing-point lamps, decks). Details under "Yerkes fix 5".
- (Clark fix 5, Dec 12) Rechecks only re-check listed faults; a published Short must also pass a full digest check (subject size, dead ground, setup length) before upload.

**How to start a new video**
- Copy `src/videos/doss/` (the newest world: it has the shared rope, the lying figures, the shared captions with muting, and the shared screen checks wired into `qa()`). A world copied from an older folder lacks them.
- Shared pieces live in `src/videos/bridge/` (`toon.ts` figures, `rope.ts`, `checks.ts`, `grass.ts`, `scenery.ts`) and `src/videos/shared/` (`Captions.tsx`, `SubscribeTag.tsx`). When a fix would help the next video, put it there, not only in the video's own folder.
- Paradox Town is Shorts only (Dec 3). Titles get a vidIQ score again (allowed since Dec 2).

**People**
- (Wind River, Dec 4) `neutral` and `stern` both read as bored, half-shut eyes at phone size: use `set`, `smile` or `nervous`, and look at one full-size still of every face before rendering.
- (Wind River) Two people handing something over stand about 1.1 m apart; further and both arms stretch. A hand on a child's shoulder needs the child within 0.5 m.
- (Wind River) A front-view figure cannot reach forward onto a desk in front of him: the hand ends up hidden behind it. Have him hold the paper up in his hand instead.
- (Wind River) White hair reads as a cap; a mid grey (`#8e8a86`) reads as hair.
- Every pose says what the person is doing. `sit` is only for someone really sitting (`seated: true`); kneeling is `kneel` or `kneel2`, lying is `lie` (a profile figure on its back). The check fails a bare `sit`.
- Hands are on what they hold, every prop, every shot. No arm longer than about 0.6 m: move the people closer.
- The face fits the line and stays consistent across a cut. `set` for effort and resolve, `pray` for prayer; `stern` reads bored, `smile_closed` is a grin, `shock` and `pained` near a grave or over a moustache read wrong.
- Nobody is half in frame, anywhere; nobody the shot is about is seen from behind; whoever the line is about shows their face.
- Walkers face the way they move; riders sit the way their story rides (`seat: "upright"`); people in a boat ride it; nobody stands on a seat, a grave or in a rock.
- Three people in a row doing nothing is not a scene: stage in depth, give each an action.
- The subject is big enough to read (a standing figure about 12 % of the frame height at the very least; aim for a fifth or more).
- People are who the line says they are (bars on a captain, glasses on Truman, the right flag, the right uniform). No sweat drops on hats or helmets.
- The dead and the hurt are never shown hurt; nothing playful over a grave or a death (no subscribe card, no grin).

**Props, ropes, water**
- A rope, cord or line never crosses a head, and crosses a body only if that person holds it or is tied into it. It is a smooth curve, it ends in a knot or a tie, and a sling is drawn as a sling (`harness`). The check fails the rest.
- Nothing floats, nothing passes through anything: supports reach the ground, rocks rest on it, trees keep clear of structures, cameras and cast.
- Every held prop reads as what it is at phone size; a round prop that doesn't read is cut. A thing being given is seen being given.
- Water is never one flat plane, runs the right way, is never blocky, and one body of water is one colour family. Liquid is at least as thick as an arm.
- Ice, rubble, wreckage and broken ground are irregular pieces, never boxes or cubes. Metal doesn't glow. A subject is never the colour of what is behind it.
- Wheels have all their spokes; paper on a table lies flat; everything on a table sits on it.
- (School buses) A vehicle's sign board seen from behind is a blank fin: paint the sign into the body (today's bus), or only show that side from the front.

**Sets**
- The set matches the line ("in prison" is a prison). Every thing the narration names is on screen when it is named, every party too.
- Big rock faces: no ruled strata, no crack lines, no flat facets, no rim shadows (wallpaper, torn paper, glass). Rocks read as stone (warm neutral shade, not blue).
- Ground near the camera: no hard round blotches, no bare flat lawn; a mown lawn is short (`Grass(..., 0.38)`); no grass through pads and floors.
- Skies are closed; distant slopes have texture; buildings sit on level ground with foundations; a reverse angle in a room has its fourth wall; a ceiling has a bottom face.
- A dark door between pale columns is a black rectangle between two heads. Small dressing reads as what it is; flags read correctly.
- Winter sets get pines only; no plants on a cliff face; a hill seen from its foot is concave or stepped.
- Shoot a group from above head height when the skyline is busy, so nothing on the horizon sits on a hat.

**Camera and frame (Shorts)**
- (Wind River) A horse in profile needs about 1.4 m of clear frame ahead of its saddle for the neck and head; check the nose against the frame edge.
- (Wind River) Two groups far apart (camps 80 m apart) only fit one picture when shot along the line through both: the near one big, the far one small.
- (Wind River) A camera 0.25 m off the ground is inside the grass; 0.6 m clears it.
- (Clark, Dec 11) A low close shot looking down at something on the ground has the near ground in its whole bottom half, and a narrow 9:16 lens (±9° at 30° fov) misses scattered stones: put one low feature (a rock mound under the subject's height) right on the line of sight 1.3-1.8 m from the lens, and check it in a still.
- (Wind River) No tree top on the skyline straight behind where people stand: leave a treeless gap in the far tree line behind every spot used for close shots.
- (Wind River) Lodges, tents and other tall props must be fully in or fully out of every close shot: place camps well outside the close shots' view.
- Usable picture: below 17 % (YouTube's top buttons), left of 84 % between 46 % and 84 % down (Like / Share), captions from 61 %. Heads and the thing the line is about live in what is left.
- A 9:16 frame is about ±14° wide: stage in depth, track anything that moves, look at the subject.
- Frame 0 is the subject big and readable and matches the frames after it; the first 3 s are three pictures; a new setup every ~1.5 s; no creeping push-ins.
- (Clark fix 5) No dead ground: the subject or a foreground thing reaches the bottom fifth of the frame in every shot; a subject a fifth of the frame or more (measure it). Sick in bed is the flat front card face up, seen from the foot of the bed; the subscribe card gets its own non-memorial last picture.
- Cameras stay above the ground, outside solids and armies, and are not shot through a lattice.
- A shot reused in 16:9 shows more: recheck it, its props and its reveal order.
- (School buses, Dec 6) Children are short: frame them from about 2 m up looking down a little, or their heads sit in the captions (61 %+). A big vehicle behind them fills the top; that is fine.
- (School buses) In a room set the wall of things on it sits low on screen when the camera looks level at head height: aim the camera a little below the wall's middle so the wall rides above the captions and people stay clear of the frame edges (people beside a 4.5 m wall need a camera about 7 m back).

**Labels and captions**
- (Wind River) Muting one word inside a caption group leaves the rest reading wrong ("WAS A PLACE"): mute the whole group and let the stamp say the whole phrase.
- (Wind River) When a shot is reframed to lift a head, recheck the top stamp in that shot against the head.
- No label touches a head, a hat or the subject, in its settled position. Check at full size on the rendered MP4. The check fails a label on a head.
- The same words are not shown twice in the same place: a gold callout that only repeats the caption is not made; a stamp that says the caption's words at the caption's height stands in its place (`CAPTION_MUTE`). Top-of-frame stamps for numbers and names stay.
- Captions never hide the action (hands, a rope, a medal, a face), never sit on the subject in the first 2 s, and are never wider than about 790 px.
- Every narrated number or motive gets a callout; stamps are sized from their length; when a shot is split, check the overlays that end on it.
- Boards and maps: text fits at the board's largest zoom, labels never cover what they label, dots sit on land, colours match the facts, nothing sits empty.
- (Uncle Sam) Captions write an abbreviation as it is written everywhere else on screen: "U.S." keeps its last full stop (shared `capText` in `shared/Captions.tsx` now does this).
- (Uncle Sam) Never hold the same flat composition (a framed paper on a wall, seen straight on, nobody in it) through more than one line: a document is shown held by a person (a crier with the paper, a member with the resolution, a historian with the diary), and a diary is drawn as an open bound book, not a sheet.
- (Uncle Sam) A thing the narration names must show itself without help: "he sold meat" needs meat (an open barrel of salt pork, a ham), not closed barrels.

**Story and voice**
- (Wind River) A slow take cannot be saved by Align (it stops at 1.3x): 235 words came out at 200 wpm, 74 s. Aim for about 215 words, and plan fewer cuts per sentence (16 of 44 shots fell under 45 frames and had to be merged).
- (Wind River) An undivided share is not a geographic half: on a map, stripe the whole area in both colours. Check where a treaty was actually signed before choosing the room.
- Hook: the surprising noun inside 1.5 s, no year as the first words, first word at frame 0.
- ~210-230 words in ~60 s (kept Dec 9); independent fact check before voice (`FACTCHECK.md`); say "claimed" and "legend" where the record is thin; no verdict forced on a disputed history.
- After aligning: look for collapsed words and for shots under 45 frames.
- Spacing: no two deadly disasters back to back; no two "why is X this colour" Shorts close together.

**The end card**
- (Wind River) Two people on the end card: stand them shoulder to shoulder, one half a step behind, so both fit right of centre at about a quarter of the frame height.
- The mascot stands left of centre with his feet at about 57 %: end on a low angle so that spot is open sky and empty of people; hold the main figure right of centre but left of 84 %, with a friendly face; cut to that shot a few frames before the card starts (104 frames before the end).

**Clocks, labels and props (Day of Two Noons, Dec 5)**
- (Noons) A top-of-frame label needs clear sky over the subject: frame a tall prop (a clock on a post) so its top sits below 27 %, and check every label on that shot against it, not only against heads.
- (Noons) Brows on dark hair are drawn in a mid tone (`browRim` in `bridge/toon.ts`); a dress is no wider than a man's torso. Both are in the shared figure code now.
- (Noons) A paper held up beside a head needs the close shot centred between the two (`close(s, f, add(p, 0.17, 0, 0))`), or the card is cut by the frame or sits on the head.
- (Noons) A lamp near a pale prop washes it out (the telegraph office clock lost its hands): look at every pale prop under lamp light in a full-size still.
- (Noons) A small prop the line is about (a telegraph key) must sit above 58 % of the frame, or the captions cover it and the hand on it.
- (Noons) A wall prop that only some shots need is switched per shot (`wallClock`), so it is never half in a close shot.
- (Noons) A pan along a building passes its signs: end the move before a sign enters, or frame it whole.
- (Noons) A direction tag at the start of the voice text ("[fast-paced, energetic documentary narration]") gave a 71.8 s raw take for 214 words; Align brought it to 58.5 s (219 wpm) at 1.23x.

**Rock, caves, water and boards (Sinks Canyon review, Dec 7: 35 faults)**
- (Sinks) A cliff is never an extruded slab with a ruled-bed texture: it read as masonry and the cave as a culvert. Build the face as a bulging grid that only bulges out (never leans back into the terrain behind it, or the terrain pokes through), cut a ragged opening, and line it with a rough tunnel that starts at the face and darkens to black. No seams or straight lines in rock textures.
- (Sinks) Ground UVs on steep walls are laid along the slope (`unstretch` in `sinks/ssets.ts`); xz-only UVs smear into streaks on walls.
- (Sinks) A cap the same colour as the skin reads as a bald head with a stripe: caps are a colour well away from skin.
- (Sinks) An interior set must say where it is in its first wide shot: a sign (VISITOR CENTER), a person using it.
- (Sinks) A pill's second line is at least 58 px (`SUB` in `sinks/story.ts`); 40 px could not be read on a phone.
- (Sinks) No frame is mostly black: a push into a dark opening stops while the rock still frames it.
- (Sinks) Anything near a person in a close shot (bushes, rocks) is cleared from that spot; nothing low-poly hides legs, and nothing is see-through.
- (Sinks) A minor character never wears the mascot's look (red cap, blue jacket), or the end card's mascot reads as that character.
- (Sinks) A close-up cut waits until the caption naming the other person has moved on.
- (Sinks) Stamps slam in from 1.4x at most and are sized so the slam stays inside the frame; every label's top edge at rest is at or below 19.6 % (computed from its size in `ITEMS`, not guessed).
- (Sinks) A stamp that repeats the caption's words is not made; names and numbers are the only exception.
- (Sinks) Water that "wells up" shows it: a lighter dome and rings running out (`uBoil`). A pool fed only from below shows no surface stream running into it from the camera's side (hide the outlet in shots looking downstream).
- (Sinks) A flood is the same river's colour family clouded with silt, never beige.
- (Sinks) End card: the mascot needs floor under his spot (grass, not water), the card clear of his head (`gap` on `SubscribeTag`), and the story's people shoulder to shoulder right of centre.

**Second Sinks review (Dec 7: 23 faults)**
- A cliff's top edge never stands against the sky as a sheet edge: it curls back into the hill behind it. No high-frequency bumps along a skyline (they read as needle spikes).
- Bumps on a rock face are round (products of sines), never long slanted ridges: those shade into straight streaks.
- A hole cut in a mesh pulls its edge vertices onto the outline (no cell steps), and the tunnel or lining behind it starts a fifth wider than the hole, so nothing shows through at the rim.
- A rock rib across a valley is a ridge: an uneven crest, sloping ends, a long back slope, trees on top. A flat top with square ends reads as a dam.
- No pines placed where a cliff face or a camera's path will slice them.
- Painted mountain textures: no straight gully lines down from the snow.
- A point light in a board room stays well back from the board: close in, it washes dark ink to grey.
- Board text that must be read is at least 100 px type on the page texture; map labels on boxed paper in near-black.
- Poured liquid leaves the spout and falls in a curve; any water that joins dyed water takes the dye's colour.
- Size words ("giant") need a size cue in the shot: a person beside the thing.
- One costume per character: no two people in the same shirt or vest.
- The end card holds to the last frame: no fade, no one vanishing, no swing back to the opening.

**Third Sinks review (Dec 7: 17 faults)**
- A colour or height term with no change along a wall's length (x and y only, on walls running along z) draws long straight streaks down every wall; per-cell random shades draw a checker. Ground colour is smooth round mottling (products of sines) over the ground's own two directions, slow up the slope (sheet rows on a wall are ~2 m apart up it) and broad along it (a wall is seen edge-on, which squeezes anything under tens of metres into stripes). Ripples (`wob`) go only on flat ground.
- Colour bands on terrain (red beds) blend over several metres; a hard threshold on sheet vertices draws a sawtooth along the rim.
- Ground detail textures on steep walls are sampled triplanar (`triplanar` in `sinks/ssets.ts`), never with xz or stretched UVs.
- No boulders on steep walls: their shadows run down the slope as long dark wedges.
- A rock face's end that looks like a square block end may be the near canyon wall's foot cutting across it: check what the edge is, then move the camera so the joint is out of frame or buried.
- A sky texture wrapped round a cylinder uses mirrored repeat, an even number of times: a cloud running off the canvas edge was cut into a card with a straight edge.
- A camera path through a set clears trees along its whole length (shot 17 started inside a pine on the ridge's back).
- A size cue is an anonymous extra in a look nobody else wears, turned to the thing and pointing at it, not a story character before he is introduced grinning at the camera.
- No blinks in a Short's cast: a still that lands on a blink reads as shut, bored eyes. `set` brows read cross: a curious scientist is `smile`.
- No parting stroke on "hair" heads (`noParting`): it read as a black slash. `shock` is never used on a bearded man (the shock eyes also draw ink brows, which broke the mid-tone brows across the cut); the world maps it to `nervous`.
- A wide hat brim sits level (`hatLevel`) and the close shot on it has no camera roll; tipped with the head it read lopsided.
- The Like / Share check in Sinks is the digest's (left of 84 %, 46-84 % down, no part of a head: `strictRight` in `screenChecks`).
- One river at flood: the water's edges dip under the banks (no sheet edge over the grass), the overflow starts out in the river itself in the river's colour, and white breaks along the banks.
- Board layout is planned around every camera on it: a push-in on one item (the thermometer) needs that item in its own clear column with no word above, beside or below it within the frame; labels sit inside the border with a margin; a callout pill never overlaps the symbol it names (move the camera or the symbol, check at the pill's settled size).
- End card in a Short whose card top must stay at or below 19.6 %: `cardScale` 0.86 with `top` 27.5, the mascot at `feet` 58 % and `scale` 0.66, so his feet are at about 57-58 % and his head clears the card.
- The tourist wears a straw hat and an orange shirt: unlike the mascot (red cap, blue jacket), the scientists (white coats) and the local (brown).

**Fourth Sinks review (Dec 7: 10 faults)**
- A size cue's pointing reads only in profile: draw the extra side-on (`side: { stand: true, point }` in `sinks/story.ts`, `point` in `bodySide`), turned to the thing, one arm out and down at it. A front-on figure with a hand target near the hip reads as arms hanging, smiling at the camera. A long one-colour dress reads as a robe: use a jacket and trousers.
- One face per person per scene: check every shot a character is in against the one before it. `set` is never used for a calm scientist (it reads as angry V brows; over a beard the dash mouth reads as an O).
- A wide shot of a sign or board keeps the whole sign (plank, frame) inside the frame with a margin on both sides; when a presenter stands beside it, move the camera back rather than off-centre, and keep his head left of 84 %.
- Nothing stands in a cave's opening or behind it inside the arch: no boulders inside the hole (a sunlit rock in there reads as a pale wedge in the black), no grass under the arch (its blades stood up out of the water), no rocks heaped behind the face within the arch's width.
- A flood is the river's own mesh and material, not a second sheet: lay it at the water's level wherever the ground is lower and sink it under the ground elsewhere, so its edge is the bank's contour; the overflow channel is part of the same mesh, leaving the river through the cut in its bank and running at the same depth down its bed (`over` in `sinks/ssets.ts`). Keep the flood level just under the floor's height so it fills the banks and not the valley. Flood flecks are few and drawn out along the current, foam runs in long thin lines with the flow; round white dots read as a printed pattern and round foam as blobs.
- No bushes, boulders or grass in a channel bed or out to the edge its flood water reaches (`clear()` and the turf grid use the distance from the channel's line, plus the wet margin), even in shots where it is dry.
- Facial features never draw over a hat: `browUnderBrim` (bridge/toon.ts) keeps brows under a fedora's or cowboy hat's brim and leaves them out where there is no room; set `hatLevel` too so the brim's line is known.
- A stamp over a close shot of someone in a hat: frame the shot lower (`close(..., up)`), so the crown sits a clear gap under the stamp's settled bottom edge.
- Two people in wide hats side by side: check the brims in every two-shot and on the end card. A camera far round to the side closes them up; shoot nearly square on, and stage the half step (one 0.6 m back, 0.85 m apart) so the brims have a gap.
- An opaque water mesh hides a subject point set under its surface: put channel subjects at the water's surface.

**Fifth Sinks review (Dec 7: 14 faults)**
- A size cue's pointing must read with the figure's short arms: put the camera where the thing sits a little below the pointer's shoulder on screen (here behind the deck looking out over the pool, the extra side-on at the rail, the fish beyond him). An arm aimed at something far below a short figure hangs down his front and reads as a hanging arm; an arm out level reads as resting on a rail. Check his facing against where the thing really is on screen.
- Moving props never pass through each other: give each its own lane (fish on rings wider apart than a fish plus its sag across the ring, fish on one ring turning together, evenly spaced), keep them at one depth (from a low camera a deeper fish slides across the others' lanes), and lay a close group out across their heading, a clear width apart. Draw a fish nose first.
- No colour switch at a threshold on terrain seen through clear water: blend a pool or river bed in over metres. A second water mesh (an outlet ribbon) never starts inside or right against a clear pool: start it at the rim and hide it in shots looking over that rim.
- Trees cast no shadows in a canyon: low-poly pine shadows lay long jagged dark slashes on the floor and walls that read as cracks.
- No sprite puffs for spray or foam: round puffs read as blobs and float in the air in front of rock. Foam is only in the water's shader, in thin lines along the flow.
- Water that runs into a cave darkens to the tunnel's black a few metres in (`uCave` on `riverMat` in `sinks/ssets.ts`): a bright flood or dye surface climbing into the dark read as a bulge, and its edge on the lining showed every step. A tunnel lining has no per-vertex random jitter (it draws a sawtooth where water meets it). Nothing pale lies just under a water surface (the spill ribbon showed through the wave troughs as an undyed sliver).
- Dye that is meant to have reached a place has its front well past it, past the smoothstep at its edge, from the first frame of the shot.
- The caption band (61 %+) is measured against where the subject really sits: a camera low and aimed up at a cliff put the cave mouth at 60-72 %; go higher and further back and aim lower.
- One face per person per scene means the next shot too: a worried scientist stays worried (`nervous`) in his close-up; never `smile_closed`, `set` or `shock` on him.
- A presenter's hand ends on the exact thing the line names (the dashed route, the "?"), within arm's reach (about 0.6 m): stand him in front of the board's quieter half rather than beside it, and check his head stays under the map's lines. Work out board points from the page's pixel layout (`PAGE` in `sinks/story.ts`).
- "Geologists think..." needs a geologist: every line naming a party shows one, even over a diagram board.
- End card with wide hats: measure the brims, not the heads. From 11.2 m the pair fits right of the mascot's thumbs-up with a clear gap, a clear gap between the brims, and the far brim left of 84 % (the `strictRight` check measures heads only, so check brims by eye at full size).

**Sixth Sinks review (Dec 7: 17 faults)**
- A cut-out prop under a railing (fish under a deck) is an opaque alpha-tested card in the normal draw order (`renderOrder` 0, `transparent: false`): drawn late as a see-through card it showed through the rails and posts. Check every prop seen through a railing at full size.
- A profile face needs its eye clear of the hair and a nose that stands out past the outline (`noseOut`): a ">" nose drawn inside the face in front of the one eye reads as a second, squinting eye, a wink.
- Hair is hair, not a cap: the hairline sits above the brows (`hairTop` about 0.15 with `browY` 15 in `bridge/toon.ts`). With the default line the brows land on the hair and the fringe cuts the tops of the eyes.
- A colleague's gesture ends on the prop the line is about, within arm's reach: stand him a step nearer and hold the prop out between them; an arm that ends in the air beside a head points at nothing.
- Grass is cut low round everyone's feet (the turf lookup sinks blades within about a metre of the shot's people, `feet` in `sinks/world.ts`): tall blades in front of a standing figure cut his legs off above the feet. The coarse far grass layers stand up to half a metre tall.
- "Bright red" dye is the same bright red everywhere: no sky reflection mixed over it (it went bubblegum pink) and no see-through water over a bed under it (it went brick red); the dye makes the water nearly opaque.
- A shape that grows from a point (a dye bloom) is round with gentle lobes measured round its own middle; a world-space wobble as big as the young shape cuts it along a straight edge.
- A presenter's hand on the board item the line names, at his first line too: plan where he stands from the page layout (`PAGE`) so the named item is within reach.
- Detail textures borrowed from another world are checked for strokes: wandering dark lines on ground read as graffiti or cracks. The Sinks ground uses its own grit-only texture (`gritTex`).
- Moving flecks on water are few, thin streaks along the flow, each its own length and place: round dots on a grid read as a polka-dot print.
- Water running into a cave shades to the same black as the tunnel over several metres, starting under the arch's curve, with its ripples carried in: a fade that starts on a straight line and ends in dark brown reads as a ledge or a floor.
- A stamp lands clear of the subject: when it lands near the end of a push-in, pull back instead so the subject sits under the stamp's settled bottom edge.
- A tunnel lining is the face's own material and colour at the lip, lit like the face there, darkening a metre or more in: an unlit flat-colour lining reads as a thin shell or a sheet draped into the hole.
- A camera path clears trees in its first frames too, including a whip's blurred opening frames (check them with the pine layout, not by eye on the blurred still).
- A cut changes the picture: a different side, height or distance, not the same view from a few metres away.
- A close shot with a slow creep is checked at its last frame: the creep grows the head down into the captions (frame it from further back).
- A mascot's arm is never longer than normal: where the button is out of reach he jumps for it (`reach` and `mascotX` on `SubscribeTag`), standing beside the card so his head clears it in the air.

**Seventh Sinks review (Dec 7: 17 faults)**
- A cave opening is carved out of the face's own mesh (the grid pressed back into a deep recess inside the outline, `recess` in `sinks/ssets.ts`), shading to black by depth: a separate lining behind a hole showed a shell edge, flaps and a second colour after two rounds of fixes. Its outline has only gentle lobes, or the recess shows square steps along the black's top.
- Water running into a dark opening also mirrors it: follow the reflected view ray to the face (`uCaveH`), darken where it meets the opening, and treat the water under the arch as fully dark. From a low camera a few metres of fade inside the mouth squeeze into a line.
- The frame's near-black share is measured at the end of every push toward a cave (aim under 15 %); the dark core of a 10 m opening needs about 18 m of distance square on, or a three-quarter angle from a bank.
- Structures over water and banks cast no sun shadows (deck rails drew straight dark lines, read as cracks); a side-on extra at a railing casts none either (`noCast`): his shadow twin fell on the rail as a grey see-through panel.
- A prop the line is about sits above 58 %: when it is held at chest height, aim the camera lower (at the waist, not the heads), then recheck the heads against the top stamp.
- Brows on fair hair are a shade of the hair (`browCol`) and level (`browLevel`, opt-in in `bridge/toon.ts`): ink brows tapering toward the nose read smug or cross.
- Every red of the dye is one opaque red, the poured stream included (a see-through stream read pink); a bloom grows to cover the whole pool by the shot's end, so no half-dyed edge goes brown over the bed.
- A dye bloom is a soft cloud (billows measured in its own radius, a wide feathered edge), and the spring's rings stop wherever there is dye: rings over a red disc read as a target.
- A board item that a presenter stands in front of is either hidden whole behind him or clear of him; a tall item whose top sticks out over a head reads as an antenna. Check the page layout against where he stands.
- A diagram shows the claim: "winds through cracks" is one connected, winding crack from one end to the other (with the water drawn in it), not scattered scribbles.
- Foam and flecks are hashed streaks, each its own place, length, width and brightness, few of them, and none in the dark: sine-based foam lines are evenly spaced parallel stripes and break into rows of dashes.
- A flood's wave height is kept low (crests stood up as stacked steps), and the water's dry edge vertices sit just under the water level, not deep under the ground, so the edge follows the bank's contour without a sawtooth.
- A channel bed is coloured as gravel in the ground's own colour function (`groundCol`); clearing grass blades alone leaves a green lawn strip.
- Close shots start on their framing (no snap in from further out in the first frames) and a shot has one setup and one face per person; a cut inside a shot spec is a cut the reviewer will count.
- Hats are shot against light ground: raise the camera above head height and look down a little so the background behind a brim is bank or river, not a dark cave mouth.
- A mascot's arm is clamped to `reach` at every frame of the hit, including the landing after a jump (the hand comes away from the button with him); check every frame of the hit.

**Eighth Sinks review (Dec 8: 11 faults)**
- Why water met a cave's black on a line for four rounds: the river's surface is displaced by waves, and from a low camera each crest hides the water just behind it, so any darkening laid along the river's length inside the mouth was cut into bands whose edges were crest silhouettes, the last a lit crest against the black; a reflection term that stopped dead at the face's plane drew a second, dead straight line. Colour fades alone never fix it. The waves die away into calm water over the last 15 m before a dark opening (`calm` in the vertex shader in `sinks/ssets.ts`), and the dark is two smooth terms with no cut-off: the water mirroring the opening (view dependent, continuous past the face) and depth into the tunnel, reaching the recess rock's own black (no blue cast) a few metres in.
- Check a water/dark meeting by sampling pixel columns across it at full size, not by eye on a scaled still: the step from the last lit water to the black should run over tens of pixels.
- Dye is tinted water: the water's own ripples, light and glints carried into the red, its amount a cloud of value noise, denser and thinner along the current. Poured from a bank it is a plume, narrow at the pour point and spreading downstream (`uDyeP`); its ends are frayed by noise metres deep. One flat red with a straight edge reads as paint or a sheet.
- A dye bloom's shape is value noise in units of its radius with an edge feathered over half of it, translucent there (the fish show through, tinted red); lobes from sines round its middle draw a star.
- A carved opening turns in over a rounded lip and runs back as a tunnel: a shallow funnel's far wall, seen face-on, shades into a wide brown band round the hole (soot). Darken by the true depth behind the face per pixel (`aFz`), never by vertex colour across long tunnel triangles (sawtooth "fur"), and sample the rock texture triplanar, never unrolled outward from the hole (radiating streaks). Let the tunnel rock fade to black slowly (over about 6 m of depth here) and keep the water's mirror of the opening at 0.8 or less, or the black core alone pushes a cave-end frame over the 15 % near-black limit (a sharp lip and a deep black core measured 17-20 %).
- A flood piles up against the cliff at a mouth: raise its level locally so no bank soil between boulders stands up out of it; keep the reflection of a dark opening weak on choppy flood water (it read as a blot).
- A held prop sits in two visible hands at waist or chest height; held at the shoulder, a short reaching arm disappears behind it and the prop floats.
- No shot under 45 frames, so a 75-frame shot is one setup: never split it at a word.
- End card: no jump. Size and place the mascot (`feet` 47, `scale` 0.9, `mascotX` 11 here) so the button is within one normal arm's reach, a friendly face throughout; a jump of nearly his own height reads as hovering at any timing. (`hop` and `crouch` exist as opt-ins for a small hop.)
- Calm water has no moving flecks (`uFleck` 0 on the Rise): long white streaks on still water read as rain or scratches.
- "Warmer" is a comparison: two labelled thermometers, IN low and blue, OUT high and red, side by side, the push framing both and their labels above the captions; and still hidden whole behind the presenter in the shot where he stands in front of them (check every frame of his shot at full size).

**Ninth Sinks review (Dec 8: 6 faults)**
- Why the eighth round's cave-water fix failed in shots 1, 2, 4 and 5: its mirror of the dark opening was cut off 3-22 m out from the face and capped at 0.8. From a low camera 30-80 m off, those metres squeeze into a few pixels, and the shading is linear while the screen is not (0.8 darker in linear light is only about half as dark on screen), so lit water still met the black on a line. Seen from far off (`far` in `riverMat`, `sinks/ssets.ts`), the mirror is worked out from the pixel's own view ray mirrored in the water's level plane (never from the displaced hit point, which jumps at every crest's silhouette, nor from ripples read off it), as wide as the black, black at the waterline and lightening evenly in screen terms with the height it shows: a soft band as tall as the arch. Close cameras keep the eighth round's weaker mirror, or the frame goes past the near-black limit.
- The calm water at a dark opening reaches further out the lower and further off the camera is (`calmL`); a high camera keeps its waves.
- A line of shader code inside a `//` comment does nothing: the glint was never darkened under the arch. Check that every "fix" line is really live.
- Measure a cave edge on columns starting in the black and running down into the water: the rise per 8 px stays under about 40 (the open water's own ripple bands run 20-60 on their own).
- Dyed water keeps the water's surface: the ripples' lit and shaded faces, a fine moving ripple of light, small irregular glints; and no depth blur on a dye shot (it smeared the ripples flat). A plume poured from a bank is a thread where the stream lands, rounded upstream, widening about 0.16 m per metre, and only drawn to the river's middle far down.
- A jug held in front of a flat card figure hides the hands drawn behind it: put each hand just outside the prop's outline as the camera sees it (offset along the camera's right, not world x), and centre the prop on him so his arms run down beside his coat.
- Flecks and flood foam near the camera are short (0.3-0.9 m) and fade out within several metres of the lens: 2.5 m streaks seen from 3 m away ran 400-800 px as rain or scratches.
- A close-up on a board item is planned so the whole item (the "?" and the entire crack) fits between the pill's bottom and 61 %; move or resize the item on the page if the camera alone cannot.
- Check every corner of a wide shot for the end of a set piece: aimed at the rib's end, the flood shot showed it as a straight-edged wedge against a hazy wall. Aim so the face runs out past the frame.

**Lake Mead review (Dec 9: 35 faults)**
- Sets carry no ink line, the ground included: put terrain sheets and lake beds on `NOINK`. The ink pass drew every terrain crease as a long black ruled stroke (lakebed contours, a diagonal across a slope, strokes across a beach).
- No tiled bitmap on ground or beds. A grit or silt canvas repeated over the terrain drew square tile seams. Shade ground with seamless value noise in world space on top of the vertex colour (`smoothGround` in `lakemead/lsets.ts`). A crust texture on a model is drawn wrapped round its canvas edges so it tiles with no seam.
- Water ripples fade out before their wavelength shrinks to a few pixels (`fwidth` of the water's position in the shader). Finer ripples aliased into blocky scanline stripes in the mirrored clouds and a halftone dot pattern on the near water.
- An aircraft reads as itself at phone size. Give it an ink outline, an opaque double-sided skin (a single-sided fuselage showed the wing through it), and its key parts in frame: long fuselage, glazed nose, long straight wings, the engines, the tall fin. A crust that covers it (mussels) keeps the shape readable. Stopped props are bent back and short; a stopped blade standing straight up read as poking through the fuselage.
- Screen direction holds across cuts: every camera on a moving vehicle stays on one side of its line of travel (Lake Mead: every crash camera on +x, so the plane always flies screen left). Cameras on things beside it (the rafts) stay on the same side.
- A shot inside a vehicle shows it is inside: frames, glazing and controls round the people, and the hands on the controls. A green wall with open sky above read as outdoors.
- An instrument face is one painted disc, bezel and all, square on and filling the upper middle of the frame. A separate bezel ring drew broken segments off centre, and an empty panel below it read as a dead lower third.
- An in-world plate's lettering fits inside its own border with a margin (`fillText` with a max width). Plates the line is about sit above 58 %.
- A cut lands on the frame where a caption group starts (`Math.ceil(onset * FPS)`), never two frames before it and never on a word inside a group. Otherwise the last line's caption is carried across the cut onto the next picture. `lakemead/story.ts` snaps every cut onto the nearest caption-group start (`GROUP_STARTS`, the same grouping as `shared/Captions.tsx`).
- The same subject in three shots gets three different setups (side, height, distance). The same wreck from the same high rear-quarter three times was flagged as one repeated shot.
- A label that names a group ("5 MEN / 2 RAFTS") starts only in the shot that shows them. A label that names a person ("BROKEN ARM") points at someone who shows it (a sling: `armSling` in `bridge/toon.ts`).
- Several people in a vertical frame sit or stand side by side across the view, not one behind another. A raft's crew in a row along the camera's line hid the captain's face.
- A rescue shows the rescuer (a boatman at the wheel), and "a private team" shows more than one person.
- "Giving it back" or any claim about a thing shows the thing (the wreck's dark shape under the water). "Dropped" shows the drop: the water level falls during the shot and the pale ring grows.
- A broken-off part (a tail fin) is shown lying beside the stub it came from, from above, so its outline reads.
- A captain wears bars on his cap too (`bars` now also works on the `visor` cap). A badge alone read as no rank.
- The end card's main figure is one of the story's people, never a new face. The mascot appears in place (`popIn` on `SubscribeTag`), so he is never half in frame at the edge.
- The same words are shown once: a sign that says the name stands in for the caption (`CAPTION_MUTE` over that group), with no pill on top of it.

- (Fix round) A seated figure's hands go on what it holds: `bodyFront` in `bridge/toon.ts` now draws a seated figure's arms to its `hands` (pilots on their wheels, a scientist on his instrument); before, `sit` ignored them and the arms hung at the sides.
- (Fix round) A whole aircraft in a 9:16 frame is shot from high off a quarter (nose or tail), so its long diagonal runs down the frame; side-on or head-on, a 30-43 m plane needs 60-80 m of distance and is lost in underwater murk. Check both wingtips, the nose and the tail against the frame edges, and the nearest part against 58 %.
- (Fix round) An instrument close-up has more instruments under it (a second row of gauges, switches, placards), and the camera sits in front of the seats: a seat cushion between the lens and the panel showed as an orange block.
- (Fix round) A tall background subject (a sinking fin) is checked against the top pill's settled bottom edge too, not only heads.
- (Fix round) A lone figure in low sun casts no shadow (`noCast`): the flat card's shadow, seen edge-on, drew a thin ruled line across the beach.
- (Fix round) Mussel crust reads as shells when each shell is about real size on screen (tens of pixels in a close-up), rounded, dark at the hinge and lighter at the rim with soft curved growth bands; sharp zigzag stripes read as a chevron print, tiny shells as gravel. Frame a crust close-up so the crusted surface's edge sits below the pill, with water above it.

**Lake Mead review 2 (Dec 10: 28 faults)**
- The whole aircraft is measured, not just its middle: the framing check projects the nose, the tail, both wingtips, both stabilizer tips, every attached engine's prop rim and the fin (`B29.keyPoints` in `lakemead/b29.ts`) and fails any that leaves the frame. A deliberate close crop sets `planeCrop` on the shot.
- A cockpit shot is side-on: the pilots in profile in their seats, facing the nose, hands on the wheels, with the panel raked so its dials face the camera. Front-on pilots with the glazed nose behind them read as sitting backwards, and a vertical panel seen from the seats is a blank lower third.
- People in a boat or raft sit in it, on a floor that stays above the water at every bob (`bodySide` mode `sit` in `bridge/toon.ts` for side-on seated figures). Nobody stands on a rail, a seat or open water inside a ring.
- "Watched" means they face the thing: the crew turned side-on toward the sinking fin, never toward the camera with their backs to it.
- No blank hull wall as the lower half of a boat shot: the camera looks down onto the deck from above the rail.
- A label naming one person points at that person (a pill tail, `Item.tail`), and the shot shows them alone, centred under it.
- A striped cap reads as a head bandage; a big card shadow on a deck reads as a third person: bare heads or plain caps, and `noCast` on figures standing on a small deck.
- No jagged band and no pale blotch across water seen from high above: the mirror is faint in a high view down on the water, and a wreck's shape under it is near-black with round nacelles, never prongs.
- Water is never one flat tilted sheet with a ruled shoreline: the drowned banks carry spurs and gullies (`lakeY` and `lakeGLSL` in `lakemead/place.ts`), so the shoreline wanders, and the view looks across a cove.
- A close-up of a crust shows the thing it covers (the one engine left on the wing, its bent prop crusted), and the crust covers every part of it, props, hubs and glazing included. A sharp triplanar blend (power 10) keeps one shell pattern per face; a soft one doubled the shells and read as see-through. A shaded side keeps the crust's colour.
- Shrubs are upright clumps sunk into the ground, taller than wide; wide flat ones read as discs hovering on pale rings.
- The same wreck in four shots gets four setups: high off the nose-left quarter, 2001 high off the right, high off the right rear, and head-on low and rising, close enough that it fills the frame.
- A stopped prop is curled back from the root (`bent` blades); straight blades read as still turning or poking out.
- Torn-off engines land in the water within a second and lie half-sunk there; nothing hangs in the air.
- Wake foam is long streaks along the wake (three octaves of stretched noise), never one octave of square-celled noise, which drew blocky patches.
- An end card's mascot stands on ground: the camera looks down from higher so the sand reaches above his feet on the left.

**Crater review 1 (Dec 10: 25 faults)**
- (new) The 45-frame minimum beats "three pictures in the first 3 s" when the caption groups fall at 1.4 s and 2.1 s: merge the opening into one shot to the next group start rather than leave a 42-frame shot. The opening reads as its place at frame 0: the thing on the ground, the ground itself, the edge of the field and a farm cue (a farmhouse and fence) behind it, the subject's shadow on the ground (`castShadow` on small props too) and its middle a little into the soil, never hung above it.
- (new) A held paper gets hands you can see: the arms end on its two side edges and an ink dot sits on each edge in front of the paper (`held()` and `grips` in `crater/story.ts` / `world.ts`). Hands targeted just past the edges read as arms hanging at the sides.
- (new) Windows are glass, never flat black boxes: a painted pane (sky-pale at the top, darker below, a glare streak) with white sash bars and a frame (`windowTex` in `crater/cpaint.ts`), tinted orange in a fire.
- (new) A side-on standing figure has two legs a step apart and both arms; a pointing figure's far arm hangs past the torso's front edge (`bodySide` stand mode in `bridge/toon.ts`). Before, the legs were drawn 8 units apart and read as one stick leg, and a pointer had no far arm.
- (new) Brows are never drawn on a cap's visor: caps get `browUnderBrim` too (`brimBottom` in `bridge/toon.ts` now knows the cap's visor).
- (new) A small prop "found" is in the hand above 58 % and the count matches the line ("two stones": two). A jeweller examining a stone holds it out in front of him at chest height, not at his forehead; the colleague's pointing hand ends at the stone.
- (new) "Poured into" is a stream: two files of people and a wagon with its team on the road, coming toward the camera along it, shot from high on the road's shoulder so no near grass fills the bottom.
- (new) A worker or a sorter is shown at the work: hands in the gravel in profile at the table; "dug up" and "dig in the dirt" show the blade going into the soil and coming out with a load, and a heap of dug soil beside.
- (new) A sign that says the word stands in for that caption group (HOTEL: `CAPTION_MUTE` over "hotel."), the same as names.
- (new) A night fire never leaves the frame mostly near-black: lift the moonlight and ground tint, frame the burning buildings big, sky not forest at the top; measure the share under 12 % luminance (under 15 %). Two rival plants look different (colour, roof, sign) and their signs differ. Flames come out of windows (base at the sill, licking up the wall) and along roofs, with a glow behind them; flame cards have soft bases (a hard bottom edge cut by a roof read as dash streaks); no flame floats behind a machine with nothing burning there. No conveyor or slab that reads as a floating ramp.
- (new) A label clears the head in its settled place with a real gap (aim the camera so the crown sits a few percent under the stamp's bottom edge, measured on the rendered frame).
- (new) "Arkansas bought" needs the buyer: a state official holding the deed (DEED / STATE OF ARKANSAS, a seal) in both hands; the park sign shot gets a ranger at the sign, his hand on its corner, and a camera that moves.
- (new) No card shadows on a booth or a wall behind people standing close to it (`noCast` on everyone in a booth shot): they read as grey ghost silhouettes.
- (new) "Tens of thousands of diamonds" shows diamonds: stones held up and glinting in hands and sieves, glints on the soil; every visitor at least 12 % of the frame height (a lower, closer camera on a tighter group).
- (new) The mascot's arm before his wind-up is clamped too (`extrapolateLeft: "clamp"` in `shared/SubscribeTag.tsx`): during the pop-in it extrapolated backward and hung to his knees.
- The end card's main figure's brim tip stays left of 84 % in the Like/Share band: shift the camera's look, measure the brim at full size.

**Crater review 2 (Dec 10: 57 faults)**
- (new) Side-on figures always draw both arms and both legs, standing, walking or carrying: the far arm behind the torso, the near arm in front, the far leg offset (`bodySide` in `bridge/toon.ts`; `carry2` puts the second hand on a tool).
- (new) A face never reads bored: no dash mouths on anyone speaking for the line; `firm` (open eyes, level brows, mouth turned down) for serious people; one face per person per scene.
- (new) A thing changing hands shows both people's hands on it at once, money as a $ bundle (`swap()` in `crater/story.ts`): a sale is a deed one way and money the other, never a fist bump; the visitor pays money and gets the ticket.
- (new) Digging is a profile digger with the blade in the card's plane going into the soil and out with a load (`digSide()`), a T-grip spade whose blade faces the lens; never a spade held like a cane.
- (new) Ground colour bands (roads, ruts) are drawn per pixel in the ground shader, never as vertex colours on a coarse grid (sawtooth); grass patches end in ragged edges, never a straight cut.
- (new) Props on the NOINK layer (gems) get a soft shadow decal of their own; they are not in the sun's shadow map.
- (new) An interior says where it is: a sign on the back wall (`roomSign`: ASSAY OFFICE, DIAMOND MINING CO. OFFICE, DEPARTMENT OF JUSTICE).
- (new) Two rival buildings in one night shot: put them one behind the other and shoot from high so both are whole, each with its sign under the eaves (above the captions), flames out of the windows and along the roof with soft bases; fire light on the ground is a soft orange pool decal (the two-tone world shading ignores point lights).
- (new) At night the moon lights the side the camera sees (no huge card shadows thrown at the lens), wood is tinted warmer and trees darker so nothing goes lilac or ghost-white.
- (new) A building in a shot is whole or fully out, also a farmhouse far behind: rotate the camera or move the people, and check every shot's first and last frames, not only the middle.
- (new) A party the line names is shown as people: the town is several buildings plus promoters; the syndicate is two financiers in top hats beside its board.
- (new) The end card is opaque from its first frame (`solid` on `SubscribeTag`), the mascot present throughout. Rule conflict noted: Dec 4 (feet about 57 %, open sky) vs Eighth Sinks Dec 8 (feet 47 %) vs Lake Mead Dec 10 (stands on the ground); followed the newest: feet at 57 % on the ground with sky behind his head, card lowered so the button stays in reach.
- (new) The framing check's subject radius for a gem is at least the gem's own size, or the stone "hides behind" itself.

**Crater review 3 (Dec 10: 39 faults)**
- (new) Buildings are measured, not eyeballed: every building and big sign is in a `BUILDINGS` list (`crater/place.ts`) and the world's `qa()` fails one that is cut by the frame edge; a far building that cannot be framed whole in a shot is switched off for it (`noHouse`, `noEngine`), never left as a sliver. Seven of the 39 faults were cut buildings.
- (new) No card shadows at all indoors, at night or in close-ups (`noCast` by default there): edge-on they read as grey bars sticking out of a torso or slabs behind legs.
- (new) A cut changes the picture: the find is a profile kneel (`bodySide` kneel), the next shot front-on with the road sign MURFREESBORO standing in for the caption (`CAPTION_MUTE`); the name pill's tail ends on the head, centred over it.
- (new) Tools carried by walkers point blade-down at the side; held up blade-up they read as placards.
- (new) A worker at a table stands at its end in profile, both hands in the heap on it; nothing of him shows through or under the table.
- (new) Board words stand in for the caption that says them; people beside a board act (one points at the arrow, one holds banknotes), never stand idle.
- (new) Rooftop flames stand on a roof that is dark (burnt) and differ in size; no flame in front of a wall with nothing burning there. At night the shade lift is low, so trees and roofs do not go ghost-white.
- (new) A stone shown off is held up beside the shoulder, the arm out to the side, palm up; a hand at chest height in front of the torso reads as a hanging arm or a trowel.
- (new) A held sieve has the holder's hands outside its rim (`grips` ink dots), tipped toward the lens so it reads round, below the chin.
- (new) A dig starts with the blade already in the soil (the dig cycle from about 0.4), so the first frame is never a spade standing upright beside the digger like a cane.
- (new) A park ranger has his hand on the sign's screen-left corner, the sign whole with a margin; at the fee booth one thing crosses the counter at a time (the money, then the ticket), each with both people's hands on it.

**Crater review 4 (Dec 11: 44 faults)**
- (new) Ground texture is per-pixel, never geometry: soft furrow stripes and mottling in the ground shader (`FURROWGLSL`); no ridge meshes, clods, mounds or heaps that read as hard blotches, and no pale round gravel mounds (they read as clouds on the ground).
- (new) Card shadows are off everywhere (`caster.visible = false` in `crater/world.ts`), day scenes included.
- (new) Three pictures in the first 3 s by a whip inside the hook (as Clark); a second named thing in a shot gets its own picture by a whip inside the shot (the rival plant in the fire, with a name pill).
- (new) A pointing arm reaches about 0.4 m: if the thing pointed at is farther, the gesture is hands on the prop instead (a ledger held between two men, a stone in each man's fingers), never an arm ending in the air or on a head.
- (new) A hat brim is level on the head (`levelBrim` outfit flag in `bridge/toon.ts`).
- (new) A name pill's tail is long enough to touch the head it names (`tailPx`), centred over it.
- (new) Board, sign and wall lettering is about 100 px tall on screen or it is left off (fire signs off while burning, plant boards off in wide shots, the cork board replaced by one big lettered sign).
- (new) Documents match the deal: a 1906 private sale is a plain DEED (no state name) handed across while the money goes the other way, two separate things in four hands.
- (new) A town is several buildings (store, hotel, bank); crates are plank boxes; a burning roof is dark; a building burnt in one shot is shown burnt (ruins, the stack standing) in every later shot, from a new setup.
- (new) Watchers stand side by side facing what they watch; no flames on machines with nothing burning; a flywheel is a solid disc.
- (new) A dug spade is in the soil of a dark dug hole (`holes`) from the first frame, the shaft leaning; size words get a size cue (the 40-carat stone big in two hands).
- (new) No dead lower half (an empty desk); a shot whose line names a place shows that place (the mine behind the bribe); a woman digging wears a jacket and trousers, not a long one-colour dress; the end-shot farmer stands above the last captions, then under the end card.

**Clark review 1 (Dec 10: 27 faults)**
- (new) Three pictures in the first 3 s without breaking the 45-frame minimum: one opening shot whose picture changes on whips at the caption-group starts inside it (`whipAt` in `clark/story.ts`: bandaged hand, fever cot, flag; 37/21/27 frames).
- (new) A death story never shows the dead man: the wagon's deep shade with his hat lying in it; "crawled under" is a POV from under the bed; the finders are two riders looking at the wagon from a distance, solemn, then on foot beside it.
- (new) The end card of a death story is quiet: a living visitor at the memorial, hat in hands; `SubscribeTag quiet` (static mascot, no SMACK, no wobble; `slap_times.py` adds no slap). Rule conflict noted: Nov 16 subscribe card on every Short is kept, made respectful.
- (new) Rank and wounds are drawn: `chevrons` on an outfit (sergeant), `bandage: "l"|"r"` on a hand (also with `armSling`).
- (new) Every interior says where and when it is: farmhouse sampler HOME / CANADA WEST with the cradle, RECRUITING OFFICE sign and flag, U.S. ARMY HOSPITAL with a fever chart, DISCHARGE OFFICE.
- (new) A wagon drives on its ruts: the road wanders (`roadZ`) and the rig, ruts and bushes all follow it; no bush on the road or on a shoulder behind a head.
- (new) A driver is at least 12 % of the frame, facing the way the wagon goes (driver heading = PI/2 - yaw; it was showing the back of his head); never a front card perched on a side-on wagon.
- (new) A named landscape is shown recognisably: Valley of Fire domes are textured red sandstone (swirl bands, round pockets), not orange haze; pebble fields end raggedly, never on a ruler line.
- (new) A park sign shot gets a person in a contrasting colour with a hand on the sign, at the screen-left end (the right is the Like/Share column); a memorial or marker never gets a flat empty hold.

**Clark review 2 (Dec 11: 58 faults)**
- (new) Whole or fully out, measured: `clark/world.ts` qa() fails any wall item (chart, cot, flag, window, sign), the wagon, the horse, the riders and today's memorial, marker and park sign when it is cut by the frame edge or sits in the Like/Share column (right of 84 %, 46-84 % down). Where a shot could not hold a thing whole it was taken out of the picture (the discharge-office flag, the farmhouse sampler, the rig behind "His name was").
- (new) Everything the line is about sits between the label band and the captions: rigs, hats, cradles, papers and plaques end above about 60 % down; a label never covers a sign or a head (the room sign moves, or goes).
- (new) Nothing rests on a hat and no prop end is aimed into a head: a kepi has a clear gap below the flag; a horse's muzzle, a shaft tip or a chart never touches a hat or a face.
- (new) Rank reads: chevrons are drawn inside the sleeve outline, gold on blue; a bandaged hand has fingertips and a thumb, never a white disc.
- (new) A side-on rig gets a side-on (profile) driver facing the way it goes, never a front card; a front card only when the rig comes toward the camera.
- (new) A tied horse stands broadside at the tailboard with a visible rope from its halter to a knot at the ring; the man tying it faces the ring with both hands on the rope. A parked horse is always there (continuity).
- (new) Cameras that look across a paved road stand far back with a long lens, so the asphalt is a thin band, not a black lower third; no bush at the frame's edge in a camera's foreground (`CLEAR` in `clark/csets.ts`).
- (new) Words appear once: no prop lettering (sampler, map city names) that repeats a caption or a label; the map shows state names only.
- (new) A minor character never wears the mascot's blue; two riders or two men on foot never overlap, and their hat brims have a gap.

**Clark recheck 3 (Dec 11: 6 faults not fixed, 2 new)**
- (new) A held paper never covers the face of the person the line is about: centre it at about 1.0 m (top under the chin) and lower the camera's aim so it still sits above the captions; look at the face in a full-size still of every held-paper shot.
- (new) No subscribe card on or touching a memorial, a grave or a cross, and no mascot (not even a closed smile) beside one: use `<SubscribeTag ... quiet mascot={false} />`, the card high in the sky, and tilt the end shot so the cross top sits well below the card's bottom edge.
- (new) A hat held in both hands is held at the waist (about 0.86 m), hands on the brim's sides with the ink dots on the brim: held at the chest it hides the shoulders and the arms show only as sagging stubs outside it ("arms hang, no hand on it").
- (new) "Same setup" is judged by direction and height, not by what changed in the cast: a shot of the same rig or the same cot needs another side, another height or another distance (the trail shot went from high rear quarter to low front quarter; the ward from the long side to high on the foot corner).
- (new) A camera that looks across a dirt road sees its ruts as straight dark bands: look along the road so the ruts run away into the distance, or keep the road out of the shot.
- (new) A low lens near the ground needs gravel close in front of it (a dense pebble patch where the low shots look), or the lower half is bare flat colour; a long hold under a voice line is split into two pictures at a caption-group start.

**Clark fix 5 (Dec 12: 9 faults Daniel found in a published Short)**
- (new) Rechecks only re-check listed faults; a published Short must also pass a full digest check (subject size, dead ground, setup length) before upload.
- (new) Subject size is measured, not judged by eye: the main figure (or rig) is a fifth of the frame height or more, 12 % at the very least. A long rig side-on in 9:16 cannot be big (its length fills the width first): shoot it from a front or rear quarter, or track beside it close with the wheels cropped (`rigCrop`).
- (new) No dead ground: the subject (or a foreground prop, a rug, a bush) reaches the bottom fifth of the frame. In a room, frame the pair with their feet near the bottom; low props (a cradle) are shot from above with a rug under them; a long rig is found by searching camera angles with the rig's bottom edge held below about 80 %.
- (new) Holds over ~1.5 s get a second picture at a caption-group start (`beat` in `clark/story.ts`). A 75-90 frame shot cannot give two 45-frame pieces on group starts: split at the group start that gives the most even pieces, or, where the captions are muted (a board being read), exactly at the middle.
- (new) One look per age: the same face (seed and outfit flags, no moustache) for the young soldier in every shot; `weary` (lidded eyes, frown) for a tired or sick face, never `nervous` (its wavy mouth reads as a moustache on a young face).
- (new) Sick in bed reads only from above: the front card laid flat face up on the mattress (`flat` in `Person3`), head on the pillow, blanket box to the waist, the bandaged hand on his chest, the camera at the foot of the bed looking down along him. A profile card rolled onto its back behind a blanket box reads as a man behind a desk.
- (new) A birthplace reads from the set: Canada 1844 is a log cabin (round logs, chinking) with snow and snow-capped pines in the window, the cradle in front of the window.
- (new) The subscribe card never sits on a grave or memorial picture: give it its own final picture after the voice (`card` shot, `SubscribeTag len`), a living, non-memorial place (the park's entrance sign).
- (new) "Crawled under / lying in its shade": a kneeling profile at the wheel reaching under, then the profile card on its back under the bed, between the wheels, eyes open, seen from the shaded side; nothing hurt shown.

**Yerkes fix 5 (Dec 13: full review Yerkes-20261213-0118, 26 faults, plus a fresh audit of every picture)**
- (new) A pale or orange see-through wedge across a far building or a vehicle is the sun's shadow box ending across it (the box is sized around the focus). Turning the receiver's `receiveShadow` off fixes it only if every mesh is caught: a positioned plane's own geometry box sits at the origin, and batched meshes span whole sets. Test with world boxes, or (Yerkes) a per-picture `flatSun` that switches the shadow map off for the whole set; check a still with shadows off to prove the cause.
- (new) Never switch the sun's `castShadow` between pictures in one render tab: three recompiles the programs and the first frames after the switch can render unlit (black frames before the lights come on). Keep it on and stop rooms receiving instead.
- (new) A grey full beard drawn as a flat band with a hard top edge reads as a cloth mask: use a moustache, side hair or a bald crown for an older man.
- (new) Secondary characters never share Yerkes's colours (black coat, red tie, brown moustache) or each other's: change jacket colour, hat and hair together (an auctioneer in tan, balding; a buyer in navy with a fedora, no glasses like the treasury man).
- (new) Two pictures of two men front-on in the same room, a few shots apart, read as one picture held: change the side, the height and who is in it (one alone, close) rather than nudge the lens.
- (new) Idle extras in a row facing the camera (even 2 % specks at a door) read as filler: give each person an action (wave, placard, walk past) or leave them out.
- (new) Signs and boards obey "whole or out" against every edge, including the top of a train roof in front and the stamp/pill band; when a board cannot be whole, hide it and let the pill or stamp name the place. A stamp landing on a sign: fade the sign in after the stamp leaves (`prSign`).
- (new) Nothing behind sits on a head: a car-end gap, a tunnel's lit vanishing point (it sits at lens height, so lift the lens well above or below the hats), an elevated deck, a ship's hull or a building's roofline. With the lens at eye level the horizon runs through every head, so raise the lens until the horizon clears the hats.
- (new) A building or a liner too wide for the frame is shown from far enough off (narrow lens) to be whole, or turned out of frame entirely; never half a building at one edge (name, end card).

**Yerkes fix 4 (Dec 13: full review Yerkes-20261212-2145, 17 faults, plus a fresh audit of every picture)**
- (new) A camera just behind a railing draws a post and the top rail as a huge dark shape across the picture: put the lens above the top rail (or in front of it) and check the still, not only the measure, which knows nothing about set dressing.
- (new) A prop lifted "into place" that runs straight away from the lens hides behind the man holding it: stand him beside the line it lies on, so the prop rises at his side, and look from far down the line with a narrow lens so the background object (the engine) stays whole.
- (new) When a picture has a pill on top and captions below, the subject the caption names sits between them; fill the water or floor below with something of the story (a coal lighter in the river under Lots Road) rather than leave a bare third.
- (new) A tall background object over a walking man (a liner's funnel) is "whole" only when its visible bottom (where the deck hides it) clears his hat: search cameras with the occluding edge, not the object's bounding box (`tools/yk_shipsearch.ts`, `tools/yk_gatesearch.ts`: grid searches on projections that run in seconds).
- (new) Station name boards repeat every 12 m along both walls: a picture can show the named board whole and still have the next one cut by an edge. `hideBoards` (`wall` and a z range) in `yerkes/story.ts` hides just that one; `noBoards` hides them all.
- (new) Two pictures of one shot keep everyone where they stood; when one picture packs them together, step its camera back rather than move people between cuts.
- (new) The projection measure's feet sit a few percent lower than the drawn feet (the box runs to the ground point under the shoes): aim feet near 86 % in the measure to see them near 82 % in the still.
- (new) Several fixers share one working tree: commit only your own folders by path, pull before every push, and keep stills and bundles in your own TMPDIR.

**Yerkes fix 3 (Dec 12: the Clark fix 5 digest applied to a finished Short before it went public)**
- (new) Audit every shot against the digest with numbers, not by eye: a projection-only measure (`yk_measure`-style: people boxes, cards, subjects, wholes, the Like column) answers in a second, so search framings with it and render stills only to confirm.
- (new) Subject size and dead ground fight held props: with the feet near 85 % a standing figure is about 55-60 % tall and a held paper sits near chin height; keep the paper's top at or below the chin and its foot above 61 %.
- (new) A room with a bare floor gets a rug in front of the subject (`rug` in `yerkes/world.ts`, a seeded canvas texture: never `Math.random`, which differs between render tabs). Keep it muted (one field colour, a rim band, a small medallion); concentric rings read as a target.
- (new) `faceTo` must be `atan2(dx, dz)` for this rig (facing = (sin h, cos h)); a flipped x renders the figure from behind. Check a turned figure in a still.
- (new) A shot split into pictures lists only the people, subjects and wholes each picture shows: a listed person out of frame fails "not in shot at all", a listed sign out of frame or half in fails "cut by the frame edge".
- (new) A wide object that cannot sit whole inside 0-84 % (a judge's bench, a table, a long bed) is framed either whole with a margin or running past both side edges (which the check accepts), never with one end cut.
- (new) A kneeling figure is 0.4 m lower than the measure's standing box: in a low shot that puts the face in the caption band. Measure kneelers with their lowered base, or stand them.
- (new) A subject point inside a moving object (a train arriving) is soon "hidden" by its own front: ride the point on the object's front face.
- (new) Run the local framing check over one aligned range (`0 1824 5`). Starting a second range at a frame that is not a multiple of the step broke the report's grouping into many one-frame "blips".
- (new) The sandbox can't download Remotion's headless shell (remotion.media is blocked): pass `BROWSER_EXE=/opt/pw-browsers/headless_shell_as_downloaded/chrome-headless-shell` to `qa.mjs` and `stills.mjs`.

**Lake Mead review 3 (Dec 10: 32 faults)**
- (new) The opening's wreck matches the wreck shown later: if the story says the fin has broken off, the hook shows it broken off and lying where the later shots put it, read from the hook's own angle (not just past the tail where it reads as standing).
- (new) Reflections match what stands above the water: calm water mirrors the banks (the water shader raymarches the reflected ray over the ground), a flying plane over glassy water gets a mirrored copy, and no painted backdrop or floating blob shows in the mirror.
- (new) No grey haze over a cabin shot: the camera is inside the glazing from the first frame (a camera just outside the dome puts the glass tint over the whole picture).
- (new) A sinking plane leaves broken, noisy rings and a bubble patch, never a regular target of perfect circles; a rough splash collar round anything that lands in the water.
- (new) The same people are staged the same way every time they reappear (one helper, `stageRafts`): side-on seated crew, one raft near and low, one far and high, never overlapping, heads clear of the captions.
- (new) What the line names must be in the picture: "one broken arm" shows the sling above the captions, not a head over a gunwale; check the prop or wound itself at full size, not only the face.
- (new) Fact check file: a Short voiced before Dec 9 still needs `factcheck.md` before its next render (plancheck fails without it).

**Lake Mead review 4 (Dec 11: 40 faults)**
- (new) A frame-wide QA zone for the Like/Share column (right of 84 %, 46-84 % down) is checked on every plane key point; a per-shot `NUDGE` in `lakemead/story.ts` shifts or widens a framing without re-aiming it by hand.
- (new) A far-off crust is drawn as soft lumps on its average colour once a shell would be a few pixels (shader `fwidth` fade), never as sandpaper; crusted glazing keeps its frame lines; windows are crusted too.
- (new) Stopped props curl in a smooth arc of several short pieces, never two straight paddles.
- (new) Calm far water seen at a grazing angle: turn the bank mirror off (`bank: 0`) or it draws ruled horizontal bands.
- (new) A rescuer in a boat stands where nothing hides him (a bow-on launch, him on the foredeck) and is at least 12 % of the frame; a second boat never cuts or passes through the raft.
- (new) Ribs that run down to an open bottom end in mid-air: give the glazing an opaque lower skin they land on.
- (new) A park or sign shot has a person with a hand on the sign, ruins round it, and a camera that arcs in; end-card people stand nearer and bigger than the mascot with their heads between the card and the captions.
- (new) The first full local QA run can be wrong (a stale run showed clean shots that failed later): re-run a shot's range alone before trusting a clean report.

**Lake Mead recheck 5 (Dec 11: 5 faults not fixed)**
- (new) A mirror image on glassy water is judged as a picture: the plane as drawn, flipped vertically, starting right under it. A true 3D mirror copy, seen from just above the water, showed the wing spread and sat far below the waterline. `mirror: 2` in `lakemead/world.ts` reflects the copy about the plane through the camera that holds its right axis and the point under the belly.
- (new) Frame bars that run into a converging tip end on a ring at the tip (the nose rim), never short of it.
- (new) A splash collar is a 3D band of thrown water round the hull at the waterline, outside the hull's widest point, low under a wing and tall behind it (`poseCollar`). Foam painted only on the water is foreshortened to a thin line from a low camera. A burst left behind the plane reads as a floating patch of streaks.
- (new) "Same crust scale" is judged on screen: a surface farther off or seen edge-on shows smaller shells. Frame a crust close-up so the parts compared are the same distance from the lens and seen face-on (high above, behind the wing).
- (new) Foundations and other outlined ruins are measured like buildings: `townWhole` in `lakemead` qa() fails any foundation cut by the frame edge.

**Lake Mead fix 6 (Dec 12: the Clark fix 5 digest applied to every shot before it went public, 25 faults)**
- (new) A wreck or a plane over bare water or silt cannot be made big from far off: frame it close and crop it on purpose (`planeCrop` turns off the whole-plane check), with a part of it (a fallen fin, a tail, a wing, an engine) reaching into the bottom fifth. Searching the camera with the subject's bottom edge held below about 80 % (`/home/user/tools/lms.sh az el fov top bot`) is faster than trying by eye.
- (new) Foreground rock mounds placed to fill bare ground drew as dark shards or flat blotches from high deep-water cameras; close crops on the subject itself worked better.
- (new) People in rafts on open water: get within 4-5 m of the near raft, a little above, so the men are a fifth of the frame and the tube runs into the bottom fifth; put the other raft out of frame or well to one side of the centre label, and check the frame edges and the top label against every head (the framing check names each).
- (new) A line about what the crew could see ("they couldn't tell where the water was") needs a crew member on screen: the pilot over his shoulder with the glare through the glass, or the plane from behind flying into the glare. A bare view out of the window with a third of cabin floor is dead ground.
- (new) In a high camera looking steeply down, raising or lowering the look point moves subjects along the depth axis, not simply up or down the screen: measure the subject's screen point after each change instead of guessing.
- (new) Check the subject points themselves: the fallen fin's point was mirrored to the wrong side of the tail, so the check passed or failed on empty silt. Compare the point with the still.
- (new) The end card's speaker sits between the card and the captions: face from about 45 % to 60 % down, feet near the bottom fifth; check both while captions run and after the card appears.
- (new) A world that renders its QA frames slowly needs the step-5 framing check run in chunks (about 470 frames each, about 4 min each here) to stay inside a 10-minute command.

**Lake Mead fix 7 (Dec 13: 24 review faults plus an audit of every picture)**
- (new) When two fixers share a branch, work in your own `git worktree` (node_modules symlinked), so the other fixer's half-made edits in the shared tree can't break your still bundles. Rebase on the shared branch, then push `worktree-branch:shared-branch`. Stage only your own folder: never `git add -A`.
- (new) A cabin camera behind a seated pilot sees the seat back as a grey wall over the lower two thirds of the frame, and the bulkhead behind it does the same. `noConsole` now also hides the bulkhead, the seat backs and the nav box. The pilot's side card then reads in profile, facing the glare.
- (new) The shallow-light set has its bright surface plane at y = 30. A camera above about y = 28 sees only fog, so whole-plane views there have to stay low or close, with the wings past both edges.
- (new) Seen from straight above, a wreck with its engines torn off is a cross. Use an oblique view from the front-left, with the nose low and the wings past both edges, never a plan view.
- (new) A pale "hole" on top of a crusted glazed nose was the crust material's back faces culled. Make the crust double-sided (`GLAZE_CRUST_M`).
- (new) The bathtub ring reads only as a crisp near-white band in the lake-ground shader, from the old waterline down to today's water. A soft vertex-colour blend reads as sand.
- (new) A sinking fin's serial crosses the caption band. Start it lower and sink it slower, so the serial is under the captions from the first frame.
- (new) The lakemead qa flags a subject point that projects below 74 % as "under the subtitles". Put subject points on a visible part above that line (the cockpit top, not the nose tip, in low views).
- (new) A close detail shot still has to keep every separate object (a bent prop, a fallen fin) whole or out of frame. Shift the camera with a TU() tuning array and check the keypoints with `tools/lm_measure.ts` before rendering.

**Lake Mead fix 8 (Dec 13: 22 review faults, new kinds: things that read as something else)**
- (new) Every object has to read as what it is at phone size. A crusted glazed nose with dark frame rings reads as a barrel or a pinecone. Draw panes of dark glass with crust in clumps and a plain crust tip. An engine lying apart with spread blades reads as a toy plane, so keep it on the wing with short crusted prop stubs (`b29.ts` hides the outer blades on non-metal skins).
- (new) After editing a line, check that a `//` comment did not swallow the code after it. In fix 8 `E.add(pg)` ended up inside a comment, and every engine silently lost its propeller.
- (new) Splash and wake: a fan of white streaks behind a plane reads as a beam of light. Round white puffs read as clouds or cotton balls. Use a thin broken foam ring round a thing in the water, and no wake fan in the air.
- (new) Rings where something sank must be centred on it and small. Rings spread under the lens read as white blobs. Noise that follows the angle round a small ring cuts it into wedges that read as rays, so use noise over the water's position.
- (new) Soft white vertical streaks on near water (glare) read as rain or scratches. Turn the glare off on bank views.
- (new) A wreck seen from above, or from a high quarter, is a cross. Use a low view (elevation about 20 degrees or less): in profile from the side, or low off a front quarter. Put crusted stones near the lens (`foreAt(cam, gy, MOUND)`) so the bed below is not dead ground. Use `tools/lm8_find.sh` (a constrained camera search) and `tools/lm8_cam.sh` to project the keypoints.
- (new) A cap's bars must show in every view of the character. The toon visor side view draws them only with `sideBars: true`.
- (new) A moustache over a "nervous" wavy mouth reads as two moustaches. Faces with a moustache map nervous and shock to firm.
- (new) A picture of 0.8 s or less (about 25 frames) is a flash. A still hold of about 1.9 s is a hold. Make it one picture with a real camera move (a crane, an arc or a push of several metres), not two beats.
- (new) Rubble is irregular: jittered icosahedra, and walls with hashed-vertex jagged tops. Boxes and slabs read as clean grey crates.
- (new) The end card needs a visible gap above the cap. Raise the card (`SubscribeTag top` 34, mascot `feet` 53.5) and pull the camera back, so the head sits between the card and the captions.
- (new) "Looking into the glare": put the camera behind the empty seat across the cabin, so the pilot sits at one side of the frame in profile, facing the bright glazing that is ahead of his face. From behind his own shoulder, the glare sits behind his head.
- (new) A pill over a far raft: bring the far raft nearer and to one side, so that its men sit under the pill with a gap.
- (new) Parallel still renders each need their own TMPDIR. One run's clean-up of `remotion-*` deletes the other run's bundle.

**Lake Mead fix 9 (Dec 13: 19 review faults)**
- (new) A whole plane in a 9:16 frame is at most about a fifth of the frame high. Shoot it low (15-23 degrees) in profile from the side or off a front quarter, all of it between the label band and the captions; a camera from behind the tail with both wings past both edges is the other choice. Search with a projection tool that rejects a wing inside the frame while the other is past an edge, any key point under the pill, and the Like column (`/home/user/tools/lm9_find3.ts`).
- (new) A propeller torn off in a crash, with blades, reads as a bird or a little plane. Draw the crashing plane's bent props as hubs only.
- (new) Splash foam: a soft gaussian ring with noise breaks, never dashes spaced round the angle (they read as rays or wedges).
- (new) A camera on the water tilted up 10-12 degrees puts the waterline in the bottom fifth: the near water shrinks to a band and the sinking thing fills the frame.
- (new) A torn engine that skids on behind the plane is hidden from a camera ahead of the plane. Keep the engines near the wing roots and look from a front quarter, a little above, so all three sit behind the wings above the captions.
- (new) A standing man at a waist-high box: the box's plate sits just over the captions only if the box is high enough; to lose the bare floor under his feet, zoom (NUDGE k about 0.96) and raise the box rather than tilting the camera.
- (new) A broken-off fin needs a jagged stub plate on the fuselage where it stood (`B29.stub`, shown with `finDown`).
- (new) A launch read as a tub from straight astern; turn it to a three-quarter view so its bow and cabin show.
- (new) Look at `sed`/Python edits that put a comment in the middle of a line: in fix 9 a comment again swallowed a `found(...)` call after it.

**Lake Mead fix 10 (Dec 13: 15 review faults)**
- (new) Three wreck shots on the bed need three different places, not three distances: low off a front quarter (hook), from behind a rear quarter craning up (shallow), head-on rising (raise). Keep the elevation at 20 degrees or less; a high rear view reads as an X and a high nose view as a cross.
- (new) A glare sprite far out past the glazing sits behind the pilot's head and only greys the glass. Put the bloom just inside the glazing, ahead of his face, with a starburst of thin rays, so it reads as the sun and not as haze.
- (new) A seated figure needs a seat back, a post and a foot plate, and a wheel his hands are on. A box with no back reads as a crate.
- (new) A sling drawn as a flat white shape reads as a tray. Draw a triangle of cloth with fold lines and a bare hand past its end (`slingHand` in bridge/toon.ts, off by default).
- (new) Foreground stones need an opaque, textured material that fits the set. Transparent green discs read as glass.
- (new) A lone set rock near the lens is cut by the frame edge as the camera moves. Find it by its index (the set's `rr()` formula is plain JS) and skip it, instead of moving the camera.
- (new) Ruins read as low dry-stone walls only when they are courses of rounded stones with a few fallen ones. Thin jagged slabs read as crystals.
- (new) From water level a far shore is always close to one horizontal line. Break its top with outcrops (rocks only on the far bank: on the near side they rose as a boulder behind the St. Thomas sign). Islets 40-150 m out did not show from the rafts and were dropped.
- (new) A flat fallen part on a bed of the same colour disappears. Tilt it a little, darken it, and give it panel lines (rudder hinge, trim tabs).

**Yerkes review 1 (Dec 11: 24 faults)**
- (new) One costume per character, and it is defined once: a single outfit key (`yerkes`) is used in every shot. In prison he wears grey, with the same face seed and moustache. A younger or older variant reads as a different man.
- (new) Every shot shows its own words. The opening line about the Tube shows the Underground roundel and a train at frame 0. "Done time" shows a cell with a barred door and window. "The elevated Loop" shows a car on the structure. "Electrified the steam-hauled railway" shows a steam engine with the conductor rail being laid.
- (new) A death line never shows the man alive: show an empty room with his hat on the stand and the place named in the room. Nobody at an estate sale wears his colours.
- (new) Lay out the vertical band before posing anything. Stamps and pills use 19.6-33 %, captions 61-70 % and the Like column x > 84 % at 46-84 %. A building has to fit between them: if its height/width is over about 0.7, no camera distance fits it whole above the captions in a 9:16 frame. Make it wider and lower (the Waldorf became 44 x 22 m).
- (new) An in-world name sign never sits where a stamp lands. End the stamp at the word the sign says, so the sign takes over as the caption is muted (33 MONTHS ends at "Eastern"; the EASTERN STATE sign shows after it).
- (new) Water behind a parapet is hidden from eye height. Use an iron railing on a terrace edge so the river shows through.
- (new) Measure framing without rendering (`tools/yk_measure.ts` projects people, cards, wholes and room signs per shot in about 1 s). Then render stills and look. Five tuning passes took minutes each this way.
- (new) A subject point for the ray test sits on the visible surface of its thing (the train's near side, the hat's front, the lamp's glass toward the camera), not inside it, or the check reports it hidden by itself.
- (new) Two consecutive shots of the same man against the same backdrop read as one repeated setup. Each opening picture and each line opening gets its own place (quay, cell, platform; Bakerloo across the track from high, Piccadilly low to its board, Hampstead with a train head-on).


**Yerkes recheck 2 (Dec 11: 3 faults not fixed, 1 new)**
- (new) A vehicle standing behind two people shot at eye height has its wheels in the caption band and fills the width. Put a short car (about 5.7 m) on a far track (about 22 m out) and raise the camera to about 3.15 m, looking down 15 degrees. The car's base only clears the hat tops when the camera is higher than about 2.7 m (men 5-6 m away). Stand the camera between two of the elevated's spans so no column crosses the car.
- (new) A placard is held by a man nobody stands in front of. Its pole runs in front of his shoulder into both hands, at chest and waist height. It leans out past his own head, and the placard leans with it (`spin`). Before rendering, check the gap between the pole and every nearer head.
- (new) If a held paper runs into the captions, tilt the camera down (a lower look point) so the whole picture rises. Raising the paper would put it over the holder's face.
- (new) On an end card with a top hat, measure against the hat's top, not the head's. Card centre at 27.4 % (its top just under 19.6 %). The camera's settle ends on the frame the card comes in.
- (new) `splice.json` cuts the base after the patch. A patch that ends on the video's last frame leaves that part empty, which the concat is not known to handle. A fix in the last shot was rendered whole (the end card) instead.

**Checking (what failed on Doss)**
- (Wind River) A weak spot written down at upload time is a defect that was shipped: fix it before the upload request is pushed, not after Daniel asks. The Wind River Short was uploaded with five listed weak spots and had to be rendered and uploaded again.
- (Wind River) After every render, look at every label against the head under it at full size, as written above; the measured check passing does not replace it.
- The framing check passing is not a pass. Before rendering, write down for every shot who is in it, what each one is doing, what each hand holds, where every rope and prop runs and which label is up; then look at a still of the first, middle and last frame and tick each line. "Clean" is not a finding.
- A weak spot that has been noticed is a defect to fix before upload, not a note for the report.
- After the render: every 10th frame on contact sheets, then every label against the head under it at full size.
- When Daniel sends frames: number every fault in every frame back to him first, fix all of them, add each as a rule here, and build it into shared code or the check where it can be measured.
- (School buses) The cloud check measures more frames than the local every-5th pass and fails on a head cut for a few frames at the end of a camera move: when the local report shows a one-sample blip on a person, run the local check on every frame of that shot before pushing.

## Pipeline
1. **Script**: `src/videos/<short>/timeline.ts`, SEGMENTS (`say` = what the narrator reads, `show` = subtitles). Then the independent fact check (`FACTCHECK.md`); no voice until `factcheck.md` says `VERIFIED`.
2. **Voice**: generate it in ElevenLabs, then push `public/<short>/voice-source.json` (url, target_seconds).
   The **Align to voice** workflow tightens it, transcribes it, re-times shots and subtitles to it, and starts the render.
   The composition id must already be in `src/Root.tsx` (its name = the folder name, any case, **letters only**), or the align step fails.
3. **Framing check** (`qa.yml`, also the first job of every render; the render does not run if it fails):
   - Renders every 5th frame small, and measures each one in the 3D scene itself (`FWorld.qa`):
     - every character: no head cut by the frame edge, no headless body, nobody too close to the lens, no face
       filling the screen (except shots listed in `CLOSEUP_OK`); people walking through a street may cross the sides;
     - every shot's **subjects** (`FWorld.subjects`: the prop or painted mark the narration is about at that moment)
       must be in shot, not hidden behind anything, and painted numbers must not sit under the subtitles.
   - **Screen checks shared by every world** (`bridge/checks.ts`, Dec 4; call `screenChecks()` from the world's `qa()` as `doss/world.ts` does): a label touching or covering a head; a rope drawn across a head, or across the body of someone who is not holding it or tied into it; a head under YouTube's top buttons or its Like / Share column; nobody in the shot big enough to read; the `sit` pose without `seated: true`; a callout that only repeats the caption, or a stamp that repeats it at the captions' height.
   - What it still cannot see: whether a pose, a face or a picture means the right thing. That is the by-eye pass.
   - Problems that last two samples or more fail the check. One-sample blips during camera moves are listed but allowed.
   - Publishes `qa.md` and numbered contact sheets (`sheet_*.jpg`, frame, shot and time on every tile) to the `qa` branch.
   - **Run it locally first on every changed range** (Nov 21): `node scripts/qa.mjs <Comp> <first> <last> <step> 0.3 <dir>` then `node scripts/qa-report.mjs <dir> <step>`, with `BROWSER_EXE` set. One range at a time (parallel runs share a tmp folder).
4. **By-eye pass (always, before anything is delivered)**: read every contact sheet against the narration.
   The measurements can't judge what a picture *means*: does the shot show what's being said, do numbers read, is
   anything ugly. Fix, re-run the check, re-read the sheets for the shots that changed.
   **Check every changed shot from its first frame to its last, not two frames** (Nov 13: the dam lake poked through the wall in the clocks Short because only two frames were checked).
   **Go through the "No known weak spots" list below shot by shot. Anything on it gets fixed here, before the render.**
5. **Render**: only after `scripts/plancheck.mjs` passes, the contact sheet review says `PASS` and `mix.m4a` is committed (see "Workflow stages added Dec 9, 2026"). Push `render.json`. Output is a GitHub release with the MP4 (voice muxed in) and a report.
6. **Final pass on the rendered MP4**: contact sheet every 10 frames before sending. Run the "No known weak spots" list again on these sheets. If anything on it shows, patch the shots (see "Fixing a video") and look again. **Do not upload with a list of weak spots.**
   **Independent review (Dec 6, 2026; a gate, not a note)**: the final pass above is done by the session that built the video, and it has passed videos Daniel then had to stop (Doss) or have redone (Wind River). So before any upload request, a fresh agent that has not seen the build reviews the rendered MP4 against the narration and the digest, following `REVIEW.md`, and writes `reviews/<release tag>.md` with `PASS` or `FAIL` on the first line. The builder does not edit that file or overrule a fault; a disputed fault goes to Daniel. **On `FAIL` the video is redone without being asked**: fix every fault, render again, new reviewer, until `PASS` or the cap (Dec 14, 2026: each fix round splits the faults into groups of about three, one fresh fixer agent per group on Sonnet, then a fresh full review on Opus; at most 3 failed full reviews per Short, then Daniel watches the latest inputs himself; see `REVIEW.md`). **`upload.yml` refuses a Short whose release has no `reviews/<release tag>.md` starting with `PASS`.**
7. **Upload**: push `upload.json`. Default publish times (Daniel, Nov 16): **Shorts 10:00 AM Central, long-forms 12:00 PM Central.** If a Short links a long-form (since Dec 22, 2026 every story with a long-form), upload the long-form first to get its id (or upload the Short with `LONGFORM_LINK_PENDING` and fix it with `manage.json` `replace_text` afterwards). If the upload job sits in `actions/checkout` for more than a few minutes, cancel and rerun it (Nov 16: hung 20 min, rerun took 1.5 min). **Scheduling (Daniel, Nov 20):** once a story's Short and long-form are both made, they go on the next day with nothing scheduled yet, at those times.

## No known weak spots (Daniel, Nov 17, after the Great Stink Short: "make sure you don't make those mistakes from now on")
The Great Stink Short was uploaded with seven weak spots that were seen, written down and shipped anyway. That is the mistake. A weak spot that has been noticed is a defect to fix, not a note for the report. Every video from now on passes this list at step 4 and again at step 6.

- **Frame 0 matches the frames after it.** The hook's first frame has the same framing as the next ten; no wider first frame. Compare frame 0, 5 and 10 in stills.
- **Nobody is half in frame, anywhere.** That includes slides, pans and background people. Marking a character `extra` or `pass` only hides them from the framing check; it does not fix the picture. Move them fully in or take them out. (Great Stink: half-cut bench members on the "for years" slide.)
- **Whoever the line is about shows their face.** Three-quarter to camera at least once in the shot, not a profile behind a prop. (Great Stink: the man running for the door was a profile behind a handkerchief.)
- **Every thing the narration names is on screen when it is named.** Places and objects, not just people: if he runs "for the door", the door is in shot; if they "flush their toilets" into the river, a toilet or a pipe is shown. Go through the script noun by noun and point to each one in a still.
- **The subscribe mascot stands on empty floor.** Stage the last shot so nobody is where the mascot walks in and stands (left-centre, feet at ~57%). (Great Stink: he stood over the soaking man.)
- **Liquid reads at phone size.** A stream, pour or spill is at least as thick as a character's arm and a clearly different colour from what is behind it. (Great Stink: the pump's brown stream was a thin line.)
- **Water is never one flat plane.** It gets moving waves or ripples and a light reflection or highlight, and something breaks where it meets a bank or a hull.
- **Small set dressing reads as what it is.** Clothes on a line, signs and tools get their own colours and a lit side; nothing important is a dark shape against the sky.
- **A new set is looked at from every camera in the story, first frame to last,** before the render, not only the frames the framing check sampled.

### Added Nov 20 (Daniel's frames from the posted Cahaba long-form, 1:16–1:17, and Longyearbyen: "issues that need to not happen anymore")
- **Every support reaches the ground.** Trestle legs, posts, piers and poles end on the ground or on a footing, on slopes too: no legs stopping in mid-air. (Cahaba long-form: the timber bents beside the stone pier hung above the slope.) Check each support's bottom against the terrain height in code, not by eye.
- **Trees and scenery never pass through a structure.** No tree growing through a bridge deck, truss, roof or wall; keep a clear radius round every structure when scattering trees and rocks. (Cahaba: a pine rose through the span.)
- **Nothing floats.** Rocks, boulders and props rest on the ground or on something; snap scattered rocks to the terrain. (Cahaba: boulders hanging in the air near the deck.)
- **Distant walls and slopes get texture and detail,** never bare flat grey/white triangles (the background rule applies to far terrain too). (Cahaba: the far gorge wall.)
- **Tools are really held and work when they look like they work.** Hands on the handle; dirt only flies when the blade is actually digging. (Longyearbyen tent: dirt flew off a resting shovel.)
- **Nobody stands on a grave or other thing they wouldn't stand on.** Stage people beside the mounds and coffins, not on top. (Longyearbyen tent.)
- **Diagrams must be physically right.** The sun is in the sky, never drawn underground or inside a soil layer; every icon sits in the layer or place it describes. (Longyearbyen long-form 5:37: the sun was drawn inside the permafrost.)
- **Diagram labels never cover the things they label, and nothing is cut by the frame edge.** Keep a margin on every side for signs and text. (Same frame: "THAWS EVERY SUMMER" covered a coffin, the "SUMMER: IT THAWS" sign was cut off at the top, and labels ran to the right edge.)

### Added Nov 21 (Daniel's frames from the posted Köpenick long-form)
- **Flags read correctly at phone size.** Every stripe is visible: a dark stripe on a dark wall needs light on it or an outline. (Köpenick beer hall: the Imperial black-white-red flag lost its black stripe in the dark and read as Poland's white-red flag.) Check each flag in a still against the real one.
- **Every held prop is held and reads as what it is.** A prop someone has is in a visible hand, not hanging in front of or beside the body, and at a size and shape anyone can name. (Köpenick: the L-shaped shoe last over his chest in the "in prison" shot didn't read as a shoe at all; in the "caught at breakfast" shot the bread roll was an oversized brown cylinder floating at his shoulder with no hand showing.) The Nov 13 rule already said hands on props; check it on every prop, every shot.
- **The set matches the line.** When the narration says where we are ("in prison"), the shot is that place or something that clearly means it, not a reused set from another beat. (Köpenick: "in prison" played in the junk shop with its price tags.)
- **Faces read at phone size.** A "shock" mouth must not sit on top of a moustache or look like a gaping hole; check every close face with a moustache in a still. (Köpenick "for the reward": the big open "O" over his white moustache read as nothing anyone could name.) The Peigneur world now draws "shock" as "nervous" on anyone with a moustache.

### Added Nov 21 (Lake Peigneur build, found in our own still review)
- **No scenery just off frame reaching into it.** A tree limb whose canopy is out of shot reads as a black wire across the ground. Add every camera's spot (start and end) to the tree/rock clear-zones, not only the structures. (Peigneur garden shots: two long dark "wires" across the lawn. Nov 22: most such "wires" were really the `mergeFacets` bug below, not limbs.)
- **Moving set pieces turn about their own pivot.** A group rotated about the world origin swings hundreds of metres away. (Peigneur: the slumping island block flew into the sky over the whirlpool.) Set the group position so the pivot stays put, and hide pieces that would poke through the ground at rest.
- **Skies are closed.** A sky cylinder gets a lid in its top colour, or a tilted-up camera sees past the rim as a white arc.
- **Don't shoot through a lattice.** Open the face the camera looks through (a derrick's V-door) or move the camera; X-braces across the faces make the shot unreadable.
- **A Short shot reused in 16:9 shows more on each side.** Recheck every reused shot for what the portrait frame hid (Peigneur: barge hulls, a tug wheelhouse, the mine shed).
- **Board text fits the frame.** Long lines on number boards and check lists get shorter words or a smaller size; labels never overlap each other. Peigneur long-form: three board lines that fit locally ran off the frame in the real render and had to be patched, because local stills used a stand-in font (DejaVu Sans, about half as wide). **Since Nov 22 local stills and the local framing check use the real Montserrat** (`scripts/font-stub.js` loads `public/fonts/Montserrat-Variable.ttf`, SIL OFL), so a line that fits in a local still fits in the render. Still keep lines under ~1,600 px on a 1920 board, which leaves room for the board's own slide.

### Added Nov 22 (Daniel's frames from the posted Lake Peigneur Short and long-form: "fix the code")
Fixed in the code the same day (Peigneur world and the shared `bridge/scenery.ts`); the rules stand for every new video.
- **Long thin dark lines across ground or water are broken geometry, not scenery.** `mergeFacets` (bridge/scenery.ts) copied indexed geometry (cylinder trunks, rods) as a triangle soup, which stitched long slivers across the scene: the "wires" on the Peigneur lawns, the black line across the lake today, the stray lines under the oaks. Fixed for every world that uses it (Cahaba, Köpenick, Longyearbyen, Great Stink, kit test). Any new merge helper must call `toNonIndexed()` first. To find a mystery line: the colour-index render (below), then raycast through its pixels and print what is hit; a NaN distance means broken geometry.
- **People ride what they ride.** In a boat or vehicle they move, bob, rock and turn with it (`ride: "skiff"` or a vehicle index in the Peigneur world; `ride` in the Titanic world), and they stand in the gaps between seats, never on a seat. Compare two frames 20 apart in every boat shot. (Peigneur: the skiff rocked and the two men didn't; both stood on the thwarts, which read as orange blocks under their feet.)
- **Every part of one body of water is painted in that water's colours.** A whirlpool, a pour or a fall uses the lake's palette and meets the lake with no seam or raised rim; foam is thin and broken. Wide white bands read as gaps in the water. (Peigneur: a striped tan/brown funnel and wide white rings.)
- **Running water runs the right way.** Check the direction against the facts and in two frames ~10 apart: downhill on a fall, and the way the story says (the Delcambre Canal ran from the Gulf INTO the crater). (Peigneur: the waterfall texture scrolled uphill.)
- **Running water is never blocky.** Soft, blurred streaks and foam; no hard rectangles (they read as pixels / Minecraft). A stream ribbon follows the ground at every vertex and fades at its edges, so it lies in its bed instead of floating over it like a slab.
- **Buildings sit on level ground.** On a slope, level the ground under the building and its yard (a terrace, `TERRACES` in peigneur/place.ts) and give it a foundation down to the lowest point, posts that reach the ground and steps to the door. People standing there use the terrace height. (Peigneur: the Jefferson house stood on a 6 m slope with its uphill side buried.)
- **Work is shown where the work is.** A pick strikes a wall or face, chips fly off the struck surface at the blow, a shovel goes into a heap. (Peigneur: a miner swung a pick at empty air in the middle of the room, chips appearing out of nowhere.)
- **Every way the narration says people moved is shown.** "In carts and vehicles", "drove": the vehicles are on screen with the people in them. (Peigneur long-form: the men walked while the line said carts; LaSalle "drove" while standing on foot.)
- **Lifts and cages run in a real shaft.** An opening in the wall, the shaft behind it; as the cage rises it goes out of sight. A subject that is meant to vanish stops being a subject once it has gone. (Peigneur: the cage hung in front of a painted dark rectangle and rose up the outside of the wall.)
- **Signs sit where every camera on them holds them whole.** Check each sign in every shot that sees it. (Peigneur: "CAGE: 8 MEN" cut by the frame; the signs are now centred over the shaft.)
- **Shorts: nothing important in the top ~17 % of the frame.** YouTube's Subscriptions / Live / Trends buttons cover roughly 7–13 % in the Shorts feed. Callouts and pills go at y ≥ 19 %. (Peigneur: "3 HOURS" and the Delcambre Canal pill sat under them.)
- **The picture holds while its caption is up.** If a caption ("11 BARGES", "WATERFALL POURED") is still on screen after the cut, the next shot must still show that thing, or the cut moves. Make the thing a subject of both shots. (Peigneur: "11 BARGES" over a shot of trees; "the waterfall poured into the hole" over a crater with no waterfall.)

### Added Nov 23 (Frank Hayes build, found in our own still review and framing check)
- **A Short's frame is narrow: track anything that moves across it.** At a 44° vertical field of view a 9:16 frame is only ~27° wide, so a horse crossing it at racing speed is in shot for well under a second. Tracking shots (the camera moves with the subject) or shots along the line of travel; two subjects in one frame must sit nearly in line from the camera. Check with the framing check's "not in shot" lines, not by guessing.
- **Riders sit on what they ride.** Jockeys are side-view `ride` cards (`bodySide` mode "ride", bridge/toon.ts) placed on the saddle every frame, offset toward the camera so the near leg is outside the horse; slumping, swaying and falling off are pose/tilt/slide on the same card. Race tack (saddle, number cloth) only on horses in the race, never on a horse in its stall.
- **Animals touch the ground.** A walking or galloping animal is dropped so its lowest hoof sits on the ground every frame (hayes/horse.ts `pose`); its stride phase follows the distance it travels, so the feet keep pace with the ground.
- **The subscribe card never plays over a sad scene.** If a Short ends on a death or a funeral, run the Short on past the voice into a neutral loop shot (back to the hook's framing) and let the card play there. Keep the card's default length: the render mixes the slap in 70 frames before the end.
- **The person who died is never shown hurt.** He slides off and lies still, seen from a distance with people round him; no injury, no close-up of the body.

### Added Nov 24 (Centralia Short)
- **When you split a shot, check every overlay that ends on it.** An item whose `f1` is `B("<shot>")` silently disappears if a new cut makes that shot end before the item's `f0` (`ITEMS` drops items with `f1 <= f0`). Centralia's "64 YEARS" stamp vanished from the first render this way and had to be patched. After adding a cut, grep `ITEMS` for the split shot's name.
- **Subjects are the nouns the narration names, nothing else.** Decorative props (a sign, a truck, a tree) listed as subjects only fail the framing check; drop them.
- **Cameras in a pit or a hole stay above its ground.** Check the camera's height against the set's ground function at its x, z for both ends of every move (Centralia: three pit cameras started under the rim).

### Added Nov 24 (Centralia long-form)
- **Check the aligned words for collapsed phrases.** After Align, list any within-segment gap over 1.2 s and any run of words sharing one timestamp; the aligner can pile a whole clause onto the next segment's start (Centralia seg 36: "And one by one, the houses came down" all at 279.82 s). Find the speech in the voice by loudness and set those word times by hand in WORDS.
- **The frozenlong "calendar" glyph always shows "8".** Don't use it for a date; leave the glyph off.
- **New flat structures need a hole in the grass.** Grass grows wherever the set's `turf` returns a height; when you add an apron, a pad or a lot, exclude its footprint in `turf` (the gas station apron grew grass through it).
- **Place new props against what's already in the room.** Check a wall prop against stairs, shelves and furnaces before shooting it (the gas monitor was hung behind the cellar stairs and no camera could see it).
- **An opening in a sloped wall is a dark disc laid along the wall's normal, with a rim of rocks;** a tube pushed into the slope sticks out as a floating crescent.

### Added Nov 25 (Toledo War Short and long-form)
- **A 9:16 frame is narrow: stage groups in depth, not side by side.** The half-width you can fill is about 0.24 x the distance at fov 46 (0.26 x at fov 50); two people 1.5 m apart need the camera about 5 m back. The Toledo first pass lost whole militia lines and half the tavern off the frame edges; restaged as files receding from the camera, marching toward it, or in two rows.
- **`walker()` takes an absolute x.** In any set that isn't at the origin, pass `Wd(x, 0, 0)[0]` (or the set's helper); a bare local x walks the cast through the river town 400 m away and the shot plays empty.
- **A map that colours two claims must put each colour on the right line.** On the Toledo map Ohio's line is the northern (Harris) one and Michigan's the southern (Fulton) one; the first draft had them swapped. Check claim colours against the facts, not just the shapes.
- **Winter sets get no leafy trees.** Use pines only (`forest(..., 0, winter)`) when a set can show snow.
- **A wide shot of a rock face shows its box.** A flat-topped cliff with a side wall reads as a block from far away; keep cameras close to it or turn them toward the lake and trees.

### Added Nov 26 (War of the Bucket Short and long-form)
- **Cameras never stand inside an army.** Instanced ranks fill a whole block; a camera inside it shows a helmet brim filling the lens. Put the camera outside the block, or hide the ranks round it with `ArmySt.hide` (bucket/world.ts). Check every shot that shows an army for ranks between the camera and the subject.
- **Big set pieces have footprints the shots don't show.** Before standing a camera or people on a wall walk, check the gate tower's and the wall towers' boxes (the first wall-walk shots stood inside the gate tower). Same for any camera near a building: check its x, z against every box in the set.
- **People on a wall walk stand in the gaps between merlons,** or the merlons hide them from below. Work the gap centres out from the merlon spacing, or shoot along the walk.
- **A subject at the middle of a hollow prop** (the bucket) hits the prop's own wall in the hidden check: give it a radius bigger than the prop (0.25 for the bucket).
- **A subject point inside a closed building** (a castle's middle) always reads as hidden: point at the face the camera sees (the gatehouse front).
- **Tracking shots track.** When people walk or ride across a long-form frame, the camera moves with them (or the shot is cut short); a pan the other way loses them (long-form "trample" and "detach").
- **Long-form: reused Short shots framed for the subscribe card.** The long-form's card and mascot come in on the right; a Short shot framed with the subject right of centre (the Short's own end-card framing) collides with it. Use a long-form shot with the subject on the left (`hookL`).
- **Board lines fit at the board's largest zoom.** `Mv` scales a board up to ~1.12; a checklist row or a label that fits at rest can run off the frame. Keep rows under ~30 characters at size 76-84. A line's own pop-in overshoots too: the poem board's red line at size 110 ran off both edges for four frames, so check the frames right after each line appears. The snap zoom (`m: 4`) starts at 1.42: only use it on centred text.
- **Every party the narration names is in the shot.** "Picks a small fight with a Bolognese advance guard" played over Modenese riders alone; the long-form now cuts to the far bank with Bologna's men on it. Check each "with X" / "against X" line for X.
- **The chapter tag and the subscribe card never sit on a label.** A chapter that opens on a map gets its tag on the free side (`right: true` in `CHAPTERS`); a board that follows a subscribe ask starts after the card has floated away (cut on a later word).
- **Adding a cut to a long-form after a render: cut inside the existing shot** (a spec that switches at a word), not a new raw shot. Shot ids seed the hand-held sway, so a new shot shifts every later shot and a patch no longer matches the base.

### Added Nov 27 (Timothy Dexter Short and long-form)
- **Faces sit above the captions.** In a 9:16 close-up aim the camera ~0.3 m below the eyes (look at y ≈ 1.2 for a standing card), so the face lands at ~35–45 % of the frame; captions start at 61 %. In 16:9 re-shoots (`R()`) use `up()`/`far()` in dexterlong/story3d.ts for the same.
- **Stamps never cover what is held up.** The default stamp height (24 %) sits on a raised prop or a statue on its column; put the stamp below the face in those shots (~56 % on a close-up, ~45 % on a wide). Check the first and last frame each stamp is up.
- **A subject point inside a solid prop reads as hidden** (a coffin's middle, a pan's centre): point at the face the camera sees, or give the subject a radius bigger than the prop.
- **Signs and boards the camera stands under get cut by the top edge** (the strike board over the wharf, the shop sign over a two-shot): aim lower so they leave the frame entirely, or hide them for that shot (`nostrike` in the Dexter world).
- **Crowds fit the frame or thin out.** A crowd wider than the frame leaves half-people at both edges: drop the outer files (`mourners(..., skip)`) and widen the lens, rather than marking them extra.
- **Smoke rises past whoever stands behind the fire.** Put the cook beside the fire, not behind it.
- **Splice: a patch can start at frame 0** (the "before" part is skipped). Two range renders that finish in the same minute collide on the release tag; re-run the failed stitch job.

### Added Nov 28 (Dubois Short and long-form)
- **Signs over a door hang below the eave.** A sign put above a cabin door ends up inside the gable's front face and the roof hides it from every camera; hang it from the porch beam (Dubois: the post office sign) and list it as a subject so the hidden check sees it.
- **A sign right over the people gets cut by the top edge in close shots.** Hide it for those shots (`posign: false` in the Dubois world), as with `nostrike`.
- **A close-up next to a big sign is shot from the side** so the sign is out of frame rather than cut by the edge; recheck the same shot in 16:9, where the wider frame brings the sign back.
- **A reverse angle in a room needs the fourth wall.** Without it the subject stands in front of a dark void (the Washington office got a front wall with windows and drapes).
- **Riders and horses keep clear of tree spots.** Cottonwoods line the creek bank; horses were moved 2.5 m off the tree line so no trunk passes through a horse or rider.
- **Track a moving horse in 9:16 every frame** (camera position and look follow the horse's x, the look a little ahead of it); a move from a start to an end point lets the horse run off the frame edge.
- **A round prop that doesn't read is cut.** The mail sack (a squashed sphere) read as an egg at the frame edge and was removed.
- **No call over the hook's sign.** A 24 % call sat on the town's name in the opening shot; the sign is the hook, so the call was dropped.
- **The word the line is about must be whole in frame.** The clerk shot cut the proposed name off at "Ti…"; the camera was moved until the clerk and "Tibo" were both whole.
- **Long-form boards are laid out on 1920 × 1080.** The closing question board used x = 640 (a 1280-wide layout) and its first line ran off the left edge; check every `At x=` in a new boards file is centred on 960 unless deliberately offset.
- **Riders sit the way their story rides (Daniel, Nov 28, from the posted Dubois Short: "We need to fix how the riders ride").** The `ride` card's default is the Hayes jockey crouch (short stirrups, body folded over the neck), and the Dubois mail rider went out hunched over the withers with no leg showing. Anyone who isn't race-riding uses `seat: "upright"` (bridge/toon.ts: sitting up over the middle of the back, the near leg down the horse's side in a stirrup, hands low on the reins) with `rideUp(o, "upright")` for the card height and the card 0.4 m off the horse's centre line; Western stories also call `horse.western()` (hayes/horse.ts: stock saddle with horn and cantle, seat and reins moved back). The Dubois world does all of this; copy it. Check every rider in a still: back upright, a leg visible down the side, foot in a stirrup, hands on the reins.

### Added Nov 29 (Bomber Mountain Short and long-form)
- **A long-form that re-shoots Short shots (`R()`) changes when the Short does.** Every fix to a Short spec after the long-form render (the snow, wear and route shots here) means the long-form is rendered again; recheck those shots in 16:9 first.
- **The end loop keeps the subject in frame.** Holding the plane half off the right edge behind the subscribe card failed the framing check ("the bomber: not in shot"); pull back so the whole plane sits under the card, then settle to frame 0.
- **A wreck reads only through a part people know.** Close shots of loose skin panels read as white shards; frame wreck shots on the fin with its number, or an engine with its propeller, and run snow / worn / bare as a time-lapse on that same view.
- **Wall boards in 9:16 sit above the captions.** The route board's bottom row (Grand Island) was under the caption; aim the camera lower so the board ends above ~60 %.
- **Close-ups of a map board keep every label whole** (the ring board cut "CLOUD PEAK" at the frame edge in 16:9); pull back until the labels fit, then check the caption isn't on the key one.
- **Big single-line boards fit at 15 characters:** "BOMBER MOUNTAIN" at size 170 ran off both edges; 136 fits.
- **Cattle need their own model.** The horse made stocky didn't read as a cow; `bomber/cow.ts` has a boxy Hereford/Angus with short legs and horns, grazing and walking poses.
- **Planes as subjects:** radius ~4–6 m for a plane or its tail, 4.5 for a fin; a point inside the fuselage reads as hidden.
- **Thumbnails show the thing people know.** The wreck close-up read as abstract shapes; the B-17 flying at the ridge reads at a glance.
- **Remux from a push:** `remux.json` `{ "source_tag": "...", "composition": "..." }` runs the Remux soundtrack workflow (no `gh` token needed).
- **Disk:** every local stills/QA run leaves a ~650 MB `/tmp/remotion-webpack-bundle-*`; delete them after each run or the sandbox disk fills.

### Added Nov 29 (Daniel's frames from the posted Bomber Mountain long-form: "issues that need to be fixed for future runs")
- **Rocks read as stone, not blue glass.** A blue-purple world shade (`shade` in the light preset) paints the dark faces of boulders and their cast shadows the same blue, so each boulder and its shadow read as one translucent pane. Outdoors keep the shade warm and near neutral (Lost Dutchman: `shade: [0.5, 0.43, 0.42]`, `lift: [0.08, 0.065, 0.06]`) and look at a boulder field in a still before rendering.
- **Nobody walks through a rock (Daniel's correction, Nov 29: "the problem was the character walking through the rocks").** Every boulder big enough to trip over is recorded when it is scattered (`PEAK_ROCKS` in bomber/bsets.ts, `ROCKS` in dutchman/lsets.ts), and the framing check fails "walking through a rock" for any person, horse or cow whose feet are inside one. On the posted Bomber long-form it finds the two cowboys' and the captain's walks (3:22, 3:39-3:46). Plan walking paths through clear ground (a `CLEAR` corridor in the scatter), not through a boulder field. The check also fails "behind scenery" when a head is hidden behind a rock or wall.
- **A plane never flies into or through the mountain (Daniel, same note).** The check transforms the nose, tail, fin, belly and wing tips of every visible plane and fails "inside the mountain" if any is under the ground (bomber/world.ts `qa()`). On the posted long-form it finds the B-17 at 4:15. Fly-pasts stay above the crest with room for the wings in a bank; the camera chasing it stays above the ground too ("camera: under the ground": terrain sheets are one-sided, so from below the slope vanishes and its boulders float in the sky).
- **Metal doesn't glow.** The bright white patch on the ridge was the plane, not snow: the bare-aluminium wreck had a strong emissive and near-white paint, so it read as a glowing snow patch. Bare metal is now mid-grey with almost no emissive, and the glint flare is hidden by terrain. Anything "shiny" gets its shine from a small glint sprite, never from a bright emissive on the whole object.

### Added Nov 29 (Lost Dutchman build)
- **A subject point high on a backdrop fails the check** ("the mountain: not in shot" when the camera frames its foot). Point at the part the shot shows (its base) or leave the backdrop out of the subjects.
- **A cliff made from a height sheet needs front-projected texture.** Top-down UVs stretch on a steep face into streaks that look like planks: project the face's UVs from the front (x, y), break regular ribbing with noise, and give the crown spires and notches.
- **Every camera and cast spot gets a keep-clear circle** in the plant and rock scatter (`CLEAR`), or a saguaro or boulder ends up in the lens or through a rider.
- **Long-form re-shoots (`R()`) of a Short shot can put its subject under the 16:9 captions:** drop or move that subject in the long-form spec (`subjects: []`) rather than changing the Short.
- **Beards:** `beard: "<colour>"` on an outfit (bridge/toon.ts) draws a full beard, front and side, with the mouth on top.
- **No plants on a cliff face.** Palo verdes and saguaros scattered over a steep height sheet read as green saucers stuck to the rock; `scatter()` in dutchman/lsets.ts skips plants and loose rocks where the slope is steep.
- **People stand on the plain, not on the talus.** A geologist placed at the foot of the face stood on a steep, streaky slope with the blurred face filling the frame behind him; moved onto the flat desert a few metres out, the face reads as a backdrop.
- **A chapter tag that starts on a cut must not cover the boards either side of it.** Long-form chapter 8 started 10 frames into a board's header and ran on into the next board's header; `CHAPTERS` now takes `delay` (frames) and `len` (seconds) so a tag can sit only over the shot between (dutchmanlong).

### Added Nov 30 (Mobile Bay Short and long-form)
- **A man in the shrouds:** every camera on him stays outboard of the shrouds (local z beyond his perch), or the ratlines cross his face.
- **Seated at a desk:** in 9:16 lift the camera (about 2.2 m) so the desk doesn't hide the chin, and keep pills clear of the head. In 16:9 bring it back down (`low()` in `mobilelong/story3d.ts`), or the person is a small head behind a desk.
- **Wall pages:** aim below the page so it sits high in frame and the caption falls under it, never on its last line.
- **Boards are never nearly empty for seconds:** give a board a line for each beat of the narration (the casualty board sat with one tiny line for 5 s and had to be patched).
- **Framing check, "hidden behind something":** a subject point inside a hull or wall trips it. Make the zone radius larger than the solid. Check at the step the render will use: `render.json` without `"step"` checks every 5th frame.
- **A camera inside a solid** (the funnel) can look fine in a still; "behind scenery" in the framing check catches it.
- **A shot re-used from the Short changes when the Short's shot changes:** after fixing a Short shot, re-check the long-form's `R()` copy of it.
- **Cloud sessions:** the `gh` token is not valid; trigger align by changing the voice file's bytes (`ffmpeg -c copy -metadata title=...`) and pushing. Releases download with plain curl. Read the qa branch with `git fetch origin +qa:refs/remotes/origin/qa` (it is force-pushed).
- **Helpers:** `node scripts/shots.mjs <folder>` prints the shot list as JSON; `python3 scripts/sheet.py <dir> <out.jpg> [cols] [labels.json]` makes a contact sheet.

### Added Dec 1 (Serum Run Short and long-form)
- **Portrait framing in numbers:** at a vertical fov of 50, a 9:16 frame is only about ±14.7° wide. A subject more than ~13° off the look line is cut or out. Most "not in shot" failures were a camera 2-3 m to the side of a dog team looking at a point behind the lead dog. Look at the subject (or just past it), or put the camera ahead of the team looking back along it.
- **Card actors always face the lens:** a shot from behind a musher still shows his face, so "going away" reads as "coming at you". Shoot a team leaving from the side.
- **A dog's head is not a point:** the muzzle sits in front of the head centre, so give lead-dog subjects a zone of 0.4, or "hidden behind something 0.3 m" fires on every frame.
- **Ground under feet includes the slabs on it:** the sea-ice floes stood 0.3 m over the snow under them and buried the dogs' legs. Feet and runners use `soundStand()` (floe top inside the floe field), not the snow height.
- **Merged batches and vertex colours:** a geometry with no colour attribute merged into a vertex-coloured batch draws black (the statue rock's cap and stones). Give it its own mesh and material.
- **Set dressing isn't a subject.** A curator or a passer-by who was never meant to be the point of the shot gets no subject entry (and `extra: true`), or the check fails "not in shot" on them. Anyone who is seen still has to be whole in frame: move them in or take them out.
- **Alignment collapse:** when the aligner squeezes several words onto one instant ("Then he recognized what it really was. Diphtheria."), find the real word gaps with `ffmpeg -af silencedetect=n=-30dB:d=0.08` and set WORDS/SEG_TIMES by hand.
- **Maps for a long route:** draw the whole route once, then a close-up frame for the part the story happens in (`frame: SOUND` in serumlong/boards.tsx). Leg labels take explicit positions; midpoints of short legs land on top of each other.
- **Chapter tags on the right** cover the top-right corner of boards for ~4 s; keep labels out of it.

### Added Dec 1 (Daniel's frame from the posted Lost Dutchman long-form, 1:22 "tall tales": "We've got to fix this graphic")
- **A seated person at a desk sits on a chair, and the chin clears the desk top.** Bicknell sat on nothing, sunk so the desk edge cut through his mouth, with one leg dangling between the pedestals. Sit cards behind a desk get a chair under them and their position raised to its seat (`bp` y 0.36 in dutchman/story.ts), and the desk gets a modesty panel so the legs don't show. Check every desk shot in a still: the whole face above the desk edge.
- **A wall board is whole in frame or out of it.** The same shot cut the Chronicle page at the top and right edges. In 16:9, frame the person to one side and the page whole on the other (dutchmanlong `writer`); in 9:16, aim away from it.

### Added Dec 2 (Daniel's frames from the posted Serum Run Short: "it just needs to be figured out how to create the videos correctly")
All three were already rules (card actors face the lens, Dec 1; no blocks, Nov 13; set dressing reads as what it is, Nov 17) and shipped anyway, because a written rule only works if someone remembers it on every shot. Each is now built into the code or the framing check.
- **Nobody the shot is about is seen from behind (now a framing-check failure).** A card always turns to the lens, so a camera behind a musher showed his face looking backwards while his team ran away from him ("went to Leonhard Seppala", 0:32). Anyone who rides or drives something gets `heading` (the way they face; `mush()` sets it from the path). From behind, the card now draws a back view (`back` in `bodyFront`, bridge/toon.ts: back of the hood or hair, no face, no shirt front, hands behind the body), and the check fails "seen from behind" unless that person is `extra`. Introduce a person from ahead of them or from the side. Copy `backTo()` and the `heading` field from serum/world.ts and serum/story.ts into every new world.
- **Ice, rubble and wreckage are never boxes.** Rows of same-size `BoxGeometry` slabs with a bright blue texture, lying on top of the snow, read as toy blocks ("no ships till spring", 0:17). Pressure ice is `iceRubble()` (serum/ssets.ts): snow hummocks with irregular pale blades of ice sunk into them, in wandering lines that get smaller toward the horizon. Any pile of broken material (ice, rock, timber, masonry) is built from irregular pieces (`rockGeo`) of mixed sizes, half buried in what they sit on, in the colours of that material in that light. Before using `BoxGeometry` for anything that is not sawn or built, stop.
- **A frozen sea needs something that says "sea".** Flat white to the horizon reads as a snowfield. The Nome set now has pack-ice pans and dark frozen cracks painted over the snow (`packIceTex`), a jetty on piles running out over the ice, and an upturned dory on the beach.
- **A subject is never the colour of what is behind it.** The plane was pale tan on white snow under a warm sun and vanished ("taken apart", 0:20). The thing the line is about gets a strong, darker or saturated colour against its background (the plane is now red with yellow wings), parts a viewer knows (wheels, a cockpit, a tail, wings with ribs), and its loose parts sit apart from it, whole in frame, between the Shorts buttons (top 17 %) and the captions (from 61 %). Look at the subject in a greyscale still: if it merges with the background, recolour it.
- **Read the shot comment against the cast.** The shot's own comment said "going away" with a face card in it. Any comment that says a person is seen going away, from behind or leaving gets restaged or that person marked `extra`.

If one of these can't be fixed in a reasonable time, the shot is restaged or cut so the problem is gone. The report to Daniel after an upload should have nothing under "weak spots".

### Added Dec 2 (Sacagawea Short + long-form #21)
- **A Short's shots reused in 16:9 show more of the room.** The widened frame caught a wall flag beside the journal and the list, sharp and cut by the frame edge; it cost a second full render. Before the long-form render, look at a full-size still of the first and last frame of every reused document or close-up shot, not only the middle.
- **A reused shot brings its props with it.** Clark's study had the finished list on the wall, "Dead" already ringed, two shots before the narration got there. When a shot is reused earlier than its reveal, give it its own prop state (`page: "list0"` here).
- **After aligning, list every shot under 45 frames.** A cut cued on a word the aligner squeezed (a name after a colon, a two-word tag) made two 1-second shots. Move the cue to an earlier word or fold the beat into the board before it.
- **Checklist boards with a top banner use motion 2 or 3 (slide).** Motion 0 zooms in and pushes the banner into the top edge late in the shot.
- **Nothing near a grave shows shock or pain, and no card or mascot sits over the headstone.** Faces are stern or a closed smile; the subscribe asks and the end hook play over another set (the mission chapel).
- **A board never sits empty.** If the first row is cued more than a second in, give it a small lead-in row.
- **Page textures: text inside x 340..960, y 150..620** (`pages.ts`, no three.js import so `scripts/shots.mjs` can load the story).
- **A new light name also needs a row in the View3D grade table**, or the render dies with "reading 'ky'".
- **Cloud sessions:** `qa.mjs` and `stills.mjs` need `BROWSER_EXE=/usr/bin/google-chrome`; without it the check "passes" with 0 frames measured. A report that says 0 frames is a failed run. A 5.5-minute long-form takes about an hour to render (20 chunks).

### Added Dec 4 (Desmond Doss Short)
- **A hill seen from its foot must be concave or stepped.** The first hill was S-shaped and its own shoulder hid the cliff from below; a plain slope read as a lawn. Make it steeper near the top and step it into rock bands.
- **A tilt that follows someone down a cliff leaves whoever is at the top half in frame.** Keep the rim above the frame and show only whole people (the man on the rope, the men at the foot).
- **The framing check updates world matrices before it casts rays** (`root.updateMatrixWorld(true)` in `qa()`): a sky lid not yet drawn sat at the origin and "hid" the subject on the first frames.
- **A rifle held out level reads as pointing it at someone.** Hold it out upright.
- **Stamps and calls are sized from their length.** Width in the real font is about 0.82 em a character; `ITEMS` caps stamp size at 900 / characters and calls at 1150 / characters. A callout that repeats the caption goes above the head, not right over the caption.
- **In a close-up, check both the label above and the caption below against the head.** Lowering the head to clear a label put the caption on the chin; pull the camera back instead. (Render 2 passed the framing check with three labels touching helmets; it took a third render.)
- **A room's ceiling needs a bottom face** (`boxGeo(..., 0, true)`), or the top of the frame is black.
- **A medal sits on the chest** (about 1.05 m up a standing card), not at 1.27 m (the mouth).
- **People lying down** (`lie: 1 | -1`) are left out of the framing measurements: check them by eye.
- If the render's "check / report" job hangs (20 minutes here), cancel and rerun it, as with the upload job.

### Added Dec 4 (Daniel's 12 frames from the scheduled Doss Short; he stopped it going public: "Pretty self evident")
The Short had passed the framing check and a "clean" by-eye pass and was still wrong in almost every ridge shot. The check measures heads and subjects; it cannot see that a pose, a rope or a label reads wrong. Each fault below is now a rule, and where possible it is built into the code (`bridge/toon.ts`, `doss/world.ts`, `doss/story.ts`); copy the code, do not re-invent it.
- **A rope never crosses a body it is not tied to or held by, and never runs through a head.** A 3D rope drawn past a flat figure reads as a pole through the chest, a spear in the belly, or a man hung by the head. The rope ends at a knot (above the head of a man hanging in it, on the chest of a man wearing it). Whoever holds it stands over its line with **both hands on it** (`grip()`), and it runs stump -> round his hip -> hands -> over the lip (`ropeHeld()` / `ropeTied()` in doss/story.ts).
- **A rope is a smooth curve, not sticks with elbows.** `RopeLine` (`bridge/rope.ts`) draws it as 64 short pieces along a Catmull-Rom curve through the story's points. It is tied off with visible turns round the stump.
- **A sling is drawn as a sling.** `harness: true` draws a band round the chest, a loop under the thighs and two lines to a knot; `mode: "sling"` hangs the figure in it with his hands on the lines.
- **`mode: "sit"` is not kneeling, crouching or lying.** It draws a short figure with splayed legs that reads as "sitting, and weird". Use `"kneel"` (one knee down), `"kneel2"` (both knees: praying) or a lying figure. Check every `sit` in a still and ask what the person is meant to be doing.
- **Someone lying down is a profile figure laid on their back** (`lie`, drawn with `bodySide`): face to the sky, eyes shut unless told. A front-view card turned on its side is a plank with a face. `lieUp` lifts the head end for someone being dragged or held up.
- **Hands go where the action is.** Drag by the collar, not the head (the collar is 1.2 m from the feet of a lying figure); a medal is hung with both hands on the ribbon; a prayer has the hands together and the eyes shut. An arm longer than about 0.6 m is a stick: move the people closer.
- **The face fits the moment.** `stern` (lidded eyes, a frown) reads as bored or annoyed: for effort and resolve use `set`. `smile_closed` is a grin: for prayer use `pray`. Check the expression in every shot against the line being spoken, and from shot to shot (he went from a grin to a scowl across one cut).
- **No sweat drops on helmets.** The "nervous" drop reads as a blue bead stuck to a helmet or a head: `noDrop` on the outfit (the Doss world sets it for everyone).
- **The same words are not shown twice in the same place.** A gold callout that only repeats the caption is not made. A stamp that says the caption's words at the caption's height stands in its place (`CAPTION_MUTE` in doss/story.ts), never right above it. Stamps and pills at the top of the frame (numbers, names, places) stay, as on every Short.
- **No label touches a head, a hat or the thing the line is about.** Leave a visible gap under every stamp and pill in its settled position; the medal sits above the captions, not under them. (The Doss doc said render 3 fixed "labels touching helmets"; three were still touching.)
- **Captions stay out from under the Shorts buttons:** a long group is set smaller so it is never wider than about 790 px (now in `shared/Captions.tsx`, which every new Short uses).
- **Three people in a row facing the camera doing nothing is not a scene.** Stage a group in depth, give each a different action, and put what the line names on screen ("the fire was so heavy": shells land behind them).
- **Shoot a group from above head height** when the skyline is busy: a bush or a broken trunk on the horizon right behind a helmet reads as part of the helmet.
- **The person the shot is about is big enough to read.** In "Alone" Doss was under a tenth of the frame; keep the subject at a fifth of the frame height or more, even in a wide.
- **Big rock faces: no ruled strata, no crack lines, no flat facets, no cast shadows from the rim.** They read as wallpaper, torn paper and panes of glass. `coralTex()` (doss/dpaint.ts) is mottled and pitted only; the face is smooth-shaded and does not receive shadows.
- **Ground near the camera has no hard round blotches** (a leopard pattern): soft broad stains, grit and small stones (`mudTex`).
- **Smoke near the lens is a smudge.** Keep puffs well behind the cast or leave them out of a close shot.
- **A mown lawn is short.** `new Grass(root, turf, 0.38)`: the meadow default is knee-high in a low close shot and swallows feet.
- **A dark door between pale columns is a black rectangle floating between two heads.** Doors on a pale building are pale, panelled and set in a surround.
- **A thing being given is seen being given.** The medal is in the President's hands, then goes onto the ribbon round Doss's neck on the word; it is not already there. It is big enough to read (the star is about 17 cm across here).
- **People are who the line says they are.** A captain wears his bars (`bars: true` on the M1 helmet); the President wears his glasses (`glasses: true`) and a sleeve the colour of his suit (`sleeve`).
- **Brows sit under a cap, not on it:** `browLow: true` for any outfit with a soft cap or a visor.
- **The subscribe card needs open sky.** The mascot stands left of centre with his feet at about 57 %: end the Short on a low angle so that spot is sky (he then reads as a sticker, not a giant standing on the ground), hold the main figure right of centre but left of the Shorts buttons, give him a friendly face, and cut to that shot a few frames before the card starts (the card begins 104 frames before the end).
- **The by-eye pass is done against a list, shot by shot.** Before rendering, write down for every shot: who is in it, what each one is doing, what each hand holds, where every rope and prop runs, and which label is up. Then look at a still of the first, middle and last frame and tick each line. "Clean" is not a finding.

## Fixing a video after it's rendered or uploaded (Nov 16)
- **Patch a few shots instead of re-rendering:** push `render.json` with `"range": [first, last]` (frames of the shots to fix; cuts are hard, so a shot runs from its `a` to the next shot's `a` − 1), then push `splice.json` `{"base": <final release>, "patch": <range release>, "frames": [first, last], "composition": ...}`. The Splice workflow swaps those frames in, keeps the base audio, checks the frame count, and releases `<Comp>-<date>-patch`. Render patches on Actions (`render.json` with a range), not locally: the release must come from the same pipeline as the base video.
- **YouTube can't swap the file of an existing upload.** Upload the fixed release as a new video, then push `manage.json` (Edit or delete uploaded videos workflow, `scripts/youtube_manage.py`): `replace_text` fixes links in other videos' descriptions; `delete` removes the old upload only if its exact title matches. Also drop the old id from `pending-comments.json`.
- **Map dots must sit on land:** check every city in a drawn map against the coastline polygon (point-in-polygon, ≥ 10 map units inside) before rendering. The 1850 map had New Orleans and Mobile in the Gulf and Buffalo in Lake Erie.

## Subscribe end card (Daniel, Nov 16: every Short from #12 on)
- Why: first-week analytics showed 6 net subscribers from ~18,000 Shorts views. Daniel asked for an animated subscribe button floating into the screen.
- Component: `src/videos/shared/SubscribeTag.tsx`. Add `<SubscribeTag total={TOTAL} />` as the last child of the Short's root `AbsoluteFill` (after Captions).
- What it does (Daniel's idea, Nov 16): no voice line, so the loop survives. Over the last ~3.2 s a "Paradox Town · a new paradox every day" card (real channel avatar, `public/brand/avatar.png`) floats up near the top. The mascot (the red-cap "you" from the What If long-forms, who is also the channel avatar) walks in from the left, winds up and slaps the red SUBSCRIBE button with an open palm ("SMACK!", screen shake, ripple), it flips to grey SUBSCRIBED with a ringing bell, he turns to camera, grins and gives a thumbs up, then everything floats away. The last 8 frames are clear, so the end still matches frame 0.
- Sound: Daniel's slap effect (`public/brand/slap.mp3`, "Slap with Glove") plays on the hit. The render workflow mixes it in automatically for any composition whose folder uses `<SubscribeTag`, 70 frames before the end (`SLAP_FROM_END`), started 0.203 s early because the sound's impact sits that far into the file. Don't override `len`/`tail` on a Short, or the slap and the sound drift apart.
- The mascot is drawn with the same toon code as the 3D cast (`bridge/toon.ts` on a 2D canvas), with a white sticker outline so he reads as an overlay, not someone standing in the scene. He stands above the captions (feet at ~57%).
- Props: `len` (frames on screen, default 96), `tail` (clear frames at the end, default 8), `top` (card centre in %, default 20), `line` (tagline), `outfit` + `seed` (use a Short's own main character instead of the mascot), `mascot: false` (card only).
- **Long-forms too (Daniel, Nov 16, from the next long-form on; the 1850 video is left as is):** every long-form script asks twice: once early, right after the cold open (e.g. "If you like weird history, subscribe."), and once near the end, before the closing question. Each ask gets `<SubscribeTag at={subscribeAt(wordAt(seg, "subscribe"))} />`, so the slap lands on the word "subscribe". In 16:9 the card sits upper right (scaled 0.72) and the mascot walks in from the right edge, mirrored. The render workflow puts the slap sound on every "subscribe" in the aligned WORDS (`scripts/slap_times.py`; Shorts with no spoken "subscribe" fall back to 70 frames before the end). Preview: `SubDemoWide` (the 1850 video with a test card at frame 3000).
- By-eye check: look at stills of the last 3.5 s (long-forms: the 3.5 s from each card's start). If the card hides a stamp or the mascot hides the main face, move the card with `top` (the mascot's spot is fixed in the component, so move the characters out of his spot instead). Stamps in the last 3.2 s sit clear of the card (Great Stink: `y: 82`). Preview: the `SubDemo` composition (the Genin Short with the card) and `thumbs/subscribe-tag-preview.jpg`.

## Visual rules (Daniel, Nov 13, kit 2 look; first applied on the KitTest and the clocks Short #7)
Standing rules for every new video, Shorts and long-form. The look comes from the Ricks Clips study in `claude/reference-channels.md`; the approved test is release `KitTest-20261113-1805` (`src/videos/kittest/`).
- **No bare flat lawn.** Grass is dense and looks the same in every shot.
- **Nothing floats in front of a character.** Hands are on whatever they hold (sticks, clocks, levers, hammers).
- **Things move in the direction they are hit.** A blast throws people outward from it.
- **Ground must not break into cubes.** Daniel rejected cube blocks as Minecraft-like; ground gives way in irregular chunks of earth.
- **One cannon fires one ball.** A sky full of trails needs many small rockets.
- **Crowds never walk through each other.** Keep fixed spacing in ranks and queues.
- **Shots in one scene share the same time of day.**
- **Cords, effects and water stay attached to what they belong to** (a plug in its socket, pulses riding the cord, a lake held by its dam).

### Props and boats (Daniel's notes on the posted Titanic v2, Nov 14; fixed in the code for future videos)
- **Everything on a table sits fully on it.** The fourth paper stack hung half off the end. Check prop footprints against the tabletop edges.
- **Paper resting on something lies flat on it** (`flat: true` on a paper card; `Cards.put(..., flat)` in `hertzlong/props3d.ts`). Camera-facing cards are only for paper in the air or in a hand. Slips stood upright and hovered above the pile.
- **Wheels have their spokes all the way round.** The ship's wheel had 4 spokes bunched in one quarter (rotation `k/8·π` should have been `k/4·π`). Check any radial prop (wheels, clock hands, gears) in a still.
- **Boats are open hulls** (side walls, floorboards, thwarts), not closed boxes. A closed box makes passengers look like they stand on a lid.
- **People in a moving boat ride it.** Give them `ride: <boat index>` and boat-local places (`inSeaBoat` in `titanicif/story3d.ts`), so they rotate and bob with it and stay inside the hull. Placing them in world coordinates put one through the side and sank the others to different depths.
- **Nobody stands where a seat or bench crosses.** Character cards are flat, so any bar running through their spot cuts through the body; skirts show it most (Daniel, Nov 14: seats bled through the women in dresses). Adults stand in the gaps between thwarts (`SEA_GAPS`); children stand on a thwart (`SEA_THWARTS`) so they see over the side.

### How to build it (code)
- **Hands:** give a pose `hands: V3[]` (world points); the arm reaches to where each point falls on the card. A card is 600 units wide, so a hand reaches about 0.6 m from the body centre. Side walkers use `carry`. Both are in `bridge/toon.ts`.
- **Grass:** `new Grass(root, turfY)` from `bridge/grass.ts`. `turfY(x, z)` returns the ground height, or null where no grass grows. Call `grass.update(cam)` every frame after the camera is set. Blades are placed round the camera from a fixed world pattern, so they don't swim between frames.
- **Smoke and dust that must cover outlines:** put them on layer `AFTERINK` with `ink.afterInk = true` (`bridge/ink.ts`).
- **Render cost:** about 5.4 s per frame (Titanic was 3.2). A Short takes about 45 minutes on Actions with 20 chunks.
- **Build traps from the Great Stink Short (Nov 17):** `boxGeo` has no bottom face unless asked, so a room needs its own ceiling plane; `walker()` takes an absolute x, so add the set's offset; a shadow twin's material must carry the card texture, `alphaTest: 0.5` and `side: DoubleSide`; a `public/<short>/norender` file makes the align workflow re-time without rendering; fetch the `qa` branch with `+qa:refs/remotes/origin/qa` after a force push.
- **Automatic checks to add to the framing check (Nov 20, from Daniel's Cahaba/Longyearbyen frames):** (1) every support's bottom vs terrain height (gap > 5 cm fails); (2) tree and rock positions vs structure footprints (overlap fails); (3) scattered rocks/props snapped to the terrain (any lifted above the ground fails); (4) 2D diagram labels vs the boxes of the shapes they label and vs a frame margin.
- **Finding a mystery object in a still (Nov 21):** give every mesh in the set a flat colour from its index (`MeshBasicMaterial`, 8 levels per channel), render one still, sample the pixel, then print that mesh's bounding box. Found the Peigneur "wires" in two renders. **Nov 22:** also put every mesh on `NOINK` for that render (otherwise a 1 px object is hidden under its own ink line), and raycast from the camera through the pixels in question, printing what is hit and at what distance (call `root.updateMatrixWorld(true)` first: card meshes report a box at the origin before that).

## Rules learned the hard way (Fahrenheit #1)
- Check that props don't sit inside other geometry (the kettle was built inside the chimney).
- When a close-up would push past a half-framed person, cut instead of gliding.
- Every narrated number or prop gets a subject entry with the words it belongs to.
- Night grade turns yellow grey: highlight with size and a red bar, not yellow.
- **Walkers must face the way they move on screen** (Nov 11: the Pig War Short's march shot and five long-form march shots had soldiers walking backwards). Side cards are drawn walking toward canvas right; the mirror flag now follows the camera (`mirror !== (right.x < 0)`) in pigwar/pigwarlong; the Lustig world mirrors from the direction of travel instead (`side.dir`). Copy one of those into any new world, and in the by-eye pass compare two frames ~20 apart in every walking shot.
- Seated cards (`mode: "sit"`) draw the head ~0.8 m lower than standing ones; the framing check needs the shifted head box (barber world has it).
- A floor laid at exactly ground height flickers against the grass: lift it a few centimetres (Lustig salon).
- "Golden" light on a north-facing wall or under the tower goes dark purple/teal: check a still before using it.

## Camera rules (Daniel, Nov 11: "we're not doing the swooping and crazy angles we talked about". First applied on Lustig #6)
- **Standing rule (Daniel, Nov 11, after seeing Lustig): every video is made like this, long-form included.** No video ships with creeping push-ins as its camera grammar.
- **No creeping push-ins as the default.** Barber's 12 shots were all the same slow `push()`, roll 0, fov 40–50. Every shot now gets a real move from the kit in `lustig/story.ts`: `orb` (orbit), `move` with `expo` (crane, dive, swoop, corkscrew), `snap` (snap zoom on a cut), tracking with a moving subject, long-lens slide.
- **Pace: a new setup every ~1.5 s** (Ricks Clips: 40 shots in 67 s). Lustig: 37 setups in 52 s. Nothing holds longer than ~2.5 s without the camera travelling.
- **Vary the lens and the horizon:** fov from ~24 (long-lens faces) to ~78 (wide, low, close); Dutch tilt on most close-ups, flipped on the next cut; low angles for power, high cranes for small/ashamed.
- **Opening 3 s = three different pictures** (Lustig: orbit of the whole tower, spin under its legs, snap to the grin).
- **3–5 things come at the lens per Short**, each with a shake.
- **Whip pans / whip cuts get the sideways blur** (`WHIPS` in story.ts).
- **Handheld sway on everything** except the loop frame; frame 0 and the last frames must be identical for the loop.
- **The camera can ride an object** (kit 2: it rides the fuse, then swings out to the cannon).
- Framing-check consequences: use a cut (not a glide) into any snap zoom; tight face shots need distance × tan(fov/2) ≥ 0.6 m so the head box stays inside 9:16; mark characters in moving shots `pass: true`; drop off-screen characters from the cast list instead of leaving them half in frame.
- Stamps, name tags and number callouts live in `Overlays.tsx` (upper third), so they stay sharp whatever the lens is doing. In Shorts keep them at y ≥ 19 % (Nov 22, see above).
- **Look at stills locally before pushing** (see `lustig-build-log.md` for the command): ~8 s a frame. `BROWSER_EXE=/usr/bin/google-chrome node scripts/stills.mjs <Comp> 0.5 <f,f,...> <dir>` (~20 s a still in the cloud sandbox).

### The same rules in a long-form (first applied on long-form #3, 60 Hz, Nov 11)
- 3D shots: the kit is copied into `hertzlong/story3d.ts` (`move`, `orbit`, `snap`, `kick`, `expo`, handheld sway in `specAt`, `whipAt` blur). Every 3D spec uses one of them; several cut to a second setup on a word.
- 2D boards and maps move too: `Mv` in `hertzlong/boards.tsx` gives every board a push, pull, slide, snap zoom or Dutch swing; maps travel between two views with a little roll. No board is a still.
- Long-form pace is a cut every ~3 s (174 shots in 8:25), not the Shorts' 1.5 s: a 1.5 s rhythm for 8 minutes would be ~340 setups.
- A person who would be half in frame at either end of a pan gets dropped or moved; start wide enough that everyone the shot keeps is whole from the first frame.
- With the cameras on the −z side, world +x is screen LEFT. Lay a set out so screen left/right matches the maps (west left, east right).
- Number boards in 3D are unlit materials, or white digits go grey when the sun is behind the board.
- Lamp halos (additive sprites) wash out anything behind them: keep them small and put signs in front of the lamps.

## Narration speed and length (Daniel, Nov 16: "we should make them faster"; chose denser scripts)
- **Target for Shorts: ~210–230 words in ~60 s** (~210–230 wpm), like Ricks Clips (Mine Salting 230 words / ~60 s, Cart 233 words / ~66 s). Write the script that long; don't just speed up an old-length script.
- **Where we were (YouTube transcripts, Nov 16; video length incl. loop tail, so true pace is a little higher):** Thermometer 205 words / 68 s (181 wpm), Molasses 141 / 51 (166), DST 136 / 47 (174), Pig War 115 / 47 (147), Barber 119 / 42 (170), Lustig 147 / 53 (166), LA clocks 146 / 51 (172), Log cannon 153 / 46 (200), Titanic key 135 / 47 (172), Rats 157 / 49 (192). Typical: ~115–160 words, ~165–200 wpm, 42–53 s. Great Stink (Nov 17) is the first at the new pace: 216 words / 58.0 s (223 wpm).
- The slowest Short (Pig War, 147 wpm) also has the lowest stayed-to-watch (63.3%). One data point, not proof; recheck once the faster Shorts have numbers.
- The voice has to deliver ~220 wpm too: check the aligned length against the word count before rendering, and if it reads slower, raise the ElevenLabs speed or tighten pauses in the align step rather than cutting words.

## Pacing rules (YouTube Studio feedback on the Daylight Saving short, Nov 9 — same notes on two runs)
- First word of narration at frame 0: no silence or slow visual ramp before it.
- Hit the hook's punchline (stamp, reveal) with a punch-in or camera shake.
- No held empty shot between story beats: cut straight from the last line of one beat to the first line of the next.
- Every narrated money figure or motive gets a big on-screen callout next to the action (e.g. "$200M", "CANDY LOBBY"), not just the subtitle.

## Hook rules (stayed-to-watch comparison, Nov 11: Thermometer 74.1%, DST 70.2%, Molasses 68.5%, Pig War 65.1%)
- **No year as the first words.** The two lowest openings both started with "In 1919," / "In 1859," (1.6s spent before the subject). The top two named a familiar subject at 0.0s. Put the year in line 2 (Thermometer: "1724." comes after the hook).
- **The surprising noun inside the first ~1.5s.** Thermometer says "thermometers" at 0.5s, DST says "daylight saving" at 0.6s; Pig War didn't say "pig" until 4.5s.
- **Frame 0 = the subject big and readable.** One close character or the action itself (Molasses wave). Not a wide shot of small figures.
- **Captions never sit on the subject in the first 2 seconds** (Pig War's "IN 1859" covered the pig).
- **First test of the rules, Barber pole (Nov 11, early read):** 71.8% stayed at 269 views, a few hours after upload. 2nd of 5, behind only Thermometer. Supports the rules; recheck at ~24 h to match the others.
- **Week-one Studio insight (Nov 16):** channel average stayed-to-watch 70.6%; Los Angeles clocks best at 75.5%, Pig War lowest at 63.3%. Target above 75%. Studio's own example hook started with a year ("In 1936, …"); ignore that part, the no-year rule stands.
- **Lake Peigneur Short (Nov 22, ~8 h after publishing):** 2.6K views (1.2K above usual), +4 subscribers, 69.9% stayed to watch, average view 0:48 of 1:05.
- Only a few data points so far; recheck as more Shorts come in.

## Visual ideas from a competitor's Molasses Short (ArimationClips, R3CGCtQP8po, studied Nov 11 via vidIQ)
- Opens close on a panicking face, then pulls out wide to the threat (wave over the street) in the first 3 s.
- Big expressive face close-ups between wides; whip pans and crash cuts during the action.
- Physical comedy inside the disaster (a truck tossed into the harbor, buildings sliding off foundations).
- Quick cutaway explainer for the science beat (honey jar + pancakes for viscosity), then back to the street.
- Light change for time passing (dusk for the trapped-in-syrup beat), aftermath ending (brown harbor, sweet smell decades later).

## Endings and maps (MapScroll review by Fable 5.2, Nov 10)
- **TODAY ending**: close on a modern connection viewers already know (a border, a building, a law still in force), then cut back to the opening frame so the video loops.
- **Map beats**: Shorts get at most one map beat, and only when geography is the point. Long-forms use a map whenever "where" matters (borders, routes, which side of a line).
- Maps are drawn in code (stylized, hand-drawn look). No satellite or third-party map textures unless the license is checked.

## Long-form pipeline notes (from long-form #3)
- Narration over 5,000 characters: generate it in parts, push `public/<video>/voice-parts.json`; the Fetch voice parts workflow joins them. Then start Align to voice by hand (a bot push doesn't trigger it): `gh api -X POST repos/<owner>/<repo>/actions/workflows/align.yml/dispatches -f ref=main -f 'inputs[short]=<folder>' -f 'inputs[render]=false'`.
- After aligning, look for runs of words with identical times: Whisper can drop a sentence and the aligner then stacks those words on one instant (it reported 98% matched and still lost three lines). Fix their times by hand from the pauses (`ffmpeg silencedetect`).
- The framing check only measures 3D shots, and its contact sheets skip frames ≥ 10,000 and shots ≥ 100. For a long-form, make the by-eye sheets locally (one still per shot) and from the final MP4.
- `render.json` for a long-form: `"chunks": 20, "step": 10`.
- Music: write `scripts/mix_<video>long.py` (copy the latest), run it after aligning, commit `public/<video>long/mix.m4a`, then run the Remux soundtrack workflow on the rendered release (`source_tag`, `composition`); upload the `-mix` release.

## Uploading (YouTube API, `upload.yml`)
- Status: working. Scheduled API uploads go public at `publishAt` (first proven with Titanic v2, Nov 14). Full notes in the Claude project doc `claude/youtube-upload.md`.
- Google Cloud project `paradox-town-uploads` (account axonlearning.appreview@gmail.com), YouTube Data API v3, OAuth app "Paradox Town Uploader".
- Repo secrets: `YT_CLIENT_ID`, `YT_CLIENT_SECRET`, `YT_REFRESH_SHORTS` (Paradox Town), `YT_REFRESH_EXPLAINED` (AIRunsEverything, the `ai` channel; the secret kept its old name). Never print them.
- Push `upload.json` to main:
  ```json
  {
    "release": "Clocks-20261113-2228",
    "channel": "shorts",
    "title": "Why Los Angeles Took Everyone's Clocks #history #shorts",
    "description": "...",
    "tags": ["history", "shorts"],
    "publishAt": "2026-11-14T16:00:00-06:00",
    "thumbnail": "TitanicIf-thumbnail.jpg",
    "channelId": "UC..."
  }
  ```
  - `channel`: `shorts` or `ai` (`explained` was retired Dec 3, 2026). `asset` defaults to `<Composition>.mp4` from the release.
  - `publishAt` needs a time zone and must be in the future; without it the video stays private.
  - `thumbnail`: a repo path or a release asset name (long-forms). Optional fields: `categoryId` (default 27 Education), `madeForKids` (default false), `containsSyntheticMedia` (default true: Studio's "Altered content" = Yes), `language` (default en; sets video and title/description language), `force` (re-upload a release already in `uploads.log`), `channelId` (fails the run loudly if the token belongs to another channel).
  - **Long-forms (Dec 31, 2026): `upload.json` must name `"thumbnail": "thumbs/longform/<folder>.jpg"`, the judge-picked thumbnail, with the judge-picked title.** No long-form upload without both (see "Long-form title and thumbnail").
- Channel IDs (use as `channelId`): `shorts` = Paradox Town `UCl-QfCSpuFSXpego91Z5i7A`; `ai` = AIRunsEverything (was `explained` / ParadoxTownExplained until Dec 3, 2026) `UCx1xmhy5MastJ1ug1-KqygA`. Both tokens tested Nov 13 with `"release": "test"` (uploads a 5 s generated clip, private, not logged).
- Every upload is logged in `uploads.log`; the same release can't go to the same channel twice without `"force": true`.
- **Shorts covers (AIRunsEverything, from Dec 8, 2026).** Every Short gets a custom cover so the channel's Shorts grid says what each video is about: a block of big topic text on top, one frame of the video under it, a red strip with the hook over the caption line. YouTube has allowed custom covers on Shorts since 2026 and `thumbnails.set` covers them (the channel is verified; a 1080 x 1920 JPG is accepted as it is).
  1. Grab a frame where one character is centred: `ffmpeg -ss <seconds> -i <Name>.mp4 -frames:v 1 -q:v 2 thumbs/covers/src/<Name>.jpg`.
  2. Add `<Name>` to `thumbs/covers/covers.json`: `theme` (`football` green, `town` navy), `kicker`, `lines` (2 or 3, each `[text, "w"|"y"]`; the topic in plain words, as someone would search for it), `strip` (one fact from the video's own claims). `python3 scripts/cover.py <Name>` builds `thumbs/covers/<Name>.jpg`; `--sheet out.jpg` shows covers at grid size (the grid crops 60 px top and bottom).
  3. After the upload has finished processing, set it with a `manage.json` action: `{"channel": "ai", "videoId": "...", "action": "thumbnail", "title": "<exact title>", "file": "thumbs/covers/<Name>.jpg"}` (a public video also needs `"allowPublic": true`). `upload.json`'s `"thumbnail"` also works for a Short now: `youtube_upload.py` waits (up to 20 min) until YouTube has finished processing and only then sets it; if processing is still not done, the run summary says **Cover NOT set** and you set it with the manage action. (Before Dec 14, 2026 it set the cover right after the upload: YouTube said OK but dropped it on all 29 camera-shake re-uploads, and their Shorts showed plain frames.) **Every swap or re-upload of a Short needs its cover again** (a new video id has none).
  The cover shows on the channel's Shorts and Home tabs and on the home page, not in the Shorts feed.
- **Comment (required on every video and Short; Daniel, Dec 17 2026):** add `"comment": "..."` to `upload.json`: one comment from the channel that sparks conversation, usually a short question for viewers about the story's choice or mystery. `youtube_upload.py` refuses an upload without one. Daniel would like it pinned, which only Studio can do. YouTube refuses comments on private videos, so it is queued in `pending-comments.json` and `comment.yml` posts it once the video is public. Its schedule says hourly at minute 17, but GitHub has been running it only about once a day (Dec 4 check: runs at Dec 2 10:53, Dec 3 13:26 and Dec 4 08:37 UTC), so **run it by hand after the publish time**: `gh workflow run comment.yml`. A video that is later set to Unlisted never counts as public, so its queued comment stays in the queue until it is removed by hand (the Sacagawea long-form entry was removed Dec 4). The refresh tokens need both scopes: `youtube.upload` and `youtube.force-ssl`.
- **Replying to viewers' comments:** `manage.json` actions, run from a branch (`gh api -X POST repos/<owner>/<repo>/actions/workflows/manage.yml/dispatches -f ref=<branch>`), so nothing has to merge: `{"channel": "ai", "videoId": "...", "action": "list_comments"}` prints every top-level comment, and `{"channel": "ai", "videoId": "...", "action": "reply", "author": "@handle", "contains": "<words from the comment>", "text": "..."}` replies as the channel. It refuses unless exactly one comment matches and the channel has not already replied; add `"dryRun": true` first and read the run log. `{"channel": "ai", "action": "list_unanswered"}` (no videoId) goes through every public video and prints, in full, each comment the channel has not answered, with its comment id; a reply can then name `"commentId"` instead of `"contains"`. `list_comments` with `"full": true` prints the comment ids, the whole text and every reply under each comment (the only way to see a viewer's reply under one of ours). `"followUps": true` on `list_unanswered` also prints every comment where a viewer answered after the channel's last reply (the channel's reply and each viewer reply after it, with ids and times), so replies to our replies are not missed. `"again": true` on a reply allows one more reply under a comment the channel already answered (for example to add a follow-up video's link); it is skipped when a reply of ours there already has that link. Put `manage.json` back to main's copy afterwards. First used Dec 8, 2026 (7 replies on RQXshRzJNPw).
- **Hearts** can't be given by the API. In Chrome, YouTube must be switched to the right channel first (account menu, Switch account): while it is on another of Daniel's channels the heart is greyed out in Studio and missing on the watch page. Studio's comment list only loads about 12 at a time; the watch page loads them all as you scroll with the mouse. Switch the account back afterwards.
- Can't be done by the API: **pinning** the comment, end screens, Test & Compare. Do those in Studio.
- **After every long-form upload (Daniel, Jan 2 2027: "Make sure you link the shorts to the longforms and do the end cards"), in Studio on the Paradox Town account:**
  1. **End screen**, set as soon as the upload exists (a scheduled video can have one; it shows once public). Video details > End screen: the "1 video, 1 subscribe" template with the circle on the left, or "Import from video" to copy the last long-form's. Subscribe circle bottom-left under the card's SUBSCRIBE pill; the video box on the right half, which the end card keeps clear. Both start at the end card, `VOICE_END` in the folder's `timeline.ts` (the last line's end + 0.6 s; e.g. Buses 6:08, Bomber 6:32, Crater 6:47), and run to the end. The video points to another public long-form (chain each new one to the one before; switch a placeholder once the next goes public).
  2. **Short link**, once the long-form is public: on the same story's Short, Video details > Related video > pick the long-form > Save. Do it again for the new 9:16 Short when it is uploaded.
  3. **Comment:** run `comment.yml` by hand after the publish time, then pin the comment in Studio (Comments, clear the Unresponded filter, the comment's menu > Pin).
- Privacy policy / home page for the audit: `docs/` on GitHub Pages.

## Facebook and Instagram (own Meta keys, `scripts/socials.py`, Dec 7 2026)
- Every scheduled YouTube upload also goes to the channel's Facebook Page and Instagram account, the same way DreadLore posts (its Meta app, Graph API v26.0). Brands: `shorts` = Paradox Town, `ai` = AI Runs Everything.
- **Facebook:** `upload.yml` schedules the post for the video's `publishAt`, so Facebook publishes it on time by itself. Up to 90 s it is a Reel marked AI-made (`is_ai_generated`); longer videos (AI Runs Everything episodes, ~150 s) go up as a Page video, which has no AI-label field in the API.
- **Instagram:** the API can't schedule, so `upload.yml` queues it in `pending-socials.json` and `socials.yml` posts it once `publishAt` has passed and the YouTube video is public (marked AI-made). GitHub runs schedules hours late (see the comment note above), so **run it right after each publish slot**: `gh workflow run socials.yml`.
- A Meta failure never stops the YouTube upload; it leaves a note in the run summary and the post is queued for `socials.yml` instead.
- `upload.json` options: `"socials": false` (skip), `"socialCaption": "..."` (default: title without #shorts, first paragraph of the description, the YouTube handle), `"aiLabel": false`.
- Audio is re-encoded to AAC 48 kHz stereo for Meta (renders are 44.1 kHz mono); the picture is copied.
- To post an older video, add an entry to `pending-socials.json` by hand with `"platforms": ["facebook", "instagram"]` and a past `publishAt`.
- **Secrets (Daniel saves them; never printed):** `META_PAGE_TOKEN_PARADOX`, `META_PAGE_ID_PARADOX`, `META_PAGE_TOKEN_AI`, `META_PAGE_ID_AI`; optional `META_IG_USER_ID_PARADOX` / `_AI` (otherwise read from the Page's linked Instagram). Without a brand's token and Page ID, its posts wait in the queue.
- **Getting a never-expiring Page token** (once per brand, after its Instagram is a professional account linked to the Page):
  1. developers.facebook.com/tools/explorer, pick DreadLore's Meta app, "Get User Access Token" with `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`, `instagram_basic`, `instagram_content_publish`, `business_management`; in the Facebook dialog tick the new Pages and Instagram accounts.
  2. Open that token in the Access Token Debugger (developers.facebook.com/tools/debug/accesstoken) and press "Extend Access Token" (long-lived user token).
  3. Back in the Explorer, with the long-lived token, run `me/accounts`: each Page's `access_token` there does not expire. Save it as the brand's `META_PAGE_TOKEN_*` and its `id` as `META_PAGE_ID_*`.
- Not yet proven with a real post (first run will tell): Instagram resumable upload with this app (falls back to the public release URL, DreadLore's method), `is_ai_generated` on Instagram (falls back to no label, with a note), Facebook fetching the release URL for long videos (falls back to sending the file).

## Sponsor spots: STOPPED (Daniel, Dec 21 2026)

**Do not add a sponsor spot, brand poster or sponsor link to any new video.** Daniel, Dec 21 2026: "take aall of the
sponsors out from all videos and shorts". The current rule is in `AI-CHANNEL.md`, "No sponsors". The text below is kept
only to explain the code in videos made before that date.


Every new **main episode** gets one sponsor line, read by the narrator as part of the episode (about 7-8 s at
episode speed). Shorts don't. The sponsors are Daniel's own businesses (self-promotion, not paid): Axon Learning Co,
Healthcare Ready, Four Pines Digital. Registry, lines, caption timings, links and rotation:
`src/videos/shared/sponsors.ts`; the spot: `src/videos/shared/SponsorSpot.tsx`; preview of the three flyers:
composition `SponsorPreview`.

- **Where:** never at the start or the end. Put it right before the episode's main reveal (the verdict, the winner,
  the twist), at a segment boundary, and not in the first or last 20 % of the video: every line opens "Before we
  reveal the results". `sponsorBreak(id, SEG_TIMES, k, len, tempo)` places it in the middle of the pause before
  segment `k`, so no word is cut.
- **What it looks like** (third version, Daniel, Dec 10 2026, after the Heisman episode: "it shouldn't be a break
  from the normal narrator", no dead pause that makes it look like the video is over, nothing dramatically
  different): the narrator carries straight on, "Before we reveal the results, this video is brought to you by
  <name>, <slogan>." The episode's own scene stays on screen (the last 12 frames before the spot play in slow motion
  under it), the sponsor's flyer (logo, line, QR code, address) is pinned over the scene for the whole line, the line
  has the usual captions (at 70 % height), and as the line ends the flyer is pulled off and the reveal starts. The
  slow motion is what keeps the 3D canvas drawing: `@remotion/three` only draws when its frame changes, so a held
  frame renders black (Dec 9). Earlier versions (a dark card, then a town notice board cut-away) are gone.
- **Code, per episode (any kit):** wrap everything that follows the episode clock (3D view, overlays) in
  `<SponsorBreak {...SP}>` with `const SP = sponsorBreak("<id>", SEG_TIMES, k, len, TEMPO)`. Put the episode's own
  captions OUTSIDE it, in `<OutsideSpot at={SP.at} len={SP.len}>` (same file): inside SponsorBreak the last caption
  before the spot freezes on screen for the whole spot (Bowls, Dec 10). Leave `<SubscribeTag>` and `<Audio>` outside, give `SubscribeTag` `total={TOTAL + SP.len}`, and register the composition (and its Padded twin)
  with `TOTAL + SP.len` frames. Everything inside SponsorBreak must take its frame from `useCurrentFrame()` (not from a
  prop computed outside it), so it sees the episode's own clock. Frame and framing checks count on the longer clock.
- **Sound:** one take per sponsor (Aaron Gerard, eleven_v4, Dec 10 2026) in `public/sponsors/<id>/line.mp3`, with
  ElevenLabs' word timings in `sponsors.ts` (`words`). Never generate them again for an episode. Four Pines was re-recorded Dec 18 2026
  without "local" (Daniel: "Where it says local businesses just say businesses"): new episodes use `fourpines`; the
  old take stays as `fourpinesDec10` only for episodes already mixed with it (Dream, BracketLong). After align, run
  `python3 scripts/sponsor_mix.py <Comp> <id> <k> <tempo>` (tempo = the voice's tempo in the Align log, e.g. 1.12). It
  writes `public/<comp>/mix.m4a` (the voice with the line spliced in 3 frames into the spot, read at the episode's
  speed and loudness, 0.25 s after it) and prints `at len`; use `sponsorBreak("<id>", SEG_TIMES, k, len, tempo)` with
  the same tempo (it times the captions). `render.yml` uses `mix.m4a` over `voice.mp3`. Run it again whenever align
  rewrites `SEG_TIMES`. (Dec 9 takes: `line-dec9.mp3`, `line-full.mp3`; not used.)
- **Description and pinned comment:** add `sponsorText(id)` from `sponsors.ts` as its own paragraph, e.g. "This episode
  is brought to you by Healthcare Ready: https://axonlearningco.com/yt".
- **Link tracking (Daniel, Dec 17 2026; replaces the Dec 11 `?ref=` tags):** the video itself says and shows the
  plain address. Written links:
  - YouTube descriptions and comments: `https://axonlearningco.com/yt` (Axon Learning AND Healthcare Ready) or
    `https://fourpinesdigital.com/yt` (Four Pines Digital) (`sponsorLink(id, "yt")`). `/yt` is for YouTube only, so
    YouTube clicks count separately.
  - Facebook, Instagram and everywhere else: the normal link, no tag: `https://axonlearningco.com`,
    `https://fourpinesdigital.com` (Healthcare Ready keeps `/healthcareready` off YouTube); Instagram captions show the
    plain address.
  - Done in code (`scripts/plug_links.py`): `youtube_upload.py` and `youtube_comment.py` turn any link to these sites
    into the `/yt` page; `socials.py` adds the plug paragraph with the normal link. When posting by hand (Chrome,
    Composio, vidIQ), write the right link yourself.
  - Already uploaded: manage.json `{"channel": "ai", "action": "tag_links", "ref": "yt", "dryRun": true}` lists
    links to switch (public videos are skipped unless `"includePublic": true`; Daniel's Dec 17 choice: scheduled
    videos only); drop `dryRun` to fix them.
  Links in Shorts descriptions and comments are not clickable (YouTube help 13748639), so the card's address and QR
  code do the work. Tick YouTube's "Includes paid promotion" box on every video with a sponsor spot or one of Daniel's brands in it
  (Daniel, Dec 10 2026): put `"paidPromotion": true` in its upload.json (youtube_upload.py sets it after the upload and
  says in the summary whether it took). For a video already uploaded: manage.json
  `{"channel": "ai", "videoId": "...", "action": "paid_promotion", "title": "<exact title>", "value": true}`. The label
  YouTube shows doesn't name the brand. Never say anywhere (video, description,
  comment) that the company belongs to the channel's creator (Daniel, Dec 9 2026, via his friend's advice: keep the
  channel and the businesses apart).
- **QR codes:** `scripts/sponsor_qr.py` (needs `pip install segno`) makes `public/sponsors/<id>/qr.png` from `qrUrl`
  (the link plus `?utm_source=youtube`, so visits show in the site's stats). Tested: each decodes from a 720p frame.
- **Rotation:** each new main episode takes the next sponsor in `ROTATION` (axon, healthcareready, fourpines). Log it
  here when the episode is uploaded:
  - axon: Heisman episode, https://youtu.be/lbNpH5VuUuw (public Dec 10 2026, 10 AM CT), before the question-two reveal (Dec 9 board version)
  - healthcareready: Christmas Truce episode (Dec 24), planned by its thread Dec 10
  - fourpines: college vs NFL dream matchup episode, https://youtu.be/2iYbUqygByE (scheduled public Dec 22 2026, 10 AM CT), before game 1
  - axon: football draft episode, https://youtu.be/xbL4XpmwF-0 (scheduled public Dec 21 2026, 10 AM CT), before semifinal 1
  - fourpines: bracket long-form (16:9), https://youtu.be/nvLG0cmJsic (public Dec 13 2026, 12 PM CT), before the round-2 number-1 reveal; `<SponsorBreak wide>` puts the flyer on the right third for 16:9
  - next: see the episodes scheduled before and after yours

## Real people, team looks, the football set and brand spots (AIRunsEverything, Daniel, Dec 10 2026)

Daniel's rules: a character that stands for a real person gets the **team's colours** and a **loose resemblance** in
the town toon style (hair, skin tone, build, one signature item), never a close likeness. **No copied or near-copied
logos**: a block letter or the school's initials in team colours. Football and topic episodes get their own sets; the
town experiments stay in the town. His three brands go **subtly** into backgrounds of new videos, 2 or 3 sightings a
video, never narrated, never tied to him. Videos already uploaded are not re-rendered unless he asks.

**Team table** (`src/videos/shared/teams.ts`, made by `scripts/team_table.py` from
`src/videos/shared/sources/espn-team-colours.csv`): 138 FBS teams and 32 NFL teams. `teamKit("Utah")` gives `col`,
`alt`, `fg` (readable ink on `col`), `abbr`, `letters` (what goes on a cap), `nick`, and `.known` (false = a grey
fallback: add the team to the CSV and rerun the script; never edit `teams.ts` by hand).

**People** (`src/videos/shared/people.ts`): one entry per person, keyed by last name: role, team, jersey number, a
`Look` (skin, hair, hair colour, face hair, glasses, build, cap or visor) and `words` (the look in plain words). Every
look was written from public photos (`seen` says where and when) and is stored as words only: no photo goes in the
repo. To add someone, look at several captioned news photos, then add one line. A coach who changed jobs sits at the
NEW school; for his old team write `coach:Eck@New Mexico`.

**Using it in any kit** (`src/videos/shared/looks.ts`). In the kit's world, where a shot's person is looked up, add the
fallback: `const w = OUT[q0.who] ?? cast(q0.who) ?? OUT.man;`. Then a shot can say:

| `who` | draws |
|---|---|
| `coach:Scalley` | that coach in his team's cap or visor and polo |
| `coach:Rivers@NC State` | a listed person at another team |
| `coach@Utah` | the team's coach if listed, else a generic coach in team colours |
| `player:Dampier` | the player in his jersey and number |
| `player@Utah:22` | a generic player, number 22 (never picks up a listed person) |
| `fan@Utah:3` | a fan, variant 3 |

Flags after the name: `:headset` (sideline), `:whistle`, `:nohat`, `:helmet`. The toon additions in
`src/videos/bridge/toon.ts` (cap letters, chest letters and numbers, visor, helmet, headset, trimmed beard) are all
optional fields, so older videos draw exactly as before.

**Football set** (`src/videos/shared/footballSet.ts`, world in `src/videos/football/world.ts`): one stadium with a
painted field, three stands with a crowd, a wall of banners, a press box, a big screen, a sideline board, an analyst
desk on a stage, and a draft war room. `FbWorld` takes shots of type `FbSt`: `teams: [home, away]` repaints the end
zones, midfield letters, banners and crowd colours; `board: {key, tex}` puts any canvas on the sideline board, the big
screen and the war-room board; `people`, `cards` ("p:Utah" = a team plate) and `cam` work as in the other kits. Every
shot is drawn from its own `st` alone: a shot with no `board` shows an EMPTY board and big screen, one with no `teams`
shows Utah against Georgia (`FB_START_TEAMS`), whatever the shot before it had. So name the teams and the board in every
shot where they can be seen. (Until Dec 10 the world kept the last shot's board, so a full render and a still of the same
frame could differ; a kit that copied `football/world.ts` before then should take the fix.) Places:
`FB.desk.spots`, `FB.war.spots`, `onField(yard, across)`, `FB.board`, `FB.screen`. Hosts: `ai:claude`, `ai:gpt`,
`ai:grok`, `ai:gemini`. Things that cost time: the toons are short (head at about 1.2 to 1.8), so furniture in front of
them must stay under about 0.7 high above their floor; the cameras sit on the -z side, so +x is screen LEFT; a
portrait frame is only about 0.2 x distance wide each side of centre, so four people need the camera about 11 back.

**Brand spots: not in new videos** (Daniel, Dec 21 2026, see `AI-CHANNEL.md`, "No sponsors"): leave `brandsFor` out of
every shot. How they worked (`src/videos/shared/brands.ts`): `billboard()`, `poster()`, `adBoard()` (also works as a shop sign) and
`van()` each return a `BrandSpot` with `show(id | null)`. Call `await loadBrands()` under `delayRender` before building
the world. The football set has six spots (`BRAND_SLOTS`: three wall boards, a billboard, a van, a war-room poster);
`brandsFor: "<video name>"` in a shot dresses 3 of them, picked by the video's name so the same video always gets the
same ones (`brandCount` changes the number). In another kit, add one or two builders to the set and call
`brandPicks(video, slots)`. Rules: background only, never the subject of a shot, never in the narration, captions,
title, description or comments, and nothing anywhere says whose brands they are.

**Paid-promotion box:** any video with a brand spot or a sponsor spot gets YouTube's "Includes paid promotion" box
ticked (Daniel, Dec 10 2026; this replaces the "don't tick" line in the sponsor section above): `"paidPromotion": true`
in `upload.json` where the upload script supports it, else `manage.json` action `paid_promotion` after the upload.

**Previews:** compositions `LooksSheet` (style page, then every listed person, 16 a page, 10 frames a page) and
`FootballPreview` (9 shots, 10 frames each). Stills:
`node scripts/stills.mjs LooksSheet 1 0,10,20,30 out/looks` and
`node scripts/stills.mjs FootballPreview 1 3,13,23,33,43,53,63,73,83 out/fb`. Not proven yet: the football set has
only been seen in these stills (no framing check, no full render), and no brand spot has been placed in the town set.

## Daniel's notes on the public Yerkes Short (Dec 13, 2026), for every video going forward
- **End card: the mascot walks in from the frame edge and smacks Subscribe, on every video** (SMACK!, the button flips to SUBSCRIBED, the slap sound). Daniel: "At the end character is not walking into the screen and smacking the subscribe button like it's supposed to." `popIn` (Lake Mead review 1) and `quiet` (Clark review 1, death stories) removed that; `shared/SubscribeTag.tsx` now ignores both, and `scripts/slap_times.py` silences the slap only for a card with `mascot={false}`. This overrides the earlier "quiet card for a death story" and "mascot appears in place" rules. A reviewer never faults the mascot being part-way in frame while he walks in.
- **Walking must look like walking, on something.** A figure walking up a gangway or ramp has his feet on it with a normal stride, and he walks along it toward the door, never into the side of a ship or a wall (Yerkes "sailed for London": odd stride, the plank lying flat across the hull, walking into the hull).
- **No odd blocks.** Every prop must read as a real object at phone size. A flat brick-textured slab in a hotel room read as "weird brick" (Yerkes, New York). If a prop can't be made to read, take it out.
- **No unexplained holes.** A dark circle or opening in a wall or behind a head reads as a hole unless its shape and context make it a tunnel mouth, window or door (Yerkes, "had opened": the tube tunnel read as a weird hole). Light it, frame it with a portal and track, or keep it out of shot.
- **End card fix (Dec 14): the smacking arm is a normal arm and SMACK! never covers the card.** `shared/SubscribeTag.tsx` measures the mascot from the toon drawing (his real shoulder; his relaxed arm, about 209 design units shoulder to hand) and caps the arm at that on every frame of the wind-up, hit and recovery, with or without `reach` (the old cap of `reach` 280 from a wrongly guessed shoulder drew it about 1.4 times his other arm). He gets there instead: the palm lands on the button's near end, he walks in up to a little nearer when his head stays clear of the card, bends his knees for a low button or makes a quick small hop (at most about a quarter of his height) for a high one, then his hand comes away into the thumbs-up. SMACK! sits just above the card's near end (below the top band), else just under the card past his head, never over the title, tagline, avatar, button text or his face, and left of the Like/Share column. Walk-in, SUBSCRIBED and the slap timing (`SLAP_TAP`, `SLAP_FROM_END`) are unchanged.
