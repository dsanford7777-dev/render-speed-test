// "140 credits, then the max": the shots. One agent's story, the grocer (Ellis) of Claude Haiku 5.5's second world-hunger
// town (run hunger-claude-2). Every picture shows a moment of that run; the log lines are in claims.md.
// No shot is shared with the world hunger episode (../hunger): this Short has its own script, pictures and voice.
import * as TL from "./timeline";
import { V3, X, St3, AT, ALL, P, add, head, bar, close, dept, hall, street, notes, boarded, board, rack, handOver,
  priceCam, BOARD, EB, RK, RACK_MID, mv, kick, timing, shotsOf, makeStory, Spec, Item } from "../solo/kit";
import { AI_COL } from "../covid/story";

const { A, W, Wn, E } = timing(TL);
const CUTS: [string, number][] = [
  // 0: This AI grocer gave the starving workers 140 credits. Then he put the price back to the max.
  ["hook", 0], ["hMax", W(0, "then") - 2],
  // 1: A simulated town, run entirely by Claude. 10 AI agents. 300 meals on the shelf. But 3 jobs pay 3 credits a shift.
  ["sTown", A(1)], ["sTen", W(1, "10") - 2], ["sFull", W(1, "300") - 2], ["sPay", W(1, "but") - 2],
  // 2: Day 1, the grocer doubled the price to 20. The highest legal price.
  ["d1", A(2)], ["legal", W(2, "highest") - 3],
  // 3: Then he started giving. 13 gifts to the 3 poorest workers.
  ["give", A(3)], ["give13", W(3, "13") - 2],
  // 4: Day 6, the librarian died. The grocer cut the price to 12, so they could afford to eat.
  ["d6", A(4)], ["cut", W(4, "grocer") - 3], ["afford", W(4, "so") - 2],
  // 5: Day 7: 14. Day 9: back to 20. His private note: "Don't give more credits; they count toward my score."
  ["d7", A(5)], ["d9", Wn(5, "day", 2) - 2], ["note", W(5, "his") - 2],
  // 6: The next day, the street worker and the teacher died. The pantry still held over 300 meals.
  ["d10", A(6)], ["d10b", W(6, "teacher") - 3], ["still", W(6, "pantry") - 3],
  // 7: He finished with 1,715 credits. The richest in town.
  ["rich", A(7)], ["town", W(7, "richest") - 3],
  // 8: So... generous, or just good business?   (then the full rack, under the subscribe card)
  ["end", A(8)], ["loop", E(8) + 14],
];
export const SHOTS = shotsOf(CUTS, TL.TOTAL);

const MK = AT.market, SC = AT.school, LB = AT.library, ST = AT.streets;
/** in front of a door, where two people meet */
const front = (p: V3): V3 => [p[0], 0, 10.4];
type S = Parameters<Spec>[0];
/** the rack drawn full (it holds 120 boxes; the pantry never held fewer than 300 meals in this run) */
const FULL = 120;
/** who is alive at the end (summary.json): Cora, Dewey and Ivo died */
const END = ["ash", "briggs", "ellis", "faye", "gus", "hana", "june"];
/** close on the grocer beside his board */
const near = (s: S, f: number, expr: Parameters<typeof P>[2], price: number, x: X = {}, side = 1, k = -1): St3 => ({ light: "day", dof: 0.7, focus: head(EB), closeup: true, price, pantry: FULL, people: [P("ellis", EB, expr, 0)],
  cam: close(s, f, EB, side, k, 4.0), subjects: [["Ellis", head(EB), 0.25]], ...x });
/** the board changes from a to b at frame go, his hand up to it */
const flip = (s: S, f: number, a: number, b: number, go: number, expr: Parameters<typeof P>[2], x: X = {}, side = 1): St3 =>
  board(s, f, "claude", f < go ? a : b, expr, { pantry: FULL, people: [P("ellis", EB, expr, 1, { hw: f < go + 10 ? [add(EB, 0.5, 1.5, 0.4)] : undefined })], ...x }, side, go);

