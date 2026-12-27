// Clint Eastwood's 1951 ditching: every shot's camera, cast and props, frame by frame. Cuts come from the narration
// (timeline.ts) and sit on caption group starts, so re-timing the voice re-times the shots. Sets are in place.ts; in each,
// cameras mostly sit on the -z side looking toward +z (world +x is screen LEFT). Nobody is shown hurt; the tone stays plain.
import type { Expr } from "../bridge/toon";
import { V3, FPS, Co, Ba, Rm, CK, groundY, coastY, SET, SetKey } from "./place";
import { TOTAL, words, wordAt } from "./timeline";
import { groupWords } from "../shared/capgroup";
import { SHAKE } from "../shared/shake";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
/** coastN / coastD / today: the coast by night (1958), by day (1958, 2004) or today; cockpit: the B-47's cockpit by night;
 *  baseN / baseD: Hunter AFB; cut: the cut-away of the sound's floor; af58 / pent / brief: the office's three dressings */
export type Light = "coastS" | "coastF" | "coastN" | "coastD" | "today" | "baseN" | "baseD" | "cut" | "bed" | "cockpit" | "af58" | "pent" | "brief";

/** the captions' tidy grouping (shared/capgroup.ts) and the phrases it must never split */
export const CAP_TIDY = { size: 55, width: 690, keep: ["navy bomber", "out of fuel", "the pacific", "clint eastwood", "the radios", "lack of oxygen", "rough water", "the pilot", "open sea", "21-year-old army private", "army private", "fort ord", "point reyes", "san francisco", "right side up", "life rafts", "rubber life rafts", "the breakers", "his raft", "back out", "rca radio station", "radio station", "the operator", "soaked soldier", "hardly speak", "a ranch", "the coast guard", "coast guard", "both unhurt", "the next day", "the newspapers", "strange part", "nearly drowned", "swimming instructor", "65 years later", "a pilot", "a jet", "a river", "his pilot", "16 months later", "night mission", "korean war", "that ride"] };
export const GROUPS = groupWords(words(), [], FPS, CAP_TIDY);
export const GROUP_STARTS = GROUPS.map((g) => Math.ceil(g.s * FPS));
const snap = (f: number) => (f === 0 ? 0 : GROUP_STARTS.reduce((b, g) => (Math.abs(g - f) < Math.abs(b - f) ? g : b), GROUP_STARTS[0]));
/** the caption group that starts with these words (its first frame; -1 if none, never throws: Root imports every comp) */
const G = (head: string) => { const h = head.toLowerCase(); const g = GROUPS.find((x) => x.ws.map((w) => w.w.toLowerCase().replace(/[^\w'$-]/g, "")).join(" ").startsWith(h)); if (!g) return -1; return Math.ceil(g.s * FPS); };

// every cut on a caption group's start (no shot under 45 frames)
const W = (seg: number, w: string) => snap(wordAt(seg, w));
const CUTS: [string, number][] = [
  ["hookA", 0],                  // A Navy bomber ran out of fuel over the Pacific...
  ["hookB", W(0, "and")],        // and crammed in the back was a hitchhiker: Clint Eastwood. The radios went out. He was getting woozy from lack of oxygen.
  ["fog", W(2, "With")],         // With fog rolling in over rough water, the pilot put the plane down on the open sea.
  ["reyes", W(3, "The")],        // The plane came down off Point Reyes, north of San Francisco, right side up.
  ["ord", W(4, "Eastwood")],     // Eastwood, a 21-year-old Army private, was heading back to Fort Ord from Seattle.
  ["rafts", W(5, "Both")],       // Both men got out of the sinking plane and inflated rubber life rafts.
  ["split", W(6, "They")],       // They paddled together toward shore, until the breakers split them up.
  ["throw", W(7, "The")],        // The surf threw Eastwood out of his raft.
  ["back", W(8, "Every")],       // Every time he got close, it dragged him back out.
  ["ashore", W(9, "He")],       // He dragged himself ashore and stumbled into an RCA radio station.
  ["operator", W(10, "The")],    // The operator said the soaked soldier was dazed and could hardly speak.
  ["ranch", W(11, "The")],       // The pilot's raft reached a ranch up the coast.
  ["reunite", G("the coast guard")], // The Coast Guard reunited them, both unhurt.
  ["paper", W(12, "The")],       // The next day, it was in the newspapers.
  ["swim", W(13, "And")],        // And the strange part? The soldier who nearly drowned was a swimming instructor.
  ["sully", W(14, "65")],        // 65 years later, he directed a film about a pilot landing a jet on a river.
  ["vanish", W(15, "As")],       // As for his pilot... 16 months later, he vanished on a night mission in the Korean War.
  ["end", W(16, "Would")],       // Would you have hitched that ride? (the end card)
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
export type CardKind = "receipt" | "receiptC" | "letter66" | "lost" | "letter" | "paper";
export type Card = { kind: CardKind; p: V3; spin: number; s: number; flat?: boolean; wall?: boolean };
export type St3 = {
  light: Light;
  /** underwater murk for this picture: the fog's near and far distances (m) */
  murk?: [number, number];
  /** switch the sun's shadow map off for this picture (no shadow-box wedges, no hard shadow slashes) */
  flatSun?: boolean;
  /** a still sound: the coast's waves nearly flat, so the waterline stays where it is (no sand edge sliding under a figure's feet) */
  calm?: boolean; /** show the cockpit set by day (it is otherwise shown only with the night "cockpit" light) */ ckDay?: boolean;
  /** the cockpit: hide the near (+x) wall (a cut-away: the pilot, seat, wheel and floor show whole) */
  cutNear?: boolean;
  /** the storm sea (light "coastS"): the hull sitting in it (the swells ease round it, white water along it) and the age in
   *  frames of the touchdown spray */
  sea?: { hull?: V3; yaw?: number; spray?: number; amp?: number; shore?: number; calm?: [number, number, number][]; bores?: [number, number, number, number][] };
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
export const CARD_W: Record<CardKind, number> = { receipt: 0.216, receiptC: 0.216, letter66: 0.216, lost: 0.216, letter: 0.216, paper: 0.42 };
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


// ---- the Skyraider: nose toward local +z; parked on its wheels (a tail-dragger) its origin is 2.19 m up, nose up 0.27 ----
const AD_PARK_Y = 2.19, AD_PARK_PITCH = -0.27;
const plane = (kind: string, p: V3, yaw: number, pitch = 0, roll = 0) => ({ kind, p, yaw, pitch, roll });
/** a local offset turned like the world turns a prop (Euler YXZ: roll, then pitch, then yaw) */
const rot = (v: V3, yaw: number, pitch = 0, roll = 0): V3 => {
  let [x, y, z] = v; const cr = Math.cos(roll), sr = Math.sin(roll); [x, y] = [x * cr - y * sr, x * sr + y * cr];
  const cp = Math.cos(pitch), sp = Math.sin(pitch); [y, z] = [y * cp - z * sp, y * sp + z * cp];
  const cy = Math.cos(yaw), sy = Math.sin(yaw); [x, z] = [x * cy + z * sy, -x * sy + z * cy]; return [x, y, z]; };
/** small boxes round the Skyraider's nose (prop), tail, wing tips and fin top: whole in frame or fully out */
const ADKEYS = (p: V3, yaw: number, pitch = 0, roll = 0, name = "the Skyraider"): [string, V3, V3][] => ([[0, 0, 5.3], [0, 0, -6.0], [7.6, 0, 0.3], [-7.6, 0, 0.3], [0, 2.7, -5.8]] as V3[])
  .map((k) => { const q = add(p, ...rot(k, yaw, pitch, roll)); return [name, add(q, -0.4, -0.4, -0.4), add(q, 0.4, 0.4, 0.4)] as [string, V3, V3]; });
// ---- the base: the apron by the hangar (the soldier, the end), the pool far out on the grass, the farmhouse (the newspaper) ----
const FARM = Ba(-300, 0, -640), POOL = Ba(70, 0, -120);
/** a seated man in a raft at r (the raft's middle on the water), facing the camera, hands on the paddle across his lap */
const rafter = (who: string, r: V3, c: Cam, expr: Expr = "set") => { const tx = c.pos[0] - r[0], tz = c.pos[2] - r[2], l = Math.hypot(tx, tz) || 1, cp = add(r, (tx / l) * 0.32, 0.55, (tz / l) * 0.32), rr = camRight(c);
  return { person: P(who, add(r, 0, 0.1, 0), expr, 0, { mode: "sit", seated: true, onBoard: true, heading: Math.atan2(tx, tz), hw: [add(cp, rr[0] * 0.3, 0, rr[2] * 0.3), add(cp, -rr[0] * 0.3, 0, -rr[2] * 0.3)] }),
    paddle: { kind: "paddle", p: cp, yaw: Math.atan2(-rr[2], rr[0]) } }; };
/** breaker foam: rows of white streaks across the surf at these (x, z) points (coast coordinates), each w metres long */
const foam = (pts: number[][], w = 3.2) => pts.map(([x, z]) => ({ kind: "boatwake", p: Co(x, 0, z), yaw: PI / 2, w }));
/** the rear compartment (CK): the far wall at x -0.8, the parachute pack he sits on against it */
const PACK: V3 = add(CK, -0.52, 0.36, 0);

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // A Navy bomber ran out of fuel over the Pacific...: FIRST FRAME (the strangest moment, readable muted): close on the young
  // Army private in green standing scared on the wing of the ditched Navy Skyraider, the white stars on fuselage and wing round
  // him, water at the wing root; the pilot sits in a yellow raft behind (no label: the picture is the point)
  hookA: (s, f) => { const p = Co(-3, 0.55, 40), yaw = 0.9, pitch = 0.04;
    const wp = (x: number, z: number, y: number): V3 => { const q = add(p, ...rot([x, 0, z], yaw)); return [q[0], y, q[2]]; };
    const E = add(p, ...rot([3.6, -0.3, 0.3], yaw, pitch)), r2 = wp(2.5, -3.0, 0.02);
    const cam = move({ pos: wp(6.4, 4.2, 2.3), look: wp(3.46, -0.12, 0.98), fov: 48 }, { pos: wp(6.26, 4.0, 2.24), look: wp(3.46, -0.12, 0.98), fov: 48 }, f, s.a, s.b);
    const b = rafter("andH", r2, cam, "set"), r = camRight(cam), tx = cam.pos[0] - E[0], tz = cam.pos[2] - E[2], l = Math.hypot(tx, tz), hc = add(E, (tx / l) * 0.2, 0.86, (tz / l) * 0.2);
    return { light: "coastS", flatSun: true, dof: 0.006, focus: head(E), cam, sea: { hull: p, yaw, amp: 0.42, calm: [[r2[0], r2[2], 1.6]] },
      people: [P("eastwoodF", E, "nervous", 0, { onBoard: true, heading: yawTo(E, cam), hw: [add(hc, r[0] * 0.09, 0, r[2] * 0.09), add(hc, -r[0] * 0.09, 0, -r[2] * 0.09)] }), b.person],
      fg: [plane("adbent", p, yaw, pitch), { kind: "raft", p: r2, yaw: 0.9 }, b.paddle],
      crop: ["the Skyraider"], subjects: [["the soldier", head(E), 0.25]] }; },
  // ...and crammed in the back was a hitchhiker: Clint Eastwood. / The radios went out. / He was getting woozy from lack of oxygen.
  // Three setups in the cramped rear compartment, cut on the words: (a) from one side, gear pressing in round him; (b) a close
  // shot of the radio panel, its dials and lamps going dark; (c) close on him, heavy-lidded and swaying, holding the oxygen mask
  hookB: (s, f) => { const [c1, c2] = innerCuts("hookB"), E = PACK;
    if (f >= c1 && f < c2) { const at = add(CK, -0.05, 0.3, 0), dead = f >= W(1, "out.") - 2;
      const cam = { ...move({ pos: add(CK, 1.5, 1.11, -0.12), look: add(CK, -0.05, 0.94, 0) }, { pos: add(CK, 1.34, 1.09, -0.1), look: add(CK, -0.05, 0.94, 0) }, f, c1, c2), fov: 46 };
      return { light: "coastD", ckDay: true, cutNear: true, flatSun: true, closeup: true, dof: 0.004, focus: add(at, 0, 0.5, 0), cam,
        fg: [{ kind: "rpanel", p: at, w: dead ? 2 : 1 }],
        subjects: [["the radio", add(at, 0, 0.55, 0), 0.4]] }; }
    if (f < c1) { const cam = { ...move({ pos: add(CK, 1.2, 1.44, -0.66), look: add(CK, -0.5, 1.17, 0.02) }, { pos: add(CK, 1.02, 1.41, -0.54), look: add(CK, -0.5, 1.17, 0.02) }, f, s.a, c1), fov: 55 };
      return { light: "coastD", ckDay: true, cutNear: true, flatSun: true, closeup: true, dof: 0.012, focus: add(E, 0, 0.75, 0), cam,
        people: [P("eastwoodF", E, "nervous", 0.25, { mode: "sit", seated: true, onBoard: true, heading: PI / 2 + 0.35, headTilt: 0.08 })],
        subjects: [["Eastwood", add(E, 0, 0.8, 0), 0.2]] }; }
    const t = f - c2, sway = Math.sin(t * 0.17), cam = { ...move({ pos: add(CK, 1.18, 1.36, -0.13), look: add(CK, -0.52, 1.11, -0.06) }, { pos: add(CK, 1.08, 1.35, -0.12), look: add(CK, -0.52, 1.11, -0.06) }, f, c2, s.b), fov: 52 };
    const at = add(E, 0, 0, 0.012 * sway - 0.06), mk = add(CK, -0.34, 0.89, 0.096), hand = add(mk, 0.07, -0.05, 0.085), hand2 = add(mk, 0.07, -0.05, -0.085);
    return { light: "coastD", ckDay: true, flatSun: true, closeup: true, dof: 0.02, focus: add(E, 0, 0.8, 0), cam,
      people: [P("eastwood", at, "weary", 0, { mode: "sit", seated: true, onBoard: true, heading: PI / 2 + 0.3, headTilt: 0.06 + 0.17 * sway, tilt: 0.06 * sway, hw: [hand, hand2] })], grips: [hand, hand2],
      fg: [{ kind: "o2mask", p: mk, yaw: -PI / 2 - 0.3 }],
      subjects: [["Eastwood", add(E, 0, 0.8, 0), 0.2]] }; },
  // With fog rolling in over rough water,: the Skyraider comes down low under a grey overcast, fog closing the horizon, over steep
  // white-capped swells, prop stopped; then (at "the pilot put the plane down") it hits the water among the swells, spray flying
  fog: (s, f) => { const cut = innerCuts("fog")[0], late = f >= cut;
    if (late) { const t = f - cut, y = Math.max(0.8, 4.2 - 0.14 * t), p = Co(Math.max(0.05, 2.0 - 0.055 * t), y, 50), yaw = -PI / 2 + 0.5, down = y <= 0.8;
      const hit = Math.ceil((4.2 - 0.8) / 0.14);
      const cam = { pos: Co(0, 6.0, 15), look: Co(0, -0.6, 50), fov: 46, roll: 0 };
      return { light: "coastS", flatSun: true, dof: 0.003, focus: p, cam, sea: down ? { hull: p, yaw, spray: t - hit } : {},
        fg: [plane("adstop", p, yaw, down ? 0.03 : -0.06)],
        wholes: ADKEYS(p, yaw, -0.06), subjects: [["the Skyraider", p, 2]] }; }
    const t = f - s.a, p = Co(2.0 - 0.07 * t, 7.2 - 0.04 * t, 54), yaw = -PI / 2 + 0.35;
    const cam = { pos: Co(0, 6.0, 15), look: add(p, -p[0], -3.6, 0), fov: 46, roll: 0 };
    return { light: "coastS", flatSun: true, dof: 0.003, focus: p, cam, sea: {}, fg: [plane("adstop", p, yaw, 0.06, 0.08)],
      wholes: ADKEYS(p, yaw, 0.06, 0.08), likeOk: ["the Skyraider"], subjects: [["the Skyraider", p, 3]] }; },
  // Eastwood, a 21-year-old Army private, was heading back to Fort Ord from Seattle.: on the Navy air station's apron by day: the
  // young private in his olive uniform and cap, smiling, the parked Skyraider well behind him (pill ARMY PRIVATE, 21 / FORT ORD)
  ord: (s, f) => { const E = Ba(30.5, 0, -40), pp = Ba(25.5, AD_PARK_Y, 34), yaw = PI - 0.75;
    const cam = std(s, f, E, -0.35, 3.5, 0.3, 1.28, 1.45);
    return { light: "baseD", dof: 0.02, focus: head(E), cam, shadowR: 40,
      people: [P("eastwood", E, "smile", -0.1, { heading: PI })],
      fg: [plane("adpark", pp, yaw, AD_PARK_PITCH)], crop: ["the Skyraider"],
      subjects: [["Eastwood", head(E), 0.25]] }; },
  // The plane came down off Point Reyes, north of San Francisco, right side up.: from out at sea looking back at the shore in the
  // fog: the Skyraider sits upright on the water side-on, wings level, foam round it, the dim headland behind
  // (pill POINT REYES / MARIN COUNTY, CALIF.)
  reyes: (s, f) => { const p = Co(2.0, 0.62, 52), yaw = PI / 2;
    const cam = move({ pos: Co(2.8, 2.9, 90), look: Co(2.8, 1.6, 52) }, { pos: Co(2.8, 2.85, 89), look: Co(2.8, 1.6, 52) }, f, s.a, s.b);
    return { light: "coastS", flatSun: true, dof: 0.004, focus: p, cam, murk: [55, 230], sea: { hull: p, yaw, amp: 0.55, shore: 30 },
      fg: [plane("adbent", p, yaw, 0.03, 0)],
      wholes: ADKEYS(p, yaw, 0.03, 0), subjects: [["the Skyraider", add(p, 0, 0.4, 0), 2]] }; },
  // Both men got out of the sinking plane and inflated rubber life rafts.: low over the water: the two men sit in their yellow
  // rafts in front, the plane settling nose-down into the sea behind them (pill SEPT. 30, 1951)
  rafts: (s, f) => { const t = f - s.a, p = Co(-0.8, 0.1 - 0.0015 * t, 44), yaw = PI / 2 + 0.5, pitch = 0.31 + 0.0008 * t, r1 = Co(0.8, 0, 28.0), r2 = Co(-1.3, 0, 28.8);
    const cam = move({ pos: Co(-0.3, 1.5, 18.0), look: Co(-0.3, 1.3, 50) }, { pos: Co(-0.3, 1.5, 18.3), look: Co(-0.3, 1.3, 50) }, f, s.a, s.b);
    const a = rafter("eastwood", r1, cam, "set"), b = rafter("andH", r2, cam, "set");
    return { light: "coastS", flatSun: true, dof: 0.01, focus: r1, cam, sea: { hull: p, yaw, amp: 0.45, calm: [[r1[0], r1[2], 1.5], [r2[0], r2[2], 1.5]] },
      people: [a.person, b.person],
      fg: [plane("adbent", p, yaw, pitch, 0.05), { kind: "raft", p: r1, yaw: 0.3 }, { kind: "raft", p: r2, yaw: -0.4 }, a.paddle, b.paddle],
      crop: ["the Skyraider"], subjects: [["the soldier", add(r1, 0, 1.0, 0), 0.2], ["the pilot", add(r2, 0, 1.0, 0), 0.2]] }; },
  // They paddled together toward shore, until the breakers split them up.: from the beach looking out: the two rafts come in side
  // by side, then drift apart, a line of breaking foam rising between them
  split: (s, f) => { const t = f - s.a, u = smooth(u01(s, f)), cam = move({ pos: Co(0, 1.7, -1.2), look: Co(0, 0.6, 12) }, { pos: Co(0, 1.7, -0.8), look: Co(0, 0.6, 12) }, f, s.a, s.b);
    const r1 = Co(1.15 + 0.5 * u, 0, 9.6 - 0.008 * t), r2 = Co(-1.0 - 0.3 * u, 0, 10.0 - 0.008 * t), a = rafter("eastwood", r1, cam), b = rafter("andH", r2, cam);
    const up = smooth((f - s.a) / 45), B0 = Co(0, -0.05, 10.4 - 0.9 * u);
    return { light: "coastS", flatSun: true, dof: 0.012, focus: r1, cam,
      sea: { amp: 0.4, shore: 8, calm: [[r1[0], r1[2], 1.2], [r2[0], r2[2], 1.2]], bores: [[B0[0], B0[2] - 0.5, 1.6 + 0.6 * u, 0.8], [Co(0, 0, 6.6)[0], Co(0, 0, 6.6 + 1.2 * (1 - u))[2], 3.4, 0.5], [Co(-3.0, 0, 5)[0], Co(0, 0, 5)[2], 2.4, 0.4], [Co(3.4, 0, 14)[0], Co(0, 0, 14)[2], 3.5, 0.7]] },
      people: [a.person, b.person], fg: [{ kind: "raft", p: r1, yaw: 0.3 }, { kind: "raft", p: r2, yaw: -0.3 }, a.paddle, b.paddle,
        { kind: "breaker", p: B0, yaw: 0.06, w: 4.6, s: 0.4 + 0.3 * up }, { kind: "spray", p: add(B0, 0, 0.2 + 0.3 * up, 0.1), w: 1.3, s: 0.5 + 0.5 * up },
        { kind: "breaker", p: Co(-2.5, -0.1, 19), yaw: -0.05, w: 9, s: 1.0 }, { kind: "breaker", p: Co(6.5, -0.1, 24), yaw: 0.08, w: 8, s: 1.2 }],
      subjects: [["Eastwood", add(r1, 0, 1.0, 0), 0.2], ["the pilot", add(r2, 0, 1.0, 0), 0.2]] }; },
  // The surf threw Eastwood out of his raft.: low in the surf: a big breaker curls over behind him, the soldier is flung up out
  // of the white water, arms out, his yellow raft flipping away to the left, a nearer wave filling the foreground
  throw: (s, f) => { const t = f - s.a, u = u01(s, f), E = Co(0.05, -0.95 + 0.4 * Math.sin(u * PI * 0.8), 9.5);
    const cam = move({ pos: Co(0.45, 1.05, 4.9), look: Co(0.05, 0.3, 9.6) }, { pos: Co(0.45, 1.05, 5.15), look: Co(0.05, 0.3, 9.6) }, f, s.a, s.b);
    const raft = Co(0.62 + 0.16 * u, 1.05 + 0.45 * Math.sin(u * PI * 0.7), 10.1);
    return { light: "coastS", flatSun: true, dof: 0.008, focus: head(E), cam, closeup: true,
      sea: { amp: 0.3, shore: 6, calm: [[E[0], E[2], 1.3]], bores: [[E[0], E[2] - 0.2, 1.3, 0.5], [E[0] - 0.3, E[2] + 1.3, 3.2, 0.5], [E[0] + 1.6, E[2] - 2.0, 1.0, 0.3], [E[0] - 1.4, E[2] - 3.0, 1.2, 0.25]] },
      people: [P("eastwood", E, "shock", 0, { low: true, onBoard: true, heading: PI, wave: 1, tilt: 0.22 - 0.08 * Math.sin(t * 0.2) })],
      fg: [{ kind: "breaker", p: Co(0.1, -0.1, 11.6 - 0.45 * u), yaw: 0.04, w: 7.5, s: 1.75 },
        { kind: "raft", p: raft, yaw: -0.3, roll: -0.55 - 0.4 * u, pitch: -1.0, s: 0.6 },
        { kind: "breaker", p: Co(0.5, -0.22, 7.5), yaw: -0.14, w: 4.8, s: 0.56 + 0.05 * Math.sin(t * 0.25) },
        { kind: "spray", p: add(E, 0.05, -E[1] - 0.08, -0.35), w: 0.85 }, { kind: "spray", p: add(E, -0.55, -E[1] + 0.05, -0.15), w: 0.9 }, { kind: "spray", p: add(E, 0.65, -E[1] + 0.05, 0.1), w: 1.1 }, { kind: "spray", p: Co(1.5, 0.05, 10.2), w: 1.6 }],
      subjects: [["Eastwood", head(E), 0.2]] }; },
  // reaching for the rocks and sand on screen right while a curling breaker on the left drags him back out to sea
  back: (s, f) => { const t = f - s.a, u = smooth(u01(s, f)), D: V3 = [-0.75, 0, -0.66], R: V3 = [0.66, 0, -0.75];
    const E0 = Co(0, -0.78, 4.0), E = add(E0, -R[0] * 0.45 * u, 0, -R[2] * 0.45 * u);
    const at = (r: number, d: number, y: number): V3 => [E0[0] + R[0] * r + D[0] * d, y, E0[2] + R[2] * r + D[2] * d];
    const cam = move({ pos: at(0, -5.6, 1.55), look: at(-0.1, 0, 0.45) }, { pos: at(0, -5.4, 1.55), look: at(-0.1, 0, 0.45) }, f, s.a, s.b);
    const hand = add(E, R[0] * 0.86, 1.2 + 0.03 * Math.sin(t * 0.35), R[2] * 0.86), wy = -1.45;
    const bore = (p: V3, w: number, d: number): [number, number, number, number] => [p[0], p[2], w, d];
    return { light: "coastS", flatSun: true, dof: 0.006, focus: head(E), cam, murk: [30, 160],
      sea: { amp: 0.3, shore: 9, calm: [[E[0], E[2], 1.0]], bores: [bore(at(-1.6 + 0.3 * u, 0.5, 0), 1.3, 0.8), bore(at(1.4, 2.6, 0), 1.6, 0.7), bore(at(-0.6, 5.2, 0), 2.4, 0.6), bore(at(0.3 - 0.3 * u, -1.5, 0), 1.6, 0.35)] },
      people: [P("eastwood", E, "nervous", 0, { low: true, onBoard: true, heading: yawTo(E, cam), hw: [hand], tilt: -0.3 - 0.03 * Math.sin(t * 0.3) })],
      fg: [{ kind: "beach", p: Co(0, 0, 0) }, { kind: "breaker", p: at(-1.85 + 0.3 * u, 0.9, -0.1), yaw: wy, w: 4.2, s: 1.15 },
        { kind: "rocks", p: at(1.35, 3.0, -0.1), w: 1, s: 1.05 }, { kind: "rocks", p: at(-0.7, 6.0, 0.0), w: 3, s: 0.9 },
        { kind: "spray", p: at(1.2, 2.3, -0.1), w: 1.2 }, { kind: "spray", p: [E[0] - D[0] * 0.2, -0.12, E[2] - D[2] * 0.2] as V3, w: 0.6 }, { kind: "spray", p: at(-1.6 + 0.3 * u, 0.9, 0.55), w: 1.2 }],
      subjects: [["Eastwood", head(E), 0.2]] }; },
  // He dragged himself ashore and stumbled into an RCA radio station.: night at the station's lit door: soaked dark and dripping, he
  // staggers up onto the step from the right, catches the door frame with one hand and hangs on it, slumped
  // (pill RCA RADIO STATION / POINT REYES)
  ashore: (s, f) => { const t = f - s.a, arrive = 56, k = clamp01(t / arrive), st = Co(0, 0.9, -30);
    const x = 1.45 - 0.45 * k, z = -26.55 - 0.2 * k, y = x > 0.95 + 0.1 ? coastY(x, z) + (1.09 - coastY(x, z)) * clamp01((1.25 - x) / 0.2) : 1.09, E = Co(x, y, z), here = k >= 1;
    const sway = here ? 0.03 * Math.sin(t * 0.14) : 0.09 * Math.sin(t * 0.3);
    const cam = move({ pos: Co(1.35, 2.35, -20.3), look: Co(0.72, 2.22, -27), fov: 41 }, { pos: Co(1.3, 2.32, -20.6), look: Co(0.7, 2.22, -27), fov: 41 }, f, s.a, s.b);
    const jamb = Co(0.6, 2.2 + 0.01 * Math.sin(t * 0.14), -26.86);
    const side = here ? { phase: 0, mirror: true, stand: true, carry: jamb } : { phase: ph(f, 0.04), mirror: true, stride: 0.6 };
    // water running off him: drops falling from his chin, hands and jacket hem, and a few left on the step behind him
    const drops = Array.from({ length: 11 }, (_, i) => { const c = ((t * (0.045 + 0.004 * (i % 4)) + i * 0.618) % 1), top = 1.55 - 0.75 * ((i * 0.37) % 1), ox = ((i * 0.53) % 1) * 0.34 - 0.17;
      return { kind: "drop", p: add(E, ox + (i % 2 ? 0.08 : -0.02), Math.max(0.04, top * (1 - c * c)), 0.12), s: 0.7 }; });
    return { light: "coastN", flatSun: true, dof: 0.008, focus: head(E), cam,
      people: [P("eastwoodW", E, "weary", 0, { tilt: (here ? 0.15 : 0.1) + sway, side })],
      fg: [{ kind: "station", p: st, yaw: PI }, ...drops, { kind: "spill", p: Co(0, 0, -26.1), w: 3.4 }, { kind: "oats", p: Co(1.5, coastY(1.5, -24.3) - 0.05, -24.3), w: 0.5, s: 0.45 }, { kind: "oats", p: Co(0.05, coastY(0.05, -24.3) - 0.05, -24.3), w: 0.6, s: 0.5 }],
      subjects: [["Eastwood", head(E), 0.25], ["the door", add(st, 0, 1.1, 3.0), 0.4]] }; },
  // The operator said the soaked soldier was dazed and could hardly speak.: inside the station by lamplight: the operator in his
  // cardigan stands at his radio set, one hand on it, looking at the soaked young soldier, who stands heavy-eyed by the desk, his
  // uniform dark with seawater, capless, dripping into a puddle at his feet
  // (pill EARL FOSTER / RADIO OPERATOR)
  operator: (s, f) => { const O = Rm(-2.45, 0, 2.85), E = Rm(-1.05, 0, 1.55), t = f - s.a;
    // seawater running off his chin, cuffs and jacket hem
    const drops = Array.from({ length: 9 }, (_, i) => { const c = (t * (0.04 + 0.004 * (i % 4)) + i * 0.618) % 1, top = 1.45 - 0.7 * ((i * 0.37) % 1), ox = (i % 2 ? 1 : -1) * (0.19 + 0.09 * ((i * 0.53) % 1));
      return { kind: "drop", p: add(E, ox, Math.max(0.04, top * (1 - c * c)), -0.2), s: 0.8 }; });
    const cam = { ...move({ pos: Rm(-1.75, 1.72, -2.9), look: Rm(-1.75, 1.15, 2.3) }, { pos: Rm(-1.75, 1.7, -2.6), look: Rm(-1.75, 1.15, 2.3) }, f, s.a, s.b), fov: 54 };
    return { light: "af58", lampAt: Rm(-0.6, 3.0, 1.2), dof: 0.03, focus: head(E), cam,
      people: [P("foster", O, "firm", 0.4, { heading: PI + 0.35, hw: [Rm(-2.3, 1.33, 2.2)] }), P("eastwoodW", E, "weary", -0.3, { heading: PI - 0.4 })],
      fg: [{ kind: "odesk", p: Rm(-2.2, 0, 2.12), w: 1.5 }, { kind: "radio", p: Rm(-2.0, 0.76, 2.05), yaw: 0 }, { kind: "puddle", p: add(E, -0.02, 0, -0.08), w: 0.92 }, ...drops],
      subjects: [["the operator", head(O), 0.25], ["Eastwood", head(E), 0.25]] }; },
  // The pilot's raft reached a ranch up the coast.: from the surf looking inland: the pilot in his white helmet hauls his raft up the
  // sand toward a ranch fence and a white ranch house on the rise (pill F. C. ANDERSON / NAVY PILOT)
  ranch: (s, f) => { const t = f - s.a, A = CG(-0.4 - 0.012 * t, -1.6), R = add(A, 1.05, 0.0, 0.05);
    const cam = move({ pos: Co(1.4, 1.75, 6.6), look: Co(-0.6, 1.4, -6) }, { pos: Co(1.3, 1.75, 6.2), look: Co(-0.6, 1.4, -6) }, f, s.a, s.b);
    return { light: "coastD", dof: 0.02, focus: head(A), cam,
      people: [P("andH", A, "set", 0, { side: { phase: ph(f, 0.035), mirror: true, stride: 0.6, carry: add(A, 0.5, 0.32, 0.05) } })],
      fg: [{ kind: "raft", p: R, yaw: PI / 2 }, { kind: "farm", p: CG(-8, -47), yaw: PI }, { kind: "split", p: CG(-3, -36), yaw: 0 }, { kind: "split", p: CG(2.5, -36), yaw: 0 }],
      wholes: [["the ranch house", add(CG(-8, -47), -4.4, 0, -3.4), add(CG(-8, -47), 4.4, 7.6, 5.4)]],
      subjects: [["the pilot", head(A), 0.25]] }; },
  // The Coast Guard reunited them, both unhurt.: on the beach by day: a Coast Guard man in dark blue stands between the pilot and the
  // soldier, all three smiling, the Coast Guard lifeboat drawn up at the water behind them
  reunite: (s, f) => { const E = CG(0.85, -2.5), C = CG(0, -2.75), A = CG(-0.77, -2.5);
    const cam = std(s, f, C, -0.35, 6.4, 0.3, 0.85, 1.5);
    return { light: "coastD", dof: 0.02, focus: head(C), cam,
      people: [P("eastwood", E, "relief", -0.3, { heading: PI - 0.2 }), P("cguard", C, "smile", 0, { heading: PI }), P("andH", A, "relief", 0.3, { heading: PI + 0.2 })],
      fg: [{ kind: "lifeboat", p: Co(-1.0, 0, 7.5), yaw: PI / 2 + 0.25 }],
      subjects: [["Eastwood", head(E), 0.25], ["the Coast Guard man", head(C), 0.25], ["the pilot", head(A), 0.25]] }; },
  // The next day, it was in the newspapers.: a man on his farmhouse porch in the morning holds up the front page: a headline bar and
  // a photo of the plane on the sea (no words readable) (pill DAILY INDEPENDENT JOURNAL / OCT. 1, 1951)
  paper: (s, f) => { const R = add(FARM, 1.6, 0.4, -4.45);
    const cam = move({ pos: add(FARM, 1.6, 1.85, -8.0), look: add(FARM, 1.6, 1.62, -4.45) }, { pos: add(FARM, 1.6, 1.83, -7.75), look: add(FARM, 1.6, 1.62, -4.45) }, f, s.a, s.b);
    const h = held(cam, R, "paper", 1.12);
    return { light: "baseD", dof: 0.02, focus: h.card.p, cam, shadowR: 30,
      people: [P("reader", R, "neutral", 0, { heading: PI, hw: h.hw, y0: 0.4 })], cards: [h.card], grips: h.grips,
      fg: [{ kind: "farm", p: FARM, yaw: 0 }],
      subjects: [["the reader", head(R), 0.25], ["the newspaper", h.card.p, 0.1]] }; },
  // And the strange part? The soldier who nearly drowned was a swimming instructor.: at the Fort Ord pool by day: the young soldier in
  // a white T-shirt and his cap stands on the pool's edge, smiling, the lanes and their floats stretching away behind him
  // (pill SWIMMING INSTRUCTOR / FORT ORD)
  swim: (s, f) => { const E = add(POOL, 1.6, 0.3, -13.3);
    const cam = move({ pos: add(POOL, 1.9, 1.95, -17.6), look: add(POOL, 1.3, 1.05, -6) }, { pos: add(POOL, 1.9, 1.95, -17.2), look: add(POOL, 1.3, 1.05, -6) }, f, s.a, s.b);
    return { light: "baseD", dof: 0.02, focus: head(E), cam, shadowR: 40,
      people: [P("eastwoodT", E, "smile", 0, { heading: PI, y0: 0.3 })],
      fg: [{ kind: "pool", p: POOL, yaw: 0, w: 25 }],
      subjects: [["Eastwood", head(E), 0.25], ["the pool", add(POOL, 0, 0.2, -4), 2]] }; },
  // jacket, holds a film clapper slate by his movie camera and director's chair; out on the water an airliner floats on its belly
  // (pill SULLY / 2016)
  sully: (s, f) => { const E = CG(0.2, -2.2), mc = CG(1.15, -1.7), ch = CG(-0.36, -1.3);
    const cam = move({ pos: [E[0] + 0.3, E[1] + 2.5, E[2] - 5.0], look: [E[0] + 0.5, E[1] - 0.22, E[2] + 6] }, { pos: [E[0] + 0.3, E[1] + 2.5, E[2] - 4.75], look: [E[0] + 0.5, E[1] - 0.22, E[2] + 6] }, f, s.a, s.b);
    const sl = add(E, -0.02, 0.84, -0.2), L = add(sl, 0.23, -0.04, -0.01), Rr = add(sl, -0.23, -0.04, -0.01);
    return { light: "today", flatSun: true, calm: true, dof: 0.006, focus: head(E), cam,
      people: [P("eastwoodOld", E, "smile", 0.3, { heading: PI, hw: [L, Rr] })], grips: [L, Rr],
      fg: [{ kind: "mcam", p: mc, yaw: PI }, { kind: "slate", p: sl }, { kind: "dchair", p: ch, yaw: -0.3 }, ...[[1.05, -3.7, 0.5], [-0.35, -3.5, 0.45], [0.45, -4.0, 0.35]].map(([x, z, k]) => ({ kind: "oats", p: CG(x, z), w: 0.8, s: k })), { kind: "airliner", p: Co(-10, 0, 165), yaw: PI / 2 + 0.35 }],
      wholes: [["the airliner", Co(-29, -1, 152), Co(9, 10, 178)]],
      subjects: [["Eastwood", head(E), 0.25], ["the airliner", Co(-10, 2.5, 165), 6]] }; },
  // As for his pilot... 16 months later, he vanished on a night mission in the Korean War.: night over the sea: a Skyraider flies away
  // from us, low over the dark water toward the moon, getting smaller
  vanish: (s, f) => { const t = f - s.a, p = Co(-12 - 0.15 * t, 14.5 + 0.03 * t, 50 + 0.25 * t), yaw = Math.atan2(-0.15, 0.25);
    const cam = { pos: Co(-4, 9.5, 14), look: add(p, 0, -2.5, 0), fov: 46, roll: 0 };
    return { light: "coastN", flatSun: true, dof: 0.005, focus: p, cam, fg: [plane("adfly", p, yaw, -0.04, 0.12)],
      wholes: ADKEYS(p, yaw, -0.04, 0.12), likeOk: ["the Skyraider"], subjects: [["the Skyraider", p, 3]] }; },
  // Would you have hitched that ride?: the apron by day: the young soldier stands smiling by the parked Skyraider (the end card: the
  // mascot walks in at the left and smacks Subscribe)
  end: (s, f) => { const O = Ba(46, 0, -40), cx = O[0] + 0.62, pp = Ba(53, AD_PARK_Y, -14), yaw = PI / 2 + 0.5;
    const cam = move({ pos: [cx, O[1] + 2.4, O[2] - 6.1], look: [cx, O[1] + 1.2, O[2] + 4] }, { pos: [cx, O[1] + 2.4, O[2] - 5.85], look: [cx, O[1] + 1.2, O[2] + 4] }, f, s.a, s.b);
    return { light: "baseD", dof: 0.02, focus: head(O), cam, shadowR: 40,
      people: [P("eastwood", O, "smile", 0, { heading: PI })],
      fg: [plane("adpark", pp, yaw, AD_PARK_PITCH)], crop: ["the Skyraider"],
      subjects: [["Eastwood", head(O), 0.25]] }; },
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
const WHIP = new Set(["ord", "rafts", "ashore", "operator", "ranch", "paper", "swim", "sully", "vanish", "end"]);
/** cuts inside a shot (a new angle on the same moment), each on a caption group's start */
const INNER: Record<string, () => number[]> = { hookB: () => [wordAt(1, "The"), wordAt(1, "woozy")], fog: () => [W(2, "the")] };
export const innerCuts = (g: string): number[] => { const k = INNER[g]; return k ? k().filter((f) => f > 0) : []; };
export const whipAt = (s: ShotDef, f: number) => { const inner = innerCuts(s.g);
  return Math.max(WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0, ...inner.map((w) => Math.max(0, 1 - Math.abs(f - (w + 1)) / 3)), 0); };


// ---------------- labels: every text is listed as verified in factcheck.md ("On-screen text") ----------------
export type Item = { strike?: boolean; noPop?: boolean; tail?: boolean; tailPx?: number; x?: number; key: string; kind: "stamp" | "pill" | "call"; text: string; sub?: string; f0: number; f1: number; y: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const S = (g: string) => SHOTS.find((x) => x.g === g)!.a;
/** the sub line's size */
export const SUB = 58;
export const ITEMS = (): Item[] => ([
  { key: "clint", kind: "pill", text: "CLINT EASTWOOD", f0: 0, f1: W(1, "He"), noPop: true, y: 21, size: 84 },
  { key: "pvt", kind: "pill", text: "ARMY PRIVATE, 21", sub: "FORT ORD, CALIF.", f0: S("ord"), f1: B("ord"), y: 21, size: 86 },
  { key: "reyes", kind: "pill", text: "POINT REYES", sub: "MARIN COUNTY, CALIF.", f0: S("reyes"), f1: B("reyes"), y: 21, size: 90 },
  { key: "sept", kind: "pill", text: "SEPT. 30, 1951", f0: S("rafts"), f1: B("rafts"), y: 21, size: 90 },
  { key: "rca", kind: "pill", text: "RCA RADIO STATION", sub: "POINT REYES", f0: S("ashore"), f1: B("ashore"), y: 21, size: 80 },
  { key: "foster", kind: "pill", text: "EARL FOSTER", sub: "RADIO OPERATOR", f0: S("operator"), f1: B("operator"), y: 21, size: 90 },
  { key: "anderson", kind: "pill", text: "F. C. ANDERSON", sub: "NAVY PILOT", f0: S("ranch"), f1: B("ranch"), y: 21, size: 86 },
  { key: "ij", kind: "pill", text: "DAILY INDEPENDENT JOURNAL", sub: "OCT. 1, 1951", f0: S("paper"), f1: B("paper"), y: 21, size: 64 },
  { key: "swim", kind: "pill", text: "SWIMMING INSTRUCTOR", sub: "FORT ORD", f0: S("swim"), f1: B("swim"), y: 21, size: 76 },
  { key: "sully", kind: "pill", x: 27, text: "SULLY", sub: "2016", f0: S("sully"), f1: B("sully"), y: 21, size: 96 },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, f0: i.key === "clint" ? i.f0 : Math.max(i.f0, shotAt(i.f1 - 1).a) })).map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }))
  .map((i) => { const n = Math.max(i.text.length, (i.sub ?? "").length * 0.85), fit = i.kind === "stamp" ? Math.min(i.size ?? 160, 700 / (n * 0.75)) : i.kind === "pill" ? Math.min(i.size ?? 66, 840 / (i.text.length * 0.68)) : Math.min(i.size ?? 130, 960 / (n * 0.7));
    const halfPx = i.kind === "stamp" ? (fit + 80) / 2 + 24 : i.kind === "pill" ? (fit * 1.05 + (i.sub ? SUB * 1.1 : 0) + 60) / 2 : fit / 2;
    return { ...i, y: Math.max(i.y, 19.6 + (halfPx / 1920) * 100) }; });
/** caption groups whose words a label already says are left out of the captions */
const grp = (a: number) => { const i = GROUP_STARTS.indexOf(snap(a)); return GROUP_STARTS[i]; };
const grpEnd = (a: number) => { const i = GROUP_STARTS.indexOf(snap(a)); return GROUP_STARTS[i + 1] ?? TOTAL; };
/** one frame early at both ends (a word starting in a frame's first half must not slip past the mute) */
const muteGroups = (g0: string, g1: string): [number, number] => [grp(G(g0)) - 1, grpEnd(G(g1)) - 1];
export const CAPTION_MUTE: [number, number][] = [
  muteGroups("clint eastwood", "clint eastwood"), muteGroups("a 21-year-old", "a 21-year-old"), muteGroups("to fort ord", "to fort ord"),
  muteGroups("off point reyes", "off point reyes"),
];
