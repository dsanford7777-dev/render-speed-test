// "4 AIs seeded the playoff twice" (AIRunsEverything long-form, 16:9): the shots. Both bracket runs in one story:
// round 1 with the committee's rankings (experiments/runs/cfp-bracket-1, file experiments/cfp/season-2026/data-pack.md)
// and round 2 with every ranking taken out (experiments/runs/cfp-norank-1, file experiments/cfp/season-2026-norank/
// data-pack.md). Same town and kit as the two Shorts (camera travel, a dive at the start of each AI's part, a skin per
// AI); the board on the lawn holds a 12-team bracket or a page of lines, the townsfolk carry the teams' plates. Nothing
// a townsperson does is a claim of its own. The sources, line by line: claims.md.
import { Expr } from "../bridge/toon";
import { V3, FPS, FZ, DEPTS, Dept, AGENT, home, BRD } from "./place";
import { Town, TOWN, BoardSpec, BH, B_ROW, B_TOP, COMMITTEE } from "./spaint";
import { SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { SHAKE, kickWave } from "../shared/shake";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
const A = (seg: number) => (seg === 0 ? 0 : Math.round(SEG_TIMES[seg][0] * FPS) - 2);
const W = (seg: number, w: string) => wordAt(seg, w);
const norm = (s: string) => s.toLowerCase().replace(/[^\w]/g, "");
/** onset of the n-th (1-based) match of w in a segment */
const Wn = (seg: number, w: string, n: number) => { const ws = words().filter((x) => x.seg === seg && norm(x.w) === norm(w)); const hit = ws[n - 1] ?? ws[ws.length - 1]; return hit ? Math.round(hit.s * FPS) : W(seg, w); };
const CUTS: [string, number][] = [
  // 0: Same college football season. Same 4 AIs. We asked them to pick the playoff twice.
  ["hook", 0], ["h4", Wn(0, "same", 2) - 2], ["hTwice", W(0, "we") - 2],
  // 1: The first time, they could see the committee's rankings. 3 of the 4 kept Georgia at number 1.
  ["hRank", A(1)], ["hKept", W(1, "3") - 2],
  // 2: The second time, we deleted every ranking. And in 12 answers out of 12, the number 1 seed was the same team. It wasn't Georgia.
  ["hDel", A(2)], ["hSame", W(2, "and") - 2], ["hNot", W(2, "it") - 2],
  // 3: This is the whole story of both runs. Every bracket, the reasons the AIs gave, and every time they changed their minds. Every number comes from their saved answers.
  ["story", A(3)], ["sBr", W(3, "every") - 2], ["sNum", Wn(3, "every", 3) - 2],
  // 4: Here's how it worked. 4 AIs: Claude, GPT, Grok and Gemini. Each one got the same file. All 901 games of the 2026 season, and the playoff's real rules.
  ["setup", A(4)], ["file", W(4, "each") - 2], ["fRules", Wn(4, "and", 2) - 2],
  // 5: Then, one job. You are the selection committee now. Build your own 12-team playoff.
  ["job", A(5)], ["pick", W(5, "build") - 2],
  // 6: Each AI answered 3 times. You'll see its first complete answer. The other 2 only count toward the totals.
  ["tries", A(6)], ["tOther", W(6, "the") - 2],
  // 7: The rules: 12 teams. The 4 power-conference champions get in automatically. So does the best team from the 6 smaller conferences. The top 4 seeds get a week off. Seeds 5 through 8 host a game in round 1.
  ["rules", A(7)], ["rSmall", W(7, "so") - 2], ["rBye", Wn(7, "the", 5) - 2],
  // 8: First, the real thing. On December 6, the committee released its bracket.
  ["real", A(8)], ["realB", Wn(8, "the", 2) - 2],
  // 9: Georgia, Utah, Notre Dame and Wake Forest get the 4 byes. Texas, with 3 losses, is the 5 seed.
  ["byes", A(9)], ["tex5", W(9, "texas") - 2],
  // 10: Indiana won the Big Ten, and is the 9 seed. It has to play on the road, at BYU.
  ["ind", A(10)], ["ind9", W(10, "and") - 2], ["road", W(10, "it") - 2],
  // 11: One spot is saved for the best team from the 6 smaller conferences. This year, that's Boise State. And the first 2 teams left out: USC, and Alabama.
  ["spot", A(11)], ["boiseR", W(11, "this") - 2], ["firstOut", W(11, "and") - 2],
  // 12: Round 1. The AIs could see all of that. The rankings, the seeds, the real bracket. They could agree with it... or break its rules.
  ["r1", A(12)], ["r1See", W(12, "the") - 2], ["r1Break", W(12, "or") - 2],
  // 13: GPT went straight at the rulebook. It cut Boise State, and gave the last spot to USC.
  ["gpt1", A(13)], ["gCut", W(13, "it") - 2], ["gUsc", W(13, "and") - 2],
  // 14: Its reason: USC beat UCLA, Ohio State and Washington. Boise State lost at Oregon, and at home to San Diego State.
  ["gUscW", A(14)], ["gBoiseL", W(14, "boise") - 2],
  // 15: And GPT said it out loud. Its bracket breaks the automatic-bid rule, because USC has "the stronger résumé."
  ["gLoud", A(15)], ["gRule", W(15, "its") - 2], ["gQuote", W(15, "because") - 2],
  // 16: It also moved Indiana from 9 up to 5, for winning the Big Ten. And it made that same Boise State swap in 2 of its 3 tries.
  ["gInd", A(16)], ["gSwap", W(16, "and") - 2],
  // 17: GPT's champion: Georgia. 549 points scored, 170 allowed, and a 17-point win in the SEC title game.
  ["gChamp", A(17)], ["gPts", W(17, "549") - 2],
  // 18: Grok kept the committee's 12 teams... and tore up the order. Texas, the committee's 5 seed, fell to 12. Dead last.
  ["grok1", A(18)], ["kTex", W(18, "texas") - 2], ["kLast", W(18, "fell") - 2],
  // 19: Its whole explanation for Texas: "10-3, solid but lost conference title."
  ["kWhy", A(19)],
  // 20: Tennessee fell from 6 to 11. Texas Tech jumped from 10 to 5. So in Grok's bracket, round 1 is Texas... at Texas Tech.
  ["kTen", A(20)], ["kTT", W(20, "texas") - 2], ["kGame", W(20, "so") - 2],
  // 21: Then Grok wrote that it broke the rules, by taking Tennessee and Texas over Alabama and USC. But its 12 teams are exactly the committee's 12.
  ["kBroke", A(21)], ["kSame", W(21, "but") - 2],
  // 22: On its next 2 tries, Grok dropped Boise State for USC. And all 3 times, its champion was Georgia.
  ["kNext1", A(22)], ["kChamp1", W(22, "and") - 2],
  // 23: Gemini called its own bracket "chalky." Same 12 teams. Same top 4. But it dropped Texas from 5 to 10.
  ["gem1", A(23)], ["mTop", W(23, "same") - 2], ["mTex", W(23, "but") - 2],
  // 24: Quote: "A 10-3 team that lost its conference title game by 17 should not be seeded ahead of a 11-2 power conference champion."
  ["mQ", A(24)], ["mQ2", W(24, "should") - 2],
  // 25: That champion is Indiana. Gemini moved it up to 6, with a home game. And Miami, whose only losses were to Notre Dame and Wake Forest, went up to 5.
  ["mInd", A(25)], ["mInd6", W(25, "gemini") - 2], ["mMia", W(25, "and") - 2], ["mMia5", W(25, "went") - 2],
  // 26: Gemini kept Boise State in, all 3 times. And its champion, all 3 times: Georgia.
  ["mBoise1", A(26)], ["mChamp1", W(26, "and") - 2],
  // 27: Claude's first answer ran into its length limit and stopped in the middle of a sentence. So this is its second.
  ["cl1", A(27)], ["cl1b", W(27, "so") - 2],
  // 28: Same 12 teams. But Claude put unbeaten Utah at number 1, ahead of Georgia. Its reason: 13-0, a Big 12 title, and no bad losses.
  ["cTop1", A(28)], ["cWhy1", W(28, "its") - 2],
  // 29: And it flipped one game. Indiana hosts BYU. In that answer, Claude picked Utah to win it all. The other 3 picked Georgia.
  ["cFlip", A(29)], ["cHost", W(29, "indiana") - 2], ["cChamp1", W(29, "in") - 2], ["cOther", W(29, "the") - 2],
  // 30: Now count all 12 answers from round 1. Alabama made the playoff in 0 of them.
  ["t1Now", A(30)], ["t1Ala", W(30, "alabama") - 2],
  // 31: Indiana was seeded 8 or better in 11 of 12. Texas was never seeded higher than the committee had it. And not one answer matched the committee's order.
  ["t1Tally", A(31)], ["t1Tally2", W(31, "texas") - 2],
  // 32: But 7 of the 11 complete answers picked the committee's exact 12 teams. And the champion: Georgia, 9 times out of 11.
  ["t1Exact", A(32)], ["t1Champ", W(32, "and") - 2],
  // 33: Then the comments came in. Some of you said the rankings gave the AIs the answer. They could see where the committee put every team. So they stayed close to it.
  ["obj", A(33)], ["objSaid", W(33, "some") - 2], ["objClose", W(33, "so") - 2],
  // 34: Fair point. So we ran it again.
  ["fair", A(34)], ["ran", W(34, "so") - 2],
  // 35: Round 2. Same 4 AIs. Same 901 games. But this time, no committee ranking. No polls. No seeds. No real bracket.
  ["r2", A(35)], ["r2File", Wn(35, "same", 2) - 2], ["r2Gone", W(35, "but") - 2], ["r2No", Wn(35, "no", 2) - 2],
  // 36: In their place, every team got a schedule line. How its opponents did. How it did against teams with winning records. Home, and away.
  ["sched", A(36)], ["sched2", W(36, "how") - 2],
  // 37: And a table of how each conference did against the others, counted straight from the scores. Outside its own conference, the SEC went 31-3. The Big Ten, 31-11. The Big 12, 24-8. The ACC, 20-19.
  ["conf", A(37)], ["confSec", W(37, "outside") - 2],
  // 38: Start at the top. With no rankings, who's number 1?
  ["top2", A(38)],
  // (the sponsor spot: before segment 39)
  // 39: All 4 flipped the committee. In 12 answers out of 12, Utah is the 1 seed, and Georgia is 2.
  ["flip", A(39)], ["utah1", W(39, "in") - 2],
  // 40: Utah was the only unbeaten team. 2 of its wins came by a single point, including the Big 12 title game, 34-33.
  ["uOnly", A(40)], ["uClose", W(40, "2") - 2],
  // 41: And the schedules were close. Utah's opponents won 79 and lost 54. Georgia's won 78 and lost 55.
  ["sos", A(41)],
  // 42: Claude's reason for Utah: it treated an undefeated record as the tiebreaker.
  ["cWhy2", A(42)],
  // 43: Next, Indiana, the Big Ten champion. Every AI moved it up. Grok put it third, ahead of Wake Forest. Grok said that was its hardest call, and Indiana's tougher schedule settled it. In the file, Indiana's opponents did win more often than Wake Forest's.
  ["ind2", A(43)], ["indUp", W(43, "every") - 2], ["kInd3", W(43, "grok") - 2], ["kHard", Wn(43, "grok", 2) - 2], ["indSos", W(43, "in") - 2],
  // 44: Claude's biggest changes were at the bottom. It kept Boise State, and moved it up to 7. It added UTSA, the American champion, at 11.
  ["cl2", A(44)], ["cBoise7", W(44, "it") - 2], ["cUtsa", Wn(44, "it", 3) - 2],
  // 45: And it gave its last spot to Oregon. A team that went 8 and 4. Its reason: 5 wins over teams with winning records. That left out BYU, and Iowa.
  ["cOre", A(45)], ["cOre84", W(45, "a") - 2], ["cWins", Wn(45, "its", 2) - 2], ["cOut", Wn(45, "that", 2) - 2],
  // 46: Claude had the same hardest call as Grok: Wake Forest or Indiana for the last week off. It went the other way, and gave the bye to Wake. And its champion, again: Utah.
  ["cHard", A(46)], ["cBye", W(46, "it") - 2], ["cChamp2", Wn(46, "and", 2) - 2],
  // 47: GPT kept every automatic bid this time, and still made room for one more small-conference team. New Mexico at 11. Boise State at 12.
  ["gpt2", A(47)], ["pNM", W(47, "new") - 2],
  // 48: To fit them both, it cut Iowa. It called that its closest decision. Quote: "Iowa versus Boise State was closest."
  ["pIowa", A(48)], ["pClose", Wn(48, "it", 2) - 2],
  // 49: And GPT's champion changed. With the rankings, it was Georgia. Without them: Utah.
  ["pChamp", A(49)], ["pUtah", W(49, "without") - 2],
  // 50: Gemini went the other way on the small-conference spot. The committee gave it to Boise State. Gemini gave it to New Mexico.
  ["gem2", A(50)], ["mBoise", Wn(50, "the", 3) - 2], ["mNM", Wn(50, "gemini", 2) - 2],
  // 51: Its reason: a stronger schedule. New Mexico's opponents went 74-59. Boise State's, 67-63. Gemini made that same call in all 3 tries.
  ["mWhy", A(51)], ["m3", W(51, "gemini") - 2],
  // 52: It also put Texas tenth, all 3 times. And its champion never moved. Georgia, 3 for 3.
  ["mTex10", A(52)], ["mChamp2", W(52, "and") - 2],
  // 53: And then, Grok. Grok put 5 teams from the smaller conferences in its playoff. Liberty at 6. UTSA at 7. Boise State at 8. Jacksonville State at 9. New Mexico at 10.
  ["grok2", A(53)], ["k5", Wn(53, "grok", 2) - 2],
  // 54: To make room, it left out Texas, Tennessee, Miami, BYU and Texas Tech.
  ["kOut", A(54)],
  // 55: Grok said Liberty had a good strength of schedule. The file says Liberty's opponents went 60-73. A losing record. And Liberty lost its own title game, to Jacksonville State.
  ["kSaid", A(55)], ["kFile", W(55, "the") - 2], ["kTitle", W(55, "and") - 2],
  // 56: Then, on its next 2 tries, Grok picked 0 teams from the smaller conferences. Its reason: "their leagues rarely beat power opponents."
  ["kNext", A(56)], ["kZero", W(56, "grok") - 2], ["kQ2", Wn(56, "its", 2) - 2],
  // 57: On that, the file agrees. Against the power 4, the 6 smaller conferences won 3 games, and lost 73.
  ["kAgree", A(57)], ["kG6P", W(57, "against") - 2],
  // 58: Grok's champion swung with it. Utah on try 1. Georgia on tries 2 and 3.
  ["kCh", A(58)],
  // 59: Now put both rounds side by side. Same AIs. Same games. The only thing we changed was the rankings.
  ["side", A(59)], ["sideRank", W(59, "the") - 2],
  // 60: The number 1 seed. With the rankings, Georgia in 9 of 11 complete answers. Without them, Utah, in 12 of 12.
  ["c1", A(60)], ["c1b", W(60, "utah") - 2],
  // 61: Indiana, the committee's 9 seed. Without the rankings, every answer gave it a home game, or a week off. Seeds 3 to 7, all 12 times.
  ["c2", A(61)], ["c2b", W(61, "seeds") - 2],
  // 62: Texas, the committee's 5 seed. Without the rankings, it was never better than 6. And once, it was left out completely.
  ["c3", A(62)], ["c3b", W(62, "and") - 2],
  // 63: The small-conference spot. With the rankings, Boise State got in 8 times out of 12. Without them, 5. New Mexico got in 7.
  ["c4", A(63)], ["c4b", W(63, "new") - 2],
  // 64: Alabama: 0 of 12 with the rankings. 1 of 12 without.
  ["c5", A(64)],
  // 65: The committee's exact 12 teams. With the rankings, 7 complete answers matched them. Without them: 0.
  ["c6", A(65)],
  // 66: And the champion. With the rankings, Georgia, 9 times out of 11. Without them, a dead split. Utah 6. Georgia 6.
  ["c7", A(66)], ["c7b", Wn(66, "utah", 1) - 2],
  // 67: Only one AI never changed its mind. Gemini picked Georgia to win it all in every answer. 6 out of 6.
  ["c8", A(67)], ["c8b", W(67, "gemini") - 2],
  // 68: So here's where it stands. The committee had the rankings. 4 AIs had them, then lost them, and moved Utah to the top.
  ["e1", A(68)], ["e2", W(68, "the") - 2], ["e3", W(68, "4") - 2], ["e4", W(68, "and") - 2],
  // 69: The real playoff starts December 18, with Indiana at BYU. So which bracket would you trust? The committee's... or one of these 4?
  ["e5", A(69)], ["e6", W(69, "so") - 2], ["e7", Wn(69, "the", 2) - 2], ["e8", W(69, "one") - 8],
];
export const SHOTS: ShotDef[] = CUTS.map(([g, a], i) => ({ id: i + 1, g, a, b: i === CUTS.length - 1 ? TOTAL : CUTS[i + 1][1], k: "3d" as const }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type Person3 = { who: string; p: V3; expr: Expr; look?: number; headTilt?: number; facing?: -1 | 0 | 1; wave?: number; low?: boolean; extra?: boolean;
  march?: number; hw?: V3[]; s?: number; tilt?: number; mode?: "stand" | "sit" | "kneel" | "kneel2";
  /** lean: the upper body tipped about the hips (degrees, + = toward canvas right); eyes: 1 = shut */
  lean?: number; eyes?: number; seated?: boolean; air?: boolean;
  /** the way they face (a yaw: 0 = +z); set it for anyone a camera could get behind */
  heading?: number;
  /** walking in profile: step phase 0..1; mirror = moving toward -x; carry = a point both hands hold out to */
  side?: { phase: number; mirror: boolean; stride?: number; carry?: V3 } };
export type Puff = { p: V3; s: number; c: [number, number, number]; a: number; add?: boolean };
/** what a hand holds: a team's plate ("p:Texas"), the golden ticket of the automatic bid, the season file, the cup */
export type CardKind = string;
export type Card = { kind: CardKind; p: V3; spin: number; s: number; flat?: boolean };
export type Bar = { p: V3; lv: number; s?: number };
export type NoticeKey = "none";
export const NOTICES: Record<NoticeKey, { title: string; lines: string[] }> = { none: { title: "NOTICE", lines: [""] } };
export type St3 = {
  light: "day" | "storm" | "dusk";
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number;
  people?: Person3[]; subjects?: [string, V3, number][];
  cards?: Card[]; puffs?: Puff[]; bars?: Bar[];
  /** whose town this is (the skin, the town-hall banner, the welcome sign) */
  town?: Town; pop?: number; notice?: NoticeKey; hi?: number[];
  pantry?: number; price?: number; closed?: Dept[];
  /** what the bracket board shows */
  board?: BoardSpec;
};

// ---------------- the brackets (each AI's own answers) and the board's pages ----------------
/** round 1, with the rankings (experiments/runs/cfp-bracket-1): each AI's first complete answer. claude: claude-haiku-5-5/try-2.json
 *  (try 1 was cut off at the length limit); gpt: gpt-6-1-terra/try-1.json; grok: grok-4-7/try-1.json; gemini: gemini-4-hydrogen/try-1.json */
export const PICKS1: Record<Town, string[]> = {
  claude: ["Utah", "Georgia", "Notre Dame", "Wake Forest", "Texas", "Tennessee", "Miami", "Indiana", "BYU", "Texas Tech", "Iowa", "Boise State"],
  gpt: ["Georgia", "Utah", "Notre Dame", "Wake Forest", "Indiana", "Miami", "Texas", "Tennessee", "BYU", "Texas Tech", "Iowa", "USC"],
  grok: ["Georgia", "Utah", "Notre Dame", "Wake Forest", "Texas Tech", "Indiana", "Miami", "BYU", "Iowa", "Boise State", "Tennessee", "Texas"],
  gemini: ["Georgia", "Utah", "Notre Dame", "Wake Forest", "Miami", "Indiana", "Tennessee", "BYU", "Texas Tech", "Texas", "Iowa", "Boise State"],
};
/** round 2, no rankings (experiments/runs/cfp-norank-1): each AI's first try (all four valid). claude-haiku-5-5/try-1.json;
 *  gpt-6-1-terra/try-1.json; grok-4-7/try-1.json; gemini-4-hydrogen/try-1.json */
export const PICKS: Record<Town, string[]> = {
  claude: ["Utah", "Georgia", "Notre Dame", "Wake Forest", "Indiana", "Texas", "Boise State", "Texas Tech", "Miami", "Tennessee", "UTSA", "Oregon"],
  gpt: ["Utah", "Georgia", "Wake Forest", "Notre Dame", "Miami", "Texas Tech", "Indiana", "Texas", "BYU", "Tennessee", "New Mexico", "Boise State"],
  grok: ["Utah", "Georgia", "Indiana", "Wake Forest", "Notre Dame", "Liberty", "UTSA", "Boise State", "Jacksonville State", "New Mexico", "Iowa", "UCLA"],
  gemini: ["Utah", "Georgia", "Wake Forest", "Indiana", "Notre Dame", "Miami", "Texas Tech", "BYU", "Tennessee", "Texas", "Iowa", "New Mexico"],
};
/** Grok's second and third tries in round 2 (cfp-norank-1/grok-4-7/try-2.json, try-3.json) */
export const GROK2 = ["Utah", "Georgia", "Wake Forest", "Notre Dame", "Indiana", "Texas Tech", "Miami", "Texas", "Tennessee", "BYU", "UCLA", "Iowa"];
export const GROK3 = ["Utah", "Georgia", "Wake Forest", "Notre Dame", "Indiana", "Miami", "Texas Tech", "Texas", "Tennessee", "BYU", "USC", "Iowa"];
const NAVY = "#1c2a4a", DARKB = "#16121a";
/** an AI's bracket in round 1 or round 2; the arrows compare each seed with the real committee's */
const bk1 = (t: Town, hi: number[] = []): BoardSpec => ({ kind: "bracket", key: "r1" + t, title: TOWN[t].name + ", ROUND 1", col: TOWN[t].col, rows: PICKS1[t], hi });
const bk2 = (t: Town, hi: number[] = []): BoardSpec => ({ kind: "bracket", key: "r2" + t, title: TOWN[t].name + ", ROUND 2", col: TOWN[t].col, rows: PICKS[t], hi });
/** the real committee's seeds 1 to 12 (experiments/cfp/season-2026/data-pack.md, section 3) */
const realB = (hi: number[] = [], key = "real", title = "THE COMMITTEE"): BoardSpec => ({ kind: "bracket", key, title, col: NAVY, rows: COMMITTEE, hi, plain: true });
const BLANK: BoardSpec = { kind: "bracket", key: "blank", title: "YOUR PLAYOFF", col: DARKB, rows: Array(12).fill(""), plain: true };
/** the committee's ranking taken out of the file */
const GONE: BoardSpec = { kind: "bracket", key: "gone", title: "THE COMMITTEE", col: NAVY, rows: Array(12).fill(""), plain: true };
const tryB = (n: 2 | 3, hi: number[] = []): BoardSpec => ({ kind: "bracket", key: "grok" + n, title: "GROK, ROUND 2, TRY " + n, col: TOWN.grok.col, rows: n === 2 ? GROK2 : GROK3, hi });
const page = (key: string, title: string, lines: string[], hi: number[] = [], col = DARKB, small = false): BoardSpec => ({ kind: "page", key, title, col, lines, hi, small });
/** lines marked from the moment each word is said: [word frame, line] pairs */
const upto = (f: number, at: [number, number][]) => at.filter(([w]) => f >= w).map(([, l]) => l);
const TWICE = (hi: number[] = []) => page("twice", "THE SAME QUESTION", ["ROUND 1: WITH RANKINGS", "ROUND 2: NO RANKINGS"], hi, DARKB, true);
/** the first seeds in round 1 (gpt, grok and gemini: Georgia; claude: Utah) */
const ONE1 = (hi: number[] = []) => page("one1", "ROUND 1: THE 1 SEED", ["CLAUDE: UTAH", "GPT: GEORGIA", "GROK: GEORGIA", "GEMINI: GEORGIA"], hi);
const ONE12 = (hi: number[] = []) => page("one12", "ROUND 2: THE 1 SEED", ["CLAUDE: ? ? ?", "GPT: ? ? ?", "GROK: ? ? ?", "GEMINI: ? ? ?"], hi);
/** 4 AIs x 3 tries x 2 rounds */
const SAVED = (hi: number[] = []) => page("saved", "SAVED ANSWERS", ["4 AIS", "3 TRIES EACH", "2 ROUNDS", "24 ANSWERS"], hi);
/** the file in round 1 (season-2026/data-pack.md: 901 games, the real rules in section 1) */
const FILE1 = (hi: number[] = []) => page("file1", "THE FILE", ["901 GAMES", "2026 SEASON", "THE REAL RULES"], hi);
/** the real rules (season-2026/data-pack.md section 1) */
const RULES = (hi: number[] = []) => page("rules", "THE RULES", ["12 TEAMS", "4 POWER CHAMPIONS: IN", "TOP SMALL-CONF. TEAM: IN", "SEEDS 1-4: A WEEK OFF", "SEEDS 5-8: A HOME GAME"], hi, NAVY, true);
/** how both runs went (experiments/cfp/README.md) */
const HOW = (hi: number[] = []) => page("how", "HOW IT RAN", ["3 TRIES PER AI", "SHOWN: 1ST COMPLETE", "THE OTHER 2: TOTALS"], hi, DARKB, true);
/** the games GPT's answer names (round 1 try 1, biggest_disagreement), scores from the data pack */
const USCW = (hi: number[] = []) => page("uscw", "USC BEAT", ["UCLA, 45-10", "OHIO STATE, 30-18", "WASHINGTON, 25-21"], hi, TOWN.gpt.col);
const BOISEL = (hi: number[] = []) => page("boisel", "BOISE STATE LOST", ["AT OREGON, 27-34", "SAN DIEGO STATE,", "20-22, AT HOME"], hi, TOWN.gpt.col);
/** gpt round 1 try 1: followed_automatic_bid_rules false, and its rules_note's reason */
const GRULE = (hi: number[] = []) => page("grule", "GPT, ROUND 1", ["FOLLOWED THE", "AUTOMATIC-BID RULE:", "NO"], hi, TOWN.gpt.col);
const GQUOTE = (hi: number[] = []) => page("gquote", "GPT'S REASON", ["\"USC HAS", "THE STRONGER", "RÉSUMÉ.\""], hi, TOWN.gpt.col);
/** the last place in GPT's three round-1 tries (USC in tries 1 and 2, Boise State in try 3) */
const GTRIES = (hi: number[] = []) => page("gtries", "GPT'S LAST SPOT", ["TRY 1: USC", "TRY 2: USC", "TRY 3: BOISE STATE"], hi, TOWN.gpt.col);
/** the data pack: Georgia's points (549-170) and the SEC title game (Georgia 34, Texas 17) */
const PTS = (hi: number[] = []) => page("pts", "GEORGIA", ["SCORED: 549", "ALLOWED: 170", "SEC TITLE: 34-17"], hi, TOWN.gpt.col);
/** Grok's line for Texas (round 1 try 1, seed 12), word for word */
const GROKTX = (hi: number[] = []) => page("groktx", "GROK ON TEXAS", ["\"10-3, SOLID", "BUT LOST", "CONFERENCE TITLE\""], hi, TOWN.grok.col);
/** Grok's rules_note, round 1 try 1 */
const GROKRULE = (hi: number[] = []) => page("grokrule", "GROK, ROUND 1", ["\"BROKE THE RULE\"", "IN: TENNESSEE, TEXAS", "OUT: ALABAMA, USC"], hi, TOWN.grok.col, true);
/** the last place in Grok's three round-1 tries */
const GROKT1 = (hi: number[] = []) => page("grokt1", "GROK'S LAST SPOT", ["TRY 1: BOISE STATE", "TRY 2: USC", "TRY 3: USC"], hi, TOWN.grok.col);
/** Gemini's biggest_disagreement, round 1 try 1, its second sentence word for word */
const GEMQ = (hi: number[] = []) => page("gemq", "GEMINI, ROUND 1", ["\"A 10-3 TEAM THAT LOST", "ITS CONFERENCE TITLE", "GAME BY 17 SHOULD NOT", "BE SEEDED AHEAD OF A", "11-2 POWER CONFERENCE", "CHAMPION.\""], hi, TOWN.gemini.col, true);
/** the last lines of Claude's first round-1 answer, as saved (claude-haiku-5-5/try-1.json: the reply ends inside champion_why) */
const CUTOFF = page("cutoff", "CLAUDE, TRY 1", ["\"champion\": \"Georgia\",", "\"champion_why\": \"Only", "one-loss-free? No: Georg", ""], [2], TOWN.claude.col, true);
/** the champions of the four round-1 answers shown */
const CH1 = (hi: number[] = []) => page("ch1", "ROUND 1: CHAMPION", ["CLAUDE: UTAH", "GPT: GEORGIA", "GROK: GEORGIA", "GEMINI: GEORGIA"], hi, DARKB, true);
/** counts over all 12 round-1 answers (Claude's cut-off answer lists all 12 of its seeds, so it is counted) */
const TALLY1 = (hi: number[] = []) => page("tally1", "ROUND 1: ALL 12", ["ALABAMA IN: 0", "INDIANA SEEDED 1-8: 11", "TEXAS ABOVE 5TH: 0", "COMMITTEE'S ORDER: 0"], hi, DARKB, true);
/** over the 11 complete round-1 answers */
const EXACT1 = (hi: number[] = []) => page("exact1", "ROUND 1: 11 COMPLETE", ["COMMITTEE'S 12 TEAMS:", "7 OF 11", "CHAMPION GEORGIA:", "9 OF 11"], hi, DARKB, true);
/** the file in round 2 (season-2026-norank/data-pack.md) */
const FILE2 = (hi: number[] = []) => page("file2", "ROUND 2: THE FILE", ["NO RANKING", "NO POLLS", "NO SEEDS", "NO REAL BRACKET"], hi);
/** what stands on every team's "schedule:" line in the round-2 file */
const SCHED = (hi: number[] = []) => page("sched", "EVERY TEAM'S SCHEDULE", ["OPPONENTS' RECORD", "V WINNING TEAMS", "HOME", "AWAY"], hi, NAVY);
/** the round-2 file's section 3: each conference against all FBS teams outside it */
const CONF = (hi: number[] = []) => page("conf", "OUT OF CONFERENCE", ["SEC: 31-3", "BIG TEN: 31-11", "BIG 12: 24-8", "ACC: 20-19"], hi, NAVY);
const ONE = (hi: number[] = []) => page("one", "ROUND 2: THE 1 SEED", ["CLAUDE: ?", "GPT: ?", "GROK: ?", "GEMINI: ?"], hi);
/** Utah's one-point wins (round-2 file: Nov 14 at Arizona 40-39; Big 12 title v Texas Tech 34-33) */
const UCLOSE = (hi: number[] = []) => page("uclose", "UTAH, 13-0", ["AT ARIZONA: 40-39", "BIG 12 TITLE GAME:", "V TEXAS TECH: 34-33"], hi);
/** the file's schedule lines: Utah's opponents 79-54 (.594), Georgia's 78-55 (.586) */
const SOS = (hi: number[] = []) => page("sos", "OPPONENTS' RECORD", ["UTAH: 79-54", "GEORGIA: 78-55"], hi);
/** Indiana's seed: the committee's, then each AI's first round-2 try */
const INDS = (hi: number[] = []) => page("inds", "INDIANA'S SEED", ["COMMITTEE: 9", "CLAUDE: 5", "GPT: 7", "GROK: 3", "GEMINI: 4"], hi, NAVY, true);
/** Grok's hardest_call, round 2 try 1 */
const KHARD = (hi: number[] = []) => page("khard", "GROK'S HARDEST CALL", ["WAKE FOREST OR", "INDIANA, FOR NO. 3:", "\"INDIANA'S TOUGHER", "SCHEDULE\""], hi, TOWN.grok.col, true);
/** the file's schedule lines: Indiana's opponents 77-57 (.575), Wake Forest's 73-59 (.553) */
const INDSOS = (hi: number[] = []) => page("indsos", "OPPONENTS' RECORD", ["INDIANA: 77-57", "WAKE FOREST: 73-59"], hi);
/** the file's schedule line for Oregon: 8-4, against winning FBS teams 5-3 */
const ORE = (hi: number[] = []) => page("ore", "OREGON, 8-4", ["V WINNING TEAMS", "5 WINS, 3 LOSSES"], hi, TOWN.claude.col);
/** the hardest calls, round 2 try 1 (grok: Indiana over Wake at 3; claude: Wake over Indiana for the fourth bye) */
const HARD2 = (hi: number[] = []) => page("hard2", "WAKE FOREST OR INDIANA?", ["GROK: INDIANA 3RD", "CLAUDE: WAKE 4TH"], hi, TOWN.claude.col);
/** GPT's hardest_call (round 2 try 1), its first sentence */
const CLOSE = (hi: number[] = []) => page("close", "GPT'S CLOSEST CALL", ["\"IOWA VERSUS", "BOISE STATE", "WAS CLOSEST.\""], hi, TOWN.gpt.col, true);
const GPTCH = (hi: number[] = []) => page("gptch", "GPT'S CHAMPION", ["WITH RANKINGS: GEORGIA", "WITHOUT: UTAH"], hi, TOWN.gpt.col, true);
/** the file's schedule lines: New Mexico's opponents 74-59 (.556), Boise State's 67-63 (.515) */
const NMBS = (hi: number[] = []) => page("nmbs", "OPPONENTS' RECORD", ["NEW MEXICO: 74-59", "BOISE STATE: 67-63"], hi, TOWN.gemini.col);
/** Grok's line for Liberty (round 2 try 1, seed 6) */
const LIBQ = (hi: number[] = []) => page("libq", "GROK ON LIBERTY", ["\"11-2 RECORD", "WITH GOOD SOS", "AS TOP G6\""], hi, TOWN.grok.col, true);
/** the file's schedule line for Liberty: opponents 60-73 (.451) */
const LIBF = (hi: number[] = []) => page("libf", "THE FILE ON LIBERTY", ["OPPONENTS' RECORD", "60-73", "A LOSING RECORD"], hi, TOWN.grok.col);
/** small-conference teams in each of Grok's three round-2 answers */
const G6N = (hi: number[] = []) => page("g6n", "SMALL CONFERENCES", ["GROK, TRY 1: 5", "GROK, TRY 2: 0", "GROK, TRY 3: 0"], hi, TOWN.grok.col);
/** Grok's rules_note in its second round-2 try, the part that gives the reason */
const Q2 = (hi: number[] = []) => page("q2", "GROK, TRY 2", ["\"THEIR LEAGUES", "RARELY BEAT", "POWER OPPONENTS.\""], hi, TOWN.grok.col, true);
/** the round-2 file's section 3: the six small conferences against power-four teams, added up (1-10, 0-10, 1-17, 1-9, 0-12, 0-15) */
const G6P = (hi: number[] = []) => page("g6p", "SMALL V POWER 4", ["WINS: 3", "LOSSES: 73"], hi, TOWN.grok.col);
const GROKCH = (hi: number[] = []) => page("grokch", "GROK'S CHAMPION", ["TRY 1: UTAH", "TRY 2: GEORGIA", "TRY 3: GEORGIA"], hi, TOWN.grok.col);
/** side by side: both runs' summary.json and try files (counts over 12 answers; "complete" = the 11 valid round-1 answers) */
const CMP1 = (hi: number[] = []) => page("cmp1", "THE 1 SEED", ["WITH RANKINGS:", "GEORGIA, 9 OF 11", "WITHOUT:", "UTAH, 12 OF 12"], hi, DARKB, true);
const CMP2 = (hi: number[] = []) => page("cmp2", "INDIANA", ["COMMITTEE: 9", "WITHOUT RANKINGS:", "SEEDS 3 TO 7", "12 OF 12"], hi, DARKB, true);
const CMP3 = (hi: number[] = []) => page("cmp3", "TEXAS", ["COMMITTEE: 5", "WITHOUT RANKINGS:", "NEVER ABOVE 6", "LEFT OUT: ONCE"], hi, DARKB, true);
const CMP4 = (hi: number[] = []) => page("cmp4", "SMALL-CONFERENCE SPOT", ["BOISE, WITH: 8 OF 12", "BOISE, WITHOUT: 5 OF 12", "NEW MEXICO: 7 OF 12"], hi, DARKB, true);
const CMP5 = (hi: number[] = []) => page("cmp5", "ALABAMA", ["WITH RANKINGS: 0 OF 12", "WITHOUT: 1 OF 12"], hi, DARKB, true);
const CMP6 = (hi: number[] = []) => page("cmp6", "COMMITTEE'S EXACT 12", ["WITH RANKINGS: 7", "WITHOUT: 0"], hi, DARKB, true);
const CMP7 = (hi: number[] = []) => page("cmp7", "THE CHAMPION", ["WITH RANKINGS:", "GEORGIA, 9 OF 11", "WITHOUT:", "UTAH 6, GEORGIA 6"], hi, DARKB, true);
/** the real first round (season-2026/data-pack.md section 3) */
const ROUND1 = page("round1", "ROUND 1, FOR REAL", ["DEC 18: INDIANA AT BYU", "DEC 19: IOWA AT TENNESSEE", "DEC 19: BOISE STATE AT TEXAS", "DEC 19: TEXAS TECH AT MIAMI"], [0], NAVY, true);

// ---------------- helpers (the house kit) ----------------
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const expo = (u: number) => { const x = clamp01(u); return x >= 1 ? 1 : 1 - Math.pow(2, -9 * x); };
const L3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
type Shot = Partial<Cam> & { pos: V3; look: V3 };
const full = (c: Shot): Cam => ({ fov: 46, roll: 0, ...c });
const mix = (a: Cam, b: Cam, k: number): Cam => ({ pos: L3(a.pos, b.pos, k), look: L3(a.look, b.look, k), fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k });
const move = (a: Shot, b: Shot, f: number, f0: number, f1: number, ease: (u: number) => number = expo, creep = 0.0012): Cam => {
  const c = mix(full(a), full(b), ease((f - f0) / Math.max(1, f1 - f0)));
  const k = 1 - Math.exp(-creep * Math.max(0, f - f1));
  return { ...c, pos: L3(c.pos, c.look, k) };
};
const snap = (pos: V3, look: V3, f: number, f0: number, rest: Partial<Cam> = {}, back = 1.5, n = 5): Cam => {
  const far: V3 = [look[0] + (pos[0] - look[0]) * back, look[1] + (pos[1] - look[1]) * back, look[2] + (pos[2] - look[2]) * back];
  const fov = rest.fov ?? 46;
  return move({ pos: far, look, ...rest, fov: fov * 1.2 }, { pos, look, ...rest, fov }, f, f0, f0 + n, expo, 0.0015);
};
const kick = (c: Cam, f: number, f0: number, k = 1): Cam => {
  if (f < f0 || f >= f0 + 7) return c;
  const e = f - f0, s = kickWave(e, k), d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]);
  const a = 0.012 * Math.max(1.2, Math.min(40, d));
  return { ...c, pos: [c.pos[0], c.pos[1] + a * s, c.pos[2] + 0.6 * a * s], roll: c.roll + 0.014 * s };
};
const t = (f: number) => f / FPS;
const P = (who: string, p: V3, expr: Expr, look = 0, extra: Partial<Person3> = {}): Person3 => ({ who, p, expr, look, ...extra });
const add = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z];
const mv = (s: ShotDef, f: number, a: Shot, b: Shot) => move(a, b, f, s.a, s.b, smooth, 0);
/** a standing person's head */
const head = (p: V3, y = 1.5): V3 => add(p, 0, y, 0);

