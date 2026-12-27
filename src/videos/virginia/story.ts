// "Yes, Virginia": every shot's camera, cast and props, frame by frame. Cuts come from the narration (timeline.ts) and sit on
// caption group starts, so re-timing the voice re-times the shots. The room is in place.ts; cameras mostly sit on the -z
// side looking toward +z (world +x is screen LEFT).
import type { Expr } from "../bridge/toon";
import { V3, FPS, Rm, groundY, SetKey } from "./place";
import { TOTAL, words, wordAt } from "./timeline";
import { groupWords } from "../shared/capgroup";
import { SHAKE } from "../shared/shake";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
/** the room's dressings: the parlor (1897), The Sun's editorial room, the schoolroom, the family's living room today, the hall, backstage */
export type Light = "parlor" | "news" | "school" | "home" | "hall" | "back";

/** the captions' tidy grouping (shared/capgroup.ts) and the phrases it must never split */
export const CAP_TIDY = { size: 55, width: 690, keep: ["santa claus", "virginia o'hanlon's", "francis church", "the sun", "september 21", "american journalism", "new york city", "antiques roadshow", "show-and-tell", "not for sale"] };
export const GROUPS = groupWords(words(), [], FPS, CAP_TIDY);
export const GROUP_STARTS = GROUPS.map((g) => Math.ceil(g.s * FPS));
const snap = (f: number) => (f === 0 ? 0 : GROUP_STARTS.reduce((b, g) => (Math.abs(g - f) < Math.abs(b - f) ? g : b), GROUP_STARTS[0]));
/** the caption group that starts with these words (its first frame; -1 if none, never throws: Root imports every comp) */
const G = (head: string) => { const h = head.toLowerCase(); const g = GROUPS.find((x) => x.ws.map((w) => w.w.toLowerCase().replace(/[^\w'-]/g, "")).join(" ").startsWith(h)); if (!g) return -1; return Math.ceil(g.s * FPS); };

// every cut on a caption group's start (no shot under 45 frames)
/** a cut at a word (segment index, word), snapped onto the nearest caption-group start */
const W = (seg: number, w: string) => snap(wordAt(seg, w));
const CUTS: [string, number][] = [
  ["hookA", 0],                  // One of the most famous letters about Santa Claus
  ["hookB", W(0, "was")],        // was never sent to Santa.
  ["paper", W(1, "It")],         // It went to a newspaper. You see,
  ["virg", W(2, "in")],          // in 1897, 8-year-old Virginia O'Hanlon's
  ["friends", W(2, "little")],   // little friends said there was no Santa Claus.
  ["papa", W(3, "Her")],         // Her papa said: if you see it in The Sun,
  ["wrote", W(3, "it's")],       // it's so. So she wrote to The Sun,
  ["checked", W(4, "and")],      // and checked the paper day after day.
  ["misplaced", W(5, "Her")],    // Her letter was reportedly misplaced for a while.
  ["church", W(6, "Then")],      // Then the writer Francis Church grumbled at the job...
  ["answer", W(6, "and")],       // and wrote his answer quickly. It ran on September 21,
  ["ran", W(7, "three")],        // three months before Christmas, with no name on it.
  ["said", W(8, "It")],          // It said it was answering "at once and thus prominently"...
  ["column", W(8, "from")],      // from the last column, under a piece about bicycles.
  ["yes", W(9, "Yes")],          // Yes, Virginia, there is a Santa Claus.
  ["asking", W(10, "Readers")],  // Readers kept asking for it, until it became the most
  ["reprint", W(10, "reprinted")],// reprinted editorial in American journalism.
  ["named", W(11, "Church")],    // Church was named only after his death, in 1906.
  ["teacher", W(12, "Virginia")],// Virginia grew up to be a New York City teacher and principal.
  ["back", W(13, "But")],        // But the letter itself? Her family says The Sun sent it back.
  ["scrap", W(15, "It")],        // It ended up glued in a family scrapbook...
  ["show", W(15, "and")],        // and went to school for show-and-tell.
  ["road", W(16, "In")],         // In 1997, the family brought it to Antiques Roadshow.
  ["huddle", W(17, "The")],      // The appraisers huddled backstage...
  ["said2", W(17, "and")],       // and said $20,000 to $30,000.
  ["later", W(18, "Later")],     // Later, up to $50,000. The family
  ["sale", W(18, "has")],        // has said it's not for sale.
  ["end", W(19, "Merry")],       // Merry Christmas. What's the one thing your family would never sell? (the end card)
];
export const SHOTS: ShotDef[] = CUTS.map(([g, a]) => [g, snap(a)] as [string, number]).map(([g, a], i, L) => ({ id: i + 1, g, a, b: i === L.length - 1 ? TOTAL : L[i + 1][1], k: "3d" as const }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type Person3 = { who: string; p: V3; expr: Expr; look?: number; headTilt?: number; facing?: -1 | 0 | 1; wave?: number; low?: boolean; extra?: boolean;
  march?: number; hw?: V3[]; s?: number; tilt?: number; mode?: "stand" | "sit" | "kneel" | "kneel2";
  lean?: number; eyes?: number; seated?: boolean; air?: boolean; noCast?: boolean; onBoard?: boolean; y0?: number;
  /** the way they face (a yaw: 0 = +z); set it for anyone a camera could get behind */
  heading?: number;
  /** in profile: walking (phase) or standing (stand) or seated (sit); mirror = facing -x; carry = hands out to a point */
  side?: { phase: number; mirror: boolean; stride?: number; carry?: V3; carry2?: V3; stand?: boolean; point?: V3; sit?: boolean } };
/** papers: Church's hand-written answer, Virginia's letter, The Sun folded, the editorial page close up, an envelope, the open scrapbook */
export type CardKind = "letter" | "kid" | "news" | "page" | "env" | "envx" | "book";
export type Card = { kind: CardKind; p: V3; spin: number; s: number; flat?: boolean; wall?: boolean };
export type St3 = {
  light: Light;
  /** switch the sun's shadow map off for this picture (no shadow-box wedges, no hard shadow slashes) */
  flatSun?: boolean;
  /** hide the Christmas garland on the back wall (the end shot sees only its baubles at the top edge) */
  noGarland?: boolean;
  /** hide the appraisal hall's table (a close shot that has no use for it) */
  noTable?: boolean;
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number; sun?: V3;
  people?: Person3[]; subjects?: [string, V3, number][];
  cards?: Card[];
  /** hands on a held card: ink dots at these points (the holder's hands end there too) */
  grips?: V3[];
  /** things that must be whole in frame or fully out (name, min corner, max corner) */
  wholes?: [string, V3, V3][];
  fg?: { kind: string; p: V3; yaw?: number; w?: number; s?: number }[];
  likeOk?: string[];
  crop?: string[];
};

// ---------------- helpers ----------------
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const L3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
type Shot = Partial<Cam> & { pos: V3; look: V3 };
const full = (c: Shot): Cam => ({ fov: 46, roll: 0, ...c });
const mix = (a: Cam, b: Cam, k: number): Cam => ({ pos: L3(a.pos, b.pos, k), look: L3(a.look, b.look, k), fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k });
const move = (a: Shot, b: Shot, f: number, f0: number, f1: number, ease: (u: number) => number = smooth): Cam => mix(full(a), full(b), ease((f - f0) / Math.max(1, f1 - f0)));
const u01 = (s: { a: number; b: number }, f: number) => clamp01((f - s.a) / Math.max(1, s.b - s.a));
const P = (who: string, p: V3, expr: Expr, look = 0, extra: Partial<Person3> = {}): Person3 => ({ who, p, expr, look, noCast: true, ...extra });
const add = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z];
const head = (p: V3, y = 1.5): V3 => add(p, 0, y, 0);
const PI = Math.PI;
const camRight = (c: Cam): V3 => { const fx = c.look[0] - c.pos[0], fz = c.look[2] - c.pos[2], l = Math.hypot(fx, fz) || 1; return [-fz / l, 0, fx / l]; };
export const CARD_W: Record<CardKind, number> = { letter: 0.216, kid: 0.216, news: 0.42, page: 0.42, env: 0.24, envx: 0.24, book: 0.6 };
export const CARD_H: Record<CardKind, number> = { letter: 0.279, kid: 0.279, news: 0.56, page: 0.65, env: 0.15, envx: 0.15, book: 0.4 };
/** a paper held with its TOP EDGE at y (the chin), so it never covers the mouth */
const heldT = (c: Cam, p: V3, kind: CardKind, top: number, s = 1) => held(c, p, kind, top - (CARD_H[kind] * s) / 2, s);
/** a paper held up in front of a standing figure at p: centred at y, 0.22 m toward the camera; both hands on its side edges */
const held = (c: Cam, p: V3, kind: CardKind, y = 0.95, s = 1): { card: Card; hw: V3[]; grips: V3[] } => {
  const tx = c.pos[0] - p[0], tz = c.pos[2] - p[2], l = Math.hypot(tx, tz) || 1, cp = add(p, (tx / l) * 0.22, y, (tz / l) * 0.22), r = camRight(c), e = (CARD_W[kind] / 2 - 0.002) * s;
  const L = add(cp, -r[0] * e, -0.04, -r[2] * e), Rr = add(cp, r[0] * e, -0.04, r[2] * e);
  return { card: { kind, p: cp, spin: 0, s }, hw: [L, Rr], grips: [L, Rr] }; };
/** a thing changing hands between two people standing side by side (a and b), at height y: each one's hand on its near edge */
const swap = (c: Cam, a: V3, b: V3, kind: CardKind, y: number, s = 1): { card: Card; a: V3; b: V3 } => {
  const m = L3(a, b, 0.5), tx = c.pos[0] - m[0], tz = c.pos[2] - m[2], l = Math.hypot(tx, tz) || 1, cp = add(m, (tx / l) * 0.22, y, (tz / l) * 0.22), r = camRight(c), e = (CARD_W[kind] * s) / 2;
  const sa = Math.sign((a[0] - m[0]) * r[0] + (a[2] - m[2]) * r[2]) || 1;
  return { card: { kind, p: cp, spin: 0, s }, a: add(cp, r[0] * e * sa, -0.01, r[2] * e * sa), b: add(cp, -r[0] * e * sa, -0.01, -r[2] * e * sa) }; };
/** the camera swings round the point c at distance r from angle a0 to a1 (degrees; 0 = on the -z side looking +z, + = round
 *  toward +x) and from height y0 to y1, always looking at c (lifted by ly) */
const orbit = (s: { a: number; b: number }, f: number, c: V3, r: number, a0: number, a1: number, y0: number, y1: number, fov = 46, ly = 0): Cam => {
  const k = smooth(u01(s, f)), a = ((a0 + (a1 - a0) * k) * PI) / 180;
  return { pos: [c[0] + Math.sin(a) * r, c[1] + y0 + (y1 - y0) * k, c[2] - Math.cos(a) * r], look: add(c, 0, ly, 0), fov, roll: 0 }; };
/** a foreground thing standing on the ground d metres in front of camera c and `side` metres to its right */
const fgAt = (c: Cam, kind: string, d: number, side: number, yaw = 0, w?: number, y0 = 0) => { const fx = c.look[0] - c.pos[0], fz = c.look[2] - c.pos[2], l = Math.hypot(fx, fz) || 1, r = camRight(c);
  return { kind, p: [c.pos[0] + (fx / l) * d + r[0] * side, y0, c.pos[2] + (fz / l) * d + r[2] * side] as V3, yaw: Math.atan2(fx / l, fz / l) + yaw, w }; };
const midOf = (a: number, b: number) => Math.round((a + b) / 2);
const between = (a: V3, b: V3, y: number, c: Cam, toCam = 0.15): V3 => { const m = L3(a, b, 0.5), tx = c.pos[0] - m[0], tz = c.pos[2] - m[2], l = Math.hypot(tx, tz) || 1; return add(m, (tx / l) * toCam, y, (tz / l) * toCam); };
/** a point on the ground of a set (world coordinates in, ground height filled in) */
const gnd = (set: SetKey, p: V3): V3 => [p[0], groundY(set, p[0], p[2]), p[2]];
/** a walk's phase at frame f */
const ph = (f: number, rate = 0.06, o = 0) => (f * rate + o) % 1;



// ---- standard heights: a held paper's middle at chin height on an adult (HOLD), on a child (KHOLD) ----
const HOLD = 1.2, KHOLD = 0.92;
/** the standard framing for a standing adult (or a pair's middle) at p: camera d m in front (-z), `side` m to screen left,
 *  1.5 m up, aimed so the feet land near 87 %; a push of `push` m in */
const std = (s: { a: number; b: number }, f: number, p: V3, side = 0, d = 4, push = 0.35, ly = 1.12): Cam => {
  const a: Shot = { pos: add(p, side, 1.5 - p[1], -d), look: add(p, side * 0.25, ly, 0) };
  const b: Shot = { pos: add(a.pos, 0, 0, push), look: a.look };
  return move(a, b, f, s.a, s.b); };
/** the same for a child: a lower lens and aim */
const stdK = (s: { a: number; b: number }, f: number, p: V3, side = 0, d = 3, push = 0.3): Cam => {
  const a: Shot = { pos: add(p, side, 1.25, -d), look: add(p, side * 0.25, 0.7, 0) };
  return move(a, { pos: add(a.pos, 0, 0, push), look: a.look }, f, s.a, s.b); };
/** a camera from `from` aimed at `to`, pushed `push` m along its line over the shot */
const line = (s: { a: number; b: number }, f: number, from: V3, to: V3, push = 0.3, fov = 46): Cam => {
  const dx = to[0] - from[0], dy = to[1] - from[1], dz = to[2] - from[2], l = Math.hypot(dx, dy, dz) || 1, k = push / l;
  return move({ pos: from, look: to, fov }, { pos: add(from, dx * k, dy * k, dz * k), look: to, fov }, f, s.a, s.b); };
/** the yaw that turns someone at p to face the camera c */
const toCam = (c: Cam, p: V3) => Math.atan2(c.pos[0] - p[0], c.pos[2] - p[2]);
const R = Rm;

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // One of the most famous letters about Santa Claus: 1897, the O'Hanlons' parlor: Virginia (8, green dress) on the rug in
  // front of the mantel holds up her letter, beaming
  hookA: (s, f) => { const V0 = R(0.35, 0, 1.6);
    const cam = stdK(s, f, V0, 0.1, 2.5, 0.25);
    const h = heldT(cam, V0, "kid", KHOLD);
    return { light: "parlor", dof: 0.04, focus: head(V0, 1.0), cam,
      people: [P("virginia", V0, "beam", 0, { heading: toCam(cam, V0), hw: h.hw })], cards: [h.card], grips: h.grips,
      subjects: [["Virginia", head(V0, 1.0), 0.2], ["the letter", h.card.p, 0.05]] }; },
  // ...was never sent to Santa.: at the window she holds up the sealed envelope, unsure (looking from the door side toward the
  // windows)
  hookB: (s, f) => { const V0 = R(1.9, 0, 0.4);
    const cam = line(s, f, R(-1.0, 1.3, -0.3), R(2.4, 0.68, 0.55), 0.25);
    const h = heldT(cam, V0, "envx", KHOLD, 1.75);
    const c0 = line(s, s.a, R(-1.0, 1.3, -0.3), R(2.4, 0.68, 0.55), 0.25);
    return { light: "parlor", dof: 0.04, focus: head(V0, 1.0), cam,
      people: [P("virginia", V0, "sad", 0, { heading: toCam(cam, V0), hw: h.hw })], cards: [h.card], grips: h.grips,
      fg: [fgAt(c0, "books", 2.3, -0.2, 0.3)],
      subjects: [["Virginia", head(V0, 1.0), 0.2], ["the envelope", h.card.p, 0.05]] }; },
  // It went to a newspaper.: The Sun's editorial room: the mail clerk (shirtsleeves, visor) behind the heaped desk holds up her
  // envelope, curious (the pill THE SUN / NEW YORK)
  paper: (s, f) => { const C = R(-0.3, 0, 2.6);
    const cam = std(s, f, C, 0.3, 3.3);
    const h = heldT(cam, C, "env", HOLD);
    return { light: "news", dof: 0.04, focus: head(C), cam,
      people: [P("clerk", C, "smile", 0, { heading: PI, hw: h.hw })], cards: [h.card], grips: h.grips,
      subjects: [["the clerk", head(C), 0.25], ["the envelope", h.card.p, 0.05]] }; },
  // in 1897, 8-year-old Virginia O'Hanlon's: Virginia close on the rug by the armchair, smiling (the pill VIRGINIA O'HANLON / AGE 8)
  virg: (s, f) => { const V0 = R(-1.55, 0, 1.5);
    const cam = stdK(s, f, V0, -0.3, 3.4, 0.2);
    return { light: "parlor", dof: 0.04, focus: head(V0, 1.0), cam,
      people: [P("virginia", V0, "smile", 0, { heading: toCam(cam, V0) })],
      fg: [{ kind: "books", p: R(-1.95, 0, 0.98), yaw: 0.4 }],
      subjects: [["Virginia", head(V0, 1.0), 0.2]] }; },
  // little friends said there was no Santa Claus.: two friends (a boy in a cap, a girl in plum) grin at her, sly; Virginia
  // between them, worried (seen from the mantel's side, a wider lens)
  friends: (s, f) => { const V0 = R(0.15, 0, 1.0), B0 = R(-0.5, 0, 1.05), F0 = R(0.84, 0, 1.05);
    const cam = line(s, f, R(-0.1, 1.3, -2.4), R(0.15, 0.7, 1.2), 0.3);
    // the two friends stand in profile, each turned toward Virginia: the girl points at her and talks, the boy smiles and points (both face Virginia)
    return { light: "parlor", dof: 0.03, focus: head(V0, 1.0), cam,
      people: [P("boy", B0, "smile", 0, { side: { phase: 0, mirror: false, stand: true, point: add(V0, -0.12, 0.85, -0.05) } }), P("virginia", V0, "sad", 0, { heading: toCam(cam, V0) }),
        P("friend", F0, "talk", 0, { side: { phase: 0, mirror: true, stand: true, point: add(V0, 0.12, 0.85, -0.05) } })],
      fg: [{ kind: "books", p: R(0.45, 0, 0.2), yaw: 0.3 }, fgAt(cam, "books", 2.4, 0.4, -0.3)],
      subjects: [["Virginia", head(V0, 1.0), 0.2], ["the boy", head(B0, 1.0), 0.2], ["the girl", head(F0, 1.0), 0.2]] }; },
  // Her papa said: if you see it in The Sun,: her papa by the armchair holds up his copy of The Sun, smiling; Virginia beside
  // him looks up at it
  papa: (s, f) => { const Pa = R(-1.8, 0, 2.0), V0 = R(-0.9, 0, 1.75);
    const cam = std(s, f, L3(Pa, V0, 0.5), -0.05, 3.7, 0.3, 0.93);
    const h = heldT(cam, Pa, "news", HOLD, 0.8);
    return { light: "parlor", dof: 0.04, focus: head(Pa), cam,
      people: [P("papa", Pa, "smile", -0.2, { heading: toCam(cam, Pa), hw: h.hw }), P("virginia", V0, "smile", 0.5, { heading: toCam(cam, V0) })], cards: [h.card], grips: h.grips,
      fg: [{ kind: "books", p: R(-2.1, 0, 1.2), yaw: -0.3 }],
      subjects: [["Papa", head(Pa), 0.25], ["Virginia", head(V0, 1.0), 0.2], ["the newspaper", h.card.p, 0.05]] }; },
  // it's so. So she wrote to The Sun,: Virginia at a small writing table writes her letter with a dip pen, seen from above and the side
  wrote: (s, f) => { const V0 = R(0.55, 0, 2.0), T0 = R(0.55, 0, 1.65);
    const cam = line(s, f, R(1.9, 1.5, -1.5), R(0.5, 0.8, 1.85), 0.3, 40);
    // the pen's top end and the letter's corner (the table's local coordinates: see props.ts "wtable", yaw 0)
    const penTop = add(T0, 0.075, 0.8, 0.17), sheet = add(T0, 0.0, 0.726, 0.0);
    return { light: "parlor", dof: 0.04, focus: head(V0, 0.85), cam,
      people: [P("virginia", V0, "smile", 0, { heading: toCam(cam, V0), hw: [penTop, add(sheet, -0.12, 0.01, 0.12)] })],
      cards: [{ kind: "kid", p: sheet, spin: PI, s: 1.5, flat: true }],
      fg: [{ kind: "wtable", p: T0 }],
      subjects: [["Virginia", head(V0, 0.85), 0.2], ["the letter", sheet, 0.1]] }; },
  // and checked the paper day after day.: at the window, Virginia holds the open newspaper, searching it, nervous
  checked: (s, f) => { const V0 = R(2.2, 0, -0.9);
    const cam = line(s, f, R(-0.3, 1.3, -3.2), R(2.25, 0.6, -0.75), 0.25);
    // quick-fix: Virginia in profile at the window, both hands on the paper she searches (was front-on with the paper under her chin, like #12/#13/#15)
    const h = heldT(cam, V0, "news", KHOLD, 0.7);
    return { light: "parlor", dof: 0.04, focus: head(V0, 1.0), cam,
      people: [P("virginia", V0, "sad", 0, { side: { phase: 0, mirror: true, stand: true, carry: h.hw[0], carry2: h.hw[1] } })], cards: [h.card],
      subjects: [["Virginia", head(V0, 1.0), 0.2], ["the newspaper", h.card.p, 0.05]] }; },
  // Her letter was reportedly misplaced for a while.: at the far desk heaped with envelopes, the clerk holds up one envelope,
  // puzzled; mail sacks on the floor in front
  misplaced: (s, f) => { const C = R(1.9, 0, 3.6);
    const cam = std(s, f, C, 0.25, 3.7, 0.3, 0.86);
    const h = heldT(cam, C, "env", HOLD);
    return { light: "news", dof: 0.04, focus: head(C), cam,
      people: [P("clerk", C, "sad", 0, { heading: PI, hw: h.hw })], cards: [h.card], grips: h.grips,
      fg: [{ kind: "pile", p: R(1.9, 0, 2.2), w: 1.0 }],
      subjects: [["the clerk", head(C), 0.25], ["the envelope", h.card.p, 0.05]] }; },
  // Then the writer Francis Church grumbled at the job...: in front of the case the editor (brown suit, glasses) hands Church
  // (black frock coat, grey moustache) her letter; Church cross, turned from it, hands down (the pill FRANCIS P. CHURCH, tail onto his head)
  church: (s, f) => { const Ch = R(-0.55, 0, 0.9), Ed = R(0.4, 0, 0.95);
    const cam = std(s, f, L3(Ch, Ed, 0.5), -0.3, 3.8, 0.1);
    const h = held(cam, Ed, "kid", 1.16);
    return { light: "news", dof: 0.04, focus: head(Ch), cam,
      people: [P("church", Ch, "stern", 0.3, { heading: toCam(cam, Ch) + 0.5 }), P("editor", Ed, "talk", -0.3, { heading: toCam(cam, Ed), hw: h.hw })], cards: [h.card], grips: h.grips,
      subjects: [["Church", head(Ch), 0.25], ["the editor", head(Ed), 0.25], ["the letter", h.card.p, 0.05]] }; },
  // and wrote his answer quickly. It ran on September 21,: Church behind his desk holds up the written answer, closer
  answer: (s, f) => { const Ch = R(-0.3, 0, 2.6);
    const cam = std(s, f, Ch, -0.3, 3.3, 0.3, 0.9);
    const h = heldT(cam, Ch, "letter", HOLD);
    return { light: "news", closeup: true, dof: 0.04, focus: head(Ch), cam,
      people: [P("church", Ch, "firm", 0, { heading: PI, hw: h.hw })], cards: [h.card], grips: h.grips,
      fg: [{ kind: "hat", p: R(0.45, 0.78, 1.75), yaw: 0.3 }],
      subjects: [["Church", head(Ch), 0.25], ["the answer", h.card.p, 0.05]] }; },
  // three months before Christmas, with no name on it.: Papa in front of the mantel reads the morning's Sun, pleased; the camera
  // moves in on the page (the pills SEPT. 21, 1897 then NO BYLINE)
  ran: (s, f) => { const Pa = R(1.2, 0, 2.6);
    // quick-fix: a high camera looking down on Papa (was the same front-on chest-high Sun as #8/#13/#15); Papa now in profile
    const cam = line(s, f, R(1.0, 2.0, -1.9), R(1.2, 1.15, 2.6), 0.3, 44);
    const h = heldT(cam, Pa, "news", HOLD, 0.55);
    return { light: "parlor", dof: 0.04, focus: h.card.p, cam,
      people: [P("papa", Pa, "smile", 0, { side: { phase: 0, mirror: false, stand: true, carry: h.hw[0], carry2: h.hw[1] } })], cards: [h.card],
      subjects: [["Papa", head(Pa), 0.25], ["the newspaper", h.card.p, 0.05]] }; },
  // It said it was answering "at once and thus prominently"...: Virginia in the armchair's corner holds the paper open,
  // reading, Papa behind her shoulder
  said: (s, f) => { const V0 = R(-0.3, 0, 1.6), Pa = R(0.45, 0, 2.1);
    const cam = line(s, f, R(-0.5, 1.45, -2.3), R(0.0, 0.4, 1.8), 0.3);
    const h = heldT(cam, V0, "news", KHOLD, 0.64);
    return { light: "parlor", dof: 0.04, focus: head(V0, 1.0), cam,
      people: [P("papa", Pa, "smile", 0.3, { heading: toCam(cam, Pa) }), P("virginia", V0, "sad", 0, { heading: toCam(cam, V0), hw: h.hw })], cards: [h.card], grips: h.grips, fg: [fgAt(cam, "books", 2.7, -0.15, 0.5)],
      subjects: [["Virginia", head(V0, 1.0), 0.2], ["Papa", head(Pa), 0.25], ["the newspaper", h.card.p, 0.05]] }; },
  // from the last column, under a piece about bicycles.: Papa holds the open editorial page up in both hands, THE SUN masthead at
  // the top, the bicycle drawing and the red-ringed last column on it, seen from the side (the pill LAST COLUMN)
  column: (s, f) => { const Pa = R(-0.6, 0, 2.2);
    const cam = orbit(s, f, Pa, 2.6, 28, 18, 1.42, 1.4, 44, 1.39);
    const h = heldT(cam, Pa, "page", 1.42, 0.9);
    return { light: "parlor", closeup: true, dof: 0.04, focus: h.card.p, cam,
      people: [P("papa", Pa, "smile", 0, { heading: toCam(cam, Pa), hw: h.hw })], cards: [h.card], grips: h.grips,
      subjects: [["Papa", head(Pa), 0.25], ["the page", h.card.p, 0.05]] }; },
  // Yes, Virginia, there is a Santa Claus.: a close single of Virginia beaming over the paper held up in both hands, seen from
  // her right side, the camera arcing round
  yes: (s, f) => { const V0 = R(0.1, 0, 1.2);
    // quick-fix: a low hero angle looking up at her (was eye level, paper under the chin, like #1)
    const cam = line(s, f, R(0.35, 0.4, -2.2), R(0.1, 0.75, 1.2), 0.25, 52);
    const h = heldT(cam, V0, "news", 0.84, 0.7);
    return { light: "parlor", dof: 0.04, focus: head(V0, 1.0), cam,
      people: [P("virginia", V0, "beam", 0.3, { heading: toCam(cam, V0), hw: h.hw })], cards: [h.card], grips: h.grips,
      subjects: [["Virginia", head(V0, 1.0), 0.2], ["the newspaper", h.card.p, 0.05]] }; },
  // Readers kept asking for it, until it became the most: two readers of The Sun (a woman in mauve, a man in olive with a brown
  // fedora) stand in front of the pigeonhole case each holding up the letter they wrote in, eager; a heap of readers' letters
  // on the floor in front (seen from the door side, high enough to see the case behind)
  asking: (s, f) => { const W0 = R(-1.25, 0, 1.45), M0 = R(-2.25, 0, 1.75);
    const cam = line(s, f, R(0.5, 1.7, -1.7), R(-1.7, 0.95, 1.6), 0.3);
    const a = heldT(cam, W0, "env", HOLD), b = heldT(cam, M0, "letter", HOLD);
    return { light: "news", dof: 0.04, focus: head(W0), cam,
      people: [P("readerM", M0, "talk", 0.3, { heading: toCam(cam, M0), hw: b.hw }), P("readerW", W0, "beam", -0.3, { heading: toCam(cam, W0), hw: a.hw })], cards: [a.card, b.card], grips: [...a.grips, ...b.grips],
      fg: [{ kind: "pile", p: R(-1.4, 0, 0.75), w: 1.5 }],
      subjects: [["the woman", head(W0), 0.25], ["the man", head(M0), 0.25], ["the letter", a.card.p, 0.05]] }; },
  // reprinted editorial in American journalism.: the editor holds up the paper, proud, in front of the pinned-up pages (the
  // pill MOST REPRINTED / EDITORIAL)
  reprint: (s, f) => { const Ed = R(0.0, 0, 3.0);
    const cam = std(s, f, Ed, 0.15, 3.9, 0.3);
    const h = heldT(cam, Ed, "news", HOLD, 0.5);
    return { light: "news", dof: 0.04, focus: head(Ed), cam,
      people: [P("editor", Ed, "beam", 0, { heading: PI, hw: h.hw })], cards: [h.card], grips: h.grips,
      subjects: [["the editor", head(Ed), 0.25], ["the newspaper", h.card.p, 0.05]] }; },
  // Church was named only after his death, in 1906.: Church's own desk, empty: his bowler on the blotter, nobody in the room (the pill
  // 1906); never a living man on a death line
  named: (s, f) => { const H = R(-0.4, 0.8, 2.05);
    // round 3 group 3: the camera looks down on the desk top from above and close (the top fills the middle, the front edge runs into
    // the bottom fifth, the desk runs past both side edges, the lamp and the paper stacks stay out of the frame); the bowler and a
    // folded Sun lie on the blotter
    const cam = move({ pos: R(-0.27, 1.7, 0.7), look: R(-0.27, 0.8, 2.05) }, { pos: R(-0.27, 1.66, 0.76), look: R(-0.27, 0.8, 2.05) }, f, s.a, s.b);
    return { light: "news", dof: 0.04, focus: H, cam,
      cards: [{ kind: "news", p: R(-0.1, 0.797, 1.8), spin: PI + 0.3, s: 0.55, flat: true }, { kind: "letter", p: R(-0.3, 0.799, 1.58), spin: PI - 0.25, s: 0.9, flat: true }],
      fg: [{ kind: "hat", p: H, yaw: 0.4 }],
      subjects: [["the hat", add(H, 0, 0.16, 0), 0.1]] }; },
  // Virginia grew up to be a New York City teacher and principal.: the schoolroom: Virginia grown up (green jacket) in front of
  // the blackboard, smiling; a pupil in yellow side-on at her desk, her hand up (the pill TEACHER / PRINCIPAL)
  teacher: (s, f) => { const T = R(0.5, 0, 2.9), Pu = R(-0.2, 0, 2.75);
    const cam = std(s, f, R(0.15, 0, 2.85), 0, 4.2, 0.3, 1.25);
    const h = heldT(cam, T, "letter", HOLD);
    // round 3 group 3: grown-up Virginia in her own green (jacket + trousers) with the TEACHER pill from the shot's start; the pupil
    // stands facing her (face toward +x, screen left) with his hand up
    return { light: "school", dof: 0.04, focus: head(T), cam,
      people: [P("teacher", T, "smile", -0.3, { heading: PI, hw: h.hw }), P("pupil", Pu, "smile", 0, { side: { phase: 0, mirror: false, stand: true, point: add(Pu, 0.62, 1.1, 0) } })], cards: [h.card], grips: h.grips, fg: [fgAt(cam, "books", 3.3, -0.55, 0.4)],
      subjects: [["the teacher", head(T), 0.25], ["the pupil", head(Pu, 1.0), 0.2]] }; },
  // But the letter itself? Her family says The Sun sent it back.: at the front door the letter carrier hands Papa an envelope, Virginia
  // beside them beaming (seen from across the parlor toward the door; the pill SENT BACK)
  back: (s, f) => { const V0 = R(-2.0, 0, -0.25), Pa = R(-2.3, 0, -0.8), Po = R(-2.45, 0, -1.45);
    const cam = line(s, f, R(2.8, 1.5, -1.0), R(-2.3, 0.95, -1.0), 0.3);
    const x = swap(cam, Po, Pa, "env", HOLD - 0.12);
    return { light: "parlor", dof: 0.03, focus: head(Pa), cam,
      people: [P("virginia", V0, "beam", 0.2, { heading: toCam(cam, V0) }), P("papa", Pa, "smile", 0.3, { heading: toCam(cam, Pa), hw: [x.b] }), P("postman", Po, "smile", -0.3, { heading: toCam(cam, Po), hw: [x.a] })],
      cards: [x.card], grips: [x.a, x.b], fg: [fgAt(cam, "books", 3.4, -0.1, 0.5)],
      subjects: [["Papa", head(Pa), 0.25], ["the postman", head(Po), 0.25], ["Virginia", head(V0, 1.0), 0.2], ["the envelope", x.card.p, 0.05]] }; },
  // It ended up glued in a family scrapbook...: the family's living room today, seen from high above the family table: the mother
  // stands behind it with the scrapbook lying open on the top and both hands pressing the old letter flat on its left page (the pill
  // SCRAPBOOK); round 3 group 4: was one person front-on holding the open book at chest height, like #22/#23/#26
  scrap: (s, f) => { const T0 = R(-0.6, 0, 2.1), Mo = R(-0.6, 0, 2.72), bk = add(T0, 0, 0.76, 0.28);
    // quick-fix: much closer and steeper so the open book (the thing the line names) is about half the frame wide and reads, the table fills the lower frame
    const cam = line(s, f, R(-0.6, 3.5, 1.5), R(-0.6, 0.62, 2.55), 0.2);
    // both hands flat on the left page (screen left = +x) either side of the glued letter
    const hands: V3[] = [add(bk, 0.31, 0.04, -0.06), add(bk, 0.05, 0.04, -0.06)];
    return { light: "home", dof: 0.04, focus: head(Mo), cam,
      people: [P("mom", Mo, "smile", 0, { heading: toCam(cam, Mo), hw: hands, mode: "kneel" })], cards: [{ kind: "book", p: bk, spin: PI, s: 1.1, flat: true }], grips: hands,
      fg: [{ kind: "ltable", p: T0 }, fgAt(cam, "books", 3.9, -0.55, 0.3), fgAt(cam, "books", 3.8, 0.7, -0.4)],
      subjects: [["the mother", head(Mo, 1.1), 0.25], ["the scrapbook", bk, 0.05]] }; },
  // and went to school for show-and-tell.: the schoolroom seen low and from the side: the boy (orange sweater) stands at the blackboard
  // holding the scrapbook up, two classmates close to the lens in profile (yellow dress, plum dress) face him with a hand up; round 3
  // group 4: was the boy alone, front-on, with the book at his chest like #21/#23
  show: (s, f) => { const c0 = full({ pos: R(3.05, 1.5, -0.3), look: R(-0.35, 1.0, 2.8) }), fx = c0.look[0] - c0.pos[0], fz = c0.look[2] - c0.pos[2], fl = Math.hypot(fx, fz), r0 = camRight(c0);
    // a ground point d metres along the lens's line and lat metres to its right
    const at0 = (d: number, lat: number): V3 => [c0.pos[0] + (fx / fl) * d + r0[0] * lat, 0, c0.pos[2] + (fz / fl) * d + r0[2] * lat];
    const K = at0(4.5, 0.4), Pu = at0(3.6, -0.1), Fr = at0(4.1, -0.62);
    const cam = line(s, f, c0.pos, c0.look, 0.25);
    const h = heldT(cam, K, "book", KHOLD, 0.62);
    return { light: "school", dof: 0.04, focus: head(K, 1.0), cam,
      people: [P("kid", K, "beam", 0, { heading: toCam(cam, K), hw: h.hw }),
        P("pupil", Pu, "smile", 0, { side: { phase: 0, mirror: true, stand: true, point: add(h.card.p, 0.17, -0.03, -0.1) } }),
        P("friend", Fr, "talk", 0, { side: { phase: 0, mirror: true, stand: true, point: add(Fr, -0.5, 1.15, 0.1) } })], cards: [h.card], grips: h.grips,
      subjects: [["the boy", head(K, 1.0), 0.2], ["the scrapbook", h.card.p, 0.05]] }; },

  // In 1997, the family brought it to Antiques Roadshow.: the appraisal hall in a wide shot from high: a grown son of the family (burgundy
  // sweater) walks in profile along the front of the white-clothed table carrying the scrapbook out in both hands, the appraiser
  // waiting behind it smiling (the pill ANTIQUES ROADSHOW / PHOENIX, 1997); round 3 group 4: was front-on at the table at chest height
  road: (s, f) => { const A0 = R(-0.7, 0, 2.4), k = u01(s, f), x = 0.85 - 0.4 * k, G0 = R(x, 0, 0.7);
    // quick-fix: nearer and lower, the guest a third of the frame tall, the table top near the middle, both hands under the book
    const cam = line(s, f, R(0.15, 1.1, -3.4), R(0.05, 0.9, 1.6), 0.3, 56);
    const bk = add(G0, -0.32, 1.0, 0.0), c1 = add(bk, 0.07, -0.14, 0), c2 = add(bk, -0.05, -0.14, 0);
    return { light: "hall", dof: 0.03, focus: head(G0), cam,
      people: [P("apprA", A0, "smile", -0.3, { heading: toCam(cam, A0) }), P("guest", G0, "smile", 0, { side: { phase: ph(f, 0.02), mirror: true, stride: 0.8, carry: c1, carry2: c2 } })],
      cards: [{ kind: "book", p: bk, spin: 0, s: 0.6 }], fg: [fgAt(cam, "books", 3.4, -0.35, 0.3), fgAt(cam, "books", 3.3, 0.75, -0.4), fgAt(cam, "books", 2.35, 0.25, 0.2)],
      subjects: [["the guest", head(G0), 0.25], ["the appraiser", head(A0), 0.25], ["the scrapbook", bk, 0.05]] }; },
  // The appraisers huddled backstage...: backstage among road cases, the appraiser holds the scrapbook open; two colleagues
  // lean in either side, side-on, pointing at it
  huddle: (s, f) => { const A0 = R(0.0, 0, 2.0), B0 = R(-0.52, 0, 1.75), C0 = R(0.52, 0, 1.75);
    const cam = std(s, f, A0, 0.0, 3.9, 0.3);
    const h = heldT(cam, A0, "book", HOLD, 0.8);
    return { light: "back", dof: 0.04, focus: h.card.p, cam, fg: [fgAt(cam, "books", 3.2, -0.4, 0.3), fgAt(cam, "books", 3.1, 0.8, -0.5)],
      people: [P("apprA", A0, "talk", 0, { heading: PI, hw: h.hw }), P("apprB", B0, "smile", 0, { side: { phase: 0, mirror: false, stand: true, point: add(h.card.p, -0.12, 0, 0) } }), P("apprC", C0, "smile", 0, { side: { phase: 0, mirror: true, stand: true, point: add(h.card.p, 0.12, 0, 0) } })], cards: [h.card], grips: h.grips,
      subjects: [["the appraiser", head(A0), 0.25], ["the scrapbook", h.card.p, 0.05]] }; },
  // and said $20,000 to $30,000.: at the table the appraiser tells the guest across it, the scrapbook open on the cloth between
  // them; the guest astonished (the pill $20,000-$30,000)
  said2: (s, f) => { const A0 = R(0.5, 0, 2.35), G0 = R(-0.18, 0, 1.12);
    // round 3 group 5: the table was a white box cut by the edge. Now a closer, higher camera looking down on the table: the cloth top
    // fills the middle and runs past both edges, the scrapbook lies open on it facing up (flat, big), the guest in front, the appraiser behind
    const cam = line(s, f, R(-0.02, 3.1, -1.7), R(-0.02, 1.0, 1.7), 0.3, 62);
    return { light: "hall", dof: 0.04, focus: head(G0), cam,
      people: [P("apprA", A0, "talk", -0.3, { heading: toCam(cam, A0) }), P("guest", G0, "shock", 0.3, { heading: toCam(cam, G0) })],
      fg: [fgAt(cam, "books", 2.3, -0.45, 0.3), fgAt(cam, "books", 2.2, 0.5, -0.4)],
      cards: [{ kind: "book", p: R(0.4, 0.81, 1.55), spin: PI, s: 1.0, flat: true }],
      subjects: [["the guest", head(G0), 0.25], ["the appraiser", head(A0), 0.25], ["the scrapbook", R(0.4, 0.82, 1.55), 0.05]] }; },
  // Later, up to $50,000. The family: the guest beaming with the scrapbook at his chest, seen a little from his side, the camera arcing round (round 3 group 4:
  // the pill sat on his hair; now the crown is a clear gap under it and the feet stay in frame)
  later: (s, f) => { const G0 = R(0.0, 0, 1.0);
    const cam = orbit(s, f, G0, 3.6, -13, -7, 1.35, 1.35, 46, 1.27);
    const h = heldT(cam, G0, "book", HOLD, 0.8);
    return { light: "hall", noTable: true, closeup: true, dof: 0.04, focus: head(G0), cam,
      people: [P("guest", G0, "beam", 0.2, { heading: toCam(cam, G0), hw: h.hw })], cards: [h.card], grips: h.grips,
      subjects: [["the guest", head(G0), 0.25], ["the scrapbook", h.card.p, 0.05]] }; },

  // has said it's not for sale.: back home by the tree, the guest holds the scrapbook open, his mother beside him, both
  // smiling (the pill NOT FOR SALE)
  sale: (s, f) => { const G0 = R(-0.35, 0, 1.9), Mo = R(-1.15, 0, 1.8);
    // quick-fix: the other side and higher: the mother hugs the closed-up scrapbook to her chest while her son shakes his head (was the guest holding the open book front-on, same as #26)
    const cam = line(s, f, R(1.3, 2.2, -1.9), R(-0.75, 1.15, 1.9), 0.3);
    const h = heldT(cam, Mo, "book", HOLD, 0.8);
    return { light: "home", dof: 0.04, focus: head(G0), cam, fg: [fgAt(cam, "books", 3.9, -0.5, 0.3), fgAt(cam, "books", 3.6, 0.8, -0.4)],
      people: [P("mom", Mo, "smile", -0.3, { heading: toCam(cam, Mo), hw: h.hw }), P("guest", G0, "firm", 0, { heading: toCam(cam, G0), headTilt: 0.12 })], cards: [h.card], grips: h.grips,
      subjects: [["the guest", head(G0), 0.25], ["the mother", head(Mo), 0.25], ["the scrapbook", h.card.p, 0.05]] }; },
  // Merry Christmas. What's the one thing your family would never sell?: the living room, the tree at screen left; the mother
  // and her son shoulder to shoulder right of middle, smiling at us (the end card: the mascot walks in at the left and smacks
  // Subscribe over the tree's side)
  end: (s, f) => { const Mo = R(-0.6, 0, 0.05), G0 = R(-0.13, 0, 0.3);
    // round 2 group 6: a high camera looking down (about 25 deg) so the floor runs up to the wall's foot at about 57 % (the
    // mascot's feet) and the people stand clear of the wall, heads under the card
    const cam = move({ pos: R(-0.3, 3.6, -5.2), look: R(-0.3, 0.45, 3), fov: 36.8 }, { pos: R(-0.3, 3.5, -4.9), look: R(-0.3, 0.45, 3), fov: 36.8 }, f, s.a, s.b);
    return { light: "home", noGarland: true, dof: 0.03, focus: head(Mo), cam,
      people: [P("guest", G0, "smile", 0.2, { heading: toCam(cam, G0) }), P("mom", Mo, "smile", 0.2, { heading: toCam(cam, Mo) })],
      fg: [{ kind: "books", p: R(-0.85, 0, -0.35), yaw: 0.4 }, { kind: "books", p: R(0.55, 0, -0.45), yaw: -0.3 }],
      subjects: [["the mother", head(Mo), 0.25], ["the guest", head(G0), 0.25]] }; },
};

/** framing trims from the local framing check: dx slides the camera sideways (metres, + = to its right), dy moves only its
 *  aim up or down, z widens the lens */
const TRIM: Record<string, { dx?: number; dy?: number; sy?: number; z?: number; like?: string[] }> = {
  paper: { dy: 0.12, z: 1.06 }, virg: { dy: 0.1 }, friends: { dx: 0.1, dy: 0.05, z: 1.48 }, papa: { dx: 0.15, z: 1.12 }, church: { z: 1.25 }, asking: { dx: 0.18 },
  ran: { }, said: { dx: -0.1 }, reprint: { dy: 0.0 }, 
  huddle: { dx: 0.1, z: 1.4 }, column: { dy: -0.1 }, sale: { dx: 0.1, dy: 0.15, z: 1.12 }
};
/** `sy`: slide the whole picture DOWN by this fraction of the screen's height (the aim goes up), so the feet sit near 82-86 %
 *  and the bottom fifth is not bare floor (round 2, group 1). Added to the trims above. */
const SY: Record<string, { sy: number; z?: number }> = { hookA: { sy: 0.05 }, hookB: { sy: 0.0 }, virg: { sy: 0.08 }, friends: { sy: -0.03, z: 0.95 }, papa: { sy: 0.05 },
  checked: { sy: 0.02 }, said: { sy: 0.06 }, church: { sy: 0.07 }, yes: { sy: 0 }, back: { sy: 0.04 }, huddle: { sy: 0.06 } };
const trim = (st: St3, g: string): St3 => { const t = TRIM[g] ?? {}, y = SY[g]; if (!TRIM[g] && !y) return st; const c = st.cam, r = camRight(c), dx = t.dx ?? 0;
  const fov = c.fov * (t.z ?? 1) * (y?.z ?? 1), d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]);
  const pos = add(c.pos, r[0] * dx, 0, r[2] * dx), look = add(c.look, r[0] * dx, (t.dy ?? 0) + (y ? y.sy * 2 * d * Math.tan((fov * PI) / 360) : 0), r[2] * dx);
  return { ...st, cam: { ...c, pos, look, fov }, likeOk: [...(st.likeOk ?? []), ...(t.like ?? [])] }; };
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = trim(SPECS[s.g](s, f), s.g), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, sw = SHAKE.sway * 0.0032 * Math.min(d, 60) * (st.closeup ? 0.3 : 1);
  return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
/** a sideways blur on the cuts that whip, and on the cuts inside a shot */
const WHIP = new Set(["paper", "misplaced", "teacher", "scrap", "road", "huddle"]);
/** cuts inside a shot (a new angle on the same moment), each on a caption group's start */
const INNER: Record<string, () => number> = {};
export const innerCuts = (g: string): number[] => { const k = INNER[g]; if (!k) return []; const f = k(); return f > 0 ? [f] : []; };
export const whipAt = (s: ShotDef, f: number) => { const inner = innerCuts(s.g);
  return Math.max(WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0, ...inner.map((w) => Math.max(0, 1 - Math.abs(f - (w + 1)) / 3)), 0); };

// ---------------- name tags and stamps (Shorts: nothing important above y = 19.6 %) ----------------
// Every label's words are listed as verified in factcheck.md's "On-screen text" table, exactly.
export type Item = { strike?: boolean; noPop?: boolean; tail?: boolean; tailPx?: number; tailX?: number; x?: number; key: string; kind: "stamp" | "pill" | "call"; text: string; sub?: string; f0: number; f1: number; y: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const S = (g: string) => SHOTS.find((x) => x.g === g)!.a;
/** the pill's second line size */
export const SUB = 58;
export const ITEMS = (): Item[] => ([
  { key: "sun", kind: "pill", text: "THE SUN", sub: "new york", f0: S("paper"), f1: B("paper"), y: 21, size: 90 },
  { key: "virginia", kind: "pill", text: "VIRGINIA O'HANLON", sub: "age 8", f0: S("virg"), f1: B("virg"), y: 21, size: 72 },
  { key: "church", kind: "pill", text: "FRANCIS P. CHURCH", f0: G("francis church"), f1: B("church"), y: 21, size: 72, tail: true, tailX: 190, tailPx: 330 },
  { key: "sept", kind: "pill", text: "SEPT. 21, 1897", f0: S("ran"), f1: G("with no"), y: 21, size: 80 },
  { key: "byline", kind: "pill", text: "NO BYLINE", f0: G("with no"), f1: B("ran"), y: 21, size: 90 },
  { key: "column", kind: "pill", text: "LAST COLUMN", f0: S("column"), f1: B("column"), y: 21, size: 90 },
  { key: "reprint", kind: "pill", text: "MOST REPRINTED", sub: "editorial", f0: S("reprint"), f1: B("reprint"), y: 21, size: 80 },
  { key: "1906", kind: "pill", text: "1906", f0: G("in 1906"), f1: B("named"), y: 21, size: 90 },
  { key: "teacher", kind: "pill", text: "TEACHER", sub: "principal", f0: S("teacher"), f1: B("teacher"), y: 21, size: 90, tail: true, tailX: -190, tailPx: 120 },
  { key: "back", kind: "pill", text: "SENT BACK", f0: G("sent it back"), f1: B("back"), y: 21, size: 90 },
  { key: "scrap", kind: "pill", text: "SCRAPBOOK", f0: S("scrap"), f1: B("scrap"), y: 21, size: 90 },
  { key: "show", kind: "pill", text: "SHOW-AND-TELL", f0: S("show"), f1: B("show"), y: 21, size: 84 },
  { key: "road", kind: "pill", text: "ANTIQUES ROADSHOW", sub: "phoenix, 1997", f0: S("road"), f1: B("road"), y: 21, size: 72 },
  { key: "20k", kind: "pill", text: "$20,000-$30,000", f0: S("said2"), f1: B("said2"), y: 21, size: 80 },
  { key: "50k", kind: "pill", text: "UP TO $50,000", f0: S("later"), f1: B("later"), y: 21, size: 84 },
  { key: "sale", kind: "pill", text: "NOT FOR SALE", f0: G("not for sale"), f1: B("sale"), y: 21, size: 90 },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, f0: Math.max(i.f0, shotAt(i.f1 - 1).a) })).map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }))
  .map((i) => { const n = Math.max(i.text.length, (i.sub ?? "").length * 0.85), fit = i.kind === "stamp" ? Math.min(i.size ?? 160, 700 / (n * 0.75)) : i.kind === "pill" ? Math.min(i.size ?? 66, 840 / (i.text.length * 0.68)) : Math.min(i.size ?? 130, 960 / (n * 0.7));
    const halfPx = i.kind === "stamp" ? (fit + 80) / 2 + 24 : i.kind === "pill" ? (fit * 1.05 + (i.sub ? SUB * 1.1 : 0) + 60) / 2 : fit / 2;
    return { ...i, y: Math.max(i.y, 19.6 + (halfPx / 1920) * 100) }; });
