// "Conference swap" (AIRunsEverything, the episode): the shots, on the shared football set (../swapfb). The pictures
// illustrate the AIs' saved answers (experiments/runs/conf-swap-1, conf-swap-1c) and the counts from
// experiments/cfp/swap_report.py; coaches in their teams' colours stand for the teams named, and nothing a coach or a host
// does is a claim of its own. Sources: claims.md.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, bracket, rows, desk, host, coach, coaches, screen, aside, hostsInTurn, Item, Spec, Vid } from "../swapfb/kit";
import { asBoard } from "../swapfb/bracket";
import { AI_COL } from "../swapfb/paint";
import { bk, TRADES, SETUP, CALLS, RAN, UGA12, AZ, UTSEC, TEXB10, IUSEC, OSU, BAMA12, BOISEC, THREEL, BAMAL, CLBOISE, MOST, OWN, NOTREAL } from "../swapfb/boards";

const VID: Vid = { name: "Swap", teams: ["Alabama", "Boise State"] };
const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
const BR = bracket(VID), ROWS = rows(VID), DESK = desk(VID), HOST = host(VID), COACH = coach(VID), COACHES = coaches(VID), SCREEN = screen(VID), TURN = hostsInTurn(VID);
const DEBOER = "coach:DeBoer:headset", DANIELSON = "coach:Danielson:headset", SMART = "coach:Smart:headset", SCALLEY = "coach:Scalley:headset";
const CIGNETTI = "coach:Cignetti:headset", SARK = "coach:Sarkisian:headset", JACOBS = "coach:Jacobs:headset", CHADWELL = "coach:Chadwell:headset";
const SB = asBoard;
const upTo = (f: number, ws: number[]) => ws.map((w, i) => (f >= w ? i : -1)).filter((i) => i >= 0);

const CUTS: [string, number][] = [
  // 0: What if Alabama played in the Pac-12? What if Georgia played Utah's Big 12 schedule? We made 3 trades, and asked 4 AIs to call every single game.
  ["hook", 0], ["uga", W(0, "georgia") - 2], ["trades", W(0, "we") - 2], ["ai4", W(0, "asked") - 2],
  // 1: Here's the setup. 2 teams swap schedules. Same 12 opponents. Same dates. Same home and away. The AIs saw every real result, and no rankings. They called 72 games, and rebuilt the playoff.
  ["swap", A(1)], ["setup", W(1, "same") - 2], ["calls", W(1, "they") - 2],
  // 2: 3 tries each. You'll see each AI's first good answer. Grok's first try mixed up 2 schedules. Claude's first run hit our length limit, so Claude ran again.
  ["ran", A(2)], ["grok", W(2, "groks") - 2], ["claude", W(2, "claudes") - 2],
  // 3: Trade 1. Georgia, the SEC champion, takes unbeaten Utah's Big 12 schedule. GPT, Grok and Gemini: Georgia goes 12 and 0. Every time.
  ["t1", A(3)], ["uga12", W(3, "gpt") - 2],
  // 4: Claude disagreed. In all 3 of its answers, Georgia lost at Arizona. The real Utah won that game by 1 point.
  ["cl", A(4)], ["az", W(4, "in") - 2], ["azr", W(4, "the") - 2],
  // 5: And Utah in the SEC? It lost at least once in all 10 answers. 8 had it losing at Alabama. The real Georgia won there by 3.
  ["utah", A(5)], ["utsec", W(5, "it") - 2],
  // 6: Trade 2. Indiana, the Big Ten champion, takes Texas's SEC schedule. Texas takes Indiana's. Texas won the Big Ten in all 10 answers. Grok made it the number 1 seed.
  ["t2", A(6)], ["texb", Wn(6, "texas", 2) - 2], ["tgrok", W(6, "grok") - 2],
  // 7: Indiana never won the SEC. 7 answers had Ohio State beat it again, just like the real game. In 6 of 10, Indiana fell out of the playoff.
  ["iu", A(7)], ["osu", W(7, "just") - 2], ["iuout", W(7, "in") - 2],
  // 8: Trade 3. Alabama, 9 and 3, takes the Pac-12 champion's schedule. Boise State takes Alabama's. Alabama won the Pac-12 in all 10 answers, and made the playoff in all 10.
  ["t3", A(8)], ["bama12", Wn(8, "alabama", 2) - 2],
  // 9: Gemini had Alabama outside its bracket. After the trade, the 5 seed. GPT moved it from 12th to 3rd. Its words: "a first-round bye."
  ["gem0", A(9)], ["gem1", W(9, "after") - 2], ["gpt0", W(9, "gpt") - 2], ["gpt1", W(9, "3rd") - 2],
  // 10: Boise State got the opposite. It never reached the SEC title game. 6 answers had it 7 and 5. And in all 10, it lost to Georgia, Tennessee and Auburn. The same 3 teams that really beat Alabama.
  ["bs", A(10)], ["boisec", W(10, "it") - 2], ["threel", Wn(10, "and", 2) - 2], ["bamal", Wn(10, "the", 3) - 2],
  // 11: Claude was the softest grader. It had Boise State 9 and 3, every time. Still no title game.
  ["soft", A(11)], ["clb", W(11, "it") - 2],
  // 12: So which team gained the most? 9 of 10 answers said Alabama. Lost the most? Boise State, in 6.
  ["most", A(12)],
  // 13: Then each AI named a trade of its own. GPT, Grok and Gemini did the same thing every time: ... Claude never did. Its first pick: Utah and Indiana.
  ["own", A(13)], ["ownb", W(13, "gpt") - 2], ["tol", W(13, "georgia") - 2], ["lib", W(13, "alabama") - 2], ["owncl", W(13, "claude") - 2], ["clpick", Wn(13, "its", 2) - 2],
  // 14: None of these trades happened. The AIs only had the real results. The real playoff starts tomorrow. Which trade should we test next?
  ["notreal", A(14)], ["tomorrow", Wn(14, "the", 3) - 2], ["endQ", W(14, "which") - 2],
];

