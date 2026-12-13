// Hibbing: every shot's camera, cast and props, frame by frame. Cuts come from the narration (timeline.ts) and sit on caption
// group starts, so re-timing the voice re-times the shots. Sets are in place.ts; in each, cameras mostly sit on the -z side
// looking toward +z (world +x is screen LEFT).
import type { Expr } from "../bridge/toon";
import { V3, FPS, Tw, Rd, So, Td, Rm, DESK, BOARD, VIEW, groundY, SetKey } from "./place";
import { TOTAL, words } from "./timeline";
import { groupWords } from "../shared/capgroup";
import { SHAKE } from "../shared/shake";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
export type Light = "town" | "road" | "south" | "today" | "office" | "hall" | "archive";

/** the captions' tidy grouping (shared/capgroup.ts) and the phrases it must never split */
export const CAP_TIDY = { size: 55, width: 690, keep: ["victor power's", "oliver iron mining company's", "north hibbing", "hull-rust mine", "grand canyon | of the north", "steam crawler"] };
export const GROUPS = groupWords(words(), [], FPS, CAP_TIDY);
export const GROUP_STARTS = GROUPS.map((g) => Math.ceil(g.s * FPS));
const snap = (f: number) => (f === 0 ? 0 : GROUP_STARTS.reduce((b, g) => (Math.abs(g - f) < Math.abs(b - f) ? g : b), GROUP_STARTS[0]));
/** the n-th caption group (by its first words) */
const G = (head: string) => { const h = head.toLowerCase(); const g = GROUPS.find((x) => x.ws.map((w) => w.w.toLowerCase().replace(/[^\w'-]/g, "")).join(" ").startsWith(h)); if (!g) throw new Error("no caption group " + head); return Math.ceil(g.s * FPS); };

// every cut on a caption group's start (no shot under 45 frames)
const CUTS: [string, number][] = [
  ["hookA", 0],                       // In Minnesota, a mining company told
  ["hookA2", G("a whole town")],      // a whole town it could stay.
  ["hookB", G("several years later")],// Several years later, that town was rolling down the road.
  ["town", G("hibbing sat")],         // Hibbing sat on iron ore, and by the 1910s
  ["pit", G("the oliver")],           // the Oliver Iron Mining Company's open pit surrounded it on three sides.
  ["y1912", G("in 1912")],            // In 1912, the company said it had no plans to move the town.
  ["y1918", G("in 1918")],            // In 1918, it changed its mind.
  ["north", G("the north")],          // The north end of Hibbing had to go.
  ["mayor", G("mayor victor")],       // Mayor Victor Power's village agreed, and the company
  ["downtown", G("paid for")],        // paid for a new downtown to the south,
  ["hotel", G("with a grand")],       // with a grand new hotel.
  ["crews", G("crews set")],          // Crews set houses on logs and rolled them south
  ["team", G("with horses")],         // with horses, tractors and a steam crawler.
  ["trip", G("about 200")],           // About 200 buildings made the trip.
  ["cut", G("the biggest")],          // The biggest were cut into two or three pieces and moved separately.
  ["families", G("stories say")],     // Stories say families rode along inside,
  ["labor", G("and one mother")],     // and one mother went into labor at the old address
  ["birth", G("and gave birth")],     // and gave birth at the new one.
  ["legend", G("minnesota's historical")], // Minnesota's historical society calls those stories legends.
  ["save", G("but moving")],          // But moving the town didn't save the old one.
  ["bought", G("the company came")],  // The company came back for what was left of North Hibbing, bought it up and cleared it.
  ["hullrust", G("today")],           // Today part of old Hibbing lies inside the Hull-Rust mine,
  ["canyon", G("a pit people")],      // a pit people call the Grand Canyon of the North.
  ["view", G("you can stand")],       // You can stand at the edge and look down at where part of Hibbing
  ["end", G("used to be")],           // used to be. Would you have moved? (the end card)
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
export type CardKind = "notice" | "deed" | "money" | "book" | "baby";
export type Card = { kind: CardKind; p: V3; spin: number; s: number; flat?: boolean; wall?: boolean };
/** a house that moves: one of HOUSES (hsets.ts) on its timbers (logs) at p (the ground under its middle), yaw 0 = front toward
 *  -z (it travels front first); pull = what tows it (standing at pullAt, the wheel pair's middle for horses) */
export type HouseQ = { kind: number; p: V3; yaw?: number; logs?: boolean; name?: string; crop?: boolean; pull?: "crawler" | "tractor" | "horses"; pullAt?: V3; pullCrop?: boolean;
  phase?: number; moving?: boolean; reins?: V3 };
export type St3 = {
  light: Light;
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number; sun?: V3;
  people?: Person3[]; subjects?: [string, V3, number][];
  cards?: Card[];
  /** hands on a held card: ink dots at these points (the holder's hands end there too) */
  grips?: V3[];
  roomSign?: { text: string; sub?: string; p: V3; w: number; bg?: string; fg?: string };
  /** things that must be whole in frame or fully out (name, min corner, max corner) */
  wholes?: [string, V3, V3][];
  houses?: HouseQ[];
  /** the big building sawn in two: each piece on its timbers (side 1: the cut face toward +x); one may be towed by the crawler */
  pieces?: { p: V3; yaw?: number; crop?: boolean; pull?: "crawler"; pullAt?: V3 }[];
  tractor?: { p: V3; yaw?: number; crop?: boolean }; crawler?: { p: V3; yaw?: number; crop?: boolean };
  /** the north end's houses gone (only the movers drawn), the pit's shovel and ore train hidden, the office map marked */
  northGone?: boolean; noPitStuff?: boolean; mapMarked?: boolean;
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
export const CARD_W: Record<CardKind, number> = { notice: 0.216, deed: 0.216, money: 0.2, book: 0.36, baby: 0.46 };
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

// ---- the movers' geometry (hsets.ts): the timbers are 10.2 m long, their tow ring 5.6 m in front of the middle ----
const RING = 5.6;
/** where a puller stands so its chain reaches the ring of a house at p (yaw 0, travelling toward -z) */
const crawlerFor = (p: V3): V3 => add(p, 0, 0, -(RING + 1.6 + 3.35));
const tractorFor = (p: V3): V3 => add(p, 0, 0, -(RING + 1.6 + 1.65));
const horsesFor = (p: V3): V3 => add(p, 0, 0, -(RING + 2.6));
/** the top of the timbers (the house's floor sits on it) */
const TOP = 0.94;

// ---- the cast's places ----
/** the house at the north end the family lives in (static, main street's east side, porch toward the street) */
const FAM = { x: 12.48, z: 17, front: 8.18, porch: 5.98, door: 18.6 };

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // In Minnesota, a mining company told...: on North Hibbing's main street the company's man (grey suit, fedora) shakes the
  // father's hand in front of the family's house; the mother on the porch behind them, smiling
  hookA: (s, f) => { const D = Tw(4.3, 0, 17.75), A = Tw(4.25, 0, 18.65), M = Tw(7.0, 0.63, 18.3);
    const cam = orbit(s, f, Tw(4.4, 0, 18.2), 4.3, -98, -86, 1.5, 1.45, 46, 1.05);
    const hs = between(D, A, 1.05, cam, 0.12);
    return { light: "town", dof: 0.08, focus: hs, cam,
      people: [P("dad", D, "beam", -0.45, { heading: -PI / 2, hw: [hs] }), P("agent", A, "smile", 0.45, { heading: -PI / 2, hw: [hs] }), P("mom", M, "smile", -0.2, { heading: -PI / 2, y0: 0.63 })],
      subjects: [["the agent", head(A), 0.25], ["the father", head(D), 0.25], ["the handshake", hs, 0.05]] }; },
  // ...a whole town it could stay.: the company's man on a porch, his hand up, talking to the townsfolk gathered in the street
  hookA2: (s, f) => { const A = Tw(5.75, 0.63, -7.6);
    const crowd: Person3[] = [P("dad", Tw(3.3, 0, -8.35), "smile", 0.5, { heading: -0.5 }), P("mom", Tw(3.5, 0, -6.95), "smile", -0.5, { heading: PI + 0.5 }),
      P("crew1", Tw(5.0, 0, -8.85), "beam", 0.6, { heading: -0.3 })];
    const cam = move({ pos: Tw(-2.6, 2.05, -7.9), look: Tw(5.75, 1.45, -7.6), fov: 46 }, { pos: Tw(-2.2, 2.0, -7.6), look: Tw(5.75, 1.45, -7.6), fov: 46 }, f, s.a, s.b);
    return { light: "town", dof: 0.05, focus: head(A), cam,
      people: [P("agent", A, "talk", 0, { heading: -PI / 2, wave: 0.6, y0: 0.63 }), ...crowd],
      subjects: [["the agent", head(A), 0.25], ["the father", head(Tw(3.3, 0, -8.35)), 0.25]] }; },
  // Several years later, that town was rolling down the road.: a house on its timbers rolls toward us down the dirt road behind a
  // team of four horses, the teamster walking beside the leaders; the camera backs away in front of them
  hookB: (s, f) => { const u = u01(s, f), zH = 30 - 3.2 * u, hp = Rd(0, 0, zH);
    const T = Rd(-1.95, 0, zH - 11.3);
    const cam = full({ pos: Rd(-4.6 + 0.6 * u, 2.4, zH - 21.5 + 0.8 * u), look: Rd(-0.9, 1.2, zH - 6.0), fov: 46 });
    return { light: "road", dof: 0.03, focus: head(T), cam, shadowR: 40,
      houses: [{ kind: 3, p: hp, pull: "horses", pullAt: horsesFor(hp), moving: true, phase: f * 0.035, name: "the rolling house" }],
      people: [P("teamster", T, "firm", 0.3, { heading: PI, march: ph(f, 0.035) })],
      subjects: [["the teamster", head(T), 0.25], ["the house", add(hp, 0, 4.5, -4), 0.6]] }; },
  // Hibbing sat on iron ore, and by the 1910s: North Hibbing's main street, frame houses both sides, the street running north to
  // the rim of the pit; the camera cranes up as a man walks down the street toward us
  town: (s, f) => { const C1 = Tw(-2.5, 0, -27.2), C2 = Tw(-1.55, 0, -27.0);
    const cs = (g: number) => move({ pos: Tw(-2.6, 1.9, -35.5), look: Tw(-1.2, 1.0, -20), fov: 46 }, { pos: Tw(-2.4, 2.6, -35.0), look: Tw(-1.2, 1.05, -20), fov: 46 }, g, s.a, s.b), cam = cs(f), c0 = cs(midOf(s.a, s.b));
    return { light: "town", dof: 0.02, focus: head(C1), cam,
      fg: [fgAt(c0, "barrel", 3.4, 1.05, 0.3), fgAt(c0, "crate", 3.2, -1.0, 0.2)],
      people: [P("coun2", C1, "talk", -0.5, { heading: PI - 0.5 }), P("crew2", C2, "beam", 0.5, { heading: PI + 0.5 })],
      subjects: [["a townsman", head(C1), 0.25], ["the other townsman", head(C2), 0.25]] }; },
  // the Oliver Iron Mining Company's open pit surrounded it on three sides.: down in the pit by the steam shovel and the ore
  // train, the camera climbs up out of it and high over the town: the pit's benches round it east, north and west
  pit: (s, f) => { const k = smooth(u01(s, f)), k2 = smooth(clamp01((u01(s, f) - 0.15) / 0.85));
    const a = full({ pos: Tw(-70, 9, -14), look: Tw(-100, -22, 20), fov: 48 }), b = full({ pos: Tw(0, 230, -250), look: Tw(0, -40, 50), fov: 50 });
    const cam: Cam = { pos: L3(a.pos, b.pos, k), look: L3(a.look, b.look, k2), fov: 48, roll: 0 };
    return { light: "town", dof: 0, cam, shadowR: 400 }; },
  // In 1912, the company said it had no plans to move the town.: the company's office; the agent, smiling, hands a townsman
  // the company's letter across the desk, the map of the town on the wall behind
  y1912: (s, f) => { const A = Rm(-0.3, 0, 2.25), C = Rm(0.6, 0, 0.95);
    const cam = orbit(s, f, Rm(0.15, 0, 1.6), 4.9, 7, -2, 1.55, 1.5, 46, 1.2);
    const S2 = swap(cam, A, C, "notice", 1.12);
    return { light: "office", dof: 0.08, focus: S2.card.p, cam, cards: [S2.card], grips: [S2.a, S2.b],
      people: [P("agent", A, "smile", 0.4, { heading: PI, hw: [S2.a] }), P("coun1", C, "relief", -0.5, { heading: -PI * 0.75, hw: [S2.b] })],
      subjects: [["the agent", head(A), 0.25], ["the townsman", head(C), 0.25], ["the letter", S2.card.p, 0.05]] }; },
  // In 1918, it changed its mind.: at the map on the wall, the agent's hand on the north end; on "it changed its mind" it turns red
  y1918: (s, f) => { const A = Rm(-0.3, 0, 3.35), mk: V3 = Rm(-1.08, 1.95, 3.87);
    const cam = orbit(s, f, Rm(-1.25, 0, 3.3), 5.8, -8, 2, 1.5, 1.55, 52, 1.45);
    return { light: "office", dof: 0.06, focus: mk, cam, mapMarked: f >= G("it changed"),
      people: [P("agent", A, "firm", -0.5, { heading: PI, hw: [mk] })],
      subjects: [["the agent", head(A), 0.25], ["the map", Rm(BOARD.x, BOARD.y + 0.1, BOARD.z - 0.04), 0.1]],
      wholes: [["the map", Rm(BOARD.x - BOARD.w / 2 - 0.08, BOARD.y - BOARD.h / 2 - 0.08, BOARD.z - 0.05), Rm(BOARD.x + BOARD.w / 2 + 0.08, BOARD.y + BOARD.h / 2 + 0.08, BOARD.z)]] }; },
  // The north end of Hibbing had to go.: at the top of main street, where it ends at the pit's rim, the father reads the
  // company's notice, the mother beside him, both worried
  north: (s, f) => { const D = Tw(-2.2, 0, 52.5), M = Tw(-1.3, 0, 53.1);
    const cam = orbit(s, f, Tw(-1.75, 0, 52.9), 5.0, -22, -12, 1.5, 1.6, 46, 1.2);
    const H = held(cam, D, "notice", 0.98);
    return { light: "town", dof: 0.06, focus: H.card.p, cam, cards: [H.card], grips: H.grips,
      people: [P("dad", D, "nervous", 0, { heading: PI, hw: H.hw }), P("mom", M, "nervous", 0.5, { heading: PI })],
      subjects: [["the father", head(D), 0.25], ["the mother", head(M), 0.25], ["the notice", H.card.p, 0.05]] }; },
  // Mayor Victor Power's village agreed, and the company: the village hall; the mayor (black coat) shakes the agent's hand in
  // front of the council table, two council members seated at it, smiling
  mayor: (s, f) => { const Mr = Rm(-0.25, 0, 0.5), A = Rm(0.6, 0, 0.6);
    const cam = orbit(s, f, Rm(0.15, 0, 0.8), 4.6, -5, 4, 1.5, 1.45, 46, 1.15);
    const hs = between(Mr, A, 1.05, cam, 0.12);
    return { light: "hall", dof: 0.07, focus: hs, cam,
      people: [P("mayor", Mr, "beam", 0.45, { heading: PI, hw: [hs] }), P("agent", A, "smile", -0.45, { heading: PI, hw: [hs] }),
        P("coun1", Rm(0.17, 0.42, 2.3), "smile", 0, { heading: PI, mode: "sit", seated: true, onBoard: true })],
      subjects: [["the mayor", head(Mr), 0.25], ["the agent", head(A), 0.25], ["the handshake", hs, 0.05]] }; },
  // paid for a new downtown to the south,: the new downtown: brick blocks with shop windows along a paved street; two townsfolk
  // on the new sidewalk, pleased; the camera slides along the block
  downtown: (s, f) => { const M = So(-49.7, 0.15, 6.3), Gl = So(-50.4, 0.15, 6.2);
    const cam = move({ pos: So(-49.4, 1.55, 1.4), look: So(-50.2, 1.15, 9), fov: 46 }, { pos: So(-49.9, 1.6, 1.2), look: So(-50.4, 1.15, 9), fov: 46 }, f, s.a, s.b);
    return { light: "south", dof: 0.05, focus: head(M), cam,
      people: [P("mom", M, "beam", -0.4, { heading: PI, y0: 0.15 }), P("girl", Gl, "beam", 0.4, { heading: PI, y0: 0.15, wave: 0.5 })],
      subjects: [["the mother", head(M), 0.25], ["the girl", head(Gl, 1.0), 0.2]] }; },
  // with a grand new hotel.: the new hotel whole across the street, HOTEL over its canopy; the mayor and the agent in front,
  // looking up at it
  hotel: (s, f) => { const Mr = So(0.55, 0, -48), A = So(-0.55, 0, -47.8);
    const cam = move({ pos: So(0.08, 1.72, -53.6), look: So(0.0, 0.95, -20), fov: 50 }, { pos: So(-0.08, 1.8, -52.6), look: So(0.0, 1.05, -20), fov: 50 }, f, s.a, s.b);
    return { light: "south", dof: 0.02, focus: head(Mr), cam,
      people: [P("mayor", Mr, "beam", -0.3, { heading: PI, headTilt: 0.15 }), P("agent", A, "smile", 0.3, { heading: PI, headTilt: 0.15 })],
      subjects: [["the mayor", head(Mr), 0.25], ["the agent", head(A), 0.25], ["the HOTEL board", So(0, 5.6, 8.9), 0.3]],
      wholes: [["the HOTEL board", So(-4.5, 5.6 - 0.95, 8.9), So(4.5, 5.6 + 0.95, 8.94)]] }; },
  // Crews set houses on logs and rolled them south: a house jacked up on its timbers in the street; a workman on one knee pushes a
  // log in under it, another shoves the beam, the crew boss points
  crews: (s, f) => { const hp = Tw(0, 0, 41), C1 = Tw(-5.8, 0, 38.6), C2 = Tw(-5.8, 0, 41.0), B = Tw(-7.5, 0, 40.0);
    const cs = (g: number) => move({ pos: Tw(-10.9, 1.5, 32.2), look: Tw(-6.4, 1.3, 40.3), fov: 46 }, { pos: Tw(-10.65, 1.48, 32.4), look: Tw(-6.35, 1.3, 40.3), fov: 46 }, g, s.a, s.b), cam = cs(f), c0 = cs(midOf(s.a, s.b));
    const push = (x: number) => ph(f, 0.02, x) < 0.5 ? 0 : 0.04;
    return { light: "town", dof: 0.05, focus: head(C1), cam,
      fg: [fgAt(c0, "crate", 3.6, -0.75, 0.25), fgAt(c0, "barrel", 3.9, 0.8, 0.1)],
      houses: [{ kind: 0, p: hp, crop: true }],
      people: [P("crew1", C1, "firm", 0, { side: { phase: 0, mirror: false, stand: true, carry: Tw(-5.24 + push(0), 0.88, 38.6), carry2: Tw(-5.24 + push(0), 0.8, 38.65) } }),
        P("crew2", C2, "resolve", 0, { side: { phase: 0, mirror: false, stand: true, carry: Tw(-5.24 + push(0.5), 0.88, 41.0), carry2: Tw(-5.24 + push(0.5), 0.8, 41.05) } }),
        P("boss", B, "talk", 0.5, { heading: PI * 0.85, hw: [add(B, 0.45, 1.5, -0.2)] })],
      subjects: [["a workman", head(C1), 0.25], ["the other workman", head(C2), 0.25], ["the crew boss", head(B), 0.25]] }; },
  // with horses, tractors and a steam crawler.: the move down the road: nearest us the steam crawler towing a house, behind it a
  // tractor with another, behind that a horse team with a third; the camera slides along the roadside
  team: (s, f) => { const u = u01(s, f), dz = -2.4 * u, hA = Rd(0, 0, 25.5 + dz), hB = Rd(0, 0, 48 + dz), hC = Rd(0, 0, 71 + dz), cw = crawlerFor(hA);
    const E = add(cw, -0.2, 1.35, 2.1), tr = tractorFor(hB), Dv = add(tr, 0, 1.27, 1.05);
    const cam = full({ pos: add(cw, -6.6 + 0.6 * u, 2.3, -9.0 - 0.6 * u), look: add(cw, -0.3, 2.0, 2.5), fov: 46 });
    return { light: "road", dof: 0.02, focus: E, cam, shadowR: 60,
      houses: [{ kind: 5, p: hA, pull: "crawler", pullAt: cw, crop: true }, { kind: 2, p: hB, pull: "tractor", pullAt: tr, crop: true, pullCrop: true },
        { kind: 4, p: hC, pull: "horses", pullAt: horsesFor(hC), moving: true, phase: f * 0.035, crop: true, pullCrop: true }],
      people: [P("engineer", E, "beam", 0, { onBoard: true, heading: PI }), P("crew2", Dv, "smile", 0, { onBoard: true, heading: PI, mode: "sit", seated: true, extra: true })],
      subjects: [["the crawler's driver", head(E), 0.25], ["the crawler", add(cw, 0, 2, 0), 0.5]] }; },
  // About 200 buildings made the trip.: from high over the road, the line of houses rolling south between the fields
  trip: (s, f) => { const u = u01(s, f), dz = -2.4 * u, hA = Rd(0, 0, 8 + dz), hB = Rd(0, 0, 34 + dz), hC = Rd(0, 0, 60 + dz);
    const cam = move({ pos: Rd(-8, 52, -24), look: Rd(0, 0, 22), fov: 50 }, { pos: Rd(-5, 58, -20), look: Rd(0, 0, 24), fov: 50 }, f, s.a, s.b);
    return { light: "road", dof: 0, cam, shadowR: 120,
      houses: [{ kind: 1, p: hA, pull: "crawler", pullAt: crawlerFor(hA), name: "house A" }, { kind: 0, p: hB, pull: "tractor", pullAt: tractorFor(hB), name: "house B" },
        { kind: 3, p: hC, pull: "horses", pullAt: horsesFor(hC), moving: true, phase: f * 0.035, name: "house C" }] }; },
  // The biggest were cut into two or three pieces and moved separately.: a big three-storey building sawn in two, its rooms open on
  // the cut face; the crawler tows the first piece away down the road, the second waits on its timbers
  cut: (s, f) => { const u = u01(s, f), p1 = Rd(-5.6, 0, 26 - 0.8 * u), B = Rd(0.6, 0, 24.2), face = add(p1, 4.55, 4.6, 0);
    const cam = orbit(s, f, Rd(-1.6, 0, 25), 27, 48, 40, 2.2, 3.0, 46, 5.2);
    return { light: "road", dof: 0.02, focus: face, cam, shadowR: 60,
      pieces: [{ p: p1 }, { p: Rd(13.5, 0, 46), crop: true }],
      people: [P("boss", B, "talk", 0.3, { heading: -PI / 2, hw: [add(B, -0.5, 1.7, 0.3)] })],
      subjects: [["the cut face", face, 0.5], ["the crew boss", head(B), 0.25]] }; },
  // Stories say families rode along inside,: a house rolling down the road on its rollers, the girl waving from its porch and
  // her mother at the porch rail
  families: (s, f) => { const u = u01(s, f), zH = 26 - 2.6 * u, hp = Rd(0, 0, zH), Gl = add(hp, 1.5, TOP + 0.08, -5.1), M = add(hp, 0.45, TOP + 0.08, -5.3);
    const cam = full({ pos: Rd(-6.5, 3.0, zH - 13.5 + 0.6 * u), look: Rd(0.7, 2.3, zH - 5.5), fov: 46 });
    return { light: "road", dof: 0.04, focus: head(M), cam, shadowR: 40,
      houses: [{ kind: 0, p: hp, moving: true, phase: f * 0.035, name: "the family's house", crop: true }],
      people: [P("girl", Gl, "laugh", 0, { onBoard: true, heading: PI, wave: Math.sin(f * 0.4) }), P("mom", M, "smile", 0.4, { onBoard: true, heading: PI })],
      subjects: [["the girl", head(Gl, 1.0), 0.2], ["the mother", head(M), 0.25]] }; },
  // and one mother went into labor at the old address: the house up on its timbers in the street in front of its old lot; on the
  // porch the mother, a hand on her belly, the father at her side, worried
  labor: (s, f) => { const hp = Tw(0, 0, 50), M = add(hp, 1.52, TOP + 0.08, -5.5), D = add(hp, 0.1, TOP + 0.08, -5.3);
    const cam = orbit(s, f, add(hp, 0.82, 0, -5.4), 5.6, -7, 5, 2.3, 2.4, 46, 2.3);
    return { light: "town", dof: 0.06, focus: head(M), cam,
      houses: [{ kind: 1, p: hp, crop: true }],
      people: [P("mom", M, "pained", -0.4, { onBoard: true, heading: PI, hw: [add(M, -0.05, 0.92, -0.2)] }), P("dad", D, "nervous", 0.6, { onBoard: true, heading: PI })],
      subjects: [["the mother", head(M), 0.25], ["the father", head(D), 0.25]] }; },
  // and gave birth at the new one.: the same house set down at its new lot on the town's south side; the father on the porch with
  // the baby in his arms, the mother beside him, both beaming
  birth: (s, f) => { const hp = Tw(18, 0, -128), D = add(hp, 2.0, TOP + 0.08, -5.5), M = add(hp, 0.95, TOP + 0.08, -5.3);
    const cam = orbit(s, f, add(hp, 1.47, 0, -5.4), 5.2, 8, -4, 2.3, 2.2, 46, 2.05);
    const H = held(cam, D, "baby", 0.98);
    return { light: "town", dof: 0.06, focus: H.card.p, cam, cards: [H.card], grips: H.grips,
      houses: [{ kind: 1, p: hp, crop: true }],
      people: [P("dad", D, "beam", 0, { onBoard: true, heading: PI, hw: H.hw }), P("mom", M, "beam", 0.5, { onBoard: true, heading: PI })],
      subjects: [["the father", head(D), 0.25], ["the mother", head(M), 0.25], ["the baby", H.card.p, 0.05]] }; },
  // Minnesota's historical society calls those stories legends.: the society's reading room, shelves of books; a historian holds
  // an open history book up for us
  legend: (s, f) => { const Hs = Rm(0.4, 0, 1.95);
    const cam = orbit(s, f, Rm(0.4, 0, 1.6), 3.4, -16, 4, 1.5, 1.42, 46, 1.38);
    const H = held(cam, Hs, "book", 1.08);
    return { light: "archive", dof: 0.06, focus: H.card.p, cam, cards: [H.card], grips: H.grips,
      people: [P("historian", Hs, "smile", 0, { heading: PI, hw: H.hw })],
      subjects: [["the historian", head(Hs), 0.25], ["the book", H.card.p, 0.05]] }; },
  // But moving the town didn't save the old one.: from down in the pit, its benches climbing to the rim, the last of the north
  // end's houses standing right at the edge
  save: (s, f) => { const cam = move({ pos: Tw(-1, 18, 128), look: Tw(2.5, 0.5, 60), fov: 46 }, { pos: Tw(1, 19, 123), look: Tw(2.5, 0.5, 60), fov: 46 }, f, s.a, s.b);
    return { light: "town", dof: 0, cam, northGone: true, shadowR: 120, sun: [0.3, 0.75, 0.6],
      houses: [{ kind: 4, p: Tw(-6.5, 0, 59), yaw: PI, logs: false, name: "the last house" }, { kind: 1, p: Tw(2.5, 0, 61), yaw: PI, logs: false, name: "another house" }, { kind: 5, p: Tw(11.5, 0, 59.5), yaw: PI + 0.1, logs: false, name: "a third house" }] }; },
  // The company came back for what was left of North Hibbing, bought it up and cleared it.: at the last house the agent counts
  // banknotes into its owner's hand; the camera rises and pulls back over the cleared north end, the pit all round it
  bought: (s, f) => { const O = Tw(-7.4, 0, 52.2), A = Tw(-6.3, 0, 52.0), k = smooth(u01(s, f)), k0 = smooth(clamp01(u01(s, f) / 0.35));
    const c0 = orbit(s, s.a, Tw(-6.85, 0, 52.1), 5.0, -10, -10, 1.5, 1.5, 46, 1.55);
    const cam: Cam = { pos: L3(c0.pos, Tw(2, 13, 28), k * k), look: L3(c0.look, Tw(-7, 3.2, 56), k0), fov: 46, roll: 0 };
    const S2 = swap(c0, A, O, "money", 1.32);
    return { light: "town", dof: 0, cam, northGone: true, cards: [S2.card], grips: [S2.a, S2.b],
      houses: [{ kind: 4, p: Tw(-9, 0, 60), logs: false, crop: true }],
      people: [P("agent", A, "smile", -0.4, { heading: PI, hw: [S2.a] }), P("farmer", O, "weary", 0.4, { heading: PI, hw: [S2.b] })],
      subjects: f < s.a + 30 ? [["the agent", head(A), 0.25], ["the owner", head(O), 0.25]] : [] }; },
  // Today part of old Hibbing lies inside the Hull-Rust mine,: today, from high over the Mine View: the pit's red and grey benches
  // stepping down where the north end stood
  hullrust: (s, f) => { const cam = move({ pos: Td(-40, 75, -250), look: Td(0, -48, 20), fov: 50 }, { pos: Td(-10, 70, -235), look: Td(10, -48, 30), fov: 50 }, f, s.a, s.b);
    return { light: "today", dof: 0, cam, shadowR: 500 }; },
  // a pit people call the Grand Canyon of the North.: low at the rim, across the canyon of benches, a yellow haul truck far down
  // on the floor
  canyon: (s, f) => { const cam = move({ pos: Td(22, 34, -330), look: Td(185, -80, -120), fov: 50 }, { pos: Td(24, 35, -320), look: Td(187, -82, -110), fov: 50 }, f, s.a, s.b);
    return { light: "today", dof: 0, cam, shadowR: 400 }; },
  // You can stand at the edge and look down at where part of Hibbing: a visitor in a straw hat at the Mine View's railing, leaning
  // on it and pointing down into the pit
  view: (s, f) => { const T = Td(0.6, 0.08, VIEW.z - 0.5);
    const cam = orbit(s, f, add(T, 0.6, 0, 1.0), 5.4, -52, -36, 1.8, 2.0, 46, 1.05);
    return { light: "today", dof: 0.03, focus: head(T), cam,
      people: [P("tourist", T, "beam", 0, { y0: 0.08, side: { phase: 0, mirror: true, stand: true, carry: Td(0.95, 1.05, VIEW.z + 1.3), point: Td(1.9, 0.2, VIEW.z + 4.0) } })],
      subjects: [["the visitor", head(T), 0.25]] }; },
  // used to be. Would you have moved?: the visitor turns to us at the railing, smiling, the pit behind him (the end card: the
  // mascot walks in at the left and smacks Subscribe)
  end: (s, f) => { const T = Td(-1.6, 0.08, VIEW.z - 0.6);
    const cam = move({ pos: Td(-1.05, 1.75, VIEW.z - 6.4), look: Td(-1.0, 1.32, VIEW.z + 2), fov: 46 }, { pos: Td(-1.2, 1.75, VIEW.z - 6.0), look: Td(-1.15, 1.32, VIEW.z + 2), fov: 46 }, f, s.a, s.b);
    return { light: "today", dof: 0.04, focus: head(T), cam,
      people: [P("tourist", T, "beam", 0.3, { y0: 0.08, heading: PI })],
      subjects: [["the visitor", head(T), 0.25]] }; },
};

/** framing trims from the local framing check: dx slides the camera sideways (metres, + = to its right), dy moves only its
 *  aim up or down, z widens the lens */
const TRIM: Record<string, { dx?: number; dy?: number; z?: number; like?: string[] }> = {};
const trim = (st: St3, g: string): St3 => { const t = TRIM[g]; if (!t) return st; const c = st.cam, r = camRight(c), dx = t.dx ?? 0;
  const pos = add(c.pos, r[0] * dx, 0, r[2] * dx), look = add(c.look, r[0] * dx, t.dy ?? 0, r[2] * dx);
  return { ...st, cam: { ...c, pos, look, fov: c.fov * (t.z ?? 1) }, likeOk: [...(st.likeOk ?? []), ...(t.like ?? [])] }; };
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = trim(SPECS[s.g](s, f), s.g), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, sw = SHAKE.sway * 0.0032 * Math.min(d, 60) * (st.closeup ? 0.3 : 1);
  return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
/** a sideways blur on the cuts that whip */
const WHIP = new Set(["hookB", "pit", "y1912", "crews", "legend", "hullrust"]);
export const innerCuts = (g: string): number[] => (({} as Record<string, number[]>)[g] ?? []);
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
  { key: "hibbing", kind: "pill", text: "HIBBING", sub: "minnesota", f0: S("town"), f1: B("town"), y: 21, size: 90 },
  { key: "oliver", kind: "pill", text: "OLIVER IRON MINING CO.", sub: "open pit on 3 sides", f0: S("pit") + 6, f1: B("pit"), y: 21, size: 66 },
  { key: "1912", kind: "pill", text: "1912", sub: "no plans to move", f0: S("y1912"), f1: B("y1912"), y: 21, size: 90 },
  { key: "1918", kind: "pill", text: "1918", sub: "north hibbing must move", f0: S("y1918"), f1: B("y1918"), y: 21, size: 90 },
  { key: "power", kind: "pill", text: "VICTOR POWER", sub: "mayor", f0: S("mayor"), f1: B("mayor"), y: 21, size: 80 },
  { key: "downtown", kind: "pill", text: "NEW DOWNTOWN", sub: "to the south", f0: G("downtown"), f1: B("downtown"), y: 21, size: 80 },
  { key: "crawler", kind: "pill", text: "STEAM CRAWLER", f0: G("and a steam"), f1: B("team"), y: 21, size: 80 },
  { key: "200", kind: "pill", text: "ABOUT 200 BUILDINGS", sub: "1919-1921", f0: S("trip"), f1: B("trip"), y: 21, size: 72 },
  { key: "pieces", kind: "pill", text: "CUT IN 2 OR 3 PIECES", f0: G("cut into"), f1: B("cut"), y: 21, size: 72 },
  { key: "legend", kind: "pill", text: "LEGEND", sub: "minnesota historical society", f0: S("legend"), f1: B("legend"), y: 21, size: 90 },
  { key: "north", kind: "pill", text: "NORTH HIBBING", sub: "bought up & cleared", f0: G("of north"), f1: B("bought"), y: 21, size: 80 },
  { key: "hullrust", kind: "pill", text: "HULL-RUST MINE", sub: "\"grand canyon of the north\"", f0: S("canyon"), f1: B("canyon"), y: 21, size: 80 },
  { key: "view", kind: "pill", text: "HULL RUST MINE VIEW", sub: "hibbing, minnesota", f0: S("view"), f1: B("view"), y: 21, size: 72 },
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
  muteGroups("hibbing sat", "hibbing sat"),
  muteGroups("the oliver", "on three"),
  muteGroups("in 1912", "the town"),
  muteGroups("in 1918", "in 1918"),
  muteGroups("mayor victor", "mayor victor"),
  muteGroups("downtown", "to the south"),
  muteGroups("new hotel", "new hotel"),
  muteGroups("and a steam", "and a steam"),
  muteGroups("about 200", "made the trip"),
  muteGroups("cut into", "or three"),
  muteGroups("minnesota's historical", "stories legends"),
  muteGroups("of north", "and cleared"),
  muteGroups("the grand", "the grand"),
];
