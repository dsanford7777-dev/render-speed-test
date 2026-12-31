// "Why School Buses Are Yellow" (Paradox Town long-form, 1920 x 1080): every shot's camera, cast and props, frame by
// frame, on the School Buses Short's world (copied here and extended). Cuts come from the narration (timeline.ts), so
// re-timing the voice re-times the shots. Cameras are written for 16:9 (vertical field of view, about 28-40 degrees). Sets are in place.ts; in each,
// cameras sit on the -z side looking toward +z (world +x is screen LEFT).
// Buses (vehicles.ts): local +x is the nose, the door is on the local +z side, the "SCHOOL BUS" side board on local -z.
// yaw 0: nose toward screen left, the board toward the camera; yaw PI: nose toward screen right, the door toward the
// camera; yaw PI/2: nose toward the camera.
import { Expr } from "../bridge/toon";
import type { Gait } from "../hayes/horse";
import { V3, FPS, Rd, Rm, roadY, ROAD, SOD, DEPOT, DESK, MAP, ROOM, TABLE, SCHOOL, stripAt, PICK, STRIPS, CABIN, VX } from "./place";
import type { PageKind } from "./dpaint";
import type { Paint } from "./vehicles";
import { SEG_TIMES, VOICE_END, TOTAL, wordAt } from "./timeline";
import { SHAKE, kickWave } from "../shared/shake";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
const A = (seg: number) => (seg === 0 ? 0 : Math.round(SEG_TIMES[seg][0] * FPS) - 2);
const W = (seg: number, w: string) => wordAt(seg, w);
/** a cut just before a word is said */
const C = (seg: number, w: string) => W(seg, w) - 2;
const CUTS: [string, number][] = [
  // cold open: the wall, the room, the twist, the question
  ["wall0", 0], ["lemon", C(0, "lemon")], ["redend", C(0, "deep")],
  ["seated", A(1)], ["builders", C(1, "bus")], ["pickwall", C(1, "one")], ["firstbus", C(1, "school")],
  ["picked", A(2)], ["strange", C(2, "strange")], ["nolaw0", C(2, "federal")],
  ["depot0", A(3)], ["sub1", A(4)],
  // 1 Before the yellow
  ["hack", A(5)], ["farwalk", A(6)], ["horsewagon", C(6, "rode")],
  ["mass", A(7)], ["mass2", C(7, "first")],
  ["wayne", A(8)], ["schoolcar", C(8, "horse-drawn")], ["benches", C(8, "wooden")],
  ["engines", A(9)], ["hackbody", C(9, "builders")], ["all48", C(9, "1919")],
  ["luce", A(10)], ["luceclose", C(10, "steel")], ["oldbus", C(10, "ford")], ["bluebird", C(10, "company")],
  ["steel", A(11)], ["nocolor", A(12)],
  ["wyoming", A(13)], ["purple", C(13, "one")], ["remember", C(13, "remember")], ["rwb", C(13, "5")],
  ["sizes", A(14)], ["doorclose", C(14, "door")], ["colors", C(14, "color")], ["slow", C(14, "earliest")],
  // 2 The man from the sod house
  ["prairie", A(15)], ["cyr", A(16)], ["sod", C(16, "sod")],
  ["chappell", A(17)], ["professor", C(17, "professor")],
  ["survey", A(18)],
  ["truck", A(19)], ["colors2", C(19, "buses")], ["wagon", C(19, "kansas")],
  ["problem", A(20)], ["expensive", C(20, "expensive")], ["door24", C(20, "one")], ["door30", C(20, "another")], ["massprod", C(20, "would")], ["worry", C(20, "safety")],
  ["simple", A(21)], ["oneroom", C(21, "get")], ["dean", C(21, "when")], ["laugh", C(21, "laughed")], ["bulbs", C(21, "once")],
  // 3 Seven days in New York
  ["grant", A(22)], ["invites", C(22, "sent")],
  ["arrive", A(23)], ["states", C(23, "48")], ["makers", C(23, "so")],
  ["dodge", A(24)], ["days", C(24, "7")],
  ["howlong", A(25)], ["ceiling", C(25, "high")], ["aisle", C(25, "wide")], ["doorq", C(25, "where")],
  ["question", A(26)], ["safetyq", C(26, "will")],
  ["nobody", A(27)], ["agree", A(28)], ["std44", C(28, "44")],
  ["ruler", A(29)], ["thecolor", C(29, "color")],
  // 4 Fifty shades
  ["strips", A(30)], ["shades", C(30, "50")], ["range", C(30, "from")],
  ["pretty", A(31)], ["dawn", C(31, "dim")], ["dusk", C(31, "late")],
  ["winner", A(32)], ["letters", C(32, "black")],
  ["quote", A(33)], ["rwb2", A(34)], ["camo", C(34, "camouflage")],
  ["three", A(35)], ["chrome", A(36)], ["glossy", C(36, "today")],
  // 5 State by state
  ["overnight", A(37)], ["notclose", C(37, "not")],
  ["nolaw", A(38)], ["eachstate", C(38, "each")], ["utah", C(38, "utah")], ["utah2", C(38, "it")], ["spread", C(38, "after")],
  ["industry", A(39)],
  ["minn", A(40)], ["orangebus", C(40, "golden")], ["lastswitch", C(40, "last")],
  // 6 Everything else changed
  ["stuck", A(41)], ["changing", C(41, "almost")],
  ["y1974", A(42)], ["seats", C(42, "1977")], ["eggs", C(42, "eggs")],
  ["flash", A(43)], ["stoparm", C(43, "stop")], ["y1992", C(43, "1992")],
  ["cross", A(44)], ["crosskids", C(44, "so")],
  // END The twist
  ["twist", A(45)], ["nofed", A(46)], ["recommends", A(47)], ["staterules", C(47, "states")],
  ["depot", A(48)], ["kids26", C(48, "26")], ["onewall", C(48, "picked")], ["oneroom2", C(48, "room")],
  ["lunch", A(49)], ["lunch2", C(49, "lunch")],
  ["stamford", A(50)], ["catskill", C(50, "catskill")], ["purple2", C(50, "same")],
  ["died", A(51)], ["orange", A(52)], ["orangeclose", C(52, "orange")],
  ["sub2", A(53)], ["see", A(54)], ["yellowq", C(54, "yellow")], ["orangeq", C(54, "orange")],
  // the end card (2D, BusesLong.tsx draws it over this): a shot of its own so the music runs under it
  ["endcard", VOICE_END],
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
export type CardKind = "paper" | "form" | "strip" | "bill" | "tape" | "sw0" | "sw1" | "sw2" | "pgEach" | "pgStds" | "pgLaw" | "pgChrome" | "pgMinn" | "pg1974" | "rules";
/** w: stretches the card sideways only (the measuring tape's length in metres) */
export type Card = { kind: CardKind; p: V3; spin: number; s: number; flat?: boolean; w?: number };
/** a 1930s bus (k: which of the four), its paint; today's buses (k: which of the depot's, the last one is the stop's) */
export type BusSt = { k: number; p: V3; yaw: number; paint: Paint; door?: boolean };
/** today's buses: paint (default yellow), the red lamps flashing, the stop arm and the crossing arm swung out (0..1) */
export type VehSt = { k: number; p: V3; yaw: number; paint?: Paint; flash?: boolean; arm?: number; cross?: number };
export type St3 = {
  light: "road" | "dawn" | "today" | "college" | "office" | "strips" | "board";
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number;
  people?: Person3[]; subjects?: [string, V3, number][];
  cards?: Card[]; puffs?: Puff[]; horses?: HorseSt[];
  buses?: BusSt[]; modern?: VehSt[]; truck?: { p: V3; yaw: number; body?: "stake" | "covered" | "hack" }; wagon?: { p: V3; yaw: number; body?: "box" | "hack" };
  /** the inside of a bus with its tall seats, at this point */
  cabin?: V3;
  /** the inside of the 1892 horse-drawn school car (two plank benches), at this point */
  hackcab?: V3;
  /** the BLUE BIRD lot sign on its two posts: the foot of its middle, and its turn (0: the face toward -z, the camera) */
  sign?: V3; signYaw?: number;
  /** the black frame round the picked strip; the board's page */
  ring?: boolean; page?: PageKind;
  /** an electric bulb held up: where its base's foot is, and its size */
  bulb?: { p: V3; s: number };
  /** the lamp lamp-lit shadows fall from */
  key?: V3;
  /** Stamford, N.Y.: the village on the road (Cyr's house, a second house, the church) and the wooded hills behind it */
  village?: boolean;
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
  const e = f - f0, s = kickWave(e, k), d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]);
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
/** the bus beside which Cyr stands (the subscribe asks): Cyr by its nose, on the camera side */
const HB = -1.5, CY: V3 = gR(4.0, 3.9);
/** the subscribe asks' bus: parked on the verge behind Cyr, nose on to the camera, so its roof board faces the lens whole
 *  (left of the card) and the side lettering is turned away */
/** where Cyr stands in Stamford (both shots): on the near verge across the road from his house */
const CYV: V3 = gR(VX - 2, -6);
const SUBBUS: BusSt = { k: 0, p: gR(0.3, 12.5), yaw: PI / 2 - 0.45, paint: "yellow" };
/** the 1930s school stop in front of the schoolhouse (the bus stands on the road, nose to screen right, door to camera) */
const SB = -12, DOOR_X = SB - 1.66, DOOR_Z = RZ - 1.2;
// the room: Cyr's office (the desk), the conference table, the strips, the board
const CO: V3 = Rm(-0.55, 0, 1.9);
const BOARD: V3 = Rm(MAP.x, MAP.y, ROOM.z1 - 0.13);
/** a point on the board, from its page's pixels (1300 x 880; the page reads left to right on screen) */
const bpx = (px: number, py: number): V3 => Rm(MAP.x + (0.5 - px / 1300) * MAP.w, MAP.y + (0.5 - py / 880) * MAP.h, ROOM.z1 - 0.13);
/** a board shot. The board is always whole in the frame and ends above the captions (a wall board is whole or out):
 *  the camera aims a little below the board's middle from 4.6-5.4 m and pushes in 10 %. `at` (the item the line names)
 *  pulls the aim a little toward it; d picks the setup: d >= 2.6 nearly square on, drifting sideways by sx; a smaller d
 *  (a "look closer" beat) comes from higher and further to the side, so two board shots in a row never look the same. */
const bshot = (page: PageKind, at: V3, d: number, sx: number, fov = 32, kickAt = -1) => (s: ShotDef, f: number): St3 => {
  void fov; const near = d < 2.6, D = near ? 4.7 : 5.3, sg = Math.sign(sx || 1), side = near ? 1.9 * sg : 2.2 * sx, up = near ? 0.75 : 0.05;
  const look = add(BOARD, 0.25 * (at[0] - BOARD[0]), -0.24, 0), mid = add(look, 0, 0.0, 0);
  const c = mv(s, f, { pos: add(mid, side, up, -D), look, fov: 34, roll: 0.02 * sg }, { pos: add(mid, 0.55 * side, up * 0.9, -0.9 * D), look, fov: 34, roll: -0.015 * sg });
  return { light: "board", dof: 0, focus: BOARD, page, key: KEYL, cam: kickAt >= 0 ? kick(c, f, kickAt, 0.8) : c, subjects: [["the board", at, 0.3]] };
};
/** a snap in on one standing person */
const close = (s: ShotDef, f: number, p: V3, side = 1, kickAt = -1, fov = 30): Cam => { const c = snap(add(p, 0.55 * side, 1.42, -3.4), add(p, 0, 1.3, 0), f, s.a, { fov, roll: 0.04 * side }, 1.5, 6); return kickAt >= 0 ? kick(c, f, kickAt, 0.8) : c; };
/** a strip's middle in the room */
const SP = (k: number): V3 => { const [x, y, z] = stripAt(k); return Rm(x, y, z); };
const KEYL: V3 = Rm(-1.0, 2.4, 1.0);
/** Cyr holds a card up in one hand (a front-view figure can't reach forward onto a desk) */
const holdUp = (p: V3, kind: CardKind, f: number, s0: number): { hand: V3; card: Card } => { const up = smooth((f - s0) / 10), hand = add(p, -0.42, 1.08 + 0.28 * up, -0.2);
  return { hand, card: { kind, p: add(hand, 0, kind === "strip" ? 0.2 : 0.14, -0.03), spin: 0.05, s: 1 } }; };
/** the depot's buses: rows of seven, noses toward the camera */
const depotBus = (r: number, c: number): VehSt => ({ k: r * DEPOT.cols + c, p: gR(DEPOT.x + (c - (DEPOT.cols - 1) / 2) * DEPOT.dx, DEPOT.z + r * DEPOT.dz - 0.9), yaw: PI / 2 });
const DEPOT_ALL = (): VehSt[] => { const m: VehSt[] = []; for (let r = 0; r < DEPOT.rows; r++) for (let c = 0; c < DEPOT.cols; c++) m.push(depotBus(r, c)); return m; };
const STOPBUS = DEPOT.rows * DEPOT.cols;
/** the conference table: who sits behind it (chairs at x = -1.4, -0.6, 0.2, 1.0, 1.8) */
const CHAIR_Z = TABLE.z + TABLE.hz + 0.7, SEAT_Y = 0.96;
const sitAt = (who: string, cx: number, expr: Expr, look = 0, extra: Partial<Person3> = {}): Person3 => P(who, Rm(cx, SEAT_Y, CHAIR_Z), expr, look, { mode: "sit", seated: true, air: true, ...extra });
const TABLE_CAST = (expr: Expr = "smile"): Person3[] => [sitAt("off2", -1.4, expr, 1), sitAt("off4", -0.6, expr, 1), sitAt("off1", 1.0, expr, -1), sitAt("off5", 1.8, expr, -1)];
/** a modern bus parked across a side lot, nose out toward the road (the crossing and the lamps) */
const LOT: V3 = gR(-60, RZ + 4);
const lotBus = (extra: Partial<VehSt> = {}): VehSt => ({ k: STOPBUS, p: LOT, yaw: PI / 2, ...extra });
/** flashing on, off, every 8 frames */
const blinkOn = (f: number) => Math.floor(f / 8) % 2 === 0;
/** a frame's swing-out, 0..1 over n frames starting at f0 */
const swing = (f: number, f0: number, n = 16) => smooth((f - f0) / n);
/** a child seated on the school car's bench: the figure's feet point (the seats shot uses 0.84 over a 0.30 seat) */
const BENCH_Y = 1.0;
/** exhaust from an engine at p */
const exhaust = (p: V3, tt: number, n = 5): Puff[] => Array.from({ length: n }, (_, i) => { const u = (tt * 1.6 + i / n) % 1; return { p: add(p, 0.8 * u, 0.3 + 0.9 * u, 0.2 * Math.sin(i * 2.1)), s: 0.25 + 0.9 * u, c: [0.7, 0.7, 0.72] as [number, number, number], a: 0.45 * (1 - u) }; });
/** a standing person (facing the camera, -z) holds a board page in front of him in both hands: the page centred at 0.91 m
 *  (its top under the chin), a hand gripping each side edge just outside it (the page is drawn over anything behind it) */
