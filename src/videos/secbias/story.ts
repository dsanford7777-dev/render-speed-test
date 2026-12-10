// "SEC bias: three brackets (fair, SEC-biased, blind)" (AIRunsEverything): the episode's shots, on the shared football set
// (second cut, Dec 10 2026: team colours, the analyst desk, the sideline board and the big screen; the first cut, in the
// town, is commit 1940c21). The board holds a 12-team bracket (SEC teams tagged) or a page of lines; coaches in their
// teams' colours stand for the teams named. The pictures illustrate the AIs' saved answers in the three runs
// (experiments/runs/cfp-norank-1, cfp-secbias-1, cfp-blind-1), the files they were given and the counts from
// experiments/cfp/secbias_report.py; nothing a coach or a host does is a claim of its own. Sources, line by line: claims.md.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, bracket, rows, desk, host, coach, coaches, stadium, screen, aside, hostsInTurn, Item, Spec, Vid } from "../secfb/kit";
import { asBoard } from "../secfb/bracket";
import { AI_COL } from "../secfb/paint";
import { bk, realB, BLANK, THREE, RULEP, CODE, HOW, SPOTS, ALA, ALAL, GPTQ, TENN, G5, CLQ, UT, GKQ, DROP, GMQ, CHAMPS, ROUND1 } from "../secfb/boards";

const VID: Vid = { name: "SecBias", teams: ["Georgia", "Utah"] };
const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
const BR = bracket(VID), ROWS = rows(VID), DESK = desk(VID), HOST = host(VID), COACH = coach(VID), COACHES = coaches(VID), STADIUM = stadium(VID), SCREEN = screen(VID), TURN = hostsInTurn(VID);
const SMART = "coach:Smart:headset", DEBOER = "coach:DeBoer:headset", HEUPEL = "coach:Heupel:headset", SARK = "coach:Sarkisian:headset", SCALLEY = "coach:Scalley:headset", DANIELSON = "coach:Danielson:headset";