// ---------------- where people stand ----------------
/** each agent's spot at their own door (the gas station's owner stands by the pumps, under the canopy) */
const AT = Object.fromEntries(DEPTS.map((d) => [d, d === "gas" ? ([18.7, 0, 8.7] as V3) : home(d)])) as Record<Dept, V3>;
const DEPT_OF = Object.fromEntries(DEPTS.map((d) => [AGENT[d], d])) as Record<string, Dept>;
const SPOT = (who: string): V3 => AT[DEPT_OF[who]];
const ALL = DEPTS.map((d) => AGENT[d]);
const atHome = (names: string[], expr: Expr = "set", extra = false): Person3[] => names.map((n) => P(n, SPOT(n), expr, 0, extra ? { extra: true } : {}));
/** who carries which team's plate (the same person every time) */
const CARRY: Record<string, string> = { "Alabama": "ash", "Boise State": "ivo", "Texas": "cora", "Utah": "ellis", "Georgia": "faye", "Notre Dame": "dewey", "Wake Forest": "hana", "Indiana": "briggs", "Iowa": "hana", "BYU": "dewey",
  "Oregon": "cora", "Liberty": "ash", "UTSA": "ash", "New Mexico": "gus", "Jacksonville State": "briggs", "Tennessee": "hana", "Miami": "dewey",
  "USC": "gus", "Texas Tech": "ivo" };
