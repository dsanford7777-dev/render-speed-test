// "Claude ran into the wall it built" (AIRunsEverything, a Short from run dream-1: game 4, Claude coached 2017 Alabama
// against Grok's Browns; game 3, Claude coached the Browns against Gemini's Alabama). Same set and kit as the episode
// (../dream). Scores, counts and quotes come from experiments/runs/dream-1/game-4.json and game-3.json and teams.json;
// the sources, line by line: ../dream/claims.md.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, board, host, line, aside, Item, Spec } from "../dream/kit";
import { page, AI_COL } from "../dream/paint";
import { SC, FIN } from "../dream/games";

const VIDEO = "DreamWall";
const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
const BOARD = board(VIDEO), HOST = host(VIDEO), LINE = line(VIDEO);
const CUTS: [string, number][] = [
  // 0: Claude coached the 2017 national champions against the 0-16 Browns and scored 3 points.
  ["hook", 0], ["cl", W(0, "and") - 2],
  // 1: Its reason, drive after drive: running fits Alabama best, because its offense and its coaches both ran about 65% of the time.
  ["why", A(1)], ["share", W(1, "because") - 2],
  // 2: So it ran on 10 of 14 drives. Grok coached the Browns and guessed Alabama's call right on 10 of 14. Final: 34 to 3, the worst of the 4 Alabama games.
  ["ran", A(2)], ["grok", W(2, "grok") - 2], ["fin4", W(2, "final") - 2],
  // 3: In its other game, Claude coached the Browns against Gemini's Alabama. Now Claude was the one guessing, and it guessed run on 13 of 15 drives:
  //    "Alabama's offense and staff both run about 65% of the time."
  ["other", A(3)], ["guess", W(3, "now") - 2], ["q", W(3, "alabama's") - 2],
  // 4: This time the other coach dodged it. Gemini mostly called balanced, and Alabama even led 7 to 6 late in the half. Claude's Browns still won, 37 to 10.
  ["dodge", A(4)], ["led", W(4, "and") - 2], ["fin3", W(4, "claude's") - 2],
  // 5: In the full episode, every AI coached both teams. Link below.
  ["end", A(5)],
];
/** game-4.json, Claude's drive call at Q3 14:48 (Alabama, down 3-24): "Run has the smallest fit penalty (0.9 versus 1.6
 *  balanced and 4.1 pass) because our offense and staff both run about 65% of the time, ..." */
const WHY = page("cwhy", "CLAUDE'S REASON", ["\"RUN HAS THE", "SMALLEST FIT", "PENALTY ...\""], [], AI_COL.claude);
/** teams.json: 2017 Alabama offense run_share 0.648, staff run_share 0.648 */
const SHARE = (hi: number[] = []) => page("share", "2017 ALABAMA RUNS", ["OFFENSE: 65%", "COACHES: 65%"], hi, "#9e1b32");
/** game-3.json, Claude's defensive call at Q1 12:58 (the Browns): the start of its "why", word for word */
const Q = page("cq", "CLAUDE ON DEFENSE", ["\"ALABAMA'S OFFENSE", "AND STAFF BOTH", "RUN ABOUT 65%", "OF THE TIME ...\""], [], AI_COL.claude);
const SPECS: Record<string, Spec> = {
  hook: (s, f) => BOARD(s, f, SC(4, [3, 34], "FINAL", 0), 1, 8),
  cl: (s, f) => HOST(s, f, "ai:claude", "dazed", -1, W(0, "3")),
  why: (s, f) => BOARD(s, f, WHY, 1, W(1, "running")),
  share: (s, f) => BOARD(s, f, SHARE(f >= W(1, "65%") ? [0, 1] : []), -1, W(1, "65%")),
  ran: (s, f) => LINE(s, f, 40, ["firm", "grin"], 1, W(2, "10")),
  grok: (s, f) => HOST(s, f, "ai:grok", "grin", -1, Wn(2, "10", 2)),
  fin4: (s, f) => BOARD(s, f, FIN(4, 0), 1, W(2, "34")),
  other: (s, f) => BOARD(s, f, SC(3, null, "GEMINI v CLAUDE"), -1),
  guess: (s, f) => HOST(s, f, "ai:claude", "stern", 1, W(3, "13")),
  q: (s, f) => BOARD(s, f, Q, -1),
  dodge: (s, f) => HOST(s, f, "ai:gemini", "grin", 1, W(4, "dodged")),
  led: (s, f) => BOARD(s, f, SC(3, [7, 6], "2ND QUARTER", 0), -1, W(4, "7")),
  fin3: (s, f) => BOARD(s, f, FIN(3), 1, W(4, "37")),
  end: (s, f) => aside(HOST(s, f, "ai:claude", "smile", 1, -1), 0.3),
};
export const STORY = makeStory(CUTS, TOTAL, SPECS);
const B = (g: string) => STORY.SHOTS.find((x) => x.g === g)!.b;
const Af = (g: string) => STORY.SHOTS.find((x) => x.g === g)!.a;
export const ITEMS = (): Item[] => ([
  { key: "s-3", kind: "stamp", text: "3 POINTS", f0: W(0, "3"), f1: B("cl"), y: 24, rot: -3, bg: "#d2262a", fg: "#ffffff", size: 130 },
  { key: "x-ran", kind: "pill", text: "CALLED RUN", sub: "10 of 14 drives", f0: W(2, "10"), f1: B("ran"), y: 24.5, size: 80 },
  { key: "x-grok", kind: "pill", text: "GUESSED RIGHT", sub: "10 of 14 drives", f0: Wn(2, "10", 2), f1: B("grok"), y: 24.5, size: 80 },
  { key: "x-guess", kind: "pill", text: "GUESSED RUN", sub: "13 of 15 drives", f0: W(3, "13"), f1: B("guess"), y: 24.5, size: 80 },
  { key: "x-dodge", kind: "pill", text: "CALLED BALANCED", sub: "10 of 15 drives", f0: W(4, "balanced"), f1: B("dodge"), y: 24.5, size: 76 },
  { key: "t-g4", kind: "tag", text: "GAME 4: CLAUDE COACHED ALABAMA", f0: 0, f1: B("fin4"), y: 18.2, bg: AI_COL.claude },
  { key: "t-g3", kind: "tag", text: "GAME 3: CLAUDE COACHED THE BROWNS", f0: Af("other"), f1: B("fin3"), y: 18.2, bg: AI_COL.claude },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
export const CAPTION_MUTE: [number, number][] = [];