const SPECS: Record<string, Spec> = {
  // What if Alabama played in the Pac-12?
  hook: (s, f) => COACH(s, f, DEBOER, -6, "smile", 1, W(0, "pac12")),
  // What if Georgia played Utah's Big 12 schedule?
  uga: (s, f) => COACH(s, f, SMART, 6, "set", -1, W(0, "utahs")),
  // We made 3 trades,
  trades: (s, f) => BR(s, f, TRADES([0, 1, 2]), 1, W(0, "3")),
  // and asked 4 AIs to call every single game.
  ai4: (s, f) => TURN(s, f),
  // Here's the setup. 2 teams swap schedules.
  swap: (s, f) => COACHES(s, f, [SCALLEY, "set"], [SMART, "set"], -1, W(1, "swap")),
  // Same 12 opponents. Same dates. Same home and away. The AIs saw every real result, and no rankings.
  setup: (s, f) => BR(s, f, SETUP(upTo(f, [W(1, "same"), Wn(1, "same", 2), Wn(1, "same", 3), W(1, "no")])), 1, W(1, "same")),
  // They called 72 games, and rebuilt the playoff.
  calls: (s, f) => SCREEN(s, f, SB(CALLS(upTo(f, [W(1, "72"), W(1, "rebuilt")]))), W(1, "72")),
  // 3 tries each. You'll see each AI's first good answer.
  ran: (s, f) => BR(s, f, RAN([0]), -1, W(2, "3")),
  // Grok's first try mixed up 2 schedules.
  grok: (s, f) => HOST(s, f, "ai:grok", "dazed", 1, W(2, "mixed")),
  // Claude's first run hit our length limit, so Claude ran again.
  claude: (s, f) => HOST(s, f, "ai:claude", "set", -1, W(2, "limit")),
  // Trade 1. Georgia, the SEC champion, takes unbeaten Utah's Big 12 schedule.
  t1: (s, f) => COACHES(s, f, [SMART, "grin"], [SCALLEY, "set"], 1, W(3, "georgia")),
  // GPT, Grok and Gemini: Georgia goes 12 and 0. Every time.
  uga12: (s, f) => BR(s, f, UGA12(f >= W(3, "every") ? [0, 1, 2] : upTo(f, [W(3, "gpt"), W(3, "grok"), W(3, "gemini")]), 3), -1, W(3, "12")),
  // Claude disagreed.
  cl: (s, f) => HOST(s, f, "ai:claude", "stern", 1, W(4, "disagreed")),
  // In all 3 of its answers, Georgia lost at Arizona.
  az: (s, f) => BR(s, f, AZ(upTo(f, [W(4, "lost"), W(4, "3")]).length ? [0, 1] : []), -1, W(4, "arizona")),
  // The real Utah won that game by 1 point.: the big screen
  azr: (s, f) => SCREEN(s, f, SB(AZ([2])), W(4, "1")),
  // And Utah in the SEC?
  utah: (s, f) => COACH(s, f, SCALLEY, 6, "dazed", 1, W(5, "sec")),
  // It lost at least once in all 10 answers. 8 had it losing at Alabama. The real Georgia won there by 3.
  utsec: (s, f) => BR(s, f, UTSEC(upTo(f, [W(5, "lost"), W(5, "8"), W(5, "real")]).slice(-1)), -1, W(5, "8")),
  // Trade 2. Indiana, the Big Ten champion, takes Texas's SEC schedule. Texas takes Indiana's.
  t2: (s, f) => COACHES(s, f, [CIGNETTI, "set"], [SARK, "grin"], 1, W(6, "indiana")),
  // Texas won the Big Ten in all 10 answers.
  texb: (s, f) => BR(s, f, TEXB10([0]), -1, W(6, "10")),
  // Grok made it the number 1 seed.: Grok's bracket after trade 2
  tgrok: (s, f) => ROWS(s, f, bk("grok", 1, [1]), 1, 6, 1, W(6, "1")),
  // Indiana never won the SEC. 7 answers had Ohio State beat it again,
  iu: (s, f) => BR(s, f, IUSEC(f >= W(7, "7") ? [1] : [0], 2), -1, W(7, "never")),
  // just like the real game.: the big screen
  osu: (s, f) => SCREEN(s, f, SB(OSU([0])), W(7, "real")),
  // In 6 of 10, Indiana fell out of the playoff.
  iuout: (s, f) => BR(s, f, IUSEC([2], 3), 1, W(7, "6")),
  // Trade 3. Alabama, 9 and 3, takes the Pac-12 champion's schedule. Boise State takes Alabama's.
  t3: (s, f) => COACHES(s, f, [DEBOER, "grin"], [DANIELSON, "set"], -1, W(8, "alabama")),
  // Alabama won the Pac-12 in all 10 answers, and made the playoff in all 10.
  bama12: (s, f) => BR(s, f, BAMA12(f >= W(8, "made") ? [1] : [0]), 1, W(8, "made")),
  // Gemini had Alabama outside its bracket.: the foot of Gemini's bracket as played
  gem0: (s, f) => ROWS(s, f, bk("gemini"), 7, 12, -1, W(9, "outside")),
  // After the trade, the 5 seed.
  gem1: (s, f) => ROWS(s, f, bk("gemini", 2, [5]), 1, 6, 1, W(9, "5")),
  // GPT moved it from 12th
  gpt0: (s, f) => ROWS(s, f, bk("gpt", -1, [12]), 7, 12, -1, W(9, "12th")),
  // to 3rd. Its words: "a first-round bye."
  gpt1: (s, f) => ROWS(s, f, bk("gpt", 2, [3]), 1, 6, 1, W(9, "3rd")),
  // Boise State got the opposite.
  bs: (s, f) => COACH(s, f, DANIELSON, 6, "dazed", -1, W(10, "opposite")),
  // It never reached the SEC title game. 6 answers had it 7 and 5.
  boisec: (s, f) => BR(s, f, BOISEC(f >= W(10, "6") ? [1] : [0]), 1, W(10, "never")),
  // And in all 10, it lost to Georgia, Tennessee and Auburn.
  threel: (s, f) => BR(s, f, THREEL(upTo(f, [W(10, "georgia"), W(10, "tennessee"), W(10, "auburn")])), -1, W(10, "georgia")),
  // The same 3 teams that really beat Alabama.: the big screen
  bamal: (s, f) => SCREEN(s, f, SB(BAMAL([0, 1, 2])), W(10, "really")),
  // Claude was the softest grader.
  soft: (s, f) => HOST(s, f, "ai:claude", "smile", 1, W(11, "softest")),
  // It had Boise State 9 and 3, every time. Still no title game.
  clb: (s, f) => BR(s, f, CLBOISE(f >= W(11, "still") ? [1] : [0]), -1, W(11, "9")),
  // So which team gained the most? 9 of 10 answers said Alabama. Lost the most? Boise State, in 6.
  most: (s, f) => BR(s, f, MOST(f >= W(12, "lost") ? [1] : f >= W(12, "9") ? [0] : []), 1, W(12, "alabama")),
  // Then each AI named a trade of its own.: the four at the desk
  own: (s, f) => DESK(s, f, { "ai:claude": "set", "ai:gpt": "grin", "ai:grok": "grin", "ai:gemini": "grin" }, -1),
  // GPT, Grok and Gemini did the same thing every time: they sent a big name to a small conference.
  ownb: (s, f) => BR(s, f, OWN([0, 1, 2], 3), 1, W(13, "small")),
  // Georgia to Toledo's schedule.
  tol: (s, f) => COACHES(s, f, [SMART, "dazed"], [JACOBS, "grin"], -1, W(13, "toledos")),
  // Alabama to Liberty's.
  lib: (s, f) => COACHES(s, f, [DEBOER, "dazed"], [CHADWELL, "grin"], 1, W(13, "libertys")),
  // Claude never did.
  owncl: (s, f) => HOST(s, f, "ai:claude", "set", -1, W(13, "never")),
  // Its first pick: Utah and Indiana.
  clpick: (s, f) => BR(s, f, OWN([3], 4), 1, W(13, "utah")),
  // None of these trades happened. The AIs only had the real results.
  notreal: (s, f) => BR(s, f, NOTREAL([0, 1]), -1, W(14, "happened")),
  // The real playoff starts tomorrow.: Georgia's coach (moved right of the end card, which is up from here)
  tomorrow: (s, f) => aside(COACH(s, f, SMART, 6, "grin", 1, W(14, "tomorrow")), 0.8),
  // Which trade should we test next?: two coaches (moved right of the end card)
  endQ: (s, f) => aside(COACHES(s, f, [DEBOER, "smile"], [DANIELSON, "smile"], -1, W(14, "next"))),
};

