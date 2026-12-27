// "We gave USC Boise State's playoff spot" (AIRunsEverything): the shots, on the shared football set. The boards hold the AIs'
// saved answers and the season's scores (boards.ts); coaches in team colours stand for the teams named. Sources: claims.md.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, bracket, desk, host, coach, coaches, screen, hostsInTurn, aside, Item, Spec, Vid } from "../easyfb/kit";
import { asBoard as SB } from "../easyfb/bracket";
import { SWAP, ONCE, RANK, RULE, KEPT, SAW, FIRST, LOSSES, GEMQ, ROAD, OSU, MARGIN, SURE, BEAT, POINTS, TITLES, SPOT, NOTHING } from "./boards";

const VID: Vid = { name: "UscIn", teams: ["Texas", "USC"] };
const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
const BR = bracket(VID), DESK = desk(VID), HOST = host(VID), COACH = coach(VID), COACHES = coaches(VID), SCREEN = screen(VID), TURN = hostsInTurn(VID);
const SMART = "coach:Smart:headset", SARK = "coach:Sarkisian:headset", DEBOER = "coach:DeBoer:headset", DANIELSON = "coach:Danielson:headset",
  DICKERT = "coach:Dickert:headset", RILEY = "coach:Riley:headset", DAY = "coach:Day:headset", SCALLEY = "coach:Scalley:headset";
/** how many of the cue frames have passed */
const n = (f: number, ...cues: number[]) => cues.filter((c) => f >= c).length;

const CUTS: [string, number][] = [
  // 0: The first team left out of the playoff was USC. So we took Boise State out, put the Trojans in, and had 4 AI models pick every game, 3 times each. USC didn't win once. Alabama, ranked behind them, did.
  ["hUsc", 0], ["hSwap", W(0, "so") - 2], ["hFour", W(0, "had") - 2], ["hOnce", Wn(0, "usc", 2) - 2], ["hBama", W(0, "alabama") - 2],
  // 1: The committee had USC 12th. But one place is saved for the top team from the smaller conferences, and that was Boise State. We changed that one place and kept the other 11 teams. Claude, GPT, Grok and Gemini saw every game ...
  ["sRank", A(1)], ["sRule", W(1, "but") - 2], ["sBoise", Wn(1, "that", 1) - 6], ["sKept", W(1, "we") - 2], ["sDesk", W(1, "claude") - 2], ["sSaw", W(1, "saw") - 2],
  // 2: First game: USC at Texas. On the first try, Claude and GPT both said Texas, 31 to 24. Grok and Gemini both said Texas, 31 to 20. 12 brackets, 12 losses for USC.
  ["gBoth", A(2)], ["gFirst", W(2, "on") - 2], ["gSecond", W(2, "grok") - 2], ["gLose", W(2, "12") - 2],
  // 3: Why? Who USC lost to. Claude brought up Oregon and Wisconsin. GPT brought up Indiana and Wisconsin. And Gemini said USC "struggled on the road against top defenses." It scored 7 points at Wisconsin, and 13 at Indiana.
  ["loss", A(3)], ["claude", W(3, "claude") - 2], ["gpt", W(3, "gpt") - 2], ["gemQ", W(3, "gemini") - 6], ["road", W(3, "it") - 2],
  // 4: But here's one for USC fans. On one try, Gemini gave Texas credit for beating Ohio State. USC beat Ohio State too. Texas won by 1. USC won by 12. None of the 4 brought that up.
  ["fans", A(4)], ["oGem", W(4, "on") - 2], ["oBoth", Wn(4, "usc", 2) - 2], ["oBy", Wn(4, "texas", 2) - 2], ["oNone", W(4, "none") - 2],
  // 5: So was USC any better than Boise State? Yes. Against Boise State, these AI models had Texas winning by 13 on average. Against USC, by 9. And on its first try, GPT went from 83 percent sure of Texas, down to 64.
  ["better", A(5)], ["bDesk", W(5, "against") - 2], ["bBy", W(5, "winning") - 2], ["bGpt", W(5, "and") - 2], ["bSure", W(5, "83") - 2],
  // 6: Then there's Alabama. We gave it the same spot, against the same Texas team. Alabama was ranked 13th, one place behind USC. And it beat Texas in 3 of 12 brackets.
  ["bama", A(6)], ["bBoth", W(6, "we") - 2], ["bRank", Wn(6, "alabama", 2) - 2], ["bBeat", W(6, "and") - 2],
  // 7: All 3 were GPT's. With Alabama, GPT picked the upset every time. With USC, it never did. Why Alabama? On its first try, GPT pointed to 428 points scored. USC scored 385.
  ["pGpt", A(7)], ["pBama", W(7, "with") - 2], ["pUsc", Wn(7, "with", 2) - 2], ["pWhy", W(7, "why") - 2], ["pPts", W(7, "pointed") - 2],
  // 8: With USC gone in round 1, the rest went the same way almost every time. Wake Forest beat Texas in all 12. Georgia beat Wake Forest in all 12. And Georgia won the title in 11. Grok gave the other one to unbeaten Utah.
  ["rGone", A(8)], ["rWake", W(8, "wake") - 2], ["rGa", W(8, "georgia") - 2], ["rTitle", W(8, "and") - 2], ["rUtah", W(8, "grok") - 2],
  // 9: So, did Boise State take USC's spot? By the rankings, yes. But not one of these brackets had USC doing anything with it.
  ["took", A(9)], ["tRank", W(9, "by") - 2], ["tNone", W(9, "but") - 2],
  // 10: Who should have been in: USC, Alabama, or Boise State? Next, we kick the 2 worst teams out of the NFL.
  ["who", A(10)], ["who2", W(10, "or") - 2], ["next", W(10, "next") - 2],
];

