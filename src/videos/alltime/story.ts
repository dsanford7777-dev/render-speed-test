// "The all-time playoff, names on and names off" (AIRunsEverything): the shots, on the shared football set. Players in plain
// helmets and team colours stand for the four teams (grey ones once the names are hidden); the boards hold the AIs' saved
// answers and the sheet's numbers (./boards.ts). Sources: claims.md.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, aside, bracket, desk, host, hostsInTurn, coach, coaches, screen, Item, Spec, Vid } from "../mascotfb/kit";
import { asBoard as SB } from "../mascotfb/bracket";
import { AI_COL } from "../mascotfb/paint";
import * as B from "./boards";

const VID: Vid = { name: "AllTime", teams: ["Nebraska", "LSU"] }, VID2: Vid = { name: "AllTime", teams: ["Miami", "Alabama"] }, VID3: Vid = { name: "AllTime", teams: ["Team C", "Team A"] };
const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
const BR = bracket(VID), DESK = desk(VID), HOST = host(VID), TURN = hostsInTurn(VID), ONE = coach(VID), ONE2 = coach(VID2), ONE3 = coach(VID3), ONEL = coach({ name: "AllTime", teams: ["LSU", "Nebraska"] }), ONEA = coach({ name: "AllTime", teams: ["Alabama", "Miami"] }), TWO3 = coaches(VID3), TWO = coaches(VID), TWO2 = coaches(VID2), SCREEN = screen(VID);
const NEB = "player:Frazier:helmet", MIA = "player:Reed:helmet", LSU = "player@LSU:9:helmet", BAMA = "player@Alabama:10:helmet";
/** how many of these frames have passed */
const n = (f: number, ...at: number[]) => at.filter((x) => f >= x).length;

const CUTS: [string, number][] = [
  // 0: We put 4 of the best college football teams ever in one playoff, and asked 4 AI models who wins. Not one picked Nebraska. Then we hid the team names. The winner, 8 times out of 12? Nebraska.
  ["hNeb", 0], ["hTwo", W(0, "college") - 2], ["hFour", W(0, "asked") - 2], ["hNot", W(0, "not") - 2], ["hHid", W(0, "then") - 2], ["hEight", W(0, "winner") - 4], ["hWin", Wn(0, "nebraska", 2) - 2],
  // 1: The field: 1995 Nebraska, 2001 Miami, 2019 LSU and 2020 Alabama. All undefeated. All national champions. Claude, GPT, Grok and Gemini read the same season stats and scores, and got 3 tries each. Today's rules, neutral field. We seeded it by average winning margin, so Nebraska is the 1 seed, against LSU.
  ["fN", A(1)], ["fM", W(1, "2001") - 2], ["fL", W(1, "2019") - 2], ["fB", W(1, "2020") - 3], ["fUnd", W(1, "undefeated") - 6], ["fMia", Wn(1, "all", 2) - 2], ["fAis", W(1, "claude") - 2], ["fRules", W(1, "same") - 2], ["fSeeds", W(1, "seeded") - 4], ["fGame", W(1, "against") - 4],
  // 2: On the first try, with the names on, all 4 sent Nebraska home in the first round. Grok had LSU by 3 touchdowns, 42-21. Its reason: "modern athleticism and SEC strength."
  ["rNeb", A(2)], ["rBoard", W(2, "all") - 2], ["rGrok", W(2, "grok") - 2], ["r42", W(2, "3") - 2], ["rLsu", W(2, "its") - 2], ["rWhy", W(2, "modern") - 2],
  // 3: The title? They split. GPT took LSU and Joe Burrow. Gemini took Miami, for a secondary led by Ed Reed and Sean Taylor. Claude and Grok took Alabama.
  ["tDesk", A(3)], ["tLsu", W(3, "gpt") - 2], ["tMia", W(3, "gemini") - 2], ["tMia2", W(3, "ed") - 4], ["tBama", W(3, "claude") - 2],
  // 4: But look at Claude's reason. "Alabama beat LSU 55-17 that season." True. Except that was the next LSU team, after Burrow left. That one finished 5 and 5.
  ["cHost", A(4)], ["cWhy", W(4, "alabama") - 2], ["cTrue", W(4, "true") - 2], ["cNext", W(4, "except") + 8], ["cBoard", W(4, "after") - 2],
  // 5: So we took off the names and the years. Same stats, same scores. Judge only the numbers.
  ["oBoard", A(5)], ["oGrey", W(5, "same") - 2], ["oDesk", W(5, "judge") - 2],
  // 6: With names, LSU beat Nebraska in 11 of 12 tries. Without them, Nebraska beat LSU in 10 of 12.
  ["vOn", A(6)], ["vOff", W(6, "without") - 2],
  // 7: And GPT and Grok both switched their champion to Nebraska, and stayed there on every try. What they saw was a team that won by almost 39 points a game, and ran for 410 yards a game. Grok's reason: a "relentless rush."
  ["sGpt", A(7)], ["sGrok", W(7, "grok") - 2], ["sNeb", W(7, "nebraska") - 4], ["sNum", W(7, "won") - 4], ["sRush", W(7, "groks") - 2],
  // 8: Not everyone did. Claude moved to Miami, for a defense that gave up under 10 points a game. Gemini left Miami for LSU.
  ["nBoard", A(8)], ["nMia", W(8, "defense") - 4], ["nGem", W(8, "gemini") - 2],
  // 9: And Alabama? 5 titles in 12 tries with the name on. Without it, 0. Grok said Miami's defense would "smother" it.
  ["bBama", A(9)], ["bNum", W(9, "5") - 2], ["bSmo", W(9, "grok") - 2],
  // 10: Now, did hiding the names fool them? No. We asked separately who these teams were, and on the first try, every AI got all 4 right. They could tell. But told to stick to the numbers, they picked differently.
  ["wGrey", A(10)], ["wNo", W(10, "no") - 2], ["wBoard", W(10, "who") - 2], ["wTell", W(10, "could") - 6], ["wTold", W(10, "but") - 2],
  // 11: The case against Nebraska came from Gemini. Today's rules favor the pass. LSU threw for 400 yards a game. Nebraska threw for 152.
  ["pHost", A(11)], ["pLsu", W(11, "pass") - 8], ["pNum", W(11, "threw") - 2],
  // 12: So who wins it: Burrow and LSU, or the Nebraska team that no AI picked by name?
  ["zLsu", A(12)], ["zNeb", W(12, "or") - 2],
];

