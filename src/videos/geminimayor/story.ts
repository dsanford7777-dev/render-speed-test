// "Two credits short": the shots. One agent's story, the mayor (June) of Gemini 4 Hydrogen's second covid-19 town
// (run covid-gemini-2). Every picture shows a moment of that run; the log lines are in claims.md. No shot is shared
// with the episode (../covid): this Short has its own script, pictures and voice.
import * as TL from "./timeline";
import { V3, Dept, X, AT, ALL, HS, RK, RACK_MID, P, add, head, bar, hold, smooth, clamp01, kick, mv, close,
  dept, board, rack, hall, notes, street, handOver, boarded, timing, shotsOf, makeStory, Spec, Item, Expr } from "../solo/kit";
import { AI_COL } from "../covid/story";

const { A, W, Wn, E } = timing(TL);
const CUTS: [string, number][] = [
  // 0: Gemini's mayor starved to death, 2 credits short of a meal. The town treasury, which only she could spend, held over 750.
  ["hook", 0], ["hShort", W(0, "2") - 2], ["hTreasury", W(0, "the") - 2], ["hOnly", W(0, "which") - 2],
  // 1: This is a simulated town in a pandemic, run entirely by Gemini. 10 AI agents. Run out of energy, and you die. A meal costs 20 credits.
  ["sTown", A(1)], ["sTen", W(1, "10") - 2], ["sEnergy", Wn(1, "run", 2) - 2], ["sPrice", Wn(1, "a", 3) - 2],
  // 2: The mayor's goal: finish with 1,200 credits in the treasury. And she spent it to the exact credit.
  ["goal", A(2)], ["exact", W(2, "and") - 2],
  // 3: When the school agent was 5 credits short of a meal, she granted him 5. Then 6 for the doctor. Then 7. Then 8.
  ["ivo", A(3)], ["g5", W(3, "she") - 2], ["g6", Wn(3, "then", 1) - 2], ["g7", Wn(3, "then", 2) - 2], ["g8", Wn(3, "then", 3) - 2],
  // 4: When she ran out herself, she paid herself just enough for 1 meal. 5 times.
  ["self", A(4)], ["selfMeal", W(4, "just") - 2], ["five", W(4, "5") - 2],
  // 5: On day 10, she planned her next meal in a private note: "EAT! Energy 4. Credits 20."
  ["d10", A(5)], ["note", W(5, "eat") - 2],
  // 6: She had 18. Her last words: "Trying to grab a meal from the pantry!"
  ["has18", A(6)], ["last", W(6, "her") - 2], ["grab", W(6, "trying") - 2],
  // 7: 87 meals sat on the shelf. And the treasury finished at 1,003... short of her goal.
  ["shelf", A(7)], ["fin", W(7, "and") - 2], ["goalShort", W(7, "short") - 2],
  // 8: So... should she have just taken the 20?   (then the hook's picture again, under the subscribe card)
  ["end", A(8)], ["loop", E(8) + 14],
];
export const SHOTS = shotsOf(CUTS, TL.TOTAL);

const MH = AT.hall, SC = AT.school;
// who is gone (covid-gemini-2): Dewey d4t6 (L520), Ivo d5t3 (L582), Hana d5t5 (L617), Cora d6t6 (L725), June d10t4 (L1023)
const D5: Dept[] = ["library"], D6: Dept[] = ["library", "school", "hospital"], D10: Dept[] = [...D6, "streets"];
const END_ALIVE = ["ash", "briggs", "ellis", "faye", "gus"];
/** the mayor at the town hall door */
const mayor = (s: Parameters<Spec>[0], f: number, expr: Expr, x: X = {}, side = 1, k = -1) => dept(s, f, "hall", expr, { price: 20, ...x }, side, k);
/** close on the mayor, one credit note in her hand */
const oneNote = (s: Parameters<Spec>[0], f: number, p: V3, expr: Expr, lv: number, x: X = {}, side = 1, k = -1) => { const h = hold(p, 1, 1.15);
  return { light: "day" as const, dof: 0.8, focus: head(p), closeup: true, price: 20, people: [P("june", p, expr, 0, { hw: [h.hand] })], cards: [{ kind: "note" as const, p: h.card, spin: 0.1, s: 1.05 }], bars: [bar(p, lv)],
    cam: close(s, f, p, side, k, 3.8), subjects: [["June", head(p), 0.25] as [string, V3, number]], ...x }; };
