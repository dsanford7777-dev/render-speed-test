// The plot to steal Lincoln's body: every shot's camera, cast and props, frame by frame. Cuts come from the narration
// (timeline.ts) and sit on caption group starts, so re-timing the voice re-times the shots. Sets are in place.ts; in each,
// cameras mostly sit on the -z side looking toward +z (world +x is screen LEFT). Lincoln is never shown: the coffin stays shut.
import type { Expr } from "../bridge/toon";
import { V3, FPS, Tb, Vg, Rm, groundY, SetKey, TOMB, SARC, PIT } from "./place";
import { TOTAL, words, wordAt } from "./timeline";
import { groupWords } from "../shared/capgroup";
import { SHAKE } from "../shared/shake";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
/** tombN / tombD: the cemetery by night (1876) or by day; today: the 1963 street; the rest are the room's dressings */
export type Light = "tombN" | "tombD" | "today" | "saloon" | "cell" | "court" | "cryptN" | "cryptW" | "crypt" | "crypt01" | "parlor";

/** the captions' tidy grouping (shared/capgroup.ts) and the phrases it must never split */
export const CAP_TIDY = { size: 55, width: 690, keep: ["abraham lincoln's", "steel cage", "two tons", "secret service", "marble sarcophagus", "empty sarcophagus", "fleetwood lindley", "springfield, illinois", "election night", "10 days later", "$75 coffin", "1 year", "lincoln's body", "robert"] };
export const GROUPS = groupWords(words(), [], FPS, CAP_TIDY);
export const GROUP_STARTS = GROUPS.map((g) => Math.ceil(g.s * FPS));
const snap = (f: number) => (f === 0 ? 0 : GROUP_STARTS.reduce((b, g) => (Math.abs(g - f) < Math.abs(b - f) ? g : b), GROUP_STARTS[0]));
/** the caption group that starts with these words (its first frame; -1 if none, never throws: Root imports every comp) */
const G = (head: string) => { const h = head.toLowerCase(); const g = GROUPS.find((x) => x.ws.map((w) => w.w.toLowerCase().replace(/[^\w'$-]/g, "")).join(" ").startsWith(h)); if (!g) return -1; return Math.ceil(g.s * FPS); };

// every cut on a caption group's start (no shot under 45 frames)
const W = (seg: number, w: string) => snap(wordAt(seg, w));
const CUTS: [string, number][] = [
  ["hookA", 0],                 // Abraham Lincoln's coffin sits in a steel cage,
  ["hookB", W(0, "sealed")],    // sealed in two tons of concrete...
  ["hookC", W(0, "because")],   // because somebody already tried to steal him.
  ["gang", W(1, "You")],        // You see, by 1876, Chicago counterfeiters
  ["engraver", W(1, "had")],    // had lost their engraver to prison.
  ["plan", W(2, "Their")],      // Their plan: steal Lincoln's body
  ["springfield", W(2, "from")],// from his tomb in Springfield, Illinois, and hold it for ransom.
  ["price", W(3, "The")],       // The price: $200,000,
  ["freed", W(3, "and")],       // and the engraver set free.
  ["election", W(4, "They")],   // They struck on election night. But one
  ["informer", W(5, "gang")],   // gang member was a Secret Service informer,
  ["waiting", W(5, "and")],     // and detectives were waiting in the dark.
  ["crack", W(6, "The")],       // The thieves cracked open the marble sarcophagus
  ["pull", W(6, "and")],        // and started pulling out the coffin.
  ["shot", W(7, "Then")],       // Then a detective's pistol went off by accident,
  ["away", W(7, "the")],        // the lawmen fired at each other, and the thieves got away.
  ["caught", W(8, "They")],     // They were caught 10 days later. But they weren't
  ["charged", W(8, "charged")], // charged with stealing a body. They got 1 year
  ["year", W(9, "for")],        // for trying to steal a $75 coffin.
  ["hid", W(10, "Lincoln's")],  // Lincoln's friends then hid the coffin inside the tomb,
  ["empty", W(10, "and")],      // and for years, visitors mourned at an empty sarcophagus.
  ["robert", W(11, "In")],      // In 1901, his son Robert insisted on the cage.
  ["opened", W(12, "But")],     // But first, they opened the coffin one last time, to be sure it was him.
  ["face", W(13, "His")],       // His face was still recognizable.
  ["boy", W(14, "Watching")],   // Watching was a teenage boy, Fleetwood Lindley, whose father guarded Lincoln's body.
  ["old", W(15, "He")],         // He lived until 1963: the last person known to have seen Abraham Lincoln's face.
  ["end", W(16, "Would")],      // Would you have wanted that last look? (the end card)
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
  side?: { phase: number; mirror: boolean; stride?: number; carry?: V3; carry2?: V3; stand?: boolean; kneel?: boolean; point?: V3; sit?: boolean } };
/** papers: a letter (the judge's sentence), the sketch of the tomb, the ransom note, a framed drawing of the tomb */
export type CardKind = "letter" | "sketch" | "note" | "framed" | "bank";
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
  /** the burial room: the sarcophagus lid pushed aside (0..1), its +x end panel off; the 1901 vault: concrete depth (m), the cage in it */
  lidAt?: [number, number, number];
  lidOpen?: number; lidTilt?: number; endOff?: boolean; /** crypt01: leave the dug pit out (plain floor) */ noPit?: boolean; fill?: number; cageIn?: boolean;
  /** the room's lamp (a lantern's light) at this point */
  lampAt?: V3;
  fg?: { kind: string; p: V3; yaw?: number; tilt?: number; w?: number; s?: number }[];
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
export const CARD_W: Record<CardKind, number> = { letter: 0.216, sketch: 0.216, note: 0.216, framed: 0.3, bank: 0.34 };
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


// ---- places ----
const HOLD = 1.12;
const TG = (x: number, z: number): V3 => gnd("tomb", Tb(x, 0, z));
/** the standard framing for a standing figure (or a pair's middle) at p: camera d m in front (-z), `side` m to screen left,
 *  1.5 m up, aimed so the feet land near 87 % (look 1.26 m above the feet at their distance); a push of `push` m in */
const std = (s: { a: number; b: number }, f: number, p: V3, side = 0, d = 4, push = 0.35, ly = 1.26, up = 1.5): Cam => {
  const a: Shot = { pos: add(p, side, up, -d), look: add(p, side * 0.25, ly, 0) };
  const b: Shot = { pos: add(a.pos, 0, 0, push), look: a.look };
  return move(a, b, f, s.a, s.b); };
const yawTo = (p: V3, c: Cam) => Math.atan2(c.pos[0] - p[0], c.pos[2] - p[2]);
/** a hand lantern held at a point (its bail's top) */
const lantern = (p: V3) => ({ kind: "lantern", p });
const SZ = SARC.z, PZ = PIT.z;
void TOMB;

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // Abraham Lincoln's coffin sits in a steel cage,: looking straight down into the vault dug in the burial room's floor (1901):
  // the shut black coffin inside its steel cage at the bottom, the stone walls lit (pill STEEL CAGE / 10 feet down)
  hookA: (s, f) => {
    const cam = move({ pos: Rm(0.2, 0.9, PZ - 0.4), look: Rm(0.2, -3.05, PZ + 0.02), roll: PI / 2, fov: 62 }, { pos: Rm(0.2, 0.6, PZ - 0.36), look: Rm(0.2, -3.05, PZ + 0.02), roll: PI / 2, fov: 62 }, f, s.a, s.b);
    return { light: "crypt01", cageIn: true, fill: 0, lampAt: Rm(0, 2.6, PZ - 0.3), dof: 0.01, focus: Rm(0, -2.5, PZ), cam,
      subjects: [["the coffin in its cage", Rm(0, -2.3, PZ), 0.3]] }; },
  // ...sealed in two tons of concrete...: from the vault's corner, wet concrete pours down a wooden chute and rises over the cage
  hookB: (s, f) => { const u = u01(s, f), fill = 0.28 + 0.3 * u;
    const cam = move({ pos: Rm(1.36, 1.8, PZ), look: Rm(-0.5, -1.7, PZ), fov: 56 }, { pos: Rm(1.36, 1.6, PZ), look: Rm(-0.5, -1.7, PZ), fov: 56 }, f, s.a, s.b);
    return { light: "crypt01", cageIn: true, fill, lampAt: Rm(0, 2.6, PZ - 0.3), dof: 0.01, focus: Rm(0, -3.05 + fill, PZ), cam,
      fg: [{ kind: "pour", p: Rm(-0.6, -0.3, PZ), yaw: PI / 2, w: 2.75 - fill }],
      subjects: [["the concrete", Rm(-0.6, -1.5, PZ), 0.7]] }; },
  // ...because somebody already tried to steal him.: 1876, night: at the tomb's lit grille door one thief holds his lantern up and works the
  // lock with his other hand while the second creeps along the granite front toward him
  hookC: (s, f) => { const u = u01(s, f), M0 = Tb(1.6, 0.34, 9.35), H0 = TG(4.2 - 0.6 * u, 8.3), LK = Tb(0.2, 1.11, 10.46);
    const cam = move({ pos: Tb(7.2, 1.5, 3.4), look: Tb(2.4, 1.25, 9.4) }, { pos: Tb(6.9, 1.5, 3.6), look: Tb(1.7, 1.25, 9.4) }, f, s.a, s.b);
    const r = camRight(cam), lp = add(M0, r[0] * 0.3, 1.38, r[2] * 0.3);
    return { light: "tombN", flatSun: true, dof: 0.02, focus: head(M0), cam,
      people: [P("mullen", M0, "set", 0, { y0: 0.34, extra: true, side: { phase: 0, mirror: true, stand: true, carry: lp, carry2: add(LK, 0.03, 0.02, 0) } }), P("hughes", H0, "set", 0, { side: { phase: ph(f, 0.05, 0.4), mirror: true, stride: 0.6 } })],
      fg: [lantern(lp), { kind: "pick", p: add(LK, 0.0, 0.0, -0.02), yaw: 0 }],
      subjects: [["the first thief", head(M0, 1.5), 0.25], ["the second thief", head(H0), 0.25], ["the door", Tb(0, 1.5, 10.2), 0.4]] }; },
  // You see, by 1876, Chicago counterfeiters...: the saloon: the gang's boss behind a table of fake banknotes holds one up, his
  // two men either side (pill 1876 / chicago counterfeiters)
  gang: (s, f) => { const Bs = Rm(0.17, 0, 1.25), Mu = Rm(0.9, 0, 1.0), Hu = Rm(-0.6, 0, 1.05);
    const cam = std(s, f, Rm(-0.05, 0, 1.1), 0, 6.2, 0.3, 1.0);
    const h = held(cam, Bs, "bank", HOLD, 1.15);
    return { light: "saloon", dof: 0.03, focus: head(Bs), cam,
      people: [P("boss", Bs, "sly", 0, { heading: PI, hw: h.hw }), P("mullen", Mu, "grin", -0.4, { heading: PI }), P("hughes", Hu, "grin", 0.4, { heading: PI })], cards: [h.card], grips: h.grips,
      fg: [{ kind: "table", p: Rm(0, 0, 0.35) }, { kind: "bills", p: Rm(0, 0.765, 0.3) }],
      subjects: [["the boss", head(Bs), 0.25], ["the money", Rm(0, 0.8, 0.3), 0.05]] }; },
  // ...had lost their engraver to prison.: the engraver in prison grey at his cell's barred door, one hand on a bar, weary
  engraver: (s, f) => { const E = Rm(-2.45, 0, 0.15);
    const cam = move({ pos: Rm(-0.7, 1.55, -3.2), look: Rm(-2.25, 1.25, 0.4) }, { pos: Rm(-0.8, 1.55, -2.95), look: Rm(-2.25, 1.25, 0.4) }, f, s.a, s.b);
    return { light: "cell", dof: 0.03, focus: head(E), cam,
      people: [P("engraver", E, "weary", -0.3, { heading: PI + 0.6, hw: [Rm(-3.08, 1.25, -0.06)] })],
      subjects: [["the engraver", head(E), 0.25]] }; },
  // Their plan: steal Lincoln's body: the boss holds up a pencil sketch of the tomb, talking; one of his men leans in to look
  plan: (s, f) => { const T = Rm(0, 0, 1.2), Bs = Rm(0.58, 0, 1.2), Hu = Rm(-0.58, 0, 1.2), sk = add(T, 0, 0.775, 0.02);
    const cam = { ...move({ pos: Rm(0.15, 2.1, -3.0), look: Rm(0, 1.05, 1.2) }, { pos: Rm(0.1, 2.0, -2.75), look: Rm(0, 1.05, 1.2) }, f, s.a, s.b), fov: 54 };
    return { light: "saloon", dof: 0.04, focus: sk, cam,
      people: [P("boss", Bs, "talk", 0, { side: { phase: 0, mirror: true, stand: true, point: add(sk, 0.17, 0, -0.1) } }), P("hughes", Hu, "smile", 0, { side: { phase: 0, mirror: false, stand: true, point: add(sk, -0.17, 0, -0.1) } })],
      cards: [{ kind: "sketch", p: sk, spin: PI, s: 2.4, flat: true }],
      fg: [{ kind: "rug", p: Rm(0, 0, 0.5), w: 3.6 }, { kind: "table", p: T }],
      subjects: [["the boss", head(Bs), 0.25], ["the sketch", sk, 0.05]] }; },
  // ...from his tomb in Springfield, Illinois, and hold it for ransom.: the whole tomb on its lawn in Oak Ridge Cemetery, the
  // obelisk on its granite base, headstones near the lens (pill SPRINGFIELD, ILLINOIS / lincoln's tomb)
  springfield: (s, f) => {
    const cam = move({ pos: Tb(-4.0, 1.6, -46), look: Tb(0, 15.0, 14) }, { pos: Tb(-3.2, 1.9, -44), look: Tb(0, 15.0, 14) }, f, s.a, s.b);
    return { light: "tombD", dof: 0.01, focus: Tb(0, 6, 14), cam, shadowR: 70,
      fg: [{ kind: "headstone", p: TG(-1.6, -34.0), yaw: 0.2 }, { kind: "headstone", p: TG(-4.0, -35.0), yaw: -0.15 }, { kind: "headstone", p: TG(-2.8, -31.0), yaw: 0.1 }],
      wholes: [["the tomb", Tb(-8.3, 0, 9.7), Tb(8.3, 20.0, 26.3)]],
      subjects: [["the tomb", Tb(0, 6.5, 10), 0.6], ["the obelisk", Tb(0, 13, 16.9), 0.6]] }; },
  // The price: $200,000,: close on the boss with the ransom note held up, sly (pill $200,000)
  price: (s, f) => { const Bs = Rm(-0.25, 0, 1.35);
    const cam = move({ pos: Rm(2.9, 1.3, -2.25), look: Rm(-0.25, 1.0, 1.35) }, { pos: Rm(2.75, 1.3, -2.1), look: Rm(-0.25, 1.0, 1.35) }, f, s.a, s.b);
    const r = camRight(cam), np = add(Bs, -r[0] * 0.36, 0.95, -r[2] * 0.36);
    return { light: "saloon", dof: 0.04, focus: head(Bs), cam,
      people: [P("boss", Bs, "sly", 0, { side: { phase: 0, mirror: false, stand: true, carry: np } })], cards: [{ kind: "note", p: add(np, 0, 0.09, 0), spin: 0, s: 1 }], grips: [np],
      subjects: [["the boss", head(Bs), 0.25], ["the note", np, 0.05]] }; },
  // ...and the engraver set free.: in his cell the engraver stands in the back corner under the high barred window (it sits above the pill), head turned and tilted up toward it, hopeful
  // (pill + the engraver freed)
  freed: (s, f) => { const E = Rm(-0.9, 0, 3.5);
    const cam = { ...move({ pos: Rm(-0.45, 1.3, -4.5), look: Rm(-0.45, 1.62, 3.5) }, { pos: Rm(-0.45, 1.3, -4.2), look: Rm(-0.45, 1.62, 3.5) }, f, s.a, s.b), fov: 38 };
    return { light: "cell", dof: 0.03, focus: head(E), cam,
      people: [P("engraver", E, "smile", -1, { heading: PI, facing: -1, headTilt: -13 })],
      subjects: [["the engraver", head(E), 0.25], ["the window", Rm(0, 3.05, 3.9), 0.3]] }; },
  // They struck on election night.: night: the two thieves and the third man of the gang walk up the path toward the tomb's door
  // (seen from the side, low and near), the lead thief's lantern in his hand (pill ELECTION NIGHT / nov. 7, 1876)
  election: (s, f) => { const u = u01(s, f), M0 = TG(1.3 - 0.5 * u, 7.3 + 1.0 * u), H0 = TG(1.7 - 0.5 * u, 6.1 + 1.0 * u), I0 = TG(2.1 - 0.5 * u, 4.9 + 1.0 * u);
    const cam = { ...move({ pos: Tb(7.8, 1.0, 3.9), look: Tb(0.6, 1.5, 6.3) }, { pos: Tb(7.6, 1.0, 4.4), look: Tb(0.5, 1.5, 6.8) }, f, s.a, s.b), fov: 50 };
    const r = camRight(cam), lp = add(M0, -r[0] * 0.3, 0.9, -r[2] * 0.3);
    return { light: "tombN", flatSun: true, dof: 0.02, focus: head(H0), cam,
      people: [P("mullen", M0, "set", 0, { side: { phase: ph(f, 0.05), mirror: false, carry: lp, stride: 0.6 } }), P("hughes", H0, "set", 0, { side: { phase: ph(f, 0.05, 0.3), mirror: false, stride: 0.6 } }), P("informer", I0, "set", 0, { side: { phase: ph(f, 0.05, 0.6), mirror: false, stride: 0.6 } })],
      fg: [lantern(lp), ...[[1.9, -0.55, 0.2], [2.1, 0.45, -0.15]].map(([d, sd, yw]) => ({ kind: "headstone", p: gnd("tomb", fgAt(cam, "headstone", d, sd).p), yaw: yw, s: 0.42 }))], shadowR: 70,
      subjects: [["the thieves", head(H0), 0.25], ["the third man", head(I0), 0.25], ["the lantern", lp, 0.1]] }; },
  // ...gang member was a Secret Service informer,: at the door the informer looks aside to us, uneasy, while a thief works the
  // grille's lock behind him (pill SECRET SERVICE / informer)
  informer: (s, f) => { const I0 = TG(1.2, 7.7), M0 = Tb(0.85, 0.34, 9.35), LK = Tb(0.2, 1.11, 10.46);
    const cam = std(s, f, I0, -0.6, 3.6, 0.2, 1.3, 1.35);
    return { light: "tombN", flatSun: true, dof: 0.03, focus: head(I0), cam,
      people: [P("informer", I0, "firm", 0.6, { heading: PI + 0.5 }), P("mullen", M0, "set", 0, { y0: 0.34, extra: true, side: { phase: 0, mirror: true, stand: true, carry: add(LK, 0.03, 0.02, 0), carry2: add(LK, 0.13, -0.07, 0) } })],
      fg: [{ kind: "pick", p: add(LK, 0.0, 0.0, -0.02), yaw: 0 }],
      subjects: [["the informer", head(I0), 0.25]] }; },
  // ...and detectives were waiting in the dark.: inside the dark burial room two lawmen crouch by the passage door, watching
  waiting: (s, f) => { const T0 = Rm(-1.95, 0, -0.9), K0 = Rm(-2.35, 0, -2.4);
    const cam = move({ pos: Rm(0.7, 1.0, -5.9), look: Rm(-1.9, 0.62, -1.6) }, { pos: Rm(0.55, 1.0, -5.65), look: Rm(-1.9, 0.62, -1.6) }, f, s.a, s.b);
    return { light: "cryptW", lampAt: Rm(-2.9, 1.5, -1.6), dof: 0.03, focus: head(K0, 0.75), cam,
      people: [P("tyrrell", T0, "set", 0, { side: { phase: 0, mirror: true, kneel: true } }), P("pink", K0, "set", 0, { side: { phase: 0, mirror: true, kneel: true } })],
      fg: [fgAt(cam, "crate", 1.45, -0.1, 0.5)],
      subjects: [["the Secret Service man", head(T0, 0.8), 0.25], ["the Pinkerton man", head(K0, 0.8), 0.25]] }; },
  // The thieves cracked open the marble sarcophagus: by lantern light one thief prises the marble lid aside with a crowbar, the
  // other holds the lantern up (pill MARBLE SARCOPHAGUS)
  crack: (s, f) => { const u = u01(s, f), Hu = Rm(2.6, 0, SZ - 0.85);
    const cam = move({ pos: Rm(4.5, 2.4, SZ - 5.4), look: Rm(1.15, 0.9, SZ - 0.2), fov: 52 }, { pos: Rm(4.4, 2.4, SZ - 5.2), look: Rm(1.15, 0.9, SZ - 0.2), fov: 52 }, f, s.a, s.b);
    // round 4: both hands on the bar, its tip angled down into the gap under the prised lid; the second thief's floating head is gone
    const T = Rm(1.06, 1.1, SZ - 0.45), dir: V3 = [-0.86, -0.45, 0.2], bar = add(T, -0.5 * dir[0], -0.5 * dir[1], -0.5 * dir[2]), gh = add(T, -0.62 * dir[0], -0.62 * dir[1], -0.62 * dir[2]), gh2 = add(T, -0.3 * dir[0], -0.3 * dir[1], -0.3 * dir[2]);
    return { light: "cryptW", lidTilt: 0.1 + 0.06 * smooth(u), lampAt: Rm(0.6, 2.2, SZ - 1.2), dof: 0.03, focus: Rm(1.3, 1.1, SZ), cam,
      people: [P("hughes", Hu, "set", 0, { lean: 0.12, side: { phase: 0, mirror: true, stand: true, carry: gh, carry2: gh2 } })],
      fg: [{ kind: "crowbar", p: bar, yaw: -2.912, tilt: -0.467 }, { ...fgAt(cam, "bag", 4.3, 0.15, 0.4), s: 1.5 }],
      subjects: [["the sarcophagus", Rm(0.5, 1.1, SZ - 0.53), 0.3], ["the thief with the crowbar", head(Hu), 0.25]] }; },
  // ...and started pulling out the coffin.: the end panel off, a thief hauls the black coffin out of the open end by its
  // handles; the other holds the lantern
  pull: (s, f) => { const u = smooth(u01(s, f)), xc = 1.75 + 0.2 * u, xe = xc + 0.975, Hu = Rm(xe + 0.38, 0, SZ - 0.05), Mu = Rm(0.75, 0, SZ + 0.95), lp = add(Mu, 0.3, 1.45, -0.2);
    // round 4: closer camera (no black void at the corners), the lid slid well back so the chest is open, no crate under the coffin
    const cam = move({ pos: Rm(4.5, 1.9, SZ - 4.3), look: Rm(2.25, 0.8, SZ), fov: 58 }, { pos: Rm(4.4, 1.9, SZ - 4.1), look: Rm(2.25, 0.8, SZ), fov: 58 }, f, s.a, s.b);
    return { light: "cryptN", lidAt: [-0.4, 0.95, 0.35], endOff: true, lampAt: add(lp, 0, 0.2, -0.3), dof: 0.03, focus: Rm(xc + 0.9, 0.8, SZ), cam,
      people: [P("hughes", Hu, "set", 0, { side: { phase: 0, mirror: true, stand: true, carry: Rm(xe + 0.04, 0.72, SZ - 0.12), carry2: Rm(xe + 0.04, 0.62, SZ + 0.1) } }), P("mullen", Mu, "set", 0.4, { heading: PI, hw: [lp] })],
      fg: [{ kind: "coffin", w: 2, p: Rm(xc, SARC.base + 0.08, SZ) }, { kind: "trunk", p: Rm(2.6, 0, SZ - 1.6), yaw: 0.25, s: 1.2 }, { kind: "crowbar", p: Rm(0.6, 0.02, SZ - 2.2), yaw: 0.5 }, { ...fgAt(cam, "rug", 2.3, -0.9, 0.2, 3.6), s: 1 }, { ...fgAt(cam, "bag", 2.4, -0.7, 0.3), s: 1.2 }, lantern(lp)],
      subjects: [["the coffin", Rm(xc + 1.1, 0.75, SZ - 0.32), 0.2], ["the thief", head(Hu), 0.25]] }; },
  // Then a detective's pistol went off by accident,: in the dark by the passage door a Pinkerton man's raised pistol flashes;
  // he jumps, startled (pill ACCIDENTAL SHOT)
  shot: (s, f) => { const K0 = Rm(-1.2, 0, -1.2), gp = add(K0, -0.55, 1.36, -0.04), g0 = G("pistol went"), fl = f >= g0 && f < g0 + 14, fp = add(gp, -0.6, 0.1, -0.05);
    const cam = std(s, f, K0, -2.0, 3.6, 0.2, 1.3, 1.45);
    return { light: "cryptW", lampAt: fl ? add(fp, 0.3, 0.1, -0.6) : Rm(-2.6, 1.7, -2.4), dof: 0.03, focus: head(K0), cam,
      people: [P("pink", K0, fl ? "shock" : "set", 0, { side: { phase: 0, mirror: true, stand: true, carry: gp, carry2: add(gp, 0.1, -0.1, 0.0) } })],
      fg: [{ ...fgAt(cam, "crate", 4.0, 0.15, 0.4), s: 0.7 }, { kind: "pistol", p: gp, yaw: PI, s: 1.6 }, ...(fl ? [{ kind: "flash", p: fp, yaw: yawTo(fp, cam), s: 1.1 }] : [])],
      subjects: [["the Pinkerton man", head(K0), 0.25]] }; },
  // ...the lawmen fired at each other, and the thieves got away.: outside, the two thieves run off across the lawn past the
  // tomb's front, flashes in the doorway behind them
  away: (s, f) => { const u = u01(s, f), t = f - s.a, run = (o: number) => ({ phase: (0.5 * (Math.floor((t + o) / 5) % 2)) % 1, mirror: false, stride: 1.5 });
    const M0 = TG(-0.45 + 0.8 * u, 3.0), H0 = TG(0.3 + 0.8 * u, 3.7);
    const win = (a: number, b: number) => t >= a && t < b, fa = win(0, 8) || win(30, 40), fb = win(12, 20) || win(34, 44);
    const L1 = TG(2.0, 6.9), L2 = TG(-1.25, 6.9), g1 = add(L1, -0.55, 1.4, -0.04), g2 = add(L2, 0.55, 1.4, -0.04);
    const cam: Cam = { pos: Tb(0.2, 1.9, -1.8), look: Tb(0.1, 0.55, 9.0), fov: 54, roll: 0 };
    return { light: "tombN", flatSun: true, dof: 0.02, focus: head(M0), cam,
      people: [P("tyrrell", L1, "shock", 0, { side: { phase: 0, mirror: true, stand: true, carry: g1, carry2: add(g1, 0.1, -0.1, 0) } }), P("pink", L2, "shock", 0, { side: { phase: 0, mirror: false, stand: true, carry: g2, carry2: add(g2, -0.1, -0.1, 0) } }),
        P("hughes", H0, "nervous", 0, { side: run(0) }), P("mullen", M0, "nervous", 0, { side: run(2) })],
      fg: [{ kind: "pistol", p: g1, yaw: PI, s: 1.6 }, { kind: "pistol", p: g2, yaw: 0, s: 1.6 },
        ...(fa ? [{ kind: "flash", p: add(g1, -0.6, 0.1, -0.1), yaw: yawTo(add(g1, -0.6, 0.1, -0.1), cam), s: 1.4 }] : []), ...(fb ? [{ kind: "flash", p: add(g2, 0.6, 0.1, -0.1), yaw: yawTo(add(g2, 0.6, 0.1, -0.1), cam), s: 1.4 }] : []),
        { kind: "headstone", p: fgAt(cam, "headstone", 2.3, 0.7, 0.2).p, yaw: 0.1, s: 0.5 }, { kind: "headstone", p: fgAt(cam, "headstone", 2.6, -0.8, -0.15).p, yaw: -0.1, s: 0.5 }],
      subjects: [["the first thief", head(M0), 0.25], ["the second thief", head(H0), 0.25]] }; },
  // They were caught 10 days later.: back in the saloon the Secret Service man has a thief by the shoulder (pill CAUGHT / 10 days later)
  caught: (s, f) => { const T0 = Rm(0.46, 0, 1.3), Mu = Rm(-0.3, 0, 1.25);
    const cam = move({ pos: Rm(-1.9, 1.4, -3.4), look: Rm(0.1, 1.6, 1.3) }, { pos: Rm(-1.8, 1.4, -3.25), look: Rm(0.1, 1.6, 1.3) }, f, s.a, s.b);
    return { light: "saloon", dof: 0.03, focus: head(Mu), cam, fg: [{ kind: "rug", p: Rm(0.1, 0, 0.3), w: 4.2 }],
      people: [P("tyrrell", T0, "firm", -0.4, { heading: PI - 0.3, hw: [Rm(-0.1, 1.24, 1.1)] }), P("mullen", Mu, "nervous", 0.3, { heading: PI + 0.2 })],
      subjects: [["the Secret Service man", head(T0), 0.25], ["the thief", head(Mu), 0.25]] }; },
  // ...charged with stealing a body.: in court the judge stands at his high bench with the charge in his hands, firm (pill NOT
  // CHARGED FOR THE BODY)
  charged: (s, f) => { const J = Rm(0, 0.45, 3.15);
    const cam = std(s, f, J, 0.2, 3.9, 0.3, 1.22);
    const h = held(cam, J, "letter", HOLD + 0.02);
    return { light: "court", dof: 0.03, focus: head(J), cam,
      people: [P("judge", J, "firm", 0, { heading: PI, hw: h.hw, y0: 0.45 })], cards: [h.card], grips: h.grips,
      subjects: [["the judge", head(J), 0.25], ["the charge", h.card.p, 0.05]] }; },
  // ...for trying to steal a $75 coffin.: the two thieves in prison grey in their cell, weary, seen from the cell's back corner so the barred door and cot are behind them (pill $75 COFFIN / 1 year in prison)
  year: (s, f) => { const Mu = Rm(-1.5, 0, 1.05), Hu = Rm(-1.1, 0, 0.6);
    const cam = move({ pos: Rm(2.6, 1.45, 3.7), look: Rm(-1.1, 1.33, 0.6) }, { pos: Rm(2.45, 1.45, 3.4), look: Rm(-1.1, 1.33, 0.6) }, f, s.a, s.b);
    return { light: "cell", dof: 0.03, focus: head(Mu), cam,
      people: [P("mullenP", Mu, "weary", -0.2, { heading: yawTo(Mu, cam) }), P("hughesP", Hu, "weary", 0.2, { heading: yawTo(Hu, cam) })],
      fg: [{ kind: "coffin", w: 2, yaw: 0.88, p: Rm(-2.6, 0.7, -0.9) }, { kind: "trestle", p: Rm(-2.6 + 0.45, 0, -0.9 - 0.54), yaw: 0.88 + PI / 2 }, { kind: "trestle", p: Rm(-2.6 - 0.45, 0, -0.9 + 0.54), yaw: 0.88 + PI / 2 }],
      subjects: [["the first thief", head(Mu), 0.25], ["the second thief", head(Hu), 0.25]] }; },
  // Lincoln's friends then hid the coffin inside the tomb,: by lantern light the custodian and a friend carry the shut coffin
  // across the dark burial room between them
  hid: (s, f) => { const u = smooth(u01(s, f)), xc = 0.15 - 0.3 * u, z = -2.3, Pw = Rm(xc - 1.36, 0, z), Fr = Rm(xc + 1.36, 0, z);
    const cam = { ...move({ pos: Rm(0.7, 3.5, -7.5), look: Rm(0.1, 0.3, -2.2) }, { pos: Rm(0.45, 3.5, -7.35), look: Rm(-0.1, 0.3, -2.2) }, f, s.a, s.b), fov: 62 };
    const ph2 = ph(f, 0.035), hy = 0.8, ex = 1.0;
    return { light: "cryptW", lampAt: Rm(xc - 0.2, 1.5, -4.3), dof: 0.03, focus: Rm(xc, 1.0, z), cam,
      people: [P("power", Pw, "set", 0, { side: { phase: 1 - ph2, mirror: true, stride: 0.5, carry: Rm(xc - ex, hy, z - 0.1), carry2: Rm(xc - ex, hy - 0.06, z + 0.1) } }), P("friend", Fr, "set", 0, { side: { phase: ph2, mirror: true, stride: 0.5, carry: Rm(xc + ex, hy, z - 0.1), carry2: Rm(xc + ex, hy - 0.06, z + 0.1) } })],
      fg: [{ kind: "coffin", w: 2, p: Rm(xc, 0.46, z) }, lantern(Rm(-0.55, SARC.base + SARC.h + SARC.lid + 0.36, SZ - 0.1)), { kind: "rug", p: Rm(0.2, 0, -4.1), w: 3.4 }, { kind: "crate", p: Rm(-1.0, 0, -4.6), yaw: 0.4, s: 0.9 }, { kind: "bag", p: Rm(1.1, 0, -4.7), yaw: 0.5, s: 1.3 }],
      subjects: [["the coffin", Rm(xc, 0.7, z - 0.34), 0.2], ["the custodian", head(Pw), 0.25], ["the friend", head(Fr), 0.25]] }; },
  // ...and for years, visitors mourned at an empty sarcophagus.: daylight in the burial room: a man and a woman in mourning stand
  // at the closed marble sarcophagus, heads bowed (seen from behind it) (pill EMPTY SARCOPHAGUS)
  empty: (s, f) => { const Vm = Rm(-2.0, 0, 1.6), Wd0 = Rm(0.9, 0, 2.5);
    const cam = { ...move({ pos: Rm(3.05, 3.1, 3.5), look: Rm(0.4, 1.2, 1.5) }, { pos: Rm(2.95, 3.05, 3.35), look: Rm(0.35, 1.2, 1.5) }, f, s.a, s.b), fov: 68 };
    return { light: "crypt", lampAt: Rm(0, 3.2, 1.0), dof: 0.03, focus: head(Vm), cam,
      people: [P("visitor", Vm, "sad", 0, { side: { phase: 0, mirror: false, stand: true } }), P("widow", Wd0, "sad", 0, { side: { phase: 0, mirror: true, stand: true, carry: Rm(0.75, 0.95, 2.1), carry2: Rm(0.7, 0.92, 2.0) } })],
      fg: [{ kind: "rug", p: Rm(2.0, 0, 3.0), w: 3.4 }],
      subjects: [["the sarcophagus", Rm(0, 1.15, SZ), 0.3], ["the visitor", head(Vm), 0.25], ["the woman", head(Wd0), 0.25]] }; },
  // In 1901, his son Robert insisted on the cage.: Robert Todd Lincoln at the vault's edge with his hand on the new steel cage,
  // firm (pill ROBERT TODD LINCOLN / son)
  robert: (s, f) => { const R0 = Rm(-1.3, 0, 0.05);
    const cam = std(s, f, Rm(-0.85, 0, 0.0), 0.0, 5.0, 0, 0.95, 2.3);
    return { light: "crypt01", lampAt: Rm(-0.5, 3.0, -1.0), dof: 0.03, focus: head(R0), cam,
      people: [P("robert", R0, "firm", -0.3, { heading: PI - 0.4, hw: [Rm(-0.88, 0.8, -0.1)] })],
      fg: [{ kind: "cage", p: Rm(-0.4, 0, -0.15), yaw: PI / 2, w: 1 }],
      wholes: [["the cage", Rm(-0.85, 0, -1.3), Rm(0.05, 0.8, 1.0)]],
      subjects: [["Robert", head(R0), 0.25], ["the cage", Rm(-0.4, 0.8, 0.9), 0.2]] }; },
  // But first, they opened the coffin one last time, to be sure it was him.: 1901: the shut coffin on two trestles; the plumber at
  // its end with his hands on the lid; Fleetwood's father and an official stand behind it, looking down (pill SEPT. 26, 1901 /
  // last look). The coffin is never shown open.
  opened: (s, f) => { const C = Rm(0, 0.7, -1.7), Pl = Rm(1.35, 0, -1.75), Jo = Rm(0.6, 0, -0.95), Of = Rm(-0.3, 0, -1.0);
    const cam = orbit(s, f, Rm(0.3, 0, -1.4), 5.0, -6, 6, 2.8, 2.6, 54, 1.2);
    return { light: "crypt01", lampAt: Rm(0, 3.0, -2.2), dof: 0.03, focus: head(Jo), cam,
      people: [P("plumber", Pl, "set", 0, { side: { phase: 0, mirror: true, stand: true, carry: Rm(0.86, 1.3, -1.8), carry2: Rm(0.82, 1.3, -1.6) } }), P("joseph", Jo, "sad", 0.2, { heading: PI, headTilt: 0.12 }), P("official", Of, "sad", -0.2, { heading: PI, headTilt: 0.12 })],
      fg: [{ kind: "rug", p: Rm(0.3, 0, -3.2), w: 4.4 }, { kind: "bag", p: Rm(-0.9, 0, -3.3), yaw: 0.5 }, { kind: "trestle", p: Rm(0.6, 0, -1.7), yaw: PI / 2 }, { kind: "trestle", p: Rm(-0.6, 0, -1.7), yaw: PI / 2 }, { kind: "coffin", w: 2, p: C }],
      subjects: [["the coffin", add(C, 0, 0.35, -0.34), 0.2], ["the father", head(Jo), 0.25], ["the official", head(Of), 0.25], ["the plumber", head(Pl), 0.25]] }; },
  // His face was still recognizable.: close on the two witnesses looking down into the coffin, solemn
  face: (s, f) => { const C = Rm(0, 0.7, -1.7), Jo = Rm(-1.12, 0, -1.7), Of = Rm(1.12, 0, -1.7);
    const cam = move({ pos: Rm(0.0, 3.6, -5.5), look: Rm(0, -0.95, -1.7), fov: 70 }, { pos: Rm(0.0, 3.5, -5.2), look: Rm(0, -0.95, -1.7), fov: 70 }, f, s.a, s.b);
    return { light: "crypt01", noPit: true, lampAt: Rm(0, 3.0, -2.6), dof: 0.04, focus: C, cam,
      people: [P("joseph", Jo, "sad", 0, { side: { phase: 0, mirror: false, stand: true, carry: Rm(-1.02, 0.98, -1.8), carry2: Rm(-1.0, 0.96, -1.6) } }), P("official", Of, "sad", 0, { side: { phase: 0, mirror: true, stand: true, carry: Rm(1.02, 0.98, -1.8), carry2: Rm(1.0, 0.96, -1.6) } })],
      fg: [{ kind: "rug", p: Rm(0.3, 0, -3.4), w: 4.4 }, { kind: "coffin", w: 3, p: C }, { kind: "trestle", p: Rm(0.6, 0, -1.7), yaw: PI / 2 }, { kind: "trestle", p: Rm(-0.6, 0, -1.7), yaw: PI / 2 }],
      subjects: [["the father", head(Jo), 0.25], ["the official", head(Of), 0.25]] }; },
  // Watching was a teenage boy, Fleetwood Lindley,: the boy beside his father at the coffin, the father's hand on his shoulder;
  // then closer on the boy (pill FLEETWOOD LINDLEY over him)
  boy: (s, f) => { const By = Rm(1.72, 0, -1.55), Jo = Rm(1.16, 0, -1.78), cut = innerCuts("boy")[0], late = f >= cut;
    const cam = late ? std({ a: cut, b: s.b }, f, L3(By, Jo, 0.42), 0, 3.3, 0, 0.8, 1.15) : std({ a: s.a, b: cut }, f, L3(By, Jo, 0.5), 0, 3.6, 0.2, 1.3, 1.5);
    return { light: "crypt01", lampAt: Rm(0, 3.0, -2.2), closeup: late, dof: 0.04, focus: head(By, 1.0), cam,
      people: [P("boy", By, "sad", 0.3, { heading: PI, headTilt: 0.12 }), P("joseph", Jo, "sad", -0.3, { heading: PI, hw: [Rm(1.6, 0.84, -1.85)] })],
      fg: [{ kind: "rug", p: Rm(1.4, 0, -2.0), w: 3.4 }, { kind: "coffin", p: Rm(-1.3, 0.7, -1.1) }, { kind: "trestle", p: Rm(-0.6, 0, -1.1), yaw: PI / 2 }, { kind: "trestle", p: Rm(-2.0, 0, -1.1), yaw: PI / 2 }],
      subjects: [["the boy", head(By, 1.0), 0.2], ["the father", head(Jo), 0.25]] }; },
  // He lived until 1963: Fleetwood Lindley as an old man in his parlour holds up a framed drawing of the tomb, a gentle smile
  // (pill 1963); then closer
  old: (s, f) => { const O = Rm(0.3, 0, 2.0), cut = innerCuts("old")[0], late = f >= cut;
    const cam = late ? std({ a: cut, b: s.b }, f, add(O, 0.25, 0, 0), -0.65, 2.4, 0.15, 1.3) : std({ a: s.a, b: cut }, f, add(O, -0.14, 0, 0), 0.3, 3.5, 0.3, 1.2);
    const h = held(cam, O, "framed", late ? HOLD - 0.1 : HOLD - 0.1);
    return { light: "parlor", closeup: late, dof: 0.04, focus: head(O), cam,
      people: [P("oldfleet", O, "smile", 0, { heading: PI, hw: h.hw })], cards: [h.card], grips: h.grips,
      fg: [{ kind: "rug", p: Rm(0.3, 0, 0.9), w: 2.6 }],
      subjects: [["Fleetwood Lindley", head(O), 0.25], ...(late ? [] : [["the drawing", h.card.p, 0.05] as [string, V3, number]])] }; },
  // Would you have wanted that last look?: the old man on the front walk of his house, smiling (the end card: the mascot walks in
  // at the left and smacks Subscribe; he stands right of middle, face near 50 %, between two houses so none is cut)
  end: (s, f) => { const O = Vg(8.65, 0, 3.0);
    const cam = move({ pos: Vg(8.9, 1.75, -1.7), look: Vg(8.9, 1.5, 6) }, { pos: Vg(8.9, 1.75, -1.45), look: Vg(8.9, 1.5, 6) }, f, s.a, s.b);
    return { light: "today", flatSun: true, dof: 0.03, focus: head(O), cam,
      people: [P("oldfleet", O, "smile", 0.3, { heading: PI })],
      subjects: [["Fleetwood Lindley", head(O), 0.25]] }; },
};

/** framing trims from the local framing check: dx slides the camera sideways (metres, + = to its right), dy moves only its
 *  aim up or down, z widens the lens */
const TRIM: Record<string, { dx?: number; dy?: number; z?: number; like?: string[] }> = {
  engraver: { dx: 0.3 }, springfield: { dy: -5 }, freed: { dy: 0.13, z: 1.15 },
  election: { z: 1.12 }, informer: { dx: 0.3 }, waiting: { dx: 0.55 }, opened: { dx: -0.08, z: 1.1 },
  empty: {}, plan: { z: 1.2 }, hid: { z: 1.1, dx: 0.2, dy: -1.1 }, face: { dx: 0.08, z: 1.1 }, boy: { dx: 0.2 },
};
const trim = (st: St3, g: string): St3 => { const t = TRIM[g]; if (!t) return st; const c = st.cam, r = camRight(c), dx = t.dx ?? 0;
  const pos = add(c.pos, r[0] * dx, 0, r[2] * dx), look = add(c.look, r[0] * dx, t.dy ?? 0, r[2] * dx);
  return { ...st, cam: { ...c, pos, look, fov: c.fov * (t.z ?? 1) }, likeOk: [...(st.likeOk ?? []), ...(t.like ?? [])] }; };
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = trim(SPECS[s.g](s, f), s.g), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, sw = SHAKE.sway * 0.0032 * Math.min(d, 60) * (st.closeup ? 0.3 : 1);
  return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
/** a sideways blur on the cuts that whip, and on the cuts inside a shot */
const WHIP = new Set(["hookB", "gang", "springfield", "election", "caught", "hid", "robert"]);
/** cuts inside a shot (a new angle on the same moment), each on a caption group's start */
const INNER: Record<string, () => number> = { boy: () => G("whose father"), old: () => G("person known") };
export const innerCuts = (g: string): number[] => { const k = INNER[g]; if (!k) return []; const f = k(); return f > 0 ? [f] : []; };
export const whipAt = (s: ShotDef, f: number) => { const inner = innerCuts(s.g);
  return Math.max(WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0, ...inner.map((w) => Math.max(0, 1 - Math.abs(f - (w + 1)) / 3)), 0); };


// ---------------- labels: every text is listed as verified in factcheck.md ("On-screen text") ----------------
export type Item = { strike?: boolean; noPop?: boolean; tail?: boolean; tailPx?: number; tailX?: number; x?: number; key: string; kind: "stamp" | "pill" | "call"; text: string; sub?: string; f0: number; f1: number; y: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const S = (g: string) => SHOTS.find((x) => x.g === g)!.a;
/** the sub line's size */
export const SUB = 58;
export const ITEMS = (): Item[] => ([
  { key: "cage", kind: "pill", text: "STEEL CAGE", sub: "10 feet down", f0: S("hookA"), f1: B("hookA"), y: 21, size: 90 },
  { key: "1876", kind: "pill", text: "1876", sub: "Chicago counterfeiters", f0: G("by 1876"), f1: B("gang"), y: 21, size: 90 },
  { key: "tomb", kind: "pill", text: "SPRINGFIELD, ILLINOIS", sub: "Lincoln's tomb", f0: S("springfield"), f1: B("springfield"), y: 21, size: 72 },
  { key: "price", kind: "pill", text: "$200,000", f0: G("$200000"), f1: B("price"), y: 21, size: 90 },
  { key: "freed", kind: "pill", text: "+ THE ENGRAVER FREED", f0: S("freed"), f1: B("freed"), y: 21, size: 72 },
  { key: "night", kind: "pill", text: "ELECTION NIGHT", sub: "Nov. 7, 1876", f0: S("election"), f1: B("election"), y: 21, size: 80 },
  { key: "ss", kind: "pill", text: "SECRET SERVICE", sub: "informer", f0: S("informer"), f1: B("informer"), y: 21, size: 80 },
  { key: "marble", kind: "pill", text: "MARBLE SARCOPHAGUS", f0: S("crack"), f1: B("crack"), y: 21, size: 72 },
  { key: "shot", kind: "pill", text: "ACCIDENTAL SHOT", f0: S("shot"), f1: B("shot"), y: 21, size: 80 },
  { key: "caught", kind: "pill", text: "CAUGHT", sub: "10 days later", f0: S("caught"), f1: B("caught"), y: 21, size: 90 },
  { key: "charged", kind: "pill", text: "NOT CHARGED FOR THE BODY", f0: S("charged"), f1: B("charged"), y: 21, size: 66 },
  { key: "coffin75", kind: "pill", text: "$75 COFFIN", sub: "1 year in prison", f0: S("year"), f1: B("year"), y: 21, size: 90 },
  { key: "empty", kind: "pill", text: "EMPTY SARCOPHAGUS", f0: S("empty"), f1: B("empty"), y: 21, size: 72 },
  { key: "robert", kind: "pill", text: "ROBERT TODD LINCOLN", sub: "son", f0: G("his son"), f1: B("robert"), y: 21, size: 72 },
  { key: "1901", kind: "pill", text: "SEPT. 26, 1901", sub: "last look", f0: S("opened"), f1: B("opened"), y: 21, size: 80 },
  { key: "lindley", kind: "pill", tail: true, tailPx: 280, tailX: -115, text: "FLEETWOOD LINDLEY", f0: S("boy"), f1: G("whose father"), y: 28, size: 72 },
  { key: "1963", kind: "pill", text: "1963", f0: G("until 1963"), f1: G("person known"), y: 21, size: 90 },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, f0: Math.max(i.f0, shotAt(i.f1 - 1).a) })).map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }))
  .map((i) => { const n = Math.max(i.text.length, (i.sub ?? "").length * 0.85), fit = i.kind === "stamp" ? Math.min(i.size ?? 160, 700 / (n * 0.75)) : i.kind === "pill" ? Math.min(i.size ?? 66, 840 / (i.text.length * 0.68)) : Math.min(i.size ?? 130, 960 / (n * 0.7));
    const halfPx = i.kind === "stamp" ? (fit + 80) / 2 + 24 : i.kind === "pill" ? (fit * 1.05 + (i.sub ? SUB * 1.1 : 0) + 60) / 2 : fit / 2;
    return { ...i, y: Math.max(i.y, 19.6 + (halfPx / 1920) * 100) }; });
/** caption groups whose words a label already says are left out of the captions */
const grp = (a: number) => { const i = GROUP_STARTS.indexOf(snap(a)); return GROUP_STARTS[i]; };
const grpEnd = (a: number) => { const i = GROUP_STARTS.indexOf(snap(a)); return GROUP_STARTS[i + 1] ?? TOTAL; };
/** one frame early at both ends (a word starting in a frame's first half must not slip past the mute) */
const muteGroups = (g0: string, g1: string): [number, number] => [grp(G(g0)) - 1, grpEnd(G(g1)) - 1];
export const CAPTION_MUTE: [number, number][] = [
  muteGroups("in a steel", "in a steel"),
  muteGroups("by 1876", "by 1876"),
  muteGroups("in springfield", "illinois"),
  muteGroups("$200000", "$200000"),
  muteGroups("on election", "on election"),
  muteGroups("a secret", "informer"),
  muteGroups("the marble", "the marble"),
  muteGroups("10 days", "10 days"),
  muteGroups("a $75", "a $75"),
  muteGroups("at an empty", "at an empty"),
  muteGroups("fleetwood", "fleetwood"),
  muteGroups("until 1963", "until 1963"),
];
