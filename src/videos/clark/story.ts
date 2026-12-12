// The John J. Clark Short: every shot's camera, cast and props, frame by frame (house moving camera: nothing is still).
// Cuts come from the narration (timeline.ts), so re-timing the voice re-times the shots. Sets are in place.ts; in each,
// cameras mostly sit on the -z side looking toward +z (world +x is screen LEFT). The rig always travels toward -x (screen
// right). Clark is never shown dead or suffering: from "he stopped" on, the 1915 shots show only the empty wagon.
import { Expr } from "../bridge/toon";
import { V3, FPS, Ds, Rm, groundY, roadZ, CRADLE, WAG, MEM, MARK, PSIGN, ROOM, DESK, COTS, COT, CHART, SAMPLER, FLAGS } from "./place";
import { SEG_TIMES, TOTAL, VOICE_END, wordAt, words } from "./timeline";
/** frames the subscribe card is on screen (Clark.tsx passes it to SubscribeTag): it plays over the last shot ("card") alone */
export const CARD_LEN = 70;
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
  // (Clark fix 5: nothing promotional over a memorial) the subscribe card plays over its own last picture, after the voice:
  // the park's entrance sign today, never the memorial
  ["card", TOTAL - CARD_LEN],
];
/** the frames where a caption group starts (the same grouping as shared/Captions.tsx). Every cut is snapped onto the
 *  nearest one, so no caption is ever carried across a cut onto the next picture (Lake Mead review) */
export const GROUP_STARTS = (() => { const out: number[] = []; let cur: { w: string; s: number; seg: number }[] = [];
  const flush = () => { if (cur.length) out.push(Math.ceil(cur[0].s * FPS)); cur = []; };
  for (const w of words()) { const len = cur.reduce((n, x) => n + x.w.length + 1, 0) + w.w.length;
    if (cur.length && (cur.length >= 3 || len > 16 || cur[0].seg !== w.seg)) flush(); cur.push(w); if (/[.,?!:]$|\.\.\.$/.test(w.w)) flush(); }
  flush(); return out; })();
const snap = (f: number) => (f === 0 || f >= VOICE_END ? f : GROUP_STARTS.reduce((b, g) => (Math.abs(g - f) < Math.abs(b - f) ? g : b), GROUP_STARTS[0]));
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
  side?: { phase: number; mirror: boolean; stride?: number; carry?: V3; carry2?: V3; stand?: boolean; point?: V3; sit?: boolean; kneel?: boolean };
  /** lying on his back in profile (the profile card laid down; 1 = head to screen right), eyes open unless eyes = 1 */
  lie?: 1 | -1;
  /** lying flat on his back, face up (the front card laid down, head toward +x): his bandaged left hand's place on the card,
   *  [across, up from the feet] in metres */
  flat?: [number, number] };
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
  /** foreground dressing for this shot (Clark fix 5: no dead ground): creosote clumps and rock clusters on the sand (x, z) */
  fore?: { x: number; z: number; kind: "bush" | "rock"; s: number }[];
  /** the ward patient's blanket drawn up over his legs (Clark fix 5: sick in bed, not sitting on it in uniform) */
  inBed?: boolean;
  /** the cot is deliberately cropped by a close picture (its whole-in-frame check is skipped) */
  cotCrop?: boolean;
};

// ---------------- helpers (the house kit) ----------------
/** a shot split into pictures at caption-group starts inside it (Clark fix 5: a new setup about every 1.5 s where the
 *  45-frame minimum would not allow a real cut; the hook's precedent). Returns the picture's index and a sub-shot spanning it */
const beat = (s: ShotDef, f: number, at: number[], raw = false): [number, ShotDef] => { const cuts = [s.a, ...at.map((w) => raw ? w : GROUP_STARTS.reduce((b, g) => (Math.abs(g - w) < Math.abs(b - w) ? g : b))), s.b];
  let i = 0; while (i < cuts.length - 2 && f >= cuts[i + 1]) i++; return [i, { ...s, a: cuts[i], b: cuts[i + 1] }]; };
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
export const seatOf = (rp: V3, yaw = YAW): V3 => add(rp, SEAT_X * Math.cos(yaw), SEAT_Y, -SEAT_X * Math.sin(yaw));
/** Clark on the seat, facing forward (the way the rig drives): seated, both hands forward in his lap holding the reins */
const driver = (rp: V3, expr: Expr, look = 0, yaw = YAW): { q: Person3; hands: V3[] } => {
  const s = seatOf(rp, yaw), fx = Math.cos(yaw) * 0.32, fz = -Math.sin(yaw) * 0.32, sx = Math.sin(yaw) * 0.14, sz = Math.cos(yaw) * 0.14;
  const hands: V3[] = [add(s, fx - sx, 0.3, fz - sz), add(s, fx + sx, 0.3, fz + sz)];
  return { q: P("clark", add(s, 0, -0.04, 0), expr, look, { mode: "sit", seated: true, onBoard: true, hw: hands, heading: PI / 2 + yaw }), hands }; };