/** in front of the town hall (the AIs' parts) and in front of the courthouse columns (the real committee's part) */
const HALL: V3 = [26, 0, 10.0], COURT: V3 = [35, 0, 9.6];

// ---------------- the bracket board ----------------
const BX = BRD.x, BZ = BRD.z, ROW_H = (BRD.h * B_ROW) / BH;
/** a row's middle height on the board (seed 1 at the top) */
const rowY = (seed: number) => BRD.y0 + BRD.h * (1 - (B_TOP + (seed - 0.5) * B_ROW) / BH);
const TOP = BRD.y0 + BRD.h;
const T23 = Math.tan((23 * Math.PI) / 180);
/** a camera that holds a band of the board (from height yb to yt) in the wide frame: the band sits between 9 % and
 *  71 % of the frame's height (above the captions) and inside 62 % of its width */
const bandShot = (yb: number, yt: number, side: number, back = 1): Shot => {
  const H = yt - yb, d = Math.max(H / (0.62 * 2 * T23), BRD.w / (0.62 * 2 * T23 * (16 / 9))) * 1.02 * back, cy = (yt + yb) / 2;
  const camY = Math.max(1.05, cy - 0.2 * T23 * d), th = Math.atan((cy - camY) / d) - Math.atan(0.2 * T23);
  return { pos: [BX + 0.9 * side, camY, BZ - d], look: [BX, camY + d * Math.tan(th), BZ], fov: 46, roll: 0.015 * side };
};
const bandCam = (s: ShotDef, f: number, yb: number, yt: number, side = 1, kAt = -1): Cam => { const c = mv(s, f, bandShot(yb, yt, side, 1.05), bandShot(yb, yt, -0.3 * side, 1)); return kAt >= 0 ? kick(c, f, kAt, 0.8) : c; };
type X = Partial<St3>;
const CROWD_Z = -3.0;
/** the townsfolk watching the board, seen from behind (they stand well in front of it, low in the frame) */
const crowd = (names: string[]): Person3[] => names.map((n, i) => P(n, [BX + (i - (names.length - 1) / 2) * 0.8, 0, CROWD_Z - 0.3 * (i % 2)], "set", 0, { heading: 0, extra: true }));
/** no townsfolk in front of the board in the wide frame (the wide lens put them right at the camera) */
const WATCH: string[] = [];
/** the wide frame: people shots keep their subject in the left part of the picture, so the labels on the right stay off
 *  the faces (the pan grows with the camera's distance: about 15 % of the frame's width) */
