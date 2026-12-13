// The Old Man of the Mountain: every shot's camera, cast and props, frame by frame (house moving camera: nothing is still).
// Cuts come from the narration (timeline.ts), so re-timing the voice re-times the shots. Sets are in place.ts: in the notch the
// cameras mostly sit on the -z side looking toward +z (world +x is screen LEFT), so the face, which looks toward -x, looks
// screen right. Nobody is hurt: the fall itself is never shown, only the empty cliff the morning after.
import type { Expr } from "../bridge/toon";
import { slingKnotUp } from "../bridge/toon";
import { V3, FPS, Rm, DESK, FACE, RODS, PLAZA, PROFILERS, ROAD, SURVEY, groundY } from "./place";
import { SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { groupWords } from "../shared/capgroup";
import { SHAKE } from "../shared/shake";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
const A = (seg: number) => (seg === 0 ? 0 : Math.ceil(SEG_TIMES[seg][0] * FPS));
const W = (seg: number, w: string) => wordAt(seg, w);
const norm = (s: string) => s.toLowerCase().replace(/[^\w]/g, "");
/** the exact frame of the n-th (1-based) match of w in a segment */
const Wc = (seg: number, w: string, n = 1) => { const ws = words().filter((x) => x.seg === seg && norm(x.w) === norm(w)); const hit = ws[n - 1] ?? ws[ws.length - 1]; return hit ? Math.ceil(hit.s * FPS) : W(seg, w); };
const CUTS: [string, number][] = [
  // the opening: one shot whose picture changes on whips at the caption-group starts (the face; its tie rods; the mountain;
  // the epoxy in its joints)
  ["hook", 0],
  ["quarter", A(1)],
  ["surveyors", A(2)],
  ["ledges", Wc(2, "five", 2)],
  ["tall", A(3)],
  ["slip", A(4)],
  ["geddes", Wc(4, "so")],
  ["emblem", A(5)],
  ["niels", A(6)],
  ["hung", A(7)],
  ["epoxy", Wc(7, "sealed")],
  ["crew", A(8)],
  ["david", A(9)],
  ["plates", Wc(10, "on")],
  ["quarter2", Wc(10, "and")],
  ["clouds", Wc(11, "in")],
  ["trail", A(12)],
  ["gone", A(13)],
  ["david2", A(15)],
  ["rebuild", A(16)],
  ["plaza", A(17)],
  ["spot", A(18)],
  ["back", Wc(18, "with")],
  // the end card: the visitor at Profile Plaza, right of centre; the mascot's spot on the left kept clear
  ["end", A(19)],
];
/** the captions' tidy grouping (shared/capgroup.ts) and the phrases it must never split */
export const CAP_TIDY = { size: 55, width: 690, keep: [
  "old man of the mountain", "cannon mountain", "new hampshire", "edward geddes", "niels nielsen", "david nielsen", "profile lake",
  "shave and a haircut", "state emblem", "steel profilers", "the old man is back", "1,200 feet up", "40 feet tall"] };
export const GROUPS = groupWords(words(), [], FPS, CAP_TIDY);
export const GROUP_STARTS = GROUPS.map((g) => Math.ceil(g.s * FPS));
/** every cut is snapped onto the nearest caption group's start, so no caption is carried across a cut */
const snap = (f: number) => (f === 0 ? 0 : GROUP_STARTS.reduce((b, g) => (Math.abs(g - f) < Math.abs(b - f) ? g : b), GROUP_STARTS[0]));
export const SHOTS: ShotDef[] = CUTS.map(([g, a]) => [g, snap(a)] as [string, number]).map(([g, a], i, L) => ({ id: i + 1, g, a, b: i === L.length - 1 ? TOTAL : L[i + 1][1], k: "3d" as const }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type Person3 = { who: string; p: V3; expr: Expr; look?: number; headTilt?: number; facing?: -1 | 0 | 1; wave?: number; low?: boolean; extra?: boolean;
  march?: number; hw?: V3[]; s?: number; tilt?: number; mode?: "stand" | "sit" | "kneel" | "kneel2" | "sling";
  lean?: number; eyes?: number; seated?: boolean; air?: boolean; noCast?: boolean; onBoard?: boolean; y0?: number;
  /** wears the rope harness (the bosun's chair) */
  harness?: boolean;
  /** the way they face (a yaw: 0 = +z); set it for anyone a camera could get behind */
  heading?: number;
  /** in profile: walking (phase) or standing (stand); mirror = facing -x; carry = hands out to a point; point = an arm pointing */
  side?: { phase: number; mirror: boolean; stride?: number; carry?: V3; carry2?: V3; stand?: boolean; point?: V3; sit?: boolean } };
export type CardKind = "emblem" | "coin";
export type Card = { kind: CardKind; p: V3; spin: number; s: number };
export type Tool = { kind: "compass" | "trowel" | "wand" | "broom" | "sledge" | "tank"; p: V3; dir: V3 };
export type St3 = {
  light: "summer" | "grey" | "morning" | "room";
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; near?: number; shadowR?: number; sun?: V3; fogNear?: number; fogFar?: number;
  /** the face: on with everything the caretakers added (default), "1916" (the tie rods only), "bare" (no rods), "gone" */
  face?: "gone" | "bare" | "1916";
  /** the May 2003 cloud bank across the mountainside */
  clouds?: boolean;
  people?: Person3[]; subjects?: [string, V3, number][];
  cards?: Card[];
  /** hands on a held card or tool: ink dots at these points (the holder's hands end there too), gripR their radius */
  grips?: V3[]; gripR?: number;
  /** the caretaker's steel cable (points from the hoist to the harness knot) and the grip hoist it runs from */
  cable?: V3[]; hoist?: { p: V3; yaw: number };
  tools?: Tool[];
  /** things that must be whole in frame or fully out (name, min corner, max corner) */
  wholes?: [string, V3, V3][];
  /** foreground things (props.ts): a boulder, a shrub... (yaw turns it; w its size) */
  fg?: { kind: string; p: V3; yaw?: number; w?: number; s?: number }[];
  /** things allowed in the Like / Share column */
  likeOk?: string[];
  /** background things allowed to run past the frame edge */
  crop?: string[];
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
const nrm = (v: V3): V3 => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const sc = (v: V3, k: number): V3 => [v[0] * k, v[1] * k, v[2] * k];
/** a standing person's head */
const head = (p: V3, y = 1.5): V3 => add(p, 0, y, 0);
const PI = Math.PI;
/** the camera's right (horizontal) */
const camRight = (c: Cam): V3 => { const fx = c.look[0] - c.pos[0], fz = c.look[2] - c.pos[2], l = Math.hypot(fx, fz) || 1; return [-fz / l, 0, fx / l]; };
/** the yaw that faces from p toward q (0 = +z) */
const yawTo = (p: V3, q: V3) => Math.atan2(q[0] - p[0], q[2] - p[2]);
/** a lateral move: the camera slides along its own right by dx over the shot, looking at the same point (no push-in) */
const slide = (s: { a: number; b: number }, f: number, pos: V3, look: V3, dx: number, fov = 44, dy = 0): Cam => { const c0: Cam = { pos, look, fov, roll: 0 }, r = camRight(c0), u = smooth(u01(s, f)) - 0.5;
  return { pos: add(pos, r[0] * dx * u, dy * u, r[2] * dx * u), look: add(look, r[0] * dx * u * 0.6, 0, r[2] * dx * u * 0.6), fov, roll: 0 }; };
/** the camera swings round the point `c` at distance r from angle a0 to a1 (degrees; 0 = on the -z side looking +z, + = round
 *  toward +x, screen left) and from height y0 to y1 (above c), always looking at c lifted by ly */
const orbit = (s: { a: number; b: number }, f: number, c: V3, r: number, a0: number, a1: number, y0: number, y1: number, fov = 46, ly = 0): Cam => {
  const k = smooth(u01(s, f)), a = ((a0 + (a1 - a0) * k) * PI) / 180;
  return { pos: [c[0] + Math.sin(a) * r, c[1] + y0 + (y1 - y0) * k, c[2] - Math.cos(a) * r], look: add(c, 0, ly, 0), fov, roll: 0 }; };
/** a foreground thing on the ground d metres in front of camera c and `side` metres to its right (+ = screen right) */
const fgAt = (c: Cam, kind: string, d: number, side: number, yaw = 0, w?: number) => { const fx = c.look[0] - c.pos[0], fz = c.look[2] - c.pos[2], l = Math.hypot(fx, fz) || 1, r = camRight(c);
  const x = c.pos[0] + (fx / l) * d + r[0] * side, z = c.pos[2] + (fz / l) * d + r[2] * side;
  return { kind, p: [x, groundY(x, z), z] as V3, yaw: Math.atan2(fx / l, fz / l) + yaw, w }; };
const midOf = (a: number, b: number) => Math.round((a + b) / 2);

// ---------------- the notch's places ----------------
/** a point on the ground */
const gp = (x: number, z: number): V3 => [x, groundY(x, z), z];
/** face-local to world: origin at the forehead's top on the cliff's edge, the face toward -x */
const FL = (x: number, y: number, z: number): V3 => [FACE.x + x, FACE.y + y, FACE.z + z];
/** the face's middle (the eye), and a point on its near surface for the framing checks */
const FC: V3 = FL(-3.5, -6.5, 0), FACE_PT: V3 = FL(-5.2, -6.2, -3.6);
/** the ledges' top (the forehead's flat top, with its bevel) */
const TOPY = 0.17;
/** someone standing (or kneeling) on the forehead's top: y0 says how far that is above the ground model under them */
const onTop = (x: number, z: number): { p: V3; y0: number } => { const p = FL(x, TOPY, z); return { p, y0: p[1] - groundY(p[0], p[2]) }; };
/** the classic view: from Profile Plaza's markers up to the face (a unit vector from the face toward the viewer) */
const EYE0: V3 = [PROFILERS[3], PLAZA.y + 1.46, PLAZA.rowZ - PLAZA.markD];
const DIRP = nrm(sub(EYE0, FC));
/** the same, turned round the vertical by deg (+ = toward +x) */
const dirRot = (deg: number): V3 => { const a = (deg * PI) / 180, c = Math.cos(a), s = Math.sin(a); return [DIRP[0] * c + DIRP[2] * s, DIRP[1], -DIRP[0] * s + DIRP[2] * c]; };
/** a camera on the line of sight toward the face, D metres out (deg turned), looking at the face's middle */
const prof = (D: number, deg = 0, fov = 30, look: V3 = FC): Shot => ({ pos: add(look, ...sc(dirRot(deg), D)), look, fov });
/** the tie rods' turnbuckles (face-local x RODS.tx, on top) */
const TB = (i: number): V3 => FL(RODS.tx, 0.47, RODS.fz[i]);
/** the bosun's chair: the harness knot's height above the feet point of someone hanging in it */
const KNOT = (seed: number) => slingKnotUp({ jacket: "", pants: "", boots: "" }, seed) * 0.00216;
/** Niels in the bosun's chair under the brow, his harness knot at k (the cable ends there, above his head) */
const NK: V3 = FL(-5.35, -3.3, -0.8);
const slung = (who: string, seed: number, k: V3, expr: Expr = "set", look = 0): Person3 => P(who, add(k, 0, -KNOT(seed), 0), expr, look, { mode: "sling", air: true, harness: true });
/** the steel cable: from the hoist on the cliff top, across the forehead and over the brow, straight down to the knot */
const CABLE = (k: V3): V3[] => [FL(6.2, 0.3, k[2] - FACE.z), FL(3.6, 0.5, k[2] - FACE.z), FL(-1.5, 0.5, k[2] - FACE.z), FL(-3.05, -0.45, k[2] - FACE.z), FL(-4.3, -1.45, k[2] - FACE.z), FL(-5.1, -2.55, k[2] - FACE.z), FL(-5.3, -2.9, k[2] - FACE.z), k];
const HOIST = { p: gp(FACE.x + 6.6, FACE.z - 0.8), yaw: PI / 2 };
/** the boy with the new quarter (2000), on the lake's north shore */
const BOY: V3 = gp(30, -150);
/** the car on the highway's shoulder: its plate's middle, and the route sign's */
const PLATE: V3 = add(gp(ROAD.carX, ROAD.carZ), 0, 0.62, -2.38);
const SIGN: V3 = add(gp(ROAD.signX, ROAD.signZ), 0, 2.1, -0.07);
/** the plaza: a profiler's plate (its middle) and its marker */
const PROF_H = (i: number) => 1.85 + 0.04 * (i % 3);
const PLATE_AT = (i: number): V3 => [PROFILERS[i], PLAZA.y + PROF_H(i) + 0.24, PLAZA.rowZ];
const MARK = (i: number): V3 => [PROFILERS[i], PLAZA.y + 0.02, PLAZA.rowZ - PLAZA.markD];
/** the trail crew's spot on the east shore, and David's by the lake in 2003 */
const TRAIL: V3 = gp(70, -40), DAV: V3 = gp(24, -152);

// whips inside shots, each on a caption group's start
const H2 = snap(W(0, "to")), H3 = snap(W(0, "ninety")), H4 = snap(W(0, "and"));
const Q2 = snap(Wc(1, "on"));
const L2 = snap(Wc(2, "that"));
const GD2 = snap(Wc(4, "tied"));
const HG2 = snap(Wc(7, "over"));
const EP2 = snap(Wc(7, "and"));
const PL2 = snap(Wc(10, "highway"));
const CL2 = snap(Wc(11, "clouds"));
const GN2 = snap(Wc(14, "only"));
const DV2 = snap(Wc(15, "in"));
const PZ2 = snap(Wc(17, "seven"));

/** the quarter held up by its rim (one hand: an ink dot for the fingers under it) */
const coinHeld = (c: V3) => ({ cards: [{ kind: "coin" as CardKind, p: c, spin: 0, s: 1 }], grips: [add(c, 0, -0.0135, 0)], gripR: 0.0075, hand: add(c, 0, -0.03, 0) });

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // This stone face was bolted to a mountain for nearly ninety years, and later glued.: the face in profile against the sky,
  // from below on the lake's line of sight; on "to a mountain" a whip to its tie rods and turnbuckles on the forehead's top;
  // on "ninety years" to the whole face on its cliff; on "and later glued" to the pale epoxy in its joints
  hook: (s, f) => {
    if (f < H2) { const cam = move(prof(54, 0, 30), prof(49, -2, 30), f, s.a, H2);
      return { light: "summer", dof: 0.02, focus: FC, cam, subjects: [["the face", FACE_PT, 5]] }; }
    if (f < H3) { const cam = move({ pos: FL(-5.2, 3.2, -8.6), look: FL(1.2, 0.1, 0.2), fov: 44 }, { pos: FL(-4.4, 2.9, -7.8), look: FL(1.4, 0.15, 0.2), fov: 44 }, f, H2, H3);
      return { light: "summer", dof: 0.08, focus: TB(1), cam, subjects: [["the tie rods", TB(0), 0.6]] }; }
    if (f < H4) { const cam = move({ pos: FL(-17, -36, -27), look: FL(-4.5, -6.0, 0), fov: 40 }, { pos: FL(-15, -29, -25), look: FL(-4.5, -6.0, 0), fov: 40 }, f, H3, H4);
      return { light: "summer", dof: 0.02, focus: FC, cam, subjects: [["the face", FACE_PT, 5]] }; }
    const cam = move({ pos: FL(-3.6, 2.0, -4.6), look: FL(-0.9, 0.2, -0.4), fov: 42 }, { pos: FL(-3.2, 1.8, -4.1), look: FL(-0.9, 0.2, -0.4), fov: 42 }, f, H4, s.b);
    return { light: "summer", dof: 0.06, focus: FL(-0.92, 0.3, -1.2), cam, subjects: [["the epoxy", FL(-0.92, 0.32, -1.6), 0.3]] }; },
  // And in 2000, New Hampshire put it on the quarter.: a boy on the lake shore holds up the new quarter, the mountain behind
  // him; on "on the quarter" a whip in close on the coin under his chin
  quarter: (s, f) => { const c = add(BOY, -0.24, 1.08, -0.16), H = coinHeld(c);
    if (f < Q2) { const cam = slide({ a: s.a, b: Q2 }, f, add(BOY, -0.05, 0.95, -2.1), add(BOY, -0.05, 1.05, 0), 0.3, 40);
      return { light: "summer", dof: 0.04, focus: c, cam, cards: H.cards, grips: H.grips, gripR: H.gripR, fg: [fgAt(cam, "rock", 1.3, 0.55, 0.3, 0.7)],
        people: [P("boy", BOY, "beam", 0, { heading: PI, hw: [H.hand] })], subjects: [["the boy", head(BOY, 1.0), 0.2], ["the quarter", c, 0.02]] }; }
    const cam = move({ pos: add(c, 0.02, 0.012, -0.19), look: c, fov: 40 }, { pos: add(c, 0.005, 0.01, -0.165), look: c, fov: 40 }, f, Q2, s.b);
    return { light: "summer", dof: 0.6, focus: c, cam, closeup: true, near: 0.01, cards: H.cards, grips: H.grips, gripR: H.gripR,
      people: [P("boy", BOY, "beam", 0, { heading: PI, hw: [H.hand], extra: true })], subjects: [["the quarter", c, 0.005]] }; },
  // Surveyors first spotted it in 1805:: two surveyors in a clearing under the cliff, low and wide: one points up at the face
  // (in profile), the other at his compass on its staff, looking up; the face small on the skyline above them
  surveyors: (s, f) => { const c0 = add(gp(SURVEY.x, SURVEY.z - 2), 0, 0.5, 0), dir = nrm(sub(FC, c0)), az = Math.atan2(dir[0], dir[2]) - 0.1, el = 0.44;
    const fw: V3 = [Math.sin(az), 0, Math.cos(az)], rt: V3 = [-fw[2], 0, fw[0]];
    const at = (d: number, side: number) => gp(c0[0] + fw[0] * d + rt[0] * side, c0[2] + fw[2] * d + rt[2] * side);
    const S1 = at(3.6, 0.85), S2 = at(4.2, -0.75), staff = at(3.95, -0.35);
    const lk = (p: V3): V3 => add(p, Math.sin(az) * Math.cos(el) * 10, Math.sin(el) * 10, Math.cos(az) * Math.cos(el) * 10);
    const c1 = add(c0, rt[0] * 0.3, 0.05, rt[2] * 0.3), cam = move({ pos: c0, look: lk(c0), fov: 64 }, { pos: c1, look: lk(c1), fov: 64 }, f, s.a, s.b);
    const h1 = add(staff, 0, 1.02, -0.02), h2 = add(staff, 0, 1.22, -0.02);
    return { light: "summer", dof: 0.03, focus: head(S1), cam, tools: [{ kind: "compass", p: staff, dir: [0, 1, 0] }], grips: [h1, h2], gripR: 0.02,
      fg: [fgAt(cam, "shrub", 1.9, 1.3, 0.4, 0.9)],
      people: [P("surv1", S1, "set", 0, { side: { phase: 0, mirror: true, stand: true, point: FC } }), P("surv2", S2, "smile", 0.4, { heading: yawTo(S2, cam.pos), hw: [h1, h2] })],
      subjects: [["a surveyor", head(S1), 0.25], ["the other surveyor", head(S2), 0.25], ["the face", FACE_PT, 5]] }; },
  // five granite ledges on Cannon Mountain that made an old man's profile.: close round the five ledges from below their front;
  // on "that made an old man's profile" a whip to the long lens from the lake: the profile against the sky
  ledges: (s, f) => {
    if (f < L2) { const cam = orbit({ a: s.a, b: L2 }, f, FL(-3.5, -8.0, -1), 42, -34, -22, -6, -4, 42, 0);
      return { light: "summer", dof: 0.02, focus: FC, cam, subjects: [["the face", FACE_PT, 5]] }; }
    const cam = move(prof(950, 1.0, 3.2, FL(-5.2, -2.5, 0)), prof(950, -1.0, 3.2, FL(-5.2, -2.5, 0)), f, L2, s.b);
    return { light: "summer", dof: 0.0, focus: FC, cam, fogNear: 900, fogFar: 5200, subjects: [["the face", FACE_PT, 5]] }; },
  // 40 feet tall, 1,200 feet up.: from close beside the face, the camera pulls all the way back and down to the valley floor:
  // the face a speck on the top of the cliff, the lake under it
  tall: (s, f) => { const k = smooth(u01(s, f));
    const a = full(prof(55, -14, 32)), bp = add(gp(-60, -330), 0, 40, 0), d = sub(FC, bp), az = Math.atan2(d[0], d[2]), el = Math.atan2(d[1], Math.hypot(d[0], d[2])) - (12 * PI) / 180;
    const b: Cam = { pos: bp, look: add(bp, Math.sin(az) * Math.cos(el) * 100, Math.sin(el) * 100, Math.cos(az) * Math.cos(el) * 100), fov: 44, roll: 0 };
    const cam = mix(a, b, k * k * (1.4 - 0.4 * k));
    return { light: "summer", dof: 0.0, focus: FC, cam, subjects: [["the face", FACE_PT, 5]] }; },
  // By 1916 the forehead was slipping,: the forehead block close from below its front, no rods yet, the crack open at its joint
  slip: (s, f) => { const j = 0.02 * Math.sin(f * 0.9) * clamp01((f - s.a - 20) / 10);
    const cam = move({ pos: FL(-12.5, -3.4, -12.5), look: FL(-3.0, -2.2, -1.5), fov: 38 }, { pos: FL(-11.2, -3.0, -10.8), look: FL(-3.0, -2.2 + j, -1.5), fov: 38 }, f, s.a, s.b);
    return { light: "summer", dof: 0.02, focus: FL(-3.4, -1.6, -3.8), face: "bare", cam, subjects: [["the forehead", FL(-3.6, -1.4, -4.2), 1.2]] }; },
  // so a quarry man named Edward Geddes tied it back to the cliff.: on the cliff top behind the forehead, the quarry
  // superintendent by his new tie rods; on "tied it back" a whip in to him on one knee, both hands on a turnbuckle
  geddes: (s, f) => {
    if (f < GD2) { const G = gp(FACE.x + 4.1, FACE.z - 0.7), cam = orbit({ a: s.a, b: GD2 }, f, G, 4.6, 128, 114, 1.5, 1.35, 46, 1.05);
      return { light: "summer", dof: 0.05, focus: head(G), face: "1916", cam, people: [P("geddes", G, "firm", 0, { heading: yawTo(G, cam.pos) })],
        subjects: [["Geddes", head(G), 0.25], ["the tie rods", TB(1), 0.5]] }; }
    const t = TB(0), G = gp(t[0] + 0.2, t[2] - 0.75), hw: V3[] = [add(t, 0.2, 0.02, -0.05), add(t, -0.18, 0.02, -0.05)];
    const cam = move({ pos: FL(2.1, 1.35, -5.9), look: add(t, 0.1, 0.5, -0.4), fov: 44 }, { pos: FL(2.4, 1.3, -5.6), look: add(t, 0.1, 0.5, -0.4), fov: 44 }, f, GD2, s.b);
    return { light: "summer", dof: 0.08, focus: t, face: "1916", cam, grips: hw, gripR: 0.022,
      people: [P("geddes", G, "set", 0, { mode: "kneel", heading: yawTo(G, cam.pos), hw })], subjects: [["Geddes", head(G, 1.05), 0.25], ["the turnbuckle", t, 0.2]] }; },
  // In 1945 it became the state emblem.: the chamber, a lawmaker holds up the state's new emblem (the profile in its oval) at
  // his chest, a second one at the desk behind; the camera slides across them over a members' chair and desk
  emblem: (s, f) => { const L1 = Rm(0.3, 0, 1.0);
    const cs = (g: number) => slide(s, g, Rm(0.3, 1.45, -2.7), Rm(0.3, 1.78, 1.0), 0.8, 50), cam = cs(f), c0 = cs(midOf(s.a, s.b));
    const r = camRight(cam), tx = cam.pos[0] - L1[0], tz = cam.pos[2] - L1[2], l = Math.hypot(tx, tz) || 1, cp = add(L1, (tx / l) * 0.22, 0.98, (tz / l) * 0.22), e = 0.106;
    const hw: V3[] = [add(cp, -r[0] * e, -0.04, -r[2] * e), add(cp, r[0] * e, -0.04, r[2] * e)];
    return { light: "room", dof: 0.1, focus: cp, cam, cards: [{ kind: "emblem", p: cp, spin: 0, s: 1 }], grips: hw,
      fg: [fgAt(c0, "chair", 2.3, -0.75, 0.5), fgAt(c0, "desk", 2.6, 1.05, -0.3, 1.2)], crop: ["the clerk's desk"],
      people: [P("law1", L1, "smile", 0, { heading: PI, hw }), P("law2", Rm(-0.75, 0.42, DESK.z + 0.5), "smile", 0.5, { heading: PI, mode: "sit", seated: true, onBoard: true })],
      subjects: [["the emblem", cp, 0.1], ["the lawmaker", head(L1), 0.25]] }; },
  // Then came Niels Nielsen, a state bridge man.: on the cliff top by his grip hoist, the face's forehead and the drop beside him
  niels: (s, f) => { const N = gp(FACE.x + 4.3, FACE.z - 2.4), cam = orbit(s, f, N, 4.4, 118, 104, 1.45, 1.3, 46, 1.1);
    return { light: "summer", dof: 0.05, focus: head(N), cam, hoist: HOIST, people: [P("niels", N, "smile", 0, { heading: yawTo(N, cam.pos) })],
      subjects: [["Niels", head(N), 0.25], ["the hoist", add(HOIST.p, 0, 0.3, 0), 0.3]] }; },
  // Every summer for decades he hung over the face on a steel cable,: Niels in the bosun's chair under the brow, the cable
  // straight down to his harness knot from the forehead's edge; on "over the face" a whip in closer
  hung: (s, f) => { const N = slung("niels", 7031, NK, "set", 0.4), cable = CABLE(NK);
    if (f < HG2) { const cam = move({ pos: FL(-9.6, -4.4, -4.4), look: add(N.p, 0.5, 1.1, 0), fov: 44 }, { pos: FL(-9.2, -4.2, -4.0), look: add(N.p, 0.5, 1.1, 0), fov: 44 }, f, s.a, HG2);
      return { light: "summer", dof: 0.03, focus: N.p, cam, cable, hoist: HOIST, people: [N], subjects: [["Niels", add(N.p, 0, 0.9, 0), 0.4]] }; }
    const cam = orbit({ a: HG2, b: s.b }, f, add(N.p, 0, 0.8, 0), 3.4, -60, -48, 0.3, 0.1, 46, 0);
    return { light: "summer", dof: 0.05, focus: N.p, cam, cable, hoist: HOIST, people: [N], subjects: [["Niels", add(N.p, 0, 0.9, 0), 0.4]] }; },
  // sealed the cracks with epoxy: on the forehead's top, on one knee, trowelling the long crack shut; on "and sprayed off the
  // moss" a whip to him at the brow's edge with the sprayer's wand in both hands, its tank beside him
  epoxy: (s, f) => {
    if (f < EP2) { const T = onTop(-0.15, -1.1), g: V3 = FL(-0.88, 0.46, -1.35), cam = move({ pos: FL(-2.9, 1.5, -4.2), look: FL(-0.4, 0.6, -0.9), fov: 44 }, { pos: FL(-2.6, 1.45, -3.9), look: FL(-0.4, 0.6, -0.9), fov: 44 }, f, s.a, EP2);
      return { light: "summer", dof: 0.06, focus: g, cam, tools: [{ kind: "trowel", p: g, dir: nrm([-0.35, -0.25, -0.9]) }], grips: [g], gripR: 0.02,
        people: [P("niels", T.p, "set", 0, { mode: "kneel", y0: T.y0, heading: yawTo(T.p, cam.pos), hw: [g] })], subjects: [["Niels", head(T.p, 1.05), 0.25], ["the trowel", g, 0.1]] }; }
    const T = onTop(-1.2, 0.9), w0: V3 = FL(-1.75, 0.95, 0.55), wd = nrm([-1.6, -1.2, -0.2]), w1 = add(w0, ...sc(wd, 0.28));
    const cam = move({ pos: FL(-4.6, 1.3, 3.6), look: FL(-1.3, 0.75, 0.8), fov: 46 }, { pos: FL(-4.3, 1.25, 3.2), look: FL(-1.3, 0.75, 0.8), fov: 46 }, f, EP2, s.b);
    return { light: "summer", dof: 0.06, focus: w0, cam, tools: [{ kind: "wand", p: w0, dir: wd }, { kind: "tank", p: FL(-0.3, TOPY, 1.6), dir: [0, 1, 0] }], grips: [w0, w1], gripR: 0.02,
      people: [P("niels", T.p, "smile", -0.5, { mode: "kneel", y0: T.y0, heading: yawTo(T.p, cam.pos), hw: [w0, w1] })], subjects: [["Niels", head(T.p, 1.05), 0.25], ["the wand", w1, 0.1]] }; },
  // The crew called it the Old Man's shave and a haircut.: from the cliff top behind, two of the crew laughing on the forehead:
  // one sweeping its top with a broom, the other leaning on his sledge; the valley far below beyond the edge
  crew: (s, f) => { const C1 = onTop(0.4, 1.0), C2 = gp(FACE.x + 4.4, FACE.z + 2.6);
    const g1: V3 = FL(-0.15, 0.85, 0.75), bd = nrm([0.35, 1, 0.12]), g2 = add(g1, ...sc(bd, 0.32));
    const sl: V3 = add(C2, -0.32, 0.0, -0.18), sd = nrm([0.12, 1, -0.05]), s1 = add(sl, ...sc(sd, 0.78));
    const cam = orbit(s, f, FL(2.2, 0, 1.6), 5.2, 128, 116, 1.6, 1.45, 46, 1.0);
    return { light: "summer", dof: 0.04, focus: head(C1.p), cam, tools: [{ kind: "broom", p: g1, dir: bd }, { kind: "sledge", p: sl, dir: sd }], grips: [g1, g2, s1], gripR: 0.02,
      people: [P("crew1", C1.p, "beam", 0.3, { y0: C1.y0, heading: yawTo(C1.p, cam.pos), hw: [g1, g2] }), P("crew2", C2, "laugh", -0.4, { heading: yawTo(C2, cam.pos), hw: [s1] })],
      subjects: [["a crewman", head(C1.p), 0.25], ["the other crewman", head(C2), 0.25]] }; },
  // His son David took over.: at the hoist, David (white hard hat) with both hands on its handle, his father beside him with a
  // hand on his shoulder
  david: (s, f) => { const D = gp(FACE.x + 6.15, FACE.z + 0.15), N = gp(FACE.x + 4.95, FACE.z + 0.55), hp = { p: gp(FACE.x + 5.45, FACE.z - 0.45), yaw: 0 };
    const cam = orbit(s, f, FL(5.6, 0, 0.0), 5.2, 158, 146, 1.5, 1.4, 46, 1.05);
    const hd: V3 = add(hp.p, 0.5, 0.88, 0), sh: V3 = add(D, -0.2, 1.36, 0.05);
    return { light: "summer", dof: 0.05, focus: head(D), cam, hoist: hp, grips: [hd], gripR: 0.022,
      people: [P("david", D, "firm", -0.3, { heading: yawTo(D, cam.pos), hw: [hd, add(hd, 0.0, -0.06, 0.04)] }), P("niels", N, "smile", 0.6, { heading: yawTo(N, cam.pos), hw: [sh] })],
      subjects: [["David", head(D), 0.25], ["Niels", head(N), 0.25]] }; },
  // The face rode on license plates,: low behind a parked car on the highway: its New Hampshire plate with the profile; on
  // "highway signs" a whip to the route sign beside the road, the profile on its shield
  plates: (s, f) => {
    if (f < PL2) { const cam = move({ pos: add(PLATE, 0.6, 0.3, -1.85), look: add(PLATE, 0, -0.08, 0), fov: 40 }, { pos: add(PLATE, 0.35, 0.28, -1.65), look: add(PLATE, 0, -0.08, 0), fov: 40 }, f, s.a, PL2);
      return { light: "summer", dof: 0.08, focus: PLATE, cam, closeup: true, subjects: [["the plate", PLATE, 0.05]] }; }
    const cam = move({ pos: add(SIGN, 0.6, -0.3, -3.6), look: add(SIGN, 0, -0.35, 0), fov: 44 }, { pos: add(SIGN, 0.2, -0.35, -3.3), look: add(SIGN, 0, -0.35, 0), fov: 44 }, f, PL2, s.b);
    return { light: "summer", dof: 0.05, focus: SIGN, cam, subjects: [["the route sign", SIGN, 0.05]],
      wholes: [["the route sign", add(SIGN, -0.39, -0.39, -0.02), add(SIGN, 0.39, 0.39, 0.02)]] }; },
  // and then the quarter.: the boy holds the quarter up toward the cliff at arm's length, the real face behind it
  quarter2: (s, f) => { const c = add(BOY, -0.12, 1.42, -0.32), H = coinHeld(c), d = nrm(sub(FC, c)), r: V3 = [-d[2], 0, d[0]];
    const p0 = add(c, ...sc(d, -0.2)), cam = move({ pos: add(p0, ...sc(r, 0.035)), look: add(c, 0, -0.012, 0), fov: 40 }, { pos: add(p0, ...sc(r, 0.02)), look: add(c, 0, -0.012, 0), fov: 40 }, f, s.a, s.b);
    return { light: "summer", dof: 0.5, focus: c, cam, closeup: true, near: 0.01, cards: H.cards, grips: H.grips, gripR: H.gripR,
      people: [P("boy", BOY, "smile", -0.4, { heading: PI, hw: [H.hand], extra: true })], subjects: [["the quarter", c, 0.005]] }; },
  // Less than three years later, in May 2003, clouds hid the cliff for two days.: a grey day, the face on the long lens with
  // cloud drifting under it; on "clouds hid" a whip back to the valley, the mountain lost in the cloud
  clouds: (s, f) => {
    if (f < CL2) { const cam = move(prof(900, 3, 5.5, FL(-5, -7, 0)), prof(900, 1.5, 5.5, FL(-5, -7, 0)), f, s.a, CL2);
      return { light: "grey", dof: 0.0, focus: FC, cam, fogNear: 500, fogFar: 2600, subjects: [["the face", FACE_PT, 5]] }; }
    const c0 = add(gp(-22, -128), 0, 1.6, 0), cam = move({ pos: c0, look: FL(-20, -120, -60), fov: 46 }, { pos: add(c0, 1.5, 0.3, 4), look: FL(-20, -116, -60), fov: 46 }, f, CL2, s.b);
    return { light: "grey", dof: 0.0, focus: FC, cam, clouds: true, fg: [fgAt(cam, "rock", 3.2, 0.9, 0.3, 1.6), fgAt(cam, "shrub", 2.6, -1.2, 0, 1.1)] }; },
  // On Saturday morning, a park trail crew looked up.: two of the park's trail crew on the shore path in the morning light,
  // turned toward the cliff (toward us), one pointing up at it
  trail: (s, f) => { const T1 = add(TRAIL, 0.55, 0, 0), T2 = gp(TRAIL[0] - 0.5, TRAIL[2] + 0.25);
    const cam = orbit(s, f, add(TRAIL, 0, 0, 0.1), 3.6, 168, 186, 0.75, 0.9, 48, 1.3);
    const pt = add(T1, -0.15, 2.05, 0.35);
    return { light: "morning", dof: 0.04, focus: head(T1), cam, fg: [fgAt(cam, "rock", 1.9, -0.9, 0.5, 0.9)],
      people: [P("trail1", T1, "shock", 0.2, { heading: yawTo(T1, cam.pos), hw: [pt] }), P("trail2", T2, "shock", -0.3, { heading: yawTo(T2, cam.pos) })],
      subjects: [["a ranger", head(T1), 0.25], ["the other ranger", head(T2), 0.25]] }; },
  // The face was gone.: the long lens from the lake again: the same skyline, nothing on it; on "Only the cables" a whip in close
  // to the bare scar, the rods and cables hanging over its edge, the epoxy on the raw rock
  gone: (s, f) => {
    if (f < GN2) { const cam = move(prof(950, 0.6, 3.2, FL(-5.2, -2.5, 0)), prof(950, -0.6, 3.2, FL(-5.2, -2.5, 0)), f, s.a, GN2);
      return { light: "morning", dof: 0.0, focus: FC, face: "gone", cam, fogNear: 900, fogFar: 5200, subjects: [["the empty cliff", FL(0.6, -3, -3.2), 6]] }; }
    const cam = move({ pos: FL(-6.8, 0.4, -7.4), look: FL(-0.4, -2.0, -0.4), fov: 42 }, { pos: FL(-6.0, 0.6, -6.8), look: FL(-0.4, -2.0, -0.4), fov: 42 }, f, GN2, s.b);
    return { light: "morning", dof: 0.05, focus: FL(-0.6, -1.5, 0), face: "gone", cam, subjects: [["the hanging rods", FL(-0.9, -1.6, -1.4), 0.6]] }; },
  // David Nielsen said: "The oldest person in my family just died.": David by the lake that morning, the empty cliff behind;
  // on "in my family" a whip in close on his face
  david2: (s, f) => {
    if (f < DV2) { const cam = slide({ a: s.a, b: DV2 }, f, add(DAV, -0.25, 1.4, -2.2), add(DAV, -0.05, 1.42, 0), 0.4, 42);
      return { light: "morning", dof: 0.06, focus: head(DAV), face: "gone", cam, closeup: true, people: [P("david03", DAV, "weary", 0.2, { heading: PI })], subjects: [["David", head(DAV), 0.25]] }; }
    const cam = move({ pos: add(DAV, 0.3, 1.5, -2.1), look: add(DAV, 0, 1.3, 0), fov: 38 }, { pos: add(DAV, 0.2, 1.5, -1.95), look: add(DAV, 0, 1.3, 0), fov: 38 }, f, DV2, s.b);
    return { light: "morning", dof: 0.1, focus: head(DAV), face: "gone", cam, closeup: true, people: [P("david03", DAV, "weary", -0.2, { heading: PI })], subjects: [["David", head(DAV), 0.25]] }; },
  // The state chose not to rebuild him on the cliff.: high over the empty cliff top, the camera swinging round the bare scar
  rebuild: (s, f) => { const cam = orbit(s, f, FL(0.5, -3, 0), 17, -58, -36, 7, 5, 46, 0);
    return { light: "summer", dof: 0.0, focus: FL(0, -2, 0), face: "gone", cam, subjects: [["the empty cliff", FL(0.6, -3, -3.2), 3]] }; },
  // Instead, by Profile Lake, seven steel profilers stand.: Profile Plaza on the lake's shore, a visitor walking across it to
  // the profilers, the lake and the mountain beyond; on "seven steel profilers" a whip low along their row
  plaza: (s, f) => {
    if (f < PZ2) { const u = u01({ a: s.a, b: PZ2 }, f), V = gp(-2.8 - 1.6 * u, PLAZA.rowZ - 3.0), cam = slide({ a: s.a, b: PZ2 }, f, [-3.6, PLAZA.y + 2.0, PLAZA.rowZ - 9.0], [-5.2, PLAZA.y + 3.4, PLAZA.rowZ + 10], 1.0, 48);
      return { light: "summer", dof: 0.02, focus: head(V), face: "gone", cam, people: [P("visitor", V, "smile", 0, { side: { phase: (f * 0.05) % 1, mirror: true, stride: 0.75 } })],
        subjects: [["the visitor", head(V), 0.25], ["a profiler", PLATE_AT(3), 0.2]] }; }
    const cam = move({ pos: [-1.6, PLAZA.y + 2.3, PLAZA.rowZ - 5.2], look: [-14, PLAZA.y + 2.6, PLAZA.rowZ + 0.8], fov: 46 }, { pos: [-2.0, PLAZA.y + 2.3, PLAZA.rowZ - 4.9], look: [-14, PLAZA.y + 2.6, PLAZA.rowZ + 0.8], fov: 46 }, f, PZ2, s.b);
    return { light: "summer", dof: 0.02, focus: PLATE_AT(5), face: "gone", cam, subjects: [["a profiler", PLATE_AT(5), 0.2], ["the far profiler", PLATE_AT(1), 0.2]] }; },
  // Stand on the right spot,: the visitor steps onto a marker behind a profiler, looking up past it toward the cliff (toward us)
  spot: (s, f) => { const m = MARK(3), V: V3 = [m[0], groundY(m[0], m[2]), m[2]];
    const cam = orbit(s, f, add(V, 0, 0, 0), 4.4, 218, 208, 1.0, 1.15, 46, 1.25);
    return { light: "summer", dof: 0.04, focus: head(V), face: "gone", cam, people: [P("visitor", V, "beam", 0, { heading: yawTo(V, cam.pos) })],
      subjects: [["the visitor", head(V), 0.25], ["the marker", m, 0.05]] }; },
  // line one up with the cliff, and the Old Man is back.: from the marker, through the profiler: its steel profile sits on the
  // empty cliff where the face was
  back: (s, f) => { const pl = PLATE_AT(3), pb = add(pl, 0.2, -0.2, 0), d = nrm(sub(FL(0.6, 0.2, 0), pb)), k = smooth(u01(s, f));
    const pos = add(pb, ...sc(d, -3.0 - 0.4 * (1 - k))), lk = nrm(sub(pl, pos)), cam: Cam = { pos: add(pos, 0.08 * (1 - k), 0, 0), look: add(pos, ...sc(lk, 40)), fov: 26, roll: 0 };
    return { light: "summer", dof: 0.0, focus: FC, face: "gone", cam, subjects: [["the steel profile", pl, 0.1]] }; },
  // Would you have kept gluing him on?: the visitor on the plaza by the profilers, right of centre, the lake and the mountain
  // behind; the mascot's spot on the left kept clear for the end card
  end: (s, f) => { const V = gp(PROFILERS[3] - 0.35, PLAZA.rowZ - 2.2);
    const cam = move({ pos: [PROFILERS[3] + 0.2, PLAZA.y + 1.55, PLAZA.rowZ - 7.6], look: [PROFILERS[3] + 0.2, PLAZA.y + 2.0, PLAZA.rowZ + 6] }, { pos: [PROFILERS[3] + 0.2, PLAZA.y + 1.55, PLAZA.rowZ - 7.3], look: [PROFILERS[3] + 0.2, PLAZA.y + 2.0, PLAZA.rowZ + 6] }, f, s.a, s.b);
    return { light: "summer", dof: 0.03, focus: head(V), face: "gone", cam: { ...cam, fov: 48 }, people: [P("visitor", V, "smile", 0.3, { heading: yawTo(V, cam.pos) })],
      subjects: [["the visitor", head(V), 0.25]] }; },
};

/** framing trims from the local framing check (scripts/qa.mjs): dx slides the camera sideways (metres, + = to its right, so
 *  the picture moves left, out of the Like / Share column), dy moves only its aim up or down, z widens the lens */
const TRIM: Record<string, { dx?: number; dy?: number; z?: number; like?: string[] }> = {};
const trim = (st: St3, g: string): St3 => { const t = TRIM[g]; if (!t) return st; const c = st.cam, r = camRight(c), dx = t.dx ?? 0;
  const pos = add(c.pos, r[0] * dx, 0, r[2] * dx), look = add(c.look, r[0] * dx, t.dy ?? 0, r[2] * dx);
  return { ...st, cam: { ...c, pos, look, fov: c.fov * (t.z ?? 1) }, likeOk: [...(st.likeOk ?? []), ...(t.like ?? [])] }; };
/** every shot is hand-held: a slow sway on top of its move (scaled to the lens, so the long lens doesn't shake the mountain) */
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = trim(SPECS[s.g](s, f), s.g), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, sw = SHAKE.sway * 0.0032 * Math.min(d, 60) * (st.closeup ? 0.3 : 1) * Math.min(1, c.fov / 30);
  return { ...st, likeOk: [...(st.likeOk ?? []), "the clerk's desk"], focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
/** a sideways blur on the cuts that whip */
const WHIP = new Set(["quarter", "surveyors", "tall", "geddes", "hung", "clouds", "gone", "plaza"]);
/** the new pictures inside a shot (each a whip on a caption group's start) */
export const innerCuts = (g: string): number[] => ({ hook: [H2, H3, H4], quarter: [Q2], ledges: [L2], geddes: [GD2], hung: [HG2], epoxy: [EP2], plates: [PL2], clouds: [CL2], gone: [GN2], david2: [DV2], plaza: [PZ2] } as Record<string, number[]>)[g] ?? [];
export const whipAt = (s: ShotDef, f: number) => { const inner = innerCuts(s.g);
  return Math.max(WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0, ...inner.map((w) => Math.max(0, 1 - Math.abs(f - (w + 1)) / 3)), 0); };

// ---------------- name tags and stamps (Shorts: nothing important above y = 19.6 %) ----------------
export type Item = { strike?: boolean; noPop?: boolean; tail?: boolean; /** the tail's length (px), so its tip reaches the head */ tailPx?: number; x?: number; key: string; kind: "stamp" | "pill" | "call"; text: string; sub?: string; f0: number; f1: number; y: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const S = (g: string) => SHOTS.find((x) => x.g === g)!.a;
const DARK = "#2f2a3a", RED = "#c0402a", GREEN = "#2e6a44";
/** the pill's second line size */
export const SUB = 50;
export const ITEMS = (): Item[] => ([
  { key: "2000", kind: "stamp", text: "2000", f0: S("quarter"), f1: Q2, y: 21.5, rot: -3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "quarter", kind: "pill", text: "STATE QUARTER", f0: Q2, f1: B("quarter"), y: 21, size: 74 },
  { key: "1805", kind: "stamp", text: "1805", f0: S("surveyors"), f1: B("surveyors"), x: 32, y: 21.5, rot: -3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "cannon", kind: "pill", text: "CANNON MOUNTAIN", sub: "Franconia Notch, N.H.", f0: snap(Wc(2, "on")), f1: B("ledges"), y: 21, size: 72 },
  { key: "40ft", kind: "call", text: "40 FT", f0: S("tall"), f1: snap(W(3, "1,200")), x: 24, y: 40, size: 130 },
  { key: "1916", kind: "stamp", text: "1916", f0: S("slip"), f1: B("slip"), y: 21.5, rot: 3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "geddes", kind: "pill", text: "EDWARD GEDDES", sub: "Quarry Superintendent", f0: S("geddes"), f1: GD2, y: 21, size: 72 },
  { key: "tied", kind: "stamp", text: "TIED BACK", f0: GD2, f1: B("geddes"), y: 21.5, rot: -3, bg: RED, fg: "#ffffff", size: 130 },
  { key: "1945", kind: "stamp", text: "1945", f0: S("emblem"), f1: snap(Wc(5, "the")), y: 21.5, rot: -3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "emblem", kind: "pill", text: "STATE EMBLEM", f0: snap(Wc(5, "the")), f1: B("emblem"), y: 21, size: 74 },
  { key: "niels", kind: "pill", text: "NIELS NIELSEN", sub: "Caretaker", f0: snap(W(6, "niels")), f1: B("niels"), y: 21, size: 72, tail: true, tailPx: 50 },
  { key: "david", kind: "pill", text: "DAVID NIELSEN", sub: "Caretaker", f0: snap(W(9, "david")), f1: B("david"), y: 21, size: 72 },
  { key: "may3", kind: "stamp", text: "MAY 3, 2003", f0: S("trail"), f1: B("trail"), y: 21.5, rot: -3, bg: DARK, fg: "#ffffff", size: 120 },
  { key: "david2", kind: "pill", text: "DAVID NIELSEN", f0: S("david2"), f1: DV2, y: 21, size: 72 },
  { key: "lake", kind: "pill", text: "PROFILE LAKE", f0: snap(Wc(17, "by")), f1: PZ2, y: 21, size: 74 },
  { key: "seven", kind: "stamp", text: "7 STEEL PROFILERS", f0: PZ2, f1: B("plaza"), y: 21.5, rot: -3, bg: GREEN, fg: "#ffffff", size: 110 },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, f0: Math.max(i.f0, shotAt(i.f1 - 1).a) })).map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }))
  .map((i) => { const n = i.text.length, fit = i.kind === "stamp" ? Math.min(i.size ?? 160, 700 / (n * 0.75)) : i.kind === "pill" ? Math.min(i.size ?? 66, 840 / (n * 0.68)) : Math.min(i.size ?? 130, 960 / (n * 0.7));
    const halfPx = i.kind === "stamp" ? (fit + 80) / 2 + 24 : i.kind === "pill" ? (fit * 1.05 + (i.sub ? SUB * 1.1 : 0) + 60) / 2 : fit / 2;
    return { ...i, y: Math.max(i.y, 19.6 + (halfPx / 1920) * 100) }; });
/** caption words that something on screen already says are left out of the captions (none here: every label adds to the
 *  line under it rather than repeating it) */
export const CAPTION_MUTE: [number, number][] = [];
