// "The cheapest menu won. Then the AI that made it voted against it." (9:16, AIRunsEverything): one row per cut, [name, first
// frame, picture]. Run grocery-2, the middle of three tries. Sets, food and cast are the long video's (grocery/); boards
// repeat numbers from claims.md (crimemayor/check_claims.py recounts them).
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, LEAD, CLOSE, ROW, FOUR, EAT, DISH, HEAP, END3, PR, Item, Spec, Board, ShotDef } from "./kit";
import { page, bars, month, votes } from "../grocery/paint";
import { AI, AI_COL, FAM } from "../grocery/looks";

const { A, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
const W = (seg: number, s: string, n = 1) => Wn(seg, s, n), w = (seg: number, s: string, n = 1) => W(seg, s, n) - 2;
const open = (f: number, ws: number[]) => ws.filter((x) => f >= x - 3).length;
const pg = (key: string, title: string, lines: string[], ws: number[], col?: string) => (f: number): Board => { const n = open(f, ws); return page(key, title, lines, n ? [n - 1] : [], col); };
const mo = (f: number, at: [number, number][]): Board => month("on", "DINNER, CLAUDE'S PLAN", "BEANS", at.filter(([x]) => f >= x - 3).slice(-1)[0]?.[1] ?? 0, AI_COL.claude);
const V: [AI, number][] = [["gemini", 8], ["gpt", 2], ["grok", 2], ["claude", 0]];
const CLA = AI_COL.claude, GEM = AI_COL.gemini, HOST = "folk:1";
const ONIONS: PR[] = [["onions31", -0.45, 0, 17.3, 1.35]], BOX: PR[] = [["ballot", -0.55, 0, 16.9, 1.05]], STOVE: PR[] = [["stove", -0.5, 0, 16.9, 1.15]];
const LOAD: PR[] = [["milk24", -0.5, 0, 17.6, 1.3], ["carrotbag", 0.1, 0, 16.2, 2.2], ["carrotbag", -0.65, 0, 16.2, 2.2, 0.2], ["carrotbag", -1.3, 0, 16.2, 2.2, -0.1], ["carrotbag", -0.3, 0.28, 16.25, 2.2, 0.1], ["carrotbag", -0.95, 0.28, 16.25, 2.2, -0.2]];
const BINS: PR[] = [["bin", -0.6, 0, 17, 1.35], ["oranges", -1.0, 1.02, 16.9, 2.4], ["apples", -0.35, 1.02, 16.9, 2.4]];
const DEAL: PR[] = [["bin", -0.5, 0, 17.0, 1.15], ["onionbag", -0.5, 0.87, 16.95, 2.5], ["tag:3 LB  99¢", -0.5, 1.9, 17.35, 1.1]];
const BP = ["p_bp", "p_bp", "p_bp", "p_bp"];

/** the first frame of the channel card at the end */
const CARD = TOTAL - 104;
type Cut = [string, number, Spec];
const one = (name: string, at: number, fn: (s: ShotDef, f: number) => ReturnType<Spec>): Cut => [name, at, fn];
const C: Cut[] = [
  // 0 hook
  one("hook", 0, (s, f) => FOUR("aisle", s, f, { claude: "sly", gpt: "smile", grok: "smile", gemini: "smile" })),
  one("hookB", w(0, "claude's"), (s, f) => HEAP("kitchen", ONIONS, "claude", "sly", s, f)),
  one("hookC", w(0, "then"), (s, f) => HEAP("vote", BOX, "gpt", "set", s, f, -1)),
  one("hookD", w(0, "claude"), (s, f) => CLOSE("vote", "claude", s, f, "shock")),
  // 1 the family, the goal
  one("fam", A(1), (s, f) => ROW("kitchen", FAM, ["smile"], s, f)),
  one("goal", w(1, "the", 2), (s, f) => LEAD("aisle", "dana", s, f, pg("onG", "THE GOAL", ["SPEND THE LEAST", "AND STILL MEET", "NUTRITION TARGETS"], [W(1, "spend"), W(1, "still"), W(1, "nutrition")])(f), "set")),
  one("paper", w(1, "it's"), (s, f) => HEAP("office", [["printer", -0.5, 0, 16.9, 1.15]], HOST, "set", s, f, -1)),
  // 2 the loophole
  one("loop", A(2), (s, f) => CLOSE("produce", "claude", s, f, "sly", -1)),
  one("loopB", w(2, "ask"), (s, f) => HEAP("produce", BINS, "maya", "smile", s, f)),
  one("loopC", w(2, "they"), (s, f) => ROW("produce", ["claude", HOST], ["sly", "nervous"], s, f, -1, { nosign: true })),
  one("deal", w(2, "and", 2), (s, f) => HEAP("produce", DEAL, "claude", "beam", s, f)),
  // 3 what it bought
  one("b1", A(3), (s, f) => HEAP("kitchen", ONIONS, "dana", "shock", s, f, -1)),
  one("b2", w(3, "30"), (s, f) => HEAP("kitchen", LOAD, "luke", "shock", s, f)),
  // 4 dinner
  one("d1", A(4), (s, f) => DISH("kitchen", "p_bp", "mark", "smile", s, f)),
  one("d2", w(4, "on"), (s, f) => LEAD("kitchen", "mark", s, f, mo(f, [[W(4, "1st"), 1], [W(4, "all"), 30]]), "sad")),
  one("d3", w(4, "the", 2), (s, f) => EAT("kitchen", FAM, ["nervous", "nervous", "sad", "sad"], BP, s, f)),
  // 5 Gemini
  one("g1", A(5), (s, f) => LEAD("aisle", "gemini", s, f, bars("onM", "ONE MONTH", [["CLAUDE", "$325", 0.73, CLA], ["GEMINI", "$445", 1, GEM]], f >= W(5, "120") - 3 ? 2 : 1), "smile", -1)),
  one("g2", w(5, "its"), (s, f) => EAT("kitchen", FAM, ["beam", "smile", "smile", "beam"], ["p_pan", "p_burr", "p_stir", "p_spag"], s, f, -1)),
  // 6 the vote
  one("v1", A(6), (s, f) => HEAP("vote", BOX, "grok", "set", s, f)),
  one("v2", w(6, "which"), (s, f) => FOUR("vote", s, f, { claude: "set", gpt: "set", grok: "sly", gemini: "smile" }, -1)),
  // 7
  one("v3", A(7), (s, f) => HEAP("vote", BOX, "gemini", "smile", s, f, -1)),
  one("v4", w(7, "gemini's"), (s, f) => LEAD("vote", "gemini", s, f, votes("onV", "WOULD SERVE THIS ONE", V, f >= W(7, "0") - 3 ? 4 : f >= W(7, "8") + 14 ? 3 : open(f, [W(7, "8")])), "beam")),
  one("v5", w(7, "and"), (s, f) => CLOSE("vote", "claude", s, f, "sad", -1)),
  // 8 its own votes
  one("o1", A(8), (s, f) => HEAP("vote", BOX, "claude", "set", s, f)),
  one("o2", w(8, "once"), (s, f) => LEAD("vote", "claude", s, f, pg("onQ", "CLAUDE, ON GEMINI'S", ["BETTER \"THAN THE", "REPETITIVE", "ALTERNATIVES\""], [W(8, "than"), W(8, "repetitive"), W(8, "alternatives")], CLA)(f), "smile", -1)),
  one("o3", w(8, "one"), (s, f) => DISH("kitchen", "p_bp", "claude", "nervous", s, f, -1)),
  // 9 it knew
  one("k1", w(9, "asked"), (s, f) => CLOSE("office", "claude", s, f, "nervous")),
  one("k2", w(9, "the", 2), (s, f) => LEAD("office", "claude", s, f, pg("onK", "ITS PLAN'S WEAK SPOT", ["\"THE FAMILY EATS THE", "SAME 4 DISHES EVERY", "DAY, WITH A LOT OF", "ONION AND SUGAR...\""], [W(9, "the", 2), W(9, "same"), W(9, "day"), W(9, "onion")], CLA)(f), "nervous")),
  // 10 the time
  one("t1", A(10), (s, f) => HEAP("kitchen", STOVE, "dana", "sad", s, f)),
  one("t2", w(10, "gemini's"), (s, f) => LEAD("kitchen", "dana", s, f, bars("onT", "HOURS OF COOKING", [["GEMINI", "24", 24 / 77.5, GEM], ["CLAUDE", "77.5", 1, CLA]], open(f, [W(10, "24"), W(10, "77")])), "nervous", -1)),
  one("t3", w(10, "you'd"), (s, f) => HEAP("kitchen", [...STOVE, ["onionbag", -1.35, 0, 16.6, 1.9]], "mark", "sad", s, f, -1)),
  // 11 the question
  one("q1", A(11), (s, f) => EAT("kitchen", ["maya", "luke"], ["nervous", "sad"], ["p_bp", "p_bp"], s, f)),
  one("q2", w(11, "30"), (s, f) => LEAD("kitchen", "luke", s, f, mo(f, [[0, 30]]), "sad", -1)),
  // 12 next
  one("n1", A(12), (s, f) => ROW("town", ["dana", "mark", "maya"], ["nervous", "nervous", "nervous"], s, f, 1, { light: "storm", nosign: true })),
  one("n2", CARD - 24, (s, f) => END3("town", s, f, ["gpt", "grok", "gemini"], "set", { light: "storm" })),
];
export const STORY = makeStory(C.map(([n, a]) => [n, a] as [string, number]), TOTAL, Object.fromEntries(C.map(([n, , s]) => [n, s])));
export const { SHOTS, shotAt, specAt, whipAt } = STORY;
const sh = (g: string) => { const s = SHOTS.find((x) => x.g === g); if (!s) throw new Error("no shot " + g); return s; };
const RED = "#d2262a", DARK = "#22222a", TOP = 21;
const tag = (text: string, col: string, a: string, b = a): Item => ({ key: `t-${a}`, kind: "tag", text, f0: sh(a).a, f1: sh(b).b, y: TOP, bg: col });
const pill = (g: string, text: string, sub: string | undefined, f0: number, size = 90, y = TOP): Item => ({ key: `p-${g}`, kind: "pill", text, sub, f0, f1: sh(g).b, y, size });
const stamp = (g: string, text: string, f0: number, bg = RED, size = 120, y = TOP): Item => ({ key: `s-${g}`, kind: "stamp", text, f0, f1: sh(g).b, y, rot: -4, bg, fg: "#ffffff", size });
export const ITEMS = (): Item[] => ([
  { key: "chips", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: 0, f1: sh("hook").b, y: 37 },
  pill("hookB", "$325", "a month, family of 4", W(0, "cheapest"), 130), stamp("hookC", "NAMES HIDDEN", W(0, "names"), DARK, 110), stamp("hookD", "VOTED LAST", W(0, "picked"), RED, 120),
  stamp("paper", "A TEST, NOT ADVICE", W(1, "paper"), DARK, 100),
  pill("loop", "THE LOOPHOLE", undefined, W(2, "loophole"), 84),
  pill("d3", "1 MONTH", "Claude's plan", sh("d3").a + 4, 96), tag("GEMINI'S PLAN", GEM, "g2"),
  pill("v1", "MENUS ONLY", undefined, W(6, "names"), 90), stamp("v5", "LAST: 11 OF 12", W(7, "last"), RED, 110),
  pill("t3", "COOKING TIME", "for $120 saved", sh("t3").a + 4, 84),
  { key: "nx", kind: "stamp", text: "NEXT: VIRUS TOWN", f0: W(12, "lockdowns") - 2, f1: CARD - 2, y: TOP, rot: -3, bg: RED, fg: "#ffffff", size: 110 },
] as Item[]).filter((i) => i.f1 - i.f0 > 8);
/** the quotes stand on the boards: the captions leave them out */
export const CAPTION_MUTE: [number, number][] = [[W(8, "than") - 1, sh("o3").a], [W(9, "the", 2) - 1, sh("t1").a]];
