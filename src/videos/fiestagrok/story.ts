// "Grok Gave Utah the Ball. Then It Went 72 Yards." (AIRunsEverything, Short 1 of the Fiesta Bowl episode): the shots.
// Run fiesta-1, game 2 (experiments/runs/fiesta-1/game-2.json): Grok coached Miami against GPT's Utah. Sources: ../fiesta/claims.md.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, board, desk, host, coach, line, run, screen, aside, Item, Spec, ShotDef } from "../fiesta/kit";
import { SC, FIN } from "../fiesta/games";
import { TONIGHT, REC, QUOTE, MIC } from "../fiesta/pages";

const VIDEO = "FiestaGrok";
const { A, W } = cuesFor(SEG_TIMES, FPS, wordAt, words);
const BOARD = board(VIDEO), DESK = desk(VIDEO), HOST = host(VIDEO), COACH = coach(VIDEO), LINE = line(VIDEO), RUN = run(VIDEO), SCREEN = screen(VIDEO);

const CUTS: [string, number][] = [
  // 0: 4 AIs coached this year's Fiesta Bowl in a football simulation. In game 2, Grok coached Miami against GPT's Utah, and one of its calls handed Utah the ball at midfield.
  ["desk0", 0], ["grok", W(0, "grok") - 2], ["mid", W(0, "one") - 2],
  // 1: Miami led 33 to 30 with 6:33 left. 4th and 10 at Utah's 49. Grok went for it, writing that it had a "65%+" chance. Stopped.
  ["sc1", A(1)], ["go", W(1, "4th") - 2], ["q65", W(1, "grok") - 2],
  // 2: Utah drove for a touchdown and led 37 to 33. Miami got the ball back with 1:55 left, 72 yards from the end zone.
  ["utd", A(2)], ["sc2", W(2, "miami") - 2],
  // 3: Grok called pass and hurry-up. Its reason: "only a touchdown wins." A 36-yard touchdown, with 34 seconds left.
  ["call", A(3)], ["why", W(3, "its") - 2], ["td", W(3, "a") - 2],
  // 4: Then it went for 2, so a field goal could not tie it. Good. Utah's last throw to the end zone missed. Miami, 41 to 37.
  ["two", A(4)], ["heave", W(4, "utahs") - 2], ["fin", W(4, "miami") - 2],
  // 5: Grok won both of its games, the only AI that did. The real game is tonight. Utah or Miami? Tell us in the comments.
  ["rec", A(5)], ["real", W(5, "the") - 2], ["vote", W(5, "utah") - 2],
];

/** game-2.json, Grok's fourth-down call at Q4 6:33 (Miami up 33-30, 4th and 10 at Utah's 49): "... gives ~65%+ conversion probability ..." */
const Q65 = (hi: number[] = []) => QUOTE("q65", "GROK, 4TH AND 10", ["\"~65%+", "CONVERSION", "PROBABILITY\""], "grok", hi);
/** game-2.json, Grok's drive call at Q4 1:55: "Down four with 1:55 and 72 yards to go, only a touchdown wins, ..." */
const QTD = (hi: number[] = []) => QUOTE("qtd", "GROK, DOWN 4", ["\"ONLY A", "TOUCHDOWN", "WINS\""], "grok", hi);

const SPECS: Record<string, Spec> = {
  desk0: (s, f) => DESK(s, f, { "ai:grok": "grin" }, 1),
  grok: (s, f) => HOST(s, f, "ai:grok", "grin", -1, W(0, "miami")),
  mid: (s, f) => LINE(s, f, 49, ["firm", "stern"], 1),
  sc1: (s, f) => BOARD(s, f, SC(2, [30, 33], "6:33 LEFT", 1), -1, W(1, "33")),
  go: (s, f) => LINE(s, f, 49, ["stern", "firm"], -1, W(1, "10")),
  q65: (s, f) => BOARD(s, f, Q65(f >= W(1, "65") ? [0] : []), 1, W(1, "65")),
  utd: (s, f) => RUN(s, f, "player@Utah:21:helmet", ["player@Miami:22:helmet", "player@Miami:7:helmet"], 62, 94, -1, W(2, "touchdown")),
  sc2: (s, f) => BOARD(s, f, SC(2, [37, 33], f >= W(2, "155") ? "1:55 LEFT" : "4TH QUARTER", 0), 1, W(2, "155")),
  call: (s, f) => HOST(s, f, "ai:grok", "firm", 1),
  why: (s, f) => BOARD(s, f, QTD(f >= W(3, "touchdown") ? [0, 1, 2] : []), -1, W(3, "wins")),
  td: (s, f) => RUN(s, f, "player@Miami:22:helmet", ["player@Utah:31:helmet", "player@Utah:21:helmet"], 38, 4, 1, W(3, "34")),
  two: (s, f) => LINE(s, f, 3, ["firm", "stern"], 1, W(4, "good")),
  heave: (s, f) => LINE(s, f, 40, ["stern", "grin"], -1, W(4, "missed")),
  fin: (s, f) => BOARD(s, f, FIN(2), 1, W(4, "41")),
  rec: (s, f) => BOARD(s, f, REC(f >= W(5, "both") ? [0] : []), -1, W(5, "both")),
  real: (s, f) => SCREEN(s, f, TONIGHT),
  vote: (s, f) => aside(COACH(s, f, MIC, 6, "grin", 1, -1), 0.3),
};
export const STORY = makeStory(CUTS, TOTAL, SPECS);
const B = (g: string) => STORY.SHOTS.find((x) => x.g === g)!.b;
const Af = (g: string) => STORY.SHOTS.find((x) => x.g === g)!.a;
const RED = "#d2262a", CARD_AT = TOTAL - 104;
export const ITEMS = (): Item[] => ([
  { key: "four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: 3, f1: B("desk0"), y: 18.6 },
  { key: "x-mid", kind: "pill", text: "MIAMI UP 3", sub: "Grok coaching", f0: Af("mid") + 4, f1: B("mid"), y: 24.5, size: 80 },
  { key: "s-stop", kind: "stamp", text: "STOPPED", f0: W(1, "stopped"), f1: B("q65"), y: 24, rot: -3, bg: RED, fg: "#ffffff", size: 130 },
  { key: "x-utd", kind: "pill", text: "UTAH TOUCHDOWN", sub: "37-33", f0: Af("utd") + 4, f1: B("utd"), y: 24.5, size: 76 },
  { key: "x-call", kind: "pill", text: "PASS + HURRY-UP", sub: "72 yards to go", f0: Af("call") + 4, f1: B("call"), y: 24.5, size: 76 },
  { key: "s-td", kind: "stamp", text: "36-YARD TD", f0: W(3, "touchdown"), f1: B("td"), y: 24, rot: -3, bg: "#ffd23a", fg: "#16121a", size: 120 },
  { key: "s-two", kind: "stamp", text: "2-POINT TRY: GOOD", f0: W(4, "good"), f1: B("two"), y: 24, rot: -3, bg: "#ffd23a", fg: "#16121a", size: 90 },
  { key: "x-vote", kind: "pill", text: "UTAH OR MIAMI?", sub: "tell us in the comments", f0: Af("vote") + 4, f1: Math.min(B("vote"), CARD_AT), y: 24.5, size: 74 },
  { key: "t-g2", kind: "tag", text: "GAME 2", f0: Af("sc1"), f1: B("fin"), y: 18.2, bg: "#16121a" },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.size }));
export const CAPTION_MUTE: [number, number][] = [];
export type { ShotDef };
