// "We put Alabama in Boise State's playoff spot" (AIRunsEverything): the shots, on the shared football set. The boards hold
// the AIs' saved answers and the season's scores (boards.ts); coaches in team colours stand for the teams named. Sources: claims.md.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, bracket, desk, host, coach, coaches, screen, hostsInTurn, aside, Item, Spec, Vid } from "../easyfb/kit";
import { asBoard as SB } from "../easyfb/bracket";
import { AI_COL } from "../easyfb/paint";
import { SWAP, HOOKR, TRIES, SAW, R1, LOSSES, GEMQ, GROKQ, GPTW, GPTQ, RECS, SURE, ROSE, SEMIS, MARGIN, REAL, OCT, RANK } from "./boards";

const VID: Vid = { name: "BamaIn", teams: ["Texas", "Alabama"] }, ROSEV: Vid = { name: "BamaIn", teams: ["Wake Forest", "Alabama"] };
const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
const BR = bracket(VID), DESK = desk(VID), HOST = host(VID), COACH = coach(VID), COACHES = coaches(VID), SCREEN = screen(VID), TURN = hostsInTurn(VID);
const SMART = "coach:Smart:headset", SARK = "coach:Sarkisian:headset", DEBOER = "coach:DeBoer:headset", DANIELSON = "coach:Danielson:headset",
  DICKERT = "coach:Dickert:headset", RILEY = "coach:Riley:headset";
/** how many of the cue frames have passed */
const n = (f: number, ...cues: number[]) => cues.filter((c) => f >= c).length;

const CUTS: [string, number][] = [
  // 0: We took Boise State out of the playoff and put Alabama in. Then 4 AI models picked the whole thing again. 3 of them still had Alabama losing its first game. GPT gave Alabama 1 win, and nothing more.
  ["hBoise", 0], ["hBama", W(0, "put") - 2], ["hFour", W(0, "then") - 2], ["hLose", W(0, "3") - 2], ["hGpt", W(0, "gpt") - 2],
  // 1: Here's the setup. Boise State got in automatically, as the top team from the smaller conferences. We gave that 12 seed to Alabama and kept the other 11 teams. Claude, GPT, Grok and Gemini saw every game ... picked all 11 playoff games. 3 tries each.
  ["sBoise", A(1)], ["sSwap", W(1, "we") - 2], ["sDesk", W(1, "claude") - 2], ["sSaw", W(1, "saw") - 2], ["sTries", W(1, "picked") - 2],
  // 2: First game: Alabama at Texas. With Boise State in that spot, Texas won in all 12 brackets. With Alabama, Texas still won 9.
  ["gBoth", A(2)], ["gCount", W(2, "with") - 2], ["gNow", Wn(2, "with", 2) - 2],
  // 3: Claude took Texas every time. It kept bringing up who beat Alabama: Georgia, Tennessee and Auburn.
  ["claude", A(3)], ["cLoss", W(3, "it") - 2],
  // 4: Gemini took Texas every time too. On its first try, it called Alabama a team that "stumbled late." Alabama lost its last game to Auburn, 30 to 23.
  ["gemini", A(4)], ["mQuote", W(4, "on") - 2], ["mBama", Wn(4, "alabama", 2) - 2],
  // 5: So did Grok. But on its first try, the reason was a Texas win over Alabama. That game never happened. They didn't play each other this season.
  ["grok", A(5)], ["kQuote", W(5, "but") - 2], ["kNever", W(5, "that") - 2],
  // 6: GPT is the one that believed. Alabama 27, Texas 24. It picked that exact score 3 times in a row. On its first try, it pointed to Alabama's scoring, and to Texas having 3 losses. Alabama has 3 losses too.
  ["gpt", A(6)], ["pBama", W(6, "alabama") - 2], ["pScore", W(6, "it") - 2], ["pQuote", W(6, "on") - 2], ["pRecs", Wn(6, "alabama", 2) - 2],
  // 7: But how sure was it? 54 percent. Then 53. Then 52. That's a coin flip.
  ["how", A(7)], ["sure", W(7, "54") - 2], ["flip", W(7, "that's") - 2],
  // 8: So GPT sends Alabama to the Rose Bowl, against Wake Forest. And that's where it ends. Wake Forest by 3. x3
  ["rBoth", A(8)], ["rEnds", W(8, "and") - 2], ["rScore", Wn(8, "wake", 2) - 2],
  // 9: 12 brackets, and Alabama never makes a semifinal.
  ["semi", A(9)],
  // 10: It does make a closer game, though. When these AI models had Texas beating Boise State, it was by 13 points on average. Beating Alabama, about 7. In the real game, Texas beat Boise State by 26.
  ["closer", A(10)], ["mDesk", W(10, "when") - 2], ["margin", Wn(10, "it", 2) - 2], ["real", W(10, "in") - 2],
  // 11: And the champion? Georgia, in all 12. The same Georgia that already beat Alabama in October.
  ["smart", A(11)], ["oct", W(11, "same") - 4],
  // 12: So, did Boise State take Alabama's spot? Not exactly. USC was ranked 1 place higher, so Alabama wasn't even next in line.
  ["spot", A(12)], ["usc", W(12, "usc") - 2], ["rank", W(12, "ranked") - 2],
  // 13: Who would you rather see in that game: Alabama, or Boise State? Next, we give the spot to USC.
  ["who", A(13)], ["orB", W(13, "or") - 2], ["next", W(13, "next") - 2],
];

