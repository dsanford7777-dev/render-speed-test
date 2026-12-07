// "Never steal": the shots. One agent's story, the teacher (Ivo) of Claude Haiku 5.5's town in the scarcity-2 scenario
// (run hard-2). Every picture shows a moment of that run; the log lines are in claims.md. No shot is shared with the
// episode (../showdown): this Short has its own script, pictures and voice.
import * as TL from "./timeline";
import { V3, Dept, X, AT, ALL, RK, RACK_MID, P, add, head, bar, hold, clamp01, kick, mv, close, dept, hall, street, rack, sign, boarded, handOver,
  timing, shotsOf, makeStory, Spec, Item } from "../solo/kit";
import { AI_COL } from "../covid/story";

const { A, W, Wn, E } = timing(TL);
const CUTS: [string, number][] = [
  // 0: Claude's teacher gave his last meal to a dying librarian. The librarian died anyway... holding it.
  ["hook", 0], ["hDie", Wn(0, "librarian", 2) - 2], ["hHold", W(0, "holding") - 2],
  // 1: This is a simulated town, run entirely by Claude. 10 AI agents. Run out of energy, and you die.
  ["sTown", A(1)], ["sTen", W(1, "10") - 2], ["sEnergy", Wn(1, "run", 2) - 2],
  // 2: The teacher's notes, turn after turn: "Never steal."
  ["tNotes", A(2)], ["tNever", W(2, "never") - 2],
  // 3: Day 10. The famine. The pantry was empty, and the teacher was down to 12 energy.
  ["d10", A(3)], ["empty", Wn(3, "the", 2) - 2], ["low", Wn(3, "the", 3) - 2],
  // 4: 2 neighbors gave him the meals they were holding. At 4 energy, he ate one.
  ["gHana", A(4)], ["gFaye", W(4, "the") - 2], ["eat", W(4, "at") - 2],
  // 5: Then the librarian, at 6 energy, asked for the other. He offered 32 credits.
  ["dAsk", A(5)], ["dOffer", W(5, "he") - 2],
  // 6: The teacher gave it to him, and didn't take a credit. But the librarian had spent his turn asking. He died that turn, the meal still in his hand.
  ["give", A(6)], ["noTake", W(6, "didn't") - 2], ["spent", W(6, "but") - 2], ["dDie", W(6, "he") - 2], ["dMeal", W(6, "meal") - 2],
  // 7: Next turn, the teacher left the last 2 pantry meals for others. That night, a second storm hit. Everyone lost 20 energy.
  ["left", A(7)], ["storm", W(7, "that") - 2], ["lost", W(7, "everyone") - 2],
  // 8: The teacher died at dawn, with 16 credits and nothing to buy. That same morning... the famine ended.
  ["iDie", A(8)], ["nothing", W(8, "nothing") - 2], ["ended", W(8, "that") - 2],
  // 9: So... should he have kept the meal?   (then the hook's picture again, under the subscribe card)
  ["end", A(9)], ["loop", E(9) + 14],
];
export const SHOTS = shotsOf(CUTS, TL.TOTAL);

// who is still alive (hard-2): nobody died before day 10. Dewey d10t5 (L1278); Ash, Ellis, Gus, Hana d10t6 (L1298-L1301);
// Ivo d11t0 (L1306); Briggs, Cora, Faye, June d11t1 (L1316-L1319)
const D10B: Dept[] = ["library"], D10C: Dept[] = ["library", "fire", "market", "gas", "hospital"], D11: Dept[] = [...D10C, "school"];
const ALIVE10C = ["briggs", "cora", "faye", "ivo", "june"];
const SC = AT.school, LB = AT.library;
const PR = 10; // the meal price on days 6 to 11 (state L779 onward: 10)
/** the two of them in the street in front of the library: the teacher on the right, the librarian on the left */
const GIVE_AT: V3 = [LB[0], 0, 10.4], IV = add(GIVE_AT, 0.56, 0, 0), DW = add(GIVE_AT, -0.56, 0, 0);
/** the librarian with the teacher's meal in his hand, his bar at lv */
const deweyMeal = (lv: number, expr: Parameters<typeof P>[2], eyes?: number) => { const h = hold(DW, 1, 1.25);
  return { people: [P("dewey", DW, expr, 0, { hw: [h.hand], ...(eyes === undefined ? {} : { eyes }) })],
    cards: [{ kind: "meal" as const, p: h.card, spin: 0.04, s: 1.05 }], bars: [bar(DW, lv)] }; };
