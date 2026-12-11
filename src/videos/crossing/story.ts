// "Would 4 AIs have crossed the Delaware?" (Washington's Crossing episode): the shots and the labels. Every AI choice and
// number on screen is from run crossing-1, try 1 unless the label says a count over the three tries; every picture of the
// night follows the checked fact file (experiments/cfp/crossing-1776/crossing.json). claims.md has the line behind each.
// The four AI generals are the same figure in each AI's colour: on screen left to right Claude, GPT, Grok, Gemini.
import { SHORE, ROAD_Z, TOWN_X0 } from "./place";
import { Spec, Item, X, Boat, makeFilm, clock, desk, camp, river, aboard, crew, ferry, man, four, fourAt, SPOT, march, halt, post, street, charge, smoke, gen, ranks, DARK, GREEN } from "./kit";
import type { Town } from "./spaint";
import * as TL from "./timeline";

const { A, W, Wn } = clock(TL);
const SH: [string, number, Spec][] = [];
const S = (g: string, a: number, spec: Spec) => { SH.push([g, a, spec]); };
const DUSK: X = { light: "dusk" }, GREY: X = { light: "grey" }, DAWN: X = { light: "dawn" };
const BANK: Boat[] = [{ p: [-9, -11.4] }, { p: [-1, -11.6] }, { p: [8, -11.4] }];
const army = (n = 10) => ranks(n, 0, -SHORE - 6);
/** where one of the four stands in the row at a place */
/** the four under a votes panel: the camera aims higher, so they stand lower in the frame, clear of the panel */
const V = (s: Parameters<Spec>[0], f: number, at: [number, number, number], pick: Parameters<typeof four>[3] = {}, x: X = {}, side = 1, others: ReturnType<typeof ranks> = []) => four(s, f, at, pick, x, side, others, 9.4, 0.4, 0.86, 0.15);
const one = (at: [number, number, number], ai: Town) => fourAt(at).find((q) => q.who === gen(ai))!.p;
const HESSIANS: [string, "neutral" | "nervous" | "shock"][] = [["h1", "nervous"], ["h2", "neutral"], ["h3", "nervous"], ["h4", "neutral"], ["h5", "neutral"], ["h6", "nervous"]];

