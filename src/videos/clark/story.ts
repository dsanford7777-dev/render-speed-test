// The John J. Clark Short: every shot's camera, cast and props, frame by frame (house moving camera: nothing is still).
// Cuts come from the narration (timeline.ts), so re-timing the voice re-times the shots. Sets are in place.ts; in each,
// cameras mostly sit on the -z side looking toward +z (world +x is screen LEFT). The rig always travels toward -x (screen
// right). Clark is never shown dead or suffering: from "he stopped" on, the 1915 shots show only the empty wagon.
import { Expr } from "../bridge/toon";
import { V3, FPS, Ds, Rm, groundY, roadZ, CRADLE, WAG, MEM, MARK, PSIGN, ROOM, DESK, COTS, COT, CHART, SAMPLER, FLAGS } from "./place";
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
  // the opening (Clark review 1): three pictures in the first 3 s of what the line names, a bullet (a young Union soldier's
  // bandaged hand), typhoid (the fever cot) and the Civil War (the soldier under the flag), joined by whips at the caption-group
  // starts 37 and 58 inside one 85-frame shot (no cut under 45 frames); then his wagon's shade with his hat lying in it
  ["hook", 0], ["empty", Wc(0, "and", 2)],
  ["name", A(1)],
  ["born", A(2)], ["enlist", Wc(2, "he")],
  ["ward", A(3)],
  ["discharge", A(4)],
  ["setout", A(5)], ["rig", Wc(5, "he")], ["map", Wc(5, "from")],
  ["desert", A(6)],
  ["road", A(7)], ["trail", Wc(7, "part")],
  ["heat", Wc(8, "pass")],
  ["valley", A(9)],
  ["tie", A(10)], ["wander", Wc(10, "wandered")],
  ["shade", A(11)], ["died", Wc(11, "and")],
  ["found", A(12)], ["finders", Wc(12, "1915,")],
  ["nopark", A(13)], ["statepark", Wc(13, "it")],
  ["roadtoday", A(14)], ["memorial", Wc(14, "and")],
  ["marker", Wc(15, "marker")],
  ["question", A(16)],
  // the end card: a quiet one over a death (no swing back to the opening): the visitor at the memorial at dusk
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
  light: "day" | "late" | "dusk" | "today" | "office" | "ward" | "discharge" | "farm";
  /** hats as props: lying on the ground, or held (its middle, its yaw, tilt about x, roll about z) */
  hats?: ({ p: V3; yaw?: number; tilt?: number; roll?: number } | undefined)[];
  /** the search party's horses (up to two): where they stand, their yaw (0 = facing +x), their rider (none = led, saddled) */
  mounts?: { p: V3; yaw: number; who?: string; expr?: Expr; walk?: boolean; phase?: number; head?: number }[];
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number; key?: V3;
  people?: Person3[]; subjects?: [string, V3, number][];
  cards?: Card[];
  /** hands on a held card: ink dots at these points (the holder's hands end there too) */
  grips?: V3[];
  /** the buckboard (its bed's middle on the ground, its yaw: 0 = facing +x), its horse hitched (walking if moving) or tied
   *  behind the tailboard; reins = the driver's two hands */
  rig?: { p: V3; yaw: number; moving: boolean; phase: number; tied?: boolean; reins?: V3[]; tieBack?: number };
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
const CARD_W: Record<CardKind, number> = { enlist: 0.3, discharge: 0.3, chart: 0.3, map: 0.62 };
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
/** the seat's middle in the world for a rig at rp facing yaw (0 = +x) */
const seatOf = (rp: V3, yaw = YAW): V3 => add(rp, SEAT_X * Math.cos(yaw), SEAT_Y, -SEAT_X * Math.sin(yaw));
/** Clark on the seat, facing forward (the way the rig drives): seated, both hands forward in his lap holding the reins */
const driver = (rp: V3, expr: Expr, look = 0, yaw = YAW): { q: Person3; hands: V3[] } => {
  const s = seatOf(rp, yaw), fx = Math.cos(yaw) * 0.32, fz = -Math.sin(yaw) * 0.32, sx = Math.sin(yaw) * 0.14, sz = Math.cos(yaw) * 0.14;
  const hands: V3[] = [add(s, fx - sx, 0.3, fz - sz), add(s, fx + sx, 0.3, fz + sz)];
  return { q: P("clark", add(s, 0, -0.04, 0), expr, look, { mode: "sit", seated: true, onBoard: true, hw: hands, heading: PI / 2 + yaw }), hands }; };
/** the rig driving along the road: its middle at x, its wheels in the road's two ruts (Clark review 1: it drove beside them) */
const DRIVE_V = 1.35;
const rigOn = (x: number): V3 => gD(x, roadZ(x));
/** the parked wagon at the spot, its horse tied behind */
const PARKED = (): St3["rig"] => ({ p: gD(WAG.x, WAG.z), yaw: YAW, moving: false, phase: 0, tied: true });
const WP = (): V3 => gD(WAG.x, WAG.z);
/** Clark on the seat in profile (Clark review 2: a front card perched on a side-on wagon read as facing the camera, not the way
 *  the rig goes): a side card seated on the seat, facing the way the rig heads, both hands forward holding the reins */
