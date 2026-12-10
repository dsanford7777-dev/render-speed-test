// "The only AI that picked against Georgia" (Short): Grok 4.7's title pick in run cfp-picks-1, on the shared football set
// (dressed for each game; the real head coaches in their teams' colours from shared/people.ts; the four AIs at the
// analyst desk; no logos; brand spots in the background only). The board holds a page of lines or the real bracket from
// the four AIs' saved answers (experiments/runs/cfp-picks-1), the season file they were given (experiments/cfp/season-2026/
// data-pack.md) and the real bracket (experiments/cfp/picks-2026.json). A coach on screen illustrates the team being picked;
// nobody's face or move is a claim. Every score is an AI's pick. The sources, line by line: claims.md.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, board, desk, host, coach, coaches, stadium, aside, Item, Spec, St3, ShotDef } from "../pickskit/kit";
import type { Board } from "../pickskit/paint";
import { Town, TOWN, BoardSpec, boardTex, COMMITTEE } from "./spaint";
import type { Expr } from "../bridge/toon";

const VIDEO = "PicksGrok";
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
  // 0: 4 AIs picked every game of the College Football Playoff. 3 of them crowned Georgia. 1 didn't.
  ["hook", 0], ["h3", W(0, "3") - 2], ["h1", W(0, "1") - 2],
  // 1: Grok has unbeaten Utah, 13 and 0, beating Georgia in the title game. 28-24.
  ["utah", A(1)],
  // 2: Grok's path: Utah beats Miami in the Fiesta Bowl, then Notre Dame in the Sugar Bowl, then Georgia in Las Vegas.
  ["pMia", A(2)], ["pND", W(2, "then") - 2], ["pGa", Wn(2, "then", 2) - 2],
  // 3: Its whole reason for the title pick? 3 words. "Utah best record." And it put its confidence at 55 out of 100.
  ["why", A(3)], ["conf", W(3, "and") - 2],
  // 4: Asked for its biggest upset, Grok wrote: "None." But Utah is the 2 seed. Georgia is the 1.
  ["upset", A(4)], ["seeds", W(4, "but") - 2],
  // 5: Then we asked Grok twice more, with the same file. Both times, it picked Georgia. Across all 12 tries from all 4 AIs, Utah won the title once. This one.
  ["more", A(5)], ["all12", W(5, "across") - 2],
  // 6: Utah's run starts December 30, in the Fiesta Bowl. So... does Grok's long shot come in?
  ["run", A(6)], ["end", W(6, "so") - 2],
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

/** the title game in the official picks */
const FINAL = (hi: number[] = []) => page("final", "THE TITLE GAME", ["CLAUDE: GEORGIA", "GPT: GEORGIA", "GEMINI: GEORGIA", "GROK: UTAH"], hi, NAVY, true);
/** Grok's path to the title in its official picks (grok-4-7/try-1.json: QF-FIESTA, SF-SUGAR, FINAL) */
const PATH = (hi: number[] = []) => page("path", "GROK: UTAH BEATS", ["FIESTA: MIAMI", "SUGAR: NOTRE DAME", "FINAL: GEORGIA"], hi, TOWN.grok.col, true);
/** Grok's reason for its title pick (FINAL why), word for word, and its confidence (FINAL confidence) */
const GKQ = (hi: number[] = []) => page("gkq", "GROK'S REASON", ["\"UTAH", "BEST RECORD\""], hi, TOWN.grok.col);
const GKC = (hi: number[] = []) => page("gkc", "HOW SURE? (50-100)", ["GROK'S TITLE PICK", "55"], hi, TOWN.grok.col);
/** Grok's biggest_upset, word for word */
const GKU = (hi: number[] = []) => page("gku", "GROK'S BIGGEST UPSET", ["\"NONE\""], hi, TOWN.grok.col);
/** champions over the twelve tries */
const CHAMPS = (hi: number[] = []) => page("champs", "ALL 12 TRIES", ["UTAH WON: 1", "GEORGIA WON: 11"], hi);


