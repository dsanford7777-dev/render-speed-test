// "Four AIs pick every game of the playoff" (the episode): the shots, on the shared football set (shared/footballSet.ts:
// the stadium dressed in the two teams' colours for each game, the sideline board, the four AIs at the analyst desk, the
// real head coaches in their teams' colours from shared/people.ts; no logos; brand spots in the background only). The
// board holds the real bracket or a page of lines from the four AIs' saved answers (experiments/runs/cfp-picks-1), the
// season file they were given (experiments/cfp/season-2026/data-pack.md) and the real bracket
// (experiments/cfp/picks-2026.json). A coach on screen illustrates the team being picked; nobody's face or move is a claim.
// Every score is an AI's pick. The sources, line by line: claims.md.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, board, desk, host, coach, coaches, line, stadium, screen, aside, Item, Spec, St3, ShotDef } from "../pickskit/kit";
import type { Board } from "../pickskit/paint";
import { Town, TOWN, BoardSpec, boardTex, COMMITTEE } from "./spaint";
import type { Expr } from "../bridge/toon";

const VIDEO = "Picks";
const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
const BOARD = board(VIDEO), DESK = desk(VIDEO), HOST = host(VIDEO), COACH = coach(VIDEO), COACHES = coaches(VIDEO), LINE = line(VIDEO), STADIUM = stadium(VIDEO), SCREEN = screen(VIDEO);
/** a board page of this kit on the set's board */
const BD = (b: BoardSpec): Board => ({ key: "pk" + b.kind + b.key + (b.hi ?? []).join(".") + (b.kind !== "page" && b.focus ? "f" + b.focus.join("-") : ""), tex: () => boardTex(b) });
const bd = (s: ShotDef, f: number, b: BoardSpec, side = 1, kAt = -1, x: Partial<St3> = {}) => BOARD(s, f, BD(b), side, kAt, x);
/** a team's head coach on the far sideline in the team's colours (shared/people.ts); the stadium dressed for the game */
const hc = (s: ShotDef, f: number, team: string, vs: string, expr: Expr, side = 1, kAt = -1) => COACH(s, f, `coach@${team}:headset`, 6 * side, expr, side, kAt, { teams: [team, vs] });
/** the two head coaches of a game side by side */
const two = (s: ShotDef, f: number, l: [string, Expr], r: [string, Expr], side = 1, kAt = -1) => COACHES(s, f, [`coach@${l[0]}:headset`, l[1]], [`coach@${r[0]}:headset`, r[1]], side, kAt, { teams: [l[0], r[0]] });
/** which of n beats of a shot the frame is in */
const beat = (s: ShotDef, f: number, n: number) => Math.min(n - 1, Math.floor(((f - s.a) / Math.max(1, s.b - s.a)) * n));
const HOSTS = ["ai:claude", "ai:gpt", "ai:grok", "ai:gemini"];
void COMMITTEE; void Wn; void LINE; void SCREEN;

