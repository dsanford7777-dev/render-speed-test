// "The Punt Worked. Then GPT Went 96 Yards." (AIRunsEverything, a Short from run draft-2, the final: GPT against
// Gemini). Same set and kit as the episode (../draft). Scores, clocks, downs and the quotes on the board come from
// experiments/runs/draft-2/final.json; the teams from draft.json. Sources, line by line: ../draft/claims.md.
// The field: GPT's end zone (Florida State's colours) is the home one, so Gemini's offense attacks toward it.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, kitFor, aside, Item, Spec } from "../draft/kit";
import { page, AI_COL } from "../draft/paint";
import { SC, FIN, SCHOOL } from "../draft/games";

const VIDEO = "DraftPunt";
const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
const { BOARD, DESK, HOST, COACH, SQUAD, LINE, RUN } = kitFor(VIDEO);
const teamsFor = (): [string, string] => [SCHOOL.gpt.off, SCHOOL.gemini.off];
const TEX = SCHOOL.gemini.off, UGA = SCHOOL.gemini.def, FSU = SCHOOL.gpt.off, ALA = SCHOOL.gpt.def;

const CUTS: [string, number][] = [
  // 0: 4 AIs drafted college football dream teams and played for a title. In the final, Gemini called a punt that worked exactly as planned. Then came 96 yards.
  ["hook", 0], ["gem", W(0, "in") - 2], ["punt", Wn(0, "a", 2) - 2], ["then", W(0, "then") - 2],
  // 1: The final: GPT against Gemini. GPT had 2013 Florida State's offense and 2011 Alabama's defense. Gemini had 2005 Texas's offense and 2021 Georgia's defense.
  ["f", A(1)], ["fsu", Wn(1, "gpt", 2) - 2], ["ala", W(1, "2011") - 2], ["tex", Wn(1, "gemini", 2) - 2], ["uga", W(1, "2021") - 2],
  // 2: 10 minutes left. GPT led 14 to 13. Gemini had 4th and 6 at GPT's 48, and punted. Its plan: pin them deep, around their own 10-yard line.
  ["ten", A(2)], ["four", W(2, "gemini") - 2], ["punted", Wn(2, "and", 2) - 2], ["plan", W(2, "its") - 2],
  // 3: The punt was better than that. GPT started at its own 4. Then Florida State's offense scored a 96-yard touchdown. The drive took 57 seconds.
  ["better", A(3)], ["own4", W(3, "gpt") - 2], ["td", W(3, "then") - 2], ["sc", Wn(3, "the", 2) - 2],
  // 4: Now down 8, Gemini went for it on 4th and 1 from its own 34, writing that it had "roughly an 80% chance." Stopped.
  ["d8", A(4)], ["go", W(4, "4th") - 2], ["q", W(4, "writing") - 2], ["stop", W(4, "stopped") - 2],
  // 5: It got one more drive, to GPT's 15. 4th and 7, under 4 minutes left. It went for it again. Alabama's defense stopped it. GPT won the title, 21 to 13.
  ["more", W(5, "one") - 2], ["47", W(5, "4th") - 2], ["again", Wn(5, "it", 2) - 2], ["bama", W(5, "alabama's") - 2], ["won", W(5, "gpt") - 2],
  // 6: Punt, or go for it? What would you have called? Tell us in the comments.
  ["ask", A(6)],
];

// ---------------- the board's pages (check_video_draft.py reads the page() lines back) ----------------
/** final.json, Gemini's fourth-down call at Q4 10:12 (fourth and 6, 48 yards from the goal line) */
const PQ = (hi: number[] = []) => page("pq", "GEMINI, 4TH AND 6", ["\"PUNTING PINS", "THEM DEEP AROUND", "THEIR OWN", "10-YARD LINE\""], hi, AI_COL.gemini);
/** final.json, Gemini's fourth-down call at Q4 8:06 (fourth and 1, 66 yards from the goal line) */
const GQ = (hi: number[] = []) => page("g80", "GEMINI, 4TH AND 1", ["\"ROUGHLY", "AN 80%", "CHANCE\""], hi, AI_COL.gemini);

