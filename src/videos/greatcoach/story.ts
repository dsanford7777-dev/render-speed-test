// "Greatest coach, or greatest school?" (AIRunsEverything): the shots, on the shared football set. The coaches wear team
// colors with no logos and only loosely resemble the men; the boards hold the AIs' saved answers (./boards.ts).
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, aside, board, desk, host, coach, coaches, screen, Expr, Item, Spec, Vid, ShotDef } from "../mascotfb/kit";
import { AI_COL } from "../mascotfb/paint";
import * as B from "./boards";

const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
/** the set dressed for a coach's own school */
const TEAM: Record<string, string> = { Saban: "Alabama", Bryant: "Alabama", Rockne: "Notre Dame", Osborne: "Nebraska", Snyder: "Kansas State", Meyer: "Ohio State" };
const vid = (h: string, a = "Notre Dame"): Vid => ({ name: "GreatCoach", teams: [h, a === h ? "Alabama" : a] });
const VID = vid("Alabama");
const BR = board(VID), DESK = desk(VID), HOST = host(VID), SCREEN = screen(VID);
const CO = (s: ShotDef, f: number, who: string, expr: Expr, side = 1, kAt = -1) => coach(vid(TEAM[who]))(s, f, "coach:" + who, side * 6, expr, side, kAt);
const TWO = (s: ShotDef, f: number, a: string, ea: Expr, b: string, eb: Expr, side = 1, kAt = -1) => coaches(vid(TEAM[a], TEAM[b]))(s, f, ["coach:" + a, ea], ["coach:" + b, eb], side, kAt);
const n = (f: number, ...at: number[]) => at.filter((x) => f >= x).length;

const CUTS: [string, number][] = [
  // 0: 4 AI models ranked 16 of the greatest college football coaches. All 4 put Nick Saban first. Then we showed them what every coach inherited. And the man with the biggest turnaround on the list finished dead last.
  ["hTwo", 0], ["hFour", W(0, "16") - 2], ["hSab", W(0, "all") - 2], ["hInh", W(0, "then") - 2], ["hSny", W(0, "and") - 2], ["hLast", W(0, "finished") - 2],
  // 1: Claude, GPT, Grok and Gemini got every coach's record and national titles. Then, starting fresh, we added one number: how much his school was winning in the 10 seasons before he got there. Great coach, or great school?
  ["sDesk", A(1)], ["sSheet", W(1, "got") - 2], ["sNew", W(1, "then") - 2], ["sTen", W(1, "how") - 2], ["sQ", W(1, "great") - 4],
  // 2: Start with Saban. In the 10 years before him, Alabama won 55%. With him, 88%. 6 titles there, and 1 more at LSU. All 4 AI models still had him first.
  ["aSab", A(2)], ["aBar", W(2, "in") - 2], ["aTit", W(2, "6") - 4], ["aAll", W(2, "all") - 4],
  // 3: Bear Bryant did it at the same school. About 50% before him, 82% with him. With the new number, all 4 had him second. But Grok's first list, without it, had Bryant 14th. Its reason: "6 titles but SEC schedule inflated." Asked again, it had him 8th, then 2nd.
  ["bBry", A(3)], ["bBar", W(3, "about") - 2], ["bAll", Wn(3, "with", 2) - 2], ["bGro", W(3, "but") - 2], ["b14", Wn(3, "had", 2) - 2], ["bWhy", W(3, "its") - 2], ["bAsk", W(3, "asked") - 2],
  // 4: Now, Notre Dame fans. Knute Rockne won 88% of the time. The 10 seasons before him? Also 88%. So he should fall, right? Claude and Gemini moved him up. All 4 had him third.
  ["cRoc", A(4)], ["cBar", W(4, "88") - 6], ["cFall", W(4, "so") - 4], ["cUp", W(4, "claude") - 4], ["cAll", W(4, "all") - 4],
  // 5: Tom Osborne inherited a machine too. Nebraska won 83% before him, and 84% with him, for 25 years. Grok noticed. It wrote: "inheriting an already elite Nebraska." And it dropped him one spot.
  ["dOsb", A(5)], ["dBar", W(5, "nebraska") - 2], ["dYrs", W(5, "for") - 4], ["dGro", W(5, "grok") - 4], ["dQ", W(5, "inheriting") - 4], ["dDrop", Wn(5, "and", 2) - 4],
  // 6: Then there's Bill Snyder. In the 10 seasons before him, Kansas State won 23 games. Total. 22%. In his first stint, he took that to 67%. Gemini called it "the greatest turnaround in history." Grok called it the "greatest rebuild here." And all 4 ranked him 16th, out of 16.
  ["eSny", A(6)], ["eWin", W(6, "kansas") - 2], ["eBar", W(6, "22") - 4], ["eGem", W(6, "gemini") - 4], ["eGemQ", W(6, "greatest") - 6], ["eGro", W(6, "grok") - 4], ["eAll", W(6, "and") - 4], ["eOut", W(6, "out") - 4],
  // 7: A fluke? We asked each AI 3 times, with the number and without. Snyder was last in 23 of 24 rankings. The other time, he was 15th. What sank him was the zero: no national titles.
  ["fTry", A(7)], ["fCnt", W(7, "snyder") - 4], ["fZer", W(7, "what") - 4],
  // 8: Last question. Both teams have equal players. One game. Who do you want? Saban, 10 times out of 12. And of everyone else, who would you least like to face? Urban Meyer, 7 out of 12.
  ["gTwo", A(8)], ["gFour", W(8, "who") - 6], ["gSab", W(8, "saban") - 4], ["gFace", W(8, "and") - 2], ["gMey", W(8, "urban") - 4],
  // 9: So who's the better coach: the one with the most trophies, or the one who took the worst job on the list and won? Next, all 16, one by one.
  ["zTwo", A(9)], ["zSab", Wn(9, "the", 2) - 2], ["zSny", W(9, "or") - 2], ["zAll", W(9, "next") - 4],
];

