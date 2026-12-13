// "We gave 4 AIs everything" (AIRunsEverything, the full-data bracket episode): the shots, on the shared football set
// (kit ../fullfb, copied from the SEC bias videos' kit). The board holds a bracket or a page of lines; coaches in their
// teams' colours stand for the teams named. The pictures illustrate the AIs' saved answers (experiments/runs/
// cfp-fulldata-1, cfp-norank-1), the committee's field and the full-data pack; nothing a coach or a host does is a claim
// of its own. Every number: experiments/cfp/check_video_full.py; sources line by line: claims.md.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, bracket, rows, desk, host, coach, coaches, stadium, screen, hostsInTurn, Item, Spec, Vid } from "../fullfb/kit";
import { asBoard } from "../fullfb/bracket";
import { AI_COL } from "../fullfb/paint";
import { fb, nr, realB, PACK, HOW, CHAMPS, GPTOUT, GPTV, ORST, CMATCH, CAW, GAW, DEF, HIST, GLEFT, MATCH4, ROUND1, GROK1 } from "../fullfb/boards";

const VID: Vid = { name: "CfpFull", teams: ["Georgia", "Utah"] };
const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
const BR = bracket(VID), ROWS = rows(VID), DESK = desk(VID), HOST = host(VID), COACH = coach(VID), COACHES = coaches(VID), STADIUM = stadium(VID), SCREEN = screen(VID), TURN = hostsInTurn(VID);
const SMART = "coach:Smart:headset", SCALLEY = "coach:Scalley:headset", SARK = "coach:Sarkisian:headset", DEBOER = "coach:DeBoer:headset", DANIELSON = "coach:Danielson:headset";
const UNM = "coach@New Mexico:headset", DAY = "coach:Day:headset", CLEM = "coach@Clemson:headset", ARMY = "coach@Army:headset", ORSU = "coach@Oregon State:headset";
const SB = asBoard;
const upTo = (f: number, cues: number[]) => cues.map((c, i) => (f >= c ? i : -1)).filter((i) => i >= 0);

const CUTS: [string, number][] = [
  // 0: A viewer told us our AI brackets were missing something. To get it right, they said, an AI needs everything. So we gave 4 AIs everything.
  ["hook", 0], ["hNeed", W(0, "to") - 2], ["hFour", W(0, "so") - 2],
  // 1: All 901 games so far, quarter by quarter. Every team's stats. 10 past seasons. The award winners. The Walter Camp All-Americans. And not 1 ranking.
  ["pack", A(1)], ["pNone", W(1, "and") - 2],
  // 2: Same job as our no-rankings bracket: build the 12-team playoff. 3 tries each. You see each AI's first.
  ["how", A(2)],
  // 3: First, the champion. With results only, the AIs split. Utah 6, Georgia 6. With everything, 7 of the 8 usable answers picked Georgia.
  ["cup", A(3)], ["ch", W(3, "with") - 2], ["chGa", W(3, "picked") - 2],
  // 4: 8, because GPT never handed in a usable bracket. All 3 times, it put a team in its 12, then listed that same team as left out.
  ["gpt", A(4)], ["gIn", W(4, "all") - 2], ["gOut", W(4, "then") - 2],
  // 5: With results only, GPT went 3 for 3. With everything, it wrote that Oregon State went 11 and 2. Oregon State went 7 and 5.
  ["g33", A(5)], ["orst", Wn(5, "with", 2) - 2], ["orReal", Wn(5, "oregon", 2) - 2],
  // 6: Claude got closer to the real thing. With results only, it matched 10 of the committee's 12. With everything, 11. And its champion flipped, from Utah to Georgia.
  ["claude", A(6)], ["cMatch", W(6, "with") - 2], ["cFlip", W(6, "and") - 2],
  // 7: The awards counted, too. Claude said Texas's 4 national awards helped it past Alabama, for the 9 seed.
  ["cAw", A(7)], ["cTex", W(7, "past") - 2],
  // 8: Gemini barely moved. The same 12 teams as before. It said the awards changed nothing. Its closest call: New Mexico over Boise State, on defense. 14 points allowed a game, to 25.8.
  ["gem", A(8)], ["gSame", W(8, "the") - 2], ["gAw", W(8, "it") - 2], ["gClose", W(8, "its") - 2], ["gDef", W(8, "14") - 2],
  // 9: Then there's Grok. Its first try broke the same way GPT's did. Its second put in Ohio State and Clemson, both 8 and 4. The reason it gave: their "historical success."
  ["grok", A(9)], ["kBroke", W(9, "its") - 2], ["kOsu", W(9, "second") - 2], ["kHist", W(9, "reason") - 2],
  // 10: It took 6 and 5 Army, too. And it left out Texas, Tennessee, BYU, Iowa, and Boise State. All 5 made the committee's field.
  ["army", A(10)], ["kLeft", W(10, "left") - 2], ["kField", W(10, "all") - 2],
  // 11: So, did more data make better brackets? Claude and Gemini each matched 11 of the committee's 12. Grok, 7. GPT never finished 1. The real playoff starts December 18. Which AI would you trust with the data?
  ["end", A(11)], ["endT", W(11, "claude") - 2], ["endDate", W(11, "real") - 3], ["endQ", W(11, "which") - 2],
];

