// The Mobile Bay long-form's 2D boards: the house factories (say / num / checks). Every number on a board is in the
// narration at that moment; what witnesses remembered later is labelled so.
// Board rules (checklist): nothing cut by the frame edge (80 px margin), rows under ~30 characters at size 76-84,
// content above the captions (y < 800); boards that follow a subscribe ask keep left of x ~1400.
import React from "react";
import { C, G, Paper, At, T, pop } from "../pigwarlong/kit";
import { Mv } from "../hertzlong/boards";
import { say, num, checks } from "../frozenlong/boards";

const RED = C.red, INK = C.ink, GOLD = "#c98a20", NAVY = "#26314e";
type Cue = number | [number, string];
const at = (cue: Cue | undefined, c: G["c"], lead = 2) => cue === undefined ? 0 : typeof cue === "number" ? cue : Math.max(0, c(cue[0], cue[1]) - lead);

export const BOARDS: Record<string, React.FC<G>> = {
  // ---------------- cold open ----------------
  title: say([{ s: "“DAMN THE", size: 150, col: INK }, { s: "TORPEDOES!”", size: 150, col: RED }, { s: "in print 14 years later", cue: [2, "nobody"], size: 84 }], { m: 4 }),
  // ---------------- 1 the last big port ----------------
  lastport: say([{ s: "MOBILE, ALABAMA", size: 150, col: NAVY }, { s: "the most important Gulf port left", cue: [4, "most"], size: 76 }], { m: 2 }),
  runners: checks([{ s: "Cotton going out" }, { s: "Supplies coming in", cue: [5, "supplies"] }], { top: "Blockade runners", topCol: INK, size: 84 }),
  age63: num("63", "years old", { col: NAVY, m: 4, size: 320, sub: "in the navy since he was 9", subCue: [6, "navy"] }),
  // ---------------- 2 the gate ----------------
  torpedo: checks([{ s: "A tin cone or a tarred keg" }, { s: "Packed with gunpowder", cue: [9, "packed"] }, { s: "Goes off when a hull bumps it", cue: [9, "waiting"] }], { top: "In 1864, a torpedo = a mine", topCol: RED, size: 76 }),
  // ---------------- 3 the plan ----------------
  eighteen: num("18", "ships", { col: NAVY, m: 4, size: 330 }),
  // ---------------- 4 the Tecumseh ----------------
  afteryou: say([{ s: "“After you, pilot.”", cue: [17, "after"], size: 150, col: NAVY }, { s: "Commander Tunis Craven, USS Tecumseh", cue: [17, "pilot."], size: 60 }], { m: 0, top: "The pilot's story" }),
  lost: checks([{ s: "The pilot got out", mark: "check" }, { s: "Commander Craven did not", cue: [18, "craven"], mark: "x" }, { s: "90+ of about 114 men lost", cue: [18, "more"], mark: "x" }], { top: "USS Tecumseh", topCol: INK, size: 84 }),
  // ---------------- 5 the stop ----------------
  choices: checks([{ s: "Back out, and lose the battle", mark: "x" }, { s: "Go across the torpedoes", cue: [21, "or"], mark: "check" }], { top: "Two choices", topCol: INK, size: 80 }),
  // ---------------- 6 into the minefield ----------------
  gamble: say([{ s: "A GAMBLE", size: 190, col: INK }, { s: "It paid off", cue: [24, "paid"], size: 130, col: "#2f9a57" }], { m: 4 }),
  // ---------------- 7 the ironclad ----------------
  damage: checks([{ s: "Rammed 3 times" }, { s: "Smokestack shot away", cue: 6 }, { s: "Steering chains cut", cue: [26, "steering"] }], { top: "CSS Tennessee", topCol: INK, size: 84 }),
  // ---------------- 8 what he really said ----------------
  q1: say([{ s: "So where does", size: 90 }, { s: "“DAMN THE TORPEDOES”", size: 120, col: RED }, { s: "come in?", size: 90 }], { m: 2 }),
  fourbells: say([{ s: "Bells = signals to the engine room", size: 84, col: INK }, { s: "4 BELLS = FULL SPEED", cue: [29, "four"], size: 150, col: NAVY }], { m: 2 }),
  letters: say([{ s: "Officers' letters after the battle:", size: 70 }, { s: "NO MENTION", cue: [30, "didn't"], size: 190, col: RED }], { m: 2 }),
  died1870: num("1870", "Farragut dies", { col: INK, m: 4, size: 320 }),
  versions: checks([{ s: "“Damn the torpedoes, go on!”", cue: [32, "damn"] }, { s: "“Go ahead!”", cue: [32, "another"] }], { top: "What witnesses remembered, later", topCol: INK, size: 76 }),
  bellsquote: say([{ s: "“Four bells, eight bells,", cue: [33, "eight"], size: 104, col: NAVY }, { s: "sixteen bells...", cue: [33, "sixteen"], size: 104, col: NAVY }, { s: "I don't care how many", cue: [33, "don't"], size: 104, col: RED }, { s: "bells you ring!”", cue: [33, "many"], size: 104, col: RED }], { m: 0, top: "What the chief engineer remembered" }),
  // ---------------- 9 why it stuck ----------------
  tidy: say([{ s: "The tidy version", size: 130, col: INK }, { s: "came together years afterward", cue: [35, "came"], size: 84, col: RED }], { m: 2 }),
  sure: checks([{ s: "He was 63", cue: [38, "63."] }, { s: "He was tied to the rigging", cue: [38, "tied"] }, { s: "He led the way through the mines", cue: [38, "took"] }], { top: "What we know for sure", topCol: "#2f9a57", size: 76 }),
  // kept left of x ~1400: the subscribe card and mascot may still be on the right
  endq: ({ t, d, c }) => (
    <Paper tone="#141a2a"><Mv t={t} d={d} m={4}>
      <At x={900} y={340} s={pop(t, 0)}><T size={80} col="#fff">Does it matter if he said it...</T></At>
      <At x={900} y={520} s={pop(t, at([40, "if"], c))}><T size={130} col="#ffb347">if he did it?</T></At>
    </Mv></Paper>
  ),
};
void GOLD;
