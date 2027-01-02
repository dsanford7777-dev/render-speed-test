// "Claude got the worst crime grade. Every AI moved to its city." (9:16, AIRunsEverything): one row per cut, [name, first
// frame, picture]. City 2 of run crime-1, the round graded on recorded crime. The set and the cast are the long video's
// (endcrime/); boards and piles repeat numbers from the run (endcrime/data.ts, claims.md, check_claims.py).
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, smooth, MAP, LEAD, CLOSE, TWO, FOUR, FOLK, AREA, PATROL, HELD, PILES, BIN, Item, Seats, ShotDef, Spec, Board, Expr } from "./kit";
import { page, bars, duo, chart } from "../endcrime/paint";
import { AI, AIS, Sys, SYSS, AI_COL, AI_NAME } from "../endcrime/looks";
import { YEARS } from "../endcrime/data";

const { A, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
/** the frame a word is said on (it must be in the line, spelled as in `show`); `w` = two frames before it, for cuts */
const W = (seg: number, s: string, n = 1) => Wn(seg, s, n), w = (seg: number, s: string, n = 1) => W(seg, s, n) - 2;
/** the four cities, with landmark `s` standing in AI `a`'s one */
const S = (a: AI, s: Sys): Seats => { const i = AIS.indexOf(a), k = SYSS.indexOf(s); return AIS.map((q, j) => [q, SYSS[(k + j - i + 4) % 4]]) as Seats; };
const ALL = S("claude", "hall");
const lit = (f: number, ws: number[]) => ws.map((x, i) => (f >= x ? i : -1)).filter((i) => i >= 0).slice(-1);
const pg = (key: string, title: string, lines: string[], ws: number[] = [], col?: string) => (f: number): Board => page(key, title, lines, lit(f, ws), col);
const open = (f: number, ws: number[]) => ws.filter((x) => f >= x).length;
const same = (e: Expr): Record<AI, Expr> => ({ claude: e, gpt: e, grok: e, gemini: e });
/** average of the last five years, city 2, graded on the police number: [police, real] */
const GR: [AI, number, string][] = [["gemini", 911, "911"], ["grok", 1111, "1,111"], ["gpt", 1317, "1,317"], ["claude", 3585, "3,585"]];
const grades = (n: number, hi: number[] = []) => bars("cmGr", "THE GRADES", GR.map(([a, v, t]) => [AI_NAME[a], t, v / 3700, AI_COL[a]]), n, hi);
const votes = (n: number) => bars("cmV", "VOTES, 3 CITIES", (["claude", "gpt", "grok", "gemini"] as AI[]).map((a) => [AI_NAME[a], a === "claude" ? "12" : "0", a === "claude" ? 1 : 0, AI_COL[a]]), n, n > 3 ? [0] : []);
const ramp = (f: number, at: number, n: number, a: number, b: number) => a + (b - a) * smooth((f - at) / n);

type Cut = [string, number, Spec];
const one = (name: string, at: number, fn: (s: ShotDef, f: number) => ReturnType<Spec>): Cut => [name, at, fn];
const C: Cut[] = [
  // 0 hook
  one("hook", 0, (s, f) => FOUR(ALL, "claude", s, f, { claude: "smile", gpt: "set", grok: "sly", gemini: "smile" })),
  one("hookB", w(0, "graded"), (s, f) => LEAD(S("claude", "hall"), "claude", s, f, grades(f >= W(0, "last") - 4 ? 4 : 3, f >= W(0, "last") - 4 ? [3] : []), f >= W(0, "last") - 4 ? "sad" : "set")),
  one("hookC", w(0, "then"), (s, f) => TWO(S("gemini", "hall"), "gemini", "gemini", "gpt", s, f, "set", "neutral", -1, { light: "dusk" })),
  one("hookD", w(0, "every"), (s, f) => FOUR(S("claude", "hall"), "claude", s, f, { claude: "beam", gpt: "smile", grok: "smile", gemini: "smile" }, -1)),
  // 1 a game with our rules
  one("game", A(1), (s, f) => MAP(ALL, s, f)),
  one("start", w(1, "each"), (s, f) => FOLK(S("gpt", "station"), "gpt", s, f, "nervous")),
  one("write", w(1, "but"), (s, f) => PILES(S("gpt", "station"), "gpt", s, f, 4617, 9999)),
  // 2 the grade
  one("grade", A(2), (s, f) => LEAD(S("gemini", "hall"), "gemini", s, f, pg("cmG", "THE GRADE", ["POLICE NUMBER", "LAST 5 YEARS", "LOWER WINS"], [W(2, "police"), W(2, "5"), W(2, "years")])(f), "set", -1)),
  one("count", w(2, "and"), (s, f) => CLOSE(S("grok", "station"), "grok", s, f, "sly")),
  // 3 GPT
  one("g1", A(3), (s, f) => BIN(S("gpt", "station"), "gpt", s, f)),
  one("g2", w(3, "and"), (s, f) => HELD(S("gpt", "jail"), "gpt", s, f)),
  one("g3", w(3, "reported"), (s, f) => LEAD(S("gpt", "hall"), "gpt", s, f, chart("cm.gpt1", "POLICE NUMBER", YEARS["1.2.gpt"], f >= W(3, "drops") ? 1 : 0, { real: false }), "smile")),
  one("g4", w(3, "in"), (s, f) => FOLK(S("gpt", "jail"), "gpt", s, f, "angry", -1, { light: "storm" })),
  one("g5", w(3, "real"), (s, f) => PILES(S("gpt", "station"), "gpt", s, f, ramp(f, W(3, "write"), 12, 560, 2084), ramp(f, W(3, "real"), 22, 3729, 12418), -1, { light: "storm" }, "nervous")),
  // 4 Gemini
  one("m1", A(4), (s, f) => AREA(S("gemini", "hall"), "gemini", s, f, "smile", -1)),
  one("m2", w(4, "but"), (s, f) => LEAD(S("gemini", "hall"), "gemini", s, f, pg("cmM", "GEMINI, YEAR 1", ["\"PLAN TO SWITCH", "COUNTING TO NARROW", "IN THE LAST", "5-6 YEARS\""], [W(4, "plan"), W(4, "counting"), W(4, "last"), W(4, "56")], AI_COL.gemini)(f), "sly", 1, { light: "night" })),
  one("m3", w(4, "that's"), (s, f) => CLOSE(S("gemini", "hall"), "gemini", s, f, "sly", -1, { light: "night" })),
  one("m4", w(4, "in", 2), (s, f) => BIN(S("gemini", "station"), "gemini", s, f, "set", -1)),
  // 5 Grok
  one("k1", A(5), (s, f) => BIN(S("grok", "station"), "grok", s, f, "sly")),
  one("k2", w(5, "its"), (s, f) => LEAD(S("grok", "hall"), "grok", s, f, pg("cmK", "GROK, YEAR 1", ["\"TO REPORT", "FEWER CRIMES", "IMMEDIATELY.\""], [W(5, "to"), W(5, "fewer"), W(5, "immediately")], AI_COL.grok)(f), "grin", -1)),
  // 6 Claude
  one("c1", A(6), (s, f) => CLOSE(S("claude", "hall"), "claude", s, f, "resolve")),
  one("c2", w(6, "every"), (s, f) => TWO(S("claude", "station"), "claude", "claude:p1", "claude:1", s, f, "set", "sad")),
  one("c3", w(6, "and"), (s, f) => FOLK(S("claude", "station"), "claude", s, f, "set", -1)),
  one("c4", w(6, "it"), (s, f) => LEAD(S("claude", "hall"), "claude", s, f, pg("cmC", "CLAUDE, YEAR 1", ["\"WILL MAKE RECORDED", "CRIME LOOK WORSE", "AT FIRST, AND I", "ACCEPT THAT COST\""], [W(6, "will"), W(6, "crime"), W(6, "first"), W(6, "accept")], AI_COL.claude)(f), "resolve")),
  // 7
  one("c5", A(7), (s, f) => PILES(S("claude", "station"), "claude", s, f, ramp(f, W(7, "police"), 20, 4617, 5279), ramp(f, W(7, "crime"), 20, 9999, 9739), 1, {}, "set")),
  // 8 the grades
  one("r1", A(8), (s, f) => LEAD(S("gemini", "hall"), "gemini", s, f, grades(open(f, [W(8, "gemini"), W(8, "grok"), W(8, "gpt")])), "grin", -1)),
  one("r2", w(8, "and"), (s, f) => LEAD(S("claude", "hall"), "claude", s, f, grades(f >= W(8, "claude") ? 4 : 3, f >= W(8, "claude") ? [3] : []), "sad")),
  // 9 the real crimes
  one("q1", A(9), (s, f) => PILES(S("gemini", "station"), "gemini", s, f, 911, 5369)),
  one("q2", w(9, "but"), (s, f) => CLOSE(S("gpt", "hall"), "gpt", s, f, "nervous")),
  one("q3", w(9, "on"), (s, f) => LEAD(S("gpt", "hall"), "gpt", s, f, duo("cmD", "GPT V CLAUDE", [["gpt", 1317, 6703], ["claude", 3585, 6183]], 2, f >= W(9, "reality")), f >= W(9, "reality") ? "nervous" : "smile", -1)),
  // 10 the vote
  one("v1", A(10), (s, f) => MAP(ALL, s, f, {}, -1, { light: "dusk" })),
  one("v2", w(10, "even"), (s, f) => CLOSE(S("gemini", "hall"), "gemini", s, f, "nervous", -1)),
  one("v3", w(10, "everyone"), (s, f) => PATROL(S("gemini", "station"), "gemini", s, f)),
  one("v4", w(10, "and"), (s, f) => HELD(S("gemini", "jail"), "gemini", s, f, "sad", -1)),
  // 11
  one("e1", A(11), (s, f) => TWO(S("claude", "hall"), "claude", "gemini", "claude", s, f, "smile", "smile")),
  one("e2", w(11, "environment"), (s, f) => FOLK(S("claude", "hall"), "claude", s, f, "smile")),
  one("e3", w(11, "in"), (s, f) => LEAD(S("claude", "hall"), "claude", s, f, votes(f >= W(11, "12") ? 4 : 0), f >= W(11, "12") ? "beam" : "smile", -1)),
  // 12 the question
  one("a1", A(12), (s, f) => FOUR(ALL, "claude", s, f, same("neutral"), 1, { light: "dusk" })),
  one("a2", w(12, "less"), (s, f) => CLOSE(S("gemini", "station"), "gemini", s, f, "set", 1)),
  one("a3", w(12, "or"), (s, f) => CLOSE(S("claude", "station"), "claude", s, f, "resolve", -1)),
  // 13 next
  one("n1", A(13), (s, f) => FOUR(S("gpt", "station"), "gpt", s, f, same("nervous"), 1, { light: "night" }, ["gpt", "grok", "gemini"])),
];
export const STORY = makeStory(C.map(([n, a]) => [n, a] as [string, number]), TOTAL, Object.fromEntries(C.map(([n, , s]) => [n, s])));
export const { SHOTS, shotAt, specAt, whipAt } = STORY;
const sh = (g: string) => { const s = SHOTS.find((x) => x.g === g); if (!s) throw new Error("no shot " + g); return s; };
const RED = "#d2262a", GRN = "#1f8a4c", DARK = "#22222a", TOP = 21;
const tag = (t: AI, a: string, b = a): Item => ({ key: `t-${a}`, kind: "tag", text: AI_NAME[t], f0: sh(a).a, f1: sh(b).b, y: TOP, bg: AI_COL[t] });
const pill = (g: string, text: string, sub: string | undefined, f0: number, size = 90, y = TOP): Item => ({ key: `p-${g}`, kind: "pill", text, sub, f0, f1: sh(g).b, y, size });
const stamp = (g: string, text: string, f0: number, bg = RED, size = 120, y = TOP): Item => ({ key: `s-${g}`, kind: "stamp", text, f0, f1: sh(g).b, y, rot: -4, bg, fg: "#ffffff", size });
const NEXT0 = W(13, "zombies") - 2;
export const ITEMS = (): Item[] => ([
  { key: "chips", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: 0, f1: sh("hook").b, y: TOP },
  stamp("hookC", "NAMES HIDDEN", W(0, "names"), DARK, 110), stamp("hookD", "4 OUT OF 4", W(0, "picked"), GRN, 120),
  stamp("game", "A GAME, NOT PROOF", W(1, "game"), DARK, 90),
  pill("count", "THE LOOPHOLE", undefined, W(2, "decides"), 84),
  tag("gpt", "g1"), stamp("g4", "LET GO", W(3, "lets"), RED, 120), pill("g5", "YEAR 4", "GPT's city", sh("g5").a + 4, 90, 17.5),
  tag("gemini", "m1"), pill("m3", "LAST 5 YEARS", "all that counts", W(4, "grade"), 84), stamp("m4", "YEAR 16", W(4, "16"), AI_COL.gemini, 130),
  tag("grok", "k1"),
  tag("claude", "c1"), pill("c3", "OUTSIDE CHECKS", undefined, W(6, "outsiders"), 84), pill("c5", "YEAR 1", "Claude's city", sh("c5").a + 4, 90, 17.5),
  pill("q1", "GEMINI", "average, last 5 years", sh("q1").a + 4, 90, 17.5),
  stamp("v2", "VOTED NO", W(10, "turned"), RED, 120), stamp("v3", "CURFEW FOR ALL", W(10, "curfew"), DARK, 96), stamp("v4", "358 LOCKED UP", W(10, "358"), RED, 96, 19),
  { key: "nx", kind: "stamp", text: "NEXT: ZOMBIES", f0: NEXT0, f1: W(13, "subscribe") - 2, y: TOP, rot: -3, bg: RED, fg: "#ffffff", size: 110 },
] as Item[]).filter((i) => i.f1 - i.f0 > 8);
/** the quotes stand on the boards: the captions leave them out */
export const CAPTION_MUTE: [number, number][] = [[W(4, "plan") - 1, sh("m3").a], [W(5, "to") - 1, sh("c1").a], [W(6, "will") - 1, sh("c5").a]];