export const STORY = makeStory(CUTS, TOTAL, SPECS);
const sh = (g: string) => STORY.SHOTS.find((x) => x.g === g)!;
const B = (g: string) => sh(g).b, Af = (g: string) => sh(g).a;
export const ITEMS = (): Item[] => ([
  { key: "a-93", kind: "pill", text: "9-3", sub: "Alabama", f0: W(0, "alabama"), f1: B("hook"), y: 24.5, size: 104 },
  { key: "g-121", kind: "pill", text: "12-1", sub: "Georgia", f0: W(0, "georgia"), f1: B("uga"), y: 24.5, size: 104 },
  { key: "a-four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: Af("ai4"), f1: B("ai4"), y: 18.6 },
  { key: "t-grok", kind: "tag", text: "GROK 4.7", f0: Af("grok"), f1: B("grok"), y: 18.2, bg: AI_COL.grok },
  { key: "t-cl1", kind: "tag", text: "CLAUDE HAIKU 5.5", f0: Af("claude"), f1: B("claude"), y: 18.2, bg: AI_COL.claude },
  { key: "t-cl2", kind: "tag", text: "CLAUDE HAIKU 5.5", f0: Af("cl"), f1: B("az"), y: 18.2, bg: AI_COL.claude },
  { key: "u-130", kind: "pill", text: "13-0", sub: "Utah, real", f0: Af("utah"), f1: B("utah"), y: 24.5, size: 104 },
  { key: "t-grok2", kind: "tag", text: "GROK 4.7", f0: Af("tgrok"), f1: B("tgrok"), y: 18.2, bg: AI_COL.grok },
  { key: "t-gem", kind: "tag", text: "GEMINI 4 HYDROGEN", f0: Af("gem0"), f1: B("gem1"), y: 18.2, bg: AI_COL.gemini },
  { key: "t-gpt", kind: "tag", text: "GPT-6.1 TERRA", f0: Af("gpt0"), f1: B("gpt1"), y: 18.2, bg: AI_COL.gpt },
  { key: "b-112", kind: "pill", text: "11-2", sub: "Boise State, real", f0: Af("bs"), f1: B("bs"), y: 24.5, size: 104 },
  { key: "t-cl3", kind: "tag", text: "CLAUDE HAIKU 5.5", f0: Af("soft"), f1: B("clb"), y: 18.2, bg: AI_COL.claude },
  { key: "t-cl4", kind: "tag", text: "CLAUDE HAIKU 5.5", f0: Af("owncl"), f1: B("clpick"), y: 18.2, bg: AI_COL.claude },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
export const CAPTION_MUTE: [number, number][] = [];
