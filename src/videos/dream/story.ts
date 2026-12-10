// "4 AIs Coached 2017 Alabama Against the 0-16 Browns" (AIRunsEverything): the episode's shots. Run dream-1
// (experiments/runs/dream-1): each AI coached 2017 Alabama once and the 2017 Cleveland Browns once in the shared football
// simulation; the Browns won all four games. The set is the shared football set (end zones, banners and crowd in the two
// teams' colours; no logos). Scores, counts and quotes on the board come from the run's game files; the sources, line by
// line: claims.md. A picture (a run, a line of players) illustrates a drive the files record; nobody's move is a claim.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, board, desk, host, coach, coaches, line, run, stadium, screen, aside, Item, Spec, ShotDef } from "./kit";
import { page, tally, AI_COL } from "./paint";
import { SC, FIN } from "./games";

const VIDEO = "Dream";
const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
const BOARD = board(VIDEO), DESK = desk(VIDEO), HOST = host(VIDEO), COACH = coach(VIDEO), COACHES = coaches(VIDEO), LINE = line(VIDEO), RUN = run(VIDEO), STADIUM = stadium(VIDEO), SCREEN = screen(VIDEO);
const SABAN = "coach:Saban:headset", CLEC = "coach@Cleveland Browns:headset";
const BAMA_RED = "#9e1b32", BROWN = "#472a08";

const CUTS: [string, number][] = [
  // 0: 4 AIs. The 2017 national champions, Alabama. The 2017 Cleveland Browns, who went 0 and 16. Every AI coached both teams. Alabama went 0 and 4.
  ["desk0", 0], ["saban", W(0, "the")], ["cle", Wn(0, "the", 2)], ["both", W(0, "every")], ["oh4", Wn(0, "alabama", 2) - 2],
  // 1: A simulation plays every drive. The AIs make the calls: run or pass, how fast, what the defense guesses, every 4th down, every 2-point try. 288 calls in all.
  ["sim", A(1)], ["calls", W(1, "the") - 2], ["n288", W(1, "288") - 2],
  // 2: How do you put an NFL team on a college scale? In 2016, handicapper Danny Sheridan made that year's Browns 27-point favorites over that year's Alabama.
  //    We set the gap so the simulation matches his line. With no AI coaching, these 2017 Browns beat this Alabama in 98% of 2,000 test games.
  ["scale", A(2)], ["line16", W(2, "in") - 2], ["gap", W(2, "we") - 2], ["noai", W(2, "with") - 2],
  // 3: Game 1. Grok coached Alabama against GPT's Browns. Alabama returned a punt for a touchdown, and in the 4th quarter it went for 2. 15 points, the most any AI got out of Alabama. It still lost, 38 to 15.
  ["g1", A(3)], ["g1pr", Wn(3, "alabama", 2) - 2], ["g1two", W(3, "and") - 2], ["g1pts", W(3, "15") - 2], ["g1fin", Wn(3, "it", 2) - 2],
  // 4: Game 2. GPT took Alabama and went for it on 4th down 6 times. Its reason, down 20 late: punting "effectively concedes the game." Browns, 37 to 10.
  ["g2", A(4)], ["g2go", W(4, "went") - 2], ["g2q", W(4, "its") - 2], ["g2fin", W(4, "browns") - 2],
  // 5: Game 3 was the scare. Gemini's Alabama scored first and led 7 to 0. Claude's Browns defense guessed run on 13 of 15 drives, because Alabama is a running team.
  //    Gemini called balanced on 10 of them instead. Alabama held the lead until a Browns field goal with 1:21 left in the half. Then the Browns won the second half 28 to 3.
  ["g3", A(5)], ["g3lead", W(5, "gemini's") - 2], ["g3key", W(5, "claude's") - 2], ["g3bal", W(5, "gemini") - 2], ["g3fg", Wn(5, "alabama", 3) - 2], ["g3half", W(5, "then") - 2],
  // 6: Game 4. Claude coached Alabama and called runs on 10 of 14 drives, because its numbers fit running best. Grok's Browns guessed Alabama's call right on 10 of 14. 3 points. 34 to 3, the worst Alabama result.
  ["g4", A(6)], ["g4run", W(6, "called") - 2], ["g4key", W(6, "grok's") - 2], ["g4fin", Wn(6, "3", 1) - 2],
  // 7: Final tally. Coaching the Browns, all 4 AIs won, by 23 to 31 points. Coaching Alabama, all 4 lost. Grok did best on both sides.
  ["tal", A(7)], ["talB", Wn(7, "coaching", 2) - 2], ["talG", W(7, "grok") - 2],
  // 8: So could the national champs beat the worst team in the NFL? 4 AIs, 4 tries: no. Which college team should play which NFL team next? Vote in the comments.
  ["q", A(8)], ["no", W(8, "4") - 2], ["vote", W(8, "which") - 2],
];