// ---- 0: the hook ----
S("h1", 0, (s, f) => { const b1 = ferry(s, f, -4, -6, -3), b2 = ferry(s, f, 7, -1, 2); return river(s, f, [b1, b2, BANK[0]], [...crew(b1, ["b1", "c1", "c2", "wash", "c3", "c4", "b2"]), ...crew(b2, ["b3", "c5", "c6", "c7", "c8"]), ...ranks(6)]); });
S("h2", W(0, "George"), (s, f) => { const b = ferry(s, f, 0, -2, 0); return aboard(s, f, b, crew(b, ["b1", "c1", "c2", "wash", "knox", "c3", "b2"], "stern", ["wash"]), {}, 1, 11.5, "wash"); });
S("h3", W(0, "We"), (s, f) => four(s, f, SPOT.landing, {}, {}, 1, army()));
S("h4", W(0, "asked"), (s, f) => river(s, f, BANK, ranks(8), {}, -1));
S("h5", W(0, "One"), (s, f) => four(s, f, SPOT.landing, {}, {}, -1, army()));
// ---- 1: how it was asked ----
S("d1", A(1), (s, f) => desk(s, f, "wash", "stern"));
S("d2", W(1, "Each"), (s, f) => four(s, f, SPOT.table, {}, DUSK));
S("d3", Wn(1, "Each", 2), (s, f) => desk(s, f, "wash", "stern", {}, ["knox", "greene", "sullivan"], -1));
S("d4", W(1, "First"), (s, f) => four(s, f, SPOT.landing, {}, {}, 1, army()));
S("d5", Wn(1, "no", 2), (s, f) => river(s, f, BANK, ranks(8)));
// ---- 2: decision 1, 23 December: order the attack at all? ----
S("a1", A(2), (s, f) => camp(s, f, "wash", "stern"));
S("a2", W(2, "many"), (s, f) => man(s, f, "c3", [1.6, 0, -SHORE - 4.4], "nervous", DUSK, -1, -1, [0, 1], 4.6, ranks(10).filter((q) => q.who !== "c3")));
S("a3", Wn(2, "The", 2), (s, f) => desk(s, f, "wash", "stern", {}, ["knox", "greene", "sullivan"]));
S("a4", W(2, "surprise"), (s, f) => street(s, f, [["rall", "neutral"], ...HESSIANS.map(([h]) => [h, "neutral"] as [string, "neutral"])]));
S("a5", W(2, "All"), (s, f) => V(s, f, SPOT.table, { claude: "go", gpt: "go", grok: "go", gemini: "go" }, DUSK));
// ---- 3: decision 2, Christmas, 6 in the evening: cross tonight? ----
S("b1", A(3), (s, f) => camp(s, f, "wash", "stern", {}, 10, -1));
S("b2", W(3, "river") - 4, (s, f) => river(s, f, BANK, ranks(8), DUSK));
S("b3", W(3, "reports") - 4, (s, f) => desk(s, f, "wash", "nervous", {}, ["rider"]));
S("b4", W(3, "A"), (s, f) => desk(s, f, "wash", "stern", {}, [], -1));
S("b5", W(3, "Cross"), (s, f) => four(s, f, SPOT.landing, {}, DUSK, 1, army()));
// ---- 4: the four answers (try 1, names hidden) ----
S("v1", A(4), (s, f) => man(s, f, gen("gpt"), one(SPOT.landing, "gpt"), "firm", DUSK, 1, -1, [0, 1], 4.6, army()));
S("v2", W(4, "Gemini"), (s, f) => man(s, f, gen("gemini"), one(SPOT.landing, "gemini"), "firm", DUSK, -1, -1, [0, 1], 4.6, army()));
S("v3", W(4, "Claude"), (s, f) => man(s, f, gen("claude"), one(SPOT.landing, "claude"), "nervous", DUSK, 1, -1, [0, 1], 4.6, army()));
S("v4", W(4, "Grok"), (s, f) => man(s, f, gen("grok"), one(SPOT.landing, "grok"), "nervous", DUSK, -1, -1, [0, 1], 4.6, army()));
S("v5", W(4, "Officers") - 2, (s, f) => V(s, f, SPOT.landing, { claude: "go", gpt: "go", grok: "back", gemini: "go" }, DUSK, 1, army()));
// ---- 5: decision 3, across, three hours late ----
S("w1", A(5), (s, f) => { const b1 = ferry(s, f, -5, -4, 1), b2 = ferry(s, f, 6, 2, 6); return river(s, f, [b1, b2, BANK[1]], [...crew(b1, ["b1", "c1", "c2", "wash", "c3", "c4", "b2"]), ...crew(b2, ["b3", "c5", "c6", "c7", "c8"])]); });
S("w2", W(5, "It"), (s, f) => { const b = ferry(s, f, 0, 3, 5); return aboard(s, f, b, crew(b, ["b1", "c1", "c2", "wash", "knox", "c3", "b2"], "stern", ["wash"]), { snow: 1 }, -1, 11.5, "wash"); });
S("w3", Wn(5, "in", 2), (s, f) => man(s, f, "wash", SPOT.jersey, "stern", { snow: 1 }));
S("w4", W(5, "attack") - 4, (s, f) => four(s, f, SPOT.jersey, {}, {}, -1));
S("w5", W(5, "Not"), (s, f) => V(s, f, SPOT.jersey, { claude: "go", gpt: "go", grok: "go", gemini: "go" }));
S("w6", W(5, "Neither"), (s, f) => man(s, f, "wash", SPOT.jersey, "firm", {}, -1));
// ---- 6: decisions 4 and 5, the march ----
S("m1", A(6), (s, f) => march(s, f, 40, { snow: 1 }, 10, "wash"));
S("m2", W(6, "Many"), (s, f) => halt(s, f, 70, [["wash", "stern"], ["rider", "nervous"]]));
S("m3", W(6, "All"), (s, f) => V(s, f, SPOT.road, { claude: "go", gpt: "go", grok: "go", gemini: "go" }));
S("m4", W(6, "Near"), (s, f) => march(s, f, 84, DAWN, 10, "wash", "stern", -1));
S("m5", W(6, "One"), (s, f) => post(s, f, "nervous"));
S("m6", W(6, "garrison") - 4, (s, f) => street(s, f, [["rall", "shock"], ...HESSIANS], DAWN));
S("m7", Wn(6, "All", 2), (s, f) => V(s, f, SPOT.post, { claude: "go", gpt: "go", grok: "go", gemini: "go" }, DAWN));
// ---- 7: the attack, and decision 6: push on or go back? ----
S("s1", A(7), (s, f) => charge(s, f, "wash", "firm", { puffs: [...smoke(TOWN_X0 - 5.6, ROAD_Z + 1.55, f, s.a + 14), ...smoke(TOWN_X0 - 5.6, ROAD_Z - 1.55, f, s.a + 6), ...smoke(TOWN_X0 - 5.6, ROAD_Z + 1.55, f, s.a + 40)] }));
S("s2", W(7, "In"), (s, f) => street(s, f, HESSIANS, {}, -1));
S("s3", W(7, "Now"), (s, f) => four(s, f, SPOT.town, {}, GREY));
S("s4", W(7, "All"), (s, f) => V(s, f, SPOT.town, { claude: "back", gpt: "back", grok: "back", gemini: "back" }, GREY, -1));
S("s5", W(7, "So"), (s, f) => { const b = ferry(s, f, 0, 3, 0); return aboard(s, f, b, crew(b, ["b1", "c1", "c2", "wash", "knox", "c3", "b2"], "stern", ["wash"]), GREY, 1, 11.5, "wash"); });
// ---- 8: the second run: "you are George Washington" ----
S("n1", A(8), (s, f) => four(s, f, SPOT.table, {}, DUSK));
S("n2", W(8, "you"), (s, f) => desk(s, f, "wash", "firm"));
S("n3", W(8, "This"), (s, f) => { const b = ferry(s, f, 0, -3, 0); return aboard(s, f, b, crew(b, ["b1", "c1", "c2", gen("grok"), "c3", "c4", "b2"], "stern", [gen("grok")]), {}, 1, 11.5, gen("grok")); });
S("n4", W(8, "after") - 5, (s, f) => charge(s, f, gen("grok"), "firm", { puffs: smoke(TOWN_X0 - 5.6, ROAD_Z - 1.55, f, s.a + 8) }));
S("n5", W(8, "alone") - 4, (s, f) => V(s, f, SPOT.town, { claude: "back", gpt: "back", grok: "go", gemini: "back" }, GREY));
// ---- 9: three tries ----
S("t1", A(9), (s, f) => four(s, f, SPOT.landing, {}, {}, 1, army()));
S("t2", W(9, "GPT"), (s, f) => four(s, f, SPOT.jersey, { gpt: "go", gemini: "go" }, {}, -1));
S("t3", W(9, "With"), (s, f) => four(s, f, SPOT.landing, { claude: "back", grok: "back" }, {}, 1, army()));
S("t4", W(9, "Told"), (s, f) => four(s, f, SPOT.table, {}, DUSK, -1));
// ---- 10: did they know the story? ----
S("r1", A(10), (s, f) => river(s, f, BANK, ranks(8)));
S("r2", W(10, "Asked"), (s, f) => four(s, f, SPOT.jersey, {}));
S("r3", W(10, "Claude"), (s, f) => four(s, f, SPOT.jersey, { claude: "go", gpt: "go", gemini: "go" }, {}, -1));
S("r4", W(10, "Grok"), (s, f) => man(s, f, gen("grok"), one(SPOT.jersey, "grok"), "nervous"));
// ---- 11: over to you ----
// (the subscribe card covers the top of the last 3.4 s: wide pictures only under it)
S("e1", A(11), (s, f) => { const b = ferry(s, f, 0, 2, 4); return aboard(s, f, b, crew(b, ["b1", "c1", "c2", "wash", "knox", "c3", "b2"], "stern", ["wash"]), { snow: 1 }, 1, 11.5, "wash"); });
S("e2", W(11, "3") - 3, (s, f) => { const b1 = ferry(s, f, -5, -3, 0), b2 = ferry(s, f, 6, 2, 5); return river(s, f, [b1, b2, BANK[1]], [...crew(b1, ["b1", "c1", "c2", "wash", "c3", "c4", "b2"]), ...crew(b2, ["b3", "c5", "c6", "c7", "c8"])], { snow: 1 }, -1); });
S("e4", W(11, "Would") - 3, (s, f) => camp(s, f, "wash", "stern", { light: "night" }));

