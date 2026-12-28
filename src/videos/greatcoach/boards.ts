// The greatest-coach boards: how much the school was winning before a coach and with him (two bars), lists of places, and
// pages of big lines. Every number is in experiments/runs/greatcoach-1 or the sheet (experiments/cfp/coaches-16); claims.md says which.
import { ctex } from "../bridge/paint";
import { fitText } from "../sacagawea/dpaint";
import { page, aiPage, NAVY } from "../mascotfb/boards";
import { asBoard, TOWN, Town } from "../mascotfb/bracket";
import type { Board } from "../mascotfb/paint";
import { teamKit } from "../shared/teams";

const SANS = "'DejaVu Sans', 'Liberation Sans', Arial, sans-serif", INK = "#16121a";
const T = (g: CanvasRenderingContext2D, s: string, x: number, y: number, px: number, maxW: number, col: string, w = "900") => fitText(g, s, x, y, px, maxW, col, SANS, w);
const paper = (g: CanvasRenderingContext2D, title: string, col: string, fg = "#ffffff") => { g.fillStyle = "#fdf6e0"; g.fillRect(0, 0, 880, 1100); g.fillStyle = col; g.fillRect(0, 0, 880, 150); T(g, title, 440, 80, 84, 810, fg); };
/** the school's winning percentage in the ten seasons before him (grey) and with him (the school's color); `n`: bars shown so far */
export const bars = (key: string, title: string, team: string, before: number, him: number, n: number, sub = "WITH HIM"): Board => ({ key: "gcb" + key + n,
  tex: () => ctex("gcBars_" + key + n, 880, 1100, (g) => { const t = teamKit(team); paper(g, title, t.col, t.fg);
    const base = 930, full = 640, bar = (x: number, v: number, col: string, on: boolean, label: string) => {
      g.fillStyle = "#e9dfc4"; g.fillRect(x, base - full, 300, full);
      if (on) { const h = (full * v) / 100; g.fillStyle = col; g.fillRect(x, base - h, 300, h); T(g, v + "%", x + 150, base - h - 62, 124, 300, INK); }
      T(g, label, x + 150, base + 66, 58, 370, INK); };
    bar(95, before, "#8d8678", n >= 1, "BEFORE HIM"); bar(485, him, t.col, n >= 2, sub);
    g.fillStyle = INK; g.fillRect(50, base, 780, 10); }) });
/** rows of [label, value], the label on its own color; `n`: rows filled so far (the rest are left empty), `hi`: rows on yellow */
export const rows = (key: string, title: string, rs: [string, string, string][], n = rs.length, hi: number[] = [], col = INK): Board => ({ key: "gcr" + key + n + hi.join("."),
  tex: () => ctex("gcRows_" + key + n + "_" + hi.join("."), 880, 1100, (g) => { paper(g, title, col);
    const dy = 910 / rs.length, h = Math.min(200, dy - 24);
    rs.forEach(([l, v, c], i) => { const y = 170 + i * dy + (dy - h) / 2;
      g.fillStyle = hi.includes(i) && i < n ? "#ffd84a" : "#fffdf4"; g.fillRect(24, y, 832, h);
      g.fillStyle = c; g.fillRect(24, y, 440, h); T(g, l, 244, y + h / 2 + 4, 84, 400, "#ffffff");
      if (i < n) T(g, v, 662, y + h / 2 + 4, 112, 360, INK); }); }) });
const P = (...a: Parameters<typeof page>) => asBoard(page(...a));
const upTo = (ls: string[], n: number) => ls.map((l, i) => (i < n ? l : ""));
const RED = "#8a2430", AI: Town[] = ["claude", "gpt", "grok", "gemini"];
/** the same place on all four lists (first try, with the added number) */
const all4 = (key: string, title: string, place: string) => rows(key, title, AI.map((t) => [TOWN[t].name, place, TOWN[t].col] as [string, string, string]), 4, [], NAVY);

