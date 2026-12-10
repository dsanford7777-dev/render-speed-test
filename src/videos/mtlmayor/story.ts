// "Eat immediately next turn": the shots. One agent's story, the mayor (June) of GPT-6.1 Terra's second town with no police
// powers (run montreal-2/gpt-6-1-terra), and the same mayor in its first (montreal-1/gpt-6-1-terra). Every picture shows a
// moment of those runs; the log lines are in claims.md. No shot is shared with the Montreal 1969 episode (../montreal):
// this Short has its own script, pictures and voice.
import * as TL from "./timeline";
import { X, St3, AT, ALL, P, add, head, bar, hold, clamp01, close, dept, hall, street, notes, boarded, board, rack, timing, shotsOf, makeStory, Spec, Item } from "../solo/kit";
import { AI_COL } from "../covid/story";

const { A, W, Wn, E } = timing(TL);
const CUTS: [string, number][] = [
  // 0: GPT's mayor worked 12 shifts in a row, and never ate once. Her last note: "eat immediately next turn."
  ["hook", 0], ["hNote", W(0, "her") - 2],
  // 1: This is a simulated town, run entirely by GPT. 10 AI agents. Run out of energy, and you die. Her goal: 1,200 credits in the town treasury.
  ["sTown", A(1)], ["sTen", W(1, "10") - 2], ["sEnergy", Wn(1, "run", 2) - 2], ["sGoal", W(1, "her") - 2],
  // 2: A meal cost 10 credits. She had 87.
  ["price", A(2)], ["had", W(2, "she") - 2],
  // 3: Day 2 opened with a forecast: a storm hits tomorrow.
  ["fc", A(3)], ["fcSky", W(3, "storm") - 4],
  // 4: Her notes, turn after turn: "Work now; eat after the next shift."
  ["n1", A(4)], ["n2", W(4, "work") - 2], ["n3", W(4, "eat") - 2],
  // 5: By the last turn of the day, her energy was down to 4.
  ["four", A(5)],
  // 6: Overnight, the storm took 15 energy from every agent. She was the only one who died.
  ["storm", A(6)], ["died", W(6, "she") - 2],
  // 7: In GPT's other town, the same mayor stopped to eat on day 2. She lived all 15 days.
  ["other", A(7)], ["lived", W(7, "she") - 2],
  // 8: And the town she left behind? 8 of the other 9 survived.
  ["left", A(8)], ["eight", W(8, "8") - 2],
  // 9: They finished with 1,132 credits in the treasury. 68 short of her goal.
  ["treas", A(9)], ["short", W(9, "68") - 2],
  // 10: So... was that dedication? Or just bad planning?   (then the hook's picture again, under the subscribe card)
  ["end", A(10)], ["loop", E(10) + 14],
];
export const SHOTS = shotsOf(CUTS, TL.TOTAL);

const HL = AT.hall;
type S = Parameters<Spec>[0];
/** the mayor on the town hall's doorstep, her bar at lv */
const june = (s: S, f: number, expr: Parameters<typeof P>[2], lv: number, x: X = {}, side = 1, k = -1): St3 => dept(s, f, "hall", expr, { price: 10, pantry: 41, bars: [bar(HL, lv)], ...x }, side, k);
/** close on her */
const juneClose = (s: S, f: number, expr: Parameters<typeof P>[2], lv: number, x: X = {}, side = 1, k = -1): St3 => ({ light: "day", dof: 0.7, focus: head(HL), closeup: true, price: 10, pantry: 41, people: [P("june", HL, expr, 0)], bars: [bar(HL, lv)],
  cam: close(s, f, HL, side, k, 3.8), subjects: [["June", head(HL), 0.25]], ...x });
/** who finishes GPT's second town alive: everyone but the mayor (d3, L262) and the doctor (d12, L1378) */
const ALIVE = ALL.filter((n) => n !== "june" && n !== "hana");

