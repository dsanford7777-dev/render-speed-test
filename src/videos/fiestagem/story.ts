// "Gemini Went for It 6 Times. Then It Needed an Onside Kick." (AIRunsEverything, Short 2 of the Fiesta Bowl episode): the
// shots. Run fiesta-1, game 4 (experiments/runs/fiesta-1/game-4.json): Gemini coached Utah against Claude's Miami. Sources: ../fiesta/claims.md.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, board, host, coach, coaches, line, run, screen, aside, Item, Spec, ShotDef } from "../fiesta/kit";
import { SC, FIN } from "../fiesta/games";
import { page } from "../fiesta/paint";
import { TONIGHT, QUOTE, UTAH_RED, UTC, MIC } from "../fiesta/pages";

const VIDEO = "FiestaGem";
const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
const BOARD = board(VIDEO), HOST = host(VIDEO), COACH = coach(VIDEO), COACHES = coaches(VIDEO), LINE = line(VIDEO), RUN = run(VIDEO), SCREEN = screen(VIDEO);

const CUTS: [string, number][] = [
  // 0: 4 AIs coached this year's Fiesta Bowl, Utah against Miami. In game 4, Gemini coached Utah, and it went for it on 4th down 6 times.
  ["coaches0", 0], ["gem", W(0, "gemini") - 2], ["six", W(0, "went") - 2],
  // 1: On its first drive, it went for it twice inside Miami's 20. The second try was stopped.
  ["first", A(1)],
  // 2: Down 14 with 6:40 left, it faced 4th and 10 at Miami's 32. A field goal, it wrote, "still leaves us down two scores." It went for it. 20 yards. Touchdown. Then 2 points. Good.
  ["sc", A(2)], ["q", W(2, "a") - 2], ["go", Wn(2, "it", 3) - 2], ["two", W(2, "then") - 2],
  // 3: Claude's Miami answered with a 75-yard touchdown. Down 13, Gemini went for it on 4th and 1, then 4th and 6, near the goal line. It made both. Touchdown. Down 6, 1:55 left.
  ["ans", A(3)], ["goal", W(3, "gemini") - 2], ["sc3", Wn(3, "down", 2) - 2],
  // 4: It tried an onside kick, writing that it had a "15% chance." Miami got the ball at Utah's 47, then turned it over. 58 seconds, 68 yards. The last throw to the end zone missed. Miami, 41 to 35.
  ["onside", A(4)], ["to", W(4, "miami") - 2], ["heave", W(4, "58") - 2], ["fin", Wn(4, "miami", 2) - 2],
  // 5: Gemini lost both of its games. The real game is tonight. Would you have kicked it deep? Tell us in the comments.
  ["rec", A(5)], ["real", W(5, "the") - 2], ["vote", W(5, "would") - 2],
];

/** game-4.json: Gemini's (Utah's) fourth-down calls: 6 "go" (4 made), 2 field goals, 1 punt */
const SIX = (hi: number[] = []) => page("gem6", "GEMINI ON 4TH DOWN", ["WENT FOR IT", "6 TIMES"], hi, UTAH_RED);
/** game-4.json, Gemini's fourth-down call at Q4 6:40: "... a 49-yard field goal only has around a 54% chance and still leaves us down two scores ..." */
const QFG = (hi: number[] = []) => QUOTE("qfg", "GEMINI, DOWN 14", ["\"STILL LEAVES", "US DOWN", "TWO SCORES\""], "gemini", hi);