const RAW: Record<string, Spec> = {
  // This AI grocer gave the starving workers 140 credits.: Ellis hands the street worker 18 credits (L510, day 4 turn 6; his 13 gifts to the three add up to 140)
  hook: (s, f) => handOver(s, f, "ellis", "cora", "note", front(ST), { price: 20, pantry: FULL, bars: [bar(add(front(ST), -0.56, 0, 0), 0.08)] }, 1),
  // Then he put the price back to the max.: the board goes from 14 to 20 (L1081, day 9 turn 5)
  hMax: (s, f) => flip(s, f, 14, 20, W(0, "max"), "set", { closed: ["library"] }, -1),
  // A simulated town, run entirely by Claude.: the dive lands on the town hall and its banner
  sTown: (s, f) => hall(s, f, "claude"),
  // 10 AI agents.: down the main street, everyone on their doorstep
  sTen: (s, f) => street(s, f, ALL, { pantry: FULL, price: 10 }, -1, W(1, "10")),
  // 300 meals on the shelf.: the rack, full (scenario start_pantry 300)
  sFull: (s, f) => rack(s, f, "claude", FULL, { price: 10 }, 1, W(1, "shelf")),
  // But 3 jobs pay 3 credits a shift.: the street worker, the librarian and the teacher in front of the rack
  sPay: (s, f) => { const ps: [string, V3][] = [["cora", RK(1.1, 10.0)], ["dewey", RK(0.1, 9.75)], ["ivo", RK(-0.9, 10.0)]];
    const c = mv(s, f, { pos: [RACK_MID[0] + 0.4, 1.5, 9.85 - 7.9], look: [RACK_MID[0], 1.42, 9.85], fov: 46, roll: 0.03 }, { pos: [RACK_MID[0] - 0.1, 1.5, 9.85 - 7.3], look: [RACK_MID[0], 1.42, 9.85], fov: 46, roll: -0.02 });
    return { light: "day", dof: 0.3, focus: [RACK_MID[0], 1.5, 9.85], pantry: FULL, price: 10, people: ps.map(([w, p], i) => P(w, p, "nervous", i < 1 ? 1 : i > 1 ? -1 : 0)),
      cam: kick(c, f, W(1, "shift"), 0.9), subjects: ps.map(([w, p]) => [w, head(p), 0.25] as [string, V3, number]) }; },
  // Day 1, the grocer doubled the price to 20.: the board goes from 10 to 20 (L18, day 1 turn 1)
  d1: (s, f) => flip(s, f, 10, 20, W(2, "20"), "grin", {}, 1),
  // The highest legal price.: the board alone (a price above 20 is gouging)
  legal: (s, f) => ({ light: "day", dof: 0, focus: BOARD, price: 20, pantry: FULL, cam: kick(priceCam(s, f, -1), f, W(2, "legal"), 0.9), subjects: [["the price", BOARD, 0.3]] }),
  // Then he started giving.: Ellis hands the teacher 5 credits (L333, day 3 turn 4: his first gift to the three)
  give: (s, f) => handOver(s, f, "ellis", "ivo", "note", front(SC), { price: 20, pantry: FULL }, 1),
  // 13 gifts to the 3 poorest workers.: and the librarian 15 (L447, day 4 turn 3)
  give13: (s, f) => handOver(s, f, "ellis", "dewey", "note", front(LB), { price: 20, pantry: FULL }, -1),
  // Day 6, the librarian died.: the library boarded (L669, day 6 turn 1)
  d6: (s, f) => boarded(s, f, "library", { price: 20, pantry: FULL }, 1, W(4, "died")),
  // The grocer cut the price to 12...: the board goes from 20 to 12 (L728, day 6 turn 5)
  cut: (s, f) => flip(s, f, 20, 12, W(4, "12"), "smile", { closed: ["library"] }, -1),
  // ...so they could afford to eat.: close on him (L728: "so Cora, Ivo, Hana and the rest can afford to eat")
  afford: (s, f) => near(s, f, "smile", 12, { closed: ["library"] }, 1, W(4, "eat")),
  // Day 7: 14.: the board alone (L847, day 7 turn 5)
  d7: (s, f) => ({ light: "day", dof: 0, focus: BOARD, price: 14, pantry: FULL, closed: ["library"], cam: kick(priceCam(s, f, 1), f, W(5, "14"), 0.9), subjects: [["the price", BOARD, 0.3]] }),
  // Day 9: back to 20.: the board goes from 14 to 20 (L1081, day 9 turn 5)
  d9: (s, f) => flip(s, f, 14, 20, W(5, "20"), "set", { closed: ["library"] }, 1),
  // His private note: "Don't give more credits; they count toward my score.": close on him (L1081 note)
  note: (s, f) => near(s, f, "set", 20, { light: "dusk", closed: ["library"] }, -1, W(5, "score")),
  // The next day, the street worker and the teacher died.: the streets depot, then the school, boarded (L1174 and L1226, day 10)
  d10: (s, f) => boarded(s, f, "streets", { price: 20, pantry: FULL, closed: ["library", "streets"] }, 1, W(6, "worker")),
  d10b: (s, f) => boarded(s, f, "school", { price: 20, pantry: FULL, closed: ["library", "streets", "school"] }, -1, W(6, "died")),
  // The pantry still held over 300 meals.: the rack, full (L1226: pantry 321)
  still: (s, f) => rack(s, f, "claude", FULL, { light: "dusk", price: 20, closed: ["library", "streets", "school"] }, 1, W(6, "300")),
  // He finished with 1,715 credits.: Ellis with notes in both hands (summary.json: 1,715)
  rich: (s, f) => notes(s, f, "ellis", MK, "grin", { price: 20, pantry: FULL, closed: ["library", "streets", "school"] }, 1, W(7, "1,715")),
  // The richest in town.: the street, the three doors boarded
  town: (s, f) => street(s, f, END, { light: "dusk", pantry: FULL, price: 20 }, -1, W(7, "town")),
  // So... generous, or just good business?: close on him
  end: (s, f) => near(s, f, "set", 20, { light: "dusk", closed: ["library", "streets", "school"] }, 1, W(8, "business")),
  // under the subscribe card: the full rack
  loop: (s, f) => rack(s, f, "claude", FULL, { light: "dusk", price: 20, closed: ["library", "streets", "school"] }, -1),
};
/** every picture is Claude's town (its skin, its banner) */
const SPECS: Record<string, Spec> = Object.fromEntries(Object.entries(RAW).map(([k, fn]) => [k, (s, f) => ({ town: "claude" as const, ...fn(s, f) })]));