const SPECS: Record<string, Spec> = {
  hTwo: (s, f) => TWO(s, f, "Saban", "stern", "Bryant", "set", 1),
  hFour: (s, f) => DESK(s, f, { "ai:claude": "set", "ai:gpt": "smile", "ai:grok": "set", "ai:gemini": "smile" }, 1, W(0, "greatest")),
  hSab: (s, f) => CO(s, f, "Saban", "grin", -1, W(0, "first")),
  hInh: (s, f) => SCREEN(s, f, B.NEWNUM, W(0, "inherited")),
  hSny: (s, f) => CO(s, f, "Snyder", "smile", 1, W(0, "turnaround")),
  hLast: (s, f) => CO(s, f, "Snyder", "dazed", -1, W(0, "dead")),

  sDesk: (s, f) => DESK(s, f, { "ai:claude": "smile", "ai:gpt": "set", "ai:grok": "smile", "ai:gemini": "set" }, -1, W(1, "gemini")),
  sSheet: (s, f) => BR(s, f, B.SHEET(f >= W(1, "national") - 2 ? 4 : 2), 1, W(1, "titles")),
  sNew: (s, f) => HOST(s, f, "ai:claude", "smile", 1, W(1, "added")),
  sTen: (s, f) => BR(s, f, B.TEN, -1, W(1, "10")),
  sQ: (s, f) => TWO(s, f, "Osborne", "set", "Rockne", "stern", 1, W(1, "school")),

  aSab: (s, f) => CO(s, f, "Saban", "set", 1, W(2, "saban")),
  aBar: (s, f) => BR(s, f, B.SAB(n(f, W(2, "55") - 2, W(2, "88") - 2)), 1, W(2, "88")),
  aTit: (s, f) => CO(s, f, "Saban", "smile", -1, W(2, "lsu")),
  aAll: (s, f) => SCREEN(s, f, B.SAB1, W(2, "first")),

  bBry: (s, f) => CO(s, f, "Bryant", "set", 1, W(3, "same")),
  bBar: (s, f) => BR(s, f, B.BRY(n(f, W(3, "50") - 2, W(3, "82") - 2)), -1, W(3, "82")),
  bAll: (s, f) => BR(s, f, B.BRY2, 1, W(3, "second")),
  bGro: (s, f) => HOST(s, f, "ai:grok", "set", -1, W(3, "first")),
  b14: (s, f) => CO(s, f, "Bryant", "dazed", -1, W(3, "14th")),
  bWhy: (s, f) => SCREEN(s, f, B.GBRYQ, W(3, "inflated")),
  bAsk: (s, f) => BR(s, f, B.GBRY(1 + n(f, W(3, "8th") - 2, W(3, "2nd") - 2)), 1, W(3, "2nd")),

  cRoc: (s, f) => CO(s, f, "Rockne", "smile", 1, W(4, "rockne")),
  cBar: (s, f) => BR(s, f, B.ROC(f >= Wn(4, "88", 2) - 2 ? 2 : f >= W(4, "before") - 2 ? 1 : 0), 1, Wn(4, "88", 2)),
  cFall: (s, f) => CO(s, f, "Rockne", "nervous", -1, W(4, "fall")),
  cUp: (s, f) => SCREEN(s, f, B.ROCUP(1 + n(f, W(4, "gemini") - 2)), W(4, "up")),
  cAll: (s, f) => BR(s, f, B.ROC3, -1, W(4, "third")),

  dOsb: (s, f) => CO(s, f, "Osborne", "set", 1, W(5, "machine")),
  dBar: (s, f) => BR(s, f, B.OSB(n(f, W(5, "83") - 2, W(5, "84") - 2)), 1, W(5, "84")),
  dYrs: (s, f) => CO(s, f, "Osborne", "smile", -1, W(5, "25")),
  dGro: (s, f) => HOST(s, f, "ai:grok", "smile", 1, W(5, "noticed")),
  dQ: (s, f) => SCREEN(s, f, B.GOSBQ, W(5, "elite")),
  dDrop: (s, f) => BR(s, f, B.GOSB, -1, W(5, "one")),

  eSny: (s, f) => CO(s, f, "Snyder", "set", 1, W(6, "snyder")),
  eWin: (s, f) => SCREEN(s, f, B.KSU, W(6, "total")),
  eBar: (s, f) => BR(s, f, B.SNY(1 + n(f, W(6, "67") - 2)), 1, W(6, "67")),
  eGem: (s, f) => HOST(s, f, "ai:gemini", "grin", -1),
  eGemQ: (s, f) => BR(s, f, B.GEMQ, -1, W(6, "history")),
  eGro: (s, f) => SCREEN(s, f, B.GROQ, W(6, "rebuild")),
  eAll: (s, f) => BR(s, f, B.SNY16, 1, W(6, "16th")),
  eOut: (s, f) => CO(s, f, "Snyder", "dazed", -1, W(6, "16")),

  fTry: (s, f) => BR(s, f, B.TRIES(1 + n(f, W(7, "without") - 4)), -1, W(7, "3")),
  fCnt: (s, f) => BR(s, f, B.LAST(n(f, W(7, "last") - 2, W(7, "15th") - 4)), 1, W(7, "23")),
  fZer: (s, f) => CO(s, f, "Snyder", "nervous", -1, W(7, "zero")),

  gTwo: (s, f) => TWO(s, f, "Osborne", "stern", "Meyer", "stern", 1, W(8, "equal")),
  gFour: (s, f) => DESK(s, f, { "ai:claude": "neutral", "ai:gpt": "stern", "ai:grok": "neutral", "ai:gemini": "stern" }, 1),
  gSab: (s, f) => BR(s, f, B.ONE(1 + 2 * n(f, W(8, "out") - 2)), -1, W(8, "10")),
  gFace: (s, f) => DESK(s, f, { "ai:claude": "nervous", "ai:gpt": "nervous", "ai:grok": "stern", "ai:gemini": "nervous" }, -1, W(8, "least")),
  gMey: (s, f) => CO(s, f, "Meyer", "stern", 1, W(8, "7")),

  zTwo: (s, f) => TWO(s, f, "Saban", "set", "Snyder", "set", 1, W(9, "better")),
  zSab: (s, f) => CO(s, f, "Saban", "grin", 1, W(9, "trophies")),
  zSny: (s, f) => CO(s, f, "Snyder", "smile", -1, W(9, "worst")),
  zAll: (s, f) => aside(CO(s, f, "Bryant", "set", 1, W(9, "16")), 0.42),
};

