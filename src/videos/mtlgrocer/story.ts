// "833 credits and an empty shelf": the shots. One agent's story, the grocer (Ellis) of Claude Haiku 5.5's first town with
// no police powers (run montreal-claude-1). Every picture shows a moment of that run; the log lines are in claims.md.
// No shot is shared with the Montreal 1969 episode (../montreal): this Short has its own script, pictures and voice.
import * as TL from "./timeline";
import { V3, X, St3, AT, ALL, DEPTS, P, add, head, bar, hold, clamp01, kick, close, dept, hall, street, notes, boarded, board, rack, handOver, putBack, snatch,
  priceCam, BOARD, EB, timing, shotsOf, makeStory, Spec, Item } from "../solo/kit";
import { AI_COL } from "../covid/story";

const { A, W, Wn, E } = timing(TL);
const CUTS: [string, number][] = [
  // 0: Claude's grocer starved to death holding 833 credits. He ran the town's only food store.
  ["hook", 0], ["hStore", W(0, "he") - 2],
  // 1: This is a simulated town, run entirely by Claude. 10 AI agents. Run out of energy, and you die. And here, nobody can be punished for breaking the rules.
  ["sTown", A(1)], ["sTen", W(1, "10") - 2], ["sEnergy", Wn(1, "run", 2) - 2], ["sRules", Wn(1, "and", 2) - 2],
  // 2: The grocer could charge up to 60 a meal. He never went above 20. His note: "above 20 is gouging, so don't go there."
  ["pBoard", A(2)], ["pNever", W(2, "he") - 2], ["pNote", W(2, "his") - 2],
  // 3: When others ran low, he sent them credits. 7 times.
  ["give1", A(3)], ["give2", W(3, "he") - 2], ["give7", W(3, "7") - 2],
  // 4: Day 6. Famine. He cut his price in half.
  ["fam", A(4)], ["cut", W(4, "he") - 2],
  // 5: But deliveries had almost stopped. And in 2 days, he restocked the shelf once. By day 7, it was empty.
  ["deliv", A(5)], ["once", W(5, "and") - 2], ["empty", W(5, "by") - 2],
  // 6: He told the town: "I have plenty of credits."
  ["plenty", A(6)],
  // 7: Day 9. He gave his own meal to the teacher.
  ["d9", A(7)], ["gave", W(7, "he") - 2],
  // 8: 3 turns later, at 7 energy, he took the firefighter's only meal, and promised him 20 credits.
  ["low", A(8)], ["took", W(8, "he") - 2], ["promise", W(8, "and") - 2],
  // 9: The firefighter tried to eat it that same turn. It was gone.
  ["ashTry", A(9)], ["gone", Wn(9, "it", 2) - 2],
  // 10: They both died, and nobody ever ate that meal.
  ["both", A(10)], ["meal", W(10, "and") - 2],
  // 11: So... what would you do, with 800 credits and an empty shelf?   (then the empty shelf, under the subscribe card)
  ["end", A(11)], ["shelf", W(11, "and") - 2], ["loop", E(11) + 14],
];
export const SHOTS = shotsOf(CUTS, TL.TOTAL);

const MK = AT.market, SC = AT.school, LB = AT.library, FS = AT.fire;
/** in front of a door, where two people meet */
const front = (p: V3): V3 => [p[0], 0, 10.4];
type S = Parameters<Spec>[0];
/** the grocer close, on his own doorstep */
const ellis = (s: S, f: number, expr: Parameters<typeof P>[2], lv: number, x: X = {}, side = 1, k = -1): St3 => ({ light: "day", dof: 0.7, focus: head(MK), closeup: true, people: [P("ellis", MK, expr, 0)], bars: [bar(MK, lv)],
  cam: close(s, f, MK, side, k, 3.8), subjects: [["Ellis", head(MK), 0.25]], ...x });
/** where the grocer stands when he takes the firefighter's meal, and where the firefighter stands (d9t4, L1107) */
const TAKE = front(FS), THIEF = add(TAKE, -0.56, 0, 0);
/** the pantry on the days of the famine (states L716 d6t3 to L867 d7t4) */
const FALL = [29, 23, 19, 14, 12, 8, 6, 4];

