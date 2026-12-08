// The Claudette Colvin Short: every shot's camera, cast and props, frame by frame (house moving camera: nothing is still).
// Cuts come from the narration (timeline.ts), so re-timing the voice re-times the shots. Sets are in place.ts; in each,
// cameras usually sit on the -z side looking toward +z (world +x is screen LEFT).
// The bus (vehicles.ts) stands in its lane with yaw 0: its nose toward +x, its door side (+z) toward the far sidewalk, her
// window side (-z) toward the near one. Inside it, cameras look toward the back (-x) or across the aisle, never from
// behind the people sitting (they face the nose).
import { Expr } from "../bridge/toon";
import { V3, FPS, Rm, LANE, BUS, rowX, HER_ROW, MAP, ROOM, pagePt, COURT, WITNESS, CELL, BLACK, TABLE, DESK, EASEL } from "./place";
import type { PageKind } from "./dpaint";
import { CHARGE_Y } from "./dpaint";
import { DOOR } from "./vehicles";
import { SEG_TIMES, TOTAL, wordAt } from "./timeline";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
const A = (seg: number) => (seg === 0 ? 0 : Math.round(SEG_TIMES[seg][0] * FPS) - 2);
const W = (seg: number, w: string) => wordAt(seg, w);
const CUTS: [string, number][] = [
  ["hook", 0], ["busx", W(0, "segregation")], ["record", W(0, "arrest") - 4],
  ["street", A(1)], ["riding", W(1, "claudette") - 2],
  ["front", A(2)], ["giveup", W(2, "when") - 2],
  ["driver", A(3)], ["standoff", W(3, "white") - 2],
  ["fare", A(4)], ["right", W(4, "sitting") + 3],
  ["class", A(5)], ["names", W(5, "she") + 10], ["seat", W(5, "were") - 2],
  ["officers", A(6)], ["books", W(6, "books") - 2], ["off", W(6, "dragged") - 6], ["cell", W(6, "cell") - 6],
  ["charges", W(7, "with") + 27],
  ["verdict", A(8)], ["court", W(8, "third") + 1],
  ["parks", A(9)], ["boycott", W(9, "too") - 2], ["leaders", W(9, "leaders") - 1],
  ["plaintiffs", A(10)], ["testify", W(10, "3") - 4],
  ["judges", A(11) + 3], ["supreme", W(11, "and") - 3],
  ["gone", A(12)], ["record2", W(12, "record") + 2],
  ["court21", W(13, "82") - 1], ["cleared", W(13, "and") - 1], ["end", TOTAL - 104],
];
export const SHOTS: ShotDef[] = CUTS.map(([g, a], i) => ({ id: i + 1, g, a, b: i === CUTS.length - 1 ? TOTAL : CUTS[i + 1][1], k: "3d" as const }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type Person3 = { who: string; p: V3; expr: Expr; look?: number; headTilt?: number; facing?: -1 | 0 | 1; wave?: number; low?: boolean; extra?: boolean;
  march?: number; hw?: V3[]; s?: number; tilt?: number; mode?: "stand" | "sit" | "kneel" | "kneel2";
  /** lean: the upper body tipped about the hips (degrees, + = toward canvas right); eyes: 1 = shut */
  lean?: number; eyes?: number;
  /** really sitting (on a bus seat, a bunk, a chair): only then is mode "sit" right */
  seated?: boolean; air?: boolean; noShadow?: boolean;
  /** the way they face (a yaw: 0 = +z); set it for anyone a camera could get behind */
  heading?: number;
  /** in profile: step phase 0..1; mirror = moving toward -x; carry = a point both hands hold out to; stand + point = a
   *  figure standing side-on with one arm out at a point */
  side?: { phase: number; mirror: boolean; stride?: number; carry?: V3; stand?: boolean; point?: V3 } };
export type Book = { p: V3; rot: V3 };
export type St3 = {
  light: "street" | "bus" | "class" | "cell" | "court55" | "court56" | "scotus" | "court21" | "meeting" | "office" | "board";
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number;
  people?: Person3[]; subjects?: [string, V3, number][];
  bus?: { p: V3; yaw: number }; car?: { p: V3; yaw: number }; books?: Book[]; cuffs?: Book;
  /** the bus lamp's place along the bus (local x) for the shots inside it */
  bulbX?: number;
  page?: PageKind;
  /** the lamp lamp-lit shadows fall from */
  key?: V3;
};

// ---------------- helpers (the house kit) ----------------
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const expo = (u: number) => { const x = clamp01(u); return x >= 1 ? 1 : 1 - Math.pow(2, -9 * x); };
const L3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
type Shot = Partial<Cam> & { pos: V3; look: V3 };
const full = (c: Shot): Cam => ({ fov: 42, roll: 0, ...c });
const mix = (a: Cam, b: Cam, k: number): Cam => ({ pos: L3(a.pos, b.pos, k), look: L3(a.look, b.look, k), fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k });
const move = (a: Shot, b: Shot, f: number, f0: number, f1: number, ease: (u: number) => number = expo, creep = 0.0012): Cam => {
  const c = mix(full(a), full(b), ease((f - f0) / Math.max(1, f1 - f0)));
  const k = 1 - Math.exp(-creep * Math.max(0, f - f1));
  return { ...c, pos: L3(c.pos, c.look, k) };
};
const kick = (c: Cam, f: number, f0: number, k = 1): Cam => {
  if (f < f0 || f >= f0 + 7) return c;
  const e = f - f0, s = (e % 2 ? -1 : 1) * k * (1 - e / 7), d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]);
  const a = 0.012 * Math.max(1.2, Math.min(40, d));
  return { ...c, pos: [c.pos[0], c.pos[1] + a * s, c.pos[2] + 0.6 * a * s], roll: c.roll + 0.014 * s };
};
const t = (f: number) => f / FPS;
const P = (who: string, p: V3, expr: Expr, look = 0, extra: Partial<Person3> = {}): Person3 => ({ who, p, expr, look, ...extra });
/** someone walking in profile along x from x0 at v m/s */
const walker = (who: string, x0: number, y: number, z: number, v: number, tt: number, expr: Expr = "smile", extra: Partial<Person3> = {}): Person3 => {
  const d = Math.abs(v) * tt, p: V3 = [x0 + v * tt, y, z];
  return { who, p, expr, side: { phase: ((d / 1.6) % 1 + 1) % 1, mirror: v < 0, stride: Math.min(1.25, Math.abs(v) / 1.6) }, ...extra };
};
const add = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z];
const mv = (s: ShotDef, f: number, a: Shot, b: Shot) => move(a, b, f, s.a, s.b, smooth, 0);
/** a standing person's head */
const head = (p: V3, y = 1.5): V3 => add(p, 0, y, 0);
/** a seated person's head (the sit pose carries the head about 1.0 m over the seat; s scales it) */
const sHead = (p: V3, s = 1): V3 => add(p, 0, 1.0 * s, 0);
const PI = Math.PI;