const holdPg = (p: V3, kind: CardKind, s = 1.2): { card: Card; hands: V3[] } => { const c = add(p, 0, 0.91, -0.26), hx = 0.31 * s + 0.03;
  return { card: { kind, p: c, spin: 0, s }, hands: [add(c, hx, -0.1, -0.02), add(c, -hx, -0.1, -0.02)] }; };

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // ================= cold open =================
  // In April, 1939, 50 strips of paint hung on one wall in New York.: the whole wall, empty, the camera pushing in
  wall0: (s, f) => ({ light: "strips", dof: 0, focus: Rm(0, 1.6, 3.9), key: KEYL,
    cam: kick(mv(s, f, { pos: Rm(0.5, 1.62, 0.0), look: Rm(0.1, 1.5, 3.9), fov: 34, roll: -0.03 }, { pos: Rm(0.2, 1.6, 0.9), look: Rm(0.05, 1.5, 3.9), fov: 34, roll: 0.02 }), f, W(0, "50"), 0.7),
    subjects: [["the wall", SP(12), 0.1]] }),
  // Lemon yellow at one end.: along the top row at the lemon end (screen left)
  // (Cyr at that end, his hand on the lemon strip, so the cold open is not three empty shots)
  lemon: (s, f) => { const c = Rm(2.52, 0, 3.55), hand = add(SP(0), 0.02, -0.25, -0.03);
    return { light: "strips", dof: 0.3, focus: SP(1), key: KEYL, people: [P("cyr", c, "smile", 0, { hw: [hand] })],
      cam: mv(s, f, { pos: Rm(1.45, 1.65, 0.5), look: Rm(1.95, 1.58, 3.9), fov: 30, roll: 0.04 }, { pos: Rm(1.6, 1.65, 0.9), look: Rm(1.95, 1.58, 3.9), fov: 30, roll: -0.02 }),
      subjects: [["the lemon strips", SP(1), 0.05], ["Cyr", head(c), 0.25]] }; },
  // Deep orange-red at the other.: the red end (screen right)
  redend: (s, f) => ({ light: "strips", dof: 0.3, focus: SP(48), key: KEYL,
    cam: mv(s, f, { pos: Rm(-1.3, 1.45, 2.1), look: Rm(-1.7, 1.45, 3.96), fov: 30, roll: -0.04 }, { pos: Rm(-1.75, 1.4, 2.35), look: Rm(-2.15, 1.42, 3.96), fov: 30, roll: 0.02 }), subjects: [["the red strips", SP(48), 0.05]] }),
  // In front of them sat officials from every state...: the conference room, men seated behind the long table
  seated: (s, f) => ({ light: "college", dof: 0.2, focus: Rm(0.2, 1.4, CHAIR_Z), key: KEYL, people: TABLE_CAST("smile"),
    cam: mv(s, f, { pos: Rm(0.9, 1.55, -2.6), look: Rm(0.2, 1.15, 3.0), fov: 34, roll: 0.03 }, { pos: Rm(0.5, 1.5, -1.7), look: Rm(0.2, 1.15, 3.0), fov: 34, roll: -0.02 }),
    subjects: [["the officials", Rm(0.2, 1.5, CHAIR_Z), 0.3]] }),
  // ...bus builders and paint experts.: in on the two at the right end of the table, from the side
  builders: (s, f) => ({ light: "college", dof: 0.5, focus: Rm(-1.0, 1.45, CHAIR_Z), key: KEYL, people: TABLE_CAST("smile"),
    cam: mv(s, f, { pos: Rm(-3.6, 1.5, -0.4), look: Rm(-0.4, 1.2, CHAIR_Z), fov: 34, roll: -0.03 }, { pos: Rm(-3.3, 1.48, 0.0), look: Rm(-0.4, 1.2, CHAIR_Z), fov: 34, roll: 0.02 }),
    subjects: [["the officials", Rm(-1.0, 1.55, CHAIR_Z), 0.3]] }),
  // One of their jobs was to pick the color...: Cyr at the strip wall, his hand on a strip
  pickwall: (s, f) => { const x = stripAt(PICK)[0], c = Rm(x + 0.45, 0, 3.5), hand = add(SP(PICK), 0.1, -0.25, -0.03);
    return { light: "strips", dof: 0.3, focus: head(c), key: KEYL, people: [P("cyr", c, "smile", -1, { hw: [hand] })],
      cam: mv(s, f, { pos: Rm(x + 1.6, 1.6, 0.2), look: Rm(x + 0.25, 1.5, 3.9), fov: 32, roll: 0.03 }, { pos: Rm(x + 1.3, 1.62, 0.6), look: Rm(x + 0.25, 1.5, 3.9), fov: 32, roll: -0.02 }),
      subjects: [["Cyr", head(c), 0.25], ["the strip", SP(PICK), 0.05]] }; },
  // ...of every school bus in America.: a yellow 1930s bus coming down the road, low
  firstbus: (s, f) => { const tt = t(f - s.a), bx = -8 + 4.5 * tt;
    return { light: "road", dof: 0, focus: Rd(bx + 2, 1.9, RZ), shadowR: 50, buses: [bus(0, bx, "yellow")],
      cam: { pos: Rd(bx + 13, 1.0, 0.8), look: Rd(bx + 1.5, 1.9, RZ), fov: 30, roll: 0.03 - 0.04 * smooth(tt / 2) }, subjects: [["the bus", Rd(bx + 2.45, 2.2, RZ - 1.2), 0.3]] }; },
  // You know which one they picked.: the black frame goes round the picked strip
  picked: (s, f) => { const x = stripAt(PICK)[0], c = Rm(x - 0.5, 0, 3.55), hand = add(SP(PICK), -0.11, -0.28, -0.03);
    return { light: "strips", dof: 0.3, focus: SP(PICK), key: KEYL, ring: f >= s.a + 8, people: [P("off2", c, "smile", 1, { hw: [hand] })],
      cam: kick(mv(s, f, { pos: Rm(x + 0.7, 1.75, 0.5), look: Rm(x - 0.2, 1.62, 3.9), fov: 30, roll: -0.03 }, { pos: Rm(x + 0.55, 1.75, 0.95), look: Rm(x - 0.2, 1.62, 3.9), fov: 30, roll: 0.02 }), f, s.a + 8, 0.9),
      subjects: [["the picked strip", SP(PICK), 0.05], ["the official", head(c), 0.25]] }; },
  // But here's the strange part. Almost 90 years later...: today's bus on the same road
  // (today's bus at the school stop, two of today's children climbing aboard)
  strange: (s, f) => { const DX = SB - 1.56, n1 = gR(DX + 0.25, DOOR_Z - 0.42);
    return { light: "today", dof: 0.2, focus: add(n1, 0, 1, 0), shadowR: 40, modern: [{ k: STOPBUS, p: gR(SB, RZ), yaw: PI }],
      people: [P("now2", n1, "smile", 0, { hw: [Rd(DX, 1.0, DOOR_Z - 0.03)] }), P("now1", gR(DX + 1.35, DOOR_Z - 0.8), "smile", -1)],
      cam: mv(s, f, { pos: Rd(DX - 1.4, 1.35, -2.6), look: Rd(DX + 0.2, 1.1, DOOR_Z + 0.4), fov: 30, roll: -0.03 }, { pos: Rd(DX - 1.0, 1.4, -1.7), look: Rd(DX + 0.2, 1.05, DOOR_Z + 0.4), fov: 30, roll: 0.02 }),
      subjects: [["the bus", Rd(SB, 2.2, DOOR_Z), 0.3], ["the children", head(n1, 1.0), 0.2]] }; },
  // ...no federal law that says a school bus has to be yellow.: the board: REQUIRED struck through
  // (a state official of today holding the rule, beside today's bus)
  nolaw0: (s, f) => { const m = add(LOT, 2.2, 0, -6.4), hand = add(m, -0.62, 1.08, -0.2), card: Card = { kind: "pgLaw", p: add(hand, -0.14, 0.27, -0.03), spin: -0.03, s: 1.45 };
    return { light: "today", dof: 0.3, focus: head(m), shadowR: 40, modern: [lotBus()], cards: [card], people: [P("insp", m, "smile", 0, { hw: [hand] })],
      cam: mv(s, f, { pos: add(m, -0.1, 1.55, -4.3), look: add(m, -0.5, 1.3, 0), fov: 30, roll: 0.03 }, { pos: add(m, -0.3, 1.55, -3.7), look: add(m, -0.5, 1.3, 0), fov: 30, roll: -0.02 }),
      subjects: [["the official", head(m), 0.25], ["the rule", card.p, 0.3]] }; },
  // So how did one color end up on about half a million buses?: the depot, the camera rising over the rows
  depot0: (s, f) => { const u = smooth((f - s.a) / (s.b - s.a));
    return { light: "today", dof: 0, focus: Rd(DEPOT.x, 1.5, DEPOT.z + 10), shadowR: 70, modern: DEPOT_ALL(),
      cam: { pos: Rd(DEPOT.x + 4 - 3 * u, 3.0 + 7 * u, DEPOT.z - 15 - 2 * u), look: Rd(DEPOT.x, 1.2, DEPOT.z + 10), fov: 36, roll: 0.04 - 0.07 * u }, subjects: [["the buses", Rd(DEPOT.x, 2.6, DEPOT.z + 6), 12]] }; },
  // If you like weird history, subscribe.: Cyr by the yellow bus, right of the middle (the mascot plays on the left)
  sub1: (s, f) => ({ light: "road", dof: 0.3, focus: head(CY), shadowR: 40, buses: [SUBBUS], people: [P("cyr", CY, "smile", 1)],
    cam: mv(s, f, { pos: add(CY, 1.6, 1.5, -5.9), look: add(CY, -1.9, 1.5, 2), fov: 32, roll: 0.02 }, { pos: add(CY, 1.2, 1.5, -5.3), look: add(CY, -1.9, 1.5, 2), fov: 32, roll: -0.01 }),
    subjects: [["Cyr", head(CY), 0.25]] }),

  // ================= 1 Before the yellow =================
  // Before there were school buses, there were kid hacks.: a kid hack (a closed wagon body) behind a team, coming down the road
  hack: (s, f) => { const tt = t(f - s.a), v = 1.3, wx = -6 + v * tt, z = RZ + 0.3;
    const hz = (k: number): HorseSt => ({ k, p: gR(wx + 3.7, z + (k ? 0.55 : -0.55)), yaw: 0, gait: "walk", phase: (wx + 3.7) / STRIDE.walk + k * 0.5 });
    return { light: "road", dof: 0.2, focus: Rd(wx + 1.5, 1.7, z), wagon: { p: gR(wx, z), yaw: 0, body: "hack" }, horses: [hz(0), hz(1)], people: [walkOn("farmer", -6 + 5.3, z - 1.3, v, tt, "smile")],
      cam: kick({ pos: Rd(wx + 10.5, 1.5, -2.2), look: Rd(wx + 1.8, 1.6, z), fov: 32, roll: 0.03 - 0.05 * smooth(tt / 2.5) }, f, W(5, "kid"), 0.7),
      subjects: [["the hack", Rd(wx, 1.8, z - 0.8), 0.3], ["the team", Rd(wx + 3.7, 1.5, z - 0.55), 0.6]] }; },
  // In the late 1800s, children who lived too far from school to walk...: two children on a long empty road, the
  // schoolhouse far off
  farwalk: (s, f) => { const tt = t(f - s.a), v = -1.0;
    return { light: "road", dof: 0, focus: Rd(30, 1, RZ - 1), shadowR: 40, people: [walkOn("k3", 34, RZ - 1.1, v, tt, "smile"), walkOn("k4", 35.1, RZ - 0.9, v, tt, "smile")],
      cam: mv(s, f, { pos: Rd(37.8, 1.1, 0.6), look: Rd(26, 1.3, RZ + 2.5), fov: 30, roll: 0.02 }, { pos: Rd(36.4, 1.2, 1.2), look: Rd(24, 1.3, RZ + 2.5), fov: 30, roll: -0.02 }),
      subjects: [["the children", Rd(33.5, 0.9, RZ - 1), 0.2]] }; },
  // ...rode in wagons pulled by horses.: the farmer leads the team, children ride in the box
  horsewagon: (s, f) => { const tt = t(f - s.a), v = 1.25, wx = -7 + v * tt, z = RZ + 0.3;
    const kid = (who: string, lx: number, k: number): Person3 => P(who, Rd(wx + lx, 1.27 + 0.012 * Math.sin(tt * 7 + k), z + 0.3), "smile", k - 1, { mode: "sit", seated: true, air: true });
    const hz = (k: number): HorseSt => ({ k, p: gR(wx + 3.7, z + (k ? 0.55 : -0.55)), yaw: 0, gait: "walk", phase: (wx + 3.7) / STRIDE.walk + k * 0.5 });
    return { light: "road", dof: 0.2, focus: Rd(wx + 1.5, 1.6, z), wagon: { p: gR(wx, z), yaw: 0 }, horses: [hz(0), hz(1)],
      people: [kid("k3", -0.45, 0), kid("k4", 0.35, 1), kid("k5", 1.15, 2), walkOn("farmer", -7 + 5.3, z - 1.3, v, tt, "smile")],
      cam: { pos: Rd(wx + 7.2, 2.0, -1.6), look: Rd(wx + 1.9, 1.35, z), fov: 32, roll: 0.03 - 0.05 * smooth(tt / 2.5) },
      subjects: [["the children", Rd(wx + 0.05, 1.9, z + 0.3), 0.2], ["the team", Rd(wx + 3.7, 1.5, z - 0.55), 0.6]] }; },
  // In 1869, Massachusetts became the first state to pay...: the board: the map, Massachusetts marked
  mass: bshot("mass", bpx(650, 440), 3.4, 0.6, 32, W(7, "1869")),
  // ...first state to pay to carry children to school.: a wagonload of children pulling up toward the schoolhouse
  mass2: (s, f) => { const tt = t(f - s.a), v = 1.1, wx = -8 - v * tt, z = RZ + 0.3;
    const kid = (who: string, lx: number, k: number): Person3 => P(who, Rd(wx - lx, 1.27 + 0.012 * Math.sin(tt * 7 + k), z - 0.3), "smile", 1 - k, { mode: "sit", seated: true, air: true });
    const hz = (k: number): HorseSt => ({ k, p: gR(wx - 3.7, z + (k ? 0.55 : -0.55)), yaw: PI, gait: "walk", phase: (-wx + 3.7) / STRIDE.walk + k * 0.5 });
    return { light: "road", dof: 0.2, focus: Rd(wx - 0.5, 1.6, z), shadowR: 40, wagon: { p: gR(wx, z), yaw: PI }, horses: [hz(0), hz(1)],
      people: [kid("k1", -0.75, 0), kid("k2", 0.1, 1), kid("k5", 0.95, 2), walkOn("farmer", -8 - 5.3, z - 1.3, -v, tt, "smile")],
      cam: kick(mv(s, f, { pos: Rd(wx + 1.6, 3.3, z - 10.5), look: Rd(wx - 2.0, 1.4, z), fov: 32, roll: -0.02 }, { pos: Rd(wx + 0.6, 3.0, z - 9.6), look: Rd(wx - 2.0, 1.4, z), fov: 32, roll: 0.02 }), f, W(7, "first"), 0.7),
      subjects: [["the children", Rd(wx - 0.1, 1.9, z - 0.3), 0.2], ["the team", Rd(wx - 3.7, 1.5, z - 0.55), 0.6]] }; },
  // In 1892, an Indiana company called Wayne Works built a horse-drawn school car...: the board's drawing
  wayne: bshot("wayne", bpx(780, 440), 3.3, -0.5, 32, W(8, "1892")),
  // ...a horse-drawn school car: the kid hack from the front quarter, the team walking at the camera
  schoolcar: (s, f) => { const tt = t(f - s.a), v = 1.2, wx = -2 + v * tt, z = RZ + 0.3;
    const hz = (k: number): HorseSt => ({ k, p: gR(wx + 3.7, z + (k ? 0.55 : -0.55)), yaw: 0, gait: "walk", phase: (wx + 3.7) / STRIDE.walk + k * 0.5 });
    return { light: "road", dof: 0.2, focus: Rd(wx + 2.5, 1.6, z), wagon: { p: gR(wx, z), yaw: 0, body: "hack" }, horses: [hz(0), hz(1)], people: [walkOn("farmer", -2 + 5.3, z - 1.3, v, tt, "smile")],
      cam: mv(s, f, { pos: Rd(wx + 11, 1.2, z - 6.5), look: Rd(wx + 1.5, 1.6, z), fov: 30, roll: -0.03 }, { pos: Rd(wx + 10.5, 1.4, z - 5.8), look: Rd(wx + 1.5, 1.6, z), fov: 30, roll: 0.02 }),
      subjects: [["the hack", Rd(wx, 1.8, z - 0.8), 0.3]] }; },
  // ...with wooden benches along the sides.: inside the school car: a plank bench along each wall, children on them
  benches: (s, f) => { const C0: V3 = Rd(60, 0.7, 30), Y = BENCH_Y;
    const kid = (who: string, x: number, z: number): Person3 => P(who, add(C0, x, Y, z), "smile", x > 0 ? -1 : 1, { mode: "sit", seated: true, air: true });
    return { light: "road", dof: 0.2, focus: add(C0, 0, 1.2, 0.2), shadowR: 20, hackcab: C0,
      people: [kid("k1", 0.6, -0.95), kid("k3", 0.6, 0.85), kid("k2", -0.6, -0.45), kid("k4", -0.6, 1.25)],
      cam: mv(s, f, { pos: add(C0, 0.3, 2.4, -3.9), look: add(C0, 0, 0.7, 0.3), fov: 34, roll: 0.02 }, { pos: add(C0, 0.1, 2.25, -3.4), look: add(C0, 0, 0.7, 0.3), fov: 34, roll: -0.02 }),
      subjects: [["the benches", add(C0, 0.6, 0.46, 0), 0.5], ["the children", add(C0, 0, 1.4, 0.2), 0.6]] }; },
  // Then came engines.: a farm truck pulls away, exhaust behind it, children in the bed
  engines: (s, f) => { const tt = t(f - s.a), tx = -6 + 1.6 * tt + 0.8 * tt * tt, bob = (k: number) => 0.015 * Math.sin(tt * 9 + k * 1.7);
    const kid = (who: string, lx: number, k: number): Person3 => P(who, Rd(tx + lx, 1.44 + bob(k), RZ + 0.62), "smile", k - 1, { mode: "sit", seated: true, air: true });
    return { light: "road", dof: 0.2, focus: Rd(tx, 1.6, RZ), truck: { p: gR(tx, RZ), yaw: 0 }, people: [kid("k1", -2.25, 0), kid("k2", -1.45, 1)], puffs: exhaust(Rd(tx - 3.0, 0.5, RZ - 0.6), tt),
      cam: kick({ pos: Rd(tx - 7.5, 3.3, -0.4), look: Rd(tx - 0.8, 1.3, RZ), fov: 32, roll: 0.03 - 0.04 * smooth(tt / 2) }, f, s.a + 4, 0.8),
      subjects: [["the truck", Rd(tx + 1.2, 1.7, RZ - 0.9), 0.3]] }; },
  // Builders lifted wagon bodies onto truck frames.: a wooden hack body riding on a truck
  hackbody: (s, f) => { const tt = t(f - s.a), tx = 4 - 3.2 * tt;
    return { light: "road", dof: 0, focus: Rd(tx, 1.8, RZ), shadowR: 40, truck: { p: gR(tx, RZ), yaw: PI, body: "hack" }, puffs: exhaust(Rd(tx + 3.0, 0.5, RZ + 0.6), tt, 4),
      cam: { pos: Rd(tx - 6.5, 1.7, RZ - 7.5), look: Rd(tx + 0.3, 1.6, RZ), fov: 32, roll: -0.03 + 0.05 * smooth(tt / 2) },
      subjects: [["the truck", Rd(tx - 1.3, 1.8, RZ - 1.0), 0.3]] }; },
  // ...by 1919, all 48 states were paying to get children to school.: the map, every state marked
  all48: bshot("all48", bpx(650, 470), 3.3, 0.5, 32, W(9, "1919")),
  // In 1927, a Georgia car dealer named A. L. Luce built a bus body with a steel frame...: the board's drawing
  // In 1927, a Ford dealer named A. L. Luce...: the dealer beside a Ford truck on his lot
  luce: (s, f) => { const d = gR(5.6, RZ - 2.9);
    return { light: "road", dof: 0.3, focus: head(d), shadowR: 40, truck: { p: gR(2.2, RZ), yaw: 0 }, people: [P("off3", d, "smile", 1, { wave: 1 })],
      cam: kick(mv(s, f, { pos: Rd(8.6, 1.45, -1.6), look: Rd(3.8, 1.25, RZ - 1.6), fov: 32, roll: 0.03 }, { pos: Rd(8.0, 1.5, -1.0), look: Rd(3.8, 1.25, RZ - 1.6), fov: 32, roll: -0.02 }), f, W(10, "1927"), 0.8),
      subjects: [["the dealer", head(d), 0.25], ["the truck", Rd(2.2, 1.6, RZ - 1.0), 0.4]] }; },
  luceclose: bshot("luce", bpx(560, 330), 1.7, 0.4, 30),
  // ...on a Ford Model T truck.: a small 1920s-style bus going by (the old bus body, white), low
  oldbus: (s, f) => { const tt = t(f - s.a), bx = 8 - 4 * tt;
    return { light: "road", dof: 0, focus: Rd(bx, 1.8, RZ), shadowR: 40, buses: [bus(0, bx, "white", PI)],
      cam: { pos: Rd(bx - 8.5, 1.1, 0.4), look: Rd(bx - 1.5, 1.8, RZ), fov: 32, roll: -0.03 + 0.05 * smooth(tt / 2) }, subjects: [["the bus", Rd(bx - 1.5, 2.2, RZ - 1.2), 0.3]] }; },
  // His company became Blue Bird.: Luce beside a BLUE BIRD lot sign, the finished cream bus behind (the #24 luce setup
  // mirrored: the camera on the other side, looking the other way)
  bluebird: (s, f) => { const d = gR(-0.3, 3.2);
    return { light: "road", dof: 0.3, focus: head(d), shadowR: 40, sign: gR(3.4, 9.6), buses: [bus(0, 8.3, "white", 0, 12.5)], people: [P("off3", d, "smile", -1, { wave: 1 })],
      cam: kick(mv(s, f, { pos: Rd(-1.2, 1.6, -3.0), look: Rd(2.8, 1.9, 8), fov: 32, roll: -0.03 }, { pos: Rd(-0.7, 1.62, -2.4), look: Rd(2.8, 1.9, 8), fov: 32, roll: 0.02 }), f, W(10, "blue"), 0.8),
      subjects: [["Luce", head(d), 0.25], ["the sign", Rd(3.4, 3.05, 9.6), 1.4]] }; },
  // Around 1930, builders like Wayne began making buses all of steel.: round a parked bus, close on its steel side
  steel: (s, f) => { const b = gR(-2.3, RZ - 1.6);
    return { light: "road", dof: 0.2, focus: head(b), shadowR: 30, buses: [bus(0, -1.5, "green")], people: [P("builder", b, "smile", 0, { hw: [Rd(-2.85, 1.2, RZ - 1.24)] })],
      cam: orbit(s, f, Rd(-1.0, 1.6, RZ), [-34, -12], [7.4, 6.8], [0.2, 0.4], 32, [0.04, -0.03]), subjects: [["the bus", Rd(-0.5, 2.0, RZ - 1.2), 0.3], ["the builder", head(b), 0.25]] }; },
  // But every district bought whatever it liked.: four buses nose to camera, four colours
  nocolor: (s, f) => { const P4: Paint[] = ["purple", "green", "red", "white"], b = P4.map((p, k) => ({ k, p: gR(12 + k * 2.9, 20), yaw: PI / 2, paint: p }));
    return { light: "road", dof: 0, focus: Rd(16, 1.8, 16), shadowR: 40, buses: b,
      cam: kick(mv(s, f, { pos: Rd(20.5, 1.3, 5.0), look: Rd(16.3, 1.6, 16.5), fov: 32, roll: -0.04 }, { pos: Rd(19.8, 1.4, 6.0), look: Rd(16.3, 1.6, 16.5), fov: 32, roll: 0.03 }), f, W(12, "whatever"), 0.6),
      subjects: [["the buses", Rd(16.3, 2.0, 15.9), 0.3]] }; },
  // In Wyoming, some children rode to school in covered wagons with engines.: a truck under a canvas cover on hoops
  wyoming: (s, f) => { const tt = t(f - s.a), tx = 4 - 1.6 * tt;
    const kid = (who: string, z: number, k: number): Person3 => P(who, Rd(tx + 2.72, 1.42 + 0.012 * Math.sin(tt * 9 + k * 1.7), RZ + z), "smile", 0, { mode: "sit", seated: true, air: true });
    return { light: "road", dof: 0, focus: Rd(tx + 2, 1.9, RZ), shadowR: 40, truck: { p: gR(tx, RZ), yaw: PI, body: "covered" }, people: [kid("k1", -0.55, 0), kid("k2", 0.02, 1), kid("k3", 0.58, 2)],
      puffs: exhaust(Rd(tx + 3.0, 0.5, RZ + 0.6), tt, 4),
      cam: mv(s, f, { pos: Rd(tx + 8.6, 2.3, RZ - 3.6), look: Rd(tx + 1.0, 1.75, RZ), fov: 32, roll: 0.02 }, { pos: Rd(tx + 8.0, 2.25, RZ - 3.3), look: Rd(tx + 1.0, 1.75, RZ), fov: 32, roll: -0.02 }),
      subjects: [["the covered truck", Rd(tx + 1.0, 2.5, RZ - 1.05), 0.4], ["the children", Rd(tx + 2.72, 2.2, RZ), 0.3]] }; },
  // One New York town ran purple buses.: a purple bus at the school stop, children at its door
  purple: (s, f) => { const k1 = gR(DOOR_X + 0.3, DOOR_Z - 0.42);
    return { light: "road", dof: 0.3, focus: add(k1, 0, 1, 0), buses: [bus(0, SB, "purple", PI)],
      people: [P("k1", k1, "smile", -1, { hw: [Rd(DOOR_X, 1.0, DOOR_Z - 0.03)] }), P("k2", gR(DOOR_X + 1.15, DOOR_Z - 0.95), "smile", -1), P("k3", gR(DOOR_X + 1.95, DOOR_Z - 0.7), "smile", 0)],
      cam: mv(s, f, { pos: Rd(DOOR_X + 6.2, 1.9, -3.6), look: Rd(DOOR_X + 0.2, 1.2, DOOR_Z + 1.0), fov: 32, roll: 0.03 }, { pos: Rd(DOOR_X + 5.4, 1.85, -3.0), look: Rd(DOOR_X + 0.2, 1.2, DOOR_Z + 1.0), fov: 32, roll: -0.02 }),
      subjects: [["the bus", Rd(SB, 2.2, DOOR_Z), 0.3], ["the children", head(k1, 1.0), 0.2]] }; },
  // Remember that one.: snap in close on the purple side, the camera kicks
  remember: (s, f) => ({ light: "road", dof: 0.2, focus: Rd(SB + 1.5, 2.0, DOOR_Z), buses: [bus(0, SB, "purple", PI)],
    cam: kick(snap(Rd(SB - 7.0, 1.3, DOOR_Z - 6.5), Rd(SB + 0.3, 1.8, DOOR_Z + 1.0), f, s.a, { fov: 32, roll: -0.05 }, 1.6, 6), f, s.a + 6, 1.0), subjects: [["the bus", Rd(SB + 1.0, 2.0, DOOR_Z), 0.3]] }),
  // And in five states, buses were painted red, white and blue.: the children proud in front of it
  rwb: (s, f) => { const c = gR(-13.6, 4.1), kids: Person3[] = [P("k2", gR(-12.7, 3.95), "smile", 0, { wave: 1 }), P("k1", gR(-13.55, 3.55), "smile", 0), P("k5", gR(-14.45, 3.85), "smile", 0)];
    return { light: "road", dof: 0.3, focus: add(c, 0, 1.0, 0), buses: [bus(0, -13.2, "rwb")], people: kids,
      cam: kick(orbit(s, f, add(c, 0.3, 0.9, 1.2), [-16, 6], [8.6, 7.8], [0.6, 0.5], 32, [0.04, -0.04]), f, W(13, "5"), 0.8),
      subjects: [["the bus", Rd(-13.2, 2.2, RZ - 1.2), 0.3], ["the children", head(c, 1.0), 0.3]] }; },
  // There was no standard size...: a truck, a wagon and a bus side by side, none alike
  sizes: (s, f) => ({ light: "road", dof: 0, focus: Rd(14, 1.6, 15), shadowR: 50, truck: { p: gR(10.5, 18), yaw: PI / 2 }, wagon: { p: gR(14.5, 18.5), yaw: PI / 2, body: "hack" }, buses: [{ k: 0, p: gR(19.2, 19.5), yaw: PI / 2, paint: "white" }],
    cam: mv(s, f, { pos: Rd(17.5, 1.5, 3.0), look: Rd(14.5, 1.5, 16), fov: 32, roll: 0.03 }, { pos: Rd(16.6, 1.6, 4.2), look: Rd(14.5, 1.5, 16), fov: 32, roll: -0.02 }),
    subjects: [["the vehicles", Rd(14.5, 1.8, 15), 0.5]] }),
  // ...no standard door...: close on a bus door
  doorclose: (s, f) => { const c = Rd(DOOR_X, 0.58, DOOR_Z - 0.22);
    return { light: "road", dof: 0.3, focus: head(c, 1.0), buses: [{ ...bus(0, SB, "red", PI), door: true }],
      people: [P("k3", c, "smile", 0, { air: true, hw: [Rd(DOOR_X - 0.36, 1.45, DOOR_Z - 0.06)] })],
      cam: mv(s, f, { pos: Rd(DOOR_X - 4.2, 1.5, DOOR_Z - 6.4), look: Rd(DOOR_X + 0.3, 1.45, DOOR_Z), fov: 30, roll: 0.04 }, { pos: Rd(DOOR_X - 3.6, 1.5, DOOR_Z - 5.6), look: Rd(DOOR_X + 0.3, 1.45, DOOR_Z), fov: 30, roll: -0.02 }),
      subjects: [["the door", Rd(DOOR_X + 0.3, 2.3, DOOR_Z - 0.05), 0.4], ["the child", head(c, 1.05), 0.25]] }; },
  // ...and no standard color.: a green, a red and a white bus coming down the road
  colors: (s, f) => { const tt = t(f - s.a), gx = -14 + 5 * tt;
    return { light: "road", dof: 0, focus: Rd(gx, 1.8, RZ), shadowR: 50, buses: [bus(0, gx, "green"), bus(1, gx - 11.5, "red"), bus(2, gx - 23, "white")],
      cam: { pos: Rd(gx + 12.5, 1.4, 0.4), look: Rd(gx - 6, 1.9, RZ + 0.3), fov: 30, roll: -0.03 + 0.05 * smooth(tt / 1.6) }, subjects: [["the green bus", Rd(gx + 2.4, 2.2, RZ - 1.2), 0.3]] }; },
  // And the earliest buses could barely go 20 miles an hour.: a bus crawling past, the grass barely moving by
  slow: (s, f) => { const tt = t(f - s.a), bx = 3 - 0.9 * tt, a = gR(-4.9, RZ - 3.05), b = gR(-4.0, RZ - 3.3);
    return { light: "road", dof: 0, focus: head(b, 1.0), shadowR: 40, buses: [bus(0, bx, "white", PI)], people: [P("k4", a, "smile", 1), P("k1", b, "smile", 1)],
      cam: mv(s, f, { pos: Rd(-7.5, 1.6, -2.6), look: Rd(-2.6, 1.05, RZ - 0.5), fov: 32, roll: 0.03 }, { pos: Rd(-7.2, 1.6, -2.1), look: Rd(-2.6, 1.05, RZ - 0.5), fov: 32, roll: -0.02 }),
      subjects: [["the bus", Rd(bx, 2.2, RZ - 1.2), 0.3], ["the children", head(b, 1.0), 0.25]] }; },

  // ================= 2 The man from the sod house =================
  // The man who fixed it grew up a long way from New York.: the open prairie, the sod house small and far off
  prairie: (s, f) => ({ light: "road", dof: 0, focus: Rd(SOD[0], 1.5, SOD[2]), shadowR: 40,
    cam: mv(s, f, { pos: Rd(SOD[0] + 8, 1.6, SOD[2] - 30), look: Rd(SOD[0], 2.2, SOD[2]), fov: 30, roll: 0.02 }, { pos: Rd(SOD[0] + 5, 2.4, SOD[2] - 26), look: Rd(SOD[0], 2.0, SOD[2]), fov: 30, roll: -0.02 }),
    subjects: [["the sod house", Rd(SOD[0], 1.4, SOD[2] - 0.05), 0.2]] }),
  // Frank Cyr was born in 1900...: Cyr in his office, close
  cyr: (s, f) => ({ light: "office", dof: 0.7, focus: head(CO), key: KEYL, closeup: true, people: [P("cyr", CO, "smile", 0, { hw: [Rm(-0.2, 0.84, 1.95)] })],
    cam: close(s, f, CO, 1, W(16, "frank")), subjects: [["Cyr", head(CO), 0.25]] }),
  // ...in a sod house in Nebraska's Republican River Valley.: the sod house, a homesteader and his wife at the door
  sod: (s, f) => { const fa = gR(SOD[0] + 0.62, SOD[2] - 1.3), ma = gR(SOD[0] - 0.5, SOD[2] - 1.25);
    return { light: "road", dof: 0.2, focus: Rd(SOD[0], 1.4, SOD[2] - 1), shadowR: 30, people: [P("farmer", fa, "smile", 1), P("ma", ma, "smile", -1)],
      cam: mv(s, f, { pos: Rd(SOD[0] + 2.4, 1.55, SOD[2] - 9.8), look: Rd(SOD[0] + 0.2, 1.5, SOD[2]), fov: 32, roll: 0.04 }, { pos: Rd(SOD[0] + 1.3, 1.5, SOD[2] - 8.8), look: Rd(SOD[0] + 0.2, 1.5, SOD[2]), fov: 32, roll: -0.03 }),
      subjects: [["the sod house", Rd(SOD[0], 1.6, SOD[2] - 0.05), 0.2], ["the homesteader", head(fa), 0.25]] }; },
  // He ran the schools in a small Nebraska town called Chappell...: Cyr in front of the schoolhouse, children by the door
  chappell: (s, f) => { const c = gR(SCHOOL.x + 1.4, SCHOOL.z - 2.2);
    return { light: "road", dof: 0.2, focus: head(c), shadowR: 40,
      people: [P("cyr", c, "smile", 0), P("k1", gR(SCHOOL.x - 0.4, SCHOOL.z - 1.6), "smile", 1), P("k4", gR(SCHOOL.x - 1.2, SCHOOL.z - 1.9), "smile", 1), P("k5", gR(SCHOOL.x + 2.9, SCHOOL.z - 1.7), "smile", -1)],
      cam: mv(s, f, { pos: Rd(SCHOOL.x + 3.5, 1.5, SCHOOL.z - 11), look: Rd(SCHOOL.x + 0.5, 1.8, SCHOOL.z), fov: 32, roll: 0.03 }, { pos: Rd(SCHOOL.x + 2.6, 1.55, SCHOOL.z - 10), look: Rd(SCHOOL.x + 0.5, 1.8, SCHOOL.z), fov: 32, roll: -0.02 }),
      subjects: [["Cyr", head(c), 0.25], ["the schoolhouse", Rd(SCHOOL.x, 2.6, SCHOOL.z), 0.3]] }; },
  // ...then became a professor of rural education at Teachers College...: Cyr at his desk, from the side, books behind
  professor: (s, f) => ({ light: "office", dof: 0.4, focus: head(CO), key: KEYL, people: [P("cyr", CO, "smile", 1, { hw: [Rm(-0.2, 0.84, 1.95)] })],
    cam: mv(s, f, { pos: Rm(-2.6, 1.6, -1.6), look: Rm(0.2, 1.3, 2.2), fov: 32, roll: -0.03 }, { pos: Rm(-2.2, 1.6, -1.0), look: Rm(0.2, 1.3, 2.2), fov: 32, roll: 0.02 }),
    subjects: [["Cyr", head(CO), 0.25]] }),
  // In the 1930s, he set out to learn how country children actually got to school.: Cyr by the road with a notebook,
  // watching a truck full of children go by
  survey: (s, f) => { const tt = t(f - s.a), tx = 12.0 - 1.25 * tt, c = gR(4.5, 2.6), { hand, card } = holdUp(c, "paper", f, s.a - 10);
    const kid = (who: string, lx: number, k: number): Person3 => P(who, Rd(tx - lx, 1.44 + 0.015 * Math.sin(tt * 9 + k), RZ - 0.62), "smile", 1 - k, { mode: "sit", seated: true, air: true });
    return { light: "road", dof: 0.3, focus: head(c), truck: { p: gR(tx, RZ), yaw: PI }, cards: [card], people: [P("cyr", c, "smile", -1, { hw: [hand] }), kid("k1", -2.25, 0), kid("k2", -1.45, 1)],
      cam: mv(s, f, { pos: add(c, -1.6, 1.2, -6.2), look: add(c, 2.6, 1.3, 2.4), fov: 32, roll: 0.03 }, { pos: add(c, -1.2, 1.25, -5.6), look: add(c, 2.4, 1.3, 2.4), fov: 32, roll: -0.02 }),
      subjects: [["Cyr", head(c), 0.25]] }; },
  // Children rode in trucks...: a stake truck on the road, children sitting in its bed
  truck: (s, f) => { const tt = t(f - s.a), tx = -4 + 3.0 * tt, bob = (k: number) => 0.015 * Math.sin(tt * 9 + k * 1.7);
    const kid = (who: string, lx: number, k: number): Person3 => P(who, Rd(tx + lx, 1.44 + bob(k), RZ + 0.62), "smile", k - 1, { mode: "sit", seated: true, air: true });
    return { light: "road", dof: 0.2, focus: Rd(tx - 1.2, 1.9, RZ), truck: { p: gR(tx, RZ), yaw: 0 },
      people: [kid("k1", -2.25, 0), kid("k2", -1.45, 1), kid("k3", -0.65, 2)],
      cam: { pos: Rd(tx - 6.4, 2.8, 0.6), look: Rd(tx - 1.0, 1.6, RZ + 0.5), fov: 32, roll: 0.04 - 0.06 * smooth(tt / 1.6) },
      subjects: [["the children", Rd(tx - 1.45, 2.0, RZ + 0.62), 0.2]] }; },
  // ...and in buses of all different colors.: three buses coming, from the other side of the road
  colors2: (s, f) => { const tt = t(f - s.a), gx = 10 - 5 * tt;
    return { light: "road", dof: 0, focus: Rd(gx, 1.8, RZ), shadowR: 50, buses: [bus(0, gx, "red", PI), bus(1, gx + 11.5, "purple", PI), bus(2, gx + 23, "green", PI)],
      cam: { pos: Rd(gx - 12, 1.5, 0.6), look: Rd(gx + 6, 1.9, RZ + 0.3), fov: 30, roll: 0.03 - 0.05 * smooth(tt / 1.6) }, subjects: [["the red bus", Rd(gx - 2.4, 2.2, RZ - 1.2), 0.3]] }; },
  // In one Kansas district, children rode in horse-drawn wheat wagons.: the wagon and its team, wide
  wagon: (s, f) => { const tt = t(f - s.a), v = 1.25, wx = -7 + v * tt, z = RZ + 0.3;
    const kid = (who: string, lx: number, k: number): Person3 => P(who, Rd(wx + lx, 1.27 + 0.012 * Math.sin(tt * 7 + k), z + 0.3), "smile", k - 1, { mode: "sit", seated: true, air: true });
    const hz = (k: number): HorseSt => ({ k, p: gR(wx + 3.7, z + (k ? 0.55 : -0.55)), yaw: 0, gait: "walk", phase: (wx + 3.7) / STRIDE.walk + k * 0.5 });
    return { light: "road", dof: 0.2, focus: Rd(wx + 1.5, 1.6, z), wagon: { p: gR(wx, z), yaw: 0 }, horses: [hz(0), hz(1)],
      people: [kid("k3", -0.45, 0), kid("k4", 0.35, 1), kid("k5", 1.15, 2), walkOn("farmer", -7 + 5.3, z - 1.3, v, tt, "smile")],
      cam: kick({ pos: Rd(wx - 3.5, 1.7, -3.2), look: Rd(wx + 1.6, 1.4, z), fov: 32, roll: -0.03 + 0.05 * smooth(tt / 2.5) }, f, W(19, "kansas"), 0.6),
      subjects: [["the children", Rd(wx + 0.05, 1.9, z + 0.3), 0.2], ["the team", Rd(wx + 3.7, 1.5, z - 0.55), 0.6]] }; },
  // And everyone had a problem. Every state kept changing its own rules...: Cyr at his desk, a stack of papers
  problem: (s, f) => ({ light: "office", dof: 0.4, focus: head(CO), key: KEYL, people: [P("cyr", CO, "nervous", -1)],
    cards: [0, 1, 2, 3].map((k) => ({ kind: "paper" as CardKind, p: Rm(0.4 + 0.05 * k, 0.83 + 0.004 * k, 2.1 + 0.02 * k), spin: 0.2 * k, s: 1, flat: true })),
    cam: mv(s, f, { pos: Rm(1.6, 1.7, -1.5), look: Rm(-0.1, 1.15, 2.1), fov: 32, roll: 0.03 }, { pos: Rm(1.3, 1.65, -1.0), look: Rm(-0.1, 1.15, 2.1), fov: 32, roll: -0.02 }),
    subjects: [["Cyr", head(CO), 0.25]] }),
  // ...which Cyr said was expensive.: Cyr holds up a bill (not the grant, which comes later)
  expensive: (s, f) => { const { hand, card } = holdUp(CO, "bill", f, s.a);
    return { light: "office", dof: 0.7, focus: head(CO), key: KEYL, cards: [card], closeup: true, people: [P("cyr", CO, "smile", 0, { hw: [hand] })],
      cam: kick(close(s, f, CO, -1), f, W(20, "expensive"), 0.8), subjects: [["Cyr", head(CO), 0.25], ["the bill", card.p, 0.15]] }; },
  // One state wanted a bus door 24 inches wide...: the board: two doors
  door24: bshot("door", bpx(400, 470), 2.0, 0.4, 30, W(20, "24")),
  // ...and another state wanted 30.
  // ...and another state wanted 30.: a bus's door, an official on each side holding a tape across it
  door30: (s, f) => { const z = RZ - 1.55, dx = -1.66, y = 1.25, l: V3 = Rd(dx + 0.5, y, z), r: V3 = Rd(dx - 0.5, y, z), a = gR(dx + 0.95, z), b = gR(dx - 0.95, z);
    return { light: "road", dof: 0.2, focus: Rd(dx, 1.5, z), shadowR: 30, buses: [bus(0, 0, "green", PI)],
      people: [P("off2", a, "talk", -1, { hw: [l] }), P("off5", b, "smile", 1, { hw: [r] })],
      cards: [{ kind: "tape", p: L3(l, r, 0.5), spin: 0, s: 1, w: 1.0 }],
      cam: kick(mv(s, f, { pos: Rd(dx + 1.6, 1.7, z - 6.2), look: Rd(dx, 1.2, z), fov: 30, roll: -0.02 }, { pos: Rd(dx + 1.1, 1.65, z - 5.5), look: Rd(dx, 1.2, z), fov: 30, roll: 0.02 }), f, W(20, "30"), 0.7),
      subjects: [["the officials", head(a), 0.25], ["the door", Rd(dx, 1.75, RZ - 1.2), 0.3]] }; },
  // One standard would let builders mass-produce buses.: four identical buses in a row along the road
  massprod: (s, f) => { const u = smooth((f - s.a) / (s.b - s.a)), b: BusSt[] = [0, 1, 2, 3].map((k) => ({ k, p: gR(-30 - k * 3.2, RZ + 8), yaw: PI / 2, paint: "white" as Paint }));
    return { light: "road", dof: 0, focus: Rd(-34.8, 1.8, RZ + 6), shadowR: 50, buses: b,
      cam: { pos: Rd(-27 - 4 * u, 1.6 + 0.4 * u, RZ - 6), look: Rd(-34.8, 1.6, RZ + 6), fov: 32, roll: 0.03 - 0.05 * u }, subjects: [["the buses", Rd(-34.8, 2.0, RZ + 4.5), 0.3]] }; },
  // And safety was a growing worry.: children at the roadside as a bus goes by close
  worry: (s, f) => { const tt = t(f - s.a), bx = 12 - 6 * tt, c = gR(0, 2.2);
    return { light: "road", dof: 0.3, focus: head(c, 1.0), buses: [bus(0, bx, "red", PI)], people: [P("k4", c, "nervous", -1), P("k5", gR(0.9, 2.0), "nervous", -1)],
      cam: mv(s, f, { pos: Rd(-3.6, 1.0, -3.8), look: Rd(2.2, 1.3, RZ - 1), fov: 32, roll: -0.03 }, { pos: Rd(-3.2, 1.05, -3.4), look: Rd(2.0, 1.3, RZ - 1), fov: 32, roll: 0.02 }),
      subjects: [["the children", head(c, 1.0), 0.2]] }; },
  // Cyr's answer was simple.: Cyr, close
  simple: (s, f) => ({ light: "office", dof: 0.8, focus: head(CO), key: KEYL, closeup: true, people: [P("cyr", CO, "smile", 0)], cam: close(s, f, CO, 1, -1, 28), subjects: [["Cyr", head(CO), 0.25]] }),
  // Get everyone into one room.: the empty conference room, the camera gliding in
  oneroom: (s, f) => ({ light: "college", dof: 0, focus: Rm(0.2, 1.2, 2.4), key: KEYL,
    cam: mv(s, f, { pos: Rm(-2.0, 2.3, -4.4), look: Rm(0.4, 1.0, 2.6), fov: 36, roll: -0.03 }, { pos: Rm(-1.2, 2.1, -3.2), look: Rm(0.4, 1.0, 2.6), fov: 36, roll: 0.02 }), subjects: [["the table", Rm(0.2, 0.8, 1.7), 0.2]] }),
  // When he told a Columbia engineering dean...: Cyr and the dean in the office
  dean: (s, f) => { const d = Rm(0.95, 0, 1.4);
    return { light: "office", dof: 0.3, focus: head(L3(CO, d, 0.5)), key: KEYL, people: [P("cyr", CO, "smile", -1), P("dean", d, "set", 1)],
      cam: mv(s, f, { pos: Rm(0.5, 1.65, -2.4), look: Rm(0.2, 1.35, 1.6), fov: 32, roll: 0.03 }, { pos: Rm(0.35, 1.62, -1.9), look: Rm(0.2, 1.35, 1.6), fov: 32, roll: -0.02 }),
      subjects: [["Cyr", head(CO), 0.25], ["the dean", head(d), 0.25]] }; },
  // ...the dean laughed at him.: the dean, close, laughing
  laugh: (s, f) => { const d = Rm(0.95, 0, 1.4);
    return { light: "office", dof: 0.8, focus: head(d), key: KEYL, closeup: true, people: [P("dean", d, "laugh", -1)], cam: kick(close(s, f, d, -1, -1, 28), f, W(21, "laughed"), 0.8), subjects: [["the dean", head(d), 0.25]] }; },
  // He had once tried to standardize the light bulbs in car turn signals.: the dean holds up a bulb to show Cyr, wider
  bulbs: (s, f) => { const d = Rm(0.95, 0, 1.4), up = smooth((f - s.a) / 12), hand = add(d, -0.46, 1.02 + 0.22 * up, -0.22);
    return { light: "office", dof: 0.3, focus: head(d), key: KEYL, bulb: { p: add(hand, 0, 0.02, -0.03), s: 1.05 }, people: [P("cyr", CO, "set", 1), P("dean", d, "grin", -1, { hw: [hand] })],
      cam: mv(s, f, { pos: Rm(2.0, 1.55, -1.5), look: Rm(0.15, 1.35, 1.7), fov: 32, roll: -0.03 }, { pos: Rm(1.6, 1.55, -1.0), look: Rm(0.15, 1.35, 1.7), fov: 32, roll: 0.02 }),
      subjects: [["Cyr", head(CO), 0.25], ["the dean", head(d), 0.25], ["the bulb", add(hand, 0, 0.27, -0.03), 0.16]] }; },

  // ================= 3 Seven days in New York =================
  // With a $5,000 Rockefeller grant...: Cyr holds up the grant letter
  grant: (s, f) => { const { hand, card } = holdUp(CO, "form", f, s.a);
    return { light: "office", dof: 0.7, focus: head(CO), key: KEYL, cards: [card], people: [P("cyr", CO, "smile", 0, { hw: [hand] })],
      cam: kick(mv(s, f, { pos: add(CO, -0.7, 1.45, -3.9), look: add(CO, -0.15, 1.35, 0), fov: 30, roll: -0.04 }, { pos: add(CO, -0.45, 1.45, -3.2), look: add(CO, -0.15, 1.35, 0), fov: 30, roll: 0.03 }), f, W(22, "$5,000"), 0.8),
      subjects: [["Cyr", head(CO), 0.25], ["the letter", card.p, 0.15]] }; },
  // ...he sent out the invitations.: letters on the desk, Cyr sorting them
  invites: (s, f) => { const n = 6, cards: Card[] = Array.from({ length: n }, (_, k) => ({ kind: "paper", p: Rm(0.0 + 0.22 * k, 0.83 + 0.002 * k, 2.05 + 0.05 * (k % 2)), spin: 0.15 * (k - 2), s: 1, flat: true }));
    return { light: "office", dof: 0.4, focus: Rm(0.5, 0.9, 2.1), key: KEYL, cards, people: [P("cyr", CO, "smile", -1)],
      cam: mv(s, f, { pos: Rm(2.0, 2.0, -1.6), look: Rm(0.0, 1.05, 2.0), fov: 32, roll: 0.03 }, { pos: Rm(1.8, 1.95, -1.1), look: Rm(0.0, 1.05, 2.0), fov: 32, roll: -0.02 }),
      subjects: [["the letters", Rm(0.5, 0.84, 2.1), 0.05]] }; },
  // In April, 1939, transportation officials from all 48 states came to Teachers College.: Cyr shakes an official's hand
  arrive: (s, f) => { const c = Rm(1.95, 0, 1.25), o1 = Rm(0.85, 0, 1.25), mid = Rm(1.4, 1.08, 1.1), sh = 0.03 * Math.sin(t(f - s.a) * 9);
    return { light: "college", dof: 0.3, focus: head(L3(c, o1, 0.5)), key: KEYL,
      people: [P("cyr", c, "smile", -1, { hw: [add(mid, 0, sh, 0)] }), P("off1", o1, "smile", 1, { hw: [add(mid, 0, sh, 0)] })],
      cam: kick(mv(s, f, { pos: Rm(1.8, 1.7, -2.6), look: Rm(1.35, 1.35, 1.6), fov: 32, roll: 0.04 }, { pos: Rm(1.6, 1.68, -2.1), look: Rm(1.35, 1.35, 1.6), fov: 32, roll: -0.03 }), f, W(23, "1939"), 0.8),
      subjects: [["Cyr", head(c), 0.25], ["the official", head(o1), 0.25]] }; },
  // ...from all 48 states...: the board: the map, a line from every state to New York
  states: bshot("states", bpx(650, 440), 3.3, -0.5, 32, W(23, "48")),
  // So did bus makers, and paint experts.: two more men come in, Cyr greets them
  makers: (s, f) => { const c = Rm(0.4, 0, 1.2), a = Rm(-0.7, 0, 1.0), b = Rm(-1.5, 0, 1.3);
    return { light: "college", dof: 0.3, focus: head(c), key: KEYL, people: [P("cyr", c, "smile", -1), P("off4", a, "smile", 1), P("off5", b, "smile", 1)],
      cam: mv(s, f, { pos: Rm(-2.8, 1.6, -2.6), look: Rm(-0.4, 1.3, 1.4), fov: 32, roll: -0.03 }, { pos: Rm(-2.4, 1.6, -2.1), look: Rm(-0.4, 1.3, 1.4), fov: 32, roll: 0.02 }),
      subjects: [["Cyr", head(c), 0.25], ["the visitors", head(a), 0.25]] }; },
  // They met in the Grace Dodge Room.: the room, everyone round the table, wide
  dodge: (s, f) => ({ light: "college", dof: 0, focus: Rm(0.2, 1.3, 2.4), key: KEYL, people: [...TABLE_CAST("smile"), P("cyr", Rm(0.2, 0, 1.15), "smile", 0), P("man", Rm(-2.3, 0, 1.6), "smile", 1)],
    cam: mv(s, f, { pos: Rm(1.2, 2.2, -4.6), look: Rm(0.2, 1.1, 2.4), fov: 34, roll: 0.03 }, { pos: Rm(0.8, 2.1, -3.7), look: Rm(0.2, 1.1, 2.4), fov: 34, roll: -0.02 }),
    subjects: [["the table", Rm(0.2, 1.2, CHAIR_Z), 0.3]] }),
  // And for 7 days, they worked through every detail.: low along the table, papers, the men bent over them
  days: (s, f) => ({ light: "college", dof: 0.5, focus: Rm(-1.0, 1.3, 2.8), key: KEYL,
    // drawn up close behind the table and leaning over it, so its edge crosses them, a sheet in front of each
    people: [["off2", -1.4, 1], ["off4", -0.5, -1]].map(([who, x, look]) => P(who as string, Rm(x as number, 0.68, 2.82), "smile", look as number, { mode: "sit", seated: true, air: true })),
    cards: [-1.75, -1.15, -0.55, 0.05, 0.75].map((x, k) => ({ kind: "paper" as CardKind, p: Rm(x, 0.795 + 0.002 * k, 2.05 + 0.16 * (k % 2)), spin: 0.3 * ((k % 3) - 1), s: 1.15, flat: true })),
    cam: mv(s, f, { pos: Rm(1.3, 1.85, -1.2), look: Rm(-0.75, 1.3, 2.6), fov: 30, roll: 0.03 }, { pos: Rm(1.05, 1.82, -0.8), look: Rm(-0.75, 1.3, 2.6), fov: 30, roll: -0.02 }),
    subjects: [["the officials", Rm(-0.95, 1.5, 2.82), 0.3]] }),
  // How long should a bus be?: a bus side-on, Cyr and an official holding a tape from its tail to its nose
  howlong: (s, f) => { const z = RZ - 1.8, y = 1.0, tail: V3 = Rd(-5.0, y, z), nose: V3 = Rd(4.15, y, z), c = gR(-5.45, z), o = gR(4.6, z);
    return { light: "road", dof: 0, focus: Rd(-0.4, 1.4, z), shadowR: 40, buses: [bus(0, 0, "yellow")],
      people: [P("cyr", c, "smile", 1, { hw: [tail] }), P("off2", o, "talk", -1, { hw: [nose] })],
      cards: [{ kind: "tape", p: L3(tail, nose, 0.5), spin: 0, s: 1, w: nose[0] - tail[0] }],
      cam: mv(s, f, { pos: Rd(-1.6, 2.1, -10.0), look: Rd(-0.4, 1.45, z), fov: 30, roll: 0.02 }, { pos: Rd(-1.0, 2.0, -9.2), look: Rd(-0.4, 1.45, z), fov: 30, roll: -0.01 }),
      subjects: [["Cyr", head(c), 0.25], ["the official", head(o), 0.25]] }; },
  // How high should the ceiling be?: an official holds a tape upright beside Cyr, up past his head
  ceiling: (s, f) => { const c = Rm(0.35, 0, 1.0), o = Rm(-0.75, 0, 1.0), x = -0.2, H = 2.3, hand: V3 = Rm(x, 1.95, 0.95);
    return { light: "college", dof: 0.3, focus: head(c), key: KEYL, people: [P("cyr", c, "smile", -1), P("off2", o, "talk", 1, { hw: [hand] })],
      cards: [{ kind: "tape", p: Rm(x, H / 2, 0.95), spin: PI / 2, s: 1, w: H }],
      cam: mv(s, f, { pos: Rm(-2.0, 1.0, -4.5), look: Rm(-0.15, 1.22, 1.0), fov: 32, roll: -0.03 }, { pos: Rm(-1.7, 1.05, -4.1), look: Rm(-0.15, 1.25, 1.0), fov: 32, roll: 0.02 }),
      subjects: [["Cyr", head(c), 0.25], ["the official", head(o), 0.25]] }; },
  // How wide should the aisle be?: the board: the bus drawn with its measurements, in on AISLE
  aisle: bshot("standards", bpx(490, 520), 1.7, -0.35, 30),
  // Where should the door go?: a bus from the door side, Cyr beside the door, pointing at it
  doorq: (s, f) => { const c = gR(-0.75, RZ - 1.7), door: V3 = Rd(-1.45, 1.65, RZ - 1.35);
    return { light: "road", dof: 0.2, focus: head(c), shadowR: 30, buses: [bus(0, 0, "yellow", PI)], people: [P("cyr", c, "talk", -1, { hw: [door] })],
      cam: kick(mv(s, f, { pos: Rd(-4.3, 1.8, -1.6), look: Rd(-1.3, 1.6, RZ - 1.3), fov: 32, roll: 0.03 }, { pos: Rd(-3.8, 1.75, -0.9), look: Rd(-1.3, 1.6, RZ - 1.3), fov: 32, roll: -0.02 }), f, W(25, "where"), 0.7),
      subjects: [["Cyr", head(c), 0.25], ["the door", Rd(-1.66, 1.75, RZ - 1.2), 0.3]] }; },
  // Cyr remembered that one question came up more than any other...: Cyr standing at the head of the table
  question: (s, f) => { const c = Rm(-2.7, 0, 2.2);
    return { light: "college", dof: 0.3, focus: head(c), key: KEYL, people: [...TABLE_CAST("smile"), P("cyr", c, "smile", -1)],
      cam: mv(s, f, { pos: Rm(-4.0, 1.6, -1.6), look: Rm(-1.4, 1.35, 2.6), fov: 32, roll: -0.03 }, { pos: Rm(-3.7, 1.6, -1.1), look: Rm(-1.4, 1.35, 2.6), fov: 32, roll: 0.02 }),
      subjects: [["Cyr", head(c), 0.25]] }; },
  // ...will this standard improve safety?: in on the officials, one of them asking
  safetyq: (s, f) => ({ light: "college", dof: 0.6, focus: Rm(1.0, 1.5, CHAIR_Z), key: KEYL, people: [sitAt("off1", 1.0, "talk", -1), sitAt("off5", 1.8, "nervous", -1), sitAt("off4", -0.6, "nervous", 1)],
    cam: kick(mv(s, f, { pos: Rm(2.2, 1.55, -0.6), look: Rm(1.1, 1.65, CHAIR_Z), fov: 30, roll: 0.03 }, { pos: Rm(2.0, 1.55, -0.2), look: Rm(1.1, 1.68, CHAIR_Z), fov: 30, roll: -0.02 }), f, W(26, "safety"), 0.8),
    subjects: [["the official", Rm(1.0, 1.65, CHAIR_Z), 0.25]] }),
  // "Nobody got anything out of it," Cyr said, "except solving a common problem.": Cyr, close, in the conference room
  nobody: (s, f) => { const c = Rm(0.2, 0, 1.15);
    return { light: "college", dof: 0.8, focus: head(c), key: KEYL, closeup: true, people: [P("cyr", c, "smile", 0)], cam: close(s, f, c, -1, -1, 28), subjects: [["Cyr", head(c), 0.25]] }; },
  // By the end of the week, they had agreed...: handshakes across the room
  agree: (s, f) => { const a = Rm(-0.2, 0, 1.2), b = Rm(-1.3, 0, 1.2), mid = Rm(-0.75, 1.08, 1.05), sh = 0.03 * Math.sin(t(f - s.a) * 9);
    return { light: "college", dof: 0.3, focus: head(L3(a, b, 0.5)), key: KEYL, people: [P("off2", a, "smile", -1, { hw: [add(mid, 0, sh, 0)] }), P("off4", b, "smile", 1, { hw: [add(mid, 0, sh, 0)] }), P("cyr", Rm(1.05, 0, 1.6), "smile", -1)],
      cam: mv(s, f, { pos: Rm(-0.4, 1.7, -2.4), look: Rm(-0.4, 1.35, 1.4), fov: 32, roll: 0.03 }, { pos: Rm(-0.6, 1.68, -1.9), look: Rm(-0.4, 1.35, 1.4), fov: 32, roll: -0.02 }),
      subjects: [["the officials", head(a), 0.25]] }; },
  // ...44 standards.: everyone at the table pleased, the camera rising
  std44: (s, f) => ({ light: "college", dof: 0, focus: Rm(0.2, 1.3, CHAIR_Z), key: KEYL, people: [...TABLE_CAST("smile"), P("cyr", Rm(0.2, 0, 1.15), "smile", 0)],
    cam: kick(mv(s, f, { pos: Rm(0.2, 1.5, -3.9), look: Rm(0.2, 1.42, 2.6), fov: 34, roll: -0.03 }, { pos: Rm(0.25, 1.9, -3.4), look: Rm(0.2, 1.38, 2.6), fov: 34, roll: 0.02 }), f, W(28, "44"), 0.8),
    subjects: [["Cyr", head(Rm(0.2, 0, 1.15)), 0.25]] }),
  // And one of them was about something you can't measure with a ruler.: the board, the measurements, wide
  ruler: bshot("standards", bpx(650, 420), 2.8, -0.6, 32),
  // The color.: the wall of strips, the camera whipping onto it
  thecolor: (s, f) => ({ light: "strips", dof: 0, focus: Rm(0, 1.6, 3.9), key: KEYL,
    cam: kick(mv(s, f, { pos: Rm(-0.8, 1.4, -1.0), look: Rm(0.0, 1.6, 3.9), fov: 32, roll: 0.04 }, { pos: Rm(-0.5, 1.45, -0.4), look: Rm(0.0, 1.6, 3.9), fov: 32, roll: -0.02 }), f, W(29, "color"), 1.0),
    subjects: [["the wall", SP(12), 0.1]] }),

  // ================= 4 Fifty shades =================
  // Cyr hung strips of paint on the wall.: Cyr pins up a strip
  strips: (s, f) => { const c = Rm(2.42, 0, 3.62), hand = add(SP(0), 0, -0.24, -0.02);
    return { light: "strips", dof: 0.4, focus: head(c), key: KEYL, people: [P("cyr", c, "smile", -1, { hw: [hand] })],
      cam: mv(s, f, { pos: Rm(3.4, 1.6, -0.2), look: Rm(2.1, 1.55, 3.9), fov: 32, roll: 0.04 }, { pos: Rm(3.1, 1.6, 0.3), look: Rm(2.0, 1.55, 3.9), fov: 32, roll: -0.03 }),
      subjects: [["Cyr", head(c), 0.25], ["the strips", SP(3), 0.1]] }; },
  // 50 shades...: the wall of strips, Cyr beside it
  shades: (s, f) => { const c = Rm(2.42, 0, 3.45);
    return { light: "strips", dof: 0, focus: Rm(0, 1.8, 3.9), key: KEYL, people: [P("cyr", c, "smile", -1, { hw: [add(SP(0), 0.0, -0.25, -0.02)] })],
      cam: kick(mv(s, f, { pos: Rm(1.0, 1.45, -2.8), look: Rm(0.6, 1.3, 3.9), fov: 32, roll: 0.04 }, { pos: Rm(1.05, 1.45, -2.3), look: Rm(0.7, 1.3, 3.9), fov: 32, roll: -0.03 }), f, W(30, "50"), 0.8),
      subjects: [["the wall", SP(12), 0.1], ["Cyr", head(c), 0.25]] }; },
  // ...from lemon yellow to deep orange-red.: along the strips, lemon (screen left) to red (screen right)
  range: (s, f) => { const u = smooth((f - s.a) / (s.b - s.a)), xc = 1.6 - 3.2 * u;
    return { light: "strips", dof: 0, focus: Rm(xc, 1.6, 3.9), key: KEYL, cam: { pos: Rm(xc + 0.2, 1.6, 2.0), look: Rm(xc, 1.6, 3.96), fov: 32, roll: 0.03 - 0.05 * u },
      subjects: [["the strips", Rm(xc, STRIPS.y0, 3.94), 0.05]] }; },
  // They weren't looking for the prettiest one.: two officials in front of the strips, looking them over
  pretty: (s, f) => { const a = Rm(0.9, 0, 2.6), b = Rm(-0.6, 0, 2.7);
    return { light: "strips", dof: 0.2, focus: head(a), key: KEYL, people: [P("off1", a, "set", 1, { heading: PI * 0.92 }), P("off2", b, "set", -1)],
      cam: mv(s, f, { pos: Rm(-1.8, 1.5, -1.6), look: Rm(0.3, 1.5, 3.4), fov: 32, roll: -0.03 }, { pos: Rm(-1.5, 1.5, -1.1), look: Rm(0.3, 1.5, 3.4), fov: 32, roll: 0.02 }),
      subjects: [["the officials", head(a), 0.25]] }; },
  // ...in the dim light of early morning...: first light: the yellow bus coming down the road
  dawn: (s, f) => { const tt = t(f - s.a), bx = -12 + 4 * tt;
    return { light: "dawn", dof: 0, focus: Rd(bx + 2, 1.9, RZ), shadowR: 50, buses: [bus(0, bx, "yellow")],
      cam: { pos: Rd(bx + 17.5, 1.3, 2.0), look: Rd(bx + 1.2, 1.9, RZ), fov: 26, roll: 0.03 - 0.04 * smooth(tt / 1.8) }, subjects: [["the bus", Rd(bx + 2.45, 2.2, RZ - 1.2), 0.3]] }; },
  // ...and late afternoon.: the same low light, the bus passing the other way, seen from its front quarter (its sign seen from the front)
  dusk: (s, f) => { const tt = t(f - s.a), bx = 4 - 3.5 * tt;
    return { light: "dawn", dof: 0, focus: Rd(bx, 1.9, RZ), shadowR: 50, buses: [bus(0, bx, "yellow", PI)],
      cam: { pos: Rd(bx - 9.5, 1.4, RZ - 7.5), look: Rd(bx - 0.6, 1.9, RZ), fov: 32, roll: -0.03 + 0.04 * smooth(tt / 1.8) }, subjects: [["the bus", Rd(bx - 2.0, 2.2, RZ - 1.2), 0.3]] }; },
  // The winner was a yellow...: Cyr's hand on the picked strip, the black frame round it
  winner: (s, f) => { const x = stripAt(PICK)[0], c = Rm(x + 0.42, 0, 3.55), hand = add(SP(PICK), 0.1, -0.25, -0.03);
    return { light: "strips", dof: 0.3, focus: SP(PICK), key: KEYL, ring: true, people: [P("cyr", c, "smile", -1, { hw: [hand] })],
      cam: kick(mv(s, f, { pos: Rm(x - 0.6, 1.8, 0.9), look: Rm(x + 0.2, 1.6, 3.9), fov: 30, roll: -0.04 }, { pos: Rm(x - 0.4, 1.8, 1.2), look: Rm(x + 0.2, 1.6, 3.9), fov: 30, roll: 0.03 }), f, s.a + 4, 0.9),
      subjects: [["the picked strip", SP(PICK), 0.05], ["Cyr", head(c), 0.25]] }; },
  // ...with black letters on it.: along the bus's side: SCHOOL BUS in black on the yellow
  letters: (s, f) => { const u = smooth((f - s.a) / (s.b - s.a)), sx = -1.6;
    return { light: "road", dof: 0, focus: Rd(sx, 1.4, RZ - 1.2), shadowR: 30, buses: [bus(0, 0, "yellow")],
      cam: { pos: Rd(sx + 1.2 - 1.8 * u, 1.55, -1.6), look: Rd(sx + 0.2 - 0.4 * u, 1.45, RZ - 1.2), fov: 30, roll: 0.04 - 0.07 * u },
      subjects: [["the letters", Rd(sx, 1.39, RZ - 1.22), 0.05]] }; },
  // "It wasn't because we thought it was beautiful," Cyr said later.: Cyr, close, in earnest
  quote: (s, f) => ({ light: "office", dof: 0.8, focus: head(CO), key: KEYL, closeup: true, people: [P("cyr", CO, "smile", 0)], cam: close(s, f, CO, -1), subjects: [["Cyr", head(CO), 0.25]] }),
  // And those red, white and blue buses?: the red, white and blue bus on the road
  rwb2: (s, f) => { const tt = t(f - s.a), bx = 6 - 3.5 * tt;
    return { light: "road", dof: 0, focus: Rd(bx, 1.9, RZ), shadowR: 50, buses: [bus(0, bx, "rwb", PI)],
      cam: { pos: Rd(bx - 10, 1.4, 0.8), look: Rd(bx - 0.5, 1.9, RZ), fov: 30, roll: 0.03 - 0.04 * smooth(tt / 2) }, subjects: [["the bus", Rd(bx - 1.5, 2.2, RZ - 1.2), 0.3]] }; },
  // "Red, white and blue was camouflage," he said...: at first light the yellow bus reads, the other fades into the dark
  camo: (s, f) => ({ light: "dawn", dof: 0, focus: Rd(14, 1.8, 16), shadowR: 40, buses: [{ k: 0, p: gR(15.6, 20), yaw: PI / 2 + 0.5, paint: "yellow" }, { k: 1, p: gR(11.2, 20.5), yaw: PI / 2 + 0.5, paint: "rwb" }],
    cam: kick(mv(s, f, { pos: Rd(14.4, 1.7, 3.0), look: Rd(13.6, 1.9, 16), fov: 32, roll: -0.04 }, { pos: Rd(14.1, 1.7, 4.2), look: Rd(13.6, 1.9, 16), fov: 32, roll: 0.03 }), f, W(34, "camouflage"), 0.8),
    subjects: [["the yellow bus", Rd(15.6, 2.0, 15.9), 0.3], ["the other bus", Rd(12.4, 2.0, 15.9), 0.3]] }),
  // In the end, they allowed three slightly different shades of yellow.: three men in a row, each holding up a swatch
  three: (s, f) => { const men: [string, number][] = [["off4", 1.05], ["cyr", 0.1], ["off2", -0.85]];
    const up = (k: number) => smooth((f - s.a - 4 - 7 * k) / 10);
    const hands: V3[] = men.map(([, x], k) => Rm(x - 0.4, 0.68 + 0.24 * up(k), 1.12));
    return { light: "college", dof: 0.2, focus: Rm(0.1, 1.4, 1.3), key: KEYL,
      people: men.map(([who, x], k) => P(who, Rm(x, 0, 1.35), "smile", 0, { hw: [hands[k]] })),
      cards: hands.map((h, k) => ({ kind: `sw${k}` as CardKind, p: add(h, 0, 0.17, -0.04), spin: 0.05 * (k - 1), s: 1 })),
      cam: kick(mv(s, f, { pos: Rm(-0.5, 1.5, -3.6), look: Rm(0.0, 1.27, 1.3), fov: 32, roll: 0.02 }, { pos: Rm(-0.2, 1.5, -3.0), look: Rm(0.0, 1.27, 1.3), fov: 32, roll: -0.02 }), f, W(35, "3"), 0.7),
      subjects: [["Cyr", head(Rm(0.1, 0, 1.35)), 0.25], ["the middle swatch", add(hands[1], 0, 0.17, -0.04), 0.1]] }; },
  // The color got an official name: National School Bus Chrome.: in on the name
  // (an official holds the CHROME page up in front of the strip wall, the three shades on it; not a wall board)
  chrome: (s, f) => { const p = Rm(-0.55, 0, 3.0), { card, hands } = holdPg(p, "pgChrome", 1.35);
    return { light: "strips", dof: 0.3, focus: head(p), key: KEYL, cards: [card], people: [P("off1", p, "smile", 0, { hw: hands })],
      cam: kick(mv(s, f, { pos: add(p, 0.75, 1.2, -4.2), look: add(p, 0.1, 1.05, 0), fov: 32, roll: 0.03 }, { pos: add(p, 0.55, 1.2, -3.6), look: add(p, 0.1, 1.05, 0), fov: 32, roll: -0.02 }), f, W(36, "chrome"), 0.7),
      subjects: [["the official", head(p), 0.25], ["the page", card.p, 0.3]] }; },
  // Today, it's called National School Bus Glossy Yellow.: today's bus, close along its glossy side, two children waiting
  // by its front (clear of the SCHOOL BUS lettering)
  glossy: (s, f) => { const u = smooth((f - s.a) / (s.b - s.a));
    return { light: "today", dof: 0, focus: Rd(-1, 1.8, RZ - 1.2), shadowR: 30, modern: [{ k: STOPBUS, p: gR(0, RZ), yaw: 0 }],
      people: [P("now1", gR(1.0, RZ - 4.5), "smile", 0), P("now2", gR(1.85, RZ - 4.7), "smile", 0)],
      cam: { pos: Rd(2.6 - 1.6 * u, 0.6, -3.8), look: Rd(0.3 - 0.5 * u, 1.6, RZ - 1.2), fov: 30, roll: -0.04 + 0.07 * u }, subjects: [["the bus", Rd(-0.5, 2.0, RZ - 1.2), 0.3], ["the children", Rd(1.4, 1.0, RZ - 3.1), 0.2]] }; },

  // ================= 5 State by state =================
  // So did every bus in America turn yellow overnight?: one yellow bus among the coloured ones on the road
  overnight: (s, f) => { const tt = t(f - s.a), gx = -10 + 5 * tt;
    return { light: "road", dof: 0, focus: Rd(gx, 1.8, RZ), shadowR: 50, buses: [bus(0, gx, "yellow"), bus(1, gx - 11.5, "purple"), bus(2, gx - 23, "red")],
      cam: { pos: Rd(gx + 8, 2.6, -3.5), look: Rd(gx - 5, 1.6, RZ + 0.3), fov: 30, roll: -0.03 + 0.05 * smooth(tt / 1.6) }, subjects: [["the yellow bus", Rd(gx + 2.4, 2.2, RZ - 1.2), 0.3]] }; },
  // Not even close.: the four coloured buses nose to camera, one yellow among them
  notclose: (s, f) => { const P4: Paint[] = ["purple", "yellow", "red", "white"], b = P4.map((p, k) => ({ k, p: gR(12 + k * 2.9, 20), yaw: PI / 2, paint: p }));
    return { light: "road", dof: 0, focus: Rd(16, 1.8, 16), shadowR: 40, buses: b,
      cam: kick(mv(s, f, { pos: Rd(11.6, 1.6, 5.4), look: Rd(16.3, 1.6, 16.5), fov: 32, roll: 0.04 }, { pos: Rd(12.2, 1.6, 6.4), look: Rd(16.3, 1.6, 16.5), fov: 32, roll: -0.02 }), f, W(37, "not"), 0.8),
      subjects: [["the buses", Rd(16.3, 2.0, 15.9), 0.3]] }; },
  // The conference couldn't make a law.: the men still at the table, Cyr standing at its end holding a paper (off to
  // screen right, so his head is in front of nobody's)
  nolaw: (s, f) => { const p = Rm(-1.55, 0, 1.3), { hand, card } = holdUp(p, "paper", f, s.a);
    return { light: "college", dof: 0, focus: Rm(-0.3, 1.3, CHAIR_Z), key: KEYL, cards: [card], people: [...TABLE_CAST("nervous").map((q) => ({ ...q, eyes: 0 })), P("cyr", p, "nervous", 0, { hw: [hand], eyes: 0 })],
      cam: mv(s, f, { pos: Rm(0.3, 1.7, -3.1), look: Rm(-0.45, 1.2, 2.4), fov: 32, roll: 0.03 }, { pos: Rm(0.1, 1.7, -2.7), look: Rm(-0.45, 1.2, 2.4), fov: 32, roll: -0.02 }),
      subjects: [["Cyr", head(p), 0.25], ["the officials", Rm(0.2, 1.5, CHAIR_Z), 0.3]] }; },
  // Each state decided for itself.: one official holds up the map, the states in all sorts of colours
  eachstate: (s, f) => { const p = Rm(0.9, 0, 1.3), hand = add(p, -0.55, 1.2, -0.2), card: Card = { kind: "pgEach", p: add(hand, -0.14, 0.27, -0.03), spin: 0.03, s: 1.2 };
    return { light: "college", dof: 0.3, focus: head(p), key: KEYL, cards: [card], people: [P("off2", p, "smile", -1, { hw: [hand] })],
      cam: mv(s, f, { pos: add(p, 0.2, 1.5, -3.6), look: add(p, -0.35, 1.35, 0), fov: 30, roll: 0.03 }, { pos: add(p, 0.0, 1.5, -3.1), look: add(p, -0.35, 1.35, 0), fov: 30, roll: -0.02 }),
      subjects: [["the official", head(p), 0.25], ["the map", card.p, 0.3]] }; },
  // Utah didn't even wait.: Utah marked
  utah: bshot("utah", bpx(380, 430), 1.9, 0.4, 30, W(38, "utah")),
  // It adopted the standards before the final report came out...: an official with THE STANDARDS beside a yellow bus
  utah2: (s, f) => { const m = gR(1.95, -1.2), hand = add(m, -0.55, 1.15, -0.2), card: Card = { kind: "pgStds", p: add(hand, -0.14, 0.27, -0.03), spin: -0.03, s: 1.2 };
    return { light: "road", dof: 0, focus: head(m), shadowR: 40, buses: [bus(0, 0, "yellow")], cards: [card], people: [P("off5", m, "smile", -1, { hw: [hand] })],
      cam: mv(s, f, { pos: Rd(1.6, 1.8, -6.0), look: Rd(-0.3, 1.2, 6), fov: 32, roll: 0.03 }, { pos: Rd(1.2, 1.75, -5.2), look: Rd(-0.3, 1.2, 6), fov: 32, roll: -0.02 }),
      subjects: [["the official", head(m), 0.25], ["the standards", card.p, 0.3], ["the bus", Rd(-0.5, 2.0, RZ - 1.2), 0.3]] }; },
  // ...and state after state followed.: the map going yellow
  // ...and state after state followed.: a line of yellow buses, one after another down the road
  spread: (s, f) => { const tt = t(f - s.a), gx = 2 - 5 * tt, b: BusSt[] = [0, 1, 2, 3].map((k) => bus(k, gx + 10.8 * k, "yellow", PI));
    return { light: "road", dof: 0, focus: Rd(gx + 6, 1.8, RZ), shadowR: 60, buses: b,
      cam: mv(s, f, { pos: Rd(gx - 12, 6.0, RZ - 13.5), look: Rd(gx + 6, 1.2, RZ), fov: 32, roll: 0.03 }, { pos: Rd(gx - 11, 5.4, RZ - 12.6), look: Rd(gx + 6, 1.2, RZ), fov: 32, roll: -0.02 }),
      subjects: [["the first bus", Rd(gx - 1.0, 2.0, RZ - 1.2), 0.3]] }; },
  // Years later, a Blue Bird executive put it this way...: the executive (his own navy suit, a yellow tie) stands in front
  // of the depot's front row, the noses of the buses behind him, his face to the camera; the camera drifts slowly in
  industry: (s, f) => { const e = gR(DEPOT.x + 1.8, DEPOT.z - 7.0);
    return { light: "today", dof: 0.2, focus: head(e), shadowR: 50, modern: DEPOT_ALL(), people: [P("exec", e, "talk", 0)],
      // square on, centred on the gap he stands in: the frame's edges fall in the gaps two buses out on each side (half
      // width 6.5-7.2 m at the front signs, 10-11 m off), so no front sign is cut by an edge
      cam: mv(s, f, { pos: add(e, 0, 1.6, -7.2), look: add(e, 0, 1.75, 4), fov: 40, roll: 0.02 }, { pos: add(e, 0, 1.6, -6.2), look: add(e, 0, 1.75, 4), fov: 40, roll: -0.015 }),
      subjects: [["the executive", head(e), 0.25], ["the buses", Rd(DEPOT.x, 2.2, DEPOT.z - 1), 6]] }; },
  // But one state held out.: a Minnesota official (his own grey fedora) holds up the MINNESOTA map at the roadside, an
  // orange bus parked behind him
  minn: (s, f) => { const p = gR(22, 2.0), { card, hands } = holdPg(p, "pgMinn", 1.35);
    return { light: "road", dof: 0.2, focus: head(p), shadowR: 40, cards: [card], modern: [{ k: STOPBUS, p: gR(24.5, RZ + 1.0), yaw: PI - 0.35, paint: "orange" }],
      people: [P("mnoff", p, "smile", 0, { hw: hands })],
      cam: kick(mv(s, f, { pos: add(p, 1.1, 1.3, -5.2), look: add(p, 0.3, 1.05, 3), fov: 32, roll: -0.03 }, { pos: add(p, 0.8, 1.3, -4.5), look: add(p, 0.3, 1.05, 3), fov: 32, roll: 0.02 }), f, W(40, "minnesota"), 0.7),
      subjects: [["the official", head(p), 0.25], ["the map", card.p, 0.3]] }; },
  // ...Minnesota Golden Orange...: an orange bus of the later kind on the road
  orangebus: (s, f) => { const tt = t(f - s.a), bx = -18 + 5 * tt;
    return { light: "road", dof: 0, focus: Rd(bx + 1.5, 1.8, RZ), shadowR: 50, modern: [{ k: STOPBUS, p: gR(bx, RZ), yaw: 0, paint: "orange" }],
      cam: { pos: Rd(bx + 9, 1.2, -1.6), look: Rd(bx + 0.4, 2.0, RZ), fov: 30, roll: -0.03 + 0.05 * smooth(tt / 2) }, subjects: [["the bus", Rd(bx + 1.0, 2.2, RZ - 1.2), 0.3]] }; },
  // ...until the 1970s, when it became the last state to switch.: the same kind of bus, yellow now
  lastswitch: (s, f) => { const tt = t(f - s.a), bx = 8 - 4 * tt;
    return { light: "today", dof: 0, focus: Rd(bx, 1.8, RZ), shadowR: 50, modern: [{ k: STOPBUS, p: gR(bx, RZ), yaw: PI }],
      cam: { pos: Rd(bx - 9, 1.3, -1.2), look: Rd(bx - 0.4, 2.0, RZ), fov: 30, roll: 0.03 - 0.05 * smooth(tt / 2) }, subjects: [["the bus", Rd(bx - 1.0, 2.2, RZ - 1.2), 0.3]] }; },

  // ================= 6 Everything else changed =================
  // The color stuck.: today's bus parked nose-on, children boarding at its door (the door side, from the front quarter)
  stuck: (s, f) => { const n1 = add(LOT, 1.62, 0, -1.85);
    return { light: "today", dof: 0, focus: add(n1, 0, 1.0, 0), shadowR: 40, modern: [lotBus()],
      people: [P("now1", n1, "smile", 1, { hw: [add(LOT, 1.24, 1.0, -1.42)] }), P("now2", add(LOT, 2.45, 0, -2.55), "smile", 1), P("k3", add(LOT, 3.3, 0, -2.1), "smile", 0)],
      cam: mv(s, f, { pos: add(LOT, 7.2, 1.5, -9.8), look: add(LOT, 1.4, 1.5, -2.0), fov: 32, roll: 0.03 }, { pos: add(LOT, 6.4, 1.6, -8.8), look: add(LOT, 1.4, 1.5, -2.0), fov: 32, roll: -0.02 }),
      subjects: [["the bus", Rd(LOT[0], 2.2, LOT[2] - 3.6), 0.2], ["the children", add(n1, 0, 1.0, 0), 0.2]] }; },
  // Almost everything else about the bus kept changing.: round the bus
  changing: (s, f) => ({ light: "today", dof: 0, focus: Rd(LOT[0], 1.8, LOT[2]), shadowR: 40, modern: [lotBus()],
    cam: orbit(s, f, Rd(LOT[0], 1.6, LOT[2] - 1), [-60, -20], [13, 12], [1.0, 1.6], 32, [0.04, -0.03]), subjects: [["the bus", Rd(LOT[0], 2.2, LOT[2] - 3.6), 0.2]] }),
  // In 1974, Congress ordered federal safety rules just for school buses.: a member of Congress (tan suit, wide red tie)
  // holds up the 1974 rules in front of a bus parked nose-on at the roadside (away from the schoolhouse, whose sign would
  // be cut by the frame)
  y1974: (s, f) => { const p = gR(30, 2.3), { card, hands } = holdPg(p, "pg1974", 1.35);
    return { light: "today", dof: 0.2, focus: head(p), shadowR: 40, cards: [card], modern: [{ k: STOPBUS, p: gR(32.6, RZ + 1.6), yaw: PI / 2 - 0.25 }],
      people: [P("rep", p, "smile", 0, { hw: hands })],
      cam: kick(mv(s, f, { pos: add(p, 0.6, 1.3, -5.6), look: add(p, 1.4, 1.1, 3), fov: 32, roll: 0.03 }, { pos: add(p, 0.4, 1.3, -4.9), look: add(p, 1.4, 1.1, 3), fov: 32, roll: -0.02 }), f, W(42, "1974"), 0.7),
      subjects: [["the congressman", head(p), 0.25], ["the rules", card.p, 0.3]] }; },
  // And in 1977 came tall padded seats, set close together...: the board's drawing of the seats
  seats: (s, f) => { const C0: V3 = Rd(60, 0.7, 30), tt = t(f - s.a), bob = (k: number) => 0.012 * Math.sin(tt * 8 + k * 1.9);
    const kid = (who: string, x: number, row: number, k: number, expr: Expr = "smile"): Person3 => P(who, add(C0, x, 0.84 + bob(k), CABIN.rows[row] + 0.3), expr, x > 0 ? -1 : 1, { mode: "sit", seated: true, air: true });
    return { light: "road", dof: 0.2, focus: add(C0, 0, 1.4, 0.3), shadowR: 20, cabin: C0,
      people: [kid("now1", 0.99, 0, 0), kid("k2", 0.45, 0, 1), kid("k1", -0.45, 0, 2), kid("now2", -0.99, 0, 3), kid("k4", 0.72, 1, 4), kid("k3", -0.18 - 0.54, 1, 5), kid("k5", 0.45, 2, 6)],
      cam: kick(mv(s, f, { pos: add(C0, 0.5, 2.7, -4.3), look: add(C0, 0, 1.05, 0.6), fov: 34, roll: 0.02 }, { pos: add(C0, 0.15, 2.45, -3.6), look: add(C0, 0, 1.1, 0.6), fov: 34, roll: -0.02 }), f, W(42, "1977"), 0.7),
      subjects: [["the children", add(C0, 0, 1.5, -0.1), 0.6]] }; },
  // ...like eggs in a carton.: in on the egg carton
  eggs: bshot("seats", bpx(1050, 500), 1.5, 0.3, 30, W(42, "eggs")),
  // Buses got flashing red warning lights...: today's bus head-on, its red lamps flashing
  flash: (s, f) => ({ light: "today", dof: 0.2, focus: Rd(LOT[0], 2.6, LOT[2] - 3.5), shadowR: 40, modern: [lotBus({ flash: blinkOn(f) })],
    cam: mv(s, f, { pos: Rd(LOT[0] + 1.8, 1.9, LOT[2] - 9.5), look: Rd(LOT[0], 2.4, LOT[2] - 3.5), fov: 30, roll: -0.03 }, { pos: Rd(LOT[0] + 1.4, 2.0, LOT[2] - 8.5), look: Rd(LOT[0], 2.4, LOT[2] - 3.5), fov: 30, roll: 0.02 }),
    subjects: [["the lamps", Rd(LOT[0] + 0.93, 3.14, LOT[2] - 3.5), 0.1]] }),
  // ...and a stop arm that swings out from the side.: the driver's side, the stop arm swinging out, a child waiting on the
  // roadside just ahead of it (the arm is there for her)
  stoparm: (s, f) => { const bp = gR(-40, RZ), arm = swing(f, W(43, "swings"), 14), ap = add(bp, 1.0, 1.72, -1.25);
    return { light: "today", dof: 0.3, focus: ap, shadowR: 30, modern: [{ k: STOPBUS, p: bp, yaw: 0, flash: blinkOn(f), arm }], people: [P("now2", add(bp, 1.8, 0, -3.6), "smile", 1)],
      cam: mv(s, f, { pos: add(bp, 10.0, 1.8, -2.6), look: add(bp, 0.5, 1.6, -1.3), fov: 30, roll: 0.03 }, { pos: add(bp, 9.0, 1.8, -2.4), look: add(bp, 0.5, 1.6, -1.3), fov: 30, roll: -0.02 }),
      subjects: [["the stop arm", add(ap, 0, 0, -0.36 * arm), 0.1]] }; },
  // In 1992, federal rules required a stop arm on every new school bus.: the bus stopped, arm out, two children by it
  y1992: (s, f) => { const bp = gR(-40, RZ), c = gR(-37.2, 2.4);
    return { light: "today", dof: 0.2, focus: add(bp, 1.0, 1.7, -1.6), shadowR: 40, modern: [{ k: STOPBUS, p: bp, yaw: 0, flash: blinkOn(f), arm: 1 }],
      people: [P("now1", c, "smile", 1), P("now2", gR(-36.4, 2.1), "smile", 1)],
      cam: mv(s, f, { pos: add(bp, 13.0, 1.7, -4.2), look: add(bp, 1.6, 1.4, -2.0), fov: 30, roll: -0.03 }, { pos: add(bp, 12.0, 1.7, -3.9), look: add(bp, 1.6, 1.4, -2.0), fov: 30, roll: 0.02 }),
      subjects: [["the stop arm", add(bp, 1.0, 1.72, -1.6), 0.1], ["the children", head(c, 1.0), 0.2]] }; },
  // Then came the crossing arm, which swings out in front of the bumper...: the bus head-on, the arm swinging toward us
  // (it is fully out as "crossing arm" is said, in the first third of the shot; the camera low at the side, so the arm
  // runs across the frame instead of pointing at the lens)
  cross: (s, f) => { const cross = swing(f, W(44, "crossing") - 4, 14), pv = add(LOT, 0.95, 0.68, -3.74);
    return { light: "today", dof: 0.2, focus: add(pv, 0, 0, -0.9 * cross), shadowR: 30, modern: [lotBus({ flash: blinkOn(f), cross })],
      cam: mv(s, f, { pos: add(LOT, 7.4, 1.0, -7.0), look: add(pv, -0.4, -0.1, -0.9), fov: 24, roll: 0.03 }, { pos: add(LOT, 6.8, 1.05, -6.4), look: add(pv, -0.4, -0.1, -0.9), fov: 24, roll: -0.02 }),
      subjects: [["the crossing arm", add(pv, 0, 0, -1.0 * cross), 0.1]] }; },
  // ...so children crossing in front of the bus stay where the driver can see them.: two children cross well out in front
  // (the camera at the arm's side and high, aimed low enough that the bus roof stays under the END chapter tag that comes
  // in over the last 10 frames; the children walk slowly, well right of the arm's tip)
  crosskids: (s, f) => { const tt = t(f - s.a), z = LOT[2] - 3.74 - 2.6;
    return { light: "today", dof: 0, focus: Rd(LOT[0], 1.2, z), shadowR: 40, modern: [lotBus({ flash: blinkOn(f), cross: 1 })],
      people: [walker("now1", LOT[0] - 2.9, roadY(LOT[0], z), z, 0.85, tt, "smile"), walker("now2", LOT[0] - 3.8, roadY(LOT[0], z), z - 0.4, 0.85, tt, "smile")],
      cam: mv(s, f, { pos: Rd(LOT[0] + 8.5, 3.6, LOT[2] - 12.5), look: Rd(LOT[0] + 0.2, 1.25, LOT[2] - 5.4), fov: 30, roll: -0.02 }, { pos: Rd(LOT[0] + 7.9, 2.8, LOT[2] - 11.8), look: Rd(LOT[0] + 0.2, 1.25, LOT[2] - 5.4), fov: 30, roll: 0.02 }),
      subjects: [["the children", Rd(LOT[0] - 2.1 + 0.85 * tt, 1.0, z), 0.2], ["the crossing arm", add(LOT, 0.95, 0.68, -4.6), 0.1]] }; },

  // ================= END The twist =================
  // But here's the twist.: today: a yellow bus at the stop, a child climbing aboard
  twist: (s, f) => { const DX = SB - 1.56, n1 = gR(DX + 0.3, DOOR_Z - 0.42);
    return { light: "today", dof: 0.4, focus: add(n1, 0, 1, 0), modern: [{ k: STOPBUS, p: gR(SB, RZ), yaw: PI }],
      people: [P("now1", n1, "smile", -1, { hw: [Rd(DX, 1.0, DOOR_Z - 0.03)] }), P("now2", gR(DX + 1.2, DOOR_Z - 0.9), "smile", -1)],
      cam: kick(mv(s, f, { pos: Rd(DX + 5.2, 1.9, -3.2), look: Rd(DX + 0.4, 1.3, DOOR_Z + 0.6), fov: 32, roll: -0.04 }, { pos: Rd(DX + 4.6, 1.9, -2.7), look: Rd(DX + 0.4, 1.3, DOOR_Z + 0.6), fov: 32, roll: 0.03 }), f, W(45, "twist"), 0.9),
      subjects: [["the bus", Rd(SB, 2.2, DOOR_Z), 0.3], ["the child", head(n1, 1.0), 0.2]] }; },
  // No federal law says a school bus has to be yellow.: today's bus, low, the camera sliding along it
  nofed: (s, f) => { const u = smooth((f - s.a) / (s.b - s.a));
    return { light: "today", dof: 0, focus: Rd(-1, 1.8, RZ - 1.2), shadowR: 40, modern: [{ k: STOPBUS, p: gR(0, RZ), yaw: 0 }],
      cam: { pos: Rd(-6 + 3 * u, 0.7, -3.2), look: Rd(-0.4, 2.0, RZ - 1.2), fov: 32, roll: 0.04 - 0.06 * u }, subjects: [["the bus", Rd(-0.5, 2.2, RZ - 1.2), 0.3]] }; },
  // The National Highway Traffic Safety Administration only recommends it, in a guideline.: the board: RECOMMENDED
  recommends: bshot("law", bpx(650, 650), 2.2, 0.4, 30, W(47, "recommends")),
  // The states make the rules.: two state officials, each with a STATE RULES book, at the nose of today's bus
  staterules: (s, f) => { const u = add(LOT, 1.9, 0, -5.2), v = add(LOT, -1.9, 0, -5.2), ha = add(u, 0.45, 1.2, -0.2), hb = add(v, -0.45, 1.2, -0.2);
    return { light: "today", dof: 0, focus: add(LOT, 0, 1.4, -5.2), shadowR: 40, modern: [lotBus()],
      people: [P("man", u, "smile", -1, { hw: [ha], eyes: 0 }), P("insp", v, "smile", 1, { hw: [hb], eyes: 0 })],
      cards: [{ kind: "rules", p: add(ha, 0, 0.24, -0.03), spin: 0.04, s: 1.25 }, { kind: "rules", p: add(hb, 0, 0.24, -0.03), spin: -0.04, s: 1.25 }],
      cam: mv(s, f, { pos: add(LOT, 1.2, 2.4, -12.5), look: add(LOT, 0, 1.35, -4.5), fov: 30, roll: 0.03 }, { pos: add(LOT, 0.8, 2.3, -11.6), look: add(LOT, 0, 1.35, -4.5), fov: 30, roll: -0.02 }),
      subjects: [["the officials", head(u), 0.25], ["the officials", head(v), 0.25], ["the bus", add(LOT, 0, 2.6, -3.6), 0.2]] }; },
  // And yet, about half a million yellow school buses...: the depot, wide, the camera rising
  depot: (s, f) => { const u = smooth((f - s.a) / (s.b - s.a));
    return { light: "today", dof: 0, focus: Rd(DEPOT.x, 1.5, DEPOT.z + 10), shadowR: 70, modern: DEPOT_ALL(),
      cam: { pos: Rd(DEPOT.x - 12 + 6 * u, 4 + 6 * u, DEPOT.z - 13), look: Rd(DEPOT.x, 1.2, DEPOT.z + 12), fov: 34, roll: -0.04 + 0.07 * u }, subjects: [["the buses", Rd(DEPOT.x, 2.6, DEPOT.z + 6), 12]] }; },
  // ...still carry around 26 million children every school day...: children climbing aboard at the stop
  kids26: (s, f) => { const DX = SB - 1.56, n1 = gR(DX + 0.3, DOOR_Z - 0.42);
    return { light: "today", dof: 0.3, focus: add(n1, 0, 1, 0), modern: [{ k: STOPBUS, p: gR(SB, RZ), yaw: PI }],
      people: [P("now1", n1, "smile", -1, { hw: [Rd(DX, 1.0, DOOR_Z - 0.03)] }), P("now2", gR(DX + 1.0, DOOR_Z - 0.8), "smile", -1), P("k3", gR(DX + 1.9, DOOR_Z - 0.6), "smile", 0)],
      cam: mv(s, f, { pos: Rd(DX - 3.2, 1.6, -3.4), look: Rd(DX + 0.6, 1.3, DOOR_Z + 0.4), fov: 32, roll: 0.03 }, { pos: Rd(DX - 2.8, 1.6, -2.9), look: Rd(DX + 0.6, 1.3, DOOR_Z + 0.4), fov: 32, roll: -0.02 }),
      subjects: [["the children", head(n1, 1.0), 0.2]] }; },
  // ...in the color picked from one wall...: the wall of strips, the frame round the one
  onewall: (s, f) => ({ light: "strips", dof: 0, focus: SP(PICK), key: KEYL, ring: true,
    cam: mv(s, f, { pos: Rm(0.6, 1.6, -1.4), look: Rm(0.3, 1.6, 3.9), fov: 32, roll: 0.03 }, { pos: Rm(0.8, 1.65, -0.6), look: Rm(0.5, 1.65, 3.9), fov: 32, roll: -0.02 }), subjects: [["the picked strip", SP(PICK), 0.05]] }),
  // ...in one room, in 1939.: the conference room, everyone round the table
  oneroom2: (s, f) => ({ light: "college", dof: 0.2, focus: Rm(0.2, 1.3, CHAIR_Z), key: KEYL, people: [...TABLE_CAST("smile"), P("cyr", Rm(0.2, 0, 1.15), "smile", 0)],
    cam: mv(s, f, { pos: Rm(0.55, 2.0, -3.6), look: Rm(0.2, 1.15, 2.4), fov: 34, roll: -0.03 }, { pos: Rm(0.25, 1.95, -3.0), look: Rm(0.2, 1.15, 2.4), fov: 34, roll: 0.02 }),
    subjects: [["Cyr", head(Rm(0.2, 0, 1.15)), 0.25]] }),
  // 50 years later, in 1989, Frank Cyr went back to Teachers College...: the old Cyr in the conference room, the table laid
  lunch: (s, f) => { const c = Rm(0.2, 0, 1.15);
    return { light: "college", dof: 0.3, focus: head(c), key: KEYL, people: [P("cyrold", c, "smile", 0), sitAt("insp", -0.6, "smile", 1), sitAt("man", 1.0, "smile", -1)],
      cam: mv(s, f, { pos: Rm(0.45, 1.7, -2.6), look: Rm(0.2, 1.3, 1.8), fov: 32, roll: 0.03 }, { pos: Rm(0.2, 1.7, -2.0), look: Rm(0.2, 1.3, 1.8), fov: 32, roll: -0.02 }),
      subjects: [["Cyr", head(c), 0.25]] }; },
  // ...for a lunch marking 50 years since the conference.: the old Cyr, close, smiling
  lunch2: (s, f) => { const c = Rm(0.2, 0, 1.15);
    return { light: "college", dof: 0.8, focus: head(c), key: KEYL, closeup: true, people: [P("cyrold", c, "smile", 1)], cam: close(s, f, c, 1, -1, 28), subjects: [["Cyr", head(c), 0.25]] }; },
  // He spent his last years in Stamford, a small town in the...: the village street, Cyr near the camera in front of his
  // blue-grey house across the road, the ochre house and the white church with its steeple to the right, wooded hills over
  // the roofs (the steeple well right of the pill)
  stamford: (s, f) => { const c = CYV;
    return { light: "road", village: true, dof: 0, focus: head(c), shadowR: 60, people: [P("cyrold", c, "smile", 1, { eyes: 0 })],
      cam: mv(s, f, { pos: Rd(VX - 4.0, 1.4, -14.5), look: Rd(VX - 4.6, 3.6, 15), fov: 38, roll: 0.02 }, { pos: Rd(VX - 3.7, 1.42, -13.6), look: Rd(VX - 4.6, 3.6, 15), fov: 38, roll: -0.015 }),
      subjects: [["Cyr", head(c), 0.25], ["the town", Rd(VX + 1, 2.5, 14), 4]] }; },
  // ...Catskill Mountains of New York.: closer on Cyr, turned to screen left past the end of his house, so the wooded
  // hills fill the field behind him
  catskill: (s, f) => { const c = CYV;
    return { light: "road", village: true, dof: 0.3, focus: head(c), shadowR: 30, people: [P("cyrold", c, "smile", 1, { eyes: 0 })],
      cam: mv(s, f, { pos: Rd(VX - 4.05, 1.3, -9.45), look: Rd(VX + 2.47, 2.3, 2.94), fov: 30, roll: -0.025 }, { pos: Rd(VX - 3.75, 1.33, -9.0), look: Rd(VX + 2.47, 2.3, 2.94), fov: 30, roll: 0.02 }),
      subjects: [["Cyr", head(c), 0.25], ["the hills", Rd(VX + 75, 34, 150), 20]] }; },
  // The same town that, back in the 1930s, ran purple school buses.: the purple bus again, close along its side
  purple2: (s, f) => { const u = smooth((f - s.a) / (s.b - s.a));
    return { light: "road", dof: 0, focus: Rd(SB, 2.0, DOOR_Z), buses: [bus(0, SB, "purple", PI)],
      cam: { pos: Rd(SB + 8.0 - 2.0 * u, 0.8, DOOR_Z - 7.5), look: Rd(SB - 0.4, 2.1, DOOR_Z + 1.5), fov: 32, roll: 0.04 - 0.07 * u }, subjects: [["the bus", Rd(SB + 0.4 * u, 2.0, DOOR_Z), 0.3]] }; },
  // He died there in 1995, at 95 years old.: the empty wall of strips, slow
  died: (s, f) => ({ light: "strips", dof: 0, focus: Rm(0, 1.6, 3.9), key: KEYL,
    cam: mv(s, f, { pos: Rm(-0.3, 1.5, -2.6), look: Rm(0.0, 1.6, 3.9), fov: 32, roll: -0.02 }, { pos: Rm(-0.2, 1.55, -1.9), look: Rm(0.0, 1.6, 3.9), fov: 32, roll: 0.01 }), subjects: [["the wall", SP(12), 0.1]] }),
  // And he always said the color everyone calls school bus yellow...: Cyr holds up the strip and smiles at it
  orange: (s, f) => { const { hand, card } = holdUp(CO, "strip", f, s.a);
    return { light: "office", dof: 0.7, focus: head(CO), key: KEYL, cards: [card], people: [P("cyr", CO, "smile", 1, { hw: [hand] })],
      cam: mv(s, f, { pos: add(CO, 0.2, 1.5, -3.6), look: add(CO, -0.15, 1.38, 0), fov: 30, roll: 0.04 }, { pos: add(CO, 0.05, 1.48, -3.0), look: add(CO, -0.15, 1.38, 0), fov: 30, roll: -0.03 }),
      subjects: [["Cyr", head(CO), 0.25], ["the strip", card.p, 0.1]] }; },
  // ...looked more orange to him.: in on the strip in his hand
  orangeclose: (s, f) => { const { hand, card } = holdUp(CO, "strip", f, s.a - 12);
    return { light: "office", dof: 0.8, focus: card.p, key: KEYL, cards: [card], closeup: true, people: [P("cyr", CO, "smile", 1, { hw: [hand] })],
      cam: kick(snap(add(card.p, 0.5, 0.05, -1.7), add(card.p, 0.15, -0.05, 0), f, s.a, { fov: 30, roll: 0.04 }, 1.5, 6), f, W(52, "orange"), 0.8),
      subjects: [["the strip", card.p, 0.1]] }; },
  // If you liked this one, subscribe.: Cyr by the yellow bus again, from the other side
  sub2: (s, f) => ({ light: "road", dof: 0.3, focus: head(CY), shadowR: 40, buses: [SUBBUS], people: [P("cyr", CY, "smile", 1)],
    cam: mv(s, f, { pos: add(CY, 1.5, 1.7, -5.6), look: add(CY, -1.9, 1.5, 2), fov: 30, roll: -0.02 }, { pos: add(CY, 1.3, 1.65, -5.1), look: add(CY, -1.9, 1.5, 2), fov: 30, roll: 0.01 }),
    subjects: [["Cyr", head(CY), 0.25]] }),
  // So what do you see?: the picked strip, close
  see: (s, f) => ({ light: "strips", dof: 0.3, focus: SP(PICK), key: KEYL, ring: true,
    cam: mv(s, f, { pos: Rm(stripAt(PICK)[0] - 0.3, 1.9, 2.3), look: SP(PICK), fov: 28, roll: 0.03 }, { pos: Rm(stripAt(PICK)[0] - 0.15, 1.92, 2.7), look: SP(PICK), fov: 28, roll: -0.02 }), subjects: [["the picked strip", SP(PICK), 0.05]] }),
  // Yellow...: the yellow bus at first light
  yellowq: (s, f) => { const tt = t(f - s.a), bx = -4 + 2.5 * tt;
    return { light: "dawn", dof: 0, focus: Rd(bx + 2, 1.9, RZ), shadowR: 40, buses: [bus(0, bx, "yellow")],
      cam: { pos: Rd(bx + 9, 1.4, 0.6), look: Rd(bx + 1.5, 2.0, RZ), fov: 30, roll: 0.03 }, subjects: [["the bus", Rd(bx + 2.45, 2.2, RZ - 1.2), 0.3]] }; },
  // ...or orange?: Cyr with the strip, close, smiling
  orangeq: (s, f) => { const { hand, card } = holdUp(CO, "strip", f, s.a - 12);
    return { light: "office", dof: 0.7, focus: head(CO), key: KEYL, cards: [card], closeup: true, people: [P("cyr", CO, "grin", 1, { hw: [hand] })],
      cam: kick(close(s, f, CO, 1, -1, 30), f, W(54, "orange"), 0.8), subjects: [["Cyr", head(CO), 0.25], ["the strip", card.p, 0.1]] }; },
  // under the end card (not seen): the empty wall, slow
  endcard: (s, f) => ({ light: "strips", dof: 0, focus: Rm(0, 1.6, 3.9), key: KEYL,
    cam: mv(s, f, { pos: Rm(0.4, 1.5, -2.6), look: Rm(0.0, 1.6, 3.9), fov: 32, roll: 0.02 }, { pos: Rm(0.3, 1.55, -1.9), look: Rm(0.0, 1.6, 3.9), fov: 32, roll: -0.01 }) }),
};

