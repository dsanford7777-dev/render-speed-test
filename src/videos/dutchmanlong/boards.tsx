// The Lost Dutchman long-form's 2D boards: the house factories (say / num / checks). Every number on a board is in the
// narration at that moment; what is legend or a theory is labelled so.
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
  title: say([{ s: "THE LOST", size: 150, col: INK }, { s: "DUTCHMAN MINE", size: 150, col: GOLD }, { s: "100+ years of searching", cue: [1, "100"], size: 80 }], { m: 4 }),
  // ---------------- 1 the Dutchman ----------------
  papers: checks([{ s: "Naturalization papers" }, { s: "Census records", cue: [4, "census"] }, { s: "Grain receipts", cue: [4, "grain"] }], { top: "Jacob Waltz was real", topCol: INK, size: 80 }),
  deutsch: say([{ s: "\"Dutchman\"", size: 150, col: INK }, { s: "from DEUTSCH = German", cue: [5, "deutsch"], size: 110, col: RED }], { m: 2 }),
  // ---------------- 2 the flood ----------------
  flood1891: num("1891", "the biggest Salt River flood on record", { col: RED, m: 4, size: 300, sub: "Waltz was around 80", subCue: [8, "around"] }),
  juliacard: checks([{ s: "Born in Louisiana" }, { s: "German parents", cue: [9, "german"] }, { s: "Spoke his language", cue: [9, "spoke"] }], { top: "Julia Thomas", topCol: INK, size: 80 }),
  // ---------------- 3 the box under the bed ----------------
  lbs: num("48 lbs", "of gold ore under his bed", { col: GOLD, m: 4, size: 280, sub: "by the accounts of people who were there", subCue: [11, "accounts"] }),
  // ---------------- 5 the newspaper ----------------
  tied: checks([{ s: "Jacob Waltz" }, { s: "A Peralta family mine", cue: [19, "peralta"] }, { s: "Weaver's Needle", cue: [19, "weaver's"] }], { top: "Bicknell tied together", topCol: INK, size: 80 }),
  california: say([{ s: "The real Peralta mine:", size: 100 }, { s: "CALIFORNIA", cue: [20, "california"], size: 190, col: RED }], { m: 4 }),
  addons: checks([{ s: "Massacres", mark: "x" }, { s: "Curses", cue: [21, "curses"], mark: "x" }, { s: "Maps carved in stone", cue: [21, "maps"], mark: "x" }], { top: "Added over the years", topCol: INK, size: 84, stamp: { s: "LEGEND", cue: [21, "maps"], col: RED } }),
  // ---------------- 6 the man with the map ----------------
  unsolved: say([{ s: "Shot?", size: 150, col: INK }, { s: "NEVER SOLVED", cue: [25, "never"], size: 170, col: RED }], { dark: true, m: 4 }),
  // ---------------- 7 the wrong rock ----------------
  wrongplace: checks([{ s: "A little loose gold in the washes", mark: "check" }, { s: "A hidden bonanza up top", cue: [29, "bonanza"], mark: "x", strike: true }], { top: "What geologists say", topCol: INK, size: 72 }),
  // ---------------- 8 gold at the bottom ----------------
  dates: checks([{ s: "Nov 1892: first gold claim" }, { s: "Apr 1893: the Mammoth Mine", cue: [31, "april"] }], { top: "At the foot of the mountain", topCol: INK, size: 80 }),
  threem: num("$3,000,000+", "in gold", { col: GOLD, m: 4, size: 230, sub: "in about 4 years", subCue: 0 }),
  // ---------------- 9 where did his gold come from? ----------------
  theories: checks([{ s: "He found it at the foot first?", mark: "check" }, { s: "He bought stolen ore?", cue: [35, "others"], mark: "check" }], { top: "Theories, not proof", topCol: RED, size: 74 }),
  vulture: say([{ s: "From the Vulture Mine?", size: 110 }, { s: "NO, said the assayer", cue: [36, "said"], size: 130, col: RED }], { m: 2 }),
  // kept left of x ~1400: the subscribe card and mascot may still be on the right
  endq: ({ t, d, c }) => (
    <Paper tone="#141a2a"><Mv t={t} d={d} m={4}>
      <At x={900} y={340} s={pop(t, 0)}><T size={80} col="#fff">A secret mine...</T></At>
      <At x={900} y={520} s={pop(t, at([40, "just"], c))}><T size={120} col="#ffb347">or just a secret?</T></At>
    </Mv></Paper>
  ),
};
void GREEN;
