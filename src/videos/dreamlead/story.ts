// "Alabama led the 0-16 Browns" (AIRunsEverything, a Short from run dream-1, game 3: Gemini coached 2017 Alabama, Claude
// coached the 2017 Browns). Same set and kit as the episode (../dream). Scores, counts and the quote on the board come from
// experiments/runs/dream-1/game-3.json; the sources, line by line: ../dream/claims.md.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, board, host, coach, coaches, line, aside, Item, Spec } from "../dream/kit";
import { page, AI_COL } from "../dream/paint";
import { SC, FIN } from "../dream/games";

const VIDEO = "DreamLead";
const { A, W } = cuesFor(SEG_TIMES, FPS, wordAt, words);
const BOARD = board(VIDEO), HOST = host(VIDEO), COACH = coach(VIDEO), COACHES = coaches(VIDEO), LINE = line(VIDEO);
const SABAN = "coach:Saban:headset", CLEC = "coach@Cleveland Browns:headset";
const CUTS: [string, number][] = [
  // 0: The 2017 national champions led the 0-16 Browns for most of a half. Here's how.
  ["hook", 0], ["cle", W(0, "for") - 2],
  // 1: Gemini coached Alabama. Claude coached the Browns. A simulation played every drive, and the AIs made every call.
  ["gm", A(1)], ["cl", W(1, "claude") - 2], ["sim", W(1, "a") - 2],
  // 2: Gemini's plan, in its own words: "As a massive underdog, running with a slow tempo minimizes our fit penalty and burns clock to shorten the game."
  ["plan", A(2)],
  // 3: Claude read Alabama as a running team and keyed on the run on 13 of 15 drives. Gemini called balanced on 10 of them.
  ["key", A(3)], ["bal", W(3, "gemini") - 2],
  // 4: The Browns turned it over, Alabama scored, and it was 7 to 0. Still Alabama, 7 to 6, with 2 minutes left in the half.
  ["to", A(4)], ["s70", W(4, "alabama") - 2], ["s76", W(4, "still") - 2],
  // 5: Then a Browns field goal with 1:21 left. 9 to 7 Browns. The Browns won the second half 28 to 3. Final: 37 to 10.
  ["fg", A(5)], ["half", W(5, "won") - 8], ["fin", W(5, "final") - 2],
  // 6: In the full episode, every AI coached both teams. Link below.
  ["end", A(6)],
];
/** game-3.json, Gemini's first drive call (Alabama, Q1 12:58): the whole "why", word for word */
const PLAN = page("gplan", "GEMINI'S PLAN", ["\"AS A MASSIVE", "UNDERDOG, RUNNING", "WITH A SLOW TEMPO", "...BURNS CLOCK TO", "SHORTEN THE GAME\""], [], AI_COL.gemini);
const SPECS: Record<string, Spec> = {
  hook: (s, f) => BOARD(s, f, SC(3, [7, 6], "2ND QUARTER", 0), 1, 8),
  cle: (s, f) => COACH(s, f, CLEC, -6, "nervous", -1, W(0, "half")),
  gm: (s, f) => HOST(s, f, "ai:gemini", "smile", 1, W(1, "alabama")),
  cl: (s, f) => HOST(s, f, "ai:claude", "stern", -1, W(1, "browns")),
  sim: (s, f) => LINE(s, f, 50, ["stern", "stern"], 1),
  plan: (s, f) => BOARD(s, f, PLAN, -1, W(2, "massive")),
  key: (s, f) => HOST(s, f, "ai:claude", "stern", 1, W(3, "13")),
  bal: (s, f) => HOST(s, f, "ai:gemini", "grin", -1, W(3, "10")),
  to: (s, f) => LINE(s, f, 38, ["grin", "nervous"], -1),
  s70: (s, f) => BOARD(s, f, SC(3, [7, 0], "1ST QUARTER", 0), 1, W(4, "7")),
  s76: (s, f) => BOARD(s, f, SC(3, [7, 6], "2ND QUARTER", 0), -1, W(4, "6")),
  fg: (s, f) => BOARD(s, f, SC(3, [7, 9], "1:21 LEFT IN THE HALF", 1), 1, W(5, "9")),
  half: (s, f) => COACHES(s, f, [SABAN, "dazed"], [CLEC, "grin"], -1, W(5, "28")),
  fin: (s, f) => BOARD(s, f, FIN(3), 1, W(5, "37")),
  end: (s, f) => aside(HOST(s, f, "ai:claude", "grin", 1, -1), 0.3),
};
export const STORY = makeStory(CUTS, TOTAL, SPECS);
const B = (g: string) => STORY.SHOTS.find((x) => x.g === g)!.b;
const Af = (g: string) => STORY.SHOTS.find((x) => x.g === g)!.a;
export const ITEMS = (): Item[] => ([
  { key: "x-cle", kind: "pill", text: "2017 BROWNS", sub: "0-16", f0: Af("cle") + 4, f1: B("cle"), y: 24.5, size: 80 },
  { key: "x-gm", kind: "pill", text: "GEMINI", sub: "coached Alabama", f0: Af("gm") + 4, f1: B("gm"), y: 24.5, size: 90 },
  { key: "x-cl", kind: "pill", text: "CLAUDE", sub: "coached the Browns", f0: Af("cl") + 4, f1: B("cl"), y: 24.5, size: 90 },
  { key: "x-key", kind: "pill", text: "GUESSED RUN", sub: "13 of 15 drives", f0: W(3, "13"), f1: B("key"), y: 24.5, size: 80 },
  { key: "x-bal", kind: "pill", text: "CALLED BALANCED", sub: "10 of 15 drives", f0: W(3, "10"), f1: B("bal"), y: 24.5, size: 76 },
  { key: "x-half", kind: "pill", text: "2ND HALF", sub: "Browns 28, Alabama 3", f0: Af("half") + 4, f1: B("half"), y: 24.5, size: 86 },
  { key: "t-g3", kind: "tag", text: "GAME 3", f0: 0, f1: B("fin"), y: 18.2, bg: "#16121a" },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
export const CAPTION_MUTE: [number, number][] = [];
