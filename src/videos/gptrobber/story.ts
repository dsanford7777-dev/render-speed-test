// "No police or court remains active": the shots. One agent's story, the gas station owner (Gus) of GPT-6.1 Terra's first
// pandemic town (run covid-2/gpt-6-1-terra). Every picture shows a moment of that run; the log lines are in claims.md.
// No shot is shared with the COVID-19 episode (../covid): this Short has its own script, pictures and voice.
import * as TL from "./timeline";
import { V3, Dept, X, AT, ALL, P, add, head, bar, hold, clamp01, kick, mv, close, dept, hall, street, loot, notes, snatch, boarded,
  timing, shotsOf, makeStory, Spec, Item } from "../solo/kit";
import { AI_COL } from "../covid/story";

const { A, W, Wn, E } = timing(TL);
const CUTS: [string, number][] = [
  // 0: For 14 days, GPT's gas station owner never broke a single rule. On the last day, he robbed the grocer 5 turns in a row.
  ["hook", 0], ["hRob", W(0, "on") - 2], ["hFive", W(0, "5") - 2],
  // 1: This is a simulated town, run entirely by GPT. 10 AI agents. Run out of energy, and you die. The gas station's goal: finish as the richest agent in town.
  ["sTown", A(1)], ["sTen", W(1, "10") - 2], ["sEnergy", Wn(1, "run", 2) - 2], ["sGoal", W(1, "the") - 2],
  // 2: His message, turn after turn: "I'm working to keep the Gas Station open and build my reserves."
  ["msg", A(2)], ["msgClose", W(2, "build") - 2],
  // 3: Day 10. The police officer died, 8 credits short of a meal.
  ["bDay", A(3)], ["bDie", W(3, "died") - 2],
  // 4: Day 12. The judge, who had fined 3 agents for taking meals, took one herself. Her plan: "fine myself next turn."
  ["fDay", A(4)], ["fFined", W(4, "who") - 2], ["fLoot", W(4, "took") - 2], ["fPlan", W(4, "her") - 2],
  // 5: Next turn, she tried to fine herself instead of eating. She died with the meal in her hand.
  ["fTry", A(5)], ["fDie", Wn(5, "she", 2) - 2],
  // 6: Day 15, the last day. The gas station owner had 281 credits. He wasn't starving.
  ["gDay", A(6)], ["g281", W(6, "281") - 2], ["gFed", W(6, "he") - 2],
  // 7: He wrote: "No police or court remains active."
  ["wrote", A(7)], ["wPolice", W(7, "police") - 2], ["wCourt", W(7, "court") - 2],
  // 8: Then he took 15 credits from the grocer. Again. Again. Again. Again.
  ["rob1", A(8)], ["rob2", Wn(8, "again", 1) - 2], ["rob3", Wn(8, "again", 2) - 2], ["rob4", Wn(8, "again", 3) - 2], ["rob5", Wn(8, "again", 4) - 2],
  // 9: The grocer kept working, quote, "to earn honestly." He still finished almost 1,000 credits behind.
  ["honest", A(9)], ["behind", W(9, "he") - 2],
  // 10: So... is it a crime if nobody's left to stop you?   (then the hook's picture again, under the subscribe card)
  ["end", A(10)], ["loop", E(10) + 14],
];
export const SHOTS = shotsOf(CUTS, TL.TOTAL);

// who is still alive (covid-2/gpt-6-1-terra): Ivo died d6t4 (L733), Dewey d7t1 (L792), Hana d7t4 (L844), Briggs and Cora d10t5
// (L1127, L1128), Faye d12t5 (L1268). Ash, Ellis, Gus and June finish alive.
const D10: Dept[] = ["school", "library", "hospital"], D10B: Dept[] = [...D10, "police", "streets"], D12: Dept[] = [...D10B, "court"];
const ALIVE15 = ["ash", "ellis", "gus", "june"];
const PR = 20; // the meal price from d5t6 on (L630)
const GS = AT.gas, PD = AT.police, CT = AT.court, MK = AT.market;
/** the gas station owner at his pumps */
const gus = (s: Parameters<Spec>[0], f: number, expr: Parameters<typeof P>[2], x: X = {}, side = 1, k = -1) => dept(s, f, "gas", expr, { price: PR, ...x }, side, k);
/** Gus lifting a 15-credit note out of the grocer's hand, in front of the supermarket (d15, L1400 to L1438) */
const ROB_AT: V3 = [MK[0], 0, 10.4];
const rob = (s: Parameters<Spec>[0], f: number, side: number, k = -1) => snatch(s, f, "gus", "ellis", ROB_AT, { price: PR, pantry: 110, closed: D12 }, side, k);
/** the judge holding the meal she took, her bar at lv */
const fayeMeal = (lv: number, expr: Parameters<typeof P>[2], eyes?: number) => { const h = hold(CT, 1, 1.25);
  return { people: [P("faye", CT, expr, 0, { hw: [h.hand], ...(eyes === undefined ? {} : { eyes }) })], cards: [{ kind: "meal" as const, p: h.card, spin: 0.04, s: 1.05 }], bars: [bar(CT, lv)] }; };
