// "One Rule Took Alabama From 1 Playoff Bracket to 10" (SEC bias Short): the shots, on the shared football set (second
// cut, Dec 10 2026; the first cut, in the town, is commit 1940c21). The pictures illustrate the AIs' saved answers
// (experiments/runs/cfp-norank-1, cfp-secbias-1) and the counts from experiments/cfp/secbias_report.py; coaches in their
// teams' colours stand for the teams named, and nothing a coach or a host does is a claim of its own. Sources: claims.md.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, bracket, rows, desk, host, coach, coaches, screen, aside, hostsInTurn, Item, Spec, Vid } from "../secfb/kit";
import { asBoard } from "../secfb/bracket";
import { AI_COL } from "../secfb/paint";
import { bk, RULEP, ALA, ALAL, GPTQ, G5 } from "../secfb/boards";

const VID: Vid = { name: "SecBama", teams: ["Alabama", "Boise State"] };
const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
const BR = bracket(VID), ROWS = rows(VID), DESK = desk(VID), HOST = host(VID), COACH = coach(VID), COACHES = coaches(VID), SCREEN = screen(VID), TURN = hostsInTurn(VID);
const DEBOER = "coach:DeBoer:headset", DANIELSON = "coach:Danielson:headset", FERENTZ = "coach:Ferentz:headset", UNM = "coach@New Mexico:headset";
const SB = asBoard;

const CUTS: [string, number][] = [
  // 0: Alabama went 9 and 3. We had 4 AIs build a 12-team playoff, 3 times each. With no rankings, Alabama made it once in 12.
  ["hook", 0], ["ai4", W(0, "we") - 2], ["once", W(0, "with") - 2],
  // 1: Then we added one rule. A loss by an SEC team counts as only 60% of a loss. Alabama lost to Georgia, Tennessee and Auburn. All SEC teams. So 3 losses became 1.8.
  ["rule", A(1)], ["loss", W(1, "alabama") - 2], ["sum", W(1, "so") - 2],
  // 2: Same 4 AIs. Same games. Now Alabama made 10 brackets out of 12.
  ["same", A(2)], ["ten", W(2, "now") - 2],
  // 3: GPT said it outright: without the rule, Alabama would be outside its 12. Gemini and Grok put it in on their first try, too.
  ["gpt", A(3)], ["pQ", W(3, "without") - 2], ["gem", W(3, "gemini") - 2], ["grk", W(3, "grok") - 2],
  // 4: So who paid for it? GPT's closest call was Alabama, or Boise State. Gemini dropped Iowa and New Mexico. Grok cut all 5 of its small-conference teams.
  ["paid", A(4)], ["gDrop", W(4, "gemini") - 2], ["kCut", W(4, "grok") - 2],
  // 5: On its first try, only Claude held out. Its closest call was Iowa, or Alabama. It picked Iowa.
  ["claude", A(5)], ["cClose", Wn(5, "its", 2) - 2], ["cPick", W(5, "picked") - 2],
  // 6: That's what 60% buys. 9 and 3, and in. The full test, with a blind bracket, is on the channel.
  ["end", A(6)], ["endQ", W(6, "the") - 2],
];