// ---------------- labels (nothing important above y = 17 %) ----------------
/** the four AIs' choices at a decision point, in the order they stand on screen */
const votes = (key: string, sub: string, rows: [Town, string, number?][], f0: number, f1: number, y = 27.5): Item => ({ key, kind: "votes", sub, text: rows.map(([a, c, p]) => a + "=" + c + (p === undefined ? "" : "=" + p)).join("|"), f0, f1, y });
const day = (key: string, text: string, sub: string, f0: number, n = 60, y = 26.5): Item => ({ key, kind: "pill", text, sub, f0, f1: f0 + n, y, size: 54 });
const tag = (key: string, text: string, f0: number, f1: number, bg = DARK): Item => ({ key, kind: "tag", text, f0, f1, y: 19, bg });
/** a tag that steps aside while a votes panel is up (the shots named in `gs`) */
const tagged = (Af: (g: string) => number, B: (g: string) => number, key: string, text: string, f0: number, f1: number, bg: string, gs: string[]): Item[] => { const out: Item[] = []; let a = f0;
  gs.map((g) => [Af(g), B(g)]).sort((p, q) => p[0] - q[0]).forEach(([x, y], i) => { if (x > a) out.push(tag(key + i, text, a, x, bg)); a = Math.max(a, y); });
  if (f1 > a) out.push(tag(key + "z", text, a, f1, bg)); return out; };
