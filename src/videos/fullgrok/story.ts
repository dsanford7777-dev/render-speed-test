// "Grok's full-data bracket" (AIRunsEverything Short): the shots, on the shared football set (kit ../fullfb). The
// pictures illustrate Grok 4.7's saved answers in run cfp-fulldata-1 (try 1 not usable, try 2 shown) and the full-data
// pack; coaches in their teams' colours stand for the teams named, and nothing a coach or a host does is a claim of its
// own. Every number: experiments/cfp/check_video_full.py; sources: claims.md.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, bracket, desk, host, coach, coaches, screen, Item, Spec, Vid } from "../fullfb/kit";
import { asBoard } from "../fullfb/bracket";
import { AI_COL } from "../fullfb/paint";
import { fb, realB, HIST, TTCH, MIACH, RULESQ, GROK1 } from "../fullfb/boards";

const VID: Vid = { name: "FullGrok", teams: ["Ohio State", "Army"] };
const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
const BR = bracket(VID), DESK = desk(VID), HOST = host(VID), COACH = coach(VID), COACHES = coaches(VID), SCREEN = screen(VID);
const DAY = "coach:Day:headset", CLEM = "coach@Clemson:headset", ARMY = "coach@Army:headset", MCGUIRE = "coach:McGuire:headset", SCALLEY = "coach:Scalley:headset";
const CRIS = "coach:Cristobal:headset", DICKERT = "coach:Dickert:headset", SARK = "coach:Sarkisian:headset";
const SB = asBoard;

const CUTS: [string, number][] = [
  // 0: We gave Grok 10 years of college football history, then asked it for this year's playoff. Its first bracket didn't add up. This is its second.
  ["hook", 0], ["k1", W(0, "its") - 2], ["k2", Wn(0, "this", 2) - 2],
  // 1: In went Ohio State and Clemson. Both 8 and 4. Grok's reason: their "historical success."
  ["osu", A(1)], ["hist", W(1, "grok's") - 2],
  // 2: Then Army. 6 and 5.
  ["army", A(2)],
  // 3: It called Texas Tech a Big 12 champ. Texas Tech lost that title game to Utah, 34 to 33.
  ["tt", A(3)], ["ttReal", W(3, "lost") - 2],
  // 4: It called Miami an ACC champ. Wake Forest beat Miami for that title.
  ["mia", A(4)], ["miaReal", W(4, "wake") - 2],
  // 5: And it said the awards lifted Texas to a higher seed. Texas isn't in its bracket.
  ["tex", A(5)], ["texNo", Wn(5, "texas", 2) - 2],
  // 6: Grok's own note: it did not follow the real rules for automatic bids. Who did it leave out that you'd put in?
  ["note", A(6)], ["q", W(6, "who") - 2],
];

const SPECS: Record<string, Spec> = {
  // We gave Grok 10 years of college football history, then asked it for this year's playoff.
  hook: (s, f) => HOST(s, f, "ai:grok", "grin", 1, W(0, "history")),
  // Its first bracket didn't add up.: try 1, Miami in and out
  k1: (s, f) => BR(s, f, GROK1([0, 1]), -1, W(0, "add")),
  // This is its second.
  k2: (s, f) => BR(s, f, fb("grok"), 1, W(0, "second")),
  // In went Ohio State and Clemson. Both 8 and 4.
  osu: (s, f) => COACHES(s, f, [DAY, "grin"], [CLEM, "grin"], -1, W(1, "8")),
  // Grok's reason: their "historical success."
  hist: (s, f) => BR(s, f, HIST(f >= W(1, "historical") ? [0, 1] : []), 1, W(1, "historical")),
  // Then Army. 6 and 5.
  army: (s, f) => COACH(s, f, ARMY, 6, "grin", 1, W(2, "6")),
  // It called Texas Tech a Big 12 champ.
  tt: (s, f) => COACH(s, f, MCGUIRE, -6, "grin", -1, W(3, "champ")),
  // Texas Tech lost that title game to Utah, 34 to 33.
  ttReal: (s, f) => BR(s, f, TTCH(f >= W(3, "34") ? [1, 2] : [0]), 1, W(3, "34")),
  // It called Miami an ACC champ.
  mia: (s, f) => COACHES(s, f, [CRIS, "grin"], [DICKERT, "set"], 1, W(4, "champ")),
  // Wake Forest beat Miami for that title.
  miaReal: (s, f) => BR(s, f, MIACH([1, 2]), -1, W(4, "beat")),
  // And it said the awards lifted Texas to a higher seed.
  tex: (s, f) => COACH(s, f, SARK, 6, "smile", 1, W(5, "lifted")),
  // Texas isn't in its bracket.: Grok's 12, no Texas
  texNo: (s, f) => BR(s, f, fb("grok"), -1, W(5, "bracket")),
  // Grok's own note: it did not follow the real rules for automatic bids.
  note: (s, f) => SCREEN(s, f, SB(RULESQ([0, 1, 2, 3])), W(6, "not")),
  // Who did it leave out that you'd put in?: the four at the desk (the end card sits above them)
  q: (s, f) => DESK(s, f, { "ai:claude": "set", "ai:gpt": "set", "ai:grok": "grin", "ai:gemini": "set" }, 1, W(6, "who")),
};

export const STORY = makeStory(CUTS, TOTAL, SPECS);
const sh = (g: string) => STORY.SHOTS.find((x) => x.g === g)!;
const B = (g: string) => sh(g).b, Af = (g: string) => sh(g).a;
const RED = "#d2262a";
export const ITEMS = (): Item[] => ([
  { key: "t-grok", kind: "tag", text: "GROK 4.7", f0: 0, f1: B("k2"), y: 18.2, bg: AI_COL.grok },
  { key: "k-osu", kind: "pill", text: "8-4 AND 8-4", sub: "Ohio State, Clemson", f0: W(1, "8"), f1: B("osu"), y: 24.5, size: 84 },
  { key: "k-army", kind: "pill", text: "6-5", sub: "Army", f0: W(2, "6"), f1: B("army"), y: 24.5, size: 104 },
  { key: "k-tex", kind: "stamp", text: "NO TEXAS", f0: W(5, "isn't"), f1: B("texNo"), y: 36, rot: -5, bg: RED, fg: "#ffffff", size: 120 },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
export const CAPTION_MUTE: [number, number][] = [];