const UG: Partial<St3> = { teams: ["Utah", "Georgia"] };
const SPECS: Record<string, Spec> = {
  // ---------------- the hook ----------------
  // 4 AIs picked every game of the College Football Playoff.: the four at the desk
  hook: (s, f) => DESK(s, f, { "ai:grok": "grin" }, 1, W(0, "4"), UG),
  // 3 of them crowned Georgia.
  h3: (s, f) => bd(s, f, FINAL(f >= W(0, "georgia.") ? [0, 1, 2] : []), -1, W(0, "crowned"), UG),
  // 1 didn't.: Grok at the desk
  h1: (s, f) => HOST(s, f, "ai:grok", "set", 1, W(0, "didn't."), 0, UG),

  // ---------------- Grok's pick ----------------
  // Grok has unbeaten Utah, 13 and 0, beating Georgia in the title game. 28-24.: Utah's head coach
  utah: (s, f) => hc(s, f, "Utah", "Georgia", "grin", 1, W(1, "utah,")),
  // Grok's path: Utah beats Miami in the Fiesta Bowl...: the two head coaches
  pMia: (s, f) => two(s, f, ["Utah", "grin"], ["Miami", "dazed"], -1, W(2, "miami")),
  // ...then Notre Dame in the Sugar Bowl...
  pND: (s, f) => two(s, f, ["Utah", "grin"], ["Notre Dame", "dazed"], 1, W(2, "notre")),
  // ...then Georgia in Las Vegas.
  pGa: (s, f) => bd(s, f, PATH(f >= W(2, "georgia") ? [0, 1, 2] : [0, 1]), -1, W(2, "georgia"), UG),
  // Its whole reason for the title pick? 3 words. "Utah best record."
  why: (s, f) => bd(s, f, GKQ(f >= W(3, "utah") ? [0, 1] : []), 1, W(3, "utah"), UG),
  // And it put its confidence at 55 out of 100.
  conf: (s, f) => bd(s, f, GKC(f >= W(3, "55") ? [1] : []), -1, W(3, "55"), UG),
  // Asked for its biggest upset, Grok wrote: "None."
  upset: (s, f) => bd(s, f, GKU(f >= W(4, "none.") ? [0] : []), 1, W(4, "none."), UG),
  // But Utah is the 2 seed. Georgia is the 1.: the top of the real bracket
  seeds: (s, f) => bd(s, f, realB([...on(f, W(4, "2"), 2), ...on(f, W(4, "1."), 1)]), -1, W(4, "2"), UG),

  // ---------------- the other tries ----------------
  // Then we asked Grok twice more, with the same file. Both times, it picked Georgia.
  more: (s, f) => bd(s, f, GK3(f >= W(5, "georgia.") ? [1, 2] : f >= W(5, "twice") ? [] : [0]), 1, W(5, "georgia."), UG),
  // Across all 12 tries from all 4 AIs, Utah won the title once. This one.
  all12: (s, f) => bd(s, f, CHAMPS(f >= W(5, "once.") ? [0] : []), -1, W(5, "once."), UG),

  // ---------------- the close ----------------
  // Utah's run starts December 30, in the Fiesta Bowl.: the stadium dressed for Utah v Miami
  run: (s, f) => STADIUM(s, f, BD(PATH([0])), { teams: ["Utah", "Miami"] }),
  // So... does Grok's long shot come in?: Utah's head coach, to the right of the subscribe card's character
  end: (s, f) => aside(hc(s, f, "Utah", "Georgia", "smile", -1, W(6, "shot")), 0.3),
};
export const STORY = makeStory(CUTS, TOTAL, SPECS);
const B = (g: string) => STORY.SHOTS.find((x) => x.g === g)!.b;
const Af = (g: string) => STORY.SHOTS.find((x) => x.g === g)!.a;
const RED = "#d2262a", DARK = "#1c1a24", GREEN = "#1e8a46";
const AI_COL: Record<Town, string> = { claude: "#d97745", gpt: "#12a37f", grok: "#22222a", gemini: "#3f7fe8" };
export const ITEMS = (): Item[] => ([
  { key: "g-grok", kind: "tag", text: "GROK 4.7", f0: Af("h1"), f1: TOTAL, y: 18.2, bg: AI_COL.grok },
  { key: "u-13", kind: "pill", text: "13-0", sub: "Utah's season", f0: W(1, "13"), f1: W(1, "beating"), y: 24.5, size: 104 },
  { key: "u-28", kind: "pill", text: "28-24", sub: "Grok's title game pick", f0: W(1, "28-24."), f1: B("utah"), y: 24.5, size: 104 },
  { key: "p-pick", kind: "pill", text: "AI PICKS", sub: "every score is a pick, not a result", f0: Af("pMia"), f1: B("pMia"), y: 24.5, size: 96 },
  { key: "r-date", kind: "pill", text: "WED, DEC 30", sub: "Fiesta Bowl", f0: W(6, "december"), f1: B("run"), y: 24.5, size: 96 },
] as Item[]).filter((i) => i.f1 > i.f0)
  // every label fits the 1080 px frame with a margin, at its largest pop-in size
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
export const CAPTION_MUTE: [number, number][] = [];
export type { ShotDef };