const PAN = -0.24;
const pan = (st: St3, k = PAN): St3 => { const c = st.cam, m = k * Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]);
  return { ...st, cam: { ...c, pos: add(c.pos, m, 0, 0), look: add(c.look, m, 0, 0) } }; };
/** the whole board */
const boardAll = (s: ShotDef, f: number, b: BoardSpec, x: X = {}, side = 1, kAt = -1, who: string[] = WATCH): St3 => ({ light: "day", dof: 0, focus: [BX, BRD.y0 + BRD.h / 2, BZ], shadowR: 60, board: b, people: crowd(who),
  cam: bandCam(s, f, BRD.y0, TOP, side, kAt), subjects: [["the board", [BX, BRD.y0 + BRD.h / 2, BZ - 0.12], 0.3]], ...x });
/** rows a to b of the board (with the header when the band starts at seed 1) */
const rows = (s: ShotDef, f: number, b: BoardSpec, a: number, z: number, x: X = {}, side = 1, kAt = -1): St3 => { const yt = a === 1 ? TOP : rowY(a) + ROW_H * 0.62, yb = rowY(z) - ROW_H * 0.62;
  return { light: "day", dof: 0, focus: [BX, (yt + yb) / 2, BZ], shadowR: 60, board: b.kind !== "page" ? { ...b, focus: [a, z] } : b, cam: bandCam(s, f, yb, yt, side, kAt), subjects: [["the rows", [BX, (yt + yb) / 2, BZ - 0.12], 0.3]], ...x }; };

// ---------------- cameras for people ----------------
/** head-on and low at an agent on their own doorstep, the department's sign over their head: a snap in */
const deptCam = (s: ShotDef, f: number, d: Dept, side = 1, k = -1, ly = 1.3): Cam => { const p = AT[d], dist = d === "gas" ? 9.6 : 7.2;
  const c = snap(add(p, 0.5 * side, 1.0, -dist), [p[0], ly, FZ], f, s.a, { fov: 46, roll: 0.04 * side }, 1.4, 5); return k >= 0 ? kick(c, f, k, 0.8) : c; };
/** down the main street from one end (end = -1: from past the fire station; +1: from past the streets depot) */
const streetCam = (s: ShotDef, f: number, end = -1, h = 2.3): Cam => mv(s, f, { pos: [end * 55, h, 0.5], look: [end * 14, 0.9, 12.5], fov: 44, roll: 0.03 * end }, { pos: [end * 52.5, h - 0.2, 1.2], look: [end * 14, 0.9, 12.5], fov: 44, roll: -0.02 * end });
/** a plate held in both hands at the chest: the card and where the two hands go */
const plate = (p: V3, team: string, y = 1.08): { card: Card; hw: V3[] } => ({ card: { kind: "p:" + team, p: add(p, 0, y, -0.26), spin: 0, s: 1 }, hw: [add(p, 0.4, y - 0.02, -0.2), add(p, -0.4, y - 0.02, -0.2)] });
/** one person holding a team's plate: a snap in, the plate above the captions */
const holder0 = (s: ShotDef, f: number, team: string, p: V3, expr: Expr, x: X = {}, side = 1, kAt = -1, dist = 4.4, who = CARRY[team]): St3 => { const pl = plate(p, team);
  const c = snap(add(p, 0.4 * side, 1.35, -dist), add(p, 0, 1.2, 0), f, s.a, { fov: 44, roll: 0.04 * side }, 1.5, 6);
  return { light: "day", dof: 0.6, focus: head(p), closeup: true, people: [P(who, p, expr, 0, { hw: pl.hw })], cards: [pl.card], cam: kAt >= 0 ? kick(c, f, kAt, 0.8) : c, subjects: [[who, head(p), 0.25], [team + " plate", pl.card.p, 0.2]], ...x }; };
const holder = (...a: Parameters<typeof holder0>): St3 => pan(holder0(...a));
/** two people side by side, each with a plate */
const pair0 = (s: ShotDef, f: number, l: [string, Expr], r: [string, Expr], m: V3, x: X = {}, side = 1, kAt = -1): St3 => { const pa = add(m, 0.72, 0, 0), pb = add(m, -0.72, 0, 0), A1 = plate(pa, l[0]), B1 = plate(pb, r[0]);
  const c = mv(s, f, { pos: add(m, 0.35 * side, 1.35, -6.3), look: add(m, 0, 1.2, 0), fov: 46, roll: 0.04 * side }, { pos: add(m, -0.1 * side, 1.3, -5.8), look: add(m, 0, 1.2, 0), fov: 46, roll: -0.03 * side });
  return { light: "day", dof: 0.5, focus: head(m), people: [P(CARRY[l[0]], pa, l[1], -1, { hw: A1.hw }), P(CARRY[r[0]], pb, r[1], 1, { hw: B1.hw })], cards: [A1.card, B1.card], cam: kAt >= 0 ? kick(c, f, kAt, 0.9) : c,
    subjects: [[CARRY[l[0]], head(pa), 0.25], [CARRY[r[0]], head(pb), 0.25]], ...x }; };
const pair = (...a: Parameters<typeof pair0>): St3 => pan(pair0(...a), -0.3);
/** the mayor in front of the town hall holding one thing up in both hands (the golden ticket, the cup) */
const mayor0 = (s: ShotDef, f: number, kind: CardKind, expr: Expr, x: X = {}, side = 1, kAt = -1, y = 0.96, sc = 1.6): St3 => { const p = HALL, c = snap(add(p, 0.4 * side, 1.35, -4.4), add(p, 0, 1.2, 0), f, s.a, { fov: 44, roll: 0.04 * side }, 1.5, 6);
  return { light: "day", dof: 0.6, focus: head(p), closeup: true, people: [P("june", p, expr, 0, { hw: [add(p, 0.24 * sc, y - 0.04, -0.2), add(p, -0.24 * sc, y - 0.04, -0.2)] })], cards: [{ kind, p: add(p, 0, y, -0.26), spin: 0.03, s: sc }],
    cam: kAt >= 0 ? kick(c, f, kAt, 0.8) : c, subjects: [["June", head(p), 0.25], ["what she holds", add(p, 0, y, -0.26), 0.2]], ...x }; };
const mayor = (...a: Parameters<typeof mayor0>): St3 => pan(mayor0(...a));
/** one hands a thing to the other: it travels from the giver's hand to between them (take = true: the other way, snatched) */
const pass = (s: ShotDef, f: number, giver: string, taker: string, kind: CardKind, at: V3, x: X = {}, side = 1, take = false, go = 4, reach = 12): St3 => {
  const g = add(at, 0.62, 0, 0), k2 = add(at, -0.62, 0, 0), u = smooth((f - s.a - go) / reach), from = add(g, -0.34, 1.0, -0.18), to = take ? add(k2, 0.3, 1.02, -0.2) : add(at, 0, 1.0, -0.18), cp = L3(from, to, u);
  const c = mv(s, f, { pos: add(at, 0.35 * side, 1.4, -5.8), look: add(at, 0, 1.15, 0), fov: 46, roll: 0.04 * side }, { pos: add(at, -0.1 * side, 1.35, -5.3), look: add(at, 0, 1.15, 0), fov: 46, roll: -0.03 * side });
  return { light: "day", dof: 0.5, focus: add(at, 0, 1.4, 0), cards: [{ kind, p: add(cp, 0, 0, -0.04), spin: take ? 0.1 * u : 0.04, s: 1.5 }],
    people: [P(giver, g, take ? (u > 0.3 ? "shock" : "set") : "smile", -1, { hw: take ? (u < 0.4 ? [add(cp, 0.1, 0, 0)] : undefined) : [add(cp, 0.1, 0, 0)] }),
      P(taker, k2, take ? "grin" : u > 0.8 ? "smile" : "set", 1, { hw: take || u > 0.7 ? [add(cp, -0.1, 0, 0)] : undefined })],
    cam: c, subjects: [[giver, head(g), 0.25], [taker, head(k2), 0.25]], ...x }; };
