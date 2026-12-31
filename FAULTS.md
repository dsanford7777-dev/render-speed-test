# Fault and fix log: read before planning any shot list

Daniel, Dec 30, 2026: "always remember what was wrong and what the fix was so it won't keep happening."

How to use this file:
- Every build reads the **planning checks** before writing story.ts specs.
- Every fix round adds its faults here, each with the fix that worked (not the one first tried). Add the new rows in the same commit as the fix.
- The PRODUCTION.md digest stays the full rulebook. This file is the short list of what actually failed reviews and what cleared it.

## Planning checks (from the School Buses and Bomber Mountain long-forms; Fable's plan, Dec 30)

Do these on the shot plan, before any still:

1. **Noun column.** Next to every shot, write the thing and the people its words name. Both must be in the spec. A word painted on a board does not count as the thing.
2. **People column.** Write who is on screen for every shot. Never two shots in a row with nobody in them. A named group (a club, a company, the War Dads) appears on screen; the subject of the sentence shows, not only its object.
3. **Board budget.** One board per chapter, one line per board, each page used once, never board to board. Otherwise a person holds the paper, or the line gets a new set.
4. **Length gate.** No shot under 45 frames. A spoken list ("planes, climbers") is one shot.
5. **Place lines get places.** A line about a town, building or landscape gets that place built, with two things that make it recognisable. Never another scene's room with a new pill.
6. **Prop state and size.** A named moving prop is in its named state by the first third of the shot, and is at least a quarter of the frame long. Check the first, middle and last frame, not only the middle.
7. **Forbidden rectangles.**
   - In 16:9, the subscribe card and mascot sit at x 60-88 %, y 10-70 %.
   - The chapter tag sits top-left at x 1-21 %, y 5-12 %, over the last 10 frames before a chapter.
   - The caption band is also off limits.
   - Signs and faces stay out of all three. Every sign is either whole or wholly out of frame.
8. **Close groups are restaged.** A close shot of a group is one row with gaps, edges cleared by 8 %, nobody directly behind anybody.
9. **Faces fit the line.** No grin or laugh over a death, a loss or a failure. For worry use `nervous`; `set` reads as angry, and `smile` on a problem reads wrong. A named person's figure is never reused as an extra.
10. **Readable, not just present** (Crater reviews 1-3). A person counts for check 2 only at 12 %+ of frame height with the face above the captions. Labels near heads are `solid`, a gap above the crown, one label at a time at the top. Name-pill second lines at least 58 px.
11. **Check first, middle and last frames, and re-measure last round's near-misses** (Crater review 3). Walks end in posts, pills settle onto heads, and "close" notes become faults next round. No post, plant leg or prop edge may cross a head on any of the three frames.

## Log

