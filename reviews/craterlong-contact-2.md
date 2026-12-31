FAIL

# Crater of Diamonds long-form: contact sheet review 2 (Dec 30, 2026)

Inputs: `craterlong-review2/sheet_00-12.jpg`, the middle-frame stills in `/tmp/crs2/`, `shots.md`, and 35 extra frames I
rendered (first, last and label frames: 740, 1240, 1428, 1473, 1476, 1553, 2150, 2420, 2613, 2656, 2760, 2880, 3516, 3565,
3568, 3619, 4680, 4760, 4830, 5345, 5535, 5870, 6640, 6930, 7770, 7846, 7915, 8150, 8480, 9755, 9820, 10230, 11320, 12150,
12200). Checked against REVIEW.md ("What blocks"; "Contact sheet review"), the FAULTS.md planning checks and log, the
PRODUCTION.md digest and `src/videos/craterlong/factcheck.md`. A fault in the FAULTS.md log that comes back is blocking.

## Review 1 faults: status

| r1 # | shot | status | frame checked |
|---|---|---|---|
| 1 | #19 crawl, #20 pebble | FIXED: side-on crawl on hands and knees; the pebble is lifted in his near hand by f1553 | 1428, 1451, 1473, 1476, 1516, 1553 |
| 2 | #22 fiery | FIXED: waist-up, pill clear of the hat, stone held at the shoulder | 1678 |
| 3 | #32 ancient | FIXED: stamp clear of the hat | 2475 |
| 4 | #34 calling | FIXED: three suited men walk up to his porch, no posts through anyone | 2613, 2635, 2656 |
| 5 | #41 kimb | FIXED: "KIMBERLEY, ARKANSAS / after South Africa's diamond city" | 3290 |
| 6 | #44 hotel | FIXED: hotel whole, store out of frame | 3516, 3541, 3565 |
| 7 | #45 bank | FIXED: GENERAL STORE, HOTEL and BANK whole, two townsmen | 3568, 3594, 3619 |
| 8 | #53 debeers | FIXED (logged fix applied: high camera, ledges, water); see note | 4222 |
| 9 | #61 night19 | FIXED: opaque stamp right of the tag | 4760, 4822, 4830 |
| 10 | #73 basham | FIXED: stamp moved left, cap clear | 5844, 5870 |
| 11 | #75 unclesam | FIXED: waist-up, two hands on the stone, pill clear; see note | 5985 |
| 12 | #83 war | FIXED: stamp clear of the tag | 6640, 6652 |
| 13 | #90 found32 | FIXED: nobody behind the tray | 7333 |
| 14 | #94 files | FIXED: memo below the chin, pill moved left | 7634 |
| 15 | #96-#99 | FIXED: VITT'S CLAIM / a writer's account up on all four | 7770, 7804, 7846, 7881, 7915, 7964, 8046 |
| 16 | #103 fifth, #27 newyork | FIXED: post past the walker, no ghost shadows, no see-through seam | 2050, 8444, 8480 |
| 17 | #111 price | FIXED | 9129 |
| 18 | #118 v77 | FIXED | 9612 |
| 19 | #119 canary | FIXED | 9698 |
| 20 | #120 ring | NOT FIXED: the pill now clears her hair, but the whole pill shrank and is too small to read; see fault 3 | 9798, 9820 |
| 21 | #127 carat852 | FIXED | 10379 |
| (own) | #86 stacked pills | FIXED: LONDON ends as OPPENHEIMER starts | 6930, 6953 |

## Blocking faults

1. **#16 murf** (f1240; frames 1220-1260). The "$2,000" stamp lands on top of the "PIKE COUNTY, ARKANSAS" pill for its
   last 40 frames. The pill then reads "PIK... SAS". Two labels sit on top of each other, so neither reads cleanly. This is
   the logged fault kind "a stamp ends before a name pill takes its place" / "a pill ends when the next label in the same
   place starts" (FAULTS Crater r1 #32 and #86). **Fix:** end the PIKE COUNTY pill at f1219, when the stamp starts. Or move
   the $2,000 stamp to the free right side of the frame (x 60 %+, over the field, clear of the sign) so both can show.