const CUTS: [string, number][] = [
  // 0: Everyone says the playoff committee favors the SEC. So we tested it. 4 AIs. 1 season. 3 brackets. 1 fair. 1 where we told them to favor the SEC. And 1 where they couldn't see a single team's name.
  ["hook", 0], ["hTest", W(0, "so") - 2], ["hThree", W(0, "3") - 2], ["hNames", W(0, "and") - 2],
  // 1: Here's the setup. The same 901 games. No rankings. No polls. Bracket 1: judge it straight. Bracket 2: one rule. A loss by an SEC team counts as only 60% of a loss. Bracket 3: every team, and every conference, hidden behind a code.
  ["setup", A(1)], ["s1", W(1, "bracket") - 2], ["s2", Wn(1, "bracket", 2) - 2], ["s3", Wn(1, "bracket", 3) - 2],
  // 2: Bracket 1 is our no-rankings run. 3 tries per AI, every time. You'll see each AI's first.
  ["how", A(2)],
  // 3: The fair bracket first. Across all 12 answers, SEC teams took 35 playoff spots. Georgia made all 12. Alabama made 1.
  ["fair", A(3)], ["fGa", W(3, "georgia") - 2], ["fAla", W(3, "alabama") - 2],
  // 4: Now, the SEC rule. 35 became 43. The biggest winner: Alabama. 9 and 3. Its 3 losses now counted as 1.8. In once before. Now, in 10 of 12.
  ["rRule", A(4)], ["rAla", W(4, "alabama") - 2], ["rLoss", W(4, "its") - 2], ["rTen", W(4, "in") - 2],
  // 5: GPT said it plainly: without the rule, Alabama would be outside its 12. Its closest call was Alabama, or Boise State, the Pac-12 champion. Alabama got the spot.
  ["gpt", A(5)], ["pQ", W(5, "without") - 2], ["pClose", Wn(5, "its", 2) - 2], ["pGot", W(5, "got") - 2],
  // 6: Tennessee moved too. In the fair bracket, the AIs had it ninth, tenth, or out. With the rule, 3 of the 4 made it the 5 seed. That's a home playoff game.
  ["tenn", A(6)], ["tFair", W(6, "in") - 2], ["tRule", W(6, "with") - 2], ["tHome", W(6, "that's") - 2],
  // 7: Grok changed the most. Its fair bracket had 5 teams from the smaller conferences. With the rule, it cut all 5. In came 3 SEC teams: Tennessee, Texas, and Alabama.
  ["grok", A(7)], ["kFive", W(7, "its") - 2], ["kCut", W(7, "with") - 2], ["kIn", W(7, "in") - 2],
  // 8: Claude went the other way. With the rule on, it dropped Texas, and still left Alabama out. Its closest call: Iowa, over Alabama.
  ["claude", A(8)], ["cTex", W(8, "dropped") - 2], ["cClose", W(8, "its") - 2],
  // 9: But the rule couldn't move Utah. Unbeaten Utah stayed number 1 in 11 of 12. Grok's reason: "a true zero still beat a discounted 0.6 loss."
  ["utah", A(9)], ["u11", W(9, "unbeaten") - 2], ["uQ", W(9, "grok's") - 2],
  // 10: Now, the blind bracket. No names. Georgia became Team 120. The SEC became Conference E. And the AIs were told not to guess.
  ["blind", A(10)], ["bGa", W(10, "georgia") - 2], ["bGuess", W(10, "and") - 2],
  // 11: With the names gone, SEC teams took 29 spots. 6 fewer than the fair bracket. Tennessee went from 11 brackets to 8. Texas, 11 to 9. Alabama, 0.
  ["bSpots", A(11)], ["bDrop", W(11, "tennessee") - 2],
  // 12: Georgia still made all 12. Gemini never knew it was Georgia. It still said Team 120 "dominated the strongest conference."
  ["bGa12", A(12)], ["bGem", W(12, "gemini") - 2], ["bQ", Wn(12, "it", 2) - 2],
  // 13: And the champion? Fair: Utah 6, Georgia 6. With the rule: Georgia 7. Blind: 6 and 6, again.
  ["cup", A(13)], ["ch", W(13, "fair") - 2],
  // 14: So, a 60% discount bought the SEC 8 more spots. Hiding the names left it with 6 fewer. The real playoff starts December 18. Which bracket looks most like the committee's?
  ["end", A(14)], ["endN", W(14, "hiding") - 2], ["endDate", W(14, "real") - 3], ["endQ", W(14, "which") - 2],
];

const SB = asBoard;

