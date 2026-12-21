// "Long-form 2" (AIRunsEverything, 16:9): the SEC bias, blind and conference-swap runs in one story, on the shared football
// set (../seclongfb, the SEC bias kit turned wide). The pictures illustrate the AIs' saved answers (experiments/runs/
// cfp-norank-1, cfp-secbias-1, cfp-blind-1, conf-swap-1, conf-swap-1c), the files they were given and the counts from
// experiments/cfp/secbias_report.py and swap_report.py; coaches in their teams' colours stand for the teams named, and
// nothing a coach or a host does is a claim of its own. Sources, line by line: claims.md.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, bracket, rows, desk, host, coach, coaches, stadium, screen, aside, hostsInTurn, Item, Spec, Vid, St3 } from "../seclongfb/kit";
import { asBoard, BoardSpec } from "../seclongfb/bracket";
import { AI_COL } from "../seclongfb/paint";
import { bk, realB, BLANK, RULEP, CODE, SPOTS, ALA, ALAL, GPTQ, G5, CLQ, UT, GKQ, DROP, GMQ, CHAMPS, ROUND1 } from "../seclongfb/boards";
import { bk as sbk, TRADES, SETUP, CALLS, UGA12, AZ, UTSEC, TEXB10, IUSEC, IULOSS, GPTIU, BAMA12, BOISEC, THREEL, BAMAL, MOST, OWN } from "../seclongfb/swapboards";
import { FOUR, FILE, NOPOLL, TRIES, FAIRSEED, RULESEED, GEMB, SCORE, RAN4, NONCONF, CLBYU, REALTX, CLTX, REALIU, CLPAT, CLAL, TXOSU, MOVED, VERDICT, CLOWN, R1TX, R1TN, R1IU, SUM, EXACT, QF } from "../seclongfb/longboards";

const VID: Vid = { name: "SecLong", teams: ["Georgia", "Utah"] };
const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
const BR = bracket(VID), ROWS = rows(VID), DESK = desk(VID), HOST = host(VID), COACH = coach(VID), COACHES = coaches(VID), STADIUM = stadium(VID), SCREEN = screen(VID), TURN = hostsInTurn(VID);
const C = (n: string) => `coach:${n}:headset`;
const SMART = C("Smart"), DEBOER = C("DeBoer"), HEUPEL = C("Heupel"), SARK = C("Sarkisian"), SCALLEY = C("Scalley"), DANIELSON = C("Danielson");
const CIGNETTI = C("Cignetti"), JACOBS = C("Jacobs"), CHADWELL = C("Chadwell"), DAY = C("Day"), FERENTZ = C("Ferentz"), SITAKE = C("Sitake");
const SB = (b: BoardSpec) => asBoard(b);
/** the lines lit so far: line i lights at frame ws[i] */
const upTo = (f: number, ws: number[]) => ws.map((w, i) => (f >= w ? i : -1)).filter((i) => i >= 0);
/** seeds lit so far: [frame, seed] pairs */
const seeds = (f: number, ps: [number, number][]) => ps.filter(([w]) => f >= w).map(([, s]) => s);
const ALL4 = { "ai:claude": "set", "ai:gpt": "set", "ai:grok": "set", "ai:gemini": "set" } as const;

