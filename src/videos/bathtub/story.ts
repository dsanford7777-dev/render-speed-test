// The lost bomb off Bathtub Island: every shot's camera, cast and props, frame by frame. Cuts come from the narration
// (timeline.ts) and sit on caption group starts, so re-timing the voice re-times the shots. Sets are in place.ts; in each,
// cameras mostly sit on the -z side looking toward +z (world +x is screen LEFT). No explosion is ever shown: the bomb never
// went off and nobody was hurt.
import type { Expr } from "../bridge/toon";
import { V3, FPS, Co, Ba, Cu, Rm, Bd, CK, BOMB, BEDPOSE, groundY, coastY, SET, SetKey } from "./place";
import { TOTAL, words, wordAt } from "./timeline";
import { groupWords } from "../shared/capgroup";
import { SHAKE } from "../shared/shake";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
/** coastN / coastD / today: the coast by night (1958), by day (1958, 2004) or today; cockpit: the B-47's cockpit by night;
 *  baseN / baseD: Hunter AFB; cut: the cut-away of the sound's floor; af58 / pent / brief: the office's three dressings */
export type Light = "coastN" | "coastD" | "today" | "baseN" | "baseD" | "cut" | "bed" | "cockpit" | "af58" | "pent" | "brief";

/** the captions' tidy grouping (shared/capgroup.ts) and the phrases it must never split */
export const CAP_TIDY = { size: 55, width: 690, keep: ["hydrogen bomb", "georgia beach", "air force", "b-47 bomber", "a mark 15", "fighter jet", "training flight", "howard richardson", "crippled plane", "four tons", "wassaw sound", "tybee island", "distinguished flying cross", "navy men", "hand-held sonar", "10 weeks", "irretrievably lost", "15 feet", "strange part", "official papers", "nuclear capsule", "complete weapon", "pentagon official", "radiation detectors", "unusual radiation", "natural minerals", "retired pilot's", "in 1966", "in 2004", "in 1958", "dud or not", "practice mission"] };
export const GROUPS = groupWords(words(), [], FPS, CAP_TIDY);
export const GROUP_STARTS = GROUPS.map((g) => Math.ceil(g.s * FPS));
const snap = (f: number) => (f === 0 ? 0 : GROUP_STARTS.reduce((b, g) => (Math.abs(g - f) < Math.abs(b - f) ? g : b), GROUP_STARTS[0]));
/** the caption group that starts with these words (its first frame; -1 if none, never throws: Root imports every comp) */
const G = (head: string) => { const h = head.toLowerCase(); const g = GROUPS.find((x) => x.ws.map((w) => w.w.toLowerCase().replace(/[^\w'$-]/g, "")).join(" ").startsWith(h)); if (!g) return -1; return Math.ceil(g.s * FPS); };

// every cut on a caption group's start (no shot under 45 frames)
const W = (seg: number, w: string) => snap(wordAt(seg, w));
const CUTS: [string, number][] = [
  ["hookA", 0],                 // There's a hydrogen bomb in the mud off
  ["hookB", G("a georgia")],    // a Georgia beach... and the Air Force chose to leave it.
  ["night", W(1, "You")],       // You see, one winter night in 1958,
  ["b47", W(1, "B-47")],        // a B-47 bomber on a practice mission carried a Mark 15.
  ["f86", W(2, "A")],           // A fighter jet on a training flight clipped its wing.
  ["chute", W(3, "The")],       // The fighter pilot ejected and survived.
  ["cockpit", W(4, "Pilot")],   // Pilot Howard Richardson had a crippled plane
  ["wing", W(4, "and")],        // and almost four tons of bomb.
  ["feared", W(5, "He")],       // He feared it would tear through the plane on landing.
  ["drop", W(6, "So")],         // So over Wassaw Sound, off Bathtub Island, he let it go.
  ["medal", W(7, "He")],        // He landed the bomber in Savannah and won the Distinguished Flying Cross.
  ["search", W(8, "About")],    // About 100 Navy men searched with hand-held sonar for nearly 10 weeks.
  ["lost", W(9, "The")],        // The bomb was declared irretrievably lost.
  ["silt", W(10, "It's")],      // It's probably buried up to 15 feet in silt.
  ["strange", W(11, "Here's")], // Here's the strange part: two official papers disagree on what's inside.
  ["receipt", W(12, "The")],    // The pilot's receipt for the bomb has the word "simulated" written on it.
  ["capsule", W(13, "The")],    // The Air Force says no nuclear capsule was on board, so it can't go nuclear.
  ["pent", W(14, "But")],       // But in 1966, a Pentagon official wrote to Congress that it was a complete weapon, capsule and all.
  ["mistaken", W(15, "He")],    // He reportedly later said he'd been mistaken.
  ["duke", W(16, "In")],        // In 2004, a retired pilot's radiation detectors found unusual radiation in the sound.
  ["minerals", W(17, "The")],   // The Air Force traced it to natural minerals.
  ["still", W(18, "Dud")],      // Dud or not, it's still down there. Should they
  ["end", W(19, "dig")],        // dig it up, or leave it alone? (the end card)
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
/** papers: the custody receipt (1958), the Pentagon's 1966 letter, the Air Force's "lost" report, a plain letter */
export type CardKind = "receipt" | "receiptC" | "letter66" | "lost" | "letter";
export type Card = { kind: CardKind; p: V3; spin: number; s: number; flat?: boolean; wall?: boolean };
export type St3 = {
  light: Light;
  /** underwater murk for this picture: the fog's near and far distances (m) */
  murk?: [number, number];
  /** switch the sun's shadow map off for this picture (no shadow-box wedges, no hard shadow slashes) */
  flatSun?: boolean;
  /** a still sound: the coast's waves nearly flat, so the waterline stays where it is (no sand edge sliding under a figure's feet) */
  calm?: boolean;
  /** the cockpit: hide the near (+x) wall (a cut-away: the pilot, seat, wheel and floor show whole) */
  cutNear?: boolean;
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number; sun?: V3;
  people?: Person3[]; subjects?: [string, V3, number][];
  cards?: Card[];
  /** hands on a held card: ink dots at these points (the holder's hands end there too) */
  grips?: V3[];
  /** things that must be whole in frame or fully out (name, min corner, max corner) */
  wholes?: [string, V3, V3][];
  /** the room's lamp at this point */
  lampAt?: V3;
  fg?: { kind: string; p: V3; yaw?: number; pitch?: number; roll?: number; w?: number; s?: number }[];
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
export const CARD_W: Record<CardKind, number> = { receipt: 0.216, receiptC: 0.216, letter66: 0.216, lost: 0.216, letter: 0.216 };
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
/** a point on the coast's sand (ground height filled in) */
const CG = (x: number, z: number): V3 => gnd("coast", Co(x, 0, z));
/** the standard framing for a standing figure (or a pair's middle) at p: camera d m in front (-z), `side` m to screen left,
 *  `up` m up, aimed `ly` m above the feet; a push of `push` m in */
const std = (s: { a: number; b: number }, f: number, p: V3, side = 0, d = 4, push = 0.35, ly = 1.26, up = 1.5): Cam => {
  const a: Shot = { pos: add(p, side, up, -d), look: add(p, side * 0.25, ly, 0) };
  const b: Shot = { pos: add(a.pos, 0, 0, push), look: a.look };
  return move(a, b, f, s.a, s.b); };
const yawTo = (p: V3, c: Cam) => Math.atan2(c.pos[0] - p[0], c.pos[2] - p[2]);
void yawTo; void between; void swap; void orbit; void fgAt; void midOf; void ph;

// ---- the night flight (Feb 5, 1958): the B-47 flies toward -x (screen right from the beach) over the sound ----
const WEST = -PI / 2;
/** the bomber's middle at frame f: one steady track through shots night .. wing (40 m/s, so it stays in frame) */
const PB = (f: number): V3 => Co(100 - (40 * (f - 134)) / 30, 160, 250);
/** the drop run over the sound */
const PD = (f: number): V3 => Co(13 - (8 * (f - 588)) / 30, 16, 62);
const plane = (kind: string, p: V3, yaw = WEST, pitch = 0, roll = 0) => ({ kind, p, yaw, pitch, roll });
/** a B-47 flying toward -x: its box (nose to tail along x, wing tip to tip along z) */
const B47BOX = (p: V3): [V3, V3] => [add(p, -16.8, -1.8, -17.6), add(p, 16.8, 6.9, 17.6)];
void B47BOX;
/** a B-47 flying toward -x: small boxes round its nose, tail, wing tips and fin top (whole in frame or fully out) */
const B47KEYS = (p: V3, name = "the bomber"): [string, V3, V3][] => ([[-16.6, 0, 0], [16.6, 0, 0], [9.7, 0.95, 17.5], [9.7, 0.95, -17.5], [15.5, 6.7, 0]] as V3[])
  .map((k) => [name, add(p, k[0] - 0.6, k[1] - 0.6, k[2] - 0.6), add(p, k[0] + 0.6, k[1] + 0.6, k[2] + 0.6)] as [string, V3, V3]);
/** the cockpit's seat (hip) point and the wheel */
const SEAT = add(CK, 0, 0.52, -0.1), WHEEL = add(CK, 0, 0.92, 0.32);

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // There's a hydrogen bomb in the mud off...: on the sound's floor, a camera low in the murk: the Mark 15 lies in the silt, its
  // blunt nose sunk in a mound with a soft shadow under it, its finned tail up; the mud runs away behind it to haze, ripples,
  // shells and weed round it (pill MARK 15 / hydrogen bomb)
  hookA: (s, f) => {
    const cam = move({ pos: Bd(-2.6, 0.72, -11.0), look: Bd(0.0, 0.5, 0) }, { pos: Bd(-2.1, 0.7, -10.2), look: Bd(0.0, 0.52, 0) }, f, s.a, s.b);
    return { light: "bed", flatSun: true, dof: 0.01, focus: Bd(0, BEDPOSE.y, 0), cam,
      fg: [{ kind: "mk15", p: Bd(BEDPOSE.x, BEDPOSE.y, BEDPOSE.z), yaw: BEDPOSE.yaw, pitch: BEDPOSE.pitch }],
      subjects: [["the bomb", Bd(0, BEDPOSE.y, 0), 0.9]] }; },
  // ...a Georgia beach... and the Air Force chose to leave it.: Bathtub's beach by day; an Air Force officer stands at the water's
  // edge in profile, looking and pointing out at the sound; sea oats on the sand fill the bottom of the picture
  hookB: (s, f) => { const O = CG(0, -3.5);
    const A: Shot = { pos: Co(-3.5, 1.05, -6.5), look: Co(-0.39, 1.35, -3.19) }, cam0 = full(A), cam = move(A, { pos: Co(-3.25, 1.05, -6.25), look: A.look }, f, s.a, s.b);
    // sea oats on the dune sand in front of the lens (fixed in the world, so the little push moves toward them)
    const oats = [[3.1, 0.6, 3.0], [3.7, -1.0, 1.9], [4.3, 0.15, 3.0]].map(([d, sd, w]) => { const q = fgAt(cam0, "oats", d, sd, 0, w); return { ...q, s: 0.42, p: [q.p[0], coastY(q.p[0] - SET.coast[0], q.p[2] - SET.coast[2]) - 0.05, q.p[2]] as V3 }; });
    return { light: "coastD", dof: 0.02, focus: head(O), cam, fg: oats,
      people: [P("afoff", O, "firm", 0, { side: { phase: 0, mirror: true, stand: true, point: Co(1.2, 1.9, 8) } })],
      subjects: [["the officer", head(O), 0.25]] }; },
  // You see, one winter night in 1958,: low over the sound, the B-47 crosses the big winter moon in side view, grey against the
  // glow, the dark water below (pill FEB. 5, 1958)
  night: (s, f) => { const C = Co(30, 5.6, -52), az = (35 * PI) / 180, R = 120, dx = 18 - (36 * (f - s.a)) / Math.max(1, s.b - s.a);
    const p = add(C, R * Math.sin(az) + dx, R * Math.tan(0.262), R * Math.cos(az)), el = 0.2, look = add(C, 100 * Math.sin(az) * Math.cos(el), 100 * Math.sin(el), 100 * Math.cos(az) * Math.cos(el));
    const cam = { pos: add(C, 0, 0.05 * Math.sin(f * 0.04), 0), look, fov: 48, roll: 0 };
    return { light: "coastN", flatSun: true, dof: 0.005, focus: p, cam, fg: [plane("b47", p), ...[[7, 1.5, 9], [10, -3, 9], [13, 4, 12]].map(([d, sd, w]) => { const q = fgAt(cam, "oats", d, sd, 0, w); return { ...q, p: [q.p[0], coastY(q.p[0] - SET.coast[0], q.p[2] - SET.coast[2]) - 0.05, q.p[2]] as V3 }; })],
      wholes: B47KEYS(p), likeOk: ["the bomber"],
      subjects: [["the bomber", add(p, 0, 1.4, 0), 6]] }; },
  // ...a B-47 bomber on a practice mission carried a Mark 15.: a cut-away: from below and beside, the B-47's fuselage is a pale
  // see-through shell and the Mark 15 lies on its rack inside it; the camera eases in on the bomb (pills B-47 / bomber, then
  // MARK 15 / hydrogen bomb)
  b47: (s, f) => { const p = PB(f);
    const cam = move({ pos: add(p, 6.5, -3.4, -39), look: add(p, 0.8, -3.3, -1) }, { pos: add(p, 4.5, -3.4, -35), look: add(p, 0.9, -3.4, -1) }, f, s.a, s.b);
    return { light: "coastN", flatSun: true, dof: 0.005, focus: add(p, 1, -0.85, 0), cam, fg: [plane("b47x", p, WEST, 0, -0.32)],
      crop: ["the bomber"],
      subjects: [["the bomb", add(p, 1, -0.85, 0), 1.0]] }; },
  // A fighter jet on a training flight clipped its wing.: from outboard at the bomber's height, level with the shore: the banked B-47's
  // right wing is raised toward us and the whole F-86 flies under it; the F-86's tall tail fin meets the wing beside the outer engine pod
  // (a burst of sparks, a few small torn pieces flying), the wing tip droops; both planes whole in the upper picture, the sound's far
  // shore and the water below (pill F-86 / fighter)
  f86: (s, f) => { const p = PB(f), hit = G("clipped") - 12, k = smooth((f - s.a) / Math.max(1, hit - s.a)), after = Math.max(0, f - hit);
    // the pair fly banked (the B-47's right wing raised toward us) so the camera sees the wing's underside and the fighter below it; every offset is turned
    // about the flight line by the bank. The fighter closes from 7.5 m behind its contact point, its fin top meets the wing's leading edge behind the outer pod, then it drifts
    // slowly on, staying in frame; a few small torn pieces fly off.
    const BK = 0.5, cb = Math.cos(BK), sb = Math.sin(BK), bk = (v: V3): V3 => [v[0], v[1] * cb - v[2] * sb, v[1] * sb + v[2] * cb];
    const contact: V3 = [0.9, -2.3, -14.6], rel: V3 = f < hit ? L3([7.5, -3.6, -15.1], contact, k) : [contact[0] - 0.05 * after, contact[1] - 0.04 * after, contact[2] + 0.02 * after];
    const fp = add(p, ...bk(rel)), hitP = add(p, ...bk([6.5, 0.9, -14.6])), sp = f >= hit && f < hit + 16;
    const cam = { ...move({ pos: add(p, 4.2, 0.4, -62), look: add(p, 4.2, 0.4, -14) }, { pos: add(p, 1.4, 0.4, -60), look: add(p, 1.4, 0.4, -14) }, f, s.a, s.b), fov: 46 };
    const FV: [number, number, number, number][] = [[0.2, 0.1, 0.05, 1.5], [0.08, 0.14, -0.12, 1.9], [-0.07, 0.06, 0.1, 1.3], [0.16, 0.02, -0.06, 2.0], [-0.14, 0.12, -0.05, 1.7]];
    const bits = f < hit || after > 30 ? [] : FV.map(([vx, vy, vz, sz], i) => ({ kind: "scrap", w: i + 1, p: add(hitP, vx * after, vy * after - 0.004 * after * after, vz * after), s: sz, yaw: 0.35 * after * (i % 2 ? 1 : -1) + i, pitch: 0.28 * after + i, roll: 0.2 * after }));
    const fk = (c: V3): [string, V3, V3] => { const q = add(fp, ...bk(c)); return ["the fighter", add(q, -0.5, -0.5, -0.5), add(q, 0.5, 0.5, 0.5)]; };
    return { light: "coastN", flatSun: true, dof: 0.005, focus: hitP, cam,
      fg: [plane(f < hit ? "b47" : "b47dmg", p, WEST, 0, -BK), plane("f86", fp, WEST, f < hit ? 0 : 0.12 * Math.min(1, after / 10), -BK + (f < hit ? 0 : 0.05 * Math.sin(after * 0.2))),
        ...(sp ? [{ kind: "sparks", p: hitP, s: 4.2 }] : []), ...bits],
      wholes: [fk([-5.8, 0, 0]), fk([5.6, 0, 0]), fk([0, 0, 5.65]), fk([0, 0, -5.65]), fk([5.6, 3.1, 0])],
      subjects: [["the fighter", fp, 1.5]] }; },
  // The fighter pilot ejected and survived.: close, level with the fighter pilot as he drifts down over the dunes under his orange
  // and white parachute: the lines gather into two risers that end at the harness straps on his shoulders (never across his face),
  // both hands up on the risers; sea oats on the dune in the bottom fifth
  chute: (s, f) => { const Hn = Co(-30 + 0.15 * Math.sin(f * 0.05), 10.0 - (1.0 * (f - s.a)) / 30, -30), Pp = add(Hn, 0, -1.45, 0);
    const cam = move({ pos: add(Hn, 1.7, -0.77, -11.6), look: add(Hn, 0, -0.77, 0) }, { pos: add(Hn, 1.6, -0.77, -11.3), look: add(Hn, 0, -0.77, 0) }, f, s.a, s.b);
    const oats = [[17, -2.6, 9], [18.5, 2.2, 10], [21, -0.3, 11], [24, -4.0, 11], [26, 3.3, 12], [30, 0.2, 13]].map(([d, sd, w]) => { const q = fgAt(cam, "oats", d, sd, 0, w); return { ...q, p: [q.p[0], coastY(q.p[0] - SET.coast[0], q.p[2] - SET.coast[2]) - 0.05, q.p[2]] as V3 }; });
    return { light: "coastN", flatSun: true, dof: 0.01, focus: head(Pp), cam,
      people: [P("stewart", Pp, "relief", 0, { air: true, hw: [add(Hn, 0.54, 0.4, -0.07), add(Hn, -0.54, 0.4, -0.07)] })],
      fg: [{ kind: "chute", p: Hn }, ...oats],
      subjects: [["the fighter pilot", head(Pp), 0.25]] }; },
  // Pilot Howard Richardson had a crippled plane: the B-47's cockpit seen from outside and above, side-on: Richardson in his white helmet and oxygen
  // mask (a hose to its regulator) sits behind the near wall's sill (it hides his lower body; the fuselage skin below it carries a star-and-bar
  // roundel), both hands on the wheel; beyond the far window the damaged right wing, its pod smoking and its tip drooping (pill HOWARD RICHARDSON / B-47 pilot)
  cockpit: (s, f) => {
    const cam = move({ pos: add(CK, 3.5, 1.76, 1.1), look: add(CK, -0.55, 0.96, -0.3), fov: 56 }, { pos: add(CK, 3.35, 1.72, 1.05), look: add(CK, -0.55, 0.96, -0.3), fov: 56 }, f, s.a, s.b);
    return { light: "cockpit", flatSun: true, closeup: true, dof: 0.03, focus: add(SEAT, 0, 0.8, 0), cam,
      people: [P("richH", SEAT, "firm", 0, { onBoard: true, extra: true, side: { phase: 0, mirror: true, sit: true, carry: add(WHEEL, 0, 0.36, 0.0), carry2: add(WHEEL, 0, 0.32, -0.03) } })],
      fg: [{ kind: "wingout", p: add(CK, -24, -0.1, -6.6), yaw: -1.4, pitch: 0.5, s: 0.64 }, { kind: "smoke", p: add(CK, -26.0, -0.6, -10.8), w: 9, s: 1.3 }, { kind: "omask", p: add(SEAT, 0.12, 0.665, 0.212) }],
      subjects: [["Richardson", add(SEAT, 0, 0.85, 0.05), 0.2]] }; },
  // ...and almost four tons of bomb.: a cut-away from far below the whole bomber, big across the upper picture: its belly a pale
  // see-through shell with the Mark 15 filling the bay inside, the damaged right wing drooping, a thick grey smoke plume streaming back
  // from its crooked engine pod
  wing: (s, f) => { const p = PB(f), pod = add(p, 1.3, 7.2, -12.6);
    const cam = { ...move({ pos: add(p, 2, -9, -64), look: add(p, 0.2, -2.5, 0) }, { pos: add(p, 1, -9, -61), look: add(p, 0.2, -2.5, 0) }, f, s.a, s.b), fov: 54, roll: 0 };
    return { light: "coastN", flatSun: true, dof: 0.005, focus: add(p, -1, -0.9, 0), cam, fg: [plane("b47dx", p, WEST, 0.38, -0.5), { kind: "smoke", p: add(pod, 2.0, 0.2, 0), yaw: WEST, w: 44 }],
      crop: ["the bomber"],
      subjects: [["the bomb bay", add(p, -1.0, -0.9, 0), 1.2], ["the damaged pod", pod, 1.0]] }; },
  // He feared it would tear through the plane on landing.: what he pictured: from the runway looking straight up, the B-47 comes in
  // low over the camera for touchdown, wheels down, nose up, and the Mark 15 has burst out through its belly, tilting nose down
  // toward us in a spray of sparks and torn metal (sky only: no ground in the picture)
  feared: (s, f) => { const k = f - s.a, p = Ba(0, 24, 42 - 0.2 * k), bp = add(p, 0.4, -1.9 - 0.012 * k, -0.6), belly = add(p, 0, -1.1, -0.6);
    const cam = { ...move({ pos: Ba(0, 1.4, 1), look: add(p, 0, -3, 0) }, { pos: Ba(0, 1.4, 3), look: add(p, 0, -3, 0) }, f, s.a, s.b), fov: 84, roll: 0 };
    return { light: "baseD", flatSun: true, dof: 0.005, focus: bp, cam,
      fg: [plane("b47gear", p, PI, 0.1, 0), { kind: "mk15", p: bp, yaw: 0.5 + PI, pitch: 0.7, s: 2.4 }, { kind: "sparks", p: belly, s: 3.4 }, { kind: "sparks", p: add(bp, 0.5, 0.4, 1.8), s: 2.2 },
        { kind: "debris", p: add(belly, -1.3, -0.9, -1.5), s: 1.5, yaw: 0.6, pitch: 0.4 }, { kind: "debris", p: add(belly, 1.1, -1.4, 1.2), s: 1.3, yaw: 2.0, pitch: 0.2 }, { kind: "debris", p: add(belly, -0.9, -2.2, 1.6), s: 1.0, yaw: 4.0, pitch: 0.9 }],
      crop: ["the bomber"],
      subjects: [["the bomb", bp, 1.2]] }; },
  // So over Wassaw Sound, off Bathtub Island, he let it go.: from the beach at the sound's edge, sea oats in front: the whole bomber flies low
  // across the sound, broadside, the bomb bay doors hang open under the belly with the Mark 15 on its rack; on "let it go" the bomb drops
  // out of the bay, nose tipping down, toward the water; the far shore at about 60 %, the sound and the oats below
  // (pill WASSAW SOUND / Bathtub Island, GA)
  drop: (s, f) => { const p = PD(f), go = G("he let"), t = Math.max(0, (f - go) / 30), d = 14 * t * t, bp = add(p, 1.0 + t * 0.4, -0.85 - d, 0), CX = 13 + 8 * 0.2;
    const A: Shot = { pos: Co(CX + 4.0, 2.3, -6), look: [p[0] + 0.6, 10.4, p[2]] }, cam = { ...move(A, { pos: Co(CX + 3.6, 2.3, -6), look: [p[0] + 0.6, 10.4, p[2]] }, f, s.a, s.b), fov: 56 };
    const oats = [[3.4, 2.6, 4.4], [3.9, -1.4, 4.4], [4.6, 0.6, 4.4], [4.2, -4.4, 4.4], [4.9, 4.8, 4.4]].map(([dd, sd, w]) => { const q = fgAt(full(A), "oats", dd, sd, 0, w); return { ...q, p: [q.p[0], coastY(q.p[0] - SET.coast[0], q.p[2] - SET.coast[2]) - 0.05, q.p[2]] as V3 }; });
    return { light: "coastN", flatSun: true, dof: 0.005, focus: add(p, 1, -2 - d * 0.5, 0), cam,
      fg: [{ ...plane("b47bay", p), w: f < go ? 0 : -1 }, ...(f >= go ? [{ kind: "mk15", p: bp, yaw: WEST, pitch: 0.2 + 0.7 * Math.min(1, t), s: 1.5 }] : []), ...oats],
      wholes: B47KEYS(p), likeOk: ["the bomber"], crop: ["the bomber"],
      subjects: [] }; },
  // He landed the bomber in Savannah and won the Distinguished Flying Cross.: morning on the flight line at Hunter AFB: a general
  // pins a big bronze cross on the chest of Richardson (moustache, flight suit) with the B-47 parked on the apron behind them
  // (pills HUNTER AFB / Savannah, then DISTINGUISHED FLYING CROSS)
  medal: (s, f) => { const R = Ba(59.65, 0, -40), Gn = Ba(59.0, 0, -39.85), md = add(R, -0.1, 1.2, -0.14), PK = Ba(59.4, 1.85, 36);
    const cam = { ...move({ pos: Ba(59.4, 1.2, -44.6), look: Ba(59.4, 1.4, -40) }, { pos: Ba(59.4, 1.2, -43.9), look: Ba(59.4, 1.4, -40) }, f, s.a, s.b), fov: 50 };
    return { light: "baseD", dof: 0.02, focus: head(R), cam, shadowR: 40,
      people: [P("rich", R, "smile", -0.3, { heading: PI - 0.4 }), P("general", Gn, "smile", 0.4, { heading: PI + 0.5, hw: [add(md, -0.03, -0.06, -0.01)] })],
      fg: [{ kind: "medal", p: md, yaw: PI, s: 3.1 }, plane("b47gear", PK)],
      wholes: B47KEYS(PK), likeOk: ["the bomber"],
      subjects: [["Richardson", head(R), 0.25], ["the general", head(Gn), 0.25]] }; },
  // About 100 Navy men searched with hand-held sonar for nearly 10 weeks.: by day on the sound, seen from behind and beside the
  // stern of a grey Navy launch: three sailors in profile stand along its near rail, one behind the other, each leaning toward the
  // water with both hands on a long hand-held sonar pole that goes down past the rail into the sound; more launches search behind
  search: (s, f) => { const y = 0.84, Lx = -1.5, Lz = 46, zs = [42.2, 44.0, 45.8], sx = Lx - 1.38, px = Lx - 1.98, wh = ["sail1", "sail2", "sail3"];
    const cam = { ...move({ pos: Co(-5.5, 2.3, 37.4), look: Co(-2.5, 1.45, 44.4) }, { pos: Co(-5.2, 2.3, 38.0), look: Co(-2.5, 1.45, 44.4) }, f, s.a, s.b), fov: 50 };
    const bob = (i: number) => 0.02 * Math.sin(f * 0.11 + i * 1.7);
    return { light: "coastD", dof: 0.02, focus: Co(sx, 1.8, zs[1]), cam,
      people: zs.map((z, i) => P(wh[i], Co(sx, y + bob(i), z), "set", 0, { onBoard: true, side: { phase: 0, mirror: true, stand: true, carry: Co(px, y + 1.18, z), carry2: Co(px, y + 0.9, z) } })),
      fg: [{ kind: "launch", p: Co(Lx, 0, Lz), yaw: 0 }, ...zs.map((z) => ({ kind: "sonar", p: Co(px, y + 1.4, z) })), { kind: "launch", p: Co(-30, 0, 120), yaw: 0.3 }, { kind: "launch", p: Co(36, 0, 170), yaw: -0.9 },
        ...zs.map((z) => ({ kind: "ring", p: Co(px, 0, z), w: 0.75 }))],
      crop: ["the launch"],
      subjects: zs.map((z, i) => [`sailor ${i + 1}`, head(Co(sx, y, z), 1.55), 0.25] as [string, V3, number]) }; },
  // The bomb was declared irretrievably lost.: in the Air Force office (1958), seen from above and close, an officer stands behind
  // a kneehole desk holding up the report; the desk top with its papers and telephone fills the bottom of the picture, a U.S. flag
  // on its staff beside him (pill APRIL 16, 1958 / irretrievably lost)
  lost: (s, f) => { const O = Rm(-2.25, 0, 2.85);
    const cam = { ...move({ pos: Rm(-2.0, 2.05, -0.2), look: Rm(-2.2, 1.02, 3.4) }, { pos: Rm(-2.0, 2.0, 0.1), look: Rm(-2.2, 1.02, 3.4) }, f, s.a, s.b), fov: 58 };
    const h = held(cam, O, "lost", 1.0);
    return { light: "af58", lampAt: Rm(-0.6, 3.0, 1.2), dof: 0.03, focus: head(O), cam,
      people: [P("afoff", O, "firm", 0, { heading: PI, hw: h.hw })], cards: [h.card], grips: h.grips,
      fg: [{ kind: "odesk", p: Rm(-2.2, 0, 2.12), w: 1.5 }, { kind: "flag", p: Rm(-1.4, 0, 3.4), w: -1 }],
      wholes: [["the painting", Rm(-0.61, 1.65, 3.9), Rm(0.61, 2.49, 3.97)]],
      subjects: [["the officer", head(O), 0.25], ["the report", h.card.p, 0.05]] }; },
  // It's probably buried up to 15 feet in silt.: a straight-on cross-section of the sound's floor: the water band above, the
  // sea-floor line, then layered silt; the bomb lies inside the silt well under that line, a depth ruler hung from the line
  // beside it with its 5-15 ft stretch in orange (pill 5-15 FT / silt)
  silt: (s, f) => {
    const cam = { ...move({ pos: Cu(0.2, -1.6, -16.6), look: Cu(0.2, -1.6, 0) }, { pos: Cu(0.2, -1.6, -15.8), look: Cu(0.2, -1.6, 0) }, f, s.a, s.b), fov: 46 };
    return { light: "cut", dof: 0.01, focus: Cu(0, -2.4, 0), cam,
      fg: [{ kind: "mk15", p: Cu(0.2, -2.35, -0.3), yaw: PI / 2, pitch: 0.12 }, { kind: "depth", p: Cu(2.7, 0, -0.3), w: 15 }],
      wholes: [["the bomb", Cu(-2.0, -3.3, -1.5), Cu(1.8, -1.6, 0.9)]],
      subjects: [["the bomb", Cu(0.2, -2.35, -0.3), 0.5]] }; },
  // Here's the strange part: two official papers disagree on what's inside.: in a pale briefing room the Air Force officer and
  // the Pentagon official stand side by side, each holding up his own paper, glancing at the other's
  strange: (s, f) => { const A = Rm(0.62, 0, 1.6), Hw = Rm(-0.62, 0, 1.6);
    const cam = std(s, f, L3(A, Hw, 0.5), -0.75, 4.7, 0.2, 1.25, 1.2);
    const ha = held(cam, A, "receipt", 1.0), hh = held(cam, Hw, "letter66", 1.0);
    return { light: "brief", lampAt: Rm(0, 3.0, 0.6), dof: 0.03, focus: head(A), cam,
      people: [P("afoff", A, "firm", -0.5, { heading: PI, hw: ha.hw }), P("howard", Hw, "set", 0.5, { heading: PI, hw: hh.hw })], cards: [ha.card, hh.card], grips: [...ha.grips, ...hh.grips],
      subjects: [["the officer", head(A), 0.25], ["the official", head(Hw), 0.25]] }; },
  // The pilot's receipt for the bomb has the word "simulated" written on it.: in the Air Force office Richardson (no helmet now,
  // moustache) stands in front of the panelled door, a rug under him, holding up his custody receipt
  // (pill CUSTODY RECEIPT / 1958); at "simulated" a close insert from above: the receipt flat on the desk's blotter, the hand-written word large and
  // circled in red
  receipt: (s, f) => { const cut = innerCuts("receipt")[0], late = f >= cut, R = Rm(-2.0, 0, -1.0);
    const cam = late ? move({ pos: Rm(-2.0, 1.52, -2.18), look: Rm(-2.0, 0.5, -1.0), fov: 50 }, { pos: Rm(-2.0, 1.48, -2.1), look: Rm(-2.0, 0.5, -1.0), fov: 50 }, f, cut, s.b)
      : move({ pos: Rm(1.9, 1.5, -1.0), look: Rm(-2.0, 1.2, -1.0), fov: 54 }, { pos: Rm(1.5, 1.5, -1.0), look: Rm(-2.0, 1.2, -1.0), fov: 54 }, f, s.a, cut);
    if (late) { const pg: Card = { kind: "receiptC", p: Rm(-2.0, 0.79, -1.06), spin: PI, s: 1.35, flat: true };
      return { light: "af58", lampAt: Rm(-1.4, 3.0, -1.2), dof: 0.03, focus: pg.p, cam, closeup: true, people: [], cards: [pg],
        fg: [{ kind: "odesk", p: Rm(-2.0, 0, -1.0), yaw: 0, w: 1.5 }, { kind: "inkwell", p: Rm(-2.3, 0.775, -0.93), yaw: 0.5 }, { kind: "pen", p: Rm(-1.86, 0.784, -1.28), yaw: 0.2, w: 1.4 }], subjects: [["the receipt", pg.p, 0.05]] }; }
    const h = held(cam, R, "receiptC", 1.0, 1.25);
    return { light: "af58", lampAt: Rm(-0.6, 3.0, 0.5), dof: 0.03, focus: head(R), cam,
      people: [P("rich", R, "firm", 0, { heading: PI / 2, hw: h.hw })], cards: [h.card], grips: h.grips,
      fg: [{ kind: "rug", p: Rm(-0.3, 0, -1.0), w: 2.8 }],
      subjects: [["Richardson", head(R), 0.25], ["the receipt", h.card.p, 0.05]] }; },
  // The Air Force says no nuclear capsule was on board, so it can't go nuclear.: in the briefing room the officer, in profile,
  // points at a board: the bomb drawn in outline, its empty capsule circle crossed out
  capsule: (s, f) => { const O = Rm(0.45, 0, 2.5), bd = Rm(-0.45, -0.5, 2.85);
    const cam = move({ pos: Rm(0.3, 1.6, -3.0), look: Rm(-0.05, 0.66, 2.7) }, { pos: Rm(0.25, 1.6, -2.7), look: Rm(-0.05, 0.66, 2.7) }, f, s.a, s.b);
    return { light: "brief", lampAt: Rm(0.2, 3.0, 0.8), dof: 0.03, focus: head(O), cam,
      people: [P("afoff", O, "firm", 0, { side: { phase: 0, mirror: true, stand: true, point: Rm(-0.03, 1.05, 2.83) } })],
      fg: [{ kind: "board", p: bd, yaw: 0 }, { kind: "rug", p: Rm(0.0, 0, 0.1), w: 3.4 }],
      wholes: [["the board", Rm(-1.28, 0.4, 2.8), Rm(0.38, 1.7, 3.25)]], likeOk: ["the board"],
      subjects: [["the officer", head(O), 0.25], ["the board", Rm(-0.45, 1.05, 2.84), 0.1]] }; },
  // But in 1966, a Pentagon official wrote to Congress that it was a complete weapon, capsule and all.: the Pentagon office from the
  // side: the official sits in profile at a typing table, both hands on a manual typewriter, the letter rolled up in it, the
  // bookcase wall behind; a brass PENTAGON plaque on the wall above; then closer on his face, his hands and the typed page (pill COMPLETE WEAPON / 1966 Pentagon letter)
  pent: (s, f) => { const cut = innerCuts("pent")[0], late = f >= cut, X = 0.15, H = Rm(X, 0.47, 1.75), T = Rm(X, 0, 2.36), ty = 0.015 * Math.sin(f * 0.55);
    const cam = late ? move({ pos: Rm(3.02, 1.4, 0.6), look: Rm(X, 1.3, 1.9), fov: 52 }, { pos: Rm(2.8, 1.4, 0.7), look: Rm(X, 1.3, 1.9), fov: 50 }, f, cut, s.b)
      : move({ pos: Rm(3.02, 1.2, 0.25), look: Rm(X, 0.95, 1.97), fov: 62 }, { pos: Rm(2.9, 1.2, 0.35), look: Rm(X, 0.95, 1.97), fov: 60 }, f, s.a, cut);
    const pg: Card = { kind: "letter66", p: Rm(X, 1.22, 2.46), spin: 0, s: late ? 1.5 : 1.15 };
    return { light: "pent", lampAt: Rm(0.3, 3.0, 1.0), closeup: late, dof: 0.03, focus: late ? pg.p : head(H, 0.85), cam,
      people: [P("howard", H, "firm", 0, { side: { phase: 0, mirror: false, sit: true, carry: Rm(X, 1.22 + ty, 2.21), carry2: Rm(X, 1.22 - ty, 2.25) } })],
      cards: [pg],
      fg: [{ kind: "rug", p: Rm(X + 0.1, 0, 1.4), w: 2.6 }, { kind: "chair", p: Rm(X, 0, 1.62), yaw: PI }, { kind: "typer", p: T }, ...(late ? [] : [{ kind: "plaque", p: Rm(-1.45, 2.6, 3.92), w: 2 }])],
      subjects: [["the official", head(H, 0.85), 0.2], ["the letter", pg.p, 0.05]] }; },
  // He reportedly later said he'd been mistaken.: the other side of the Pentagon office: the official stands between the two sunlit
  // windows, head down, one hand rubbing the back of his neck, a rug on the floor in front
  mistaken: (s, f) => { const O = Rm(2.55, 0, -0.9);
    const cam = move({ pos: Rm(-1.1, 1.3, -0.5), look: Rm(2.6, 1.15, -0.95), fov: 54 }, { pos: Rm(-0.6, 1.3, -0.6), look: Rm(2.6, 1.15, -0.95), fov: 54 }, f, s.a, s.b);
    return { light: "pent", lampAt: Rm(0.4, 3.0, 0.0), dof: 0.03, focus: head(O), cam,
      people: [P("howard", O, "sad", -0.3, { heading: -PI / 2 + 0.4, headTilt: 0.12, hw: [add(O, -0.1, 1.62, 0.1)] })],
      fg: [{ kind: "rug", p: Rm(1.4, 0, -0.9), w: 2.6 }, ],
      subjects: [["the official", head(O), 0.25]] }; },
  // In 2004, a retired pilot's radiation detectors found unusual radiation in the sound.: Derek Duke stands on the floorboards of a small
  // skiff (seen from astern and a little to one side, so the water shows past the near gunwale) with a Geiger counter on his belly (dial to
  // us) and its probe on a cord held out at arm's length over the water; then closer on the dial (pill DEREK DUKE / retired Air Force pilot)
  duke: (s, f) => { const SK = Co(8.0, 0, 30.6), YAW = PI - 0.3, sk = (lx: number, lz: number, y: number): V3 => [SK[0] + lx * Math.cos(YAW) + lz * Math.sin(YAW), y, SK[2] + lz * Math.cos(YAW) - lx * Math.sin(YAW)];
    const D = sk(-0.62, 0.0, 0.2), cut = innerCuts("duke")[0], late = f >= cut;
    // first picture: from above and ahead of the bow, the whole skiff in the bottom half; second picture (on "found unusual radiation"): a different side and height,
    // from the water behind the stern, low and close, the counter's dial big on his chest, the probe out over the water on the other side
    const cam = late ? move({ pos: Co(9.05, 0.6, 34.3), look: add(D, 0.3, 0.85, 0), fov: 44 }, { pos: Co(9.05, 0.6, 34.05), look: add(D, 0.3, 0.85, 0), fov: 44 }, f, cut, s.b)
      : move({ pos: Co(8.2, 2.5, 24.2), look: add(D, -0.2, 1.1, 0) }, { pos: Co(8.2, 2.45, 24.6), look: add(D, -0.2, 1.1, 0) }, f, s.a, cut);
    const r = camRight(cam), tc = Math.atan2(cam.pos[0] - cam.look[0], cam.pos[2] - cam.look[2]), sg = late ? 1 : -1;
    const GS = late ? 1.55 : 1.3, PW = late ? 0.3 : 0.59, bo = add(D, r[0] * 0.15, 1.08, r[2] * 0.15), hp = add(bo, sg * r[0] * PW * GS, 0.1 * GS, sg * r[2] * PW * GS);
    return { light: "coastD", closeup: late, dof: 0.02, focus: late ? bo : head(D), cam,
      people: [P("duke", D, "firm", 0.3, { onBoard: true, heading: late ? 0 : PI, hw: [add(bo, 0, 0.0, 0), hp] })],
      fg: [{ kind: "skiff", p: SK, yaw: YAW }, { kind: "geiger", p: bo, yaw: tc, w: -sg * PW, s: GS }],
      crop: ["the skiff"],
      subjects: [["Duke", head(D), 0.25], ["the counter", add(bo, 0, -0.2, 0), 0.15]] }; },
  // The Air Force traced it to natural minerals.: on the beach an Air Force officer (blue uniform and cap) holds up the survey report beside a
  // scientist in a lab coat with a jar of grey sand from the sound's floor, a crate of sample jars in front, the water behind them
  minerals: (s, f) => { const Sc = CG(-12, -6.5), jp = add(Sc, 0.02, 1.02, -0.3), Of = add(Sc, 0.95, 0, 0.1);
    const cam = std(s, f, add(Sc, 0.4, 0, 0), 0, 4.6, 0.12, 0.95, 2.3), ho = held(cam, Of, "lost", 1.0);
    return { light: "coastD", flatSun: true, dof: 0.03, focus: head(Sc), cam,
      people: [P("sci", Sc, "smile", 0.5, { heading: PI, hw: [add(jp, 0.065, 0.06, 0), add(jp, -0.065, 0.06, 0)] }), P("afoff", Of, "firm", -0.5, { heading: PI, hw: ho.hw })],
      cards: [ho.card], grips: ho.grips,
      fg: [{ kind: "jar", p: jp }, { kind: "boulders", p: CG(-12 + 0.3, -6.5 - 1.3), s: 0.1 },
        { kind: "crate", p: CG(-12 + 0.5, -6.5 - 1.1), s: 0.75 }, { kind: "jar", p: add(CG(-12 + 0.5, -6.5 - 1.1), 0.08, 0.47, 0), s: 1.4 }, { kind: "jar", p: add(CG(-12 + 0.5, -6.5 - 1.1), -0.1, 0.47, 0.04), s: 1.4 }],
      subjects: [["the scientist", head(Sc), 0.25], ["the Air Force officer", head(Of), 0.25], ["the jar", add(jp, 0, 0.08, 0), 0.12]] }; },
  // Dud or not, it's still down there. Should they: a slow pull up from the water: the camera drifts upward under the sound's lit
  // surface, looking down through the murk at the Mark 15's dim outline on the floor far below
  still: (s, f) => {
    const cam = { ...move({ pos: Bd(2.2, 1.9, 8.8), look: Bd(-0.2, 0.0, 0) }, { pos: Bd(1.6, 3.9, 9.4), look: Bd(-0.2, -0.3, 0) }, f, s.a, s.b), fov: 58 };
    return { light: "bed", flatSun: true, murk: [2, 22], dof: 0.01, focus: Bd(0, BEDPOSE.y, 0), cam,
      fg: [{ kind: "mk15", p: Bd(BEDPOSE.x, BEDPOSE.y, BEDPOSE.z), yaw: BEDPOSE.yaw, pitch: BEDPOSE.pitch }],
      subjects: [["the bomb", Bd(0, BEDPOSE.y, 0), 0.9]] }; },
  // ...dig it up, or leave it alone?: today a Bathtub local stands on the wet sand at the waterline, a shovel planted beside him (a heap of
  // dug sand next to it) and Wassaw Sound with its far tree line behind him, smiling at us (the end card: the mascot walks in at the
  // left and smacks Subscribe; the figure stands low and right so the SMACK! burst clears his head)
  end: (s, f) => { const O = CG(0, -2.6), sx = 0.45, cx = O[0] + 0.62;
    const cam = move({ pos: [cx, O[1] + 2.4, O[2] - 6.1], look: [cx, O[1] + 1.2, O[2] + 4] }, { pos: [cx, O[1] + 2.4, O[2] - 5.85], look: [cx, O[1] + 1.2, O[2] + 4] }, f, s.a, s.b);
    const sp = add(O, sx, 0, 0.0), grip = add(sp, 0, 1.17, -0.03);
    return { light: "today", flatSun: true, calm: true, dof: 0.03, focus: head(O), cam,
      people: [P("local", O, "smile", 0, { heading: PI, hw: [grip] })],
      fg: [{ kind: "shovel", p: sp, yaw: 0 }, { kind: "oats", p: add(O, 2.15, 0, -0.5), w: 0.7 }],
      subjects: [["the local", head(O), 0.25]] }; },
};

/** framing trims from the local framing check: dx slides the camera sideways (metres, + = to its right), dy moves only its
 *  aim up or down, z widens the lens */
const TRIM: Record<string, { dx?: number; dy?: number; z?: number; like?: string[] }> = {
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
const WHIP = new Set(["hookB", "night", "f86", "drop", "medal", "strange", "duke", "end"]);
/** cuts inside a shot (a new angle on the same moment), each on a caption group's start */
const INNER: Record<string, () => number> = { receipt: () => G("simulated"), pent: () => G("a complete"), duke: () => G("found unusual") };
export const innerCuts = (g: string): number[] => { const k = INNER[g]; if (!k) return []; const f = k(); return f > 0 ? [f] : []; };
export const whipAt = (s: ShotDef, f: number) => { const inner = innerCuts(s.g);
  return Math.max(WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0, ...(s.g === "receipt" ? [] : inner).map((w) => Math.max(0, 1 - Math.abs(f - (w + 1)) / 3)), 0); };


// ---------------- labels: every text is listed as verified in factcheck.md ("On-screen text") ----------------
export type Item = { strike?: boolean; noPop?: boolean; tail?: boolean; tailPx?: number; x?: number; key: string; kind: "stamp" | "pill" | "call"; text: string; sub?: string; f0: number; f1: number; y: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const S = (g: string) => SHOTS.find((x) => x.g === g)!.a;
/** the sub line's size */
export const SUB = 58;
export const ITEMS = (): Item[] => ([
  { key: "mk15", kind: "pill", text: "MARK 15", sub: "hydrogen bomb", f0: G("a hydrogen"), f1: B("hookA"), y: 21, size: 90 },
  { key: "feb", kind: "pill", text: "FEB. 5, 1958", f0: G("night in"), f1: B("night"), y: 21, size: 90 },
  { key: "b47", kind: "pill", text: "B-47", sub: "bomber", f0: S("b47"), f1: G("carried"), y: 21, size: 90 },
  { key: "mk15b", kind: "pill", text: "MARK 15", sub: "hydrogen bomb", f0: G("carried"), f1: B("b47"), y: 21, size: 90 },
  { key: "f86", kind: "pill", text: "F-86", sub: "fighter", f0: S("f86"), f1: G("clipped"), y: 21, size: 90 },
  { key: "rich", kind: "pill", text: "HOWARD RICHARDSON", sub: "B-47 pilot", f0: S("cockpit"), f1: B("cockpit"), y: 21, size: 72 },
  { key: "wassaw", kind: "pill", text: "WASSAW SOUND", sub: "Bathtub Island, GA", f0: G("wassaw"), f1: B("drop"), y: 21, size: 80 },
  { key: "hunter", kind: "pill", text: "HUNTER AFB", sub: "Savannah", f0: G("in savannah"), f1: G("the distinguished"), y: 21, size: 90 },
  { key: "dfc", kind: "pill", text: "DISTINGUISHED FLYING CROSS", f0: G("the distinguished"), f1: B("medal"), y: 21, size: 64 },
  { key: "lost", kind: "pill", text: "APRIL 16, 1958", sub: "irretrievably lost", f0: G("declared"), f1: B("lost"), y: 21, size: 80 },
  { key: "silt", kind: "pill", text: "5-15 FT", sub: "silt", f0: G("to 15"), f1: B("silt"), y: 11, size: 90 },
  { key: "receipt", kind: "pill", text: "CUSTODY RECEIPT", sub: "1958", f0: S("receipt"), f1: G("simulated"), y: 21, size: 80 },
  { key: "complete", kind: "pill", text: "COMPLETE WEAPON", sub: "1966 Pentagon letter", f0: G("a complete"), f1: B("pent"), y: 21, size: 80 },
  { key: "duke", kind: "pill", text: "DEREK DUKE", sub: "retired Air Force pilot", f0: G("a retired"), f1: G("found unusual"), y: 21, size: 80 },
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
  muteGroups("a hydrogen", "a hydrogen"),
  muteGroups("night in", "night in"),
  muteGroups("a b-47", "a b-47"),
  muteGroups("carried", "carried"),
  muteGroups("a fighter", "a fighter"),
  muteGroups("pilot howard", "pilot howard"),
  muteGroups("wassaw", "off tybee"),
  muteGroups("in savannah", "in savannah"),
  muteGroups("the distinguished", "the distinguished"),
  muteGroups("declared", "declared"),
  muteGroups("to 15", "in silt"),
  muteGroups("the pilot's", "the pilot's"),
  muteGroups("simulated", "simulated"),
  muteGroups("a complete", "a complete"),
  muteGroups("a retired", "a retired"),
];
