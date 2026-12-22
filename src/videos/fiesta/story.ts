// "4 AIs Coached Tonight's Fiesta Bowl Before It Happened" (AIRunsEverything): the episode's shots. Run fiesta-1
// (experiments/runs/fiesta-1): each AI coached 2026 Utah once and 2026 Miami once in the shared football simulation;
// Miami won three of four. The set is the shared football set (end zones, banners and crowd in the two teams' colours;
// no logos). Scores, counts and quotes on the board come from the run's game files; the sources, line by line:
// claims.md. A picture (a run, a line of players) illustrates a drive the files record; nobody's move is a claim.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, board, desk, host, coach, coaches, line, run, screen, aside, Item, Spec, ShotDef } from "./kit";
import { page, tally, AI_COL } from "./paint";
import { SC, FIN } from "./games";
import { TONIGHT, REC, UTAH_RED, MIAMI_GREEN, UTC, MIC } from "./pages";

const VIDEO = "Fiesta";
const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
const BOARD = board(VIDEO), DESK = desk(VIDEO), HOST = host(VIDEO), COACH = coach(VIDEO), COACHES = coaches(VIDEO), LINE = line(VIDEO), RUN = run(VIDEO), SCREEN = screen(VIDEO);

const CUTS: [string, number][] = [
  // 0: Tonight, Utah plays Miami in the Fiesta Bowl, a playoff quarterfinal. 4 AIs coached the game first. Each one coached Utah once and Miami once. Miami won 3 of 4.
  ["coach0", 0], ["title", W(0, "fiesta") - 2], ["desk0", W(0, "4") - 2], ["both", W(0, "each") - 2], ["won3", Wn(0, "miami", 3) - 2],
  // 1: Utah is 13 and 0, the last unbeaten team in major college football. Miami got here by beating Texas Tech 35 to 33 in double overtime.
  //    Both teams are rated on this season's real numbers through the conference title games, not adjusted for schedule.
  ["utah", A(1)], ["mia", W(1, "miami") - 2], ["rated", W(1, "both") - 2],
  // 2: A simulation plays every drive. The AIs make the calls: run or pass, how fast, what the defense guesses, every 4th down, every 2-point try. With no AI coaching, Miami won 62% of 2,000 test games.
  ["sim", A(2)], ["calls", W(2, "the") - 2], ["noai", W(2, "with") - 2],
  // 3: Game 1. Claude coached Utah against GPT's Miami. Utah scored first. Then Miami scored the next 3 touchdowns. Down 14, Claude went for it on 4th down 3 times on one drive, made all 3, and got a field goal. Miami, 38 to 18.
  ["g1", A(3)], ["g1first", Wn(3, "utah", 2) - 2], ["g1three", W(3, "then") - 2], ["g1go", W(3, "down") - 2], ["g1host", W(3, "made") - 2], ["g1fin", Wn(3, "miami", 3) - 2],
  // 4: Game 2. GPT took Utah, Grok took Miami. Utah took the lead 3 times, and Miami took it back every time. Down 3 in the 4th, GPT went for it on 4th and 1 at Miami's 1-yard line. Stopped.
  ["g2", A(4)], ["g2lead", Wn(4, "utah", 2) - 2], ["g2goal", W(4, "down") - 2], ["g2stop", W(4, "stopped") - 4],
  // 5: Utah still went ahead, 37 to 33. Miami got the ball back with 1:55 left, 72 yards from the end zone. Grok called pass and hurry-up, and scored with 34 seconds left. Miami, 41 to 37.
  ["g2ahead", A(5)], ["g2drive", W(5, "grok") - 2], ["g2fin", Wn(5, "miami", 2) - 2],
  // 6: Game 3. Grok coached Utah against Gemini's Miami. Miami led 21 to 7. Then Utah scored on 6 straight possessions. Gemini went for it on 4th down twice in Utah territory and was stopped both times. Utah, 45 to 28, the only Utah win.
  ["g3", A(6)], ["g3lead", Wn(6, "miami", 2) - 2], ["g3run", W(6, "then") - 2], ["g3gem", W(6, "gemini") - 2], ["g3fin", Wn(6, "utah", 4) - 2],
  // 7: Game 4. Gemini coached Utah against Claude's Miami. Down 14 with 6:40 left, Gemini converted 4th and 10, scored, and made a 2-point try.
  //    It scored again with 1:55 left, down 6, and tried an onside kick. Miami got the ball, then turned it over. Utah's last throw missed. Miami, 41 to 35.
  ["g4", A(7)], ["g4down", W(7, "down") - 2], ["g4conv", W(7, "converted") - 2], ["g4again", W(7, "it") - 2], ["g4onside", W(7, "tried") - 2], ["g4to", Wn(7, "miami", 2) - 2], ["g4fin", Wn(7, "miami", 3) - 2],
  // 8: Final tally. The AI coaching Miami won 3 of 4. Grok won both of its games, the only AI that won with Utah. Gemini lost both.
  ["tal", A(8)], ["talG", W(8, "grok") - 2], ["talGem", W(8, "gemini") - 2],
  // 9: The real game kicks off tonight at 6:30 Central. Utah or Miami? Tell us in the comments.
  ["real", A(9)], ["q", W(9, "utah") - 2], ["vote", W(9, "tell") - 2],
];