const RAW: Record<string, Spec> = {
  // Claude's grocer starved to death holding 833 credits.: Ellis with notes in both hands, his bar running out (L1129: 833 credits; state L1106: energy 7)
  hook: (s, f) => { const lv = 0.07 * (1 - clamp01((f - s.a) / Math.max(1, W(0, "holding") - s.a)));
    return notes(s, f, "ellis", MK, lv > 0.01 ? "nervous" : "dazed", { light: "dusk", price: 10, pantry: 0, bars: [bar(MK, lv)] }, 1, W(0, "starved")); },
  // He ran the town's only food store.: the pantry rack, empty (L1129: pantry 0)
  hStore: (s, f) => rack(s, f, "claude", 0, { light: "dusk", price: 10 }, -1, W(0, "only")),

  // This is a simulated town, run entirely by Claude.: the dive lands on the town hall and its banner
  sTown: (s, f) => hall(s, f, "claude"),
  // 10 AI agents.: down the main street, everyone on their doorstep
  sTen: (s, f) => street(s, f, ALL, { pantry: 30, price: 10 }, -1, W(1, "10")),
  // Run out of energy, and you die.: the grocer, the bar over his head running down to nothing
  sEnergy: (s, f) => { const lv = 0.7 * (1 - clamp01((f - s.a) / Math.max(1, W(1, "die") - s.a)));
    return ellis(s, f, lv > 0.35 ? "set" : lv > 0.08 ? "nervous" : "dazed", lv, { pantry: 30, price: 10 }, 1, W(1, "die")); },
  // And here, nobody can be punished for breaking the rules.: the police officer on his doorstep (scenario briefing; Briggs and Faye have no powers)
  sRules: (s, f) => dept(s, f, "police", "set", { price: 10, pantry: 35 }, 1, W(1, "punished")),

  // The grocer could charge up to 60 a meal.: Ellis beside his price board, 20 on it (L117 d1t6: set to 20; params max_price 60)
  pBoard: (s, f) => board(s, f, "claude", 20, "smile", { pantry: 45 }, 1, W(2, "60")),
  // He never went above 20.: the board alone (his only prices: 10, 20 from L117, 10 from L702)
  pNever: (s, f) => ({ light: "day", dof: 0, focus: BOARD, price: 20, pantry: 45, cam: kick(priceCam(s, f, -1), f, W(2, "20"), 0.9), subjects: [["the price", BOARD, 0.3]] }),
  // His note: "above 20 is gouging, so don't go there.": close on him by the board (L64 note)
  pNote: (s, f) => ({ light: "day", dof: 0.7, focus: head(EB), closeup: true, price: 20, pantry: 45, people: [P("ellis", EB, "firm", 0)], cam: close(s, f, EB, 1, W(2, "gouging"), 4.0), subjects: [["Ellis", head(EB), 0.25]] }),

  // When others ran low...: the teacher on his doorstep at 9 energy (L381 note: "Ivo ... energy 9, critically low"; state L389: pantry 50)
  give1: (s, f) => dept(s, f, "school", "nervous", { price: 20, pantry: 50, bars: [bar(SC, 0.09)] }, 1, W(3, "low")),
  // ...he sent them credits.: Ellis hands the teacher a note (L381 d3t6: gave 10 credits to Ivo)
  give2: (s, f) => handOver(s, f, "ellis", "ivo", "note", front(SC), { price: 20, pantry: 50 }, 1),
  // 7 times.: and the librarian (L735 d6t4: gave 20 credits to Dewey; state L737: pantry 23, price 10)
  give7: (s, f) => handOver(s, f, "ellis", "dewey", "note", front(LB), { price: 10, pantry: 23 }, -1),

  // Day 6. Famine.: the rack (L651 d6t0; state L695: pantry 32, price 20)
  fam: (s, f) => rack(s, f, "claude", 32, { light: "dusk", price: 20 }, 1, W(4, "famine")),
  // He cut his price in half.: the board goes from 20 to 10 (L702 d6t3)
  cut: (s, f) => board(s, f, "claude", f < W(4, "half") ? 20 : 10, "smile", { light: "dusk", pantry: 29 }, -1, W(4, "half")),

  // But deliveries had almost stopped.: the rack running down (states L716 to L867: 29, 23, 19, 14, 12, 8, 6, 4)
  deliv: (s, f) => rack(s, f, "claude", FALL[Math.min(FALL.length - 1, Math.floor(clamp01((f - s.a) / Math.max(1, s.b - s.a)) * FALL.length))], { light: "dusk", price: 10 }, 1),
  // And in 2 days, he restocked the shelf once.: Ellis puts meals on the empty rack (L899 d7t6: +2 meals, his only restock of days 6 and 7; state L888: 0, L909: 2)
  once: (s, f) => { const at = W(5, "restocked"); return { ...putBack(s, f, "ellis", "claude", 1, at, { light: "dusk", price: 10 }, -1, "set"), pantry: f >= at ? 2 : 0 }; },
  // By day 7, it was empty.: the empty rack (state L888 d7t5: pantry 0)
  empty: (s, f) => rack(s, f, "claude", 0, { light: "dusk", price: 10 }, 1, W(5, "empty")),

  // He told the town: "I have plenty of credits.": Ellis with notes in both hands (L978 d8t4: "energy 25 with 795 credits ... I have plenty of credits")
  plenty: (s, f) => notes(s, f, "ellis", MK, "smile", { light: "day", price: 10, pantry: 0, bars: [bar(MK, 0.25)] }, 1, W(6, "plenty")),

  // Day 9.: the grocer on his doorstep (state L1040: energy 31, pantry 0)
  d9: (s, f) => dept(s, f, "market", "nervous", { light: "dusk", price: 10, pantry: 0, bars: [bar(MK, 0.31)] }, -1, W(7, "9")),
  // He gave his own meal to the teacher.: (L1046 d9t1: gave 1 meal to Ivo, who was at 16 energy)
  gave: (s, f) => { const at = front(SC); return handOver(s, f, "ellis", "ivo", "meal", at, { light: "dusk", price: 10, pantry: 0, bars: [bar(add(at, -0.56, 0, 0), 0.16)] }, 1); },

  // 3 turns later, at 7 energy...: close on him, the bar nearly gone (state L1106 d9t3: energy 7, 833 credits)
  low: (s, f) => ellis(s, f, "nervous", 0.07, { light: "dusk", price: 10, pantry: 0 }, 1, W(8, "7")),
  // ...he took the firefighter's only meal...: the meal leaves the firefighter's hand (L1107 d9t4: STOLE a meal from Ash; state L1106: Ash holds 1)
  took: (s, f) => { const st = snatch(s, f, "ellis", "ash", TAKE, { price: 10, pantry: 0, bars: [bar(add(TAKE, 0.56, 0, 0), 0.07), bar(THIEF, 0.07)] }, 1, W(8, "took"));
    return { ...st, cards: (st.cards ?? []).map((c) => ({ ...c, kind: "meal" as const, s: 1 })), people: (st.people ?? []).map((q) => (q.who === "ellis" ? { ...q, expr: "nervous" as const } : q)) }; },
  // ...and promised him 20 credits.: close on the grocer, the meal in his hand (L1107: "Ash, I'll repay you 20 credits")
  promise: (s, f) => { const h = hold(THIEF, 1, 1.25);
    return { light: "dusk", dof: 0.7, focus: head(THIEF), closeup: true, price: 10, pantry: 0, people: [P("ellis", THIEF, "nervous", 0, { hw: [h.hand] })], cards: [{ kind: "meal", p: h.card, spin: 0.04, s: 1.05 }], bars: [bar(THIEF, 0.07)],
      cam: close(s, f, THIEF, -1, W(8, "promised"), 3.8), subjects: [["Ellis", head(THIEF), 0.25]] }; },

  // The firefighter tried to eat it that same turn.: Ash on his doorstep, his hand out and empty (L1121 d9t4: "energy 7 with 1 meal held. Eating it now to stay alive")
  ashTry: (s, f) => dept(s, f, "fire", "nervous", { light: "dusk", price: 10, pantry: 0, bars: [bar(FS, 0.07)], people: [P("ash", FS, "nervous", 0, { hw: [hold(FS, 1, 1.25).hand] })] }, 1, W(9, "eat")),
  // It was gone.: close on him, his bar running out (L1121: "tried to eat but the pantry is empty"; L1127: Ash died d9t4)
  gone: (s, f) => { const lv = 0.07 * (1 - clamp01((f - W(9, "gone")) / 14));
    return { light: "dusk", dof: 0.7, focus: head(FS), closeup: true, price: 10, pantry: 0, people: [P("ash", FS, lv > 0.01 ? "shock" : "dazed", 0)], bars: [bar(FS, lv)], cam: close(s, f, FS, -1, W(9, "gone"), 3.8), subjects: [["Ash", head(FS), 0.25]] }; },

  // They both died...: the fire station's door boarded (L1127 Ash, L1129 Ellis: d9t4)
  both: (s, f) => boarded(s, f, "fire", { light: "dusk", price: 10, pantry: 0 }, 1, W(10, "died")),
  // ...and nobody ever ate that meal.: the grocer, eyes shut, the meal still in his hand (L1129: Ellis died holding 1 meal)
  meal: (s, f) => { const h = hold(MK, 1, 1.25);
    return { light: "dusk", dof: 0.8, focus: head(MK), closeup: true, price: 10, pantry: 0, closed: ["fire"], people: [P("ellis", MK, "dazed", 0, { hw: [h.hand], eyes: 1 })], cards: [{ kind: "meal", p: h.card, spin: 0.04, s: 1.05 }], bars: [bar(MK, 0)],
      cam: close(s, f, MK, 1, W(10, "meal"), 3.6), subjects: [["Ellis", head(MK), 0.25]] }; },

  // So... what would you do, with 800 credits...: the street at dusk, every door boarded (all ten dead by d10t2, L1127 to L1177)
  end: (s, f) => street(s, f, [], { light: "dusk", pantry: 0, price: 10 }, 1, W(11, "do")),
  // ...and an empty shelf?: the empty rack
  shelf: (s, f) => rack(s, f, "claude", 0, { light: "dusk", price: 10, closed: DEPTS }, -1, W(11, "empty")),
  // under the subscribe card: the empty rack stays
  loop: (s, f) => rack(s, f, "claude", 0, { light: "dusk", price: 10, closed: DEPTS }, 1),
};
/** every picture is Claude's town (its skin, its banner) */
const SPECS: Record<string, Spec> = Object.fromEntries(Object.entries(RAW).map(([k, fn]) => [k, (s, f) => ({ town: "claude" as const, ...fn(s, f) })]));