// ---------------- the board's pages (sources: claims.md) ----------------
const TITLE = page("title", "DREAM MATCHUP", ["2017 ALABAMA", "VS", "2017 BROWNS"], [], "#16121a");
const OH4 = (hi: number[] = []) => page("oh4", "ALABAMA", ["NATIONAL CHAMPS", "4 GAMES", "0 WINS"], hi, BAMA_RED);
const CALLS = (hi: number[]) => page("calls", "THE AIS CALL", ["RUN OR PASS", "TEMPO", "DEFENSE GUESS", "4TH DOWNS", "2-POINT TRIES"], hi);
/** CBS Sports, Nov 15 2016 (README-dream.md): Sheridan, asked by Paul Finebaum: Alabama would be a 27-point underdog to the Browns */
const LINE16 = (hi: number[] = []) => page("line16", "THE 2016 LINE", ["2016 BROWNS", "BY 27 OVER", "2016 ALABAMA"], hi, BROWN, "#ff3c00");
/** experiments/cfp/dream-2026/baseline.json: chart coaches both sides, 2,000 games, Browns 1,960 wins, 98.0 % */
const NOAI = (hi: number[] = []) => page("noai", "NO AI COACHING", ["2017 TEAMS", "2,000 GAMES", "BROWNS: 98%"], hi);
/** game-2.json, GPT's fourth-down call at Q4 6:33, down 10-30: "Down 20 with only 6:33 left, punting effectively concedes the game ..." */
const G2Q = (hi: number[] = []) => page("g2q", "GPT, DOWN 20", ["\"PUNTING", "EFFECTIVELY", "CONCEDES", "THE GAME\""], hi, AI_COL.gpt);
/** each AI's margin coaching the Browns / Alabama (the four finals) */
const TAL_CLE = (hi: number[] = []) => tally("talc", "COACHING THE BROWNS", [["GROK", "WON BY 31", AI_COL.grok], ["CLAUDE", "WON BY 27", AI_COL.claude], ["GEMINI", "WON BY 27", AI_COL.gemini], ["GPT", "WON BY 23", AI_COL.gpt]], hi, BROWN);
const TAL_BAMA = (hi: number[] = []) => tally("talb", "COACHING ALABAMA", [["GROK", "LOST BY 23", AI_COL.grok], ["GPT", "LOST BY 27", AI_COL.gpt], ["GEMINI", "LOST BY 27", AI_COL.gemini], ["CLAUDE", "LOST BY 31", AI_COL.claude]], hi, BAMA_RED);
/** how many of the cues have passed */
const upto = (f: number, cues: number[]) => cues.filter((c) => f >= c).length;