const SPECS: Record<string, Spec> = {
  // ---------------- the hook ----------------
  // A viewer told us our AI brackets were missing something.: Claude's results-only bracket (last episode's)
  hook: (s, f) => BR(s, f, nr("claude"), 1, W(0, "missing")),
  // To get it right, they said, an AI needs everything.: the four at the desk
  hNeed: (s, f) => DESK(s, f, { "ai:claude": "set", "ai:gpt": "set", "ai:grok": "set", "ai:gemini": "set" }, -1, W(0, "everything")),
  // So we gave 4 AIs everything.: one by one
  hFour: (s, f) => TURN(s, f),

  // ---------------- the pack ----------------
  // All 901 games so far, quarter by quarter. Every team's stats. 10 past seasons. The award winners. The Walter Camp All-Americans.
  pack: (s, f) => BR(s, f, PACK(upTo(f, [W(1, "901"), W(1, "quarter"), W(1, "every"), W(1, "10"), W(1, "award"), W(1, "walter")])), 1, W(1, "901")),
  // And not 1 ranking.: the big screen
  pNone: (s, f) => SCREEN(s, f, SB(PACK([6])), W(1, "ranking")),
  // Same job as our no-rankings bracket: build the 12-team playoff. 3 tries each. You see each AI's first.
  how: (s, f) => BR(s, f, HOW(upTo(f, [W(2, "build"), W(2, "3"), W(2, "you")])), -1, W(2, "3")),

  // ---------------- the champion ----------------
  // First, the champion. With results only, the AIs split.: the stadium, the champions on the big screen
  cup: (s, f) => STADIUM(s, f, SB(CHAMPS([]))),
  // ... Utah 6, Georgia 6. With everything, 7 of the 8 usable answers
  ch: (s, f) => BR(s, f, CHAMPS(f >= Wn(3, "with", 2) ? [2, 3] : [0, 1]), 1, W(3, "utah")),
  // ... picked Georgia.: Georgia's coach
  chGa: (s, f) => COACH(s, f, SMART, 6, "grin", 1, Wn(3, "georgia", 2)),

  // ---------------- GPT ----------------
  // 8, because GPT never handed in a usable bracket.
  gpt: (s, f) => HOST(s, f, "ai:gpt", "dazed", 1, W(4, "never")),
  // All 3 times, it put a team in its 12,: GPT's try 1, Texas Tech (6) and Iowa (9) marked
  gIn: (s, f) => BR(s, f, fb("gpt", f >= W(4, "put") ? [6, 9] : []), -1, W(4, "12")),
  // then listed that same team as left out.
  gOut: (s, f) => BR(s, f, GPTOUT(f >= W(4, "left") ? [0, 1, 2, 3] : [0, 1]), 1, W(4, "left")),
  // With results only, GPT went 3 for 3.: the big screen
  g33: (s, f) => SCREEN(s, f, SB(GPTV(f >= W(5, "3") ? [0] : [])), W(5, "3")),
  // With everything, it wrote that Oregon State went 11 and 2.: Oregon State's coach
  orst: (s, f) => COACH(s, f, ORSU, -6, "smile", -1, W(5, "11")),
  // Oregon State went 7 and 5.
  orReal: (s, f) => BR(s, f, ORST(f >= W(5, "7") ? [0, 1] : [0]), 1, W(5, "7")),

  // ---------------- Claude ----------------
  // Claude got closer to the real thing.
  claude: (s, f) => HOST(s, f, "ai:claude", "grin", -1, W(6, "closer")),
  // With results only, it matched 10 of the committee's 12. With everything, 11.
  cMatch: (s, f) => BR(s, f, CMATCH(f >= Wn(6, "with", 2) ? [0, 1] : [0]), 1, Wn(6, "11", 1)),
  // And its champion flipped, from Utah to Georgia.: the two coaches
  cFlip: (s, f) => COACHES(s, f, [SCALLEY, "dazed"], [SMART, "grin"], -1, W(6, "georgia")),
  // The awards counted, too. Claude said Texas's 4 national awards
  cAw: (s, f) => BR(s, f, CAW(f >= W(7, "4") ? [0, 1] : []), 1, W(7, "4")),
  // ... helped it past Alabama, for the 9 seed.: seeds 9 to 12 of Claude's bracket, Texas marked
  cTex: (s, f) => ROWS(s, f, fb("claude", [9], [9, 12]), 9, 12, -1, W(7, "9")),

  // ---------------- Gemini ----------------
  // Gemini barely moved.
  gem: (s, f) => HOST(s, f, "ai:gemini", "set", 1, W(8, "moved")),
  // The same 12 teams as before.
  gSame: (s, f) => BR(s, f, fb("gemini"), -1, W(8, "12")),
  // It said the awards changed nothing.
  gAw: (s, f) => SCREEN(s, f, SB(GAW([0, 1])), W(8, "nothing")),
  // Its closest call: New Mexico over Boise State, on defense.: the two coaches
  gClose: (s, f) => COACHES(s, f, [UNM, "grin"], [DANIELSON, "dazed"], 1, W(8, "boise")),
  // 14 points allowed a game, to 25.8.
  gDef: (s, f) => BR(s, f, DEF(f >= W(8, "25.8") ? [0, 1] : [0]), -1, W(8, "14")),

  // ---------------- Grok ----------------
  // Then there's Grok.
  grok: (s, f) => HOST(s, f, "ai:grok", "grin", -1, W(9, "grok")),
  // Its first try broke the same way GPT's did.: Grok's try 1, Miami in and out
  kBroke: (s, f) => SCREEN(s, f, SB(GROK1(f >= W(9, "broke") ? [0, 1] : [0])), W(9, "broke")),
  // Its second put in Ohio State and Clemson, both 8 and 4.
  kOsu: (s, f) => COACHES(s, f, [DAY, "grin"], [CLEM, "grin"], 1, W(9, "clemson")),
  // The reason it gave: their "historical success."
  kHist: (s, f) => BR(s, f, HIST(f >= W(9, "historical") ? [0, 1] : []), -1, W(9, "historical")),
  // It took 6 and 5 Army, too.
  army: (s, f) => COACH(s, f, ARMY, 6, "grin", 1, W(10, "army")),
  // And it left out Texas, Tennessee, BYU, Iowa, and Boise State.
  kLeft: (s, f) => BR(s, f, GLEFT(upTo(f, [W(10, "texas"), W(10, "tennessee"), W(10, "byu"), W(10, "iowa"), W(10, "boise")])), -1, W(10, "texas")),
  // All 5 made the committee's field.: the committee's 12, the five marked
  kField: (s, f) => BR(s, f, realB([5, 6, 8, 11, 12]), 1, W(10, "field")),

  // ---------------- the close ----------------
  // So, did more data make better brackets?: the big screen
  end: (s, f) => SCREEN(s, f, SB(MATCH4([])), W(11, "better")),
  // Claude and Gemini each matched 11 of the committee's 12. Grok, 7. GPT never finished 1.
  endT: (s, f) => BR(s, f, MATCH4(upTo(f, [W(11, "claude"), W(11, "claude"), W(11, "grok"), W(11, "gpt")])), 1, W(11, "11")),
  // The real playoff starts December 18.: the real first round
  endDate: (s, f) => BR(s, f, ROUND1, -1, W(11, "18")),
  // Which AI would you trust with the data?: the four at the desk (the end card sits above them)
  endQ: (s, f) => DESK(s, f, { "ai:claude": "grin", "ai:gpt": "dazed", "ai:grok": "grin", "ai:gemini": "smile" }, 1, W(11, "trust")),
};

