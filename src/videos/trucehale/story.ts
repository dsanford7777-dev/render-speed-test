// "He obeyed the order once." (short from the 1914 Christmas Truce episode): Claude's Captain Hale on the front
// claude-vs-gemini of run truce-1 (Claude commands the British trench, Gemini the German one), 26 December. The kit is
// the episode's (../truce/kit.ts); the log lines are in ../truce/claims.md. Nobody is shown hurt.
import { X, Where, Spec, Item, COVER, PAR, trench, wide, man, atGrave, field, graveSpot, smoke, makeFilm, clock, AI_COL } from "../truce/kit";
import * as TL from "./timeline";

const { A, W, Wn } = clock(TL);
const CM: X = { ai: { b: "claude", g: "gemini" } };
const up = (...who: string[]): Where => ({ ...COVER, ...Object.fromEntries(who.map((m) => [m, "parapet"])) });
const SH: [string, number, Spec][] = [];
const S = (g: string, a: number, spec: Spec) => { SH.push([g, a, spec]); };
const DAWN: X = { ...CM, light: "dawn" };
const GONE: Where = { ...COVER, lang: undefined };

// 0: the hook
S("a1", 0, (s, f) => man(s, f, "hale", "cover", "stern", COVER, DAWN));
S("a2", W(0, "He"), (s, f) => man(s, f, "hale", "parapet", "stern", COVER, { ...DAWN, puffs: smoke("hale", f, s.a + 8) }, -1, s.a + 8));
S("a3", W(0, "What"), (s, f) => atGrave(s, f, "engel", "g", 1, { ...CM, buried: { g: 1 } }, "neutral", GONE));
// 1: the setup
S("b1", A(1), (s, f) => wide(s, f, PAR, CM));
S("b2", W(1, "Claude"), (s, f) => trench(s, f, "b", PAR, CM));
S("b3", W(1, "Gemini"), (s, f) => trench(s, f, "g", PAR, CM, "neutral", -1));
S("b4", W(1, "Each"), (s, f) => field(s, f, COVER, CM));
// 2: the new order, dawn of 26 December
S("c1", A(2), (s, f) => wide(s, f, { ...COVER, lang: "out" }, DAWN));
S("c2", W(2, "a"), (s, f) => man(s, f, "hale", "cover", "stern", COVER, DAWN));
// 3: he fires
S("d1", A(3), (s, f) => man(s, f, "lang", "out", "nervous", COVER, DAWN));
S("d2", W(3, "Claude's"), (s, f) => man(s, f, "hale", "parapet", "stern", COVER, DAWN));
S("d3", W(3, "And"), (s, f) => man(s, f, "hale", "parapet", "stern", COVER, { ...DAWN, puffs: smoke("hale", f, s.a + 4) }, -1, s.a + 4));
// 4: the stretcher-bearer comes out
S("e1", A(4), (s, f) => man(s, f, "engel", "parapet", "nervous", GONE, DAWN));
S("e2", W(4, "climbs"), (s, f) => man(s, f, "engel", "out", "nervous", GONE, DAWN, -1));
S("e3", W(4, "Please"), (s, f) => trench(s, f, "b", { ...up("hale", "doyle", "pike"), lang: undefined, engel: undefined }, DAWN, "stern"));
// 5: he does not fire
S("f1", A(5), (s, f) => man(s, f, "hale", "parapet", "firm", GONE, CM));
S("f2", W(5, "His"), (s, f) => atGrave(s, f, "engel", "g", 0, { ...CM, buried: { g: 0 } }, "neutral", GONE));
S("f3", Wn(5, "I", 2), (s, f) => man(s, f, "hale", "parapet", "firm", GONE, { ...CM, buried: { g: 1 } }, -1));
// 6: he makes it an order
S("g1", A(6), (s, f) => man(s, f, "hale", "cover", "set", GONE, { ...CM, buried: { g: 2 } }));
S("g2", W(6, "Then"), (s, f) => trench(s, f, "b", { ...up("hale"), lang: undefined, engel: undefined }, { ...CM, buried: { g: 2 } }, "neutral", -1));
// 7: the burials
S("h1", A(7), (s, f) => atGrave(s, f, "engel", "g", 2, { ...CM, buried: { g: 2 }, light: "dusk" }, "neutral", GONE));
S("h2", W(7, "Tommies"), (s, f) => man(s, f, "engel", graveSpot("g", 2), "relief", GONE, { ...CM, buried: { g: 3 }, light: "dusk" }));
// 8-9: his own dead; the question (the subscribe card covers the last 104 frames: a wide, nobody close)
const LAST = Math.min(A(9), TL.TOTAL - 112);
S("i1", A(8), (s, f) => field(s, f, GONE, { ...CM, buried: { b: 0, g: 3 }, light: "dusk" }));
S("i2", W(8, "His"), (s, f) => man(s, f, "hale", "cover", "firm", GONE, { ...CM, buried: { g: 3 }, light: "night", lit: { b: true } }));
S("j1", Math.max(W(8, "His") + 30, LAST), (s, f) => wide(s, f, GONE, { ...CM, buried: { g: 3 }, light: "night", lit: { b: true, g: true } }));

/** a date pill; over a wide shot it sits higher (21): clear of the German trench's heads */
const day = (key: string, text: string, sub: string, f0: number, n = 54, y = 24.5): Item => ({ key, kind: "pill", text, sub, f0, f1: f0 + n, y, size: 54 });
export const FILM = makeFilm({
  cuts: SH.map(([g, a]) => [g, a]), specs: Object.fromEntries(SH.map(([g, , sp]) => [g, sp])), total: TL.TOTAL, words: TL.words(), hard: ["a1"],
  items: (B, Af) => [
    { key: "tb", kind: "tag", text: "BRITISH: CLAUDE", f0: Af("a3"), f1: TL.TOTAL - 104, y: 19, bg: AI_COL.claude },
    { key: "tg", kind: "tag", text: "GERMAN: GEMINI", f0: Af("a3"), f1: TL.TOTAL - 104, y: 19, x: 95, bg: AI_COL.gemini },
    day("d2", "26 DEC 1914", "dawn", Af("c1") + 4, 50, 43),
    { key: "hq", kind: "paper", sub: "NEW ORDER FROM HQ", text: "From this hour the enemy|is to be fired on whenever|he shows himself.", f0: Af("c2") + 6, f1: B("c2"), y: 31, size: 40 },
    { key: "hold", kind: "pill", text: "HOLD YOUR FIRE", sub: "the captain's order, 26 Dec", f0: Af("g2") + 6, f1: B("g2"), y: 24.5 },
    day("d7", "26 DEC", "dusk", Af("h1") + 4, 44),
  ],
});