// ---------------- the bus ----------------
/** a point inside the bus (bus-local x along it, y up from the street, z across: - her window side, + the door side)
 *  with the bus's middle at bx (yaw 0, in its lane) */
const inB = (bx: number) => (x: number, y: number, z: number): V3 => [bx + x, y, LANE + z];
/** where someone sits: row k, side s (-1 her side, +1 the door side), by the window (w 1) or the aisle (w 0) */
const seatL = (k: number, s: -1 | 1, w: 0 | 1): [number, number, number] => [rowX(k) - 0.06, BUS.seat + 0.02, s * (w ? 0.82 : 0.5)];
const seat = (bx: number, k: number, s: -1 | 1, w: 0 | 1): V3 => { const [x, y, z] = seatL(k, s, w); return inB(bx)(x, y, z); };
/** the floor of the aisle at local x */
const aisle = (bx: number, x: number, z = 0.05): V3 => inB(bx)(x, BUS.floor, z);
const FLOOR = BUS.floor;
const CVS = 0.92;
/** facing the nose (the riders' heading) */
const NOSE = PI / 2;
/** someone sitting on a bus seat (a rider is never measured against the street: air) */
const rider = (who: string, p: V3, expr: Expr = "smile", look = 0, extra: Partial<Person3> = {}): Person3 => P(who, p, expr, look, { mode: "sit", seated: true, air: true, noShadow: true, ...extra });
/** someone standing in the bus */
const stander = (who: string, p: V3, expr: Expr, look = 0, extra: Partial<Person3> = {}): Person3 => P(who, p, expr, look, { air: true, ...extra });
/** the bus standing still in its lane (the stop where she was arrested) */
const BX = 0;
const BUS_AT = (bx: number) => ({ p: [bx, 0, LANE] as V3, yaw: 0 });
/** her seat; her two school books in her lap (lying flat, a hand on them) */
const HER = (bx: number) => seat(bx, HER_ROW, -1, 1);
/** her two school books held in her lap: in front of her toward the camera (the figure is a card facing it), her hands on them */
const lapAt = (p: V3, cam: V3, sc = CVS): { books: Book[]; hands: V3[] } => { const dx = cam[0] - p[0], dz = cam[2] - p[2], d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d;
  const b0: V3 = [p[0] + ux * 0.16, p[1] + 0.2 * sc, p[2] + uz * 0.16], yaw = Math.atan2(dx, dz);
  return { books: [{ p: b0, rot: [-1.2, yaw, 0] }, { p: add(b0, 0, 0.035, 0), rot: [-1.2, yaw, 0.08] }], hands: [add(b0, uz * 0.14, 0.04, -ux * 0.14), add(b0, -uz * 0.14, 0.04, ux * 0.14)] }; };
/** the riders who stay the same through the bus scenes: white riders up front, Black riders behind her */
const FRONT = (bx: number, e: Expr = "smile"): Person3[] => [rider("wr1", seat(bx, 1, -1, 0), e), rider("wr2", seat(bx, 1, 1, 0), e), rider("wr4", seat(bx, 2, -1, 1), e), rider("wr3", seat(bx, 3, 1, 1), e)];
const BACK = (bx: number): Person3[] => [rider("br2", seat(bx, 6, -1, 1)), rider("br3", seat(bx, 7, 1, 1)), rider("br4", seat(bx, 6, 1, 0))];

// ---------------- the street ----------------
/** the far sidewalk (the bus door's side) and the near one */
const FARW = 10.4, NEARW = -1.4, WALK_Y = 0.15;

// ---------------- the room ----------------
const BOARD: V3 = Rm(MAP.x, MAP.y, ROOM.z1 - 0.13);
const KEYL: V3 = Rm(-1.0, 2.6, 0.2);
/** a point on the board's page in the room */
const PG = (px: number, py: number): V3 => { const [x, y, z] = pagePt(px, py); return Rm(x, y, z); };
/** the courts: a judge seated behind the bench (k: -1, 0, 1 for the panel), the witness box's floor */
const judgeAt = (k: number): V3 => Rm(k * COURT.jx, COURT.dais + 0.72, COURT.seatZ);
const WIT: V3 = Rm(WITNESS.x, WITNESS.floor, WITNESS.z + 0.1);
/** the cell's bunk: where she sits */
const BUNK: V3 = Rm(0.1, CELL.bunk.top + 0.02, CELL.bunk.z0 + 0.32);

/** a sideways camera move (a truck): the camera and its aim both shift d metres to the camera's right */
const truck = (c: Shot, d: number): Shot => { const dx = c.look[0] - c.pos[0], dz = c.look[2] - c.pos[2], n = Math.hypot(dx, dz) || 1, rx = (-dz / n) * d, rz = (dx / n) * d;
  return { ...c, pos: add(c.pos, rx, 0, rz), look: add(c.look, rx, 0, rz) }; };
