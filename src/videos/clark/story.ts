// The John J. Clark Short: every shot's camera, cast and props, frame by frame (house moving camera: nothing is still).
// Cuts come from the narration (timeline.ts), so re-timing the voice re-times the shots. Sets are in place.ts; in each,
// cameras mostly sit on the -z side looking toward +z (world +x is screen LEFT). The rig always travels toward -x (screen
// right). Clark is never shown dead or suffering: from "he stopped" on, the 1915 shots show only the empty wagon.
import { Expr } from "../bridge/toon";
import { V3, FPS, Ds, Rm, groundY, ROAD, WAG, MEM, MARK, PSIGN, ROOM, DESK, COTS, COT } from "./place";
import { SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
const A = (seg: number) => (seg === 0 ? 0 : Math.ceil(SEG_TIMES[seg][0] * FPS));
const W = (seg: number, w: string) => wordAt(seg, w);
const norm = (s: string) => s.toLowerCase().replace(/[^\w]/g, "");
/** the exact frame of the n-th (1-based) match of w in a segment */
const Wc = (seg: number, w: string, n = 1) => { const ws = words().filter((x) => x.seg === seg && norm(x.w) === norm(w)); const hit = ws[n - 1] ?? ws[ws.length - 1]; return hit ? Math.ceil(hit.s * FPS) : W(seg, w); };
const CUTS: [string, number][] = [
  // the opening: Clark driving his buckboard through the red rocks (the loop shot too), then his empty wagon and its shade
  // (two pictures in the first 3 s: the caption groups fall so that a third would be under 45 frames)
  ["hook", 0], ["empty", Wc(0, "and", 2)],
  ["name", A(1)],
  ["born", A(2)], ["enlist", Wc(2, "he")],
  ["ward", A(3)],
  ["discharge", A(4)],
  ["setout", A(5)], ["map", Wc(5, "from")],
  ["desert", A(6)],
  ["road", A(7)],
  ["heat", A(8)],
  ["valley", A(9)],
  ["tie", A(10)], ["wander", Wc(10, "wandered")],
  ["shade", A(11)], ["died", Wc(11, "and")],
  ["found", A(12)],
  ["nopark", A(13)], ["statepark", Wc(13, "it")],
  ["roadtoday", A(14)], ["memorial", Wc(14, "and")],
  ["marker", Wc(15, "in")],
  ["question", A(16)],
  // the end card's shot: the hook's framing again, held to the last frame (the loop)
  ["end", Wc(16, "for")],
];
/** the frames where a caption group starts (the same grouping as shared/Captions.tsx). Every cut is snapped onto the
 *  nearest one, so no caption is ever carried across a cut onto the next picture (Lake Mead review) */
const GROUP_STARTS = (() => { const out: number[] = []; let cur: { w: string; s: number; seg: number }[] = [];
  const flush = () => { if (cur.length) out.push(Math.ceil(cur[0].s * FPS)); cur = []; };
  for (const w of words()) { const len = cur.reduce((n, x) => n + x.w.length + 1, 0) + w.w.length;
    if (cur.length && (cur.length >= 3 || len > 16 || cur[0].seg !== w.seg)) flush(); cur.push(w); if (/[.,?!:]$|\.\.\.$/.test(w.w)) flush(); }
  flush(); return out; })();
const snap = (f: number) => (f === 0 ? 0 : GROUP_STARTS.reduce((b, g) => (Math.abs(g - f) < Math.abs(b - f) ? g : b), GROUP_STARTS[0]));
export const SHOTS: ShotDef[] = CUTS.map(([g, a]) => [g, snap(a)] as [string, number]).map(([g, a], i, L) => ({ id: i + 1, g, a, b: i === L.length - 1 ? TOTAL : L[i + 1][1], k: "3d" as const }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type Person3 = { who: string; p: V3; expr: Expr; look?: number; headTilt?: number; facing?: -1 | 0 | 1; wave?: number; low?: boolean; extra?: boolean;
  march?: number; hw?: V3[]; s?: number; tilt?: number; mode?: "stand" | "sit" | "kneel" | "kneel2";
  lean?: number; eyes?: number; seated?: boolean; air?: boolean; noCast?: boolean; onBoard?: boolean;
  /** an arm in a cloth sling of this colour (front view) */
  sling?: string;
  /** a bandaged hand (front view) */
  bandage?: "l" | "r";
  /** a rider on a horse (filled in by the world from `mounts`) */
  ride?: { mirror: boolean };
  /** the way they face (a yaw: 0 = +z); set it for anyone a camera could get behind */
  heading?: number;
  /** in profile: walking (phase) or standing (stand) or seated (sit); mirror = facing -x; carry = hands out to a point */
  side?: { phase: number; mirror: boolean; stride?: number; carry?: V3; carry2?: V3; stand?: boolean; point?: V3; sit?: boolean } };
export type CardKind = "enlist" | "discharge" | "chart" | "map";
export type Card = { kind: CardKind; p: V3; spin: number; s: number; flat?: boolean };
export type St3 = {
  light: "day" | "late" | "today" | "office" | "ward" | "discharge" | "farm";
  /** hats as props: lying on the ground, or held (its middle, its yaw, tilt about x, roll about z) */
  hats?: { p: V3; yaw?: number; tilt?: number; roll?: number }[];
  /** the search party's horses (up to two): where they stand, their yaw (0 = facing +x), their rider (none = led, saddled) */
  mounts?: { p: V3; yaw: number; who?: string; expr?: Expr; walk?: boolean; phase?: number; head?: number }[];
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number; key?: V3;
  people?: Person3[]; subjects?: [string, V3, number][];
  cards?: Card[];
  /** hands on a held card: ink dots at these points (the holder's hands end there too) */
  grips?: V3[];
  /** the buckboard (its bed's middle on the ground, its yaw: 0 = facing +x), its horse hitched (walking if moving) or tied
   *  behind the tailboard; reins = the driver's two hands */
  rig?: { p: V3; yaw: number; moving: boolean; phase: number; tied?: boolean; reins?: V3[] };
  /** the rig is deliberately cropped by the frame (the check on its wheels, tailboard and horse is skipped) */
  rigCrop?: boolean;
  /** a sign on the room's back wall (its middle, its width) that says where the room is */
  roomSign?: { text: string; sub?: string; p: V3; w: number; bg?: string; fg?: string };
};

// ---------------- helpers (the house kit) ----------------
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const L3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
type Shot = Partial<Cam> & { pos: V3; look: V3 };
const full = (c: Shot): Cam => ({ fov: 42, roll: 0, ...c });
const mix = (a: Cam, b: Cam, k: number): Cam => ({ pos: L3(a.pos, b.pos, k), look: L3(a.look, b.look, k), fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k });
const move = (a: Shot, b: Shot, f: number, f0: number, f1: number, ease: (u: number) => number = smooth): Cam => mix(full(a), full(b), ease((f - f0) / Math.max(1, f1 - f0)));
const mv = (s: ShotDef, f: number, a: Shot, b: Shot) => move(a, b, f, s.a, s.b, smooth);
const u01 = (s: ShotDef, f: number) => clamp01((f - s.a) / Math.max(1, s.b - s.a));
const t = (f: number) => f / FPS;
const P = (who: string, p: V3, expr: Expr, look = 0, extra: Partial<Person3> = {}): Person3 => ({ who, p, expr, look, noCast: true, ...extra });
const add = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z];
/** a standing person's head */
const head = (p: V3, y = 1.5): V3 => add(p, 0, y, 0);
/** a ground point in the desert */
const gD = (x: number, z: number): V3 => Ds(x, groundY(x, z), z);
const PI = Math.PI;
/** the camera's right (horizontal) */
const camRight = (c: Cam): V3 => { const fx = c.look[0] - c.pos[0], fz = c.look[2] - c.pos[2], l = Math.hypot(fx, fz) || 1; return [-fz / l, 0, fx / l]; };
/** a paper held up in front of a standing figure at p: centred at y (0.9 m), 0.22 m toward the camera; both hands on its side
 *  edges, drawn as ink dots, the arms ending there (Eighth Sinks, Crater review 1) */
const CARD_W: Record<CardKind, number> = { enlist: 0.3, discharge: 0.3, chart: 0.3, map: 0.5 };
const held = (c: Cam, p: V3, kind: CardKind, y = 0.9, s = 1): { card: Card; hw: V3[]; grips: V3[] } => {
  const tx = c.pos[0] - p[0], tz = c.pos[2] - p[2], l = Math.hypot(tx, tz) || 1, cp = add(p, (tx / l) * 0.22, y, (tz / l) * 0.22), r = camRight(c), e = (CARD_W[kind] / 2 - 0.002) * s;
  const L = add(cp, -r[0] * e, -0.04, -r[2] * e), Rr = add(cp, r[0] * e, -0.04, r[2] * e);
  return { card: { kind, p: cp, spin: 0, s }, hw: [L, Rr], grips: [L, Rr] }; };
/** a thing changing hands between two people standing side by side (a and b), at height y: each one's hand on its near edge */
const swap = (c: Cam, a: V3, b: V3, kind: CardKind, y: number, s = 1): { card: Card; a: V3; b: V3 } => {
  const m = L3(a, b, 0.5), tx = c.pos[0] - m[0], tz = c.pos[2] - m[2], l = Math.hypot(tx, tz) || 1, cp = add(m, (tx / l) * 0.22, y, (tz / l) * 0.22), r = camRight(c), e = (CARD_W[kind] * s) / 2;
  const sa = Math.sign((a[0] - m[0]) * r[0] + (a[2] - m[2]) * r[2]) || 1;
  return { card: { kind, p: cp, spin: 0, s }, a: add(cp, r[0] * e * sa, -0.01, r[2] * e * sa), b: add(cp, -r[0] * e * sa, -0.01, -r[2] * e * sa) }; };

// ---------------- the rig ----------------
/** the rig heads toward -x (yaw PI) everywhere: screen right from the cameras on the road's -z side */
const YAW = PI;
const SEAT_X = 0.55, SEAT_Y = 1.12;
/** the seat's middle in the world for a rig at rp (yaw PI: local +x is world -x) */
const seatOf = (rp: V3): V3 => add(rp, -SEAT_X, SEAT_Y, 0);
/** Clark on the seat, seen from the front quarter: seated, both hands forward in his lap holding the reins */
const driver = (rp: V3, expr: Expr, look = 0): { q: Person3; hands: V3[] } => {
  const s = seatOf(rp), hands: V3[] = [add(s, -0.32, 0.3, -0.14), add(s, -0.32, 0.3, 0.14)];
  return { q: P("clark", add(s, 0, -0.04, 0), expr, look, { mode: "sit", seated: true, onBoard: true, hw: hands, heading: -PI / 2 }), hands }; };
/** the rig driving along the road: its middle at x (z on the road's centre line) */
const DRIVE_V = 1.35;
const rigOn = (x: number, z = ROAD.z): V3 => gD(x, z);
/** the parked wagon at the spot, its horse tied behind */
const PARKED = (): St3["rig"] => ({ p: gD(WAG.x, WAG.z), yaw: YAW, moving: false, phase: 0, tied: true });
const WP = (): V3 => gD(WAG.x, WAG.z);
/** the setout camera relative to the seat [pos x, y, z, look x, y, z, fov]: high on the front quarter, the whole rig under the 1915 stamp */
const SO = [-11.5, 7, -9.6, -0.6, -0.4, 0, 44];
/** the tie shot's camera relative to the wagon [pos x, y, z, look x, y, z, fov]: a three-quarter view, the whole tied rig in frame */
const TIE = [12, 2.0, -17, 0.6, 0.5, 0, 40];

/** the hook and the loop: Clark driving toward the camera's right, seen from low on the front quarter (the end card's
 *  framing: Clark right of centre, open sand and sky on the left for the mascot). x0 is where the rig is at frame 0 */
const HOOK_X0 = 58;
/** the camera relative to the seat [back along -x, up, out along -z, look back along -x, look up, look along +z, fov]: frame 0
 *  (and the end card's loop) is the whole rig low in the frame, Clark right of centre under the end card; the hook pushes in */
const HK_A = [16, 2.2, 6, 1.8, 1.2, -0.9, 30], HK_B = [16, 2.2, 6, 1.6, 1.0, -0.6, 24];
const driveShot = (f: number, expr: Expr): St3 => {
  const x = HOOK_X0 - DRIVE_V * t(f), rp = rigOn(x), d = driver(rp, expr, 0.25), s = seatOf(rp);
  const k = smooth(f / 84), HK = HK_A.map((a, i) => a + (HK_B[i] - a) * k);
  const cam: Cam = { pos: add(s, -HK[0], HK[1], -HK[2]), look: add(s, -HK[3], HK[4], HK[5]), fov: HK[6], roll: 0 };
  return { light: "day", dof: 0.12, focus: head(d.q.p, 0.9), cam, people: [d.q], rig: { p: rp, yaw: YAW, moving: true, phase: x / -1.7, reins: d.hands },
    subjects: [["Clark", add(s, 0, 0.75, 0), 0.25]] };
};

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // He survived a bullet and typhoid in the Civil War...: Clark, about seventy, driving his buckboard through the red rocks
  hook: (s, f) => driveShot(f, "resolve"),
  // ...and died over fifty years later, in the shade of his own wagon.: the same buckboard standing empty beside the road, its
  // horse tied behind it, nobody there; the camera comes down from a high front quarter to wheel height, looking into the shade
  // under the bed
  empty: (s, f) => { const w = WP();
    const cam = mv(s, f, { pos: add(w, -13, 2.2, -4.2), look: add(w, 0.2, 0.3, 0.2), fov: 36, roll: 0.01 }, { pos: add(w, -11, 1.2, -3.8), look: add(w, 0.2, -0.05, 0.2), fov: 36, roll: -0.01 });
    return { light: "day", dof: 0.1, focus: add(w, 0, 0.5, 0), cam, rig: PARKED(), subjects: [["the wagon's shade", add(w, 0, 0.3, 0.3), 0.8]] }; },
  // His name was John J. Clark.: Clark standing beside his rig at a halt, front on, a calm face; his name pill over his head
  name: (s, f) => { const rp = rigOn(20), C = gD(20 - 0.2, -1.45);
    const cam = mv(s, f, { pos: add(C, 0.05, 1.62, -3.85), look: add(C, 0.05, 1.33, 0.5), fov: 46, roll: 0.015 }, { pos: add(C, 0.05, 1.62, -3.65), look: add(C, 0.05, 1.33, 0.5), fov: 46, roll: -0.01 });
    return { light: "day", dof: 0.2, focus: head(C), cam, people: [P("clark", C, "smile", 0, { heading: PI })], rig: { p: rp, yaw: YAW, moving: false, phase: 0 }, rigCrop: true,
      subjects: [["Clark", head(C), 0.25]] }; },
  // Born in Canada in 1844,: Clark at eighteen in the recruiting office, front on, waist up
  born: (s, f) => { const Y = Rm(0.2, 0, 1.0);
    const cam = mv(s, f, { pos: Rm(0.15, 1.6, -2.7), look: Rm(0.2, 1.36, 1.0), fov: 46, roll: 0.02 }, { pos: Rm(0.1, 1.6, -2.5), look: Rm(0.2, 1.36, 1.0), fov: 46, roll: -0.01 });
    return { light: "office", dof: 0.25, focus: head(Y), cam, key: Rm(1.6, 2.6, -0.5), people: [P("young", Y, "smile", -0.2, { heading: PI })],
      subjects: [["young Clark", head(Y), 0.25]] }; },
  // ...he enlisted in a New York infantry regiment in 1862.: the recruiting officer hands him his enlistment paper, both men's
  // hands on it, the sign behind them; from the desk's side (a different side and distance from the close before)
  enlist: (s, f) => { const O = Rm(-0.35, 0, 1.25), Y = Rm(0.75, 0, 1.1);
    const cam = mv(s, f, { pos: Rm(-0.9, 1.3, -5.2), look: Rm(0.2, 1.12, 1.2), fov: 46, roll: -0.02 }, { pos: Rm(-0.75, 1.3, -5.0), look: Rm(0.2, 1.12, 1.2), fov: 48, roll: 0.01 });
    const S2 = swap(cam, O, Y, "enlist", 1.0, 0.9);
    return { light: "office", dof: 0.2, focus: head(L3(O, Y, 0.5)), cam, key: Rm(1.6, 2.6, -0.5),
      people: [P("recruiter", O, "smile", 0.4, { hw: [S2.a], heading: PI }), P("young", Y, "smile", -0.4, { hw: [S2.b], heading: PI })], cards: [S2.card], grips: [S2.a, S2.b],
      subjects: [["the recruiter", head(O), 0.25], ["young Clark", head(Y), 0.25], ["the paper", S2.card.p, 0.05]] }; },
  // He was shot in the hand, then caught typhoid fever.: the army hospital: Clark in uniform sitting up on his cot, his
  // wounded arm in a sling, the nurse beside him holding up his fever chart
  ward: (s, f) => { const [cx, cz] = COTS[0], C = Rm(cx, COT.y + 0.1, cz - 0.6), N = Rm(cx - 1.15, 0, cz - 1.0);
    const cam = mv(s, f, { pos: Rm(cx - 0.3, 1.3, -4.1), look: Rm(cx - 0.5, 1.1, cz), fov: 46, roll: 0.015 }, { pos: Rm(cx - 0.45, 1.3, -3.9), look: Rm(cx - 0.5, 1.1, cz), fov: 46, roll: -0.015 });
    const H = held(cam, N, "chart", 1.0, 0.9);
    return { light: "ward", dof: 0.2, focus: head(L3(C, N, 0.5), 1.2), cam, key: Rm(1.4, 2.6, -0.4),
      people: [P("soldier", C, "firm", -0.3, { mode: "sit", seated: true, onBoard: true, sling: "#f2f0ea", heading: PI }), P("nurse", N, "smile", 0.5, { hw: H.hw, heading: PI })], cards: [H.card], grips: H.grips,
      roomSign: { text: "U.S. ARMY HOSPITAL", p: Rm(cx - 0.62, 2.62, ROOM.z1 - 0.06), w: 1.9 },
      subjects: [["Clark", add(C, 0, 0.9, 0), 0.25], ["the nurse", head(N), 0.25], ["the chart", H.card.p, 0.05]] }; },
  // In 1863, he was discharged as a sergeant.: Clark in uniform by the window, holding up his discharge in both hands
  discharge: (s, f) => { const C = Rm(-0.1, 0, 1.6);
    const cam = mv(s, f, { pos: Rm(0.6, 1.3, -4.7), look: Rm(-0.05, 1.12, 1.6), fov: 46, roll: -0.02 }, { pos: Rm(0.45, 1.3, -4.5), look: Rm(-0.05, 1.12, 1.6), fov: 46, roll: 0.01 });
    const H = held(cam, C, "discharge", 0.95);
    return { light: "office", dof: 0.22, focus: head(C), cam, key: Rm(2.4, 2.6, -0.3), people: [P("soldier", C, "smile", 0, { hw: H.hw, heading: PI })], cards: [H.card], grips: H.grips,
      subjects: [["Clark", head(C), 0.25], ["the discharge", H.card.p, 0.05]] }; },
  // Then, in the summer of 1915, he set out in a buckboard, a light open wagon,: the rig on the road from high on the front
  // quarter, the whole light wagon (its open bed, trunk and blanket roll) and the horse in its shafts; the camera tracks it
  setout: (s, f) => { const x = 150 - DRIVE_V * t(f - s.a), rp = rigOn(x), d = driver(rp, "smile", 0.2), sp = seatOf(rp);
    const cam: Cam = { pos: add(sp, SO[0], SO[1], SO[2]), look: add(sp, SO[3], SO[4], SO[5]), fov: SO[6], roll: 0 };
    return { light: "day", dof: 0.05, focus: sp, cam, people: [d.q], rig: { p: rp, yaw: YAW, moving: true, phase: x / -1.7, reins: d.hands },
      subjects: [["Clark", add(sp, 0, 0.75, 0), 0.25], ["the wagon's bed", add(rp, 0.5, 0.8, 0), 0.4]] }; },
  // ...from Bakersfield toward Salt Lake City.: at a halt, Clark standing on the road holding his route map up in both hands
  map: (s, f) => { const C = gD(-30.2, -1.3);
    const cam = mv(s, f, { pos: add(C, -0.6, 1.3, -6.0), look: add(C, -0.1, 1.12, 0.5), fov: 46, roll: -0.015 }, { pos: add(C, -0.5, 1.3, -5.8), look: add(C, -0.1, 1.12, 0.5), fov: 46, roll: 0.01 });
    const H = held(cam, C, "map", 0.9);
    return { light: "day", dof: 0.3, focus: H.card.p, cam, people: [P("clark", C, "resolve", 0, { hw: H.hw, heading: PI })], cards: [H.card], grips: H.grips,
      subjects: [["Clark", head(C), 0.25], ["the map", H.card.p, 0.08]] }; },
  // His way crossed the Nevada desert.: low on the road far ahead, a long lens: the rig coming down the dirt road toward us
  // between the sand, the brush and the red rocks
  desert: (s, f) => { const x = 110 - DRIVE_V * t(f - s.a), rp = rigOn(x), d = driver(rp, "resolve", 0), sp = seatOf(rp);
    const cam: Cam = { pos: add(rigOn(x - 26, -2.6), 0, 1.25, 0), look: add(sp, 0, -0.2, 0), fov: 26, roll: 0 };
    return { light: "day", dof: 0, focus: sp, cam, people: [d.q], rig: { p: rp, yaw: YAW, moving: true, phase: x / -1.7, reins: d.hands },
      subjects: [["Clark", add(sp, 0, 0.75, 0), 0.25]] }; },
  // A rough dirt road ran through the red rocks there, part of the Arrowhead Trail.: high over the road, looking along it as
  // it runs off between the red domes; the camera rises
  road: (s, f) => { const u = u01(s, f), X = 260;
    const cam: Cam = { pos: Ds(X + 30, 7 + 5 * u, -9), look: Ds(X - 90, 0, 4), fov: 50, roll: 0 };
    return { light: "day", dof: 0, cam, subjects: [["the road", gD(X - 40, 0), 2]] }; },
  // Summer highs there usually pass 100 degrees.: close on Clark at the reins under the high sun, his hat shading his face
  heat: (s, f) => { const x = 40 - DRIVE_V * t(f - s.a), rp = rigOn(x), d = driver(rp, "resolve", 0.15), sp = seatOf(rp);
    const cx = x - 2.2 + 0.45 * t(f - s.a);
    const cam: Cam = { pos: gD(cx, -24), look: add(gD(cx, 0), 0, 0.7, 0), fov: 40, roll: 0 };
    cam.pos = add(cam.pos, 0, 1.3, 0);
    return { light: "day", dof: 0, focus: sp, cam, people: [{ ...d.q, extra: true }], rig: { p: rp, yaw: YAW, moving: true, phase: x / -1.7, reins: d.hands },
      subjects: [["Clark", add(sp, 0, 0.75, 0), 0.25]] }; },
  // In what is now Valley of Fire, he stopped.: high over the spot, the rig rolling to a halt beside the road under the domes
  valley: (s, f) => { const u = u01(s, f), k = smooth(u / 0.8), x = WAG.x + 2.4 * (1 - k), rp = gD(x, WAG.z), d = driver(rp, "resolve", 0.1), sp = seatOf(rp);
    const cam = mv(s, f, { pos: add(WP(), -17, 5.5, -25), look: add(WP(), 1.1, 0.5, 1), fov: 30, roll: 0 }, { pos: add(WP(), -17, 5.2, -24.5), look: add(WP(), 0.4, 0.5, 1), fov: 30, roll: 0 });
    return { light: "day", dof: 0, cam, people: [{ ...d.q, extra: true }], rig: { p: rp, yaw: YAW, moving: k < 0.98, phase: x / -1.7, reins: d.hands },
      subjects: [["Clark", add(sp, 0, 0.75, 0), 0.25]] }; },
  // He tied his horse to the back of the wagon: at the tailboard, Clark knotting the halter rope to the ring, both hands on the
  // rope, the horse behind; from the road's side, a little behind the wagon
  tie: (s, f) => { const w = WP(), ring = add(w, 1.3, 0.8, 0), C = gD(WAG.x + 1.75, WAG.z - 0.75), u = u01(s, f);
    const h1 = add(ring, 0.04, 0.05 + 0.03 * Math.sin(u * 6), -0.06), h2 = add(ring, 0.16, -0.02, -0.08);
    const cam = mv(s, f, { pos: add(w, TIE[0], TIE[1], TIE[2]), look: add(w, TIE[3], TIE[4], TIE[5]), fov: TIE[6], roll: 0.01 }, { pos: add(w, TIE[0] - 0.4, TIE[1], TIE[2] + 0.2), look: add(w, TIE[3], TIE[4], TIE[5]), fov: TIE[6], roll: -0.01 });
    return { light: "day", dof: 0.1, focus: ring, cam, people: [P("clark", C, "resolve", 0.4, { hw: [h1, h2], heading: PI })], rig: PARKED(), rigCrop: true,
      subjects: [["Clark", head(C), 0.25], ["the knot", ring, 0.1]] }; },
  // ...and wandered off, possibly looking for water.: Clark walking away from the wagon across the sand in profile, looking
  // round; the wagon and the tied horse behind him
  wander: (s, f) => { const tt = t(f - s.a), v = 0.8, w = WP(), p = gD(WAG.x - 6.5 - v * tt, WAG.z - 3.2 - 0.25 * tt);
    const q = P("clark", p, "resolve", -0.35, { march: ((tt * v) / 1.4) % 1, heading: -PI / 2 });
    const cam: Cam = { pos: add(w, -18 - 0.5 * tt, 2, -5.5), look: add(L3(p, w, 0.42), 0, 0.75, 0), fov: 34, roll: 0 };
    return { light: "day", dof: 0.05, focus: head(p), cam, people: [q], rig: PARKED(), subjects: [["Clark", head(p), 0.25]] }; },
  // Eventually, he crawled under the buckboard, into its shade,: the empty wagon from the tailboard's side, the horse tied
  // behind, the shade under the bed; nobody shown
  shade: (s, f) => { const w = WP();
    const cam = mv(s, f, { pos: add(w, 1.6, 1.4, -34), look: add(w, 0.6, 0.2, 0), fov: 29, roll: -0.005 }, { pos: add(w, 0.2, 1.4, -33), look: add(w, 0.5, 0.2, 0), fov: 29, roll: 0.005 });
    return { light: "day", dof: 0.08, focus: add(w, 0, 0.5, 0), cam, rig: PARKED(), subjects: [["the wagon's shade", add(w, 0, 0.3, 0), 0.8]] }; },
  // ...and died there, presumably of thirst.: late in the day, from far off and high, the wagon alone in the valley under the
  // red rocks, the long light; the camera drifts back
  died: (s, f) => { const w = WP();
    const cam = mv(s, f, { pos: add(w, -12, 17, -30), look: add(w, 1.5, -3.2, 6), fov: 36, roll: 0 }, { pos: add(w, -13.5, 18, -32.5), look: add(w, 1.5, -3.2, 6), fov: 36, roll: 0 });
    return { light: "late", dof: 0, cam, rig: PARKED(), subjects: [["the wagon", add(w, 0, 0.8, 0), 0.8]] }; },
  // His body was found on June 30, 1915, several days later.: morning; from low on the sand far along the road, a long lens:
  // the wagon and the tied horse standing beside the empty road
  found: (s, f) => { const w = WP();
    const cam = mv(s, f, { pos: add(gD(WAG.x + 26, WAG.z - 30), 0, 8, 0), look: add(w, 0.2, 0.2, 0), fov: 26, roll: 0 }, { pos: add(gD(WAG.x + 23, WAG.z - 31), 0, 8.5, 0), look: add(w, 0.2, 0.2, 0), fov: 26, roll: 0 });
    return { light: "day", dof: 0, cam, rig: PARKED(), subjects: [["the wagon", add(w, 0, 0.8, 0), 1.1]] }; },
  // There was no park here then.: high over the empty valley, the rough road running through the domes, no one in sight
  nopark: (s, f) => { const u = u01(s, f);
    const cam: Cam = { pos: Ds(-120 + 14 * u, 34, -70), look: Ds(20, 0, 40), fov: 48, roll: 0 };
    return { light: "day", dof: 0, cam, subjects: [["the road", gD(-20, 0), 2]] }; },
  // Decades later, it became Nevada's first state park.: today, the park's entrance sign beside the paved road, a ranger
  // beside it with his hand on its corner
  statepark: (s, f) => { const R0 = gD(PSIGN.x - PSIGN.w / 2 - 0.95, PSIGN.z - 0.9), corner = Ds(PSIGN.x - PSIGN.w / 2 - 0.2, groundY(PSIGN.x, PSIGN.z) + PSIGN.y + 0.35, PSIGN.z - 0.2);
    const cam = mv(s, f, { pos: Ds(PSIGN.x - 9.6, 1.5, PSIGN.z - 21), look: Ds(PSIGN.x - 0.6, 0.9, PSIGN.z), fov: 28, roll: 0.01 }, { pos: Ds(PSIGN.x - 9.6, 1.5, PSIGN.z - 20.3), look: Ds(PSIGN.x - 0.6, 0.9, PSIGN.z), fov: 28, roll: -0.01 });
    return { light: "today", dof: 0.05, focus: head(R0), cam, people: [P("ranger", R0, "smile", 0.2, { hw: [corner], heading: PI })],
      subjects: [["the sign", Ds(PSIGN.x, groundY(PSIGN.x, PSIGN.z) + PSIGN.y, PSIGN.z), 0.5], ["the ranger", head(R0), 0.25]] }; },
  // Today, the park road runs right past the spot,: today, low beside the paved road, the memorial and the marker small at
  // the roadside by the spot, the road running on past them between the rocks
  roadtoday: (s, f) => { const u = u01(s, f);
    const cam: Cam = { pos: Ds(24 - 3 * u, 1.4, -7.5), look: Ds(-2.5, 0.9, 7.5), fov: 36, roll: 0 };
    return { light: "today", dof: 0, cam, subjects: [["the memorial", Ds(MEM.x, groundY(MEM.x, MEM.z) + 1.2, MEM.z), 0.4]] }; },
  // ...and a memorial stands beside it. The park's marker reads:: the memorial (the brick column and its cross) and the
  // park's marker in front of it, whole; the camera rises and turns a little
  memorial: (s, f) => { const m = Ds(MEM.x, groundY(MEM.x, MEM.z), MEM.z), mid = L3(m, Ds(MARK.x, groundY(MARK.x, MARK.z), MARK.z), 0.5);
    const cam = mv(s, f, { pos: add(mid, 2.4, 1.4, -21), look: add(mid, -0.4, 0.6, 0.6), fov: 27, roll: 0.01 }, { pos: add(mid, 1.2, 1.7, -20.4), look: add(mid, -0.4, 0.6, 0.6), fov: 27, roll: -0.01 });
    return { light: "today", dof: 0.05, focus: add(mid, 0, 1, 0), cam, subjects: [["the memorial", add(m, 0, 1.4, 0), 0.4], ["the marker", Ds(MARK.x, groundY(MARK.x, MARK.z) + MARK.y, MARK.z), 0.4]] }; },
  // In Memory of Sergeant John J. Clark.: the marker's board, close and square on, its heading readable; the memorial's
  // cross behind it
  marker: (s, f) => { const mk = Ds(MARK.x, groundY(MARK.x, MARK.z) + MARK.y, MARK.z);
    const cam = mv(s, f, { pos: add(mk, 0.3, 0.3, -4.6), look: add(mk, 0.05, 0.0, 0), fov: 44, roll: 0 }, { pos: add(mk, 0.12, 0.3, -4.3), look: add(mk, 0.05, 0.0, 0), fov: 44, roll: 0 });
    return { light: "today", dof: 0.1, focus: mk, cam, closeup: true, subjects: [["the marker", add(mk, 0, 0.2, 0), 0.3]] }; },
  // Would you have stayed with the wagon...: 1915, late in the day: Clark standing beside his halted rig, looking out over the
  // desert, his face set
  question: (s, f) => { const w = WP(), C = gD(WAG.x - 19.5, WAG.z - 1.2);
    const cam = mv(s, f, { pos: add(w, -24.6, 1.45, -0.6), look: add(C, 0.6, 1.0, 0.3), fov: 44, roll: -0.01 }, { pos: add(w, -24.3, 1.45, -0.8), look: add(C, 0.6, 1.0, 0.3), fov: 44, roll: 0.01 });
    return { light: "late", dof: 0.1, focus: head(C), cam, people: [P("clark", C, "resolve", -0.4, { heading: -PI / 2 })], rig: PARKED(),
      subjects: [["Clark", head(C), 0.25]] }; },
  // the end card: the hook's framing again, Clark driving, a friendly face (the loop's last frame matches frame 0)
  end: (s, f) => driveShot(f - TOTAL, "smile"),
};
/** every shot is hand-held: a slow sway on top of its move */
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, loop = s.g === "hook" ? clamp01(f / 20) : s.g === "end" ? clamp01((TOTAL - 3 - f) / 20) : 1, sw = 0.0032 * Math.min(d, 60) * loop;
  return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
/** a sideways blur on the cuts that whip (none over the death or the memorial) */
const WHIP = new Set(["name", "setout", "desert", "heat"]);
export const whipAt = (s: ShotDef, f: number) => (WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0);

// ---------------- name tags and stamps (Shorts: nothing important above y = 19.6 %) ----------------
export type Item = { tail?: boolean; key: string; kind: "stamp" | "pill" | "call"; text: string; sub?: string; f0: number; f1: number; y: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const S = (g: string) => SHOTS.find((x) => x.g === g)!.a;
const DARK = "#2f2a3a", RED = "#c0402a";
/** a pill's red second line: big enough to read on a phone */
export const SUB = 58;
export const ITEMS = (): Item[] => ([
  { key: "clark", kind: "pill", text: "JOHN J. CLARK", sub: "civil war veteran", f0: S("name"), f1: B("name"), y: 21, size: 80, tail: true },
  { key: "1844", kind: "stamp", text: "CANADA, 1844", f0: W(2, "canada"), f1: B("born"), y: 21.5, rot: -3, bg: DARK, fg: "#ffffff", size: 120 },
  { key: "1862", kind: "stamp", text: "1862", f0: W(2, "1862."), f1: B("enlist"), y: 21.5, rot: 3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "1863", kind: "stamp", text: "1863", f0: W(4, "1863,"), f1: B("discharge"), y: 21.5, rot: -3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "1915", kind: "stamp", text: "1915", f0: W(5, "1915,"), f1: B("setout"), y: 21.5, rot: 3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "trail", kind: "pill", text: "ARROWHEAD TRAIL", sub: "l.a. to salt lake city", f0: W(7, "arrowhead"), f1: B("road"), y: 21, size: 76 },
  { key: "100", kind: "stamp", text: "100°F+", f0: W(8, "100"), f1: B("heat"), y: 21.5, rot: -3, bg: RED, fg: "#ffffff", size: 150 },
  { key: "vof", kind: "pill", text: "VALLEY OF FIRE", sub: "nevada", f0: W(9, "valley"), f1: B("valley"), y: 21, size: 80 },
  { key: "found", kind: "stamp", text: "JUNE 30, 1915", f0: W(12, "june"), f1: B("found"), y: 21.5, rot: 3, bg: DARK, fg: "#ffffff", size: 120 },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, f0: Math.max(i.f0, shotAt(i.f1 - 1).a) })).map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }))
  .map((i) => { const n = i.text.length, fit = i.kind === "stamp" ? Math.min(i.size ?? 160, 700 / (n * 0.75)) : i.kind === "pill" ? Math.min(i.size ?? 66, 840 / (n * 0.68)) : Math.min(i.size ?? 130, 960 / (n * 0.7));
    const halfPx = i.kind === "stamp" ? (fit + 80) / 2 + 24 : i.kind === "pill" ? (fit * 1.05 + (i.sub ? SUB * 1.1 : 0) + 60) / 2 : fit / 2;
    return { ...i, y: Math.max(i.y, 19.6 + (halfPx / 1920) * 100) }; });
/** caption words that something on screen already says are left out of the captions: the entrance sign says STATE PARK while
 *  "state park." is spoken; the marker's board says IN MEMORY OF SERGEANT JOHN J. CLARK while those words are spoken */
export const CAPTION_MUTE: [number, number][] = [[Wc(13, "state"), B("statepark")], [Wc(15, "in"), B("marker")]];
void DESK; void L3; void head; void PSIGN;