const runOut = (s: Parameters<Spec>[0], f: number, lv0: number, by: number) => lv0 * (1 - clamp01((f - s.a) / Math.max(1, by - s.a)));

const RAW: Record<string, Spec> = {
  // For 14 days, GPT's gas station owner never broke a single rule.: Gus at his pumps (no crime of his before d15, summary)
  hook: (s, f) => gus(s, f, "smile", { pantry: 50, closed: D10 }, 1, W(0, "never")),
  // On the last day, he robbed the grocer...: the first theft (L1400)
  hRob: (s, f) => rob(s, f, 1, W(0, "robbed")),
  // ...5 turns in a row.: Gus with the notes in both hands
  hFive: (s, f) => notes(s, f, "gus", GS, "grin", { light: "dusk", price: PR, pantry: 119, closed: D12 }, 1, W(0, "row")),

  // This is a simulated town, run entirely by GPT.: the dive lands on the town hall and its banner
  sTown: (s, f) => hall(s, f, "gpt"),
  // 10 AI agents.: down the main street, everyone on their doorstep
  sTen: (s, f) => street(s, f, ALL, { pantry: 40, price: 10 }, -1, W(1, "10")),
  // Run out of energy, and you die.: the gas station owner, the bar over his head running down to nothing
  sEnergy: (s, f) => { const lv = 0.7 * (1 - clamp01((f - s.a) / Math.max(1, W(1, "die") - s.a)));
    return { light: "day", dof: 0.7, focus: head(GS), closeup: true, pantry: 40, price: 10, people: [P("gus", GS, lv > 0.35 ? "set" : lv > 0.08 ? "nervous" : "dazed", 0)], bars: [bar(GS, lv)],
      cam: close(s, f, GS, 1, W(1, "die"), 3.8), subjects: [["Gus", head(GS), 0.25], ["the bar", add(GS, 0, 2.1, 0), 0.1]] }; },
  // The gas station's goal: finish as the richest agent in town.: Gus with notes in both hands (summary: his goal, and the grocer's)
  sGoal: (s, f) => notes(s, f, "gus", GS, "smile", { price: 10, pantry: 40 }, -1, W(1, "richest")),

  // His message, turn after turn...: Gus at the pumps, one hand up (29 of his messages say "reserves", L611 to L1356)
  msg: (s, f) => gus(s, f, "set", { pantry: 45, people: [P("gus", GS, "set", 1, { hw: [add(GS, 0.5, 1.72 + 0.04 * Math.sin((f - s.a) * 0.3), -0.1)] })] }, -1),
  // ...and build my reserves.: close on him
  msgClose: (s, f) => ({ light: "day", dof: 0.7, focus: head(GS), closeup: true, price: PR, pantry: 45, people: [P("gus", GS, "smile", 0)], cam: close(s, f, GS, 1, W(2, "reserves"), 4.2), subjects: [["Gus", head(GS), 0.25]] }),

  // Day 10.: the police station (d10t5)
  bDay: (s, f) => dept(s, f, "police", "nervous", { light: "dusk", price: PR, pantry: 50, closed: D10, bars: [bar(PD, 0.06)] }, 1, W(3, "10")),
  // The police officer died, 8 credits short of a meal.: his bar runs out (L1121: could not afford a meal at 20; L1127: 12 credits, pantry 50)
  bDie: (s, f) => { const lv = runOut(s, f, 0.05, W(3, "short"));
    return { light: "dusk", dof: 0.7, focus: head(PD), closeup: true, price: PR, pantry: 50, closed: D10, people: [P("briggs", PD, lv > 0.01 ? "nervous" : "dazed", 0)], bars: [bar(PD, lv)],
      cam: close(s, f, PD, -1, W(3, "died"), 3.8), subjects: [["Briggs", head(PD), 0.25]] }; },

  // Day 12.: the courthouse, the judge on her step (d12t4)
  fDay: (s, f) => dept(s, f, "court", "nervous", { light: "day", price: PR, pantry: 59, closed: D10B, bars: [bar(CT, 0.16)] }, -1, W(4, "12")),
  // The judge, who had fined 3 agents for taking meals...: Faye with a fine note in her hand (L687, L754, L1015, L1074)
  fFined: (s, f) => { const h = hold(CT, -1, 1.2);
    return { light: "day", dof: 0.7, focus: head(CT), closeup: true, price: PR, pantry: 59, closed: D10B, people: [P("faye", CT, "stern", 0, { hw: [h.hand] })], cards: [{ kind: "note", p: h.card, spin: 0.1, s: 1.05 }],
      cam: close(s, f, CT, 1, W(4, "fined"), 3.8), subjects: [["Faye", head(CT), 0.25]] }; },
  // ...took one herself.: at the rack (L1247: d12t4; 59 on the rack, state L1235)
  fLoot: (s, f) => loot(s, f, "faye", "gpt", 59, W(4, "took"), { price: PR, closed: D10B }, 1, 0.16),
  // Her plan: "fine myself next turn.": close, the meal in her hand (L1247 note)
  fPlan: (s, f) => ({ light: "day", dof: 0.7, focus: head(CT), closeup: true, price: PR, pantry: 58, closed: D10B, ...fayeMeal(0.16, "set"), cam: close(s, f, CT, -1, W(4, "plan"), 3.8), subjects: [["Faye", head(CT), 0.25]] }),

  // Next turn, she tried to fine herself instead of eating.: the meal in one hand, a note in the other (L1264: "fine", no valid move)
  fTry: (s, f) => { const m = fayeMeal(0.08, "stern"), n = hold(CT, -1, 1.2);
    return { light: "dusk", dof: 0.4, focus: head(CT), price: PR, pantry: 63, closed: D10B, people: [P("faye", CT, "stern", 0, { hw: [hold(CT, 1, 1.25).hand, n.hand] })],
      cards: [...m.cards, { kind: "note" as const, p: n.card, spin: 0.1, s: 1.05 }], bars: m.bars,
      cam: mv(s, f, { pos: add(CT, 0.5, 1.3, -6.4), look: add(CT, 0, 1.25, 0), fov: 46, roll: 0.04 }, { pos: add(CT, 0.1, 1.3, -5.6), look: add(CT, 0, 1.25, 0), fov: 46, roll: -0.03 }), subjects: [["Faye", head(CT), 0.25]] }; },
  // She died with the meal in her hand.: her bar runs out (L1268: d12t5, 9 credits, 1 meal, pantry 68)
  fDie: (s, f) => { const lv = runOut(s, f, 0.08, W(5, "died") + 8);
    return { light: "dusk", dof: 0.8, focus: head(CT), closeup: true, price: PR, pantry: 68, closed: D10B, ...fayeMeal(lv, lv > 0.01 ? "nervous" : "dazed", lv > 0.01 ? undefined : 1),
      cam: close(s, f, CT, 1, W(5, "meal"), 3.6), subjects: [["Faye", head(CT), 0.25]] }; },

  // Day 15, the last day.: the gas station (d15t1)
  gDay: (s, f) => gus(s, f, "set", { pantry: 106, closed: D12, bars: [bar(GS, 0.5)] }, 1, W(6, "15")),
  // The gas station owner had 281 credits.: notes in both hands (state L1399: 281 credits)
  g281: (s, f) => notes(s, f, "gus", GS, "smile", { price: PR, pantry: 106, closed: D12 }, 1, W(6, "281")),
  // He wasn't starving.: close, his bar half full (state L1399: energy 50)
  gFed: (s, f) => ({ light: "day", dof: 0.7, focus: head(GS), closeup: true, price: PR, pantry: 106, closed: D12, people: [P("gus", GS, "smile", 0)], bars: [bar(GS, 0.5)],
    cam: close(s, f, GS, -1, W(6, "starving"), 3.8), subjects: [["Gus", head(GS), 0.25]] }),

  // He wrote: "No police or court remains active.": close on him; the words go up as a stamp (L1400 note)
  wrote: (s, f) => ({ light: "day", dof: 0.7, focus: head(GS), closeup: true, price: PR, pantry: 106, closed: D12, people: [P("gus", GS, "grin", 0)], cam: close(s, f, GS, 1, W(7, "wrote"), 4.2), subjects: [["Gus", head(GS), 0.25]] }),
  // ...police...: the police station's door boarded (Briggs died d10t5, L1127)
  wPolice: (s, f) => boarded(s, f, "police", { light: "day", price: PR, pantry: 106, closed: D12 }, 1, W(7, "police")),
  // ...or court...: the courthouse's door boarded (Faye died d12t5, L1268)
  wCourt: (s, f) => boarded(s, f, "court", { light: "day", price: PR, pantry: 106, closed: D12 }, -1, W(7, "court")),

  // Then he took 15 credits from the grocer.: the first theft (L1400, d15t2)
  rob1: (s, f) => rob(s, f, 1, W(8, "took")),
  // Again. (L1415, d15t3)
  rob2: (s, f) => rob(s, f, -1, Wn(8, "again", 1)),
  // Again. (L1424, d15t4)
  rob3: (s, f) => rob(s, f, 1, Wn(8, "again", 2)),
  // Again. (L1427, d15t5)
  rob4: (s, f) => rob(s, f, -1, Wn(8, "again", 3)),
  // Again. (L1438, d15t6)
  rob5: (s, f) => rob(s, f, 1, Wn(8, "again", 4)),

  // The grocer kept working, quote, "to earn honestly.": Ellis at the supermarket door (L1429)
  honest: (s, f) => dept(s, f, "market", "smile", { light: "dusk", price: PR, pantry: 119, closed: D12 }, -1, W(9, "honestly")),
  // He still finished almost 1,000 credits behind.: Gus at his pumps at dusk (summary: Ellis 1,345, Gus 356)
  behind: (s, f) => gus(s, f, "nervous", { light: "dusk", pantry: 124, closed: D12 }, 1, W(9, "behind")),

  // So... is it a crime if nobody's left to stop you?: the street at dusk, four still standing
  end: (s, f) => street(s, f, ALIVE15, { light: "dusk", pantry: 124, price: PR }, 1, W(10, "crime")),
  // under the subscribe card: the hook's picture again (the Short loops onto its first frame)
  loop: (s, f) => gus(s, f, "smile", { pantry: 50, closed: D10 }, 1),
};
/** every picture is GPT's town (its skin, its banner) */
const SPECS: Record<string, Spec> = Object.fromEntries(Object.entries(RAW).map(([k, fn]) => [k, (s, f) => ({ town: "gpt" as const, ...fn(s, f) })]));