const SPECS: Record<string, Spec> = {
  hook: (s, f) => DESK(s, f, { "ai:gpt": "smile", "ai:gemini": "smile" }, 1),
  gem: (s, f) => HOST(s, f, "ai:gemini", "firm", -1, W(0, "gemini")),
  punt: (s, f) => LINE(s, f, TEX, ALA, 48, ["stern", "stern"], 1, W(0, "punt"), true),
  then: (s, f) => RUN(s, f, FSU, UGA, 10, 60, W(0, "96")),
  f: (s, f) => BOARD(s, f, SC("f", null, "GPT v GEMINI"), 1),
  fsu: (s, f) => SQUAD(s, f, FSU, 30, "firm", 1, W(1, "2013") + 4),
  ala: (s, f) => SQUAD(s, f, ALA, 14, "stern", -1, W(1, "2011") + 4),
  tex: (s, f) => SQUAD(s, f, TEX, 70, "firm", -1, W(1, "2005") + 4),
  uga: (s, f) => SQUAD(s, f, UGA, 86, "stern", 1, W(1, "2021") + 4),
  ten: (s, f) => BOARD(s, f, SC("f", [14, 13], "10:12 LEFT", 0), -1, W(2, "14")),
  four: (s, f) => LINE(s, f, TEX, ALA, 48, ["stern", "stern"], 1, W(2, "6"), true),
  punted: (s, f) => HOST(s, f, "ai:gemini", "stern", -1, W(2, "punted")),
  plan: (s, f) => BOARD(s, f, PQ(f >= W(2, "pin") ? [0, 1, 2, 3] : []), 1, W(2, "pin")),
  better: (s, f) => HOST(s, f, "ai:gemini", "smile", -1, W(3, "better")),
  own4: (s, f) => LINE(s, f, FSU, UGA, 5, ["firm", "stern"], 1, W(3, "4")),
  td: (s, f) => RUN(s, f, FSU, UGA, 10, 60, W(3, "96-yard")),
  sc: (s, f) => BOARD(s, f, SC("f", [21, 13], "9:07 LEFT", 0), -1, W(3, "57")),
  d8: (s, f) => HOST(s, f, "ai:gemini", "nervous", 1, W(4, "8")),
  go: (s, f) => LINE(s, f, TEX, ALA, 66, ["firm", "stern"], -1, W(4, "1"), true),
  q: (s, f) => BOARD(s, f, GQ(f >= W(4, "roughly") ? [0, 1, 2] : []), 1, W(4, "roughly")),
  stop: (s, f) => LINE(s, f, TEX, ALA, 66, ["nervous", "grin"], 1, W(4, "stopped"), true),
  more: (s, f) => RUN(s, f, TEX, ALA, 36, 16),
  47: (s, f) => LINE(s, f, TEX, ALA, 15, ["firm", "stern"], -1, W(5, "7"), true),
  again: (s, f) => HOST(s, f, "ai:gemini", "firm", 1, W(5, "again")),
  bama: (s, f) => SQUAD(s, f, ALA, 12, "grin", -1, W(5, "stopped")),
  won: (s, f) => BOARD(s, f, FIN("f"), 1, W(5, "21")),
  // the last shot: Gemini on the sideline, to the right of where the subscribe card's character walks in
  ask: (s, f) => aside(COACH(s, f, "ai:gemini", 6, "smile", 1, -1), 0.3),
};
export const STORY = makeStory(CUTS, TOTAL, SPECS, teamsFor);
const B = (g: string) => STORY.SHOTS.find((x) => x.g === g)!.b;
const Af = (g: string) => STORY.SHOTS.find((x) => x.g === g)!.a;
const RED = "#d2262a";
export const ITEMS = (): Item[] => ([
  { key: "four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: 8, f1: B("hook"), y: 18.6 },
  { key: "x-punt", kind: "pill", text: "THE PUNT", sub: "4th quarter of the final", f0: Af("punt") + 6, f1: B("punt"), y: 24.5, size: 90 },
  { key: "s-96a", kind: "stamp", text: "96 YARDS", f0: W(0, "96"), f1: B("then"), y: 24, rot: -3, bg: "#ffd23a", fg: "#16121a", size: 130 },
  { key: "x-fsu", kind: "pill", text: "2013 FLORIDA STATE", sub: "GPT's offense", f0: Af("fsu") + 6, f1: B("fsu"), y: 24.5, size: 64 },
  { key: "x-ala", kind: "pill", text: "2011 ALABAMA", sub: "GPT's defense", f0: Af("ala") + 6, f1: B("ala"), y: 24.5, size: 80 },
  { key: "x-tex", kind: "pill", text: "2005 TEXAS", sub: "Gemini's offense", f0: Af("tex") + 6, f1: B("tex"), y: 24.5, size: 84 },
  { key: "x-uga", kind: "pill", text: "2021 GEORGIA", sub: "Gemini's defense", f0: Af("uga") + 6, f1: B("uga"), y: 24.5, size: 80 },
  { key: "x-4th6", kind: "pill", text: "4TH AND 6", sub: "at GPT's 48", f0: Af("four") + 6, f1: B("four"), y: 24.5, size: 84 },
  { key: "x-punted", kind: "pill", text: "GEMINI PUNTED", sub: "down 1, 10:12 left", f0: Af("punted") + 6, f1: B("punted"), y: 24.5, size: 76 },
  { key: "x-own4", kind: "pill", text: "GPT'S BALL", sub: "at its own 4", f0: Af("own4") + 6, f1: B("own4"), y: 24.5, size: 84 },
  { key: "s-96", kind: "stamp", text: "96 YARDS", f0: W(3, "96-yard"), f1: B("td"), y: 24, rot: -3, bg: "#ffd23a", fg: "#16121a", size: 130 },
  { key: "x-d8", kind: "pill", text: "DOWN 8", sub: "Gemini's ball", f0: Af("d8") + 6, f1: B("d8"), y: 24.5, size: 90 },
  { key: "x-4th1", kind: "pill", text: "4TH AND 1", sub: "at its own 34", f0: Af("go") + 6, f1: B("go"), y: 24.5, size: 84 },
  { key: "s-stop", kind: "stamp", text: "STOPPED", f0: W(4, "stopped"), f1: B("stop"), y: 24, rot: -3, bg: RED, fg: "#ffffff", size: 130 },
  { key: "x-4th7", kind: "pill", text: "4TH AND 7", sub: "at GPT's 15, 3:47 left", f0: Af("47") + 6, f1: B("47"), y: 24.5, size: 84 },
  { key: "x-again", kind: "pill", text: "WENT FOR IT", sub: "again", f0: Af("again") + 6, f1: B("again"), y: 24.5, size: 84 },
  { key: "s-stop2", kind: "stamp", text: "STOPPED", f0: W(5, "stopped"), f1: B("bama"), y: 24, rot: -3, bg: RED, fg: "#ffffff", size: 130 },
  { key: "t-f", kind: "tag", text: "THE FINAL", f0: Af("f"), f1: B("won"), y: 18.2, bg: "#16121a" },
] as Item[]).filter((i) => i.f1 - i.f0 >= 18)
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
export const CAPTION_MUTE: [number, number][] = [];