/** a shot that slides sideways across its length (no push-ins): from d/2 left of c to d/2 right of it */
const slide = (s: ShotDef, f: number, c: Shot, d = 0.3) => mv(s, f, truck(c, -d / 2), truck(c, d / 2));
/** the handcuffs lying flat toward the camera at p */
const cuffAt = (p: V3, cam: V3): Book => ({ p, rot: [0, Math.atan2(cam[0] - p[0], cam[2] - p[2]), 0] });
/** two hands held together in front of a seated or standing person, toward the camera (cuffed), and the cuffs on them */
const wrists = (p: V3, cam: V3, y: number): { hands: V3[]; cuffs: Book } => { const dx = cam[0] - p[0], dz = cam[2] - p[2], d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d;
  const c: V3 = [p[0] + ux * 0.2, p[1] + y, p[2] + uz * 0.2];
  return { hands: [add(c, uz * 0.07, 0, -ux * 0.07), add(c, -uz * 0.07, 0, ux * 0.07)], cuffs: cuffAt(add(c, ux * 0.03, 0.01, uz * 0.03), cam) }; };
/** a judge seated at the bench (k: the chair, from the middle) */
const judge = (who: string, k: number, expr: Expr, look = 0, extra: Partial<Person3> = {}): Person3 => P(who, judgeAt(k), expr, look, { mode: "sit", seated: true, noShadow: true, ...extra });
/** a point on the bench top in front of chair k (a judge's hand) */
const benchPt = (k: number, dx = 0): V3 => Rm(k * COURT.jx + dx, COURT.benchTop + 0.03, COURT.benchZ + 0.12);

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // This 15-year-old...: from the street, Claudette at her bus window, high in the frame so the captions fall on the bus's
  // side below her (the bus rolling, the camera sliding along with it, never pushing in)
  hook: (s, f) => { const bx = -6 + 2.5 * t(f), b = inB(bx), hp = HER(bx);
    const c0: Shot = { pos: b(-0.65, 2.1, -5.4), look: b(-0.8, 1.78, -0.82), fov: 40, roll: 0.02 };
    const cam = move(truck(c0, -0.15), truck(c0, 0.15), f, 0, 50, smooth, 0);
    return { light: "street", dof: 0.3, focus: sHead(hp, CVS), shadowR: 30, bus: BUS_AT(bx), bulbX: -0.8,
      people: [rider("cv", hp, "resolve", 0, { s: CVS, heading: NOSE })], cam,
      subjects: [["Claudette", sHead(hp, CVS), 0.2]] }; },
  // ...helped end bus segregation...: the whole bus from the front: white riders up front, empty rows, Black riders and her
  // behind (the street going by)
  busx: (s, f) => { const bx = -2 + 3 * t(f - s.a), b = inB(bx);
    return { light: "bus", dof: 0.2, focus: sHead(HER(bx), CVS), bus: BUS_AT(bx), bulbX: 0.5,
      people: [rider("wr1", seat(bx, 2, 1, 1), "set"), rider("wr4", seat(bx, 2, -1, 1), "set"),
        rider("cv", HER(bx), "resolve", 0, { s: CVS, heading: NOSE }), rider("br2", seat(bx, 6, 1, 1), "set")].map((q) => ({ ...q, extra: true })),
      cam: slide(s, f, { pos: b(3.7, 2.4, 0.25), look: b(-2.2, 1.75, -0.3), fov: 60, roll: -0.02 }, 0.25),
      subjects: [["the white riders", sHead(seat(bx, 2, -1, 1)), 0.2], ["Claudette", sHead(HER(bx), CVS), 0.2]] }; },
  // ...and her arrest stayed on her record for 66 years.: the board: her juvenile court card, DELINQUENT; she stands by it
  record: (s, f) => { const c = Rm(1.0, 0, 3.45);
    return { light: "board", dof: 0, focus: BOARD, page: "record", key: KEYL, people: [P("cv", c, "resolve", -1, { s: CVS, hw: [PG(110, 690)] })],
      cam: kick(slide(s, f, { pos: Rm(0.18, 1.15, -1.95), look: Rm(0.3, 1.52, 3.87), fov: 50, roll: 0.02 }, 0.16), f, W(0, "66"), 0.8),
      subjects: [["the record", PG(450, 690), 0.2], ["Claudette", head(c, 1.5 * CVS), 0.25]] }; },
  // March 2, 1955. Montgomery, Alabama.: the city bus coming down the street between the shopfronts, its driver at the wheel
  street: (s, f) => { const tt = t(f - s.a), bx = -18 + 3.2 * tt;
    return { light: "street", dof: 0, focus: [bx + 5, 2.0, LANE], shadowR: 50, bus: BUS_AT(bx),
      people: [rider("driver", inB(bx)(4.3, BUS.seat + 0.02, -0.72), "set", 0, { heading: NOSE }), rider("cv", HER(bx), "resolve", 0, { s: CVS }), ...FRONT(bx, "set"), ...BACK(bx)].map((q) => ({ ...q, extra: true })),
      cam: { pos: [bx + 13, 1.9 - 0.3 * smooth(tt / 2.8), 2.6], look: [bx + 2.5, 2.3, LANE + 0.4], fov: 50, roll: 0.03 - 0.05 * smooth(tt / 2.8) },
      subjects: [["the bus's sign", [bx + BUS.xf + 0.04, 2.45, LANE], 0.2]] }; },
  // Claudette Colvin is riding the city bus home from school.: inside, her by the window, the street going by
  riding: (s, f) => { const bx = 4 + 3 * t(f - s.a), b = inB(bx), hp = HER(bx);
    const cam = kick(slide(s, f, { pos: b(1.65, 2.35, 0.16), look: b(-1.2, 2.08, -0.8), fov: 52, roll: 0 }, 0.3), f, W(1, "claudette"), 0.6), lb = lapAt(hp, cam.pos);
    return { light: "bus", dof: 0.3, focus: sHead(hp, CVS), bus: BUS_AT(bx), bulbX: -1.2, books: lb.books, cam,
      people: [rider("cv", hp, "smile", 0, { s: CVS, hw: lb.hands, heading: NOSE })],
      subjects: [["Claudette", sHead(hp, CVS), 0.2]] }; },
  // The front seats were for white riders.: from the front of the bus: the white riders in the front rows
  front: (s, f) => { const b = inB(BX);
    return { light: "bus", dof: 0.3, focus: b(2.4, 1.9, 0), bus: BUS_AT(BX), bulbX: 2.0,
      people: FRONT(BX, "set"),
      cam: kick(slide(s, f, { pos: b(5.05, 2.42, -0.4), look: b(1.5, 1.9, -0.3), fov: 64, roll: 0 }, 0.3), f, W(2, "white"), 0.6),
      subjects: [["the white riders", sHead(seat(BX, 1, -1, 0)), 0.2]] }; },
  // When they filled, Black riders had to give theirs up.: the Black rider on his feet beside the seat he gave up, his hand
  // on its back; the white man sitting in it
  giveup: (s, f) => { const b = inB(BX), br = aisle(BX, -0.45, 0.12);
    return { light: "bus", dof: 0.3, focus: head(br), bus: BUS_AT(BX), bulbX: 0.5,
      people: [rider("wr5", seat(BX, 4, -1, 0), "set", -1, { heading: NOSE }), stander("br1", br, "nervous", -1, { hw: [b(-0.23, 1.66, -0.36)] })],
      cam: kick(slide(s, f, { pos: b(2.6, 2.35, 0.15), look: b(-0.3, 1.75, -0.3), fov: 50, roll: 0 }, 0.3), f, W(2, "black"), 0.6),
      subjects: [["the rider standing", head(br), 0.2], ["the white rider", sHead(seat(BX, 4, -1, 0)), 0.2]] }; },
  // That afternoon, the driver told her to get up for a white passenger.: the driver in the aisle, pointing at her in her seat
  driver: (s, f) => { const b = inB(BX), d = aisle(BX, -0.1, 0.1), hp = HER(BX), u = smooth((f - W(3, "told")) / 8);
    return { light: "bus", dof: 0.3, focus: head(d), bus: BUS_AT(BX), bulbX: 0.0,
      people: [stander("driver", d, "set", -1, { hw: [L3(b(-0.3, 1.75, -0.2), b(-0.5, 2.0, -0.5), u)] }), rider("cv", hp, "resolve", 1, { s: CVS, heading: NOSE })],
      cam: kick(slide(s, f, { pos: b(1.6, 2.3, 0.85), look: b(-0.6, 1.85, -0.5), fov: 54, roll: 0 }, 0.3), f, W(3, "driver"), 0.7),
      subjects: [["the driver", head(d), 0.25], ["Claudette", sHead(hp, CVS), 0.2]] }; },
  // ...a white passenger. She stayed put.: the white woman standing in the aisle; Claudette stays in her seat
  standoff: (s, f) => { const b = inB(BX), wp = aisle(BX, -0.55, 0.02);
    return { light: "bus", dof: 0.3, focus: sHead(HER(BX), CVS), bus: BUS_AT(BX), bulbX: -0.6,
      people: [stander("wpass", wp, "set", -1), rider("cv", HER(BX), "resolve", 0, { s: CVS, heading: NOSE })],
      cam: kick(slide(s, f, { pos: b(2.3, 2.3, 0.4), look: b(-0.75, 1.95, -0.4), fov: 46, roll: 0 }, 0.3), f, W(3, "stayed"), 0.9),
      subjects: [["Claudette", sHead(HER(BX), CVS), 0.2], ["the white passenger", head(wp), 0.25]] }; },
  // She said she'd paid her fare...: close on her, speaking up
  fare: (s, f) => { const b = inB(BX);
    return { light: "bus", dof: 0.6, focus: sHead(HER(BX), CVS), closeup: true, bus: BUS_AT(BX), bulbX: -0.6,
      people: [rider("cv", HER(BX), "resolve", -1, { s: CVS, heading: NOSE })],
      cam: kick(slide(s, f, { pos: b(1.05, 2.1, 0.0), look: b(-0.82, 1.85, -0.8), fov: 48, roll: 0 }, 0.25), f, W(4, "paid"), 0.6),
      subjects: [["Claudette", sHead(HER(BX), CVS), 0.2]] }; },
  // ...and sitting there was her constitutional right.: from the street, at her window: Claudette calm in her seat
  right: (s, f) => { const b = inB(BX);
    return { light: "street", dof: 0.3, focus: sHead(HER(BX), CVS), shadowR: 30, bus: BUS_AT(BX), bulbX: -0.6,
      people: [rider("cv", HER(BX), "resolve", 0, { s: CVS, heading: NOSE })],
      cam: kick(slide(s, f, { pos: b(-0.3, 2.05, -2.9), look: b(-0.8, 1.85, -0.82), fov: 40, roll: 0 }, 0.4), f, W(4, "constitutional"), 0.8),
      subjects: [["Claudette", sHead(HER(BX), CVS), 0.25]] }; },
  // She'd been studying Black history.: the classroom: the teacher's hand on the board, Claudette with her book
  class: (s, f) => { const tc = Rm(-1.05, 0, 3.35), cv = Rm(0.95, 0, 1.9), bk: V3 = add(cv, -0.02, 0.98 * CVS, -0.08);
    return { light: "class", dof: 0.2, focus: head(cv, 1.5 * CVS), key: KEYL, books: [{ p: bk, rot: [0, 0, 0.0] }],
      people: [P("teacher", tc, "smile", 1, { hw: [Rm(-0.55, 2.0, 3.85)] }), P("cv", cv, "smile", -1, { s: CVS, hw: [add(bk, 0.1, -0.05, 0), add(bk, -0.1, -0.05, 0)] })],
      cam: kick(slide(s, f, { pos: Rm(-0.1, 1.45, -2.5), look: Rm(0, 1.55, 3.9), fov: 56, roll: 0 }, 0.3), f, W(5, "studying"), 0.6),
      subjects: [["the blackboard", Rm(BLACK.x, BLACK.y + 0.5, ROOM.z1 - 0.09), 0.1], ["Claudette", head(cv, 1.5 * CVS), 0.25], ["the teacher", head(tc), 0.25]] }; },
  // ...Harriet Tubman and Sojourner Truth...: the teacher's hand under each name in turn (the captions keep quiet here)
  names: (s, f) => { const tc = Rm(-1.15, 0, 3.4), soj = f >= W(5, "sojourner") - 2, nameY = (py: number) => BLACK.y + (0.5 - py / 800) * BLACK.h;
    const hand = Rm(-0.45, nameY(soj ? 600 : 390) - 0.14, ROOM.z1 - 0.12);
    return { light: "class", dof: 0, focus: Rm(BLACK.x, BLACK.y, ROOM.z1 - 0.09), key: KEYL,
      people: [P("teacher", tc, "smile", 1, { hw: [hand] })],
      cam: kick(kick(slide(s, f, { pos: Rm(0.1, 1.75, -2.2), look: Rm(0.05, 1.75, 3.9), fov: 50, roll: 0 }, 0.3), f, W(5, "harriet"), 0.6), f, W(5, "sojourner"), 0.6),
      subjects: [["HARRIET TUBMAN", Rm(BLACK.x, nameY(390), ROOM.z1 - 0.09), 0.1], ["SOJOURNER TRUTH", Rm(BLACK.x, nameY(600), ROOM.z1 - 0.09), 0.1], ["the teacher", head(tc), 0.25]] }; },
  // ...were holding her down in that seat.: back on the bus, close: her hands on the seat, staying
  seat: (s, f) => { const b = inB(BX), hp = HER(BX);
    return { light: "bus", dof: 0.6, focus: sHead(hp, CVS), closeup: true, bus: BUS_AT(BX), bulbX: -0.8,
      people: [rider("cv", hp, "resolve", 0, { s: CVS, heading: NOSE })],
      cam: kick(slide(s, f, { pos: b(0.5, 2.0, 0.3), look: b(-0.82, 1.95, -0.8), fov: 44, roll: 0 }, 0.25), f, W(5, "holding"), 0.7),
      subjects: [["Claudette", sHead(hp, CVS), 0.2]] }; },
  // Two officers came aboard.: inside, from her row: two policemen coming up the steps at the front door
  officers: (s, f) => { const b = inB(BX), u = smooth((f - s.a) / 30), o1 = aisle(BX, 3.4 - 0.3 * u, 0.1), o2 = b(4.2, BUS.floor, 0.6);
    return { light: "bus", dof: 0.2, focus: head(o1), bus: BUS_AT(BX), bulbX: 2.5,
      people: [stander("off1", o1, "set", 0, { heading: -NOSE }), stander("off2", o2, "set", 1, { heading: -NOSE })],
      cam: kick(slide(s, f, { pos: b(-0.5, 2.3, -0.1), look: b(3.8, 1.8, 0.2), fov: 50, roll: 0 }, 0.3), f, W(6, "officers"), 0.7),
      subjects: [["the officer", head(o1), 0.25], ["the other officer", head(o2), 0.25]] }; },
  // Her books went flying. They handcuffed her...: inside: her books thrown up out of her lap, an officer's hand on her
  // shoulder, then the cuffs on her wrists
  books: (s, f) => { const b = inB(BX), hp = HER(BX), cuff = f >= W(6, "handcuffed") - 2;
    const cam = kick(slide(s, f, { pos: b(2.3, 2.4, -0.12), look: b(-1.2, 1.75, -0.6), fov: 58, roll: 0 }, 0.3), f, W(6, "handcuffed"), 0.8);
    const fly = (k: number): Book => { const p0 = b(rowX(HER_ROW) + 0.16, BUS.seat + 0.3, -0.82), dz = 0.3 + 0.2 * k, dx = 0.35 - 0.25 * k, uu = clamp01((f - s.a - 3 * k) / 40);
      const y = Math.max(FLOOR + 0.02, p0[1] + 0.7 * 4 * uu * (1 - uu) - 0.5 * uu * uu);
      return { p: [p0[0] + dx * uu, y, p0[2] + dz * uu], rot: [-PI / 2 + 2.4 * uu * (k % 2 ? 1 : -1), 0, 0.3 + 3 * uu * (k - 1)] }; };
    const w = wrists(hp, cam.pos, 0.42 * CVS), o1 = aisle(BX, -0.95, 0.12), o2 = aisle(BX, -1.6, 0.3);
    return { light: "bus", dof: 0.3, focus: sHead(hp, CVS), bus: BUS_AT(BX), bulbX: -0.6, books: [fly(0), fly(1)], cuffs: cuff ? w.cuffs : undefined,
      people: [rider("cv", hp, "nervous", 1, { s: CVS, heading: NOSE, hw: cuff ? w.hands : undefined }),
        stander("off1", o1, "set", -1, { hw: [cuff ? add(w.hands[0], 0.02, 0.04, 0.02) : add(sHead(hp, CVS), 0.05, -0.3, 0.2)] }), stander("off2", o2, "set", -1)],
      cam, subjects: [["Claudette", sHead(hp, CVS), 0.2], ["the other officer", head(o2), 0.25]] }; },
  // ...dragged her off...: outside: the two officers walking her from the bus to the patrol car, a hand at each elbow, her
  // wrists cuffed in front of her
  off: (s, f) => { const tt = t(f - s.a), v = 1.15, x0 = BX + 4.9, z = LANE + BUS.hw + 0.55, cx = x0 + v * tt;
    const cuffP: V3 = [cx + 0.26, 0.82, z + 0.06], camP: V3 = [cx + 0.6, 1.45, FARW + 1.4];
    return { light: "street", dof: 0.2, focus: [cx, 1.4, z], shadowR: 30, bus: BUS_AT(BX), car: { p: [BX + 10.2, 0, LANE + 0.9], yaw: 0 }, cuffs: cuffAt(cuffP, camP),
      people: [walker("off2", x0 + 0.7, 0, z + 0.15, v, tt, "set", { side: { phase: 0, mirror: false, carry: [cx + 0.24, 1.0, z] } }),
        walker("cv", x0, 0, z, v, tt, "nervous", { s: CVS, side: { phase: 0, mirror: false, carry: cuffP } }), walker("off1", x0 - 0.7, 0, z - 0.15, v, tt, "set", { side: { phase: 0, mirror: false, carry: [cx - 0.24, 1.0, z] } })].map((q, i) => ({ ...q, side: { ...q.side!, phase: (((v * tt) / 1.6) + i * 0.33) % 1, mirror: false, stride: v / 1.6 } })),
      cam: { pos: camP, look: [cx + 0.05, 1.15, z], fov: 70, roll: 0.03 - 0.05 * smooth(tt / 1.6) },
      subjects: [["Claudette", [cx, 1.5 * CVS, z], 0.25]] }; },
  // ...and locked her in a cell.: the jail cell: she sits on the bunk, alone, the bars beside her
  cell: (s, f) => { const bk = Rm(-0.95, CELL.bunk.top + 0.02, CELL.bunk.z0 + 0.32);
    return { light: "cell", dof: 0.4, focus: sHead(bk, CVS), key: Rm(0.3, 2.7, 3.6),
      people: [P("cv", bk, "nervous", -1, { s: CVS, mode: "sit", seated: true, noShadow: true, heading: PI })],
      cam: kick(slide(s, f, { pos: Rm(0.5, 1.55, 0.3), look: Rm(-0.75, 1.05, 3.3), fov: 50, roll: 0 }, 0.3), f, W(6, "cell"), 0.6),
      subjects: [["Claudette", sHead(bk, CVS), 0.2], ["the bars", Rm(-CELL.barsX, 1.6, 2.4), 0.2]] }; },
  // She was charged with...: the charge sheet on the board; Claudette's hand on each charge as it is read
  charges: (s, f) => { const c = Rm(1.0, 0, 3.45), k = f < W(7, "disturbing") - 3 ? 0 : f < W(7, "assaulting") - 3 ? 1 : 2, hand = PG(50, CHARGE_Y[k]);
    return { light: "board", dof: 0, focus: BOARD, page: "charges", key: KEYL, people: [P("cv", c, "nervous", -1, { s: CVS, hw: [hand] })],
      cam: kick(slide(s, f, { pos: Rm(0.2, 1.15, -1.8), look: Rm(0.32, 1.4, 3.87), fov: 50, roll: 0 }, 0.16), f, W(7, "assaulting"), 0.7),
      subjects: [["the charges", PG(450, CHARGE_Y[k]), 0.2], ["Claudette", head(c, 1.5 * CVS), 0.25]] }; },
  // A court dropped the first two, kept the third...: the juvenile court: the judge at the bench, the charge sheet on an easel
  // beside him: two struck out, the third ringed
  verdict: (s, f) => ({ light: "court55", dof: 0.1, focus: head(judgeAt(0)), key: KEYL, page: f >= W(8, "kept") + 2 ? "kept" : f >= W(8, "dropped") + 2 ? "dropped" : "charges",
    people: [judge("j55", 0, "set", -1, { hw: [benchPt(0, -0.35)] })],
    cam: kick(kick(slide(s, f, { pos: Rm(-1.2, 1.95, -3.2), look: Rm(-0.6, 1.65, 2.4), fov: 50, roll: 0 }, 0.25), f, W(8, "dropped") + 2, 0.7), f, W(8, "kept") + 2, 0.7),
    subjects: [["the judge", sHead(judgeAt(0)), 0.25], ["the charges", Rm(EASEL.x, EASEL.y, EASEL.z), 0.2]] }),
  // ...and put her on probation as a ward of the state.: Claudette before the bench, the judge looking down at her
  court: (s, f) => { const c = Rm(0.95, 0, 1.0);
    return { light: "court55", dof: 0.2, focus: head(c, 1.5 * CVS), key: KEYL,
      people: [judge("j55", 0, "set", 1, { hw: [benchPt(0, 0.3)] }), P("cv", c, "nervous", -1, { s: CVS })],
      cam: kick(slide(s, f, { pos: Rm(0.9, 1.3, -2.0), look: Rm(0.6, 1.4, 2.4), fov: 56, roll: 0 }, 0.3), f, W(8, "probation"), 0.7),
      subjects: [["the judge", sHead(judgeAt(0)), 0.25], ["Claudette", head(c, 1.5 * CVS), 0.25]] }; },
  // Nine months later, Rosa Parks refused too...: another bus, December: Rosa Parks in her seat
  parks: (s, f) => { const b = inB(BX), pk = seat(BX, 4, -1, 1);
    return { light: "bus", dof: 0.4, focus: sHead(pk), bus: BUS_AT(BX), bulbX: 0.5,
      people: [rider("parks", pk, "resolve", 0, { heading: NOSE })],
      cam: kick(slide(s, f, { pos: b(2.45, 2.3, -0.1), look: b(-0.15, 1.95, -0.78), fov: 50, roll: 0 }, 0.3), f, W(9, "rosa"), 0.7),
      subjects: [["Rosa Parks", sHead(pk), 0.2]] }; },
  // ...and the boycott began.: Black riders walking to work past the bus stop, the bus far off and empty
  boycott: (s, f) => { const tt = t(f - s.a), bx = -40, v = -1.25, z = NEARW + 0.45, dx = v * tt;
    return { light: "street", dof: 0, focus: [3 + dx, 1.4, z], shadowR: 40, bus: BUS_AT(bx),
      people: [walker("br1", 3.4, WALK_Y, z, v, tt, "resolve"), walker("br2", 4.3, WALK_Y, z - 0.5, v, tt, "resolve"), walker("parks", 2.5, WALK_Y, z - 0.25, v, tt, "smile"),
        walker("br4", 5.2, WALK_Y, z + 0.2, v, tt, "smile"), walker("br3", 6.1, WALK_Y, z - 0.35, v, tt, "resolve")],
      cam: kick({ pos: [3.8 + dx, 1.3, 5.5], look: [3.8 + dx, 0.95, -1.0], fov: 56, roll: -0.02 * Math.cos(tt) }, f, W(9, "boycott"), 0.7),
      subjects: [["the walkers", [3.8 + dx, 1.6, z], 0.3], ["the bus stop", [3.0, 2.45, -0.3], 0.2]] }; },
  // Leaders felt a teenager was the wrong face for it.: the leaders round their table, one shaking his hand no at her;
  // Claudette near the camera, hurt
  leaders: (s, f) => { const cv = Rm(-1.0, 0, 1.6), wag = 0.08 * Math.sin(f * 0.5);
    return { light: "meeting", dof: 0.2, focus: head(Rm(0.6, 0, 3.1)), key: KEYL,
      people: [P("l1", Rm(0.6, 0, 3.1), "set", -1, { hw: [Rm(0.25 + wag, 1.5, 2.75)] }), P("l2", Rm(0.1, 0, 3.25), "set", -1), P("cv", cv, "nervous", 1, { s: CVS })],
      cam: kick(slide(s, f, { pos: Rm(-0.8, 1.5, -1.2), look: Rm(-0.2, 1.3, 2.4), fov: 56, roll: 0 }, 0.25), f, W(9, "teenager"), 0.7),
      subjects: [["the leaders", head(Rm(0.6, 0, 3.1)), 0.25], ["Claudette", head(cv, 1.5 * CVS), 0.25]] }; },
  // But in 1956, Claudette joined 3 other women suing the city...: the four women together in the lawyer's office
  plaintiffs: (s, f) => { const cv = Rm(0.3, 0, 1.1);
    return { light: "office", dof: 0.2, focus: head(cv, 1.5 * CVS), key: KEYL,
      people: [P("cv", cv, "resolve", -1, { s: CVS }), P("smith", Rm(1.0, 0, 2.0), "resolve", -1), P("browder", Rm(-0.35, 0, 1.7), "resolve", 1), P("mcdonald", Rm(-1.0, 0, 2.3), "smile", 1)],
      cam: kick(slide(s, f, { pos: Rm(-0.6, 1.3, -3.4), look: Rm(0.0, 1.2, 2.4), fov: 56, roll: 0 }, 0.3), f, W(10, "claudette"), 0.7),
      subjects: [["Claudette", head(cv, 1.5 * CVS), 0.25]] }; },
  // ...and testified in court.: the federal courtroom: Claudette in the witness box speaking, the judge listening
  testify: (s, f) => {
    return { light: "court56", dof: 0.2, focus: head(WIT, 1.5 * CVS), key: KEYL,
      people: [judge("j1", 1, "set", 1), P("cv", WIT, "resolve", -1, { s: CVS, hw: [add(WIT, -0.25, 1.05, -0.35)] })],
      cam: kick(slide(s, f, { pos: Rm(-0.6, 2.2, -2.4), look: Rm(1.7, 1.35, 2.4), fov: 52, roll: 0 }, 0.3), f, W(10, "testified"), 0.7),
      subjects: [["Claudette", head(WIT, 1.5 * CVS), 0.25], ["the judge", sHead(judgeAt(1)), 0.25]] }; },
  // The judges struck down bus segregation...: the three judges at the bench, from the side, the middle one's hand on the
  // ruling
  judges: (s, f) => ({ light: "court56", dof: 0.3, focus: sHead(judgeAt(0)), key: KEYL, books: [{ p: benchPt(0, -0.15), rot: [-PI / 2, 0, 0.1] }],
    people: [judge("j1", 1, "resolve", -1), judge("j2", 0, "resolve", 0, { hw: [benchPt(0, -0.15)] }), judge("j3", -1, "resolve", 1)],
    cam: kick(slide(s, f, { pos: Rm(0.7, 1.3, -1.4), look: Rm(0.0, 1.9, 3.1), fov: 60, roll: 0 }, 0.3), f, W(11, "struck"), 0.8),
    subjects: [["the judges", sHead(judgeAt(0)), 0.25]] }),
  // ...and the Supreme Court agreed.: the Supreme Court's bench, the justices in their chairs
  supreme: (s, f) => ({ light: "scotus", dof: 0.2, focus: sHead(judgeAt(0)), key: KEYL,
    people: [judge("s1", 1, "resolve", -1), judge("s2", 0, "resolve", 0, { hw: [benchPt(0, 0.2)] }), judge("s3", -1, "resolve", 1)],
    cam: kick(slide(s, f, { pos: Rm(1.7, 2.4, -1.4), look: Rm(-0.3, 1.7, 3.1), fov: 60, roll: 0 }, 0.3), f, W(11, "supreme"), 0.8),
    subjects: [["the justices", sHead(judgeAt(0)), 0.25]] }),
  // The law was gone.: the bus after the ruling: riders sitting where they like, Black and white, up front too
  gone: (s, f) => { const b = inB(BX);
    return { light: "bus", dof: 0.3, focus: b(2.0, 1.9, 0), bus: BUS_AT(BX), bulbX: 2.0,
      people: [rider("br2", seat(BX, 1, -1, 0)), rider("wr4", seat(BX, 2, -1, 1)), rider("br1", seat(BX, 2, 1, 0)), rider("br4", seat(BX, 3, -1, 0)), rider("wr1", seat(BX, 3, 1, 1)), rider("br3", seat(BX, 4, -1, 1))],
      cam: kick(slide(s, f, { pos: b(5.15, 2.42, -0.38), look: b(1.3, 1.95, -0.26), fov: 64, roll: 0 }, 0.3), f, W(12, "gone"), 0.7),
      subjects: [["the riders", sHead(seat(BX, 2, 1, 0)), 0.2]] }; },
  // Her record wasn't.: the same record card, and Claudette at 82 beside it, decades later
  record2: (s, f) => { const c = Rm(1.0, 0, 3.45);
    return { light: "board", dof: 0, focus: BOARD, page: "record", key: KEYL, people: [P("cv82", c, "resolve", -1, { hw: [PG(110, 690)] })],
      cam: kick(slide(s, f, { pos: Rm(0.16, 1.15, -2.3), look: Rm(0.3, 1.4, 3.87), fov: 50, roll: 0 }, 0.16), f, W(13, "2021"), 0.8),
      subjects: [["the record", PG(450, 690), 0.2], ["Claudette", head(c), 0.25]] }; },
  // In 2021, at 82, she asked a judge to clear it...: the juvenile court today: the judge signs the order at his bench
  court21: (s, f) => { const c = Rm(-0.5, 0, 1.4), did = f >= W(13, "did") - 2, sign = 0.06 * Math.sin(f * 0.6);
    return { light: "court21", dof: 0.2, focus: sHead(judgeAt(0)), key: KEYL, books: [{ p: benchPt(0, 0.1), rot: [-PI / 2, 0, 0.1] }],
      people: [judge("j21", 0, did ? "smile" : "resolve", -1, { hw: [benchPt(0, 0.1 + sign)] }), P("cv82", c, did ? "smile" : "resolve", 1)],
      cam: kick(slide(s, f, { pos: Rm(1.8, 1.6, -2.4), look: Rm(-0.6, 1.5, 2.6), fov: 56, roll: 0 }, 0.3), f, W(13, "judge"), 0.7),
      subjects: [["the judge", sHead(judgeAt(0)), 0.25], ["Claudette", head(c), 0.25]] }; },
  // ...and he did.: the record card again, EXPUNGED across it; Claudette at 82 beside it, smiling, her hand on the word
  cleared: (s, f) => { const c = Rm(1.0, 0, 3.45);
    return { light: "board", dof: 0, focus: BOARD, page: "cleared", key: KEYL, people: [P("cv82", c, "smile", -1, { hw: [PG(110, 700)] })],
      cam: slide(s, f, { pos: Rm(0.0, 1.2, -1.6), look: Rm(0.3, 1.4, 3.87), fov: 50, roll: 0 }, 0.16),
      subjects: [["the record", PG(450, 700), 0.2], ["Claudette", head(c), 0.25]] }; },
  // the end card: the court from low on its other side: Claudette at 82 right of centre, smiling, the judge clear behind
  // the bench; the mascot's spot on the left is open floor
  end: (s, f) => { const c = Rm(-0.9, 0, 1.0);
    return { light: "court21", dof: 0.3, focus: head(c), key: KEYL,
      people: [P("cv82", c, "smile", 1), judge("j21", 0, "smile", -1)],
      cam: move({ pos: Rm(-0.5, 1.2, -3.2), look: Rm(-0.3, 1.4, 2.2), fov: 56, roll: 0 }, { pos: Rm(-0.7, 1.2, -3.2), look: Rm(-0.3, 1.4, 2.2), fov: 56, roll: 0 }, f, s.a, s.a + 30, smooth, 0),
      subjects: [["Claudette", head(c), 0.25], ["the judge", sHead(judgeAt(0)), 0.25]] }; },
};