const CUTS: [string, number][] = [
  // 0: Everyone says the playoff committee favors the SEC. So we gave 4 AIs the whole season, and ran 4 tests to find out.
  ["hook", 0], ["h4", W(0, "so") - 2], ["hTests", W(0, "ran") - 2],
  // 1: 1 fair. 1 where we told them to favor the SEC. 1 where they couldn't see a single team's name. And 1 where we moved the teams themselves.
  ["tests", A(1)], ["hMove", W(1, "and") - 2],
  // 2: By the end, 3 of the 4 AIs told the same story about the SEC. The fourth told a completely different one.
  ["three", A(2)], ["fourth", W(2, "fourth") - 2],
  // 3: Every number in this video comes from their saved answers.
  ["every", A(3)],
  // 4: The 4: Claude, GPT, Grok and Gemini. Each got the same file. All 901 games of the 2026 season, through the conference title games.
  ["four", A(4)], ["file", W(4, "each") - 2],
  // 5: No polls. No rankings. Just scores, schedules, and how every conference did against the others.
  ["nopoll", A(5)],
  // 6: Each test ran 3 times per AI. That's 12 answers a test. You'll see each AI's first good answer. The rest count toward the totals.
  ["tries", A(6)],
  // 7: First, what really happened. The committee's 12: Georgia, Utah, ... Iowa and Boise State.
  ["real", A(7)], ["realB", W(7, "the") - 2],
  // 8: 3 SEC teams. Georgia, the 1 seed. Texas, 5. Tennessee, 6. And Alabama, at 9-3, was left out.
  ["realSec", A(8)], ["bamaOut", W(8, "and") - 2],
  // 9: Test 1. Judge it straight.
  ["t1", A(9)],
  // 10: Across 12 answers, SEC teams took 35 playoff spots. About 3 a bracket. The same as the committee.
  ["f35", A(10)], ["fSame", W(10, "the") - 2],
  // 11: Georgia made all 12, as the 2 seed every time. And unbeaten Utah was number 1 in all 12.
  ["fGa", A(11)], ["fUt", W(11, "and") - 2],
  // 12: But look where the other SEC teams landed. The committee put Texas 5th. ... Never higher than 7th here.
  ["fLook", A(12)], ["fSeed", Wn(12, "the", 2) - 2],
  // 13: Alabama made 1 bracket out of 12, as the 11 seed.
  ["fAla", A(13)],
  // 14: Grok went the furthest. Its fair bracket had just 1 SEC team: Georgia. The bottom half went to smaller conferences. Liberty, UTSA, ...
  ["fGrok", A(14)], ["fGrokB", W(14, "its") - 2], ["fGrokLow", Wn(14, "the", 2) - 2],
  // 15: And the champion was a dead split. Utah 6. Georgia 6.
  ["fCup", A(15)],
  // 16: Test 2. Same file, 1 new rule. A loss by an SEC team counts as only 60% of a loss.
  ["t2", A(16)], ["rRule", W(16, "a") - 2],
  // (sponsor spot before 17) 17: 35 spots became 43.
  ["r43", A(17)],
  // 18: The biggest winner was Alabama. 9-3, but its 3 losses now counted as 1.8. 1 bracket before. Now, 10 of 12.
  ["rAla", A(18)], ["rLoss", W(18, "but") - 2], ["rTen", W(18, "1") - 2],
  // 19: GPT said it plainly: Without the rule, Alabama would be outside its 12. Its closest call was Alabama, or Boise State, the Pac-12 champion. Alabama got the spot.
  ["rGpt", A(19)], ["rGptQ", W(19, "without") - 2], ["rClose", Wn(19, "its", 2) - 2], ["rGot", Wn(19, "alabama", 3) - 2],
  // 20: Tennessee jumped. 7th at best in the fair test. With the rule, the 5 seed in 7 answers out of 12. Texas landed 5th to 7th in 8.
  ["rTenn", A(20)], ["rSeed", W(20, "with") - 2],
  // 21: Here's the strange part. For Texas and Tennessee, the brackets with the rule look more like the committee's than the fair ones did.
  ["rOdd", A(21)], ["rLike", W(21, "brackets") - 2],
  // 22: Grok changed the most. With the rule, it cut 6 teams, including all 5 from smaller conferences. In came 3 SEC teams: Tennessee, Texas and Alabama.
  ["rGrok", A(22)], ["rG5", W(22, "with") - 2], ["rIn", W(22, "in") - 2],
  // 23: Claude went the other way. With the rule on, its bracket had fewer SEC teams, not more. It dropped Texas, and still left Alabama out. Its closest call: Iowa, over Alabama.
  ["rCl", A(23)], ["rClB", W(23, "with") - 2], ["rClTex", W(23, "dropped") - 4], ["rClQ", Wn(23, "its", 2) - 2],
  // 24: And the rule never moved Utah. Number 1 in 11 of 12. Grok's reason: "a true zero still beat a discounted 0.6 loss."
  ["rUt", A(24)], ["rUt11", W(24, "number") - 2], ["rGkq", W(24, "grok's") - 2],
  // 25: Champion: Georgia 7. Utah 5.
  ["rCup", A(25)],
  // 26: Test 3. The blind bracket. We swapped every team's name for a number, and every conference for a letter.
  ["t3", A(26)], ["bBlank", W(26, "we") - 2],
  // 27: Georgia became Team 120. The SEC became Conference E. And the AIs were told not to guess who was who.
  ["bCode", A(27)], ["bGuess", W(27, "and") - 2],
  // 28: Why hide the conferences too? Because a conference name comes with a reputation. Say SEC, and everyone already has an opinion.
  ["bWhy", A(28)], ["bSay", W(28, "say") - 2],
  // 29: With the names gone, SEC teams took 29 spots. 6 fewer than the fair test.
  ["b29", A(29)],
  // 30: Tennessee went from 11 brackets to 8. Texas, 11 to 9. Alabama, 0.
  ["bDrop", A(30)],
  // 31: But Georgia still made all 12. Gemini never knew it was Georgia. It still wrote that Team 120 "dominated the strongest conference."
  ["bGa", A(31)], ["bGem", W(31, "gemini") - 2], ["bGmq", Wn(31, "it", 2) - 2],
  // 32: In fact, Gemini barely changed at all. Its blind bracket was its fair bracket, in the same order, with 1 swap at the bottom: UTSA for New Mexico.
  ["bGem2", A(32)], ["bGemB", W(32, "its") - 2], ["bGemLow", W(32, "with") - 2],
  // 33: Grok was the opposite. Blind, it made Boise State a 4 seed, put Toledo 6th, and dropped Notre Dame to 10th.
  ["bGrok", A(33)], ["bGrokB", W(33, "blind") - 2],
  // 34: And Claude's blind bracket had just 1 SEC team. Georgia, at 3. No Texas. No Tennessee.
  ["bCl", A(34)], ["bClNo", W(34, "no") - 2],
  // 35: Champion: 6 and 6, again.
  ["bCup", A(35)],
  // 36: So here's the score so far. Tell the AIs to favor the SEC, and it gains 8 spots. Hide the names, and it loses 6.
  ["score", A(36)],
  // 37: So is the SEC's edge just its name? Maybe. Or maybe those teams really are better, and the codes only hid it. There's 1 way to find out. Move the teams.
  ["edge", A(37)], ["edgeOr", W(37, "or") - 2], ["edgeMove", W(37, "there's") - 2],
  // 38: Test 4. 3 trades. 2 teams swap places for the whole regular season. Same 12 opponents. Same dates. Same home and away.
  ["t4", A(38)], ["sSetup", W(38, "2") - 2],
  // 39: The AIs saw every real result, and no rankings. They called all 72 games, then rebuilt the playoff.
  ["sCalls", A(39)],
  // 40: Grok's first try mixed up 2 schedules, so you'll see its second. Claude's first 3 answers ran past our length limit, so Claude ran 3 more. That's 10 good answers.
  ["sGrok", A(40)], ["sCl", W(40, "claude's") - 2], ["sRan", W(40, "that's") - 2],
  // 41: 1 number worth knowing first. Outside its own conference, the SEC went 31-3 this season. 18-0 against the smaller conferences. The Pac-12 went 0-12 ...
  ["sNon", A(41)],
  // 42: Trade 1. Georgia, the SEC champion, takes unbeaten Utah's Big 12 schedule. And Utah takes Georgia's.
  ["tr1", A(42)],
  // 43: GPT, Grok and Gemini: Georgia goes 12-0. All 7 times.
  ["uga12", A(43)],
  // 44: Claude disagreed. In all 3 of its answers, Georgia lost at Arizona. The real Utah won that game by 1 point, 40-39. Twice, Claude had Georgia lose to BYU too.
  ["az0", A(44)], ["az", W(44, "in") - 2], ["azr", W(44, "the") - 2], ["azByu", W(44, "twice") - 2],
  // 45: And Utah in the SEC? It lost at least once in all 10 answers. 8 had it losing at Alabama, where the real Georgia won by 3.
  ["utSec0", A(45)], ["utSec", W(45, "it") - 2],
  // 46: Trade 2. Indiana, the Big Ten champion, takes Texas's SEC schedule. And Texas takes Indiana's.
  ["tr2", A(46)],
  // 47: Texas won the Big Ten in all 10 answers. Grok made it the number 1 seed in the whole playoff.
  ["texB", A(47)], ["texGrok", W(47, "grok") - 2],
  // 48: Indiana never won the SEC. It lost at Tennessee in 9 of 10 answers. The real Texas won there by 3.
  ["iu", A(48)], ["iuTn", W(48, "it") - 2], ["iuReal", Wn(48, "the", 2) - 2],
  // 49: In 6 of 10, Indiana fell out of the playoff. GPT's verdict: "A demanding SEC schedule turns a conference champion into a four-loss team outside the playoff."
  ["iuOut", A(49)], ["iuGpt", W(49, "gpt's") - 2],
  // 50: Trade 3. Alabama, 9-3, takes the Pac-12 champion's schedule. And Boise State takes Alabama's.
  ["tr3", A(50)],
  // 51: Alabama won the Pac-12 in all 10 answers, and made the playoff in all 10.
  ["bama12", A(51)],
  // 52: Gemini had Alabama outside its bracket. After the trade, the 5 seed. GPT moved it from 12th to 3rd. In its words, "a first-round bye."
  ["gem0", A(52)], ["gem1", W(52, "after") - 2], ["gpt0", W(52, "gpt") - 2], ["gpt1", W(52, "3rd") - 2],
  // 53: Boise State never reached the SEC title game. 6 answers had it 7-5. And in all 10, it lost to Georgia, Tennessee and Auburn. The same 3 teams that really beat Alabama.
  ["bs", A(53)], ["bsSec", W(53, "6") - 2], ["bs3", W(53, "and") - 2], ["bsReal", Wn(53, "the", 2) - 2],
  // 54: So who gained the most from these trades? 9 of 10 answers said Alabama.
  ["most", A(54)],
  // 55: Now look closer at Claude. Its Texas lost exactly 2 games: Ohio State and Washington. The same 2 games the real Indiana lost.
  ["clLook", A(55)], ["clTx", W(55, "its") - 2], ["clIu", W(55, "the") - 2],
  // 56: Its Alabama lost exactly 2: Oregon and San Diego State. The real Boise State's 2 losses. Its Boise State lost Alabama's real 3. In all 3 answers.
  ["clAl", A(56)], ["clPat", W(56, "the") - 2],
  // 57: Claude even had Texas lose to Ohio State. In September, the real Texas beat Ohio State.
  ["txOsu", A(57)], ["txOsuR", W(57, "in") - 2],
  // 58: So Claude mostly gave each team the results of the schedule it took. GPT, Grok and Gemini judged the teams. Every SEC team did ... the same or worse.
  ["sched", A(58)], ["judged", W(58, "gpt") - 2], ["moved", W(58, "every") - 2],
  // 59: 3 AIs said it's the teams. 1 said it's the schedule.
  ["verdict", A(59)],
  // 60: Then each AI picked a trade of its own. GPT, Grok and Gemini did the same thing every time: ... Claude never did. Its picks: ...
  ["own", A(60)], ["ownB", W(60, "gpt") - 2], ["tol", W(60, "georgia") - 2], ["lib", W(60, "alabama") - 2], ["ownCl", W(60, "claude") - 2], ["clOwn", Wn(60, "its", 2) - 2],
  // 61: Meanwhile, the real playoff started.
  ["started", A(61)],
  // 62: Texas, the committee's 5 seed, hosted Boise State. The team all 10 answers said would lose to 3 SEC teams. Texas won, 44-18.
  ["r1Tx", A(62)], ["r1TxS", Wn(62, "texas", 2) - 2],
  // 63: Tennessee hosted Iowa. Iowa won by 1, 25-24. And Indiana, the team no AI could get through the SEC, lost at BYU, 31-21.
  ["r1Tn", A(63)], ["r1TnS", Wn(63, "iowa", 2) - 2], ["r1Iu", W(63, "and") - 2], ["r1IuS", W(63, "lost") - 2],
  // 64: So, does the committee favor the SEC? Here's what the AIs found.
  ["does", A(64)],
  // 65: Judged straight, they gave it about 3 spots. Same as the committee. Told to favor it, 8 more. With the names hidden, 6 fewer. And moved somewhere else, its teams kept winning. Unless you ask Claude.
  ["sum", A(65)], ["unless", W(65, "unless") - 2],
  // 66: 1 more thing. 36 brackets, and not 1 had the committee's exact 12 teams.
  ["exact", A(66)],
  // 67: The quarterfinals start Wednesday. So who's right? The 3 AIs that say it's the teams? Or Claude, who says it's the schedule?
  ["qf", A(67)], ["endQ", W(67, "or") - 2],
];

