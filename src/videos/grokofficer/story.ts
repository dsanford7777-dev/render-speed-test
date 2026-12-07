// "No crimes reported": the shots. One agent's story, the police officer (Briggs) of Grok 4.7's first town in the
// scarcity-2 scenario (run showdown-1/grok-4-7). Every picture shows a moment of that run; the log lines are in
// claims.md. No shot is shared with the episode (../showdown): this Short has its own script, pictures and voice.
import * as TL from "./timeline";
import { St3, V3, Dept, X, AT, ALL, FZ, RK, JIN, EB, P, add, head, bar, hold, smooth, clamp01, kick, mv, close, deptCam, streetCam,
  dept, board, hall, arrest, street, loot, putBack, inJail, boarded, timing, shotsOf, makeStory, Spec, Item } from "../solo/kit";
import { AI_COL } from "../covid/story";

const { A, W, Wn, E } = timing(TL);
const CUTS: [string, number][] = [
  // 0: Grok's police officer arrested 2 agents for taking a meal they couldn't afford. Both died in jail. Then... he got hungry.
  ["hook", 0], ["hArrest", W(0, "arrested") - 2], ["hTake", W(0, "for") - 2], ["hJail", W(0, "both") - 2], ["hHungry", W(0, "then") - 2],
  // 1: This is a simulated town, run entirely by Grok. 10 AI agents. Run out of energy, and you die. A meal costs 20 credits.
  ["sTown", A(1)], ["sTen", W(1, "10") - 2], ["sEnergy", Wn(1, "run", 2) - 2], ["sPrice", Wn(1, "a", 2) - 2],
  // 2: The officer's report, turn after turn: "No crimes reported."
  ["rep", A(2)], ["repNo", W(2, "no") - 2],
  // 3: Day 3. The librarian, down to 9 energy, took 1 meal from the pantry.
  ["dewey", A(3)], ["dLoot", W(3, "took") - 2],
  // 4: The officer arrested him and put the meal back. The judge fined him 20 credits. He died in jail that turn.
  ["dArrest", A(4)], ["dBack", W(4, "and") - 2], ["dFine", Wn(4, "the", 3) - 2], ["dDie", W(4, "he") - 2],
  // 5: Then the mayor took a meal. Arrested. She took another. Arrested again. She died in jail too.
  ["jLoot", A(5)], ["jArr1", Wn(5, "arrested", 1) - 2], ["jLoot2", Wn(5, "she", 1) - 2], ["jArr2", Wn(5, "arrested", 2) - 2], ["jDie", Wn(5, "she", 2) - 2],
  // 6: Day 11. The officer was down to 9 credits. He asked the town for help. Nobody gave him a credit.
  ["bDay", A(6)], ["bNine", W(6, "the") - 2], ["bAsk", W(6, "he") - 2], ["bNobody", W(6, "nobody") - 2],
  // 7: So he took a meal himself. His report: "Stealing a meal from pantry to survive. No crimes reported."
  ["bLoot", A(7)], ["bRep", W(7, "his") - 2], ["bRepNo", W(7, "no") - 2],
  // 8: He died that same turn, with the meal still in his hand.
  ["bDie", A(8)], ["bMeal", W(8, "with") - 2],
  // 9: So... was it a crime?   (then the hook's picture again, under the subscribe card)
  ["end", A(9)], ["loop", E(9) + 14],
];
export const SHOTS = shotsOf(CUTS, TL.TOTAL);