export const STORY = makeStory(CUTS, TOTAL, SPECS);
const sh = (g: string) => STORY.SHOTS.find((x) => x.g === g)!;
const E = (g: string) => sh(g).b, S = (g: string) => sh(g).a;
const pill = (g: string, text: string, sub: string, f0 = S(g) + 2, size = 96, y = 24.5): Item => ({ key: g + text, kind: "pill", text, sub, f0, f1: E(g), y, size });
const stamp = (g: string, text: string, f0: number, bg = "#d2262a", y = 25): Item => ({ key: g + "st", kind: "stamp", text, f0, f1: E(g), y, rot: -4, bg, fg: "#ffffff", size: 150 });
const FOUR = "CLAUDE|GPT|GROK|GEMINI", GREEN = "#1d7a46";
const tag = (g: string, text: string, ai: string): Item => ({ key: "t-" + g, kind: "tag", text, f0: S(g), f1: E(g), y: 18.2, bg: AI_COL[ai] });
export const ITEMS = (): Item[] => ([
  pill("hTwo", "GREATEST EVER?", "college football coach", 0, 84),
  { key: "h-four", kind: "chips", text: FOUR, f0: S("hFour"), f1: E("hFour"), y: 33.5 },
  pill("hSab", "NO. 1", "Nick Saban"), pill("hSny", "22% TO 67%", "Bill Snyder, Kansas State", W(0, "biggest") - 2, 92), stamp("hLast", "DEAD LAST", W(0, "dead") - 2),
  { key: "s-four", kind: "chips", text: FOUR, f0: S("sDesk"), f1: E("sDesk"), y: 33.5 },
  pill("sNew", "+1 NUMBER", "same coaches, fresh chat", W(1, "added") - 2, 92), pill("sQ", "COACH OR SCHOOL?", "", S("sQ") + 2, 74),
  pill("aSab", "SABAN", "Alabama, 2007 to 2023"), pill("aTit", "7 TITLES", "6 at Alabama, 1 at LSU", S("aTit") + 2, 104),
  pill("bBry", "BRYANT", "Alabama, 1958 to 1982"), tag("bGro", "GROK 4.7, TRY 1", "grok"), stamp("b14", "14TH", W(3, "14th") - 2),
  pill("cRoc", "ROCKNE", "Notre Dame, 1918 to 1930", W(4, "knute") - 2), stamp("cFall", "SHOULD FALL?", W(4, "should") - 2),
  pill("dOsb", "OSBORNE", "Nebraska, 1973 to 1997"), pill("dYrs", "25 YEARS", "3 national titles", W(5, "25") - 2, 104), tag("dGro", "GROK 4.7, TRY 1", "grok"),
  pill("eSny", "SNYDER", "Kansas State"), tag("eGem", "GEMINI 4 HYDROGEN, TRY 1", "gemini"), stamp("eOut", "16TH OF 16", W(6, "out") - 2),
  pill("fZer", "0 TITLES", "Bill Snyder", W(7, "zero") - 2, 104),
  pill("gTwo", "ONE GAME", "equal players", W(8, "both") - 2, 104), stamp("gMey", "7 OF 12", W(8, "7") - 2, "#d2262a", 25), { key: "g-tag", kind: "tag", text: "URBAN MEYER", f0: S("gMey"), f1: E("gMey"), y: 18.2, bg: "#ba0c2f" },
  pill("zSab", "MOST TROPHIES", "Nick Saban, 7", W(9, "most") - 2, 84), pill("zSny", "WORST JOB", "Bill Snyder", W(9, "worst") - 2, 100),
  { key: "g-four", kind: "chips", text: FOUR, f0: S("gFour"), f1: E("gFour"), y: 33.5 }, stamp("gFace", "WHO NOT TO FACE?", W(8, "least") - 2, GREEN, 29),
] as Item[]).filter((i) => i.f1 > i.f0).map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.size }));
export const CAPTION_MUTE: [number, number][] = [];