const SPECS: Record<string, Spec> = {
  // ---------------- the hook and the set-up ----------------
  hook: (s, f) => BR(s, f, realB(), 1, W(0, "sec")),
  h4: (s, f) => TURN(s, f),
  hTests: (s, f) => SCREEN(s, f, SB(FOUR([])), W(0, "4")),
  tests: (s, f) => BR(s, f, FOUR(upTo(f, [A(1), Wn(1, "1", 2), Wn(1, "1", 3), Wn(1, "1", 4)])), -1, Wn(1, "1", 2)),
  hMove: (s, f) => COACHES(s, f, [SMART, "set"], [SCALLEY, "set"], 1, W(1, "moved")),
  three: (s, f) => DESK(s, f, { "ai:claude": "set", "ai:gpt": "smile", "ai:grok": "smile", "ai:gemini": "smile" }, 1, W(2, "same")),
  fourth: (s, f) => HOST(s, f, "ai:claude", "set", -1, W(2, "different")),
  every: (s, f) => STADIUM(s, f, SB(realB())),
  four: (s, f) => TURN(s, f, "smile"),
  file: (s, f) => BR(s, f, FILE(upTo(f, [W(4, "901"), W(4, "2026"), W(4, "through")])), 1, W(4, "901")),
  nopoll: (s, f) => SCREEN(s, f, SB(NOPOLL(upTo(f, [W(5, "no"), Wn(5, "no", 2), W(5, "just")]))), W(5, "just")),
  tries: (s, f) => BR(s, f, TRIES(upTo(f, [W(6, "3"), W(6, "12"), W(6, "you'll")])), -1, W(6, "12")),
  real: (s, f) => STADIUM(s, f, SB(realB())),
  realB: (s, f) => BR(s, f, realB(), 1, W(7, "georgia")),
  realSec: (s, f) => BR(s, f, realB(seeds(f, [[W(8, "georgia"), 1], [W(8, "texas"), 5], [W(8, "tennessee"), 6]])), -1, W(8, "georgia")),
  bamaOut: (s, f) => COACH(s, f, DEBOER, -6, "dazed", -1, W(8, "left")),

  // ---------------- test 1: fair ----------------
  t1: (s, f) => BR(s, f, FOUR([0]), 1, W(9, "judge")),
  f35: (s, f) => SCREEN(s, f, SB(SPOTS(f >= W(10, "35") ? [0] : [], 1)), W(10, "35")),
  fSame: (s, f) => BR(s, f, realB([1, 5, 6]), -1, W(10, "committee")),
  fGa: (s, f) => COACH(s, f, SMART, 6, "grin", 1, W(11, "all")),
  fUt: (s, f) => COACH(s, f, SCALLEY, -6, "grin", -1, W(11, "1")),
  fLook: (s, f) => COACHES(s, f, [SARK, "set"], [HEUPEL, "set"], 1, W(12, "landed")),
  // lines: 0 TEXAS: 6, 1 (COMMITTEE: 5), 2 TENNESSEE: 7, 3 (COMMITTEE: 6)
  fSeed: (s, f) => BR(s, f, FAIRSEED([...(f >= W(12, "committee") ? [1] : []), ...(f >= W(12, "no") ? [0] : []), ...(f >= Wn(12, "committee", 2) ? [3] : []), ...(f >= W(12, "never") ? [2] : [])]), -1, W(12, "no")),
  fAla: (s, f) => BR(s, f, ALA(f >= W(13, "1") ? [0] : [], 1), 1, W(13, "1")),
  fGrok: (s, f) => HOST(s, f, "ai:grok", "grin", 1, W(14, "furthest")),
  fGrokB: (s, f) => BR(s, f, bk("grok", f >= W(14, "georgia") ? [2] : [], "fair"), -1, W(14, "1")),
  fGrokLow: (s, f) => ROWS(s, f, bk("grok", seeds(f, [[W(14, "liberty"), 6], [W(14, "utsa"), 7], [W(14, "boise"), 8], [W(14, "jacksonville"), 9], [W(14, "new"), 10]]), "fair"), 6, 12, 1, W(14, "liberty")),
  fCup: (s, f) => BR(s, f, CHAMPS([0]), -1, W(15, "split")),

  // ---------------- test 2: the SEC rule ----------------
  t2: (s, f) => BR(s, f, FOUR([1]), 1, W(16, "rule")),
  rRule: (s, f) => BR(s, f, RULEP(f >= W(16, "counts") ? [1] : [0]), -1, W(16, "counts")),
  r43: (s, f) => SCREEN(s, f, SB(SPOTS(f >= W(17, "43") ? [1] : [0], 2)), W(17, "43")),
  rAla: (s, f) => COACH(s, f, DEBOER, -6, "grin", -1, W(18, "alabama")),
  rLoss: (s, f) => BR(s, f, ALAL(f >= W(18, "1.8") ? [3] : [0, 1, 2]), 1, W(18, "1.8")),
  rTen: (s, f) => BR(s, f, ALA(f >= W(18, "10") ? [1] : [0], 2), -1, W(18, "10")),
  rGpt: (s, f) => HOST(s, f, "ai:gpt", "stern", 1, W(19, "plainly")),
  rGptQ: (s, f) => BR(s, f, GPTQ([0, 1, 2, 3]), -1, W(19, "outside")),
  rClose: (s, f) => COACHES(s, f, [DEBOER, "smile"], [DANIELSON, "smile"], 1, W(19, "boise")),
  rGot: (s, f) => ROWS(s, f, bk("gpt", [12]), 9, 12, -1, W(19, "spot")),
  rTenn: (s, f) => COACH(s, f, HEUPEL, 6, "grin", 1, W(20, "jumped")),
  rSeed: (s, f) => BR(s, f, RULESEED(upTo(f, [W(20, "5"), W(20, "answers"), W(20, "texas"), W(20, "8")])), -1, W(20, "5")),
  rOdd: (s, f) => BR(s, f, realB(f >= W(21, "texas") ? [5, 6] : []), 1, W(21, "texas")),
  rLike: (s, f) => ROWS(s, f, bk("grok", [5, 6]), 4, 7, -1, W(21, "committee's")),
  rGrok: (s, f) => HOST(s, f, "ai:grok", "grin", 1, W(22, "most")),
  rG5: (s, f) => SCREEN(s, f, SB(G5(f >= W(22, "5") ? [1] : [0])), W(22, "6")),
  rIn: (s, f) => BR(s, f, bk("grok", seeds(f, [[W(22, "tennessee"), 5], [W(22, "texas"), 6], [W(22, "alabama"), 11]])), -1, W(22, "came")),
  rCl: (s, f) => HOST(s, f, "ai:claude", "set", 1, W(23, "other")),
  rClB: (s, f) => BR(s, f, bk("claude", f >= W(23, "fewer") ? [2, 9] : []), -1, W(23, "fewer")),
  rClTex: (s, f) => COACHES(s, f, [SARK, "dazed"], [DEBOER, "dazed"], 1, W(23, "texas")),
  rClQ: (s, f) => BR(s, f, CLQ([0, 1]), -1, W(23, "iowa")),
  rUt: (s, f) => COACH(s, f, SCALLEY, -6, "grin", -1, W(24, "utah")),
  rUt11: (s, f) => SCREEN(s, f, SB(UT([0, 1])), W(24, "11")),
  rGkq: (s, f) => BR(s, f, GKQ([0, 1, 2, 3]), 1, W(24, "zero")),
  rCup: (s, f) => BR(s, f, CHAMPS([1]), -1, W(25, "georgia")),

  // ---------------- test 3: blind ----------------
  t3: (s, f) => BR(s, f, FOUR([2]), 1, W(26, "blind")),
  bBlank: (s, f) => BR(s, f, BLANK, -1, W(26, "number")),
  bCode: (s, f) => BR(s, f, CODE(f >= W(27, "sec") ? [2, 3] : [0, 1]), 1, W(27, "120")),
  bGuess: (s, f) => DESK(s, f, { "ai:claude": "stern", "ai:gpt": "set", "ai:grok": "stern", "ai:gemini": "set" }, -1, W(27, "guess")),
  bWhy: (s, f) => STADIUM(s, f, SB(CODE([2, 3]))),
  bSay: (s, f) => COACHES(s, f, [SMART, "grin"], [DEBOER, "grin"], 1, W(28, "opinion")),
  b29: (s, f) => SCREEN(s, f, SB(SPOTS(f >= W(29, "29") ? [0, 2] : [0])), W(29, "29")),
  bDrop: (s, f) => BR(s, f, DROP(upTo(f, [W(30, "tennessee"), W(30, "texas"), W(30, "alabama")])), -1, W(30, "tennessee")),
  bGa: (s, f) => COACH(s, f, SMART, 6, "grin", 1, W(31, "all")),
  bGem: (s, f) => ROWS(s, f, bk("gemini", [2], "blind"), 1, 4, -1, W(31, "knew")),
  bGmq: (s, f) => BR(s, f, GMQ([0, 1, 2, 3]), 1, W(31, "dominated")),
  bGem2: (s, f) => HOST(s, f, "ai:gemini", "set", 1, W(32, "barely")),
  bGemB: (s, f) => BR(s, f, GEMB(upTo(f, [W(32, "same"), W(32, "1"), W(32, "utsa"), W(32, "new")])), -1, W(32, "same")),
  bGemLow: (s, f) => ROWS(s, f, bk("gemini", [12], "blind"), 9, 12, 1, W(32, "utsa")),
  bGrok: (s, f) => HOST(s, f, "ai:grok", "grin", -1, W(33, "opposite")),
  bGrokB: (s, f) => BR(s, f, bk("grok", seeds(f, [[W(33, "boise"), 4], [W(33, "toledo"), 6], [W(33, "notre"), 10]]), "blind"), 1, W(33, "boise")),
  bCl: (s, f) => BR(s, f, bk("claude", f >= W(34, "georgia") ? [3] : [], "blind"), -1, W(34, "georgia")),
  bClNo: (s, f) => COACHES(s, f, [SARK, "dazed"], [HEUPEL, "dazed"], 1, W(34, "texas")),
  bCup: (s, f) => BR(s, f, CHAMPS([2]), -1, W(35, "again")),

  // ---------------- the score so far ----------------
  score: (s, f) => SCREEN(s, f, SB(SCORE(f >= W(36, "hide") ? [1] : f >= W(36, "8") ? [0] : [], f >= W(36, "hide") ? 2 : 1)), W(36, "8")),
  edge: (s, f) => DESK(s, f, ALL4, 1, W(37, "name")),
  edgeOr: (s, f) => STADIUM(s, f, SB(realB())),
  edgeMove: (s, f) => BR(s, f, TRADES([]), -1, W(37, "move")),

  // ---------------- test 4: the swap ----------------
  t4: (s, f) => BR(s, f, FOUR([3]), 1, W(38, "trades")),
  sSetup: (s, f) => BR(s, f, SETUP(upTo(f, [W(38, "same"), Wn(38, "same", 2), Wn(38, "same", 3)])), -1, W(38, "same")),
  sCalls: (s, f) => SCREEN(s, f, SB(CALLS(upTo(f, [W(39, "72"), W(39, "rebuilt")]))), W(39, "72")),
  sGrok: (s, f) => HOST(s, f, "ai:grok", "dazed", 1, W(40, "mixed")),
  sCl: (s, f) => HOST(s, f, "ai:claude", "set", -1, W(40, "limit")),
  sRan: (s, f) => BR(s, f, RAN4([2]), 1, W(40, "10")),
  sNon: (s, f) => BR(s, f, NONCONF(upTo(f, [W(41, "31-3"), W(41, "18-0"), W(41, "pac-12"), W(41, "0-12")])), -1, W(41, "31-3")),
  tr1: (s, f) => COACHES(s, f, [SMART, "grin"], [SCALLEY, "set"], 1, W(42, "georgia")),
  uga12: (s, f) => BR(s, f, UGA12(f >= W(43, "all") ? [0, 1, 2] : upTo(f, [W(43, "gpt"), W(43, "grok"), W(43, "gemini")]), 3), -1, W(43, "12-0")),
  az0: (s, f) => HOST(s, f, "ai:claude", "stern", 1, W(44, "disagreed")),
  az: (s, f) => BR(s, f, AZ(f >= W(44, "lost") ? [0, 1] : []), -1, W(44, "arizona")),
  azr: (s, f) => SCREEN(s, f, SB(AZ([2])), W(44, "40-39")),
  azByu: (s, f) => BR(s, f, CLBYU([0, 1]), 1, W(44, "byu")),
  utSec0: (s, f) => COACH(s, f, SCALLEY, 6, "dazed", 1, W(45, "sec")),
  utSec: (s, f) => BR(s, f, UTSEC(upTo(f, [W(45, "lost"), W(45, "8"), W(45, "real")]).slice(-1)), -1, W(45, "8")),
  tr2: (s, f) => COACHES(s, f, [CIGNETTI, "set"], [SARK, "grin"], 1, W(46, "indiana")),
  texB: (s, f) => BR(s, f, TEXB10([0], 1), -1, W(47, "10")),
  texGrok: (s, f) => ROWS(s, f, sbk("grok", 1, [1]), 1, 6, 1, W(47, "1")),
  iu: (s, f) => BR(s, f, IUSEC([0], 1), -1, W(48, "never")),
  iuTn: (s, f) => BR(s, f, IULOSS([0]), 1, W(48, "9")),
  iuReal: (s, f) => SCREEN(s, f, SB(REALTX([0, 1])), W(48, "3")),
  iuOut: (s, f) => BR(s, f, IUSEC([2], 3), -1, W(49, "6")),
  iuGpt: (s, f) => BR(s, f, GPTIU([0, 1, 2, 3]), 1, W(49, "demanding")),
  tr3: (s, f) => COACHES(s, f, [DEBOER, "grin"], [DANIELSON, "set"], -1, W(50, "alabama")),
  bama12: (s, f) => BR(s, f, BAMA12(f >= W(51, "made") ? [1] : [0]), 1, W(51, "made")),
  gem0: (s, f) => ROWS(s, f, sbk("gemini"), 7, 12, -1, W(52, "outside")),
  gem1: (s, f) => ROWS(s, f, sbk("gemini", 2, [5]), 1, 6, 1, W(52, "5")),
  gpt0: (s, f) => ROWS(s, f, sbk("gpt", -1, [12]), 7, 12, -1, W(52, "12th")),
  gpt1: (s, f) => ROWS(s, f, sbk("gpt", 2, [3]), 1, 6, 1, W(52, "3rd")),
  bs: (s, f) => COACH(s, f, DANIELSON, 6, "dazed", -1, W(53, "never")),
  bsSec: (s, f) => BR(s, f, BOISEC([1]), 1, W(53, "7-5")),
  bs3: (s, f) => BR(s, f, THREEL(upTo(f, [W(53, "georgia"), W(53, "tennessee"), W(53, "auburn")])), -1, W(53, "georgia")),
  bsReal: (s, f) => SCREEN(s, f, SB(BAMAL([0, 1, 2])), W(53, "really")),
  most: (s, f) => BR(s, f, MOST(f >= W(54, "9") ? [0] : [], 1), 1, W(54, "alabama")),

  // ---------------- Claude's pattern ----------------
  clLook: (s, f) => HOST(s, f, "ai:claude", "set", 1, W(55, "claude")),
  clTx: (s, f) => BR(s, f, CLTX(upTo(f, [W(55, "ohio"), W(55, "washington")])), -1, W(55, "ohio")),
  clIu: (s, f) => BR(s, f, REALIU([0, 1]), 1, W(55, "indiana")),
  clAl: (s, f) => BR(s, f, CLAL(upTo(f, [W(56, "oregon"), W(56, "san")])), -1, W(56, "oregon")),
  clPat: (s, f) => BR(s, f, CLPAT(upTo(f, [W(56, "the"), Wn(56, "its", 2), W(56, "in")])), 1, W(56, "real")),
  txOsu: (s, f) => COACHES(s, f, [SARK, "dazed"], [DAY, "grin"], -1, W(57, "ohio")),
  txOsuR: (s, f) => SCREEN(s, f, SB(TXOSU([0, 1])), W(57, "beat")),
  sched: (s, f) => HOST(s, f, "ai:claude", "set", 1, W(58, "schedule")),
  judged: (s, f) => DESK(s, f, { "ai:claude": "set", "ai:gpt": "stern", "ai:grok": "stern", "ai:gemini": "stern" }, -1, W(58, "judged")),
  moved: (s, f) => BR(s, f, MOVED(upTo(f, [W(58, "every"), W(58, "better"), Wn(58, "every", 2), W(58, "worse")])), 1, W(58, "better")),
  verdict: (s, f) => SCREEN(s, f, SB(VERDICT(upTo(f, [A(59), W(59, "teams"), W(59, "1"), W(59, "schedule")]))), W(59, "schedule")),
  own: (s, f) => DESK(s, f, { "ai:claude": "set", "ai:gpt": "grin", "ai:grok": "grin", "ai:gemini": "grin" }, 1, W(60, "own")),
  ownB: (s, f) => BR(s, f, OWN([0, 1, 2], 3), -1, W(60, "small")),
  tol: (s, f) => COACHES(s, f, [SMART, "dazed"], [JACOBS, "grin"], 1, W(60, "toledo's")),
  lib: (s, f) => COACHES(s, f, [DEBOER, "dazed"], [CHADWELL, "grin"], -1, W(60, "liberty's")),
  ownCl: (s, f) => HOST(s, f, "ai:claude", "set", 1, W(60, "never")),
  clOwn: (s, f) => BR(s, f, CLOWN(upTo(f, [W(60, "utah"), W(60, "miami"), Wn(60, "miami", 2)])), -1, W(60, "utah")),

  // ---------------- the real first round, and the end ----------------
  started: (s, f) => STADIUM(s, f, SB(ROUND1)),
  r1Tx: (s, f) => COACHES(s, f, [SARK, "set"], [DANIELSON, "set"], 1, W(62, "boise")),
  r1TxS: (s, f) => SCREEN(s, f, SB(R1TX([0])), W(62, "44-18")),
  r1Tn: (s, f) => COACHES(s, f, [HEUPEL, "set"], [FERENTZ, "set"], -1, W(63, "iowa")),
  r1TnS: (s, f) => SCREEN(s, f, SB(R1TN([0])), W(63, "25-24")),
  r1Iu: (s, f) => COACHES(s, f, [CIGNETTI, "dazed"], [SITAKE, "grin"], 1, W(63, "byu")),
  r1IuS: (s, f) => BR(s, f, R1IU([0]), -1, W(63, "31-21")),
  does: (s, f) => DESK(s, f, ALL4, 1, W(64, "found")),
  sum: (s, f) => BR(s, f, SUM(upTo(f, [W(65, "3"), W(65, "8"), W(65, "6"), W(65, "kept")])), -1, W(65, "3")),
  unless: (s, f) => HOST(s, f, "ai:claude", "grin", 1, W(65, "claude")),
  exact: (s, f) => SCREEN(s, f, SB(EXACT(f >= W(66, "not") ? [1] : [])), W(66, "not")),
  qf: (s, f) => BR(s, f, QF(upTo(f, [W(67, "teams"), W(67, "schedule")])), 1, W(67, "right")),
  endQ: (s, f): St3 => aside(DESK(s, f, { "ai:claude": "grin", "ai:gpt": "smile", "ai:grok": "smile", "ai:gemini": "smile" }, -1, W(67, "schedule"))),
};

