// The school bus Short: every shot's camera, cast and props, frame by frame (house moving camera: nothing is still).
// Cuts come from the narration (timeline.ts), so re-timing the voice re-times the shots. Sets are in place.ts; in each,
// cameras sit on the -z side looking toward +z (world +x is screen LEFT).
// Buses (vehicles.ts): local +x is the nose, the door is on the local +z side, the "SCHOOL BUS" side board on local -z.
// yaw 0: nose toward screen left, the board toward the camera; yaw PI: nose toward screen right, the door toward the
// camera; yaw PI/2: nose toward the camera.
import { Expr } from "../bridge/toon";
import type { Gait } from "../hayes/horse";
import { V3, FPS, Rd, Rm, roadY, ROAD, SOD, DEPOT, DESK, MAP, ROOM, TABLE, stripAt, PICK, STRIPS } from "./place";
import type { PageKind } from "./dpaint";
import type { Paint } from "./vehicles";
import { SEG_TIMES, TOTAL, wordAt } from "./timeline";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
const A = (seg: number) => (seg === 0 ? 0 : Math.round(SEG_TIMES[seg][0] * FPS) - 2);
const W = (seg: number, w: string) => wordAt(seg, w);
const CUTS: [string, number][] = [
  ["hook", 0], ["strips", W(0, "of") - 1], ["wall", W(0, "one")],
  ["thirties", A(1) + 2], ["nocolor", W(1, "no") - 2],
  ["truck", A(2)], ["colors", W(2, "buses") - 2], ["wagon", W(2, "kansas") - 2],
  ["rwb", A(3)],
  ["cyr", A(4)], ["sod", W(4, "born") - 2], ["grant", W(4, "got") - 2],
  ["arrive", A(5)], ["states", W(5, "officials") - 2],
  ["argue", A(6)],
  ["shades", A(7)], ["range", W(7, "from") - 2],
  ["safety", A(8)], ["dawn", W(8, "easiest") - 2], ["letters", W(8, "dusk") - 2],
  ["quote", A(9)], ["camo", W(9, "and") - 2],
  ["twist", A(10)], ["law", W(10, "law") - 2], ["recommends", W(10, "washington") - 2],
  ["today", A(11)], ["depot", W(11, "half") - 2], ["room", W(11, "color") - 2],
  ["orange", A(12)], ["end", TOTAL - 104],
];
export const SHOTS: ShotDef[] = CUTS.map(([g, a], i) => ({ id: i + 1, g, a, b: i === CUTS.length - 1 ? TOTAL : CUTS[i + 1][1], k: "3d" as const }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type Ride = { pose: number; mirror: boolean; tilt?: number };
export type Person3 = { who: string; p: V3; expr: Expr; look?: number; headTilt?: number; facing?: -1 | 0 | 1; wave?: number; low?: boolean; extra?: boolean;
  march?: number; hw?: V3[]; s?: number; tilt?: number; mode?: "stand" | "sit" | "kneel" | "kneel2";
  /** lean: the upper body tipped about the hips (degrees, + = toward canvas right); eyes: 1 = shut */
  lean?: number; eyes?: number;
  /** really sitting (on a bench, a plank): only then is mode "sit" right; the framing check fails a "sit" without it */
  seated?: boolean; air?: boolean;
  /** the way they face (a yaw: 0 = +z); set it for anyone a camera could get behind */
  heading?: number;
  /** walking in profile: step phase 0..1; mirror = moving toward -x; carry = a point both hands hold out to */
  side?: { phase: number; mirror: boolean; stride?: number; carry?: V3 }; ride?: Ride };
/** a horse at p (its hooves on the ground), heading yaw (0: toward +x); gait and stride phase; an optional rider */
export type HorseSt = { k: number; p: V3; yaw: number; gait: Gait; phase: number; head?: number; rider?: { who: string; expr: Expr; pose?: number } };
export type Puff = { p: V3; s: number; c: [number, number, number]; a: number; add?: boolean };
export type CardKind = "paper" | "form" | "strip";
export type Card = { kind: CardKind; p: V3; spin: number; s: number; flat?: boolean };
/** a 1930s bus (k: which of the four), its paint; today's buses (k: which of the depot's, the last one is the stop's) */
export type BusSt = { k: number; p: V3; yaw: number; paint: Paint };
export type VehSt = { k: number; p: V3; yaw: number };
export type St3 = {
  light: "road" | "dawn" | "today" | "college" | "office" | "strips" | "board";
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number;
  people?: Person3[]; subjects?: [string, V3, number][];
  cards?: Card[]; puffs?: Puff[]; horses?: HorseSt[];
  buses?: BusSt[]; modern?: VehSt[]; truck?: { p: V3; yaw: number }; wagon?: { p: V3; yaw: number };
  /** the black frame round the picked strip; the board's page */
  ring?: boolean; page?: PageKind;
  /** the lamp lamp-lit shadows fall from */
  key?: V3;
};

// ---------------- helpers (the house kit) ----------------
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const expo = (u: number) => { const x = clamp01(u); return x >= 1 ? 1 : 1 - Math.pow(2, -9 * x); };
const rad = (d: number) => (d * Math.PI) / 180;
const L3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
type Shot = Partial<Cam> & { pos: V3; look: V3 };
const full = (c: Shot): Cam => ({ fov: 42, roll: 0, ...c });
const mix = (a: Cam, b: Cam, k: number): Cam => ({ pos: L3(a.pos, b.pos, k), look: L3(a.look, b.look, k), fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k });
const move = (a: Shot, b: Shot, f: number, f0: number, f1: number, ease: (u: number) => number = expo, creep = 0.0012): Cam => {
  const c = mix(full(a), full(b), ease((f - f0) / Math.max(1, f1 - f0)));
  const k = 1 - Math.exp(-creep * Math.max(0, f - f1));
  return { ...c, pos: L3(c.pos, c.look, k) };
};
const orb = (c: V3, a: number, r: number, h: number, rest: Partial<Cam> = {}): Shot => ({ pos: [c[0] + r * Math.sin(rad(a)), c[1] + h, c[2] - r * Math.cos(rad(a))], look: c, ...rest });
const orbit = (s: ShotDef, f: number, c: V3, a: [number, number], r: [number, number], h: [number, number], fov = 46, roll: [number, number] = [0.05, -0.04], ease = smooth): Cam => {
  const u = ease((f - s.a) / Math.max(1, s.b - s.a));
  return full(orb(c, a[0] + (a[1] - a[0]) * u, r[0] + (r[1] - r[0]) * u, h[0] + (h[1] - h[0]) * u, { fov, roll: roll[0] + (roll[1] - roll[0]) * u }));
};
const snap = (pos: V3, look: V3, f: number, f0: number, rest: Partial<Cam> = {}, back = 1.5, n = 5): Cam => {
  const far: V3 = [look[0] + (pos[0] - look[0]) * back, look[1] + (pos[1] - look[1]) * back, look[2] + (pos[2] - look[2]) * back];
  const fov = rest.fov ?? 42;
  return move({ pos: far, look, ...rest, fov: fov * 1.25 }, { pos, look, ...rest, fov }, f, f0, f0 + n, expo, 0.0015);
};
const kick = (c: Cam, f: number, f0: number, k = 1): Cam => {
  if (f < f0 || f >= f0 + 7) return c;
  const e = f - f0, s = (e % 2 ? -1 : 1) * k * (1 - e / 7), d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]);
  const a = 0.012 * Math.max(1.2, Math.min(40, d));
  return { ...c, pos: [c.pos[0], c.pos[1] + a * s, c.pos[2] + 0.6 * a * s], roll: c.roll + 0.014 * s };
};
const t = (f: number) => f / FPS;
const P = (who: string, p: V3, expr: Expr, look = 0, extra: Partial<Person3> = {}): Person3 => ({ who, p, expr, look, ...extra });
/** someone walking in profile along x from x0 (absolute) at v m/s */
const walker = (who: string, x0: number, y: number, z: number, v: number, tt: number, expr: Expr = "neutral", extra: Partial<Person3> = {}): Person3 => {
  const d = Math.abs(v) * tt, p: V3 = [x0 + v * tt, y, z];
  return { who, p, expr, side: { phase: ((d / 1.6) % 1 + 1) % 1, mirror: v < 0, stride: Math.min(1.25, Math.abs(v) / 1.6) }, ...extra };
};
const add = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z];
const mv = (s: ShotDef, f: number, a: Shot, b: Shot) => move(a, b, f, s.a, s.b, smooth, 0);
/** a standing person's head */
const head = (p: V3, y = 1.5): V3 => add(p, 0, y, 0);
/** a ground point on the road set */
const gR = (x: number, z: number): V3 => Rd(x, roadY(x, z), z);
/** someone walking in profile along x at v m/s, kept on the ground as they go */
const walkOn = (who: string, x0: number, z: number, v: number, tt: number, expr: Expr = "set", extra: Partial<Person3> = {}): Person3 => { const x = x0 + v * tt; return walker(who, x0, roadY(x, z), z, v, tt, expr, extra); };
const STRIDE: Record<Gait, number> = { gallop: 6.8, canter: 3.6, trot: 2.9, walk: 1.7, stand: 1 };
const PI = Math.PI;