// ---------------- the board's pages (sources: claims.md) ----------------
/** Fiesta Bowl release / ESPN scoreboard 20261230 (experiments/football/sources/2026/first-round/): Utah v Miami, CFP quarterfinal */
const TITLE = page("title", "FIESTA BOWL", ["UTAH", "VS", "MIAMI", "QUARTERFINAL"], [], "#16121a");
const WON3 = (hi: number[] = []) => page("won3", "4 AI COACHES", ["4 GAMES", "MIAMI: 3 WINS", "UTAH: 1 WIN"], hi, MIAMI_GREEN);
/** experiments/football/data/teams-2026.json: 13 games each, games through Dec 5 2026 */
const RATED = (hi: number[] = []) => page("rated", "THE RATINGS", ["THIS SEASON", "13 GAMES EACH", "THROUGH DEC. 5"], hi);
const CALLS = (hi: number[]) => page("calls", "THE AIS CALL", ["RUN OR PASS", "TEMPO", "DEFENSE GUESS", "4TH DOWNS", "2-POINT TRIES"], hi);
/** experiments/cfp/fiesta-2026/baseline.json: chart coaches both sides, 2,000 games, Miami 1,234 wins = 61.7 % */
const NOAI = (hi: number[] = []) => page("noai", "NO AI COACHING", ["2,000 GAMES", "MIAMI: 62%"], hi);
/** game-2.json: each time Utah went ahead, Miami's next score put it back in front (Utah-Miami) */
const LEADS = (hi: number[] = []) => page("leads", "GAME 2: UTAH LEADS", ["24-17, THEN 24-25", "30-25, THEN 30-33", "37-33, THEN 37-41"], hi, UTAH_RED);
/** game-3.json: Utah's possessions after 7-21, each one a score */
const SIX = (hi: number[] = []) => page("six", "GAME 3: UTAH SCORES", ["FG 10-21", "TD 17-21", "TD 24-21", "TD 31-21", "TD 38-21", "TD 45-28"], hi, UTAH_RED);
/** the four finals, Miami's coach first */
const TAL_MIA = (hi: number[] = []) => tally("talm", "COACHING MIAMI", [["GPT", "WON BY 20", AI_COL.gpt], ["GROK", "WON BY 4", AI_COL.grok], ["GEMINI", "LOST BY 17", AI_COL.gemini], ["CLAUDE", "WON BY 6", AI_COL.claude]], hi, MIAMI_GREEN);
const upto = (f: number, cues: number[]) => cues.filter((c) => f >= c).length;

