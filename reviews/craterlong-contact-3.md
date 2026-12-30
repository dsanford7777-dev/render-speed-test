FAIL

# Crater of Diamonds long-form: contact sheet review 3 (Dec 30, 2026)

Inputs: `craterlong-review3/sheet_00-12.jpg`, the middle-frame stills in `/tmp/crs3/`, `shots.md`, and 251 extra frames I
rendered into `/tmp/rv3x/`. For every shot with a label I rendered the first and last frames, the label's settled frame
(start + 9, or + 1 for solid labels) and its last frame. I also rendered first, middle and last frames of every shot fixed in
round 2, plus 1025-1030, 1240, 1250, 3099-3104, 4760, 7398, 7440, 10500, 10560, 12150 and 12220. Label timings come from
`ITEMS()` in story.ts, and chapter-tag windows from `CHAPTERS` (each tag shows for 135 frames from 10 frames before its
chapter). I checked against REVIEW.md ("What blocks"; "Contact sheet review"), the FAULTS.md planning checks and log, the
PRODUCTION.md digest and `src/videos/craterlong/factcheck.md`. A fault in the FAULTS.md log that comes back is blocking.

## Review 2 faults: status

| r2 # | shot | status | frames checked |
|---|---|---|---|
| 1 | #16 murf | FIXED: PIKE COUNTY ends at 1220 as $2,000 starts. A new fault on the same shot is listed as fault 1 below | 1207, 1219, 1229, 1259 |
| 2 | #125 oskarson | FIXED: 2015 is gone when the name pill starts | 10185, 10209, 10219, 10249 |
| 3 | #120 ring | FIXED: the pill is full size and "1993" reads. The red-dress guest is whole on the first, middle and last frames | 9752, 9798, 9844 |
| 4 | #95 vitt | FIXED: the pill is over Vitt alone (the right man), with a clear gap | 7677, 7711, 7720, 7763 |
| 5 | #100 daly | FIXED: about 5 % clear of his head | 8125, 8139, 8169 |
| 6 | #122 strawn | FIXED: 1990 sits right of her, over the sky | 9906, 9936, 9974 |
| 7 | #137 banned | FIXED: the paper is at chest height and his mouth and chin show | 11115, 11159, 11163, 11211 |
| 8 | #86 london | FIXED: stone fronts, a red phone box, a double-decker and a clock tower. OPPENHEIMER is over the man in front, who faces the camera | 6882, 6920, 6950, 6952, 6960, 7023 |
| 9 | #30 safrica, #31 pipe | FIXED: two miners on the near rim, about a quarter of the frame tall | 2242, 2254, 2296, 2350, 2351 |

## Blocking faults