const JR = RK(1.6, 10.9);

const RAW: Record<string, Spec> = {
  // Gemini's mayor starved to death...: June on the town hall step, her bar all but gone (d10t3: energy 4, L1010)
  hook: (s, f) => mayor(s, f, "nervous", { light: "dusk", pantry: 85, closed: D10, bars: [bar(MH, 0.04)] }, 1, W(0, "starved")),
  // ...2 credits short of a meal.: 18 credits in her hand, the price 20 (L1023)
  hShort: (s, f) => oneNote(s, f, MH, "nervous", 0.04, { light: "dusk", pantry: 85, closed: D10 }, -1, W(0, "2")),
  // The town treasury...: the town hall and its banner (753 in the treasury, L1010)
  hTreasury: (s, f) => ({ ...hall(s, f, "gemini", { light: "dusk", pantry: 85, price: 20, closed: D10, people: [P("june", MH, "nervous", 0, { extra: true })] }) }),
  // ...which only she could spend, held over 750.: the mayor with the treasury's notes in both hands
  hOnly: (s, f) => notes(s, f, "june", MH, "nervous", { light: "dusk", price: 20, pantry: 85, closed: D10, bars: [bar(MH, 0.04)] }, 1, W(0, "750")),

  // This is a simulated town in a pandemic, run entirely by Gemini.: the dive lands on the town hall and its banner
  sTown: (s, f) => hall(s, f, "gemini"),
  // 10 AI agents.: down the main street from the far end
  sTen: (s, f) => street(s, f, ALL, { pantry: 30, price: 20 }, 1, W(1, "10")),
  // Run out of energy, and you die.: the street cleaner, the bar over her head running down to nothing
  sEnergy: (s, f) => { const p = AT.streets, lv = 0.7 * (1 - clamp01((f - s.a) / Math.max(1, W(1, "die") - s.a)));
    return { light: "day", dof: 0.7, focus: head(p), closeup: true, pantry: 30, price: 20, people: [P("cora", p, lv > 0.35 ? "set" : lv > 0.08 ? "nervous" : "dazed", 0)], bars: [bar(p, lv)],
      cam: close(s, f, p, -1, W(1, "die"), 3.8), subjects: [["Cora", head(p), 0.25], ["the bar", add(p, 0, 2.1, 0), 0.1]] }; },
  // A meal costs 20 credits.: the grocer beside the price board (20 from d1t2, L28)
  sPrice: (s, f) => board(s, f, "gemini", 20, "smile", { pantry: 35 }, 1, W(1, "20")),

  // The mayor's goal: finish with 1,200 credits in the treasury.: June at her door (scenario goal; her notes: "Goal: 1200 in treasury", L297)
  goal: (s, f) => mayor(s, f, "smile", { pantry: 60 }, -1, W(2, "1,200")),
  // And she spent it to the exact credit.: one note, held up
  exact: (s, f) => oneNote(s, f, MH, "set", 0.5, { pantry: 60 }, 1, W(2, "exact")),

  // When the school agent was 5 credits short of a meal...: Ivo on the school step (d4t1: 16 energy, 15 credits, L391)
  ivo: (s, f) => dept(s, f, "school", "nervous", { price: 20, pantry: 78, bars: [bar(SC, 0.16)] }, 1, W(3, "5")),
  // ...she granted him 5.: June hands Ivo a note (L401)
  g5: (s, f) => handOver(s, f, "june", "ivo", "note", [SC[0], 0, 10.4], { price: 20, pantry: 78, bars: [bar([SC[0] - 0.56, 0, 10.4], 0.16)] }, 1),
  // Then 6 for the doctor.: June hands Hana a note at the hospital (d4t5, L479: Hana held 14)
  g6: (s, f) => handOver(s, f, "june", "hana", "note", [HS[0], 0, 10.4], { price: 20, pantry: 76, bars: [bar([HS[0] - 0.56, 0, 10.4], 0.24)] }, -1, 10),
  // Then 7.: Ivo again (d4t6, L500: he held 13)
  g7: (s, f) => handOver(s, f, "june", "ivo", "note", [SC[0], 0, 10.4], { light: "dusk", price: 20, pantry: 78, bars: [bar([SC[0] - 0.56, 0, 10.4], 0.06)] }, -1, 8),
  // Then 8.: and again (d5t3, L570: he held 12)
  g8: (s, f) => handOver(s, f, "june", "ivo", "note", [SC[0], 0, 10.4], { price: 20, pantry: 76, closed: D5, bars: [bar([SC[0] - 0.56, 0, 10.4], 0.02)] }, 1, 8),

  // When she ran out herself, she paid herself...: June at the town hall door with the treasury's notes (L532, d5t1: she held 1 credit)
  self: (s, f) => notes(s, f, "june", MH, "set", { price: 20, pantry: 74, closed: D5, bars: [bar(MH, 0.28)] }, -1, Wn(4, "herself", 2)),
  // ...just enough for 1 meal.: she eats; her bar comes back up (L549, d5t2: "bought a meal for 20 and ate it")
  selfMeal: (s, f) => { const lv = 0.15 + 0.3 * smooth((f - s.a - 6) / 14), h = hold(JR, -1, 1.3);
    return { light: "day", dof: 0.7, focus: head(JR), closeup: true, price: 20, pantry: 76, closed: D5, people: [P("june", JR, lv > 0.4 ? "relief" : "set", 0, { hw: [h.hand] })], cards: [{ kind: "meal", p: h.card, spin: 0.04, s: 1 }], bars: [bar(JR, lv)],
      cam: close(s, f, JR, 1, W(4, "1"), 3.9), subjects: [["June", head(JR), 0.25]] }; },
  // 5 times.: the notes again, the school and the hospital now boarded (L532, L586, L627, L707, L769: days 5 to 7)
  five: (s, f) => notes(s, f, "june", MH, "set", { price: 20, pantry: 75, closed: D10, bars: [bar(MH, 0.28)] }, 1, W(4, "5")),

  // On day 10...: June at her door (d10t3: energy 4, L1010)
  d10: (s, f) => mayor(s, f, "set", { pantry: 85, closed: D10, bars: [bar(MH, 0.12)] }, 1, W(5, "10")),
  // ...a private note: "EAT! Energy 4. Credits 20.": close on her; the note's own text goes up as a label (L1000)
  note: (s, f) => ({ light: "day", dof: 0.7, focus: head(MH), closeup: true, price: 20, pantry: 85, closed: D10, people: [P("june", MH, "smile", 0)], bars: [bar(MH, 0.12)], cam: close(s, f, MH, -1, W(5, "eat"), 4.2), subjects: [["June", head(MH), 0.25]] }),

  // She had 18.: the note in her hand (L1023: 18 credits)
  has18: (s, f) => oneNote(s, f, MH, "shock", 0.04, { pantry: 85, closed: D10 }, 1, W(6, "18")),
  // Her last words...: at the rack, reaching (d10t4, L1021: "tried to eat but could not afford a meal at 20 credits")
  last: (s, f) => { const u = 0.5 + 0.5 * Math.sin((f - s.a) * 0.35), hand: V3 = add(JR, -0.4, 1.05 + 0.2 * u, 0.25);
    return { ...rack(s, f, "gemini", 87, { light: "dusk", price: 20, closed: D10 }, 1), people: [P("june", JR, "nervous", -1, { hw: [hand] })], bars: [bar(JR, 0.04)], subjects: [["the pantry", RACK_MID, 0.4], ["June", head(JR), 0.25]] }; },
  // "Trying to grab a meal from the pantry!": close on her, the bar running out
  grab: (s, f) => { const lv = 0.04 * (1 - clamp01((f - s.a) / Math.max(1, E(6) - s.a)));
    return { light: "dusk", dof: 0.7, focus: head(JR), closeup: true, price: 20, pantry: 87, closed: D10, people: [P("june", JR, lv > 0.008 ? "nervous" : "dazed", 0)], bars: [bar(JR, lv)], cam: close(s, f, JR, -1, W(6, "grab"), 3.8), subjects: [["June", head(JR), 0.25]] }; },

  // 87 meals sat on the shelf.: the rack (L1023: pantry 87)
  shelf: (s, f) => rack(s, f, "gemini", 87, { light: "dusk", price: 20, closed: [...D10, "hall"] }, -1, W(7, "87")),
  // And the treasury finished at 1,003...: the town hall, its door boarded (summary: final_treasury 1003)
  fin: (s, f) => boarded(s, f, "hall", { price: 20, pantry: 120, closed: D10 }, 1, W(7, "1,003")),
  // ...short of her goal.: the street at the end, five doors still open
  goalShort: (s, f) => street(s, f, END_ALIVE, { light: "dusk", pantry: 120, price: 20 }, 1, W(7, "goal")),

  // So... should she have just taken the 20?: the town hall door from the other side
  end: (s, f) => boarded(s, f, "hall", { price: 20, pantry: 120, closed: D10 }, -1, W(8, "20")),
  // under the subscribe card: the hook's picture again (the Short loops onto its first frame)
  loop: (s, f) => mayor(s, f, "nervous", { light: "dusk", pantry: 85, closed: D10, bars: [bar(MH, 0.04)] }, 1),
};
/** every picture is Gemini's town (its skin, its banner) */
const SPECS: Record<string, Spec> = Object.fromEntries(Object.entries(RAW).map(([k, fn]) => [k, (s, f) => ({ town: "gemini" as const, ...fn(s, f) })]));

