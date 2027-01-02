PASS

## Blockers

1. **Shots 119 and 120 (v4, v4B): the picture contradicts the line.** Gemini picks Claude's house because it "avoids dropping the storm shelter", but the orange house on screen has no shelter, from 60% through to the end of both shots. This is Claude's own final house (24 x 20, no shelter), not the one it put up for the vote (20 x 20, wood stove, shelter: `combined/proposals/claude-haiku-5-5` in summary.json).
   Fix: in both shots pass `H("claude", { shelter: true })` instead of `"claude"`, so the green shelter with the yellow door stands beside the orange house. Check it is whole and not behind the ballot box (119) or Claude (120); move the camera or flip `dir` if it is. In 120 it must be clearly in view, since it is the subject of the quote. Better still, use the 20 x 20 house shape with orange trim, because shot 111 has just said Claude's proposal is 400 square feet.
2. **Shot 90 (l2): the board does not show the fault the line names, and a label is unreadable.** The line is "It couldn't draw a floor plan where the rooms fit." The bath is painted over the kitchen, so the board looks like four rooms sitting neatly inside the outline. KITCHEN is squeezed into a sliver: cut to "KIT" at the start of the shot, a tiny smudge once the red comes on.
   Fix, in `plan()` in paint.ts for the red state: keep the kitchen and the bath in their own colours, paint only the shared area red (x 14 to 20 ft, y 12 to 19 ft) with OVERLAP on it, and put KITCHEN and BATH above the plan, each with a bracket as wide as its room (10 ft and 6 ft), so the brackets visibly overlap. Make the plan larger on the board. Drop the clipped KIT label in the first state too.

## Style notes

1. Shot 6 "A septic tank": shows the contractor's rooms with the roof off and no tank. Cheapest fix: hold shot 5's lot, or put a simple tank or dug pit on the grass. It lasts 1.3 seconds.
2. Shot 126 "a machine that brings in fresh air": only the big stove is shown, and the heat pump is tiny. Add a wall vent box, or the labels HEAT PUMP / WOOD STOVE / FRESH AIR as each is said.
3. Shot 98 "New water heaters. Paint.": only the big heat pump is shown. A water heater tank beside it would cover the line.
4. Shot 14: the $23,000 total is not on the board, only in the caption. Add a last line or stamp, $23,000, when it is said.
5. Shots 146, 43 and 54: the stamp covers part of the rooms being shown (146 hides the back rooms, 43 hides GPT's kitchen). Lower the house in frame or move the stamp to the side.
6. Shot 137: the MOORE, MAY 20, 2013 stamp sits over the made-up agreed house with Mark and Dana beside it. Taking the house and the Bennetts out would make it read as the real event.
7. Shots 84 and 128: the score bars start at 40, not 0, so gaps look bigger than they are just before "look how close that is". The printed numbers are right.
8. Shot 35: seven rows of small text; the channel rule is 4 or 5. Make COST, UPKEEP and LASTS larger, and merge or drop the smallest rows.
9. Shots 30, 31, 32, 33, 36, 39 and 143: menu signs are cut at the frame edge, and GPT and Claude cover part of CONTAINER in 33. Re-aim so signs are whole or out.
10. Shot 39 "or a shipping container": the container is out of frame when named. Start or end the move one stall to the left.
11. Shot 8: HALL and BATH on the plan board are too small for a phone. A larger plan would fix it.
12. Shot 91: the DISQUALIFIED stamp repeats the caption word for word. "4 TRIES" or no stamp would do.

## Recheck

The findings above are the first review, which was FAIL. This is the one recheck: the two blockers, plus anything newly
broken in the redrawn shots. It was done from stills, not from moving video.

1. **Shots 119 and 120: fixed.** Both now show Claude's vote proposal from run 1 (20 x 20, raised, wood stove, storm
   shelter, one north and three south windows), matching `combined/proposals/claude-haiku-5-5`. The green shelter with the
   yellow door is whole and clear of the ballot box in 119 (frames 14433, 14480). In 120 (frame 14561) it is clear of
   Claude and in view as "avoids dropping" is said.
2. **Shot 90: fixed.** KITCHEN and BATH sit above the plan in readable type, with brackets that visibly overlap. The
   shared floor turns red by "where the rooms" (frame 11240). No clipped KIT label is left. There is no OVERLAP word,
   but the brackets and the red show the fault without it. The board shows only the back strip of the plan.

**Newly broken: nothing found** in the stills of shots 6, 39, 43, 45, 54, 84, 90, 98, 119, 120, 128 and 146.
The scores shown on 84 and 128 are unchanged, and their bars now start at 0.

No blocker is open. Style notes not covered by these stills were not rechecked and do not affect the verdict.