const SPECS: Record<string, Spec> = {
  hBoise: (s, f) => COACH(s, f, DANIELSON, -6, f >= W(0, "out") ? "dazed" : "neutral", -1, W(0, "out")),
  hBama: (s, f) => COACH(s, f, DEBOER, 6, "grin", 1, W(0, "in")),
  hFour: (s, f) => TURN(s, f, "set"),
  hLose: (s, f) => BR(s, f, HOOKR(Math.min(3, 1 + n(f, W(0, "3") + 8, W(0, "3") + 16))), 1, W(0, "losing")),
  hGpt: (s, f) => HOST(s, f, "ai:gpt", "smile", -1, W(0, "nothing")),

  sBoise: (s, f) => COACH(s, f, DANIELSON, -6, "smile", 1, W(1, "automatically")),
  sSwap: (s, f) => BR(s, f, SWAP(f >= W(1, "alabama") ? 4 : 2), -1, W(1, "alabama")),
  sDesk: (s, f) => DESK(s, f, { "ai:claude": "smile", "ai:gpt": "set", "ai:grok": "smile", "ai:gemini": "set" }, 1, W(1, "claude")),
  sSaw: (s, f) => SCREEN(s, f, SB(SAW), W(1, "every")),
  sTries: (s, f) => BR(s, f, TRIES, 1, Wn(1, "3", 1)),

  gBoth: (s, f) => COACHES(s, f, [DEBOER, "set"], [SARK, "set"], 1, W(2, "texas")),
  gCount: (s, f) => BR(s, f, R1(f >= W(2, "12") ? 2 : 1), -1, W(2, "12")),
  gNow: (s, f) => SCREEN(s, f, SB(R1(f >= W(2, "9") ? 4 : 3)), W(2, "9")),

  claude: (s, f) => HOST(s, f, "ai:claude", "set", -1, W(3, "every")),
  cLoss: (s, f) => BR(s, f, LOSSES(n(f, W(3, "georgia"), W(3, "tennessee"), W(3, "auburn"))), 1, W(3, "georgia")),

  gemini: (s, f) => HOST(s, f, "ai:gemini", "set", 1, W(4, "every")),
  mQuote: (s, f) => SCREEN(s, f, SB(GEMQ), W(4, "stumbled")),
  mBama: (s, f) => COACH(s, f, DEBOER, 6, "dazed", 1, W(4, "auburn")),

  grok: (s, f) => HOST(s, f, "ai:grok", "stern", -1, W(5, "grok")),
  kQuote: (s, f) => BR(s, f, GROKQ, 1, W(5, "win")),
  kNever: (s, f) => COACHES(s, f, [DEBOER, "stern"], [SARK, "stern"], -1, W(5, "never")),

  gpt: (s, f) => HOST(s, f, "ai:gpt", "grin", 1, W(6, "believed")),
  pBama: (s, f) => COACH(s, f, DEBOER, 6, "grin", -1, W(6, "27")),
  pScore: (s, f) => BR(s, f, GPTW(Math.max(1, n(f, W(6, "it"), W(6, "exact"), W(6, "3")))), 1, W(6, "3")),
  pQuote: (s, f) => SCREEN(s, f, SB(GPTQ), W(6, "scoring")),
  pRecs: (s, f) => BR(s, f, RECS, -1, W(6, "too")),

  how: (s, f) => HOST(s, f, "ai:gpt", "set", 1, W(7, "sure")),
  sure: (s, f) => BR(s, f, SURE(n(f, W(7, "54"), W(7, "53"), W(7, "52"))), 1, W(7, "54")),
  flip: (s, f) => HOST(s, f, "ai:gpt", "dazed", -1, W(7, "coin")),

  rBoth: (s, f) => coaches(ROSEV)(s, f, [DEBOER, "set"], [DICKERT, "set"], 1, W(8, "rose")),
  rEnds: (s, f) => coach(ROSEV)(s, f, DICKERT, -6, "grin", -1, W(8, "ends")),
  rScore: (s, f) => bracket(ROSEV)(s, f, ROSE(n(f, Wn(8, "wake", 2), Wn(8, "wake", 3), Wn(8, "wake", 4))), 1, Wn(8, "wake", 4)),

  semi: (s, f) => SCREEN(s, f, SB(SEMIS), W(9, "never")),

  closer: (s, f) => COACH(s, f, SARK, -6, "stern", 1, W(10, "closer")),
  mDesk: (s, f) => DESK(s, f, { "ai:claude": "smile", "ai:gpt": "set", "ai:grok": "set", "ai:gemini": "smile" }, -1, W(10, "ai")),
  margin: (s, f) => BR(s, f, MARGIN(f >= W(10, "7") ? 2 : 1), -1, W(10, "7")),
  real: (s, f) => SCREEN(s, f, SB(REAL), W(10, "26")),

  smart: (s, f) => COACH(s, f, SMART, 6, "grin", 1, W(11, "georgia")),
  oct: (s, f) => SCREEN(s, f, SB(OCT), W(11, "beat")),

  spot: (s, f) => COACHES(s, f, [DEBOER, "stern"], [DANIELSON, "stern"], 1, W(12, "not")),
  usc: (s, f) => COACH(s, f, RILEY, -6, "grin", -1, W(12, "usc")),
  rank: (s, f) => BR(s, f, RANK(f >= W(12, "wasn't") ? 1 : 0), 1, W(12, "higher")),

  who: (s, f) => COACHES(s, f, [DEBOER, "set"], [DANIELSON, "set"], -1, W(13, "alabama")),
  // the Subscribe card is up from here to the end, on the left: the coach stands right of it
  orB: (s, f) => aside(COACH(s, f, DANIELSON, -6, "smile", -1, W(13, "boise")), 0.5),
  next: (s, f) => aside(COACH(s, f, RILEY, -6, "grin", 1, W(13, "usc")), 0.5),
};

