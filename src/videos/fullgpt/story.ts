// "GPT with every number: 0 for 3" (AIRunsEverything Short): the shots, on the shared football set (kit ../fullfb). The
// pictures illustrate GPT-6.1 Terra's saved answers in runs cfp-norank-1 and cfp-fulldata-1 and the full-data pack;
// coaches in their teams' colours stand for the teams named, and nothing a coach or a host does is a claim of its own.
// Every number: experiments/cfp/check_video_full.py; sources: claims.md.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, bracket, desk, host, coach, screen, Item, Spec, Vid } from "../fullfb/kit";
import { asBoard } from "../fullfb/bracket";
import { AI_COL } from "../fullfb/paint";
import { fb, nr, PACKS, GPTV, GPTOUT, TTGPT, ORST } from "../fullfb/boards";

const VID: Vid = { name: "FullGpt", teams: ["Texas Tech", "Oregon State"] };
const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
const BR = bracket(VID), DESK = desk(VID), HOST = host(VID), COACH = coach(VID), SCREEN = screen(VID);
const MCGUIRE = "coach:McGuire:headset", ORSU = "coach@Oregon State:headset";
const SB = asBoard;
const upTo = (f: number, cues: number[]) => cues.map((c, i) => (f >= c ? i : -1)).filter((i) => i >= 0);

const CUTS: [string, number][] = [
  // 0: With just the season's results, GPT built a working playoff bracket 3 times out of 3. Then we gave it everything.
  ["hook", 0], ["nr", W(0, "built") - 2], ["all", W(0, "then") - 2],
  // 1: Every game, quarter by quarter. Every team's stats. 10 past seasons. The award winners.
  ["pack", A(1)],
  // 2: 0 for 3.
  ["zero", A(2)],
  // 3: Every try put a team in its playoff, then listed that same team as left out. Try 1 did it twice: Texas Tech, and Iowa.
  ["both", A(3)], ["out", Wn(3, "try", 2) - 2],
  // 4: It said Texas Tech had 9 wins. It had 11. It said Texas Tech lost to Utah, and to Texas Tech.
  ["tt", A(4)], ["ttL", Wn(4, "it", 3) - 2],
  // 5: It called Oregon State's season an "excellent 11-2." Oregon State went 7 and 5.
  ["orst", A(5)], ["orReal", Wn(5, "oregon", 2) - 2],
  // 6: More data. Worse answers. Which AI would you trust with your bracket?
  ["end", A(6)],
];

const SPECS: Record<string, Spec> = {
  // With just the season's results,
  hook: (s, f) => HOST(s, f, "ai:gpt", "grin", 1, W(0, "results")),
  // GPT built a working playoff bracket 3 times out of 3.: its results-only bracket
  nr: (s, f) => BR(s, f, nr("gpt"), -1, Wn(0, "3", 2)),
  // Then we gave it everything.: the big screen
  all: (s, f) => SCREEN(s, f, SB(PACKS([])), W(0, "everything")),
  // Every game, quarter by quarter. Every team's stats. 10 past seasons. The award winners.
  pack: (s, f) => BR(s, f, PACKS(upTo(f, [W(1, "every"), W(1, "quarter"), Wn(1, "every", 2), W(1, "10"), W(1, "award")])), 1, W(1, "10")),
  // 0 for 3.
  zero: (s, f) => BR(s, f, GPTV([1]), -1, W(2, "0")),
  // Every try put a team in its playoff, then listed that same team as left out.: try 1, Texas Tech and Iowa marked
  both: (s, f) => BR(s, f, fb("gpt", f >= W(3, "put") ? [6, 9] : []), 1, W(3, "left")),
  // Try 1 did it twice: Texas Tech, and Iowa.
  out: (s, f) => BR(s, f, GPTOUT(f >= W(3, "iowa") ? [0, 1, 2, 3] : f >= W(3, "texas") ? [0, 2] : []), -1, W(3, "twice")),
  // It said Texas Tech had 9 wins. It had 11.
  tt: (s, f) => COACH(s, f, MCGUIRE, 6, "dazed", 1, W(4, "9")),
  // It said Texas Tech lost to Utah, and to Texas Tech.
  ttL: (s, f) => BR(s, f, TTGPT(f >= Wn(4, "texas", 3) ? [2, 3] : [0, 1]), -1, W(4, "lost")),
  // It called Oregon State's season an "excellent 11-2."
  orst: (s, f) => COACH(s, f, ORSU, -6, "smile", -1, W(5, "excellent")),
  // Oregon State went 7 and 5.
  orReal: (s, f) => BR(s, f, ORST([0, 1]), 1, W(5, "7")),
  // More data. Worse answers. Which AI would you trust with your bracket?: the four at the desk (the end card above them)
  end: (s, f) => DESK(s, f, { "ai:claude": "set", "ai:gpt": "dazed", "ai:grok": "set", "ai:gemini": "set" }, 1, W(6, "worse")),
};

export const STORY = makeStory(CUTS, TOTAL, SPECS);
const sh = (g: string) => STORY.SHOTS.find((x) => x.g === g)!;
const B = (g: string) => sh(g).b;
export const ITEMS = (): Item[] => ([
  { key: "t-gpt", kind: "tag", text: "GPT-6.1 TERRA", f0: 0, f1: B("nr"), y: 18.2, bg: AI_COL.gpt },
  { key: "t-tt", kind: "pill", text: "11-2", sub: "Texas Tech", f0: W(4, "11"), f1: B("tt"), y: 24.5, size: 104 },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
export const CAPTION_MUTE: [number, number][] = [];
