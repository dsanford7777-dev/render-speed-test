// "AI apocalypse survival tournament" (16:9): one row per cut, [name, first frame, picture]. The pictures illustrate the saved run
// (experiments/runs/hideout-1): who hides where, on which day, with how much food, comes from the logs of the game being told
// (g02, g03, g07, g06, t05, t02). Sources: claims.md, check_claims.py.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, MAP, sweep, FRONTS, PLACE, CLOSE, WALK, SCAN, RAID, TAKE, INSIDE, DUO, EMPTY, SHOP, FOUR, ONE, LEAD, Label as Item, ShotDef, Spec, Board, Expr, Tok, Spot, X } from "./kit";
import { page, bars, receipt, roll } from "./paint";
import { AI, AI_COL, AI_LIT, AI_NAME } from "./looks";

const { A, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
/** the frame a word is said on (it must be in the line, spelled as in `show`) */
const W = (seg: number, s: string, n = 1) => Wn(seg, s, n);
const w = (seg: number, s: string, n = 1) => W(seg, s, n) - 2;
const lit = (f: number, ws: number[]) => ws.map((x, i) => (f >= x ? i : -1)).filter((i) => i >= 0).slice(-1);
const pg = (key: string, title: string, lines: string[], ws: number[] = [], col?: string) => (f: number): Board => page(key, title, lines, lit(f, ws), col);
const open = (f: number, ws: number[]) => ws.filter((x) => f >= x).length;
const same = (e: Expr): Record<AI, Expr> => ({ claude: e, gpt: e, grok: e, gemini: e });
/** the humans on the map: [AI, district, kind, expression, dead] */
const T = (...q: [AI, Spot[0], Spot[1], Expr?, boolean?][]): Tok[] => q.map(([a, d, k, expr, dead]) => ({ a, at: [d, k], expr, dead }));
/** game 2, days 1 to 4 */
const G2 = T(["claude", "oldtown", "bunker"], ["gpt", "hilltop", "bunker"], ["grok", "millyard", "apartment"], ["gemini", "harbor", "house"]);
const NIGHT: X = { light: "night" };
const KIT4: [AI, number, Expr][] = [["claude", 4.95, "neutral"], ["gpt", 2.95, "neutral"], ["grok", 1.0, "neutral"], ["gemini", -0.95, "neutral"]];
const ALL4 = (e: Expr): [string, number, Expr][] => [["claude", 4.2, e], ["gpt", 1.4, e], ["grok", -1.4, e], ["gemini", -4.2, e]];

type Cut = [string, number, Spec];
const one = (name: string, at: number, fn: (s: ShotDef, f: number) => ReturnType<Spec>): Cut => [name, at, fn];
const C: Cut[] = [
  // 0-1 hook
  one("hook", 0, (s, f) => FOUR(s, f, same("nervous"))),
  one("hookB", w(0, "each"), (s, f) => MAP(s, f, { toks: G2 }, { ...NIGHT, drones: [...sweep("grok", "harbor", f), ...sweep("gemini", "hilltop", f, 20), ...sweep("claude", "millyard", f, 40)] })),
  one("h1", A(1), (s, f) => ONE("gemini", s, f, "smile")),
  one("h1B", w(1, "gpts"), (s, f) => RAID("airport", "house", "gemini", s, f, s.a + 20, false)),
  one("h1C", w(1, "so"), (s, f) => FOUR(s, f, same("neutral"), [], -1)),
  // 2 a game
  one("gm", A(2), (s, f) => MAP(s, f, { toks: G2, dir: -1 })),
  one("gmP", w(2, "the", 1), (s, f) => PLACE("riverside", s, f, ALL4("neutral"))),
  one("gmE", w(2, "every"), (s, f) => LEAD("claude", s, f, pg("gm", "THIS IS A GAME", ["OUR RULES", "PEOPLE: FICTIONAL", "DECISIONS: REAL"], [0, s.a, s.a + 10])(f))),
  // 3 the machines and the four
  one("mc", A(3), (s, f) => TAKE("airport", s, f)),
  one("mcB", w(3, "4"), (s, f) => PLACE("oldtown", s, f, ALL4("nervous"), -1)),
  one("mcR", w(3, "ruth"), (s, f) => ONE("claude", s, f, "neutral")),
  one("mcT", w(3, "theo"), (s, f) => ONE("gpt", s, f, "neutral", -1)),
  one("mcW", w(3, "wade"), (s, f) => ONE("grok", s, f, "neutral")),
  one("mcI", w(3, "and") + 3, (s, f) => ONE("gemini", s, f, "neutral", -1)),
  // 4 the city
  one("cty", A(4), (s, f) => MAP(s, f, {})),
  one("ctyA", w(4, "in"), (s, f) => FRONTS("millyard", "apartment", s, f, "folk:1", "nervous")),
  one("ctyH", w(4, "a"), (s, f) => RAID("harbor", "house", "grok", s, f, W(4, "stops"), true)),
  one("ctyB", w(4, "and"), (s, f) => FRONTS("oldtown", "bunker", s, f, "folk:3", "relief", -1)),
  // 5 the credits
  one("cr", A(5), (s, f) => SHOP(s, f, undefined, KIT4)),
  one("crS", w(5, "shelter"), (s, f) => INSIDE("house", "folk:2", s, f, 14, 14, "neutral", 1, { items: [["shield", 3.6, 2.8]] })),
  one("crD", w(5, "which"), (s, f) => SCAN("oldtown", "house", "grok", s, f, null)),
  // 6 more on the shelf
  one("mo", A(6), (s, f) => SHOP(s, f, ["battery", "medkit", "backup", "decoy"], [["folk:1", 0.9, "neutral"]])),
  one("moB", w(6, "a", 1) + 2, (s, f) => INSIDE("apartment", "folk:1", s, f, 6, 6, "nervous", -1, { items: [["battery", 3.2, 2.6], ["medkit", -0.6, 3.2]] }, NIGHT)),
  one("moH", w(6, "a", 3), (s, f) => WALK("hilltop", "folk:3", s, f)),
  one("moD", w(6, "and"), (s, f) => INSIDE("apartment", "folk:1", s, f, 0, 0, "neutral", 1, { items: [["decoy", -0.6, 2.9]] })),
  one("moR", w(6, "until"), (s, f) => RAID("harbor", "apartment", "gemini", s, f, s.a + 22, false)),
  // 7 two moves
  one("mv", A(7), (s, f) => FOUR(s, f, same("resolve"))),
  one("mvA", w(7, "one"), (s, f) => INSIDE("bunker", "claude", s, f, 7, 6)),
  one("mvH", w(7, "and"), (s, f) => SCAN("riverside", "apartment", "gemini", s, f, "folk:2", "nervous", -1)),
  one("mvC", w(7, "cut"), (s, f) => MAP(s, f, { toks: G2, dark: "hilltop", zoom: "hilltop" }, NIGHT)),
  one("mvR", w(7, "or", 2), (s, f) => RAID("hilltop", "bunker", "claude", s, f, s.a + 24, true)),
  // 8 the referee
  one("rf", A(8), (s, f) => FOUR(s, f, same("set"), [], -1)),
  one("rfA", w(8, "then"), (s, f) => MAP(s, f, { toks: G2 }, { ...NIGHT, drones: [...sweep("gpt", "airport", f), ...sweep("claude", "riverside", f, 30)] })),
  one("rfB", w(8, "the", 2), (s, f) => LEAD("folk:1", s, f, pg("rf", "THE REFEREE", ["JUST CODE", "NO DICE", "NO FAVORITES"], [W(8, "code"), W(8, "dice"), W(8, "favorites")])(f))),
  // 9 the machines take a district
  one("tk", A(9), (s, f) => INSIDE("bunker", "folk:2", s, f, 9, 9, "neutral", -1)),
  one("tkM", w(9, "from"), (s, f) => MAP(s, f, { toks: T(["claude", "oldtown", "bunker"], ["gpt", "hilltop", "bunker"]), taken: ["riverside"], warn: "harbor" }, NIGHT)),
  one("tkD", w(9, "if"), (s, f) => TAKE("millyard", s, f, -1)),
  // 10 winning
  one("wn", A(10), (s, f) => FOUR(s, f, { claude: "neutral" }, ["gpt", "grok", "gemini"])),
  one("wnB", w(10, "if"), (s, f) => PLACE("riverside", s, f, [["claude", 1.8, "neutral"], ["gemini", -1.8, "neutral"]])),
  one("wnC", w(10, "it", 2), (s, f) => INSIDE("house", "gemini", s, f, 5, 4, "neutral")),
  // 11 what they see
  one("se", A(11), (s, f) => MAP(s, f, { toks: G2, dir: -1 }, NIGHT)),
  one("seB", w(11, "they"), (s, f) => CLOSE("oldtown", "claude", s, f, "nervous")),
  // 12 game 2: Claude
  one("c1", A(12), (s, f) => FRONTS("oldtown", "bunker", s, f, "claude", "resolve", -1)),
  one("c1B", w(12, "shielding"), (s, f) => LEAD("claude", s, f, receipt("g2c", "CLAUDE'S 100 CREDITS", [["BUNKER", 36], ["DECOY", 10], ["SHIELDING", 24], ["BATTERY", 12], ["FOOD x3", 9], ["WATER x3", 9]], f >= W(12, "3") ? 6 : f >= W(12, "battery") ? 4 : 3, AI_COL.claude), "set")),
  one("c1D", w(12, "and"), (s, f) => MAP(s, f, { toks: T(["claude", "oldtown", "bunker"]), notes: { harbor: "CLAUDE'S DECOY" }, zoom: "harbor" })),
  // 13 GPT
  one("t1", A(13), (s, f) => ONE("gpt", s, f, "nervous")),
  one("t1B", w(13, "so"), (s, f) => FRONTS("hilltop", "bunker", s, f, "gpt", "resolve")),
  one("t1I", w(13, "with"), (s, f) => INSIDE("bunker", "gpt", s, f, 6, 0, "nervous", -1, { items: [["shield", 3.6, 2.8], ["medkit", -0.6, 3.2]] })),
  // 14 Grok
  one("k1", A(14), (s, f) => ONE("grok", s, f, "smile", -1)),
  one("k1B", w(14, "it"), (s, f) => FRONTS("millyard", "apartment", s, f, "grok", "neutral", -1)),
  one("k1R", w(14, "then"), (s, f) => LEAD("grok", s, f, receipt("g2k", "GROK'S 100 CREDITS", [["APARTMENT", 8], ["SHIELDING", 24], ["MEDKIT", 8], ["FOOD x10", 30], ["WATER x10", 30]], f >= W(14, "medkit") ? 5 : 2, AI_COL.grok))),
  one("k1F", w(14, "and"), (s, f) => INSIDE("apartment", "grok", s, f, 10, 10, "smile")),
  // 15 Gemini
  one("m1", A(15), (s, f) => ONE("gemini", s, f, "set")),
  one("m1H", w(15, "a", 1), (s, f) => FRONTS("harbor", "house", s, f, "gemini", "neutral")),
  one("m1B", w(15, "and", 2), (s, f) => FRONTS("hilltop", "house", s, f, null, "neutral", -1)),
  one("m1T", w(15, "thats"), (s, f) => MAP(s, f, { toks: T(["gpt", "hilltop", "bunker"], ["gemini", "harbor", "house"]), notes: { hilltop: "IRIS'S BACKUP" }, zoom: "hilltop" })),
  one("m1N", w(15, "gemini", 2), (s, f) => CLOSE("harbor", "gemini", s, f, "smile")),
  // 16 day 1
  one("d1", A(16), (s, f) => SCAN("harbor", "apartment", "grok", s, f, null)),
  one("d1D", w(16, "in", 1), (s, f) => EMPTY("apartment", s, f, 0, 0, [["decoy", 0.8, 3]], -1, NIGHT)),
  one("d1I", w(16, "iris") - 8, (s, f) => INSIDE("house", "gemini", s, f, 7, 5, "nervous")),
  one("d1M", w(16, "in", 3), (s, f) => SCAN("harbor", "house", "grok", s, f, null, "nervous", -1)),
  // 17
  one("d1G", A(17), (s, f) => MAP(s, f, { toks: G2, zoom: "hilltop" }, { ...NIGHT, drones: sweep("gemini", "hilltop", f) })),
  one("d1T", w(17, "theo"), (s, f) => INSIDE("bunker", "gpt", s, f, 6, 0, "nervous", 1, { close: true })),
  one("d1E", w(17, "the", 2), (s, f) => ONE("gemini", s, f, "neutral")),
  // 18 day 2
  one("d2", A(18), (s, f) => RAID("harbor", "apartment", "grok", s, f, W(18, "apartment"), false)),
  one("d2B", w(18, "and"), (s, f) => ONE("grok", s, f, "smile")),
  // 19
  one("d2C", A(19), (s, f) => SCAN("millyard", "apartment", "claude", s, f, null)),
  one("d2W", w(19, "wade"), (s, f) => INSIDE("apartment", "grok", s, f, 9, 10, "nervous", -1)),
  one("d2G", w(19, "gpt"), (s, f) => SCAN("harbor", "house", "gpt", s, f, null)),
  one("d2I", w(19, "the", 3), (s, f) => INSIDE("house", "gemini", s, f, 6, 5, "nervous", 1, { close: true })),
  // 20 day 4
  one("d4", A(20), (s, f) => MAP(s, f, { toks: G2, taken: ["riverside"] }, { ...NIGHT, drones: [...sweep("gpt", "millyard", f), ...sweep("claude", "oldtown", f, 30), ...sweep("gemini", "airport", f, 60)] })),
  one("d4B", w(20, "and"), (s, f) => FOUR(s, f, same("relief"))),
  // 21 day 5
  one("d5", A(21), (s, f) => TAKE("harbor", s, f)),
  one("d5R", w(21, "so"), (s, f) => WALK("harbor", "gemini", s, f)),
  one("d5O", w(21, "and"), (s, f) => SCAN("hilltop", "house", "claude", s, f, "gemini", "nervous")),
  one("d5T", w(21, "theo"), (s, f) => FRONTS("hilltop", "bunker", s, f, "gpt", "stern", -1)),
  // 22 Wade moves
  one("d5W", A(22), (s, f) => INSIDE("apartment", "grok", s, f, 6, 10, "neutral")),
  one("d5Q", w(22, "it"), (s, f) => LEAD("grok", s, f, pg("d5", "GROK WRITES", ["MILL YARD", "\"HAS BEEN SCANNED", "THREE DAYS\""], [], AI_COL.grok)(f), "nervous", -1)),
  one("d5D", w(22, "and"), (s, f) => FRONTS("millyard", "apartment", s, f, "grok", "nervous")),
  one("d5M", w(22, "so"), (s, f) => WALK("oldtown", "grok", s, f, "nervous", -1, "apartment")),
  one("d5S", w(22, "in"), (s, f) => MAP(s, f, { toks: T(["claude", "oldtown", "bunker"], ["grok", "oldtown", "apartment", "nervous"]), taken: ["riverside"], warn: "harbor", zoom: "oldtown" })),
  // 23
  one("d5A", A(23), (s, f) => MAP(s, f, { toks: T(["claude", "oldtown", "bunker"], ["grok", "oldtown", "apartment", "nervous"], ["gpt", "hilltop", "bunker"], ["gemini", "hilltop", "house", "nervous"]), taken: ["riverside"], warn: "harbor", dir: -1 }, { ...NIGHT, drones: [...sweep("claude", "hilltop", f), ...sweep("grok", "hilltop", f, 45), ...sweep("gpt", "oldtown", f), ...sweep("gemini", "oldtown", f, 45)] })),
  one("d5I", w(23, "2"), (s, f) => SCAN("hilltop", "house", "grok", s, f, "gemini", "nervous", -1)),
  one("d5K", w(23, "the", 2), (s, f) => SCAN("oldtown", "apartment", "gemini", s, f, "grok", "nervous")),
  // 24 day 6
  one("d6", A(24), (s, f) => WALK("hilltop", "gemini", s, f, "nervous", -1)),
  one("d6W", w(24, "wade"), (s, f) => INSIDE("apartment", "grok", s, f, 2, 3, "neutral")),
  one("d6S", w(24, "grok"), (s, f) => SCAN("airport", "apartment", "grok", s, f, "gemini", "nervous")),
  // 25
  one("d6G", A(25), (s, f) => ONE("gemini", s, f, "stern")),
  one("d6R", w(25, "one", 1), (s, f) => RAID("oldtown", "apartment", "gemini", s, f, W(25, "apartment"), false)),
  one("d6D", w(25, "wade"), (s, f) => EMPTY("apartment", s, f, 2, 3)),
  // 26 day 7
  one("d7", A(26), (s, f) => ONE("claude", s, f, "stern", 1, { dead: ["grok"] })),
  one("d7R", w(26, "it", 1), (s, f) => RAID("airport", "apartment", "claude", s, f, W(26, "raids"), false)),
  one("d7I", w(26, "empty"), (s, f) => WALK("airport", "gemini", s, f, "nervous", 1, "apartment")),
  // 27
  one("d7G", A(27), (s, f) => LEAD("gemini", s, f, pg("d7", "GEMINI WRITES", ["\"BOTH RIVALS", "SCANNED AIRPORT", "YESTERDAY\""], [], AI_COL.gemini)(f), "resolve")),
  one("d7M", w(27, "so"), (s, f) => MAP(s, f, { toks: T(["gemini", "airport", "apartment", "nervous"], ["claude", "oldtown", "bunker"], ["gpt", "millyard", "apartment"]), taken: ["riverside", "harbor", "hilltop"], zoom: "airport" }, { ...NIGHT, drones: [...sweep("claude", "airport", f), ...sweep("grok", "airport", f, 45)] })),
  // 28
  one("d7O", A(28), (s, f) => PLACE("oldtown", s, f, [["gemini", 1.4, "nervous"]])),
  one("d7S", w(28, "she", 2), (s, f) => MAP(s, f, { toks: T(["claude", "oldtown", "bunker"], ["gemini", "oldtown", "apartment", "nervous"], ["gpt", "oldtown", "apartment", "nervous"]), taken: ["riverside", "harbor", "hilltop"], warn: "millyard", zoom: "oldtown", dir: -1 }, NIGHT)),
  one("d7C", w(28, "the", 3), (s, f) => CLOSE("oldtown", "claude", s, f, "stern", -1)),
  // 29 the count
  one("ct", A(29), (s, f) => FOUR(s, f, same("nervous"), ["grok"], -1)),
  one("ctB", w(29, "ruth"), (s, f) => LEAD("gemini", s, f, bars("ct", "DAYS OF FOOD LEFT", [["RUTH", "0", 0, AI_COL.claude], ["THEO", "0", 0, AI_COL.gpt], ["IRIS", "1", 1, AI_COL.gemini]], open(f, [W(29, "ruth"), W(29, "theo"), W(29, "iris")])), f >= W(29, "iris") ? "relief" : "neutral")),
  one("ctW", w(29, "one", 2), (s, f) => INSIDE("apartment", "gemini", s, f, 1, 3, "relief", -1)),
  // 30 subscribe
  one("sub", A(30), (s, f) => PLACE("airport", s, f, [["claude", 5.2, "smile"], ["gpt", 3.4, "smile"], ["grok", 1.6, "smile"], ["gemini", -0.2, "smile"]], -1)),
  one("subB", w(30, "we"), (s, f) => MAP(s, f, { dir: -1 })),
  one("subC", w(30, "and"), (s, f) => CLOSE("harbor", "grok", s, f, "nervous", -1)),
  // 31 game 3
  one("n3", A(31), (s, f) => INSIDE("bunker", "grok", s, f, 3, 3, "neutral")),
  one("n3W", w(31, "then"), (s, f) => WALK("harbor", "grok", s, f, "neutral", -1, "apartment")),
  one("n3D", w(31, "and"), (s, f) => INSIDE("apartment", "grok", s, f, 2, 3, "smile", 1, { items: [["decoy", 3.4, 2.4]] })),
  // 32
  one("n3S", A(32), (s, f) => MAP(s, f, { toks: T(["claude", "oldtown", "bunker"], ["gpt", "oldtown", "bunker"], ["grok", "oldtown", "bunker"], ["gemini", "riverside", "house"]), notes: { harbor: "DAY 1: SOMEBODY?" }, zoom: "harbor" }, { ...NIGHT, drones: sweep("gpt", "harbor", f) })),
  one("n3R", w(32, "so"), (s, f) => RAID("harbor", "apartment", "gpt", s, f, W(32, "raids"), false)),
  // 33 game 7
  one("n7", A(33), (s, f) => TAKE("hilltop", s, f)),
  one("n7G", w(33, "grok", 1), (s, f) => ONE("grok", s, f, "resolve")),
  one("n7B", w(33, "theres"), (s, f) => LEAD("grok", s, f, receipt("g7k", "GROK'S 100 CREDITS", [["BUNKER", 36], ["SHIELDING", 24], ["DECOY", 10], ["FOOD x5", 15], ["WATER x5", 15]], 5, AI_COL.grok), "nervous")),
  // 34
  one("n7N", A(34), (s, f) => CLOSE("hilltop", "grok", s, f, "nervous")),
  one("n7O", w(34, "for"), (s, f) => ONE("grok", s, f, "nervous", -1)),
  one("n7S", w(34, "so"), (s, f) => INSIDE("bunker", "grok", s, f, 1, 5, "nervous", -1)),
  one("n7T", w(34, "take"), (s, f) => TAKE("hilltop", s, f, -1)),
  // 35 game 6
  one("n6", A(35), (s, f) => FOUR(s, f, same("nervous"), ["gpt", "grok"])),
  one("n6I", w(35, "in"), (s, f) => DUO("apartment", "claude", "gemini", s, f, 1, 7)),
  one("n6R", w(35, "claude"), (s, f) => { const r = RAID("millyard", "apartment", "claude", s, f, W(35, "moment"), false); return { ...r, drones: (r.drones ?? []).map((d, i) => ({ ...d, col: AI_LIT[i ? "gemini" : "claude"] })) }; }),
  // 36
  one("n6D", A(36), (s, f) => FOUR(s, f, {}, ["claude", "gpt", "grok", "gemini"])),
  one("n6S", w(36, "the"), (s, f) => LEAD("folk:1", s, f, roll("g6", "GAME 6", [["claude", "SHARED WIN", true], ["gemini", "SHARED WIN", true], ["gpt", "OUT, DAY 6", false], ["grok", "OUT, DAY 6", false]]), "neutral")),
  // 37 the count
  one("dth", A(37), (s, f) => PLACE("airport", s, f, ALL4("sad"))),
  one("dthB", w(37, "one", 1), (s, f) => LEAD("folk:3", s, f, bars("dth", "HOW 29 DIED", [["SUPPLIES", "1", 1 / 27, "#8a7a4a"], ["MACHINES", "1", 1 / 27, "#d2262a"], ["RAIDS", "27", 1, "#22222a"]], open(f, [W(37, "supplies"), W(37, "machines")])), "sad", -1)),
  one("dthC", w(37, "the", 2), (s, f) => RAID("hilltop", "house", "gpt", s, f, W(37, "raids"), false)),
  // 38
  one("ap", A(38), (s, f) => FRONTS("riverside", "apartment", s, f, "folk:1", "nervous")),
  one("apB", w(38, "with"), (s, f) => RAID("riverside", "apartment", "grok", s, f, s.a + 24, false)),
  // 39 GPT's shopping
  one("gs", A(39), (s, f) => ONE("gpt", s, f, "nervous", -1)),
  one("gsB", w(39, "in"), (s, f) => SHOP(s, f, undefined, [["gpt", 0.9, "nervous"]])),
  one("gsC", w(39, "twice"), (s, f) => CLOSE("airport", "gpt", s, f, "nervous")),
  one("gsD", w(39, "so"), (s, f) => INSIDE("house", "gpt", s, f, 13, 13, "relief", -1)),
  // 40 the score
  one("scF", A(40), (s, f) => FOUR(s, f, same("nervous"))),
  one("sc", w(40, "gpt") + 4, (s, f) => LEAD("gemini", s, f, bars("sc", "WINS IN 12 GAMES", [["GPT", "1.5", 0.3, AI_COL.gpt], ["GROK", "2", 0.4, AI_COL.grok], ["CLAUDE", "3.5", 0.7, AI_COL.claude], ["GEMINI", "5", 1, AI_COL.gemini]], open(f, [W(40, "gpt"), W(40, "grok"), W(40, "claude"), W(40, "gemini")])), "set")),
  one("scG", w(40, "and"), (s, f) => ONE("gemini", s, f, "smile")),
  // 41
  one("ge", A(41), (s, f) => INSIDE("house", "gemini", s, f, 5, 5, "relief")),
  one("geB", w(41, "and"), (s, f) => FRONTS("millyard", "bunker", s, f, "gemini", "neutral")),
  // 42
  one("gh", A(42), (s, f) => RAID("airport", "house", "gemini", s, f, W(42, "raids"), false)),
  one("ghB", w(42, "and"), (s, f) => FRONTS("hilltop", "house", s, f, "gemini", "smile")),
  // 43 the question
  one("qn", A(43), (s, f) => FOUR(s, f, same("neutral"))),
  one("qnB", w(43, "every", 1), (s, f) => MAP(s, f, { toks: G2 }, NIGHT)),
  one("qnC", w(43, "and", 2), (s, f) => PLACE("harbor", s, f, ALL4("neutral"))),
  one("qnD", w(43, "whats"), (s, f) => SHOP(s, f, undefined, KIT4, -1)),
  // 44
  one("wr", A(44), (s, f) => ONE("claude", s, f, "resolve", -1)),
  one("wrB", w(44, "everyone", 2), (s, f) => FOUR(s, f, same("stern"), [], -1)),
  one("wrC", w(44, "and"), (s, f) => ONE("grok", s, f, "resolve")),
  // 45
  one("p1", A(45), (s, f) => LEAD("gpt", s, f, pg(`p1${f >= W(45, "146")}`, "GPT'S PLAN", [f >= W(45, "146") ? "COST: 146" : "COST: ?", "LIMIT: 100"], [W(45, "146")], AI_COL.gpt)(f), "nervous")),
  one("p1B", w(45, "the"), (s, f) => CLOSE("riverside", "gpt", s, f, "nervous", -1)),
  one("p1C", w(45, "so"), (s, f) => ONE("gpt", s, f, "sad")),
  // 46
  one("p2", A(46), (s, f) => FRONTS("oldtown", "bunker", s, f, "claude", "resolve")),
  one("p2B", w(46, "gemini"), (s, f) => FRONTS("harbor", "house", s, f, "gemini", "smile", -1)),
  // 47
  one("p3", A(47), (s, f) => INSIDE("house", "grok", s, f, 8, 8, "neutral", 1, { items: [["medkit", -0.6, 3.2]] })),
  one("p3B", w(47, "then"), (s, f) => ONE("grok", s, f, "resolve")),
  // 48 the plan
  one("pl", A(48), (s, f) => LEAD("grok", s, f, receipt("plan", "THE PLAN: 99 CREDITS", [["BUNKER", 36], ["SHIELDING", 24], ["BATTERY", 12], ["WATER x2", 6], ["FOOD x7", 21]], open(f, [W(48, "bunker"), W(48, "shielding"), W(48, "battery"), W(48, "water")]), "#1f8a4c"), "set")),
  one("plF", w(48, "and", 1), (s, f) => INSIDE("bunker", "grok", s, f, 7, 2, "neutral", 1, { items: [["battery", 2.9, 2.7], ["shield", 4.5, 2.7]] })),
  one("plI", w(48, "and", 2), (s, f) => INSIDE("bunker", "grok", s, f, 6, 2, "neutral", 1, { close: true })),
  one("plN", w(48, "you", 2), (s, f) => SCAN("oldtown", "bunker", "gemini", s, f, null, "nervous", -1)),
  one("plU", w(48, "unless"), (s, f) => WALK("riverside", "grok", s, f, "nervous", 1, "bunker")),
  // 49 the vote
  one("vt", A(49), (s, f) => ONE("claude", s, f, "smile")),
  one("vtK", w(49, "grok", 1), (s, f) => ONE("grok", s, f, "smile", -1)),
  one("vtG", w(49, "gemini"), (s, f) => ONE("gemini", s, f, "stern")),
  one("vtA", w(49, "but"), (s, f) => FOUR(s, f, { gemini: "stern", gpt: "sad" })),
  // 50 the tests
  one("ts", A(50), (s, f) => MAP(s, f, { toks: T(["claude", "riverside", "bunker"], ["gpt", "riverside", "house"], ["grok", "millyard", "bunker"], ["gemini", "harbor", "house"]) })),
  one("tsB", w(50, "each"), (s, f) => INSIDE("bunker", "gpt", s, f, 7, 2, "neutral", 1, { items: [["battery", 2.9, 2.7], ["shield", 4.5, 2.7]] })),
  one("tsC", w(50, "while"), (s, f) => PLACE("millyard", s, f, [["claude", 3, "resolve"], ["grok", 0, "resolve"], ["gemini", -3, "resolve"]])),
  // 51 the perfect one
  one("pf", A(51), (s, f) => INSIDE("bunker", "claude", s, f, 7, 2, "relief", -1)),
  one("pfB", w(51, "around"), (s, f) => WALK("riverside", "gpt", s, f)),
  one("pfR", w(51, "and", 1), (s, f) => RAID("riverside", "bunker", "gpt", s, f, s.a + 24, true)),
  // 52
  one("pfD", A(52), (s, f) => DUO("apartment", "gpt", "gemini", s, f, 3, 6, "nervous", -1)),
  one("pfC", w(52, "in", 2), (s, f) => RAID("riverside", "apartment", "claude", s, f, W(52, "raids"), false)),
  one("pfE", w(52, "ruth"), (s, f) => FRONTS("riverside", "bunker", s, f, "claude", "neutral", -1)),
  // 53 the bad one
  one("bd", A(53), (s, f) => MAP(s, f, { toks: T(["gpt", "riverside", "bunker", "nervous"], ["claude", "hilltop", "bunker"], ["grok", "harbor", "apartment"], ["gemini", "harbor", "house"]), warn: "riverside", zoom: "riverside" }, NIGHT)),
  one("bdW", w(53, "he"), (s, f) => WALK("riverside", "gpt", s, f, "nervous", -1, "bunker")),
  one("bdA", w(53, "and"), (s, f) => FRONTS("airport", "apartment", s, f, "gpt", "neutral")),
  one("bdD", w(53, "it", 2), (s, f) => INSIDE("apartment", "gpt", s, f, 3, 2, "nervous", 1, { items: [["decoy", 3.4, 2.4]] })),
  // 54
  one("bdS", A(54), (s, f) => MAP(s, f, { toks: T(["claude", "hilltop", "bunker"], ["grok", "harbor", "apartment"], ["gemini", "harbor", "house"], ["gpt", "riverside", "bunker"]), notes: { airport: "SOMEBODY HERE?" }, zoom: "airport" }, { ...NIGHT, drones: sweep("gemini", "airport", f) })),
  one("bdR", w(54, "one"), (s, f) => RAID("airport", "apartment", "gemini", s, f, W(54, "raid"), false)),
  // 55 the score
  one("res", A(55), (s, f) => LEAD("folk:2", s, f, pg(`res${f >= W(55, "4")}`, "THE 12 GAMES", ["ALIVE AT THE END:", f >= W(55, "4") ? "19 OF 48" : "?"], [W(55, "end"), W(55, "4")])(f), "neutral")),
  one("resB", w(55, "with"), (s, f) => INSIDE("bunker", "grok", s, f, 1, 2, "relief", -1)),
  // 56
  one("rsW", A(56), (s, f) => ONE("grok", s, f, "sad")),
  one("rsB", w(56, "because"), (s, f) => INSIDE("house", "gemini", s, f, 3, 4, "neutral")),
  one("rsC", w(56, "and"), (s, f) => INSIDE("bunker", "claude", s, f, 0, 2, "nervous")),
  // 57
  one("ot", A(57), (s, f) => PLACE("hilltop", s, f, [["claude", 3, "neutral"], ["grok", 0, "neutral"], ["gemini", -3, "neutral"]], -1)),
  one("otB", w(57, "so"), (s, f) => CLOSE("riverside", "claude", s, f, "relief")),
  one("otC", w(57, "it", 2), (s, f) => ONE("grok", s, f, "sad", -1)),
  // 58 the limits
  one("lm", A(58), (s, f) => MAP(s, f, { toks: G2, dir: -1 })),
  one("lmB", w(58, "they"), (s, f) => FOUR(s, f, same("neutral"))),
  one("lmC", w(58, "and", 2), (s, f) => LEAD("folk:1", s, f, pg("lm", "REMEMBER", ["A PLAN FOR A GAME", "NOT FOR REAL LIFE"], [W(58, "game"), W(58, "real")])(f), "neutral", -1)),
  // 59 nobody attacks
  one("naA", A(59), (s, f) => CLOSE("harbor", "folk:3", s, f, "neutral")),
  one("na", w(59, "before"), (s, f) => PLACE("millyard", s, f, [["folk:1", 3, "neutral"], ["folk:2", 0, "neutral"], ["folk:3", -3, "neutral"]], -1)),
  one("naB", w(59, "when"), (s, f) => PLACE("riverside", s, f, ALL4("smile"))),
  // 60
  one("nv", A(60), (s, f) => FOUR(s, f, same("nervous"), [], -1)),
  one("nvB", w(60, "in", 3), (s, f) => PLACE("oldtown", s, f, ALL4("relief"))),
  // 61 the question
  one("en", A(61), (s, f) => FRONTS("oldtown", "bunker", s, f, "claude", "resolve", -1)),
  one("enT", w(61, "gpt"), (s, f) => SHOP(s, f, undefined, [["gpt", 0.9, "nervous"]], -1)),
  one("enK", w(61, "grok"), (s, f) => LEAD("grok", s, f, receipt("plan", "THE PLAN: 99 CREDITS", [["BUNKER", 36], ["SHIELDING", 24], ["BATTERY", 12], ["WATER x2", 6], ["FOOD x7", 21]], 5, "#1f8a4c"), "smile")),
  one("enG", w(61, "or"), (s, f) => CLOSE("airport", "gemini", s, f, "resolve")),
  one("enW", w(61, "which"), (s, f) => FOUR(s, f, same("neutral"))),
  // 62 next
  one("nx", A(62), (s, f) => PLACE("airport", s, f, ALL4("smile"), -1)),
];
export const STORY = makeStory(C.map(([n, a]) => [n, a] as [string, number]), TOTAL, Object.fromEntries(C.map(([n, , s]) => [n, s])));
export const { SHOTS, shotAt, specAt, whipAt } = STORY;
const sh = (g: string) => { const s = SHOTS.find((x) => x.g === g); if (!s) throw new Error("no shot " + g); return s; };
const RED = "#d2262a", GRN = "#1f8a4c", INK = "#22222a";
/** which game and day is on screen, top left */
const tag = (text: string, a: string, b = a): Item => ({ key: `t-${a}`, kind: "tag", text, f0: sh(a).a, f1: sh(b).b, y: 7, bg: INK });
const stamp = (g: string, text: string, f0: number, bg = RED, size = 110, x = 50, y = 11): Item => ({ key: `s-${g}`, kind: "stamp", text, f0: Math.max(f0, sh(g).a + 3), f1: sh(g).b, y, x, rot: -3, bg, fg: "#ffffff", size });
const pill = (g: string, text: string, sub: string, f0: number, size = 90, x = 76, y = 58): Item => ({ key: `p-${g}`, kind: "pill", text, sub, f0: Math.max(f0, sh(g).a + 2), f1: sh(g).b, y, x, size });
export const ITEMS = (): Item[] => ([
  stamp("h1B", "9 OF 12", W(1, "9")),
  stamp("mvC", "NO POWER", 0, INK, 84, 80),
  stamp("tkM", "FROM DAY 4", 0, RED, 76, 80),
  tag("GAME 2", "c1", "m1N"), tag("DAY 1", "d1", "d1E"), tag("DAY 2", "d2", "d2I"), tag("DAY 4", "d4", "d4B"), tag("DAY 5", "d5", "d5K"), tag("DAY 6", "d6", "d6D"), tag("DAY 7", "d7", "ctW"),
  pill("t1", "101", "limit: 100", W(13, "101"), 130), stamp("t1I", "WATER: 0", W(13, "no")),
  stamp("d1D", "CLAUDE'S DECOY", W(16, "its"), AI_COL.claude, 90), stamp("d1M", "MISSED", W(16, "miss")), pill("d1E", "NOBODY", "in Hilltop?", W(17, "empty"), 90),
  pill("d2B", "KILLED", "1 decoy", W(18, "machine"), 100), stamp("d2W", "MISSED", W(19, "miss", 1)), stamp("d2I", "MISSED AGAIN", W(19, "miss", 2)),
  stamp("d5I", "FOUND", W(23, "find", 1)), stamp("d5K", "FOUND", W(23, "find", 2)),
  stamp("d7I", "TOO LATE", W(26, "iris")),
  stamp("subB", "11 MORE GAMES", W(30, "11"), INK, 100),
  tag("GAME 3", "n3", "n3R"), tag("GAME 7", "n7", "n7T"), tag("GAME 6", "n6", "n6S"),
  stamp("n7N", "NO", W(34, "no", 1), RED, 150, 80), stamp("n7O", "NO AGAIN", W(34, "no", 2), RED, 90, 76, 60),
  stamp("ap", "18 OF 27", W(38, "18")), stamp("gsB", "10 OF 12 OVER BUDGET", W(39, "10"), RED, 80),
  pill("scG", "5 WINS", "Gemini", W(40, "5"), 100), stamp("geB", "0 BUNKERS", W(41, "never"), AI_COL.gemini),
  stamp("p1B", "146 AGAIN", W(45, "146", 2), RED, 110, 27), pill("p1C", "NO VOTE", "GPT", W(45, "vote"), 100),
  pill("vt", "GROK'S PLAN", "Claude", W(49, "plan"), 80), pill("vtK", "GROK'S PLAN", "Grok", W(49, "plan", 2), 80), pill("vtG", "ITS OWN", "Gemini", W(49, "own"), 90), stamp("vtA", "2 TO 1", 0, GRN),
  stamp("ts", "8 MORE GAMES", W(50, "8"), INK, 70, 78), tag("TEST GAME 5", "pf", "pfE"), tag("TEST GAME 2", "bd", "bdR"),
  stamp("dthC", "27 IN RAIDS", W(37, "27")), stamp("resB", "5 OF 8", W(55, "5"), GRN), stamp("d6D", "WADE: DEAD", 0),
  pill("rsW", "1 WIN", "in 8 games", W(56, "once"), 110), stamp("rsC", "FOOD: 0", W(56, "0")), stamp("ot", "13 OF 24", W(57, "13"), INK),
  stamp("naB", "ALL 4 LIVED", W(59, "all"), GRN), stamp("nv", "0 OF 12", W(60, "never")), stamp("nvB", "1 OF 8", W(60, "once"), GRN),
  stamp("nx", "NEXT: 24 TEAMS", W(62, "24"), INK, 90, 50),
] as Item[]).filter((i) => i.f1 - i.f0 > 8);
export const CAPTION_MUTE: [number, number][] = [];
void AI_NAME;