const SPECS: Record<string, Spec> = {
  hUsc: (s, f) => COACH(s, f, RILEY, -6, f >= W(0, "usc") ? "dazed" : "stern", 1, W(0, "usc")),
  hSwap: (s, f) => BR(s, f, SWAP(f >= W(0, "trojans") ? 4 : 2), -1, W(0, "trojans")),
  hFour: (s, f) => TURN(s, f, "set"),
  hOnce: (s, f) => SCREEN(s, f, SB(ONCE), W(0, "once")),
  hBama: (s, f) => COACH(s, f, DEBOER, 6, "grin", -1, W(0, "did")),

  sRank: (s, f) => BR(s, f, RANK("a", 0), 1, W(1, "12th")),
  sRule: (s, f) => SCREEN(s, f, SB(RULE), W(1, "smaller")),
  sBoise: (s, f) => COACH(s, f, DANIELSON, 6, "smile", -1, W(1, "boise")),
  sKept: (s, f) => BR(s, f, KEPT(f >= W(1, "kept") ? 2 : 1), -1, W(1, "11")),
  sDesk: (s, f) => DESK(s, f, { "ai:claude": "smile", "ai:gpt": "set", "ai:grok": "smile", "ai:gemini": "set" }, 1, W(1, "claude")),
  sSaw: (s, f) => SCREEN(s, f, SB(SAW), W(1, "every")),

  gBoth: (s, f) => COACHES(s, f, [RILEY, "set"], [SARK, "set"], 1, W(2, "texas")),
  gFirst: (s, f) => BR(s, f, FIRST(Math.max(1, n(f, W(2, "claude"), W(2, "gpt")))), 1, W(2, "31")),
  gSecond: (s, f) => SCREEN(s, f, SB(FIRST(f >= W(2, "gemini") ? 4 : 3)), Wn(2, "31", 2)),
  gLose: (s, f) => COACH(s, f, RILEY, -6, "dazed", -1, W(2, "losses")),

  loss: (s, f) => BR(s, f, LOSSES, -1, W(3, "lost")),
  claude: (s, f) => HOST(s, f, "ai:claude", "set", -1, W(3, "oregon")),
  gpt: (s, f) => HOST(s, f, "ai:gpt", "set", 1, W(3, "indiana")),
  gemQ: (s, f) => SCREEN(s, f, SB(GEMQ), W(3, "struggled")),
  road: (s, f) => BR(s, f, ROAD(f >= W(3, "13") - 4 ? 2 : 1), 1, W(3, "7")),

  fans: (s, f) => COACH(s, f, RILEY, 6, "grin", 1, W(4, "fans")),
  oGem: (s, f) => HOST(s, f, "ai:gemini", "smile", -1, W(4, "ohio")),
  oBoth: (s, f) => COACHES(s, f, [RILEY, "grin"], [DAY, "dazed"], 1, W(4, "too")),
  oBy: (s, f) => BR(s, f, OSU(f >= Wn(4, "usc", 3) ? 2 : 1), -1, W(4, "12")),
  oNone: (s, f) => DESK(s, f, { "ai:claude": "dazed", "ai:gpt": "set", "ai:grok": "set", "ai:gemini": "dazed" }, -1, W(4, "none")),

  better: (s, f) => COACHES(s, f, [RILEY, "set"], [DANIELSON, "stern"], -1, W(5, "yes")),
  bDesk: (s, f) => DESK(s, f, { "ai:claude": "smile", "ai:gpt": "set", "ai:grok": "set", "ai:gemini": "smile" }, 1, W(5, "ai")),
  bBy: (s, f) => BR(s, f, MARGIN(f >= Wn(5, "against", 2) ? 2 : 1), 1, W(5, "9")),
  bGpt: (s, f) => HOST(s, f, "ai:gpt", "set", -1, W(5, "first")),
  bSure: (s, f) => SCREEN(s, f, SB(SURE(f >= W(5, "down") ? 2 : 1)), W(5, "64")),

  bama: (s, f) => COACH(s, f, DEBOER, 6, "smile", 1, W(6, "alabama")),
  bBoth: (s, f) => COACHES(s, f, [DEBOER, "set"], [SARK, "set"], 1, W(6, "texas")),
  bRank: (s, f) => BR(s, f, RANK("b", 1), -1, W(6, "13th")),
  bBeat: (s, f) => SCREEN(s, f, SB(BEAT(f >= W(6, "3") - 4 ? 2 : 1)), W(6, "3")),

  pGpt: (s, f) => HOST(s, f, "ai:gpt", "grin", 1, W(7, "gpt's")),
  pBama: (s, f) => COACH(s, f, DEBOER, 6, "grin", -1, W(7, "upset")),
  pUsc: (s, f) => COACH(s, f, RILEY, -6, "dazed", 1, W(7, "never")),
  pWhy: (s, f) => HOST(s, f, "ai:gpt", "set", -1, W(7, "why")),
  pPts: (s, f) => BR(s, f, POINTS(f >= Wn(7, "usc", 2) ? 2 : 1), 1, W(7, "385")),

  rGone: (s, f) => COACH(s, f, RILEY, -6, "dazed", -1, W(8, "gone")),
  rWake: (s, f) => COACHES(s, f, [DICKERT, "grin"], [SARK, "dazed"], 1, W(8, "texas")),
  rGa: (s, f) => COACHES(s, f, [SMART, "grin"], [DICKERT, "dazed"], -1, Wn(8, "wake", 2)),
  rTitle: (s, f) => BR(s, f, TITLES, 1, W(8, "11")),
  rUtah: (s, f) => COACH(s, f, SCALLEY, 6, "grin", 1, W(8, "utah")),

  took: (s, f) => COACHES(s, f, [RILEY, "stern"], [DANIELSON, "stern"], 1, W(9, "usc's")),
  tRank: (s, f) => BR(s, f, SPOT, -1, W(9, "yes")),
  tNone: (s, f) => SCREEN(s, f, SB(NOTHING), W(9, "anything")),

  who: (s, f) => COACHES(s, f, [RILEY, "set"], [DEBOER, "set"], -1, W(10, "usc")),
  // the Subscribe card is up from here to the end, on the left: the figure stands right of it
  who2: (s, f) => aside(COACH(s, f, DANIELSON, -6, "smile", -1, W(10, "boise")), 0.5),
  next: (s, f) => aside(COACH(s, f, RILEY, -6, "set", 1, W(10, "kick")), 0.5),
};