// ---------------- where things stand ----------------
const RZ = ROAD.z;
/** a 1930s bus on the road: its middle at x, nose toward screen left (yaw 0) or right (yaw PI) */
const bus = (k: number, x: number, paint: Paint, yaw = 0, z = RZ): BusSt => ({ k, p: gR(x, z), yaw, paint });
/** the bus beside which Cyr stands in the opening and the closing picture; Cyr by its nose, on the camera side */
const HB = -1.5, CY: V3 = gR(4.0, 3.9);
const HOOK_CAM: Cam = { pos: Rd(7.6, 1.05, -1.9), look: Rd(2.4, 1.85, 5.0), fov: 46, roll: 0.03 };
const hookSt = (f: number): St3 => ({ light: "road", dof: 0.3, focus: add(CY, 0, 1.4, 0), shadowR: 40, buses: [bus(0, HB, "yellow")], people: [P("cyr", CY, "smile", 0)],
  cam: move(HOOK_CAM, { ...HOOK_CAM, pos: L3(HOOK_CAM.pos, HOOK_CAM.look, 0.06) }, f, 0, 40, smooth, 0),
  subjects: [["the bus", Rd(HB + 2.45, 3.1, RZ), 0.3], ["Cyr", head(CY), 0.25]] });
/** the 1930s school stop in front of the schoolhouse (the bus stands on the road, nose to screen right, door to camera) */
const SB = -12, DOOR_X = SB - 1.66, DOOR_Z = RZ - 1.2;
// the room: Cyr's office (the desk), the conference table, the strips, the board
const CO: V3 = Rm(-0.55, 0, 1.9);
const BOARD: V3 = Rm(MAP.x, MAP.y, ROOM.z1 - 0.13);
const boardCam = (s: ShotDef, f: number): Cam => mv(s, f, { pos: add(BOARD, 0.25, -0.3, -6.6), look: add(BOARD, 0, -0.65, 0), fov: 50, roll: 0.03 }, { pos: add(BOARD, -0.1, -0.35, -6.0), look: add(BOARD, 0, -0.65, 0), fov: 50, roll: -0.02 });
/** a snap in on one standing person */
const close = (s: ShotDef, f: number, p: V3, side = 1, kickAt = -1): Cam => { const c = snap(add(p, 0.4 * side, 1.4, -3.2), add(p, 0, 1.22, 0), f, s.a, { fov: 44, roll: 0.05 * side }, 1.5, 6); return kickAt >= 0 ? kick(c, f, kickAt, 0.8) : c; };
/** a strip's middle in the room */
const SP = (k: number): V3 => { const [x, y, z] = stripAt(k); return Rm(x, y, z); };
const KEYL: V3 = Rm(-1.0, 2.4, 1.0);
/** Cyr holds a card up in one hand (a front-view figure can't reach forward onto a desk) */
const holdUp = (p: V3, kind: CardKind, f: number, s0: number): { hand: V3; card: Card } => { const up = smooth((f - s0) / 10), hand = add(p, -0.42, 1.08 + 0.28 * up, -0.2);
  return { hand, card: { kind, p: add(hand, 0, kind === "strip" ? 0.2 : 0.14, -0.03), spin: 0.05, s: 1 } }; };