// Long-form thumbnail concepts (Dec 31, 2026; PRODUCTION.md "Long-form title and thumbnail"): a story shot held at one frame.
const heldAt = (g: string, u: number) => { const k = SHOTS.find((x) => x.g === g)!; return SPECS[g](k, Math.round(k.a + u * (k.b - k.a))); };
/** 1: Cyr in front of the wall of 50 paint strips ("One of their jobs was to pick the color...") */
SPECS.thumb = () => heldAt("pickwall", 0.5);
/** 2: the row of white, red, yellow and purple buses nose-on ("Not even close.") */
SPECS.thumb2 = () => heldAt("notclose", 0.5);
/** 3: Cyr beside a yellow bus at the school ("If you like weird history, subscribe.", the card is not drawn here) */
SPECS.thumb3 = () => heldAt("sub1", 0.5);

/** every shot is hand-held: a slow sway on top of its move */
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, sw = SHAKE.sway * 0.0026 * Math.min(d, 60);
  return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
/** a sideways blur on the cuts that whip (chapter openings and the sharpest turns) */
const WHIP = new Set(["hack", "prairie", "grant", "strips", "overnight", "stuck", "twist", "remember", "laugh", "thecolor", "camo", "flash", "kids26", "lunch"]);
export const whipAt = (s: ShotDef, f: number) => (WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0);