const SPECS: Record<string, Spec> = {
  coaches0: (s, f) => COACHES(s, f, [UTC, "set"], [MIC, "set"], 1),
  gem: (s, f) => HOST(s, f, "ai:gemini", "firm", -1, W(0, "utah")),
  six: (s, f) => BOARD(s, f, SIX(f >= W(0, "6") ? [1] : []), 1, W(0, "6")),
  first: (s, f) => LINE(s, f, 86, ["firm", "stern"], -1, W(1, "stopped")),
  sc: (s, f) => BOARD(s, f, SC(4, [20, 34], "6:40 LEFT", 0), 1, W(2, "14")),
  q: (s, f) => BOARD(s, f, QFG(f >= W(2, "still") ? [0, 1, 2] : []), -1, W(2, "two")),
  go: (s, f) => RUN(s, f, "player@Utah:21:helmet", ["player@Miami:22:helmet", "player@Miami:7:helmet"], 66, 92, -1, W(2, "touchdown")),
  two: (s, f) => BOARD(s, f, SC(4, [28, 34], "2-POINT TRY GOOD", 0), 1, W(2, "good")),
  ans: (s, f) => RUN(s, f, "player@Miami:22:helmet", ["player@Utah:31:helmet", "player@Utah:21:helmet"], 60, 4, 1, W(3, "75")),
  goal: (s, f) => LINE(s, f, 93, ["firm", "stern"], 1, W(3, "both")),
  sc3: (s, f) => BOARD(s, f, SC(4, [35, 41], "1:55 LEFT", 0), -1, W(3, "155")),
  onside: (s, f) => HOST(s, f, "ai:gemini", "firm", 1, W(4, "15")),
  to: (s, f) => LINE(s, f, 47, ["stern", "firm"], -1, W(4, "turned")),
  heave: (s, f) => LINE(s, f, 32, ["firm", "stern"], 1, W(4, "missed")),
  fin: (s, f) => BOARD(s, f, FIN(4), -1, W(4, "41")),
  rec: (s, f) => HOST(s, f, "ai:gemini", "stern", 1),
  real: (s, f) => SCREEN(s, f, TONIGHT),
  vote: (s, f) => aside(COACH(s, f, UTC, 6, "smile", 1, -1), 0.3),
};
export const STORY = makeStory(CUTS, TOTAL, SPECS);
const B = (g: string) => STORY.SHOTS.find((x) => x.g === g)!.b;
const Af = (g: string) => STORY.SHOTS.find((x) => x.g === g)!.a;
const RED = "#d2262a", CARD_AT = TOTAL - 104;
export const ITEMS = (): Item[] => ([
  { key: "four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: 3, f1: B("coaches0"), y: 18.6 },
  { key: "x-gem", kind: "pill", text: "GEMINI", sub: "coaching Utah", f0: Af("gem") + 4, f1: B("gem"), y: 24.5, size: 90 },
  { key: "s-first", kind: "stamp", text: "STOPPED AT THE 11", f0: W(1, "stopped"), f1: B("first"), y: 24, rot: -3, bg: RED, fg: "#ffffff", size: 90 },
  { key: "s-20", kind: "stamp", text: "4TH AND 10: 20 YARDS", f0: W(2, "20"), f1: B("go"), y: 24, rot: -3, bg: "#ffd23a", fg: "#16121a", size: 90 },
  { key: "x-ans", kind: "pill", text: "75-YARD TD", sub: "Claude's Miami", f0: Af("ans") + 4, f1: B("ans"), y: 24.5, size: 80 },
  { key: "s-both", kind: "stamp", text: "4TH DOWN: 2 FOR 2", f0: W(3, "both"), f1: B("goal"), y: 24, rot: -3, bg: "#ffd23a", fg: "#16121a", size: 90 },
  { key: "x-onside", kind: "pill", text: "ONSIDE KICK", sub: "\"15% chance\"", f0: Af("onside") + 4, f1: B("onside"), y: 24.5, size: 80 },
  { key: "x-to", kind: "pill", text: "MIAMI'S BALL", sub: "then a turnover", f0: Af("to") + 4, f1: B("to"), y: 24.5, size: 80 },
  { key: "x-rec", kind: "pill", text: "GEMINI", sub: "0 wins in 2 games", f0: Af("rec") + 4, f1: B("rec"), y: 24.5, size: 90 },
  { key: "x-vote", kind: "pill", text: "ONSIDE OR DEEP?", sub: "tell us in the comments", f0: Af("vote") + 4, f1: Math.min(B("vote"), CARD_AT), y: 24.5, size: 74 },
  { key: "t-g4", kind: "tag", text: "GAME 4", f0: Af("first"), f1: B("fin"), y: 18.2, bg: "#16121a" },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.size }));
export const CAPTION_MUTE: [number, number][] = [];
export type { ShotDef };
