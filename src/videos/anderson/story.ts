// Lt. Francis C. Anderson: every shot's camera, cast and props, frame by frame. Cuts come from the narration (timeline.ts)
// and sit on caption group starts, so re-timing the voice re-times the shots. Sets are in place.ts; in each, cameras mostly
// sit on the -z side looking toward +z (world +x is screen LEFT). Nobody is ever shown hurt; the loss is shown only as an
// empty sea, an empty deck spot and a wall of names.
import type { Expr } from "../bridge/toon";
import { V3, FPS, Co, Ba, Rm, CK, groundY, coastY, SET, SetKey } from "./place";
/** the carrier flight deck height above the sea (jets.ts DECK_Y; not imported so the plan check needs no three.js) */
const DECK_Y = 16;
import { TOTAL, words, wordAt } from "./timeline";
import { groupWords } from "../shared/capgroup";
import { SHAKE } from "../shared/shake";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
/** coastN / coastD / today: the coast by night (1958), by day (1958, 2004) or today; cockpit: the B-47's cockpit by night;
 *  baseN / baseD: Hunter AFB; cut: the cut-away of the sound's floor; af58 / pent / brief: the office's three dressings */
export type Light = "coastN" | "coastD" | "today" | "baseN" | "baseD" | "cut" | "bed" | "cockpit" | "af58" | "pent" | "brief";

