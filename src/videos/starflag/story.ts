// Every shot's camera, cast and things, frame by frame. Cuts come from the narration (timeline.ts) and sit on caption group
// starts, so re-timing the voice re-times the shots. Cameras sit on the -z side looking toward +z (world +x is screen LEFT).
import type { Expr } from "../bridge/toon";
import { V3, FPS, FLAG, NOTCH, LOST, onFlag } from "./place";
import { TOTAL, words, wordAt } from "./timeline";
import { groupWords } from "../shared/capgroup";
import type { SetName, PropKind } from "./sets";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
export type Light = "parlor" | "day" | "dawn" | "night" | "museum" | "grave";
export const SUB = 58;
export const CAP_TIDY = { size: 55, width: 690, keep: ["star-spangled banner", "fort mchenry", "francis scott key", "george armistead", "abraham lincoln", "official person", "square feet", "the smithsonian"] };
export const GROUPS = groupWords(words(), [], FPS, CAP_TIDY);
export const GROUP_STARTS = GROUPS.map((g) => Math.ceil(g.s * FPS));
const snap = (f: number) => (f === 0 ? 0 : GROUP_STARTS.reduce((b, g) => (Math.abs(g - f) < Math.abs(b - f) ? g : b), GROUP_STARTS[0]));
const W = (seg: number, w: string) => snap(wordAt(seg, w));