const CUTS: [string, number][] = [
  // 0: 4 AIs just picked every game of the College Football Playoff, before a single one is played. 3 of them picked the exact same score for the first game. And only 1 of them picked against Georgia.
  ["hook", 0], ["hBefore", W(0, "before") - 2], ["hSame", W(0, "3") - 2], ["hGa", W(0, "and") - 2],
  // 1: Here's the setup. Every AI got the same file as in our first playoff video. All 901 games of the season, the committee's rankings, and the real 12-team bracket.
  ["setup", A(1)], ["file", W(1, "every") - 2], ["sGames", W(1, "all") - 2], ["sBracket", W(1, "and") - 2],
  // 2: The job: pick the winner and the score of all 11 games, and say how sure you are. 3 tries each. The first try is the official pick, and we'll score it, round by round, as the real games are played.
  ["job", A(2)], ["jSure", W(2, "say") - 2], ["jTries", W(2, "3") - 2], ["jOff", W(2, "first") - 6], ["jScore", W(2, "we'll") - 2],
  // 3: Round 1. 3 games, no argument. All 4 AIs take Tennessee over Iowa, Texas over Boise State, and Miami over Texas Tech. The home team, every time.
  ["r1", A(3)], ["r1Ten", W(3, "tennessee") - 2], ["r1Tex", W(3, "texas") - 2], ["r1Mia", W(3, "miami") - 2], ["r1Home", W(3, "home") - 6],
  // 4: The other game opens the playoff: Indiana at BYU. GPT, Grok and Gemini take BYU. Claude takes Indiana, in all 3 of its tries.
  ["byu", A(4)], ["bThree", W(4, "gpt") - 2], ["bClaude", W(4, "claude") - 2], ["b3of3", W(4, "in") - 2],
  // 5: BYU didn't lose a home game all season, and one of those wins was over Notre Dame. Claude's case for Indiana: it outscored its opponents by 228 points. BYU, by 156.
  ["home", A(5)], ["hND", W(5, "one") - 2], ["case", W(5, "claude's") - 2], ["margin", W(5, "it") - 2],
  // 6: And the score? Claude, GPT and Grok all wrote 27-24. Across all 12 tries, that score came up 8 times.
  ["score", A(6)], ["s9", W(6, "across") - 2],
  // 7: Quarterfinals. Utah, Notre Dame and Georgia win, in every bracket and every try. The one split is the Rose Bowl. 3 AIs keep Wake Forest. GPT takes Texas, 30-27.
  ["qf", A(7)], ["qfAll", W(7, "in") - 2], ["rose", W(7, "the") - 2], ["rWake", W(7, "3") - 2], ["rTex", W(7, "gpt") - 2],
  // 8: Semifinals. Georgia wins the Orange Bowl, 12 tries out of 12. The Sugar Bowl splits 2 and 2. Claude and Grok take unbeaten Utah. GPT and Gemini take Notre Dame.
  ["sf", A(8)], ["sfGa", W(8, "georgia") - 2], ["sugar", W(8, "sugar") - 6], ["sUtah", W(8, "claude") - 2], ["sND", W(8, "gpt") - 2],
  // 9: Gemini called that game nearly a coin flip. Then it wrote that it picked no upsets. Notre Dame is the 3 seed. Utah is the 2.
  ["gem", A(9)], ["gNo", W(9, "then") - 2], ["gSeeds", W(9, "notre") - 2],
  // 10: The title game, in Las Vegas. Claude, GPT and Gemini all crown Georgia. Grok is the only one that doesn't. Its champion: Utah, 28-24 over Georgia.
  ["fin", A(10)], ["fGa", W(10, "claude") - 2], ["fGrok", W(10, "grok") - 2], ["fUtah", W(10, "its") - 2],
  // 11: Its whole reason: "Utah best record." And across all 12 tries, that's the only time Utah won it. Georgia won the other 11.
  ["gkWhy", A(11)], ["once", W(11, "and") - 2], ["ga11", W(11, "georgia") - 2],
  // 12: How sure are they? Not very. No official pick goes above 85 out of 100. The title game? 55 to 65.
  ["sure", A(12)], ["s85", W(12, "no") - 2], ["s55", W(12, "the") - 2],
  // 13: The first game is Indiana at BYU, Friday, December 18. After every round, we'll score all 4. So... who's your champion?
  ["lDate", A(13)], ["lScore", W(13, "after") - 2], ["end", W(13, "so") - 2],
];