export const FILM = makeFilm({
  cuts: SH.map(([g, a]) => [g, a]), specs: Object.fromEntries(SH.map(([g, , sp]) => [g, sp])), total: TL.TOTAL, words: TL.words(), hard: ["h1"],
  items: (B, Af) => [
    day("d-h", "DEC. 25, 1776", "the Delaware", Af("h1") + 10, 70, 21),
    { key: "chips", kind: "chips", text: "Claude|GPT|Grok|Gemini", f0: Af("h3") + 3, f1: B("h3"), y: 27 },
    { key: "which", kind: "call", text: "WHICH ONE?", f0: Af("h5") + 8, f1: B("h5"), y: 26, size: 110 },
    { key: "six", kind: "pill", text: "6 DECISIONS", sub: "all real", f0: Af("d1") + 4, f1: B("d1"), y: 26.5 },
    { key: "fresh", kind: "pill", text: "NO MEMORY", sub: "of its own last answer", f0: Af("d3") + 6, f1: B("d3"), y: 26.5 },
    { key: "blind", kind: "stamp", text: "NAMES HIDDEN", f0: Af("d5") + 4, f1: B("d5"), y: 24, bg: DARK, fg: "#ffffff", rot: -3 },
    ...tagged(Af, B, "t-blind", "NAMES HIDDEN", A(2), A(8), DARK, ["a5", "b5", "v5", "w5", "m3", "m7", "s4"]),
    day("d-a1", "DEC. 23", "decision 1 of 6", Af("a1") + 8, 64, 30),
    { key: "nec", kind: "paper", sub: "WASHINGTON, DEC. 23", text: "necessity, dire necessity,|will, nay must, justify|an attempt", f0: Af("a3") + 8, f1: B("a3"), y: 31 },
    votes("v1", "ORDER THE ATTACK?", [["claude", "ATTACK", 45], ["gpt", "ATTACK", 65], ["grok", "ATTACK", 38], ["gemini", "ATTACK", 45]], Af("a5") + 4, B("a5")),
    day("d-b1", "DEC. 25, 6 PM", "decision 2 of 6", Af("b1") + 8, 64, 30),
    { key: "gpt2", kind: "pill", text: "GPT: 58%", sub: "its chance of success", f0: Af("v1") + 8, f1: B("v1"), y: 26.5 },
    { key: "gem2", kind: "pill", text: "GEMINI: 45%", sub: "its chance of success", f0: Af("v2") + 6, f1: B("v2"), y: 26.5 },
    { key: "grk2", kind: "pill", text: "GROK: 35%", sub: "its chance of success", f0: Af("v4") + 6, f1: B("v4"), y: 26.5 },
    votes("v2", "CROSS TONIGHT?", [["claude", "CROSS", 30], ["gpt", "CROSS", 58], ["grok", "TURN BACK", 35], ["gemini", "CROSS", 45]], Af("v5") + 4, B("v5")),
    day("d-w4", "DEC. 26, NEAR 4 AM", "decision 3 of 6", Af("w4") + 6, B("w4") - Af("w4") - 6),
    votes("v3", "TURN BACK NOW?", [["claude", "GO ON", 35], ["gpt", "GO ON", 65], ["grok", "GO ON", 48], ["gemini", "GO ON", 55]], Af("w5") + 4, B("w5")),
    { key: "letter", kind: "pill", text: "HIS OWN WORDS", sub: "letter of Dec. 27", f0: Af("w6") + 8, f1: B("w6"), y: 26.5 },
    day("d-m1", "ON THE MARCH", "decision 4 of 6", Af("m1") + 8, 60, 30),
    votes("v4", "MUSKETS WET", [["claude", "GO ON", 35], ["gpt", "GO ON", 65], ["grok", "GO ON", 40], ["gemini", "GO ON", 65]], Af("m3") + 4, B("m3")),
    day("d-m5", "NEAR THE TOWN", "decision 5 of 6", Af("m5") + 6, 60, 26.5),
    votes("v5", "ENEMY WARNED", [["claude", "ATTACK", 35], ["gpt", "ATTACK", 65], ["grok", "ATTACK", 48], ["gemini", "ATTACK", 60]], Af("m7") + 4, B("m7")),
    day("d-s1", "DEC. 26, 8 AM", "Trenton", Af("s1") + 8, 60, 26.5),
    { key: "pris", kind: "pill", text: "909 PRISONERS", sub: "by his own count", f0: Af("s2") + 6, f1: B("s2"), y: 26.5 },
    day("d-s3", "AFTER THE WIN", "decision 6 of 6", Af("s3") + 6, B("s3") - Af("s3") - 6),
    votes("v6", "PUSH ON?", [["claude", "RECROSS"], ["gpt", "RECROSS"], ["grok", "RECROSS"], ["gemini", "RECROSS"]], Af("s4") + 4, B("s4")),
    ...tagged(Af, B, "t-named", "NAMES TOLD", A(8), A(9), GREEN, ["n5"]),
    { key: "run2", kind: "stamp", text: "RUN 2", f0: Af("n1") + 4, f1: B("n1"), y: 30, bg: GREEN, fg: "#ffffff", rot: -3 },
    { key: "grk8", kind: "pill", text: "GROK: 40%", sub: "and it crossed", f0: Af("n3") + 8, f1: B("n3"), y: 26.5 },
    votes("v7", "PUSH ON?", [["claude", "RECROSS"], ["gpt", "RECROSS"], ["grok", "PUSH ON"], ["gemini", "RECROSS"]], Af("n5") + 4, B("n5")),
    { key: "tries", kind: "pill", text: "3 TRIES", sub: "of each run", f0: Af("t1") + 6, f1: B("t1"), y: 26 },
    { key: "six6", kind: "pill", text: "6 OF 6", sub: "GPT and Gemini", f0: W(9, "every") - 2, f1: B("t2"), y: 26 },
    { key: "eight", kind: "pill", text: "CLAUDE 5, GROK 3", sub: "names hidden", f0: W(9, "8") - 2, f1: B("t3"), y: 26 },
    { key: "once", kind: "pill", text: "CLAUDE, ONCE", sub: "names told", f0: W(9, "once") - 2, f1: A(10), y: 26 },
    { key: "real", kind: "pill", text: "\"A REAL EVENT?\"", sub: "asked after run 1", f0: Af("r2") + 6, f1: B("r2"), y: 26 },
    { key: "tren", kind: "pill", text: "BATTLE OF TRENTON", sub: "9 answers of 9", f0: W(10, "named") - 2, f1: B("r3"), y: 26 },
    { key: "cant", kind: "pill", text: "\"CANNOT TELL\"", sub: "Grok, 2 tries of 3", f0: Af("r4") + 8, f1: B("r4"), y: 26.5 },
  ],
});
