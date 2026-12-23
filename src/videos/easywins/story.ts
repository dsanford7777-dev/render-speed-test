// "We erased every easy win" (AIRunsEverything): the shots, on the shared football set. The boards hold the AIs' saved
// answers and the season's scores (../easyfb/boards.ts); coaches in team colours stand for the teams named. Sources: claims.md.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, bracket, rows, desk, host, coach, coaches, screen, hostsInTurn, Item, Spec, Vid } from "../easyfb/kit";
import { asBoard as SB } from "../easyfb/bracket";
import { AI_COL } from "../easyfb/paint";
import { bk, count, UTAHW, BYUWINS, LIBW, RULE1, RULE2, TRIES, FIRST, CHAMP, GROKQ, SMALL, OUW, HALF, RED, GA } from "../easyfb/boards";

const VID: Vid = { name: "EasyWins", teams: ["Utah", "Georgia"] };
const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
const BR = bracket(VID), ROWS = rows(VID), DESK = desk(VID), HOST = host(VID), COACH = coach(VID), COACHES = coaches(VID), SCREEN = screen(VID), TURN = hostsInTurn(VID);
const SCALLEY = "coach:Scalley:headset", SMART = "coach:Smart:headset", SARK = "coach:Sarkisian:headset", SITAKE = "coach:Sitake:headset", FREEMAN = "coach:Freeman:headset",
  CHADWELL = "coach:Chadwell:headset", OU = "coach@Oklahoma:headset", ORE = "coach@Oregon:headset", RILEY = "coach:Riley:headset", DEBOER = "coach:DeBoer:headset";
/** how many wins are struck out by frame f: one every `step` frames from f0 */
const cut = (f: number, f0: number, n: number, step: number) => Math.max(0, Math.min(n, Math.floor((f - f0) / step) + 1));

const CUTS: [string, number][] = [
  // 0: Fans keep telling us that winning doesn't count if you play terrible teams. So we erased every easy win, and asked 4 AI models to pick the playoff again. Last time, all 4 had unbeaten Utah first. This time, none of them did.
  ["hook", 0], ["hErase", W(0, "so") - 2], ["hFour", W(0, "asked") - 2], ["hLast", W(0, "last") - 2], ["hNone", W(0, "this") - 2],
  // 1: Here's the rule. Beat a team without a winning record, or a team from a lower division, and that win is gone. Every loss stays. No rankings. No polls. Claude, GPT, Grok and Gemini got 3 tries each, the same as in our no-rankings bracket.
  ["rHost", A(1)], ["rule", W(1, "beat") - 2], ["rSaw", W(1, "every") - 2], ["rFour", W(1, "claude") - 2], ["rTries", W(1, "3") - 2],
  // 2: So, Utah. 13 and 0 becomes 4 and 0. 9 wins, gone. Before, Utah was the 1 seed in all 12 brackets. Now, in none.
  ["utah", A(2)], ["uWins", W(2, "9") - 2], ["uSeed", W(2, "before") - 2],
  // 3: Georgia moved up. 12 and 1 becomes 6 and 1, and that was good for the top seed in 11 of 12. And the title? Before, Utah and Georgia split it, 6 and 6. Now, every AI picks Georgia, every time.
  ["ga", A(3)], ["gSeed", W(3, "that") - 2], ["gTitle", W(3, "title") - 4], ["gAll", W(3, "now") - 2],
  // 4: Grok's closest call was Texas, with 3 losses, or Utah, with none. It gave Texas the 2 seed. The reason: "seven high-end wins outweighed Utah's perfect, shorter Big 12 slate."
  ["grok", A(4)], ["kTwo", W(4, "texas") - 2], ["kSeed", W(4, "it") - 2], ["kWhy", W(4, "reason") - 4],
  // 5: Claude went further. On its first try, unbeaten Utah fell to sixth, behind Notre Dame. No week off.
  ["claude", A(5)], ["cRows", W(5, "on") - 2], ["cBye", W(5, "no") - 2],
  // 6: But the biggest loser is BYU. 10 and 2 becomes 2 and 2. It was in 9 of 12 brackets. Now, zero. And one of the 2 wins it kept was over Notre Dame, who made all 12.
  ["byu", A(6)], ["bIn", W(6, "it") - 2], ["bWins", W(6, "one") - 6], ["bNd", W(6, "who") - 2],
  // 7: The small conferences got hit too. Grok's old bracket had 5 of their teams in a row, seeds 6 through 10. Liberty was the 6 seed, at 11 and 2. Take out the easy wins, and Liberty is 1 and 2. Grok cut all 5.
  ["small", A(7)], ["sRow", W(7, "had") - 2], ["sLib", W(7, "liberty") - 2], ["sErase", W(7, "take") - 2], ["sOne", Wn(7, "liberty", 2) - 2], ["sCut", W(7, "cut") - 8],
  // 8: So who got in? Oklahoma. 4 losses, and not one bracket before. Now, 7 of 12. It still had wins over Texas, Florida and Ole Miss.
  ["okla", A(8)], ["oIn", W(8, "not") - 2], ["oWins", W(8, "it") - 2],
  // 9: Oregon has 4 losses too. It went from 2 brackets to 8. USC went from 1 to 8.
  ["ore", A(9)], ["orNum", W(9, "it") - 2], ["usc", W(9, "usc") - 2],
  // 10: And Alabama? 9 and 3 becomes 3 and 3. One bracket before. One bracket now.
  ["bama", A(10)], ["aNum", W(10, "one") - 2],
  // 11: So, were the fans right? Half right. Easy wins were holding up Utah's 1 seed. But even with 9 wins erased, Utah still made all 12 brackets.
  ["fans", A(11)], ["fEasy", W(11, "easy") - 2], ["fNum", W(11, "but") - 2],
  // 12: So who earned the 1 seed: the team that never lost, or the team that beat better teams? Next, we grade all 4 on their quarterfinal picks.
  ["who", A(12)], ["next", W(12, "next") - 2],
];