/** caption groups whose words a label (or a sign in the picture) already says are left out of the captions */
const grp = (a: number) => { const i = GROUP_STARTS.indexOf(snap(a)); return GROUP_STARTS[i]; };
const grpEnd = (a: number) => { const i = GROUP_STARTS.indexOf(snap(a)); return GROUP_STARTS[i + 1] ?? TOTAL; };
/** one frame early at both ends (a word starting in a frame's first half must not slip past the mute) */
const muteGroups = (g0: string, g1: string): [number, number] => [grp(G(g0)) - 1, grpEnd(G(g1)) - 1];
export const CAPTION_MUTE: [number, number][] = [
  muteGroups("8-year-old", "8-year-old"),
  muteGroups("francis church", "francis church"),
  muteGroups("in 1906", "in 1906"),
  muteGroups("teacher and", "teacher and"),
  muteGroups("for show-and-tell", "for show-and-tell"),
  muteGroups("to antiques roadshow", "to antiques roadshow"),
  // round 3 group 5: the old key "20000" matched no caption group (the group starts "and said"), so the pill's numbers were still captioned over the scrapbook
  muteGroups("and said", "to 30000"),
  muteGroups("up to 50000", "up to 50000"),
  muteGroups("not for sale", "not for sale"),
  // round 2, group 4: the labels LAST COLUMN, MOST REPRINTED / EDITORIAL, SENT BACK and SCRAPBOOK say these words
  muteGroups("from the last", "column"),
  muteGroups("reprinted", "editorial"),
  muteGroups("sent it back", "sent it back"),
  muteGroups("scrapbook", "scrapbook"),
];
