// The Old Man of the Mountain: every shot's camera, cast and props, frame by frame (house moving camera: nothing is still).
// Cuts come from the narration (timeline.ts), so re-timing the voice re-times the shots. Sets are in place.ts: in the notch the
// cameras mostly sit on the -z side looking toward +z (world +x is screen LEFT), so the face, which looks toward -x, looks
// screen right. Nobody is hurt: the fall itself is never shown, only the empty cliff the morning after.
import type { Expr } from "../bridge/toon";
import { slingKnotUp } from "../bridge/toon";
import { V3, FPS, Rm, DESK, FACE, RODS, PLAZA, PROFILERS, ROAD, SURVEY, BRIDGE, BOLT_Y, LAKE, groundY } from "./place";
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
  // the end card: the visitor at Profile Plaza, right of centre; the mascot's spot on the left kept clear
  ["end", A(19)],
];
/** the captions' tidy grouping (shared/capgroup.ts) and the phrases it must never split */
export const CAP_TIDY = { size: 55, width: 690, keep: [
  "old man of the mountain", "cannon mountain", "new hampshire", "edward geddes", "niels nielsen", "david nielsen", "profile lake",
  "shave and a haircut", "state emblem", "steel profilers", "1,200 feet up", "40 feet tall"] };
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
export type Tool = { kind: "compass" | "trowel" | "wand" | "broom" | "scrub" | "sledge" | "tank" | "wrench" | "wrench2" | "drill" | "mist" | "caulk" | "jet" | "splash"; p: V3; dir: V3;
  /** which way the tool's local +z points (its roll about dir), e.g. a caulking gun's barrel side, its grip hanging opposite */
  up?: V3;
  /** stretch along dir (the jet: its length in metres) */
  len?: number };