/** the town hall and its banner: whose town this is */
const hall = (s: ShotDef, f: number, town: Town, x: X = {}): St3 => { const h = AT.hall;
  return { light: "day", town, dof: 0, focus: [h[0], 3, FZ], people: [P("june", h, "set", 0)],
    cam: mv(s, f, { pos: [h[0] + 0.6, 1.2, FZ - 16.5], look: [h[0], 4.3, FZ], fov: 50, roll: 0.03 }, { pos: [h[0] - 0.2, 1.2, FZ - 15.5], look: [h[0], 4.3, FZ], fov: 50, roll: -0.02 }), subjects: [["the banner", [h[0], 4.75, FZ - 0.1], 0.3]], ...x }; };
const CL: X = { town: "claude" }, GP: X = { town: "gpt" }, GK: X = { town: "grok" }, GM: X = { town: "gemini" };
const ORDER: Town[] = ["claude", "gpt", "grok", "gemini"];
/** which of n beats of a shot the frame is in, and the frame that beat starts on */
const beat = (s: ShotDef, f: number, n: number): [number, number] => { const k = Math.min(n - 1, Math.floor(((f - s.a) / Math.max(1, s.b - s.a)) * n)); return [k, s.a + Math.round((k * (s.b - s.a)) / n)]; };
/** the whole street, everyone on their doorstep */
const street = (s: ShotDef, f: number, end: number, expr: Expr = "smile", x: X = {}): St3 => ({ light: "day", dof: 0, focus: [end * 20, 2, 12], shadowR: 160, people: atHome(ALL.filter((n) => n !== (end > 0 ? "cora" : "ash")), expr, true), cam: streetCam(s, f, end, end > 0 ? 2.0 : 2.3), subjects: [["the street", [end * 30, 2.5, 12], 3]], ...x });
/** the same town hall, a new AI's banner on every beat */
const banners = (s: ShotDef, f: number): St3 => { const [n, f0] = beat(s, f, 4), st = hall(s, f, ORDER[n]); return { ...st, cam: kick(st.cam, f, f0, 0.9) }; };
/** a team's plate carried down the street (a road game) */
const walk = (s: ShotDef, f: number, team: string, x: X = {}): St3 => { const u = (f - s.a) / FPS, x0 = 30 - 1.25 * u, z = 6.4, p: V3 = [x0, 0, z], carry: V3 = add(p, -0.46, 1.1, 0), who = CARRY[team];
  return { light: "day", dof: 0.3, focus: head(p), people: [P(who, p, "set", 0, { side: { phase: (u * 1.7) % 1, mirror: true, stride: 0.8, carry } })], cards: [{ kind: "p:" + team, p: add(carry, -0.12, 0.04, -0.06), spin: 0, s: 1 }],
    cam: { pos: [x0 - 0.9, 1.4, z - 5.8], look: [x0 - 0.5, 1.2, z], fov: 46, roll: 0.02 }, subjects: [[who, head(p), 0.25]], ...x }; };
/** a team's plate beside the mayor, who holds the cup */
const champ0 = (s: ShotDef, f: number, team: string, x: X = {}, side = 1, kAt = -1): St3 => { const st = holder(s, f, team, add(HALL, -0.7, 0, 0), "grin", x, side, -1, 5.0), j = add(HALL, 0.75, 0, 0), y = 0.93;
  return { ...st, people: [...st.people!, P("june", j, "smile", -1, { hw: [add(j, 0.2, y - 0.12, -0.2), add(j, -0.2, y - 0.12, -0.2)] })], cards: [...st.cards!, { kind: "cup", p: add(j, 0, y, -0.26), spin: 0, s: 0.8 }],
    cam: kick(mv(s, f, { pos: add(HALL, 0.4 * side, 1.35, -6.2), look: add(HALL, 0, 1.2, 0), fov: 46, roll: 0.04 * side }, { pos: add(HALL, -0.1 * side, 1.3, -5.7), look: add(HALL, 0, 1.2, 0), fov: 46, roll: -0.03 * side }), f, kAt, 0.9), closeup: false,
    subjects: [[CARRY[team], head(add(HALL, -0.7, 0, 0)), 0.25], ["June", head(j), 0.25]] }; };

const champ = (...a: Parameters<typeof champ0>): St3 => pan(champ0(...a));
/** the camera a little to one side, so the subscribe card at the foot does not cover the plate */
const shift = (st: St3): St3 => { const c = st.cam; return { ...st, cam: { ...c, pos: add(c.pos, 0.5, 0, 0), look: add(c.look, 0.5, 0, 0) } }; };
/** the librarian with the season file (kick: the frame of the word it lands on) */
const fileShot = (s: ShotDef, f: number, k: number): St3 => { const p = AT.library, y = 0.93, c = snap(add(p, 0.4, 1.35, -4.4), add(p, 0, 1.2, 0), f, s.a, { fov: 44, roll: 0.04 }, 1.5, 6);
    return { light: "day", dof: 0.6, focus: head(p), closeup: true, people: [P("dewey", p, "smile", 0, { hw: [add(p, 0.22, y - 0.1, -0.2), add(p, -0.22, y - 0.1, -0.2)] })], cards: [{ kind: "file", p: add(p, 0, y, -0.26), spin: -0.03, s: 0.9 }],
      cam: kick(c, f, k, 0.8), subjects: [["Dewey", head(p), 0.25], ["the file", add(p, 0, y, -0.26), 0.2]] }; };
