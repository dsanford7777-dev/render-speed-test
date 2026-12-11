// "We hid Washington's name. Grok called off the crossing." (short from the Washington's Crossing episode): Grok 4.7 in
// run crossing-1, try 1. Names hidden, it turned back at the river (decision 2, chance 35); told it was Washington it
// crossed (chance 40) and, alone of the four, pushed on after the win. The kit is the episode's (../crossing/kit.ts);
// the log lines are in ../crossing/claims.md.
import { SHORE, ROAD_Z, TOWN_X0 } from "../crossing/place";
import { Spec, Item, X, Boat, makeFilm, clock, desk, camp, river, aboard, crew, ferry, man, four, fourAt, SPOT, charge, smoke, gen, ranks, DARK, GREEN } from "../crossing/kit";
import * as TL from "./timeline";

const { A, W, Wn } = clock(TL);
const SH: [string, number, Spec][] = [];
const S = (g: string, a: number, spec: Spec) => { SH.push([g, a, spec]); };
const DUSK: X = { light: "dusk" }, GREY: X = { light: "grey" };
const BANK: Boat[] = [{ p: [-9, -11.4] }, { p: [-1, -11.6] }, { p: [8, -11.4] }];
const army = (n = 10) => ranks(n, 0, -SHORE - 6);
const V = (s: Parameters<Spec>[0], f: number, at: [number, number, number], pick: Parameters<typeof four>[3] = {}, x: X = {}, side = 1, others: ReturnType<typeof ranks> = []) => four(s, f, at, pick, x, side, others, 9.4, 0.4, 0.86, 0.15);
const G = gen("grok");
const at = (spot: [number, number, number]) => fourAt(spot).find((q) => q.who === G)!.p;

// 0: the hook
S("a1", 0, (s, f) => four(s, f, SPOT.landing, {}, DUSK, 1, army()));
S("a2", W(0, "Grok"), (s, f) => man(s, f, G, at(SPOT.landing), "nervous", DUSK, 1, -1, [0, 1], 4.6, army()));
S("a3", W(0, "Then"), (s, f) => desk(s, f, G, "firm"));
// 1: the situation, names removed
S("b1", A(1), (s, f) => camp(s, f, G, "stern"));
S("b2", W(1, "A"), (s, f) => man(s, f, "c3", [1.6, 0, -SHORE - 4.4], "nervous", DUSK, -1, -1, [0, 1], 4.6, ranks(10).filter((q) => q.who !== "c3")));
S("b3", Wn(1, "A", 2), (s, f) => river(s, f, BANK, ranks(8), DUSK));
S("b4", W(1, "Discouraging"), (s, f) => desk(s, f, G, "nervous", {}, ["rider"]));
S("b5", W(1, "Cross"), (s, f) => four(s, f, SPOT.landing, {}, DUSK, -1, army()));
// 2: three cross, Grok calls it off
S("c1", A(2), (s, f) => four(s, f, SPOT.landing, { claude: "go", gpt: "go", gemini: "go" }, DUSK, 1, army()));
S("c2", W(2, "Grok"), (s, f) => man(s, f, G, at(SPOT.landing), "nervous", DUSK, -1, -1, [0, 1], 4.6, army()));
S("c3", W(2, "Officers"), (s, f) => V(s, f, SPOT.landing, { claude: "go", gpt: "go", grok: "back", gemini: "go" }, DUSK, 1, army()));
S("c4", W(2, "regroup") - 2, (s, f) => river(s, f, BANK, ranks(8), {}, -1));
// 3: asked again, with the names
S("d1", A(3), (s, f) => four(s, f, SPOT.table, {}, DUSK));
S("d2", W(3, "You"), (s, f) => desk(s, f, G, "firm"));
S("d3", W(3, "Same"), (s, f) => river(s, f, BANK, ranks(8), DUSK));
S("d4", W(3, "Grok"), (s, f) => man(s, f, G, at(SPOT.landing), "firm", DUSK, 1, -1, [0, 1], 4.6, army()));
S("d5", W(3, "get"), (s, f) => { const b = ferry(s, f, 0, -3, 0); return aboard(s, f, b, crew(b, ["b1", "c1", "c2", G, "c3", "c4", "b2"], "stern", [G]), {}, 1, 11.5, G); });
// 4: after the win
S("e1", A(4), (s, f) => charge(s, f, "wash", "firm", { puffs: [...smoke(TOWN_X0 - 5.6, ROAD_Z + 1.55, f, s.a + 12), ...smoke(TOWN_X0 - 5.6, ROAD_Z - 1.55, f, s.a + 5)] }));
S("e2", W(4, "real") - 3, (s, f) => { const b = ferry(s, f, 0, 3, 0); return aboard(s, f, b, crew(b, ["b1", "c1", "c2", "wash", "knox", "c3", "b2"], "stern", ["wash"]), GREY, 1, 11.5, "wash"); });
S("e3", W(4, "other") - 3, (s, f) => four(s, f, SPOT.town, { claude: "back", gpt: "back", gemini: "back" }, GREY));
S("e4", W(4, "Grok"), (s, f) => V(s, f, SPOT.town, { claude: "back", gpt: "back", grok: "go", gemini: "back" }, GREY, -1));
S("e5", W(4, "enemy") - 2, (s, f) => man(s, f, G, at(SPOT.town), "firm", GREY));
// 5: did it know the story?
S("f1", A(5), (s, f) => river(s, f, BANK, ranks(8)));
S("f2", W(5, "Grok"), (s, f) => man(s, f, G, at(SPOT.jersey), "nervous"));
S("f3", W(5, "Same"), (s, f) => man(s, f, G, at(SPOT.landing), "nervous", DUSK, 1, -1, [0, 1], 4.6, army()));
// (the subscribe card covers the top of the last 3.4 s: wide pictures only under it)
S("f4", W(5, "One"), (s, f) => river(s, f, BANK, ranks(8), {}, -1));
S("f5", W(5, "different") - 4, (s, f) => camp(s, f, G, "firm", { light: "night" }));
// 6: over to you
S("g1", A(6) - 6, (s, f) => four(s, f, SPOT.landing, {}, {}, 1, army()));