const driverS = (rp: V3, expr: Expr, yaw = YAW): { q: Person3; hands: V3[] } => {
  const s = seatOf(rp, yaw), fx = Math.cos(yaw), fz = -Math.sin(yaw), sx = Math.sin(yaw) * 0.08, sz = Math.cos(yaw) * 0.08;
  const hands: V3[] = [add(s, fx * 0.4 - sx, 0.42, fz * 0.4 - sz), add(s, fx * 0.34 + sx, 0.38, fz * 0.34 + sz)];
  return { q: P("clark", add(s, 0, 0.0, 0), expr, 0, { seated: true, onBoard: true, side: { phase: 0, mirror: fx < 0, sit: true, carry: hands[0], carry2: hands[1] } }), hands }; };
/** a driving shot: the rig at x0 at the shot's start, the camera fixed to the seat by c (relative pos, look, fov), drifting by
 *  dc over the shot (a lateral or vertical move, never a creeping push-in); side = the profile driver, else the front card (only
 *  where the rig comes toward the camera) */
const drive = (s: ShotDef, f: number, x0: number, expr: Expr, c: number[], dc: number[] = [0, 0, 0], side = true): St3 => {
  const x = x0 - DRIVE_V * t(f - s.a), rp = rigOn(x), d = side ? driverS(rp, expr) : driver(rp, expr, 0), sp = seatOf(rp), u = smooth(u01(s, f));
  const cam: Cam = { pos: add(sp, c[0] + dc[0] * u, c[1] + dc[1] * u, c[2] + dc[2] * u), look: add(sp, c[3], c[4], c[5]), fov: c[6], roll: 0 };
  return { light: "day", dof: 0, focus: sp, cam, people: [d.q], rig: { p: rp, yaw: YAW, moving: true, phase: x / -1.7, reins: d.hands }, subjects: [["Clark", add(sp, 0, 0.75, 0), 0.25]] };
};
/** the hat lying in the wagon's shade (under the bed, a little to its far side, where the sun's shadow of the bed falls) */
const HAT = (): V3 => add(WP(), 0.25, 0.0, 0.05);
/** a lateral move: the camera slides along its own right by dx over the shot, looking at the same point (no push-in) */
const slide = (s: ShotDef, f: number, pos: V3, look: V3, dx: number, fov = 44, dy = 0): Cam => { const c0: Cam = { pos, look, fov, roll: 0 }, r = camRight(c0), u = smooth(u01(s, f)) - 0.5;
  return { pos: add(pos, r[0] * dx * u, dy * u, r[2] * dx * u), look: add(look, r[0] * dx * u * 0.6, 0, r[2] * dx * u * 0.6), fov, roll: 0 }; };
/** the opening's young soldier on his cot's front edge (the cot runs along the back wall) */
const COTC = (): V3 => { const [cx, cz] = COTS[0]; return Rm(cx + 0.35, COT.y + 0.1, cz - COT.w / 2 - 0.02); };
/** a held hat (front view): upright in front of him at the waist by its brim (Clark recheck 3: held at the chest it hid his
 *  shoulders, so no arm could be seen reaching it), the crown out toward the camera and tipped up so it reads as a hat */
const heldHat = (c: Cam, p: V3, y = 0.86): { p: V3; yaw: number; tilt: number; roll: number } => { const tx = c.pos[0] - p[0], tz = c.pos[2] - p[2], l = Math.hypot(tx, tz) || 1;
  return { p: add(p, (tx / l) * 0.16, y, (tz / l) * 0.16), yaw: Math.atan2(tx, tz), tilt: 1.05, roll: 0 }; };
/** both hands on a held hat's brim, just outside its outline as the camera sees it, ink dots on the brim (Crater review 1) */
/** (Clark recheck 3: at 0.235 m out the hands sat just past the brim and the arms read as hanging at his sides; now the hands
 *  are on the brim itself, inside its outline and a little in front of it, so the ink dots sit on the brim) */