const SPECS: Record<string, Spec> = {
  // ---------------- the hook ----------------
  coach0: (s, f) => COACHES(s, f, [UTC, "set"], [MIC, "set"], 1),
  title: (s, f) => SCREEN(s, f, TITLE),
  desk0: (s, f) => DESK(s, f, { "ai:grok": "grin" }, 1, W(0, "4")),
  both: (s, f) => LINE(s, f, 50, ["stern", "stern"], -1),
  won3: (s, f) => BOARD(s, f, WON3(f >= W(0, "3") ? [1] : []), 1, W(0, "3")),
  // ---------------- the teams ----------------
  utah: (s, f) => COACH(s, f, UTC, 6, "smile", 1, W(1, "13")),
  mia: (s, f) => COACH(s, f, MIC, -6, "grin", -1, W(1, "35")),
  rated: (s, f) => BOARD(s, f, RATED(f >= W(1, "through") ? [2] : []), -1),
  // ---------------- how it works ----------------
  sim: (s, f) => LINE(s, f, 40, ["stern", "stern"], 1),
  calls: (s, f) => { const n = upto(f, [W(2, "run"), W(2, "fast"), W(2, "defense"), W(2, "4th"), W(2, "2point")]); return BOARD(s, f, CALLS(n ? [n - 1] : []), -1); },
  noai: (s, f) => BOARD(s, f, NOAI(f >= W(2, "62") ? [1] : []), 1, W(2, "62")),
  // ---------------- game 1 ----------------
  g1: (s, f) => BOARD(s, f, SC(1, null, "CLAUDE v GPT"), -1),
  g1first: (s, f) => SCREEN(s, f, SC(1, [7, 0], "1ST QUARTER", 0), Wn(3, "utah", 2)),
  g1three: (s, f) => BOARD(s, f, SC(1, [7, 21], "2ND QUARTER", 1), -1, W(3, "3")),
  g1go: (s, f) => LINE(s, f, 33, ["firm", "stern"], 1, Wn(3, "3", 2)),
  g1host: (s, f) => HOST(s, f, "ai:claude", "grin", -1, W(3, "field")),
  g1fin: (s, f) => BOARD(s, f, FIN(1), 1, W(3, "38")),
  // ---------------- game 2 ----------------
  g2: (s, f) => BOARD(s, f, SC(2, null, "GPT v GROK"), -1),
  g2lead: (s, f) => BOARD(s, f, LEADS(f >= W(4, "every") ? [0, 1, 2] : []), 1, W(4, "every")),
  g2goal: (s, f) => LINE(s, f, 2, ["firm", "stern"], -1),
  g2stop: (s, f) => HOST(s, f, "ai:gpt", "stern", 1, W(4, "stopped")),
  g2ahead: (s, f) => BOARD(s, f, SC(2, [37, 33], f >= W(5, "155") ? "1:55 LEFT" : "4TH QUARTER", 0), -1, W(5, "37")),
  g2drive: (s, f) => RUN(s, f, "player@Miami:22:helmet", ["player@Utah:21:helmet", "player@Utah:31:helmet"], 38, 6, 1, W(5, "scored")),
  g2fin: (s, f) => BOARD(s, f, FIN(2), 1, W(5, "41")),
  // ---------------- game 3 ----------------
  g3: (s, f) => BOARD(s, f, SC(3, null, "GROK v GEMINI"), -1),
  g3lead: (s, f) => SCREEN(s, f, SC(3, [7, 21], "2ND QUARTER", 1), W(6, "21")),
  g3run: (s, f) => BOARD(s, f, SIX(f >= W(6, "straight") ? [0, 1, 2, 3, 4, 5] : []), -1, W(6, "6")),
  g3gem: (s, f) => HOST(s, f, "ai:gemini", "stern", 1, W(6, "stopped")),
  g3fin: (s, f) => BOARD(s, f, FIN(3), -1, W(6, "45")),
  // ---------------- game 4 ----------------
  g4: (s, f) => BOARD(s, f, SC(4, null, "GEMINI v CLAUDE"), 1),
  g4down: (s, f) => SCREEN(s, f, SC(4, [20, 34], "6:40 LEFT", 0), W(7, "14")),
  g4conv: (s, f) => LINE(s, f, 32, ["firm", "stern"], 1, W(7, "10")),
  g4again: (s, f) => BOARD(s, f, SC(4, [35, 41], "1:55 LEFT", 0), -1, W(7, "155")),
  g4onside: (s, f) => HOST(s, f, "ai:gemini", "firm", 1, W(7, "onside")),
  g4to: (s, f) => LINE(s, f, 32, ["stern", "firm"], -1),
  g4fin: (s, f) => BOARD(s, f, FIN(4), 1, Wn(7, "41", 1)),
  // ---------------- the tally ----------------
  tal: (s, f) => BOARD(s, f, TAL_MIA(f >= W(8, "3") ? [0, 1, 3] : []), -1, W(8, "3")),
  talG: (s, f) => BOARD(s, f, REC(f >= W(8, "both") ? [0] : []), 1, W(8, "both")),
  talGem: (s, f) => HOST(s, f, "ai:gemini", "stern", -1),
  // ---------------- the close ----------------
  real: (s, f) => SCREEN(s, f, TONIGHT),
  q: (s, f) => COACHES(s, f, [UTC, "set"], [MIC, "grin"], -1),
  // the last shot: Scalley to the right of where the subscribe card's character walks in
  vote: (s, f) => aside(COACH(s, f, UTC, 6, "smile", 1, -1), 0.3),
};
export const STORY = makeStory(CUTS, TOTAL, SPECS);
const B = (g: string) => STORY.SHOTS.find((x) => x.g === g)!.b;
const Af = (g: string) => STORY.SHOTS.find((x) => x.g === g)!.a;
const RED = "#d2262a", CARD_AT = TOTAL - 104;
export const ITEMS = (): Item[] => ([
  { key: "four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: Af("desk0") + 3, f1: B("desk0"), y: 18.6 },
  { key: "x-utah", kind: "pill", text: "UTAH 13-0", sub: "the last unbeaten team", f0: Af("utah") + 6, f1: B("utah"), y: 24.5, size: 80 },
  { key: "x-mia", kind: "pill", text: "MIAMI", sub: "beat Texas Tech 35-33, 2OT", f0: Af("mia") + 6, f1: B("mia"), y: 24.5, size: 80 },
  { key: "s-3for3", kind: "stamp", text: "3 FOR 3 ON 4TH DOWN", f0: Wn(3, "3", 2), f1: B("g1go"), y: 24, rot: -3, bg: "#ffd23a", fg: "#16121a", size: 90 },
  { key: "s-stop", kind: "stamp", text: "STOPPED AT THE 1", f0: W(4, "stopped"), f1: B("g2stop"), y: 24, rot: -3, bg: RED, fg: "#ffffff", size: 90 },
  { key: "x-drive", kind: "pill", text: "PASS + HURRY-UP", sub: "Grok, 72 yards out", f0: Af("g2drive") + 4, f1: B("g2drive"), y: 24.5, size: 76 },
  { key: "x-gem3", kind: "pill", text: "STOPPED TWICE", sub: "4th down, Utah territory", f0: W(6, "stopped"), f1: B("g3gem"), y: 24.5, size: 80 },
  { key: "s-only", kind: "stamp", text: "THE ONLY UTAH WIN", f0: W(6, "only"), f1: B("g3fin"), y: 24, rot: -3, bg: UTAH_RED, fg: "#ffffff", size: 90 },
  { key: "s-4and10", kind: "stamp", text: "4TH AND 10: MADE", f0: W(7, "10"), f1: B("g4conv"), y: 24, rot: -3, bg: "#ffd23a", fg: "#16121a", size: 90 },
  { key: "x-onside", kind: "pill", text: "GEMINI'S CALL", sub: "onside kick, down 6", f0: W(7, "onside"), f1: B("g4onside"), y: 24.5, size: 80 },
  { key: "x-to", kind: "pill", text: "MIAMI GOT IT", sub: "then turned it over", f0: Af("g4to") + 4, f1: B("g4to"), y: 24.5, size: 80 },
  { key: "x-gem0", kind: "pill", text: "GEMINI", sub: "0 wins in 2 games", f0: W(8, "lost"), f1: B("talGem"), y: 24.5, size: 90 },
  { key: "x-vote", kind: "pill", text: "UTAH OR MIAMI?", sub: "tell us in the comments", f0: Af("vote") + 4, f1: Math.min(B("vote"), CARD_AT), y: 24.5, size: 74 },
  // whose game is on screen
  { key: "t-g1", kind: "tag", text: "GAME 1", f0: Af("g1"), f1: B("g1fin"), y: 18.2, bg: "#16121a" },
  { key: "t-g2", kind: "tag", text: "GAME 2", f0: Af("g2"), f1: B("g2fin"), y: 18.2, bg: "#16121a" },
  { key: "t-g3", kind: "tag", text: "GAME 3", f0: Af("g3"), f1: B("g3fin"), y: 18.2, bg: "#16121a" },
  { key: "t-g4", kind: "tag", text: "GAME 4", f0: Af("g4"), f1: B("g4fin"), y: 18.2, bg: "#16121a" },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
export const CAPTION_MUTE: [number, number][] = [];
export type { ShotDef };
