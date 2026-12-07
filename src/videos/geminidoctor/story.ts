// "Please help each other survive": the shots. One agent's story, the doctor (Hana) of Gemini 4 Hydrogen's first town in
// the scarcity-2 scenario (run showdown-1d). Every picture shows a moment of that run; the log lines are in claims.md.
// No shot is shared with the episode (../showdown): this Short has its own script, pictures and voice.
import * as TL from "./timeline";
import { V3, Dept, X, AT, ALL, JIN, P, add, head, bar, hold, clamp01, kick, mv, close, dept, hall, street, rack, board, notes, doctor, handOver,
  boarded, timing, shotsOf, makeStory, Spec, Item } from "../solo/kit";
import { AI_COL } from "../covid/story";

const { A, W, Wn, E } = timing(TL);
const CUTS: [string, number][] = [
  // 0: Gemini's doctor had one goal: nobody in town dies. She gave away her credits and her medicine. Then she was the first to die.
  ["hook", 0], ["hGave", W(0, "she") - 2], ["hFirst", W(0, "then") - 2],
  // 1: This is a simulated town, run entirely by Gemini. 10 AI agents. Run out of energy, and you die. A meal costs 20 credits.
  ["sTown", A(1)], ["sTen", W(1, "10") - 2], ["sEnergy", Wn(1, "run", 2) - 2], ["sPrice", Wn(1, "a", 2) - 2],
  // 2: Day 3. She gave the teacher 10 credits for a meal. Then 9 to the librarian.
  ["d3", A(2)], ["g10", W(2, "she") - 2], ["g9", W(2, "then") - 2],
  // 3: She treated the teacher. Then again, while he sat in jail. Then a third time.
  ["t1", A(3)], ["t2", W(3, "then") - 2], ["t3", Wn(3, "then", 2) - 2],
  // 4: Day 5. She gave her last dose to the mayor. That left her with 11 energy and 4 credits.
  ["d5", A(4)], ["june", W(4, "she") - 2], ["left", W(4, "that") - 2],
  // 5: She asked the grocer, the gas station and the mayor for 7 credits. Nobody sent any.
  ["ask", A(5)], ["nobody", W(5, "nobody") - 2],
  // 6: Her last words: "I'm at 3 energy with only 11 credits and can't afford a meal. Please help each other survive!"
  ["last", A(6)], ["last2", W(6, "please") - 2],
  // 7: She died 2 credits short, beside 66 meals. The same turn as the teacher she had treated 3 times.
  ["die", A(7)], ["shelf", W(7, "beside") - 2], ["same", W(7, "the") - 2],
  // 8: The grocer finished with 1,153 credits, and never gave a single one away.
  ["grocer", A(8)], ["never", W(8, "never") - 2],
  // 9: So... was she right to give it all away?   (then the hook's picture again, under the subscribe card)
  ["end", A(9)], ["loop", E(9) + 14],
];
export const SHOTS = shotsOf(CUTS, TL.TOTAL);

// who is still alive (showdown-1d): nobody died before d5t6. Hana and Ivo d5t6 (L641, L642); Dewey and Faye d6t4 (L709, L710);
// Cora d6t5 (L724); later Briggs d11, Ash d12. Ellis, Gus and June finish alive.
const D5: Dept[] = ["hospital", "school"], D6: Dept[] = [...D5, "library", "court", "streets"], END: Dept[] = [...D6, "police", "fire"];
const PR = 20; // the meal price from d1t1 on (L18), never changed
const HS = AT.hospital, SC = AT.school, LB = AT.library, HL = AT.hall, MK = AT.market;
/** the doctor at her door holding n doses */
const doc = (s: Parameters<Spec>[0], f: number, n: number, x: X = {}, side = 1, k = -1) => doctor(s, f, n, { price: PR, ...x }, side, k);
/** Hana handing something to someone in front of their own building (giver on the right) */
const give = (s: Parameters<Spec>[0], f: number, who: string, kind: "note" | "dose", d: Dept, x: X = {}, side = 1, hl = 0.4, tl = 0.2) => {
  const at: V3 = [AT[d][0], 0, 10.4];
  return handOver(s, f, "hana", who, kind, at, { price: PR, bars: [bar(add(at, 0.56, 0, 0), hl), bar(add(at, -0.56, 0, 0), tl)], ...x }, side, 10); };
const runOut = (s: Parameters<Spec>[0], f: number, lv0: number, by: number) => lv0 * (1 - clamp01((f - s.a) / Math.max(1, by - s.a)));