const hatHands = (c: Cam, hh: { p: V3 }): V3[] => { const r = camRight(c), tx = c.pos[0] - hh.p[0], tz = c.pos[2] - hh.p[2], l = Math.hypot(tx, tz) || 1, fx = (tx / l) * 0.06, fz = (tz / l) * 0.06;
  return [add(hh.p, -r[0] * 0.19 + fx, 0.0, -r[2] * 0.19 + fz), add(hh.p, r[0] * 0.19 + fx, 0.0, r[2] * 0.19 + fz)]; };

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // He survived a bullet / and typhoid in the / Civil War...: three pictures of the young soldier: A his bandaged hand held up at
  // his chest, waist up; B sitting on his fever cot under the TYPHOID FEVER chart, the cot long side on; C in Union blue beside
  // the flag. Whips at 37 and 58 (caption-group starts). Each picture slides sideways (no creeping push-in)
  hook: (s, f) => {
    if (f < 37) { const C = Rm(-1.7, 0, 1.4), hl = add(C, 0.22, 1.2, -0.22);
      const cam = move({ pos: add(C, 0.42, 1.28, -2.55), look: add(C, 0.0, 1.2, 0), fov: 42 }, { pos: add(C, 0.2, 1.28, -2.55), look: add(C, -0.08, 1.2, 0), fov: 42 }, f, 0, 36);
      return { light: "ward", dof: 0.25, focus: head(C), cam, closeup: true, key: Rm(1.4, 2.6, -0.4), people: [P("soldier", C, "nervous", 0, { hw: [hl], bandage: "l", heading: PI })],
        subjects: [["the soldier", head(C), 0.25], ["his bandaged hand", hl, 0.06]] }; }
    if (f < 58) { const C = COTC(), [cx, cz] = COTS[0];
      const cam = move({ pos: Rm(cx + 0.6, 2.9, cz - 8.2), look: Rm(cx - 0.2, 0.75, cz), fov: 44 }, { pos: Rm(cx + 0.25, 2.9, cz - 8.2), look: Rm(cx - 0.25, 0.75, cz), fov: 44 }, f, 37, 57);
      return { light: "ward", dof: 0.15, focus: add(C, 0, 0.9, 0), cam, key: Rm(1.4, 2.6, -0.4), people: [P("soldier", C, "nervous", 0.3, { mode: "sit", seated: true, onBoard: true, heading: PI })],
        subjects: [["the soldier", add(C, 0, 0.9, 0), 0.25], ["the fever chart", Rm(CHART.x, CHART.y, ROOM.z1 - 0.03), 0.1]] }; }
    const C = Rm(FLAGS.office.x - 0.05, 0, 2.75);
    const cam = move({ pos: add(C, 0.5, 1.45, -5.3), look: add(C, 0.05, 1.55, 0), fov: 44 }, { pos: add(C, -0.1, 1.45, -5.3), look: add(C, 0.0, 1.55, 0), fov: 44 }, f, 58, 84);
    return { light: "office", dof: 0.2, focus: head(C), cam, key: Rm(1.6, 2.6, -0.5), people: [P("soldier", C, "firm", 0, { bandage: "l", heading: PI })],
      subjects: [["the soldier", head(C), 0.25], ["the flag", Rm(FLAGS.office.x, FLAGS.office.top - 0.42, ROOM.z1 - 0.03), 0.2]] };
  },
  // ...and died over fifty years later, in the shade of his own wagon.: low on the sand beside his wagon, sliding along it: his
  // hat lying in the deep shade under the bed (never him); the near wheels pass by, stones in the foreground
  // (Clark recheck 3: one 95-frame hold with the bottom 45 % bare flat sand) two pictures, cut at the caption group nearest the
  // middle: A from right down on the sand, stones close to the lens filling the bottom; B tighter, from higher on the front
  // quarter, through the gap between the near wheels
  empty: (s, f) => { const hat = HAT(), c0 = (s.a + s.b) / 2, gs = GROUP_STARTS.filter((g) => g > s.a + 40 && g < s.b - 40), mid = gs.length ? gs.reduce((b, g) => (Math.abs(g - c0) < Math.abs(b - c0) ? g : b)) : Math.round(c0);
    const cam = f < mid ? slide({ ...s, b: mid }, f, add(hat, -0.1, 0.36, -2.5), add(hat, -0.1, 0.02, 0), 0.25, 40, 0.04)
      : slide({ ...s, a: mid }, f, add(hat, -1.15, 0.62, -2.7), add(hat, 0.0, 0.03, 0), 0.2, 30, 0.05);
    return { light: "day", dof: 0.06, focus: hat, cam, rig: PARKED(), rigCrop: true, hats: [{ p: hat, yaw: 0.4, tilt: 0.0 }], subjects: [["his hat in the shade", add(hat, 0, 0.08, 0), 0.15]] }; },
  // His name was John J. Clark.: Clark, about seventy, front on, a calm friendly face; his rig stands well out of frame to the
  // right (Clark review 2: the horse was cut by the edge)
  name: (s, f) => { const rp = rigOn(15.5), C = gD(20 + 0.6, roadZ(20) - 1.45);
    const cam = slide(s, f, add(C, 0.05, 1.62, -3.7), add(C, 0.05, 1.33, 0.5), 0.5, 46);
    return { light: "day", dof: 0.2, focus: head(C), cam, people: [P("clark", C, "smile", 0, { heading: PI })], rig: { p: rp, yaw: YAW, moving: false, phase: 0 },
      subjects: [["Clark", head(C), 0.25]] }; },
  // Born in Canada in 1844,: a farmhouse in Canada West: his mother kneeling at the cradle, the baby asleep in it; the plank
  // wall bare (no sampler: its words repeated the caption)
  born: (s, f) => { const M0 = Rm(CRADLE.x + 0.85, 0, CRADLE.z - 0.15), rim = Rm(CRADLE.x + 0.47, 0.6, CRADLE.z - 0.1), rim2 = Rm(CRADLE.x + 0.47, 0.6, CRADLE.z + 0.12);
    const cam = slide(s, f, Rm(CRADLE.x + 0.55, 1.85, CRADLE.z - 6.3), Rm(CRADLE.x + 0.12, 0.47, CRADLE.z), 0.4, 46);
    return { light: "farm", dof: 0.2, focus: Rm(CRADLE.x, 0.5, CRADLE.z), cam, key: Rm(1.6, 2.6, -0.5), people: [P("mother", M0, "smile", -0.5, { mode: "kneel2", hw: [rim, rim2], heading: PI })],
      subjects: [["the baby", Rm(CRADLE.x + 0.22, 0.47, CRADLE.z), 0.1], ["his mother", head(M0, 0.9), 0.2]] }; },
  // ...he enlisted in a New York infantry regiment in 1862.: the recruiting office (its sign, the flag whole on the wall beside
  // them): the recruiting officer hands him his enlistment paper, both men's hands on it at chest height, the camera sliding
  enlist: (s, f) => { const O = Rm(-0.45, 0, 1.45), Y = Rm(0.55, 0, 1.35);
    const cam = slide(s, f, Rm(0.35, 1.05, -5.5), Rm(0.4, 1.25, 1.6), 0.3, 50);
    const S2 = swap(cam, O, Y, "enlist", 1.18, 0.9);
    return { light: "office", dof: 0.2, focus: head(L3(O, Y, 0.5)), cam, key: Rm(1.6, 2.6, -0.5),
      people: [P("recruiter", O, "smile", 0.4, { hw: [S2.a], heading: PI }), P("young", Y, "smile", -0.4, { hw: [S2.b], heading: PI })], cards: [S2.card], grips: [S2.a, S2.b],
      roomSign: { text: "RECRUITING OFFICE", sub: "NEW YORK VOLUNTEERS", p: Rm(-0.4, 2.45, ROOM.z1 - 0.06), w: 1.2 },
      subjects: [["the recruiter", head(O), 0.25], ["young Clark", head(Y), 0.25], ["the paper", S2.card.p, 0.05]] }; },
  // He was shot in the hand, then caught typhoid fever.: the army hospital (its sign), from low on the other side of the room:
  // Clark sitting on the long side of his cot, his left arm in a sling with the bandaged hand showing, unwell
  ward: (s, f) => { const [cx] = COTS[0], C = COTC();
    // (Clark recheck 3: straight on to the cot's long side it repeated the opening's fever-cot picture) high on the cot's foot
    // quarter, looking down across it diagonally: the cot runs away into the corner, the window beside him, a new picture
    const cam = slide(s, f, Rm(cx - 2.2, 2.4, -1.2), Rm(cx - 0.3, 0.85, 3.3), 0.1, 46);
    return { light: "ward", dof: 0.2, focus: add(C, 0, 0.9, 0), cam, key: Rm(1.4, 2.6, -0.4),
      people: [P("soldier", C, "nervous", -0.2, { mode: "sit", seated: true, onBoard: true, sling: "#f2f0ea", bandage: "l", heading: PI })],
      roomSign: { text: "U.S. ARMY HOSPITAL", p: Rm(cx - 0.3, 2.1, ROOM.z1 - 0.06), w: 0.95 },
      subjects: [["Clark", add(C, 0, 0.9, 0), 0.25], ["his sling", add(C, -0.1, 0.55, -0.1), 0.1]] }; },
  // In 1863, he was discharged as a sergeant.: the discharge office (its sign, the flag whole): Clark in uniform with a
  // sergeant's gold chevrons on each sleeve, holding up his discharge in both hands, glad
  discharge: (s, f) => { const C = Rm(-0.15, 0, 1.7);
    // the paper held low at his chest, its top under his chin (Clark recheck 3: held at 1.2 m it covered his mouth and the lower
    // half of his face for the whole line); the camera looks a little lower so the paper still sits above the captions
    const cam = slide(s, f, Rm(-0.8, 1.32, -3.0), Rm(-0.3, 1.2, 1.7), 0, 44, 0.2);
    const H = held(cam, C, "discharge", 1.0);
    return { light: "discharge", dof: 0.22, focus: head(C), cam, key: Rm(-0.4, 2.6, -0.3), people: [P("sergeant", C, "smile", 0, { hw: H.hw, heading: PI })], cards: [H.card], grips: H.grips,
      roomSign: { text: "DISCHARGE OFFICE", sub: "U.S. ARMY", p: Rm(1.0, 2.0, ROOM.z1 - 0.06), w: 0.8 },
      subjects: [["Clark", head(C), 0.25], ["the discharge", H.card.p, 0.05]] }; },
  // Then, in the summer of 1915,: high on the front quarter, Clark at the reins in profile, facing the way the rig goes, the whole
  // rig on its ruts; the camera rises
  setout: (s, f) => drive(s, f, 150, "smile", [-9.5, 5.0, -8.6, -1.6, -0.45, 0, 54], [0, 0.6, 0]),
  // ...he set out in a buckboard, a light open wagon,: low on the rear quarter, the buckboard big, its bed, trunk and wheels, Clark
  // in profile on the seat, the horse ahead; the camera slides
  rig: (s, f) => { const st = drive(s, f, 146, "smile", [7.8, 2.2, -7.6, -0.9, -0.9, 0, 54], [0.9, 0, -0.9]); st.subjects!.push(["the wagon's bed", add(st.rig!.p, 0.5, 0.8, 0), 0.4]); return st; },
  // ...from Bakersfield toward Salt Lake City.: at a halt, Clark holding his route map up in both hands (state names only)
  map: (s, f) => { const C = gD(-30.2, roadZ(-30.2) - 2.3);
    // the camera looks along the road, not across it (Clark recheck 3: seen across, its ruts ran as straight dark bands behind
    // and below him); the ruts now run away into the distance at his side
    const cam = slide(s, f, add(C, -3.2, 1.0, 0.4), add(C, 0.5, 1.0, -0.13), 0.25, 46);
    const H = held(cam, C, "map", 0.98);
    return { light: "day", dof: 0.3, focus: H.card.p, cam, people: [P("clark", C, "smile", 0, { hw: H.hw, heading: -PI / 2 })], cards: [H.card], grips: H.grips,
      subjects: [["Clark", head(C), 0.25], ["the map", H.card.p, 0.08]] }; },
  // His way crossed the Nevada desert.: on a long lens from high ahead, the rig coming down the road toward us (the front card is
  // right here: he faces the way he comes), the desert and its domes stacked up behind
  desert: (s, f) => { const st = drive(s, f, 110, "firm", [-30, 5.2, -4.5, 0, -0.7, 0, 22], [0, 0, 2.0], false); return st; },
  // A rough dirt road ran through the red rocks there,: low beside the road among the red rocks, the rig passing on its ruts,
  // Clark in profile; the rocks tower behind
  road: (s, f) => drive(s, f, 300, "firm", [-7.4, 1.2, -15.5, -1.3, -0.35, 0, 46], [0.8, 0, 0]),
  // ...part of the Arrowhead Trail. Summer highs there usually: from high above, looking down on the trail winding through the
  // rocks, the rig on its two ruts
  // (Clark recheck 3: a high rear quarter repeated shots 08 and 09) low on the ground ahead of the rig, its front quarter: the
  // horse and the rig come on toward us and pass to the right, the red rocks towering behind
  trail: (s, f) => drive(s, f, 228, "firm", [-14.5, 2.2, -6.2, -1.6, -0.35, 0, 40], [0, 0, 1.2]),
  // ...pass 100 degrees.: low from the far side of the road, the whole rig crossing the hot flat right to left, the heat on it
  // (Clark review 2: tight on him, the horse was always cut by the edge)
  heat: (s, f) => drive(s, f, 40, "firm", [1.2, 0.5, 16.0, -0.25, -0.07, 0, 44], [0, 0.6, 0]),
  // In what is now Valley of Fire, he stopped.: from the spot, looking back across the valley at the red sandstone domes: the rig
  // turns off the road toward us and rolls to a halt; the front card faces the way it comes
  valley: (s, f) => { const u = u01(s, f), k = smooth(Math.min(1, u / 0.82)), w = WP(), start = add(w, -0.5, 0, -2.4), end = add(w, 0, 0, 0);
    const pth = (kk: number): V3 => { const bx = start[0] + (end[0] - start[0]) * kk, bz = start[2] + (end[2] - start[2]) * kk; return gD(bx, bz); };
    const rp = pth(k), ahead = pth(Math.min(1, k + 0.05)), back = pth(Math.max(0, Math.min(k, 0.95) - 0.05)), dx = ahead[0] - back[0], dz = ahead[2] - back[2], yaw = Math.atan2(-dz, dx);
    const d = driver(rp, "firm", 0, yaw), sp = seatOf(rp, yaw);
    const cam = slide(s, f, add(w, 2.4, 4.0, 15.5), add(w, -0.8, -0.95, -6), 1.2, 44);
    return { light: "day", dof: 0, cam, people: [d.q], rig: { p: rp, yaw, moving: k < 0.97, phase: k * 12, reins: d.hands },
      subjects: [["Clark", add(sp, 0, 0.75, 0), 0.25]] }; },
  // He tied his horse to the back of the wagon and: at the tailboard, Clark in profile knotting the halter rope to the ring, both
  // hands on the rope; the horse alongside the wagon, its head at the tailboard; the whole rig in frame
  tie: (s, f) => { const w = WP(), ring = add(w, 1.3, 0.8, 0), C = gD(WAG.x + 1.3, WAG.z - 1.2), u = u01(s, f);
    const h1 = add(ring, 0.1, 0.04 + 0.04 * Math.sin(u * 9), 0), h2 = add(ring, 0.18, 0.12 - 0.03 * Math.sin(u * 9), 0.05);
    const cam = slide(s, f, add(w, 12.3, 2.3, -6.0), add(w, 0.15, 0.75, 0.2), 0.2, 48);
    return { light: "day", dof: 0, focus: ring, cam, people: [P("clark", C, "firm", 0, { side: { phase: 0, mirror: false, stand: true, carry: h1, carry2: h2 } })], rig: PARKED(),
      subjects: [["Clark", head(C), 0.25], ["the knot", ring, 0.1]] }; },
  // ...wandered off, possibly looking for water.: Clark alone on the open sand, walking away from the rig (well out of frame to
  // the left), side on, worried, the domes beyond (Clark review 2: in front of the rig a shaft pointed at his head)
  wander: (s, f) => { const tt = t(f - s.a), v = 0.6, p = gD(WAG.x - 7.0 - v * tt, WAG.z - 3.0), m = gD(WAG.x - 7.6, WAG.z - 3.0);
    const q = P("clark", p, "nervous", 0.5, { side: { phase: (tt * v) / 1.4 % 1, mirror: true } });
    const cam = slide(s, f, add(m, 0.3, 1.15, -7.0), add(m, 0.1, 0.55, 0), 2.0, 46);
    return { light: "day", dof: 0, focus: head(p), cam, people: [q], rig: PARKED(), subjects: [["Clark", head(p), 0.25]] }; },
  // Eventually, he crawled under the buckboard, into its shade,: high on the rear quarter, the whole rig and the deep pool of shade
  // under its bed; the camera comes down
  shade: (s, f) => { const w = WP();
    const cam = slide(s, f, add(w, 9.0, 2.6, -14.5), add(w, -1.2, 0.35, 0.6), 0.2, 44, -0.3);
    return { light: "day", dof: 0, cam, rig: PARKED(), hats: [{ p: HAT(), yaw: 0.4, tilt: 0.0 }], subjects: [["the shade", add(w, 0.25, 0.1, 0.3), 0.3]] }; },
  // ...and died there, presumably of thirst.: dusk, low on the far side of the wagon, looking back under the bed at his hat
  // lying in the shade (never him); the bright sand beyond
  died: (s, f) => { const hat = HAT();
    const cam = slide(s, f, add(hat, -0.1, 0.32, 3.3), add(hat, 0.1, 0.06, 0), 0.4, 40, 0.08);
    return { light: "dusk", dof: 0.05, focus: hat, cam, rig: PARKED(), hats: [{ p: hat, yaw: 0.4, tilt: 0.0 }], subjects: [["his hat", add(hat, 0, 0.08, 0), 0.15]] }; },
  // His body was found on June 30,: two riders on the road, stopped, looking at the wagon standing off the road ahead of them
  found: (s, f) => { const w = WP(), u = u01(s, f), xr = -10.0 + 0.9 * (1 - smooth(u / 0.6)), walk = u < 0.6;
    const cam = slide(s, f, Ds(-12.5, 4.4, -22.0), Ds(-7.4, 0.7, 8), 0.3, 44);
    return { light: "day", dof: 0, cam, rig: PARKED(),
      mounts: [{ p: gD(xr, roadZ(xr) + 0.2), yaw: 0.45, who: "finder1", expr: "firm", walk, phase: (f - s.a) / 22 }, { p: gD(xr + 1.5, roadZ(xr) + 1.4), yaw: 0.45, who: "finder2", expr: "firm", walk, phase: (f - s.a) / 22 + 0.3 }],
      subjects: [["the wagon", add(w, 0, 0.8, 0), 0.8]] }; },
  // ...1915, several days later.: the two men on foot a little way from the wagon, side on, solemn, looking at it, their hats
  // apart; the whole rig beyond them
  finders: (s, f) => { const w = WP(), A1 = gD(WAG.x - 0.4, WAG.z - 2.6), A2 = gD(WAG.x - 1.75, WAG.z - 2.0);  // (Clark recheck 3: at 0.85 m apart their brims overlapped)
    const cam = slide(s, f, add(w, 1.0, 1.6, -19.0), add(w, -0.6, 1.1, 0), 0.3, 46);
    return { light: "day", dof: 0.03, focus: head(A1), cam, rig: PARKED(),
      people: [P("finder1", A1, "firm", 0, { side: { phase: 0, mirror: false, stand: true } }), P("finder2", A2, "firm", 0, { side: { phase: 0, mirror: false, stand: true } })],
      subjects: [["the first man", head(A1), 0.25], ["the second man", head(A2), 0.25]] }; },
  // There was no park here then.: high over the spot, the empty rough road through the valley, the domes close behind; no one
  nopark: (s, f) => { const cam = slide(s, f, Ds(-24, 7.0, 0.6), Ds(30, -3.0, 1.5), 3, 46, 0.8);
    return { light: "day", dof: 0, cam, subjects: [["the road", gD(4, roadZ(4)), 2]] }; },
  // Decades later, it became Nevada's first state park.: today, the park's entrance sign by the paved road, a ranger in khaki at
  // its screen-left end, his hand on its corner
  statepark: (s, f) => { const y0 = groundY(PSIGN.x, PSIGN.z), R0 = gD(PSIGN.x + PSIGN.w / 2 + 0.75, PSIGN.z - 0.7), corner = Ds(PSIGN.x + PSIGN.w / 2 + 0.1, y0 + 1.1, PSIGN.z - 0.25);
    const cam = slide(s, f, Ds(PSIGN.x + 0.3, 1.8, PSIGN.z - 29.5), Ds(PSIGN.x + 0.0, 0.95, PSIGN.z), 0.6, 26);
    return { light: "today", dof: 0.05, focus: head(R0), cam, people: [P("ranger", R0, "smile", 0.3, { hw: [corner], heading: PI })],
      subjects: [["the sign", Ds(PSIGN.x, y0 + PSIGN.y, PSIGN.z), 0.5], ["the ranger", head(R0), 0.25]] }; },
  // Today, the park road runs right past the spot,: today, low beside the paved road, a visitor walking along its shoulder toward
  // the memorial and the marker at the roadside
  roadtoday: (s, f) => { const tt = t(f - s.a), p = gD(MEM.x - 2.1 + 0.5 * tt, MEM.z - 1.8);
    const cam = slide(s, f, Ds(MEM.x - 1.6, 2.0, MEM.z - 18.0), Ds(MEM.x - 2.2, 1.0, MEM.z), 0.6, 46);
    return { light: "today", dof: 0, cam, people: [P("visitor", p, "firm", 0, { side: { phase: ((tt * 0.5) / 1.4) % 1, mirror: false } })],
      subjects: [["the memorial", Ds(MEM.x, groundY(MEM.x, MEM.z) + 1.2, MEM.z), 0.4], ["the visitor", head(p), 0.25]] }; },
  // ...and a memorial stands beside it.: the visitor at the memorial, his hat taken off and held in both hands at his chest; the
  // plaque above the captions
  memorial: (s, f) => { const m = Ds(MEM.x, groundY(MEM.x, MEM.z), MEM.z), V0 = gD(MEM.x - 1.0, MEM.z - 0.9);
    const cam = slide(s, f, add(m, -0.6, 1.1, -6.0), add(m, -0.6, 0.82, 0), 0.3, 44);  // aimed lower (Clark recheck 3: with the hat held at the waist the captions covered it)
    const hh = heldHat(cam, V0), hands = hatHands(cam, hh);
    return { light: "today", dof: 0.08, focus: head(V0), cam, people: [P("visitor", V0, "firm", 0.4, { hw: hands, heading: PI })], hats: [undefined, hh], grips: hands,
      subjects: [["the memorial", add(m, 0, 1.4, 0), 0.4], ["the plaque", add(m, 0, 0.8, -0.3), 0.1], ["the visitor", head(V0), 0.25]] }; },
  // The park's marker reads: In Memory of Sergeant John J. Clark.: a ranger beside the marker, his hand on its post, the board
  // whole and clear of the right-hand buttons; the camera slides
  marker: (s, f) => { const y0 = groundY(MARK.x, MARK.z), mk = Ds(MARK.x, y0 + MARK.y, MARK.z), R0 = gD(MARK.x + MARK.w / 2 + 0.55, MARK.z - 0.45), post = Ds(MARK.x + MARK.w / 2 - 0.05, y0 + 1.0, MARK.z - 0.1);
    const cam = slide(s, f, add(mk, 0.8, 0.3, -25.5), add(mk, 0.26, -0.6, 0), 0.15, 14.3);
    return { light: "today", dof: 0.08, focus: mk, cam, people: [P("ranger", R0, "firm", 0.5, { hw: [post], heading: PI })], subjects: [["the marker", add(mk, 0, 0.2, 0), 0.3], ["the ranger", head(R0), 0.25]] }; },
  // Would you have stayed with the wagon... or gone looking: 1915, late in the day: from in front of the rig, the wagon end on and
  // big behind Clark, who stands by its shafts facing us, worried (Clark review 2: from the side he read as seated in it)
  question: (s, f) => { const w = WP(), C = gD(WAG.x - 3.0, WAG.z - 1.9);
    const cam = slide(s, f, add(w, -13.0, 1.8, -2.4), add(w, -1.2, 0.85, -0.2), 0.3, 48);
    return { light: "late", dof: 0.05, focus: head(C), cam, people: [P("clark", C, "nervous", 0.3, { heading: -PI / 2 })], rig: PARKED(),
      subjects: [["Clark", head(C), 0.25], ["the wagon", add(w, -0.9, 1.1, 0), 0.6]] }; },
  // the end card (a quiet one over a death): today, the visitor standing by the memorial, hat in both hands, right of centre;
  // no mascot (Clark recheck 3); the card high in the sky above, clear of the cross
  end: (s, f) => { const m = Ds(MEM.x, groundY(MEM.x, MEM.z), MEM.z), V0 = gD(MEM.x - 0.85, MEM.z - 0.8), u = u01(s, f);
    const tl = smooth((f - 1754) / 18);  // tilts down as the card pops in (1771), so the card never covers him
    const cam: Cam = { pos: add(m, 1.0 - 0.3 * u, 2.6, -6.6), look: add(m, -0.4, 0.75 + 0.88 * tl, 0), fov: 46, roll: 0 };
    const hh = heldHat(cam, V0), hands = hatHands(cam, hh);
    return { light: "today", dof: 0.05, focus: head(V0), cam, people: [P("visitor", V0, "firm", 0.3, { hw: hands, heading: PI })], hats: [undefined, hh], grips: hands,
      subjects: [["the visitor", head(V0), 0.25], ["the memorial", add(m, 0, 1.4, 0), 0.4]] }; },
};
/** every shot is hand-held: a slow sway on top of its move */
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, sw = SHAKE.sway * 0.0032 * Math.min(d, 60) * (st.closeup ? 0.3 : 1);
  return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