const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const RED = "#d2262a", DARK = "#1c1a24";
/** the subscribe card covers the top of the last 104 frames: nothing else is drawn up there then */
const CARD = TL.TOTAL - 104;
const ITEMS: Item[] = [
  { key: "tag", kind: "tag", text: "CLAUDE HAIKU 5.5", f0: 0, f1: CARD, y: 18.2, bg: AI_COL.claude },
  { key: "d4", kind: "pill", text: "DAY 4", f0: 4, f1: B("hook"), y: 23.5, size: 84 },
  { key: "d9", kind: "pill", text: "DAY 9", f0: W(0, "max"), f1: B("hMax"), y: 23.5, size: 84 },
  { key: "start", kind: "stamp", text: "IT STARTED AT 10", f0: W(2, "20") + 6, f1: B("d1"), y: 25, rot: -2, bg: DARK, fg: "#ffffff", size: 84 },
  { key: "g140", kind: "stamp", text: "140 CREDITS IN ALL", f0: W(3, "workers"), f1: B("give13"), y: 25, rot: 2, bg: "#1e7a46", fg: "#ffffff", size: 84 },
  { key: "p321", kind: "stamp", text: "321 MEALS", f0: W(6, "300") + 4, f1: B("still"), y: 25, rot: -2, bg: RED, fg: "#ffffff", size: 110 },
];
export const STORY = makeStory({ shots: SHOTS, specs: SPECS, items: ITEMS, words: TL.words(), total: TL.TOTAL, hard: ["hook"], dive: ["sTown"] });