const SPECS: Record<string, Spec> = {
  // Alabama went 9 and 3.: Alabama's coach
  hook: (s, f) => COACH(s, f, DEBOER, -6, "smile", 1, W(0, "9")),
  // We had 4 AIs build a 12-team playoff, 3 times each.: the four AIs at the desk, one by one
  ai4: (s, f) => TURN(s, f),
  // With no rankings, Alabama made it once in 12.
  once: (s, f) => BR(s, f, ALA(f >= W(0, "once") ? [0] : [], 1), -1, W(0, "once")),
  // Then we added one rule. A loss by an SEC team counts as only 60% of a loss.
  rule: (s, f) => BR(s, f, RULEP(f >= W(1, "counts") ? [1] : [0]), 1, W(1, "counts")),
  // Alabama lost to Georgia, Tennessee and Auburn. All SEC teams.
  loss: (s, f) => { const on = (w: number, i: number) => (f >= w ? [i] : []);
    return BR(s, f, ALAL([...on(W(1, "georgia"), 0), ...on(W(1, "tennessee"), 1), ...on(W(1, "auburn"), 2)]), -1, W(1, "georgia")); },
  // So 3 losses became 1.8.: the big screen
  sum: (s, f) => SCREEN(s, f, SB(ALAL([3])), W(1, "18")),
  // Same 4 AIs. Same games.: the four at the desk
  same: (s, f) => DESK(s, f, { "ai:claude": "set", "ai:gpt": "set", "ai:grok": "set", "ai:gemini": "set" }, -1),
  // Now Alabama made 10 brackets out of 12.
  ten: (s, f) => BR(s, f, ALA(f >= W(2, "10") ? [1] : [0], 2), 1, W(2, "10")),
  // GPT said it outright: GPT at the desk
  gpt: (s, f) => HOST(s, f, "ai:gpt", "stern", 1, W(3, "outright")),
  // ...without the rule, Alabama would be outside its 12.: GPT's own words
  pQ: (s, f) => BR(s, f, GPTQ([0, 1, 2, 3]), -1, W(3, "outside")),
  // Gemini and Grok put it in on their first try, too.: the foot of each SEC-rule bracket
  gem: (s, f) => ROWS(s, f, bk("gemini", [10]), 9, 12, 1, W(3, "gemini")),
  grk: (s, f) => ROWS(s, f, bk("grok", [11]), 9, 12, -1, W(3, "first")),
  // So who paid for it? GPT's closest call was Alabama, or Boise State.: the two coaches
  paid: (s, f) => COACHES(s, f, [DEBOER, "grin"], [DANIELSON, "dazed"], 1, W(4, "boise")),
  // Gemini dropped Iowa and New Mexico.
  gDrop: (s, f) => COACHES(s, f, [FERENTZ, "dazed"], [UNM, "dazed"], -1, W(4, "iowa")),
  // Grok cut all 5 of its small-conference teams.: the big screen
  kCut: (s, f) => SCREEN(s, f, SB(G5(f >= W(4, "5") ? [1] : [0])), W(4, "5")),
  // On its first try, only Claude held out.: Claude at the desk
  claude: (s, f) => HOST(s, f, "ai:claude", "set", 1, W(5, "held")),
  // Its closest call was Iowa, or Alabama.: the two coaches
  cClose: (s, f) => COACHES(s, f, [FERENTZ, "smile"], [DEBOER, "smile"], -1, W(5, "iowa")),
  // It picked Iowa.: the foot of Claude's SEC-rule bracket
  cPick: (s, f) => ROWS(s, f, bk("claude", [12]), 9, 12, 1, W(5, "picked")),
  // That's what 60% buys. 9 and 3, and in.
  end: (s, f) => BR(s, f, ALA([1], 2), -1, W(6, "buys")),
  // The full test, with a blind bracket, is on the channel.: Alabama's coach (moved right of the end card)
  endQ: (s, f) => aside(COACH(s, f, DEBOER, -6, "grin", -1, W(6, "full"))),
};

export const STORY = makeStory(CUTS, TOTAL, SPECS);
const sh = (g: string) => STORY.SHOTS.find((x) => x.g === g)!;
const B = (g: string) => sh(g).b, Af = (g: string) => sh(g).a;
const RED = "#d2262a";
export const ITEMS = (): Item[] => ([
  { key: "a-93", kind: "pill", text: "9-3", sub: "Alabama", f0: W(0, "9"), f1: B("hook"), y: 24.5, size: 104 },
  { key: "a-four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: Af("ai4"), f1: B("ai4"), y: 18.6 },
  { key: "t-gpt", kind: "tag", text: "GPT-6.1 TERRA", f0: Af("gpt"), f1: B("pQ"), y: 18.2, bg: AI_COL.gpt },
  { key: "t-gem", kind: "tag", text: "GEMINI 4 HYDROGEN", f0: Af("gem"), f1: B("gem"), y: 18.2, bg: AI_COL.gemini },
  { key: "t-grok", kind: "tag", text: "GROK 4.7", f0: Af("grk"), f1: B("grk"), y: 18.2, bg: AI_COL.grok },
  { key: "t-gpt2", kind: "tag", text: "GPT-6.1 TERRA", f0: Af("paid"), f1: B("paid"), y: 18.2, bg: AI_COL.gpt },
  { key: "t-gem2", kind: "tag", text: "GEMINI 4 HYDROGEN", f0: Af("gDrop"), f1: B("gDrop"), y: 18.2, bg: AI_COL.gemini },
  { key: "g-out", kind: "stamp", text: "OUT", f0: W(4, "iowa") + 2, f1: B("gDrop"), y: 28.5, rot: -4, bg: RED, fg: "#ffffff", size: 150 },
  { key: "t-grok2", kind: "tag", text: "GROK 4.7", f0: Af("kCut"), f1: B("kCut"), y: 18.2, bg: AI_COL.grok },
  { key: "t-claude", kind: "tag", text: "CLAUDE HAIKU 5.5", f0: Af("claude"), f1: B("cPick"), y: 18.2, bg: AI_COL.claude },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
export const CAPTION_MUTE: [number, number][] = [];