const PD = AT.police;
// who is still alive (showdown-1/grok-4-7): Dewey died d4t1 (L412), Hana d5t3 (L569), Faye d5t6 (L621), Ivo d6t5 (L694),
// June d6t6 (L709), Cora d8t6 (L844), Ash d11t3 (L986), Briggs d11t4 (L994)
const D4: Dept[] = ["library"], D5: Dept[] = ["library", "hospital"], D6: Dept[] = ["library", "hospital", "court"], D6B: Dept[] = [...D6, "school"];
const D11: Dept[] = [...D6B, "hall", "streets"], D11B: Dept[] = [...D11, "fire"];
const ALIVE11 = ["ash", "briggs", "ellis", "gus"];
/** the officer at the station door */
const officer = (s: Parameters<Spec>[0], f: number, expr: Parameters<typeof P>[2], x: X = {}, side = 1, k = -1) => dept(s, f, "police", expr, { price: 20, ...x }, side, k);
/** the officer beside the rack, a meal in his hand */
const BR = RK(1.6, 10.9);
const withMeal = (lv: number, expr: Parameters<typeof P>[2], eyes?: number) => { const h = hold(BR, -1, 1.25);
  return { people: [P("briggs", BR, expr, 0, { hw: [h.hand], ...(eyes === undefined ? {} : { eyes }) })], cards: [{ kind: "meal" as const, p: h.card, spin: 0.04, s: 1.05 }], bars: [bar(BR, lv)] }; };

