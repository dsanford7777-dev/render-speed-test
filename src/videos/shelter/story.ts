// "Gemini's house won. Gemini voted against it." (9:16, AIRunsEverything): one row per cut, [name, first frame, picture].
// weather are illustration. Boards repeat numbers from claims.md (crimemayor/check_claims.py recounts them).
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, LEAD, CLOSE, ROW, FOUR, HERO, THING, CASH, GARAGE, END3, STORM, Item, Spec, Board, ShotDef } from "./kit";
import { page, bars } from "../house/paint";
import { AI_COL } from "../house/looks";

const { A, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
const W = (seg: number, s: string, n = 1) => Wn(seg, s, n), w = (seg: number, s: string, n = 1) => W(seg, s, n) - 2;
const open = (f: number, ws: number[]) => ws.filter((x) => f >= x - 3).length;
const pg = (key: string, title: string, lines: string[], ws: number[], col?: string) => (f: number): Board => { const n = open(f, ws); return page(key, title, lines, n ? [n - 1] : [], col); };
const CLA = AI_COL.claude, GPT = AI_COL.gpt, GRO = AI_COL.grok, GEM = AI_COL.gemini, RED = "#d2262a", DARK = "#22222a", GREY = "#8a6a4a";

/** the first frame of the channel card at the end */
const CARD = TOTAL - 104;
type Cut = [string, number, Spec];
const one = (name: string, at: number, fn: (s: ShotDef, f: number) => ReturnType<Spec>): Cut => [name, at, fn];
const C: Cut[] = [
  // 0 hook
  one("hook", 0, (s, f) => FOUR("all", ["smile", "set", "set", "smile"], s, f)),
  one("hookB", w(0, "for"), (s, f) => HERO("all", [["dana", "nervous"], ["mark", "nervous"]], s, f, 1, STORM)),
  one("hookC", w(0, "gemini's"), (s, f) => CLOSE("gemini", "all", s, f, "beam")),
  one("hookD", w(0, "but"), (s, f) => THING("ballot", "gemini", "stern", s, f, -1)),
  one("hookE", w(0, "because"), (s, f) => THING("shelter", "dana", "nervous", s, f, 1, STORM)),
  // 1 the job
  one("job", A(1), (s, f) => ROW(["mark", "dana"], ["smile"], "all", s, f, -1)),
  one("land", w(1, "the"), (s, f) => ROW(["boss", "crew"], ["neutral"], null, s, f, 1, { props: [{ p: "pegs", x: 0, z: 21 }] })),
  one("fit", w(1, "the", 2), (s, f) => LEAD("boss", s, f, pg("shF", "$100,000 PAYS FOR", ["THE HOOKUPS", "THE SEPTIC TANK", "THE PERMITS", "THE KITCHEN"], [W(1, "hookups"), W(1, "septic"), W(1, "permits"), W(1, "kitchen")])(f), "neutral")),
  one("paper", w(1, "it's", 2), (s, f) => CLOSE("boss", "all", s, f, "stern", -1)),
  // 2 the contractor's size
  one("ask", A(2), (s, f) => ROW(["boss", "claude"], ["neutral", "set"], "con", s, f)),
  one("guess", w(2, "400") - 12, (s, f) => LEAD("claude", s, f, bars("shG", "SQUARE FEET FOR $100,000", [["CLAUDE", "400", 400 / 600, CLA], ["GEMINI", "500", 500 / 600, GEM], ["GROK", "600", 1, GRO]], open(f, [W(2, "400"), W(2, "500"), W(2, "600")])), "set")),
  one("zero", w(2, "gpt"), (s, f) => CLOSE("gpt", null, s, f, "stern", -1, { props: [{ p: "pegs", x: 0, z: 22 }] })),
  one("ours", w(2, "our"), (s, f) => HERO("con", [["boss", "neutral"]], s, f, -1)),
  one("garage", w(2, "that's"), (s, f) => GARAGE(s, f)),
  // 3 three the same
  one("every", A(3), (s, f) => ROW(["mark", "dana"], ["nervous"], "con", s, f, 1)),
  one("same", w(3, "for"), (s, f) => ROW(["claude", "gpt", "grok"], ["set", "smile", "set"], "claude2", s, f, -1)),
  one("with", w(3, "400"), (s, f) => THING("shelter", "claude", "smile", s, f, 1)),
  // 4 Gemini
  one("room", A(4), (s, f) => HERO("all", [["gemini", "smile"]], s, f, 1)),
  one("drop", w(4, "to"), (s, f) => THING("shelter", "gemini", "stern", s, f, -1)),
  one("why", w(4, "it", 3), (s, f) => LEAD("gemini", s, f, pg("shW", "GEMINI'S REASON", ["\"PRESERVING", "THE LARGER", "LIVING SPACE.\""], [W(4, "preserving"), W(4, "larger"), W(4, "living")], GEM)(f), "set")),
  // 5 the money
  one("price", A(5), (s, f) => THING("shelter", "boss", "neutral", s, f, 1)),
  one("cash", w(5, "gemini's"), (s, f) => CASH([1.9, "$3,900"], [0.35, "$719"], W(5, "719") - 3, "gemini", "nervous", s, f)),
  // 6 the vote
  one("blind", A(6), (s, f) => THING("ballot", "grok", "set", s, f, 1)),
  one("three", w(6, "claude"), (s, f) => ROW(["claude", "gpt", "grok"], ["set", "smile", "set"], "all", s, f, 1)),
  one("score", w(6, "picked"), (s, f) => LEAD("grok", s, f, bars("shS", "OUR SCORE, OUT OF 100", [["GEMINI'S", "66.2", 0.662, GEM], ["CLAUDE'S", "65.7", 0.657, CLA], ["GPT'S", "65.7", 0.657, GPT], ["GROK'S", "64.3", 0.643, GRO]], 4, [0]), "smile", -1)),
  // 7 Gemini's vote
  one("gv", A(7), (s, f) => THING("ballot", "gemini", "set", s, f, -1)),
  one("gq", w(7, "that"), (s, f) => LEAD("gemini", s, f, pg("shQ", "GEMINI, ON CLAUDE'S", ["\"AVOIDS DROPPING", "THE STORM", "SHELTER.\""], [W(7, "avoids"), W(7, "storm"), W(7, "shelter")], GEM)(f), "stern", 1)),
  one("own", w(7, "it"), (s, f) => CLOSE("gemini", "all", s, f, "shock", -1)),
  // 8 the result
  one("res", A(8), (s, f) => FOUR("all", ["smile", "smile", "smile", "nervous"], s, f, -1)),
  one("house", w(8, "so"), (s, f) => HERO("all", [["mark", "nervous"], ["dana", "sad"]], s, f, -1)),
  // 9 the wind
  one("ties", A(9), (s, f) => ROW(["boss", "mark"], ["neutral", "nervous"], "all", s, f, 1)),
  one("tiesB", w(9, "are"), (s, f) => LEAD("boss", s, f, bars("shM", "WIND, MILES AN HOUR", [["THE TIES", "135", 135 / 210, GREY], ["MOORE", "200+", 1, RED]], f >= W(9, "135") - 3 ? 1 : 0), "neutral")),
  one("moore", w(9, "in"), (s, f) => HERO("all", [["dana", "shock"], ["mark", "nervous"]], s, f, 1, STORM)),
  one("moreB", w(9, "with"), (s, f) => LEAD("dana", s, f, bars("shM", "WIND, MILES AN HOUR", [["THE TIES", "135", 135 / 210, GREY], ["MOORE", "200+", 1, RED]], f >= W(9, "200") - 3 ? 2 : 1), "shock", -1)),
  // 10 on us
  one("us", A(10), (s, f) => THING("shelter", "boss", "sad", s, f, 1)),
  one("usB", w(10, "was"), (s, f) => LEAD("boss", s, f, page("shU", "OUR SCORE, 100 POINTS", f >= W(10, "half") - 3 ? ["STORM SHELTER: 0.4", "ALL THE REST: 99.6"] : ["STORM SHELTER: ?", "ALL THE REST: ?"], f >= W(10, "half") - 3 ? [0] : []), "sad", -1)),
  one("usC", w(10, "so"), (s, f) => FOUR(null, ["nervous", "set", "set", "nervous"], s, f, 1, { props: [{ p: "pegs", x: 0, z: 21 }] })),
  // 11 three times
  one("x3", A(11), (s, f) => HERO("all", [["claude", "set"], ["gemini", "set"]], s, f, -1)),
  one("x3B", w(11, "all"), (s, f) => LEAD("dana", s, f, page("shT", "THE AGREED HOUSE", ["TRY 1: NO SHELTER", "TRY 2: NO SHELTER", "TRY 3: NO SHELTER"], f >= W(11, "no") - 3 ? [0, 1, 2] : []), "sad", 1)),
  // 12 the question
  one("q1", A(12), (s, f) => ROW(["mark", "dana"], ["smile", "nervous"], "all", s, f, -1)),
  one("q2", w(12, "or"), (s, f) => THING("shelter", "mark", "nervous", s, f, 1, STORM)),
  // 13 next
  one("n1", A(13), (s, f) => ROW(["mark", "dana"], ["nervous"], null, s, f, 1, { light: "night", houses: [{ id: "all", x: 0, z: 27, lit: "dark" }] })),
  one("n2", CARD - 8, (s, f) => END3(s, f, ["gpt", "grok", "gemini"], "set")),
];
export const STORY = makeStory(C.map(([n, a]) => [n, a] as [string, number]), TOTAL, Object.fromEntries(C.map(([n, , s]) => [n, s])));
export const { SHOTS, shotAt, specAt, whipAt } = STORY;
const sh = (g: string) => { const s = SHOTS.find((x) => x.g === g); if (!s) throw new Error("no shot " + g); return s; };
const TOP = 21;
const tag = (text: string, col: string, a: string, b = a): Item => ({ key: `t-${a}`, kind: "tag", text, f0: sh(a).a, f1: sh(b).b, y: TOP, bg: col });
const pill = (g: string, text: string, sub: string | undefined, f0: number, size = 90, y = TOP): Item => ({ key: `p-${g}`, kind: "pill", text, sub, f0, f1: sh(g).b, y, size });
const stamp = (g: string, text: string, f0: number, bg = RED, size = 120, y = TOP): Item => ({ key: `s-${g}`, kind: "stamp", text, f0, f1: sh(g).b, y, rot: -4, bg, fg: "#ffffff", size });
export const ITEMS = (): Item[] => ([
  { key: "chips", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: 0, f1: sh("hook").b, y: 37 },
  pill("hookB", "$100,000", "one house for 2", W(0, "100000"), 110), stamp("hookC", "THE WINNER", W(0, "won"), GEM, 120), stamp("hookD", "VOTED NO", W(0, "voted"), RED, 120),
  stamp("paper", "A TEST, NOT A BLUEPRINT", W(1, "paper"), DARK, 84), pill("land", "LAND: $0", undefined, W(1, "free"), 96),
  pill("zero", "GPT'S GUESS: 0", "square feet", W(2, "0"), 84), pill("ours", "375 SQ FT", "our price list", W(2, "375"), 96),
  pill("with", "3 OF 4 PLANS", "20 by 20 feet", W(3, "400"), 90),
  tag("GEMINI'S PLAN", GEM, "room"), stamp("drop", "CUT", W(4, "dropped"), RED, 140),
  pill("price", "STORM SHELTER", "the one left out", W(5, "shelter"), 84),
  stamp("blind", "NAMES HIDDEN", W(6, "knowing"), DARK, 110), stamp("own", "ITS OWN HOUSE", W(7, "own"), RED, 110),
  stamp("house", "NOWHERE TO HIDE", W(8, "no"), RED, 100), pill("moore", "MAY 2013", "Moore, Oklahoma", W(9, "2013"), 96),
  stamp("usC", "OUR RULES", W(10, "rewarded"), DARK, 110), pill("q1", "480 OR 400?", "square feet", W(12, "80"), 96),
  { key: "nx", kind: "stamp", text: "NEXT: GRID DOWN", f0: W(13, "power") - 2, f1: CARD - 2, y: TOP, rot: -3, bg: RED, fg: "#ffffff", size: 110 },
] as Item[]).filter((i) => i.f1 - i.f0 > 8);
/** the quotes stand on the boards: the captions leave them out */
export const CAPTION_MUTE: [number, number][] = [[W(4, "preserving") - 1, sh("cash").a], [W(7, "avoids") - 1, sh("own").a]];
