// "Three AIs, one score" (Short): the first game of the playoff, Indiana at BYU, in run cfp-picks-1, on the shared
// football set (dressed for BYU v Indiana; the two real head coaches in their teams' colours from shared/people.ts; the four
// AIs at the analyst desk; no logos; brand spots in the background only). The board holds a page of lines from the four
// AIs' saved answers (experiments/runs/cfp-picks-1), the season file they were given (experiments/cfp/season-2026/
// data-pack.md) and the real bracket (experiments/cfp/picks-2026.json). A coach on screen illustrates the team being picked;
// nobody's face or move is a claim. Every score is an AI's pick. The sources, line by line: claims.md.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, board, desk, host, coach, coaches, stadium, aside, Item, Spec, St3, ShotDef } from "../pickskit/kit";
import type { Board } from "../pickskit/paint";
import { Town, TOWN, BoardSpec, boardTex, COMMITTEE } from "./spaint";
import type { Expr } from "../bridge/toon";

const VIDEO = "PicksByu";
const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
const BOARD = board(VIDEO), DESK = desk(VIDEO), HOST = host(VIDEO), COACH = coach(VIDEO), COACHES = coaches(VIDEO), STADIUM = stadium(VIDEO);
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
void COMMITTEE; void Wn; void beat; void HOSTS; void STADIUM; void DESK; void hc; void two; void TOWN;