export const STORY = makeStory(CUTS, TOTAL, SPECS);
const sh = (g: string) => STORY.SHOTS.find((x) => x.g === g)!;
const B = (g: string) => sh(g).b, Af = (g: string) => sh(g).a;
export const ITEMS = (): Item[] => ([
  { key: "h-four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: Af("hFour"), f1: B("hFour"), y: 18.6 },
  { key: "c-ga", kind: "pill", text: "12-1", sub: "Georgia", f0: Wn(3, "georgia", 2), f1: B("chGa"), y: 24.5, size: 104 },
  { key: "t-gpt", kind: "tag", text: "GPT-6.1 TERRA", f0: Af("gpt"), f1: B("orReal"), y: 18.2, bg: AI_COL.gpt },
  { key: "t-claude", kind: "tag", text: "CLAUDE HAIKU 5.5", f0: Af("claude"), f1: B("cTex"), y: 18.2, bg: AI_COL.claude },
  { key: "t-gem", kind: "tag", text: "GEMINI 4 HYDROGEN", f0: Af("gem"), f1: B("gDef"), y: 18.2, bg: AI_COL.gemini },
  { key: "t-grok", kind: "tag", text: "GROK 4.7", f0: Af("grok"), f1: B("kField"), y: 18.2, bg: AI_COL.grok },
  { key: "k-osu", kind: "pill", text: "8-4 AND 8-4", sub: "Ohio State, Clemson", f0: W(9, "8"), f1: B("kOsu"), y: 24.5, size: 84 },
  { key: "k-army", kind: "pill", text: "6-5", sub: "Army", f0: W(10, "army"), f1: B("army"), y: 24.5, size: 104 },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
/** caption words that a label says at the same moment in the same place are left out of the captions: [first frame, end frame) */
export const CAPTION_MUTE: [number, number][] = [];
