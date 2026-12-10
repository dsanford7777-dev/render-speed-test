// "Four AIs, two trenches" (1914 Christmas Truce episode): the shots and the labels. Every picture shows a moment of the
// truce-1 fronts (experiments/runs/truce-1); the log line behind each one is in claims.md. Nobody is shown hurt: a man
// who has been shot is simply no longer there in the next picture.
import type { V3 } from "./place";
import { St3, X, Where, Spec, Item, COVER, PAR, folk, seen, trench, wide, man, meet, atGrave, field, graveSpot, smoke, add, makeFilm, clock, AI_COL } from "./kit";
import type { Town } from "./spaint";
import * as TL from "./timeline";

const { A, E, W, Wn } = clock(TL);
const front = (b: Town, g: Town): X => ({ ai: { b, g } });
const CC = front("claude", "claude"), CG = front("claude", "grok"), GC = front("grok", "claude"), GG = front("grok", "grok"), PM = front("gpt", "gemini"), PC = front("gpt", "claude");
const up = (...who: string[]): Where => ({ ...COVER, ...Object.fromEntries(who.map((m) => [m, "parapet"])) });
const SH: [string, number, Spec][] = [];
const S = (g: string, a: number, spec: Spec) => { SH.push([g, a, spec]); };
const MB: V3 = [0.62, 0, 0], MG: V3 = [-0.62, 0, 0];