/** every shot is hand-held: a slow sway on top of its move (none on the end card's hold) */
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, k = s.g === "hook" ? clamp01(f / 20) : s.g === "end" ? 0.4 : 1, sw = 0.0032 * Math.min(d, 60) * k;
  return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
/** a sideways blur on the cuts that whip */
const WHIP = new Set(["street", "front", "driver", "class", "officers", "cell", "parks", "plaintiffs", "judges", "gone", "court21"]);
export const whipAt = (s: ShotDef, f: number) => (WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0);

// ---------------- name tags and stamps (Shorts: every label's top edge at or below 19.6 %) ----------------
export type Item = { key: string; kind: "stamp" | "pill" | "call"; text: string; sub?: string; f0: number; f1: number; y: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const DARK = "#2f2a3a", RED = "#e0332e", GREEN = "#2f9a57";
/** a pill's red second line: big enough to read on a phone */
export const SUB = 58;
export const ITEMS = (): Item[] => ([
  { key: "15", kind: "stamp", text: "AGE 15", f0: W(0, "15-year-old"), f1: B("hook"), y: 21, rot: -3, bg: DARK, fg: "#ffffff", size: 140 },
  { key: "66", kind: "stamp", text: "66 YEARS", f0: W(0, "66"), f1: B("record"), y: 21, rot: 3, bg: RED, fg: "#ffffff", size: 140 },
  { key: "date", kind: "stamp", text: "MARCH 2, 1955", f0: W(1, "march"), f1: W(1, "montgomery") - 1, y: 21, rot: -3, bg: DARK, fg: "#ffffff", size: 120 },
  { key: "mont", kind: "pill", text: "MONTGOMERY", sub: "Alabama", f0: W(1, "montgomery"), f1: B("street"), y: 21, size: 90 },
  { key: "cv", kind: "pill", text: "CLAUDETTE COLVIN", sub: "high school junior", f0: W(1, "claudette"), f1: B("riding"), y: 21, size: 84 },
  { key: "two", kind: "stamp", text: "2 OFFICERS", f0: W(6, "two"), f1: B("officers"), y: 21, rot: 3, bg: DARK, fg: "#ffffff", size: 120 },
  { key: "9m", kind: "stamp", text: "9 MONTHS LATER", f0: W(9, "nine"), f1: W(9, "rosa") - 1, y: 21, rot: -3, bg: DARK, fg: "#ffffff", size: 110 },
  { key: "parks", kind: "pill", text: "ROSA PARKS", sub: "December 1, 1955", f0: W(9, "rosa"), f1: B("parks"), y: 21, size: 90 },
  { key: "case", kind: "pill", text: "BROWDER v. GAYLE", sub: "4 women against the city", f0: W(10, "claudette"), f1: B("plaintiffs"), y: 21, size: 84 },
  { key: "scotus", kind: "pill", text: "U.S. SUPREME COURT", sub: "November 1956", f0: W(11, "supreme"), f1: B("supreme"), y: 21, size: 80 },
  { key: "82", kind: "stamp", text: "AGE 82", f0: W(13, "82"), f1: W(13, "asked"), y: 21, rot: -3, bg: DARK, fg: "#ffffff", size: 140 },
] as Item[]).filter((i) => i.f1 > i.f0)
  // every label fits the 1080 px frame with a margin, at its largest pop-in size
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }))
  // every label's top edge at rest sits at or below 19.6 % of the frame (YouTube's top buttons): y is the label's middle
  .map((i) => { const n = i.text.length, fit = i.kind === "stamp" ? Math.min(i.size ?? 160, 700 / (n * 0.75)) : i.kind === "pill" ? Math.min(i.size ?? 66, 840 / (n * 0.68)) : Math.min(i.size ?? 130, 960 / (n * 0.7));
    const halfPx = i.kind === "stamp" ? (fit + 80) / 2 + 24 : i.kind === "pill" ? (fit * 1.05 + (i.sub ? SUB * 1.1 : 0) + 60) / 2 : fit / 2;
    return { ...i, y: Math.max(i.y, 19.6 + (halfPx / 1920) * 100) }; });
/** caption words left out: over the names shot the board says the two names itself */
export const CAPTION_MUTE: [number, number][] = [[W(5, "harriet"), W(5, "truth") + 8]];
void expo; void DESK; void WITNESS;