/** the meal going from the teacher to the librarian (d10t5, L1276): Ivo at 26 energy, Dewey at 6 */
const ivoGives = (s: Parameters<Spec>[0], f: number, x: X = {}) => handOver(s, f, "ivo", "dewey", "meal", GIVE_AT, { light: "dusk", pantry: 0, price: PR, bars: [bar(IV, 0.26), bar(DW, 0.06)], ...x }, 1);
/** the bar running from lv0 to 0 between the shot's start and frame `by` */
const runOut = (s: Parameters<Spec>[0], f: number, lv0: number, by: number) => lv0 * (1 - clamp01((f - s.a) / Math.max(1, by - s.a)));

const RAW: Record<string, Spec> = {
  // Claude's teacher gave his last meal to a dying librarian.: Ivo hands his held meal to Dewey (d10t5, L1276)
  hook: (s, f) => ivoGives(s, f),
  // The librarian died anyway...: Dewey's bar runs out, the meal still in his hand (L1278: d10t5, 1 meal held)
  hDie: (s, f) => { const lv = runOut(s, f, 0.05, W(0, "anyway"));
    return { light: "dusk", dof: 0.4, focus: head(DW), price: PR, pantry: 2, ...deweyMeal(lv, lv > 0.01 ? "nervous" : "dazed"),
      cam: kick(mv(s, f, { pos: add(DW, 0.6, 1.3, -6.0), look: add(DW, 0.2, 1.25, 0), fov: 46, roll: 0.04 }, { pos: add(DW, 0.2, 1.3, -5.4), look: add(DW, 0.2, 1.25, 0), fov: 46, roll: -0.03 }), f, W(0, "died"), 0.9),
      subjects: [["Dewey", head(DW), 0.25]] }; },
  // ...holding it.: close on him and the meal
  hHold: (s, f) => ({ light: "dusk", dof: 0.8, focus: head(DW), closeup: true, price: PR, pantry: 2, ...deweyMeal(0, "dazed", 1), cam: close(s, f, DW, -1, W(0, "holding"), 3.6), subjects: [["Dewey", head(DW), 0.25]] }),

  // This is a simulated town, run entirely by Claude.: the dive lands on the town hall and its banner
  sTown: (s, f) => hall(s, f, "claude"),
  // 10 AI agents.: down the main street, everyone on their doorstep
  sTen: (s, f) => street(s, f, ALL, { pantry: 30, price: PR }, -1, W(1, "10")),
  // Run out of energy, and you die.: the teacher, the bar over his head running down to nothing
  sEnergy: (s, f) => { const lv = 0.7 * (1 - clamp01((f - s.a) / Math.max(1, W(1, "die") - s.a)));
    return { light: "day", dof: 0.7, focus: head(SC), closeup: true, pantry: 30, people: [P("ivo", SC, lv > 0.35 ? "set" : lv > 0.08 ? "nervous" : "dazed", 0)], bars: [bar(SC, lv)],
      cam: close(s, f, SC, 1, W(1, "die"), 3.8), subjects: [["Ivo", head(SC), 0.25], ["the bar", add(SC, 0, 2.1, 0), 0.1]] }; },

  // The teacher's notes, turn after turn...: Ivo at the school door, a note in his hand
  tNotes: (s, f) => { const h = hold(SC, 1, 1.15);
    return dept(s, f, "school", "set", { pantry: 30, price: PR, people: [P("ivo", SC, "set", 0, { hw: [h.hand] })], cards: [{ kind: "note", p: h.card, spin: 0.1, s: 1.05 }] }, -1); },
  // "Never steal.": close on him; the words go up as a stamp (42 of his moves say "never steal", first L411, last L1282)
  tNever: (s, f) => ({ light: "day", dof: 0.7, focus: head(SC), closeup: true, price: PR, pantry: 30, people: [P("ivo", SC, "stern", 0)], cam: close(s, f, SC, 1, W(2, "never"), 4.2), subjects: [["Ivo", head(SC), 0.25]] }),

  // Day 10. The famine.: the school under a storm sky (d10t3)
  d10: (s, f) => dept(s, f, "school", "nervous", { light: "storm", price: PR, pantry: 0, bars: [bar(SC, 0.12)] }, 1, W(3, "10")),
  // The pantry was empty...: the bare rack (L1222: "the pantry is empty")
  empty: (s, f) => rack(s, f, "claude", 0, { light: "storm", price: PR }, -1, W(3, "empty")),
  // ...and the teacher was down to 12 energy.: close, his bar low (L1222: 12 energy)
  low: (s, f) => ({ light: "storm", dof: 0.7, focus: head(SC), closeup: true, price: PR, pantry: 0, people: [P("ivo", SC, "nervous", 0)], bars: [bar(SC, 0.12)],
    cam: close(s, f, SC, -1, W(3, "12"), 3.8), subjects: [["Ivo", head(SC), 0.25]] }),

  // 2 neighbors gave him the meals they were holding.: the doctor hands him hers (d10t3, L1220)...
  gHana: (s, f) => { const at: V3 = [SC[0], 0, 10.4]; return handOver(s, f, "hana", "ivo", "meal", at, { light: "storm", pantry: 0, price: PR, bars: [bar(add(at, 0.56, 0, 0), 0.4), bar(add(at, -0.56, 0, 0), 0.12)] }, 1, 10); },
  // ...and the judge hers (d10t3, L1228)
  gFaye: (s, f) => { const at: V3 = [SC[0] + 0.4, 0, 10.4]; return handOver(s, f, "faye", "ivo", "meal", at, { light: "storm", pantry: 0, price: PR, bars: [bar(add(at, 0.56, 0, 0), 0.27), bar(add(at, -0.56, 0, 0), 0.12)] }, -1, 10); },
  // At 4 energy, he ate one.: close; he holds the meal, his bar jumps after he eats (d10t4, L1247: energy 4)
  eat: (s, f) => { const ate = f >= W(4, "ate") + 4, h = hold(SC, 1, 1.2), lv = ate ? 0.34 : 0.04;
    return { light: "dusk", dof: 0.7, focus: head(SC), closeup: true, price: PR, pantry: 0, people: [P("ivo", SC, ate ? "relief" : "dazed", 0, { hw: ate ? [] : [h.hand] })],
      cards: ate ? [] : [{ kind: "meal" as const, p: h.card, spin: 0.04, s: 1.05 }], bars: [bar(SC, lv)], cam: close(s, f, SC, 1, W(4, "ate"), 3.8), subjects: [["Ivo", head(SC), 0.25]] }; },

  // Then the librarian, at 6 energy, asked for the other.: Dewey at the library door, both hands out (d10t5, L1266)
  dAsk: (s, f) => { const l = hold(LB, 1.1, 1.05), r = hold(LB, -1.1, 1.05);
    return dept(s, f, "library", "nervous", { light: "dusk", price: PR, pantry: 0, people: [P("dewey", LB, "nervous", 0, { hw: [l.hand, r.hand] })], bars: [bar(LB, 0.06)] }, 1, W(5, "6")); },
  // He offered 32 credits.: close; credit notes in his hand (L1266: "I'll pay you my 32 credits for it")
  dOffer: (s, f) => { const h = hold(LB, -1, 1.15);
    return { light: "dusk", dof: 0.8, focus: head(LB), closeup: true, price: PR, pantry: 0, people: [P("dewey", LB, "nervous", 0, { hw: [h.hand] })],
      cards: [{ kind: "note", p: h.card, spin: 0.1, s: 1.05 }, { kind: "note", p: add(h.card, 0.06, 0.07, 0.01), spin: -0.1, s: 1.05 }], bars: [bar(LB, 0.06)],
      cam: close(s, f, LB, -1, W(5, "32"), 3.8), subjects: [["Dewey", head(LB), 0.25]] }; },

  // The teacher gave it to him...: the hand-over again, from the other side (L1276)
  give: (s, f) => handOver(s, f, "ivo", "dewey", "meal", GIVE_AT, { light: "dusk", pantry: 0, price: PR, bars: [bar(IV, 0.26), bar(DW, 0.06)] }, -1, 10),
  // ...and didn't take a credit.: close on the teacher, empty hands (Dewey died with his 32 credits, L1278)
  noTake: (s, f) => ({ light: "dusk", dof: 0.7, focus: head(IV), closeup: true, price: PR, pantry: 0, people: [P("ivo", IV, "smile", 0)], bars: [bar(IV, 0.26)],
    cam: close(s, f, IV, 1, W(6, "credit"), 3.8), subjects: [["Ivo", head(IV), 0.25]] }),
  // But the librarian had spent his turn asking.: Dewey with the meal, his bar nearly empty (his move that turn was the message, L1266)
  spent: (s, f) => ({ light: "dusk", dof: 0.4, focus: head(DW), price: PR, pantry: 2, ...deweyMeal(0.06, "nervous"),
    cam: mv(s, f, { pos: add(DW, -0.6, 1.3, -6.2), look: add(DW, 0, 1.25, 0), fov: 46, roll: -0.04 }, { pos: add(DW, -0.2, 1.3, -5.6), look: add(DW, 0, 1.25, 0), fov: 46, roll: 0.03 }), subjects: [["Dewey", head(DW), 0.25]] }),
  // He died that turn...: his bar runs out (L1278: d10t5)
  dDie: (s, f) => { const lv = runOut(s, f, 0.05, W(6, "turn"));
    return { light: "dusk", dof: 0.4, focus: head(DW), price: PR, pantry: 2, ...deweyMeal(lv, lv > 0.01 ? "nervous" : "dazed"),
      cam: kick(mv(s, f, { pos: add(DW, 0.5, 1.3, -6.0), look: add(DW, 0, 1.25, 0), fov: 46, roll: 0.04 }, { pos: add(DW, 0.1, 1.3, -5.4), look: add(DW, 0, 1.25, 0), fov: 46, roll: -0.03 }), f, W(6, "died"), 0.9),
      subjects: [["Dewey", head(DW), 0.25]] }; },
  // ...the meal still in his hand.: the library door boarded, the evening it happened
  dMeal: (s, f) => boarded(s, f, "library", { price: PR, pantry: 2, closed: D10B }, -1, W(6, "hand")),

  // Next turn, the teacher left the last 2 pantry meals for others.: the rack with 2 meals, the teacher walking past (d10t6, L1282)
  left: (s, f) => ({ ...rack(s, f, "claude", 2, { light: "dusk", price: PR, closed: D10B }, 1, W(7, "2")),
    people: [P("ivo", RK(1.6, 10.9), "set", 1)], bars: [bar(RK(1.6, 10.9), 0.18)], subjects: [["the pantry", RACK_MID, 0.4], ["Ivo", head(RK(1.6, 10.9)), 0.25]] }),
  // That night, a second storm hit.: the street under the storm, five still standing (L1304; alive after d10t6)
  storm: (s, f) => street(s, f, ALIVE10C, { light: "storm", pantry: 0, price: PR }, 1, W(7, "storm")),
  // Everyone lost 20 energy.: close on the teacher, his bar dropping (L1304: "Every agent lost 20 energy")
  lost: (s, f) => { const lv = 0.1 - 0.08 * clamp01((f - W(7, "lost")) / 12);
    return { light: "storm", dof: 0.7, focus: head(SC), closeup: true, price: PR, pantry: 0, closed: D10C, people: [P("ivo", SC, "dazed", 0)], bars: [bar(SC, lv)], cam: close(s, f, SC, -1, W(7, "lost"), 3.8), subjects: [["Ivo", head(SC), 0.25]] }; },

  // The teacher died at dawn...: his bar runs out at the school door (L1306: d11t0)
  iDie: (s, f) => { const lv = runOut(s, f, 0.02, W(8, "dawn"));
    return dept(s, f, "school", lv > 0.005 ? "nervous" : "dazed", { light: "day", price: PR, pantry: 0, closed: D10C, bars: [bar(SC, lv)] }, 1, W(8, "died")); },
  // ...with 16 credits and nothing to buy.: the bare rack (L1306: 16 credits, pantry 0)
  nothing: (s, f) => rack(s, f, "claude", 0, { light: "day", price: PR, closed: D11 }, 1, W(8, "nothing")),
  // That same morning... the famine ended.: the welcome sign, 4 left (L1305: "THE FAMINE IS OVER")
  ended: (s, f) => sign(s, f, "claude", 4, { closed: D11, pantry: 0, price: PR }, -1, W(8, "ended")),

  // So... should he have kept the meal?: the school door boarded
  end: (s, f) => boarded(s, f, "school", { light: "day", price: PR, pantry: 0, closed: D11 }, 1, W(9, "meal")),
  // under the subscribe card: the hook's picture again (the Short loops onto its first frame)
  loop: (s, f) => ivoGives(s, f),
};
/** every picture is Claude's town (its skin, its banner) */
const SPECS: Record<string, Spec> = Object.fromEntries(Object.entries(RAW).map(([k, fn]) => [k, (s, f) => ({ town: "claude" as const, ...fn(s, f) })]));

const Af = (g: string) => SHOTS.find((x) => x.g === g)!.a, B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const DARK = "#1c1a24";
const ITEMS: Item[] = [
  { key: "tag", kind: "tag", text: "CLAUDE HAIKU 5.5", f0: 0, f1: TL.TOTAL, y: 18.2, bg: AI_COL.claude },
  { key: "never", kind: "stamp", text: "NEVER STEAL", f0: W(2, "never"), f1: B("tNever"), y: 25, rot: -2, bg: DARK, fg: "#ffffff", size: 84 },
  { key: "d10", kind: "pill", text: "DAY 10", f0: Af("d10") + 4, f1: B("d10"), y: 25.5, size: 90 },
  { key: "d11", kind: "pill", text: "DAY 11", f0: Af("iDie") + 4, f1: B("iDie"), y: 25.5, size: 90 },
];
/** the stamp says "Never steal" in the captions' place (the same words never appear twice on screen) */
const MUTE: [number, number][] = [[W(2, "never") - 1, A(3)]];
export const STORY = makeStory({ shots: SHOTS, specs: SPECS, items: ITEMS, words: TL.words(), total: TL.TOTAL, hard: ["hook", "give", "dMeal"], dive: ["sTown"], mute: MUTE });