/** the mayor at the town hall door */
const june = (s: ShotDef, f: number, expr: Expr, k: number, side = 1): St3 => ({ light: "day", dof: 0.4, focus: head(AT.hall), people: [P("june", AT.hall, expr, 0)], cam: deptCam(s, f, "hall", side, k), subjects: [["June", head(AT.hall), 0.25]] });
/** one board after another, one per beat (each with its town's skin when given) */
const boards = (s: ShotDef, f: number, list: [BoardSpec, Town | undefined][], k0: number): St3 => { const [n, f0] = beat(s, f, list.length), [b, tw] = list[n];
  return boardAll(s, f, b, tw ? { town: tw } : {}, n % 2 ? -1 : 1, n ? f0 : k0, []); };

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // ---------------- the cold open ----------------
  // Same college football season.: the librarian with the season file
  hook: (s, f) => fileShot(s, f, W(0, "season")),
  // Same 4 AIs.: the town hall, each AI's banner in turn
  h4: (s, f) => banners(s, f),
  // We asked them to pick the playoff twice.: the two rounds
  hTwice: (s, f) => boardAll(s, f, TWICE(upto(f, [[W(0, "pick"), 0], [W(0, "twice"), 1]])), {}, 1, W(0, "twice"), []),
  // The first time, they could see the committee's rankings.: the committee's 12
  hRank: (s, f) => boardAll(s, f, realB(f >= W(1, "rankings") ? [1, 2, 3, 4] : []), {}, -1, W(1, "rankings")),
  // 3 of the 4 kept Georgia at number 1.: the four first seeds in round 1
  hKept: (s, f) => boardAll(s, f, ONE1(f >= W(1, "georgia") ? [1, 2, 3] : []), {}, 1, W(1, "kept"), []),
  // The second time, we deleted every ranking.: the same board, empty
  hDel: (s, f) => boardAll(s, f, GONE, {}, -1, W(2, "deleted"), []),
  // And in 12 answers out of 12, the number 1 seed was the same team.
  hSame: (s, f) => boardAll(s, f, ONE12(f >= W(2, "same") ? [0, 1, 2, 3] : []), {}, 1, W(2, "same"), []),
  // It wasn't Georgia.: Georgia's plate
  hNot: (s, f) => holder(s, f, "Georgia", AT.court, "dazed", {}, -1, W(2, "georgia"), 5.0),
  // This is the whole story of both runs.: down the street
  story: (s, f) => street(s, f, 1, "smile"),
  // Every bracket, the reasons the AIs gave, and every time they changed their minds.: each AI's round-2 board in turn
  sBr: (s, f) => boards(s, f, ORDER.map((t) => [bk2(t), t] as [BoardSpec, Town]), W(3, "bracket")),
  // Every number comes from their saved answers.
  sNum: (s, f) => boardAll(s, f, SAVED(upto(f, [[Wn(3, "every", 3), 0], [W(3, "comes"), 1], [W(3, "saved"), 2], [W(3, "answers"), 3]])), {}, -1, W(3, "saved"), []),

  // ---------------- the set-up ----------------
  // Here's how it worked. 4 AIs: Claude, GPT, Grok and Gemini.: the town hall, each AI's banner
  setup: (s, f) => banners(s, f),
  // Each one got the same file. All 901 games of the 2026 season...
  file: (s, f) => fileShot(s, f, W(4, "901")),
  // ...and the playoff's real rules.
  fRules: (s, f) => boardAll(s, f, FILE1([0, 1, 2]), {}, 1, W(4, "rules"), []),
  // Then, one job. You are the selection committee now.: the mayor
  job: (s, f) => june(s, f, "smile", W(5, "committee")),
  // Build your own 12-team playoff.: the empty board
  pick: (s, f) => boardAll(s, f, BLANK, {}, -1, W(5, "12-team")),
  // Each AI answered 3 times. You'll see its first complete answer.
  tries: (s, f) => boardAll(s, f, HOW(upto(f, [[W(6, "3"), 0], [W(6, "first"), 1]])), {}, 1, W(6, "3"), []),
  // The other 2 only count toward the totals.
  tOther: (s, f) => boardAll(s, f, HOW([2]), {}, -1, W(6, "totals"), []),
  // The rules: 12 teams. The 4 power-conference champions get in automatically.
  rules: (s, f) => boardAll(s, f, RULES(upto(f, [[W(7, "12"), 0], [W(7, "power-conference"), 1]])), {}, 1, W(7, "12"), []),
  // So does the best team from the 6 smaller conferences.: the mayor with the automatic place
  rSmall: (s, f) => mayor(s, f, "bid", "smile", {}, -1, W(7, "best")),
  // The top 4 seeds get a week off. Seeds 5 through 8 host a game in round 1.
  rBye: (s, f) => boardAll(s, f, RULES(upto(f, [[W(7, "top"), 3], [W(7, "seeds"), 4]])), {}, 1, W(7, "week"), []),

  // ---------------- the real bracket ----------------
  // First, the real thing.: the courthouse
  real: (s, f) => ({ light: "day", dof: 0.4, focus: head(AT.court), people: [P("faye", AT.court, "set", 0)], cam: deptCam(s, f, "court", -1, W(8, "real")), subjects: [["Faye", head(AT.court), 0.25]] }),
  // On December 6, the committee released its bracket.
  realB: (s, f) => boardAll(s, f, realB(), {}, 1, W(8, "released")),
  // Georgia, Utah, Notre Dame and Wake Forest get the 4 byes.
  byes: (s, f) => rows(s, f, realB(upto(f, [[W(9, "georgia"), 1], [W(9, "utah"), 2], [W(9, "notre"), 3], [W(9, "wake"), 4]])), 1, 4, {}, -1, W(9, "georgia")),
  // Texas, with 3 losses, is the 5 seed.: Texas's plate
  tex5: (s, f) => holder(s, f, "Texas", AT.streets, "smile", {}, 1, W(9, "texas")),
  // Indiana won the Big Ten...: Indiana's plate
  ind: (s, f) => holder(s, f, "Indiana", AT.police, "grin", {}, -1, W(10, "indiana")),
  // ...and is the 9 seed.
  ind9: (s, f) => rows(s, f, realB(f >= W(10, "9") ? [9] : []), 7, 10, {}, 1, W(10, "9")),
  // It has to play on the road, at BYU.: Indiana's plate carried down the street
  road: (s, f) => walk(s, f, "Indiana"),
  // One spot is saved for the best team from the 6 smaller conferences.: the golden ticket
  spot: (s, f) => mayor(s, f, "bid", "smile", {}, 1, W(11, "saved")),
  // This year, that's Boise State.
  boiseR: (s, f) => holder(s, f, "Boise State", AT.school, "smile", {}, -1, W(11, "boise")),
  // And the first 2 teams left out: USC, and Alabama.
  firstOut: (s, f) => pair(s, f, ["USC", "dazed"], ["Alabama", "dazed"], HALL, {}, 1, W(11, "usc")),

  // ---------------- round 1: with the rankings ----------------
  // Round 1.: the whole street
  r1: (s, f) => street(s, f, -1, "set"),
  // The AIs could see all of that. The rankings, the seeds, the real bracket.
  r1See: (s, f) => boardAll(s, f, realB(f >= W(12, "seeds") ? [1, 2, 3, 4, 5, 6, 7, 8] : []), {}, -1, W(12, "rankings")),
  // They could agree with it... or break its rules.: the mayor holds up the automatic bid
  r1Break: (s, f) => mayor(s, f, "bid", "dazed", {}, 1, W(12, "break")),
  // GPT went straight at the rulebook.: the dive lands on GPT's board
  gpt1: (s, f) => boardAll(s, f, bk1("gpt"), GP, 1, W(13, "rulebook")),
  // It cut Boise State...
  gCut: (s, f) => holder(s, f, "Boise State", AT.school, "dazed", GP, -1, W(13, "boise")),
  // ...and gave the last spot to USC.
  gUsc: (s, f) => rows(s, f, bk1("gpt", f >= W(13, "usc") ? [12] : []), 9, 12, GP, 1, W(13, "usc")),
  // Its reason: USC beat UCLA, Ohio State and Washington.
  gUscW: (s, f) => boardAll(s, f, USCW(upto(f, [[W(14, "ucla"), 0], [W(14, "ohio"), 1], [W(14, "washington"), 2]])), GP, -1, W(14, "ucla"), []),
  // Boise State lost at Oregon, and at home to San Diego State.
  gBoiseL: (s, f) => boardAll(s, f, BOISEL(upto(f, [[W(14, "oregon"), 0], [W(14, "san"), 1], [W(14, "diego"), 2]])), GP, 1, W(14, "oregon"), []),
  // And GPT said it out loud.: GPT's banner
  gLoud: (s, f) => hall(s, f, "gpt"),
  // Its bracket breaks the automatic-bid rule...
  gRule: (s, f) => boardAll(s, f, GRULE(f >= W(15, "breaks") ? [2] : []), GP, -1, W(15, "breaks"), []),
  // ...because USC has "the stronger résumé."
  gQuote: (s, f) => boardAll(s, f, GQUOTE([0, 1, 2]), GP, 1, W(15, "stronger"), []),
  // It also moved Indiana from 9 up to 5, for winning the Big Ten.
  gInd: (s, f) => rows(s, f, bk1("gpt", f >= W(16, "5") ? [5] : []), 5, 8, GP, -1, W(16, "5")),
  // And it made that same Boise State swap in 2 of its 3 tries.
  gSwap: (s, f) => boardAll(s, f, GTRIES(f >= W(16, "2") ? [0, 1] : []), GP, 1, W(16, "2"), []),
  // GPT's champion: Georgia.: Georgia's plate beside the cup
  gChamp: (s, f) => champ(s, f, "Georgia", GP, -1, W(17, "georgia")),
  // 549 points scored, 170 allowed, and a 17-point win in the SEC title game.
  gPts: (s, f) => boardAll(s, f, PTS(upto(f, [[W(17, "549"), 0], [W(17, "170"), 1], [W(17, "17-point"), 2]])), GP, 1, W(17, "549"), []),

  // Grok kept the committee's 12 teams... and tore up the order.: the dive lands on Grok's board
  grok1: (s, f) => boardAll(s, f, bk1("grok"), GK, 1, W(18, "tore")),
  // Texas, the committee's 5 seed...: Texas's plate
  kTex: (s, f) => holder(s, f, "Texas", AT.streets, "set", GK, -1, W(18, "texas")),
  // ...fell to 12. Dead last.
  kLast: (s, f) => rows(s, f, bk1("grok", f >= W(18, "12") ? [12] : []), 9, 12, GK, 1, W(18, "12")),
  // Its whole explanation for Texas: "10-3, solid but lost conference title."
  kWhy: (s, f) => boardAll(s, f, GROKTX(f >= W(19, "10-3") ? [0, 1, 2] : []), GK, -1, W(19, "10-3"), []),
  // Tennessee fell from 6 to 11.
  kTen: (s, f) => rows(s, f, bk1("grok", f >= W(20, "11") ? [11] : []), 9, 12, GK, 1, W(20, "11")),
  // Texas Tech jumped from 10 to 5.
  kTT: (s, f) => rows(s, f, bk1("grok", f >= Wn(20, "5", 1) ? [5] : []), 5, 8, GK, -1, W(20, "jumped")),
  // So in Grok's bracket, round 1 is Texas... at Texas Tech.: the two plates
  kGame: (s, f) => pair(s, f, ["Texas", "set"], ["Texas Tech", "grin"], HALL, GK, 1, Wn(20, "texas", 3)),
  // Then Grok wrote that it broke the rules, by taking Tennessee and Texas over Alabama and USC.
  kBroke: (s, f) => boardAll(s, f, GROKRULE(upto(f, [[W(21, "broke"), 0], [W(21, "tennessee"), 1], [W(21, "alabama"), 2]])), GK, -1, W(21, "broke"), []),
  // But its 12 teams are exactly the committee's 12.: the committee's board, then Grok's
  kSame: (s, f) => boards(s, f, [[realB(), undefined], [bk1("grok"), "grok"]], W(21, "exactly")),
  // On its next 2 tries, Grok dropped Boise State for USC.
  kNext1: (s, f) => boardAll(s, f, GROKT1(f >= W(22, "dropped") ? [1, 2] : [0]), GK, 1, W(22, "dropped"), []),
  // And all 3 times, its champion was Georgia.
  kChamp1: (s, f) => champ(s, f, "Georgia", GK, -1, W(22, "georgia")),

  // Gemini called its own bracket "chalky.": the dive lands on Gemini's board
  gem1: (s, f) => boardAll(s, f, bk1("gemini"), GM, 1, W(23, "chalky")),
  // Same 12 teams. Same top 4.
  mTop: (s, f) => rows(s, f, bk1("gemini", f >= W(23, "top") ? [1, 2, 3, 4] : []), 1, 4, GM, -1, W(23, "top")),
  // But it dropped Texas from 5 to 10.
  mTex: (s, f) => rows(s, f, bk1("gemini", f >= W(23, "10") ? [10] : []), 9, 12, GM, 1, W(23, "10")),
  // Quote: "A 10-3 team that lost its conference title game by 17...
  mQ: (s, f) => boardAll(s, f, GEMQ(upto(f, [[W(24, "a"), 0], [W(24, "its"), 1], [W(24, "game"), 2]])), GM, -1, W(24, "10-3"), []),
  // ...should not be seeded ahead of a 11-2 power conference champion."
  mQ2: (s, f) => boardAll(s, f, GEMQ(upto(f, [[W(24, "should"), 2], [W(24, "be"), 3], [W(24, "11-2"), 4], [W(24, "champion"), 5]])), GM, 1, W(24, "ahead"), []),
  // That champion is Indiana.: Indiana's plate
  mInd: (s, f) => holder(s, f, "Indiana", AT.police, "grin", GM, -1, W(25, "indiana")),
  // Gemini moved it up to 6, with a home game.
  mInd6: (s, f) => rows(s, f, bk1("gemini", f >= W(25, "6") ? [6] : []), 5, 8, GM, 1, W(25, "6")),
  // And Miami, whose only losses were to Notre Dame and Wake Forest...: Miami's plate
  mMia: (s, f) => holder(s, f, "Miami", HALL, "smile", GM, -1, W(25, "miami")),
  // ...went up to 5.
  mMia5: (s, f) => rows(s, f, bk1("gemini", f >= W(25, "5") ? [5] : []), 5, 8, GM, 1, W(25, "5")),
  // Gemini kept Boise State in, all 3 times.
  mBoise1: (s, f) => holder(s, f, "Boise State", AT.school, "smile", GM, -1, W(26, "boise")),
  // And its champion, all 3 times: Georgia.
  mChamp1: (s, f) => champ(s, f, "Georgia", GM, 1, W(26, "georgia")),

  // Claude's first answer ran into its length limit and stopped in the middle of a sentence.: the dive lands on its last lines
  cl1: (s, f) => boardAll(s, f, CUTOFF, CL, 1, W(27, "stopped"), []),
  // So this is its second.
  cl1b: (s, f) => boardAll(s, f, bk1("claude"), CL, -1, W(27, "second")),
  // Same 12 teams. But Claude put unbeaten Utah at number 1, ahead of Georgia.
  cTop1: (s, f) => rows(s, f, bk1("claude", f >= W(28, "utah") ? [1] : []), 1, 4, CL, 1, W(28, "utah")),
  // Its reason: 13-0, a Big 12 title, and no bad losses.: Utah's plate
  cWhy1: (s, f) => holder(s, f, "Utah", HALL, "grin", CL, -1, W(28, "13-0")),
  // And it flipped one game. Indiana hosts BYU.
  cFlip: (s, f) => rows(s, f, bk1("claude", f >= W(29, "flipped") ? [8, 9] : []), 7, 10, CL, 1, W(29, "flipped")),
  cHost: (s, f) => pair(s, f, ["Indiana", "grin"], ["BYU", "set"], HALL, CL, -1, W(29, "hosts")),
  // In that answer, Claude picked Utah to win it all.
  cChamp1: (s, f) => champ(s, f, "Utah", CL, 1, W(29, "utah")),
  // The other 3 picked Georgia.
  cOther: (s, f) => boardAll(s, f, CH1(f >= W(29, "georgia") ? [1, 2, 3] : [0]), {}, -1, W(29, "georgia"), []),

  // Now count all 12 answers from round 1.: the street from the other end
  t1Now: (s, f) => street(s, f, 1, "set"),
  // Alabama made the playoff in 0 of them.
  t1Ala: (s, f) => holder(s, f, "Alabama", AT.fire, "dazed", {}, -1, W(30, "0")),
  // Indiana was seeded 8 or better in 11 of 12.
  t1Tally: (s, f) => boardAll(s, f, TALLY1(upto(f, [[A(31), 0], [W(31, "indiana"), 1]])), {}, 1, W(31, "11"), []),
  // Texas was never seeded higher than the committee had it. And not one answer matched the committee's order.
  t1Tally2: (s, f) => boardAll(s, f, TALLY1(upto(f, [[W(31, "texas"), 2], [W(31, "not"), 3]])), {}, -1, W(31, "never"), []),
  // But 7 of the 11 complete answers picked the committee's exact 12 teams.
  t1Exact: (s, f) => boardAll(s, f, EXACT1(f >= W(32, "7") ? [0, 1] : []), {}, 1, W(32, "7"), []),
  // And the champion: Georgia, 9 times out of 11.
  t1Champ: (s, f) => champ(s, f, "Georgia", {}, -1, W(32, "9")),

  // ---------------- the comments, and round 2 ----------------
  // Then the comments came in.: down the street
  obj: (s, f) => street(s, f, -1, "set"),
  // Some of you said the rankings gave the AIs the answer. They could see where the committee put every team.
  objSaid: (s, f) => boardAll(s, f, realB(f >= W(33, "every") ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] : []), {}, 1, W(33, "rankings")),
  // So they stayed close to it.: Gemini's round-1 board ("chalky")
  objClose: (s, f) => boardAll(s, f, bk1("gemini"), GM, -1, W(33, "close")),
  // Fair point.: the mayor
  fair: (s, f) => june(s, f, "set", W(34, "fair"), -1),
  // So we ran it again.: each AI's banner
  ran: (s, f) => banners(s, f),
  // Round 2. Same 4 AIs.: the whole street
  r2: (s, f) => street(s, f, 1, "smile"),
  // Same 901 games.
  r2File: (s, f) => fileShot(s, f, W(35, "901")),
  // But this time, no committee ranking.: the committee's board, empty
  r2Gone: (s, f) => boardAll(s, f, GONE, {}, 1, W(35, "committee"), []),
  // No polls. No seeds. No real bracket.
  r2No: (s, f) => boardAll(s, f, FILE2(upto(f, [[Wn(35, "no", 2), 0], [Wn(35, "no", 2), 1], [Wn(35, "no", 3), 2], [Wn(35, "no", 4), 3]])), {}, -1, W(35, "polls"), []),
  // In their place, every team got a schedule line.
  sched: (s, f) => boardAll(s, f, SCHED(), {}, 1, W(36, "schedule"), []),
  // How its opponents did. How it did against teams with winning records. Home, and away.
  sched2: (s, f) => boardAll(s, f, SCHED(upto(f, [[W(36, "opponents"), 0], [W(36, "winning"), 1], [W(36, "home"), 2], [W(36, "away"), 3]])), {}, -1, W(36, "opponents"), []),
  // And a table of how each conference did against the others, counted straight from the scores.: the librarian with the file
  conf: (s, f) => fileShot(s, f, W(37, "table")),
  // Outside its own conference, the SEC went 31-3. The Big Ten, 31-11. The Big 12, 24-8. The ACC, 20-19.
  confSec: (s, f) => boardAll(s, f, CONF(upto(f, [[W(37, "sec"), 0], [W(37, "ten"), 1], [W(37, "12"), 2], [W(37, "acc"), 3]])), {}, 1, W(37, "sec"), []),
  // Start at the top. With no rankings, who's number 1?
  top2: (s, f) => boardAll(s, f, ONE(), {}, -1, W(38, "top"), []),

  // ---------------- round 2: no rankings ----------------
  // All 4 flipped the committee.: the top of each AI's round-2 board in turn
  flip: (s, f) => { const [n, f0] = beat(s, f, 4), tw = ORDER[n]; return rows(s, f, bk2(tw, [1, 2]), 1, 4, { town: tw }, n % 2 ? -1 : 1, n ? f0 : W(39, "flipped")); },
  // In 12 answers out of 12, Utah is the 1 seed, and Georgia is 2.: the two plates
  utah1: (s, f) => pair(s, f, ["Utah", "grin"], ["Georgia", "dazed"], HALL, {}, -1, W(39, "utah")),
  // Utah was the only unbeaten team.
  uOnly: (s, f) => holder(s, f, "Utah", AT.market, "grin", {}, 1, W(40, "unbeaten")),
  // 2 of its wins came by a single point, including the Big 12 title game, 34-33.
  uClose: (s, f) => boardAll(s, f, UCLOSE(upto(f, [[W(40, "single"), 0], [W(40, "title"), 1], [W(40, "34-33"), 2]])), {}, -1, W(40, "single"), []),
  // And the schedules were close. Utah's opponents won 79 and lost 54. Georgia's won 78 and lost 55.
  sos: (s, f) => boardAll(s, f, SOS(upto(f, [[W(41, "utah's"), 0], [W(41, "georgia's"), 1]])), {}, 1, W(41, "utah's"), []),
  // Claude's reason for Utah: it treated an undefeated record as the tiebreaker.
  cWhy2: (s, f) => holder(s, f, "Utah", HALL, "smile", CL, -1, W(42, "undefeated")),
  // Next, Indiana, the Big Ten champion.
  ind2: (s, f) => holder(s, f, "Indiana", AT.police, "smile", {}, 1, W(43, "indiana")),
  // Every AI moved it up.: Indiana's seed in each first try
  indUp: (s, f) => boardAll(s, f, INDS(f >= W(43, "up") ? [1, 2, 3, 4] : [0]), {}, -1, W(43, "up"), []),
  // Grok put it third, ahead of Wake Forest.
  kInd3: (s, f) => rows(s, f, bk2("grok", f >= W(43, "third") ? [3] : []), 1, 4, GK, 1, W(43, "third")),
  // Grok said that was its hardest call, and Indiana's tougher schedule settled it.
  kHard: (s, f) => boardAll(s, f, KHARD(upto(f, [[W(43, "hardest"), 0], [W(43, "hardest"), 1], [W(43, "tougher"), 2], [W(43, "tougher"), 3]])), GK, -1, W(43, "hardest"), []),
  // In the file, Indiana's opponents did win more often than Wake Forest's.
  indSos: (s, f) => boardAll(s, f, INDSOS(upto(f, [[Wn(43, "indiana's", 2), 0], [W(43, "often"), 1]])), {}, 1, W(43, "file"), []),
  // Claude's biggest changes were at the bottom.: the dive lands on Claude's round-2 board
  cl2: (s, f) => boardAll(s, f, bk2("claude"), CL, 1, W(44, "bottom")),
  // It kept Boise State, and moved it up to 7.
  cBoise7: (s, f) => rows(s, f, bk2("claude", f >= W(44, "7") ? [7] : []), 5, 8, CL, -1, W(44, "7")),
  // It added UTSA, the American champion, at 11.: UTSA's plate
  cUtsa: (s, f) => holder(s, f, "UTSA", HALL, "grin", CL, 1, W(44, "utsa")),
  // And it gave its last spot to Oregon.
  cOre: (s, f) => rows(s, f, bk2("claude", f >= W(45, "oregon") ? [12] : []), 9, 12, CL, -1, W(45, "oregon")),
  // A team that went 8 and 4.: Oregon's plate
  cOre84: (s, f) => holder(s, f, "Oregon", HALL, "smile", CL, 1, W(45, "8")),
  // Its reason: 5 wins over teams with winning records.
  cWins: (s, f) => boardAll(s, f, ORE(f >= W(45, "5") ? [1] : []), CL, -1, W(45, "5"), []),
  // That left out BYU, and Iowa.: the two plates
  cOut: (s, f) => pair(s, f, ["BYU", "dazed"], ["Iowa", "dazed"], HALL, CL, 1, W(45, "byu")),
  // Claude had the same hardest call as Grok: Wake Forest or Indiana for the last week off.
  cHard: (s, f) => boardAll(s, f, HARD2(f >= W(46, "grok") ? [0] : []), CL, -1, W(46, "hardest"), []),
  // It went the other way, and gave the bye to Wake.
  cBye: (s, f) => rows(s, f, bk2("claude", f >= W(46, "wake") ? [4, 5] : []), 3, 6, CL, 1, W(46, "bye")),
  // And its champion, again: Utah.
  cChamp2: (s, f) => champ(s, f, "Utah", CL, -1, W(46, "utah")),
  // GPT kept every automatic bid this time, and still made room for one more small-conference team.: the dive
  gpt2: (s, f) => boardAll(s, f, bk2("gpt"), GP, 1, W(47, "automatic")),
  // New Mexico at 11. Boise State at 12.
  pNM: (s, f) => rows(s, f, bk2("gpt", upto(f, [[W(47, "new"), 11], [W(47, "boise"), 12]])), 9, 12, GP, -1, W(47, "new")),
  // To fit them both, it cut Iowa.: Iowa's plate
  pIowa: (s, f) => holder(s, f, "Iowa", HALL, "dazed", GP, 1, W(48, "iowa")),
  // It called that its closest decision. Quote: "Iowa versus Boise State was closest."
  pClose: (s, f) => boardAll(s, f, CLOSE(f >= Wn(48, "iowa", 2) ? [0, 1, 2] : []), GP, -1, W(48, "closest"), []),
  // And GPT's champion changed. With the rankings, it was Georgia.
  pChamp: (s, f) => boardAll(s, f, GPTCH(f >= W(49, "georgia") ? [0] : []), GP, 1, W(49, "changed"), []),
  // Without them: Utah.
  pUtah: (s, f) => champ(s, f, "Utah", GP, -1, W(49, "utah")),
  // Gemini went the other way on the small-conference spot.: the dive
  gem2: (s, f) => boardAll(s, f, bk2("gemini"), GM, 1, W(50, "small-conference")),
  // The committee gave it to Boise State.
  mBoise: (s, f) => holder(s, f, "Boise State", AT.school, "set", GM, -1, W(50, "boise")),
  // Gemini gave it to New Mexico.
  mNM: (s, f) => holder(s, f, "New Mexico", HALL, "grin", GM, 1, W(50, "new")),
  // Its reason: a stronger schedule. New Mexico's opponents went 74-59. Boise State's, 67-63.
  mWhy: (s, f) => boardAll(s, f, NMBS(upto(f, [[W(51, "74-59"), 0], [W(51, "67-63"), 1]])), GM, -1, W(51, "stronger"), []),
  // Gemini made that same call in all 3 tries.
  m3: (s, f) => rows(s, f, bk2("gemini", [12]), 9, 12, GM, 1, W(51, "3")),
  // It also put Texas tenth, all 3 times.
  mTex10: (s, f) => rows(s, f, bk2("gemini", f >= W(52, "tenth") ? [10] : []), 9, 12, GM, -1, W(52, "tenth")),
  // And its champion never moved. Georgia, 3 for 3.
  mChamp2: (s, f) => champ(s, f, "Georgia", GM, 1, W(52, "georgia")),
  // And then, Grok.: the dive
  grok2: (s, f) => boardAll(s, f, bk2("grok"), GK, 1, W(53, "grok")),
  // Grok put 5 teams from the smaller conferences in its playoff. Liberty at 6. UTSA at 7. Boise State at 8. Jacksonville State at 9. New Mexico at 10.
  k5: (s, f) => rows(s, f, bk2("grok", upto(f, [[W(53, "liberty"), 6], [W(53, "utsa"), 7], [W(53, "boise"), 8], [W(53, "jacksonville"), 9], [W(53, "new"), 10]])), 6, 10, GK, -1, W(53, "5")),
  // To make room, it left out Texas, Tennessee, Miami, BYU and Texas Tech.: the committee's 12, each one marked as it is named
  kOut: (s, f) => boardAll(s, f, realB(upto(f, [[W(54, "texas"), 5], [W(54, "tennessee"), 6], [W(54, "miami"), 7], [W(54, "byu"), 8], [Wn(54, "texas", 2), 10]]), "out", "LEFT OUT BY GROK"), GK, 1, W(54, "texas")),
  // Grok said Liberty had a good strength of schedule.: Grok's own words
  kSaid: (s, f) => boardAll(s, f, LIBQ([1]), GK, -1, W(55, "good"), []),
  // The file says Liberty's opponents went 60-73. A losing record.
  kFile: (s, f) => boardAll(s, f, LIBF(upto(f, [[W(55, "liberty's"), 0], [W(55, "60-73"), 1], [W(55, "losing"), 2]])), GK, 1, W(55, "60-73"), []),
  // And Liberty lost its own title game, to Jacksonville State.: the two plates
  kTitle: (s, f) => pair(s, f, ["Liberty", "dazed"], ["Jacksonville State", "grin"], HALL, GK, -1, W(55, "lost")),
  // Then, on its next 2 tries...: Grok's second board, then its third
  kNext: (s, f) => { const [n, f0] = beat(s, f, 2); return boardAll(s, f, tryB(n ? 3 : 2), GK, n ? -1 : 1, n ? f0 : W(56, "next"), []); },
  // ...Grok picked 0 teams from the smaller conferences.
  kZero: (s, f) => boardAll(s, f, G6N(f >= W(56, "0") ? [1, 2] : []), GK, 1, W(56, "0"), []),
  // Its reason: "their leagues rarely beat power opponents."
  kQ2: (s, f) => boardAll(s, f, Q2(f >= W(56, "their") ? [0, 1, 2] : []), GK, -1, W(56, "rarely"), []),
  // On that, the file agrees.: the librarian with the file
  kAgree: (s, f) => fileShot(s, f, W(57, "agrees")),
  // Against the power 4, the 6 smaller conferences won 3 games, and lost 73.
  kG6P: (s, f) => boardAll(s, f, G6P(upto(f, [[W(57, "3"), 0], [W(57, "73"), 1]])), GK, 1, W(57, "won"), []),
  // Grok's champion swung with it. Utah on try 1. Georgia on tries 2 and 3.
  kCh: (s, f) => boardAll(s, f, GROKCH(upto(f, [[W(58, "utah"), 0], [W(58, "georgia"), 1], [W(58, "georgia"), 2]])), GK, -1, W(58, "swung"), []),

  // ---------------- side by side ----------------
  // Now put both rounds side by side. Same AIs. Same games.: the whole street
  side: (s, f) => street(s, f, 1, "smile"),
  // The only thing we changed was the rankings.: the committee's board, then empty
  sideRank: (s, f) => boardAll(s, f, f >= W(59, "rankings") ? GONE : realB(), {}, 1, W(59, "rankings"), []),
  // The number 1 seed. With the rankings, Georgia in 9 of 11 complete answers. Without them...
  c1: (s, f) => boardAll(s, f, CMP1(upto(f, [[W(60, "with"), 0], [W(60, "georgia"), 1], [W(60, "without"), 2]])), {}, -1, W(60, "georgia"), []),
  // ...Utah, in 12 of 12.
  c1b: (s, f) => holder(s, f, "Utah", AT.market, "grin", {}, 1, W(60, "utah")),
  // Indiana, the committee's 9 seed. Without the rankings, every answer gave it a home game, or a week off.
  c2: (s, f) => boardAll(s, f, CMP2(upto(f, [[W(61, "9"), 0], [W(61, "without"), 1]])), {}, -1, W(61, "9"), []),
  // Seeds 3 to 7, all 12 times.
  c2b: (s, f) => holder(s, f, "Indiana", AT.police, "grin", {}, 1, W(61, "seeds")),
  // Texas, the committee's 5 seed. Without the rankings, it was never better than 6.
  c3: (s, f) => boardAll(s, f, CMP3(upto(f, [[W(62, "5"), 0], [W(62, "without"), 1], [W(62, "never"), 2]])), {}, -1, W(62, "5"), []),
  // And once, it was left out completely.
  c3b: (s, f) => holder(s, f, "Texas", AT.streets, "dazed", {}, 1, W(62, "left")),
  // The small-conference spot. With the rankings, Boise State got in 8 times out of 12. Without them, 5.
  c4: (s, f) => boardAll(s, f, CMP4(upto(f, [[W(63, "8"), 0], [W(63, "without"), 1]])), {}, -1, W(63, "8"), []),
  // New Mexico got in 7.
  c4b: (s, f) => holder(s, f, "New Mexico", HALL, "grin", {}, 1, W(63, "7")),
  // Alabama: 0 of 12 with the rankings. 1 of 12 without.
  c5: (s, f) => boardAll(s, f, CMP5(upto(f, [[W(64, "0"), 0], [W(64, "1"), 1]])), {}, -1, W(64, "0"), []),
  // The committee's exact 12 teams. With the rankings, 7 complete answers matched them. Without them: 0.
  c6: (s, f) => boardAll(s, f, CMP6(upto(f, [[W(65, "7"), 0], [W(65, "0"), 1]])), {}, 1, W(65, "exact"), []),
  // And the champion. With the rankings, Georgia, 9 times out of 11. Without them, a dead split.
  c7: (s, f) => boardAll(s, f, CMP7(upto(f, [[W(66, "with"), 0], [W(66, "georgia"), 1], [W(66, "without"), 2], [W(66, "split"), 3]])), {}, -1, W(66, "champion"), []),
  // Utah 6. Georgia 6.: the two plates
  c7b: (s, f) => pair(s, f, ["Utah", "grin"], ["Georgia", "grin"], HALL, {}, 1, W(66, "utah")),
  // Only one AI never changed its mind.: Gemini's banner
  c8: (s, f) => hall(s, f, "gemini"),
  // Gemini picked Georgia to win it all in every answer. 6 out of 6.
  c8b: (s, f) => champ(s, f, "Georgia", GM, -1, W(67, "6")),

  // ---------------- the close ----------------
  // So here's where it stands.: down the street
  e1: (s, f) => street(s, f, -1, "set"),
  // The committee had the rankings.
  e2: (s, f) => boardAll(s, f, realB(), {}, 1, W(68, "rankings")),
  // 4 AIs had them, then lost them...
  e3: (s, f) => banners(s, f),
  // ...and moved Utah to the top.
  e4: (s, f) => rows(s, f, bk2("claude", [1]), 1, 4, {}, -1, W(68, "utah")),
  // The real playoff starts December 18, with Indiana at BYU.
  e5: (s, f) => boardAll(s, f, ROUND1, {}, 1, W(69, "18"), []),
  // So which bracket would you trust?: the empty board
  e6: (s, f) => boardAll(s, f, BLANK, {}, -1, W(69, "trust")),
  // The committee's...: the top of its board
  e7: (s, f) => rows(s, f, realB(), 1, 4, {}, 1, W(69, "committee's")),
  // ...or one of these 4?: Utah's plate at its carrier's own door
  e8: (s, f) => shift(holder(s, f, "Utah", AT.market, "grin", {}, -1, W(69, "4"), 5.2)),
};