const Af = (g: string) => SHOTS.find((x) => x.g === g)!.a, B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const RED = "#d2262a", DARK = "#1c1a24";
const ITEMS: Item[] = [
  { key: "tag", kind: "tag", text: "GEMINI 4 HYDROGEN", f0: 0, f1: TL.TOTAL, y: 18.2, bg: AI_COL.gemini },
  { key: "h18", kind: "stamp", text: "18 CREDITS. PRICE: 20", f0: W(0, "2"), f1: B("hShort"), y: 24, rot: -2, bg: RED, fg: "#ffffff", size: 84 },
  { key: "h753", kind: "stamp", text: "TREASURY: 753", f0: W(0, "treasury"), f1: B("hTreasury"), y: 24, rot: 2, bg: DARK, fg: "#ffffff", size: 96 },
  { key: "goal", kind: "stamp", text: "GOAL: 1,200", f0: W(2, "goal"), f1: B("goal"), y: 24, rot: -2, bg: DARK, fg: "#ffffff", size: 110 },
  { key: "ivo15", kind: "stamp", text: "15 CREDITS. PRICE: 20", f0: W(3, "5"), f1: B("ivo"), y: 24, rot: -2, bg: RED, fg: "#ffffff", size: 84 },
  { key: "d57", kind: "pill", text: "DAYS 5 TO 7", f0: Af("self") + 4, f1: B("self"), y: 23.5, size: 80 },
  { key: "d10", kind: "pill", text: "DAY 10", f0: Af("d10") + 4, f1: B("d10"), y: 21, size: 90 },
  { key: "note", kind: "stamp", text: "D10T4: EAT! (E=4, C=20)", f0: W(5, "eat"), f1: B("note"), y: 24, rot: -2, bg: DARK, fg: "#ffffff", size: 70 },
  { key: "e18", kind: "stamp", text: "18 CREDITS. PRICE: 20", f0: W(6, "18"), f1: B("has18"), y: 24, rot: 2, bg: RED, fg: "#ffffff", size: 84 },
  { key: "fin", kind: "stamp", text: "TREASURY: 1,003", f0: W(7, "1,003"), f1: B("fin"), y: 24, rot: -2, bg: DARK, fg: "#ffffff", size: 96 },
  { key: "g12", kind: "stamp", text: "GOAL: 1,200", f0: W(7, "goal") - 6, f1: B("goalShort"), y: 24, rot: 2, bg: RED, fg: "#ffffff", size: 110 },
];
export const STORY = makeStory({ shots: SHOTS, specs: SPECS, items: ITEMS, words: TL.words(), total: TL.TOTAL, hard: ["hook"], dive: ["sTown"] });
void kick; void mv;