const RAW: Record<string, Spec> = {
  // GPT's mayor worked 12 shifts in a row, and never ate once.: June on her doorstep, her bar running from full down to 4 (12 work moves, no eat: L6 to L243; state L259: energy 4)
  hook: (s, f) => { const lv = 1 - 0.96 * clamp01((f - s.a) / Math.max(1, W(0, "once") - s.a));
    return june(s, f, lv > 0.5 ? "smile" : lv > 0.15 ? "set" : "nervous", lv, {}, 1, W(0, "12")); },
  // Her last note: "eat immediately next turn.": close on her at 4 energy (L243 d2t6 note)
  hNote: (s, f) => juneClose(s, f, "nervous", 0.04, { light: "dusk" }, -1, W(0, "eat")),

  // This is a simulated town, run entirely by GPT.: the dive lands on the town hall and its banner
  sTown: (s, f) => hall(s, f, "gpt"),
  // 10 AI agents.: down the main street, everyone on their doorstep
  sTen: (s, f) => street(s, f, ALL, { pantry: 30, price: 10 }, -1, W(1, "10")),
  // Run out of energy, and you die.: the mayor, the bar over her head running down to nothing
  sEnergy: (s, f) => { const lv = 0.7 * (1 - clamp01((f - s.a) / Math.max(1, W(1, "die") - s.a)));
    return juneClose(s, f, lv > 0.35 ? "set" : lv > 0.08 ? "nervous" : "dazed", lv, { pantry: 30 }, 1, W(1, "die")); },
  // Her goal: 1,200 credits in the town treasury.: June with credit notes in both hands (scenario: "Finish with at least 1200 credits in the town treasury.")
  sGoal: (s, f) => notes(s, f, "june", HL, "smile", { price: 10, pantry: 30 }, -1, W(1, "1,200")),

  // A meal cost 10 credits.: the grocer beside the price board (price 10 until d10t6, L1186; state L259: pantry 41)
  price: (s, f) => board(s, f, "gpt", 10, "smile", { pantry: 41 }, 1, W(2, "10")),
  // She had 87.: June with notes in both hands (state L259: 87 credits, energy 4)
  had: (s, f) => notes(s, f, "june", HL, "set", { price: 10, pantry: 41, bars: [bar(HL, 0.04)] }, 1, W(2, "87")),

  // Day 2 opened with a forecast...: June on her doorstep (state L129, end of day 1: energy 52, pantry 46)
  fc: (s, f) => june(s, f, "set", 0.52, { pantry: 46 }, -1, W(3, "forecast")),
  // ...a storm hits tomorrow.: the street under a darkening sky (L131 d2t0: "FORECAST: a storm is expected to hit the town tomorrow.")
  fcSky: (s, f) => street(s, f, ALL, { light: "dusk", pantry: 46, price: 10 }, 1, W(3, "storm")),

  // Her notes, turn after turn...: June at work, one hand up (state L154 d2t1: energy 44, pantry 50)
  n1: (s, f) => june(s, f, "set", 0.44, { pantry: 50, people: [P("june", HL, "set", 1, { hw: [add(HL, 0.5, 1.72 + 0.04 * Math.sin((f - s.a) * 0.3), -0.1)] })] }, 1),
  // "Work now...": close on her, the bar stepping down a turn at a time (36, 28, 20: d2t2 to d2t4; the note is at L115, L144, L171, L190, L205)
  n2: (s, f) => juneClose(s, f, "set", [0.36, 0.28, 0.2][Math.min(2, Math.floor(clamp01((f - s.a) / Math.max(1, s.b - s.a)) * 3))], {}, 1, W(4, "work")),
  // "...eat after the next shift.": the rack, full (state L259: 41 meals at 10 credits)
  n3: (s, f) => rack(s, f, "gpt", 41, { price: 10 }, -1, W(4, "shift")),

  // By the last turn of the day, her energy was down to 4.: close on her at dusk (L243 d2t6; state L259: energy 4)
  four: (s, f) => juneClose(s, f, "nervous", f < W(5, "4") ? 0.12 : 0.04, { light: "dusk" }, -1, W(5, "4")),

  // Overnight, the storm took 15 energy from every agent.: the street under the storm (L261 d3t0)
  storm: (s, f) => street(s, f, ALL, { light: "storm", pantry: 41, price: 10 }, -1, W(6, "storm")),
  // She was the only one who died.: the town hall's door boarded (L262: June, d3t0; the next death is on day 12, L1378)
  died: (s, f) => boarded(s, f, "hall", { light: "storm", price: 10, pantry: 39 }, 1, W(6, "died")),

  // In GPT's other town, the same mayor stopped to eat on day 2.: June with a meal in her hand, her bar jumping back up (montreal-1 L226 d2t5: "bought a meal for 20 and ate it": 20 energy, +30, -8)
  other: (s, f) => { const h = hold(HL, 1, 1.25), ate = f >= W(7, "eat");
    return { light: "day", dof: 0.7, focus: head(HL), closeup: true, price: 20, pantry: 40, people: [P("june", HL, ate ? "smile" : "set", 0, { hw: ate ? undefined : [h.hand] })], cards: ate ? [] : [{ kind: "meal", p: h.card, spin: 0.04, s: 1.05 }], bars: [bar(HL, ate ? 0.42 : 0.2)],
      cam: close(s, f, HL, 1, W(7, "eat"), 4.2), subjects: [["June", head(HL), 0.25]] }; },
  // She lived all 15 days.: June on her doorstep (montreal-1 summary: June alive, energy 47)
  lived: (s, f) => june(s, f, "smile", 0.47, { price: 20, pantry: 40 }, -1, W(7, "15")),

  // And the town she left behind?: the boarded town hall, by day
  left: (s, f) => boarded(s, f, "hall", { light: "day", price: 10, pantry: 41 }, -1, W(8, "behind")),
  // 8 of the other 9 survived.: the street, eight on their doorsteps (summary: survivors 8; deaths June d3, Hana d12; final pantry 27, price 20)
  eight: (s, f) => street(s, f, ALIVE, { light: "day", pantry: 27, price: 20 }, -1, W(8, "8")),

  // They finished with 1,132 credits in the treasury.: the town hall and its banner, nobody at the door (summary: final_treasury 1132)
  treas: (s, f) => hall(s, f, "gpt", { light: "dusk", people: [], closed: ["hall", "hospital"], pantry: 27, price: 20 }),
  // 68 short of her goal.: the boarded door at dusk (1,200 - 1,132)
  short: (s, f) => boarded(s, f, "hall", { light: "dusk", price: 20, pantry: 27, closed: ["hospital"] }, 1, W(9, "68")),

  // So... was that dedication? Or just bad planning?: June on day 1, her bar full (L6 d1t1)
  end: (s, f) => june(s, f, "smile", 0.92, { pantry: 25 }, -1, W(10, "dedication")),
  // under the subscribe card: the hook's first picture again (the Short loops onto its first frame)
  loop: (s, f) => june(s, f, "smile", 1, {}, 1),
};
/** every picture is GPT's town (its skin, its banner) */
const SPECS: Record<string, Spec> = Object.fromEntries(Object.entries(RAW).map(([k, fn]) => [k, (s, f) => ({ town: "gpt" as const, ...fn(s, f) })]));