| Video, review | What was wrong | What fixed it |
|---|---|---|
| Buses r3 #20 | "Wooden benches along the sides" shown as the WAYNE WORKS board again, with the word BENCHES on it | Built the school car's inside (plank walls, two long benches) with four children seated on them |
| Buses r3 #27 | "Blue Bird" shown as the same board as two lines earlier | Luce by a BLUE BIRD lot sign with the cream bus. Person moved so the sign post isn't behind his head |
| Buses r3 #108-109 | Crossing arm still folded at the middle frame, and too thin to read | Arm swings out by the first third, 8 x 14 cm, yellow and black bands, red tip, side-on camera |
| Buses r3 #120 | "Stamford, in the Catskills" shown as the old office with a pill | Village set (clapboard house, church with steeple, wooded ridges), and the line split into stamford and catskill. Tinted siding needs a neutral texture (`clapTex`): the planks texture turns any tint brown |
| Buses r3 #12, #126 | The bus roof sign was cut off at the top and hidden under the subscribe card | Bus turned nose-on, camera raised, first frame checked too (side lettering showed there) |
| Buses r3 #111 | The NO FEDERAL LAW stamp repeated the caption | Stamp deleted. Stamps carry only names or numbers |
| Buses r3 #92-94 | Three empty interiors in a row (an empty table, then two wall maps) | Officials at the table and Cyr holding a paper. An official holds the map. The Utah line split, with an official and the standards beside a bus |
| Buses r3 #112-113 | Board cut straight to board | Two officials holding STATE RULES books at a bus |
| Buses r3 notes | Luce's figure reused as an extra. An extra looked like the dean. Cross faces on the safety question | Other figures swapped in, `off1` restyled, faces set to `nervous` |
| Buses r1-r2 | A label or stamp over faces. Heads stacked behind heads. A blank rear sign fin. The same board held for four shots. A wrong-date board. The named thing missing (red lights). A double of Cyr | See planning checks 1-3, 7, 8, 9 |
| Bomber r3 #8-9 | "Planes," and "climbers," at 14 and 22 frames, unreadable flashes | One 59-frame shot with the plane and two climbers whole against the sky |
| Bomber r3 #46 | A close group shot along two staggered rows cut a face at the edge | Five men in one row, slow drift, wider end framing |
| Bomber r3 #124-125 | Two shots of the same plaque, and the War Dads never shown | Three War Dads at the stone in both shots, the second a high wide shot with the lake |
| Bomber r1-r2 | The mascot on nothing. Grins over the deaths. A bridge with no creek. Bare aluminium shown as shards. No plane at the breakup. No engine. Nobody hauling. A museum that didn't read. Lakes with no water. A clear sky on "bad weather". A crewman on the ground radio. Lilac glassy rocks. A head on a boulder | Fixed in rounds 1-2. See planning checks 1, 2, 5, 6, 9, and the PRODUCTION.md digest (Bomber Mountain) |
| Crater long, own stills #20, #99, #117, #126 | Kneeling figures' heads cut at the frame top: close low orbits (r 2.4-2.6 m, camera under 1 m) around a kneeling person | Orbit at least 3.2-3.4 m, camera 1.05 m, aim 0.7 m; a distant kneeler moved 8 m back from a ground-level close-up |
| Crater long, own stills #26, #95, #100, #10 | Name pill at the top half-covered the room's wall sign (JEWELER, DEPARTMENT OF JUSTICE) | Pill shots in rooms use a higher camera tilted down (`pcam`) and drop the wall sign (the pill names the place) |
| Crater long, own stills #30, #53 | South Africa's open pit read as one flat brown wall from rim height | Paler ledge rings on each terrace and a high camera looking down into the pit, water at the bottom |
| Crater long, own still #31 | The cut-open "volcanic pipe" ground floated on the sky like a small diorama | Cut made 400 m wide and 240 m deep so the cross-section fills the frame |
| Crater long, own stills #36, #93 | A held paper covered the holder's chin | Held-card height 0.9-0.92 m, not 1.05, for a person facing the camera |
| Crater long, own stills #8, #148 | Henry Ford shown from behind (faceless) behind his car; a man's head sat under the captions | Ford in front of the car, facing camera; over-the-shoulder camera lowered so the head sits mid-frame |
| Crater long, own stills #2, #12, #42, #70, #139 | People cut at the frame edges, or too far to see (lawmakers lost against the capitol) | Extras moved back or inward; lawmakers' camera brought to 8 m from them |
| Crater long, own still #150 | plancheck's middle frame for the last shot fell in the end card | Checked the last voiced shot at a frame before VOICE_END by hand |
| Crater r1 #22 #75 #119 #127 | Gem close-ups filled the frame from 1.2 m: head cut, pill on the face, stone floating with no hand | Shared `gemUp()`: waist-up at 3.5 m, crown ~30 % down, stone held beside the shoulder on an `hw` hand with a grip dot (both hands for a big stone) |
| Crater r1 #32 #73 #111 #118 | Top stamps centred at x 50 % landed on heads and caps | Measure the crown: camera back and higher so the crown is 30 %+ down, or slide a narrow stamp sideways (`x`); a stamp ends before a name pill takes its place |
| Crater r1 #61 #83 | Stamps popped in see-through under the chapter tag | Stamp at x 60 %+, `solid` (opaque, small pop-in), never inside the tag's rectangle |
| Crater r1 #19 #20 | "On his hands and knees" drawn as a one-knee kneel with cane arms; the pebble never picked up | New `crawl` side mode in bridge/toon.ts; near hand lifts the stone by a third of the shot |
| Crater r1 #34 | "Mining men came calling" with no mining men, and a fence post through Huddleston | Camera inside the yard, fence below frame, three suited men walking up, each in a gap between the posts' screen positions |
| Crater r1 #44 #45 | Widening a 9:16 camera to 16:9 brought in a store cut to "AL STORE"; the bank had no sign and nobody | Re-aim so every building is whole or out; square-on street with a BANK sign and townsmen in front |
| Crater r1 #53 | The open pit read as a flat brown wall again (rim-height camera) | Camera 12 m up and 20 m back so each ledge is seen from above; people on a waste heap at the rim; tiny miners for scale |
| Crater r1 #41 | Pill said KIMBERLEY, SOUTH AFRICA over the Arkansas town | Name what is on screen first ("KIMBERLEY, ARKANSAS"), the namesake in the sub-line |
| Crater r1 #90 #94 | A headless man behind a close-up tray; a memo over a chin with the pill touching the head | Nobody behind close-up props; papers held at 0.9 m; pill off to the side of the person |
| Crater r1 #96-99 | One writer's disputed account acted out as plain fact | An attribution pill ("VITT'S CLAIM / a writer's account") on every acted shot of a disputed account |
| Crater r1 #103 #27 | Sign post through a face; see-through "ghost" shadows of posts on facades; a flickering seam between fronts | Post placed beyond the walk's end (checked on the last frame); no post shadows on city sets; fronts exactly as wide as their spacing |
| Crater r1 #86 (own check) | Two pills stacked (LONDON still up under OPPENHEIMER) | A pill ends when the next pill in the same place starts |
| Crater r2 #16 #125 | A stamp landed on a name pill still up (PIKE COUNTY under $2,000; 2015 under OSKARSON) | One label at a time at the top: the earlier label's `f1` set to the next one's start; scan ITEMS for time overlaps |
| Crater r2 #120 #122 | A pill or stamp caught mid pop-in read tiny or see-through over a head; a guest's face cut at the edge | `solid` labels near heads (full size from the first frame); extras moved inward and checked first/middle/last |
| Crater r2 #95 #100 | Name pill centred between two men, or touching the named man's head | Named man forward, camera aim raised so the crown is ~30 % down, pill slid over him with `x` |
| Crater r2 #137 | A held paper covered mouth and chin again | Held height 0.91 m (the 0.9-0.92 rule), checked it stays above the table |
| Crater r2 #86 | "Run from London" shown on the New York street | London-only set (stone fronts, red phone box, double-decker, clock tower); the named man faces the camera under his pill |
| Crater r2 #30 #31 | Two shots in a row with nobody readable (2 % miners, then a cut-away) | Miners large on the near rim with the camera close behind and high, so the pit still reads |
| Buses r4 #1-3 #7-11 | Cold open and early buses: three and five empty shots in a row, "they" never shown, the rule read off a wall board | Cyr at the lemon strip (#2); an official pointing at the framed strip (#8); children at today's bus (#9); an official holding the FEDERAL RULE paper (#10) |
| Buses r4 #28-38 | Wyoming children missing; five empty vehicle shots; "door" shown as a closed bus side | Children's faces at the covered truck's open back; a builder's hand on the steel bus; a real open doorway with a child on the step; children waiting as the slow bus comes up |
| Buses r4 #88-107 | Eight empty shots and the quoted Blue Bird executive never shown; wall boards for CHROME, MINNESOTA, 1974 | Each quoted or named party gets his own figure facing the camera (exec, Minnesota official, member of Congress) holding the page (`holdPg`, 0.91 m, hands just outside the page edges); children boarding; a child at the stop arm |
| Bomber r4 #42 #44 (+14 more) | 21- and 24-frame flash cuts, and 14 other shots under 45 frames | Mother shot held through the whole clause; "10 men" merged into one shot; every cut moved to 45+ frames, checked on plancheck's length list |
| Bomber r4 #95 #93 | A hiker half inside a boulder; the captain walking into a boulder on the last frames of #93 (passed by review 4 on the middle frame) | Walk paths on strips computed 0.6 m clear of every boulder with nothing between walker and lens; first, middle and last frames of every walk |
| Bomber r4 #70-80 | 11 shots in a row with nobody | People in 8 of 11 (supervisor's pointer, climbers, ground crew under the wing for scale, officer at the board, searchers on foot and horseback, crewman at the tail); unnamed new figures, never the named crew |
| Crater r3 #16 #82 #88 #136 | Objects through heads on the last frames: a walk ending in a sign post, a gate post through a face, hats poking over a truck board, a plant leg out of a hard hat | Walks end 0.9 m short of posts; people moved into gaps computed from every post's screen position over the whole camera move; nobody behind a board; first, middle and last frames checked |
| Crater r3 #10 #26 #42 | Pills and a stamp that were "close" in review 2 touched heads in review 3 | Camera aim raised per shot so the crown sits lower; stamp `solid` and higher; re-measure every near-miss from the last review |
| Crater r3 #79 + all pills | Pill second lines about 30 px, unreadable on a phone (one carried the "reported" attribution) | The `pill` helper defaults every second line to 58 px; bigger pills then slid with `x` off chapter tags and heads |
| Crater r3 #61 #62 #90 #91 | Two pairs of shots with nobody readable; a lone lantern man read as the (unproven) arsonist | Big firelit watchers in the foreground; nobody who looks like the culprit of an unproven act; a Bureau man waist-up beside the tray; officials brought close on the Justice steps |
| Bomber r4 #93 | The captain walked into a boulder on the last frames (review passed the middle frame) | Path computed against the real rock meshes on all frames, 0.6 m clear with nothing in the sightline |
| Crater r4 #7 | Boarded-door planks ran into and out of heads; a head covered half the CLOSED sign | Planks' screen positions projected over the whole move; men placed in the gaps either side of the door; smaller camera move |
| Crater r4 #18 | "On a hot day" shown as a 6 % figure at the frame edge under a plain blue sky | Man about a third of the frame, shading his eyes and squinting, blazing sun and warm haze (new `sun`/`haze` options); a hand on the brow hides behind the head, so put it in front of the face |
| Crater r4 #23 #24 | "He rode his mule" showed a horse; the next close-up cut his body off at the top edge (headless legs) | A real mule model (long ears, brush mane, tufted tail) used wherever it is his mule; the close-up widened so he and the mule are whole beside the glinting stone |
| Crater r4 (process) | A prop fixed to a wall (door planks) crosses heads like a post does; a named animal must read as that animal | Planning check 11 covers wall props too; the noun column names the species |
| Movies (AIRunsEverything) review | The "ordinary people" extras looked like the Claude and GPT characters | New neutral extras (`folk:1` to `folk:3` in `endcrime/looks.ts`). Never use a judge's look for an extra |
| Movies review | Joke ads were on screen behind the lines about Xinjiang | `quiet` turns the ads off for the whole passage. Check every background sign against the most serious line spoken over it |
| Movies labels | A news date label said "FIRST HOME ROBOTS DELIVERED"; the source only supports the company's own first delivery | "1X STARTS HOME / ROBOT DELIVERY". Check every on-screen label against its source, not just the spoken lines |
| Movies render 1 | The label "10 OUT OF 12" sat on the caption saying the same words, and the framing check stopped the render | Label moved to the top. Run the framing check on labels that share words with the caption before a render |
| Long-form thumbnails, own stills (Dec 31) | BomberRidgeThumb had no `thumb` spec, so the composition rendered black | Every `<Comp>Thumb` needs a `thumb` spec in its story.ts; render it once before relying on it |
| Long-form thumbnails, own stills (Dec 31) | Bomber crew concept: two rows put faces behind faces, and the B-17's landing gear sat on a head | One row (same z for all ten), camera raised 1.4 m so every head sits below the wheels |
| Long-form thumbnails, own stills (Dec 31) | Headline text covered the B-17's nose and the farmer's hat brim | Text moved to clear sky or ground (bottom-left, never bottom-right), smaller, or one line; check each concept at full size and 320 x 180 |
| Hideout (AIRunsEverything) review, Dec 31 | The slap sound plays on the spoken "subscribe", but the card was only placed at the end of the video | A long-form with a spoken ask uses `<SubscribeTag at={subscribeAt(wordAt(seg, "subscribe"))} />`, in a shot whose right side (x 60 to 88 %) is empty. `total={TOTAL}` is for Shorts |
| Hideout build | Map figures tipped over near the edges, and people in the same hiding place stood inside each other | Map figures stand parallel to the picture; `spread` in `hideout/kit.ts` puts them side by side with their name plates at different heights |
| Hideout build | Name plates of the near row and people's feet sat under the caption | Aim the camera lower (feet above y 76 %), and look at the first, middle and last frame of every shot on the real voice timing |
| Hideout labels | Maps left out a person who was there, and shelves showed one person's food when two were in the room | Check map positions, taken districts and shelf numbers against the game log, not only the label texts |
| Hideout review | Vote and score labels were readable before the voice said them | Start each label, board line and happy face on its word |
| Hideout build | `noun column`: someone leaves a bunker or an apartment while the shot shows a house | `WALK` takes the kind of building |
| Hideout render | The framing check stopped the render on 27 spots: map zooms pushed people off the edge, a person at the far right of the line-up, and stickers that repeated the caption | Do not zoom a map when people stand at both ends of it; keep the outer person inside 86 % across; give a sticker new information (a vote count), not the caption's words. Run the check locally (`QA=1`) on every shot's first and last frame before dispatching |
| Hideout render | The last word was cut off ("AIs" sounded like "AI"): the aligner gave it 0.08 s, and the film's length came from that | Before rendering, check that the film's length is longer than `voice.mp3`; if not, fix the last word's end and the tail |