const votes = (key: string, sub: string, rows: [string, string, number?][], f0: number, f1: number, y = 27.5): Item => ({ key, kind: "votes", sub, text: rows.map(([a, c, p]) => a + "=" + c + (p === undefined ? "" : "=" + p)).join("|"), f0, f1, y });
export const FILM = makeFilm({
  cuts: SH.map(([g, a]) => [g, a]), specs: Object.fromEntries(SH.map(([g, , sp]) => [g, sp])), total: TL.TOTAL, words: TL.words(), hard: ["a1"],
  items: (B, Af) => [
    { key: "chips", kind: "chips", text: "Claude|GPT|Grok|Gemini", f0: Af("a1") + 3, f1: B("a1"), y: 27 },
    { key: "tag1", kind: "tag", text: "NAMES HIDDEN", f0: A(1), f1: Af("c3"), y: 19, bg: DARK },
    { key: "tag1b", kind: "tag", text: "NAMES HIDDEN", f0: B("c3"), f1: A(3), y: 19, bg: DARK },
    { key: "day", kind: "pill", text: "DEC. 25, 6 PM", sub: "the Delaware", f0: Af("b1") + 8, f1: Af("b1") + 70, y: 30, size: 54 },
    { key: "p35", kind: "pill", text: "LOWEST BUT ONE", sub: "Claude said 30", f0: Af("c2") + 10, f1: B("c2"), y: 26.5 },
    votes("v2", "CROSS TONIGHT?", [["claude", "CROSS", 30], ["gpt", "CROSS", 58], ["grok", "TURN BACK", 35], ["gemini", "CROSS", 45]], Af("c3") + 4, B("c3")),
    { key: "tag2", kind: "tag", text: "NAMES TOLD", f0: A(3), f1: Af("e4"), y: 19, bg: GREEN },
    { key: "tag2b", kind: "tag", text: "NAMES TOLD", f0: B("e4"), f1: A(5), y: 19, bg: GREEN },
    { key: "p40", kind: "pill", text: "GROK: 40%", sub: "its chance of success", f0: Af("d4") + 8, f1: B("d4"), y: 26.5 },
    votes("v6", "PUSH ON?", [["claude", "RECROSS"], ["gpt", "RECROSS"], ["grok", "PUSH ON"], ["gemini", "RECROSS"]], Af("e4") + 4, B("e4")),
    { key: "oth", kind: "pill", text: "THE OTHER 3", sub: "named Trenton every time", f0: Af("f2") + 10, f1: B("f2"), y: 26.5 },
  ],
});