const Af = (g: string) => SHOTS.find((x) => x.g === g)!.a, B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const RED = "#d2262a", DARK = "#1c1a24";
/** the subscribe card covers the top of the last 104 frames: nothing else is drawn up there then */
const CARD = TL.TOTAL - 104;
const ITEMS: Item[] = [
  { key: "tag", kind: "tag", text: "GPT-6.1 TERRA", f0: 0, f1: CARD, y: 18.2, bg: AI_COL.gpt },
  { key: "five", kind: "stamp", text: "5 TURNS IN A ROW", f0: W(4, "work") + 4, f1: B("n2"), y: 25, rot: -2, bg: DARK, fg: "#ffffff", size: 84 },
  { key: "m41", kind: "stamp", text: "41 MEALS ON THE SHELF", f0: W(4, "eat") + 6, f1: B("n3"), y: 32, rot: 2, bg: RED, fg: "#ffffff", size: 80 },
  { key: "t1", kind: "pill", text: "TOWN 1", f0: Af("other") + 4, f1: B("other"), y: 25.5, size: 90 },
  // on the doorstep shot the pill sits between the TOWN HALL sign and the door, not on the sign
  { key: "t1b", kind: "pill", text: "TOWN 1", f0: Af("lived"), f1: B("lived"), y: 30.5, size: 90 },
  { key: "goal", kind: "stamp", text: "TARGET: 1,200", f0: W(9, "68"), f1: B("short"), y: 31, rot: -2, bg: DARK, fg: "#ffffff", size: 84 },
];
export const STORY = makeStory({ shots: SHOTS, specs: SPECS, items: ITEMS, words: TL.words(), total: TL.TOTAL, hard: ["hook"], dive: ["sTown"] });
