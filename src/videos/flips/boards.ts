// The decommitments episode's boards: a flip (the school he left, the school he signed with), 12 answers as 12 boxes, the
// overall top five, and pages of big lines. Every number is in experiments/runs/flips-1 or the sheet
// (experiments/cfp/flips-12); claims.md says which. A school is its plain name on its colour, never a logo.
import { ctex } from "../bridge/paint";
import { fitText } from "../sacagawea/dpaint";
import { teamKit } from "../shared/teams";
import { page, aiPage, NAVY } from "../mascotfb/boards";
import { asBoard } from "../mascotfb/bracket";
import type { Board } from "../mascotfb/paint";

const SANS = "'DejaVu Sans', 'Liberation Sans', Arial, sans-serif", INK = "#16121a";
type G = CanvasRenderingContext2D;
/** Georgia's black (its other colour), so it never reads as Alabama's red on the same board. Jackson State is not in teams.ts: its colour from shared/sources/espn-team-colours.csv */
const kitOf = (name: string) => (name === "Jackson State" ? { col: "#123297", fg: "#ffffff" } : name === "Georgia" ? { col: "#16121a", fg: "#ffffff" } : teamKit(name));
const bar = (g: G, name: string, y: number, h: number, small: string) => { const t = kitOf(name);
  g.fillStyle = t.col; g.fillRect(16, y, 848, h); fitText(g, small, 440, y + 62, 56, 780, t.fg, SANS, "700"); fitText(g, name.toUpperCase(), 440, y + h / 2 + 34, 132, 780, t.fg, SANS, "900"); };
/** a flip: who, the school he left on top, the school he signed with under it (`on` = the second half is shown) */
export const flip = (who: string, old: string, now: string, on = true, labels: [string, string] = ["COMMITTED TO", "SIGNED WITH"]): Board => ({ key: `fl${who}${old}${now}${on}${labels[0]}`,
  tex: () => ctex(`flFlip_${who}_${old}_${now}_${on}_${labels[0]}`, 880, 1100, (g) => {
    g.fillStyle = "#fdf6e0"; g.fillRect(0, 0, 880, 1100); g.fillStyle = INK; g.fillRect(0, 0, 880, 140); fitText(g, who, 440, 74, 88, 810, "#ffffff", SANS, "900");
    bar(g, old, 160, 380, labels[0]);
    g.fillStyle = "#d2262a"; g.beginPath(); g.moveTo(340, 555); g.lineTo(540, 555); g.lineTo(440, 645); g.closePath(); g.fill();
    if (on) bar(g, now, 660, 420, labels[1]); else { g.strokeStyle = INK; g.lineWidth = 8; g.setLineDash([28, 20]); g.strokeRect(24, 668, 832, 404); g.setLineDash([]); }
  }) });
/** 12 answers as 12 boxes, `n` of them filled */
export const twelve = (title: string, what: string, n: number, col: string, foot = ""): Board => ({ key: `tw${title}${what}${n}${foot}`,
  tex: () => ctex(`flTwelve_${title}_${what}_${n}_${foot}`, 880, 1100, (g) => {
    g.fillStyle = "#fdf6e0"; g.fillRect(0, 0, 880, 1100); g.fillStyle = col; g.fillRect(0, 0, 880, 140); fitText(g, title, 440, 74, 84, 810, "#ffffff", SANS, "900");
    g.fillStyle = "#ffd84a"; g.fillRect(16, 160, 848, 330); fitText(g, `${n} OF 12`, 440, 275, 180, 800, INK, SANS, "900"); fitText(g, what, 440, 425, 72, 800, INK, SANS, "700");
    for (let i = 0; i < 12; i++) { const x = 60 + (i % 4) * 195, y = 525 + Math.floor(i / 4) * (foot ? 145 : 180), h = foot ? 122 : 155;
      g.fillStyle = i < n ? col : "#fffdf4"; g.fillRect(x, y, 175, h); g.strokeStyle = INK; g.lineWidth = 7; g.strokeRect(x, y, 175, h); }
    if (foot) fitText(g, foot, 440, 1025, 72, 800, INK, SANS, "900");
  }) });
const P = (...a: Parameters<typeof page>) => asBoard(page(...a));
const upTo = (ls: string[], n: number) => ls.map((l, i) => (i < n ? l : ""));
export const BAMA = "#9e1b32", UGA = "#ba0c2f", FSU = "#782f40", TRO = "#990000", MIA = "#005030", ORE = "#00693a";

const FIVE = ["1 SMITH", "2 YOUNG", "3 HENRY", "4 HUNTER", "5 BRIDGEWATER"];
export const TOP = (n: number) => P("top" + n, "HURT THE MOST", upTo(FIVE, n), [n - 1], NAVY);
export const HOW = (n: number) => P("how" + n, "WHAT THEY SAW", upTo(["HIS COLLEGE", "CAREER", "OLD SCHOOL'S", "SEASONS"], n), n > 2 ? [2, 3] : [0, 1], NAVY);
export const TRIES = P("tries", "EACH AI", ["RANKS A TOP 5", "3 TIMES", "12 LISTS", "IN ALL"], [1], NAVY);
export const UNDO1 = P("undo1", "THE TWIST", ["UNDO", "ONE FLIP"], [0, 1], "#a3123a");
export const FINAL = P("final", "TITLE GAME, OT", ["ALABAMA 26", "GEORGIA 23"], [0], BAMA);
export const USCB = (n: number) => P("usc" + n, "2021 SEASON", upTo(["YOUNG WINS", "THE HEISMAN", "USC GOES", "4-8"], n), n > 2 ? [2, 3] : [0, 1], TRO);
export const HENB = (n: number) => P("hen" + n, "HENRY, 2015", upTo(["HEISMAN", "NATIONAL TITLE", "BEAT GEORGIA", "38-10"], n), n > 2 ? [2, 3] : [0, 1], BAMA);
export const TEDDY = (n: number) => P("ted" + n, "BRIDGEWATER", upTo(["447 YARDS", "LOUISVILLE 36", "MIAMI 9"], n), n > 1 ? [1, 2] : [0], MIA);
export const GEMH = asBoard(aiPage("gemini", "flh", "ON MIAMI", ["\"HUMILIATED", "THEM\""], [], true));
export const OREB = P("ore", "OREGON, 2011-13", ["12-2", "12-1", "11-2", "35-5 IN ALL"], [3], ORE);
export const GPTQ = asBoard(aiPage("gpt", "flo", "ON OREGON", ["\"LESS", "DAMAGING\""], [], true));
export const OPIN = P("opin", "THE UNDO", ["AN OPINION,", "NOT A", "SIMULATION"], [0], NAVY);
export const GEMQ = asBoard(aiPage("gemini", "flq", "ON SMITH", ["\"KEEPING HIM", "IN ATHENS", "FLIPS THAT", "TITLE...\""], [], true));
export const FSUB = (n: number) => P("fsu" + n, "FLORIDA STATE", upTo(["2023: 13-0", "BEFORE ITS BOWL", "LEFT OUT OF", "THE PLAYOFF"], n), n > 2 ? [2, 3] : [0, 1], FSU);
export const UNDOS = (n: number) => P("undos" + n, "WHO GOES BACK", upTo(["SMITH: 9", "HUNTER: 2", "HENRY: 1", "NO TITLE: 0"], n), [n - 1], NAVY);