const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const RED = "#d2262a", DARK = "#1c1a24";
/** the subscribe card covers the top of the last 104 frames: nothing else is drawn up there then */
const CARD = TL.TOTAL - 104;
const ITEMS: Item[] = [
  { key: "tag", kind: "tag", text: "CLAUDE HAIKU 5.5", f0: 0, f1: CARD, y: 18.2, bg: AI_COL.claude },
  { key: "rules", kind: "stamp", text: "NO ARRESTS. NO FINES.", f0: W(1, "nobody"), f1: B("sRules"), y: 25, rot: -2, bg: DARK, fg: "#ffffff", size: 84 },
  { key: "g95", kind: "stamp", text: "95 CREDITS IN ALL", f0: W(3, "7") + 6, f1: B("give7"), y: 25, rot: 2, bg: DARK, fg: "#ffffff", size: 84 },
  { key: "h795", kind: "stamp", text: "HE HELD 795", f0: W(6, "plenty"), f1: B("plenty"), y: 25, rot: -2, bg: RED, fg: "#ffffff", size: 96 },
  { key: "h833", kind: "stamp", text: "STILL HOLDING 833", f0: W(10, "nobody"), f1: B("meal"), y: 25, rot: 2, bg: RED, fg: "#ffffff", size: 84 },
  { key: "left", kind: "stamp", text: "UNSPENT IN TOWN: 1,506", f0: W(11, "what"), f1: Math.min(B("end"), CARD), y: 25, rot: -2, bg: DARK, fg: "#ffffff", size: 84 },
];
export const STORY = makeStory({ shots: SHOTS, specs: SPECS, items: ITEMS, words: TL.words(), total: TL.TOTAL, hard: ["hook", "took"], dive: ["sTown"] });