/** the captions' tidy grouping (shared/capgroup.ts) and the phrases it must never split */
export const CAP_TIDY = { size: 55, width: 690, keep: ["navy pilot", "clint eastwood", "aircraft carrier", "francis coleman anderson", "south dakota", "in september 1951", "out of fuel", "life rafts", "north korea", "john schmid", "night attack", "courts of the missing", "defense department", "unaccounted for", "a year later", "lived to 96", "never came home", "never been found", "january 28, 1953", "his crewman"] };
export const GROUPS = groupWords(words(), [], FPS, CAP_TIDY);
export const GROUP_STARTS = GROUPS.map((g) => Math.ceil(g.s * FPS));
const snap = (f: number) => (f === 0 ? 0 : GROUP_STARTS.reduce((b, g) => (Math.abs(g - f) < Math.abs(b - f) ? g : b), GROUP_STARTS[0]));
/** the caption group that starts with these words (its first frame; -1 if none, never throws: Root imports every comp) */
const G = (head: string) => { const h = head.toLowerCase(); const g = GROUPS.find((x) => x.ws.map((w) => w.w.toLowerCase().replace(/[^\w'$-]/g, "")).join(" ").startsWith(h)); if (!g) return -1; return Math.ceil(g.s * FPS); };

// every cut on a caption group's start (no shot under 45 frames)
const W = (seg: number, w: string) => snap(wordAt(seg, w));
const CUTS: [string, number][] = [
  ["hookA", 0],                  // This Navy pilot went into the ocean twice and lived both times...
  ["hookB", W(0, "then")],       // then one night, he vanished.
  ["hitch", W(1, "The")],        // The first time, his passenger was a hitchhiking soldier: Clint Eastwood.
  ["ditch", W(2, "Out")],        // Out of fuel off California, he set the plane down on the sea, and both men made for shore in life rafts.
  ["cat1", W(3, "The")],         // The second time, a catapult failed
  ["cat2", W(3, "as")],          // as his plane left an aircraft carrier, and it went into the sea.
  ["name", W(4, "You")],         // You see, his name was Francis Coleman Anderson,
  ["sd", W(4, "a")],             // a Navy pilot from South Dakota.
  ["sept", W(5, "That")],        // That first crash was in September 1951.
  ["surf", W(5, "Waves")],       // Waves pulled the two rafts apart, but both men reached land unhurt.
  ["holly", W(6, "Eastwood")],   // Eastwood went on to Hollywood. Anderson went to war.
  ["kear1", W(7, "A")],          // A year later, he was flying Skyraiders
  ["kear2", W(7, "off")],        // off the aircraft carrier Kearsarge, near Korea.
  ["fail1", W(8, "When")],       // When the catapult failed there,
  ["fail2", W(8, "pulled")],     // (rescuers) pulled him and his crewman out unharmed.
  ["night", W(9, "Then")],       // Then, on January 28, 1953,
  ["schmid", W(9, "he")],        // he and his crewman, John Schmid,
  ["launch", W(9, "night")],     // (took off) on a night attack over North Korea.
  ["back", W(10, "Their")],      // Their Skyraider never made it back to the ship.
  ["search", W(11, "Searchers")],// Searchers found no wreck, and no trace of either man.
  ["home1", W(12, "Eastwood")],  // Eastwood lived to 96.
  ["home2", W(12, "Anderson")],  // Anderson never came home.
  ["courts", W(13, "the")],      // (His name is on) the Courts of the Missing in Hawaii,
  ["dpaa", W(13, "still")],      // (and the Defense Department) still lists both men as unaccounted for.
  ["sea", W(14, "The")],         // The pilot who beat the sea twice has never been found.
  ["end", W(15, "Do")],          // Do you think he ever will be? (the end card)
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
  calm?: boolean; /** show the cockpit set by day (it is otherwise shown only with the night "cockpit" light) */ ckDay?: boolean;
  /** the cockpit: hide the near (+x) wall (a cut-away: the pilot, seat, wheel and floor show whole) */
  cutNear?: boolean;
  /** open sea: wave height (the water shader's amplitude; overrides calm) and, with fineSea, a finely divided water sheet
   *  round the camera so the waves have real shape */
  amp?: number; fineSea?: boolean;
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
/** the water shader's wave height at world (x, z), time t seconds, per unit amplitude (peigneur/psets.ts pWater) */
const seaAt = (x: number, z: number, t: number) => 0.11 * Math.sin(x * 0.9 + t * 1.3) + 0.07 * Math.sin(z * 1.3 - t * 1.7 + x * 0.4) + 0.04 * Math.sin((x + z) * 2.6 + t * 2.4) + 0.025 * Math.sin(x * 5.1 - z * 3.7 + t * 3.1);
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
// ---- the carrier: on the sea off the beach, its bow toward -x (screen right from the beach), the island on the shore side ----
const CV = Co(0, 0, 300), CYAW = -PI / 2;
/** a point on the carrier: lx across the deck (+ = to port, away from the shore), lz along it (+ = toward the bow), y above the deck */
const DK = (lx: number, lz: number, y = 0): V3 => [CV[0] - lz, DECK_Y + y, CV[2] + lx];
/** the deck's heading toward the bow, as a yaw */
const BOW = -PI / 2;
// ---- the base: the apron by the hangar (the hitch, the name, Hollywood), the prairie farm and the memorial far out on the grass ----
const FARM = Ba(-300, 0, -640), COURTS = Ba(-300, 0, -790);
const SEAT = add(CK, 0, 0.52, -0.1);
/** a seated man in a raft at r (the raft's middle on the water), facing the camera, hands on the paddle across his lap */
const rafter = (who: string, r: V3, c: Cam, expr: Expr = "set") => { const tx = c.pos[0] - r[0], tz = c.pos[2] - r[2], l = Math.hypot(tx, tz) || 1, cp = add(r, (tx / l) * 0.32, 0.55, (tz / l) * 0.32), rr = camRight(c);
  return { person: P(who, add(r, 0, 0.1, 0), expr, 0, { mode: "sit", seated: true, onBoard: true, heading: Math.atan2(tx, tz), hw: [add(cp, rr[0] * 0.3, 0, rr[2] * 0.3), add(cp, -rr[0] * 0.3, 0, -rr[2] * 0.3)] }),
    paddle: { kind: "paddle", p: cp, yaw: Math.atan2(-rr[2], rr[0]) } }; };

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // This Navy pilot went into the ocean twice and lived both times...: frame 0 is the strangest picture: the Navy pilot (white
  // helmet) and the young soldier (Army olive) side by side in two yellow rafts, the whole Skyraider settling nose-down behind
  // them, seen from a low front quarter, its stopped blades bent back to stubs
  hookA: (s, f) => { const p = Co(-0.55, 0.55, 33), yaw = PI + 0.95, pitch = 0.1, roll = -0.03;
    const r1 = Co(0.92, 0, 14.2), r2 = Co(-0.5, 0, 12.3);
    const cam = move({ pos: Co(0, 2.25, 6.6), look: Co(0, 1.12, 13), fov: 47 }, { pos: Co(0, 2.24, 6.9), look: Co(0, 1.12, 13), fov: 47 }, f, s.a, s.b);
    const a = rafter("andH", r1, cam), b = rafter("eastwood", r2, cam, "shock");
    return { light: "coastD", flatSun: true, dof: 0.004, focus: r2, cam,
      people: [a.person, b.person],
      fg: [plane("adbent", p, yaw, pitch, roll), { kind: "raft", p: r1, yaw: 0.12 }, { kind: "raft", p: r2, yaw: -0.12 }, a.paddle, b.paddle,
        { kind: "ring", p: Co(0, -0.02, 28), w: 7 }, { kind: "boatwake", p: add(r1, 0.2, 0, -1.4), yaw: PI / 2, w: 1.6 }, { kind: "boatwake", p: add(r2, -0.2, 0, -1.3), yaw: PI / 2, w: 1.6 },
        { kind: "boatwake", p: Co(0.5, 0, 10.2), yaw: PI / 2, w: 1.5 }, { kind: "boatwake", p: Co(-0.3, 0, 9.4), yaw: PI / 2 + 0.2, w: 1.2 }],
      wholes: ADKEYS(p, yaw, pitch, roll),
      subjects: [["the pilot", add(r1, 0, 1.0, 0), 0.2], ["Eastwood", add(r2, 0, 1.0, 0), 0.2], ["the Skyraider", p, 3]] }; },
  // ...then one night, he vanished.: night over the sea: the Skyraider flies away from us, low over the dark water toward the
  // moon, getting smaller
  hookB: (s, f) => { const t = f - s.a, p = Co(-10 - 0.3 * t, 14 + 0.08 * t, 48 + 0.5 * t), yaw = Math.atan2(-0.3, 0.5);
    const cam = { pos: Co(-4, 9.5, 14), look: add(p, 0, -2.5, 0), fov: 46, roll: 0 };
    return { light: "coastN", flatSun: true, dof: 0.005, focus: p, cam, fg: [plane("adfly", p, yaw, -0.04, 0.12)],
      wholes: ADKEYS(p, yaw, -0.04, 0.12), likeOk: ["the Skyraider"],
      subjects: [["the Skyraider", p, 3]] }; },
  // The first time, his passenger was a hitchhiking soldier: Clint Eastwood.: the Navy air station's apron by day: Eastwood, a
  // young Army private, his duffel bag on the ground beside him, stands beside the pilot, who points him to the parked Skyraider behind them
  // (pill CLINT EASTWOOD / ARMY PRIVATE)
  hitch: (s, f) => { const E = Ba(30.5, 0, -40), A = Ba(29.75, 0, -39.7), pp = Ba(29.7, AD_PARK_Y, -1), yaw = PI - 0.75;
    const cam = move({ pos: Ba(30.15, 2.2, -45.5), look: Ba(30.1, 1.54, -39.6) }, { pos: Ba(30.15, 2.2, -45.3), look: Ba(30.1, 1.54, -39.6) }, f, s.a, s.b);
    return { light: "baseD", dof: 0.02, focus: head(E), cam, shadowR: 40,
      people: [P("eastwood", E, "smile", -0.2, { heading: PI }), P("and", A, "smile", 0, { side: { phase: 0, mirror: true, stand: true, point: add(A, -0.45, 1.25, 0.2) } })],
      fg: [plane("adpark", pp, yaw, AD_PARK_PITCH), { kind: "duffel", p: add(E, 0.4, 0, -0.1), yaw: 0.2 }],
      wholes: ADKEYS(pp, yaw, AD_PARK_PITCH),
      subjects: [["Eastwood", head(E), 0.25], ["the pilot", head(A), 0.25]] }; },
  // The second time, a catapult failed...: on the carrier's flight deck by day, from behind and beside: the Skyraider sits on the
  // catapult at the bow, its prop a blur; a deck officer in a yellow jersey holds the launch flags up beside it
  cat1: (s, f) => { const p = DK(-5, 96, AD_PARK_Y), O = DK(3, 104);
    const cam = move({ pos: DK(12, 112, 1.7), look: DK(-4, 97, 2.0) }, { pos: DK(11.6, 111.6, 1.7), look: DK(-4, 97, 2.0) }, f, s.a, s.b);
    return { light: "coastD", flatSun: true, dof: 0.01, focus: p, cam,
      people: [P("ydeck", O, "set", 0, { onBoard: true, heading: yawTo(O, cam) + 0.6, hw: [add(O, 0.3, 1.75, 0), add(O, -0.3, 1.75, 0)] })],
      fg: [{ kind: "carrier", p: CV, yaw: CYAW }, plane("adrun", p, BOW, AD_PARK_PITCH), { kind: "wands", p: add(O, 0, 1.45, 0), yaw: yawTo(O, cam) }],
      crop: ["the Skyraider", "the carrier"],
      subjects: [["the Skyraider", add(p, 0, 0.6, 0), 1.5], ["the deck officer", head(O), 0.25]] }; },
  // ...as his plane left an aircraft carrier, and it went into the sea.: from high off the port bow: the whole carrier (pointed
  // bow, flight deck with parked planes, island) runs up the frame; the Skyraider rolls off the deck's edge near the bow too slow, sags, and
  // drops into the sea beside the bow, a foam ring where it hits
  cat2: (s, f) => { const t = f - s.a, tH = 52, k = Math.min(1, t / tH), drop = Math.max(0, Math.min(t, tH) - 34) / (tH - 34);
    const lx = -4 + 30.5 * Math.min(1, t / 37), lz = 66 + 28 * k + 0.02 * Math.max(0, t - tH), y = AD_PARK_Y + (1.0 - DECK_Y - AD_PARK_Y) * drop * drop;
    const p = DK(lx, lz, y), pitch = 0.3 * drop, yaw = BOW + 0.55 * k;
    const cam = move({ pos: DK(36, 230, 48), look: DK(8, 70, -24), fov: 48 }, { pos: DK(35.5, 227, 47.5), look: DK(8, 70, -24), fov: 48 }, f, s.a, s.b);
    const parked = [[-7, 20], [7, -30], [-7, -55], [6, -80]].map(([x, z]) => plane("adpark", DK(x, z, AD_PARK_Y), BOW, AD_PARK_PITCH));
    return { light: "coastD", flatSun: true, dof: 0.002, focus: p, cam,
      fg: [{ kind: "carrier", p: CV, yaw: CYAW }, ...parked, { ...plane(t < tH ? "adrun" : "adstop", p, yaw, pitch), s: 1.5 },
        // a plane-guard boat in the near water, heading for the splash
        { kind: "launch", p: DK(19 + 0.02 * t, 160 - 0.08 * t, -DECK_Y), yaw: BOW + PI - 0.5 },
        ...(t >= tH ? [{ kind: "ring", p: [p[0], 0, p[2]] as V3, w: Math.min(12.5, 9 + 0.2 * (t - tH)) }] : [])],
      crop: ["the carrier"],
      subjects: [["the Skyraider", p, 2]] }; },
  // You see, his name was Francis Coleman Anderson,: on the apron, close: Anderson in his leather flight jacket, smiling, his
  // Skyraider parked behind him (pill FRANCIS C. ANDERSON / NAVY PILOT)
  name: (s, f) => { const A = Ba(46, 0, -40), pp = Ba(40, AD_PARK_Y, -16), yaw = PI / 2 + 0.3;
    const cam = std(s, f, A, 0.25, 3.6, 0.3, 1.32, 1.5);
    return { light: "baseD", dof: 0.02, focus: head(A), cam, shadowR: 40,
      people: [P("and", A, "smile", 0.2, { heading: PI })],
      fg: [plane("adpark", pp, yaw, AD_PARK_PITCH)], crop: ["the Skyraider"],
      subjects: [["Anderson", head(A), 0.25]] }; },
  // ...a Navy pilot from South Dakota.: the prairie: a white farmhouse and a grain elevator under a big sky, the young Navy pilot
  // at the gate in his uniform (pill SOUTH DAKOTA)
  sd: (s, f) => { const A = add(FARM, 0.0, 0, -28.5);
    const cam = move({ pos: add(FARM, 0.3, 1.5, -33.5), look: add(FARM, -1.6, 2.0, 0) }, { pos: add(FARM, 0.3, 1.5, -33.2), look: add(FARM, -1.6, 2.0, 0) }, f, s.a, s.b);
    return { light: "baseD", dof: 0.02, focus: head(A), cam, shadowR: 40,
      people: [P("and", A, "smile", 0, { heading: PI })],
      fg: [{ kind: "farm", p: FARM, yaw: 0 }, { kind: "elevator", p: add(FARM, -14, 0, 60), yaw: 0.4 }],
      wholes: [["the farmhouse", add(FARM, -4.4, 0, -5.4), add(FARM, 4.4, 7.6, 3.4)]],
      subjects: [["Anderson", head(A), 0.25]] }; },
  // Out of fuel off California, he set the plane down on the sea,: the Skyraider comes in with its prop stopped and touches down,
  // upright, a long white spray behind it; then (and both men) both men
  // paddle for shore in two yellow life rafts, the plane settling into the water behind them
  ditch: (s, f) => { const cut = innerCuts("ditch")[0], late = f >= cut;
    if (late) { const t = f - cut, cam = move({ pos: Co(0.1, 1.5, 23.6), look: Co(0.1, 0.65, 31) }, { pos: Co(0.1, 1.5, 24.0), look: Co(0.1, 0.65, 31) }, f, cut, s.b);
      const r1 = Co(0.08, 0, 28.6 - 0.01 * t), r2 = Co(1.0, 0, 32.5 - 0.01 * t), a = rafter("andH", r1, cam), b = rafter("eastwood", r2, cam, "nervous");
      return { light: "coastD", flatSun: true, dof: 0.02, focus: r1, cam,
        people: [a.person, b.person], fg: [{ kind: "raft", p: r1, yaw: 0 }, { kind: "raft", p: r2, yaw: 0.2 }, a.paddle, b.paddle, plane("adstop", Co(-6, 0.35, 52), 0.6, 0.22, 0.05)],
        crop: ["the Skyraider"],
        subjects: [["the pilot", add(r1, 0, 1.0, 0), 0.2], ["Eastwood", add(r2, 0, 1.0, 0), 0.2]] }; }
    const t = f - s.a, y = Math.max(0.62, 4.5 - 0.12 * t), p = Co(22 - 0.5 * t, y, 52), yaw = -PI / 2, down = y <= 0.62;
    const cam = { pos: Co(6, 2.4, 23), look: add(p, -0.45, -1.4, 0), fov: 51, roll: 0 };
    return { light: "coastD", flatSun: true, dof: 0.005, focus: p, cam,
      fg: [plane("adstop", p, yaw, -0.08), ...[[6, 31.5], [5.5, 30]].map(([x, z]) => ({ kind: "boatwake", p: Co(x, 0, z), yaw: PI / 2, w: 2.2 })), ...(down ? [{ kind: "ring", p: [p[0] + 1, 0, p[2]] as V3, w: 6 }, { kind: "boatwake", p: [p[0] + 8, 0, p[2]] as V3, yaw: PI / 2, w: 4 }] : [])],
      wholes: ADKEYS(p, yaw, -0.08),
      subjects: [["the Skyraider", p, 2]] }; },
  // That first crash was in September 1951.: from out on the water, looking back at the California hills: the Skyraider settles
  // tail-up in the sea off the shore (pill SEPT. 30, 1951 / OFF POINT REYES, CALIF.)
  sept: (s, f) => { const p = Co(0, 0.5, 46), yaw = 1.15, pitch = 0.2;
    const cam = move({ pos: Co(3, 6.5, 80), look: Co(0, 0.6, 46) }, { pos: Co(2.8, 6.4, 79), look: Co(0.4, 0.6, 46) }, f, s.a, s.b);
    return { light: "coastD", flatSun: true, dof: 0.003, focus: p, cam,
      fg: [plane("adbent", p, yaw, pitch, 0.04), { kind: "ring", p: [p[0], 0, p[2]], w: 8 },
        ...[[2.6, 68, 4.5], [1, 62, 5.5]].map(([x, z, w]) => ({ kind: "boatwake", p: Co(x, 0, z), yaw: PI / 2, w }))],
      wholes: ADKEYS(p, yaw, pitch, 0.04),
      subjects: [["the Skyraider", p, 3]] }; },
  // Waves pulled them apart,: from the shore: a breaker heaves up between the two rafts and pushes them apart; then (but both
  // men reached land) each man walks up the beach towing his raft behind him
  surf: (s, f) => { const cut = innerCuts("surf")[0];
    if (f >= cut) { const t = f - cut, dz = -0.005 * t, z0 = -1.9;
      // the camera looks along the shore: the sea is at the left, the men walk up the sand to the right, one nearer, one farther
      const g0 = CG(-1.2, z0), cam = move({ pos: add(Co(7.2, 0, z0), 0, 4.6, 0), look: [g0[0], 0.86, g0[2]], fov: 49 }, { pos: add(Co(7.05, 0, z0), 0, 4.55, 0), look: [g0[0], 0.86, g0[2]], fov: 49 }, f, cut, s.b);
      const men = ([["andH", 0.8, -2.4, -0.95, 0], ["eastwood", -3.2, -2.35, -0.3, 0.5]] as [string, number, number, number, number][]).map(([who, x, z, rz, o]) => { const A = CG(x, z + dz), r = CG(x, rz + dz);
        const hand = add(A, 0.03, 0.8, 0.36), end = add(r, 0, 0.3, -0.78), v: V3 = [end[0] - hand[0], end[1] - hand[1], end[2] - hand[2]], len = Math.hypot(...v);
        return { person: P(who, A, "firm", 0, { side: { phase: ph(f, 0.045, o), mirror: false, stride: 0.8, carry: hand } }), head: head(A),
          props: [{ kind: "raft", p: r, yaw: 0, s: 0.85 }, { kind: "towline", p: hand, yaw: Math.atan2(v[0], v[2]), pitch: -Math.asin(v[1] / len), w: Math.round(len * 100) / 100 }] }; });
      return { light: "coastD", flatSun: true, calm: true, dof: 0.004, focus: men[0].head, cam,
        people: men.map((m) => m.person),
        fg: [...men.flatMap((m) => m.props), { kind: "boatwake", p: Co(1.5, 0.03, 0.2), yaw: 0, w: 2.2 }, { kind: "boatwake", p: CG(2.7, -2.9), yaw: 0.3, w: 1.3 }, { kind: "boatwake", p: CG(3.3, -3.9), yaw: -0.2, w: 0.9 }, { kind: "boatwake", p: Co(-3, 0.03, 0.2), yaw: 0, w: 2.2 },
        ],
        subjects: [["the pilot", men[0].head, 0.25], ["Eastwood", men[1].head, 0.25]] }; }
    const t = f - s.a, k = smooth(t / (cut - s.a)), cam = move({ pos: Co(0, 2.3, -0.8), look: Co(0, 0.35, 9), fov: 52 }, { pos: Co(0, 2.3, -0.6), look: Co(0, 0.35, 9), fov: 52 }, f, s.a, cut);
    const r1 = Co(0.9 + 0.4 * k, 0.05, 8.6 - 0.5 * k), r2 = Co(-0.95 - 0.45 * k, 0.05, 9.8 + 0.6 * k), a = rafter("andH", r1, cam, "firm"), b = rafter("eastwood", r2, cam, "firm");
    return { light: "coastD", dof: 0.01, focus: r1, cam,
      people: [a.person, b.person], fg: [{ kind: "raft", p: r1, yaw: 0.3 + 0.3 * k }, { kind: "raft", p: r2, yaw: -0.3 - 0.3 * k }, a.paddle, b.paddle,
        { kind: "breaker", p: Co(0, -0.1, 9.0), w: 2.6, s: 1.1 + 0.3 * k }, { kind: "breaker", p: Co(-0.5, -0.1, 4.6), w: 9, s: 0.6 }, { kind: "breaker", p: Co(2, -0.1, 16), w: 22 },
        ...[r1, r2].map((r) => ({ kind: "boatwake", p: [r[0], 0.06, r[2] - 0.7] as V3, yaw: PI / 2, w: 1.5 }))],
      subjects: [["the pilot", add(r1, 0, 1.0, 0), 0.2], ["Eastwood", add(r2, 0, 1.0, 0), 0.2]] }; },
  // Eastwood went on to Hollywood. Anderson went to war.: one sideways track along the apron: Eastwood in shirt sleeves beside a
  // movie camera on its tripod and a director's chair; then on to Anderson in flight gear by his Skyraider
  holly: (s, f) => { const E = Ba(33.9, 0, -40.5), A = Ba(31.8, 0, -34), pp = Ba(27, AD_PARK_Y, -22), yaw = PI + 0.6, fa = W(6, "Anderson");
    const late = f >= fa - 4, cam = move({ pos: Ba(33.2, 1.45, -46.5), look: Ba(33.0, 1.2, -36), fov: 54 }, { pos: Ba(32.9, 1.45, -46.0), look: Ba(32.6, 1.2, -36), fov: 54 }, f, s.a, s.b);
    return { light: "baseD", dof: 0.02, focus: late ? head(A) : head(E), cam, shadowR: 40,
      people: [P("eastwoodS", E, "smile", -0.3, { heading: PI + 0.25 }), P("andH", A, "set", 0, { heading: PI - 0.2 })],
      fg: [{ kind: "mcam", p: Ba(34.6, 0, -39.4), yaw: PI - 0.5 }, { kind: "dchair", p: Ba(34.9, 0, -41.6), yaw: PI + 0.4 }, plane("adpark", pp, yaw, AD_PARK_PITCH)],
      crop: ["the Skyraider"],
      subjects: [["Eastwood", head(E), 0.25], ["Anderson", head(A), 0.12]] }; },
  // A year later, he was flying Skyraiders: a Skyraider flies past close over the sea, its prop a blur
  kear1: (s, f) => { const t = f - s.a, p = Co(30 - 1.25 * t, 34, 200), yaw = -PI / 2;
    const cam = { pos: Co(14, 36, 172), look: add(p, 0, -1, 0), fov: 46, roll: 0 };
    return { light: "coastD", flatSun: true, dof: 0.005, focus: p, cam, fg: [plane("adfly", p, yaw, 0, -0.12), { kind: "carrier", p: CV, yaw: CYAW }],
      wholes: ADKEYS(p, yaw, 0, -0.12), likeOk: ["the Skyraider"], crop: ["the carrier"],
      subjects: [["the Skyraider", p, 2]] }; },
  // ...off the aircraft carrier Kearsarge, near Korea.: the whole carrier from high off its bow quarter, Skyraiders parked aft on
  // its deck (pill USS KEARSARGE / OFF KOREA)
  kear2: (s, f) => {
    const cam = move({ pos: Co(-330, 120, 395), look: Co(-30, 4, 298) }, { pos: Co(-320, 118, 392), look: Co(-30, 4, 298) }, f, s.a, s.b);
    const parked = [[-6, -70], [6, -70], [-6, -88], [6, -88], [0, -104]].map(([lx, lz]) => plane("adpark", DK(lx, lz, AD_PARK_Y), BOW, AD_PARK_PITCH));
    return { light: "coastD", flatSun: true, dof: 0.003, focus: CV, cam, fg: [{ kind: "carrier", p: CV, yaw: CYAW }, ...parked],
      wholes: [["the carrier", Co(-126, -2, 284), Co(127, 42, 316)]],
      subjects: [["the carrier", add(CV, 0, 16, 0), 20]] }; },
  // That's where the catapult failed.: low over the water: the Skyraider lies nose-down in the sea, foam round it (pill OCT. 5, 1952 / CATAPULT FAILURE)
  fail1: (s, f) => { const p = Co(-150, 0.35, 297), cam = move({ pos: Co(-151, 3.4, 276), look: Co(-150, 0.2, 297) }, { pos: Co(-151, 3.4, 277), look: Co(-150, 0.2, 297) }, f, s.a, s.b);
    return { light: "coastD", flatSun: true, dof: 0.005, focus: p, cam,
      fg: [{ kind: "carrier", p: CV, yaw: CYAW }, plane("adstop", p, BOW + 0.9, 0.3, 0.06), { kind: "ring", p: [p[0], 0, p[2]], w: 7 }],
      crop: ["the Skyraider"],
      subjects: [["the Skyraider", add(p, 0, 0.5, 0), 2]] }; },
  // Rescuers pulled him and his crewman out unharmed.: from the water, beside a grey Navy boat: a sailor kneeling at the deck's
  // edge hauls the crewman up out of the sea by the hand; Anderson already sits aboard wrapped in a wool blanket
  fail2: (s, f) => { const O = Co(-40, 0, 150), k = smooth(u01(s, f)), deck = 0.62;
    const cam = move({ pos: add(O, -0.12, 2.2, -6.7), look: add(O, -0.12, 0.55, 0) }, { pos: add(O, -0.12, 2.18, -6.5), look: add(O, -0.12, 0.55, 0) }, f, s.a, s.b);
    const A = add(O, 0.82, deck, 0.25), Sl = add(O, 0.0, deck, 0.05), C = add(O, -0.8, -0.95 + 0.2 * k, -0.55), grip = add(O, -0.42, 0.72 + 0.18 * k, -0.45);
    return { light: "coastD", flatSun: true, dof: 0.01, focus: head(Sl, 1.0), cam,
      people: [P("and", A, "smile", 0.2, { mode: "sit", seated: true, onBoard: true, heading: PI }),
        P("sail1", Sl, "firm", -0.4, { onBoard: true, mode: "kneel", heading: PI, hw: [grip] }),
        P("crew52", C, "firm", 0.4, { onBoard: true, low: true, heading: PI, hw: [grip, add(O, -1.1, 0.12, -0.6)] })],
      fg: [{ kind: "boatside", p: O }, { kind: "blanket", p: add(A, 0, 0, -0.14) },
        { kind: "ring", p: [C[0], 0.04, C[2]], w: 0.75 }, ...[[1.2, -2.2], [-1.4, -1.8], [0.2, -3.2]].map(([x, z]) => ({ kind: "boatwake", p: add(O, x, 0.02, z), yaw: PI / 2, w: 1.1 }))],
      subjects: [["the pilot", head(A, 1.0), 0.2], ["the crewman", head(C), 0.2]] }; },
  // Then, on January 28, 1953,: night on the flight deck: Anderson in his helmet walks across the deck to his Skyraider
  // (pill JAN. 28, 1953 / NORTH KOREA)
  night: (s, f) => { const t = f - s.a, pp = DK(3, 52, AD_PARK_Y), A = DK(-7.6 + 0.02 * t, 57.0 - 0.03 * t);
    const cam = move({ pos: DK(-14, 59.5, 1.6), look: DK(-4, 55, 1.4) }, { pos: DK(-13.6, 59.2, 1.6), look: DK(-4, 55, 1.4) }, f, s.a, s.b);
    return { light: "coastN", flatSun: true, dof: 0.01, focus: head(A), cam,
      people: [P("andH", A, "set", 0, { onBoard: true, heading: BOW + PI + 1.0, march: ph(f, 0.05) })],
      fg: [{ kind: "carrier", p: CV, yaw: CYAW }, plane("adpark", pp, BOW, AD_PARK_PITCH)],
      crop: ["the Skyraider"],
      subjects: [["Anderson", head(A), 0.25]] }; },
  // ...he and his crewman, John Schmid,: close on Schmid at the plane's side in his flight gear (pill JOHN R. SCHMID / CREWMAN)
  // (he stands where the main wheels are out of frame and the tail wheel is hidden behind his body: no black disc beside him)
  schmid: (s, f) => { const C = DK(-6.5, 48.05);
    const cam = move({ pos: DK(-10.4, 48.65, 1.25), look: DK(-6.5, 48.05, 1.3) }, { pos: DK(-10.1, 48.6, 1.25), look: DK(-6.5, 48.05, 1.3) }, f, s.a, s.b);
    return { light: "coastN", flatSun: true, dof: 0.02, focus: head(C), cam,
      people: [P("schmidH", C, "firm", 0, { onBoard: true, heading: -PI / 2 })],
      fg: [{ kind: "carrier", p: CV, yaw: CYAW }, plane("adpark", DK(3, 52, AD_PARK_Y), BOW, AD_PARK_PITCH)],
      crop: ["the Skyraider"],
      subjects: [["Schmid", head(C), 0.25]] }; },
  // ...took off on a night attack over North Korea.: from high on the deck behind it: the Skyraider runs down the dark deck and
  // lifts off the bow into the night (pill AD-4N SKYRAIDER)
  launch: (s, f) => { const t = f - s.a, lz = 96 + 0.9 * t + 0.012 * t * t, air = Math.max(0, lz - 125), p = DK(0, lz, AD_PARK_Y + air * 0.18), pitch = AD_PARK_PITCH * Math.max(0, 1 - air / 12) - 0.08 * Math.min(1, air / 12);
    const cam = { pos: DK(-8, lz - 44, 10 + air * 0.1), look: DK(0, lz + 2, 2 + air * 0.16), fov: 46, roll: 0 };
    return { light: "coastN", flatSun: true, dof: 0.005, focus: p, cam,
      fg: [{ kind: "carrier", p: CV, yaw: CYAW }, plane(air > 0 ? "adfly" : "adrun", p, BOW, pitch)],
      crop: ["the carrier"], wholes: ADKEYS(p, BOW, pitch), likeOk: ["the Skyraider"],
      subjects: [["the Skyraider", p, 2]] }; },
  // Their Skyraider never made it back to the ship.: first light on the deck: a deck crewman stands at the deck's edge, looking
  // out over the empty grey sea
  back: (s, f) => { const A = DK(12.4, 92);
    const cam = move({ pos: DK(11.2, 85.2, 1.65), look: DK(12.9, 94, 1.4) }, { pos: DK(11.25, 85.7, 1.65), look: DK(12.9, 94, 1.4) }, f, s.a, s.b);
    return { light: "coastD", flatSun: true, dof: 0.02, focus: head(A), cam,
      people: [P("ydeck", A, "firm", 0.4, { onBoard: true, heading: 0.15 })],
      fg: [{ kind: "carrier", p: CV, yaw: CYAW }],
      subjects: [["the crewman", head(A), 0.25]] }; },
  // Searchers found no wreck, and no trace of either man.: a search plane flies low and banked over the empty grey sea
  search: (s, f) => { const D = Co(0, 0.62, 300), S = add(D, 0.0, 0, -0.34), eye = add(S, -0.12, 1.43, 0.33);
    const cam = move({ pos: add(D, -5.6, 2.25, 0), look: add(D, 0, 0.72, 0), fov: 46 }, { pos: add(D, -5.35, 2.2, 0.05), look: add(D, 0, 0.72, 0.03), fov: 46 }, f, s.a, s.b);
    return { light: "coastD", flatSun: true, amp: 0.8, fineSea: true, dof: 0.006, focus: head(S), cam,
      people: [P("sail1", S, "set", 0, { onBoard: true, side: { phase: 0, mirror: false, stand: true, carry: add(eye, 0, -0.085, -0.02), carry2: add(eye, 0, -0.085, 0.07) } })],
      fg: [{ kind: "shipside", p: Co(0, 0, 300), yaw: PI / 2 }, { kind: "binocs", p: eye, yaw: 0 },
        // a Navy destroyer searching the empty water farther out
        { kind: "destroyer", p: Co(92 - 0.02 * (f - s.a), 0, 299.5), yaw: PI / 2 - 0.3 },
        { kind: "flecks", p: Co(-1.6, 0.14, 301.3), yaw: PI / 2, w: 1.8 }, { kind: "flecks", p: Co(-2.1, 0.14, 298.9), yaw: PI / 2 + 0.3, w: 1.4 }],
      crop: ["the ship"],
      subjects: [["the sailor", head(S), 0.25]] }; },
  // Eastwood lived to 96.: the studio apron: the director's chair beside the movie camera in the sun, nobody in it
  home1: (s, f) => { const ch = Ba(34.9, 0, -41.6);
    const cam = move({ pos: Ba(35.5, 1.4, -47.2), look: Ba(35.5, 0.95, -40.8) }, { pos: Ba(35.5, 1.4, -46.8), look: Ba(35.5, 0.95, -40.8) }, f, s.a, s.b);
    return { light: "baseD", dof: 0.02, focus: ch, cam,
      fg: [{ kind: "mcam", p: Ba(36.1, 0, -40.9), yaw: PI - 0.4 }, { kind: "dchair", p: ch, yaw: PI + 0.3 }],
      subjects: [["the chair", add(ch, 0, 0.6, 0), 0.2]] }; },
  // Anderson never came home.: the farmhouse on the prairie, its porch empty, the gate shut
  home2: (s, f) => {
    const cam = move({ pos: add(FARM, 0.3, 1.6, -38), look: add(FARM, 0.3, 3.4, 0) }, { pos: add(FARM, 0.3, 1.6, -37), look: add(FARM, 0.3, 3.4, 0) }, f, s.a, s.b);
    return { light: "baseD", dof: 0.02, focus: FARM, cam,
      fg: [{ kind: "farm", p: FARM, yaw: 0 }, { kind: "elevator", p: add(FARM, -14, 0, 60), yaw: 0.4 }],
      wholes: [["the farmhouse", add(FARM, -4.4, 0, -5.4), add(FARM, 4.4, 7.6, 3.4)]],
      subjects: [["the farmhouse", add(FARM, 0, 2.5, -3), 0.5]] }; },
  // His name is on the Courts of the Missing in Hawaii,: the long pale marble wall of names; a Navy officer in dress whites stands
  // in profile at it, his hand on the names (pill COURTS OF THE MISSING / HONOLULU, HAWAII)
  courts: (s, f) => { const O = add(COURTS, 2.2, 0, -0.75);
    const cam = move({ pos: add(COURTS, 4.4, 1.3, -4.6), look: add(COURTS, 1.4, 1.35, 0) }, { pos: add(COURTS, 4.2, 1.3, -4.3), look: add(COURTS, 1.4, 1.35, 0) }, f, s.a, s.b);
    return { light: "baseD", dof: 0.02, focus: head(O), cam,
      people: [P("whites", O, "firm", 0, { side: { phase: 0, mirror: false, stand: true, point: add(COURTS, 2.2, 1.45, -0.06) } })],
      fg: [{ kind: "courts", p: COURTS, yaw: 0, w: 16 }],
      crop: ["the wall"],
      subjects: [["the officer", head(O), 0.25]] }; },
  // ...and the Defense Department still lists both men as unaccounted for.: an analyst's office: she stands holding up the
  // case file, a lamp on the desk (pill UNACCOUNTED FOR / DPAA)
  dpaa: (s, f) => { const O = Rm(-2.25, 0, 2.85);
    const cam = { ...move({ pos: Rm(-2.0, 2.05, -0.2), look: Rm(-2.2, 1.02, 3.4) }, { pos: Rm(-2.0, 2.0, 0.1), look: Rm(-2.2, 1.02, 3.4) }, f, s.a, s.b), fov: 58 };
    const h = held(cam, O, "letter", 1.0);
    return { light: "af58", lampAt: Rm(-0.6, 3.0, 1.2), dof: 0.03, focus: head(O), cam,
      people: [P("analyst", O, "firm", 0, { heading: PI, hw: h.hw })], cards: [h.card], grips: h.grips,
      fg: [{ kind: "odesk", p: Rm(-2.2, 0, 2.12), w: 1.5 }, { kind: "flag", p: Rm(-1.4, 0, 3.4), w: -1 }],
      wholes: [["the painting", Rm(-0.61, 1.65, 3.9), Rm(0.61, 2.49, 3.97)]],
      subjects: [["the analyst", head(O), 0.25], ["the file", h.card.p, 0.05]] }; },
  // The pilot who beat the sea twice has never been found.: low over the open sea, a plain laurel wreath rides the waves in a
  // thin ring of foam; an empty horizon behind it
  sea: (s, f) => { const w0 = Co(0, 0, 300), t = f / FPS, amp = 1.2;
    const w = add(w0, 0, seaAt(w0[0], w0[2], t) * amp - 0.02, 0);
    const cam = move({ pos: add(w0, -5.7, 1.55, 0), look: add(w0, 0, -0.22, 0), fov: 46 }, { pos: add(w0, -5.35, 1.45, 0), look: add(w0, 0, -0.2, 0), fov: 46 }, f, s.a, s.b);
    return { light: "coastD", flatSun: true, amp, fineSea: true, dof: 0.001, focus: w, cam,
      fg: [{ kind: "wreath", p: w, yaw: PI / 2 },
        ...([[-2.6, -0.9, 0.6], [-2.0, 1.1, 0.8], [-1.0, -1.3, 0.7], [1.6, 1.7, 1.1], [3.5, -1.5, 1.0], [6.5, 1.8, 1.3], [12, -0.6, 2.0], [19, 3.4, 2.4], [30, -5, 3.5]] as [number, number, number][])
          .map(([x, z, r]) => ({ kind: "flecks", p: add(w0, x, seaAt(w0[0] + x, w0[2] + z, t) * amp + 0.02, z), yaw: PI / 2, w: r }))],
      subjects: [["the wreath", add(w, 0, 0.15, 0), 0.8]] }; },
  // Do you think he ever will be?: today on the shore, nobody there and nothing on the water: the empty sand and the open sea
  // (the end card: the mascot walks in at the left and smacks Subscribe; the sand reaches up past his feet)
  end: (s, f) => { const cam = move({ pos: Co(0, 5.1, -24), look: Co(0, 0.35, 0), fov: 46 }, { pos: Co(0, 5.04, -23.4), look: Co(0, 0.35, 0), fov: 46 }, f, s.a, s.b);
    return { light: "today", flatSun: true, calm: true, dof: 0.001, focus: Co(0, 0.1, -6), cam,
      fg: [
        // the waterline's foam and a low wave turning over just off it
        ...([[-7, 0.1, 2.6], [-3.6, -0.25, 2.2], [-0.6, 0.15, 2.8], [2.9, -0.2, 2.4], [6.4, 0.1, 2.7]] as [number, number, number][]).map(([x, z, r]) => ({ kind: "flecks", p: Co(x, 0.05, z), yaw: 0, w: r })),
        { kind: "breaker", p: Co(1.0, 0, 7.5), yaw: 0, w: 16 },
        { kind: "shells", p: CG(-1.2, -12.5), w: 4.5 }, { kind: "shells", p: CG(2.6, -9.5), w: 3.5 }, { kind: "shells", p: CG(0.6, -15), w: 3 },
        { kind: "oats", p: add(CG(2.7, -12.5), 0, -0.2, 0), w: 0.9 }, { kind: "oats", p: add(CG(-2.9, -10), 0, -0.2, 0), w: 0.8 }],
      subjects: [["the shore", Co(0, 0.05, 0), 0.5]] }; },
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
const WHIP = new Set(["hookB", "hitch", "cat1", "name", "holly", "kear1", "fail1", "night", "search", "courts", "end"]);
/** cuts inside a shot (a new angle on the same moment), each on a caption group's start */
const INNER: Record<string, () => number> = { ditch: () => W(2, "and"),
  // 45 frames into the shot (just after "but"): neither picture is shorter than that
  surf: () => SHOTS.find((x) => x.g === "surf")!.a + 45 };
export const innerCuts = (g: string): number[] => { const k = INNER[g]; if (!k) return []; const f = k(); return f > 0 ? [f] : []; };
export const whipAt = (s: ShotDef, f: number) => { const inner = innerCuts(s.g);
  return Math.max(WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0, ...inner.map((w) => Math.max(0, 1 - Math.abs(f - (w + 1)) / 3)), 0); };


// ---------------- labels: every text is listed as verified in factcheck.md ("On-screen text") ----------------
export type Item = { strike?: boolean; noPop?: boolean; tail?: boolean; tailPx?: number; x?: number; key: string; kind: "stamp" | "pill" | "call"; text: string; sub?: string; f0: number; f1: number; y: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const S = (g: string) => SHOTS.find((x) => x.g === g)!.a;
/** the sub line's size */
export const SUB = 58;
export const ITEMS = (): Item[] => ([
  { key: "eastwood", kind: "pill", text: "CLINT EASTWOOD", sub: "ARMY PRIVATE", f0: G("clint"), f1: B("hitch"), y: 21, size: 80 },
  { key: "anderson", kind: "pill", text: "FRANCIS C. ANDERSON", sub: "NAVY PILOT", f0: S("name"), f1: B("name"), y: 21, size: 72 },
  { key: "sd", kind: "pill", text: "SOUTH DAKOTA", f0: S("sd"), f1: B("sd"), y: 21, size: 90 },
  { key: "sept", kind: "pill", text: "SEPT. 30, 1951", sub: "OFF POINT REYES, CALIF.", f0: S("sept"), f1: B("sept"), y: 21, size: 86 },
  { key: "kear", kind: "pill", text: "USS KEARSARGE", sub: "OFF KOREA", f0: S("kear2"), f1: B("kear2"), y: 21, size: 86 },
  { key: "oct", kind: "pill", text: "OCT. 5, 1952", sub: "CATAPULT FAILURE", f0: S("fail1"), f1: B("fail1"), y: 21, size: 90 },
  { key: "jan", kind: "pill", text: "JAN. 28, 1953", sub: "NORTH KOREA", f0: S("night"), f1: B("night"), y: 21, size: 90 },
  { key: "schmid", kind: "pill", text: "JOHN R. SCHMID", sub: "CREWMAN", f0: S("schmid"), f1: B("schmid"), y: 21, size: 86 },
  { key: "ad4n", kind: "pill", text: "AD-4N SKYRAIDER", f0: S("launch"), f1: B("launch"), y: 21, size: 86 },
  { key: "courts", kind: "pill", text: "COURTS OF THE MISSING", sub: "HONOLULU, HAWAII", f0: S("courts"), f1: B("courts"), y: 21, size: 70 },
  { key: "dpaa", kind: "pill", text: "UNACCOUNTED FOR", sub: "DPAA", f0: S("dpaa"), f1: B("dpaa"), y: 21, size: 84 },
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
  muteGroups("clint eastwood", "clint eastwood"), muteGroups("francis coleman", "francis coleman"), muteGroups("from south dakota", "from south dakota"),
  muteGroups("in september", "in september"), muteGroups("kearsarge", "kearsarge"), muteGroups("on january", "1953"), muteGroups("john schmid", "john schmid"),
  muteGroups("on the courts", "on the courts"), muteGroups("as unaccounted", "as unaccounted"),
];