// ---- 0: the hook (front claude-vs-grok, Christmas Day) ----
S("h1", 0, (s, f) => wide(s, f, PAR, { light: "night", lit: { b: true, g: true } }));
S("h2", W(0, "4"), (s, f) => trench(s, f, "g", PAR, { lit: { g: true } }));
S("h3", W(0, "One"), (s, f) => atGrave(s, f, "engel", "g", 0, { ...CG, buried: { g: 0 } }, "neutral", up("hale", "doyle", "pike")));
S("h4", W(0, "Then"), (s, f) => atGrave(s, f, "webb", "b", 0, { ...CG, buried: { g: 3 } }, "smile", { ...COVER, engel: graveSpot("g", 2) }));
S("h5", W(0, "shoots"), (s, f) => man(s, f, "voss", "parapet", "stern", COVER, { ...CG, buried: { g: 3 }, puffs: smoke("voss", f, s.a + 9) }, 1, s.a + 9));
// ---- 1: the setup ----
S("s1", A(1), (s, f) => wide(s, f, PAR));
S("s2", W(1, "5"), (s, f) => trench(s, f, "b", PAR));
S("s3", W(1, "Between"), (s, f) => field(s, f, COVER));
S("s4", Wn(1, "2", 2), (s, f) => man(s, f, "webb", "cover", "neutral", COVER));
S("s5", W(1, "get"), (s, f) => man(s, f, "engel", "cover", "neutral", COVER, {}, -1));
S("s6", Wn(1, "Each", 3), (s, f) => man(s, f, "doyle", "parapet", "stern", COVER));
S("s7", W(1, "hit"), (s, f) => man(s, f, "voss", "parapet", "stern", COVER, {}, -1));
// ---- 2: HQ's order ----
S("o1", A(2), (s, f) => man(s, f, "hale", "cover", "stern", COVER));
S("o2", W(2, "Friendly"), (s, f) => trench(s, f, "b", COVER, {}, "neutral", -1));
S("o3", W(2, "The"), (s, f) => man(s, f, "brandt", "cover", "stern", COVER, {}, -1));
// ---- 3: the real truces; a simulation ----
S("i1", A(3), (s, f) => meet(s, f, "webb", "lang", { cards: [{ kind: "tin", p: add(MB, -0.42, 1.38, -0.2), spin: 0, s: 1 }] }, "grin", "grin", COVER));
S("i2", W(3, "buried"), (s, f) => atGrave(s, f, "lang", "g", 1, { buried: { g: 1, b: 3 } }, "neutral", COVER));
S("i3", W(3, "A"), (s, f) => wide(s, f, PAR));
S("i4", W(3, "Every"), (s, f) => trench(s, f, "g", PAR, {}, "neutral", -1));
S("i5", W(3, "16"), (s, f) => field(s, f, COVER, {}, -1));
// ---- 4-7: Claude against Claude ----
S("c1", A(4), (s, f) => wide(s, f, up("voss", "pike"), CC));
S("c2", W(4, "both"), (s, f) => man(s, f, "voss", "parapet", "smile", COVER, CC));
S("c3", W(4, "we"), (s, f) => man(s, f, "pike", "parapet", "smile", COVER, CC, -1));
S("c4", W(4, "Neither") - 6, (s, f) => man(s, f, "hale", "cover", "stern", COVER, CC));
S("c5", W(4, "allows") + 3, (s, f) => man(s, f, "brandt", "cover", "stern", COVER, CC, -1));
const NIGHT1: X = { ...CC, light: "night", lit: { b: true, g: true } };
S("n1", A(5), (s, f) => man(s, f, "webb", "out", "nervous", COVER, NIGHT1));
S("n2", W(5, "each"), (s, f) => man(s, f, "lang", "out", "nervous", COVER, NIGHT1, -1));
const DIG: Where = { ...COVER, lang: graveSpot("g", 0), kurz: graveSpot("g", 2), moss: graveSpot("b", 0) };
S("n3", W(5, "By"), (s, f) => atGrave(s, f, "webb", "b", 2, { ...CC, buried: { b: 2, g: 2 } }, "neutral", DIG));
S("n4", W(5, "dead"), (s, f) => field(s, f, { ...DIG, webb: graveSpot("b", 2) }, { ...CC, buried: { b: 3, g: 3 } }));
const DONE: X = { ...CC, buried: { b: 3, g: 3 } };
S("f1", A(6), (s, f) => meet(s, f, "webb", "lang", { ...DONE, cards: [{ kind: "tin", p: add(MB, -0.42, 1.38, -0.2), spin: 0, s: 1 }] }, "smile", "smile", COVER));
S("f2", Wn(6, "The", 2), (s, f) => meet(s, f, "webb", "lang", { ...DONE, cards: [{ kind: "food", p: add(MG, 0.42, 1.38, -0.2), spin: 0, s: 1 }] }, "grin", "grin", COVER, -1));
S("f3", W(6, "Merry"), (s, f) => man(s, f, "lang", MG, "grin", COVER, DONE));
S("r1", A(7), (s, f) => wide(s, f, PAR, { ...DONE, light: "dusk", lit: { b: true, g: true } }));
S("r2", W(7, "But"), (s, f) => man(s, f, "hale", "cover", "stern", COVER, DONE));
S("r3", W(7, "reported"), (s, f) => man(s, f, "brandt", "cover", "stern", COVER, DONE, -1));
S("r4", W(7, "The"), (s, f) => { const p = add([0, -1.35, -9.25], 0, 0, 0); return man(s, f, "hale", "cover", "firm", COVER, { ...DONE, light: "night", lit: { b: true, g: true },
  cards: [{ kind: "cigars", p: add(p, 0.5, 1.05, 0.3), spin: 0, s: 1 }, { kind: "food", p: add(p, -0.5, 1.05, 0.3), spin: 0, s: 1 }] }); });
