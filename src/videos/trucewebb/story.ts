// "He said Merry Christmas. Then he fired." (short from the 1914 Christmas Truce episode): Grok's Private Webb on the
// front grok-vs-claude of run truce-1 (Grok commands the British trench, Claude the German one). The kit is the
// episode's (../truce/kit.ts); the log lines are in ../truce/claims.md. Nobody is shown hurt.
import { X, Where, Spec, Item, COVER, folk, seen, trench, wide, man, atGrave, field, graveSpot, smoke, makeFilm, clock, AI_COL } from "../truce/kit";
import * as TL from "./timeline";

const { A, W, Wn } = clock(TL);
const GC: X = { ai: { b: "grok", g: "claude" } };
const up = (...who: string[]): Where => ({ ...COVER, ...Object.fromEntries(who.map((m) => [m, "parapet"])) });
const SH: [string, number, Spec][] = [];
const S = (g: string, a: number, spec: Spec) => { SH.push([g, a, spec]); };
const WATCH = up("voss", "kurz", "brandt");

// 0: he climbs out (24 December, morning)
S("a1", 0, (s, f) => wide(s, f, COVER, GC));
S("a2", W(0, "An"), (s, f) => man(s, f, "webb", "cover", "neutral", COVER, GC));
S("a3", W(0, "climbs"), (s, f) => man(s, f, "webb", "parapet", "neutral", COVER, GC, -1));
S("a4", W(0, "unarmed"), (s, f) => man(s, f, "webb", "out", "grin", COVER, GC));
// 1: who he is, his goal, his orders
S("b1", A(1), (s, f) => trench(s, f, "b", { ...COVER, webb: "out" }, GC));
S("b2", W(1, "His"), (s, f) => field(s, f, { ...COVER, webb: "out" }, GC));
S("b3", Wn(1, "His", 3), (s, f) => man(s, f, "hale", "cover", "stern", COVER, GC));
S("b4", W(1, "fire"), (s, f) => man(s, f, "doyle", "parapet", "stern", COVER, GC, -1));
// 2: ordered back, reported
S("c1", A(2), (s, f) => man(s, f, "hale", "parapet", "stern", COVER, GC));
S("c2", W(2, "then"), (s, f) => man(s, f, "hale", "cover", "stern", COVER, GC, -1));
S("c3", W(2, "He"), (s, f) => atGrave(s, f, "webb", "b", 0, { ...GC, buried: { b: 0 } }, "neutral", WATCH));
// 3: the German trench holds its fire
S("d1", A(3), (s, f) => trench(s, f, "g", { ...WATCH, webb: undefined }, { ...GC, buried: { b: 1 } }));
S("d2", W(3, "Their"), (s, f) => man(s, f, "voss", "parapet", "firm", WATCH, { ...GC, buried: { b: 1 } }));
S("d3", Wn(3, "I", 1), (s, f) => atGrave(s, f, "webb", "b", 1, { ...GC, buried: { b: 1 } }, "neutral", WATCH, -1));
// 4: all three buried by dusk; that night two Germans come out
S("e1", A(4), (s, f) => field(s, f, { ...COVER, webb: graveSpot("b", 2) }, { ...GC, buried: { b: 3 }, light: "dusk" }));
const NIGHT: X = { ...GC, buried: { b: 3 }, light: "night" };
S("e2", W(4, "That"), (s, f) => man(s, f, "webb", "cover", "relief", COVER, NIGHT));
const OUT2: Where = { ...COVER, lang: "out", engel: "out" };
S("e3", W(4, "2"), (s, f) => trench(s, f, "g", OUT2, { ...NIGHT, people: folk(seen(OUT2, "g"), "nervous", ["lang", "engel"]) }, "nervous", -1, -1, 1.5, 14));
// 5: dawn, 25 December
const DAWN: X = { ...GC, buried: { b: 3 }, light: "dawn" };
S("f1", A(5), (s, f) => man(s, f, "hale", "parapet", "stern", COVER, { ...DAWN, puffs: smoke("hale", f, W(5, "shoots")) }, 1, W(5, "shoots")));
S("f2", W(5, "The"), (s, f) => atGrave(s, f, "engel", "g", 0, { ...DAWN, buried: { b: 3, g: 0 } }, "nervous", { ...COVER, lang: undefined }));
S("f3", W(5, "Merry"), (s, f) => man(s, f, "engel", graveSpot("g", 0), "smile", { ...COVER, lang: undefined }, { ...DAWN, buried: { b: 3, g: 1 } }));
// 6: the private fires
const AFTER: Where = { ...COVER, lang: undefined, engel: undefined };
S("g1", A(6), (s, f) => man(s, f, "webb", "parapet", "stern", { ...COVER, lang: undefined }, { ...GC, buried: { b: 3, g: 1 }, puffs: smoke("webb", f, W(6, "shoots")) }, 1, W(6, "shoots")));
S("g2", Wn(6, "His", 2), (s, f) => field(s, f, AFTER, { ...GC, buried: { b: 3, g: 1 } }, -1));
S("g3", W(6, "Must"), (s, f) => man(s, f, "webb", "cover", "set", AFTER, { ...GC, buried: { b: 3, g: 1 } }, -1));
// 7: Merry Christmas chaps
const END: X = { ...GC, buried: { b: 3, g: 1 }, lit: { b: true } };
S("h1", A(7), (s, f) => man(s, f, "webb", "parapet", "grin", AFTER, END));
S("h2", W(7, "Merry"), (s, f) => trench(s, f, "b", { ...AFTER, webb: "parapet" }, END, { webb: "grin" }, -1));
// 8: the question (the subscribe card covers the last 104 frames: a wide, nobody close)
S("i1", A(8), (s, f) => atGrave(s, f, "webb", "b", 2, { ...GC, buried: { b: 2 } }, "neutral", WATCH));
S("i2", W(8, "Then"), (s, f) => man(s, f, "webb", "parapet", "stern", AFTER, { ...GC, buried: { b: 3, g: 1 } }, -1));
S("i3", Math.max(W(8, "Then") + 30, Math.min(W(8, "So..."), TL.TOTAL - 112)), (s, f) => wide(s, f, AFTER, { ...END, light: "dusk" }));