1. **#16 murf** (f1250-1259, the last 10 frames). As Huddleston walks right, the left MURFREESBORO sign post enters his
   hat brim. By f1259 it runs up behind his face, through the brim and past his nose. This is the logged fault
   "Sign post through a face" (FAULTS Crater r1 #103: "post placed beyond the walk's end, checked on the last frame").
   **Fix:** stop his walk about 0.6 m short of the post, or move the sign 1 m right. Check f1259.
2. **#10 lawyer0** (f736-766, the whole time the pill is up). The "U.S. JUSTICE DEPARTMENT" pill's bottom edge sits about
   1 % above the lawyer's head, so it touches it. This is the logged fault "Name pill ... touching the named man's head"
   (FAULTS Crater r2 #95 #100). **Fix:** use the logged fix. Raise the camera and tilt it down (`pcam`) so his crown sits
   about 30 % down, or slide the pill sideways with `x`. Check f736 and f766.
3. **#26 jeweler** (f1990-2020). The "LITTLE ROCK" pill sits right on the jeweler's head, with no gap at f1990. Review 2
   had a 2 % gap and kept it as a note. It is now touching, which is the same logged fault as 2. **Fix:** as in 2: frame
   him lower (crown about 30 % down) or slide the pill over the wall with `x`.
4. **#42 lotsale** (f3432, the end of the shot; f3391 is nearly touching). The "JANUARY 1909" stamp's bottom edge comes down
   onto the auctioneer's hat. This is the logged fault "Top stamps centred at x 50 % landed on heads and caps" (FAULTS Crater
   r1 #32 #73 #111 #118). **Fix:** measure the auctioneer's crown over the whole stamp (3382-3432). Raise the camera so his
   crown sits 30 %+ down, or slide the stamp left with `x` over the trees.
5. **#61 night19 and #62 fires** (f4822, f4939). These are two shots in a row with nobody readable. In #61 the only person is
   a lantern-man about 3 % of the frame tall. In #62 the only person is one watcher about 8 % tall, a dark shape against
   the glow beside the caption. This breaks FAULTS planning check 2, and is the logged fault Crater r2 #30 #31 ("2 %
   miners, then a cut-away"). **Fix:** in #62, bring the watcher (or two) up big in the near foreground, 20 %+ of the frame,
   face lit by the fire and clear of the caption band, with the burning plants behind. Or do the same in #61.
6. **#90 found32 and #91 justice** (f7333, f7398-7440). These are two shots in a row with nobody readable. #90 is the tray
   alone (the r1 fix took the headless man out and put nobody in). #91 has two men about 7 % tall at the foot of the
   Justice Department steps, under the caption. Same rule as 5. **Fix:** in #90, a Bureau of Mines man stands waist-up
   beside the tray, not behind it, with his hand on its rim. Or in #91, two officials big on the steps in the foreground.
7. **#79 offer** (f6304-6349, settled). The "reported offer" second line of the "OVER $1 MILLION" pill is about 30 px tall at
   1080p and can't be read on a phone. That line is the on-screen attribution that factcheck #37 relies on ("OVER $1
   MILLION | 37 (with the sub 'reported offer')"). Without it, the label states a one-source report as fact. Rules: text
   that must be read and can't be; digest (Sinks: "A pill's second line is at least 58 px"); the r1 fault 20 precedent.
   Review 2 listed it as a note. **Fix:** `subSize: 58` on the `1m` pill, as was done for HILLARY CLINTON / 1993. Check
   that it still clears the hats.
8. **#82 stopped** (f6495-6617, the whole shot). The man at the fence stands against the left fence post. The post rises
   right in front of his face and cap brim, like a pole stuck to his head. He also faces left, away from the CLOSED plant
   that his arm points at behind him. This is the logged fault "a fence post through Huddleston" / "sign post through a
   face" (FAULTS Crater r1 #34, #103). **Fix:** move him 0.8 m right into the gap between the fence sections, clear of
   every post's screen position. Turn him to face the plant (profile toward it, arm out toward it). Check the first and
   last frames.
9. **#88 bureau** (f7116-7214, the whole shot). Two hats, a brown fedora and a pith helmet, stick up over the truck's
   BUREAU OF MINES board. They belong to men standing behind the truck bed, whose faces are hidden by it. This is the logged
   fault "A headless man behind a close-up tray" / "Nobody behind close-up props" (FAULTS Crater r1 #90 #94). **Fix:**
   remove the two men from this shot (`noPeople` for the close-up), or bring them out beside the truck, whole.
10. **#136 toofew** (f10979-11114, the whole shot). A grey leg of the test-plant frame rises straight up out of the left
    worker's yellow hard hat to the TOO FEW stamp, so it reads as a pole on his head. Rules: the digest (Yerkes fix 5:
    "objects behind sitting on heads"); the logged post-through-head fault (FAULTS Crater r1 #103). **Fix:** move the two
    workers 1 m right (or the camera left) so the frame leg falls in the gap between them or beside them. Check the first and
    last frames.

## Notes (not blocking)

- #14 farmer (f1033) and #39 mauney (f3104): the name pill's top-left corner sits right under the chapter tag's
  bottom-right corner, with a few px between them. The two labels read as jammed together. They are outside the
  x 1-21 %, y 5-12 % rectangle, but only just: the tag itself reaches x ~29 %.
- #83 war (f6639): during its 1.25x pop-in, the WORLD WAR 2 stamp's left edge butts against the "6 THE INVESTIGATION" tag.
  It is clear once settled (f6685).
- #131 deeper, #132 rigs, #133 testplant: in #132 the two workers are about 11 % tall, at the drill truck with their legs
  in the caption band. In #133 they are about 6 %. Their faces read only at full size. That is borderline for planning
  check 2 (the cut-away in #131 has nobody).
- #148 badluck and #149 lost2: the watcher in #148 is seen from behind. The two managers in #149 are about 12 % tall. In #150
  (f12150) a digger is cut by the left frame edge, and the diggers shrink to about 5 % by f12220.
- #146 died: a hard black diagonal shadow covers the right third of the headstone. It clips the last N of HUDDLESTON and,
  by f11887, the last 1 of 1941. Carried over from r2.
- #55 closed12, #50 adc, #77 nosave, #82 stopped, #102 secretly: the plant has a blank black band under its eaves (an empty
  sign board), which reads as a dark slot.
- #72 hopeless (f5793): the HOPELESS stamp covers the green ARKANSAS DIAMOND COMPANY wall sign. Its edges and an "A" peek
  out beside the stamp.
- Pill second lines (FARMER, BOOM TOWN, LOCAL LANDOWNER, REYBURN'S GROUP, ENGINEER, SOUTH AFRICA, FATHER AND SON, DE
  BEERS, JUSTICE DEPARTMENT LAWYER, NEW YORK, CANARY YELLOW, FROM COLORADO) are all about 30 px, under the digest's 58 px.
  They only repeat the narration.
- #7 accused, #56 locals, #65 blamed: the pointer's front-facing head draws teeth on its edge (carried over).
- #18 hot: Huddleston is about 3 % tall at the left edge, and nothing shows "a hot day".
- #24 lane: a dark stick (the mule's leg) is cut at the top-right edge.
- #27 newyork, #103 fifth: the walkers are about 8 % tall at the frame's bottom corners. #103: the street-sign post runs
  through the H of FIFTH AVE.
- #28 answer: in the first frame (f2080) a brown block (a fence post end) is cut at the bottom right. The REAL DIAMONDS
  stamp clears the hat by about 3 %.
- #35 sell, #57 crippled, #129 found37, #130 wonder, #136 toofew, #138 twenty: a shed, building or booth is cut by a frame
  edge (no sign text cut).
- #40 layout, #53 debeers, #58 nextdoor, #121 ball: people under 12 % (both neighbours have readable people).
- #42 lotsale: the man second from the right is seen from behind.
- #47 bare: a horse alone for "the land went back to farms".
- #63 machines: the roof flames are cut by the top edge.
- #67 arson: the four watchers are seen from behind, in the caption band.
- #70 crusher, #98 waste: a conveyor beam runs out of frame into the sky.
- #74 dug: the 40 CARATS pill clears his head by about 3 %. #75 unclesam (f5981): the stone's glint sits on his mouth.
- #80 factory, #84 lathe: no diamond tool shows. #81 turned: Ford is not in the shot.
- #101 memo, #124 graded: the DEPARTMENT OF JUSTICE and JEWELER wall signs' frames are cut at the top edge (text whole).
- #102 secretly and #103 fifth act out Daly's points ("how secretly the mine had been shut", the Fifth Avenue sale) with no
  attribution pill. The narration's "He pointed to" carries it, and nothing on screen states sabotage.
- #109 tourists: the child wears the mascot's red cap and blue shirt. The spade stands on its own.
- #115 plow: the tractor's front reads as a black blob.

## Shot table

| # | name | what is seen | verdict |
|---|---|---|---|
| 1 | open | Child with a glinting stone, farmer with a shovel; ARKANSAS | ok |
| 2 | dirt | Glint on the dirt, two small diggers, farmhouse | ok |
| 3 | fee | Two men swap money at PARK ADMISSION, child beside | ok |
| 4 | before | High view of two plants, one tiny man; 60+ YEARS | ok |
| 5 | lost | Two managers with the LOSS ledger at DIAMOND MINING CO. | ok |
| 6 | burned | Night, two plants burning | ok |
| 7 | accused | Three men at the boarded CLOSED plant, one pointing | ok (note) |
| 8 | ford0 | Ford in front of his black car; HENRY FORD | ok |
| 9 | nosell | Three owners at the plant, one holding a paper | ok |
| 10 | lawyer0 | Lawyer holding a memo among files; pill touching his head | FAIL |
| 11 | memo0 | Two DOJ men hold the ARKANSAS folder under the DOJ sign | ok |
| 12 | sub1 | Subscribe card, mascot, two diggers | ok |
| 13 | rough | Huddleston walking; 1905; tag 1 | ok |
| 14 | farmer | Huddleston on his porch; name pill under the tag | ok (note) |
| 15 | buy05 | Huddleston and the seller hold a DEED; 243 ACRES | ok |
| 16 | murf | Huddleston walks to the MURFREESBORO sign; post through his hat and face at the end | FAIL |
| 17 | gold | Huddleston kneeling with a gold pan | ok |
| 18 | hot | Wide field, tiny Huddleston; AUGUST 1906 | ok (note) |
| 19 | crawl | Huddleston on hands and knees | ok |
| 20 | pebble | Crawling; lifts the glinting pebble | ok |
| 21 | later | Huddleston standing, hand at his face | ok |
| 22 | fiery | Waist-up, stone at shoulder; "A FIERY EYE" | ok |
| 23 | mule | Huddleston riding the mule on the road | ok |
| 24 | lane | Glint in the empty lane | ok (note) |
| 25 | advice | Lawyer hands Huddleston a paper; ATTORNEY AT LAW | ok |
| 26 | jeweler | Jeweler at the glass case; LITTLE ROCK pill on his head | FAIL |
| 27 | newyork | City facades, two small walkers; NEW YORK | ok (note) |
| 28 | answer | Man hands Huddleston a letter; REAL DIAMONDS | ok (note) |
| 29 | hailed | Five men cheering at the porch | ok |
| 30 | safrica | Two miners on the rim of the terraced pit; SOUTH AFRICA | ok |
| 31 | pipe | Cut-away of the pipe; VOLCANIC PIPE | ok |
| 32 | ancient | Huddleston kneeling; 100 MILLION YEARS clear | ok |
| 33 | carried | Cut-away, diamonds rising | ok |
| 34 | calling | Three suited men walk up to Huddleston's porch | ok |
| 35 | sell | Deed and money change hands, three men; $36,000 | ok (note) |
| 36 | reyburn | Reyburn with a DEED in the BANK office; name pill | ok |
| 37 | seekers | People and wagons pour down the road | ok |
| 38 | boom | Tent town, people; MURFREESBORO / boom town | ok |
| 39 | mauney | Mauney holding the lot plan; name pill under tag 2 | ok (note) |
| 40 | layout | Staked field, two tiny men | ok (note) |
| 41 | kimb | KIMBERLEY board, store, hotel, two men; KIMBERLEY, ARKANSAS | ok |
| 42 | lotsale | Crowd, auctioneer on a box; JANUARY 1909 lands on his hat | FAIL |
| 43 | firstlot | Huddleston takes a DEED by the LOT 1 stake | ok |
| 44 | hotel | Hotel whole, two men | ok |
| 45 | bank | GENERAL STORE, HOTEL, BANK, two townsmen | ok |
| 46 | walked | Two investors walk away from the hotel | ok |
| 47 | bare | A horse in an empty field | ok (note) |
| 48 | real | Sorter at the SORTING table; tag 3 | ok |
| 49 | profit | Two diggers and a manager at the plant | ok |
| 50 | adc | Plant with the company board, small man; ARKANSAS DIAMOND COMPANY | ok |
| 51 | hired | Two men hold a contract | ok |
| 52 | fuller | Fuller at the plant; JOHN FULLER / engineer | ok |
| 53 | debeers | High view into the pit, three tiny men; DE BEERS | ok (note) |
| 54 | ranout | Two men with the LOSS ledger in the company office | ok |
| 55 | closed12 | CLOSED plant, small man; 1912 | ok (note) |
| 56 | locals | Three locals, one pointing | ok (note) |
| 57 | crippled | Fuller by the machine shed | ok (note) |
| 58 | nextdoor | Rival red plant, two small men | ok (note) |
| 59 | millars | Father and son by their plant; name pill | ok |
| 60 | volcano | Millar with two diggers | ok |
| 61 | night19 | Plant at night, lantern-man about 3 %; JANUARY 1919 right of tag 4 | FAIL (with #62) |
| 62 | fires | Two plants burning, one watcher about 8 % | FAIL (with #61) |
| 63 | machines | Burning machine shed, two watchers | ok (note) |
| 64 | endmill | The Millars before the ruins | ok |
| 65 | blamed | Elder Millar pointing, son beside | ok (note) |
| 66 | noproof | Millar shrugging; NO PROOF | ok |
| 67 | arson | Four watchers from behind; ARSON? | ok (note) |
| 68 | startover | Rebuilt plant with the company sign, two workers | ok |
| 69 | zimmerman | Zimmerman at the plant; name pill | ok |
| 70 | crusher | Hopper and conveyor, two men | ok (note) |
| 71 | fewfound | Sorter at the SORTING table | ok |
| 72 | hopeless | Zimmerman with a paper in the office; HOPELESS | ok (note) |
| 73 | basham | Basham digging; 1924 right of tag 5; WESLEY BASHAM | ok |
| 74 | dug | Basham holding the stone; 40 CARATS | ok (note) |
| 75 | unclesam | Waist-up, stone in both hands; UNCLE SAM | ok (note) |
| 76 | biggest | Four men cheering; BIGGEST IN THE U.S. | ok |
| 77 | nosave | CLOSED plant, one small man | ok |
| 78 | ford | Ford by his car; HENRY FORD | ok |
| 79 | offer | Three men pass a paper; OVER $1 MILLION, "reported offer" unreadable | FAIL |
| 80 | factory | Car assembly line, small workers | ok (note) |
| 81 | turned | Two owners frowning | ok (note) |
| 82 | stopped | Man at the fence, post against his face, pointing behind him at the CLOSED plant; 1932 | FAIL |
| 83 | war | War factory rows; WORLD WAR 2 right of tag 6 | ok (note) |
| 84 | lathe | Worker at a machine with an orange glow | ok (note) |
| 85 | cartel | Two dealers with a tray of diamonds | ok |
| 86 | london | London street (phone box, bus, clock tower); LONDON, then OPPENHEIMER over him | ok |
| 87 | govt | BUREAU OF MINES truck, man at left | ok |
| 88 | bureau | Close on the truck board; two hats poke up behind it; 1943-1944 | FAIL |
| 89 | tons | Two men digging among spoil heaps | ok |
| 90 | found32 | Tray of 32 diamonds, nobody; 32 DIAMONDS | FAIL (with #91) |
| 91 | justice | DOJ building, two men about 7 % | FAIL (with #90) |
| 92 | arkansas | DOJ man holds the ARKANSAS folder under the sign | ok |
| 93 | writer | Writer at a table with a memo; 1942 | ok |
| 94 | files | Writer with the memo; JUSTICE DEPARTMENT FILES / a writer's account at left | ok |
| 95 | vitt | Two men in the office; GEORGE VITT over the right man | ok |
| 96 | destroy | Worker with a box by a burning barrel; VITT'S CLAIM | ok |
| 97 | hidden | Worker kneels and pushes the box under a building; VITT'S CLAIM | ok |
| 98 | waste | Grey waste heap, small man; VITT'S CLAIM | ok (note) |
| 99 | rich | Man kneeling by the heap, glints; VITT'S CLAIM | ok |
| 100 | daly | Daly in the office; THOMAS DALY clear | ok |
| 101 | memo | Daly holds MEMORANDUM under the DOJ sign | ok (note) |
| 102 | secretly | Shut plant at night, man with a lantern at the fence | ok (note) |
| 103 | fifth | FIFTH AVE street, two walkers; FIFTH AVENUE | ok (note) |
| 104 | shewrites | Writer at the table with a paper | ok |
| 105 | neverone | DOJ man walks off, glum | ok |
| 106 | proven | Writer, arms crossed; NEVER PROVEN | ok |
| 107 | sub2 | Subscribe card, mascot walking, digger | ok |
| 108 | afterwar | Owner waving at a new booth; tag 7 | ok |
| 109 | tourists | Tourist pays at the booth, family, spade | ok (note) |
| 110 | bought72 | Official holding a DEED; 1972 | ok |
| 111 | price | Two officials hold the $750,000 check | ok |
| 112 | park | Ranger by the CRATER OF DIAMONDS STATE PARK sign | ok |
| 113 | rule | Ranger hands a child a ticket at PARK ADMISSION | ok |
| 114 | yours | Child close, grinning; YOURS TO KEEP | ok |
| 115 | plow | Tractor plowing | ok (note) |
| 116 | rain | Rain on the field, puddles | ok |
| 117 | surface | Glint by a puddle, visitor far off | ok |
| 118 | v77 | Kneeling visitor holding a stone; 1977 at right | ok |
| 119 | canary | Waist-up, stone at shoulder; 4.25 CARATS / canary yellow | ok |
| 120 | ring | Hillary with the ring box, two guests whole; HILLARY CLINTON / 1993 | ok |
| 121 | ball | Wide ballroom, small dancers; INAUGURAL BALL | ok (note) |
| 122 | strawn | Strawn digging; 1990 at right | ok |
| 123 | found90 | Strawn smiling, stone at her face; name pill | ok |
| 124 | graded | Jeweler behind the counter, JEWELER sign | ok (note) |
| 125 | oskarson | Oskarson walking among puddles; 2015, then name pill | ok |
| 126 | mud | Oskarson picks a stone from the muddy puddle | ok |
| 127 | carat852 | Waist-up, stone held up; 8.52 CARATS | ok |
| 128 | esperanza | Oskarson smiling with the stone; ESPERANZA | ok |
| 129 | found37 | High wide field, many small diggers; 37,000+ | ok (note) |
| 130 | wonder | Two company men by a shed; tag 8 | ok (note) |
| 131 | deeper | Cut-away of the pipe | ok (note) |
| 132 | rigs | Drill rig on a truck, two workers about 11 %; 1990s | ok (note) |
| 133 | testplant | Test plant with tanks, two tiny workers | ok (note) |
| 134 | cores | Geologist holding a core tray | ok |
| 135 | holes | Cut-away pipe with drill holes | ok |
| 136 | toofew | Two workers hold a LOSS ledger; plant leg rises out of the left hard hat; TOO FEW | FAIL |
| 137 | banned | Three officials at a table, paper at the chest; BANNED | ok |
| 138 | twenty | Park sign, small visitors; 20 YEARS | ok (note) |
| 139 | lawmakers | Three lawmakers on the capitol steps; PERMANENT; END tag | ok |
| 140 | stories | Three locals gossiping, one laughing | ok |
| 141 | records | Historian with a DEED in the PIKE COUNTY office | ok |
| 142 | land | Huddleston and a man hold a DEED | ok |
| 143 | car | Huddleston and wife by a car in a bigger town | ok |
| 144 | depression | Huddleston alone on cracked dry ground | ok |
| 145 | gaveup | Huddleston hands a DEED to a clerk at PIKE COUNTY | ok |
| 146 | died | Mourner at the HUDDLESTON 1941 headstone; 1941 | ok (note) |
| 147 | buried | Wide cemetery, mourner at the grave; 3 MILES FROM THE FIELD | ok |
| 148 | badluck | Night ruins, watcher from behind | ok (note) |
| 149 | lost2 | Two managers at the plant, spoil heaps | ok (note) |
| 150 | shovel | Field of diggers, rising camera (f12150, f12220), then the end card | ok (note) |