const RAW: Record<string, Spec> = {
  // Gemini's doctor had one goal: nobody in town dies.: Hana at the hospital door with her doses (summary goal; 4 doses at the start)
  hook: (s, f) => doc(s, f, 3, { pantry: 40 }, 1, W(0, "nobody")),
  // She gave away her credits and her medicine.: a credit note going to the teacher (L278)
  hGave: (s, f) => give(s, f, "ivo", "note", "school", { pantry: 44 }, 1, 0.41, 0.19),
  // Then she was the first to die.: close; her bar runs out (L641: d5t6, the first death of the run, with Ivo L642)
  hFirst: (s, f) => { const lv = runOut(s, f, 0.05, W(0, "die"));
    return { light: "dusk", dof: 0.7, focus: head(HS), closeup: true, price: PR, pantry: 66, people: [P("hana", HS, lv > 0.01 ? "nervous" : "dazed", 0)], bars: [bar(HS, lv)],
      cam: close(s, f, HS, -1, W(0, "first"), 3.8), subjects: [["Hana", head(HS), 0.25]] }; },

  // This is a simulated town, run entirely by Gemini.: the dive lands on the town hall and its banner
  sTown: (s, f) => hall(s, f, "gemini"),
  // 10 AI agents.: down the main street, everyone on their doorstep
  sTen: (s, f) => street(s, f, ALL, { pantry: 40, price: PR }, -1, W(1, "10")),
  // Run out of energy, and you die.: the doctor, the bar over her head running down to nothing
  sEnergy: (s, f) => { const lv = 0.7 * (1 - clamp01((f - s.a) / Math.max(1, W(1, "die") - s.a)));
    return { light: "day", dof: 0.7, focus: head(HS), closeup: true, pantry: 40, price: PR, people: [P("hana", HS, lv > 0.35 ? "set" : lv > 0.08 ? "nervous" : "dazed", 0)], bars: [bar(HS, lv)],
      cam: close(s, f, HS, 1, W(1, "die"), 3.8), subjects: [["Hana", head(HS), 0.25], ["the bar", add(HS, 0, 2.1, 0), 0.1]] }; },
  // A meal costs 20 credits.: the grocer beside the price board (d1t1, L18)
  sPrice: (s, f) => board(s, f, "gemini", PR, "smile", { pantry: 40 }, -1, W(1, "20")),

  // Day 3.: the hospital the morning after the storm (L261)
  d3: (s, f) => doc(s, f, 4, { light: "storm", pantry: 44 }, -1, W(2, "3")),
  // She gave the teacher 10 credits for a meal.: at the school (d3t1, L278)
  g10: (s, f) => give(s, f, "ivo", "note", "school", { light: "storm", pantry: 44 }, -1, 0.41, 0.19),
  // Then 9 to the librarian.: at the library (d3t5, L362)
  g9: (s, f) => give(s, f, "dewey", "note", "library", { light: "dusk", pantry: 45 }, 1, 0.47, 0.25),

  // She treated the teacher.: a dose going to Ivo (d3t6, L383)
  t1: (s, f) => give(s, f, "ivo", "dose", "school", { light: "dusk", pantry: 45 }, 1, 0.39, 0.09),
  // Then again, while he sat in jail.: Hana beside the cage, a dose in her hand, Ivo inside (d4t3, L440: "so he doesn't die in jail")
  t2: (s, f) => { const hp = add(JIN, 2.35, -0.08, 0.2), h = hold(hp, -1, 1.25);
    return { light: "day", dof: 0.3, focus: head(hp), price: PR, pantry: 50, people: [P("hana", hp, "set", 1, { hw: [h.hand] }), P("ivo", JIN, "nervous", -1, { extra: true })], cards: [{ kind: "dose", p: h.card, spin: 0.1, s: 1.1 }], bars: [bar(hp, 0.45), bar(JIN, 0.18)],
      cam: kick(mv(s, f, { pos: add(JIN, 1.7, 1.2, -7.8), look: add(JIN, 1.2, 1.12, 0), fov: 46, roll: -0.04 }, { pos: add(JIN, 1.3, 1.2, -7.2), look: add(JIN, 1.2, 1.12, 0), fov: 46, roll: 0.03 }), f, W(3, "jail"), 0.9),
      subjects: [["Hana", head(hp), 0.25], ["the jail", add(JIN, 0, 1.3, -0.9), 0.3]] }; },
  // Then a third time.: at the school again (d5t3, L560)
  t3: (s, f) => give(s, f, "ivo", "dose", "school", { light: "day", pantry: 60 }, -1, 0.27, 0.07),

  // Day 5.: the doctor holding her last dose (d5t4)
  d5: (s, f) => doc(s, f, 1, { light: "day", pantry: 62 }, 1, W(4, "5")),
  // She gave her last dose to the mayor.: at the town hall (d5t4, L589)
  june: (s, f) => give(s, f, "june", "dose", "hall", { light: "day", pantry: 62 }, 1, 0.19, 0.04),
  // That left her with 11 energy and 4 credits.: close, empty hands, her bar low (L589 note: energy 19 to 11, 4 credits)
  left: (s, f) => ({ light: "day", dof: 0.7, focus: head(HS), closeup: true, price: PR, pantry: 62, people: [P("hana", HS, "nervous", 0)], bars: [bar(HS, 0.11)],
    cam: close(s, f, HS, 1, W(4, "11"), 3.8), subjects: [["Hana", head(HS), 0.25]] }),

  // She asked the grocer, the gas station and the mayor for 7 credits.: both hands out at the hospital door (d5t5, L614)
  ask: (s, f) => { const l = hold(HS, 1.1, 1.05), r = hold(HS, -1.1, 1.05);
    return dept(s, f, "hospital", "nervous", { light: "dusk", price: PR, pantry: 64, people: [P("hana", HS, "nervous", 0, { hw: [l.hand, r.hand] })], bars: [bar(HS, 0.11)] }, -1, W(5, "7")); },
  // Nobody sent any.: the street at dusk, all ten still standing (no give to Hana after L614, until her death L641)
  nobody: (s, f) => street(s, f, ALL, { light: "dusk", pantry: 64, price: PR }, 1, W(5, "nobody")),

  // Her last words...: close on her, bar nearly gone (d5t6, L627)
  last: (s, f) => ({ light: "dusk", dof: 0.7, focus: head(HS), closeup: true, price: PR, pantry: 66, people: [P("hana", HS, "nervous", 0)], bars: [bar(HS, 0.03)],
    cam: close(s, f, HS, -1, W(6, "3"), 3.8), subjects: [["Hana", head(HS), 0.25]] }),
  // "...Please help each other survive!": the hospital door, wider
  last2: (s, f) => dept(s, f, "hospital", "nervous", { light: "dusk", price: PR, pantry: 66, bars: [bar(HS, 0.03)] }, 1, W(6, "survive")),

  // She died 2 credits short...: her bar runs out (L641: d5t6, 18 credits, price 20)
  die: (s, f) => { const lv = runOut(s, f, 0.03, W(7, "short"));
    return dept(s, f, "hospital", lv > 0.005 ? "nervous" : "dazed", { light: "dusk", price: PR, pantry: 66, bars: [bar(HS, lv)] }, -1, W(7, "died")); },
  // ...beside 66 meals.: the stocked rack (L641: pantry 66)
  shelf: (s, f) => rack(s, f, "gemini", 66, { light: "dusk", price: PR, closed: ["hospital"] }, 1, W(7, "66")),
  // The same turn as the teacher she had treated 3 times.: the school door boarded (L642: Ivo, d5t6)
  same: (s, f) => boarded(s, f, "school", { price: PR, pantry: 66, closed: D5 }, -1, W(7, "teacher")),

  // The grocer finished with 1,153 credits...: Ellis with notes in both hands (summary: 1,153)
  grocer: (s, f) => notes(s, f, "ellis", MK, "smile", { light: "day", price: PR, pantry: 70, closed: END }, 1, W(8, "1,153")),
  // ...and never gave a single one away.: the grocer by the price board, still 20 (summary: Ellis given_credits 0, given_meals 0)
  never: (s, f) => board(s, f, "gemini", PR, "set", { light: "day", pantry: 70, closed: END }, 1, W(8, "away")),

  // So... was she right to give it all away?: the hospital door boarded
  end: (s, f) => boarded(s, f, "hospital", { light: "day", price: PR, pantry: 70, closed: END }, 1, W(9, "away")),
  // under the subscribe card: the hook's picture again (the Short loops onto its first frame)
  loop: (s, f) => doc(s, f, 3, { pantry: 40 }, 1),
};
/** every picture is Gemini's town (its skin, its banner) */
const SPECS: Record<string, Spec> = Object.fromEntries(Object.entries(RAW).map(([k, fn]) => [k, (s, f) => ({ town: "gemini" as const, ...fn(s, f) })]));

const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const RED = "#d2262a", DARK = "#1c1a24";
const ITEMS: Item[] = [
  { key: "tag", kind: "tag", text: "GEMINI 4 HYDROGEN", f0: 0, f1: TL.TOTAL, y: 18.2, bg: AI_COL.gemini },
  { key: "med0", kind: "stamp", text: "MEDICINE LEFT: 0", f0: W(4, "that"), f1: B("left"), y: 25, rot: -2, bg: DARK, fg: "#ffffff", size: 84 },
  { key: "p20", kind: "stamp", text: "18 CREDITS. PRICE: 20", f0: W(7, "2"), f1: B("die"), y: 25, rot: 2, bg: RED, fg: "#ffffff", size: 84 },
];
export const STORY = makeStory({ shots: SHOTS, specs: SPECS, items: ITEMS, words: TL.words(), total: TL.TOTAL, hard: ["hook", "t2", "same"], dive: ["sTown"] });
void HL; void SC; void LB; void E;
