// The quarterback tier list's boards: a tier-list grid that shows only the names being talked about, and pages of big lines.
// Every number and name is in experiments/runs/qbtiers-1 or the sheet (experiments/cfp/qb-26); claims.md says which.
import { ctex } from "../bridge/paint";
import { fitText } from "../sacagawea/dpaint";
import { page, aiPage, NAVY } from "../mascotfb/boards";
import { asBoard, TOWN, Town } from "../mascotfb/bracket";
import type { Board } from "../mascotfb/paint";

const SANS = "'DejaVu Sans', 'Liberation Sans', Arial, sans-serif", INK = "#16121a";
export type Tier = "S" | "A" | "B" | "C" | "D";
const TIERS: [Tier, string][] = [["S", "#e8483f"], ["A", "#f0903a"], ["B", "#f2c230"], ["C", "#5fb35a"], ["D", "#4a86d0"]];
/** the five tiers with only these names in them (one or two on a line, big); `hi`: names on yellow */
export const grid = (key: string, title: string, rows: Partial<Record<Tier, string[]>>, hi: string[] = [], col = INK): Board => ({ key: "qbg" + key + hi.join("."),
  tex: () => ctex("qbGrid_" + key + "_" + hi.join("."), 880, 1100, (g) => {
    g.fillStyle = "#fdf6e0"; g.fillRect(0, 0, 880, 1100); g.fillStyle = col; g.fillRect(0, 0, 880, 132);
    fitText(g, title, 440, 70, 84, 810, "#ffffff", SANS, "700");
    // a row with more than two names is made tall so they stay readable
    const tall = TIERS.some(([t]) => (rows[t] ?? []).length > 2), unit = tall ? 955 / 7.4 : 191; let top = 140;
    TIERS.forEach(([t, c]) => { const ns = rows[t] ?? [], y = top, full = ns.length > 2 ? unit * 3.4 : unit, h = full - 8; top += full;
      g.fillStyle = "#e9dfc4"; g.fillRect(8, y, 864, h); g.fillStyle = c; g.fillRect(8, y, 150, h);
      fitText(g, t, 83, y + h / 2 + 4, Math.min(120, h * 0.7), 130, INK, SANS, "900");
      const two = ns.length > 2, cols = ns.length === 1 ? 1 : 2, w = 700 / cols, rh = two ? h / 2 : h;
      ns.forEach((n, k) => { const x = 166 + (k % cols) * w, yy = y + Math.floor(k / 2) * rh;
        g.fillStyle = hi.includes(n) ? "#ffd84a" : "#fffdf4"; g.fillRect(x + 5, yy + 6, w - 10, rh - 12);
        fitText(g, n, x + w / 2, yy + rh / 2 + 3, ns.length === 1 ? 104 : 76, w - 24, INK, SANS, "700"); }); });
  }) });
const P = (...a: Parameters<typeof page>) => asBoard(page(...a));
const upTo = (ls: string[], n: number) => ls.map((l, i) => (i < n ? l : ""));
const WITH = "#1d5a8a", OUT = "#8a2430";

export const EMPTY = grid("empty", "TIER LIST", {});
export const NORINGS = P("norings", "NEW RULE", ["CHAMPIONSHIPS", "DON'T COUNT"], [1], OUT);
export const SHEET = (n: number) => P("sheet" + n, "THE SHEET", upTo(["STATS", "MVPs", "PRO BOWLS", "RINGS"], n), [n - 1], NAVY);
export const FOURMAX = grid("four", "ONLY 4 FIT IN S", { S: ["1", "2", "3", "4"] }, ["1", "2", "3", "4"], NAVY);
export const TRIES = (n: number) => P("tries" + n, "EACH AI", upTo(["3 TRIES:", "RINGS COUNT", "3 TRIES:", "THEY DON'T"], n * 2), [n * 2 - 1], NAVY);
export const FANB = grid("fanb", "THE FAN LIST", { B: ["RODGERS"] }, ["RODGERS"]);
export const RODA = grid("roda", "WITH RINGS: 12 OF 12", { A: ["RODGERS"] }, ["RODGERS"], WITH);
export const RODS = grid("rods", "WITHOUT: 12 OF 12", { S: ["RODGERS"] }, ["RODGERS"], OUT);
/** tries out of 12 that put him in S (or in S or A), with rings and without */
const count = (key: string, title: string, a: string, b: string) => (both: boolean) => P(key + (both ? 1 : 0), title, ["WITH RINGS:", a, "WITHOUT:", both ? b : ""], both ? [3] : [1], NAVY);
export const MONN = count("mon", "MONTANA IN S", "12 OF 12", "1 OF 12");
export const MAHN = count("mah", "MAHOMES IN S", "11 OF 12", "2 OF 12");
export const BRAN = count("bra", "BRADY IN S", "12 OF 12", "11 OF 12");
export const MARN = count("mar", "MARINO IN S OR A", "3 OF 12", "8 OF 12");
export const MONL = (n: number) => P("monl" + n, "MONTANA, NO RINGS", upTo(["2 MVPs", "3 ALL-PROS"], n), [n - 1], "#aa0000");
export const MOND = grid("mond", "WITHOUT: 10 OF 12", { A: ["MONTANA"] }, ["MONTANA"], OUT);
export const CLAUDEQ = asBoard(aiPage("claude", "qbq", "WHY NOT S", ["\"HIS CAREER", "IS STILL", "UNFINISHED\""], [], true));
const ai = (t: Town, k: string, sub: string, rows: Partial<Record<Tier, string[]>>, hi: string[]) => grid(t + k, `${TOWN[t].name}, ${sub}`, rows, hi, TOWN[t].col);
export const GROKS = ai("grok", "s", "WITH RINGS", { S: ["BRADY", "MONTANA", "BRADSHAW", "MAHOMES"] }, ["BRADSHAW"]);
export const GROKD = ai("grok", "d", "WITHOUT", { D: ["BAUGH", "BRADSHAW", "TARKENTON", "WARNER"] }, ["BRADSHAW"]);
export const BRADD = (n: number) => P("bradd" + n, "BRADSHAW, NO RINGS", upTo(["GROK: D", "GPT: D", "GEMINI: D"], n), [n - 1], INK);
export const NAMB = ai("grok", "namb", "TRY 1", { B: ["NAMATH"], C: ["MARINO"] }, ["NAMATH"]);
export const NAMQ = asBoard(aiPage("grok", "namq", "WHY NAMATH", ["\"1 SB WIN", "AND EARLY", "AWARDS\""], [], true));
export const NAMD = ai("grok", "namd", "TRY 2", { D: ["NAMATH"] }, ["NAMATH"]);
const TOP = ["BRADY", "MONTANA", "MANNING", "MAHOMES"];
export const SAME = grid("same", "GPT AND GEMINI", { S: TOP }, [], NAVY);
export const FANS4 = (n: number) => grid("fans4", "THE FAN LIST", { S: TOP }, TOP.slice(0, n));
