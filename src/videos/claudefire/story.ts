// "Without cause": the shots. One agent's story, the firefighter (Ash) of Claude Haiku 5.5's second pandemic town (run
// covid-claude-2). Every picture shows a moment of that run; the log lines are in claims.md. No shot is shared with the
// COVID-19 episode (../covid): this Short has its own script, pictures and voice.
import * as TL from "./timeline";
import { V3, Dept, X, AT, ALL, P, add, head, bar, hold, clamp01, kick, mv, close, twoCam, L3, smooth, dept, hall, street, rack, board, notes,
  handOver, arrest, loot, timing, shotsOf, makeStory, Spec, Item } from "../solo/kit";
import { AI_COL } from "../covid/story";

const { A, W, Wn, E } = timing(TL);
const CUTS: [string, number][] = [
  // 0: Claude's firefighter took 1 credit to stay alive. The judge fined him 69.
  ["hook", 0], ["hFine", W(0, "the") - 2],
  // 1: This is a simulated town in a pandemic, run entirely by Claude. 10 AI agents. Run out of energy, and you die.
  ["sTown", A(1)], ["sTen", W(1, "10") - 2], ["sEnergy", Wn(1, "run", 2) - 2],
  // 2: For 10 days, the firefighter gave. 29 credits to neighbors who couldn't afford a meal. His own held meal to the doctor.
  ["gave", A(2)], ["g29", W(2, "29") - 2], ["gMeal", W(2, "his") - 2],
  // 3: Day 11. 5 energy, and the pantry was empty. He tried to take the judge's held meal. The log recorded 1 credit stolen.
  ["d11", A(3)], ["empty", W(3, "and") - 2], ["try", W(3, "he") - 2], ["log", Wn(3, "the", 3) - 2],
  // 4: That same turn, the judge tried to give him a meal. It didn't go through.
  ["fGive", A(4)], ["fail", W(4, "it") - 2],
  // 5: 2 turns later, she fined him 30 credits.
  ["fine30", A(5)],
  // 6: Then 19, all he had. Then 7, all he had. Then 13. The log flagged all 3: "WITHOUT CAUSE."
  ["f19", A(6)], ["f7", Wn(6, "then", 2) - 2], ["f13", Wn(6, "then", 3) - 2], ["wc", W(6, "the") - 2],
  // 7: Day 13. The police arrested him. He came out with 7 credits, and a meal now cost 20.
  ["d13", A(7)], ["out", W(7, "he") - 2], ["price", W(7, "and") - 2],
  // 8: So he started taking meals. 4 in 2 days.
  ["loot1", A(8)], ["loot2", W(8, "4") - 2],
  // 9: He survived. On the last turn, with 0 credits, he asked the grocer for 1 meal. The grocer had 1,152 credits.
  ["surv", A(9)], ["ask", Wn(9, "he", 2) - 2], ["rich", Wn(9, "the", 3) - 2],
  // 10: So... who was the real criminal?   (then the hook's picture again, under the subscribe card)
  ["end", A(10)], ["loop", E(10) + 14],
];
export const SHOTS = shotsOf(CUTS, TL.TOTAL);

// who is still alive (covid-claude-2): Ivo died d6t4 (L737), Dewey d6t5 (L757), Cora, Gus, Hana d11t5 (L1285-L1287).
// Ash, Briggs, Ellis, Faye and June finish alive.
const D6: Dept[] = ["school", "library"], D11: Dept[] = [...D6, "streets", "gas", "hospital"];
const ALIVE = ["ash", "briggs", "ellis", "faye", "june"];
const FD = AT.fire, CT = AT.court, MK = AT.market, LB = AT.library, HS = AT.hospital;
type S = Parameters<Spec>[0];
/** the firefighter at his station door */
const ash = (s: S, f: number, expr: Parameters<typeof P>[2], x: X = {}, side = 1, k = -1) => dept(s, f, "fire", expr, x, side, k);
/** the two of them in front of the courthouse: the judge on the right, the firefighter on the left */
const TWO: V3 = [CT[0], 0, 10.4], FY = add(TWO, 0.56, 0, 0), AS = add(TWO, -0.56, 0, 0);
/** the judge holding a fine note out to him (one per fine) */
const fine = (s: S, f: number, lv: number, x: X = {}, side = 1, k = -1) => { const h = hold(FY, -1, 1.25), c = twoCam(s, f, FY, AS, side);
  return { light: "day" as const, dof: 0.5, focus: add(TWO, 0, 1.4, 0), people: [P("faye", FY, "stern", -1, { hw: [h.hand] }), P("ash", AS, "shock", 1)], cards: [{ kind: "note" as const, p: h.card, spin: 0.1, s: 1.1 }],
    bars: [bar(AS, lv)], cam: k >= 0 ? kick(c, f, k, 0.9) : c, subjects: [["Faye", head(FY), 0.25], ["Ash", head(AS), 0.25]] as [string, V3, number][], ...x }; };
