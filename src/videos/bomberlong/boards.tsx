// The Bomber Mountain long-form's 2D boards: the house factories (say / num / checks). Every number on a board is in the
// narration at that moment; what is a guess or a story is labelled so.
// Board rules (checklist): nothing cut by the frame edge (80 px margin), rows under ~30 characters at size 76-84,
// content above the captions (y < 800); boards that follow a subscribe ask keep left of x ~1400.
import React from "react";
import { C, G, Paper, At, T, pop } from "../pigwarlong/kit";
import { Mv } from "../hertzlong/boards";
import { say, num, checks } from "../frozenlong/boards";

const RED = C.red, INK = C.ink, GREEN = "#2f9a57", GOLD = "#c98a20";
type Cue = number | [number, string];
const at = (cue: Cue | undefined, c: G["c"], lead = 2) => cue === undefined ? 0 : typeof cue === "number" ? cue : Math.max(0, c(cue[0], cue[1]) - lead);

export const BOARDS: Record<string, React.FC<G>> = {
  // ---------------- cold open ----------------
  twoyears: num("2 years", "nobody could find it", { col: RED, m: 4, size: 260 }),
  // ---------------- 1 a brand-new plane ----------------
  built: checks([{ s: "Built in California" }, { s: "Changes in Texas", cue: [4, "texas"] }, { s: "Then Pendleton, Oregon", cue: [4, "pendleton"] }], { top: "A brand-new B-17", topCol: INK, size: 80 }),
  n30: num("30", "bombers in the group", { col: GOLD, m: 4, size: 300, sub: "they took the last slot", subCue: [6, "after"] }),
  // ---------------- 2 ten men ----------------
  pilotcard: checks([{ s: "Billy Ronaghan, 24" }, { s: "New York City cop", cue: [7, "cop"] }, { s: "Owned his own plane", cue: [7, "owned"] }], { top: "The pilot", topCol: INK, size: 80 }),
  ages: say([{ s: "10 men", size: 170, col: RED }, { s: "most of them 21 or 22", cue: [10, "most"], size: 96 }], { m: 2 }),
  // ---------------- 3 the last call ----------------
  plan: checks([{ s: "9 p.m.: take off" }, { s: "4 hours, straight east", cue: [11, "4"] }, { s: "15,000 feet", cue: [11, "15"] }], { top: "The plan", topCol: INK, size: 80 }),
  onlyone: say([{ s: "2 bombers", size: 150, col: INK }, { s: "1 reached Nebraska", cue: [12, "only"], size: 130, col: RED }], { m: 2 }),
  // ---------------- 4 the search ----------------
  aweek: num("1 week", "of searching", { col: RED, m: 4, size: 260, sub: "June 29 to July 5, 1943", subCue: 0 }),
  ranges3: checks([{ s: "The Wind River Range" }, { s: "The Absaroka Range", cue: [19, "absaroka"] }, { s: "The Bighorns", cue: [19, "bighorns"] }], { top: "Summer 1944", topCol: INK, size: 80 }),
  // ---------------- 5 hiding in plain sight ----------------
  wingspan: num("100+ ft", "of wingspan", { col: INK, m: 4, size: 260, sub: "and still nobody saw it", subCue: 0 }),
  offroute: num("100+ miles", "off its route", { col: RED, m: 4, size: 230, sub: "far north of the last call", subCue: [23, "north"] }),
  // ---------------- 7 bringing them home ----------------
  teams: checks([{ s: "Rapid City air base" }, { s: "Air Force HQ, Colorado", cue: [30, "colorado"] }], { top: "The next day", topCol: INK, size: 84 }),
  // ---------------- 8 what happened? ----------------
  nocause: say([{ s: "Official cause:", size: 110 }, { s: "UNKNOWN", cue: [35, "never"], size: 200, col: RED }], { dark: true, m: 4 }),
  feet: num("50-100 ft", "more, and he might have cleared it", { col: GOLD, m: 4, size: 240, sub: "the investigators' estimate", subCue: 0 }),
  why: checks([{ s: "The weather?" }, { s: "A bad compass?", cue: [39, "bad"] }, { s: "Flying too low?", cue: [39, "flying"] }], { top: "Nobody knows", topCol: RED, size: 84 }),
  myths: checks([{ s: "A lone survivor", mark: "x", strike: true }, { s: "Gold bars on board", cue: [40, "gold"], mark: "x", strike: true }], { top: "Stories people tell", topCol: INK, size: 84, stamp: { s: "NOT TRUE", cue: [40, "aren't"], col: RED } }),
  // ---------------- 9 Bomber Mountain ----------------
  named: say([{ s: "BOMBER MOUNTAIN", size: 136, col: RED }, { s: "named Aug. 22, 1946", size: 96, col: GREEN }], { m: 2 }),
  // kept left of x ~1400: the subscribe card and mascot may still be on the right
  endq: ({ t, d, c }) => (
    <Paper tone="#141a2a"><Mv t={t} d={d} m={4}>
      <At x={960} y={340} s={pop(t, 0)}><T size={72} col="#fff">What sent them</T></At>
      <At x={960} y={480} s={pop(t, at([47, "100"], c))}><T size={120} col="#ffb347">100+ miles</T></At>
      <At x={960} y={620} s={pop(t, at([47, "course"], c))}><T size={110} col="#ffb347">off course?</T></At>
    </Mv></Paper>
  ),
};
void GREEN; void GOLD;