const SPECS: Record<string, Spec> = {
  hNeb: (s, f) => ONE(s, f, NEB, 6, "stern", 1, W(0, "best")),
  hTwo: (s, f) => TWO2(s, f, [MIA, "set"], [BAMA, "set"], -1, W(0, "playoff")),
  hFour: (s, f) => TURN(s, f, "set"),
  hNot: (s, f) => ONE(s, f, NEB, 6, "dazed", -1, W(0, "nebraska")),
  hHid: (s, f) => SCREEN(s, f, SB(B.LETTERS(f >= W(0, "hid") + 4)), W(0, "names")),
  hEight: (s, f) => BR(s, f, B.NEBT(f >= W(0, "8")), 1, W(0, "8")),
  hWin: (s, f) => ONE(s, f, NEB, 6, "grin", 1, Wn(0, "nebraska", 2) + 2),

  fN: (s, f) => ONE(s, f, NEB, 6, "set", 1, W(1, "nebraska")),
  fM: (s, f) => ONE2(s, f, MIA, 6, "set", -1, W(1, "miami")),
  fL: (s, f) => ONEL(s, f, LSU, -6, "set", 1, W(1, "lsu")),
  fB: (s, f) => ONEA(s, f, BAMA, 6, "set", -1, W(1, "alabama")),
  fUnd: (s, f) => TWO(s, f, [NEB, "grin"], [LSU, "grin"], 1, W(1, "undefeated")),
  fMia: (s, f) => TWO2(s, f, [MIA, "grin"], [BAMA, "grin"], -1, W(1, "champions")),
  fAis: (s, f) => DESK(s, f, { "ai:claude": "smile", "ai:gpt": "set", "ai:grok": "smile", "ai:gemini": "set" }, 1, W(1, "gemini")),
  fRules: (s, f) => SCREEN(s, f, SB(B.RULES([Math.max(0, n(f, W(1, "same"), W(1, "3"), W(1, "todays"), W(1, "neutral")) - 1)])), W(1, "3")),
  fSeeds: (s, f) => BR(s, f, B.SEEDS(f >= W(1, "so") ? [0] : []), -1, Wn(1, "nebraska", 2)),
  fGame: (s, f) => TWO(s, f, [NEB, "set"], [LSU, "set"], 1, Wn(1, "lsu", 2)),

  rNeb: (s, f) => ONE(s, f, NEB, 6, "neutral", -1, W(2, "names")),
  rBoard: (s, f) => BR(s, f, B.ROUND1(Math.min(4, 1 + Math.floor(Math.max(0, f - W(2, "all")) / 8))), 1, W(2, "home")),
  rGrok: (s, f) => HOST(s, f, "ai:grok", "grin", 1, W(2, "lsu")),
  r42: (s, f) => SCREEN(s, f, SB(B.GROK42), W(2, "42-21")),
  rLsu: (s, f) => ONEL(s, f, LSU, -6, "grin", -1, W(2, "reason")),
  rWhy: (s, f) => BR(s, f, B.GROKQ, -1, W(2, "strength")),

  tDesk: (s, f) => DESK(s, f, { "ai:claude": "set", "ai:gpt": "smile", "ai:grok": "set", "ai:gemini": "smile" }, -1, W(3, "split")),
  tLsu: (s, f) => ONEL(s, f, LSU, -6, "smile", 1, W(3, "burrow")),
  tMia: (s, f) => ONE2(s, f, MIA, 6, "stern", -1, W(3, "miami")),
  tMia2: (s, f) => SCREEN(s, f, SB(B.SECOND(f >= W(3, "sean") ? 2 : 1)), W(3, "sean")),
  tBama: (s, f) => BR(s, f, B.TITLES([2, 3]), 1, W(3, "alabama")),

  cHost: (s, f) => HOST(s, f, "ai:claude", "smile", 1, W(4, "reason")),
  cWhy: (s, f) => BR(s, f, B.CLAUDEQ, -1, W(4, "55-17")),
  cTrue: (s, f) => ONEA(s, f, BAMA, 6, "grin", 1, W(4, "true")),
  cNext: (s, f) => ONEL(s, f, "player@LSU:3:helmet", -6, "dazed", -1, W(4, "next")),
  cBoard: (s, f) => SCREEN(s, f, SB(B.LSU20(1 + n(f, W(4, "left"), W(4, "finished")))), W(4, "5")),

  oBoard: (s, f) => BR(s, f, B.LETTERS(f >= W(5, "off") + 2), 1, W(5, "off") + 2),
  oGrey: (s, f) => TWO3(s, f, ["player@Team C:C:helmet", "set"], ["player@Team A:A:helmet", "set"], 1, W(5, "scores")),
  oDesk: (s, f) => DESK(s, f, { "ai:claude": "set", "ai:gpt": "set", "ai:grok": "set", "ai:gemini": "set" }, -1, W(5, "numbers")),

  vOn: (s, f) => ONEL(s, f, LSU, -6, "grin", 1, W(6, "11")),
  vOff: (s, f) => BR(s, f, B.H2H(f >= W(6, "10") - 8), -1, W(6, "10")),

  sGpt: (s, f) => HOST(s, f, "ai:gpt", "smile", -1, W(7, "gpt")),
  sGrok: (s, f) => HOST(s, f, "ai:grok", "smile", 1, W(7, "switched")),
  sNeb: (s, f) => ONE(s, f, NEB, 6, "grin", -1, W(7, "every")),
  sNum: (s, f) => BR(s, f, B.NEBN(f >= W(7, "ran") ? 2 : 1), 1, W(7, "410")),
  sRush: (s, f) => ONE(s, f, NEB, 6, "stern", 1, W(7, "relentless")),

  nBoard: (s, f) => SCREEN(s, f, SB(B.HIDDEN(f >= W(8, "claude") ? 3 : 2, f >= W(8, "claude") ? [2] : [])), W(8, "miami")),
  nMia: (s, f) => ONE2(s, f, MIA, 6, "grin", 1, W(8, "10")),
  nGem: (s, f) => BR(s, f, B.HIDDEN(4, [3]), -1, W(8, "lsu")),

  bBama: (s, f) => ONEA(s, f, BAMA, 6, "neutral", -1, W(9, "alabama")),
  bNum: (s, f) => SCREEN(s, f, SB(B.BAMAT(f >= W(9, "0") - 4)), W(9, "0")),
  bSmo: (s, f) => TWO2(s, f, [MIA, "grin"], [BAMA, "dazed"], 1, W(9, "smother")),

  wGrey: (s, f) => ONE3(s, f, "player@Team C:C:helmet", 6, "neutral", 1, W(10, "names")),
  wNo: (s, f) => DESK(s, f, { "ai:claude": "grin", "ai:gpt": "smile", "ai:grok": "grin", "ai:gemini": "smile" }, 1, W(10, "no")),
  wBoard: (s, f) => BR(s, f, B.WHO(Math.min(4, Math.floor(Math.max(0, f - W(10, "every") + 8) / 7))), 1, W(10, "right")),
  wTell: (s, f) => HOST(s, f, "ai:gemini", "grin", -1, W(10, "tell")),
  wTold: (s, f) => BR(s, f, B.SPLIT, -1, W(10, "differently")),

  pHost: (s, f) => HOST(s, f, "ai:gemini", "stern", 1, W(11, "gemini")),
  pLsu: (s, f) => ONEL(s, f, LSU, -6, "smile", -1, W(11, "pass")),
  pNum: (s, f) => BR(s, f, B.PASS(f >= W(11, "nebraska") && f >= Wn(11, "nebraska", 2) ? 2 : 1), 1, W(11, "152")),

  zLsu: (s, f) => ONEL(s, f, LSU, -6, "grin", 1, W(12, "lsu")),
  zNeb: (s, f) => aside(ONE(s, f, NEB, 6, "stern", -1, W(12, "nebraska")), 0.55),
};