const SPECS: Record<string, Spec> = {
  // the unbeaten team everyone argues about
  hook: (s, f) => COACH(s, f, SCALLEY, -6, "neutral", -1, W(0, "terrible")),
  // Utah's wins, the nine easy ones struck out one by one
  hErase: (s, f) => BR(s, f, UTAHW(f < W(0, "erased") ? 0 : cut(f, W(0, "erased"), 9, 3)), 1, W(0, "erased")),
  hFour: (s, f) => TURN(s, f, "set"),
  hLast: (s, f) => SCREEN(s, f, SB(FIRST(cut(f, W(0, "all"), 4, 6))), W(0, "utah")),
  hNone: (s, f) => COACH(s, f, SCALLEY, -6, "dazed", 1, W(0, "none")),

  rHost: (s, f) => HOST(s, f, "ai:gpt", "smile", 1, W(1, "rule")),
  rule: (s, f) => BR(s, f, RULE1(f >= W(1, "lower")), -1, W(1, "gone")),
  rSaw: (s, f) => SCREEN(s, f, SB(RULE2(f >= W(1, "polls") ? [2] : f >= W(1, "rankings") ? [1] : [0])), W(1, "loss")),
  rFour: (s, f) => DESK(s, f, { "ai:claude": "smile", "ai:gpt": "set", "ai:grok": "smile", "ai:gemini": "set" }, 1, W(1, "claude")),
  rTries: (s, f) => BR(s, f, TRIES, 1, W(1, "3")),

  utah: (s, f) => COACH(s, f, SCALLEY, -6, f >= W(2, "becomes") ? "dazed" : "grin", -1, W(2, "becomes")),
  uWins: (s, f) => BR(s, f, UTAHW(cut(f, W(2, "9"), 9, 2), f >= W(2, "9") + 20), -1, W(2, "gone")),
  uSeed: (s, f) => SCREEN(s, f, SB(count("useed", "UTAH, 1 SEED", "12 OF 12", "0 OF 12", f >= W(2, "none") - 6, RED)), W(2, "none")),

  ga: (s, f) => COACH(s, f, SMART, 6, "grin", 1, W(3, "becomes")),
  gSeed: (s, f) => BR(s, f, count("gseed", "GEORGIA, 1 SEED", "0 OF 12", "11 OF 12", f >= W(3, "11"), GA), 1, W(3, "11")),
  gTitle: (s, f) => SCREEN(s, f, SB(CHAMP), W(3, "split")),
  gAll: (s, f) => DESK(s, f, { "ai:claude": "grin", "ai:gpt": "grin", "ai:grok": "grin", "ai:gemini": "grin" }, -1, W(3, "every")),

  grok: (s, f) => HOST(s, f, "ai:grok", "stern", 1, W(4, "closest")),
  kTwo: (s, f) => COACHES(s, f, [SARK, "set"], [SCALLEY, "set"], 1, W(4, "utah")),
  kSeed: (s, f) => ROWS(s, f, bk("grok", "now", f >= W(4, "texas") ? [2] : []), 1, 4, -1, W(4, "2")),
  kWhy: (s, f) => BR(s, f, GROKQ(f >= W(4, "shorter") ? [3, 4] : f >= W(4, "utah's") ? [2] : [0, 1]), 1, W(4, "outweighed")),

  claude: (s, f) => HOST(s, f, "ai:claude", "set", -1, W(5, "further")),
  cRows: (s, f) => ROWS(s, f, bk("claude", "now", f >= W(5, "behind") ? [5, 6] : f >= W(5, "utah") ? [6] : []), 1, 6, 1, W(5, "sixth")),
  cBye: (s, f) => COACH(s, f, SCALLEY, -6, "dazed", 1, W(5, "week")),

  byu: (s, f) => COACH(s, f, SITAKE, 6, f >= W(6, "becomes") ? "dazed" : "neutral", 1, W(6, "becomes")),
  bIn: (s, f) => SCREEN(s, f, SB(count("bin", "BYU, IN THE FIELD", "9 OF 12", "0 OF 12", f >= W(6, "zero"), "#002e5d")), W(6, "zero")),
  bWins: (s, f) => BR(s, f, BYUWINS(8, f >= W(6, "notre") ? ["Notre Dame"] : []), -1, W(6, "notre")),
  bNd: (s, f) => COACH(s, f, FREEMAN, -6, "grin", -1, W(6, "all")),

  small: (s, f) => HOST(s, f, "ai:grok", "set", -1, W(7, "hit")),
  sRow: (s, f) => ROWS(s, f, bk("grok", "before", [6, 7, 8, 9, 10]), 6, 10, 1, W(7, "seeds")),
  sLib: (s, f) => COACH(s, f, CHADWELL, 6, "smile", 1, W(7, "11")),
  sErase: (s, f) => BR(s, f, LIBW(cut(f, W(7, "take") + 4, 10, 2)), -1, W(7, "easy")),
  sOne: (s, f) => COACH(s, f, CHADWELL, 6, "dazed", -1, W(7, "1")),
  sCut: (s, f) => SCREEN(s, f, SB(SMALL(f >= W(7, "cut"))), W(7, "cut")),

  okla: (s, f) => COACH(s, f, OU, -6, "grin", -1, W(8, "oklahoma")),
  oIn: (s, f) => BR(s, f, count("oin", "OKLAHOMA, IN FIELD", "0 OF 12", "7 OF 12", f >= W(8, "7"), "#841617"), 1, W(8, "7")),
  oWins: (s, f) => SCREEN(s, f, SB(OUW(f >= W(8, "ole") ? 3 : f >= W(8, "florida") ? 2 : f >= W(8, "texas") ? 1 : 0)), W(8, "texas")),

  ore: (s, f) => COACH(s, f, ORE, 6, "smile", 1, W(9, "4")),
  orNum: (s, f) => BR(s, f, count("orin", "OREGON, IN FIELD", "2 OF 12", "8 OF 12", f >= W(9, "8"), "#154733"), -1, W(9, "8")),
  usc: (s, f) => COACH(s, f, RILEY, -6, "grin", -1, Wn(9, "8", 2)),

  bama: (s, f) => COACH(s, f, DEBOER, 6, f >= W(10, "becomes") ? "dazed" : "neutral", 1, W(10, "becomes")),
  aNum: (s, f) => SCREEN(s, f, SB(count("anum", "ALABAMA, IN FIELD", "1 OF 12", "1 OF 12", f >= Wn(10, "one", 2), "#9e1b32")), Wn(10, "one", 2)),

  fans: (s, f) => DESK(s, f, { "ai:claude": "smile", "ai:gpt": "set", "ai:grok": "smile", "ai:gemini": "set" }, 1, W(11, "half")),
  fEasy: (s, f) => BR(s, f, UTAHW(9, true), 1, W(11, "holding")),
  fNum: (s, f) => SCREEN(s, f, SB(HALF(f >= W(11, "still"))), W(11, "all")),

  who: (s, f) => COACHES(s, f, [SCALLEY, "set"], [SMART, "set"], 1, W(12, "better")),
  next: (s, f) => DESK(s, f, { "ai:claude": "grin", "ai:gpt": "smile", "ai:grok": "grin", "ai:gemini": "smile" }, -1, W(12, "grade")),
};