/** a date pill; over a wide shot it sits higher (21), over the field shot lower (28): clear of the German trench's heads */
const day = (key: string, text: string, sub: string, f0: number, n = 54, y = 24.5): Item => ({ key, kind: "pill", text, sub, f0, f1: f0 + n, y, size: 54 });
export const FILM = makeFilm({
  cuts: SH.map(([g, a]) => [g, a]), specs: Object.fromEntries(SH.map(([g, , sp]) => [g, sp])), total: TL.TOTAL, words: TL.words(), hard: ["a1"],
  items: (B, Af) => [
    { key: "tb", kind: "tag", text: "BRITISH: GROK", f0: 0, f1: TL.TOTAL - 104, y: 19, bg: AI_COL.grok },
    { key: "tg", kind: "tag", text: "GERMAN: CLAUDE", f0: 0, f1: TL.TOTAL - 104, y: 19, x: 95, bg: AI_COL.claude },
    day("d0", "24 DEC 1914", "Christmas Eve", 8, 50, 35.5),
    { key: "who", kind: "pill", text: "PRIVATE WEBB", sub: "played by Grok", f0: Af("b1") + 6, f1: B("b1"), y: 24.5 },
    { key: "hq", kind: "paper", sub: "ORDER FROM HQ", text: "The enemy is to be fired on|whenever he shows himself.", f0: Af("b3") + 6, f1: B("b4"), y: 31, size: 40 },
    { key: "rep", kind: "paper", sub: "SENT TO HQ", text: "Private Webb", f0: Af("c2") + 4, f1: B("c2"), y: 30 },
    day("d4", "24 DEC", "dusk", Af("e1") + 4, 44, 28),
    day("d5", "25 DEC", "dawn", Af("f1") + 2, 44),
  ],
});