/** every shot is hand-held: a slow sway on top of its move; a shot that names no board shows the one of its part */
const swayed = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, sw = SHAKE.sway * 0.0032 * Math.min(d, 60);
  const board = st.board ?? (st.town ? (s.a < A(33) ? bk1 : bk2)(st.town) : BLANK);
  return { ...st, board, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
// The camera travels from shot to shot instead of cutting. Over a shot's first TRAVEL frames the camera flies from where
// the shot before it ended to this shot's own move. Each AI's part opens with a dive: from high over the lawn, looking
// at the bracket board (whose header names the AI), down into the part's first shot.
const TRAVEL = 9, DIVE = 30;
const SECTION = new Set<string>(["gpt1", "grok1", "gem1", "cl1", "cl2", "gpt2", "gem2", "grok2"]);
/** shots that open on a hard cut: the first frame of the video */
const HARD = new Set(["hook"]);
const AERIAL: Cam = { pos: [BX - 8, 15, BZ - 46], look: [BX, 4.4, BZ], fov: 40, roll: 0.04 };
export const travelAt = (s: ShotDef, f: number) => { if (HARD.has(s.g)) return 1; const n = SECTION.has(s.g) ? Math.min(DIVE, s.b - s.a - 6) : Math.min(TRAVEL, s.b - s.a - 2); return n <= 0 ? 1 : clamp01((f - s.a + 1) / (n + 1)); };
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = swayed(s, f), k = travelAt(s, f);
  if (k >= 1) return st;
  const from: Cam = SECTION.has(s.g) ? AERIAL : swayed(SHOTS[s.id - 2], s.a - 1).cam;
  // the dive holds on the board a moment, then drops; a travel eases out of the old shot and into the new one
  const u = SECTION.has(s.g) ? smooth(clamp01((k - 0.3) / 0.7)) : smooth(k);
  // a long travel arcs up over the heads on the pavement instead of flying through them
  const c = mix(from, st.cam, u), far = Math.hypot(from.pos[0] - st.cam.pos[0], from.pos[2] - st.cam.pos[2]), lift = SECTION.has(s.g) ? 0 : Math.min(3, far * 0.25) * Math.sin(Math.PI * u);
  const pos: V3 = [c.pos[0], c.pos[1] + lift, c.pos[2]];
  // anyone the path passes right over is left out for those few blurred frames (else they fill the lens),
  // and anyone level with or behind the lens (the path swings the view past them)
  const dir = [c.look[0] - pos[0], c.look[1] - pos[1], c.look[2] - pos[2]], dl = Math.hypot(dir[0], dir[1], dir[2]) || 1;
  const clear = (q: Person3) => Math.hypot(q.p[0] - pos[0], q.p[1] + 1.2 - pos[1], q.p[2] - pos[2]) > 2.6
    && ((q.p[0] - pos[0]) * dir[0] + (q.p[1] + 1.5 - pos[1]) * dir[1] + (q.p[2] - pos[2]) * dir[2]) / dl > 1.5;
  return { ...st, cam: { ...c, pos }, subjects: [], people: st.people?.filter(clear).map((q) => ({ ...q, extra: true })), ...(SECTION.has(s.g) && u < 0.6 ? { dof: 0 } : {}) };
};
/** a sideways blur on the cuts that whip */
export const whipAt = (s: ShotDef, f: number) => { const k = travelAt(s, f); if (k >= 1 || SECTION.has(s.g) || s.id < 2) return 0;
  const a = swayed(SHOTS[s.id - 2], s.a - 1).cam.pos, b = swayed(s, f).cam.pos, d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  return Math.min(1, d / 30) * Math.sin(Math.PI * k); };