/** the rig driving along the road: its middle at x, its wheels in the road's two ruts (Clark review 1: it drove beside them) */
export const DRIVE_V = 1.35;
export const rigOn = (x: number): V3 => gD(x, roadZ(x));
/** foreground dressing laid out from a camera (Clark fix 5: no dead ground): [distance ahead, metres to screen right, kind,
 *  size]; anything that would land on the road or the spot's clear ground is left out */
type FL = [number, number, "bush" | "rock", number][];
const FORE_DEF: FL = [[3.4, -1.15, "bush", 0.95], [3.9, 1.05, "rock", 0.42], [5.2, 0.15, "rock", 0.24], [2.9, 0.45, "rock", 0.16], [6.5, -0.6, "bush", 0.7]];
const foreOf = (c: Cam, fl: FL): St3["fore"] => { const fx = c.look[0] - c.pos[0], fz = c.look[2] - c.pos[2], l = Math.hypot(fx, fz) || 1, ux = fx / l, uz = fz / l, rx = -uz, rz = ux;
  return fl.map(([dd, rr, kind, sz]) => ({ x: c.pos[0] + ux * dd + rx * rr, z: c.pos[2] + uz * dd + rz * rr, kind, s: sz })).filter((q) => Math.abs(q.z - roadZ(q.x)) > 3.2 && Math.hypot(q.x - WAG.x, q.z - WAG.z) > 3.2); };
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
const drive = (s: ShotDef, f: number, x0: number, expr: Expr, c: number[], dc: number[] = [0, 0, 0], side = true, fl: FL = FORE_DEF): St3 => {
  const camAt = (ff: number): Cam => { const sp0 = seatOf(rigOn(x0 - DRIVE_V * t(ff - s.a))), u = smooth(u01(s, ff)); return { pos: add(sp0, c[0] + dc[0] * u, c[1] + dc[1] * u, c[2] + dc[2] * u), look: add(sp0, c[3], c[4], c[5]), fov: c[6], roll: 0 }; };
  const x = x0 - DRIVE_V * t(f - s.a), rp = rigOn(x), d = side ? driverS(rp, expr) : driver(rp, expr, 0), sp = seatOf(rp), cam = camAt(f);
  return { light: "day", dof: 0, focus: sp, cam, people: [d.q], rig: { p: rp, yaw: YAW, moving: true, phase: x / -1.7, reins: d.hands }, subjects: [["Clark", add(sp, 0, 0.75, 0), 0.25]], fore: foreOf(camAt(Math.round((s.a + s.b) / 2)), fl) };
};
/** the hat lying in the wagon's shade (under the bed, a little to its far side, where the sun's shadow of the bed falls) */
const HAT = (): V3 => add(WP(), 0.25, 0.0, 0.05);
/** a lateral move: the camera slides along its own right by dx over the shot, looking at the same point (no push-in) */
const slide = (s: ShotDef, f: number, pos: V3, look: V3, dx: number, fov = 44, dy = 0): Cam => { const c0: Cam = { pos, look, fov, roll: 0 }, r = camRight(c0), u = smooth(u01(s, f)) - 0.5;
  return { pos: add(pos, r[0] * dx * u, dy * u, r[2] * dx * u), look: add(look, r[0] * dx * u * 0.6, 0, r[2] * dx * u * 0.6), fov, roll: 0 }; };
/** the opening's young soldier on his cot's front edge (the cot runs along the back wall) */
const COTC = (): V3 => { const [cx, cz] = COTS[0]; return Rm(cx + 0.35, COT.y + 0.1, cz - COT.w / 2 - 0.02); };
/** the ward patient lying on his back in his cot, face up, seen from above (Clark fix 5): his feet's point on the mattress */
const PAT = (): V3 => { const [cx, cz] = COTS[0]; return Rm(cx - 0.97, COT.y + 0.24, cz); };
/** his head on the pillow at the cot's head end (+x) */
const PHEAD = (): V3 => { const [cx, cz] = COTS[0]; return Rm(cx + 0.56, COT.y + 0.27, cz); };
/** his bandaged hand resting on his chest above the blanket's turned-down edge */
const BHAND = (): V3 => { const [cx, cz] = COTS[0]; return Rm(cx + 0.01, COT.y + 0.27, cz + 0.1); };
/** the patient: the front card laid flat on the cot, face to the ceiling, head on the pillow, the blanket drawn up to his waist,
 *  eyes half shut, tired, his bandaged left hand on his chest (Clark fix 5: he sat on the cot in full uniform and cap) */