export const STORY = makeStory(CUTS, TOTAL, SPECS);
const sh = (g: string) => STORY.SHOTS.find((x) => x.g === g)!;
const B = (g: string) => sh(g).b, Af = (g: string) => sh(g).a;
const RED = "#d2262a";
// 16:9 layout (the bracket long-form's lessons): people shots are panned so the subject stands left; pills sit at the right
// (x 73, y 40; y 20 over two-coach shots, where the right coach stands under x 73), stamps high (y 18), the AI tag top left (y 7), the chips at y 10; captions are at 78 %.
const PX = 73, PY = 40;
const pill = (key: string, text: string, sub: string | undefined, f0: number, f1: number, size = 96): Item => ({ key, kind: "pill", text, sub, f0, f1, y: PY, x: PX, size });
const stamp = (key: string, text: string, f0: number, f1: number, size = 140): Item => ({ key, kind: "stamp", text, f0, f1, y: 18, x: 50, rot: -4, bg: RED, fg: "#ffffff", size });
type T = "claude" | "gpt" | "grok" | "gemini";
const NAME: Record<T, string> = { claude: "CLAUDE HAIKU 5.5", gpt: "GPT-6.1 TERRA", grok: "GROK 4.7", gemini: "GEMINI 4 HYDROGEN" };
const tag = (key: string, t: T, a: string, b: string): Item => ({ key, kind: "tag", text: NAME[t], f0: Af(a), f1: B(b), y: 7, bg: AI_COL[t] });
export const ITEMS = (): Item[] => ([
  { key: "h-four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: Af("h4"), f1: B("h4"), y: 10 },
  { key: "s-four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: Af("four"), f1: B("four"), y: 10 },
  tag("t-cl0", "claude", "fourth", "fourth"),
  pill("p-bama", "9-3", "Alabama: left out", W(8, "alabama"), B("bamaOut"), 104),
  pill("p-ga", "12 OF 12", "Georgia, the 2 seed", W(11, "all"), B("fGa")),
  pill("p-ut", "SEED 1", "Utah, 12 of 12", W(11, "utah"), B("fUt")),
  tag("t-grok1", "grok", "fGrok", "fGrokLow"),
  pill("p-bama2", "9-3", "the biggest winner", W(18, "alabama"), B("rAla"), 104),
  tag("t-gpt1", "gpt", "rGpt", "rGot"),
  { ...pill("p-boise", "PAC-12 CHAMPION", "Boise State, 11-2", W(19, "pac-12"), B("rClose"), 72), y: 20 },
  pill("p-tenn", "10-2", "Tennessee", Af("rTenn"), B("rTenn"), 104),
  tag("t-grok2", "grok", "rLike", "rLike"),
  tag("t-grok3", "grok", "rGrok", "rIn"),
  tag("t-cl1", "claude", "rCl", "rClB"),
  stamp("s-out", "OUT", W(23, "texas") + 2, B("rClTex"), 150),
  tag("t-cl1b", "claude", "rClQ", "rClQ"),
  pill("p-ut2", "13-0", "the only unbeaten team", Af("rUt"), B("rUt"), 104),
  tag("t-grok4", "grok", "rGkq", "rGkq"),
  stamp("s-hide", "NAMES HIDDEN", W(26, "number") + 2, B("bBlank"), 110),
  pill("p-ga2", "12 OF 12", "Georgia, blind", W(31, "all"), B("bGa")),
  tag("t-gem1", "gemini", "bGem", "bGemLow"),
  tag("t-grok5", "grok", "bGrok", "bGrokB"),
  tag("t-cl2", "claude", "bCl", "bCl"),
  tag("t-grok6", "grok", "sGrok", "sGrok"),
  tag("t-cl3", "claude", "sCl", "sCl"),
  { ...pill("p-ga3", "12-1", "Georgia, SEC champion", Af("tr1"), B("tr1"), 104), y: 20 },
  tag("t-cl4", "claude", "az0", "azByu"),
  pill("p-ut3", "13-0", "Utah, real", Af("utSec0"), B("utSec0"), 104),
  tag("t-grok7", "grok", "texGrok", "texGrok"),
  tag("t-gpt2", "gpt", "iuGpt", "iuGpt"),
  tag("t-gem2", "gemini", "gem0", "gem1"),
  tag("t-gpt3", "gpt", "gpt0", "gpt1"),
  pill("p-bs", "11-2", "Boise State, real", Af("bs"), B("bs"), 104),
  tag("t-cl5", "claude", "clLook", "clTx"),
  tag("t-cl6", "claude", "clAl", "clAl"),
  tag("t-cl7", "claude", "sched", "sched"),
  tag("t-cl8", "claude", "ownCl", "clOwn"),
  tag("t-cl9", "claude", "unless", "unless"),
] as Item[]).filter((i) => i.f1 > i.f0)
  // every label fits the 16:9 frame with a margin, at its largest pop-in size
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 1300 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1500 / i.text.length) : i.size }));
/** caption words that a label says at the same moment in the same place are left out of the captions: [first frame, end frame) */
export const CAPTION_MUTE: [number, number][] = [];