// ---------------- the boards (each AI's own picks, counts over the twelve tries, the season file) ----------------
const NAVY = "#1c2a4a", DARKB = "#16121a";
/** the real committee's seeds 1 to 12 (experiments/cfp/season-2026/data-pack.md, section 3) */
const realB = (hi: number[] = [], key = "real", title = "THE REAL BRACKET"): BoardSpec => ({ kind: "bracket", key, title, col: NAVY, rows: COMMITTEE, hi, plain: true });
const page = (key: string, title: string, lines: string[], hi: number[] = [], col = DARKB, small = false): BoardSpec => ({ kind: "page", key, title, col, lines, hi, small });
/** each AI's champion in its official picks (try 1: claude-haiku-5-5, gpt-6-1-terra, grok-4-7, gemini-4-hydrogen /try-1.json) */
const CHAMP: Record<Town, string> = { claude: "GEORGIA", gpt: "GEORGIA", grok: "UTAH", gemini: "GEORGIA" };
const bk = (t: Town, hi: number[] = []): BoardSpec => page("champ" + t, TOWN[t].name + "'S CHAMPION", [CHAMP[t]], hi, TOWN[t].col);
const BLANK: BoardSpec = page("blank", "11 GAMES", ["?"]);
/** marks line i from frame w on */
const on = (f: number, w: number, i: number) => (f >= w ? [i] : []);
/** the real first round (picks-2026.json; data-pack.md section 3) */
const ROUND1 = (hi: number[] = []) => page("round1", "ROUND 1: DEC 18-19", ["INDIANA AT BYU", "IOWA AT TENNESSEE", "BOISE STATE AT TEXAS", "TEXAS TECH AT MIAMI"], hi, NAVY, true);
/** the first game in each AI's official picks */
const BYUP = (hi: number[] = []) => page("byup", "INDIANA AT BYU", ["GPT: BYU", "GROK: BYU", "GEMINI: BYU", "CLAUDE: INDIANA"], hi, NAVY, true);
/** the score each AI wrote for the first game (official picks) */
const SCORE = (hi: number[] = []) => page("score", "THE SCORE", ["CLAUDE: 27-24", "GPT: 27-24", "GROK: 27-24", "GEMINI: 27-23"], hi, NAVY, true);
/** the first game in all twelve tries: 27-24 in 8 (claude 1,3; gemini 2,3; gpt 1,2,3; grok 1) */
const NINE = (hi: number[] = []) => page("nine", "ALL 12 TRIES", ["27-24", "8 OF 12"], hi);
/** BYU's home games in the season file: 7 played, 7 won; Oct 17, BYU 28, Notre Dame 24 (Notre Dame's only loss) */
const HOME = (hi: number[] = []) => page("home", "BYU AT HOME", ["7 GAMES", "7 WINS", "BEAT NOTRE DAME"], hi, NAVY);
/** points for minus points against in the season file: Indiana 415-187, BYU 380-224 */
const MARGIN = (hi: number[] = [], col = TOWN.claude.col) => page("margin" + col, "POINTS MARGIN", ["INDIANA: +228", "BYU: +156"], hi, col);
/** Claude's first game in each of its three tries */
const CL3 = (hi: number[] = []) => page("cl3", "CLAUDE'S 3 TRIES", ["TRY 1: INDIANA", "TRY 2: INDIANA", "TRY 3: INDIANA"], hi, TOWN.claude.col, true);
const GK3 = (hi: number[] = []) => page("gk3", "GROK'S 3 TRIES", ["TRY 1: UTAH", "TRY 2: GEORGIA", "TRY 3: GEORGIA"], hi, TOWN.grok.col, true);
/** highest confidence any AI gave the first game (official picks: Claude 55, Gemini 56, GPT 56, Grok 60) */
const SURE1 = (hi: number[] = []) => page("sure1", "HOW SURE? (50-100)", ["CLAUDE: 55", "GPT: 56", "GEMINI: 56", "GROK: 60"], hi, NAVY, true);
/** toughest_call in the official picks */
const TOUGH = (hi: number[] = []) => page("tough", "TOUGHEST PICK", ["CLAUDE: THIS ONE", "GROK: THIS ONE"], hi, NAVY, true);

