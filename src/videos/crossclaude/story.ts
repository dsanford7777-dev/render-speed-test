// "Claude gave the crossing a 30 percent chance. Then it ordered it anyway." (short from the Washington's Crossing
// episode): Claude Haiku 5.5 at decision 2 of run crossing-1 (Christmas, six in the evening: cross tonight?). Names
// hidden: try 1 went on at 30 percent (the lowest of the four), tries 2 and 3 turned back; told it was Washington it
// crossed in tries 1 and 3. The kit is the episode's (../crossing/kit.ts); the log lines are in ../crossing/claims.md.
import { SHORE } from "../crossing/place";
import { Spec, Item, X, Boat, makeFilm, clock, desk, camp, river, aboard, crew, ferry, man, four, fourAt, SPOT, gen, ranks, DARK, GREEN } from "../crossing/kit";
import * as TL from "./timeline";

const { A, W, Wn } = clock(TL);
const SH: [string, number, Spec][] = [];
const S = (g: string, a: number, spec: Spec) => { SH.push([g, a, spec]); };
const DUSK: X = { light: "dusk" };
const BANK: Boat[] = [{ p: [-9, -11.4] }, { p: [-1, -11.6] }, { p: [8, -11.4] }];
const army = (n = 10) => ranks(n, 0, -SHORE - 6);
const V = (s: Parameters<Spec>[0], f: number, at: [number, number, number], pick: Parameters<typeof four>[3] = {}, x: X = {}, side = 1, others: ReturnType<typeof ranks> = []) => four(s, f, at, pick, x, side, others, 9.4, 0.4, 0.86, 0.15);
const C = gen("claude");
const at = (spot: [number, number, number]) => fourAt(spot).find((q) => q.who === C)!.p;
const over = (s: Parameters<Spec>[0], f: number, who: string, z0: number, z1: number, x: X = {}, side = 1) => { const b = ferry(s, f, 0, z0, z1); return aboard(s, f, b, crew(b, ["b1", "c1", "c2", who, "c3", "c4", "b2"], "stern", [who]), x, side, 11.5, who); };

// 0: the hook
S("a1", 0, (s, f) => man(s, f, C, at(SPOT.landing), "nervous", DUSK, 1, -1, [0, 1], 4.6, army()));
S("a2", W(0, "Then"), (s, f) => over(s, f, C, -4, -1));
// 1: the situation
S("b1", A(1), (s, f) => four(s, f, SPOT.landing, {}, DUSK, 1, army()));
S("b2", W(1, "6"), (s, f) => camp(s, f, C, "stern"));
S("b3", W(1, "Ice"), (s, f) => river(s, f, BANK, ranks(8), DUSK));
S("b4", W(1, "Discouraging"), (s, f) => desk(s, f, C, "nervous", {}, ["rider"]));
S("b5", W(1, "Go"), (s, f) => four(s, f, SPOT.landing, {}, DUSK, -1, army()));
// 2: the lowest odds, and why it went
S("c1", A(2), (s, f) => V(s, f, SPOT.landing, { claude: "go", gpt: "go", grok: "back", gemini: "go" }, DUSK, 1, army()));
S("c2", W(2, "Its"), (s, f) => man(s, f, C, at(SPOT.landing), "stern", DUSK, -1, -1, [0, 1], 4.6, army()));
S("c3", W(2, "and"), (s, f) => man(s, f, "c3", [1.6, 0, -SHORE - 4.4], "nervous", DUSK, 1, -1, [0, 1], 4.6, ranks(10).filter((q) => q.who !== "c3")));
S("c4", W(2, "army"), (s, f) => camp(s, f, C, "firm", {}, 10, -1));
// 3: asked three times
S("d1", A(3), (s, f) => four(s, f, SPOT.landing, {}, {}, 1, army()));
S("d2", W(3, "The"), (s, f) => man(s, f, C, at(SPOT.landing), "nervous", {}, 1, -1, [0, 1], 4.6, army()));
S("d3", W(3, "bring"), (s, f) => river(s, f, BANK, ranks(8), {}, -1));
S("d4", W(3, "third") - 4, (s, f) => man(s, f, C, at(SPOT.landing), "nervous", {}, -1, -1, [0, 1], 4.6, army()));
// 4: one crossing in three; named, two in three
S("e1", A(4), (s, f) => river(s, f, BANK, ranks(8)));
S("e2", W(4, "1"), (s, f) => over(s, f, C, -2, 1, {}, -1));
S("e3", W(4, "Told"), (s, f) => desk(s, f, C, "firm"));
S("e4", Wn(4, "it", 2), (s, f) => desk(s, f, C, "firm", {}, ["knox", "greene"], -1));
// 5: the real Washington
S("f1", A(5), (s, f) => desk(s, f, "wash", "stern"));
S("f2", W(5, "I"), (s, f) => camp(s, f, "wash", "firm"));
S("f3", W(5, "to"), (s, f) => over(s, f, "wash", -5, -1));
// 6: over to you
S("g1", A(6) - 4, (s, f) => camp(s, f, "wash", "stern", { light: "night" }, 10, -1));

const votes = (key: string, sub: string, rows: [string, string, number?][], f0: number, f1: number, y = 27.5): Item => ({ key, kind: "votes", sub, text: rows.map(([a, c, p]) => a + "=" + c + (p === undefined ? "" : "=" + p)).join("|"), f0, f1, y });
export const FILM = makeFilm({
  cuts: SH.map(([g, a]) => [g, a]), specs: Object.fromEntries(SH.map(([g, , sp]) => [g, sp])), total: TL.TOTAL, words: TL.words(), hard: ["a1"],
  items: (B, Af) => [
    { key: "tag1", kind: "tag", text: "NAMES HIDDEN", f0: A(1), f1: Af("c1"), y: 19, bg: DARK },
    { key: "tag1b", kind: "tag", text: "NAMES HIDDEN", f0: B("c1"), f1: W(4, "Told"), y: 19, bg: DARK },
    { key: "chips", kind: "chips", text: "Claude|GPT|Grok|Gemini", f0: Af("b1") + 3, f1: B("b1"), y: 27 },
    { key: "day", kind: "pill", text: "DEC. 25, 1776", sub: "the Delaware", f0: Af("b2") + 6, f1: B("b2"), y: 30, size: 54 },
    votes("v2", "CROSS TONIGHT?", [["claude", "CROSS", 30], ["gpt", "CROSS", 58], ["grok", "TURN BACK", 35], ["gemini", "CROSS", 45]], Af("c1") + 4, B("c1")),
    { key: "t2", kind: "pill", text: "TRY 2", sub: "same question", f0: Af("d2") + 6, f1: B("d2"), y: 26.5 },
    { key: "t3", kind: "pill", text: "TRY 3", sub: "same question", f0: Af("d4") + 6, f1: B("d4"), y: 26.5 },
    { key: "tag2", kind: "tag", text: "NAMES TOLD", f0: W(4, "Told"), f1: A(5), y: 19, bg: GREEN },
    { key: "wash", kind: "pill", text: "DEC. 25, 6 PM", sub: "letter to Col. Cadwalader", f0: Af("f1") + 8, f1: B("f1"), y: 26.5, size: 54 },
  ],
});