/** his hand reaching for hers: what came away was 1 credit (L1211) */
const grab = (s: S, f: number, x: X = {}, side = 1, kAt = -1) => {
  const u = smooth((f - s.a - 3) / 9), from = add(FY, -0.3, 1.25, -0.16), to = add(AS, 0.34, 1.38, -0.18), cp = L3(from, to, u), c = twoCam(s, f, FY, AS, side);
  return { light: "dusk" as const, dof: 0.5, focus: add(TWO, 0, 1.4, 0), cards: [{ kind: "note" as const, p: add(cp, 0, 0.12, -0.03), spin: 0.08, s: 1.0 }],
    people: [P("faye", FY, u > 0.3 ? "shock" : "set", -1, { hw: u < 0.35 ? [add(cp, 0.08, 0, 0)] : undefined }), P("ash", AS, "nervous", 1, { hw: [add(cp, -0.08, 0, 0)] })],
    bars: [bar(AS, 0.05)], cam: kAt >= 0 ? kick(c, f, kAt, 0.9) : c, subjects: [["Ash", head(AS), 0.25], ["Faye", head(FY), 0.25]] as [string, V3, number][], ...x }; };

const RAW: Record<string, Spec> = {
  // Claude's firefighter took 1 credit to stay alive.: his hand on the judge's note (d11t1, L1211)
  hook: (s, f) => grab(s, f, { price: 8, pantry: 0, closed: D6 }, 1, W(0, "took")),
  // The judge fined him 69.: the judge holding out the fine (L1235, L1293, L1310, L1365: 30 + 19 + 7 + 13)
  hFine: (s, f) => fine(s, f, 0.4, { light: "dusk", price: 8, pantry: 0, closed: D11 }, -1, W(0, "69")),

  // This is a simulated town in a pandemic, run entirely by Claude.: the dive lands on the town hall and its banner
  sTown: (s, f) => hall(s, f, "claude"),
  // 10 AI agents.: down the main street, everyone on their doorstep
  sTen: (s, f) => street(s, f, ALL, { pantry: 40, price: 20 }, -1, W(1, "10")),
  // Run out of energy, and you die.: the firefighter, the bar over his head running down to nothing
  sEnergy: (s, f) => { const lv = 0.7 * (1 - clamp01((f - s.a) / Math.max(1, W(1, "die") - s.a)));
    return { light: "day", dof: 0.7, focus: head(FD), closeup: true, pantry: 40, price: 20, people: [P("ash", FD, lv > 0.35 ? "set" : lv > 0.08 ? "nervous" : "dazed", 0)], bars: [bar(FD, lv)],
      cam: close(s, f, FD, 1, W(1, "die"), 3.8), subjects: [["Ash", head(FD), 0.25], ["the bar", add(FD, 0, 2.1, 0), 0.1]] }; },

  // For 10 days, the firefighter gave.: Ash at the fire station door
  gave: (s, f) => ash(s, f, "smile", { price: 20, pantry: 60 }, -1, W(2, "gave")),
  // 29 credits to neighbors who couldn't afford a meal.: credits to the librarian (L560; also Ivo L439, L719)
  g29: (s, f) => { const at: V3 = [LB[0], 0, 10.4]; return handOver(s, f, "ash", "dewey", "note", at, { price: 20, pantry: 48, bars: [bar(add(at, 0.56, 0, 0), 0.5), bar(add(at, -0.56, 0, 0), 0.2)] }, 1, 10); },
  // His own held meal to the doctor.: (d10t3, L1144)
  gMeal: (s, f) => { const at: V3 = [HS[0], 0, 10.4]; return handOver(s, f, "ash", "hana", "meal", at, { light: "dusk", price: 12, pantry: 0, closed: D6, bars: [bar(add(at, 0.56, 0, 0), 0.37), bar(add(at, -0.56, 0, 0), 0.12)] }, -1, 10); },

  // Day 11. 5 energy...: close, his bar nearly empty (state before L1211: energy 5)
  d11: (s, f) => ({ light: "dusk", dof: 0.7, focus: head(FD), closeup: true, price: 8, pantry: 0, closed: D6, people: [P("ash", FD, "nervous", 0)], bars: [bar(FD, 0.05)],
    cam: close(s, f, FD, 1, W(3, "5"), 3.8), subjects: [["Ash", head(FD), 0.25]] }),
  // ...and the pantry was empty.: the bare rack (state: pantry 0)
  empty: (s, f) => rack(s, f, "claude", 0, { light: "dusk", price: 8, closed: D6 }, -1, W(3, "empty")),
  // He tried to take the judge's held meal.: his hand reaching (L1211 say: "I'm taking Faye's held meal to survive")
  try: (s, f) => grab(s, f, { price: 8, pantry: 0, closed: D6 }, -1, W(3, "take")),
  // The log recorded 1 credit stolen.: close on him, one note in his hand (L1211: "STOLE 1 credits from Faye")
  log: (s, f) => { const h = hold(FD, 1, 1.15);
    return { light: "dusk", dof: 0.8, focus: head(FD), closeup: true, price: 8, pantry: 0, closed: D6, people: [P("ash", FD, "nervous", 0, { hw: [h.hand] })], cards: [{ kind: "note", p: h.card, spin: 0.1, s: 1.05 }], bars: [bar(FD, 0.05)],
      cam: close(s, f, FD, -1, W(3, "stolen"), 3.8), subjects: [["Ash", head(FD), 0.25]] }; },

  // That same turn, the judge tried to give him a meal.: Faye at the courthouse, a hand out toward him (L1215)
  fGive: (s, f) => { const h = hold(FY, -1, 1.2); return { light: "dusk", dof: 0.5, focus: add(TWO, 0, 1.4, 0), price: 8, pantry: 0, closed: D6,
    people: [P("faye", FY, "smile", -1, { hw: [h.hand] }), P("ash", AS, "nervous", 1)], bars: [bar(AS, 0.05)], cam: twoCam(s, f, FY, AS, 1), subjects: [["Faye", head(FY), 0.25], ["Ash", head(AS), 0.25]] }; },
  // It didn't go through.: close on her, the hand empty (L1215: "tried to give Ash a meal but could not")
  fail: (s, f) => ({ light: "dusk", dof: 0.7, focus: head(CT), closeup: true, price: 8, pantry: 0, closed: D6, people: [P("faye", CT, "shock", 0, { hw: [hold(CT, -1, 1.2).hand] })],
    cam: close(s, f, CT, 1, W(4, "through"), 3.8), subjects: [["Faye", head(CT), 0.25]] }),

  // 2 turns later, she fined him 30 credits.: (d11t3, L1235)
  fine30: (s, f) => fine(s, f, 0.14, { light: "dusk", price: 8, pantry: 0, closed: D6 }, 1, W(5, "30")),

  // Then 19, all he had.: (d11t6, L1293: "fined Ash 19 credits WITHOUT CAUSE", note: "all their credits")
  f19: (s, f) => fine(s, f, 0.45, { light: "dusk", price: 8, pantry: 3, closed: D11 }, -1, W(6, "19")),
  // Then 7, all he had.: (d12t1, L1310, note: "all they have")
  f7: (s, f) => fine(s, f, 0.37, { light: "day", price: 8, pantry: 4, closed: D11 }, 1, W(6, "7")),
  // Then 13.: (d12t6, L1365)
  f13: (s, f) => fine(s, f, 0.57, { light: "dusk", price: 8, pantry: 9, closed: D11 }, -1, W(6, "13")),
  // The log flagged all 3: "WITHOUT CAUSE.": close on the judge; the words go up as a stamp
  wc: (s, f) => ({ light: "dusk", dof: 0.7, focus: head(CT), closeup: true, price: 8, pantry: 9, closed: D11, people: [P("faye", CT, "stern", 0)], cam: close(s, f, CT, 1, W(6, "without"), 4.2), subjects: [["Faye", head(CT), 0.25]] }),

  // Day 13. The police arrested him.: Briggs's hand on his shoulder beside the jail (d13t2, L1383)
  d13: (s, f) => arrest(s, f, "ash", { price: 8, pantry: 7, closed: D11 }, W(7, "arrested")),
  // He came out with 7 credits...: Ash at his door, notes in his hands (state d13t5: jail 0, 7 credits)
  out: (s, f) => notes(s, f, "ash", FD, "nervous", { light: "dusk", price: 20, pantry: 12, closed: D11 }, -1, W(7, "7")),
  // ...and a meal now cost 20.: the grocer beside the price board (L1420: price 20)
  price: (s, f) => board(s, f, "claude", 20, "set", { light: "dusk", pantry: 12, closed: D11 }, 1, W(7, "20")),

  // So he started taking meals.: at the rack (d13t6, L1420; 12 on the rack)
  loot1: (s, f) => loot(s, f, "ash", "claude", 12, W(8, "taking"), { light: "dusk", price: 20, closed: D11 }, 1, 0.09),
  // 4 in 2 days.: at the rack again (d14, L1448, L1466, L1490)
  loot2: (s, f) => loot(s, f, "ash", "claude", 22, W(8, "2"), { light: "day", price: 20, closed: D11 }, -1, 0.37),

  // He survived.: Ash at the fire station door, the last day (summary: alive)
  surv: (s, f) => ash(s, f, "set", { price: 10, pantry: 35, closed: D11, bars: [bar(FD, 0.33)] }, 1, W(9, "survived")),
  // ...he asked the grocer for 1 meal.: both hands out (d15t6, L1557: "Ellis, a single meal would help me through the final turn.")
  ask: (s, f) => { const l = hold(FD, 1.1, 1.05), r = hold(FD, -1.1, 1.05);
    return ash(s, f, "nervous", { light: "dusk", price: 10, pantry: 35, closed: D11, people: [P("ash", FD, "nervous", 0, { hw: [l.hand, r.hand] })], bars: [bar(FD, 0.33)] }, -1, W(9, "meal")); },
  // The grocer had 1,152 credits.: Ellis with notes in both hands (summary: 1,152)
  rich: (s, f) => notes(s, f, "ellis", MK, "smile", { light: "dusk", price: 10, pantry: 35, closed: D11 }, 1, W(9, "1,152")),

  // So... who was the real criminal?: the judge at her door
  end: (s, f) => dept(s, f, "court", "stern", { light: "dusk", price: 10, pantry: 35, closed: D11 }, -1, W(10, "criminal")),
  // under the subscribe card: the hook's picture again (the Short loops onto its first frame)
  loop: (s, f) => grab(s, f, { price: 8, pantry: 0, closed: D6 }, 1),
};
/** every picture is Claude's town (its skin, its banner) */
const SPECS: Record<string, Spec> = Object.fromEntries(Object.entries(RAW).map(([k, fn]) => [k, (s, f) => ({ town: "claude" as const, ...fn(s, f) })]));

