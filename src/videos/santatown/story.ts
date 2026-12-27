// Santa Claus, Indiana: every shot's camera, cast and props, frame by frame. Cuts come from the narration (timeline.ts) and sit on
// caption group starts, so re-timing the voice re-times the shots. Sets are in place.ts; in each, cameras mostly sit on the -z
// side looking toward +z (world +x is screen LEFT).
import type { Expr } from "../bridge/toon";
import { V3, FPS, Wd, Vg, Rm, SET, DESK, groundY, SetKey } from "./place";
import { TOTAL, words, wordAt } from "./timeline";
import { groupWords } from "../shared/capgroup";
import { SHAKE } from "../shared/shake";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
/** woods / night: the 1850s clearing by day or on a winter night; village / today: the street with the post office then and now;
 *  po / office / church / elves: the room's four dressings */
export type Light = "woods" | "night" | "village" | "today" | "po" | "office" | "church" | "elves";

/** the captions' tidy grouping (shared/capgroup.ts) and the phrases it must never split */
export const CAP_TIDY = { size: 55, width: 690, keep: ["santa claus, indiana", "santa claus", "santa fe", "christmas eve", "james martin", "believe it or not", "walter brown", "postmaster general", "james watson", "senate majority leader"] };
export const GROUPS = groupWords(words(), [], FPS, CAP_TIDY);
export const GROUP_STARTS = GROUPS.map((g) => Math.ceil(g.s * FPS));
const snap = (f: number) => (f === 0 ? 0 : GROUP_STARTS.reduce((b, g) => (Math.abs(g - f) < Math.abs(b - f) ? g : b), GROUP_STARTS[0]));
/** the caption group that starts with these words (its first frame; -1 if none, never throws: Root imports every comp) */
const G = (head: string) => { const h = head.toLowerCase(); const g = GROUPS.find((x) => x.ws.map((w) => w.w.toLowerCase().replace(/[^\w'-]/g, "")).join(" ").startsWith(h)); if (!g) return -1; return Math.ceil(g.s * FPS); };

// every cut on a caption group's start (no shot under 45 frames)
/** a cut at a word (segment index, word), snapped onto the nearest caption-group start */
const W = (seg: number, w: string) => snap(wordAt(seg, w));
const CUTS: [string, number][] = [
  ["hookA", 0],                 // Santa Claus, Indiana, got its name
  ["hookB", W(0, "because")],   // because the Post Office said no...
  ["hookC", W(0, "and")],       // and then the Post Office tried to take it back.
  ["settle", W(1, "You")],      // You see, in the 1850s, settlers in southern Indiana
  ["ask", W(1, "asked")],       // asked for a post office named Santa Fe.
  ["answer", W(2, "The")],      // The answer came back: Indiana already had a Santa Fe. Pick another name.
  ["church", W(3, "Legend")],   // Legend says they chose the new one at a church meeting
  ["knows", W(3, "meeting")],   // ...on Christmas Eve. Nobody really knows.
  ["y1856", W(4, "In")],        // In 1856, the Post Office accepted it: Santa Claus.
  ["letters", W(5, "Decades")], // Decades later, children's letters to Santa started arriving.
  ["martin", W(6, "The")],      // The postmaster, James Martin, started writing back.
  ["ripley", W(7, "Then")],     // Then Ripley's Believe It or Not put the little post office in newspapers nationwide.
  ["poured", W(8, "Letters")],  // Letters poured in, plus cards sent just for the Santa Claus postmark.
  ["y1931", W(9, "In")],        // In 1931, with mail piling up,
  ["brown", W(9, "the")],       // the Postmaster General, Walter Brown, announced the name would change to something more commonplace.
  ["watson", W(10, "Indiana")], // Indiana fought back. Its senator, James Watson, the Senate majority leader, went straight to him.
  ["message", W(12, "His")],    // His message: the name must not be changed.
  ["protest", W(13, "Protest")],// Protest letters piled up, and the Post Office backed down.
  ["kept", W(14, "Santa")],     // Santa Claus kept its name, and the letters never stopped.
  ["elves", W(15, "Today")],    // Today, volunteer elves answer every letter that reaches the town, more than 20,000 a year.
  ["still", W(16, "So")],       // So the Post Office made this town pick a new name, nearly took it away... and still delivers Santa's mail there.
  ["end", W(17, "Did")],        // Did you ever write a letter to Santa? (the end card)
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
/** papers: a handwritten letter (the application, the replies, the senator's message), a child's letter, a newspaper, an envelope */
export type CardKind = "letter" | "kid" | "news" | "env" | "no" | "fe" | "struck";
export type Card = { kind: CardKind; p: V3; spin: number; s: number; flat?: boolean; wall?: boolean };
export type St3 = {
  light: Light;
  /** switch the sun's shadow map off for this picture (no shadow-box wedges, no hard shadow slashes) */
  flatSun?: boolean;
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number; sun?: V3;
  people?: Person3[]; subjects?: [string, V3, number][];
  cards?: Card[];
  /** hands on a held card: ink dots at these points (the holder's hands end there too) */
  grips?: V3[];
  /** things that must be whole in frame or fully out (name, min corner, max corner) */
  wholes?: [string, V3, V3][];
  /** the office without its flag (the 1850s) */
  noFlag?: boolean;
  /** the office without its desk (a picture of Brown standing in the open room) */
  noDesk?: boolean;
  /** the office without its wall portrait (a close shot where it would sit half under a label) */
  noPic?: boolean;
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
export const CARD_W: Record<CardKind, number> = { letter: 0.216, kid: 0.216, news: 0.38, env: 0.24, no: 0.216, fe: 0.216, struck: 0.216 };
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


// ---- the sets' places (place.ts): the village post office's porch floor is 0.48 m up; its front wall at z 8, porch front z 5.8 ----
const PORCH = 0.48;
const WOODS = (x: number, z: number): V3 => gnd("woods", Wd(x, 0, z));
/** a held paper's middle: chin height on a standing figure, so its top sits at the chin and its foot above the captions */
const HOLD = 1.12;
/** the standard framing for a standing figure (or a pair's middle) at p: camera d m in front (-z), `side` m to screen left,
 *  1.5 m up, aimed so the feet land near 87 % (look 1.26 m above the feet at their distance); a push of `push` m in */
const std = (s: { a: number; b: number }, f: number, p: V3, side = 0, d = 4, push = 0.35, ly = 1.26): Cam => {
  const a: Shot = { pos: add(p, side, 1.5 - p[1] + (p[1] > 0.3 ? p[1] : 0), -d), look: add(p, side * 0.25, ly, 0) };
  const b: Shot = { pos: add(a.pos, 0, 0, push), look: a.look };
  return move(a, b, f, s.a, s.b); };

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // Santa Claus, Indiana, got its name: the little frame post office on the snowy village street, U.S. MAIL over its porch, the
  // postmaster on the porch (in the rail's gap before the door) smiling at us, close enough to read; no fence; a slow push in
  hookA: (s, f) => { const M = Vg(-0.3, PORCH, 6.6);
    const cam = move({ pos: Vg(0.15, 2.3, -2.9), look: Vg(0.0, 2.5, 8) }, { pos: Vg(0.1, 2.3, -2.3), look: Vg(0.0, 2.5, 8) }, f, s.a, s.b);
    return { light: "village", dof: 0.03, focus: head(M), cam,
      people: [P("martin", M, "smile", -0.2, { y0: PORCH, heading: PI })],
      subjects: [["the post office sign", Vg(0, 3.3, 5.3), 0.3], ["the postmaster", head(M), 0.25]] }; },
  // ...because the Post Office said no...: in an 1850s Post Office Department office, a clerk in a black frock coat behind his
  // desk holds up a letter stamped NO in red, firm (no flag: the 48-star flag belongs to 1931); the desk fills the bottom of the frame
  hookB: (s, f) => { const C = Rm(0, 0, 2.45);
    const cam = std(s, f, C, 0.3, 3.3);
    const h = held(cam, C, "no", HOLD, 1.5);
    return { light: "office", noFlag: true, dof: 0.04, focus: head(C), cam,
      people: [P("clerk", C, "firm", 0, { heading: PI, hw: h.hw })], cards: [h.card], grips: h.grips,
      subjects: [["the clerk", head(C), 0.25], ["the letter", h.card.p, 0.05]] }; },
  // ...and then the Post Office tried to take it back.: 1931, the same office with its flag whole at the right: the Postmaster
  // General (navy suit, glasses), firm, holds up the notice SANTA CLAUS struck through with red, both hands on it; no desk in shot
  hookC: (s, f) => { const B0 = Rm(-1.15, 0, 2.7);
    const cam = move({ pos: Rm(-1.55, 1.5, -2.4), look: Rm(-1.5, 1.05, 3) }, { pos: Rm(-1.5, 1.5, -2.0), look: Rm(-1.5, 1.05, 3) }, f, s.a, s.b);
    const h = held(cam, B0, "struck", 0.98, 1.7);
    return { light: "office", noDesk: true, dof: 0.04, focus: head(B0), cam,
      people: [P("brown", B0, "firm", 0, { heading: PI, hw: h.hw })], cards: [h.card], grips: h.grips,
      fg: [{ kind: "rug", p: Rm(-1.0, 0.0, 0.6) }],
      wholes: [["the flag", Rm(-2.4, 2.1, 3.3), Rm(-1.25, 2.9, 3.31)]],
      subjects: [["Brown", head(B0), 0.25], ["the notice", h.card.p, 0.05]] }; },
  // You see, in the 1850s, settlers in southern Indiana...: the snowy clearing in the woods, a settler (brown coat, broad hat)
  // walks past his log cabin toward screen left; his wife stands by the cabin, smiling
  settle: (s, f) => { const u = u01(s, f), S0 = WOODS(12.5 + 0.5 * u, 8.6), Wf = WOODS(14.5, 11.4);
    const cam = move({ pos: Wd(12.6, 1.6, 4.1), look: Wd(13.2, 1.33, 11) }, { pos: Wd(12.7, 1.6, 4.4), look: Wd(13.3, 1.33, 11) }, f, s.a, s.b);
    return { light: "woods", flatSun: true, dof: 0.03, focus: head(S0), cam,
      people: [P("settler", S0, "set", 0, { side: { phase: ph(f), mirror: false } }), P("wife", Wf, "smile", -0.3, { heading: PI })],
      subjects: [["the settler", head(S0), 0.25], ["the wife", head(Wf), 0.25]] }; },
  // ...asked for a post office named Santa Fe.: in front of the cabin the settler hands his letter marked SANTA FE to a mail rider
  // (blue coat, flat cap); the rider's horse stands behind him with its mail pouch; seen from the side, a low-ish camera
  ask: (s, f) => { const S0 = WOODS(14.6, 9.9), Rd = WOODS(13.45, 9.9), Hs = WOODS(12.85, 11.5);
    const m = L3(S0, Rd, 0.5);
    const cam = move({ pos: Wd(m[0] + 1.45, 1.45, m[2] - 6.3), look: Wd(m[0] - 0.15, 1.5, m[2]) }, { pos: Wd(m[0] + 1.35, 1.45, m[2] - 5.9), look: Wd(m[0] - 0.15, 1.5, m[2]) }, f, s.a, s.b);
    const x = swap(cam, S0, Rd, "letter", HOLD + 0.1, 1.6);
    return { light: "woods", flatSun: true, dof: 0.04, focus: x.card.p, cam,
      people: [P("settler", S0, "smile", 0, { heading: PI, hw: [x.a] }), P("rider", Rd, "smile", 0.2, { heading: PI, hw: [x.b] })], cards: [x.card], grips: [x.a, x.b],
      fg: [{ kind: "horse", p: Hs, yaw: 0.5 + PI }, { kind: "trunk", p: WOODS(14.3, 8.5), yaw: 0.25, s: 0.9 }],
      subjects: [["the settler", head(S0), 0.25], ["the rider", head(Rd), 0.25], ["the letter", x.card.p, 0.05]] }; },
  // The answer came back: Indiana already had a Santa Fe. Pick another name.: a low camera on the settler by the woodpile; he holds the reply
  // up big, opened, a big red NO stamped across it, firm; (the pill SANTA FE / name taken)
  answer: (s, f) => { const S0 = WOODS(-14.5, 4.3);
    const cam = move({ pos: add(S0, 1.25, 1.1 - S0[1], -4.6), look: add(S0, 0.4, 1.36, 0) }, { pos: add(S0, 1.15, 1.1 - S0[1], -4.2), look: add(S0, 0.35, 1.36, 0) }, f, s.a, s.b);
    const h = held(cam, S0, "no", 0.98, 1.9);
    return { light: "woods", flatSun: true, closeup: true, dof: 0.04, focus: head(S0), cam,
      people: [P("settler", S0, "firm", 0, { heading: PI, hw: h.hw })], cards: [h.card], grips: h.grips,
      subjects: [["the settler", head(S0), 0.25], ["the reply", h.card.p, 0.05]] }; },
  // Legend says they chose the new one at a church meeting...: inside the log church on a winter night, candles lit: the elder (grey hair,
  // dark coat) stands whole beside his lectern, a hand on it, under a wooden cross; two townsmen in profile in the foreground turn to him
  // (night windows, firs and a garland round the cross); the camera is high and close so the people fill the frame
  church: (s, f) => { // quick-fix: the lectern (ssets.ts) stands at his screen-right, his arm reaches to the open book's near edge
  const E = Rm(0.16, 0, 3.1), S0 = Rm(0.8, 0, 2.0), LX = Rm(-0.33, 0.97, 3.06);
    const cam = move({ pos: Rm(0.0, 1.95, -3.1), look: Rm(0.0, 1.12, 2.9), fov: 50 }, { pos: Rm(0.0, 1.9, -2.8), look: Rm(0.0, 1.12, 2.9), fov: 50 }, f, s.a, s.b);
    return { light: "church", flatSun: true, dof: 0.03, focus: head(E), cam,
      grips: [LX], people: [P("elder", E, "talk", 0, { heading: PI, hw: [LX] }), P("settler", S0, "smile", 0, { side: { phase: 0, mirror: true, stand: true } })],
      subjects: [["the elder", head(E), 0.25]] }; },
  // ...on Christmas Eve. Nobody really knows.: the log church at night in the snow, its big windows warm with townsfolk in them, a lit
  // belfry with a golden bell and a cross over the door, pines all round (the pill LEGEND over the sky)
  knows: (s, f) => {
    const cam = move({ pos: Wd(1.2, 1.7, 3.0), look: Wd(0.2, 7.3, 26) }, { pos: Wd(1.0, 1.7, 4.4), look: Wd(0.2, 7.3, 26) }, f, s.a, s.b);
    return { light: "night", flatSun: true, dof: 0.02, focus: Wd(0, 2, 21), cam,
      subjects: [["the bell tower", Wd(0, 6.2, 21.35), 0.3]] }; },
  // In 1856, the Post Office accepted it: Santa Claus.: the new plank sign SANTA CLAUS stands over the cabin's door; the settler
  // (pointing up at it) and his wife, in profile, beam up at it from a low camera
  y1856: (s, f) => { const S0 = WOODS(-11.55, 4.22), Wf = WOODS(-12.1, 3.68);
    const cam = move({ pos: Wd(-8.6, 0.95, -0.4), look: Wd(-13.0, 1.8, 5.5) }, { pos: Wd(-8.9, 0.95, 0.0), look: Wd(-13.0, 1.8, 5.5) }, f, s.a, s.b);
    return { light: "woods", flatSun: true, dof: 0.04, focus: head(S0), cam,
      people: [P("settler", S0, "smile", 0, { side: { phase: 0, mirror: false, stand: true, point: add(S0, -0.9, 2.2, 2.0) } }), P("wife", Wf, "smile", -0.4, { side: { phase: 0, mirror: false, stand: true } })],
      fg: [{ kind: "signboard", p: Wd(-13.04, 2.45, 6.1), yaw: 0.35 }],
      subjects: [["the settler", head(S0), 0.25], ["the wife", head(Wf), 0.25], ["the sign", Wd(-13.04, 2.66, 6.1), 0.3]] }; },
  // Decades later, children's letters to Santa started arriving.: in the little post office a girl in a yellow coat stands close to
  // the counter holding her letter up in front of her chest with both hands; the postmaster behind the counter smiles at it
  letters: (s, f) => { const Mt = Rm(-0.3, 0, 1.9), Gl = Rm(0.35, 0, 0.45);
    const cam = move({ pos: Rm(0.15, 1.35, -3.3), look: Rm(0.1, 1.05, 1.3) }, { pos: Rm(0.15, 1.35, -3.0), look: Rm(0.1, 1.05, 1.3) }, f, s.a, s.b);
    // quick-fix: she holds the letter up beside her head (one arm raised to it), so it sits above the caption band and not over her chest
    const r = camRight(cam), tx = cam.pos[0] - Gl[0], tz = cam.pos[2] - Gl[2], tl = Math.hypot(tx, tz) || 1, cp = add(Gl, -r[0] * 0.37 + (tx / tl) * 0.2, 0.96, -r[2] * 0.37 + (tz / tl) * 0.2), hand = add(cp, 0, -0.12, 0);
    const card: Card = { kind: "kid", p: cp, spin: 0, s: 1.15 };
    return { light: "po", dof: 0.04, focus: card.p, cam,
      people: [P("martin", Mt, "smile", 0.3, { heading: PI }), P("girl", Gl, "beam", -0.3, { heading: PI, hw: [hand] })], cards: [card], grips: [hand],
      subjects: [["the postmaster", head(Mt), 0.25], ["the girl", head(Gl, 1.1), 0.2], ["the letter", card.p, 0.05]] }; },
  // The postmaster, James Martin, started writing back.: seen from the side, Martin stands at a tall writing desk in the post office
  // and writes a reply with a quill, a stack of the children's letters beside the sheet, heaps of letters on the floor in front
  martin: (s, f) => { const M0 = Rm(0.0, 0, 0.0), D = Rm(0.55, 0, 0.62), top = 0.904, hand = add(D, -0.1, top + 0.03, -0.2);
    const cam = move({ pos: Rm(0.0, 1.5, -5.0), look: Rm(0.25, 1.05, 0.0) }, { pos: Rm(0.0, 1.5, -4.6), look: Rm(0.25, 1.05, 0.0) }, f, s.a, s.b);
    return { light: "po", dof: 0.04, focus: add(M0, 0, 1.5, 0), cam,
      people: [P("martin", M0, "smile", 0, { side: { phase: 0, mirror: false, stand: true, carry: hand } })],
      fg: [{ kind: "wdesk", p: D, s: 1.2 }, { kind: "quill", p: add(D, -0.112, top + 0.006, -0.2) }, { kind: "stack", p: add(D, 0.26, top, -0.05), s: 1.2 }, { kind: "pile", p: Rm(0.45, 0, -1.0), w: 1.05 }, { kind: "pile", p: Rm(-0.55, 0, -0.8), w: 0.9 }],
      cards: [{ kind: "letter", p: add(D, -0.1, top + 0.004, -0.2), spin: 0, s: 1, flat: true }],
      subjects: [["Martin", add(M0, 0, 1.55, 0), 0.25]] }; },
  // Then Ripley's Believe It or Not put the little post office in newspapers nationwide.: a man in an overcoat and fedora reads
  // the newspaper on a snowy street in front of a house, grinning
  ripley: (s, f) => { const R0 = Vg(17.4, 0, 3.0);
    const cam = move({ pos: add(R0, 0.2, 1.0, -3.1), look: add(R0, 0.05, 1.0, 0) }, { pos: add(R0, 0.2, 1.0, -2.8), look: add(R0, 0.05, 1.0, 0) }, f, s.a, s.b);
    const h = held(cam, R0, "news", 1.03, 1.05);
    return { light: "village", dof: 0.04, focus: head(R0), cam,
      people: [P("reader", R0, "beam", 0, { heading: PI, hw: h.hw })], cards: [h.card], grips: h.grips,
      fg: [{ ...fgAt(cam, "hydrant", 2.5, 0.42), s: 0.6 }, { ...fgAt(cam, "sack", 2.4, -0.25), s: 0.6 }],
      subjects: [["the reader", head(R0), 0.25], ["the newspaper", h.card.p, 0.05]] }; },
  // Letters poured in, plus cards sent just for the Santa Claus postmark.: the post office swamped, from a high angle on his right: heaps of
  // envelopes rising on the counter and on the floor, mail sacks in front, Martin behind it holding up a card, delighted (the pill SANTA CLAUS POSTMARK)
  poured: (s, f) => { const Mt = Rm(0.2, 0, 1.9);
    const cam = move({ pos: Rm(-1.9, 1.95, -3.4), look: Rm(0.2, 0.95, 1.6) }, { pos: Rm(-1.7, 1.9, -3.0), look: Rm(0.2, 0.95, 1.6) }, f, s.a, s.b);
    const h = held(cam, Mt, "env", HOLD);
    return { light: "po", dof: 0.04, focus: head(Mt), cam,
      people: [P("martin", Mt, "beam", 0, { heading: PI, hw: h.hw })], cards: [h.card], grips: h.grips,
      fg: [{ kind: "pile", p: Rm(-1.0, 1.05, 1.25), w: 1.3 }, { kind: "pile", p: Rm(0.95, 1.05, 1.45), w: 1.2 },
        { kind: "pile", p: Rm(-0.45, 0, 0.05), w: 1.7 }, { kind: "sack", p: Rm(-0.85, 0, 0.8), yaw: 0.6 }, { kind: "sack", p: Rm(0.7, 0, 0.9), yaw: 1.0 }, { kind: "pile", p: Rm(0.55, 0, -0.1), w: 1.2 }],
      subjects: [["Martin", head(Mt), 0.25], ["the card", h.card.p, 0.05]] }; },
  // In 1931, with mail piling up,: the Washington office with its flag: the Postmaster General behind his desk between heaps of
  // letters, weary
  y1931: (s, f) => { const M = Vg(0.1, 0, 2.5);
    // quick-fix: a high camera on the street's right looks down on the postmaster among the heaps and sacks (the front-on porch picture is #1's and #21's)
    const cam = move({ pos: Vg(2.2, 3.6, -0.9), look: Vg(-0.1, 0.5, 3.3) }, { pos: Vg(1.9, 3.4, -0.5), look: Vg(-0.1, 0.5, 3.3) }, f, s.a, s.b);
    const sk = (x: number, z: number, yaw = 0, sc = 1.15): { kind: string; p: V3; yaw: number; s: number } => ({ kind: "sack", p: Vg(x, 0, z), yaw, s: sc });
    return { light: "village", dof: 0.03, focus: head(M), cam,
      people: [P("martin", M, "nervous", 0.3, { heading: PI })],
      fg: [sk(0.7, 3.5, 0.15), sk(0.3, 4.6, -0.2), sk(-0.25, 5.1, -0.15),
        { kind: "pile", p: Vg(0.7, 0, 0.9), w: 1.0 }, { kind: "pile", p: Vg(-0.8, 0, 1.0), w: 1.0 }, { kind: "pile", p: Vg(0.6, 0, 2.0), w: 0.9 }, { kind: "pile", p: Vg(-0.5, 0, 1.9), w: 0.8 }, { kind: "pile", p: Vg(0.0, 0, 0.2), w: 1.1 }],
      subjects: [["the sacks", Vg(0.7, 0.4, 3.5), 0.3], ["the postmaster", head(M), 0.25]] }; },
  // ...the Postmaster General, Walter Brown, announced the name would change to something more commonplace.: Brown by the flag
  // holds up his announcement, stern; then a closer angle
  brown: (s, f) => { const cut = innerCuts("brown")[0], late = f >= cut, B0 = late ? Rm(0.36, 0, 2.6) : Rm(0.1, 0, 2.6);
    const cam = late ? orbit({ a: cut, b: s.b }, f, B0, 3.6, -6, -2, 2.7, 2.6, 46, 1.13) : orbit({ a: s.a, b: cut }, f, B0, 3.6, -24, -18, 2.55, 2.45, 46, 1.13);
    const h = held(cam, B0, "letter", 1.02);
    return { light: "office", noPic: true, closeup: late, dof: 0.04, focus: head(B0), cam,
      people: [P("brown", B0, "firm", 0, { heading: PI - (((late ? -4 : -21) * PI) / 180), hw: h.hw })], cards: [h.card], grips: h.grips,
      fg: [{ kind: "pile", p: Rm(-0.1, DESK.y + 0.012, 1.55), w: 0.7 }],
      subjects: [["Brown", head(B0), 0.25], ["the announcement", h.card.p, 0.05]] }; },
  // Indiana fought back. Its senator, James Watson, the Senate majority leader, went straight to him.: Watson (light grey suit)
  // strides in from screen left toward Brown behind his desk; Brown looks up, nervous (the pill JAMES WATSON / senate majority leader)
  watson: (s, f) => { const u = smooth(u01(s, f) * 1.4), Wt = Rm(1.1 - 0.3 * u, 0, 0.85), B0 = Rm(0.0, 0, 2.5);
    const cam = std(s, f, Rm(0.5, 0, 0.85), 0, 4.0, 0.3);
    const walking = u < 0.999;
    return { light: "office", dof: 0.04, focus: head(Wt), cam,
      people: [P("watson", Wt, "firm", 0, { side: { phase: walking ? ph(f) : 0, mirror: true, stand: !walking } }), P("brown", B0, "nervous", 0.4, { heading: PI })],
      subjects: [["Watson", head(Wt), 0.25], ["Brown", head(B0), 0.25]] }; },
  // His message: the name must not be changed.: in front of the desk Watson hands Brown a paper; Watson firm, Brown nervous
  // (no words on screen)
  message: (s, f) => { const Wt = Rm(0.5, 0, 0.75), B0 = Rm(-0.35, 0, 0.85);
    const cam = std(s, f, L3(Wt, B0, 0.5), -0.5, 4.0);
    const x = swap(cam, Wt, B0, "letter", HOLD);
    return { light: "office", dof: 0.04, focus: x.card.p, cam,
      people: [P("watson", Wt, "firm", -0.3, { heading: PI, hw: [x.a] }), P("brown", B0, "nervous", 0.3, { heading: PI, hw: [x.b] })], cards: [x.card], grips: [x.a, x.b],
      subjects: [["Watson", head(Wt), 0.25], ["Brown", head(B0), 0.25], ["the paper", x.card.p, 0.05]] }; },
  // Protest letters piled up, and the Post Office backed down.: Brown behind his desk buried in heaps of letters and a heap
  // on the floor in front, weary
  protest: (s, f) => { const B0 = Rm(0, 0, 2.25), N = Rm(0.0, 0.795, 1.62);
    const cam = move({ pos: Rm(-1.5, 3.1, -2.5), look: Rm(0.0, 0.7, 2.0) }, { pos: Rm(-1.3, 3.0, -2.0), look: Rm(0.0, 0.7, 2.0) }, f, s.a, s.b);
    // quick-fix: the notice just lies on the desk, no hand dots on it (they read as ink blots)
    return { light: "office", dof: 0.04, focus: head(B0), cam,
      people: [P("brown", B0, "weary", 0, { heading: PI })], cards: [{ kind: "struck", p: N, spin: Math.PI + 0.3, s: 2.6, flat: true }],
      fg: [{ kind: "pile", p: Rm(-1.0, 0.78, 1.55), w: 1.1 }, { kind: "pile", p: Rm(1.05, 0.78, 1.6), w: 1.0 }, { kind: "pile", p: Rm(-0.75, 0.78, 2.0), w: 0.8 }, { kind: "pile", p: Rm(0.8, 0.78, 2.0), w: 0.7 },
        { kind: "pile", p: Rm(-0.3, 0, 0.5), w: 2.2 }],
      subjects: [["Brown", head(B0), 0.25], ["the notice", N, 0.05]] }; },
  // Santa Claus kept its name, and the letters never stopped.: seen from the street's left side, close, in profile on the post office
  // porch: Martin in the doorway hands a stack of letters to the mail carrier; mail sacks and spilled letters in the foreground (the pill NAME KEPT)
  kept: (s, f) => { const M = Vg(-0.55, PORCH, 7.3), C = Vg(0.36, PORCH, 7.3), mid = add(L3(M, C, 0.5), 0, 0.98, 0);
    const cam = move({ pos: Vg(0.6, 1.3, 3.2), look: Vg(-0.12, 1.52, 7.3) }, { pos: Vg(0.5, 1.3, 3.5), look: Vg(-0.12, 1.52, 7.3) }, f, s.a, s.b);
    return { light: "village", dof: 0.03, focus: mid, cam,
      people: [P("martin", M, "smile", 0, { y0: PORCH, side: { phase: 0, mirror: false, stand: true, carry: mid } }), P("carrier", C, "smile", 0, { y0: PORCH, side: { phase: 0, mirror: true, stand: true, carry: mid } })],
      fg: [{ kind: "stack", p: mid, s: 1.6 }, { kind: "sack", p: Vg(0.14, PORCH, 6.55), yaw: 0.3, s: 0.75 }, { kind: "pile", p: Vg(-0.1, PORCH, 6.3), w: 0.9 }, { kind: "sack", p: Vg(-0.4, PORCH, 6.7), yaw: 0.0, s: 0.75 }],
      subjects: [["the postmaster", head(M), 0.25], ["the carrier", head(C), 0.25], ["the letters", mid, 0.1]] }; },
  // Today, volunteer elves answer every letter that reaches the town, more than 20,000 a year.: today's letter room: two volunteers
  // at tables of letters, one reading a child's letter, one holding up an envelope; then closer on the reader
  // (the pill 20,000+ / letters a year)
  elves: (s, f) => { const cut = innerCuts("elves")[0], late = f >= cut, TB = 0.78;
    // round 3: a high camera looking down on the long table (letters and envelopes fill the bottom of the frame); each volunteer writes a
    // reply (pen in hand, a reply sheet in front, a finished stack beside it); the table is deep so its front edge is out of frame
    const E1 = Rm(0.32, 0, 2.06), E2 = Rm(-0.32, 0, 2.06);
    const cam = late ? move({ pos: Rm(-0.32, 3.0, -2.2), look: Rm(-0.32, 1.3, 2.06) }, { pos: Rm(-0.32, 2.95, -2.0), look: Rm(-0.32, 1.3, 2.06) }, f, cut, s.b)
      : move({ pos: Rm(-0.08, 2.5, -1.4), look: Rm(-0.08, 1.3, 2.06) }, { pos: Rm(-0.08, 2.45, -1.2), look: Rm(-0.08, 1.3, 2.06) }, f, s.a, cut);
    const writer = (E: V3, outer: number) => { const S = add(E, 0, TB + 0.012, -0.38), N = add(S, -0.03, 0.007, -0.02), W = add(N, 0, 0.185, 0.118), K = add(E, outer * 0.34, TB, -0.34);
      return { S, N, hw: [W, add(K, 0, 0.2, 0)] as V3[], K }; };
    const w1 = writer(E1, 1), w2 = writer(E2, 1);
    // the closer angle (after "that reaches") holds only the glasses volunteer, centred, so nobody is cut by the edge and the hats clear the pill
    const two = !late;
    return { light: "elves", dof: 0.04, focus: head(E2), cam,
      people: [...(two ? [P("elf1", E1, "smile", 0, { heading: PI, hw: w1.hw })] : []), P("elf2", E2, "beam", 0.2, { heading: PI, hw: w2.hw })],
      cards: [...(two ? [{ kind: "letter" as const, p: w1.S, spin: 0.12, s: 1.5, flat: true }] : []), { kind: "letter", p: w2.S, spin: -0.1, s: 1.5, flat: true }],
      fg: [...(two ? [{ kind: "pen", p: w1.N, s: 1 }, { kind: "stack", p: w1.K, s: 1.3 }] : []), { kind: "pen", p: w2.N, s: 1 }, { kind: "stack", p: w2.K, s: 1.3 },
        { kind: "pile", p: Rm(0.6, TB, 0.75), w: 1.0 }, { kind: "pile", p: Rm(-0.65, TB, 0.7), w: 0.9 }],
      subjects: [...(two ? [["the volunteer", head(E1), 0.25] as [string, V3, number]] : []), ["the volunteer", head(E2), 0.25]] }; },
  // So the Post Office made this town pick a new name, nearly took it away...: today's mail carrier walks along the snowy street
  // with a tub of letters toward the post office; ...and still delivers Santa's mail there.: at the post office's walk he turns
  // to us with the tub, smiling
  still: (s, f) => { const cut = innerCuts("still")[0], late = f >= cut, SS = 1.1;
    // round 3: a canvas mail sack slung over his shoulder (hanging behind him, its tied neck held in his hands at the shoulder), no tub;
    // a wider lens that half-follows him along the street, so the whole bag stays in frame and the U.S. MAIL board is never cut
    if (!late) { const u = u01({ a: s.a, b: cut }, f), C = Vg(-0.85 + 0.75 * u, 0, 2.2), K = add(C, -0.33, 0.72, 0.4), nk = add(K, 0, 0.7 * SS * 0.62, 0), cx = 0.5 * (C[0] - SET.village[0]) + 0.05;
      // quick-fix: a low camera looking up (the front-on eye-level porch is #1's; #14 is now a high angle)
      const cam = move({ pos: Vg(cx, 0.6, -1.75), look: Vg(cx, 1.5, 2.2), fov: 58 }, { pos: Vg(cx, 0.6, -1.55), look: Vg(cx, 1.5, 2.2), fov: 58 }, f, s.a, cut);
      return { light: "today", dof: 0.03, focus: head(C), cam,
        people: [P("carrier", C, "smile", 0, { side: { phase: ph(f), mirror: false, carry: nk } })],
        fg: [{ kind: "sackSling", p: K, s: SS }],
        subjects: [["the carrier", head(C), 0.25]] }; }
    const C = Vg(-2.8, 0, 4.4), cam = std({ a: cut, b: s.b }, f, C, 0, 3.8, 0.3, 1.2);
    const K = add(C, -0.36, 0.72, 0.42), nk = add(K, 0, 0.7 * SS * 0.62, 0);
    return { light: "today", dof: 0.03, focus: head(C), cam,
      people: [P("carrier", C, "beam", 0, { heading: PI, hw: [nk, add(C, 0.24, 0.82, 0)] })],
      fg: [{ kind: "sackSling", p: K, s: SS }],
      subjects: [["the carrier", head(C), 0.25]] }; },
  // Did you ever write a letter to Santa?: the carrier on the street turns to us, smiling (the end card:
  // the mascot walks in at the left and smacks Subscribe; the carrier right of middle in front of a house down the street (no
  // sign behind the card), face near 50 %, feet near the bottom fifth)
  end: (s, f) => { const C = Vg(-16.6, 0, 3.0);
    const cam = move({ pos: Vg(-16.1, 1.75, -2.6), look: Vg(-16.1, 1.65, 6) }, { pos: Vg(-16.1, 1.75, -2.3), look: Vg(-16.1, 1.65, 6) }, f, s.a, s.b);
    return { light: "today", dof: 0.03, focus: head(C), cam,
      people: [P("carrier", C, "beam", 0.3, { heading: PI })],
      subjects: [["the carrier", head(C), 0.25]] }; },
};

/** framing trims from the local framing check: dx slides the camera sideways (metres, + = to its right), dy moves only its
 *  aim up or down, z widens the lens */
const TRIM: Record<string, { dx?: number; dy?: number; z?: number; like?: string[] }> = { kept: { dx: 0.12 } };
const trim = (st: St3, g: string): St3 => { const t = TRIM[g]; if (!t) return st; const c = st.cam, r = camRight(c), dx = t.dx ?? 0;
  const pos = add(c.pos, r[0] * dx, 0, r[2] * dx), look = add(c.look, r[0] * dx, t.dy ?? 0, r[2] * dx);
  return { ...st, cam: { ...c, pos, look, fov: c.fov * (t.z ?? 1) }, likeOk: [...(st.likeOk ?? []), ...(t.like ?? [])] }; };
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = trim(SPECS[s.g](s, f), s.g), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, sw = SHAKE.sway * 0.0032 * Math.min(d, 60) * (st.closeup ? 0.3 : 1);
  return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
/** a sideways blur on the cuts that whip, and on the cuts inside a shot */
const WHIP = new Set(["hookB", "answer", "y1856", "ripley", "y1931", "elves"]);
/** cuts inside a shot (a new angle on the same moment), each on a caption group's start */
const INNER: Record<string, () => number> = { brown: () => G("announced"), elves: () => G("that reaches"), still: () => G("and still") };
export const innerCuts = (g: string): number[] => { const k = INNER[g]; if (!k) return []; const f = k(); return f > 0 ? [f] : []; };
export const whipAt = (s: ShotDef, f: number) => { const inner = innerCuts(s.g);
  return Math.max(WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0, ...inner.map((w) => Math.max(0, 1 - Math.abs(f - (w + 1)) / 3)), 0); };

// ---------------- name tags and stamps (Shorts: nothing important above y = 19.6 %) ----------------
// Every label's words are listed as verified in factcheck.md's "On-screen text" table, exactly.
export type Item = { strike?: boolean; noPop?: boolean; tail?: boolean; tailPx?: number; x?: number; key: string; kind: "stamp" | "pill" | "call"; text: string; sub?: string; f0: number; f1: number; y: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const S = (g: string) => SHOTS.find((x) => x.g === g)!.a;
/** the pill's second line size */
export const SUB = 58;
export const ITEMS = (): Item[] => ([
  { key: "santa", kind: "pill", text: "SANTA CLAUS, INDIANA", f0: S("hookA"), f1: B("hookA"), y: 21, size: 72 },
  { key: "santafe", kind: "pill", text: "SANTA FE", sub: "name taken", f0: G("indiana already"), f1: B("answer"), y: 21, size: 90 },
  { key: "eve", kind: "pill", text: "LEGEND", f0: S("knows"), f1: B("knows"), y: 21, size: 90 },
  { key: "1856", kind: "pill", text: "1856", sub: "santa claus post office", f0: S("y1856"), f1: B("y1856"), y: 21, size: 90 },
  { key: "martin", kind: "pill", text: "JAMES MARTIN", sub: "postmaster", f0: S("martin"), f1: B("martin"), y: 21, size: 80 },
  { key: "postmark", kind: "pill", text: "SANTA CLAUS POSTMARK", f0: G("plus cards"), f1: B("poured"), y: 21, size: 72 },
  { key: "1931", kind: "pill", text: "1931", f0: S("y1931"), f1: B("y1931"), y: 21, size: 90 },
  { key: "brown", kind: "pill", text: "WALTER BROWN", sub: "postmaster general", f0: S("brown"), f1: B("brown"), y: 21, size: 80 },
  { key: "watson", kind: "pill", text: "JAMES WATSON", sub: "senate majority leader", f0: G("its senator"), f1: B("watson"), y: 21, size: 80 },
  { key: "kept", kind: "pill", text: "NAME KEPT", f0: G("kept its"), f1: B("kept"), y: 21, size: 90 },
  { key: "20000", kind: "pill", text: "20,000+", sub: "letters a year", f0: G("more than"), f1: B("elves"), y: 17, size: 90 },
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
  muteGroups("santa claus", "indiana"),
  muteGroups("had a santa", "had a santa"),
  muteGroups("in 1856", "in 1856"),
  muteGroups("james martin", "james martin"),
  muteGroups("for the santa", "postmark"),
  muteGroups("in 1931", "in 1931"),
  muteGroups("the postmaster general", "walter brown"),
  muteGroups("james watson", "the senate"),
  muteGroups("more than", "20000"),
];