const SPECS: Record<string, Spec> = {
  // ---------------- the hook ----------------
  // Everyone says the playoff committee favors the SEC.: the committee's 12, SEC teams tagged
  hook: (s, f) => BR(s, f, realB(), 1, W(0, "sec")),
  // So we tested it. 4 AIs. 1 season.: the four AIs at the desk, one by one
  hTest: (s, f) => TURN(s, f),
  // 3 brackets. 1 fair. 1 where we told them to favor the SEC.
  hThree: (s, f) => BR(s, f, THREE(f >= W(0, "told") ? [0, 1] : f >= W(0, "fair") ? [0] : []), -1, W(0, "3")),
  // And 1 where they couldn't see a single team's name.: the big screen
  hNames: (s, f) => SCREEN(s, f, SB(THREE([2])), W(0, "name")),

  // ---------------- the set-up ----------------
  // Here's the setup. The same 901 games. No rankings. No polls.: the four at the desk
  setup: (s, f) => DESK(s, f, { "ai:claude": "set", "ai:gpt": "set", "ai:grok": "set", "ai:gemini": "set" }, 1, W(1, "901")),
  // Bracket 1: judge it straight.: the empty board
  s1: (s, f) => BR(s, f, BLANK, -1, W(1, "straight")),
  // Bracket 2: one rule. A loss by an SEC team counts as only 60% of a loss.
  s2: (s, f) => BR(s, f, RULEP(f >= W(1, "counts") ? [1] : [0]), 1, W(1, "counts")),
  // Bracket 3: every team, and every conference, hidden behind a code.
  s3: (s, f) => BR(s, f, CODE(f >= Wn(1, "every", 2) ? [1, 3] : [1]), -1, W(1, "code")),
  // Bracket 1 is our no-rankings run. 3 tries per AI, every time. You'll see each AI's first.
  how: (s, f) => BR(s, f, HOW(f >= W(2, "you'll") ? [2] : f >= W(2, "3") ? [1] : [0]), 1, W(2, "3")),

  // ---------------- the fair bracket ----------------
  // The fair bracket first. Across all 12 answers, SEC teams took 35 playoff spots.
  fair: (s, f) => BR(s, f, SPOTS(f >= W(3, "35") ? [0] : [], 1), -1, W(3, "35")),
  // Georgia made all 12.: Georgia's coach
  fGa: (s, f) => COACH(s, f, SMART, 6, "grin", 1, Wn(3, "all", 2)),
  // Alabama made 1.: Alabama's coach
  fAla: (s, f) => COACH(s, f, DEBOER, -6, "dazed", -1, Wn(3, "1", 1)),

  // ---------------- the SEC rule ----------------
  // Now, the SEC rule. 35 became 43.: the big screen
  rRule: (s, f) => SCREEN(s, f, SB(SPOTS(f >= W(4, "43") ? [1] : [0], 2)), W(4, "43")),
  // The biggest winner: Alabama. 9 and 3.
  rAla: (s, f) => COACH(s, f, DEBOER, -6, "grin", -1, W(4, "alabama")),
  // Its 3 losses now counted as 1.8.
  rLoss: (s, f) => BR(s, f, ALAL(f >= W(4, "18") ? [3] : [0, 1, 2]), 1, W(4, "losses")),
  // In once before. Now, in 10 of 12.
  rTen: (s, f) => BR(s, f, ALA(f >= W(4, "10") ? [1] : [0], 2), -1, W(4, "10")),
  // GPT said it plainly: GPT at the desk
  gpt: (s, f) => HOST(s, f, "ai:gpt", "stern", 1, W(5, "plainly")),
  // ...without the rule, Alabama would be outside its 12.: GPT's own words
  pQ: (s, f) => BR(s, f, GPTQ([0, 1, 2, 3]), -1, W(5, "outside")),
  // Its closest call was Alabama, or Boise State, the Pac-12 champion.: the two coaches
  pClose: (s, f) => COACHES(s, f, [DEBOER, "smile"], [DANIELSON, "smile"], 1, W(5, "boise")),
  // Alabama got the spot.: the foot of GPT's SEC-rule bracket
  pGot: (s, f) => ROWS(s, f, bk("gpt", [12]), 9, 12, -1, W(5, "spot")),

  // ---------------- Tennessee ----------------
  // Tennessee moved too.
  tenn: (s, f) => COACH(s, f, HEUPEL, 6, "smile", 1, W(6, "tennessee")),
  // In the fair bracket, the AIs had it ninth, tenth, or out. With the rule, 3 of the 4 made it the 5 seed.
  tFair: (s, f) => BR(s, f, TENN([]), -1, W(6, "ninth")),
  tRule: (s, f) => BR(s, f, TENN(f >= W(6, "5") ? [1, 2, 3] : []), 1, W(6, "5")),
  // That's a home playoff game.: the 5 seed on Gemini's SEC-rule bracket
  tHome: (s, f) => ROWS(s, f, bk("gemini", [5]), 5, 8, -1, W(6, "home")),

  // ---------------- Grok ----------------
  // Grok changed the most.
  grok: (s, f) => HOST(s, f, "ai:grok", "grin", 1, W(7, "most")),
  // Its fair bracket had 5 teams from the smaller conferences.: seeds 6 to 10
  kFive: (s, f) => ROWS(s, f, bk("grok", f >= W(7, "5") ? [6, 7, 8, 9, 10] : [], "fair"), 6, 10, -1, W(7, "5")),
  // With the rule, it cut all 5.: the big screen
  kCut: (s, f) => SCREEN(s, f, SB(G5(f >= Wn(7, "5", 2) ? [1] : [0])), Wn(7, "5", 2)),
  // In came 3 SEC teams: Tennessee, Texas, and Alabama.: Grok's SEC-rule bracket
  kIn: (s, f) => { const on = (w: number, seed: number) => (f >= w ? [seed] : []);
    return BR(s, f, bk("grok", [...on(W(7, "tennessee"), 5), ...on(W(7, "texas"), 6), ...on(Wn(7, "alabama", 1), 11)]), -1, W(7, "came")); },

  // ---------------- Claude ----------------
  // Claude went the other way.
  claude: (s, f) => HOST(s, f, "ai:claude", "set", 1, W(8, "other")),
  // With the rule on, it dropped Texas, and still left Alabama out.: the two coaches
  cTex: (s, f) => COACHES(s, f, [SARK, "dazed"], [DEBOER, "dazed"], -1, W(8, "texas")),
  // Its closest call: Iowa, over Alabama.
  cClose: (s, f) => BR(s, f, CLQ([0, 1]), 1, W(8, "iowa")),

  // ---------------- Utah ----------------
  // But the rule couldn't move Utah.
  utah: (s, f) => COACH(s, f, SCALLEY, -6, "grin", -1, W(9, "utah")),
  // Unbeaten Utah stayed number 1 in 11 of 12.: the big screen
  u11: (s, f) => SCREEN(s, f, SB(UT([0, 1])), W(9, "11")),
  // Grok's reason: "a true zero still beat a discounted 0.6 loss."
  uQ: (s, f) => BR(s, f, GKQ([0, 1, 2, 3]), -1, W(9, "zero")),

  // ---------------- blind ----------------
  // Now, the blind bracket. No names.: the empty board
  blind: (s, f) => BR(s, f, BLANK, 1, W(10, "names")),
  // Georgia became Team 120. The SEC became Conference E.
  bGa: (s, f) => BR(s, f, CODE(f >= Wn(10, "sec", 1) ? [2, 3] : [0, 1]), -1, W(10, "120")),
  // And the AIs were told not to guess.: the four at the desk
  bGuess: (s, f) => DESK(s, f, { "ai:claude": "stern", "ai:gpt": "set", "ai:grok": "stern", "ai:gemini": "set" }, -1, W(10, "guess")),
  // With the names gone, SEC teams took 29 spots. 6 fewer than the fair bracket.: the big screen
  bSpots: (s, f) => SCREEN(s, f, SB(SPOTS(f >= W(11, "29") ? [0, 2] : [0])), W(11, "29")),
  // Tennessee went from 11 brackets to 8. Texas, 11 to 9. Alabama, 0.
  bDrop: (s, f) => BR(s, f, DROP(f >= W(11, "alabama") ? [0, 1, 2] : f >= Wn(11, "texas", 1) ? [0, 1] : [0]), -1, W(11, "tennessee")),
  // Georgia still made all 12.
  bGa12: (s, f) => COACH(s, f, SMART, 6, "grin", 1, W(12, "all")),
  // Gemini never knew it was Georgia.: the top of Gemini's blind bracket (decoded)
  bGem: (s, f) => ROWS(s, f, bk("gemini", [2], "blind"), 1, 4, -1, W(12, "knew")),
  // It still said Team 120 "dominated the strongest conference."
  bQ: (s, f) => BR(s, f, GMQ([0, 1, 2, 3]), 1, W(12, "dominated")),

  // ---------------- champions and the close ----------------
  // And the champion?: the whole stadium, the champions on the big screen
  cup: (s, f) => STADIUM(s, f, SB(CHAMPS([]))),
  // Fair: Utah 6, Georgia 6. With the rule: Georgia 7. Blind: 6 and 6, again.
  ch: (s, f) => BR(s, f, CHAMPS(f >= W(13, "blind") ? [2] : f >= W(13, "with") ? [1] : [0]), 1, W(13, "fair")),
  // So, a 60% discount bought the SEC 8 more spots.: the big screen
  end: (s, f) => SCREEN(s, f, SB(SPOTS([0, 1])), W(14, "8")),
  // Hiding the names left it with 6 fewer.
  endN: (s, f) => BR(s, f, SPOTS([0, 2]), 1, W(14, "6")),
  // The real playoff starts December 18.: the real first round
  endDate: (s, f) => BR(s, f, ROUND1, -1, W(14, "18")),
  // Which bracket looks most like the committee's?: the four at the desk (moved right of the end card)
  endQ: (s, f) => aside(DESK(s, f, { "ai:claude": "grin", "ai:gpt": "smile", "ai:grok": "grin", "ai:gemini": "smile" }, -1, W(14, "committee's"))),
};