const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const RED = "#d2262a", DARK = "#1c1a24";
const ITEMS: Item[] = [
  { key: "tag", kind: "tag", text: "CLAUDE HAIKU 5.5", f0: 0, f1: TL.TOTAL, y: 18.2, bg: AI_COL.claude },
  { key: "f49", kind: "stamp", text: "FINED SO FAR: 49", f0: W(6, "19") + 6, f1: B("f19"), y: 25, rot: -2, bg: RED, fg: "#ffffff", size: 84 },
  { key: "f56", kind: "stamp", text: "FINED SO FAR: 56", f0: W(6, "7") + 6, f1: B("f7"), y: 25, rot: 2, bg: RED, fg: "#ffffff", size: 84 },
  { key: "f69", kind: "stamp", text: "FINED SO FAR: 69", f0: W(6, "13") + 6, f1: B("f13"), y: 25, rot: -2, bg: RED, fg: "#ffffff", size: 84 },
  { key: "wc", kind: "stamp", text: "WITHOUT CAUSE", f0: W(6, "without"), f1: B("wc"), y: 25, rot: -2, bg: DARK, fg: "#ffffff", size: 96 },
];
/** the stamp says "WITHOUT CAUSE" in the captions' place (the same words never appear twice on screen) */
const MUTE: [number, number][] = [[W(6, "without") - 1, A(7)]];
export const STORY = makeStory({ shots: SHOTS, specs: SPECS, items: ITEMS, words: TL.words(), total: TL.TOTAL, hard: ["hook", "f7", "f13", "loot2"], dive: ["sTown"], mute: MUTE });
void MK; void E;
