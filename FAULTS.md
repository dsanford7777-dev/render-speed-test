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
| Movies (AIRunsEverything) review | The "ordinary people" extras looked like the Claude and GPT characters | New neutral extras (`folk:1` to `folk:3` in `endcrime/looks.ts`). Never use a judge's look for an extra |
| Movies review | Joke ads were on screen behind the lines about Xinjiang | `quiet` turns the ads off for the whole passage. Check every background sign against the most serious line spoken over it |
| Movies labels | A news date label said "FIRST HOME ROBOTS DELIVERED"; the source only supports the company's own first delivery | "1X STARTS HOME / ROBOT DELIVERY". Check every on-screen label against its source, not just the spoken lines |
| Movies render 1 | The label "10 OUT OF 12" sat on the caption saying the same words, and the framing check stopped the render | Label moved to the top. Run the framing check on labels that share words with the caption before a render |