const FILE = (hi: number[] = []) => page("file", "THE FILE", ["901 GAMES", "THE RANKINGS", "THE REAL BRACKET"], hi);
/** what each AI was asked to do (prompt-picks.md) */
const JOB = (hi: number[] = []) => page("job", "THE JOB", ["11 GAMES", "THE WINNER", "THE SCORE", "HOW SURE: 50-100"], hi, DARKB, true);
/** how the run and the scoring work (README-picks.md) */
const HOW = (hi: number[] = []) => page("how", "THE RULES", ["3 TRIES EACH", "TRY 1 = OFFICIAL", "SCORED EACH ROUND"], hi, DARKB, true);
/** round 1 in the official picks */
const R1 = (hi: number[] = []) => page("r1", "ROUND 1 PICKS", ["TENNESSEE: 4 OF 4", "TEXAS: 4 OF 4", "MIAMI: 4 OF 4"], hi, NAVY, true);
/** the quarterfinals in the official picks (Utah, Notre Dame and Georgia win in all twelve tries) */
const QF = (hi: number[] = []) => page("qf", "QUARTERFINALS", ["FIESTA: UTAH", "COTTON: NOTRE DAME", "PEACH: GEORGIA", "ROSE: SPLIT"], hi, NAVY, true);
const ROSE = (hi: number[] = []) => page("rose", "ROSE BOWL", ["CLAUDE: WAKE FOREST", "GROK: WAKE FOREST", "GEMINI: WAKE FOREST", "GPT: TEXAS"], hi, NAVY, true);
/** the semifinals: Georgia wins the Orange Bowl in all twelve tries; the Sugar Bowl in the official picks */
const SF = (hi: number[] = []) => page("sf", "SEMIFINALS", ["ORANGE: GEORGIA", "SUGAR: SPLIT"], hi, NAVY);
const SUGAR = (hi: number[] = []) => page("sugar", "SUGAR BOWL", ["CLAUDE: UTAH", "GROK: UTAH", "GPT: NOTRE DAME", "GEMINI: NOTRE DAME"], hi, NAVY, true);
/** Gemini's own words (gemini-4-hydrogen/try-1.json): toughest_call.why and biggest_upset */
const GEMQ1 = (hi: number[] = []) => page("gemq1", "GEMINI ON UTAH V ND", ["\"NEARLY A", "COIN FLIP\""], hi, TOWN.gemini.col);
const GEMQ2 = (hi: number[] = []) => page("gemq2", "GEMINI'S UPSETS", ["\"I PICKED", "NO UPSETS\""], hi, TOWN.gemini.col);
/** the title game in the official picks */
const FINAL = (hi: number[] = []) => page("final", "THE TITLE GAME", ["CLAUDE: GEORGIA", "GPT: GEORGIA", "GEMINI: GEORGIA", "GROK: UTAH"], hi, NAVY, true);
/** Grok's reason for its title pick (grok-4-7/try-1.json, FINAL why), word for word */
const GKQ = (hi: number[] = []) => page("gkq", "GROK'S REASON", ["\"UTAH", "BEST RECORD\""], hi, TOWN.grok.col);
/** champions over the twelve tries */
const CHAMPS = (hi: number[] = []) => page("champs", "ALL 12 TRIES", ["UTAH WON: 1", "GEORGIA WON: 11"], hi);
/** confidence in the official picks: highest 85 (Gemini, Peach Bowl; Grok, Fiesta Bowl); title game 55 to 65 */
const SURE = (hi: number[] = []) => page("sure", "HOW SURE? (50-100)", ["SUREST PICK: 85", "TITLE GAME: 55-65"], hi);