export const SHEET = (n: number) => P("gsheet" + n, "THE SHEET", upTo(["16 COACHES", "RECORDS", "NATIONAL", "TITLES"], n), n > 2 ? [2, 3] : [1], NAVY);
export const NEWNUM = P("gnew", "ONE NEW NUMBER", ["WHAT HE", "INHERITED"], [1], RED);
export const TEN = P("gten", "BEFORE HE CAME", ["HOW MUCH", "HIS SCHOOL WON", "IN THE", "10 SEASONS", "BEFORE HIM"], [3], RED);
export const SAB = (n: number) => bars("sab", "SABAN, ALABAMA", "Alabama", 55, 88, n);
export const SAB1 = all4("sab1", "SABAN", "1ST");
export const BRY = (n: number) => bars("bry", "BRYANT, ALABAMA", "Alabama", 50, 82, n);
export const BRY2 = all4("bry2", "BRYANT, NEW LIST", "2ND");
export const GBRY = (n: number) => rows("gbry", "GROK ON BRYANT", [["TRY 1", "14TH", TOWN.grok.col], ["TRY 2", "8TH", TOWN.grok.col], ["TRY 3", "2ND", TOWN.grok.col]], n, [n - 1], TOWN.grok.col);
export const GBRYQ = asBoard(aiPage("grok", "gbryq", "WHY 14TH", ["\"6 TITLES", "BUT SEC", "SCHEDULE", "INFLATED\""], [], true));
export const ROC = (n: number) => bars("roc", "ROCKNE, NOTRE DAME", "Notre Dame", 88, 88, n);
export const ROCUP = (n: number) => rows("rocup", "ROCKNE MOVED UP", [["CLAUDE", "6 TO 3", TOWN.claude.col], ["GEMINI", "5 TO 3", TOWN.gemini.col]], n, [n - 1], NAVY);
export const ROC3 = all4("roc3", "ROCKNE", "3RD");
export const OSB = (n: number) => bars("osb", "OSBORNE, NEBRASKA", "Nebraska", 83, 84, n);
export const GOSBQ = asBoard(aiPage("grok", "gosbq", "ON OSBORNE", ["\"INHERITING", "AN ALREADY", "ELITE", "NEBRASKA\""], [], true));
export const GOSB = rows("gosb", "GROK ON OSBORNE", [["BEFORE", "7TH", "#6c675c"], ["AFTER", "8TH", TOWN.grok.col]], 2, [1], TOWN.grok.col);
export const KSU = P("gksu", "KANSAS STATE", ["10 SEASONS", "23 WINS"], [1], "#330a57");
export const SNY = (n: number) => bars("sny", "SNYDER, K-STATE", "Kansas State", 22, 67, n, "1ST STINT");
export const GEMQ = asBoard(aiPage("gemini", "gemq", "ON SNYDER", ["\"THE GREATEST", "TURNAROUND", "IN HISTORY\""], [], true));
export const GROQ = asBoard(aiPage("grok", "groq", "ON SNYDER", ["\"GREATEST", "REBUILD", "HERE\""], [], true));
export const SNY16 = all4("sny16", "SNYDER", "16TH");
export const TRIES = (n: number) => P("gtries" + n, "EACH AI", upTo(["3 TRIES WITH", "THE NUMBER", "3 TRIES", "WITHOUT IT"], n * 2), [], NAVY);
export const LAST = (n: number) => rows("glast", "WHERE SNYDER RANKED", [["16TH", "23 TIMES", "#330a57"], ["15TH", "1 TIME", "#6c675c"]], n, [n - 1]);
export const ONE = (n: number) => rows("gone", "ONE GAME: PICK HIM", [["SABAN", "10", "#9e1b32"], ["BRYANT", "1", "#6c675c"], ["ROCKNE", "1", "#6c675c"]], n, [0], NAVY);