const patient = (): Person3 => P("patient", PAT(), "weary", 0, { flat: [0.1, 0.98] });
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
  // his chest, waist up; B sick in his cot under the TYPHOID FEVER chart, a blanket over him, no cap; C in Union blue beside
  // the flag. Whips at 37 and 58 (caption-group starts). Each picture slides sideways (no creeping push-in). One look for him
  // throughout (Clark fix 5): seed 4302, clean-shaven, never `nervous` (its wavy mouth read as a moustache)
  hook: (s, f) => {
    if (f < 37) { const C = Rm(-1.7, 0, 1.4), hl = add(C, 0.22, 1.2, -0.22);
      const cam = move({ pos: add(C, 0.42, 1.28, -2.55), look: add(C, 0.0, 1.2, 0), fov: 42 }, { pos: add(C, 0.2, 1.28, -2.55), look: add(C, -0.08, 1.2, 0), fov: 42 }, f, 0, 36);
      return { light: "ward", dof: 0.25, focus: head(C), cam, closeup: true, key: Rm(1.4, 2.6, -0.4), people: [P("soldier", C, "weary", 0, { hw: [hl], bandage: "l", heading: PI })],
        subjects: [["the soldier", head(C), 0.25], ["his bandaged hand", hl, 0.06]] }; }
    if (f < 58) { const [cx, cz] = COTS[0];
      const cam = move({ pos: Rm(cx - 1.75, 2.25, cz - 0.6), look: Rm(cx + 0.25, 0.72, cz), fov: 44 }, { pos: Rm(cx - 1.6, 2.2, cz - 0.45), look: Rm(cx + 0.27, 0.72, cz), fov: 44 }, f, 37, 57);
      return { light: "ward", dof: 0.15, focus: PHEAD(), cam, key: Rm(1.4, 2.6, -0.4), inBed: true, closeup: true, cotCrop: true, people: [patient()],
        subjects: [["the soldier", PHEAD(), 0.2], ["his bandaged hand", BHAND(), 0.06]] }; }
    const C = Rm(FLAGS.office.x - 0.05, 0, 2.75);
    const cam = move({ pos: add(C, 0.5, 1.45, -5.3), look: add(C, 0.05, 1.55, 0), fov: 44 }, { pos: add(C, -0.1, 1.45, -5.3), look: add(C, 0.0, 1.55, 0), fov: 44 }, f, 58, 84);
    return { light: "office", dof: 0.2, focus: head(C), cam, key: Rm(1.6, 2.6, -0.5), people: [P("soldier", C, "firm", 0, { bandage: "l", heading: PI })],
      subjects: [["the soldier", head(C), 0.25], ["the flag", Rm(FLAGS.office.x, FLAGS.office.top - 0.42, ROOM.z1 - 0.03), 0.2]] };
  },
  // ...and died over fifty years later, in the shade of his own wagon.: (unchanged since recheck 4) two pictures of his hat lying
  // in the deep shade under the bed
  empty: (s, f) => { const hat = HAT(), c0 = (s.a + s.b) / 2, gs = GROUP_STARTS.filter((g) => g > s.a + 40 && g < s.b - 40), mid = gs.length ? gs.reduce((b, g) => (Math.abs(g - c0) < Math.abs(b - c0) ? g : b)) : Math.round(c0);
    const cam = f < mid ? slide({ ...s, b: mid }, f, add(hat, -0.1, 0.36, -2.5), add(hat, -0.1, 0.02, 0), 0.25, 40, 0.04)
      : slide({ ...s, a: mid }, f, add(hat, -1.15, 0.62, -2.7), add(hat, 0.0, 0.03, 0), 0.2, 30, 0.05);
    return { light: "day", dof: 0.06, focus: hat, cam, rig: PARKED(), rigCrop: true, hats: [{ p: hat, yaw: 0.4, tilt: 0.0 }], subjects: [["his hat in the shade", add(hat, 0, 0.08, 0), 0.15]] }; },
  name: (s, f) => { const rp = rigOn(15.5), C = gD(20 + 0.6, roadZ(20) - 1.45);
    const cam = slide(s, f, add(C, 0.05, 1.62, -3.7), add(C, 0.05, 1.33, 0.5), 0.5, 46);
    return { light: "day", dof: 0.2, focus: head(C), cam, people: [P("clark", C, "smile", 0, { heading: PI })], rig: { p: rp, yaw: YAW, moving: false, phase: 0 },
      subjects: [["Clark", head(C), 0.25]] }; },
  // Born in Canada in 1844,: (Clark fix 5: "a plain wooden room with a crate") a log cabin in winter: round logs, the window
  // behind them full of snow and snowy pines; his mother kneeling behind the cradle, the baby asleep in it, a braided rug under
  // it, both big in the frame, seen from above so the cradle reads as a cradle
  born: (s, f) => { const M0 = Rm(CRADLE.x + 0.08, 0, CRADLE.z + 0.62), rim = Rm(CRADLE.x - 0.12, 0.52, CRADLE.z + 0.24), rim2 = Rm(CRADLE.x + 0.26, 0.52, CRADLE.z + 0.24);
    const cam = slide(s, f, Rm(CRADLE.x - 0.1, 1.6, CRADLE.z - 3.5), Rm(CRADLE.x - 0.1, 0.95, CRADLE.z + 0.2), 0.12, 44);
    return { light: "farm", dof: 0.2, focus: Rm(CRADLE.x, 0.5, CRADLE.z), cam, key: Rm(1.6, 2.6, -0.5), people: [P("mother", M0, "smile", -0.5, { mode: "kneel2", hw: [rim, rim2], heading: PI })],
      subjects: [["the baby", Rm(CRADLE.x + 0.22, 0.47, CRADLE.z), 0.1], ["his mother", head(M0, 0.9), 0.2]] }; },
  // ...he enlisted in a New York infantry / regiment in 1862.: the recruiting office, two pictures (Clark fix 5: one 3 s hold):
  // A the two men knees up, the officer handing him the paper under the office's sign; B from low on the officer's side, close on
  // the paper between their hands and the young man's face
  enlist: (s, f) => { const O = Rm(-0.3, 0, 1.45), Y = Rm(0.42, 0, 1.35), [i, ss] = beat(s, f, [Wc(2, "regiment")]);
    const cam = i === 0 ? slide(ss, f, Rm(-0.05, 1.3, -1.6), Rm(-0.06, 1.2, 1.4), 0.12, 50) : slide(ss, f, Rm(2.0, 1.05, -2.9), Rm(-0.15, 1.3, 1.4), 0.2, 40);
    const S2 = swap(cam, O, Y, "enlist", 1.18, 0.9);
    return { light: "office", dof: 0.2, focus: head(L3(O, Y, 0.5)), cam, key: Rm(1.6, 2.6, -0.5),
      people: [P("recruiter", O, "smile", 0.4, { hw: [S2.a], heading: PI }), P("young", Y, "smile", -0.4, { hw: [S2.b], heading: PI })], cards: [S2.card], grips: [S2.a, S2.b],
      roomSign: i === 0 ? { text: "RECRUITING OFFICE", sub: "NEW YORK VOLUNTEERS", p: Rm(0.05, 2.32, ROOM.z1 - 0.06), w: 0.8 } : undefined,
      subjects: [["the recruiter", head(O), 0.25], ["young Clark", head(Y), 0.25], ["the paper", S2.card.p, 0.05]] }; },
  // He was shot in the hand, / then caught typhoid fever.: (Clark fix 5: he sat on the cot in full uniform and cap) sick in bed
  // under a grey blanket, no cap, pale and tired, his bandaged hand on the blanket. Two pictures: A close from the bedside on him
  // and the hand; B high on the foot corner, the whole cot, the fever chart and the hospital's sign
  ward: (s, f) => { const [cx, cz] = COTS[0], hb = BHAND(), [i, ss] = beat(s, f, [Wc(3, "typhoid")]);
    const cam = i === 0 ? slide(ss, f, Rm(cx - 1.5, 2.1, cz - 0.25), Rm(cx + 0.28, 0.72, cz), 0.12, 42) : slide(ss, f, Rm(cx - 2.55, 2.4, cz - 4.55), Rm(cx - 0.18, 1.05, cz + 0.1), 0.04, 46);
    return { light: "ward", dof: 0.2, focus: PHEAD(), cam, key: Rm(1.4, 2.6, -0.4), inBed: true, closeup: i === 0, cotCrop: i === 0,
      people: [patient()],
      roomSign: i === 1 ? { text: "U.S. ARMY HOSPITAL", p: Rm(cx - 0.3, 2.18, ROOM.z1 - 0.06), w: 0.95 } : undefined,
      subjects: [["Clark", PHEAD(), 0.2], ["his bandaged hand", hb, 0.06]] }; },
  // In 1863, / he was discharged as a sergeant.: the discharge office, two pictures (Clark fix 5: one 2.7 s hold): A square on,
  // the same young face (no moustache), his discharge held at his chest; B from low on his right, the gold chevrons on his sleeve
  // and the office's sign
  discharge: (s, f) => { const C = Rm(-0.15, 0, 1.7), [i, ss] = beat(s, f, [Wc(4, "discharged")]);
    const cam = i === 0 ? slide(ss, f, Rm(-0.35, 1.4, -1.4), Rm(-0.38, 1.28, 1.7), 0.15, 44) : slide(ss, f, Rm(-1.55, 1.0, -1.3), Rm(-0.05, 1.15, 1.7), 0.2, 44);
    const H = held(cam, C, "discharge", 1.0);
    return { light: "discharge", dof: 0.22, focus: head(C), cam, key: Rm(-0.4, 2.6, -0.3), people: [P("sergeant", C, "smile", 0, { hw: H.hw, heading: PI })], cards: [H.card], grips: H.grips,
      roomSign: i === 1 ? { text: "DISCHARGE OFFICE", sub: "U.S. ARMY", p: Rm(1.95, 2.25, ROOM.z1 - 0.06), w: 0.8 } : undefined,
      subjects: [["Clark", head(C), 0.25], ["the discharge", H.card.p, 0.05]] }; },
  // Then, in the summer of 1915,: (Clark fix 5: re-searched so the rig fills the frame to its bottom, no dead ground) high on
  // the front quarter, the rig coming on big, Clark at the reins facing us
  setout: (s, f) => drive(s, f, 150, "smile", [-9.69, 2.88, -2.33, -1.13, 0.8, 0.48, 46], [0, 0.15, 0], false),
  // ...he set out in a buckboard, a light open wagon,: (Clark fix 5) tracking beside the rig, close: Clark on the seat and the
  // bed behind him filling the frame, the wheels at its bottom
  rig: (s, f) => { const st = drive(s, f, 146, "smile", [0.1, 0.45, -4.9, 0.2, 0.35, 0, 46], [0.25, 0, 0]); st.rigCrop = true; st.subjects!.push(["the wagon's bed", add(st.rig!.p, 0.3, 1.15, 0), 0.4]); return st; },
  map: (s, f) => { const C = gD(-30.2, roadZ(-30.2) - 2.3);
    const cam = slide(s, f, add(C, -3.2, 1.0, 0.4), add(C, 0.5, 1.0, -0.13), 0.25, 46);
    const H = held(cam, C, "map", 0.98);
    return { light: "day", dof: 0.3, focus: H.card.p, cam, people: [P("clark", C, "smile", 0, { hw: H.hw, heading: -PI / 2 })], cards: [H.card], grips: H.grips,
      subjects: [["Clark", head(C), 0.25], ["the map", H.card.p, 0.08]] }; },
  // His way crossed the Nevada desert.: on a long lens from straight ahead, the rig coming toward us filling the frame
  desert: (s, f) => drive(s, f, 110, "firm", [-19.93, 2.68, 1.66, -1.0, 0.4, 0, 16], [0, 0, 0.3], false),
  // A rough dirt road ran through the red rocks there,: on the road's front quarter, the rig big and low in the frame
  road: (s, f) => drive(s, f, 300, "firm", [-7.9, 1.5, -1.9, -1.13, 0.75, 0.48, 46], [0, 0.15, 0], false),
  // ...part of the Arrowhead Trail. Summer highs there usually: from behind, the rig going away up the trail, big
  trail: (s, f) => drive(s, f, 228, "firm", [7.47, 1.98, -0.74, -1.0, 0.4, 0, 44], [0, 0.15, 0]),
  // ...pass 100 degrees.: from the other front quarter, the rig coming on across the hot flat, big
  heat: (s, f) => drive(s, f, 40, "firm", [-9.69, 1.78, 2.33, -1.0, 0.8, 0, 46], [0, 0.15, 0], false),
  // In what is now Valley of Fire, he stopped.: from near the spot, the rig turning off the road toward us to a halt, big
  valley: (s, f) => { const u = u01(s, f), k = smooth(Math.min(1, u / 0.82)), w = WP(), start = add(w, -0.5, 0, -2.4), end = add(w, 0, 0, 0);
    const pth = (kk: number): V3 => { const bx = start[0] + (end[0] - start[0]) * kk, bz = start[2] + (end[2] - start[2]) * kk; return gD(bx, bz); };
    const rp = pth(k), ahead = pth(Math.min(1, k + 0.05)), back = pth(Math.max(0, Math.min(k, 0.95) - 0.05)), dx = ahead[0] - back[0], dz = ahead[2] - back[2], yaw = Math.atan2(-dz, dx);
    const d = driver(rp, "firm", 0, yaw), sp = seatOf(rp, yaw);
    const cam = slide(s, f, add(w, 1.9, 2.3, 9.0), add(w, 0.05, 1.05, -2.0), 0.4, 46);
    return { light: "day", dof: 0, cam, people: [d.q], rig: { p: rp, yaw, moving: k < 0.97, phase: k * 12, reins: d.hands },
      subjects: [["Clark", add(sp, 0, 0.75, 0), 0.25]] }; },
  // He tied his horse to the back of the wagon and: (Clark fix 5: the tie itself, Clark large) close at the tailboard from
  // behind the wagon: Clark side on, both hands on the lead rope that runs from the horse's halter to the knot at the ring
  tie: (s, f) => { const w = WP(), ring = add(w, 1.3, 0.8, 0), C = gD(WAG.x + 1.5, WAG.z - 0.55), u = u01(s, f);
    const h1 = add(ring, 0.1, 0.03 + 0.04 * Math.sin(u * 9), -0.08), h2 = add(ring, 0.2, 0.1 - 0.03 * Math.sin(u * 9), -0.02);
    const cam = slide(s, f, add(w, 6.0, 1.3, 0.2), add(w, 1.4, 1.1, -0.42), 0.2, 44);
    return { light: "day", dof: 0, focus: ring, cam, people: [P("clark", C, "firm", 0, { side: { phase: 0, mirror: false, stand: true, carry: h1, carry2: h2 } })], rig: PARKED(), rigCrop: true,
      subjects: [["Clark", head(C), 0.25], ["the knot", ring, 0.1]] }; },
  wander: (s, f) => { const tt = t(f - s.a), v = 0.6, p = gD(WAG.x - 7.0 - v * tt, WAG.z - 3.0), m = gD(WAG.x - 7.6, WAG.z - 3.0);
    const q = P("clark", p, "nervous", 0.5, { side: { phase: (tt * v) / 1.4 % 1, mirror: true } });
    const cam = slide(s, f, add(m, 0.3, 1.15, -7.0), add(m, 0.1, 0.55, 0), 2.0, 46);
    return { light: "day", dof: 0, focus: head(p), cam, people: [q], rig: PARKED(), subjects: [["Clark", head(p), 0.25]] }; },
  // Eventually, he crawled under / the buckboard, into its shade,: (Clark fix 5: he was not shown at all) two pictures: A Clark
  // kneeling at the wagon's side by the back wheel, reaching in under the bed; B lying on his back in the deep shade under the
  // bed, eyes open, resting, his hat off beside him. Nothing hurt shown, nothing playful
  shade: (s, f) => { const w = WP(), [i, ss] = beat(s, f, [Wc(11, "the")]);
    if (i === 0) { const K = gD(WAG.x - 0.15, WAG.z - 0.95), reach = add(w, -0.35, 0.3, -0.45), reach2 = add(w, -0.2, 0.22, -0.6);
      const cam = slide(ss, f, add(w, -1.5, 1.2, -4.4), add(w, -0.25, 0.55, -0.8), 0.15, 44);
      return { light: "day", dof: 0, focus: head(K, 1.0), cam, rig: PARKED(), rigCrop: true, fore: foreOf(cam, FORE_DEF), people: [P("clark", K, "weary", 0, { side: { phase: 0, mirror: false, kneel: true, carry: reach, carry2: reach2 } })],
        subjects: [["Clark", head(K, 1.0), 0.25]] }; }
    // B: lying on his back in the wagon's shade along its far side, half under the bed's edge, eyes open, resting (the profile
    // card laid down, its head to screen right), seen from a little above with the wagon filling the frame behind him
    const L0 = add(w, -1.5, 0.3, 0.85), hd = add(w, 0.0, 0.42, 0.85);
    const cam = slide(ss, f, add(w, -0.55, 1.15, 3.6), add(w, -0.55, 0.3, 0.8), 0.12, 44);
    return { light: "day", dof: 0.05, focus: hd, cam, rig: PARKED(), rigCrop: true, people: [P("clark", L0, "weary", 0, { lie: 1, noCast: true })],
      subjects: [["Clark", hd, 0.2]] }; },
  died: (s, f) => { const hat = HAT();
    const cam = slide(s, f, add(hat, -0.1, 0.32, 3.3), add(hat, 0.1, 0.06, 0), 0.4, 40, 0.08);
    return { light: "dusk", dof: 0.05, focus: hat, cam, rig: PARKED(), hats: [{ p: hat, yaw: 0.4, tilt: 0.0 }], subjects: [["his hat", add(hat, 0, 0.08, 0), 0.15]] }; },
  // His body was found on June 30,: two riders on the road, stopped, looking at the wagon off the road ahead of them: close
  // behind the riders' quarter, the riders big, the wagon beyond them
  found: (s, f) => { const w = WP(), xr = -9.6, walk = false;
    const cam = slide(s, f, Ds(-13.9, 1.8, -6.0), Ds(-8.3, 1.85, 3.4), 0.1, 44);
    return { light: "day", dof: 0, cam, rig: PARKED(),
      mounts: [{ p: gD(xr, roadZ(xr) + 0.2), yaw: -0.85, who: "finder1", expr: "firm", walk, phase: (f - s.a) / 22 }, { p: gD(xr + 1.5, roadZ(xr) + 1.4), yaw: -0.85, who: "finder2", expr: "firm", walk, phase: (f - s.a) / 22 + 0.3 }],
      subjects: [["the wagon", add(w, 0, 0.8, 0), 0.8]] }; },
  // ...1915, several days later.: the two men on foot a little way from the wagon, side on, solemn, big in the frame
  finders: (s, f) => { const w = WP(), A1 = gD(WAG.x - 0.4, WAG.z - 2.6), A2 = gD(WAG.x - 1.3, WAG.z - 2.1);
    const cam = slide(s, f, add(w, -0.95, 1.45, -7.4), add(w, -0.95, 1.3, -1.8), 0.15, 44);
    return { light: "day", dof: 0.03, focus: head(A1), cam, rig: PARKED(), rigCrop: true,
      people: [P("finder1", A1, "firm", 0, { side: { phase: 0, mirror: false, stand: true } }), P("finder2", A2, "firm", 0, { side: { phase: 0, mirror: false, stand: true } })],
      subjects: [["the first man", head(A1), 0.25], ["the second man", head(A2), 0.25]] }; },
  nopark: (s, f) => { const cam = slide(s, f, Ds(-24, 7.0, 0.6), Ds(30, -3.0, 1.5), 3, 46, 0.8);
    return { light: "day", dof: 0, cam, subjects: [["the road", gD(4, roadZ(4)), 2]] }; },
  // Decades later, it became Nevada's first state park.: today, the entrance sign, a ranger at its screen-left end with his hand
  // on its corner; from the road's edge on the sign's quarter, close, so sign and ranger are big and the asphalt stays behind us
  statepark: (s, f) => { const y0 = groundY(PSIGN.x, PSIGN.z), R0 = gD(PSIGN.x + PSIGN.w / 2 + 0.5, PSIGN.z + 0.45), corner = Ds(PSIGN.x + PSIGN.w / 2 + 0.08, y0 + 1.1, PSIGN.z + 0.05);
    const cam = slide(s, f, Ds(PSIGN.x + 8.4, 1.55, PSIGN.z - 4.0), Ds(PSIGN.x + 0.2, 1.35, PSIGN.z + 0.3), 0.06, 44);
    return { light: "today", dof: 0.05, focus: head(R0), cam, people: [P("ranger", R0, "smile", 0.3, { hw: [corner], heading: PI })],
      subjects: [["the sign", Ds(PSIGN.x, y0 + PSIGN.y, PSIGN.z), 0.5], ["the ranger", head(R0), 0.25]] }; },
  // Today, the park road runs right past the spot,: today, from the road's edge, a visitor walking from the memorial toward
  // us along the shoulder, the memorial beside him (Clark fix 5: both big, no bare ground)
  roadtoday: (s, f) => { const tt = t(f - s.a), p = gD(MEM.x - 1.15, MEM.z - 0.2 - 0.42 * tt);
    const cam = slide(s, f, Ds(MEM.x - 0.2, 1.5, MEM.z - 7.6), Ds(MEM.x - 0.5, 1.25, MEM.z - 0.8), 0.15, 44);
    return { light: "today", dof: 0, cam, people: [P("visitor", p, "firm", 0, { march: (tt * 0.42) / 0.7, heading: PI })], fore: foreOf(cam, FORE_DEF),
      subjects: [["the memorial", Ds(MEM.x, groundY(MEM.x, MEM.z) + 1.2, MEM.z), 0.4], ["the visitor", head(p), 0.25]] }; },
  memorial: (s, f) => { const m = Ds(MEM.x, groundY(MEM.x, MEM.z), MEM.z), V0 = gD(MEM.x - 1.0, MEM.z - 0.9);
    const cam = slide(s, f, add(m, -0.6, 1.1, -6.0), add(m, -0.6, 0.82, 0), 0.3, 44);
    const hh = heldHat(cam, V0), hands = hatHands(cam, hh);
    return { light: "today", dof: 0.08, focus: head(V0), cam, people: [P("visitor", V0, "firm", 0.4, { hw: hands, heading: PI })], hats: [undefined, hh], grips: hands,
      subjects: [["the memorial", add(m, 0, 1.4, 0), 0.4], ["the plaque", add(m, 0, 0.8, -0.3), 0.1], ["the visitor", head(V0), 0.25]] }; },
  // The park's marker reads: / In Memory of Sergeant John J. Clark.: two pictures (Clark fix 5: one 3 s hold): A the ranger
  // beside the marker, his hand on its post, knees up; B closer on the board from its other quarter, its words readable while
  // they are spoken, the ranger's hand on the post at the frame's side
  marker: (s, f) => { const y0 = groundY(MARK.x, MARK.z), mk = Ds(MARK.x, y0 + MARK.y, MARK.z), R0 = gD(MARK.x + MARK.w / 2 + 0.38, MARK.z - 0.4), post = Ds(MARK.x + MARK.w / 2 - 0.05, y0 + 1.0, MARK.z - 0.1), [i, ss] = beat(s, f, [s.a + Math.floor((s.b - s.a) / 2)], true);
    const cam = i === 0 ? slide(ss, f, add(mk, 0.4, 0.3, -6.9), add(mk, 0.12, -0.2, 0), 0.1, 44) : slide(ss, f, add(mk, -1.4, 0.1, -5.0), add(mk, -0.12, -0.25, 0), 0.1, 42);
    return { light: "today", dof: 0.08, focus: mk, cam, people: i === 0 ? [P("ranger", R0, "firm", 0.5, { hw: [post], heading: PI })] : [],
      subjects: i === 0 ? [["the marker", add(mk, 0, 0.2, 0), 0.3], ["the ranger", head(R0), 0.25]] : [["the marker", add(mk, 0, 0.2, 0), 0.3]] }; },
  // Would you have stayed with the wagon... or gone looking: 1915, late in the day: Clark by the wagon's shafts facing us,
  // worried, big; the wagon end on behind him
  question: (s, f) => { const w = WP(), C = gD(WAG.x - 3.0, WAG.z - 1.9);
    const cam = slide(s, f, add(w, -6.9, 1.55, -2.6), add(w, -2.2, 1.2, -1.75), 0.12, 44);
    return { light: "late", dof: 0.05, focus: head(C), cam, people: [P("clark", C, "nervous", 0.3, { heading: -PI / 2 })], rig: PARKED(), rigCrop: true,
      subjects: [["Clark", head(C), 0.25], ["the wagon", add(w, -0.9, 1.1, 0), 0.6]] }; },
  // ...for water?: close on Clark from his other side, looking out over the open desert he might walk into (no wagon, no
  // memorial in the picture)
  end: (s, f) => { const C = gD(WAG.x - 3.0, WAG.z - 1.9);
    const cam = slide(s, f, add(C, -2.0, 1.45, 1.9), add(C, 0.1, 1.25, -0.1), 0.2, 44);
    return { light: "late", dof: 0.08, focus: head(C), cam, people: [P("clark", C, "nervous", -0.4, { heading: -PI / 2 })], subjects: [["Clark", head(C), 0.25]] }; },
  // the end card (Clark fix 5: nothing promotional over a grave or memorial): today, the park's entrance sign and the ranger
  // beside it, seen from higher and further than shot 23, the quiet card high in the sky above them
  card: (s, f) => { const y0 = groundY(PSIGN.x, PSIGN.z), R0 = gD(PSIGN.x + PSIGN.w / 2 + 0.75, PSIGN.z - 0.7), corner = Ds(PSIGN.x + PSIGN.w / 2 + 0.1, y0 + 1.1, PSIGN.z - 0.25);
    const cam = slide(s, f, Ds(PSIGN.x + 0.5, 2.8, PSIGN.z - 14.5), Ds(PSIGN.x - 0.15, 1.6, PSIGN.z), 0.3, 44);
    return { light: "today", dof: 0.05, focus: head(R0), cam, people: [P("ranger", R0, "smile", 0.3, { hw: [corner], heading: PI })],
      subjects: [["the sign", Ds(PSIGN.x, y0 + PSIGN.y, PSIGN.z), 0.5], ["the ranger", head(R0), 0.25]] }; },
};
/** every shot is hand-held: a slow sway on top of its move */
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, sw = 0.0032 * Math.min(d, 60) * (st.closeup ? 0.3 : 1);
  return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
/** a sideways blur on the cuts that whip (none over the death or the memorial), and inside the opening at its two new pictures */
const WHIP = new Set(["name", "setout", "desert", "heat"]);  // no whip into the end card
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
  { key: "1863", kind: "stamp", text: "1863", f0: W(4, "1863,"), f1: Wc(4, "discharged"), x: 74, y: 21.5, rot: -3, bg: DARK, fg: "#ffffff", size: 110 },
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