export const STORY = makeStory(CUTS, TOTAL, SPECS);
const sh = (g: string) => STORY.SHOTS.find((x) => x.g === g)!;
const B = (g: string) => sh(g).b, Af = (g: string) => sh(g).a;
const RED = "#d2262a";
export const ITEMS = (): Item[] => ([
  { key: "h-four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: Af("hTest"), f1: B("hTest"), y: 18.6 },
  { key: "f-35", kind: "pill", text: "12 OF 12", sub: "Georgia, fair bracket", f0: Wn(3, "all", 2), f1: B("fGa"), y: 24.5, size: 96 },
  { key: "f-ala", kind: "pill", text: "1 OF 12", sub: "Alabama, fair bracket", f0: W(3, "alabama"), f1: B("fAla"), y: 24.5, size: 96 },
  { key: "r-ala", kind: "pill", text: "9-3", sub: "the biggest winner", f0: W(4, "alabama"), f1: B("rAla"), y: 24.5, size: 104 },
  { key: "t-gpt", kind: "tag", text: "GPT-6.1 TERRA", f0: Af("gpt"), f1: B("pGot"), y: 18.2, bg: AI_COL.gpt },
  { key: "p-12", kind: "pill", text: "PAC-12 CHAMPION", sub: "Boise State, 11-2", f0: W(5, "pac-12"), f1: B("pClose"), y: 24.5, size: 72 },
  { key: "t-tenn", kind: "pill", text: "10-2", sub: "Tennessee", f0: W(6, "tennessee"), f1: B("tenn"), y: 24.5, size: 104 },
  { key: "t-gem0", kind: "tag", text: "GEMINI 4 HYDROGEN", f0: Af("tHome"), f1: B("tHome"), y: 18.2, bg: AI_COL.gemini },
  { key: "t-grok", kind: "tag", text: "GROK 4.7", f0: Af("grok"), f1: B("kIn"), y: 18.2, bg: AI_COL.grok },
  { key: "t-claude", kind: "tag", text: "CLAUDE HAIKU 5.5", f0: Af("claude"), f1: B("cClose"), y: 18.2, bg: AI_COL.claude },
  { key: "c-out", kind: "stamp", text: "OUT", f0: W(8, "texas") + 2, f1: B("cTex"), y: 28.5, rot: -4, bg: RED, fg: "#ffffff", size: 150 },
  { key: "u-13", kind: "pill", text: "13-0", sub: "the only unbeaten team", f0: W(9, "utah"), f1: B("utah"), y: 24.5, size: 104 },
  { key: "t-grok2", kind: "tag", text: "GROK 4.7", f0: Af("uQ"), f1: B("uQ"), y: 18.2, bg: AI_COL.grok },
  { key: "b-hide", kind: "stamp", text: "NAMES HIDDEN", f0: W(10, "names") + 2, f1: B("blind"), y: 36, rot: -5, bg: RED, fg: "#ffffff", size: 110 },
  { key: "b-6", kind: "pill", text: "6 FEWER", sub: "SEC spots, blind v fair", f0: W(11, "6"), f1: B("bSpots"), y: 24.5, size: 96 },
  { key: "b-ga", kind: "pill", text: "12 OF 12", sub: "Georgia, blind bracket", f0: W(12, "all"), f1: B("bGa12"), y: 24.5, size: 96 },
  { key: "t-gem", kind: "tag", text: "GEMINI 4 HYDROGEN", f0: Af("bGem"), f1: B("bQ"), y: 18.2, bg: AI_COL.gemini },
] as Item[]).filter((i) => i.f1 > i.f0)
  // every label fits the 1080 px frame with a margin, at its largest pop-in size
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
/** caption words that a label says at the same moment in the same place are left out of the captions: [first frame, end frame) */
export const CAPTION_MUTE: [number, number][] = [];