export const STORY = makeStory(CUTS, TOTAL, SPECS);
const sh = (g: string) => STORY.SHOTS.find((x) => x.g === g)!;
const B = (g: string) => sh(g).b, Af = (g: string) => sh(g).a;
/** a team's record, then the record with its easy wins erased */
const rec = (key: string, shot: string, team: string, a: string, b: string, f0: number, f1: number): Item[] => [
  { key: key + "a", kind: "pill", text: a, sub: team, f0, f1, y: 24.5, size: 104 },
  { key: key + "b", kind: "pill", text: b, sub: "easy wins erased", f0: f1, f1: B(shot), y: 24.5, size: 104 }];
export const ITEMS = (): Item[] => ([
  { key: "h-13", kind: "pill", text: "13-0", sub: "Utah", f0: 6, f1: B("hook"), y: 24.5, size: 104 },
  { key: "h-four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: Af("hFour"), f1: B("hFour"), y: 18.6 },
  { key: "h-none", kind: "stamp", text: "0 OF 4", f0: W(0, "none"), f1: B("hNone"), y: 25, rot: -4, bg: "#d2262a", fg: "#ffffff", size: 150 },
  { key: "r-four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: Af("rFour"), f1: B("rFour"), y: 33.5 },
  ...rec("u", "utah", "Utah", "13-0", "4-0", W(2, "utah"), W(2, "becomes")),
  ...rec("g", "ga", "Georgia", "12-1", "6-1", W(3, "georgia"), W(3, "becomes")),
  { key: "g-all", kind: "pill", text: "12 OF 12", sub: "Georgia wins it all", f0: W(3, "every"), f1: B("gAll"), y: 29.5, size: 96 },
  { key: "t-grok", kind: "tag", text: "GROK 4.7", f0: Af("grok"), f1: B("kWhy"), y: 18.2, bg: AI_COL.grok },
  { key: "k-rec", kind: "pill", text: "10-3 OR 13-0", sub: "Texas or Utah", f0: W(4, "utah"), f1: B("kTwo"), y: 25.5, size: 84 },
  { key: "t-claude", kind: "tag", text: "CLAUDE HAIKU 5.5", f0: Af("claude"), f1: B("cBye"), y: 18.2, bg: AI_COL.claude },
  { key: "c-bye", kind: "stamp", text: "NO BYE", f0: W(5, "week"), f1: B("cBye"), y: 26, rot: -4, bg: "#d2262a", fg: "#ffffff", size: 150 },
  ...rec("b", "byu", "BYU", "10-2", "2-2", W(6, "byu"), W(6, "becomes")),
  { key: "b-nd", kind: "pill", text: "12 OF 12", sub: "Notre Dame, in the field", f0: Af("bNd") + 2, f1: B("bNd"), y: 24.5, size: 96 },
  { key: "t-grok2", kind: "tag", text: "GROK 4.7", f0: Af("small"), f1: B("small"), y: 18.2, bg: AI_COL.grok },
  { key: "l-a", kind: "pill", text: "11-2", sub: "Liberty", f0: Af("sLib") + 2, f1: B("sLib"), y: 24.5, size: 104 },
  { key: "l-b", kind: "pill", text: "1-2", sub: "easy wins erased", f0: Af("sOne") + 2, f1: B("sOne"), y: 24.5, size: 104 },
  { key: "o-rec", kind: "pill", text: "8-4", sub: "Oklahoma", f0: W(8, "oklahoma"), f1: B("okla"), y: 24.5, size: 104 },
  { key: "or-rec", kind: "pill", text: "8-4", sub: "Oregon", f0: W(9, "oregon"), f1: B("ore"), y: 24.5, size: 104 },
  { key: "sc-n", kind: "pill", text: "1 TO 8", sub: "USC, of 12 brackets", f0: W(9, "usc"), f1: B("usc"), y: 24.5, size: 96 },
  ...rec("a", "bama", "Alabama", "9-3", "3-3", W(10, "alabama"), W(10, "becomes")),
  { key: "f-half", kind: "stamp", text: "HALF RIGHT", f0: W(11, "half"), f1: B("fans"), y: 29, rot: -4, bg: "#e0a020", fg: "#120c16", size: 110 },
  { key: "w-rec", kind: "pill", text: "UTAH OR GEORGIA", sub: "who earned the 1 seed?", f0: W(12, "1"), f1: B("who"), y: 25.5, size: 72 },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.size }));
export const CAPTION_MUTE: [number, number][] = [];
