// "Alabama in the Pac-12" (conference swap Short): the shots, on the shared football set (../swapfb). The pictures
// illustrate the AIs' saved answers (experiments/runs/conf-swap-1, conf-swap-1c) and the counts from
// experiments/cfp/swap_report.py; coaches in their teams' colours stand for the teams named, and nothing a coach or a host
// does is a claim of its own. Sources: claims.md.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, bracket, rows, coach, coaches, screen, aside, hostsInTurn, Item, Spec, Vid } from "../swapfb/kit";
import { asBoard } from "../swapfb/bracket";
import { AI_COL } from "../swapfb/paint";
import { bk, SETUP, BAMA12S, BOISEC, THREEL, BAMAL, MOST } from "../swapfb/boards";

const VID: Vid = { name: "SwapBama", teams: ["Alabama", "Boise State"] };
const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
const BR = bracket(VID), ROWS = rows(VID), COACH = coach(VID), COACHES = coaches(VID), SCREEN = screen(VID), TURN = hostsInTurn(VID);
const DEBOER = "coach:DeBoer:headset", DANIELSON = "coach:Danielson:headset";
const SB = asBoard;

const CUTS: [string, number][] = [
  // 0: Alabama went 9 and 3, and missed the SEC title game. So we moved it to the Pac-12, and asked 4 AIs to call every game.
  ["hook", 0], ["ai4", W(0, "asked") - 2],
  // 1: Alabama took Boise State's schedule. Same 12 opponents. Same dates. Same home and away. Boise State took Alabama's.
  ["swap", A(1)], ["setup", W(1, "same") - 2], ["boise", Wn(1, "boise", 2) - 2],
  // 2: In all 10 answers, Alabama won the Pac-12. 4 had it unbeaten.
  ["won", A(2)],
  // 3: It made the playoff all 10 times. Gemini moved it from outside the bracket to the 5 seed. GPT, from 12th to 3rd.
  ["in", A(3)], ["gem", W(3, "gemini") - 2], ["gpt", W(3, "gpt") - 2],
  // 4: And Boise State, the real Pac-12 champion? On Alabama's schedule, it lost to Georgia, Tennessee and Auburn, in all 10 answers. The same 3 teams that beat Alabama.
  ["bs", A(4)], ["lost", W(4, "on") - 2], ["same3", Wn(4, "the", 2) - 2],
  // 5: It never reached the SEC title game. 6 answers had it 7 and 5.
  ["never", A(5)],
  // 6: 9 of 10 answers said Alabama gained the most of any team. Is that the conference, or is it Alabama? The full test is on the channel.
  ["most", A(6)], ["endQ", W(6, "is") - 2],
];

const SPECS: Record<string, Spec> = {
  // Alabama went 9 and 3, and missed the SEC title game. So we moved it to the Pac-12,: Alabama's coach
  hook: (s, f) => COACH(s, f, DEBOER, -6, "dazed", 1, W(0, "9")),
  // and asked 4 AIs to call every game.: the four AIs at the desk, one by one
  ai4: (s, f) => TURN(s, f),
  // Alabama took Boise State's schedule.: the two coaches
  swap: (s, f) => COACHES(s, f, [DEBOER, "grin"], [DANIELSON, "set"], 1, W(1, "schedule")),
  // Same 12 opponents. Same dates. Same home and away.
  setup: (s, f) => { const on = (w: number, i: number) => (f >= w ? [i] : []);
    return BR(s, f, SETUP([...on(W(1, "same"), 0), ...on(Wn(1, "same", 2), 1), ...on(Wn(1, "same", 3), 2)]), -1, W(1, "same")); },
  // Boise State took Alabama's.: Boise State's coach
  boise: (s, f) => COACH(s, f, DANIELSON, 6, "dazed", -1, Wn(1, "boise", 2)),
  // In all 10 answers, Alabama won the Pac-12. 4 had it unbeaten.
  won: (s, f) => BR(s, f, BAMA12S(f >= W(2, "4") ? [1] : [0]), 1, W(2, "won")),
  // It made the playoff all 10 times.
  in: (s, f) => SCREEN(s, f, SB(BAMA12S([2])), W(3, "10")),
  // Gemini moved it from outside the bracket to the 5 seed.: Gemini's bracket after trade 3
  gem: (s, f) => ROWS(s, f, bk("gemini", 2, [5]), 1, 6, -1, W(3, "5")),
  // GPT, from 12th to 3rd.: GPT's bracket after trade 3
  gpt: (s, f) => ROWS(s, f, bk("gpt", 2, [3]), 1, 6, 1, W(3, "3rd")),
  // And Boise State, the real Pac-12 champion?: Boise State's coach
  bs: (s, f) => COACH(s, f, DANIELSON, 6, "smile", 1, W(4, "champion")),
  // On Alabama's schedule, it lost to Georgia, Tennessee and Auburn, in all 10 answers.
  lost: (s, f) => { const on = (w: number, i: number) => (f >= w ? [i] : []);
    return BR(s, f, THREEL([...on(W(4, "georgia"), 0), ...on(W(4, "tennessee"), 1), ...on(W(4, "auburn"), 2), ...on(W(4, "10"), 3)]), -1, W(4, "georgia")); },
  // The same 3 teams that beat Alabama.: the big screen
  same3: (s, f) => SCREEN(s, f, SB(BAMAL([0, 1, 2])), W(4, "alabama")),
  // It never reached the SEC title game. 6 answers had it 7 and 5.
  never: (s, f) => BR(s, f, BOISEC(f >= W(5, "6") ? [1] : [0]), 1, W(5, "never")),
  // 9 of 10 answers said Alabama gained the most of any team.
  most: (s, f) => BR(s, f, MOST([0]), -1, W(6, "alabama")),
  // Is that the conference, or is it Alabama? The full test is on the channel.: Alabama's coach (right of the end card)
  endQ: (s, f) => aside(COACH(s, f, DEBOER, -6, "grin", -1, W(6, "full")), 0.2),
};

export const STORY = makeStory(CUTS, TOTAL, SPECS);
const sh = (g: string) => STORY.SHOTS.find((x) => x.g === g)!;
const B = (g: string) => sh(g).b, Af = (g: string) => sh(g).a;
export const ITEMS = (): Item[] => ([
  { key: "a-93", kind: "pill", text: "9-3", sub: "Alabama", f0: W(0, "9"), f1: B("hook"), y: 24.5, size: 104 },
  { key: "a-four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: Af("ai4"), f1: B("ai4"), y: 18.6 },
  { key: "t-gem", kind: "tag", text: "GEMINI 4 HYDROGEN", f0: Af("gem"), f1: B("gem"), y: 18.2, bg: AI_COL.gemini },
  { key: "t-gpt", kind: "tag", text: "GPT-6.1 TERRA", f0: Af("gpt"), f1: B("gpt"), y: 18.2, bg: AI_COL.gpt },
  { key: "b-112", kind: "pill", text: "11-2", sub: "Boise State, real", f0: W(4, "champion"), f1: B("bs"), y: 24.5, size: 104 },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
export const CAPTION_MUTE: [number, number][] = [];