export const STORY = makeStory(CUTS, TOTAL, SPECS);
const sh = (g: string) => STORY.SHOTS.find((x) => x.g === g)!;
const E = (g: string) => sh(g).b, S = (g: string) => sh(g).a;
const pill = (g: string, text: string, sub: string, f0 = S(g) + 2, size = 96, y = 24.5): Item => ({ key: g + text, kind: "pill", text, sub, f0, f1: E(g), y, size });
const stamp = (g: string, text: string, f0: number, bg = "#d2262a", y = 25): Item => ({ key: g + "st", kind: "stamp", text, f0, f1: E(g), y, rot: -4, bg, fg: "#ffffff", size: 150 });
const FOUR = "CLAUDE|GPT|GROK|GEMINI";
export const ITEMS = (): Item[] => ([
  pill("hNeb", "12-0", "1995 Nebraska", 6, 104),
  { key: "h-four", kind: "chips", text: FOUR, f0: S("hFour"), f1: E("hFour"), y: 18.6 },
  stamp("hNot", "0 OF 12", W(0, "picked")),
  stamp("hWin", "8 OF 12", Wn(0, "nebraska", 2), "#1d7a46"),
  pill("fN", "1995", "Nebraska", W(1, "1995"), 104), pill("fM", "2001", "Miami", S("fM") + 2, 104), pill("fL", "2019", "LSU", S("fL") + 2, 104), pill("fB", "2020", "Alabama", S("fB") + 2, 104),
  pill("fUnd", "12-0 AND 15-0", "Nebraska and LSU", S("fUnd") + 2, 84), pill("fMia", "12-0 AND 13-0", "Miami and Alabama", S("fMia") + 2, 84),
  { key: "f-four", kind: "chips", text: FOUR, f0: S("fAis"), f1: E("fAis"), y: 33.5 },
  pill("fGame", "1 V 4", "Nebraska against LSU"),
  pill("rNeb", "NAMES ON", "first try"), pill("rLsu", "LSU, 42-21", "Grok's round one"),
  { key: "t-grok", kind: "tag", text: "GROK 4.7, TRY 1", f0: S("rGrok"), f1: E("rGrok"), y: 18.2, bg: AI_COL.grok },
  pill("tLsu", "LSU", "GPT's champion"), pill("tMia", "MIAMI", "Gemini's champion"),
  { key: "t-claude", kind: "tag", text: "CLAUDE HAIKU 5.5, TRY 1", f0: S("cHost"), f1: E("cWhy"), y: 18.2, bg: AI_COL.claude },
  stamp("cTrue", "TRUE", S("cTrue") + 2, "#1d7a46"), stamp("cNext", "WRONG LSU", W(4, "next")),
  pill("oGrey", "SAME STATS", "no names, no years"),
  pill("vOn", "11 OF 12", "LSU wins, names on", W(6, "11") - 4),
  pill("sNeb", "3 FOR 3", "GPT and Grok, both", W(7, "every") - 2),
  pill("sRush", "\"RELENTLESS RUSH\"", "Grok on Team C", W(7, "relentless") - 2, 74),
  pill("nMia", "9.8 POINTS", "allowed per game", W(8, "under") - 2),
  pill("bSmo", "\"SMOTHER\"", "Grok, names off", W(9, "smother") - 2),
  pill("wGrey", "TEAM C?", "names off"), stamp("wNo", "NOPE", W(10, "no"), "#d2262a", 29),
  pill("pLsu", "TODAY'S RULES", "favor the pass", S("pLsu") + 2, 84),
  pill("zLsu", "2019 LSU", "15-0"),
] as Item[]).filter((i) => i.f1 > i.f0).map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.size }));
export const CAPTION_MUTE: [number, number][] = [];