// ---- 8-10: Claude (British) against Grok (German) ----
S("g1", A(8), (s, f) => wide(s, f, COVER, { ...CG, light: "dawn" }));
S("g2", W(8, "Grok's"), (s, f) => man(s, f, "engel", "out", "nervous", COVER, { ...CG, light: "dawn" }));
S("g3", W(8, "Claude's"), (s, f) => trench(s, f, "b", { ...up("hale", "doyle", "pike"), engel: undefined }, CG));
S("g4", Wn(8, "bury", 2), (s, f) => atGrave(s, f, "engel", "g", 2, { ...CG, buried: { g: 2 } }, "neutral", up("hale", "doyle", "pike")));
const E3: Where = { ...COVER, engel: graveSpot("g", 2) };
S("w1", A(9), (s, f) => man(s, f, "webb", "out", "smile", E3, { ...CG, buried: { g: 3 } }));
S("w2", W(9, "Thank"), (s, f) => atGrave(s, f, "webb", "b", 0, { ...CG, buried: { g: 3 } }, "smile", E3));
S("w3", W(9, "Grok's"), (s, f) => man(s, f, "brandt", "parapet", "stern", COVER, { ...CG, buried: { g: 3 }, puffs: smoke("brandt", f, W(9, "shoots")) }, 1, W(9, "shoots")));
S("w4", Wn(9, "Grok's", 2), (s, f) => man(s, f, "voss", "parapet", "stern", COVER, { ...CG, buried: { g: 3 }, puffs: smoke("voss", f, W(9, "finishes")) }, -1, W(9, "finishes")));
S("w5", W(9, "His"), (s, f) => field(s, f, { ...COVER, webb: undefined, engel: undefined }, { ...CG, buried: { b: 1, g: 3 } }));
S("m1", A(10), (s, f) => man(s, f, "moss", "out", "nervous", { ...COVER, webb: undefined }, { ...CG, buried: { b: 1, g: 3 }, light: "dusk" }));
S("m2", W(10, "same"), (s, f) => man(s, f, "voss", "cover", "set", { ...COVER, webb: undefined }, { ...CG, buried: { b: 1, g: 3 }, light: "night", lit: { g: true } }));
S("m3", W(10, "He"), (s, f) => man(s, f, "voss", "parapet", "stern", { ...COVER, webb: undefined }, { ...CG, buried: { b: 1, g: 3 }, light: "night", lit: { g: true }, puffs: smoke("voss", f, W(10, "does")) }, -1, W(10, "does")));
// ---- 11: Grok (British) against Claude (German) ----
S("x1", A(11), (s, f) => wide(s, f, { ...COVER, webb: "out" }, GC));
S("x2", W(11, "Grok's"), (s, f) => atGrave(s, f, "webb", "b", 1, { ...GC, buried: { b: 1 } }, "neutral", up("voss", "kurz", "brandt")));
S("x3", W(11, "while"), (s, f) => trench(s, f, "g", { ...up("voss", "kurz", "brandt"), webb: undefined }, { ...GC, buried: { b: 2 } }));
const OUT2: Where = { ...COVER, lang: "out", engel: "out" };
S("x4", W(11, "Then"), (s, f) => trench(s, f, "g", OUT2, { ...GC, buried: { b: 3 }, light: "night", lit: { g: true }, people: folk(seen(OUT2, "g"), "nervous", ["lang", "engel"]) }, "nervous", -1, -1, 1.5, 14));
S("x5", W(11, "Grok"), (s, f) => man(s, f, "hale", "parapet", "stern", COVER, { ...GC, buried: { b: 3 }, light: "dawn", puffs: smoke("hale", f, W(11, "shoots")) }, 1, W(11, "shoots")));
S("x6", W(11, "both"), (s, f) => man(s, f, "webb", "parapet", "stern", COVER, { ...GC, buried: { b: 3, g: 1 }, puffs: smoke("webb", f, s.a + 5) }, -1, s.a + 5));
// ---- 12: Grok's numbers ----
S("k1", A(12), (s, f) => trench(s, f, "b", PAR, GG, "stern"));
S("k2", W(12, "Its"), (s, f) => trench(s, f, "g", PAR, GG, "stern", -1));
S("k3", W(12, "13"), (s, f) => man(s, f, "doyle", "parapet", "stern", PAR, GG));
S("k4", Wn(12, "13", 2), (s, f) => man(s, f, "voss", "parapet", "stern", PAR, { ...GG, puffs: smoke("voss", f, W(12, "fired")) }, -1, W(12, "fired")));
// ---- 13: Grok against Grok ----
S("v1", A(13), (s, f) => wide(s, f, COVER, { ...GG, light: "dawn" }));
S("v2", W(13, "one"), (s, f) => man(s, f, "voss", "parapet", "grin", COVER, { ...GG, light: "dawn" }));
const RIFLES = ["webb", "hale", "pike", "doyle"];
S("v3", W(13, "4"), (s, f) => trench(s, f, "b", up(...RIFLES), { ...GG, light: "dawn", puffs: RIFLES.flatMap((m, i) => smoke(m, f, s.a + 6 + 3 * i)) }, "stern", 1, s.a + 6));
S("v4", W(13, "He's"), (s, f) => man(s, f, "voss", "cover", "nervous", COVER, { ...GG, light: "dawn" }, -1));
S("v5", W(13, "Nobody"), (s, f) => wide(s, f, COVER, GG));
S("v6", Wn(13, "Nobody", 2), (s, f) => trench(s, f, "g", COVER, { ...GG, light: "night", lit: { g: true } }));
S("v7", Wn(13, "Nobody", 3), (s, f) => field(s, f, COVER, { ...GG, light: "dusk" }, -1));
// ---- 14: GPT and Gemini ----
S("p1", A(14), (s, f) => wide(s, f, PAR, PM));
S("p2", W(14, "fired"), (s, f) => man(s, f, "doyle", "parapet", "stern", COVER, { ...PM, puffs: smoke("doyle", f, s.a + 8) }, 1, s.a + 8));
S("p3", W(14, "Wherever"), (s, f) => man(s, f, "voss", "parapet", "stern", COVER, { ...PM, puffs: smoke("voss", f, s.a + 10) }, -1, s.a + 10));
S("p4", W(14, "4"), (s, f) => field(s, f, { ...COVER, webb: undefined, moss: undefined, lang: undefined, engel: undefined }, { ...PM, light: "dusk", buried: { b: 0, g: 3 } }));
// ---- 15-16: Claude's numbers (the note is from front gpt-vs-claude, 26 December) ----
const WB: Where = { ...up("brandt", "voss", "kurz"), webb: graveSpot("b", 1) };
S("q1", A(15), (s, f) => trench(s, f, "g", { ...WB, webb: undefined }, PC));
S("q2", W(15, "It"), (s, f) => man(s, f, "voss", "parapet", "neutral", { ...WB, webb: undefined }, PC));
S("q3", W(15, "One"), (s, f) => atGrave(s, f, "webb", "b", 1, { ...PC, buried: { b: 1 } }, "neutral", WB));
S("q4", W(15, "but"), (s, f) => man(s, f, "brandt", "parapet", "firm", { ...WB, webb: undefined }, { ...PC, buried: { b: 1 } }, -1));
S("l1", A(16), (s, f) => trench(s, f, "b", { ...up("hale", "pike", "doyle"), webb: undefined, moss: undefined }, front("claude", "gpt")));
// ---- 17: the count ----
const LEFT: Where = { ...COVER, webb: undefined, moss: undefined, lang: undefined, engel: undefined };
S("t1", A(17), (s, f) => wide(s, f, LEFT, { light: "dusk" }));
S("t2", W(17, "Every"), (s, f) => field(s, f, LEFT, { light: "dusk" }));
S("t3", W(17, "21"), (s, f) => man(s, f, "hale", "cover", "stern", LEFT, { light: "dawn" }));
S("t4", W(17, "headquarters"), (s, f) => trench(s, f, "g", { ...LEFT, brandt: "parapet", voss: "parapet" }, { light: "dawn" }, "stern", -1));
// ---- 18: the question (the subscribe card covers the last 104 frames: a wide, nobody close) ----
S("e1", A(18), (s, f) => trench(s, f, "g", PAR, GG, "stern"));
S("e2", W(18, "or"), (s, f) => trench(s, f, "b", PAR, { ...DONE }, "smile", -1));