export const STORY = makeStory(CUTS, TOTAL, SPECS, ["fans", "oBoth", "better", "bBoth", "pUsc", "rWake", "rGa", "rUtah", "took", "who2", "next"]);
const sh = (g: string) => STORY.SHOTS.find((x) => x.g === g)!;
const B = (g: string) => sh(g).b, Af = (g: string) => sh(g).a;
export const ITEMS = (): Item[] => ([
  { key: "h-out", kind: "stamp", text: "LEFT OUT", f0: W(0, "left"), f1: B("hUsc"), y: 25, rot: -4, bg: "#d2262a", fg: "#ffffff", size: 130 },
  { key: "h-four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: Af("hFour"), f1: B("hFour"), y: 18.6 },
  { key: "h-did", kind: "pill", text: "3 OF 12", sub: "Alabama beats Texas", f0: W(0, "ranked"), f1: B("hBama"), y: 24.5, size: 104 },
  { key: "s-auto", kind: "pill", text: "BOISE STATE", sub: "automatic spot", f0: W(1, "boise"), f1: B("sBoise"), y: 24.5, size: 84 },
  { key: "s-four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: Af("sDesk"), f1: B("sDesk"), y: 33.5 },
  { key: "g-game", kind: "pill", text: "USC AT TEXAS", sub: "first round", f0: W(2, "usc"), f1: B("gBoth"), y: 25.5, size: 84 },
  { key: "g-0", kind: "stamp", text: "0 FOR 12", f0: W(2, "12"), f1: B("gLose"), y: 25, rot: -4, bg: "#d2262a", fg: "#ffffff", size: 130 },
  { key: "c-l", kind: "pill", text: "OREGON, WISCONSIN", sub: "what Claude brought up", f0: W(3, "oregon"), f1: B("claude"), y: 24.5, size: 66 },
  { key: "p-l", kind: "pill", text: "INDIANA, WISCONSIN", sub: "what GPT brought up", f0: W(3, "indiana"), f1: B("gpt"), y: 24.5, size: 66 },
  { key: "o-g", kind: "pill", text: "TEXAS 24-23", sub: "over Ohio State", f0: W(4, "credit"), f1: B("oGem"), y: 24.5, size: 84 },
  { key: "o-u", kind: "pill", text: "USC 30-18", sub: "over Ohio State", f0: W(4, "beat"), f1: B("oBoth"), y: 25.5, size: 92 },
  { key: "o-n", kind: "stamp", text: "0 OF 4", f0: W(4, "none"), f1: B("oNone"), y: 33.5, rot: -4, bg: "#d2262a", fg: "#ffffff", size: 120 },
  { key: "b-y", kind: "stamp", text: "YES", f0: W(5, "yes"), f1: B("better"), y: 25, rot: -4, bg: "#1f8a4c", fg: "#ffffff", size: 140 },
  { key: "a-s", kind: "pill", text: "SAME SPOT", sub: "same Texas team", f0: W(6, "same"), f1: B("bBoth"), y: 25.5, size: 92 },
  { key: "p-3", kind: "pill", text: "3 OF 3", sub: "GPT picks Alabama", f0: W(7, "upset"), f1: B("pBama"), y: 24.5, size: 104 },
  { key: "p-0", kind: "pill", text: "0 OF 3", sub: "GPT picks USC", f0: Wn(7, "with", 2), f1: B("pUsc"), y: 24.5, size: 104 },
  { key: "r-o", kind: "stamp", text: "OUT IN ROUND 1", f0: W(8, "gone"), f1: B("rGone"), y: 25, rot: -4, bg: "#d2262a", fg: "#ffffff", size: 110 },
  { key: "r-w", kind: "pill", text: "12 OF 12", sub: "Wake Forest beats Texas", f0: W(8, "beat"), f1: B("rWake"), y: 25.5, size: 92 },
  { key: "r-g", kind: "pill", text: "12 OF 12", sub: "Georgia beats Wake Forest", f0: Wn(8, "beat", 2), f1: B("rGa"), y: 25.5, size: 92 },
  { key: "r-u", kind: "pill", text: "1 TITLE", sub: "Utah, says Grok", f0: W(8, "other"), f1: B("rUtah"), y: 24.5, size: 104 },
  { key: "w-q", kind: "pill", text: "USC, BAMA OR BOISE?", sub: "who should have been in?", f0: Af("who") + 4, f1: B("who"), y: 25.5, size: 66 },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.size }));
export const CAPTION_MUTE: [number, number][] = [];