2. **#125 oskarson** (f10230; frames 10210-10250). The "BOBBIE OSKARSON / from Colorado" pill starts while the "2015"
   stamp is still up in the same place. The stamp's dark corners poke out behind the pill. This is the same stacked-label
   fault as 1 (FAULTS Crater r1 #86). **Fix:** end the 2015 stamp at f10209, or start the name pill at 10250 (the cut to
   #126) with the stamp gone. Never have both up at once.
3. **#120 ring** (f9798, f9820). This is review 1 fault 20, not fixed. To clear her hair, the "HILLARY CLINTON / 1993" pill
   was shrunk to about 24 px name text and about 20 px for "1993" at 1920 wide. Neither reads on a phone. It is the
   smallest pill in the video (compare "INAUGURAL BALL" in #121). Also at the middle frame (f9798) the guest in the red
   dress at the right edge has her face cut by the frame edge. She is whole by f9820, so the drift brings her in late.
   Rules: text that must be read and can't be; a face cut by the frame. **Fix:** use the normal pill size (as in #121 and
   #123) with the sub line at least 58 px, and get the gap by framing Hillary lower (crown about 30 % down, the
   `gemUp()`-style framing). Move the red-dress guest inward 0.5 m, or drop her, and check that she is whole on the first,
   middle and last frames.
4. **#95 vitt** (f7720). The "GEORGE VITT / engineer" pill's bottom edge sits on the left man's head, with no gap. It is
   centred between the two men, so it is also not clear which man is Vitt. (The right man is the one gesturing as he
   talks.) This is the logged fault "the pill touching the head" (FAULTS Crater r1 #90 #94: "pill off to the side of the
   person"). **Fix:** put the pill over Vitt alone (the right man), with a real gap above his head. Or drop the camera so
   both crowns are 30 %+ down.
5. **#100 daly** (f8150; pill frames 8130-8170). The "THOMAS DALY / Justice Department lawyer" pill sits about 1 % above
   Daly's head, so it touches it. This is the same logged fault as 4. **Fix:** frame Daly lower (camera higher and tilted
   down, as `pcam`), or slide the pill to the side of him.
6. **#122 strawn** (f9937). The "1990" stamp's bottom edge meets Shirley Strawn's head. This is the logged "top stamp
   placed without measuring the crown" fault (FAULTS Crater r1 #32 #73 #111 #118). **Fix:** measure the crown: either
   slide the narrow stamp sideways with `x` (over the sky at right) or raise the camera so her crown sits 30 %+ down.
   Check the stamp's whole life (9905-9975), since she moves.
7. **#137 banned** (f11163). The middle official holds his paper over his mouth and chin. Only his eyes show. This is the
   logged "held paper covered the holder's chin" fault (FAULTS Crater own stills #36, #93; r1 #94). **Fix:** held-card
   height 0.9-0.92 m for a person facing the camera, as logged. He stands behind the table, so the paper must clear his
   chin and also stay above the table top. Or have him lay the paper flat on the table and keep his hand on it.
8. **#86 london** (f6930, f6953). "A cartel run from London" is shown as the same brick-and-beige facade street used for
   New York in #27 and #103, with only a LONDON pill on it. Nothing in the picture says London. This is the logged fault
   "a place line shown as another scene's set with a pill" (FAULTS planning check 5; Buses r3 #120). The OPPENHEIMER pill
   also floats over the facade rather than over a person, so it is unclear which walker is Oppenheimer. **Fix:** build two
   London marks into the street that need no text: a grey stone front and a red telephone box, with a clock tower against
   the sky. Put the ERNEST OPPENHEIMER pill over one walker, who is in front, facing the camera, and alone under it.
9. **#30 safrica and #31 pipe** (f2296, f2397). These are two shots in a row with nobody readable. #30's only people are
   two figures about 2 % tall at the bottom edge under the caption band, and #31 is an empty cut-away. This breaks FAULTS
   planning check 2 ("never two shots in a row with nobody"; logged Buses r3 #92-94). **Fix:** in #31 stand Huddleston,
   whole and at least 12 % of the frame tall, on the farm surface at the top of the cut-away. Or in #30 put two miners on
   the near rim, large in the foreground, clear of the caption band.

## Notes (not blocking)

- Chapter-tag titles ("A farmer's pebble", "The diamond town", "The mine that never paid", "Fire in the night", "Uncle
  Sam", "The investigation", "Finders keepers", "Deeper down", "The farmer") are on-screen text, but they are not in
  factcheck.md's "On-screen text" table, which says it lists every word shown. All of them are covered by verified claims
  (2, 7, 19-23, 29, 35, 41-48, 49-51, 59, 62-65). They should be added as rows before the render.
- #7 accused and #65 blamed: the shouting pointer's face draws its teeth on the edge of a front-facing head (carried
  over from r1).
- #18 hot: Huddleston is tiny at the left edge, and nothing shows "a hot day".
- #24 lane: a dark stick (the mule's leg?) is cut off at the top-right edge. The shot has nobody in it (but #23 and #25 do).
- #26 jeweler: the LITTLE ROCK pill clears his head by only about 2 %. The stone is a glint at his collar and his hands
  hang.
- #28 answer (f2150): the REAL DIAMONDS stamp's lower edge clears Huddleston's hat by about 2 %.
- #35 sell, #46 walked, #57 crippled, #76 biggest, #129 found37, #130 wonder, #138 twenty: a building or shed is cut by the
  frame edge (no sign on it is cut).
- #40 layout, #53 debeers, #58 nextdoor, #91 justice, #121 ball, #129 found37: people under 12 % of the frame height. In
  #53 the three men on the waste heap are tiny, and the heap in front reads as brown blobs. The pit itself now reads (the
  logged fix).
- #42 lotsale: the auctioneer's box and legs are directly behind the front man's head (planning check 8), and the man
  right of centre is seen from behind.
- #47 bare: a horse alone in a field for "the land went back to farms".
- #48 real and #71 fewfound: the same sorter at the SORTING table from almost the same angle.
- #61 night19: the lone man with a glowing lantern by the plant before the fire could be read as an arsonist.
- #63 machines: the burning shed's roof flames are cut by the top edge.
- #67 arson and #148 badluck: the watchers are seen from behind. In #148 the watcher's head is just above the caption band.
- #70 crusher, #98 waste, #133 testplant: a conveyor beam runs out of frame into the sky.
- #72 hopeless and #92 arkansas: the held paper or folder starts right at the bottom of the face outline (the face is
  whole). In #72 the HOPELESS stamp covers a green wall sign whose edges peek out.
- #75 unclesam: the stone's glint overlaps his chin.
- #79 offer: the "reported offer" sub line is too small to read (the narration says "reportedly").
- #80 factory and #84 lathe: no diamond tool is visible. The lathe worker's arm ends in the air.
- #81 turned: Ford is not in the shot.
- #97 hidden: the box is seen going into the crawl space at f7846; it is fine.
- #101 memo and #124 graded: the DEPARTMENT OF JUSTICE and JEWELER wall signs are cut at the top edge (their text is
  whole).
- #103 fifth: the sign post runs up through the H of FIFTH AVE.
- #109 tourists: the child wears the mascot's look, and the spade stands on its own.
- #115 plow: the tractor's front reads as a black blob.
- #146 died: the headstone has a hard diagonal shadow over its right half, and it cuts the "1941".
- #150 shovel: the voiced frames (12150, 12200) show the field with many small diggers. VOICE_END is 12226, and the end
  card follows.

## Shot table

| # | name | what is seen | verdict |
|---|---|---|---|
| 1 | open | Child with a glinting stone, farmer digging, farmhouse; ARKANSAS pill | ok |
| 2 | dirt | Glint on dirt, two small diggers, farmhouse | ok |
| 3 | fee | Two men swap money at PARK ADMISSION booth, child beside | ok |
| 4 | before | High wide view of two plants, one tiny man; 60+ YEARS | ok |
| 5 | lost | Two managers with LOSS ledger at DIAMOND MINING CO. | ok |
| 6 | burned | Night, two plants burning | ok |
| 7 | accused | Three men at the boarded CLOSED plant, one pointing | ok (note) |
| 8 | ford0 | Ford in front of his black car; HENRY FORD pill | ok |
| 9 | nosell | Three owners at the plant, one holding a paper | ok |
| 10 | lawyer0 | Lawyer holding a paper among files; U.S. JUSTICE DEPARTMENT pill (f740) | ok |
| 11 | memo0 | Two DOJ men hold the ARKANSAS folder under the DOJ sign | ok |
| 12 | sub1 | Subscribe card, mascot, diggers | ok |
| 13 | rough | Huddleston walking; 1905 stamp; chapter tag 1 | ok |
| 14 | farmer | Huddleston on his porch; name pill clear | ok |
| 15 | buy05 | Huddleston and seller hold a DEED; 243 ACRES | ok |
| 16 | murf | Huddleston by MURFREESBORO sign; $2,000 stamp on top of PIKE COUNTY pill | FAIL |
| 17 | gold | Huddleston kneeling with a gold pan | ok |
| 18 | hot | Wide field, tiny Huddleston at left; AUGUST 1906 | ok (note) |
| 19 | crawl | Huddleston crawling on hands and knees | ok |
| 20 | pebble | Crawling, lifts the glinting pebble in his hand | ok |
| 21 | later | Huddleston standing, hand at his face | ok |
| 22 | fiery | Waist-up, stone held at shoulder; "A FIERY EYE" clear | ok |
| 23 | mule | Huddleston riding on the road | ok |
| 24 | lane | Glint in the empty lane, stick cut at top right | ok (note) |
| 25 | advice | Lawyer passes Huddleston a paper; ATTORNEY AT LAW | ok |
| 26 | jeweler | Jeweler behind the glass case; LITTLE ROCK pill close to his head | ok (note) |
| 27 | newyork | City facades, two walkers; NEW YORK pill; no ghost shadow | ok |
| 28 | answer | Man hands Huddleston a letter; REAL DIAMONDS | ok (note) |
| 29 | hailed | Five men cheering at the porch | ok |
| 30 | safrica | High view into the terraced pit; two specks under the caption | FAIL (with #31) |
| 31 | pipe | Empty cut-away of the pipe; VOLCANIC PIPE | FAIL (with #30) |
| 32 | ancient | Huddleston kneeling; 100 MILLION YEARS clear of his hat | ok |
| 33 | carried | Cut-away with diamonds rising | ok |
| 34 | calling | Three suited men walk up to Huddleston's porch | ok |
| 35 | sell | Deed one way, money the other; $36,000 | ok (note) |
| 36 | reyburn | Reyburn with DEED in the BANK office; name pill | ok |
| 37 | seekers | People and a wagon pour down the road | ok |
| 38 | boom | Tent town with people; MURFREESBORO / boom town | ok |
| 39 | mauney | Mauney holding a lot plan; name pill; chapter tag 2 | ok |
| 40 | layout | Staked field, two tiny men | ok (note) |
| 41 | kimb | KIMBERLEY board, store, hotel, two men; KIMBERLEY, ARKANSAS pill | ok |
| 42 | lotsale | Crowd and auctioneer on a box; JANUARY 1909 | ok (note) |
| 43 | firstlot | Huddleston takes a DEED by the LOT 1 stake | ok |
| 44 | hotel | Hotel whole, two men | ok |
| 45 | bank | GENERAL STORE, HOTEL, BANK, two townsmen | ok |
| 46 | walked | Two investors walk away from the hotel | ok (note) |
| 47 | bare | A horse in an empty field | ok (note) |
| 48 | real | Sorter at the SORTING table; chapter tag 3 | ok |
| 49 | profit | Two diggers and a manager at the plant | ok |
| 50 | adc | Plant with company board; ARKANSAS DIAMOND COMPANY pill | ok |
| 51 | hired | Two men hold a contract | ok |
| 52 | fuller | Fuller at the plant; JOHN FULLER / engineer | ok |
| 53 | debeers | High view into the pit, three tiny men on a heap; DE BEERS | ok (note) |
| 54 | ranout | Two men hold a LOSS ledger in the company office | ok |
| 55 | closed12 | Plant with CLOSED board; 1912 | ok |
| 56 | locals | Three locals, one pointing | ok |
| 57 | crippled | Fuller by the machine shed | ok (note) |
| 58 | nextdoor | Rival red plant, two small men | ok (note) |
| 59 | millars | Father and son before their plant; name pill | ok |
| 60 | volcano | Millar with two diggers | ok |
| 61 | night19 | Plant at night, lantern man; JANUARY 1919 clear of the tag | ok (note) |
| 62 | fires | Two plants burning, man watching | ok |
| 63 | machines | Burning machine shed, two watchers | ok (note) |
| 64 | endmill | The Millars before the ruins | ok |
| 65 | blamed | Elder Millar pointing, son beside | ok (note) |
| 66 | noproof | Millar shrugging; NO PROOF | ok |
| 67 | arson | Four watchers from behind; ARSON? | ok (note) |
| 68 | startover | Rebuilt plant with company sign, two workers | ok |
| 69 | zimmerman | Zimmerman at the plant; name pill | ok |
| 70 | crusher | New plant with hopper and conveyor, two men | ok (note) |
| 71 | fewfound | Sorter at the SORTING table | ok (note) |
| 72 | hopeless | Zimmerman with a paper in the office; HOPELESS | ok (note) |
| 73 | basham | Basham digging; 1924 left of his cap; WESLEY BASHAM | ok |
| 74 | dug | Basham holding the stone; 40 CARATS | ok |
| 75 | unclesam | Waist-up, stone in both hands; UNCLE SAM clear | ok (note) |
| 76 | biggest | Four men cheering; BIGGEST IN THE U.S. | ok |
| 77 | nosave | CLOSED plant, one small man | ok |
| 78 | ford | Ford by his car; HENRY FORD | ok |
| 79 | offer | Three men, paper passed; OVER $1 MILLION | ok (note) |
| 80 | factory | Car assembly line, small workers | ok (note) |
| 81 | turned | Two owners frowning | ok (note) |
| 82 | stopped | Man at the fence pointing at the CLOSED plant; 1932 | ok |
| 83 | war | War factory rows; WORLD WAR 2 clear of the tag | ok |
| 84 | lathe | Worker at a grey machine with an orange glow | ok (note) |
| 85 | cartel | Two dealers with a tray of diamonds | ok |
| 86 | london | New York's facade street with a LONDON pill; OPPENHEIMER pill over the wall | FAIL |
| 87 | govt | BUREAU OF MINES truck, man at left | ok |
| 88 | bureau | Close on the truck's BUREAU OF MINES board; 1943-1944 | ok |
| 89 | tons | Two men digging among spoil heaps | ok |
| 90 | found32 | Tray of 32 diamonds on a table; 32 DIAMONDS | ok |
| 91 | justice | DOJ building, two tiny men | ok (note) |
| 92 | arkansas | DOJ man holds the ARKANSAS folder under the sign | ok (note) |
| 93 | writer | Writer at a table with a memo; 1942 | ok |
| 94 | files | Writer with the memo below her chin; pill at left | ok |
| 95 | vitt | Two men in the office; GEORGE VITT pill on the left man's head | FAIL |
| 96 | destroy | Worker with a box by a burning barrel; VITT'S CLAIM | ok |
| 97 | hidden | Worker kneels and pushes the box under a building; VITT'S CLAIM | ok |
| 98 | waste | Grey waste heap, small man; VITT'S CLAIM | ok (note) |
| 99 | rich | Man kneeling by the heap, glints; VITT'S CLAIM | ok |
| 100 | daly | Daly in the office; THOMAS DALY pill touching his head | FAIL |
| 101 | memo | Daly holds MEMORANDUM under the DOJ sign | ok (note) |
| 102 | secretly | Shut plant at night, man with lantern at the fence | ok |
| 103 | fifth | FIFTH AVE street, two walkers; FIFTH AVENUE pill | ok (note) |
| 104 | shewrites | Writer at a table with a paper | ok |
| 105 | neverone | DOJ man walks off, glum | ok |
| 106 | proven | Writer, arms crossed; NEVER PROVEN | ok |
| 107 | sub2 | Subscribe card, mascot walking, digger | ok |
| 108 | afterwar | Owner waving at a new booth; chapter tag 7 | ok |
| 109 | tourists | Tourist pays at the booth, family, spade | ok (note) |
| 110 | bought72 | Official holding DEED / STATE OF ARKANSAS; 1972 | ok |
| 111 | price | Two officials hold the $750,000 check; stamp clear | ok |
| 112 | park | Ranger by the CRATER OF DIAMONDS STATE PARK sign | ok |
| 113 | rule | Ranger hands a child a ticket at PARK ADMISSION | ok |
| 114 | yours | Child close, grinning; YOURS TO KEEP clear | ok |
| 115 | plow | Tractor plowing | ok (note) |
| 116 | rain | Rain on the field, puddles | ok |
| 117 | surface | Glint by a puddle, visitor far off | ok |
| 118 | v77 | Kneeling visitor holding a stone; 1977 clear | ok |
| 119 | canary | Waist-up, stone held at shoulder; pill clear | ok |
| 120 | ring | Hillary with ring box; tiny unreadable pill; guest's face cut at right edge | FAIL |
| 121 | ball | Wide ballroom, small dancers; INAUGURAL BALL | ok (note) |
| 122 | strawn | Strawn digging; 1990 stamp touching her head | FAIL |
| 123 | found90 | Strawn smiling, stone at her face; name pill | ok |
| 124 | graded | Jeweler behind the counter, JEWELER sign | ok (note) |
| 125 | oskarson | Oskarson walking among puddles; 2015 stamp, then name pill on top of it | FAIL |
| 126 | mud | Oskarson stooping at a muddy puddle | ok |
| 127 | carat852 | Waist-up, stone held up; 8.52 CARATS clear | ok |
| 128 | esperanza | Oskarson smiling with the stone; ESPERANZA | ok |
| 129 | found37 | High wide field, many diggers; 37,000+ | ok (note) |
| 130 | wonder | Two company men by a shed; chapter tag 8 | ok (note) |
| 131 | deeper | Cut-away of the pipe | ok |
| 132 | rigs | Drill rig, two small workers; 1990s | ok |
| 133 | testplant | Test plant with tanks, two workers | ok (note) |
| 134 | cores | Geologist holding a core tray | ok |
| 135 | holes | Cut-away pipe with drill holes | ok |
| 136 | toofew | Two workers hold a LOSS ledger; TOO FEW | ok |
| 137 | banned | Three officials at a table; middle one's paper over his mouth and chin; BANNED | FAIL |
| 138 | twenty | Park sign, small visitors; 20 YEARS | ok (note) |
| 139 | lawmakers | Three lawmakers on the capitol steps; PERMANENT | ok |
| 140 | stories | Three locals gossiping, one laughing; END chapter tag | ok |
| 141 | records | Historian holding a DEED in the PIKE COUNTY office | ok |
| 142 | land | Huddleston and a man hold a DEED | ok |
| 143 | car | Huddleston and wife by a car in a bigger town | ok |
| 144 | depression | Huddleston alone on cracked dry ground | ok |
| 145 | gaveup | Huddleston hands a DEED to a clerk at PIKE COUNTY | ok |
| 146 | died | Mourner at the HUDDLESTON 1941 headstone; 1941 | ok (note) |
| 147 | buried | Wide cemetery, mourner at the grave; 3 MILES FROM THE FIELD | ok |
| 148 | badluck | Night ruins, watcher from behind | ok (note) |
| 149 | lost2 | Two managers at the plant with spoil heaps | ok |
| 150 | shovel | Field with many diggers (f12150, f12200), then the end card | ok (note) |