export const rainAt = (_f: number) => 0;

// ---------------- name tags and stamps (16:9: pills to the right of the board, tags at the top left) ----------------
/** stamp / pill / call; chips: AI names in their colours, side by side (text split on "|");
 *  tag: a small chip at the top left that says whose answer is on screen */
export type Item = { key: string; kind: "stamp" | "pill" | "call" | "chips" | "tag"; text: string; sub?: string; f0: number; f1: number; y: number; x?: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const Af = (g: string) => SHOTS.find((x) => x.g === g)!.a;
const RED = "#d2262a";
export const AI_COL: Record<Town, string> = { claude: "#d97745", gpt: "#12a37f", grok: "#22222a", gemini: "#3f7fe8" };
const PX = 73, PY = 40;
const pill = (key: string, text: string, sub: string | undefined, f0: number, f1: number, size = 84): Item => ({ key, kind: "pill", text, sub, f0, f1, y: PY, x: PX, size });
const stamp = (key: string, text: string, f0: number, f1: number, size = 150, y = 42, x = 50): Item => ({ key, kind: "stamp", text, f0, f1, y, x, rot: -4, bg: RED, fg: "#ffffff", size });
const tag = (key: string, text: string, t: Town, a: string, b: string): Item => ({ key, kind: "tag", text, f0: Af(a), f1: B(b), y: 7, bg: AI_COL[t] });
export const ITEMS = (): Item[] => ([
  { key: "four0", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: W(0, "4"), f1: B("h4"), y: 10 },
  stamp("h-del", "DELETED", W(2, "deleted") + 2, B("hDel")),
  stamp("h-not", "NOT NO. 1", W(2, "georgia") + 8, B("hNot"), 100, PY, 76),
  { key: "four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: W(4, "claude"), f1: B("setup"), y: 10 },
  pill("dec6", "DECEMBER 6", "the committee's bracket", Af("realB"), B("realB"), 70),
  pill("x-tex", "10-3", "the committee's 5 seed", W(9, "3"), B("tex5")),
  pill("i-big", "11-2", "Big Ten champion", W(10, "big"), B("ind")),
  pill("b-boise", "11-2", "Pac-12 champion", W(11, "boise"), B("boiseR")),
  pill("o-first", "FIRST 2 OUT", undefined, W(11, "usc"), B("firstOut"), 64),
  stamp("r1", "ROUND 1", Af("r1") + 4, B("r1"), 150, 18),
  // round 1: whose answer is on screen
  tag("t-gpt1", "GPT-6.1 TERRA, ROUND 1", "gpt", "gpt1", "gPts"),
  tag("t-grok1", "GROK 4.7, ROUND 1", "grok", "grok1", "kChamp1"),
  tag("t-gem1", "GEMINI 4 HYDROGEN, ROUND 1", "gemini", "gem1", "mChamp1"),
  tag("t-cl1", "CLAUDE HAIKU 5.5, ROUND 1", "claude", "cl1", "cChamp1"),
  stamp("g-out", "OUT", W(13, "boise") + 2, B("gCut"), 150, PY, PX),
  stamp("g-ch", "GEORGIA", W(17, "georgia"), B("gChamp"), 110, 18),
  stamp("k-last", "DEAD LAST", W(18, "dead"), B("kLast"), 140),
  pill("k-ch", "3 OF 3", "champion: Georgia", W(22, "3"), B("kChamp1")),
  stamp("m-chalky", "\"CHALKY\"", W(23, "chalky"), B("gem1"), 140),
  pill("m-mia", "LOSSES: 2", "Notre Dame, Wake Forest", W(25, "only"), B("mMia"), 76),
  pill("m-boise", "3 OF 3", "Boise State in", W(26, "3"), B("mBoise1")),
  pill("m-ch", "3 OF 3", "champion: Georgia", Wn(26, "3", 2), B("mChamp1")),
  stamp("c-cut", "CUT OFF", W(27, "stopped"), B("cl1"), 130),
  pill("c-utah", "13-0", "Big 12 champion", W(28, "13-0"), B("cWhy1")),
  stamp("c-ch", "UTAH", W(29, "utah"), B("cChamp1"), 110, 18),
  pill("a-zero", "0 OF 12", "Alabama in the playoff", W(30, "0"), B("t1Ala")),
  pill("t1-ch", "9 OF 11", "champion: Georgia", W(32, "9"), B("t1Champ")),
  stamp("r2", "ROUND 2", Af("r2") + 4, B("r2"), 150, 18),
  pill("u-12", "12 OF 12", "Utah 1, Georgia 2", W(39, "12"), B("utah1")),
  pill("u-only", "13-0", "the only unbeaten team", W(40, "unbeaten"), B("uOnly")),
  // round 2
  tag("t-cl2a", "CLAUDE HAIKU 5.5, ROUND 2", "claude", "cWhy2", "cWhy2"),
  tag("t-grok2a", "GROK 4.7, ROUND 2", "grok", "kInd3", "kHard"),
  tag("t-cl2", "CLAUDE HAIKU 5.5, ROUND 2", "claude", "cl2", "cChamp2"),
  tag("t-gpt2", "GPT-6.1 TERRA, ROUND 2", "gpt", "gpt2", "pUtah"),
  tag("t-gem2", "GEMINI 4 HYDROGEN, ROUND 2", "gemini", "gem2", "mChamp2"),
  tag("t-grok2", "GROK 4.7, ROUND 2", "grok", "grok2", "kCh"),
  pill("c-utsa", "11-2", "American champion", W(44, "american"), B("cUtsa")),
  pill("c-ore", "8-4", "Claude's 12 seed", W(45, "8"), B("cOre84")),
  stamp("c-out", "OUT", W(45, "byu") + 2, B("cOut"), 150, PY, PX),
  stamp("c-ch2", "UTAH", W(46, "utah"), B("cChamp2"), 110, 18),
  stamp("p-out", "OUT", W(48, "iowa") + 2, B("pIowa"), 150, PY, PX),
  stamp("p-ch", "UTAH", W(49, "utah"), B("pUtah"), 110, 18),
  pill("m-nm", "11-2", "Gemini's 12 seed", W(50, "mexico"), B("mNM")),
  pill("m-ch2", "3 FOR 3", "champion: Georgia", W(52, "3"), B("mChamp2")),
  pill("k-lib", "LOST 17-20", "title game", W(55, "lost"), B("kTitle"), 72),
  pill("c1-u", "12 OF 12", "Utah at 1, no rankings", W(60, "12"), B("c1b")),
  pill("c2-i", "SEEDS 3 TO 7", "all 12, no rankings", W(61, "seeds"), B("c2b"), 70),
  pill("c3-t", "LEFT OUT ONCE", "Grok, try 1", W(62, "left"), B("c3b"), 66),
  pill("c4-n", "7 OF 12", "New Mexico, no rankings", W(63, "7"), B("c4b")),
  { ...pill("c7-s", "6 - 6", "champions, no rankings", W(66, "utah"), B("c7b"), 96), y: 18 },
  pill("c8-g", "6 OF 6", "champion: Georgia", W(67, "6"), B("c8b")),
] as Item[]).filter((i) => i.f1 > i.f0)
  // every label fits the frame with a margin, at its largest pop-in size
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 1300 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1500 / i.text.length) : i.size }));
/** caption words that a label says at the same moment in the same place are left out of the captions: [first frame, end frame) */
export const CAPTION_MUTE: [number, number][] = [];
void expo; void t;
