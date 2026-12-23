// "BYU beat Notre Dame" (AIRunsEverything Short): the shots, on the shared football set. Sources: claims.md.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, bracket, desk, host, coach, coaches, screen, Item, Spec, Vid } from "../easyfb/kit";
import { asBoard as SB } from "../easyfb/bracket";
import { AI_COL } from "../easyfb/paint";
import { BYUWINS, NDWINS, SCORE, BOTH, GROKB, GPTB, RULES } from "../easyfb/boards";

const VID: Vid = { name: "EasyByu", teams: ["BYU", "Notre Dame"] };
const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
const BR = bracket(VID), DESK = desk(VID), HOST = host(VID), COACH = coach(VID), COACHES = coaches(VID), SCREEN = screen(VID);
const SITAKE = "coach:Sitake:headset", FREEMAN = "coach:Freeman:headset";
const cut = (f: number, f0: number, n: number, step: number) => Math.max(0, Math.min(n, Math.floor((f - f0) / step) + 1));

const CUTS: [string, number][] = [
  // 0: BYU beat Notre Dame. 28 to 24. So why did every AI put Notre Dame in the playoff, and leave BYU out?
  ["hook", 0], ["hScore", W(0, "28") - 2], ["hNd", W(0, "so") - 2], ["hOut", W(0, "and") - 2],
  // 1: Here's the rule. We erased every win over a team without a winning record. Every loss stays. 4 AI models picked the bracket, 3 tries each.
  ["rHost", A(1)], ["rule", W(1, "we") - 2], ["four", W(1, "4") - 2],
  // 2: BYU went in at 10 and 2. 8 wins vanish. That leaves 2 and 2.
  ["byu", A(2)], ["byuW", W(2, "8") - 2], ["byuR", W(2, "that") - 2],
  // 3: Notre Dame went in at 11 and 1. 7 wins vanish. That leaves 4 and 1. And the one loss? BYU.
  ["nd", A(3)], ["ndW", W(3, "7") - 2], ["ndR", W(3, "that") - 2], ["ndL", W(3, "loss") - 8],
  // 4: With every win counted, BYU made 9 of 12 brackets. Grok said it had "the field's best signature win": beating Notre Dame.
  ["full", A(4)], ["grok", W(4, "grok") - 2], ["grokQ", W(4, "field's") - 4],
  // 5: With the easy wins gone, BYU made none. It wasn't even in the first four out. Notre Dame made all 12. GPT wrote: "the BYU loss is the lone blemish."
  ["gone", A(5)], ["not4", W(5, "it") - 2], ["all12", W(5, "notre") - 2], ["gptQ", W(5, "gpt") - 2],
  // 6: So what should count more: the head-to-head, or the better record? Who would you put in?
  ["end", A(6)], ["who", W(6, "who") - 2],
];
const SPECS: Record<string, Spec> = {
  hook: (s, f) => COACHES(s, f, [SITAKE, "grin"], [FREEMAN, "dazed"], 1, W(0, "beat")),
  hScore: (s, f) => SCREEN(s, f, SB(SCORE), W(0, "24")),
  hNd: (s, f) => COACH(s, f, FREEMAN, -6, "grin", -1, W(0, "playoff")),
  hOut: (s, f) => COACH(s, f, SITAKE, 6, "dazed", 1, W(0, "out")),
  rHost: (s, f) => HOST(s, f, "ai:gpt", "smile", 1, W(1, "rule")),
  rule: (s, f) => BR(s, f, RULES(f >= Wn(1, "every", 2)), -1, W(1, "erased")),
  four: (s, f) => DESK(s, f, { "ai:claude": "smile", "ai:gpt": "set", "ai:grok": "smile", "ai:gemini": "set" }, 1, W(1, "4")),
  byu: (s, f) => COACH(s, f, SITAKE, 6, "neutral", 1, W(2, "10")),
  byuW: (s, f) => BR(s, f, BYUWINS(cut(f, W(2, "8") + 2, 8, 3), f >= W(2, "8") + 26 ? ["Arizona", "Notre Dame"] : []), 1, W(2, "vanish")),
  byuR: (s, f) => COACH(s, f, SITAKE, 6, "dazed", -1, W(2, "leaves")),
  nd: (s, f) => COACH(s, f, FREEMAN, -6, "set", -1, W(3, "11")),
  ndW: (s, f) => BR(s, f, NDWINS(cut(f, W(3, "7") + 2, 7, 3), f >= W(3, "7") + 23), -1, W(3, "vanish")),
  ndR: (s, f) => COACH(s, f, FREEMAN, -6, "smile", 1, W(3, "leaves")),
  ndL: (s, f) => SCREEN(s, f, SB(SCORE), W(3, "byu")),
  full: (s, f) => BR(s, f, BOTH("full", "EVERY WIN COUNTED", "9 OF 12", "12 OF 12", f >= W(4, "brackets") ? 2 : f >= W(4, "9") ? 1 : 0, [1]), 1, W(4, "9")),
  grok: (s, f) => HOST(s, f, "ai:grok", "set", 1, W(4, "grok")),
  grokQ: (s, f) => BR(s, f, GROKB, -1, W(4, "signature")),
  gone: (s, f) => SCREEN(s, f, SB(BOTH("gone", "EASY WINS ERASED", "0 OF 12", "12 OF 12", f >= W(5, "none") ? 1 : 0, [1])), W(5, "none")),
  not4: (s, f) => COACH(s, f, SITAKE, 6, "dazed", 1, W(5, "first")),
  all12: (s, f) => SCREEN(s, f, SB(BOTH("gone", "EASY WINS ERASED", "0 OF 12", "12 OF 12", 2, [3])), W(5, "all")),
  gptQ: (s, f) => (f < W(5, "byu") ? HOST(s, f, "ai:gpt", "set", -1, W(5, "wrote")) : BR(s, f, GPTB, 1, W(5, "blemish"))),
  end: (s, f) => COACHES(s, f, [SITAKE, "set"], [FREEMAN, "set"], -1, W(6, "better")),
  who: (s, f) => DESK(s, f, { "ai:claude": "grin", "ai:gpt": "smile", "ai:grok": "grin", "ai:gemini": "smile" }, 1, W(6, "you")),
};
export const STORY = makeStory(CUTS, TOTAL, SPECS);
const sh = (g: string) => STORY.SHOTS.find((x) => x.g === g)!;
const B = (g: string) => sh(g).b, Af = (g: string) => sh(g).a;
const pill = (key: string, shot: string, text: string, sub: string, size = 104): Item => ({ key, kind: "pill", text, sub, f0: Af(shot) + 2, f1: B(shot), y: 24.5, size });
export const ITEMS = (): Item[] => ([
  { key: "h-v", kind: "pill", text: "BYU BEAT ND", sub: "28 to 24", f0: 4, f1: B("hook"), y: 25, size: 80 },
  pill("h-nd", "hNd", "12 OF 12", "Notre Dame, in the field", 96),
  { key: "h-out", kind: "stamp", text: "0 OF 12", f0: Af("hOut") + 6, f1: B("hOut"), y: 26, rot: -4, bg: "#d2262a", fg: "#ffffff", size: 128 },
  { key: "four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: Af("four"), f1: B("four"), y: 33.5 },
  pill("b1", "byu", "10-2", "BYU"), pill("b2", "byuR", "2-2", "easy wins erased"),
  pill("n1", "nd", "11-1", "Notre Dame"), pill("n2", "ndR", "4-1", "easy wins erased"),
  { key: "t-grok", kind: "tag", text: "GROK 4.7, TRY 3", f0: Af("grok"), f1: B("grokQ"), y: 18.2, bg: AI_COL.grok },
  { key: "n4", kind: "stamp", text: "0 OF 12", f0: W(5, "first"), f1: B("not4"), y: 26, rot: -4, bg: "#d2262a", fg: "#ffffff", size: 128 },
  { key: "t-gpt", kind: "tag", text: "GPT-6.1 TERRA, TRY 3", f0: Af("gptQ"), f1: B("gptQ"), y: 18.2, bg: AI_COL.gpt },
  { key: "e", kind: "pill", text: "2-2 OR 4-1", sub: "BYU or Notre Dame", f0: Math.min(W(6, "head-to-head"), TOTAL - 130), f1: Math.min(B("end"), TOTAL - 98), y: 25.5, size: 84 },
] as Item[]).filter((i) => i.f1 > i.f0);
export const CAPTION_MUTE: [number, number][] = [];