const CUTS: [string, number][] = [
  // 0: 4 AIs picked the first game of the College Football Playoff. Indiana at BYU. 3 of them wrote down the exact same score. 27-24. But not the same winner.
  ["hook", 0], ["hSame", W(0, "3") - 2], ["hNot", W(0, "but") - 2],
  // 1: GPT: BYU, 27-24. Grok: BYU, 27-24. Claude: Indiana, 27-24. And Gemini: BYU, by 4.
  ["who", A(1)], ["wCl", W(1, "claude:") - 2], ["wGem", W(1, "and") - 2],
  // 2: We asked each AI 3 times. 12 answers. That score came up 8 times.
  ["tries", A(2)], ["t8", W(2, "that") - 2],
  // 3: In the official picks, none of them was sure. Not 1 put more than 60 out of 100 on this game. Claude and Grok both called it their toughest pick.
  ["sure", A(3)], ["tough", W(3, "claude") - 2],
  // 4: The case for BYU: it didn't lose a home game all season. That includes 28-24 over Notre Dame. Notre Dame's only loss.
  ["caseB", A(4)], ["bND", W(4, "that") - 2],
  // 5: The case for Indiana: it's the Big Ten champion, and it outscored its opponents by 228 points. BYU, by 156. Claude picked Indiana all 3 times.
  ["caseI", A(5)], ["iMargin", W(5, "outscored") - 6], ["iCl3", W(5, "claude") - 2],
  // 6: Kickoff is Friday, December 18, in Provo. So who's right? 3 AIs... or Claude?
  ["kick", A(6)], ["qThree", W(6, "so") - 2], ["qClaude", W(6, "or") - 2],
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

/** the first game in each AI's official picks, in the order the narration reads them */
const BYU4 = (hi: number[] = []) => page("byu4", "INDIANA AT BYU", ["GPT: BYU", "GROK: BYU", "CLAUDE: INDIANA", "GEMINI: BYU"], hi, NAVY, true);


const BI: Partial<St3> = { teams: ["BYU", "Indiana"] };
const SPECS: Record<string, Spec> = {
  // ---------------- the hook ----------------
  // 4 AIs picked the first game of the College Football Playoff. Indiana at BYU.: the two head coaches
  hook: (s, f) => two(s, f, ["BYU", "set"], ["Indiana", "set"], 1, W(0, "indiana")),
  // 3 of them wrote down the exact same score. 27-24.: Claude's, GPT's and Grok's scores marked
  hSame: (s, f) => bd(s, f, SCORE(f >= W(0, "same") ? [0, 1, 2] : []), -1, W(0, "same"), BI),
  // But not the same winner.: the first game's winners, all four
  hNot: (s, f) => bd(s, f, BYU4(f >= W(0, "winner.") ? [2] : []), 1, W(0, "winner."), BI),

  // ---------------- the four picks ----------------
  // GPT: BYU, 27-24. Grok: BYU, 27-24.: each line marked as it is read
  who: (s, f) => bd(s, f, BYU4([...on(f, W(1, "gpt:"), 0), ...on(f, W(1, "grok:"), 1)]), -1, W(1, "gpt:"), BI),
  // Claude: Indiana, 27-24.: Claude at the desk
  wCl: (s, f) => HOST(s, f, "ai:claude", "grin", 1, W(1, "indiana,"), 0, BI),
  // And Gemini: BYU, by 4.: Gemini at the desk
  wGem: (s, f) => HOST(s, f, "ai:gemini", "grin", -1, W(1, "gemini:"), 0, BI),
  // We asked each AI 3 times. 12 answers.: the four at the desk
  tries: (s, f) => DESK(s, f, { "ai:gpt": "grin" }, 1, -1, BI),
  // That score came up 8 times.
  t8: (s, f) => bd(s, f, NINE(f >= W(2, "8") ? [1] : [0]), 1, W(2, "8"), BI),

  // ---------------- how sure ----------------
  // In the official picks, none of them was sure. Not 1 put more than 60 out of 100 on this game.
  sure: (s, f) => bd(s, f, SURE1(f >= W(3, "60") ? [3] : []), -1, W(3, "60"), BI),
  // Claude and Grok both called it their toughest pick.
  tough: (s, f) => bd(s, f, TOUGH(f >= W(3, "toughest") ? [0, 1] : []), 1, W(3, "toughest"), BI),

  // ---------------- the two cases ----------------
  // The case for BYU: it didn't lose a home game all season.
  caseB: (s, f) => bd(s, f, HOME([...on(f, W(4, "home"), 0), ...on(f, W(4, "season."), 1)]), -1, W(4, "home"), BI),
  // That includes 28-24 over Notre Dame. Notre Dame's only loss.: the two head coaches
  bND: (s, f) => two(s, f, ["BYU", "grin"], ["Notre Dame", "dazed"], 1, W(4, "notre")),
  // The case for Indiana: it's the Big Ten champion...: Indiana's head coach
  caseI: (s, f) => hc(s, f, "Indiana", "BYU", "smile", -1, W(5, "champion,")),
  // ...it outscored its opponents by 228 points. BYU, by 156.
  iMargin: (s, f) => bd(s, f, MARGIN([...on(f, W(5, "228"), 0), ...on(f, W(5, "156."), 1)], DARKB), 1, W(5, "228"), BI),
  // Claude picked Indiana all 3 times.
  iCl3: (s, f) => bd(s, f, CL3(f >= W(5, "3") ? [0, 1, 2] : []), -1, W(5, "3"), BI),

  // ---------------- the close ----------------
  // Kickoff is Friday, December 18, in Provo.: the stadium dressed for the game, the real first round on the big screen
  kick: (s, f) => STADIUM(s, f, BD(ROUND1([0])), BI),
  // So who's right? 3 AIs...: BYU's head coach, to the right of the subscribe card's character
  qThree: (s, f) => aside(hc(s, f, "BYU", "Indiana", "smile", 1, W(6, "3")), 0.3),
  // ...or Claude?: Claude at the desk, to the right of the subscribe card's character
  qClaude: (s, f) => aside(HOST(s, f, "ai:claude", "smile", -1, W(6, "claude?"), 0, BI), 0.3),
};
export const STORY = makeStory(CUTS, TOTAL, SPECS);
const B = (g: string) => STORY.SHOTS.find((x) => x.g === g)!.b;
const Af = (g: string) => STORY.SHOTS.find((x) => x.g === g)!.a;
const RED = "#d2262a", DARK = "#1c1a24", GREEN = "#1e8a46";
const AI_COL: Record<Town, string> = { claude: "#d97745", gpt: "#12a37f", grok: "#22222a", gemini: "#3f7fe8" };
export const ITEMS = (): Item[] => ([
  { key: "w-pick", kind: "pill", text: "AI PICKS", sub: "every score is a pick, not a result", f0: Af("hook") + 10, f1: B("hook"), y: 24.5, size: 96 },
  { key: "w-cl", kind: "tag", text: "CLAUDE HAIKU 5.5", f0: Af("wCl"), f1: B("wCl"), y: 18.2, bg: AI_COL.claude },
  { key: "w-cls", kind: "pill", text: "27-24", sub: "Claude's pick: Indiana", f0: W(1, "indiana,"), f1: B("wCl"), y: 24.5, size: 104 },
  { key: "w-gm", kind: "tag", text: "GEMINI 4 HYDROGEN", f0: Af("wGem"), f1: B("wGem"), y: 18.2, bg: AI_COL.gemini },
  { key: "w-gms", kind: "pill", text: "27-23", sub: "Gemini's pick: BYU", f0: Wn(1, "byu,", 3), f1: B("wGem"), y: 24.5, size: 104 },
  { key: "t-four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: Af("tries"), f1: B("tries"), y: 18.6 },
  { key: "b-nd", kind: "pill", text: "28-24", sub: "BYU over Notre Dame, Oct 17", f0: W(4, "28-24"), f1: B("bND"), y: 24.5, size: 104 },
  { key: "i-cl", kind: "tag", text: "CLAUDE HAIKU 5.5", f0: Af("iCl3"), f1: B("iCl3"), y: 18.2, bg: AI_COL.claude },
  { key: "k-date", kind: "pill", text: "FRI, DEC 18", sub: "Indiana at BYU, in Provo", f0: W(6, "friday,"), f1: B("kick"), y: 24.5, size: 96 },
  { key: "q-3", kind: "pill", text: "3 AIs: BYU", f0: W(6, "3"), f1: B("qThree"), x: 70, y: 33.6, size: 52 },
  { key: "q-cl", kind: "pill", text: "CLAUDE: INDIANA", f0: W(6, "claude?"), f1: TOTAL, x: 70, y: 33.6, size: 52 },
] as Item[]).filter((i) => i.f1 > i.f0)
  // every label fits the 1080 px frame with a margin, at its largest pop-in size
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
export const CAPTION_MUTE: [number, number][] = [];
export type { ShotDef };