const SPECS: Record<string, Spec> = {
  // ---------------- the hook ----------------
  desk0: (s, f) => DESK(s, f, { "ai:gpt": "grin" }, 1),
  saban: (s, f) => COACH(s, f, SABAN, 6, "set", 1, W(0, "alabama")),
  cle: (s, f) => COACH(s, f, CLEC, -6, "nervous", -1, W(0, "16")),
  both: (s, f) => SCREEN(s, f, TITLE),
  oh4: (s, f) => BOARD(s, f, OH4(f >= W(0, "4") ? [2] : []), 1, Wn(0, "4", 2)),
  // ---------------- how it works ----------------
  sim: (s, f) => LINE(s, f, 50, ["stern", "stern"], 1),
  calls: (s, f) => { const n = upto(f, [W(1, "run"), W(1, "fast"), W(1, "defense"), W(1, "4th"), W(1, "2")]); return BOARD(s, f, CALLS(n ? [n - 1] : []), -1); },
  n288: (s, f) => DESK(s, f, { "ai:claude": "grin", "ai:grok": "stern" }, -1, W(1, "288")),
  // ---------------- the bridge ----------------
  scale: (s, f) => COACHES(s, f, [SABAN, "set"], [CLEC, "grin"], 1),
  line16: (s, f) => BOARD(s, f, LINE16(f >= W(2, "27") ? [1] : []), 1, W(2, "27")),
  gap: (s, f) => STADIUM(s, f, LINE16()),
  noai: (s, f) => BOARD(s, f, NOAI(f >= W(2, "98") ? [2] : []), -1, W(2, "98")),
  // ---------------- game 1 ----------------
  g1: (s, f) => BOARD(s, f, SC(1, null, "GROK v GPT"), 1),
  g1pr: (s, f) => RUN(s, f, "player@Alabama:9:helmet", ["player@Cleveland Browns:21:helmet", "player@Cleveland Browns:80:helmet"], 30, 12, 1),
  g1two: (s, f) => HOST(s, f, "ai:grok", "grin", 1, W(3, "2")),
  g1pts: (s, f) => BOARD(s, f, SC(1, [15, 31], "4TH QUARTER", 0), -1, W(3, "15")),
  g1fin: (s, f) => BOARD(s, f, FIN(1), 1, W(3, "38")),
  // ---------------- game 2 ----------------
  g2: (s, f) => BOARD(s, f, SC(2, null, "GPT v GEMINI"), -1),
  g2go: (s, f) => LINE(s, f, 62, ["firm", "grin"], 1, W(4, "6")),
  g2q: (s, f) => BOARD(s, f, G2Q(f >= W(4, "effectively") ? [1, 2, 3] : [0]), -1, W(4, "effectively")),
  g2fin: (s, f) => BOARD(s, f, FIN(2), 1, W(4, "37")),
  // ---------------- game 3 ----------------
  g3: (s, f) => BOARD(s, f, SC(3, null, "GEMINI v CLAUDE"), 1),
  g3lead: (s, f) => BOARD(s, f, SC(3, [7, 0], "1ST QUARTER", 0), -1, W(5, "7")),
  g3key: (s, f) => HOST(s, f, "ai:claude", "stern", 1, W(5, "13")),
  g3bal: (s, f) => HOST(s, f, "ai:gemini", "smile", -1, W(5, "10")),
  g3fg: (s, f) => f >= W(5, "1:21") - 4 ? BOARD(s, f, SC(3, [7, 9], "1:21 LEFT IN THE HALF", 1), 1, W(5, "1:21") - 4) : BOARD(s, f, SC(3, [7, 6], "2ND QUARTER", 0), 1),
  g3half: (s, f) => BOARD(s, f, FIN(3), -1, W(5, "28")),
  // ---------------- game 4 ----------------
  g4: (s, f) => BOARD(s, f, SC(4, null, "CLAUDE v GROK"), 1),
  g4run: (s, f) => LINE(s, f, 40, ["firm", "grin"], -1, W(6, "10")),
  g4key: (s, f) => HOST(s, f, "ai:grok", "grin", 1, Wn(6, "10", 2)),
  g4fin: (s, f) => BOARD(s, f, FIN(4), -1, W(6, "34")),
  // ---------------- the tally ----------------
  tal: (s, f) => BOARD(s, f, TAL_CLE(f >= W(7, "23") ? [0, 1, 2, 3] : []), 1, W(7, "23")),
  talB: (s, f) => BOARD(s, f, TAL_BAMA(f >= W(7, "lost") ? [0, 1, 2, 3] : []), -1, W(7, "lost")),
  talG: (s, f) => HOST(s, f, "ai:grok", "grin", 1, W(7, "best")),
  // ---------------- the close ----------------
  q: (s, f) => COACHES(s, f, [SABAN, "set"], [CLEC, "grin"], -1),
  no: (s, f) => DESK(s, f, { "ai:claude": "stern", "ai:gpt": "stern", "ai:grok": "grin", "ai:gemini": "stern" }, 1, W(8, "no")),
  // the last shot: Saban to the right of where the subscribe card's character walks in
  vote: (s, f) => aside(COACH(s, f, SABAN, 6, "smile", 1, -1), 0.3),
};
export const STORY = makeStory(CUTS, TOTAL, SPECS);
const B = (g: string) => STORY.SHOTS.find((x) => x.g === g)!.b;
const Af = (g: string) => STORY.SHOTS.find((x) => x.g === g)!.a;
const RED = "#d2262a", CARD_AT = TOTAL - 104;
export const ITEMS = (): Item[] => ([
  { key: "four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: 3, f1: B("desk0"), y: 18.6 },
  { key: "x-bama", kind: "pill", text: "2017 ALABAMA", sub: "national champions", f0: Af("saban") + 6, f1: B("saban"), y: 24.5, size: 80 },
  { key: "x-cle", kind: "pill", text: "2017 BROWNS", sub: "0-16", f0: Af("cle") + 6, f1: B("cle"), y: 24.5, size: 80 },
  { key: "s-288", kind: "stamp", text: "288 CALLS", f0: W(1, "288"), f1: B("n288"), y: 24, rot: -3, bg: "#ffd23a", fg: "#16121a", size: 120 },
  { key: "x-pr", kind: "pill", text: "PUNT RETURN TD", sub: "Alabama", f0: Af("g1pr") + 4, f1: B("g1pr"), y: 24.5, size: 70 },
  { key: "x-two", kind: "pill", text: "WENT FOR 2", sub: "it was good", f0: Af("g1two") + 6, f1: B("g1two"), y: 24.5, size: 80 },
  { key: "s-6", kind: "stamp", text: "WENT FOR IT 6 TIMES", f0: W(4, "6"), f1: B("g2go"), y: 24, rot: -3, bg: RED, fg: "#ffffff", size: 90 },
  { key: "x-key", kind: "pill", text: "GUESSED RUN", sub: "13 of 15 drives", f0: W(5, "13"), f1: B("g3key"), y: 24.5, size: 80 },
  { key: "x-bal", kind: "pill", text: "CALLED BALANCED", sub: "10 of 15 drives", f0: W(5, "10"), f1: B("g3bal"), y: 24.5, size: 76 },
  { key: "x-run", kind: "pill", text: "CALLED RUN", sub: "10 of 14 drives", f0: W(6, "10"), f1: B("g4run"), y: 24.5, size: 80 },
  { key: "x-g4k", kind: "pill", text: "GUESSED RIGHT", sub: "10 of 14 drives", f0: Wn(6, "10", 2), f1: B("g4key"), y: 24.5, size: 80 },
  { key: "x-best", kind: "pill", text: "GROK", sub: "best on both sides", f0: W(7, "best"), f1: B("talG"), y: 24.5, size: 90 },
  { key: "s-no", kind: "stamp", text: "0 FOR 4", f0: Af("no") + 6, f1: B("no"), y: 24, rot: -3, bg: RED, fg: "#ffffff", size: 130 },
  { key: "x-vote", kind: "pill", text: "NEXT MATCHUP?", sub: "vote in the comments", f0: Af("vote") + 4, f1: Math.min(B("vote"), CARD_AT), y: 24.5, size: 74 },
  // whose game is on screen
  { key: "t-g1", kind: "tag", text: "GAME 1", f0: Af("g1"), f1: B("g1fin"), y: 18.2, bg: "#16121a" },
  { key: "t-g2", kind: "tag", text: "GAME 2", f0: Af("g2"), f1: B("g2fin"), y: 18.2, bg: "#16121a" },
  { key: "t-g3", kind: "tag", text: "GAME 3", f0: Af("g3"), f1: B("g3half"), y: 18.2, bg: "#16121a" },
  { key: "t-g4", kind: "tag", text: "GAME 4", f0: Af("g4"), f1: B("g4fin"), y: 18.2, bg: "#16121a" },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
export const CAPTION_MUTE: [number, number][] = [];
export type { ShotDef };