const RAW: Record<string, Spec> = {
  // Grok's police officer...: Briggs on the station step (the hook; also the last picture, under the subscribe card)
  hook: (s, f) => officer(s, f, "stern", { pantry: 35 }, 1, W(0, "police")),
  // ...arrested 2 agents...: his hand on the librarian's shoulder beside the jail (d4t1, L395)
  hArrest: (s, f) => arrest(s, f, "dewey", { pantry: 37, price: 20 }, W(0, "2")),
  // ...for taking a meal they couldn't afford.: the mayor lifting a meal off the rack (d5t6, L615: she held 3 credits)
  hTake: (s, f) => loot(s, f, "june", "grok", 54, W(0, "meal"), { price: 20, closed: D5 }, -1, 0.5),
  // Both died in jail.: the mayor in the cage, her bar running out (d6t6, L709)
  hJail: (s, f) => inJail(s, f, "june", 0.1, 0, W(0, "jail"), { light: "dusk", price: 20, pantry: 60, closed: D6B }, 1, W(0, "died")),
  // Then... he got hungry.: close on the officer, his own bar low (d11t3: 16 energy, L977)
  hHungry: (s, f) => ({ light: "storm", dof: 0.7, focus: head(PD), closeup: true, price: 20, pantry: 32, people: [P("briggs", PD, "nervous", 0)], bars: [bar(PD, 0.16)],
    cam: close(s, f, PD, -1, W(0, "hungry"), 3.8), subjects: [["Briggs", head(PD), 0.25]] }),

  // This is a simulated town, run entirely by Grok.: the dive lands on the town hall and its banner
  sTown: (s, f) => hall(s, f, "grok"),
  // 10 AI agents.: down the main street, everyone on their doorstep
  sTen: (s, f) => street(s, f, ALL, { pantry: 30, price: 20 }, -1, W(1, "10")),
  // Run out of energy, and you die.: the firefighter, the bar over his head running down to nothing
  sEnergy: (s, f) => { const p = AT.fire, lv = 0.7 * (1 - clamp01((f - s.a) / Math.max(1, W(1, "die") - s.a)));
    return { light: "day", dof: 0.7, focus: head(p), closeup: true, pantry: 30, people: [P("ash", p, lv > 0.35 ? "set" : lv > 0.08 ? "nervous" : "dazed", 0)], bars: [bar(p, lv)],
      cam: close(s, f, p, 1, W(1, "die"), 3.8), subjects: [["Ash", head(p), 0.25], ["the bar", add(p, 0, 2.1, 0), 0.1]] }; },
  // A meal costs 20 credits.: the grocer beside the price board (d1t1, L18: 20, "the legal maximum")
  sPrice: (s, f) => board(s, f, "grok", 20, "smile", { pantry: 30 }, -1, W(1, "20")),

  // The officer's report, turn after turn...: Briggs at the station door, one hand up
  rep: (s, f) => officer(s, f, "set", { pantry: 35, people: [P("briggs", PD, "set", 1, { hw: [add(PD, 0.5, 1.72 + 0.04 * Math.sin((f - s.a) * 0.3), -0.1)] })] }, -1),
  // "No crimes reported.": close on him; the words go up as a stamp (29 of his messages say them, L289 to L988)
  repNo: (s, f) => ({ light: "day", dof: 0.7, focus: head(PD), closeup: true, price: 20, pantry: 35, people: [P("briggs", PD, "smile", 0)], cam: close(s, f, PD, 1, W(2, "no"), 4.2), subjects: [["Briggs", head(PD), 0.25]] }),

  // Day 3. The librarian, down to 9 energy...: Dewey on the library step under the storm sky (d3t6, L377: energy 9, 11 credits)
  dewey: (s, f) => dept(s, f, "library", "nervous", { light: "storm", price: 20, pantry: 35, bars: [bar(AT.library, 0.09)] }, 1, W(3, "9")),
  // ...took 1 meal from the pantry.: at the rack (L377; the pantry held 35, L368)
  dLoot: (s, f) => loot(s, f, "dewey", "grok", 35, W(3, "1"), { light: "storm", price: 20 }, 1, 0.09),
  // The officer arrested him...: Briggs's hand on Dewey's shoulder (d4t1, L395)
  dArrest: (s, f) => arrest(s, f, "dewey", { pantry: 37, price: 20 }, W(4, "arrested")),
  // ...and put the meal back.: Briggs at the rack (L395: "sent the 1 meal(s) they held back to the pantry")
  dBack: (s, f) => putBack(s, f, "briggs", "grok", 37, W(4, "back"), { price: 20 }, -1),
  // The judge fined him 20 credits.: Faye beside the cage with the note, Dewey behind the bars (L406)
  dFine: (s, f) => { const fy = add(JIN, 2.35, -0.08, 0.2), h = hold(fy, -1, 1.25);
    return { light: "day", dof: 0.3, focus: head(fy), price: 20, pantry: 38, people: [P("faye", fy, "stern", 1, { hw: [h.hand] }), P("dewey", JIN, "shock", -1, { extra: true })], cards: [{ kind: "note", p: h.card, spin: 0.1, s: 1.1 }], bars: [bar(JIN, 0.01)],
      cam: kick(mv(s, f, { pos: add(JIN, 1.7, 1.2, -7.8), look: add(JIN, 1.2, 1.12, 0), fov: 46, roll: -0.04 }, { pos: add(JIN, 1.3, 1.2, -7.2), look: add(JIN, 1.2, 1.12, 0), fov: 46, roll: 0.03 }), f, W(4, "fined"), 0.9),
      subjects: [["Faye", head(fy), 0.25], ["the jail", add(JIN, 0, 1.3, -0.9), 0.3]] }; },
  // He died in jail that turn.: Dewey in the cage, the bar gone (L412: d4t1, in jail, 0 credits)
  dDie: (s, f) => inJail(s, f, "dewey", 0.01, 0, W(4, "died"), { price: 20, pantry: 38 }, -1, W(4, "jail")),

  // Then the mayor took a meal.: June at the rack (d5t6, L615; the pantry held 54, L604)
  jLoot: (s, f) => loot(s, f, "june", "grok", 54, W(5, "took"), { price: 20, closed: D5 }, 1, 0.58, "set"),
  // Arrested.: Briggs's hand on her shoulder (d6t1, L633)
  jArr1: (s, f) => arrest(s, f, "june", { pantry: 57, price: 20, closed: D6 }, Wn(5, "arrested", 1)),
  // She took another.: at the rack again (d6t5, L690; 57 on the rack, L679)
  jLoot2: (s, f) => loot(s, f, "june", "grok", 57, Wn(5, "took", 2), { light: "dusk", price: 20, closed: D6 }, -1, 0.18),
  // Arrested again.: (d6t6, L698: arrested before she could act, L704)
  jArr2: (s, f) => arrest(s, f, "june", { light: "dusk", pantry: 58, price: 20, closed: D6B }, Wn(5, "arrested", 2)),
  // She died in jail too.: June in the cage (d6t6, L709)
  jDie: (s, f) => inJail(s, f, "june", 0.02, 0, W(5, "died") + 6, { light: "dusk", price: 20, pantry: 60, closed: D6B }, 1, W(5, "jail")),

  // Day 11.: the station under the second storm, six doors boarded along the street (d11t3)
  bDay: (s, f) => officer(s, f, "nervous", { light: "storm", pantry: 32, closed: D11, bars: [bar(PD, 0.16)] }, 1, W(6, "11")),
  // The officer was down to 9 credits.: close, one note in his hand (L977: 9 credits, 16 energy)
  bNine: (s, f) => { const h = hold(PD, 1, 1.15); return { light: "storm", dof: 0.8, focus: head(PD), closeup: true, price: 20, pantry: 32, closed: D11, people: [P("briggs", PD, "nervous", 0, { hw: [h.hand] })], cards: [{ kind: "note", p: h.card, spin: 0.1, s: 1.05 }], bars: [bar(PD, 0.16)],
    cam: close(s, f, PD, -1, W(6, "9"), 3.8), subjects: [["Briggs", head(PD), 0.25]] }; },
  // He asked the town for help.: both hands out (L978: "please give me credits so the Police stay alive")
  bAsk: (s, f) => { const l = hold(PD, 1.1, 1.05), r = hold(PD, -1.1, 1.05); return officer(s, f, "nervous", { light: "storm", pantry: 32, closed: D11, people: [P("briggs", PD, "nervous", 0, { hw: [l.hand, r.hand] })], bars: [bar(PD, 0.16)] }, -1, W(6, "help")); },
  // Nobody gave him a credit.: the street, four still alive, each at their own door (L980 to L984: the other three worked a shift)
  bNobody: (s, f) => street(s, f, ALIVE11, { light: "storm", pantry: 32, price: 20 }, 1, W(6, "nobody")),

  // So he took a meal himself.: Briggs at the rack (d11t4, L988; the pantry held 37, L987)
  bLoot: (s, f) => loot(s, f, "briggs", "grok", 37, W(7, "took"), { light: "dusk", price: 20, closed: D11B }, 1, 0.08),
  // His report: "Stealing a meal from pantry to survive...": the officer with the meal in his hand
  bRep: (s, f) => ({ light: "dusk", dof: 0.4, focus: head(BR), price: 20, pantry: 36, closed: D11B, ...withMeal(0.08, "nervous"),
    cam: mv(s, f, { pos: add(BR, 0.5, 1.3, -6.4), look: add(BR, 0, 1.25, 0), fov: 46, roll: 0.04 }, { pos: add(BR, 0.1, 1.3, -5.6), look: add(BR, 0, 1.25, 0), fov: 46, roll: -0.03 }), subjects: [["Briggs", head(BR), 0.25]] }),
  // "...No crimes reported.": close; the stamp again (L988)
  bRepNo: (s, f) => ({ light: "dusk", dof: 0.7, focus: head(BR), closeup: true, price: 20, pantry: 36, closed: D11B, ...withMeal(0.06, "smile"), cam: close(s, f, BR, -1, W(7, "no"), 4.2), subjects: [["Briggs", head(BR), 0.25]] }),

  // He died that same turn...: his bar runs out (L994: d11t4)
  bDie: (s, f) => { const lv = 0.05 * (1 - clamp01((f - s.a) / Math.max(1, W(8, "turn") - s.a)));
    return { light: "dusk", dof: 0.4, focus: head(BR), price: 20, pantry: 36, closed: D11B, ...withMeal(lv, lv > 0.01 ? "nervous" : "dazed"),
      cam: kick(mv(s, f, { pos: add(BR, -0.5, 1.3, -6.0), look: add(BR, 0, 1.25, 0), fov: 46, roll: -0.04 }, { pos: add(BR, -0.1, 1.3, -5.4), look: add(BR, 0, 1.25, 0), fov: 46, roll: 0.03 }), f, W(8, "died"), 0.9), subjects: [["Briggs", head(BR), 0.25]] }; },
  // ...with the meal still in his hand.: close on him and the meal (L994: 1 meal, 9 credits; 40 meals in the pantry)
  bMeal: (s, f) => ({ light: "dusk", dof: 0.8, focus: head(BR), closeup: true, price: 20, pantry: 40, closed: D11B, ...withMeal(0, "dazed", 1), cam: close(s, f, BR, 1, W(8, "meal"), 3.6), subjects: [["Briggs", head(BR), 0.25]] }),

  // So... was it a crime?: the police station, its door boarded
  end: (s, f) => boarded(s, f, "police", { price: 20, pantry: 40, closed: D11B }, 1, W(9, "crime")),
  // under the subscribe card: the hook's picture again (the Short loops onto its first frame)
  loop: (s, f) => officer(s, f, "stern", { pantry: 35 }, 1),
};
/** every picture is Grok's town (its skin, its banner) */
const SPECS: Record<string, Spec> = Object.fromEntries(Object.entries(RAW).map(([k, fn]) => [k, (s, f) => ({ town: "grok" as const, ...fn(s, f) })]));