// ---------------- name tags and stamps (16:9: top of the frame, clear of the captions) ----------------
export type Item = { key: string; kind: "stamp" | "pill" | "call"; text: string; sub?: string; f0: number; f1: number; y: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const DARK = "#2f2a3a", RED = "#e0332e", GREEN = "#2f9a57", YEL = "#f2a61c";
export const ITEMS = (): Item[] => ([
  { key: "a1939", kind: "stamp", text: "APRIL 1939", f0: W(0, "april"), f1: B("wall0"), y: 15, rot: -3, bg: DARK, fg: "#ffffff", size: 96 },
  { key: "hack", kind: "stamp", text: "KID HACK", f0: W(5, "kid"), f1: B("hack"), y: 15, rot: 3, bg: YEL, fg: "#1c1a20", size: 96 },
  { key: "wy", kind: "pill", text: "WYOMING", f0: W(13, "wyoming"), f1: B("wyoming"), y: 15, size: 72 },
  { key: "5st", kind: "stamp", text: "5 STATES", f0: W(13, "5"), f1: B("rwb"), y: 15, rot: -3, bg: RED, fg: "#ffffff", size: 96 },
  { key: "20", kind: "stamp", text: "20 MPH", f0: W(14, "20"), f1: B("slow") - 10, y: 15, rot: 3, bg: DARK, fg: "#ffffff", size: 100 },
  { key: "cyr", kind: "pill", text: "FRANK W. CYR", sub: "born 1900, Nebraska", f0: W(16, "frank"), f1: B("cyr"), y: 15, size: 68 },
  { key: "chap", kind: "pill", text: "CHAPPELL, NEBRASKA", f0: W(17, "chappell"), f1: B("chappell"), y: 15, size: 64 },
  { key: "tc", kind: "pill", text: "TEACHERS COLLEGE", sub: "Columbia University", f0: W(17, "teachers"), f1: B("professor"), y: 15, size: 64 },
  { key: "kan", kind: "pill", text: "KANSAS", f0: W(19, "kansas"), f1: B("wagon"), y: 15, size: 72 },
  { key: "5000", kind: "stamp", text: "$5,000", f0: W(22, "$5,000"), f1: B("grant"), y: 15, rot: -3, bg: GREEN, fg: "#ffffff", size: 110 },
  { key: "gd", kind: "pill", text: "GRACE DODGE ROOM", f0: W(24, "grace"), f1: B("dodge"), y: 15, size: 64 },
  { key: "7d", kind: "stamp", text: "7 DAYS", f0: W(24, "7"), f1: B("days"), y: 15, rot: 3, bg: DARK, fg: "#ffffff", size: 100 },
  { key: "safety", kind: "stamp", text: "SAFETY", f0: W(26, "safety"), f1: B("safetyq"), y: 15, rot: -3, bg: RED, fg: "#ffffff", size: 100 },
  { key: "44", kind: "stamp", text: "44 STANDARDS", f0: W(28, "44"), f1: B("std44"), y: 15, rot: 3, bg: DARK, fg: "#ffffff", size: 90 },
  { key: "50", kind: "stamp", text: "50 SHADES", f0: W(30, "50"), f1: B("range"), y: 15, rot: -3, bg: YEL, fg: "#1c1a20", size: 96 },
  { key: "mn", kind: "pill", text: "MINNESOTA", sub: "golden orange until the 1970s", f0: W(40, "golden"), f1: B("orangebus"), y: 15, size: 68 },
  { key: "1992", kind: "pill", text: "1992", sub: "STOP ARMS", f0: W(43, "1992"), f1: B("y1992"), y: 15, size: 76 },
  { key: "26m", kind: "stamp", text: "26 MILLION KIDS", f0: W(48, "26"), f1: B("kids26"), y: 15, rot: 3, bg: YEL, fg: "#1c1a20", size: 86 },
  { key: "1989", kind: "stamp", text: "1989", f0: W(49, "1989"), f1: B("lunch"), y: 15, rot: -3, bg: DARK, fg: "#ffffff", size: 110 },
  { key: "stam", kind: "pill", text: "STAMFORD, N.Y.", f0: W(50, "stamford"), f1: B("catskill"), y: 15, size: 68 },
] as Item[]).filter((i) => i.f1 > i.f0);
/** caption words that a label says at the same moment in the same place are left out of the captions (none: the labels
 *  sit at the top of the frame, the captions at the bottom) */
export const CAPTION_MUTE: [number, number][] = [];
void DESK; void ROOM; void DOOR_X;
