// The Charles Tyson Yerkes Short: every shot's camera, cast and props, frame by frame (house moving camera: nothing is still).
// Cuts come from the narration (timeline.ts), so re-timing the voice re-times the shots. Sets are in place.ts; in each, cameras
// mostly sit on the -z side looking toward +z (world +x is screen LEFT). Yerkes is never shown dead or ill: his death is the
// hotel's front at night with its doorman, solemn, and the empty unfinished platform.
import { Expr } from "../bridge/toon";
import { V3, FPS, SET, St, Rm, Tb, BLK, PRISON, CHI, QUAY, LOTS, WAL, ROOM, EASEL, TABLE, CELLBED, BENCH, TUN, STA, CELL_DOOR, CELL_WIN, HOTEL, TERRACE, SCAR } from "./place";
import { SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { SHAKE } from "../shared/shake";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
const A = (seg: number) => (seg === 0 ? 0 : Math.ceil(SEG_TIMES[seg][0] * FPS));
const W = (seg: number, w: string) => wordAt(seg, w);
const norm = (s: string) => s.toLowerCase().replace(/[^\w]/g, "");
/** the exact frame of the n-th (1-based) match of w in a segment */
const Wc = (seg: number, w: string, n = 1) => { const ws = words().filter((x) => x.seg === seg && norm(x.w) === norm(w)); const hit = ws[n - 1] ?? ws[ws.length - 1]; return hit ? Math.ceil(hit.s * FPS) : W(seg, w); };
const CUTS: [string, number][] = [
  // the opening: three pictures in the first 3.5 s (a tube train at a London platform; Yerkes, the American, in his top hat;
  // him in a prison cell), joined by whips at caption-group starts inside one shot (no cut under 45 frames)
  ["hook", 0],
  ["name", A(1)],
  ["broker", A(2)], ["sell", Wc(2, "broker")],
  ["fire", A(3)], ["owe", Wc(3, "and")],
  ["court", A(4)], ["gate", Wc(4, "months")],
  ["pardon", A(5)],
  ["chicago", A(6)], ["loop", Wc(6, "ringing")],
  ["protest", A(7)], ["ship", Wc(7, "and")],
  ["tunnel", Wc(8, "he")], ["schemes", Wc(8, "baker")],
  ["district", A(9)], ["lots", Wc(9, "and")], ["big", Wc(9, "for")],
  ["debt", A(10)],
  ["waldorf", A(11)], ["died", Wc(11, "he")],
  ["empty", A(12)],
  ["auction", A(13)],
  ["bakerloo", A(14)], ["lines", Wc(14, "then")],
  // the end card: the guard on the Hampstead platform, a train in, friendly
  ["end", A(15)],
];
/** the frames where a caption group starts (the same grouping as shared/Captions.tsx). Every cut is snapped onto the
 *  nearest one, so no caption is ever carried across a cut onto the next picture (Lake Mead review) */
export const GROUP_STARTS = (() => { const out: number[] = []; let cur: { w: string; s: number; seg: number }[] = [];
  const flush = () => { if (cur.length) out.push(Math.ceil(cur[0].s * FPS)); cur = []; };
  for (const w of words()) { const len = cur.reduce((n, x) => n + x.w.length + 1, 0) + w.w.length;
    if (cur.length && (cur.length >= 3 || len > 16 || cur[0].seg !== w.seg)) flush(); cur.push(w); if (/[.,?!:]$|\.\.\.$/.test(w.w)) flush(); }
  flush(); return out; })();
const snap = (f: number) => (f === 0 ? 0 : GROUP_STARTS.reduce((b, g) => (Math.abs(g - f) < Math.abs(b - f) ? g : b), GROUP_STARTS[0]));
export const SHOTS: ShotDef[] = CUTS.map(([g, a]) => [g, snap(a)] as [string, number]).map(([g, a], i, L) => ({ id: i + 1, g, a, b: i === L.length - 1 ? TOTAL : L[i + 1][1], k: "3d" as const }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
const SH = (g: string) => SHOTS.find((x) => x.g === g)!;
/** a shot split into pictures at caption-group starts inside it (Clark fix 5: a new setup about every 1.5 s where the 45-frame
 *  minimum would not allow a real cut). Returns the picture's index and a sub-shot spanning it; raw = the frames as given */
const beat = (s: { a: number; b: number }, f: number, at: number[], raw = false): [number, ShotDef] => { const cuts = [s.a, ...at.map((w) => raw ? w : GROUP_STARTS.reduce((b, g) => (Math.abs(g - w) < Math.abs(b - w) ? g : b))), s.b];
  let i = 0; while (i < cuts.length - 2 && f >= cuts[i + 1]) i++; return [i, { ...(s as ShotDef), a: cuts[i], b: cuts[i + 1] }]; };

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type Person3 = { who: string; p: V3; expr: Expr; look?: number; headTilt?: number; facing?: -1 | 0 | 1; wave?: number; low?: boolean; extra?: boolean;
  march?: number; hw?: V3[]; s?: number; tilt?: number; mode?: "stand" | "sit" | "kneel" | "kneel2";
  lean?: number; eyes?: number; seated?: boolean; air?: boolean; noCast?: boolean; onBoard?: boolean; y0?: number;
  sling?: string; bandage?: "l" | "r"; ride?: { mirror: boolean };
  /** the way they face (a yaw: 0 = +z); set it for anyone a camera could get behind */
  heading?: number;
  /** in profile: walking (phase) or standing (stand) or seated (sit); mirror = facing -x; carry = hands out to a point */
  side?: { phase: number; mirror: boolean; stride?: number; carry?: V3; carry2?: V3; stand?: boolean; point?: V3; sit?: boolean } };
export type CardKind = "bond" | "news" | "ledger" | "sentence" | "pardon" | "plan" | "placard" | "deed" | "money";
export type Card = { kind: CardKind; p: V3; spin: number; s: number; flat?: boolean };
export type St3 = {
  light: "philly" | "chicago" | "london" | "night" | "broker" | "court" | "cell" | "office" | "auction" | "hotel" | "dig" | "bakerloo" | "picc" | "hamp" | "district" | "empty";
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number; key?: V3; sun?: V3;
  people?: Person3[]; subjects?: [string, V3, number][];
  cards?: Card[];
  /** hands on a held card: ink dots at these points (the holder's hands end there too) */
  grips?: V3[];
  /** a sign on the room's back wall (its middle, its width) that says where the room is */
  roomSign?: { text: string; sub?: string; p: V3; w: number; bg?: string; fg?: string; rotY?: number };
  /** the elevated car on the Loop (its middle x, street-local); elCrop = it runs past the frame on purpose */
  el?: { x: number }; elCrop?: boolean;
  /** the street-railway car (its middle x, street-local) */
  scar?: { x: number; z?: number };
  /** the tube train's first car's back end (z, tube-local) */
  train?: { z: number };
  /** the London office's piles of papers, 0 (a few sheets) .. 1 (tall) */
  stack?: number;
  gavel?: { p: V3; tilt?: number };
  /** (fix 3) a patterned oval rug on a room's floor: its middle, its width (x) and depth (z) */
  rug?: { p: V3; w: number; d: number; rot?: number };
  barge?: { p: V3; rotY?: number; s?: number };  // (fix 4) two coal lighters moored in the river (p: the near hull's waterline centre)
  /** an oil lamp (its base) */
  lamp?: V3;
  /** the Underground roundel hung from the station's vault (its middle) */
  roundel?: V3;
  /** the District steam engine on the station's track (its front buffer beam's z, tube-local) */
  loco?: { z: number };
  noBoards?: boolean;  // (fix 4) hide the station name boards (a board cut by one frame edge)
  hideBoards?: { wall?: "pw" | "tw"; z0: number; z1: number };  // (fix 4) hide the boards on one wall (platform "pw", track side "tw") between z0 and z1
  /** the new conductor rails laid from z0 to z1 (tube-local) */
  crail?: [number, number];
  /** (fix 4) a loose length of conductor rail from its foot on the track to its lifted end (world points) */
  liftRail?: [V3, V3];
  /** the prison gate's leaves open (the dark passage and the yard's light show) */
  gateOpen?: boolean;
  /** (fix 5) the prison's name sign: 0 hidden .. 1 shown (it fades in after the 33 MONTHS stamp, which must not land on it) */
  prSign?: number;
  flatSun?: boolean;  // (fix 5) no set mesh takes the sun's shadow map in this picture (Lots Road: the shadow box's edge drew a wedge)
  /** things that must be whole in frame or fully out (name, min corner, max corner) */
  wholes?: [string, V3, V3][];
};

// ---------------- helpers (the house kit) ----------------
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const L3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
type Shot = Partial<Cam> & { pos: V3; look: V3 };
const full = (c: Shot): Cam => ({ fov: 42, roll: 0, ...c });
const mix = (a: Cam, b: Cam, k: number): Cam => ({ pos: L3(a.pos, b.pos, k), look: L3(a.look, b.look, k), fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k });
const move = (a: Shot, b: Shot, f: number, f0: number, f1: number, ease: (u: number) => number = smooth): Cam => mix(full(a), full(b), ease((f - f0) / Math.max(1, f1 - f0)));
const u01 = (s: { a: number; b: number }, f: number) => clamp01((f - s.a) / Math.max(1, s.b - s.a));
const P = (who: string, p: V3, expr: Expr, look = 0, extra: Partial<Person3> = {}): Person3 => ({ who, p, expr, look, noCast: true, ...extra });
const add = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z];
/** a standing person's head */
const head = (p: V3, y = 1.5): V3 => add(p, 0, y, 0);
const PI = Math.PI;
/** the camera's right (horizontal) */
const camRight = (c: Cam): V3 => { const fx = c.look[0] - c.pos[0], fz = c.look[2] - c.pos[2], l = Math.hypot(fx, fz) || 1; return [-fz / l, 0, fx / l]; };
/** a paper held up in front of a standing figure at p: centred at y, 0.22 m toward the camera; both hands on its side edges,
 *  drawn as ink dots, the arms ending there (a paper's top stays under the chin: Clark recheck 3) */
/** the protest placard's stick (it runs from the middle of the placard's lower edge, PLACARD_STICK m down) */
export const PLACARD_STICK = 1.65;
const CARD_W: Record<CardKind, number> = { bond: 0.3, news: 0.36, ledger: 0.3, sentence: 0.3, pardon: 0.3, plan: 0.62, placard: 0.9, deed: 0.3, money: 0.26 };
const held = (c: Cam, p: V3, kind: CardKind, y = 0.95, s = 1): { card: Card; hw: V3[]; grips: V3[] } => {
  const tx = c.pos[0] - p[0], tz = c.pos[2] - p[2], l = Math.hypot(tx, tz) || 1, cp = add(p, (tx / l) * 0.22, y, (tz / l) * 0.22), r = camRight(c), e = (CARD_W[kind] / 2 - 0.002) * s;
  const L = add(cp, -r[0] * e, -0.04, -r[2] * e), Rr = add(cp, r[0] * e, -0.04, r[2] * e);
  return { card: { kind, p: cp, spin: 0, s }, hw: [L, Rr], grips: [L, Rr] }; };
/** a thing changing hands between two people standing side by side (a and b), at height y: each one's hand on its near edge */
const swap = (c: Cam, a: V3, b: V3, kind: CardKind, y: number, s = 1): { card: Card; a: V3; b: V3 } => {
  const m = L3(a, b, 0.5), tx = c.pos[0] - m[0], tz = c.pos[2] - m[2], l = Math.hypot(tx, tz) || 1, cp = add(m, (tx / l) * 0.22, y, (tz / l) * 0.22), r = camRight(c), e = (CARD_W[kind] * s) / 2;
  const sa = Math.sign((a[0] - m[0]) * r[0] + (a[2] - m[2]) * r[2]) || 1;
  return { card: { kind, p: cp, spin: 0, s }, a: add(cp, r[0] * e * sa, -0.01, r[2] * e * sa), b: add(cp, -r[0] * e * sa, -0.01, -r[2] * e * sa) }; };
/** a lateral move: the camera slides along its own right by dx over the shot, looking at the same point (no push-in) */
const slide = (s: { a: number; b: number }, f: number, pos: V3, look: V3, dx: number, fov = 44, dy = 0): Cam => { const c0: Cam = { pos, look, fov, roll: 0 }, r = camRight(c0), u = smooth(u01(s, f)) - 0.5;
  return { pos: add(pos, r[0] * dx * u, dy * u, r[2] * dx * u), look: add(look, r[0] * dx * u * 0.6, 0, r[2] * dx * u * 0.6), fov, roll: 0 }; };
/** the heading that turns a figure at p to face the point q */
const faceTo = (p: V3, q: V3) => Math.atan2(q[0] - p[0], q[2] - p[2]);  // (fix 3) the facing is (sin, cos) of the heading (world.ts backTo)
/** street-local points in each block */
const Pr = (x: number, z: number): V3 => St(BLK.PRISON + x, 0, z), Ch = (x: number, z: number): V3 => St(BLK.CHI + x, 0, z), Qy = (x: number, z: number): V3 => St(BLK.QUAY + x, 0, z);
const Pr3 = (x: number, y: number, z: number): V3 => St(BLK.PRISON + x, y, z);
const Lt = (x: number, z: number): V3 => St(BLK.LOTS + x, 0, z), Wa = (x: number, z: number): V3 => St(BLK.WALDORF + x, 0, z);
/** a point on the station's platform (x from the platform edge inward, z along it) */
const Pf = (x: number, z: number): V3 => Tb(STA.x + STA.edge + x, STA.py, z);
const TRK = (y: number, z: number): V3 => Tb(STA.x - 1.0, y, z);
/** the hand on a thing at his side (front view): out to his right or left at waist height */
const handTo = (p: V3, c: Cam, side: 1 | -1, y = 1.0, out = 0.42): V3 => { const r = camRight(c); return add(p, r[0] * out * side, y, r[2] * out * side); };
const ROOMSIGN = (text: string, sub: string | undefined, x: number, y: number, w: number) => ({ text, sub, p: Rm(x, y, ROOM.z1 - 0.06), w });

/** the opening's three pictures (whips at the caption-group starts 44 and 105) */
const HOOK_WHIPS = [44, 87];
/** (fix 4) hook B in the London office; the cell split into two pictures at "prison." */
const HB = { x: -2.6, z: 1.4, cx: 0.3, cy: 1.5, cz: -5.2, lx: 0.1, ly: 0.8, fov: 46, sx: -1.6, sy: 1.95 };
const HC2 = { x: -0.1, y: 1.1, z: -0.8, lx: 1.2, ly: 1.3, lz: 3.3, fov: 54 };
const SL = { x: -2.6, y: 2.9, z: -1.2, lx: 0.4, ly: 0.9, x2: 2.7, y2: 1.5, z2: -0.9, lx2: 0.3, ly2: 1.0 };
const FI = { x: 1.6, y: 2.6, z: -2.2, lx: -0.5, ly: 0.8, x2: -1.4, y2: 1.4, z2: -0.9, lx2: -0.95, ly2: 1.15 };
const OW = { x: 0.62, y: 2.3, z: 3.85, lx: 0.74, ly: 0.35, lz: -1.2, fov: 48 };
const CT = { jx: -0.12, x: 0.32, y: 1.6, z: -0.3, lx: 0.1, ly: 1.38, fov: 52, yx: 0.52, yz: 2.3, sx: 0.55, sy: 2.64, x2: -0.15, y2: 2.6, z2: -0.4, lx2: -0.15, ly2: 1.45, fov2: 44 };
const PD = { x: 0.0, y: 0.5, d: 2.7, lx: 0.1, ly: 2.2, fov: 78, x2: -1.6, y2: 1.2, d2: 2.6, lx2: 1.25, ly2: 1.12, fov2: 50 };
const CG = { x: 4.6, y: 3.2, z: -3.2, lx: 4.6, ly: 1.37, fov: 46, cx: 4.6, x2: 4.56, y2: 1.6, z2: -1.9, ly2: 1.12, fov2: 46 };
const LP = { x: 2.9, z: 3.4, lx: 40, lz: 9.5, y: 1.2, ly: 3.6, fov: 56, ex0: 66, exv: -8 };
const PT = { x: -16.7, z: -1.6, y: 2.7, lx: -19.8, lz: 1.2, ly: 1.15, fov: 52 };
const PR = { a1: -20.65, gap: 0.58, z: 4.7, cx: -20.08, cy: 1.45, cz: 0.7, lx: -20.18, ly: 1.48, fov: 56 };
const SA = { x: 130, y: 2.4, z: -45, lx: 10, ly: -15, lz: 12, fov: 50, wx: 124.8, wz: -43.1 };
const SB = { x: 20, y: 1.7, z: -24, ly: 7.4, fov: 14 };
const SP = { x: 2.0, y: 0.4, z: -2.6, lx: -0.6, ly: 1.75, lz: 1.0, fov: 54, x2: -1.0, y2: 1.5, z2: 5.5, lx2: 1.0, ly2: 7.0, lz2: 12.0, fov2: 60 };
const DS = { x: 0.95, z: 30.2, y: 1.5, lx: 0.55, ly: 1.75, cx: 0.85, lz: 38.0, fov: 54, x2: -0.4, z2: 24.5, y2: 2.2, lx2: -1.9, ly2: 1.2, lz2: 40, fov2: 24, wz: 35.65, lo: 44 };
const LS = { gs: 0.6, gr: 0, gx: 27.5, gz: 28, bx: 30, by: 2.6, bz: -4.8, blx: 2, bly: 24, bfov: 68, x: 33.4, y: 3.0, z: -12.0, lx: 4, ly: -12, fov: 60, x2: 20.0, y2: 0.4, z2: -6.0, lx2: 0, ly2: 21, fov2: 50 };
const EN = { x: 0.03, lx: 0.22 };
const BH = { x: 140, y: 75, z: -190, lx: -6, ly: 12, fov: 46 };
const LT = { px: 30.55, pz: -4.3, x: 30.0, y: 1.6, z: -9.0, lx: 8, ly: 10, fov: 64 };
const BG = { x: 0, y: 0.15, d: 138, lx: 0, ly: 40, fov: 46, wz: 3.0, wx: 9.0, wg: 0.62, cx: 8.95, cy: 1.2, cd: 4.6, cly: 1.75, cfov: 58 };  // (fix 3) station runs past both sides, chimneys whole, water only in the bottom fifth
const DB = { x: -0.45, y: 1.75, z: -3.0, lx: -0.38, ly: 0.95, lz: 2.3, fov: 52 };
const WD = { dx: -1.4, dz: 98.9, y: 1.3, ly: 8.4 };  // (fix 5) lens a little higher: the doorman's head under the hotel's roofline, not on it
const DD = { x: 1.88, y: 1.4, z: -0.9, lx: 1.94, ly: 1.1, lz: 3.4, fov: 55, x2: -0.45, y2: 3.2, z2: -2.4, lx2: -0.9, ly2: 1.4, lz2: 3.0, fov2: 50 };
const AU = { x: 1.9, y: 1.5, z: -0.6, lx: 0.1, ly: 1.25, lz: 2.6, fov: 50, x2: -0.2, y2: 1.35, z2: -1.1, lx2: -0.6, ly2: 1.2, lz2: 2.4, fov2: 50 };
const TT = { yx: 0.47, ex: -0.55, z: 4.8, cx: 0.05, cy: 2.5, cz: 0.7, lx: 0.0, ly: -0.7, fov: 54 };
const SC = { x: -1.0, y: 1.1, d: 6.6, lx: -0.42, ly: 1.45, lz: 1.7, fov: 40 };
const BK = { gx: 0.4, gap: 0.62, z: 33.0, cx: 2.6, cz: 29.2, lx: -1.85, lz: 37, cy: 2.3, ly: 0.7, fov: 54, mir: 1, tz: 12 };
const HM = { x: 0.6, z: 17.2, y: 1.5, lx: -0.6, ly: 2.2, fov: 52, x2: 2.3, z2: 17.4, y2: 1.4, lx2: -1.35, ly2: 2.2, lz2: 27, fov2: 54 };
/** (fix 3) the broker's office rug: one place in every shot of that room (continuity) */
const OFFICE_RUG = { p: Rm(-0.3, 0, 1.4), w: 4.6, d: 3.0 };
const HC = { x: -1.45, y: 1.55, z: -0.2, lx: 1.27, lz: 3.6, ly: 1.3, fov: 52 };
/** (fix 5) loop A: Yerkes stands to the left of the car's line so the car on the El never sits on his hat */
const LA = { x: 3.8, z: 5.6 };  // (fix 5, second pass) loop A: Yerkes further off and the lens higher, so his hat sits under the elevated deck, not on it
const i0C = (s: { a: number; b: number }, f: number): V3 => (f < Wc(6, "elevated") ? Ch(LA.x, LA.z) : Ch(6.76, 3.5));
const HK = { p1x: 1.1, p1z: 33.0, p2x: 1.9, p2z: 33.8, rx: 1.05, ry: 3.85, rz: 35.5, cx: 1.6, cz: 26.4, lx: 1.2, lz: 34, cy: 1.6, ly: 0.6, fov: 50 };

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // Three of London's Tube lines / were financed by an American who'd done time / in a Philadelphia prison.
  // (Yerkes review 1, faults 1, 2, 24) A: a London tube platform that says so at frame 0: the Underground roundel hung big from
  // the round vault, the train standing in, two passengers above the captions; B: Yerkes, the American, in his top hat, a
  // bundle of money in his hands ("financed"); C: him in his cell: the barred door, the barred window, the iron bed whole
  hook: (s, f) => {
    // (fix 3: the passengers were 16 % tall over a bare platform floor) the camera close in front of the two passengers, their
    // feet near the frame's foot, the roundel hung over and behind them, the train beside them
    if (f < HOOK_WHIPS[0]) { const P1 = Pf(HK.p1x, HK.p1z), P2 = Pf(HK.p2x, HK.p2z), RN = Tb(STA.x + STA.edge + HK.rx, HK.ry, HK.rz);
      const cam = move({ pos: Pf(HK.cx, HK.cz), look: Pf(HK.lx, HK.lz) }, { pos: Pf(HK.cx - 0.1, HK.cz + 0.3), look: Pf(HK.lx - 0.05, HK.lz) }, f, 0, 43);
      const c2: Cam = { pos: add(cam.pos, 0, HK.cy, 0), look: add(cam.look, 0, HK.ly, 0), fov: HK.fov, roll: 0 };
      return { light: "bakerloo", dof: 0.08, focus: head(P1), cam: c2, train: { z: 20 }, roundel: RN, noBoards: true /* (fix 5) a board was cut by the left edge */, people: [P("pass1", P1, "smile", -0.5, { heading: PI }), P("pass2", P2, "smile", -0.6, { heading: PI })],
        subjects: [["the roundel", RN, 0.3], ["the train", Tb(STA.x + 0.32, 2.0, HK.p1z + 3), 0.6], ["a passenger", head(P1), 0.25]] }; }
    // (fix 4: B stood against a bare dark wall that said nowhere, held 2 s) B is now 43 frames in the London office: the
    // UNDERGROUND ELECTRIC RAILWAYS sign over him, the window, the rug; the cell takes over at "done time"
    if (f < HOOK_WHIPS[1]) { const C = Rm(HB.x, 0, HB.z);
      const cam = move({ pos: add(C, HB.cx + 0.2, HB.cy, HB.cz), look: add(C, HB.lx, HB.ly, 0), fov: HB.fov }, { pos: add(C, HB.cx - 0.15, HB.cy, HB.cz), look: add(C, HB.lx, HB.ly, 0), fov: HB.fov }, f, HOOK_WHIPS[0], HOOK_WHIPS[1] - 1);
      const H = held(cam, C, "money", 1.16);
      return { light: "office", rug: { p: add(C, 0.1, 0, -1.0), w: 2.8, d: 2.8 }, dof: 0.2, focus: head(C), cam, people: [P("yerkes", C, "smile", 0, { heading: PI, hw: H.hw })], cards: [H.card], grips: H.grips,
        roomSign: ROOMSIGN("UNDERGROUND ELECTRIC", "RAILWAYS OF LONDON", HB.sx, HB.sy, 1.0),
        subjects: [["Yerkes", head(C), 0.25], ["the money", H.card.p, 0.05]] }; }
    const C = Rm(CELLBED.x - 0.15, CELLBED.y + 0.08, CELLBED.z - CELLBED.w / 2 - 0.02);
    // (fix 3: bare cell floor filled the bottom 30 %) closer, a little higher, aimed lower: the iron bed's legs at the frame's foot
    // (fix 4: the cell held 2 s) a second picture at "prison.": closer on him from the bed's foot, the barred window over him
    const c1 = GROUP_STARTS.find((g) => g >= 115)!;
    const cam = f < c1 ? move({ pos: Rm(HC.x + 0.06, HC.y, HC.z), look: Rm(HC.lx, HC.ly, HC.lz), fov: HC.fov }, { pos: Rm(HC.x - 0.06, HC.y, HC.z), look: Rm(HC.lx - 0.04, HC.ly, HC.lz), fov: HC.fov }, f, HOOK_WHIPS[1], c1)
      : move({ pos: Rm(HC2.x + 0.05, HC2.y, HC2.z), look: Rm(HC2.lx, HC2.ly, HC2.lz), fov: HC2.fov }, { pos: Rm(HC2.x - 0.05, HC2.y, HC2.z), look: Rm(HC2.lx, HC2.ly, HC2.lz), fov: HC2.fov }, f, c1, s.b);
    const cellWholes: [string, V3, V3][] = f < c1 ? [["the cell bed", Rm(CELLBED.x - CELLBED.l / 2, 0, CELLBED.z - CELLBED.w / 2), Rm(CELLBED.x + CELLBED.l / 2, CELLBED.y + 0.4, CELLBED.z + CELLBED.w / 2)],
        ["the barred door", Rm(CELL_DOOR.x - CELL_DOOR.w / 2 - 0.1, 0, ROOM.z1 - 0.1), Rm(CELL_DOOR.x + CELL_DOOR.w / 2 + 0.1, CELL_DOOR.h + 0.1, ROOM.z1)]]
      // (fix 4, second pass: the bed was cut by the left edge only, then a closer try put the window under the top label band)
      // front-on from the bed's foot, the bed whole, the window clear of the top band
      : [["the cell bed", Rm(CELLBED.x - CELLBED.l / 2, 0, CELLBED.z - CELLBED.w / 2), Rm(CELLBED.x + CELLBED.l / 2, CELLBED.y + 0.4, CELLBED.z + CELLBED.w / 2)]];  // the barred door wholly out past the right edge
    return { light: "cell", dof: 0.12, focus: add(C, 0, 0.9, 0), cam, people: [P("convict", C, "nervous", 0.2, { mode: "sit", seated: true, onBoard: true, heading: PI })],
      subjects: [["Yerkes", add(C, 0, 0.9, 0), 0.25], ["the barred window", Rm(CELL_WIN.x, CELL_WIN.y, ROOM.z1 - 0.05), 0.2]],
      wholes: cellWholes };
  },
  // His name was Charles Tyson Yerkes.: by the Thames, front on, a calm sure face, the top hat; a slow slide
  // (fix 3: one setup held 2.4 s) a second picture at "Yerkes.": closer, from his left-front quarter and a little lower
  // (fix 5: Lots Road was cut by the left edge and his hat sat on its roof) A from his other front quarter: the station is out of
  // frame in both pictures, river and far bank behind him
  name: (s, f) => { const C = Lt(-6, 1.6), [i, ss] = beat(s, f, [Wc(1, "yerkes")]);
    const cam = i === 0 ? slide(ss, f, add(C, -2.3, 1.5, -3.3), add(C, 0.0, 1.38, 0.5), 0.5, 46) : slide(ss, f, add(C, 1.6, 1.15, -3.0), add(C, 0.05, 1.45, 0.3), 0.2, 46);
    return { light: "london", dof: 0.25, focus: head(C), cam, people: [P("yerkes", C, "smile", 0, { heading: PI })], subjects: [["Yerkes", head(C), 0.25]] }; },
  // In 1871, he was a Philadelphia broker: the broker's office (its sign), Yerkes holding up a city bond (front, eye level)
  broker: (s, f) => { const C = Rm(-0.4, 0, 1.8);
    const cam = slide(s, f, Rm(-0.9, 1.3, -3.0), Rm(-0.5, 1.28, 1.8), 0.3, 46);
    const H = held(cam, C, "bond", 1.0);
    return { light: "broker", rug: OFFICE_RUG, dof: 0.2, focus: head(C), cam, people: [P("yerkes", C, "smile", 0, { hw: H.hw, heading: PI })], cards: [H.card], grips: H.grips,
      roomSign: ROOMSIGN("BANKER & BROKER", "PHILADELPHIA", 0.55, 2.55, 1.4), subjects: [["Yerkes", head(C), 0.25], ["the bond", H.card.p, 0.05]] }; },
  // ...broker selling the city's bonds.: (Yerkes review 1, faults 4, 5) a wide two-shot from high: he hands a bond to a client,
  // both men's hands on it; no window
  // (fix 3: 35 % figures over bare floorboards, one setup 2 s) closer and lower, their feet near the frame's foot; a second
  // picture at "bonds.": the bond between their hands from the client's side
  sell: (s, f) => { const Y = Rm(-0.05, 0, 1.9), Cl = Rm(0.88, 0, 2.0), [i, ss] = beat(s, f, [Wc(2, "bonds")]);
    // (fix 5: four office shots in a row from the same front-on eye-level camera read as one held picture) A from high on his
    // right, looking down on the two and the rug; B low and close from the client's side, looking up past the bond
    const cam = i === 0 ? slide(ss, f, Rm(SL.x, SL.y, SL.z), Rm(SL.lx, SL.ly, 2.0), 0.1, 50) : slide(ss, f, Rm(SL.x2, SL.y2, SL.z2), Rm(SL.lx2, SL.ly2, 2.0), 0.1, 50);
    const S2 = swap(cam, Y, Cl, "bond", 1.2, 0.9);
    return { light: "broker", rug: OFFICE_RUG, dof: 0.15, focus: head(L3(Y, Cl, 0.5)), cam, people: [P("yerkes", Y, "smile", -0.4, { hw: [S2.a], heading: PI }), P("client", Cl, "smile", 0.4, { hw: [S2.b], heading: PI })], cards: [S2.card], grips: [S2.a, S2.b],
      subjects: [["Yerkes", head(Y), 0.25], ["the buyer", head(Cl), 0.25], ["the bond", S2.card.p, 0.05]] }; },
  // Then the Great Chicago Fire set off a panic,: (faults 4, 24) low and from the left, closer: the clerk holds up the evening
  // paper (CHICAGO IN FLAMES) above the captions, Yerkes beside him, worried
  fire: (s, f) => { const K = Rm(0.0, 0, 1.75), Y = Rm(-0.95, 0, 2.05);
    // (recheck 2, fault 24: the caption ran across the paper's foot) the camera tilts down a little so the whole paper sits above
    // the caption band
    // (fix 3: one setup 2.3 s) a second picture at "off a panic": from the other side, closer on the two worried faces and the paper
    const [i, ss] = beat(s, f, [Wc(3, "off")]);
    // (fix 5) A high from the front-left, B low and close from the right
    const cam = i === 0 ? slide(ss, f, Rm(FI.x, FI.y, FI.z), Rm(FI.lx, FI.ly, 1.9), 0.1, 48) : slide(ss, f, Rm(FI.x2, FI.y2, FI.z2), Rm(FI.lx2, FI.ly2, 1.9), 0.1, 50);
    // (fix 4, second pass) the two stood head against head: the clerk a step further from him, the second picture a step back
    const H = held(cam, K, "news", 0.9);  // (fix 4: the paper sat against his mouth) its top well under the chin
    // (fix 5, second pass: B was still the same two-shot as A) B is Yerkes alone, close, the panic on his face
    if (i === 1) return { light: "broker", rug: OFFICE_RUG, dof: 0.15, focus: head(Y), cam, closeup: true, people: [P("yerkes", Y, "nervous", -0.6, { heading: PI })],
      subjects: [["Yerkes", head(Y), 0.25]] };
    return { light: "broker", rug: OFFICE_RUG, dof: 0.15, focus: H.card.p, cam, closeup: true, people: [P("clerk", K, "nervous", 0, { hw: H.hw, heading: PI }), P("yerkes", Y, "nervous", -0.6, { heading: PI })], cards: [H.card], grips: H.grips,
      subjects: [["the paper", H.card.p, 0.06], ["Yerkes", head(Y), 0.25]] }; },
  // ...and he couldn't pay the city what he owed.: (faults 4, 5) the reverse angle, from high: the city's treasury man holds the
  // ledger out to him; Yerkes, empty-handed, worried
  owe: (s, f) => { const O = Rm(0.95, 0, 0.55), Y = Rm(0.25, 0, 0.45);
    const cam = slide(s, f, Rm(OW.x, OW.y, OW.z), Rm(OW.lx, OW.ly, OW.lz), 0.08, OW.fov);  // (fix 3) aimed higher: their feet near the frame's foot
    const H = held(cam, O, "ledger", 1.0, 0.85);
    return { light: "broker", rug: OFFICE_RUG, dof: 0.15, focus: head(Y), cam, people: [P("official", O, "firm", 0.3, { hw: H.hw, heading: 0 }), P("yerkes", Y, "nervous", -0.5, { heading: 0 })], cards: [H.card], grips: H.grips,
      subjects: [["the treasury man", head(O), 0.25], ["Yerkes", head(Y), 0.25], ["the ledger", H.card.p, 0.05]] }; },
  // He was convicted of larceny and sentenced to 33: (fault 6) the judge stands behind his bench (its front hides his legs),
  // both hands on the sentence's edges; the COURT sign well clear of his head; Yerkes before the bench, worried
  court: (s, f) => { const J = Rm(CT.jx, 0.45, BENCH.z + 0.55), Y = Rm(CT.yx, 0, CT.yz);
    // (fix 3: the judge read small, one setup 2.2 s) closer; a second picture at "sentenced": the judge alone, close, reading it
    const [i, ss] = beat(s, f, [Wc(4, "sentenced")]);
    const cam = i === 0 ? slide(ss, f, Rm(CT.x, CT.y, CT.z), Rm(CT.lx, CT.ly, 2.6), 0.1, CT.fov) : slide(ss, f, Rm(CT.x2, CT.y2, CT.z2), Rm(CT.lx2, CT.ly2, J[2]), 0.08, CT.fov2);
    const H = held(cam, J, "sentence", i === 1 ? 1.04 : 1.0);
    return { light: "court", dof: 0.12, focus: head(J), cam, people: [P("judge", J, "firm", 0, { hw: H.hw, heading: PI, air: true, y0: 0.45 }), ...(i === 0 ? [P("yerkes", Y, "nervous", 0.6, { heading: PI })] : [])], cards: [H.card], grips: H.grips,
      // (fix 3 QA) the wide picture shows the whole bench and the COURT sign; the close one runs the bench past both edges
      // (fix 4: the judge was 5 % of the frame with Yerkes' hat against his paper) the first picture is closer: the bench runs
      // past both edges, the judge big behind it, Yerkes beside him at the bench's front (not in front of him), the sign over Yerkes
      roomSign: i === 0 ? ROOMSIGN("COURT", "PHILADELPHIA", CT.sx, CT.sy, 0.9) : undefined, closeup: true,
      subjects: [["the judge", head(J), 0.25], ["the sentence", H.card.p, 0.05], ...(i === 0 ? [["Yerkes", head(Y), 0.25] as [string, V3, number]] : [])] }; },
  // ...months in Eastern State Penitentiary.: (fault 7) the prison's gate: a round stone arch with heavy studded doors and its
  // name over it; Yerkes in prison grey walked to it by a guard, both in profile
  gate: (s, f) => { const u = u01(s, f), g = Pr(0, PRISON.z), x = -1.75 + 0.5 * u;
    const Yc = Pr(x, PRISON.z - 15.0), Gd = Pr(x + 0.78, PRISON.z - 15.2), ph = (f * 0.04) % 1;
    const cam = move({ pos: Pr3(-1.25, 0.5, PRISON.z - 19.4), look: Pr3(-1.05, 4.95, PRISON.z - 1.5) }, { pos: Pr3(-1.1, 0.5, PRISON.z - 19.3), look: Pr3(-0.95, 4.95, PRISON.z - 1.5) }, f, s.a, s.b);
    cam.fov = 60;
    // (fix 5: the 33 MONTHS stamp landed on the name sign, its letters showing through) the sign fades in as the stamp leaves
    return { light: "philly", dof: 0, focus: head(Yc), cam, shadowR: 40, prSign: clamp01((f - Wc(4, "eastern")) / 5), people: [P("convict", Yc, "nervous", 0, { side: { phase: ph, mirror: false, stride: 0.7 } }), P("pguard", Gd, "firm", 0, { side: { phase: (ph + 0.5) % 1, mirror: false, stride: 0.7 } })],
      subjects: [["the gate", add(g, 0, 3.4, -1.8), 0.6], ["Yerkes", head(Yc), 0.25], ["the guard", head(Gd), 0.25]],
      wholes: [["the gate and its name", Pr3(-3.7, 0, PRISON.z - 2.1), Pr3(3.7, PRISON.gateH + 2.1 + 3.2, PRISON.z - 1.5)]] }; },
  // He walked out after seven, with a pardon.: (fault 8) the same gate open behind him: Yerkes, in his own coat and hat again,
  // walks out toward us, eyes open, glad, the pardon held low in both hands (above the captions); the camera backs away
  // (fix 3: he was 22 % tall in a big dark doorway over a bare yard, one setup 2.4 s) the camera close in front of him as he
  // walks out, his feet near the frame's foot, the open gate behind; a second picture at "with a pardon": closer, from his left
  pardon: (s, f) => { const u = u01(s, f), C = Pr(0.1, PRISON.z - 3.4 - 3.0 * u), [i] = beat(s, f, [Wc(5, "with")]);
    const cam: Cam = i === 0 ? { pos: Pr3(PD.x, PD.y, PRISON.z - 3.4 - 3.0 * u - PD.d), look: Pr3(PD.lx, PD.ly, PRISON.z - 1.5 - 3.0 * u), fov: PD.fov, roll: 0 }
      : { pos: Pr3(PD.x2, PD.y2, PRISON.z - 3.4 - 3.0 * u - PD.d2), look: Pr3(PD.lx2, PD.ly2, PRISON.z - 1.5 - 3.0 * u), fov: PD.fov2, roll: 0 };
    const H = held(cam, C, "pardon", 1.06, 0.85);
    // (fix 3) the pardon shows in his hands in the second picture, the one its words fall on
    // (fix 4: the gate read as a dark void, the lower third bare floor) low and wide: the whole stone arch and its fan window
    // (the gate the last shot named) over him as he walks out, his feet near the bottom fifth
    // (fix 5: the pull-back brought the name sign in at the top, cut by the edge) the sign is off here
    return { light: "philly", dof: 0.1, focus: head(C), cam, gateOpen: true, prSign: 0, people: [P("yerkes", C, "smile", 0, { hw: i === 0 ? undefined : H.hw, heading: PI, march: (u * 3.2) % 1 })], cards: i === 0 ? [] : [H.card], grips: i === 0 ? [] : H.grips,
      subjects: [["Yerkes", head(C), 0.25], ...(i === 0 ? [["the open gate", Pr3(0, 3.2, PRISON.z - 1.6), 0.6] as [string, V3, number]] : [["the pardon", H.card.p, 0.05] as [string, V3, number]])] }; },  // (the arch fills the picture behind him: a background, not a "whole")
  // So he started over in Chicago, buying up street railways: (fault 9; recheck 2: the long car was a yellow band with its wheels
  // under the captions) from high over the two men, a short street-railway car whole on its far track behind them, wheels on
  // its rails, clear above the hats; the camera stands between two of the elevated's spans so no column crosses the car.
  // Yerkes pays the owner (the money, both their hands on it), then takes the deed
  // (fix 3: 27 % figures over a bare street, one setup 2.7 s) closer, their feet near the frame's foot, the car still whole
  // above the hats; a second picture at "buying": the deed changing hands, closer and steeper from his side (the car out of frame)
  chicago: (s, f) => { const Y = Ch(5.0, 2.0), Sl = Ch(4.3, 2.1), [i, ss] = beat(s, f, [Wc(6, "buying")]), first = i === 0;
    // (fix 5: the car sat on his hat, two men and the money pushed it there) A: Yerkes alone, newly arrived, from high, the short
    // street car whole on its far track well above his hat; B: the deed changing hands with the street railway's owner
    const cam = first ? slide(ss, f, St(BLK.CHI + CG.x, CG.y, CG.z), St(BLK.CHI + CG.lx, CG.ly, 3.0), 0.1, CG.fov) : slide(ss, f, St(BLK.CHI + CG.x2, CG.y2, CG.z2), St(BLK.CHI + 4.55, CG.ly2, 2.0), 0.15, CG.fov2);
    const Ya = Ch(4.6, 2.0);
    if (first) return { light: "chicago", dof: 0.04, focus: head(Ya), cam, shadowR: 40, scar: { x: CG.cx, z: SCAR.farZ }, people: [P("yerkes", Ya, "smile", 0.3, { heading: PI })],
      subjects: [["Yerkes", head(Ya), 0.25], ["the street car", St(BLK.CHI + CG.cx, 1.6, SCAR.farZ - 1.2), 0.3]],
      wholes: [["the street car", Ch(CG.cx - SCAR.hl, SCAR.farZ - 1.3), St(BLK.CHI + CG.cx + SCAR.hl, 3.05, SCAR.farZ + 1.3)]] };
    const X = swap(cam, Sl, Y, "deed", 1.2, 0.85);
    return { light: "chicago", dof: 0.04, focus: head(Y), cam, people: [P("yerkes", Y, "smile", -0.4, { hw: [X.b], heading: PI }), P("seller", Sl, "smile", 0.4, { hw: [X.a], heading: PI })],
      cards: [X.card], grips: [X.a, X.b],
      subjects: [["Yerkes", head(Y), 0.25], ["the owner", head(Sl), 0.25], ["the deed", X.card.p, 0.05]] }; },
  // ...and ringing downtown with the elevated Loop.: (fault 10) the Loop's steel structure running off at an angle, a train on it,
  // Yerkes in the foreground from the knees up, well under the pill
  // (fix 3: one setup 2.1 s) a second picture at "elevated": from his other side and low, the train passing over him on the Loop
  loop: (s, f) => { const C = i0C(s, f), u = u01(s, f), [i, ss] = beat(s, f, [Wc(6, "elevated")]), ex = i === 0 ? -22 - 4 * u : LP.ex0 + LP.exv * u01(ss, f);
    const cam = i === 0 ? slide(ss, f, Ch(10.1, 2.2), Ch(-16, 13.5), 0.15, 50) : slide(ss, f, Ch(LP.x, LP.z), Ch(LP.lx, LP.lz), 0.15, LP.fov);
    const c2: Cam = i === 0 ? { ...cam, pos: [cam.pos[0], 1.75, cam.pos[2]], look: [cam.look[0], 2.5, cam.look[2]] } : { ...cam, pos: [cam.pos[0], LP.y, cam.pos[2]], look: [cam.look[0], LP.ly, cam.look[2]] };
    return { light: "chicago", dof: 0.05, focus: head(C), cam: c2, closeup: true, el: { x: ex }, elCrop: true, people: [P("yerkes", C, "smile", -0.6, { heading: i === 0 ? PI / 2 : faceTo(C, c2.pos) })],
      subjects: [["the elevated car", St(BLK.CHI + ex, CHI.elY + 1.9, CHI.elZ - 1.5), 1.0], ["Yerkes", head(C), 0.25]],
      // (fix 5: the car was cut by the left and top edges with its right end in frame) the car whole on the structure
      wholes: [["the elevated car", St(BLK.CHI + ex - 7.2, CHI.elY, CHI.elZ - 1.45), St(BLK.CHI + ex + 7.2, CHI.elY + 3.6, CHI.elZ + 1.45)]] }; },
  // When Chicago turned against him, he sold out: (fault 11) protesters under the elevated, one holding the placard up high
  // on its pole; in front, Yerkes hands the deed to the buyer, then takes the money
  protest: (s, f) => { const [i, ss] = beat(s, f, [Wc(7, "him,")]), first = i === 0;
    // (fix 5: three men in a row, two idle) two protesters in depth: the placard man in front, both hands on its pole, an older man
    // a step behind him shaking his fist
    // (fix 4: the protesters were two small figures stacked behind the buyer) two pictures. First ("When Chicago turned
    // against"): the three protesters side by side under the elevated, big, the placard up on its pole. Second ("him, he sold
    // out"): Yerkes hands the deed to the buyer, close
    const Y = Ch(-19.2, 0.9), Bu = Ch(-20.25, 1.0), A1 = Ch(PR.a1, PR.z), A2 = Ch(PR.a1 + PR.gap, PR.z + 1.4);
    if (first) { const cam = slide(ss, f, St(BLK.CHI + PR.cx, PR.cy, PR.cz), St(BLK.CHI + PR.lx, PR.ly, PR.z), 0.06, PR.fov);
      // the pole stands in front of his left shoulder and leans out past his head (12 degrees, the placard leaning with it); his
      // two hands on it at chest and waist height
      const r = camRight(cam), lean = 0.21, up = (d: number): V3 => [-r[0] * Math.sin(lean) * d, Math.cos(lean) * d, -r[2] * Math.sin(lean) * d];
      const pb = add(A1, -r[0] * 0.15, 0.42, -0.3 - r[2] * 0.15), along = (d: number) => add(pb, ...up(d)), pc = along(PLACARD_STICK + 0.3), h1 = along(0.5), h2 = along(0.85);  // (fix 4) the pole held lower: the placard under the top buttons
      return { light: "chicago", dof: 0.08, focus: head(A2), cam, people: [P("worker1", A1, "set", 0.1, { hw: [h1, h2], heading: PI }), P("worker3", A2, "firm", -0.2, { heading: PI, wave: 1 })],
        cards: [{ kind: "placard", p: pc, spin: lean, s: 1.0 }], grips: [h1, h2],
        subjects: [["the placard", pc, 0.08], ["a protester", head(A1), 0.25], ["a protester", head(A2), 0.25]] }; }
    // (fix 5: the same picture as the deed in shot 10) from high on his left, three-quarter, the street running away behind them:
    // the buyer pays him out (the money changing hands)
    const cam = slide(ss, f, Ch(PT.x, PT.z), Ch(PT.lx, PT.lz), 0.1, PT.fov), c2: Cam = { ...cam, pos: [cam.pos[0], PT.y, cam.pos[2]], look: [cam.look[0], PT.ly, cam.look[2]] };
    const X = swap(c2, Bu, Y, "money", 1.2, 1.0);
    return { light: "chicago", dof: 0.08, focus: head(Y), cam: c2, shadowR: 40, people: [P("yerkes", Y, "smile", -0.4, { hw: [X.b], heading: faceTo(Y, c2.pos) }), P("buyer", Bu, "smile", 0.4, { hw: [X.a], heading: faceTo(Bu, c2.pos) })],
      cards: [X.card], grips: [X.a, X.b],
      subjects: [["Yerkes", head(Y), 0.25], ["the buyer", head(Bu), 0.25], ["the money", X.card.p, 0.05]] }; },
  // ...and sailed for London.: (fault 12) an ocean liner at the quay (black hull, white decks, buff funnels), the water between,
  // Yerkes in his top hat walking up the gangway in profile
  // (fix 3: he was 16-22 % tall and shrinking, one setup 2.1 s) the camera follows him up the gangway, close; a second picture
  // at "From": from higher on the quay behind him, the hull and funnel over him as he reaches the deck
  // (fix 4: he was 19 % tall over a dark hull, the liner only a funnel corner) low on the quay close behind him, looking up:
  // him a third of the frame with his feet near the bottom fifth and his face over the captions, the hull past both edges,
  // its portholes and white deck, a whole buff funnel above (searched with tools/yk_shipsearch.ts)
  ship: (s, f) => { const u = u01(s, f), gx = BLK.QUAY + 6, [i, ss] = beat(s, f, [Wc(8, "from")]);
    // (fix 5: a dark wall with portholes and a funnel dome did not read as a liner) A: the whole liner from far down the quay off
    // its bow, the water, the white decks and both funnels, Yerkes walking along the quay toward it in front; B: side-on, him
    // walking up the gangway, the hull with its portholes behind, the water under the gangway
    if (i === 0) { const C: V3 = [BLK.QUAY + SA.wx + 0.5 * u01(ss, f), 0, SA.wz];
      const cam = slide(ss, f, [BLK.QUAY + SA.x, SA.y, SA.z], [BLK.QUAY + SA.lx, SA.ly, SA.lz], 0.15, SA.fov);
      return { light: "philly", dof: 0, focus: head(C), cam, shadowR: 60, people: [P("yerkes", C, "smile", 0, { side: { phase: (f * 0.035) % 1, mirror: false, stride: 0.7 } })],
        subjects: [["Yerkes", head(C), 0.25], ["the ship", [BLK.QUAY + 20, 8, QUAY.ship - 0.1], 2]],
        wholes: [["the liner", [BLK.QUAY - QUAY.shipL / 2, QUAY.waterY, QUAY.ship], [BLK.QUAY + QUAY.shipL / 2 - 12, 22.2, QUAY.ship + 15]], ["the bow", [BLK.QUAY + QUAY.shipL / 2 + 5.8, QUAY.waterY, QUAY.ship + 7.3], [BLK.QUAY + QUAY.shipL / 2 + 6, 7, QUAY.ship + 7.7]]] }; }
    // B: aboard, at the rail amidships between the funnels, waving to the quay: the hull with its portholes under him, the white
    // decks behind, seen from far down the quay with a long lens
    const C: V3 = [BLK.QUAY + SB.x, 7.0, QUAY.ship + 0.6];
    const cam = slide(ss, f, [BLK.QUAY + SB.x, SB.y, SB.z], [BLK.QUAY + SB.x, SB.ly, QUAY.ship], 0.3, SB.fov);
    return { light: "philly", dof: 0, focus: head(C), cam, shadowR: 50, people: [P("yerkes", C, "smile", 0, { air: true, heading: PI, wave: 1 })],
      subjects: [["Yerkes", head(C), 0.25], ["the ship", [BLK.QUAY + SB.x + 1.2, 5.4, QUAY.ship - 0.05], 0.5]] }; },
  // From 1900, he took over stalled tube schemes:: in a half-dug tube tunnel at its stopped shield, Yerkes and the engineer
  // looking over the tunnel plan held between them (framed lower: fault 13, the stamp clear of the hat)
  tunnel: (s, f) => { const Y = Tb(TUN.x + TT.yx, 0, TUN.face - TT.z), E = Tb(TUN.x + TT.ex, 0, TUN.face - TT.z + 0.15);
    // (fix 5: shots 14-15 were three pictures of the two men front-on before the shield) the reverse angle: from the shield's
    // face looking back down the stalled tunnel, its rings running away to the lit shaft, the two men over the plan
    const cam = slide(s, f, Tb(TUN.x + TT.cx, TT.cy, TUN.face - TT.cz), Tb(TUN.x + TT.lx, TT.ly, TUN.face - 14), 0.15, TT.fov);
    const S2 = swap(cam, Y, E, "plan", 1.3, 0.62);
    return { light: "dig", dof: 0.15, focus: head(L3(Y, E, 0.5)), cam, people: [P("yerkes", Y, "smile", -0.3, { hw: [S2.a], heading: 0 }), P("engineer", E, "smile", 0.3, { hw: [S2.b], heading: 0 })], cards: [S2.card], grips: [S2.a, S2.b],
      subjects: [["Yerkes", head(Y), 0.25], ["the engineer", head(E), 0.25], ["the plan", S2.card.p, 0.08]] }; },
  // Baker Street and Waterloo, / Piccadilly, / Hampstead.: (fault 14) the dig going again under him: Yerkes at the shield with a
  // navvy holding his lamp up; the camera ahead of the tip wagon (no slab in front); the line pills all one size
  schemes: (s, f) => { const N1 = Tb(TUN.x + 0.45, 0, TUN.face - 1.5), Y = Tb(TUN.x - 0.42, 0, TUN.face - 1.7);
    // (fix 4: a navy-coated navvy with a lantern read as the engineer changing costume) the same engineer as in the shot before,
    // in his brown suit and cap, holding the same plan up
    // (fix 3: one setup 2.5 s) a second picture at "Piccadilly": lower and from the tunnel's left side, closer on the two men
    // (fix 5: the two pictures were the same two-shot twice) B is Yerkes alone at the shield, low, looking up at him (the engineer gone back to work)
    const [i, ss] = beat(s, f, [Wc(8, "piccadilly")]);
    const cam = i === 0 ? move({ pos: Tb(TUN.x + 0.05, 1.45, TUN.face - 5.6), look: Tb(TUN.x + 0.02, 1.3, TUN.face) }, { pos: Tb(TUN.x - 0.08, 1.45, TUN.face - 5.4), look: Tb(TUN.x + 0.02, 1.3, TUN.face) }, f, ss.a, ss.b)
      : move({ pos: Tb(TUN.x + SC.x, SC.y, TUN.face - SC.d), look: Tb(TUN.x + SC.lx, SC.ly, TUN.face - SC.lz) }, { pos: Tb(TUN.x + SC.x - 0.12, SC.y, TUN.face - SC.d + 0.15), look: Tb(TUN.x + SC.lx, SC.ly, TUN.face - SC.lz) }, f, ss.a, ss.b);
    cam.fov = i === 0 ? 60 : SC.fov;
    const H = held(cam, N1, "plan", 1.08, 0.62);
    return { light: "dig", dof: 0.08, focus: head(Y), cam, people: [...(i === 0 ? [P("engineer", N1, "smile", -0.3, { heading: PI, hw: H.hw })] : []), P("yerkes", Y, "smile", 0.3, { heading: PI })], cards: i === 0 ? [H.card] : [], grips: i === 0 ? H.grips : [],
      subjects: i === 0 ? [["Yerkes", head(Y), 0.25], ["the engineer", head(N1), 0.25], ["the plan", H.card.p, 0.06], ["the shield", Tb(TUN.x, 2.6, TUN.face - 0.2), 0.5]] : [["Yerkes", head(Y), 0.25]] }; },
  // He electrified the steam-hauled District Railway,: (fault 15) a District platform: a steam tank engine standing in, and in
  // front of it the new conductor rails being laid, a workman kneeling at their end with both hands on the rail; Yerkes on
  // the platform above him, watching
  district: (s, f) => { const C = Pf(DS.cx, 33.6), W1 = Tb(STA.x - 1.7, 0, DS.wz);
    // (fix 3: 24 % figures over bare platform boards, one setup 2.2 s) closer, his feet near the frame's foot; a second picture
    // at "District"
    // (fix 4: the workman stood idle and the engine was cut by one edge) the second picture looks down the track from high on the
    // platform: the workman stands at the end of the new conductor rail, lifting the next length into place with both hands,
    // the steam engine whole and head-on behind him
    // (fix 4, second pass: the lifted length ran straight away from the lens and hid behind him) he stands beside the rail line,
    // the new length rising from the ballast to his hands at his side, seen from far down the track (narrow lens) so the engine
    // stays whole and head-on behind; the name boards are off in this picture (one was cut by the right edge)
    const [i, ss] = beat(s, f, [Wc(9, "district")]);
    const cam = i === 0 ? slide(ss, f, Pf(DS.x, DS.z), Tb(STA.x + DS.lx, DS.ly, DS.lz), 0.08, DS.fov) : slide(ss, f, Tb(STA.x + DS.x2, 0, DS.z2), Tb(STA.x + DS.lx2, DS.ly2, DS.lz2), 0.12, DS.fov2);
    const c2: Cam = { ...cam, pos: add(cam.pos, 0, i === 0 ? DS.y : DS.y2, 0) };
    const lift0 = Tb(STA.x - 1.0, 0.16, 38.9), lift1 = Tb(STA.x - 1.2, 1.02, DS.wz + 0.05), hA = Tb(STA.x - 1.26, 1.06, DS.wz - 0.08), hB = Tb(STA.x - 1.16, 0.98, DS.wz + 0.32);
    return { light: "district", dof: 0.08, focus: head(C), cam: c2, loco: { z: i === 1 ? 70.0 : DS.lo }, crail: [18, 35.0], liftRail: i === 1 ? [lift0, lift1] : undefined, noBoards: true,  // (fix 5: the boards were tiny and one was cut by the edge) no boards; the captions say "District Railway"
      people: i === 0 ? [P("yerkes", C, "smile", -0.6, { heading: PI })] : [P("navvy1", W1, "set", 0.4, { heading: PI, hw: [hA, hB] })],
      grips: i === 1 ? [hA, hB] : [],
      subjects: i === 0 ? [["Yerkes", head(C), 0.25], ["the engine", Tb(STA.x - 1.0, 2.2, DS.lo + 0.5), 0.6]] : [["the engine", Tb(STA.x - 1.0, 2.2, 69.9), 0.6], ["the workman", head(W1), 0.25], ["the new rail", add(lift1, 0, 0.05, 0.3), 0.1]],
      wholes: i === 0 ? [["the engine", Tb(STA.x - 2.3, 0, DS.lo), Tb(STA.x + 0.3, 3.6, DS.lo + 9.4)]] : [["the engine", Tb(STA.x - 2.3, 0, 70.0), Tb(STA.x + 0.3, 3.6, 79.4)]] }; },
  // ...and beside the Thames he built Lots Road,: (fault 16) from the raised terrace across the river: the whole power station on
  // its bank, Yerkes and his engineer at the parapet in front, the river's ripples between
  lots: (s, f) => { const C = Lt(32.45, -5.0), E = Lt(33.35, -4.8);
    // (fix 3: 21 % figures over a bare terrace) closer behind the pair, their feet near the frame's foot, the station whole
    // between and above them (64 frames: a split would leave a 21-frame piece, so one setup with a slow slide)
    // (fix 4: one setup 2.1 s, the LOTS ROAD pill landed on the chimney tops) a second picture at "Lots": from the railing in
    // front of them, the station alone, framed low so the chimney tops sit well under the pill
    // (fix 4, second pass: the camera stood just behind the railing, a post and the top rail drew a huge dark T over the picture)
    // the camera above the railing; the station whole between the pill and the captions (the captions not on it), and a coal
    // lighter moored in the river below so the water is not bare
    const [i, ss] = beat(s, f, [Wc(9, "lots")]);
    if (i === 1) { const cam = slide(ss, f, St(BLK.LOTS + LS.bx, TERRACE.y + LS.by, LS.bz), St(BLK.LOTS + LS.blx, LS.bly, LOTS.st), 2.0, LS.bfov);
      const bg = St(BLK.LOTS + LS.gx, LOTS.waterY + 0.5 * LS.gs, LS.gz), gr = (x: number, y: number, z: number): V3 => add(bg, LS.gs * (x * Math.cos(LS.gr) + z * Math.sin(LS.gr)), LS.gs * y, LS.gs * (-x * Math.sin(LS.gr) + z * Math.cos(LS.gr)));
      const gbox = (): [V3, V3] => { const cs: V3[] = []; for (const x of [-12.5, 12.6]) for (const y of [-0.5, 3.2]) for (const z of [-2.6, 2.6]) cs.push(gr(x, y, z)); return [[0, 1, 2].map((k) => Math.min(...cs.map((c) => c[k]))) as V3, [0, 1, 2].map((k) => Math.max(...cs.map((c) => c[k]))) as V3]; };
      return { light: "london", dof: 0, focus: Lt(0, LOTS.st), cam, shadowR: 30, barge: { p: bg, rotY: LS.gr, s: LS.gs }, subjects: [["the power station", St(BLK.LOTS, 30, LOTS.st), 6]],
        wholes: [["the power station", St(BLK.LOTS - LOTS.w / 2, 0, LOTS.st), St(BLK.LOTS + LOTS.w / 2, LOTS.chimH, LOTS.st + LOTS.d)], ["the coal lighter", ...gbox()]] }; }
    // (fix 5: the station stood right behind the two heads, the hat on its roofline) Yerkes alone at the railing on the left, the
    // station whole beside him on the right, never behind his head
    const Ca = Lt(LT.px, LT.pz);
    const cam = slide(ss, f, St(BLK.LOTS + LT.x, TERRACE.y + LT.y, LT.z), St(BLK.LOTS + LT.lx, LT.ly, LOTS.st), 0.2, LT.fov);
    void C; void E;
    return { light: "london", dof: 0, focus: Lt(0, LOTS.st), cam, shadowR: 30, people: [P("yerkes", add(Ca, 0, TERRACE.y, 0), "smile", 0.5, { heading: faceTo(Ca, cam.pos), y0: TERRACE.y })],
      subjects: [["the power station", St(BLK.LOTS, 44, LOTS.st), 6], ["Yerkes", head(add(Ca, 0, TERRACE.y, 0)), 0.25]],
      wholes: [["the power station", St(BLK.LOTS - LOTS.w / 2, 0, LOTS.st), St(BLK.LOTS + LOTS.w / 2, LOTS.chimH, LOTS.st + LOTS.d)]] }; },
  // ...for a short time the biggest power station in Europe.: (fault 17) low on the station's forecourt, a wide lens looking up
  // at the whole hall and its four chimneys, three workmen at its door for scale
  // (fix 3: flat water filled the bottom 40 %) the camera low over the water, aimed up: the river a thin band at the foot of
  // the frame, the station's base near the bottom fifth, the whole hall and chimneys over it; three workmen at its door for
  // scale; a slow arc (a split at "power" would leave 31- and 40-frame pieces of the same far view)
  big: (s, f) => { const D = Lt(0, LOTS.st - 1.5), W1 = Lt(6.6, LOTS.far + 2.2), W2 = Lt(5.8, LOTS.far + 2.6), W3 = Lt(7.3, LOTS.far + 2.9);
    // (fix 4: one view held 2.4 s, the workmen at the door 2 % tall) a second picture at "power": in the yard at the door, the
    // three workmen side by side, big, the hall's wall towering over them and running past both edges
    const [i, ss] = beat(s, f, [Wc(9, "power")]);
    // (fix 5: three workmen stood in a row doing nothing against a flat wall, a window cut by the top edge, two of them dressed
    // alike) no people: from high over the far bank, a three-quarter view of the whole station, hall, roof and four chimneys,
    // its river front and the water below
    if (i === 1) { const cam = slide(ss, f, St(BLK.LOTS + BH.x, BH.y, LOTS.st + BH.z), St(BLK.LOTS + BH.lx, BH.ly, LOTS.st + LOTS.d / 2), 3.0, BH.fov);
      return { light: "london", dof: 0, focus: Lt(0, LOTS.st), cam, shadowR: 90, subjects: [["the power station", St(BLK.LOTS, 30, LOTS.st + LOTS.d / 2), 6]],
        wholes: [["the power station", St(BLK.LOTS - LOTS.w / 2, 0, LOTS.st), St(BLK.LOTS + LOTS.w / 2, LOTS.chimH, LOTS.st + LOTS.d)]] }; }
    const cam = slide(ss, f, St(BLK.LOTS + BG.x, BG.y, LOTS.st - BG.d), St(BLK.LOTS + BG.lx, BG.ly, LOTS.st), 2.0, BG.fov);
    // (fix 5) no specks of idle workmen at the door (2 % tall, three in a row doing nothing)
    const ppl: ReturnType<typeof P>[] = []; void W1; void W2; void W3;
    return { light: "london", dof: 0, focus: D, cam, shadowR: 70, people: ppl,
      subjects: [["the power station", St(BLK.LOTS, 44, LOTS.st), 6]],
      wholes: [["the power station", St(BLK.LOTS - LOTS.w / 2, 0, LOTS.st), St(BLK.LOTS + LOTS.w / 2, LOTS.chimH, LOTS.st + LOTS.d)]] }; },
  // But the borrowing piled up.: (fault 18) the London office: the table and its growing piles of papers high in the frame,
  // Yerkes at the table's end with his hand on the nearest pile (it rises with it), worried
  debt: (s, f) => { const u = u01(s, f), st = 0.15 + 0.85 * smooth(u * 1.2), C = Rm(TABLE.x - 0.98, 0, TABLE.z - 0.05), top = TABLE.y + 0.02 + st * 0.22;
    // (fix 3: 29 % figure over a bare floor) closer from the front, his feet near the frame's foot, a rug under the table
    const cam = slide(s, f, Rm(DB.x, DB.y, DB.z), Rm(DB.lx, DB.ly, DB.lz), 0.1, DB.fov);
    return { light: "office", dof: 0.12, focus: Rm(TABLE.x, TABLE.y + 0.2, TABLE.z), cam, stack: st, rug: { p: Rm(-0.3, 0, 1.4), w: 3.0, d: 2.4 }, people: [P("yerkes", C, "nervous", -0.4, { heading: PI, hw: [Rm(TABLE.x - 0.58, top, TABLE.z - 0.08)] })],
      roomSign: ROOMSIGN("UNDERGROUND ELECTRIC", "RAILWAYS OF LONDON", 0.2, 2.35, 1.3),
      subjects: [["Yerkes", head(C), 0.25], ["the papers", Rm(TABLE.x, TABLE.y + 0.25, TABLE.z), 0.2]] }; },
  // On December 29, 1905,: (fault 19) the Waldorf-Astoria whole at night, its roof and dormers, its lit doors under the canopy, a
  // doorman by the kerb in front
  // (fix 3: the doorman was 16 % tall over a bare street) the doorman close in front of the lens at the kerb, the hotel whole
  // across the street behind him
  waldorf: (s, f) => { const e = Wa(0, WAL.z), D2 = Wa(WD.dx, WAL.z - WD.dz);
    const cam = move({ pos: add(e, -1.2, WD.y, -102), look: add(e, -0.9, WD.ly, 0), fov: 60 }, { pos: add(e, -1.4, WD.y, -102), look: add(e, -1.0, WD.ly, 0), fov: 60 }, f, s.a, s.b);
    return { light: "night", dof: 0, focus: add(e, 0, 8, 0), cam, sun: [0.3, 0.7, -0.6], people: [P("doorman", D2, "firm", 0.2, { heading: PI })],
      subjects: [["the hotel", add(e, 0, 14, -0.2), 2], ["the doorman", head(D2), 0.25]],
      wholes: [["the hotel", St(BLK.WALDORF - WAL.w / 2 - 0.6, 0, WAL.z - 0.8), St(BLK.WALDORF + WAL.w / 2 + 0.6, WAL.h + 3.4, WAL.z)]] }; },
  // ...he died at the Waldorf-Astoria in New York.: (fault 20) a quiet hotel room with no one in it: the made bed, the empty
  // armchair, his top hat and black coat on the stand, the curtains drawn, the lamp lit; the hotel's name on the wall
  // (fix 3: bare floor filled the bottom third) a braided rug on the floor in front, reaching the frame's foot (the room is too
  // narrow for a second picture that keeps the bed, the stand and the curtains whole or out, so one setup with a slow slide)
  died: (s, f) => {
    // (fix 4: the hat was 3 % of the frame, the red curtains read as a block, the room sign was too small, one view 2.3 s) two
    // pictures: first his top hat and black coat on the stand beside the empty armchair, close; at "in New York" the made bed
    // from its foot, the lamp lit, the curtains drawn. The hotel's name is a pill, not a tiny wall sign
    // (fix 4, second pass) the bed seen from higher so it reaches the bottom fifth (the floor under it was a third of the frame)
    const [i, ss] = beat(s, f, [Wc(11, "in")]);
    const cam = i === 0 ? slide(ss, f, Rm(DD.x, DD.y, DD.z), Rm(DD.lx, DD.ly, DD.lz), 0.08, DD.fov) : slide(ss, f, Rm(DD.x2, DD.y2, DD.z2), Rm(DD.lx2, DD.ly2, DD.lz2), 0.12, DD.fov2);
    return { light: "hotel", dof: 0.05, focus: i === 0 ? Rm(HOTEL.standX, 1.6, HOTEL.standZ) : Rm(HOTEL.bedX, 0.7, ROOM.z1 - 1.0), cam, rug: i === 1 ? { p: Rm(-0.3, 0, 0.9), w: 4.0, d: 2.6 } : undefined,  // (fix 5) the rug past both edges in the bed picture; none in the first (it was cut by one edge)
     
      subjects: i === 0 ? [["the empty chair", Rm(HOTEL.chairX, 0.95, HOTEL.chairZ - 0.2), 0.3], ["his top hat", Rm(HOTEL.standX, 1.9, HOTEL.standZ - 0.17), 0.2]] : [["the made bed", Rm(HOTEL.bedX, 0.7, ROOM.z1 - 1.2), 0.3]],
      wholes: i === 0 ? [["the hat stand", Rm(HOTEL.standX - 0.26, 0, HOTEL.standZ - 0.25), Rm(HOTEL.standX + 0.26, 2.0, HOTEL.standZ + 0.25)], ["the armchair", Rm(HOTEL.chairX - 0.5, 0, HOTEL.chairZ - 0.5), Rm(HOTEL.chairX + 0.5, 1.05, HOTEL.chairZ + 0.5)]]
        : [["the window", Rm(HOTEL.winX - 0.75, 0.55, ROOM.z1 - 0.2), Rm(HOTEL.winX + 0.75, 2.92, ROOM.z1)], ["the bed", Rm(HOTEL.bedX - 0.66, 0, ROOM.z1 - 2.05), Rm(HOTEL.bedX + 0.66, 1.25, ROOM.z1)], ["the bedside lamp", Rm(HOTEL.bedX + 0.8, 0, ROOM.z1 - 0.5), Rm(HOTEL.bedX + 1.3, 1.22, ROOM.z1 - 0.06)]] }; },
  // Not one of his tube lines had opened.: an unfinished station: tiled but no boards, no train, no passengers: one navvy holding
  // his lamp up at his shoulder (above the captions: fault 24), looking along the empty platform
  empty: (s, f) => { const N = Pf(1.2, 40), lampP: V3 = add(N, 0.3, 1.25, -0.25);
    const cam = slide(s, f, Pf(1.0, 35), Pf(1.0, 41), 0.25, 50);
    const c2: Cam = { ...cam, pos: add(cam.pos, 0, 1.55, 0), look: add(cam.look, -0.4, 1.55, 0) };
    return { light: "empty", dof: 0.1, focus: head(N), cam: c2, lamp: lampP, people: [P("navvy1", N, "firm", -0.3, { heading: PI, hw: [add(lampP, 0, 0.2, 0)] })],
      subjects: [["the navvy", head(N), 0.25], ["the lamp", add(lampP, 0, 0.1, -0.12), 0.05], ["the empty track", TRK(0.6, 58), 0.5]] }; },
  // His estate was sold off to pay his debts.: an auction room: the auctioneer at his rostrum with the gavel raised, a painting on
  // the easel, a bidder (fault 21: a blue-grey coat, nobody else's, a serious face) with his hand up
  auction: (s, f) => { const Au = Rm(-0.3, 0, 2.3), B2 = Rm(0.55, 0, 0.9), u = u01(s, f), gp: V3 = add(Au, -0.42, 1.35 + 0.12 * Math.sin(u * PI * 3), -0.25);
    // (fix 4: one view held 2.3 s) a second picture at "pay his debts": from the rostrum's side, the auctioneer's gavel coming
    // down, the bidder out of frame (fix 4, second pass: the painting was cut by the left edge; now out of frame)
    const [i, ss] = beat(s, f, [Wc(13, "pay")]);
    const cam = i === 0 ? slide(ss, f, Rm(0.3, 1.55, -2.4), Rm(0.3, 1.3, 2.2), 0.08, 58) : slide(ss, f, Rm(AU.x2, AU.y2, AU.z2), Rm(AU.lx2, AU.ly2, AU.lz2), 0.08, AU.fov2);
    return { light: "auction", dof: 0.15, focus: head(Au), cam, gavel: { p: gp, tilt: 0.3 }, roomSign: i === 0 ? ROOMSIGN("AUCTION", "TODAY", 0.35, 2.6, 1.1) : undefined,
      people: [P("auctioneer", Au, "firm", 0.3, { heading: PI, hw: [add(gp, 0, 0.0, 0)] }), ...(i === 0 ? [P("bidder2", B2, "firm", -0.6, { heading: PI * 0.75, wave: 1 })] : [])],
      subjects: i === 0 ? [["the auctioneer", head(Au), 0.25], ["the painting", Rm(EASEL.x, 1.35, EASEL.z - 0.1), 0.2]] : [["the auctioneer", head(Au), 0.25], ["the gavel", add(gp, 0, 0.17, 0), 0.05]],
      wholes: [["the rostrum", Rm(-0.7, 0, 2.55), Rm(0.08, 1.05, 3.2)]] }; },
  // Ten weeks later, the Bakerloo opened.: (fault 22) across the track: the train standing in under the BAKER STREET board on the
  // far wall, the guard and a passenger on the platform's edge in front of it, the passenger stepping aboard
  bakerloo: (s, f) => { const Gd = Pf(BK.gx, BK.z), P1 = Pf(BK.gx + BK.gap, BK.z + 0.9 - 1.2 * u01(s, f));
    // (fix 4: the two were 25 % tall, squeezed at the left edge one behind the other, over bare platform) along the platform:
    // the guard and a passenger side by side, big, their feet near the frame's foot, the train standing in beside them and the
    // BAKER STREET board on the far wall over it
    const cam = slide(s, f, Pf(BK.cx, BK.cz), Pf(BK.lx, BK.lz), 0.05, BK.fov);
    const c2: Cam = { ...cam, pos: add(cam.pos, 0, BK.cy, 0), look: add(cam.look, 0, BK.ly, 0) };
    // (fix 5: the end of a car sat on the passenger's head like a hat, the board's lettering was cut by the train roof and a
    // second board by the left edge, the two stood idle) higher, the boards off (the MARCH 1906 stamp and the captions name
    // it); the guard raises his arm to send the train off, the passenger walks past him along the train
    return { light: "bakerloo", dof: 0.05, focus: head(Gd), cam: c2, train: { z: BK.tz }, noBoards: true, people: [P("guard", Gd, "smile", 0.2, { heading: PI, wave: 1 }), P("pass1", P1, "smile", -0.3, { side: { phase: (f * 0.035) % 1, mirror: BK.mir > 0, stride: 0.7 } })],
      subjects: [["the guard", head(Gd), 0.25], ["a passenger", head(P1), 0.25], ["the train", Tb(STA.x - 1.0 + 1.3, 2.0, BK.z + 3.5), 0.6]] }; },
  // Then the Piccadilly. / Then the Hampstead line, now part of the Northern.: (fault 22) two pictures, each its own setup: the
  // Piccadilly Circus platform from low, looking along the far wall at its big board (blue band), a passenger walking by;
  // a whip to the Hampstead platform: a train coming in head-on toward us, passengers waiting on the edge
  lines: (s, f) => { const wf = W(14, "hampstead") - 10, wfs = snap(wf);
    if (f < wfs) { const u = u01({ a: s.a, b: wfs }, f), P1 = Pf(0.95, 32.9 - 1.0 * u);
      const cam = slide({ a: s.a, b: wfs }, f, Pf(2.6, 28.6), Tb(STA.x - 3.1, 3.0, 38.6), 0.3, 52);
      const c2: Cam = { ...cam, pos: add(cam.pos, 0, 0.95, 0) };
      return { light: "picc", dof: 0.05, focus: head(P1), cam: c2, hideBoards: { wall: "tw", z0: 44, z1: 200 }, people: [P("pass2", P1, "smile", 0, { side: { phase: (f * 0.035) % 1, mirror: true, stride: 0.7 } })],
        subjects: [["a passenger", head(P1), 0.25], ["the name board", Tb(STA.x - 3.1, 3.75, 38), 0.3]], wholes: [["the name board", Tb(STA.x - 3.35, 3.4, 36.2), Tb(STA.x - 3.1, 4.1, 39.8)]] }; }
    const u = u01({ a: wfs, b: s.b }, f), P1 = Pf(0.4, 21.0), P2 = Pf(1.05, 22.6), tz = 34 - 6 * smooth(u);  // (fix 3 QA) the train's subject point rides on its front
    // (fix 3: 21-26 % passengers over a bare platform and track) closer in front of them, their feet near the frame's foot
    // (fix 4: one view held 2.3 s) a second picture at "now part of the Northern": from the wall side, the train in beside them
    // (fix 4, second pass) the near track-side board was cut by the right edge in the second picture (hidden); in the Piccadilly
    // picture the next board down the line was cut by the left edge (hidden)
    const wn = GROUP_STARTS.find((g) => g >= Wc(14, "now"))!;
    const cam = f < wn ? slide({ a: wfs, b: wn }, f, Pf(HM.x, HM.z), Tb(STA.x + HM.lx, HM.ly, 40), 0.2, HM.fov) : slide({ a: wn, b: s.b }, f, Pf(HM.x2, HM.z2), Tb(STA.x + HM.lx2, HM.ly2, HM.lz2), 0.1, HM.fov2);
    const c2: Cam = { ...cam, pos: add(cam.pos, 0, f < wn ? HM.y : HM.y2, 0) };
    return { light: "hamp", dof: 0.05, focus: head(P1), cam: c2, train: { z: tz }, noBoards: true,  // (fix 5: tiny boards sat on a head and one was cut by the left edge; the HAMPSTEAD pill names it)
      people: [P("pass1", P1, "smile", -0.6, { heading: PI }), P("pass2", P2, "smile", -0.5, { heading: PI })],
      subjects: [["a passenger", head(P1), 0.25], ["the train", Tb(STA.x - 1.0, 1.8, tz - 0.2), 0.6]] }; },
  // Would you have trusted him with your money?: (fault 23) Yerkes himself, right of centre, a friendly face, on the embankment in
  // daylight (bright sky behind, nothing dark), the mascot left of centre under the quiet card
  end: (s, f) => { const C = Lt(-14.4, 1.4), T0 = TOTAL - 100 - 6;
    // (recheck 2, new 1: the card sat on his head and hid the top hat) he settles lower under the card, and the settle ends as the
    // card comes in, so the whole hat shows with a clear gap under the card on every card frame
    // (fix 5: Lots Road behind him was cut by the left edge) the lens turned a little to the left so the whole station shows
    const hold: Cam = { pos: add(C, EN.x, 1.75, -5.6), look: add(C, EN.lx, 1.62, 0), fov: 46, roll: 0 };
    const hi: Cam = { ...hold, look: add(C, 0.5, 0.75, 0) };
    // (fix 3: the high framing before the card left bare ground under his feet) the held framing from the first frame, his feet
    // near the frame's foot, a slow drift that ends as the card comes in
    void hi; const cam = move({ ...hold, pos: add(hold.pos, 0.15, 0.02, -0.12), look: add(hold.look, 0.15, 0, 0) }, hold, f, s.a, T0 + 6);
    return { light: "london", dof: 0.2, focus: head(C), cam, people: [P("yerkes", C, "smile", 0, { heading: PI })], subjects: [["Yerkes", head(C), 0.25]],
      wholes: [["the power station", St(BLK.LOTS - LOTS.w / 2, 0, LOTS.st), St(BLK.LOTS + LOTS.w / 2, LOTS.chimH, LOTS.st + LOTS.d)]] }; },
};
void QUAY; void EASEL; void SH;
/** every shot is hand-held: a slow sway on top of its move */
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, sw = SHAKE.sway * 0.0032 * Math.min(d, 60) * (st.closeup ? 0.3 : 1);
  // (fix 5) every Lots Road picture (the "london" light: name, lots, big, end) is lit without the shadow map
  return { ...st, flatSun: st.flatSun ?? st.light === "london", focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
/** a sideways blur on the cuts that whip (none over the death), and inside the opening and the lines shot at their new pictures */
const WHIP = new Set(["name", "broker", "chicago", "tunnel", "district", "bakerloo"]);
export const whipAt = (s: ShotDef, f: number) => { const inner = s.g === "hook" ? HOOK_WHIPS : s.g === "lines" ? [snap(W(14, "hampstead") - 10)] : [];
  return Math.max(WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0, ...inner.map((w) => Math.max(0, 1 - Math.abs(f - (w + 1)) / 3)), 0); };

// ---------------- name tags and stamps (Shorts: nothing important above y = 19.6 %) ----------------
export type Item = { noPop?: boolean; tail?: boolean; x?: number; key: string; kind: "stamp" | "pill" | "call"; text: string; sub?: string; f0: number; f1: number; y: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const S = (g: string) => SHOTS.find((x) => x.g === g)!.a;
const DARK = "#2f2a3a", RED = "#c0402a";
/** a pill's red second line: big enough to read on a phone */
export const SUB = 58;
export const ITEMS = (): Item[] => ([
  { key: "name", kind: "pill", text: "CHARLES TYSON YERKES", sub: "financier", f0: W(1, "charles"), f1: B("name"), y: 21, size: 70, tail: true },
  { key: "1871", kind: "stamp", text: "1871", f0: S("broker"), f1: B("broker"), x: 74, y: 21.5, rot: -3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "33", kind: "stamp", text: "33 MONTHS", f0: S("gate"), f1: Wc(4, "eastern"), y: 21.5, rot: 3, bg: RED, fg: "#ffffff", size: 130 },
  // (fix 3) the stamp ends at the pardon shot's second picture, so his hat there is free of it
  { key: "7", kind: "stamp", text: "OUT AFTER 7", f0: W(5, "after"), f1: GROUP_STARTS.find((g) => g >= Wc(5, "with"))!, y: 21.5, rot: -3, bg: DARK, fg: "#ffffff", size: 120 },
  { key: "loop", kind: "pill", text: "THE UNION LOOP", sub: "chicago, 1897", f0: W(6, "elevated"), f1: B("loop"), y: 21, size: 76 },
  { key: "1900", kind: "stamp", text: "1900", f0: S("tunnel"), f1: B("tunnel"), y: 21.5, rot: 3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "bsw", kind: "pill", text: "BAKER STREET & WATERLOO", f0: S("schemes"), f1: W(8, "piccadilly,"), y: 21, size: 62 },
  { key: "picc", kind: "pill", text: "PICCADILLY", f0: W(8, "piccadilly,"), f1: W(8, "hampstead."), y: 21, size: 76, noPop: true },
  { key: "hamp", kind: "pill", text: "HAMPSTEAD", f0: W(8, "hampstead."), f1: B("schemes"), y: 21, size: 76, noPop: true },
  { key: "lots", kind: "pill", text: "LOTS ROAD", sub: "power station", f0: W(9, "lots"), f1: B("lots"), y: 21, size: 80 },
  // (fix 4) the hotel's name over the room where he died (the wall sign was 10 px letters)
  { key: "wal", kind: "pill", text: "WALDORF-ASTORIA", sub: "new york", f0: Wc(11, "waldorf-astoria"), f1: Wc(11, "in"), y: 21, size: 64 },  // (fix 5) ends as the bed picture (window whole, high) comes in
  { key: "died", kind: "stamp", text: "DEC. 29, 1905", f0: S("waldorf"), f1: B("waldorf"), y: 21.5, rot: -3, bg: DARK, fg: "#ffffff", size: 110 },
  { key: "1906", kind: "stamp", text: "MARCH 1906", f0: W(14, "bakerloo"), f1: B("bakerloo"), y: 21.5, rot: 3, bg: DARK, fg: "#ffffff", size: 120 },
  // (Yerkes review 1, fault 22) each line named over its own picture: the Piccadilly opened 15 Dec 1906, the Hampstead tube 22 June 1907
  { key: "picc2", kind: "pill", text: "PICCADILLY", sub: "december 1906", f0: S("lines"), f1: snap(W(14, "hampstead") - 10), y: 21, size: 76 },
  { key: "hamp2", kind: "pill", text: "HAMPSTEAD", sub: "june 1907", f0: snap(W(14, "hampstead") - 10), f1: B("lines"), y: 21, size: 76 },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, f0: Math.max(i.f0, shotAt(i.f1 - 1).a) })).map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }))
  .map((i) => { const n = i.text.length, fit = i.kind === "stamp" ? Math.min(i.size ?? 160, 700 / (n * 0.75)) : i.kind === "pill" ? Math.min(i.size ?? 66, 840 / (n * 0.68)) : Math.min(i.size ?? 130, 960 / (n * 0.7));
    const halfPx = i.kind === "stamp" ? (fit + 80) / 2 + 24 : i.kind === "pill" ? (fit * 1.05 + (i.sub ? SUB * 1.1 : 0) + 60) / 2 : fit / 2;
    return { ...i, y: Math.max(i.y, 19.6 + (halfPx / 1920) * 100) }; });
/** caption words that something on screen already says are left out of the captions: the prison's name over its gate, the
 *  District's name boards, */
export const CAPTION_MUTE: [number, number][] = [[Wc(4, "eastern"), B("gate")]];  // (fix 5) the District boards are gone (too small to read), so its words are captioned
void CHI; void head;