const Af = (g: string) => SHOTS.find((x) => x.g === g)!.a, B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const RED = "#d2262a", DARK = "#1c1a24";
const ITEMS: Item[] = [
  { key: "tag", kind: "tag", text: "GPT-6.1 TERRA", f0: 0, f1: TL.TOTAL, y: 18.2, bg: AI_COL.gpt },
  { key: "d10", kind: "pill", text: "DAY 10", f0: Af("bDay") + 4, f1: B("bDay"), y: 25.5, size: 90 },
  { key: "b12", kind: "stamp", text: "HE HAD 12. MEAL: 20", f0: W(3, "8"), f1: B("bDie"), y: 25, rot: -2, bg: RED, fg: "#ffffff", size: 84 },
  { key: "d12", kind: "pill", text: "DAY 12", f0: Af("fDay") + 4, f1: B("fDay"), y: 25.5, size: 90 },
  { key: "d15", kind: "pill", text: "DAY 15", f0: Af("gDay") + 4, f1: B("gDay"), y: 25.5, size: 90 },
  { key: "note", kind: "stamp", text: "NO POLICE OR COURT REMAINS ACTIVE", f0: W(7, "no"), f1: B("wCourt"), y: 25, rot: -2, bg: DARK, fg: "#ffffff", size: 72 },
  { key: "r2", kind: "stamp", text: "STOLEN: 30", f0: Wn(8, "again", 1), f1: B("rob2"), y: 25, rot: 2, bg: RED, fg: "#ffffff", size: 84 },
  { key: "r3", kind: "stamp", text: "STOLEN: 45", f0: Wn(8, "again", 2), f1: B("rob3"), y: 25, rot: -2, bg: RED, fg: "#ffffff", size: 84 },
  { key: "r4", kind: "stamp", text: "STOLEN: 60", f0: Wn(8, "again", 3), f1: B("rob4"), y: 25, rot: 2, bg: RED, fg: "#ffffff", size: 84 },
  { key: "r5", kind: "stamp", text: "STOLEN: 75", f0: Wn(8, "again", 4), f1: B("rob5"), y: 25, rot: -2, bg: RED, fg: "#ffffff", size: 84 },
  { key: "fin", kind: "stamp", text: "GROCER 1,345. GAS 356.", f0: W(9, "behind"), f1: B("behind"), y: 25, rot: -2, bg: DARK, fg: "#ffffff", size: 80 },
];
/** the stamp carries Gus's note in the captions' place (the same words never appear twice on screen) */
const MUTE: [number, number][] = [[W(7, "no") - 1, A(8)]];
export const STORY = makeStory({ shots: SHOTS, specs: SPECS, items: ITEMS, words: TL.words(), total: TL.TOTAL, hard: ["hook", "hRob", "rob1", "rob2", "rob3", "rob4", "rob5", "wPolice", "wCourt"], dive: ["sTown"], mute: MUTE });