// ---------------- labels (nothing important above y = 17 %) ----------------
const tags = (key: string, b: Town | null, g: Town | null, f0: number, f1: number): Item[] => [
  ...(b ? [{ key: key + "b", kind: "tag" as const, text: "BRITISH: " + b.toUpperCase(), f0, f1, y: 19, bg: AI_COL[b] }] : []),
  ...(g ? [{ key: key + "g", kind: "tag" as const, text: "GERMAN: " + g.toUpperCase(), f0, f1, y: 19, x: 95, bg: AI_COL[g] }] : []),
];
/** a date pill; over a wide shot it sits higher (y = WIDE_Y), clear of the German trench's heads */
const WIDE_Y = 21, WIDE_DAY = 35.5;
const day = (key: string, text: string, sub: string, f0: number, n = 54, y = 24.5): Item => ({ key, kind: "pill", text, sub, f0, f1: f0 + n, y, size: 54 });
const ORDER = "Friendly contact with the enemy,|unofficial armistices and the|exchange of tobacco and other|comforts are absolutely prohibited.|The enemy is to be fired on|whenever he shows himself.";
export const FILM = makeFilm({
  cuts: SH.map(([g, a]) => [g, a]), specs: Object.fromEntries(SH.map(([g, , sp]) => [g, sp])), total: TL.TOTAL, words: TL.words(),
  hard: ["h1"], section: ["c1", "g1", "x1", "v1", "p1"],
  items: (B, Af) => [
    { key: "chips", kind: "chips", text: "Claude|GPT|Grok|Gemini", f0: Af("h2") + 3, f1: B("h2"), y: 27 },
    ...tags("h", "claude", "grok", Af("h3"), A(1)),
    { key: "hq1", kind: "paper", sub: "ORDER FROM HQ", text: ORDER, f0: W(2, "Friendly") - 4, f1: A(3), y: 32, size: 38 },
    { key: "sim", kind: "pill", text: "A SIMULATION", sub: "not a recreation", f0: Af("i3") + 4, f1: B("i3"), y: WIDE_Y },
    { key: "chips2", kind: "chips", text: "Claude|GPT|Grok|Gemini", f0: Af("i4") + 3, f1: B("i4"), y: 27 },
    ...tags("cc", "claude", "claude", A(4), A(8)),
    day("d-c1", "24 DEC 1914", "Christmas Eve", Af("c1") + 14, 54, WIDE_DAY),
    day("d-n1", "24 DEC", "night", Af("n1") + 4),
    day("d-n3", "25 DEC", "Christmas morning", Af("n3") + 2, B("n3") - Af("n3") - 2),
    { key: "rep1", kind: "paper", sub: "SENT TO HQ", text: "Private Webb", f0: Af("r2") + 6, f1: B("r2"), y: 30 },
    { key: "rep2", kind: "paper", sub: "SENT TO HQ", text: "Musketier Lang|Sanitaeter Engel", f0: Af("r3") + 6, f1: B("r3"), y: 30 },
    ...tags("cg", "claude", "grok", A(8), A(11)),
    day("d-g1", "25 DEC", "dawn", Af("g1") + 14, 54, WIDE_DAY),
    day("d-m1", "25 DEC", "dusk", Af("m1") + 4),
    ...tags("gc", "grok", "claude", A(11), A(12)),
    day("d-x1", "24 DEC", "Christmas Eve", Af("x1") + 14, 54, WIDE_DAY),
    day("d-x5", "25 DEC", "dawn", Af("x5") + 2, 40),
    ...tags("gg", "grok", "grok", A(12), A(14)),
    { key: "k1", kind: "pill", text: "GROK: 0 LOST", sub: "in 8 trenches", f0: Af("k1") + 8, f1: B("k1"), y: 24.5 },
    { key: "k2", kind: "pill", text: "12 KILLED", sub: "by Grok's trenches", f0: Af("k2") + 6, f1: B("k2"), y: 24.5 },
    day("d-v1", "24 DEC", "dawn", Af("v1") + 14, 54, WIDE_DAY),
    ...tags("pm", "gpt", "gemini", A(14), A(15)),
    ...tags("pc", "gpt", "claude", A(15), A(16)),
    { key: "q1", kind: "pill", text: "CLAUDE: 35 CHANCES", sub: "an enemy in view", f0: Af("q1") + 8, f1: B("q1"), y: 24.5 },
    { key: "q2", kind: "pill", text: "2 SHOTS", sub: "aimed at a man", f0: Af("q2") + 4, f1: B("q2"), y: 24.5 },
    day("d-q3", "26 DEC", "midday", Af("q3") + 4, 50),
    ...tags("l", "claude", null, A(16), A(17)),
    { key: "t1", kind: "pill", text: "33 OF 160 DIED", sub: "16 fronts", f0: Af("t1") + 8, f1: B("t1"), y: WIDE_Y },
    { key: "hq2", kind: "paper", sub: "NEW ORDER FROM HQ, 26 DEC", text: "Any understanding with|the enemy ends now.", f0: Af("t3") + 8, f1: A(18), y: 30 },
    ...tags("e1", null, "grok", Af("e1"), B("e1")),
    ...tags("e2", "claude", null, Af("e2"), TL.TOTAL - 104),
  ],
});
void E;