/** the depot's buses: rows of seven, noses toward the camera */
const depotBus = (r: number, c: number): VehSt => ({ k: r * DEPOT.cols + c, p: gR(DEPOT.x + (c - (DEPOT.cols - 1) / 2) * DEPOT.dx, DEPOT.z + r * DEPOT.dz - 0.9), yaw: PI / 2 });
const STOPBUS = DEPOT.rows * DEPOT.cols;

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // School buses are yellow...: a yellow 1930s bus big on the road, Frank Cyr by its nose (frame 0 = frames 1..40: a creep)
  hook: (s, f) => hookSt(f),
  // ...because of 50 paint strips...: Cyr pins up the first strip of the wall
  strips: (s, f) => { const c = Rm(2.42, 0, 3.62), hand = add(SP(0), 0, -0.24, -0.02);
    return { light: "strips", dof: 0.4, focus: head(c), key: KEYL, people: [P("cyr", c, "smile", -1, { hw: [hand] })],
      cam: mv(s, f, { pos: Rm(2.55, 1.6, 0.3), look: Rm(2.3, 1.6, 3.9), fov: 46, roll: 0.04 }, { pos: Rm(2.3, 1.6, 0.55), look: Rm(2.1, 1.6, 3.9), fov: 46, roll: -0.03 }),
      subjects: [["Cyr", head(c), 0.25], ["the strips", SP(3), 0.1]] }; },
  // ...hung on one wall in New York.: the whole wall, Cyr in front of it looking up at it
  wall: (s, f) => { const c = Rm(1.0, 0, 2.7);
    return { light: "strips", dof: 0, focus: Rm(0, 1.8, 3.9), key: KEYL, people: [P("cyr", c, "smile", 1)],
      cam: kick(mv(s, f, { pos: Rm(0.5, 1.55, -4.0), look: Rm(0.1, 1.7, 3.9), fov: 54, roll: -0.04 }, { pos: Rm(0.2, 1.6, -3.4), look: Rm(0.1, 1.7, 3.9), fov: 54, roll: 0.03 }), f, W(0, "one"), 0.7),
      subjects: [["the wall", SP(12), 0.1], ["Cyr", head(c), 0.25]] }; },
  // You see, in the 1930s...: a purple bus at the school stop, children waiting at its door
  thirties: (s, f) => { const k1 = gR(DOOR_X + 0.3, DOOR_Z - 0.42);
    return { light: "road", dof: 0.4, focus: add(k1, 0, 1, 0), buses: [bus(0, SB, "purple", PI)],
      people: [P("k1", k1, "smile", -1, { hw: [Rd(DOOR_X, 1.0, DOOR_Z - 0.03)] }), P("k2", gR(DOOR_X + 1.15, DOOR_Z - 0.95), "smile", -1), P("k3", gR(DOOR_X + 1.95, DOOR_Z - 0.7), "smile", 0)],
      cam: kick(mv(s, f, { pos: Rd(DOOR_X + 3.4, 2.1, -2.6), look: Rd(DOOR_X + 0.4, 1.15, DOOR_Z), fov: 46, roll: 0.04 }, { pos: Rd(DOOR_X + 2.8, 2.0, -2.1), look: Rd(DOOR_X + 0.4, 1.15, DOOR_Z), fov: 46, roll: -0.03 }), f, W(1, "1930s"), 0.7),
      subjects: [["the bus", Rd(SB, 2.2, DOOR_Z), 0.3], ["the children", head(k1, 1.0), 0.2]] }; },
  // ...there was no standard school bus color.: four buses nose to camera, four colours
  nocolor: (s, f) => { const P4: Paint[] = ["purple", "green", "red", "white"], b = P4.map((p, k) => ({ k, p: gR(12 + k * 2.9, 20), yaw: PI / 2, paint: p }));
    return { light: "road", dof: 0, focus: Rd(16, 1.8, 16), shadowR: 40, buses: b,
      cam: kick(mv(s, f, { pos: Rd(23.2, 1.3, 7.0), look: Rd(15.8, 1.45, 15.8), fov: 46, roll: -0.05 }, { pos: Rd(22.2, 1.4, 7.8), look: Rd(15.6, 1.45, 15.8), fov: 46, roll: 0.03 }), f, W(1, "no"), 0.8),
      subjects: [["the buses", Rd(16.3, 2.0, 15.9), 0.3]] }; },
  // Kids rode to school in farm trucks...: a stake truck on the road, children sitting on benches in its bed
  truck: (s, f) => { const tt = t(f - s.a), tx = -4 + 3.0 * tt, bob = (k: number) => 0.015 * Math.sin(tt * 9 + k * 1.7);
    const kid = (who: string, lx: number, k: number): Person3 => P(who, Rd(tx + lx, 1.44 + bob(k), RZ + 0.62), "smile", k - 1, { mode: "sit", seated: true, air: true });
    return { light: "road", dof: 0.2, focus: Rd(tx - 1.2, 1.9, RZ), truck: { p: gR(tx, RZ), yaw: 0 },
      people: [kid("k1", -2.25, 0), kid("k2", -1.45, 1), kid("k3", -0.65, 2)],
      cam: { pos: Rd(tx + 2.4, 2.65, 2.1), look: Rd(tx - 1.3, 1.85, RZ + 0.5), fov: 46, roll: 0.04 - 0.06 * smooth(tt / 1.6) },
      subjects: [["the children", Rd(tx - 1.45, 2.0, RZ + 0.62), 0.2]] }; },
  // ...in buses of every color...: a green, a red and a white bus coming down the road
  colors: (s, f) => { const tt = t(f - s.a), gx = -14 + 5 * tt;
    return { light: "road", dof: 0, focus: Rd(gx, 1.8, RZ), shadowR: 50, buses: [bus(0, gx, "green"), bus(1, gx - 11.5, "red"), bus(2, gx - 23, "white")],
      cam: { pos: Rd(gx + 9.5, 1.5, 1.2), look: Rd(gx - 4, 1.9, RZ + 0.3), fov: 44, roll: -0.03 + 0.05 * smooth(tt / 1.6) },
      subjects: [["the green bus", Rd(gx + 2.4, 2.2, RZ - 1.2), 0.3]] }; },
  // ...and in one Kansas district, in horse-drawn wheat wagons.: the team walks, the farmer leads, children ride in the box
  wagon: (s, f) => { const tt = t(f - s.a), v = 1.25, wx = -7 + v * tt, z = RZ + 0.3;
    const kid = (who: string, lx: number, k: number): Person3 => P(who, Rd(wx + lx, 1.27 + 0.012 * Math.sin(tt * 7 + k), z + 0.3), "smile", k - 1, { mode: "sit", seated: true, air: true });
    const hz = (k: number): HorseSt => ({ k, p: gR(wx + 3.7, z + (k ? 0.55 : -0.55)), yaw: 0, gait: "walk", phase: (wx + 3.7) / STRIDE.walk + k * 0.5 });
    return { light: "road", dof: 0.2, focus: Rd(wx + 1.5, 1.6, z), wagon: { p: gR(wx, z), yaw: 0 }, horses: [hz(0), hz(1)],
      people: [kid("k3", -0.45, 0), kid("k4", 0.35, 1), kid("k5", 1.15, 2), walkOn("farmer", -7 + 5.3, z - 1.3, v, tt, "smile")],
      cam: kick({ pos: Rd(wx + 8.4, 2.1, -0.6), look: Rd(wx + 2.75, 1.35, z), fov: 50, roll: 0.03 - 0.05 * smooth(tt / 2.5) }, f, W(2, "kansas"), 0.6),
      subjects: [["the children", Rd(wx + 0.05, 1.9, z + 0.3), 0.2], ["the team", Rd(wx + 3.7, 1.5, z - 0.55), 0.6]] }; },
  // Some states painted their buses red, white and blue, to make the kids patriotic.: the children proud in front of it
  rwb: (s, f) => { const c = gR(-13.6, 4.1), kids: Person3[] = [P("k2", gR(-12.7, 3.95), "smile", 0, { wave: 1 }), P("k1", gR(-13.55, 3.55), "smile", 0), P("k5", gR(-14.45, 3.85), "smile", 0)];
    return { light: "road", dof: 0.3, focus: add(c, 0, 1.0, 0), buses: [bus(0, -13.2, "rwb")], people: kids,
      cam: kick(orbit(s, f, add(c, 0, 1.0, 0.4), [-14, 5], [7.2, 6.4], [0.9, 0.7], 46, [0.04, -0.04]), f, W(3, "patriotic"), 0.8),
      subjects: [["the bus", Rd(-13.2, 2.2, RZ - 1.2), 0.3], ["the children", head(c, 1.0), 0.3]] }; },
  // So a Columbia professor named Frank Cyr...: Cyr in his office by the desk
  cyr: (s, f) => ({ light: "office", dof: 0.7, focus: head(CO), key: KEYL, closeup: true, people: [P("cyr", CO, "smile", 0, { hw: [Rm(-0.2, 0.84, 1.95)] })],
    cam: close(s, f, CO, 1, W(4, "frank")), subjects: [["Cyr", head(CO), 0.25]] }),
  // ...born in a sod house in Nebraska...: the sod house on the prairie, a homesteader and his wife at the door
  sod: (s, f) => { const fa = gR(SOD[0] + 0.62, SOD[2] - 1.3), ma = gR(SOD[0] - 0.5, SOD[2] - 1.25);
    return { light: "road", dof: 0.2, focus: Rd(SOD[0], 1.4, SOD[2] - 1), shadowR: 30, people: [P("farmer", fa, "smile", 1), P("ma", ma, "smile", -1)],
      cam: kick(mv(s, f, { pos: Rd(SOD[0] + 1.6, 1.55, SOD[2] - 8.4), look: Rd(SOD[0] + 0.2, 1.55, SOD[2]), fov: 46, roll: 0.04 }, { pos: Rd(SOD[0] + 0.7, 1.5, SOD[2] - 7.6), look: Rd(SOD[0] + 0.2, 1.55, SOD[2]), fov: 46, roll: -0.03 }), f, W(4, "sod"), 0.7),
      subjects: [["the sod house", Rd(SOD[0], 1.6, SOD[2] - 0.05), 0.2], ["the homesteader", head(fa), 0.25]] }; },
  // ...got a $5,000 Rockefeller grant to fix it.: Cyr holds up the grant letter
  grant: (s, f) => { const { hand, card } = holdUp(CO, "form", f, s.a);
    return { light: "office", dof: 0.7, focus: head(CO), key: KEYL, cards: [card], people: [P("cyr", CO, "smile", 0, { hw: [hand] })],
      cam: kick(mv(s, f, { pos: add(CO, -0.5, 1.45, -3.6), look: add(CO, -0.15, 1.35, 0), fov: 44, roll: -0.04 }, { pos: add(CO, -0.3, 1.45, -2.9), look: add(CO, -0.15, 1.35, 0), fov: 44, roll: 0.03 }), f, W(4, "rockefeller"), 0.8),
      subjects: [["Cyr", head(CO), 0.25], ["the letter", card.p, 0.15]] }; },
  // In April, 1939, he brought officials...: the conference room: Cyr shakes a state official's hand, two more behind the table
  arrive: (s, f) => { const c = Rm(1.95, 0, 1.25), o1 = Rm(0.85, 0, 1.25), mid = Rm(1.4, 1.08, 1.1), sh = 0.03 * Math.sin(t(f - s.a) * 9);
    return { light: "college", dof: 0.3, focus: head(L3(c, o1, 0.5)), key: KEYL,
      people: [P("off2", Rm(-0.55, 0, TABLE.z + TABLE.hz + 0.3), "smile", 1, { extra: true }), P("off3", Rm(0.35, 0, TABLE.z + TABLE.hz + 0.3), "smile", 1, { extra: true }), P("cyr", c, "smile", -1, { hw: [add(mid, 0, sh, 0)] }), P("off1", o1, "smile", 1, { hw: [add(mid, 0, sh, 0)] })],
      cam: kick(mv(s, f, { pos: Rm(1.7, 1.75, -3.1), look: Rm(1.35, 1.3, 1.8), fov: 48, roll: 0.04 }, { pos: Rm(1.5, 1.7, -2.6), look: Rm(1.35, 1.3, 1.8), fov: 48, roll: -0.03 }), f, W(5, "1939"), 0.8),
      subjects: [["Cyr", head(c), 0.25], ["the official", head(o1), 0.25]] }; },
  // ...from all 48 states to New York.: the board: the map, a line from every state to New York
  states: (s, f) => ({ light: "board", dof: 0, focus: BOARD, page: "states", key: KEYL, cam: kick(boardCam(s, f), f, W(5, "48"), 0.8), subjects: [["the map", BOARD, 0.3]] }),
  // For a week, they argued over aisle widths, ceiling heights and doors.: two officials at the board, arguing across it
  argue: (s, f) => { const a = Rm(1.35, 0, 3.05), b = Rm(-1.3, 0, 3.05), wag = 0.05 * Math.sin(t(f - s.a) * 8);
    return { light: "board", dof: 0, focus: BOARD, page: "standards", key: KEYL,
      people: [P("off1", a, "nervous", -1, { hw: [Rm(1.05, 1.5 + wag, 3.8)] }), P("off2", b, "nervous", 1, { hw: [Rm(-1.0, 1.62 - wag, 2.85)] })],
      cam: kick(mv(s, f, { pos: Rm(0.3, 1.25, -4.6), look: Rm(0, 1.55, 3.9), fov: 58, roll: -0.03 }, { pos: Rm(-0.1, 1.2, -4.1), look: Rm(0, 1.55, 3.9), fov: 58, roll: 0.03 }), f, W(6, "aisle"), 0.7),
      subjects: [["the board", BOARD, 0.3], ["the official", head(a), 0.25], ["the other official", head(b), 0.25]] }; },
  // Then Cyr hung up 50 shades...: the wall of strips, Cyr beside it, two officials looking on
  shades: (s, f) => { const c = Rm(2.22, 0, 3.4);
    return { light: "strips", dof: 0, focus: Rm(0, 1.8, 3.9), key: KEYL,
      people: [P("cyr", c, "smile", -1, { hw: [add(SP(0), 0.0, -0.25, -0.02)] }), P("off1", Rm(-0.45, 0, 2.2), "smile", 1)],
      cam: kick(mv(s, f, { pos: Rm(0.75, 1.45, -3.5), look: Rm(0.65, 1.1, 3.9), fov: 56, roll: 0.04 }, { pos: Rm(0.7, 1.45, -3.1), look: Rm(0.65, 1.1, 3.9), fov: 56, roll: -0.03 }), f, W(7, "50"), 0.8),
      subjects: [["the wall", SP(12), 0.1], ["Cyr", head(c), 0.25]] }; },
  // ...from lemon yellow to deep orange-red.: along the strips, lemon (screen left) to red (screen right)
  range: (s, f) => { const u = smooth((f - s.a) / (s.b - s.a)), xc = 1.75 - 3.5 * u;
    return { light: "strips", dof: 0, focus: Rm(xc, 1.8, 3.9), key: KEYL, cam: { pos: Rm(xc + 0.15, 1.6, 1.4), look: Rm(xc, 1.4, 3.96), fov: 46, roll: 0.03 - 0.05 * u },
      subjects: [["the strips", Rm(xc, STRIPS.y0, 3.94), 0.05]] }; },
  // Safety came first. They picked the one...: Cyr's hand on the picked strip; at "picked" a black frame goes round it
  safety: (s, f) => { const c = Rm(stripAt(PICK)[0] + 0.42, 0, 3.55), hand = add(SP(PICK), 0.1, -0.25, -0.03);
    return { light: "strips", dof: 0.3, focus: SP(PICK), key: KEYL, ring: f >= W(8, "picked"), people: [P("cyr", c, "smile", -1, { hw: [hand] })],
      cam: kick(mv(s, f, { pos: Rm(stripAt(PICK)[0] + 0.35, 1.75, 0.6), look: Rm(stripAt(PICK)[0] + 0.2, 1.6, 3.9), fov: 46, roll: -0.04 }, { pos: Rm(stripAt(PICK)[0] + 0.3, 1.8, 0.85), look: Rm(stripAt(PICK)[0] + 0.22, 1.62, 3.9), fov: 46, roll: 0.03 }), f, W(8, "picked"), 0.9),
      subjects: [["the picked strip", SP(PICK), 0.05], ["Cyr", head(c), 0.25]] }; },
  // ...easiest to see in the early morning and at dusk...: first light: the yellow bus coming down the road
  dawn: (s, f) => { const tt = t(f - s.a), bx = -12 + 4 * tt;
    return { light: "dawn", dof: 0, focus: Rd(bx + 2, 1.9, RZ), shadowR: 50, buses: [bus(0, bx, "yellow")],
      cam: { pos: Rd(bx + 15.5, 1.3, 2.4), look: Rd(bx + 1.2, 1.9, RZ), fov: 32, roll: 0.03 - 0.04 * smooth(tt / 1.8) },
      subjects: [["the bus", Rd(bx + 2.45, 3.1, RZ), 0.3]] }; },
  // ...with black letters on it.: along the bus's side: SCHOOL BUS in black on the yellow
  letters: (s, f) => { const u = smooth((f - s.a) / (s.b - s.a)), sx = -1.6;
    return { light: "dawn", dof: 0, focus: Rd(sx, 1.4, RZ - 1.2), shadowR: 30, buses: [bus(0, 0, "yellow")],
      cam: { pos: Rd(sx + 0.9 - 1.6 * u, 1.55, -2.8), look: Rd(sx + 0.2 - 0.4 * u, 1.45, RZ - 1.2), fov: 44, roll: 0.04 - 0.07 * u },
      subjects: [["the letters", Rd(sx, 1.39, RZ - 1.22), 0.05]] }; },
  // "It wasn't because we thought it was beautiful," Cyr said.: Cyr, close, in earnest
  quote: (s, f) => ({ light: "office", dof: 0.8, focus: head(CO), key: KEYL, closeup: true, people: [P("cyr", CO, "smile", 0)], cam: close(s, f, CO, -1), subjects: [["Cyr", head(CO), 0.25]] }),
  // And the red, white and blue buses? He called them "just camouflage.": at first light the yellow bus reads, the red, white and blue one beside it fades into the dark
  camo: (s, f) => ({ light: "dawn", dof: 0, focus: Rd(14, 1.8, 16), shadowR: 40, buses: [{ k: 0, p: gR(15.6, 20), yaw: PI / 2, paint: "yellow" }, { k: 1, p: gR(12.4, 20), yaw: PI / 2, paint: "rwb" }],
    cam: kick(mv(s, f, { pos: Rd(14.4, 1.7, 3.6), look: Rd(14.0, 1.9, 16), fov: 46, roll: -0.04 }, { pos: Rd(14.1, 1.7, 4.8), look: Rd(14.0, 1.9, 16), fov: 46, roll: 0.03 }), f, W(9, "camouflage"), 0.8),
    subjects: [["the yellow bus", Rd(15.6, 2.0, 15.9), 0.3], ["the other bus", Rd(12.4, 2.0, 15.9), 0.3]] }),
  // But here's the twist.: today: a yellow bus at the stop, a child climbing aboard
  twist: (s, f) => { const DX = SB - 1.56, n1 = gR(DX + 0.3, DOOR_Z - 0.42);
    return { light: "today", dof: 0.4, focus: add(n1, 0, 1, 0), modern: [{ k: STOPBUS, p: gR(SB, RZ), yaw: PI }],
      people: [P("now1", n1, "smile", -1, { hw: [Rd(DX, 1.0, DOOR_Z - 0.03)] }), P("now2", gR(DX + 1.2, DOOR_Z - 0.9), "smile", -1)],
      cam: kick(mv(s, f, { pos: Rd(DX + 3.2, 2.1, -2.5), look: Rd(DX + 0.4, 1.15, DOOR_Z), fov: 46, roll: -0.04 }, { pos: Rd(DX + 2.6, 2.0, -2.0), look: Rd(DX + 0.4, 1.15, DOOR_Z), fov: 46, roll: 0.03 }), f, W(10, "twist"), 0.9),
      subjects: [["the bus", Rd(SB, 2.2, DOOR_Z), 0.3], ["the child", head(n1, 1.0), 0.2]] }; },
  // No federal law says a school bus has to be yellow.: the board: the federal rule, REQUIRED struck through
  law: (s, f) => ({ light: "board", dof: 0, focus: BOARD, page: "law", key: KEYL, cam: kick(boardCam(s, f), f, W(10, "law"), 0.9), subjects: [["the rule", BOARD, 0.3]] }),
  // Washington only recommends it.: in on the green RECOMMENDED stamp
  recommends: (s, f) => { const st = add(BOARD, 0, -0.43, 0);
    return { light: "board", dof: 0, focus: st, page: "law", key: KEYL, cam: kick(mv(s, f, { pos: add(st, 0.25, 0.05, -4.3), look: st, fov: 46, roll: 0.04 }, { pos: add(st, 0, 0.02, -3.9), look: st, fov: 46, roll: -0.02 }), f, W(10, "recommends"), 0.9),
      subjects: [["the stamp", st, 0.1]] }; },
  // And yet, almost 90 years later...: today's bus on the same road
  today: (s, f) => { const tt = t(f - s.a), bx = -20 + 6 * tt;
    return { light: "today", dof: 0, focus: Rd(bx + 1.5, 1.8, RZ), shadowR: 50, modern: [{ k: STOPBUS, p: gR(bx, RZ), yaw: 0 }],
      cam: { pos: Rd(bx + 7.5, 1.4, -1.4), look: Rd(bx + 0.4, 2.0, RZ), fov: 46, roll: -0.03 + 0.05 * smooth(tt / 1.8) },
      subjects: [["the bus", Rd(bx + 2.35, 2.8, RZ), 0.3]] }; },
  // ...about half a million buses still wear the color...: the depot: rows of yellow buses, the camera rising over them
  depot: (s, f) => { const u = smooth((f - s.a) / (s.b - s.a)), m: VehSt[] = [];
    for (let r = 0; r < DEPOT.rows; r++) for (let c = 0; c < DEPOT.cols; c++) m.push(depotBus(r, c));
    return { light: "today", dof: 0, focus: Rd(DEPOT.x, 1.5, DEPOT.z + 10), shadowR: 70, modern: m,
      cam: { pos: Rd(DEPOT.x + 3 - 2 * u, 3.2 + 6 * u, DEPOT.z - 14 - 2 * u), look: Rd(DEPOT.x, 1.2, DEPOT.z + 10), fov: 50, roll: 0.04 - 0.07 * u },
      subjects: [["the buses", Rd(DEPOT.x, 2.6, DEPOT.z + 6), 12]] }; },
  // ...picked in that one room.: the conference room, everyone round the table, pleased with it
  room: (s, f) => { const bz = TABLE.z + TABLE.hz + 0.3, c = Rm(0.2, 0, bz);
    return { light: "college", dof: 0.2, focus: head(c), key: KEYL,
      people: [P("off2", Rm(-0.85, 0, bz), "smile", 1), P("cyr", c, "smile", 0), P("off1", Rm(1.05, 0, bz), "smile", -1), P("off3", Rm(1.5, 0, 1.15), "smile", -1)],
      cam: mv(s, f, { pos: Rm(0.6, 1.8, -4.4), look: Rm(0.5, 1.25, 2.2), fov: 54, roll: -0.04 }, { pos: Rm(0.5, 1.75, -3.8), look: Rm(0.5, 1.25, 2.2), fov: 54, roll: 0.03 }),
      subjects: [["Cyr", head(c), 0.25]] }; },
  // And Cyr himself? He always said it looked more orange.: Cyr holds up the strip and smiles at it
  orange: (s, f) => { const { hand, card } = holdUp(CO, "strip", f, s.a);
    return { light: "office", dof: 0.7, focus: head(CO), key: KEYL, cards: [card], people: [P("cyr", CO, "smile", 1, { hw: [hand] })],
      cam: kick(mv(s, f, { pos: add(CO, 0.1, 1.5, -3.3), look: add(CO, -0.15, 1.38, 0), fov: 44, roll: 0.04 }, { pos: add(CO, -0.05, 1.48, -2.7), look: add(CO, -0.15, 1.38, 0), fov: 44, roll: -0.03 }), f, W(12, "orange"), 0.8),
      subjects: [["Cyr", head(CO), 0.25], ["the strip", card.p, 0.1]] }; },
  // loop: back to the opening frame. The subscribe card plays here: Cyr right of centre, seen from low down, so the
  // mascot's spot on the left is open sky; the bus behind him on the right
  end: (s, f) => { const st = hookSt(0), c0 = st.cam, hold: Cam = { pos: add(CY, 1.25, 0.7, -4.3), look: add(CY, 0.5, 1.7, 0), fov: 46, roll: 0 }, back = f >= s.b - 10;
    return { ...st, subjects: [["Cyr", head(CY), 0.25]], cam: !back ? move({ ...hold, pos: add(hold.pos, 0.3, 0.05, -0.4) }, hold, f, s.a, s.a + 20, smooth, 0) : move(hold, c0, f, s.b - 10, s.b - 3, smooth, 0) }; },
};