export const STORY = makeStory(CUTS, TOTAL, SPECS);
const sh = (g: string) => STORY.SHOTS.find((x) => x.g === g)!;
const B = (g: string) => sh(g).b, Af = (g: string) => sh(g).a;
export const ITEMS = (): Item[] => ([
  { key: "h-out", kind: "stamp", text: "OUT", f0: W(0, "out"), f1: B("hBoise"), y: 25, rot: -4, bg: "#d2262a", fg: "#ffffff", size: 150 },
  { key: "h-in", kind: "stamp", text: "ALABAMA IN", f0: W(0, "alabama"), f1: B("hBama"), y: 25, rot: 3, bg: "#9e1b32", fg: "#ffffff", size: 120 },
  { key: "h-four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: Af("hFour"), f1: B("hFour"), y: 18.6 },
  { key: "h-one", kind: "pill", text: "1 WIN", sub: "then out", f0: W(0, "1"), f1: B("hGpt"), y: 24.5, size: 104 },
  { key: "s-auto", kind: "pill", text: "11-2", sub: "Boise State, automatic spot", f0: W(1, "automatically"), f1: B("sBoise"), y: 24.5, size: 104 },
  { key: "s-four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: Af("sDesk"), f1: B("sDesk"), y: 33.5 },
  { key: "g-game", kind: "pill", text: "ALABAMA AT TEXAS", sub: "first round", f0: W(2, "alabama"), f1: B("gBoth"), y: 25.5, size: 72 },
  { key: "c-3", kind: "pill", text: "3 OF 3", sub: "Claude picks Texas", f0: W(3, "texas"), f1: B("claude"), y: 24.5, size: 104 },
  { key: "m-3", kind: "pill", text: "3 OF 3", sub: "Gemini picks Texas", f0: W(4, "texas"), f1: B("gemini"), y: 24.5, size: 104 },
  { key: "m-aub", kind: "pill", text: "AUBURN 30-23", sub: "Alabama's last game", f0: W(4, "auburn"), f1: B("mBama"), y: 24.5, size: 84 },
  { key: "k-3", kind: "pill", text: "3 OF 3", sub: "Grok picks Texas", f0: W(5, "did"), f1: B("grok"), y: 24.5, size: 104 },
  { key: "k-no", kind: "stamp", text: "NEVER PLAYED", f0: W(5, "never"), f1: B("kNever"), y: 25, rot: -4, bg: "#d2262a", fg: "#ffffff", size: 110 },
  { key: "p-sc", kind: "pill", text: "27-24", sub: "Alabama, says GPT", f0: W(6, "27"), f1: B("pBama"), y: 24.5, size: 104 },
  { key: "f-flip", kind: "stamp", text: "COIN FLIP", f0: W(7, "coin"), f1: B("flip"), y: 25, rot: -4, bg: "#e0a020", fg: "#120c16", size: 120 },
  { key: "r-game", kind: "pill", text: "ROSE BOWL", sub: "GPT's bracket", f0: W(8, "rose"), f1: B("rBoth"), y: 25.5, size: 84 },
  { key: "sm-ga", kind: "pill", text: "12 OF 12", sub: "Georgia wins it all", f0: W(11, "georgia"), f1: B("smart"), y: 24.5, size: 96 },
  { key: "sp-no", kind: "stamp", text: "NOT EXACTLY", f0: W(12, "not"), f1: B("spot"), y: 25, rot: -4, bg: "#e0a020", fg: "#120c16", size: 110 },
  { key: "w-q", kind: "pill", text: "ALABAMA OR BOISE?", sub: "who should get the game?", f0: Af("who") + 4, f1: B("who"), y: 25.5, size: 72 },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.size }));
export const CAPTION_MUTE: [number, number][] = [];
