// "We Hid Every Team's Name. The SEC Lost 6 Playoff Spots." (SEC bias Short): the shots, on the shared football set
// (second cut, Dec 10 2026; the first cut, in the town, is commit 1940c21). The pictures illustrate the AIs' saved answers
// (experiments/runs/cfp-norank-1, cfp-blind-1, decoded with season-2026-blind/blind-key.json) and the counts from
// experiments/cfp/secbias_report.py; coaches in their teams' colours stand for the teams named, and nothing a coach or a
// host does is a claim of its own. Sources, line by line: claims.md.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, bracket, rows, host, coach, screen, aside, hostsInTurn, Item, Spec, Vid } from "../secfb/kit";
import { asBoard } from "../secfb/bracket";
import { AI_COL } from "../secfb/paint";
import { bk, BLANK, CODE, DROP, GMQ, BSP, T120 } from "../secfb/boards";

const VID: Vid = { name: "SecBlind", teams: ["Georgia", "Tennessee"] };
const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
const BR = bracket(VID), ROWS = rows(VID), HOST = host(VID), COACH = coach(VID), SCREEN = screen(VID), TURN = hostsInTurn(VID);
const SMART = "coach:Smart:headset", SCALLEY = "coach:Scalley:headset", HEUPEL = "coach:Heupel:headset";
const SB = asBoard;

const CUTS: [string, number][] = [
  // 0: We hid every name in college football. Georgia became Team 120. The SEC became Conference E. Then 4 AIs built a 12-team playoff, 3 times each.
  ["hook", 0], ["code", W(0, "georgia") - 2], ["ai4", W(0, "then") - 2],
  // 1: With the names showing, SEC teams took 35 playoff spots in 12 brackets. With the names hidden: 29.
  ["shown", A(1)], ["hidden", Wn(1, "with", 2) - 2],
  // 2: Tennessee fell from 11 brackets to 8. Texas, from 11 to 9.
  ["drop", A(2)],
  // 3: But Team 120 made all 12. Gemini couldn't see the name. It still said Team 120 "dominated the strongest conference." That's Georgia, in the SEC.
  ["t120", A(3)], ["gem", W(3, "gemini") - 2], ["gQ", W(3, "still") - 2], ["ga", W(3, "georgia") - 2],
  // 4: And Utah was number 1 in all 12. Names or not.
  ["utah", A(4)],
  // 5: With no names, Grok went its own way. Its first bracket had Toledo at 6, and Notre Dame at 10.
  ["grok", A(5)], ["tol", W(5, "toledo") - 2], ["nd", W(5, "notre") - 2],
  // 6: 6 fewer SEC spots, once the names were gone. Is that the name on the jersey? The full test is on the channel.
  ["end", A(6)], ["endQ", W(6, "is") - 2],
];

const SPECS: Record<string, Spec> = {
  // We hid every name in college football.: the empty board
  hook: (s, f) => BR(s, f, BLANK, 1, W(0, "name")),
  // Georgia became Team 120. The SEC became Conference E.
  code: (s, f) => BR(s, f, CODE(f >= W(0, "sec") ? [2, 3] : [0, 1]), -1, W(0, "120")),
  // Then 4 AIs built a 12-team playoff, 3 times each.: the four AIs at the desk, one by one
  ai4: (s, f) => TURN(s, f),
  // With the names showing, SEC teams took 35 playoff spots in 12 brackets.: the big screen
  shown: (s, f) => SCREEN(s, f, SB(BSP(f >= W(1, "35") ? [0] : [], 1)), W(1, "35")),
  // With the names hidden: 29.
  hidden: (s, f) => BR(s, f, BSP(f >= W(1, "29") ? [1] : [0]), -1, W(1, "29")),
  // Tennessee fell from 11 brackets to 8. Texas, from 11 to 9.
  drop: (s, f) => BR(s, f, DROP(f >= W(2, "texas") ? [0, 1] : [0], 2), 1, W(2, "8")),
  // But Team 120 made all 12.: the big screen
  t120: (s, f) => SCREEN(s, f, SB(T120(f >= W(3, "all") ? [0] : [])), W(3, "all")),
  // Gemini couldn't see the name.: the top of Gemini's blind bracket (seed 2 = Team 120, shown here decoded)
  gem: (s, f) => ROWS(s, f, bk("gemini", [2], "blind"), 1, 4, 1, W(3, "name")),
  // It still said Team 120 "dominated the strongest conference.": Gemini's own words
  gQ: (s, f) => BR(s, f, GMQ([0, 1, 2, 3]), -1, W(3, "dominated")),
  // That's Georgia, in the SEC.: Georgia's coach
  ga: (s, f) => COACH(s, f, SMART, 6, "grin", 1, W(3, "georgia")),
  // And Utah was number 1 in all 12. Names or not.: Utah's coach
  utah: (s, f) => COACH(s, f, SCALLEY, -6, "grin", -1, W(4, "1")),
  // With no names, Grok went its own way.: Grok at the desk
  grok: (s, f) => HOST(s, f, "ai:grok", "grin", 1, W(5, "own")),
  // Its first bracket had Toledo at 6
  tol: (s, f) => ROWS(s, f, bk("grok", [6], "blind"), 5, 8, -1, W(5, "6")),
  // and Notre Dame at 10.
  nd: (s, f) => ROWS(s, f, bk("grok", [10], "blind"), 9, 12, 1, W(5, "10")),
  // 6 fewer SEC spots, once the names were gone.: the big screen
  end: (s, f) => SCREEN(s, f, SB(BSP([0, 1])), W(6, "fewer")),
  // Is that the name on the jersey? The full test is on the channel.: Tennessee's coach (moved right of the end card)
  endQ: (s, f) => aside(COACH(s, f, HEUPEL, 6, "dazed", 1, W(6, "jersey"))),
};

export const STORY = makeStory(CUTS, TOTAL, SPECS);
const sh = (g: string) => STORY.SHOTS.find((x) => x.g === g)!;
const B = (g: string) => sh(g).b, Af = (g: string) => sh(g).a;
const RED = "#d2262a";
export const ITEMS = (): Item[] => ([
  { key: "b-hide", kind: "stamp", text: "NAMES HIDDEN", f0: W(0, "hid") + 2, f1: B("hook"), y: 36, rot: -5, bg: RED, fg: "#ffffff", size: 110 },
  { key: "a-four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: Af("ai4"), f1: B("ai4"), y: 18.6 },
  { key: "t-gem", kind: "tag", text: "GEMINI 4 HYDROGEN", f0: Af("gem"), f1: B("gQ"), y: 18.2, bg: AI_COL.gemini },
  { key: "u-1", kind: "pill", text: "SEED 1", sub: "Utah, all 12 blind brackets", f0: W(4, "1"), f1: B("utah"), y: 24.5, size: 104 },
  { key: "t-grok", kind: "tag", text: "GROK 4.7", f0: Af("grok"), f1: B("nd"), y: 18.2, bg: AI_COL.grok },
  { key: "b-6", kind: "pill", text: "6 FEWER", sub: "SEC spots, names hidden", f0: W(6, "6"), f1: B("end"), y: 24.5, size: 96 },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
export const CAPTION_MUTE: [number, number][] = [];