/** a sideways blur on the cuts that whip (none over the death or the memorial), and inside the opening at its two new pictures */
const WHIP = new Set(["name", "setout", "desert", "heat"]);
const HOOK_WHIPS = [37, 58];
export const whipAt = (s: ShotDef, f: number) => Math.max(WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0,
  s.g === "hook" ? Math.max(...HOOK_WHIPS.map((w) => Math.max(0, 1 - Math.abs(f - (w + 1)) / 3))) : 0);

// ---------------- name tags and stamps (Shorts: nothing important above y = 19.6 %) ----------------
export type Item = { tail?: boolean; x?: number; key: string; kind: "stamp" | "pill" | "call"; text: string; sub?: string; f0: number; f1: number; y: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const S = (g: string) => SHOTS.find((x) => x.g === g)!.a;
const DARK = "#2f2a3a", RED = "#c0402a";
/** a pill's red second line: big enough to read on a phone */
export const SUB = 58;
export const ITEMS = (): Item[] => ([
  { key: "clark", kind: "pill", text: "JOHN J. CLARK", sub: "civil war veteran", f0: S("name"), f1: B("name"), y: 21, size: 80, tail: true },
  { key: "1844", kind: "stamp", text: "CANADA, 1844", f0: W(2, "canada"), f1: B("born"), x: 57, y: 21.5, rot: -3, bg: DARK, fg: "#ffffff", size: 120 },
  { key: "1862", kind: "stamp", text: "1862", f0: W(2, "1862."), f1: B("enlist"), x: 70, y: 21.5, rot: 3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "1863", kind: "stamp", text: "1863", f0: W(4, "1863,"), f1: B("discharge"), y: 21.5, rot: -3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "1915", kind: "stamp", text: "1915", f0: W(5, "1915,"), f1: B("setout"), y: 21.5, rot: 3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "trail", kind: "pill", text: "ARROWHEAD TRAIL", sub: "l.a. to salt lake city", f0: W(7, "arrowhead"), f1: B("trail"), y: 21, size: 76 },
  { key: "100", kind: "stamp", text: "100°F+", f0: W(8, "100"), f1: B("heat"), y: 21.5, rot: -3, bg: RED, fg: "#ffffff", size: 150 },
  { key: "vof", kind: "pill", text: "VALLEY OF FIRE", sub: "nevada", f0: W(9, "valley"), f1: B("valley"), y: 21, size: 80 },
  { key: "found", kind: "stamp", text: "JUNE 30, 1915", f0: W(12, "june"), f1: B("finders"), y: 21.5, rot: 3, bg: DARK, fg: "#ffffff", size: 120 },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, f0: Math.max(i.f0, shotAt(i.f1 - 1).a) })).map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }))
  .map((i) => { const n = i.text.length, fit = i.kind === "stamp" ? Math.min(i.size ?? 160, 700 / (n * 0.75)) : i.kind === "pill" ? Math.min(i.size ?? 66, 840 / (n * 0.68)) : Math.min(i.size ?? 130, 960 / (n * 0.7));
    const halfPx = i.kind === "stamp" ? (fit + 80) / 2 + 24 : i.kind === "pill" ? (fit * 1.05 + (i.sub ? SUB * 1.1 : 0) + 60) / 2 : fit / 2;
    return { ...i, y: Math.max(i.y, 19.6 + (halfPx / 1920) * 100) }; });
/** caption words that something on screen already says are left out of the captions: the entrance sign says STATE PARK while
 *  "state park." is spoken; the marker's board says IN MEMORY OF SERGEANT JOHN J. CLARK while those words are spoken */
export const CAPTION_MUTE: [number, number][] = [[Wc(13, "state"), B("statepark")], [Wc(15, "in"), B("marker")]];
void DESK; void L3; void head; void PSIGN; void ROOM;