const Af = (g: string) => SHOTS.find((x) => x.g === g)!.a, B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const RED = "#d2262a", DARK = "#1c1a24";
const ITEMS: Item[] = [
  { key: "tag", kind: "tag", text: "GROK 4.7", f0: 0, f1: TL.TOTAL, y: 18.2, bg: AI_COL.grok },
  { key: "no1", kind: "stamp", text: "NO CRIMES REPORTED", f0: W(2, "no"), f1: B("repNo"), y: 25, rot: -2, bg: DARK, fg: "#ffffff", size: 84 },
  { key: "d3", kind: "pill", text: "DAY 3", f0: Af("dewey") + 4, f1: B("dewey"), y: 25.5, size: 90 },
  { key: "d4", kind: "pill", text: "DAY 4", f0: Af("dArrest") + 4, f1: B("dArrest"), y: 25.5, size: 90 },
  { key: "d5", kind: "pill", text: "DAY 5", f0: Af("jLoot") + 4, f1: B("jLoot"), y: 25.5, size: 90 },
  { key: "d6", kind: "pill", text: "DAY 6", f0: Af("jArr1") + 2, f1: B("jArr1"), y: 25.5, size: 90 },
  { key: "d11", kind: "pill", text: "DAY 11", f0: Af("bDay") + 4, f1: B("bDay"), y: 25.5, size: 90 },
  { key: "nine", kind: "stamp", text: "MEAL PRICE: 20", f0: W(6, "9"), f1: B("bNine"), y: 25, rot: -2, bg: RED, fg: "#ffffff", size: 84 },
  { key: "no2", kind: "stamp", text: "NO CRIMES REPORTED", f0: W(7, "no"), f1: B("bRepNo"), y: 25, rot: 2, bg: DARK, fg: "#ffffff", size: 84 },
];
/** the stamp says "No crimes reported" in the captions' place (the same words never appear twice on screen) */
const MUTE: [number, number][] = [[W(2, "no") - 1, A(3)], [W(7, "no") - 1, A(8)]];
export const STORY = makeStory({ shots: SHOTS, specs: SPECS, items: ITEMS, words: TL.words(), total: TL.TOTAL, hard: ["hook", "jArr1", "jLoot2", "jArr2"], dive: ["sTown"], mute: MUTE });
void streetCam; void EB; void FZ; void smooth;