export type St3 = {
  light: "summer" | "grey" | "morning" | "room";
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; near?: number; shadowR?: number; sun?: V3; fogNear?: number; fogFar?: number;
  /** the face: on with everything the caretakers added (default), "1916" (the tie rods only), "bare" (no rods), "gone" */
  face?: "gone" | "bare" | "1916";
  /** false: the crack across the forehead's top and its epoxy fill left out (the crew's close view down onto the top, where it
   *  read as a ruled line or a hose lying on the rock) */
  crack?: boolean;
  /** false: the rods' hardware left out (the crack, the epoxy and the moss stay) */
  rods?: boolean;
  /** the moss patches on the forehead's top (only where the caretakers spray it off); "crew": also the crew's wider patches */
  moss?: boolean | "crew";
  /** a paler, wider contact shadow under people (close views down onto bare rock, where the dark blob read as a hole) */
  softShadow?: boolean;
  /** the chamber's flags (1945 only) */
  flags?: boolean;
  /** the forehead block tipped forward (radians, about its top back edge): "the forehead was slipping" */
  slip?: number;
  /** the quarter lying on something: its middle, turned rx about x */
  coin?: { p: V3; rx?: number; ry?: number };
  /** an open right hand, palm up, its palm's middle at p, fingers toward +z before it is turned (rx about x, then ry about y),
   *  the thumb toward -x, the forearm and a shirt cuff running back toward -z (the quarter held out at its real size) */
  palm?: { p: V3; rx: number; ry?: number };
  /** the bosun's chair: the plank's two ends and the ring the ropes meet at (the cable ends on the ring) */
  chair?: { a: V3; b: V3; ring: V3 };
  /** a view from far above the valley: the plaza's pad and the bridge are left out (from 366 m up they read as white cards) */
  far?: boolean;
  /** only this profiler (index into PROFILERS) and its marker are drawn: a close view that could only cut the others by its edge */
  solo?: number;
  /** every profiler's plate this high in metres (default 1): the row of seven seen at phone size */
  bigPlates?: number;
  /** the May 2003 cloud bank across the mountainside */
  clouds?: boolean;
  people?: Person3[]; subjects?: [string, V3, number][];
  cards?: Card[];
  /** hands on a held card or tool: ink dots at these points (the holder's hands end there too), gripR their radius */
  grips?: V3[]; gripR?: number;
  /** the grips drawn as raised open hands (palm to the lens, four fingers and a thumb up) instead of ink dots: a hand up in a vote */
  /** the chamber's red carpet in front of the clerk's desk */ rug?: boolean;
  gripOpen?: boolean; /** per open hand: true puts its thumb on the screen-right side (default: screen left) */ gripFlip?: boolean[];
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
/** the level direction from c toward camera c's position (a tool's flat side turned to the camera) */
const tw0 = (c: Cam, p: V3): V3 => nrm([c.pos[0] - p[0], 0, c.pos[2] - p[2]]);

// ---------------- the notch's places ----------------
/** a point on the ground */
const gp = (x: number, z: number): V3 => [x, groundY(x, z), z];
/** face-local to world: origin at the forehead's top on the cliff's edge, the face toward -x */
const FL = (x: number, y: number, z: number): V3 => [FACE.x + x, FACE.y + y, FACE.z + z];
/** the face's middle (the eye), and a point on its near surface for the framing checks */
const FC: V3 = FL(-3.5, -6.5, 0), FACE_PT: V3 = FL(-5.2, -6.2, -3.6);
/** the ledges' top (the forehead's flat top, with its bevel) */
const TOPY = 0.17;
/** the caulking gun (world.ts tool "caulk"): its nozzle tip from the hand on its grip, along the barrel and to the barrel side */
const CAULK_TIP = 0.56, CAULK_UP = 0.08;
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
const TB = (i: number): V3 => FL(RODS.tx, 0.24, RODS.fz[i]);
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
const PLATE: V3 = add(gp(ROAD.carX, ROAD.carZ), 0, 0.64, -2.56);
const SIGN: V3 = add(gp(ROAD.signX, ROAD.signZ), 0, 2.1, -0.07);
/** the plaza: a profiler's plate (its middle) and its marker */
const PROF_H = (i: number) => 1.85 + 0.04 * (i % 3);
const PLATE_AT = (i: number): V3 => [PROFILERS[i], PLAZA.y + PROF_H(i) + 0.42, PLAZA.rowZ];
const MARK = (i: number): V3 => [PROFILERS[i], PLAZA.y + 0.02, PLAZA.rowZ - PLAZA.markD];
/** the trail crew's spot on the east shore, and David's by the lake in 2003 */
const TRAIL: V3 = gp(80, -40), DAV: V3 = gp(24, -152);

/** the surveyors' spot on their knob: on its top, 0.9 m back from where its near (camera-side, -dS) brink starts to drop */
const KNOB_EDGE = (g0: V3, dS: V3): V3 => { const y = (k: number) => groundY(g0[0] - dS[0] * k, g0[2] - dS[2] * k);
  let k = 0; while (k < 20 && y(k) - y(k + 0.5) < 0.25) k += 0.25; // k: where the ground starts to fall faster than 1 in 2
  return gp(g0[0] - dS[0] * Math.max(0, k - 0.9), g0[2] - dS[2] * Math.max(0, k - 0.9)); };
// whips inside shots, each on a caption group's start
const H2 = snap(W(0, "to")), H3 = snap(W(0, "ninety")), H4 = snap(W(0, "and"));
const Q2 = snap(Wc(1, "on"));
const SV2 = snap(Wc(2, "it"));
const L2 = snap(Wc(2, "that"));
const TL2 = snap(W(3, "1,200"));
const GD2 = snap(Wc(4, "tied"));
const HG2 = snap(Wc(7, "over"));
const EP2 = snap(Wc(7, "and"));
const PL2 = snap(Wc(10, "highway"));
const CL2 = snap(Wc(11, "clouds"));
const GN2 = snap(Wc(14, "only"));
const DV2 = snap(Wc(15, "in"));
const PZ2 = snap(Wc(17, "seven"));
const BK2 = snap(Wc(18, "with"));

/** the quarter held up by its rim (one hand: a hand dot for the fingers under it) */
const coinHeld = (c: V3) => ({ cards: [{ kind: "coin" as CardKind, p: c, spin: 0, s: 1 }], grips: [add(c, 0, -0.019, 0)], gripR: 0.011, hand: add(c, 0, -0.035, 0) });
/** a long wrench on a fitting at J, its handle running from J toward the camera's `side` (1 = screen right) and up a little;
 *  the hands on the handle either side of the worker's middle, the worker (feet point) behind the handle's middle */
const wrenchOn = (J: V3, cam: Cam, side: 1 | -1, kneel: boolean) => { const r = camRight(cam), tw = nrm([cam.pos[0] - J[0], 0, cam.pos[2] - J[2]]);
  const d: V3 = nrm([r[0] * side, 0.32, r[2] * side]), p = add(J, ...sc(d, 0.8)), h1 = add(J, ...sc(d, 0.74)), h2 = add(J, ...sc(d, 0.46)), mid = add(J, ...sc(d, 0.6));
  const G = gp(mid[0] - tw[0] * 0.38, mid[2] - tw[2] * 0.38); void kneel; // behind the handle: the hands reach forward onto it
  return { tool: { kind: "wrench" as const, p, dir: sc(d, -1) as V3 }, hw: [h1, h2], G }; };
/** a long wrench on a bolt at J (on a post at chest height), its handle running level across in front of the standing worker
 *  toward the camera's `side`; his two hands on it either side of his torso, just outside its outline (so both arms run down
 *  his sides to the handle and the hands read against the background), the worker (feet point) a little behind the handle */
const wrenchAcross = (J: V3, cam: Cam, side: 1 | -1, span = 0.29) => { const r = camRight(cam), tw = nrm([cam.pos[0] - J[0], 0, cam.pos[2] - J[2]]);
  const d: V3 = nrm([r[0] * side, 0.06, r[2] * side]), c = 0.56, p = add(J, ...sc(d, 0.8)), mid = add(J, ...sc(d, c)), h1 = add(J, ...sc(d, c + span)), h2 = add(J, ...sc(d, c - span));
  const G = gp(mid[0] - tw[0] * 0.22, mid[2] - tw[2] * 0.22);
  return { tool: { kind: "wrench" as const, p, dir: sc(d, -1) as V3 }, hw: [h1, h2], G }; };
/** the coin lying on the plaza's lakeside wall (the lake and the mountain beyond) */
const COIN_WALL: V3 = [-1.0, PLAZA.y + 0.55 + 0.0009, PLAZA.z + PLAZA.hz - 0.25];
/** the coin lying on the chamber's desk */
const COIN_DESK: V3 = Rm(0.25, DESK.y + 0.05 + 0.0009, DESK.z - 0.12);
/** the marker the visitor walks to and stands on (the row's east end) */
const SPOT_I = 6;
/** Niels hanging in his rope harness out in front of the nose (his feet point; he sits in it, the knot on his chest 0.47 m up),
 *  and the steel cable: from the hoist on the cliff top, over the forehead, down the brow and the nose, leaving the rock at the
 *  brow's tip (HUNG_LIP; he sits out in front of the eye notch, the nose 1 m under his boots), a little nearer the camera than he is, so it comes in to his chest knot from the rock side */
const NP: V3 = FL(-6.2, -4.6, -0.9), HUNG_Z = -1.3;
const HUNG_LIP: V3 = FL(-5.25, -3.15, HUNG_Z);
const HUNG_CABLE: V3[] = [FL(6.2, 0.3, HUNG_Z), FL(3.6, 0.45, HUNG_Z), FL(-1.2, 0.35, HUNG_Z), FL(-2.95, -0.2, HUNG_Z), FL(-4.3, -1.25, HUNG_Z), FL(-5.15, -2.45, HUNG_Z), HUNG_LIP];

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // This stone face was bolted to a mountain for nearly ninety years, and later glued.: the face in profile from the cliff's
  // south side, a little above it; on "to a mountain" a whip to a high view from out over the valley: the face on the top of its cliff, the cliff
  // dropping away under it to the forest; on "ninety years" to the tie rods and turnbuckles across the forehead's top, the far
  // side of the notch beyond (sharp, not blurred); on "and later glued" low along the long crack and its grey epoxy, the crack
  // running from the bottom of the frame up the forehead's top
  hook: (s, f) => {
    // (contact review 4: the low view up the slab's straight left edge read as concrete, and #3b used the same view) from the
    // cliff's south side instead, a little above the face, the face looking screen LEFT out over the notch with the rocky
    // wall dropping under it; the sun swung round to this side so the face is lit (the only mirrored view of the Short)
    if (f < H2) { const cam = move({ pos: FL(-20, 2, 48), look: FL(-4, -11, 0), fov: 34 }, { pos: FL(-19, 1.5, 45.5), look: FL(-4, -11, 0), fov: 34 }, f, s.a, H2);
      return { light: "summer", dof: 0.02, focus: FC, cam, sun: [-0.55, 0.7, 0.45], subjects: [["the face", FACE_PT, 5]] }; }
    if (f < H3) { const cam = move({ pos: FL(-24, 14, -92), look: FL(-3, -17, 0), fov: 34 }, { pos: FL(-22, 13.5, -86), look: FL(-3, -17, 0), fov: 34 }, f, H2, H3);
      return { light: "summer", dof: 0.0, focus: FC, cam, subjects: [["the face", FACE_PT, 5]] }; }
    // (contact review 3: from behind, the rods ran across bare ground off both edges: now from the near side, above the
    // forehead: its block and the brow's edge in frame, the rods running from their ends set in the forehead back to the cliff)
    if (f < H4) { const cam = move({ pos: FL(-4.5, 5.5, -13), look: FL(-0.3, -1.0, 0.2), fov: 55 }, { pos: FL(-4.3, 5.3, -12.4), look: FL(-0.3, -1.0, 0.2), fov: 55 }, f, H3, H4);
      return { light: "summer", dof: 0.0, focus: TB(1), cam, subjects: [["the tie rods", TB(1), 0.6]] }; }
    // turned right of the crack's line so the cliff top's rise behind the face stays out of frame (contact review 3: a grey block)
    const cam = move({ pos: FL(-0.75, 1.45, -5.3), look: FL(-2.25, -0.85, 2.2), fov: 40 }, { pos: FL(-0.8, 1.4, -4.95), look: FL(-2.25, -0.85, 2.2), fov: 40 }, f, H4, s.b);
    return { light: "summer", dof: 0.03, focus: FL(-0.95, 0.22, -1.2), cam, subjects: [["the epoxy", FL(-0.95, 0.24, -1.2), 0.2]] }; },
  // And in 2000, New Hampshire put it on the quarter.: the new quarter at its real size on an open palm held out by the lake,
  // the coin's face to us, the lake and the mountain soft behind (contact review 3: stood on edge on the wall it read as a giant
  // coin as tall as the pines; its bottom 45 % was bare gravel). The hand, the wrist and the green cuff fill the bottom.
  quarter: (s, f) => { const tilt = -1.25, G0 = gp(-6, -152.2), H: V3 = [G0[0], Math.max(G0[1], 0) + 1.3, G0[2] + 1.6];
    const yaw = 0.14, loc = (x0: number, y: number, z0: number): V3 => { const x = x0 * Math.cos(yaw) + z0 * Math.sin(yaw), z = -x0 * Math.sin(yaw) + z0 * Math.cos(yaw); return add(H, x, y * Math.cos(tilt) - z * Math.sin(tilt), y * Math.sin(tilt) + z * Math.cos(tilt)); };
    const c = loc(0, 0.0043, 0.016), v: V3 = nrm([0, 0.17, -0.985]), lk = add(c, 0, 0.024, 0);
    // (contact review 4: the hand filled the frame and read as a foam glove) farther back: the whole inked hand, a real quarter
    // on its palm, with the lake and the cliff round it
    const cam = move({ pos: add(c, v[0] * 0.63 + 0.012, v[1] * 0.63, v[2] * 0.63), look: lk, fov: 40 }, { pos: add(c, v[0] * 0.6 - 0.008, v[1] * 0.6, v[2] * 0.6), look: lk, fov: 40 }, f, s.a, s.b);
    // low spruce scrub on the bank either side of his arm (the bottom corners were bare dark meadow)
    const c0: Cam = { pos: add(c, v[0] * 0.63, v[1] * 0.63, v[2] * 0.63), look: lk, fov: 40, roll: 0 };
    return { light: "summer", dof: 0.3, focus: c, cam, closeup: true, near: 0.01, palm: { p: H, rx: tilt, ry: yaw }, fg: [fgAt(c0, "shrub", 4.4, -0.85, 0.3, 1.2), fgAt(c0, "shrub", 4.8, 0.9, 1.2, 1.3), fgAt(c0, "rock", 4.2, 0.55, 0.6, 0.5)], coin: { p: c, rx: tilt, ry: -PI / 2 }, subjects: [["the quarter", c, 0.012]] }; },
  // Surveyors first spotted it in 1805:: two surveyors on the top of a granite knob on the valley floor, seen from its foot
  // behind them on a long lens, both in profile facing screen right toward the cliff, one pointing up at the face, the other
  // with his compass on its staff; the cliff rises behind them with the face on its top, upper right, above their heads
  // (contact review 3: they looked at each other and off frame, with no face in their picture). On "it in 1805" a whip to
  // what they saw: the face on the cliff top on the long lens
  surveyors: (s, f) => { const g0 = gp(SURVEY.x, SURVEY.z), dS = nrm([FC[0] - g0[0], 0, FC[2] - g0[2]]), pr: V3 = [dS[2], 0, -dS[0]];
    if (f < SV2) { const M0 = KNOB_EDGE(g0, dS), S1 = gp(M0[0] - pr[0] * 0.42, M0[2] - pr[2] * 0.42), S2 = gp(M0[0] + pr[0] * 0.42 + dS[0] * 0.35, M0[2] + pr[2] * 0.42 + dS[2] * 0.35);
      const staff = gp(S2[0] - pr[0] * 0.3 - dS[0] * 0.05, S2[2] - pr[2] * 0.3 - dS[2] * 0.05), h1 = add(staff, 0, 1.08, 0), h2 = add(staff, 0, 1.24, 0);
      // the camera at the knob's foot, behind the pair and a little to their right, so the face sits right of them in frame
      const camAt = (k: number): V3 => { const x = M0[0] - dS[0] * 23.5 - pr[0] * (0.9 + 0.15 * k), z = M0[2] - dS[2] * 23.5 - pr[2] * (0.9 + 0.15 * k); return [x, groundY(x, z) + 1.2, z]; };
      const aim = (c: V3): V3 => { const mid = add(M0, 0, 1.5, 0), dF = nrm(sub(FC, c)), dM = nrm(sub(mid, c)), azF = Math.atan2(dF[0], dF[2]), azM = Math.atan2(dM[0], dM[2]);
        const az = 0.5 * (azF + azM), el = Math.asin(dF[1]) - (2.4 * PI) / 180; return add(c, Math.sin(az) * Math.cos(el) * 100, Math.sin(el) * 100, Math.cos(az) * Math.cos(el) * 100); };
      const c0 = camAt(-1), c1 = camAt(1), cam = move({ pos: c0, look: aim(c0), fov: 10.5 }, { pos: c1, look: aim(c1), fov: 10.5 }, f, s.a, SV2);
      // he points up and out toward the face: a steeper arm would hide behind his own head on the card
      const rr0 = camRight(cam), ptAt = add(S1, rr0[0] * 1.5, 1.85, rr0[2] * 1.5);
      return { light: "summer", dof: 0.0, focus: head(S1), cam, fogNear: 700, fogFar: 4200, tools: [{ kind: "compass", p: staff, dir: [0, 1, 0] }],
        people: [P("surv1", S1, "smile", 0, { side: { phase: 0, mirror: true, stand: true, point: ptAt } }), P("surv2", S2, "smile", 0, { side: { phase: 0, mirror: true, stand: true, carry: h1, carry2: h2 } })],
        subjects: [["a surveyor", head(S1), 0.25], ["the other surveyor", head(S2), 0.25], ["the face", FACE_PT, 5]] }; }
    const e = add(gp(SURVEY.x + 1, SURVEY.z + 3), 0, 1.6, 0), d = nrm(sub(FC, e)), el = Math.asin(d[1]) + (0.12 * PI) / 180, az = Math.atan2(d[0], d[2]);
    const lk = add(e, Math.sin(az) * Math.cos(el) * 100, Math.sin(el) * 100, Math.cos(az) * Math.cos(el) * 100);
    // the surveyors' own eye line from the valley floor, on a medium-long lens (contact review 3: four pictures shared one low
    // view up the slab; the other two now look from out over the notch): the face high on the top of its cliff, the wall under it
    // (contact review 3: the caption ran across the chin ledges: the face now sits whole at about 20-42 % down, a tighter lens so
    // it reads bigger, the captions on the wall well under the chin)
    const lk2 = add(lk, 0, -100 * Math.tan((1.3 * PI) / 180), 0);
    const cam = move({ pos: e, look: lk2, fov: 7.2 }, { pos: add(e, 0.4, 0, 0), look: lk2, fov: 7.0 }, f, SV2, s.b);
    return { light: "summer", dof: 0.0, focus: FC, cam, fogNear: 700, fogFar: 4200, face: "bare", subjects: [["the face", FACE_PT, 5]] }; },
  // five granite ledges on Cannon Mountain that made an old man's profile.: close round the five ledges from below their front,
  // the face high in the frame; on "that made an old man's profile" a whip to the long lens from the lake: the profile on the sky
  ledges: (s, f) => {
    if (f < L2) { const cam = orbit({ a: s.a, b: L2 }, f, FL(-3.5, -8.0, -1), 42, -34, -22, -6, -4, 42, -3.2);
      // no rods and no epoxy in 1805 (contact review 3: the rods' ends on the forehead's top read as arrows or twigs stuck in the rock)
      return { light: "summer", dof: 0.02, focus: FC, cam, face: "bare", subjects: [["the face", FACE_PT, 5]] }; }
    // from out over the notch and a little above the face (contact review 3: not the hook's low view up the slab's edge): the
    // profile against the forest far below, the face above the captions
    // (contact review 3: the CANNON MOUNTAIN pill sat on the forehead: pulled back 1.8x, the face smaller and lower, a real gap under the pill)
    const cam = move({ pos: FL(-21.8, 19.3, -80.2), look: FL(-4, -9.3, 0), fov: 48 }, { pos: FL(-20.8, 18.9, -76.6), look: FL(-4, -9.3, 0), fov: 48 }, f, L2, s.b);
    return { light: "summer", dof: 0.0, focus: FC, cam, fogNear: 900, fogFar: 5200, face: "bare", subjects: [["the face", FACE_PT, 5]] }; },
  // 40 feet tall, 1,200 feet up.: the face in profile with a hiker on the forehead's top pointing down at it (his size against
  // its 40 feet); on "1,200 feet up" a whip to the view from the forehead's top: the brow's rock in front, and far below it the
  // lake, the forest and the highway
  tall: (s, f) => {
    // (contact review 3: the chin was cut by the bottom edge and the caption ran across the face: pulled back to 70 m, the whole
    // face, brow to chin, between the stamp band and the caption, the hiker on its top)
    if (f < TL2) { const T = onTop(-1.6, -3.0), cam = move({ pos: FL(-18.4, -2.7, -75.5), look: FL(-2.6, -11, 0), fov: 34 }, { pos: FL(-17.6, -2.6, -73.2), look: FL(-2.6, -11, 0), fov: 34 }, f, s.a, TL2);
      return { light: "summer", dof: 0.0, focus: FC, cam, people: [P("hiker", T.p, "smile", 0, { y0: T.y0, extra: true, side: { phase: 0, mirror: true, stand: true, point: FL(-4.6, -2.6, -3.4) } })],
        subjects: [["the face", FACE_PT, 5]] }; }
    const tg: V3 = [LAKE.x - 75, 0, LAKE.z + 40], cam = move({ pos: FL(-2.4, 1.0, -2.8), look: tg, fov: 50 }, { pos: FL(-2.6, 0.94, -2.9), look: tg, fov: 48 }, f, TL2, s.b);
    return { light: "summer", dof: 0.0, focus: tg, cam, rods: false, far: true, subjects: [["the lake far below", tg, 30]] }; },
  // By 1916 the forehead was slipping,: the upper face in profile from a little above, the forehead block (no rods yet) tipping
  // slowly forward off the nose, the crack behind it opening
  // (contact review 3: nothing read as slipping and the 1916 stamp hid the crack's end: now from above the cliff top just behind
  // the forehead, looking along its crack toward the valley: the brow, cut from the cliff along the crack, tips out toward the
  // drop and the dark crack opens into a V between it and the cliff; the brow's top sits a clear gap under the stamp, which is
  // on the sky and far valley; scrub spruce on the cliff top fill the bottom left)
  // (contact review 4, new 10: the promontory's far end stood at the top left as a flat grey spire, like a cardboard sheet on
  // the haze: the camera is moved a little inland and turned right, so the brow and the crack stay where they were and the
  // promontory's end passes out of the frame's left edge)
  slip: (s, f) => { const k = smooth(u01(s, f)), cam = move({ pos: FL(3.0, 5.2, -15), look: FL(-3.1, 0.3, 0), fov: 44 }, { pos: FL(2.9, 5.0, -14.3), look: FL(-3.1, 0.3, 0), fov: 44 }, f, s.a, s.b);
    return { light: "summer", dof: 0.0, focus: FL(-3.4, -1.6, -3.8), face: "bare", slip: 0.07 + 0.18 * k, cam, fg: [fgAt(cam, "shrub", 6.2, -1.9, 0.3, 1.6), fgAt(cam, "shrub", 7.6, -0.8, 1.1, 1.1), fgAt(cam, "shrub", 8.4, -2.4, 2.0, 1.3), fgAt(cam, "shrub", 9.4, -1.5, 0.7, 1.2), fgAt(cam, "shrub", 7.0, -1.35, 1.6, 1.4), fgAt(cam, "shrub", 5.3, -1.15, 2.6, 1.2)], subjects: [["the forehead", FL(-3.6, 1.3, -4.2), 1.2]] }; },
  // so a quarry man named Edward Geddes tied it back to the cliff.: on the cliff top behind the forehead, the quarry
  // superintendent on one knee at the anchor hole, a steel drill in one hand, the sledge held up beside him in the other (its
  // handle clear of his head), his toolbox in front; on "tied it back" a whip to him behind the new tie rod, both hands on a
  // long wrench tightening its turnbuckle
  geddes: (s, f) => {
    // (contact review 3: the sledge's head was cut by the right edge and the faceted rock read as crumpled paper: the look is
    // turned right so he and the raised sledge sit left of the edge, and a scrub clump stands in the rock's place)
    if (f < GD2) { const cam = move({ pos: FL(1.4, 1.1, -6.0), look: FL(3.95, 0.72, -1.65), fov: 46 }, { pos: FL(1.7, 1.05, -5.7), look: FL(3.95, 0.72, -1.65), fov: 46 }, f, s.a, GD2);
      const r = camRight(cam), tw = nrm([cam.pos[0] - FACE.x - 4.2, 0, cam.pos[2] - FACE.z + 1.6]), dp = FL(4.2, 0.62, -1.6);
      const G = gp(dp[0] + r[0] * 0.3 - tw[0] * 0.15, dp[2] + r[2] * 0.3 - tw[2] * 0.15), sg = add(G, r[0] * 0.42 + tw[0] * 0.15, 0.62, r[2] * 0.42 + tw[2] * 0.15);
      const sd = nrm([r[0] * 0.35, 1, r[2] * 0.35]);
      return { light: "summer", dof: 0.03, focus: head(G), face: "bare", cam, tools: [{ kind: "drill", p: dp, dir: [0, 1, 0] }, { kind: "sledge", p: sg, dir: sd }], grips: [dp, sg], gripR: 0.024,
        fg: [{ ...fgAt(cam, "rope", 2.8, -0.1, 0.4), s: 0.72 }, fgAt(cam, "shrub", 2.15, 0.17, 0.2, 0.5)],
        people: [P("geddes", G, "firm", 0, { mode: "kneel", heading: yawTo(G, cam.pos), hw: [add(dp, 0, 0.09, 0), add(sg, 0, 0.06, 0)] })], subjects: [["Geddes", head(G, 1.05), 0.25], ["the drill", dp, 0.1]] }; }
    // (contact review 3: his arms hung at his sides with the wrench across his legs, the TIED BACK stamp sat on his cap and the
    // bottom 40 % was bare ground: now from the cliff top just inland of the anchors, looking out along the three tie rods,
    // which run from their anchors at the bottom of the frame, through their turnbuckles, out across the forehead to the brow
    // and the valley haze; he kneels at the middle rod's turnbuckle, both hands
    // together on the wrench's raised handle in front of his chest, his cap a clear gap under the stamp)
    // (contact review 4, new 1: his pale-blue sleeves looped across his chest up to the raised handle and read as a rope lashed
    // round him, and the brow's edge and the crack ran behind his head at ear height: the sleeves are now his coat's colour, the
    // wrench's handle runs level across in front of him at knee height with a hand on it either side of his body, so each arm
    // comes straight down its own side; the lens is lowered to his head's height, so the cliff top's far edge, the crack and the
    // rods all lie below his head, which stands against the far side of the notch)
    const t = TB(1), P0 = FL(7.3, 1.65, -0.75), P1 = FL(7.0, 1.62, -0.65), w0 = wrenchAcross(t, full({ pos: P0, look: t }), 1, 0.3);
    // aimed between the turnbuckle and him (he sits right of it), so he is whole and left of the Like / Share column
    const lk = L3(t, w0.G, 0.62), lk2: V3 = [lk[0], FACE.y + 0.9, lk[2]];
    const cam = move({ pos: P0, look: lk2, fov: 40 }, { pos: P1, look: lk2, fov: 40 }, f, GD2, s.b);
    const w = wrenchAcross(t, cam, 1, 0.3);
    return { light: "summer", dof: 0.03, focus: t, face: "1916", cam, tools: [w.tool], grips: w.hw, gripR: 0.03,
      fg: [fgAt(cam, "shrub", 3.5, -0.45, 0.4, 0.5), fgAt(cam, "shrub", 3.05, 0.42, 1.2, 0.55), fgAt(cam, "rock", 3.15, 0.28, 0.6, 0.26)],
      people: [P("geddes", w.G, "firm", 0, { mode: "kneel", heading: yawTo(w.G, cam.pos), hw: w.hw })], subjects: [["Geddes", head(w.G, 1.05), 0.25]] }; },
  // In 1945 it became the state emblem.: in the chamber, a lawmaker holds the state's new emblem (the profile in its oval) in
  // front of his chest with both hands on its side edges, its top under his chin, the card well above the captions; the camera
  // slides across him (contact review 3: the card was held up beside his face with both hand dots right of his middle, so one
  // arm looped out of his chest and the other dot floated: now the card is centred on him and each arm runs to its own edge)
  emblem: (s, f) => { const L1 = Rm(0.3, 0, 1.0);
    const cam = slide(s, f, Rm(0.3, 1.36, -3.3), Rm(0.3, 1.1, 1.0), 0.45, 40);
    const r = camRight(cam), tx = cam.pos[0] - L1[0], tz = cam.pos[2] - L1[2], l = Math.hypot(tx, tz) || 1, cp = add(L1, (tx / l) * 0.16, 0.99, (tz / l) * 0.16), e = 0.148;
    const hw: V3[] = [add(cp, r[0] * e, -0.04, r[2] * e), add(cp, -r[0] * e, -0.04, -r[2] * e)];
    return { light: "room", flags: false, dof: 0.06, focus: cp, cam, cards: [{ kind: "emblem", p: cp, spin: 0, s: 1.2 }], grips: hw, gripR: 0.022,
      people: [P("law1", L1, "smile", 0.3, { heading: PI, hw })], subjects: [["the emblem", cp, 0.1], ["the lawmaker", head(L1), 0.25]] }; },
  // Then came Niels Nielsen, a state bridge man.: on a steel truss bridge by the lake, Niels standing on the deck beside one of
  // its posts, a long wrench's jaw on a bolt on the post and its handle level across in front of him, a hand on it either side
  // of his body; his red
  // toolbox whole on the deck at the bottom left; the trusses running away behind him (contact review 3: the wrench floated
  // across his chest with the hand dots lost inside his torso and one sleeve hanging, and the toolbox was cut by the right edge)
  // (contact review 4, round-3 fault 13: the handle sat at his chest, so both arms hung down past it to his hips and looped
  // back up, and the jaw hung in the air: the bolt is now on a bolted splice plate on the truss post (msets.ts buildBridge), at
  // his hands' height, so his arms come straight down outside his torso onto the handle, and the jaw sits on the nut; the
  // toolbox is smaller, at his feet's distance, smaller on screen than he is)
  niels: (s, f) => { const J: V3 = [BRIDGE.x, BRIDGE.y + BOLT_Y, BRIDGE.z - BRIDGE.w / 2 + 0.16];
    const cam = move({ pos: [BRIDGE.x + 4.4, BRIDGE.y + 1.45, BRIDGE.z + 0.35], look: [BRIDGE.x - 0.3, BRIDGE.y + 1.0, BRIDGE.z - 1.25], fov: 46 }, { pos: [BRIDGE.x + 4.1, BRIDGE.y + 1.43, BRIDGE.z + 0.25], look: [BRIDGE.x - 0.3, BRIDGE.y + 1.0, BRIDGE.z - 1.25], fov: 46 }, f, s.a, s.b);
    const w = wrenchAcross(J, cam, -1), N: V3 = [w.G[0], BRIDGE.y, w.G[2]];
    const tb = add(cam.pos, ...sc(nrm([cam.look[0] - cam.pos[0], 0, cam.look[2] - cam.pos[2]]), 3.6)), r = camRight(cam);
    return { light: "summer", dof: 0.04, focus: head(N), cam, tools: [w.tool], grips: w.hw, gripR: 0.03,
      fg: [{ kind: "toolbox", p: [tb[0] - r[0] * 0.45, BRIDGE.y, tb[2] - r[2] * 0.45], yaw: yawTo(tb, cam.pos) - 0.3, s: 0.75 }],
      people: [P("niels", N, "set", 0, { heading: yawTo(N, cam.pos), hw: w.hw, onBoard: true })], subjects: [["Niels", head(N), 0.25], ["the bolt", J, 0.1]] }; },
  // Every summer for decades he hung over the face on a steel cable,: the face in profile, Niels sitting in his rope harness out
  // in front of the nose, his boots dangling; the steel cable comes from the hoist on the cliff top, over the forehead and down
  // the brow and leaves the rock at the brow's tip to the knot on his chest, both his hands on it above the knot; on
  // "over the face" a whip in closer (contact review 3: the plank seat and its two ropes read as a playground swing, the ropes
  // ran down past his hat brim and the harness knot drawn above his head read as the cable hooked to his hat: no plank, no
  // ropes over him, the knot on his chest, the cable coming in from the rock side well clear of his head)
  hung: (s, f) => {
    const hang = (cam: Cam) => { const tw = nrm([cam.pos[0] - NP[0], 0, cam.pos[2] - NP[2]]), K = add(NP, tw[0] * 0.07, 0.47, tw[2] * 0.07), Lp = HUNG_LIP;
      const hw: V3[] = [L3(K, Lp, 0.62), L3(K, Lp, 0.3)];
      return { cable: [...HUNG_CABLE, K] as V3[], hw, people: [P("niels", NP, "set", 0.3, { mode: "sit", seated: true, air: true, harness: true, hw })] }; };
    if (f < HG2) { const cam = move({ pos: FL(-7.6, -4.9, -11.0), look: FL(-6.2, -4.6, 0), fov: 40 }, { pos: FL(-7.3, -4.85, -10.2), look: FL(-6.2, -4.6, 0), fov: 40 }, f, s.a, HG2), h = hang(cam);
      return { light: "summer", dof: 0.0, focus: NP, cam, cable: h.cable, hoist: HOIST, people: h.people, grips: h.hw, gripR: 0.024, subjects: [["Niels", add(NP, 0, 0.8, 0), 0.4]] }; }
    const cam = move({ pos: FL(-3.4, -3.55, -6.2), look: add(NP, 0, 0.3, 0), fov: 46 }, { pos: FL(-3.7, -3.5, -5.85), look: add(NP, 0, 0.3, 0), fov: 46 }, f, HG2, s.b), h = hang(cam);
    return { light: "summer", dof: 0.03, focus: NP, cam, cable: h.cable, hoist: HOIST, people: h.people, grips: h.hw, gripR: 0.024, subjects: [["Niels", add(NP, 0, 0.8, 0), 0.4]] }; },
  // sealed the cracks with epoxy: seen from the cliff top inland, low, looking out across the forehead toward the brow and the
  // far side of the notch (the sky and the far mountains fill the top); Niels kneels beyond the long crack, smiling, a caulking
  // gun in both hands (one on its pistol grip, one under the barrel), its nozzle on the crack at screen right, the grey epoxy bead
  // along it; the 1916 rods run out from the bottom of the frame (contact review 3: the nozzle met the crack behind the caption,
  // the top quarter was a flat grey wall, a dark blob under him read as a hole, a dash mouth, a thin stick for a gun)
  // on "and sprayed off the moss" a whip round to him at the brow's edge, a thin jet from the sprayer's wand onto a patch of moss
  epoxy: (s, f) => {
    if (f < EP2) { const T = onTop(-1.25, -0.1), tip: V3 = FL(-0.97, 0.2, -1.0), up: V3 = [0, 1, 0];
      const cam = move({ pos: FL(2.45, 1.55, -2.9), look: FL(-0.93, 0.35, -0.55), fov: 46 }, { pos: FL(2.25, 1.5, -2.75), look: FL(-0.93, 0.35, -0.55), fov: 46 }, f, s.a, EP2), r = camRight(cam);
      // the gun lies across him in the picture's plane: its barrel running down to screen right onto the crack
      const d = nrm([r[0] * 0.75, -0.55, r[2] * 0.75]), uz = nrm(sub(up, sc(d, d[1])));
      const g = sub(sub(tip, sc(d, CAULK_TIP)), sc(uz, CAULK_UP)), g2 = add(g, ...add(sc(d, 0.2), ...sc(uz, 0.03)));
      return { light: "summer", dof: 0.03, focus: tip, cam, rods: false, softShadow: true, tools: [{ kind: "caulk", p: g, dir: d, up }], grips: [g, g2], gripR: 0.024,
        fg: [fgAt(cam, "bucket", 2.3, -0.2, 0.5), fgAt(cam, "shrub", 2.1, 0.33, 0.2, 0.4)],
        people: [P("niels", T.p, "smile", 0, { mode: "kneel", y0: T.y0, heading: yawTo(T.p, cam.pos), hw: [g, g2] })], subjects: [["Niels", head(T.p, 1.05), 0.25], ["the crack", tip, 0.1]] }; }
    const T = onTop(-1.25, -0.35), w0: V3 = FL(-1.72, 0.78, -0.75), moss: V3 = FL(-0.7, 0.2, -1.6), wd = nrm(sub(moss, w0)), w1 = add(w0, ...sc(wd, 0.3)), nz = add(w0, ...sc(wd, 0.6));
    // turned toward the brow (contact review 3: the cliff top's rise behind read as a grey block at the left); the tank is out of frame;
    // the spray is a thin jet with a splash where it hits the moss (contact review 3: a translucent white cone read as a torch beam)
    const cam = move({ pos: FL(0.4, 1.6, -5.2), look: FL(-1.5, 0.4, -1.4), fov: 46 }, { pos: FL(0.2, 1.55, -4.9), look: FL(-1.5, 0.4, -1.4), fov: 46 }, f, EP2, s.b);
    return { light: "summer", dof: 0.04, focus: w0, cam, rods: false, moss: true, softShadow: true, tools: [{ kind: "wand", p: w0, dir: wd }, { kind: "jet", p: nz, dir: wd, len: Math.hypot(...sub(moss, nz)) }, { kind: "splash", p: moss, dir: [0, 1, 0] }, { kind: "tank", p: FL(-0.55, TOPY, 0.45), dir: [0, 1, 0] }], grips: [w0, w1], gripR: 0.024,
      people: [P("niels", T.p, "smile", 0, { mode: "kneel", y0: T.y0, heading: yawTo(T.p, cam.pos), hw: [w0, w1] })], subjects: [["Niels", head(T.p, 1.05), 0.25]] }; },
  // The crew called it the Old Man's shave and a haircut.: the crew at work on the forehead's top, seen from above and in front
  // of them on the cliff top: the orange-cap man pushes a push broom through the loosened moss (both hands on its handle, a
  // heap of moss ahead of its bristles), the blue-cap man kneels beyond the crack scrubbing a moss patch with a hand brush,
  // both laughing; beyond them the brow's edge and the notch far below, the far ridge across it (contact review 3: both men
  // stood idle, the broom's head read as a shovel, one hand dot floated, the tan cap read as a bald head, the low camera left
  // the crack as a ruled line behind their feet and the bottom quarter bare)
  crew: (s, f) => { const c = FL(-0.6, 0.2, -1.9), O = (k: number) => orbit(s, k, c, 4.8, 138, 131, 2.9, 2.8, 42, 0.45), cam = O(f);
    // the people and the tools are placed from the shot's middle camera, so they stay put while it swings
    const m = O(midOf(s.a, s.b)), r = camRight(m), tw = nrm([m.pos[0] - c[0], 0, m.pos[2] - c[2]]);
    const at = (dr: number, dt: number) => onTop(-0.6 + r[0] * dr + tw[0] * dt, -1.9 + r[2] * dr + tw[2] * dt);
    const C1 = at(-0.6, 0), C2 = at(0.45, -0.75);
    // the broom: its bristles on the moss ahead of him, the handle leaning back to him and across his body, a hand either side
    const H = add(C1.p, r[0] * 0.47 + tw[0] * 0.75, 0.005, r[2] * 0.47 + tw[2] * 0.75), bd = nrm([-r[0] * 0.45 - tw[0] * 0.5, 0.8, -r[2] * 0.45 - tw[2] * 0.5]);
    const g1 = add(H, ...sc(bd, 0.9)), g2 = add(g1, ...sc(bd, 0.4));
    // the hand brush on the moss at his left side (on his right it stood in the Like / Share column)
    const b2 = add(C2.p, -r[0] * 0.3 + tw[0] * 0.1, 0.1, -r[2] * 0.3 + tw[2] * 0.1);
    // (contact review 4, new 7: the red toolbox stood in five shots' foregrounds: none here, the moss they clear fills the bottom)
    return { light: "summer", dof: 0.0, focus: head(C1.p), cam, rods: false, crack: false, moss: "crew", softShadow: true,
      tools: [{ kind: "broom", p: g1, dir: bd, up: tw }, { kind: "scrub", p: b2, dir: [0, 1, 0], up: tw }], grips: [g1, g2, b2], gripR: 0.024,
      people: [P("crew1", C1.p, "beam", 0.3, { y0: C1.y0, heading: yawTo(C1.p, cam.pos), hw: [g1, g2] }), P("crew2", C2.p, "laugh", -0.4, { mode: "kneel", y0: C2.y0, heading: yawTo(C2.p, cam.pos), hw: [b2] })],
      subjects: [["a crewman", head(C1.p), 0.25], ["the other crewman", head(C2.p, 1.05), 0.25]] }; },
  // His son David took over.: on the cliff top by the tie rods' anchors, Niels (yellow hard hat) hands his long wrench to his
  // son David (white hard hat): Niels's hand on its grip end, David's on the shaft by its jaw, the two turned toward each other
  // and looking at each other, smiling; the red toolbox and a scrub clump at their feet (contact review 3: the two stood side
  // by side front-on with their arms hanging, so "took over" was not shown, and a dark wedge of the drop showed at the left edge)
  david: (s, f) => { const c0 = FL(5.6, 0, 0.0), m = orbit(s, midOf(s.a, s.b), c0, 5.1, 150, 150, 1.25, 1.25, 46, 1.15), cam = orbit(s, f, c0, 5.1, 153, 147, 1.3, 1.2, 46, 1.15), r = camRight(m);
    const at = (k: number) => gp(c0[0] + r[0] * k, c0[2] + r[2] * k), D = at(0.48), N = at(-0.76), mid = add(at(-0.14), 0, 1.02, 0);
    // the wrench level across between them, its grip end at Niels's hand and its jaw just past David's (each hand clear of its
    // own man's body, so both arms read as reaching to it)
    const p = add(mid, -r[0] * 0.41, 0, -r[2] * 0.41), hN = add(p, r[0] * 0.08, 0, r[2] * 0.08), hD = add(p, r[0] * 0.5, 0, r[2] * 0.5);
    return { light: "summer", dof: 0.03, focus: mid, cam, tools: [{ kind: "wrench2", p, dir: r, up: tw0(m, c0) }], grips: [hN, hD], gripR: 0.028,
      fg: [((t) => ({ ...t, p: add(t.p, 0, -0.07, 0) }))(fgAt(m, "toolbox", 3.4, -0.25, 0.4)), fgAt(m, "shrub", 5.7, -1.35, 0.3, 1.0), fgAt(m, "shrub", 3.5, 0.62, 0.9, 0.55), fgAt(m, "rock", 3.3, 0.3, 0.5, 0.24)].map((q) => (q.kind === "toolbox" ? { ...q, s: 0.75 } : q)),
      people: [P("david", D, "smile", -0.7, { heading: yawTo(D, m.pos), facing: -1, hw: [hD] }), P("niels", N, "smile", 0.7, { heading: yawTo(N, m.pos), facing: 1, hw: [hN] })],
      subjects: [["David", head(D), 0.25], ["Niels", head(N), 0.25], ["the wrench", mid, 0.1]] }; },
  // The face rode on license plates,: a car in its lane on the highway through the notch, seen from just behind it, close: its
  // New Hampshire plate big in the middle of the frame with the Old Man's profile between the figures, a tail lamp beside it,
  // the asphalt under the bumper (contact review 3: the profile was a tiny blob, the tail lamp a flat red block and the car
  // stood on the lawn: now the car is on the road and the camera is 1.6-1.8 m behind the plate); on "highway signs" a whip to
  // the route sign beside the road, the profile on its shield
  plates: (s, f) => {
    if (f < PL2) { const lk = add(PLATE, 0.2, 0.12, 0), cam = move({ pos: add(PLATE, 0.2, 0.12, -2.95), look: lk, fov: 46 }, { pos: add(PLATE, 0.2, 0.11, -2.8), look: lk, fov: 46 }, f, s.a, PL2);
      return { light: "summer", dof: 0.03, focus: PLATE, cam, subjects: [["the plate", PLATE, 0.05]], crop: ["the car"], wholes: [["the plate", add(PLATE, -0.16, -0.08, -0.01), add(PLATE, 0.16, 0.08, 0.01)]] }; }
    const cam = move({ pos: add(SIGN, 0.6, -0.3, -3.6), look: add(SIGN, 0, -0.35, 0), fov: 44 }, { pos: add(SIGN, 0.2, -0.35, -3.3), look: add(SIGN, 0, -0.35, 0), fov: 44 }, f, PL2, s.b);
    return { light: "summer", dof: 0.05, focus: SIGN, cam, subjects: [["the route sign", SIGN, 0.05]],
      fg: [fgAt(cam, "shrub", 3.2, 0.5, 0.3, 0.8), fgAt(cam, "shrub", 3.4, -1.1, 1.1, 1.1), fgAt(cam, "rock", 3.0, -0.45, 0.5, 0.32), fgAt(cam, "shrub", 4.2, -0.6, 2.0, 0.9), fgAt(cam, "rock", 3.1, 1.2, 1.0, 0.25),
        fgAt(cam, "shrub", 5.6, -1.5, 0.4, 0.8), fgAt(cam, "shrub", 6.4, -0.5, 1.5, 0.6), fgAt(cam, "shrub", 5.3, 0.9, 2.5, 0.7), fgAt(cam, "rock", 5.0, -0.7, 0.9, 0.35), fgAt(cam, "shrub", 7.2, -1.9, 0.8, 1.0), fgAt(cam, "rock", 6.2, 0.7, 2.0, 0.3)],
      wholes: [["the route sign", add(SIGN, -0.39, -0.39, -0.02), add(SIGN, 0.39, 0.39, 0.02)]] }; },
  // and then the quarter.: the quarter from straight above, lying on a warm wooden desk, the desk's grain all round it
  quarter2: (s, f) => { const c: V3 = [COIN_WALL[0] - 6.5, COIN_WALL[1], COIN_WALL[2]];
    const cam = move({ pos: add(c, 0.035, 0.055, -0.095), look: add(c, -0.004, -0.016, 0.02), fov: 40 }, { pos: add(c, 0.028, 0.051, -0.087), look: add(c, -0.004, -0.016, 0.02), fov: 40 }, f, s.a, s.b);
    return { light: "summer", dof: 0.35, focus: c, cam, closeup: true, near: 0.01, coin: { p: c, ry: PI + 1.2 }, subjects: [["the quarter", add(c, 0, 0.002, 0), 0.005]] }; },
  // Less than three years later, in May 2003, clouds hid the cliff for two days.: a grey day, the face on the long lens with
  // cloud thickening round it; on "clouds hid" a whip back to the lake shore, the mountain's foot in the forest and its cliff
  // lost in the cloud above
  clouds: (s, f) => { const k = smooth(u01({ a: s.a, b: CL2 }, f));
    if (f < CL2) { const cam = move(prof(900, 3, 5.5, FL(-5, -7, 0)), prof(900, 1.5, 5.5, FL(-5, -7, 0)), f, s.a, CL2);
      return { light: "grey", dof: 0.0, focus: FC, cam, fogNear: 300 - 120 * k, fogFar: 1500 - 300 * k, subjects: [["the face", FACE_PT, 5]] }; }
    const c0 = add(gp(30, -160), 0, 6.5, 0), cam = move({ pos: c0, look: [-120, 36, 40], fov: 46 }, { pos: add(c0, 1.5, 0.3, 4), look: [-120, 36, 44], fov: 46 }, f, CL2, s.b);
    return { light: "grey", dof: 0.0, focus: FC, cam, clouds: true, fogNear: 120, fogFar: 1350, fg: [fgAt(cam, "rock", 3.2, 0.9, 0.3, 1.6), fgAt(cam, "shrub", 2.6, -1.2, 0, 1.1)] }; },
  // On Saturday morning, a park trail crew looked up.: two of the park's trail crew on the shore path, a ranger in a campaign hat
  // and a crewman in an orange hard hat (contact review 3: seen from behind with their heads level, and the trail sign in the
  // Like/Share column): from low in front of them, turned three-quarters up toward the cliff that rises above them, shocked,
  // the ranger pointing up at its edge; the trail sign whole at the screen-left end of the path, low scrub in front
  // (the cards face the lens: drawn front-on, turned and tipped back toward the cliff)
  trail: (s, f) => { const t0 = gp(TRAIL[0], TRAIL[2]), dS = nrm([FC[0] - t0[0], 0, FC[2] - t0[2]]), pr: V3 = [dS[2], 0, -dS[0]];
    // the camera low in front of them, panned left of the line to the face, so Cannon's cliff fills the sky over them
    const p0 = add(t0, -dS[0] * 4.2, 0.5, -dS[2] * 4.2), lk = add(t0, dS[0] * 30 + pr[0] * 6, 6.4, dS[2] * 30 + pr[2] * 6), cam = slide(s, f, p0, lk, -0.14, 54);
    const c0: Cam = { pos: p0, look: lk, fov: 54, roll: 0 }, r = camRight(c0), fw = nrm([lk[0] - p0[0], 0, lk[2] - p0[2]]);
    const at = (d: number, x: number) => gp(p0[0] + fw[0] * d + r[0] * x, p0[2] + fw[2] * d + r[2] * x);
    const T1 = at(4.5, 0.32), T2 = at(4.2, -0.42), sg = at(6.4, -1.0);
    const up = add(T1, r[0] * 0.45 - fw[0] * 0.1, 1.9, r[2] * 0.45 - fw[2] * 0.1);
    return { light: "morning", dof: 0.0, focus: head(T1), cam, face: "gone",
      fg: [{ kind: "trailsign", p: sg, yaw: yawTo(sg, cam.pos) + PI + 0.75 }, fgAt(cam, "shrub", 1.75, -0.3, 0, 0.34), fgAt(cam, "shrub", 1.7, 0.12, 1.3, 0.3)],
      people: [P("trail1", T1, "shock", 1, { facing: 1, headTilt: -12, hw: [up] }), P("trail2", T2, "shock", 1, { facing: 1, headTilt: -10 })],
      subjects: [["a ranger", head(T1), 0.25], ["the other ranger", head(T2), 0.25]] }; },
  // The face was gone.: the face's old place from the hook's angle, nothing on it: the broken stump of paler rock, the rods
  // hanging off the edge; on "Only the cables" a whip in close to the stump, the rods and cables hanging over it, the old grey
  // epoxy still in its joints
  gone: (s, f) => {
    // (contact review 3: not the hook's low view up the slab; round 4: from high over the notch the stump still read as the
    // face partly there) from out in front of the cliff and to its south, a little under its top: the empty promontory edge
    // against the sky at the right, and where the face hung, a raw pale scar on the wall with the rods hanging down it
    if (f < GN2) { const cam = move({ pos: FL(-31, -6, -56), look: FL(0, -10, 0), fov: 34 }, { pos: FL(-28.5, -5.6, -53), look: FL(0, -10, 0), fov: 34 }, f, s.a, GN2);
      return { light: "summer", dof: 0.0, focus: FC, face: "gone", cam, subjects: [["the empty cliff", FL(0.6, -3, -3.2), 6]] }; }
    const cam = move({ pos: FL(-13.5, -1.4, -8.5), look: FL(-1.6, -3.4, 0.2), fov: 40 }, { pos: FL(-12.8, -1.45, -8.0), look: FL(-1.6, -3.4, 0.2), fov: 40 }, f, GN2, s.b);
    return { light: "morning", dof: 0.02, focus: FL(-1.6, -3.0, -1.5), face: "gone", cam, subjects: [["the hanging rods", FL(-2.3, -2.2, -1.4), 0.6]] }; },
  // David Nielsen said: "The oldest person in my family just died.": David (the same brown jacket and white hard hat) by the
  // lake that morning, the empty cliff behind; on "in my family" a whip in close on his face, the face high in the frame
  david2: (s, f) => {
    if (f < DV2) { const cam = slide({ a: s.a, b: DV2 }, f, add(DAV, -0.25, 1.5, -2.3), add(DAV, -0.05, 1.2, 0), 0.22, 42);
      return { light: "morning", dof: 0.05, focus: head(DAV), face: "gone", cam, closeup: true, people: [P("david03", DAV, "sad", 0.2, { heading: PI })], subjects: [["David", head(DAV), 0.25]],
        fg: [fgAt(cam, "shrub", 3.1, -0.62, 0, 0.42), fgAt(cam, "shrub", 3.3, 0.66, 0.8, 0.4)] }; }
    // (contact review 3, fault 21: the second picture was the same front-on view, only closer) from low and off to his other
    // side, David turned three-quarters toward the cliff, looking up at it, the empty cliff where the face was behind him
    // (the face's cliff is about 20 degrees up, straight down the camera's line, so it rises just right of his head)
    const cam = move({ pos: add(DAV, -0.45, 0.75, -2.6), look: add(DAV, 0.25, 3.06, 7.4), fov: 50 }, { pos: add(DAV, -0.42, 0.76, -2.45), look: add(DAV, 0.28, 3.07, 7.55), fov: 50 }, f, DV2, s.b);
    return { light: "morning", dof: 0.0, focus: head(DAV), face: "gone", cam, closeup: true, people: [P("david03", DAV, "sad", 1, { facing: 1, headTilt: -8 })], subjects: [["David", head(DAV), 0.25]],
      fg: [fgAt(cam, "shrub", 4.1, 0.85, 0.4, 0.5), fgAt(cam, "rock", 3.9, -0.62, 0.3, 0.4)] }; },
  // The state chose not to rebuild him on the cliff.: three of the state's people standing together in the chamber, two raising
  // a hand straight up in the vote, for the whole line. (Round-4 g14, contact review 3 fault 23: the second picture, a high
  // view down on the empty cliff top, read as a crumpled paper bag on a murky grey wall; it is cut. The empty cliff is seen
  // just before, in gone a/b and David's second picture, and just after, behind the plaza and in the line-up.)
  rebuild: (s, f) => {
      // (contact review 3, R2-25: the raised arms rose from the gaps between the bodies and ended in balls, and the screen-right
      // head ran into the Like column) the three stand closer together and the camera is farther back, so all three heads sit
      // between 16 % and 80 % across; each outer official raises his OUTER arm straight up from his own shoulder, ending in an
      // open hand (palm to the lens, thumb toward his head), so whose hand is whose is plain; the state seal over their heads
      const cam = slide({ a: s.a, b: s.b }, f, Rm(0, 1.5, -2.55), Rm(0, 1.22, 2.6), 0.12, 46);
      const O1 = Rm(-0.41, 0, 2.2), O2 = Rm(0.06, 0, 2.35), O3 = Rm(0.53, 0, 2.2), r = camRight(cam);
      const up1: V3 = add(O1, r[0] * 0.3, 1.9, r[2] * 0.3), up3: V3 = add(O3, -r[0] * 0.3, 1.9, -r[2] * 0.3);
      return { light: "room", dof: 0.03, focus: head(O2), cam, grips: [up1, up3], gripR: 0.05, gripOpen: true, rug: true, gripFlip: [false, true],
        people: [P("off1", O1, "firm", -0.2, { heading: PI, hw: [up1] }), P("off2", O2, "firm", 0, { heading: PI }), P("off3", O3, "firm", 0.2, { heading: PI, hw: [up3] })],
        subjects: [["the officials", head(O2), 0.25]] }; },
  // Instead, by Profile Lake, seven steel profilers stand.: Profile Plaza on the lake's shore: a visitor walks along the row toward
  // its last marker (bronze footprints on the paving), the lake and the mountain beyond; on "seven steel profilers" a whip to
  // the whole row of seven from above one end, every one whole and apart
  plaza: (s, f) => {
    if (f < PZ2) { const u = u01({ a: s.a, b: PZ2 }, f), vx = 1.9 - 2.0 * u, V = gp(vx, PLAZA.rowZ - 3.8), cx = vx - 0.6;
      const cam: Cam = { pos: [cx, PLAZA.y + 1.75, PLAZA.rowZ - 9.2], look: [cx - 0.5, PLAZA.y + 0.95, PLAZA.rowZ + 10], fov: 44, roll: 0 };
      return { light: "summer", dof: 0.02, focus: head(V), face: "gone", cam, fogNear: 220, fogFar: 2200, people: [P("visitor", V, "smile", 0, { side: { phase: (f * 0.05) % 1, mirror: true, stride: 0.75 } })],
        subjects: [["the visitor", head(V), 0.25]] }; }
    // (contact review 3, fault 24: front-on, the row ran into the Like column and the profilers were small and half behind
    // pines) seven in a row cannot be big front-on in a tall frame, so the row is seen at an angle from above one end:
    // all seven whole and apart from about 3 % to 81 % across, the nearest the biggest, each against the pale lawn behind
    // the plaza (so the cut profile reads), nothing in front of them; scrub and a rock in the bottom fifth
    // (contact review 4, #21b NOT FIXED three rounds running: the plates were ~6 % of the frame high, little red flags) seven in a
    // row cannot be big in a tall frame, so the plates themselves are bigger (1.8 m high, cropped to their cut-out so they still
    // stand apart on the 1.6 m spacing) and the lens is nearer the row's west end: every plate 8-11 % high and whole, the row at
    // 5-79 % across, 32-44 % down; the paving and scrub fill the lower half
    const PB = 1.8, cam = move({ pos: [-26.0, PLAZA.y + 3.0, PLAZA.rowZ - 17.0], look: [-10.0, PLAZA.y + 0.5, PLAZA.rowZ], fov: 42 }, { pos: [-25.2, PLAZA.y + 2.8, PLAZA.rowZ - 16.2], look: [-10.0, PLAZA.y + 0.5, PLAZA.rowZ], fov: 43 }, f, PZ2, s.b);
    return { light: "summer", dof: 0.0, focus: PLATE_AT(3), face: "gone", cam, fogNear: 220, fogFar: 2200, bigPlates: PB, fg: [fgAt(cam, "shrub", 8.6, -1.4, 0, 1.2), fgAt(cam, "rock", 8.8, 1.5, 0.4, 1.0), fgAt(cam, "shrub", 10.0, 2.7, 0.8, 1.1), fgAt(cam, "shrub", 6.9, -0.5, 0.3, 1.3), fgAt(cam, "rock", 6.4, 0.7, 1.1, 0.9)],
      wholes: PROFILERS.map((x, i) => [`profiler ${i + 1}`, [x - 0.41 * PB, PLAZA.y, PLAZA.rowZ - 0.05], [x + 0.41 * PB, PLAZA.y + PROF_H(i) - 0.08 + PB, PLAZA.rowZ + 0.05]] as [string, V3, V3]) }; },
  // Stand on the right spot, line one up: over the visitor's shoulder as he stands on the marker's footprints, his profiler in
  // front of him and the empty cliff far beyond; on "with the cliff, and the Old Man is back." a whip to his eye line: the steel
  // profile sits on the cliff's edge where the face was, high in the frame
  spot: (s, f) => { const m = MARK(SPOT_I), V: V3 = [m[0], groundY(m[0], m[2]), m[2]], pl = PLATE_AT(SPOT_I);
    // (contact review 3, R1-42 / fault 26: the high over-the-shoulder view cut his head and hat by the left and bottom edges,
    // put his head in the caption band, showed no cliff and no marker, and cut a neighbour profiler and a rock at the right
    // edge) a lower view from behind him and off his left shoulder (the camera 4.2 m from him, 45 degrees round to the west,
    // 1 m above the paving): the whole man from hat to boots on the left (hat ~32 %, shoulders ~55 %), his boots on the
    // bronze footprints (~87 %), his profiler in front of him up on the right, clear of his hat brim, with Cannon's grey rock
    // behind the plate (fog pushed back so the rock reads as rock, not a grey curtain). From here the next profiler west
    // could only show as a sliver at the right edge (its plate tip or its marker's corner), so this close view draws his
    // profiler alone (St3.solo)
    if (f < BK2) { const u = smooth(u01({ a: s.a, b: BK2 }, f)), a = (-45 * PI) / 180, R = 4.35 - 0.3 * u;
      const p0: V3 = [V[0] + Math.sin(a) * R, V[1] + 1.0, V[2] - Math.cos(a) * R];
      const yw = Math.atan2(pl[0] - p0[0], pl[2] - p0[2]) + (7 * PI) / 180, el = (2 * PI) / 180;
      const cam: Cam = { pos: p0, look: add(p0, Math.sin(yw) * Math.cos(el) * 10, Math.sin(el) * 10, Math.cos(yw) * Math.cos(el) * 10), fov: 46, roll: 0 };
      return { light: "summer", dof: 0.0, focus: pl, face: "gone", cam, solo: SPOT_I, fogNear: 520, fogFar: 3400, likeOk: ["the profiler"], people: [P("visitor", V, "smile", 0, { heading: ((h0) => { const dx = V[0] - p0[0], dz = V[2] - p0[2], dd = Math.hypot(dx, dz) || 1, dot = (h: number) => (dx * Math.sin(h) + dz * Math.cos(h)) / dd; return dot(h0 + 0.9) < dot(h0 - 0.9) ? h0 + 0.9 : h0 - 0.9; })(yawTo(V, pl)) })],
        subjects: [["the visitor", head(V), 0.25], ["the profiler", pl, 0.2]],
        wholes: [["the profiler", [m[0] - 0.5, PLAZA.y, PLAZA.rowZ - 0.05], [m[0] + 0.5, PLAZA.y + PROF_H(SPOT_I) + 0.92, PLAZA.rowZ + 0.05]]] }; }
    const d = nrm(sub(FL(-0.5, -7.0, 0), pl)), k = smooth(u01({ a: BK2, b: s.b }, f)), a = (3.0 * PI) / 180, t = 4.5;
    const pos = add(pl, ...sc(d, -t - 0.4 * (1 - k))), dd: V3 = nrm([d[0], d[1] - Math.tan(a) * Math.hypot(d[0], d[2]), d[2]]);
    const cam: Cam = { pos, look: add(pos, ...sc(dd, 40)), fov: 40, roll: 0 };
    return { light: "summer", dof: 0.0, focus: FC, face: "gone", cam, subjects: [["the steel profile", pl, 0.1]] }; },
  // Would you have kept gluing him on?: the visitor on the plaza, right of centre and well back, the lake and the mountain
  // behind; the mascot's spot on the left kept clear for the end card (he walks in there and smacks the button)
  // (contact review 3, fault 27: at 6.2 m and 1.25 m off the axis he stood at 82-99 % across, his brim on the right edge
  // in the Like/Share column) now 5.5 m out and 0.28 m right of the axis: his hat brim ends left of 84 %, his face below
  // the card and above the 61 % caption line; a granite boulder, a shrub and a small rock at the plaza's edge fill the bottom fifth
  end: (s, f) => { const V = gp(-0.38, PLAZA.rowZ - 1.9);
    const cam = move({ pos: [-0.1, PLAZA.y + 1.55, PLAZA.rowZ - 7.4], look: [-0.1, PLAZA.y + 1.55, PLAZA.rowZ + 10] }, { pos: [-0.1, PLAZA.y + 1.55, PLAZA.rowZ - 7.15], look: [-0.1, PLAZA.y + 1.55, PLAZA.rowZ + 10] }, f, s.a, s.b);
    const c0: Cam = { pos: [-0.1, PLAZA.y + 1.55, PLAZA.rowZ - 7.4], look: [-0.1, PLAZA.y + 1.55, PLAZA.rowZ + 10], fov: 48, roll: 0 };
    return { light: "summer", dof: 0.03, focus: head(V), face: "gone", cam: { ...cam, fov: 48 }, fogNear: 220, fogFar: 2200, people: [P("visitor", V, "smile", 0.3, { heading: yawTo(V, cam.pos) })],
      fg: [fgAt(c0, "rock", 4.3, -0.35, 0.5, 0.75), fgAt(c0, "shrub", 4.8, -0.95, 0, 1.0), fgAt(c0, "rock", 4.4, 0.55, 1.9, 0.45)],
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
export const innerCuts = (g: string): number[] => ({ hook: [H2, H3, H4], surveyors: [SV2], ledges: [L2], tall: [TL2], geddes: [GD2], hung: [HG2], epoxy: [EP2], plates: [PL2], clouds: [CL2], gone: [GN2], david2: [DV2], plaza: [PZ2], spot: [BK2] } as Record<string, number[]>)[g] ?? [];
export const whipAt = (s: ShotDef, f: number) => { const inner = innerCuts(s.g);
  return Math.max(WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0, ...inner.map((w) => Math.max(0, 1 - Math.abs(f - (w + 1)) / 3)), 0); };

// ---------------- name tags and stamps (Shorts: nothing important above y = 19.6 %) ----------------
export type Item = { strike?: boolean; noPop?: boolean; tail?: boolean; /** the tail's length (px), so its tip reaches the head */ tailPx?: number; x?: number; key: string; kind: "stamp" | "pill" | "call"; text: string; sub?: string; f0: number; f1: number; y: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const S = (g: string) => SHOTS.find((x) => x.g === g)!.a;
const DARK = "#2f2a3a", RED = "#c0402a", GREEN = "#2e6a44";
/** the pill's second line size */
export const SUB = 50;
/** a label never repeats the caption on screen with it (contact review 2: "a stamp that repeats the caption's words is not
 *  made"): it is kept to the longest stretch of its frames during which no caption group showing one of its words is up */
const tok = (t: string) => t.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((w) => w.length > 1);
const offCaption = (i: Item): Item => { const mine = new Set(tok(i.text));
  const bad = GROUPS.map((g, k) => [GROUP_STARTS[k], GROUP_STARTS[k + 1] ?? TOTAL, g] as const).filter(([a, b, g]) => b > i.f0 && a < i.f1 && g.ws.some((w) => tok(w.w).some((t) => mine.has(t))));
  let best: [number, number] = [i.f0, i.f0], cur = i.f0;
  for (const [a, b] of [...bad, [i.f1, i.f1] as const].sort((x, y) => x[0] - y[0])) { if (Math.min(a, i.f1) - cur > best[1] - best[0]) best = [cur, Math.min(a, i.f1)]; cur = Math.max(cur, b); }
  return { ...i, f0: best[0], f1: best[1] }; };
export const ITEMS = (): Item[] => ([
  { key: "2000", kind: "stamp", text: "2000", f0: S("quarter"), f1: B("quarter"), y: 21.5, rot: -3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "1805", kind: "stamp", text: "1805", f0: S("surveyors"), f1: B("surveyors"), x: 26, y: 21.5, rot: -3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "cannon", kind: "pill", text: "CANNON MOUNTAIN", sub: "Franconia Notch, N.H.", f0: snap(Wc(2, "on")), f1: B("ledges"), y: 21, size: 72 },
  { key: "40ft", kind: "call", text: "40 FT", f0: S("tall"), f1: snap(W(3, "1,200")), x: 72, y: 40, size: 130 },
  { key: "1916", kind: "stamp", text: "1916", f0: S("slip"), f1: B("slip"), y: 21.5, rot: 3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "geddes", kind: "pill", text: "EDWARD GEDDES", sub: "Quarry Superintendent", f0: S("geddes"), f1: GD2, y: 21, size: 72 },
  { key: "tied", kind: "stamp", text: "TIED BACK", f0: GD2, f1: B("geddes"), y: 15.5, rot: -3, bg: RED, fg: "#ffffff", size: 130 },
  { key: "1945", kind: "stamp", text: "1945", f0: S("emblem"), f1: snap(Wc(5, "the")), y: 21.5, rot: -3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "emblem", kind: "pill", text: "STATE EMBLEM", f0: snap(Wc(5, "the")), f1: B("emblem"), y: 21, size: 74 },
  { key: "niels", kind: "pill", text: "NIELS NIELSEN", sub: "Caretaker", f0: snap(W(6, "niels")), f1: B("niels"), y: 21, size: 72 },
  { key: "david", kind: "pill", text: "DAVID NIELSEN", sub: "Caretaker", f0: snap(W(9, "david")), f1: B("david"), x: 64, y: 21, size: 66, tail: true, tailPx: 60 },
  { key: "may3", kind: "stamp", text: "MAY 3, 2003", f0: S("trail"), f1: B("trail"), y: 21.5, rot: -3, bg: DARK, fg: "#ffffff", size: 120 },
  { key: "lake", kind: "pill", text: "PROFILE LAKE", f0: snap(Wc(17, "by")), f1: PZ2, y: 21, size: 74 },
] as Item[]).map(offCaption).filter((i) => i.f1 - i.f0 >= 18)
  .map((i) => ({ ...i, f0: Math.max(i.f0, shotAt(i.f1 - 1).a) })).map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }))
  .map((i) => { const n = i.text.length, fit = i.kind === "stamp" ? Math.min(i.size ?? 160, 700 / (n * 0.75)) : i.kind === "pill" ? Math.min(i.size ?? 66, 840 / (n * 0.68)) : Math.min(i.size ?? 130, 960 / (n * 0.7));
    const halfPx = i.kind === "stamp" ? (fit + 80) / 2 + 24 : i.kind === "pill" ? (fit * 1.05 + (i.sub ? SUB * 1.1 : 0) + 60) / 2 : fit / 2;
    return { ...i, y: Math.max(i.y, 19.6 + (halfPx / 1920) * 100) }; });
/** caption words that something on screen already says are left out of the captions (none here: every label adds to the
 *  line under it rather than repeating it) */
export const CAPTION_MUTE: [number, number][] = [];