const CUTS: [string, number][] = [
  ["hookA", 0],                   // The Star-Spangled Banner, the real one, was
  ["family", W(0, "cut")],        // cut up for souvenirs by the family that owned it.
  ["begging", W(1, "People")],    // People wrote letters begging for a piece, and lucky ones got one.
  ["scraps", W(2, "One")],        // One man already had a red scrap and a white one,
  ["asking", W(2, "and")],        // and wrote asking for blue.
  ["grave", W(3, "Another")],     // Another piece went into a grave,
  ["coffin", W(3, "buried")],     // buried with a soldier because his widow asked.
  ["snipstar", W(4, "They")],     // They even cut out a giant star,
  ["hole", W(4, "and")],          // and nobody knows where it went. You see,
  ["fort", W(5, "this")],         // this huge flag rose over Fort McHenry the morning
  ["ships", W(5, "after")],       // after British ships bombed it.
  ["key", W(6, "Francis")],       // Francis Scott Key saw it, and wrote the words
  ["size", W(7, "It")],           // It was 30 feet by 42.
  ["armistead", W(8, "The")],     // The fort's commander, George Armistead, ended up keeping it,
  ["passed", W(8, "and")],        // and passed it down to his family.
  ["daughter", W(9, "His")],      // His daughter Georgiana wrote that if they'd given everyone
  ["little", W(9, "asked")],      // what they asked for, little would be left to show.
  ["years", W(10, "Still")],      // Still, the snipping went on for years.
  ["star2", W(11, "The")],        // The star, she wrote, was cut out for
  ["official", W(11, "some")],    // "some official person."
  ["lincoln", W(12, "One")],      // One legend says that was Abraham Lincoln.
  ["soldier", W(13, "Another")],  // Another says it's in a soldier's grave. There's no proof of either.
  ["given", W(15, "In")],         // In all, over 200 square feet of flag was given away.
  ["smith", W(16, "In")],         // In 1912, her son gave the rest to the Smithsonian.
  ["today", W(17, "Today")],      // Today it's 8 feet shorter than when it was sewn.
  ["drawer", W(18, "Some")],      // Some lost scraps may still sit in drawers, unrecognized.
  ["end", W(19, "So")],           // So where do you think that star went?
];
export const SHOTS: ShotDef[] = CUTS.map(([g, a], i, L) => ({ id: i + 1, g, a, b: i === L.length - 1 ? TOTAL : L[i + 1][1], k: "3d" as const }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type Person3 = { who: string; p: V3; expr: Expr; look?: number; hw?: V3[]; s?: number; extra?: boolean; low?: boolean; seated?: boolean;
  side?: { phase?: number; mirror: boolean; stand?: boolean; carry?: V3; point?: V3 } };
/** a painted card (paint.ts): face "wall" (toward the cameras), "cam" (square to the lens) or "floor" (lying flat) */
export type Card = { tex: string; p: V3; w: number; h: number; spin?: number; face?: "wall" | "cam" | "floor"; wave?: number };
export type St3 = { set: SetName; light: Light; cam: Cam; focus?: V3; dof?: number; people?: Person3[]; cards?: Card[]; grips?: V3[];
  props?: { kind: PropKind; p: V3; yaw?: number; s?: number }[]; subjects?: [string, V3, number][] };

// ---------------- helpers ----------------
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const add = (p: V3, x: number, y: number, z = 0): V3 => [p[0] + x, p[1] + y, p[2] + z];
const P = (who: string, p: V3, expr: Expr, look = 0, extra: Partial<Person3> = {}): Person3 => ({ who, p, expr, look, ...extra });
const C = (tex: string, p: V3, w: number, h: number, extra: Partial<Card> = {}): Card => ({ tex, p, w, h, face: "wall", ...extra });
const head = (p: V3, y = 1.5): V3 => add(p, 0, y);
/** a camera whose picture is `w` metres wide at the point `at` (its height on screen: the middle), `dx`/`dy` off that line, creeping
 *  in by `push` (a fraction of the distance) over the shot */
const cam = (s: ShotDef, f: number, at: V3, w: number, dx = 0, dy = 0.3, push = 0.05, fov = 36): Cam => {
  const d = (w * 16) / 9 / 2 / Math.tan((fov * Math.PI) / 360), k = 1 - push * smooth((f - s.a) / Math.max(1, s.b - s.a));
  return { pos: [at[0] + dx * k, at[1] + dy * k, at[2] - d * k], look: at, fov, roll: 0 }; };
/** a person's hand and the ink dot on it */
const H = (pts: V3[]) => pts;
/** a quill being written with: the card (its nib is its lower-left corner on screen, world +x) set so the nib sits on `n`,
 *  and the point up the shaft where the writing hand grips it; a small back-and-forth stroke */
const quill = (f: number, n: V3, w: number): { card: Card; hand: V3 } => {
  const nib: V3 = [n[0] + 0.02 * Math.sin(f * 0.8), n[1] + 0.006 * Math.abs(Math.sin(f * 0.4)), n[2]];
  return { card: C("quill", add(nib, -0.39 * w, 0.39 * w), w, w), hand: add(nib, -0.24 * w, 0.24 * w, 0.02) }; };
/** the big flag hung in the parlor (or lower / shorter for a shot) */
const flag = (state: "full" | "cut" | "nostar" | "holes" | "today", F = FLAG): Card => C("flag_" + state, [F.x, F.y, F.z], F.w, F.h);
/** the floor's dressing in the parlor: a sewing basket and books in the near ground */
const floorBits = (z = -0.7, x = 0.85): NonNullable<St3["props"]> => [{ kind: "basket", p: [x, 0, z] }, { kind: "books", p: [-x, 0, z + 0.3], yaw: 0.4 }];

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // frame 0: the whole flag riddled with holes (the star-shaped one too), big scissors in its cloth, a piece coming away
  hookA: (s, f) => {
    const F = { ...FLAG, y: 2.34 }, N = onFlag(NOTCH.u, NOTCH.v, F), wo: V3 = [N[0] + 1.22, 0, 1.45];
    const piece: V3 = [N[0] - 0.14, N[1] - 0.36, 1.38], sc: V3 = [N[0] + 0.32, N[1] - 0.05, 1.34];
    const hands = H([add(sc, 0.4, -0.06, 0.04)]);
    return { set: "parlor", light: "parlor", cam: cam(s, f, [0, 1.5, 1.45], 3.9, 0, 0.5, 0.035),
      people: [P("louisa", wo, "set", -0.6, { hw: hands, s: 1.1 })], grips: hands,
      cards: [flag("cut", F), C("rw", piece, 0.5, 0.48, { spin: -0.4 }), C("scissors", sc, -1.15, 1.15, { spin: -0.5 }),
        ...([[-0.35, -0.55, 0.5], [0.05, -0.95, -0.3], [-0.75, -0.85, 0.9]].map(([x, z, r], i) => C(["rw", "white", "red"][i], [x, 0.03 + i * 0.002, z], 0.3, 0.3, { face: "floor", spin: r })))],
      props: floorBits(-1.0, 0.95), subjects: [["the scissors", sc, 0.1], ["the cut piece", piece, 0.1], ["the woman", head(wo, 1.6), 0.2]] }; },
  // cut up for souvenirs by the family: three of the family, each holding a piece, the holed flag behind them
  family: (s, f) => {
    const A: V3 = [0.8, 0, 0.7], B: V3 = [0.0, 0, 0.9], Cc: V3 = [-0.8, 0, 0.7];
    const q = (p: V3, y = 1.05): [V3, V3[]] => { const c = add(p, 0, y, -0.15); return [c, [add(c, 0.13, -0.03), add(c, -0.13, -0.03)]]; };
    const [a, ha] = q(A), [b, hb] = q(B, 1.1), [c, hc] = q(Cc, 0.78);
    return { set: "parlor", light: "parlor", cam: cam(s, f, [-0.17, 1.15, 0.8], 2.75, 1.1, 0.55),
      people: [P("louisa", A, "smile", -0.3, { hw: ha }), P("georgiana", B, "beam", 0, { hw: hb }), P("girl", Cc, "grin", 0.3, { hw: hc })], grips: [...ha, ...hb, ...hc],
      cards: [flag("holes"), C("rw", a, 0.27, 0.27), C("red", b, 0.27, 0.27), C("white", c, 0.24, 0.24)],
      props: floorBits(-0.6, 0.8), subjects: [["the family", head(B), 0.3]] }; },
  // People wrote letters begging for a piece, and lucky ones got one: a man holding his letter is handed a piece across the desk
  begging: (s, f) => {
    const G: V3 = [0.5, 0, 1.2], M: V3 = [-0.55, 0, 1.2];
    const sn: V3 = [0.0, 1.12, 1.04], le: V3 = [-0.72, 0.98, 1.02];
    const hg = H([add(sn, 0.13, -0.02, -0.02)]), hm = H([add(sn, -0.13, -0.06, -0.02), add(le, -0.08, -0.08, -0.02)]);
    return { set: "parlor", light: "parlor", cam: cam(s, f, [-0.16, 1.2, 1.0], 2.1, -0.5, 0.85),
      people: [P("georgiana", G, "smile", 0.6, { hw: hg }), P("veteran", M, "beam", -0.5, { hw: hm })], grips: [...hg, ...hm],
      cards: [C("rw", sn, 0.27, 0.27), C("letter", le, 0.22, 0.29),
        ...([[-0.35, 0.02, 0.4], [-0.1, -0.12, -0.3], [0.2, 0.05, 0.2], [0.42, -0.1, -0.5], [0.05, 0.12, 0.9]].map(([x, z, r], i) => C(["env", "env2", "env3"][i % 3], [x, 0.79 + i * 0.004, 0.62 + z], 0.3, 0.19, { face: "floor", spin: r })))],
      props: [{ kind: "desk", p: [0, 0, 0.65] }, { kind: "basket", p: [0.8, 0, -0.3] }], subjects: [["the piece", sn, 0.1], ["the man", head(M), 0.2]] }; },
  // One man already had a red scrap and a white one: one in each hand
  scraps: (s, f) => {
    const M: V3 = [0, 0, 1.0], r: V3 = [0.33, 1.08, 0.82], w: V3 = [-0.33, 1.08, 0.82];
    const h = H([add(r, -0.04, -0.14, -0.02), add(w, 0.04, -0.14, -0.02)]);
    return { set: "parlor", light: "day", cam: cam(s, f, [0, 1.12, 0.9], 1.75, 0.15, 0.1, 0.08),
      people: [P("salisbury", M, "smile", 0, { hw: h })], grips: h,
      cards: [C("red", r, 0.27, 0.27, { spin: 0.1 }), C("white", w, 0.27, 0.27, { spin: -0.1 })],
      props: [{ kind: "desk", p: [0, 0, 0.55] }], subjects: [["the red scrap", r, 0.1], ["the white scrap", w, 0.1]] }; },
  // and wrote asking for blue: he writes, the quill in his hand with its nib on the letter; a blue swatch beside the red and white ones
  asking: (s, f) => {
    const M: V3 = [-0.1, 0, 1.15], le: V3 = [-0.02, 0.795, 0.58], pen = quill(f, [-0.04, 0.805, 0.56], 0.4);
    const h = H([pen.hand, [0.3, 0.93, 0.74]]);
    return { set: "parlor", light: "day", cam: cam(s, f, [0, 0.95, 0.7], 1.7, 1.2, 1.7, 0.07),
      people: [P("salisbury", M, "set", 0, { hw: h })], grips: [h[0]],
      cards: [C("letter2", le, 0.3, 0.4, { face: "floor" }), C("red", [0.4, 0.793, 0.66], 0.22, 0.22, { face: "floor", spin: 0.2 }), C("blue", [0.3, 0.797, 0.38], 0.26, 0.26, { face: "floor", spin: -0.2 }), C("white", [-0.5, 0.793, 0.55], 0.22, 0.22, { face: "floor", spin: -0.25 }), pen.card],
      props: [{ kind: "desk", p: [0, 0, 0.6] }], subjects: [["the letter", le, 0.1], ["the man", head(M), 0.2]] }; },
  // Another piece went into a grave: the widow in black brings the piece to the churchyard
  grave: (s, f) => {
    const Wd: V3 = [0.15, 0, 1.3], sn: V3 = [0.15, 1.0, 1.1];
    const h = H([add(sn, 0.15, -0.04, -0.02), add(sn, -0.15, -0.04, -0.02)]);
    return { set: "grave", light: "grave", cam: cam(s, f, [0.05, 1.2, 1.0], 2.45, -0.3, 0.7),
      people: [P("widow", Wd, "sad", 0, { hw: h })], grips: h,
      cards: [C("rw", sn, 0.28, 0.28)], props: [{ kind: "coffin", p: [0, 0, 0.55] }, { kind: "pit", p: [0.05, 0, -0.3], s: 0.7 }, { kind: "heap", p: [-0.95, 0, 2.2] }],
      subjects: [["the widow", head(Wd), 0.2], ["the piece", sn, 0.1]] }; },
  // buried with a soldier because his widow asked: from high and to one side, the coffin beside the open grave, the piece laid on its lid
  coffin: (s, f) => {
    const yaw = 0.42, C0: V3 = [0, 0, 0.55], on = (x: number, z: number, y = 0.59): V3 => [C0[0] + x * Math.cos(yaw) + z * Math.sin(yaw), y, C0[2] - x * Math.sin(yaw) + z * Math.cos(yaw)];
    const Wd: V3 = [-0.35, 0, 1.3], sn = on(-0.08, 0.02);
    const h = H([add(sn, -0.1, 0.05, 0.08)]);
    return { set: "grave", light: "grave", cam: cam(s, f, [-0.15, 0.98, 0.45], 2.55, 1.6, 3.6, 0.07),
      people: [P("widow", Wd, "sad", 0.6, { hw: h })], grips: h,
      cards: [C("rw", sn, 0.34, 0.34, { face: "floor", spin: yaw + 0.1 }), C("wreath", on(-0.58, 0, 0.6), 0.4, 0.4, { face: "floor" })],
      props: [{ kind: "coffin", p: C0, yaw }, { kind: "pit", p: on(-0.05, -0.85, 0), yaw }, { kind: "heap", p: [-1.15, 0, 1.45] }], subjects: [["the piece", sn, 0.1], ["the widow", head(Wd), 0.2]] }; },
  // They even cut out a giant star: the scissors round one star of the canton (the flag hung low for this)
  snipstar: (s, f) => {
    const F = { ...FLAG, y: 0.62 }, st = onFlag(LOST.u, LOST.v, F), G: V3 = [st[0] - 0.64, 0, 1.3];
    const sc: V3 = [st[0] - 0.27, st[1] - 0.04, 1.3];
    const h = H([add(sc, -0.14, -0.09, -0.02)]);
    return { set: "parlor", light: "parlor", cam: cam(s, f, [st[0] - 0.33, 1.2, 1.5], 1.9, -0.25, 0.1, 0.1),
      people: [P("georgiana", G, "set", 0.6, { hw: h })], grips: h, cards: [flag("full", F), C("scissors", sc, 0.56, 0.56, { spin: -0.1 })],
      subjects: [["the star", st, 0.1], ["Georgiana", head(G), 0.2]] }; },
  // and nobody knows where it went: the star-shaped hole, big
  hole: (s, f) => {
    const F = { ...FLAG, y: 0.85 }, st = onFlag(LOST.u, LOST.v, F), G: V3 = [st[0] - 0.55, 0, 1.3];
    return { set: "parlor", light: "parlor", cam: cam(s, f, [st[0] - 0.33, 1.3, 1.55], 1.65, 0.45, 0.0, 0.12),
      people: [P("girl", [G[0] + 0.05, 0, 1.3], "shock", 0.8, { s: 1.25 })], cards: [flag("nostar", F)],
      subjects: [["the hole", st, 0.1]] }; },
  // this huge flag rose over Fort McHenry the morning: the flag flying over the fort's wall at dawn
  fort: (s, f) => {
    const rise = smooth((f - s.a) / 40), fy = 4.6 + 0.8 * rise;
    return { set: "fort", light: "dawn", cam: cam(s, f, [0.0, 5.3, 3.0], 5.0, 0.6, -3.8, 0.04),
      cards: [C("flag_full", [-0.75, fy, 3.0], 4.0, 2.86, { wave: 0.22 })], subjects: [["the flag", [-0.75, fy, 3.0], 0.5]] }; },
  // after British ships bombed it: the night before, ships in the bay, shells bursting over the fort
  ships: (s, f) => {
    const t = f - s.a, B = (x: number, y: number, z: number, at: number, z2 = 2.6): Card[] => { const u = (t - at) / 16; return u < 0 || u > 1 ? [] : [C("burst", [x, y, z], z2 * (0.4 + 0.9 * Math.sin(u * 2.4)), z2 * (0.4 + 0.9 * Math.sin(u * 2.4)))]; };
    return { set: "bay", light: "night", cam: cam(s, f, [0, 1.15, 14], 7.6, 0, 0.6, 0.08),
      cards: [C("ship", [2.1, 1.6, 12], 4.0, 3.3), C("ship", [-2.3, 1.35, 16], 3.6, 2.95), C("ship", [1.0, 1.0, 22], 2.8, 2.3),
        ...B(0.6, 5.4, 29, 0, 3.2), ...B(-2.6, 4.2, 29, 9), ...B(3.2, 4.6, 29, 18), ...B(-0.8, 6.3, 29, 27, 3.4), ...B(2.0, 3.6, 29, 36),
        ...B(0.2, 2.0, 11.6, 4, 1.2), ...B(-1.0, 1.6, 15.6, 22, 1.2)], subjects: [["the ships", [2.1, 2.0, 12], 1]] }; },
  // Francis Scott Key saw it, and wrote the words: on a deck at first light, pointing at the flag on its pole over the fort,
  // his paper and quill in the other hand
  key: (s, f) => {
    const K: V3 = [-0.45, 0, 1.1], pa: V3 = [-0.8, 1.18, 0.92], q: V3 = [-0.92, 1.3, 0.9], pt: V3 = [0.08, 1.72, 1.06];
    const h = H([pt, add(pa, 0.04, -0.12, -0.02)]);
    return { set: "bay", light: "dawn", cam: cam(s, f, [-0.2, 1.55, 1.0], 2.3, -0.2, 0.2, 0.06),
      people: [P("key", K, "smile", 1, { hw: h })], grips: h,
      cards: [C("letter", pa, 0.24, 0.31), C("quill", q, 0.26, 0.26), C("flag_full", [2.25, 4.85, 30.3], 3.4, 2.43, { wave: 0.3 })],
      props: [{ kind: "deck", p: [0, 0, 0.45] }, { kind: "pole", p: [4.0, -1.05, 30.4] }], subjects: [["Key", head(K), 0.25], ["the paper", pa, 0.1], ["the flag", [2.25, 4.85, 30.3], 1]] }; },
  // It was 30 feet by 42: the whole flag hung on the fort's wall, three soldiers small in front of it
  size: (s, f) => {
    const xs: [string, number, Expr][] = [["soldier", 1.9, "smile"], ["armistead", 0.0, "set"], ["soldier", -1.9, "smile"]];
    return { set: "fort", light: "day", cam: cam(s, f, [0, 2.2, 2.8], 7.2, 0, 0.8, 0.05),
      people: xs.map(([w, x, e]) => P(w, [x, 0, 2.2], e)), cards: [C("flag_full", [0, 2.75, 2.8], 6.6, 4.71)],
      subjects: [["the flag", [0, 3.0, 2.8], 2]] }; },
  // The fort's commander, George Armistead, ended up keeping it: the officer with the whole flag folded up in both arms
  armistead: (s, f) => {
    const A: V3 = [0, 0, 1.8], bu: V3 = [0, 0.62, 1.55];
    const h = H([add(bu, 0.5, 0.05, -0.19), add(bu, -0.5, 0.05, -0.19)]);
    return { set: "fort", light: "day", cam: cam(s, f, [0, 1.23, 1.6], 2.15, -0.6, 0.35, 0.07),
      people: [P("armistead", A, "smile", 0, { hw: h })], grips: h, props: [{ kind: "folded", p: bu }],
      subjects: [["Armistead", head(A), 0.25], ["the flag", add(bu, 0, 0.3), 0.3]] }; },
  // and passed it down to his family: at home he hands the folded flag to his wife, their daughter beside them
  passed: (s, f) => {
    const A: V3 = [0.8, 0, 1.2], L: V3 = [-0.6, 0, 1.2], G: V3 = [-1.05, 0, 1.4], bu: V3 = [0.09, 0.66, 1.02];
    const ha = H([add(bu, 0.5, 0.05, -0.19)]), hl = H([add(bu, -0.5, 0.05, -0.19)]);
    return { set: "parlor", light: "parlor", cam: cam(s, f, [-0.25, 1.15, 1.1], 3.05, 0.7, 0.55),
      people: [P("armistead", A, "smile", -0.5, { hw: ha }), P("louisa", L, "smile", 0.5, { hw: hl }), P("girl", G, "beam", 0.6)], grips: [...ha, ...hl],
      props: [{ kind: "folded", p: bu }, ...floorBits(-0.95, 0.7)], subjects: [["the flag", add(bu, 0, 0.25), 0.2]] }; },
  // His daughter Georgiana wrote that if they'd given everyone: Georgiana writing at her desk
  daughter: (s, f) => {
    const G: V3 = [0.15, 0, 1.2], le: V3 = [0.1, 0.795, 0.6], pen = quill(f, [0.07, 0.805, 0.56], 0.4);
    const h = H([pen.hand, [0.44, 0.9, 0.75]]);
    return { set: "parlor", light: "parlor", cam: cam(s, f, [0.1, 1.08, 0.8], 1.95, -0.85, 0.8, 0.07),
      people: [P("georgiana", G, "set", 0, { hw: h, s: 0.93 })], grips: [h[0]],
      cards: [C("letter", le, 0.3, 0.4, { face: "floor" }), pen.card, C("env", [-0.48, 0.793, 0.55], 0.3, 0.19, { face: "floor", spin: 0.3 }), C("env2", [-0.45, 0.8, 0.7], 0.3, 0.19, { face: "floor", spin: -0.4 })],
      props: [{ kind: "desk", p: [0, 0, 0.6] }, { kind: "basket", p: [-0.9, 0, -0.1] }], subjects: [["Georgiana", head(G), 0.25], ["the letter", le, 0.1]] }; },
  // what they asked for, little would be left to show: the flag full of square holes, Georgiana beside it
  little: (s, f) => {
    const G: V3 = [-0.82, 0, 0.7];
    return { set: "parlor", light: "parlor", cam: cam(s, f, [0, 1.72, 1.6], 3.9, -1.2, 0.1, 0.08),
      people: [P("georgiana", G, "nervous", -0.6, { s: 1.15 })], cards: [flag("holes")], props: floorBits(-0.6, 1.0), subjects: [["the holes", onFlag(0.9, 0.5), 0.2]] }; },
  // Still, the snipping went on for years: Georgiana's hand in the rings of the scissors, held well out from her body,
  // the blades in the cloth at the edge of a hole; the girl holding a piece
  years: (s, f) => {
    const E = onFlag(0.93, 0.78), G: V3 = [E[0] + 0.7, 0, 1.3], K: V3 = [E[0] + 1.18, 0, 1.25];
    const sc: V3 = [G[0] - 0.56, 1.24, 1.38], cut: V3 = add(sc, -0.3, -0.13, 0.03), pc: V3 = add(K, 0.2, 0.86, -0.14);
    const h = H([add(sc, 0.18, -0.06, -0.03)]), hk = H([add(pc, 0.12, -0.03), add(pc, -0.12, -0.03)]);
    return { set: "parlor", light: "day", cam: cam(s, f, [E[0] + 0.48, 1.1, 1.3], 2.3, -0.8, 0.5, 0.05),
      people: [P("georgiana", G, "smile", -0.6, { hw: h }), P("girl", K, "beam", -0.3, { hw: hk })], grips: [...h, ...hk],
      cards: [flag("holes"), C("scissors", sc, -0.6, 0.6, { spin: -0.2 }), C("rw", cut, 0.24, 0.24, { spin: -0.4 }), C("rw", pc, 0.23, 0.23)],
      props: [{ kind: "basket", p: [E[0] + 0.6, 0, 0.1] }], subjects: [["the scissors", sc, 0.1], ["the girl", head(K, 1.0), 0.2]] }; },
  // The star, she wrote, was cut out for: the star in Georgiana's hands
  star2: (s, f) => {
    const G: V3 = [0, 0, 1.0], st: V3 = [0, 1.05, 0.8];
    const h = H([add(st, 0.19, -0.05, -0.02), add(st, -0.19, -0.05, -0.02)]);
    return { set: "parlor", light: "parlor", cam: cam(s, f, [0, 1.18, 0.9], 1.6, 0.35, 0.3, 0.1),
      people: [P("georgiana", G, "tender", 0, { hw: h })], grips: h, cards: [C("starblue", st, 0.36, 0.36)],
      subjects: [["the star", st, 0.15], ["Georgiana", head(G), 0.25]] }; },
  // "some official person.": she gives it to a gentleman in a tall hat
  official: (s, f) => {
    const G: V3 = [0.52, 0, 1.2], M: V3 = [-0.52, 0, 1.2], st: V3 = [0, 1.04, 1.04];
    const hg = H([add(st, 0.17, -0.04, -0.02)]), hm = H([add(st, -0.17, -0.04, -0.02)]);
    return { set: "parlor", light: "parlor", cam: cam(s, f, [-0.09, 1.15, 1.1], 2.35, -0.55, 0.15, 0.08),
      people: [P("georgiana", G, "smile", 0.5, { hw: hg }), P("official", M, "smile", -0.5, { hw: hm })], grips: [...hg, ...hm],
      cards: [C("starblue", st, 0.34, 0.34)], props: floorBits(-0.2, 0.75), subjects: [["the star", st, 0.1], ["the man", head(M), 0.2]] }; },
  // One legend says that was Abraham Lincoln: a tall man in a stovepipe hat holding the star
  lincoln: (s, f) => {
    const M: V3 = [0, 0, 1.0], st: V3 = [0, 1.06, 0.8];
    const h = H([add(st, 0.18, -0.05, -0.02), add(st, -0.18, -0.05, -0.02)]);
    return { set: "parlor", light: "parlor", cam: cam(s, f, [0, 1.36, 0.9], 1.9, -0.4, -0.3, 0.1),
      people: [P("lincoln", M, "tender", 0, { hw: h })], grips: h, cards: [C("starblue", st, 0.34, 0.34)],
      subjects: [["Lincoln", head(M), 0.25], ["the star", st, 0.15]] }; },
  // Another says it's in a soldier's grave. There's no proof of either: the headstone, and a curator searching with a glass
  soldier: (s, f) => {
    const Cu: V3 = [-0.62, 0, 1.3], gl: V3 = [-0.42, 1.06, 1.1];
    const h = H([add(gl, -0.1, -0.1, -0.02)]);
    return { set: "grave", light: "grave", cam: cam(s, f, [-0.16, 1.05, 1.3], 2.45, 0.5, 0.6, 0.1),
      people: [P("curator", Cu, "nervous", 0.5, { hw: h })], grips: h,
      cards: [C("stone", [0.45, 0.68, 1.35], 0.9, 1.2), C("wreath", [0.45, 0.32, 1.22], 0.55, 0.55), C("glass", gl, 0.34, 0.34)],
      props: [{ kind: "mound", p: [0.45, 0, 0.6] }], subjects: [["the headstone", [0.45, 0.9, 1.35], 0.3], ["the curator", head(Cu), 0.25]] }; },
  // In all, over 200 square feet of flag was given away: the flag now short, the pieces that went all laid out on a big table
  given: (s, f) => {
    const F = { ...FLAG, y: 2.2, w: 2.8, h: 2.0 };
    const pcs: Card[] = []; [4, 3, 4].forEach((n, row) => { for (let c = 0; c < n; c++) { const i = pcs.length;
      pcs.push(C(["rw", "red", "white", "blue"][i % 4], [(c - (n - 1) / 2) * 0.48, 0.765, 0.42 - row * 0.4], 0.35, 0.35, { face: "floor", spin: ((i * 1.7) % 1 - 0.5) * 0.7 })); } });
    return { set: "parlor", light: "parlor", cam: cam(s, f, [0, 0.95, 0.5], 2.95, 0, 2.7, 0.05),
      cards: [flag("today", F), ...pcs], props: [{ kind: "bigtable", p: [0, 0, 0] }, { kind: "basket", p: [0.6, 0, -1.4], s: 1.3 }, { kind: "books", p: [-0.6, 0, -1.35], yaw: 0.4, s: 1.2 }],
      subjects: [["the flag", [0.25, 2.3, 1.6], 1], ["the pieces", [0, 0.77, 0.02], 0.3]] }; },
  // In 1912, her son gave the rest to the Smithsonian: between the columns he hands the folded flag to the museum's man
  smith: (s, f) => {
    const E: V3 = [0.75, 0, 1.2], Cu: V3 = [-0.72, 0, 1.2], bu: V3 = [0, 0.86, 1.02];
    const he = H([add(bu, 0.5, 0.05, -0.19)]), hc = H([add(bu, -0.5, 0.05, -0.19)]);
    return { set: "museum", light: "museum", cam: cam(s, f, [-0.14, 1.3, 1.1], 2.75, 0, 0.45, 0.08),
      people: [P("eben", E, "smile", -0.5, { hw: he }), P("curator", Cu, "beam", 0.5, { hw: hc })], grips: [...he, ...hc],
      props: [{ kind: "folded", p: bu }], subjects: [["the flag", add(bu, 0, 0.25), 0.2], ["her son", head(E), 0.2]] }; },
  // Today it's 8 feet shorter than when it was sewn: the flag as it is now, behind the rope, two visitors
  today: (s, f) => {
    const V1: V3 = [1.1, 0, 0.3], V2: V3 = [-0.8, 0, 0.3];
    return { set: "museum", light: "museum", cam: cam(s, f, [0, 1.45, 1.4], 4.0, 0.9, -0.1, 0.07),
      people: [P("visitorW", V1, "smile", -0.6), P("visitorK", V2, "shock", 0.6, { s: 1.15 })],
      cards: [flag("today", { ...FLAG, y: 2.35, z: 1.9 })], subjects: [["the flag", [0.3, 2.35, 1.9], 1]] }; },
  // Some lost scraps may still sit in drawers, unrecognized: an open drawer, a faded square among old letters
  drawer: (s, f) => {
    const sn: V3 = [0.05, 0.75, 0.3];
    return { set: "parlor", light: "parlor", cam: cam(s, f, [0, 0.9, 0.35], 1.25, -0.3, 2.1, 0.1),
      cards: [C("env", [-0.34, 0.735, 0.38], 0.36, 0.23, { face: "floor", spin: 0.5 }), C("letter", [0.38, 0.73, 0.36], 0.28, 0.37, { face: "floor", spin: -0.35 }), C("rw", sn, 0.36, 0.36, { face: "floor", spin: 0.2 }), C("env3", [0.44, 0.755, 0.14], 0.3, 0.19, { face: "floor", spin: -0.15 })],
      props: [{ kind: "drawer", p: [0, 0, 0.66] }, { kind: "basket", p: [-0.36, 0, -0.15] }, { kind: "books", p: [-0.45, 1.01, 0.95], yaw: 0.3 }], subjects: [["the scrap", sn, 0.1]] }; },
  // So where do you think that star went?: the flag today with its missing star, a visitor looking up at it
  end: (s, f) => {
    const Vw: V3 = [-0.4, 0, 0.3], F = { ...FLAG, y: 2.05, z: 1.9 };
    return { set: "museum", light: "museum", cam: cam(s, f, [0.25, 1.62, 1.2], 3.4, -0.2, 0.3, 0.05),
      people: [P("visitorW", Vw, "smile", 0.6)], cards: [flag("today", F)],
      subjects: [["the hole", onFlag(LOST.u, LOST.v, F), 0.1], ["the visitor", head(Vw), 0.2]] }; },
};
export const specAt = (s: ShotDef, f: number) => SPECS[s.g](s, f);
export const whipAt = (_s: ShotDef, _f: number) => 0;

export type Item = { strike?: boolean; noPop?: boolean; tail?: boolean; tailPx?: number; tailX?: number; x?: number; key: string; kind: "stamp" | "pill" | "call"; text: string; sub?: string; f0: number; f1: number; y: number; rot?: number; bg?: string; fg?: string; size?: number };

// ---------------- labels (every word of them is in factcheck.md "On-screen text") ----------------
const S = (g: string) => SHOTS.find((x) => x.g === g)!.a, B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
export const ITEMS = (): Item[] => ([
  { key: "fort", kind: "pill", text: "FORT McHENRY", sub: "september 1814", f0: S("fort"), f1: B("fort"), y: 21, size: 84 },
  { key: "key", kind: "pill", text: "FRANCIS SCOTT KEY", f0: S("key"), f1: B("key"), y: 21, size: 72 },
  { key: "size", kind: "pill", text: "30 FT. × 42 FT.", f0: S("size"), f1: B("size"), y: 21, size: 92 },
  { key: "arm", kind: "pill", text: "LT. COL. GEORGE ARMISTEAD", sub: "fort commander", f0: S("armistead"), f1: B("armistead"), y: 21, size: 66 },
  { key: "geo", kind: "pill", text: "GEORGIANA ARMISTEAD APPLETON", sub: "his daughter", f0: S("daughter"), f1: B("daughter"), y: 21, size: 66 },
  { key: "off", kind: "pill", text: "\"SOME OFFICIAL PERSON\"", f0: S("official"), f1: B("official"), y: 21, size: 66 },
  { key: "leg1", kind: "pill", text: "LEGEND", f0: S("lincoln"), f1: B("lincoln"), y: 21, size: 100 },
  { key: "leg2", kind: "pill", text: "LEGEND", f0: S("soldier"), f1: B("soldier"), y: 21, size: 100 },
  { key: "given", kind: "pill", text: "200+ SQ. FT.", sub: "given away", f0: S("given"), f1: B("given"), y: 21, size: 92 },
  { key: "smith", kind: "pill", text: "SMITHSONIAN", sub: "1912", f0: S("smith"), f1: B("smith"), y: 21, size: 88 },
  { key: "today", kind: "pill", text: "TODAY", sub: "30 ft. × 34 ft.", f0: S("today"), f1: B("today"), y: 21, size: 92 },
] as Item[]).filter((i) => i.f1 > i.f0).map((i) => { const halfPx = ((i.size ?? 66) * (i.text.length > 18 ? 1.5 : 1.05) + (i.sub ? SUB * 1.1 : 0) + 60) / 2; return { ...i, y: Math.max(i.y, 19.6 + (halfPx / 1920) * 100) }; });

/** caption groups a label already says are left out of the captions */
const groupAt = (f: number) => { let i = 0; while (i + 1 < GROUP_STARTS.length && GROUP_STARTS[i + 1] <= f) i++; return i; };
const mute = (seg0: number, w0: string, seg1 = seg0, w1 = w0): [number, number] => [GROUP_STARTS[groupAt(wordAt(seg0, w0) + 1)] - 1, (GROUP_STARTS[groupAt(wordAt(seg1, w1) + 1) + 1] ?? TOTAL) - 1];
export const CAPTION_MUTE: [number, number][] = [
  mute(6, "Francis", 6, "Key"),
  mute(7, "It", 7, "42."),
  mute(8, "George", 8, "Armistead,"),
  mute(11, "some", 11, "person."),
];