/** every shot is hand-held: a slow sway on top of its move (not the loop frames) */
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, loop = s.g === "hook" ? clamp01(f / 20) : s.g === "end" ? clamp01((TOTAL - 3 - f) / 20) : 1, sw = 0.0032 * Math.min(d, 60) * loop;
  return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
/** a sideways blur on the cuts that whip */
const WHIP = new Set(["strips", "thirties", "truck", "wagon", "cyr", "sod", "arrive", "argue", "shades", "dawn", "quote", "twist", "today", "depot", "orange"]);
export const whipAt = (s: ShotDef, f: number) => (WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0);

// ---------------- name tags and stamps (Shorts: nothing important above y = 19 %) ----------------
export type Item = { key: string; kind: "stamp" | "pill" | "call"; text: string; sub?: string; f0: number; f1: number; y: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const DARK = "#2f2a3a", RED = "#e0332e", GREEN = "#2f9a57", YEL = "#f2a61c";
export const ITEMS = (): Item[] => ([
  { key: "tc", kind: "pill", text: "TEACHERS COLLEGE", sub: "Columbia University", f0: W(0, "one"), f1: B("wall"), y: 21, size: 80 },
  { key: "30s", kind: "stamp", text: "1930s", f0: W(1, "1930s"), f1: B("thirties"), y: 21, rot: -3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "kansas", kind: "pill", text: "KANSAS", sub: "one school district", f0: W(2, "kansas"), f1: B("wagon"), y: 21, size: 90 },
  { key: "patriotic", kind: "stamp", text: "PATRIOTIC", f0: W(3, "patriotic"), f1: B("rwb"), y: 21, rot: -3, bg: RED, fg: "#ffffff", size: 130 },
  { key: "cyr", kind: "pill", text: "FRANK W. CYR", sub: "Teachers College, Columbia", f0: W(4, "frank"), f1: B("cyr"), y: 21, size: 84 },
  { key: "neb", kind: "pill", text: "NEBRASKA", sub: "born 1900", f0: W(4, "born"), f1: B("sod"), y: 21, size: 90 },
  { key: "5000", kind: "stamp", text: "$5,000", f0: W(4, "$5,000"), f1: B("grant"), y: 21, rot: -3, bg: GREEN, fg: "#ffffff", size: 150 },
  { key: "1939", kind: "stamp", text: "APRIL 1939", f0: W(5, "april"), f1: B("arrive"), y: 21, rot: -3, bg: DARK, fg: "#ffffff", size: 130 },
  { key: "week", kind: "stamp", text: "1 WEEK", f0: W(6, "week"), f1: B("argue"), y: 21, rot: 3, bg: DARK, fg: "#ffffff", size: 140 },
  { key: "50", kind: "stamp", text: "50 SHADES", f0: W(7, "50"), f1: B("shades"), y: 21, rot: -3, bg: YEL, fg: "#1c1a20", size: 130 },
  { key: "safety", kind: "stamp", text: "SAFETY", f0: A(8) + 2, f1: B("safety"), y: 21, rot: 3, bg: RED, fg: "#ffffff", size: 140 },
  { key: "years", kind: "stamp", text: "1939 → 2026", f0: W(11, "90"), f1: B("today"), y: 21, rot: -3, bg: DARK, fg: "#ffffff", size: 120 },
  { key: "480k", kind: "stamp", text: "480,000 BUSES", f0: W(11, "half"), f1: B("depot"), y: 21, rot: 3, bg: YEL, fg: "#1c1a20", size: 110 },
] as Item[]).filter((i) => i.f1 > i.f0)
  // every label fits the 1080 px frame with a margin, at its largest pop-in size
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
/** caption words that a label says at the same moment in the same place are left out of the captions: [first frame, end frame) of the words' onsets.
 *  Rule (Daniel, Dec 4): the same words never appear twice on screen. A gold callout that only repeats the caption is not made at all. */
export const CAPTION_MUTE: [number, number][] = [];
void DESK; void ROOM;