const GG: [string, string] = ["Georgia", "Utah"];
const SPECS: Record<string, Spec> = {
  // ---------------- the hook ----------------
  // 4 AIs just picked every game of the College Football Playoff...: the four at the desk
  hook: (s, f) => DESK(s, f, { "ai:gpt": "grin" }, 1, W(0, "4")),
  // ...before a single one is played.: the real first round
  hBefore: (s, f) => bd(s, f, ROUND1(), -1, W(0, "single")),
  // 3 of them picked the exact same score for the first game.
  hSame: (s, f) => bd(s, f, SCORE(f >= W(0, "same") ? [0, 1, 2] : []), 1, W(0, "same"), { teams: ["BYU", "Indiana"] }),
  // And only 1 of them picked against Georgia.: Georgia's head coach
  hGa: (s, f) => hc(s, f, "Georgia", "Utah", "set", 1, W(0, "against")),

  // ---------------- the set-up ----------------
  // Here's the setup.: the stadium
  setup: (s, f) => STADIUM(s, f, BD(realB()), { teams: GG }),
  // Every AI got the same file...: the desk
  file: (s, f) => DESK(s, f, {}, -1, W(1, "file")),
  // All 901 games of the season, the committee's rankings...
  sGames: (s, f) => bd(s, f, FILE([...on(f, W(1, "901"), 0), ...on(f, W(1, "committee's"), 1)]), -1, W(1, "901")),
  // ...and the real 12-team bracket.
  sBracket: (s, f) => bd(s, f, realB(), 1, W(1, "real")),
  // The job: pick the winner and the score of all 11 games...
  job: (s, f) => bd(s, f, JOB([...on(f, W(2, "winner"), 1), ...on(f, W(2, "score"), 2), ...on(f, W(2, "11"), 0)]), -1, W(2, "winner")),
  // ...and say how sure you are.
  jSure: (s, f) => bd(s, f, JOB([3]), 1, W(2, "sure")),
  // 3 tries each.
  jTries: (s, f) => bd(s, f, HOW([0]), -1, W(2, "3")),
  // The first try is the official pick...
  jOff: (s, f) => bd(s, f, HOW([1]), 1, W(2, "official")),
  // ...and we'll score it, round by round, as the real games are played.: the stadium
  jScore: (s, f) => STADIUM(s, f, BD(HOW([2])), { teams: GG }),

  // ---------------- round 1 ----------------
  // Round 1. 3 games, no argument.
  r1: (s, f) => bd(s, f, R1(), 1, W(3, "1")),
  // All 4 AIs take Tennessee over Iowa...
  r1Ten: (s, f) => two(s, f, ["Tennessee", "grin"], ["Iowa", "dazed"], -1, W(3, "tennessee")),
  // ...Texas over Boise State...
  r1Tex: (s, f) => two(s, f, ["Texas", "grin"], ["Boise State", "dazed"], 1, W(3, "texas")),
  // ...and Miami over Texas Tech.
  r1Mia: (s, f) => two(s, f, ["Miami", "grin"], ["Texas Tech", "dazed"], -1, W(3, "miami")),
  // The home team, every time.
  r1Home: (s, f) => bd(s, f, R1([0, 1, 2]), 1, W(3, "every")),
  // The other game opens the playoff: Indiana at BYU.: the two coaches
  byu: (s, f) => two(s, f, ["BYU", "set"], ["Indiana", "set"], -1, W(4, "indiana")),
  // GPT, Grok and Gemini take BYU.
  bThree: (s, f) => bd(s, f, BYUP([...on(f, W(4, "gpt"), 0), ...on(f, W(4, "grok"), 1), ...on(f, W(4, "gemini"), 2)]), 1, W(4, "gpt"), { teams: ["BYU", "Indiana"] }),
  // Claude takes Indiana...: Claude at the desk
  bClaude: (s, f) => HOST(s, f, "ai:claude", "grin", 1, Wn(4, "indiana", 2), 0, { teams: ["BYU", "Indiana"] }),
  // ...in all 3 of its tries.
  b3of3: (s, f) => bd(s, f, CL3(f >= W(4, "3") ? [0, 1, 2] : []), -1, W(4, "3")),
  // BYU didn't lose a home game all season...
  home: (s, f) => bd(s, f, HOME([...on(f, W(5, "home"), 0), ...on(f, W(5, "season"), 1)]), 1, W(5, "home"), { teams: ["BYU", "Indiana"] }),
  // ...and one of those wins was over Notre Dame.: the two coaches
  hND: (s, f) => two(s, f, ["BYU", "grin"], ["Notre Dame", "dazed"], -1, W(5, "notre")),
  // Claude's case for Indiana:
  case: (s, f) => hc(s, f, "Indiana", "BYU", "smile", 1, W(5, "indiana")),
  // it outscored its opponents by 228 points. BYU, by 156.
  margin: (s, f) => bd(s, f, MARGIN([...on(f, W(5, "228"), 0), ...on(f, W(5, "156"), 1)]), -1, W(5, "228"), { teams: ["Indiana", "BYU"] }),
  // And the score? Claude, GPT and Grok all wrote 27-24.
  score: (s, f) => bd(s, f, SCORE([...on(f, W(6, "claude"), 0), ...on(f, W(6, "gpt"), 1), ...on(f, W(6, "grok"), 2)]), 1, W(6, "score"), { teams: ["BYU", "Indiana"] }),
  // Across all 12 tries, that score came up 8 times.
  s9: (s, f) => bd(s, f, NINE(f >= W(6, "8") ? [1] : [0]), -1, W(6, "8"), { teams: ["BYU", "Indiana"] }),

  // ---------------- quarterfinals ----------------
  // Quarterfinals. Utah, Notre Dame and Georgia win...
  qf: (s, f) => bd(s, f, QF([...on(f, W(7, "utah"), 0), ...on(f, W(7, "notre"), 1), ...on(f, W(7, "georgia"), 2)]), 1, W(7, "quarterfinals.")),
  // ...in every bracket and every try.: the whole stadium
  qfAll: (s, f) => STADIUM(s, f, BD(QF([0, 1, 2])), { teams: GG }),
  // The one split is the Rose Bowl.: the two coaches
  rose: (s, f) => two(s, f, ["Wake Forest", "set"], ["Texas", "set"], -1, W(7, "rose")),
  // 3 AIs keep Wake Forest.
  rWake: (s, f) => bd(s, f, ROSE(f >= W(7, "keep") ? [0, 1, 2] : []), 1, W(7, "keep"), { teams: ["Wake Forest", "Texas"] }),
  // GPT takes Texas, 30-27.: GPT at the desk
  rTex: (s, f) => HOST(s, f, "ai:gpt", "grin", -1, W(7, "texas"), 0, { teams: ["Texas", "Wake Forest"] }),

  // ---------------- semifinals ----------------
  // Semifinals.
  sf: (s, f) => bd(s, f, SF(), 1, W(8, "semifinals.")),
  // Georgia wins the Orange Bowl, 12 tries out of 12.: Georgia's head coach
  sfGa: (s, f) => hc(s, f, "Georgia", "Wake Forest", "grin", -1, W(8, "12")),
  // The Sugar Bowl splits 2 and 2.: the two coaches
  sugar: (s, f) => two(s, f, ["Utah", "set"], ["Notre Dame", "set"], 1, W(8, "splits")),
  // Claude and Grok take unbeaten Utah.
  sUtah: (s, f) => bd(s, f, SUGAR([...on(f, W(8, "claude"), 0), ...on(f, W(8, "grok"), 1)]), -1, W(8, "utah"), { teams: ["Utah", "Notre Dame"] }),
  // GPT and Gemini take Notre Dame.
  sND: (s, f) => bd(s, f, SUGAR([...on(f, Wn(8, "gpt", 1), 2), ...on(f, W(8, "gemini"), 3)]), 1, W(8, "gpt"), { teams: ["Utah", "Notre Dame"] }),
  // Gemini called that game nearly a coin flip.: its own words
  gem: (s, f) => bd(s, f, GEMQ1(f >= W(9, "coin") ? [0, 1] : []), -1, W(9, "coin"), { teams: ["Utah", "Notre Dame"] }),
  // Then it wrote that it picked no upsets.: Gemini at the desk
  gNo: (s, f) => HOST(s, f, "ai:gemini", "smile", 1, W(9, "no"), 0, { teams: ["Utah", "Notre Dame"] }),
  // Notre Dame is the 3 seed. Utah is the 2.: the top of the real bracket
  gSeeds: (s, f) => bd(s, f, realB([...on(f, W(9, "3"), 3), ...on(f, W(9, "utah"), 2)]), -1, W(9, "3"), { teams: ["Utah", "Notre Dame"] }),

  // ---------------- the title game ----------------
  // The title game, in Las Vegas.: the stadium dressed for Georgia v Utah
  fin: (s, f) => STADIUM(s, f, BD(FINAL()), { teams: GG }),
  // Claude, GPT and Gemini all crown Georgia.
  fGa: (s, f) => bd(s, f, FINAL([...on(f, W(10, "claude"), 0), ...on(f, W(10, "gpt"), 1), ...on(f, W(10, "gemini"), 2)]), -1, W(10, "crown"), { teams: GG }),
  // Grok is the only one that doesn't.: Grok at the desk
  fGrok: (s, f) => HOST(s, f, "ai:grok", "set", 1, W(10, "only"), 0, { teams: ["Utah", "Georgia"] }),
  // Its champion: Utah, 28-24 over Georgia.: Utah's head coach
  fUtah: (s, f) => hc(s, f, "Utah", "Georgia", "grin", 1, W(10, "utah")),
  // Its whole reason: "Utah best record."
  gkWhy: (s, f) => bd(s, f, GKQ(f >= W(11, "best") ? [0, 1] : []), -1, W(11, "reason:"), { teams: ["Utah", "Georgia"] }),
  // And across all 12 tries, that's the only time Utah won it.
  once: (s, f) => bd(s, f, CHAMPS(f >= W(11, "only") ? [0] : []), 1, W(11, "only"), { teams: GG }),
  // Georgia won the other 11.: Georgia's head coach
  ga11: (s, f) => hc(s, f, "Georgia", "Utah", "grin", -1, W(11, "11")),

  // ---------------- how sure ----------------
  // How sure are they? Not very.: the four at the desk
  sure: (s, f) => DESK(s, f, { "ai:claude": "set", "ai:gpt": "set", "ai:grok": "set", "ai:gemini": "set" }, -1),
  // No official pick goes above 85 out of 100.
  s85: (s, f) => bd(s, f, SURE(f >= W(12, "85") ? [0] : []), 1, W(12, "85")),
  // The title game? 55 to 65.
  s55: (s, f) => bd(s, f, SURE([1]), -1, W(12, "55")),

  // ---------------- the close ----------------
  // The first game is Indiana at BYU, Friday, December 18.: the real first round
  lDate: (s, f) => bd(s, f, ROUND1([0]), 1, W(13, "18."), { teams: ["BYU", "Indiana"] }),
  // After every round, we'll score all 4.: each AI in turn at the desk
  lScore: (s, f) => HOST(s, f, HOSTS[beat(s, f, 4)], "smile", 1, -1),
  // So... who's your champion?: the four at the desk, to the right of the subscribe card's character
  end: (s, f) => aside(DESK(s, f, { "ai:claude": "smile", "ai:gpt": "grin", "ai:grok": "smile", "ai:gemini": "grin" }, -1, W(13, "champion?")), 0.3),
};
export const STORY = makeStory(CUTS, TOTAL, SPECS);
const B = (g: string) => STORY.SHOTS.find((x) => x.g === g)!.b;
const Af = (g: string) => STORY.SHOTS.find((x) => x.g === g)!.a;
const RED = "#d2262a", DARK = "#1c1a24", GREEN = "#1e8a46";
const AI_COL: Record<Town, string> = { claude: "#d97745", gpt: "#12a37f", grok: "#22222a", gemini: "#3f7fe8" };
export const ITEMS = (): Item[] => ([
  { key: "four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: W(0, "4"), f1: B("hook"), y: 18.6 },
  { key: "s-four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: Af("setup"), f1: B("setup"), y: 18.6 },
  { key: "j-pick", kind: "pill", text: "AI PICKS", sub: "every score is a pick, not a result", f0: Af("jSure"), f1: B("jSure"), y: 24.5, size: 96 },
  { key: "b-cl", kind: "tag", text: "CLAUDE HAIKU 5.5", f0: Af("bClaude"), f1: B("b3of3"), y: 18.2, bg: AI_COL.claude },
  { key: "h-nd", kind: "pill", text: "28-24", sub: "BYU over Notre Dame, Oct 17", f0: W(5, "notre"), f1: B("hND"), y: 24.5, size: 104 },
  { key: "c-cl", kind: "tag", text: "CLAUDE HAIKU 5.5", f0: Af("case"), f1: B("margin"), y: 18.2, bg: AI_COL.claude },
  { key: "q-12", kind: "stamp", text: "12 OF 12", f0: W(7, "every"), f1: B("qfAll"), y: 24, rot: -4, bg: DARK, fg: "#ffffff", size: 130 },
  { key: "r-gpt", kind: "tag", text: "GPT-6.1 TERRA", f0: Af("rTex"), f1: B("rTex"), y: 18.2, bg: AI_COL.gpt },
  { key: "r-pill", kind: "pill", text: "30-27", sub: "GPT's pick: Texas", f0: W(7, "30-27."), f1: B("rTex"), y: 24.5, size: 104 },
  { key: "sf-12", kind: "stamp", text: "12 OF 12", f0: W(8, "12"), f1: B("sfGa"), y: 24, rot: -4, bg: DARK, fg: "#ffffff", size: 130 },
  { key: "g-gem", kind: "tag", text: "GEMINI 4 HYDROGEN", f0: Af("gem"), f1: B("gSeeds"), y: 18.2, bg: AI_COL.gemini },
  { key: "f-grok", kind: "tag", text: "GROK 4.7", f0: Af("fGrok"), f1: B("gkWhy"), y: 18.2, bg: AI_COL.grok },
  { key: "f-pill", kind: "pill", text: "28-24", sub: "Grok's final: Utah", f0: W(10, "28-24"), f1: B("fUtah"), y: 24.5, size: 104 },
  { key: "g-11", kind: "stamp", text: "11 OF 12", f0: W(11, "11."), f1: B("ga11"), y: 24, rot: -4, bg: DARK, fg: "#ffffff", size: 130 },
] as Item[]).filter((i) => i.f1 > i.f0)
  // every label fits the 1080 px frame with a margin, at its largest pop-in size
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
/** caption words that a label says at the same moment in the same place are left out of the captions: [first frame, end frame) */
// the spot (V3) starts at episode frame 3126: end the last caption ("2") there so it does not flash back for 5 frames after the flyer
export const CAPTION_MUTE: [number, number][] = [[3126, 3131]];
export type { ShotDef };
