// The Lake Mead B-29 Short: every shot's camera, cast and props, frame by frame (house moving camera: nothing is still).
// Cuts come from the narration (timeline.ts), so re-timing the voice re-times the shots. Sets are in place.ts. On the lake
// the plane flies up the arm (+z); cameras mostly look toward +z (world +x is screen LEFT then).
import { Expr } from "../bridge/toon";
import { V3, FPS, Lk, Dp, lakeY, midX, CAB, PX, PANEL_RAKE, PANEL_N, panelPt, HIT_Z, STOP_Z, SINK, RAFT1, RAFT2, SONAR, ST, WATER_NOW, bedY, WRECK_AXIS, SHORE, SET } from "./place";
import type { PlanePose, Skin } from "./b29";
import { SEG_TIMES, TOTAL, VOICE_END, wordAt, words } from "./timeline";
import { SHAKE, kickWave } from "../shared/shake";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
// every cut lands on the frame where the caption changes (Lake Mead review: a caption carried across a cut onto the next shot)
const A = (seg: number) => (seg === 0 ? 0 : Math.ceil(SEG_TIMES[seg][0] * FPS));
const W = (seg: number, w: string) => wordAt(seg, w);
const norm = (s: string) => s.toLowerCase().replace(/[^\w]/g, "");
/** the exact frame of the n-th (1-based) match of w in a segment */
const Wc = (seg: number, w: string, n = 1) => { const ws = words().filter((x) => x.seg === seg && norm(x.w) === norm(w)); const hit = ws[n - 1] ?? ws[ws.length - 1]; return hit ? Math.ceil(hit.s * FPS) : W(seg, w); };
const CUTS: [string, number][] = [
  // the first 3 s are three pictures: the wreck on the bed today, the five men safe in their rafts, the plane in the air
  ["hook", 0], ["rafts", Wc(0, "and")],
  ["fly", A(1)], ["secret", Wc(1, "flying")],
  ["drop", A(2)],
  ["pilots", A(3)], ["glass", Wc(3, "but")], ["glare", Wc(3, "and")],
  ["altim", A(4)], ["verdict", Wc(4, "the")],
  // the hit (with the skip) and the engines tearing off as it slides to a stop: two shots from very different places
  ["speed", A(5)], ["hit", Wc(5, "the")], ["engines", Wc(6, "tore")],
  ["rafts2", A(7)], ["watch", Wc(7, "life")], ["rescue", Wc(7, "they")], ["arm", Wc(7, "the", 2)],
  ["gone", A(8)],
  ["sonar", A(9)], ["found", Wc(9, "almost")],
  ["today", A(10)], ["drought", Wc(10, "drought")], ["shallow", Wc(10, "bomber")],
  // the mussels close-up starts on the caption group "water." so it runs 45 frames or more
  ["mussels", Wc(10, "water.")], ["fin", Wc(11, "its")],
  ["town", A(12)], ["thomas", Wc(12, "a")],
  ["raise", A(13)],
  // the end card's shot starts a few frames before the subscribe card does
  ["end", Wc(13, "or")],
];
/** the frames where a caption group starts (the same grouping as shared/Captions.tsx: breaks on punctuation, at most 3 words
 *  or ~16 characters, never across a segment). Every cut is snapped onto the nearest one, so no caption is ever carried
 *  across a cut onto the next picture (Lake Mead review, fault 22; the first fix cut on a word inside a group) */
export const GROUP_STARTS = (() => { const out: number[] = []; let cur: { w: string; s: number; seg: number }[] = [];
  const flush = () => { if (cur.length) out.push(Math.ceil(cur[0].s * FPS)); cur = []; };
  for (const w of words()) { const len = cur.reduce((n, x) => n + x.w.length + 1, 0) + w.w.length;
    if (cur.length && (cur.length >= 3 || len > 16 || cur[0].seg !== w.seg)) flush(); cur.push(w); if (/[.,?!:]$|\.\.\.$/.test(w.w)) flush(); }
  flush(); return out; })();
/** a shot split into pictures at caption-group starts inside it (Clark fix 5: a new setup about every 1.5 s where the 45-frame
 *  minimum does not allow a real cut). Returns the picture's index and a sub-shot spanning it */
const beat = (s: ShotDef, f: number, at: number[]): [number, ShotDef] => { const cuts = [s.a, ...at, s.b];
  let i = 0; while (i < cuts.length - 2 && f >= cuts[i + 1]) i++; return [i, { ...s, a: cuts[i], b: cuts[i + 1] }]; };
/** the caption-group start nearest a frame */
const gs = (f: number) => GROUP_STARTS.reduce((b, g) => (Math.abs(g - f) < Math.abs(b - f) ? g : b), GROUP_STARTS[0]);
const snap = (f: number) => (f === 0 ? 0 : GROUP_STARTS.reduce((b, g) => (Math.abs(g - f) < Math.abs(b - f) ? g : b), GROUP_STARTS[0]));
export const SHOTS: ShotDef[] = CUTS.map(([g, a]) => [g, snap(a)] as [string, number]).map(([g, a], i, L) => ({ id: i + 1, g, a, b: i === L.length - 1 ? TOTAL : L[i + 1][1], k: "3d" as const }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type Ride = { pose: number; mirror: boolean; tilt?: number };
export type Person3 = { who: string; p: V3; expr: Expr; look?: number; headTilt?: number; facing?: -1 | 0 | 1; wave?: number; low?: boolean; extra?: boolean;
  march?: number; hw?: V3[]; s?: number; tilt?: number; mode?: "stand" | "sit" | "kneel" | "kneel2";
  lean?: number; eyes?: number;
  /** really sitting (in a raft, in a seat): only then is mode "sit" right */
  seated?: boolean; air?: boolean; noCast?: boolean;
  /** standing or sitting on something (a raft, a boat, the cabin's floor), not on the ground */
  onBoard?: boolean;
  heading?: number;
  /** a broken arm: the left forearm in a sling of this colour (front view) */
  sling?: string;
  /** a bandaged hand (front view): the broken arm's hand wrapped where it comes out of the sling */
  bandage?: "l" | "r";
  side?: { phase: number; mirror: boolean; stride?: number; carry?: V3; carry2?: V3; stand?: boolean; point?: V3; sit?: boolean }; ride?: Ride };
export type St3 = {
  light: "lake" | "late" | "today" | "cabin" | "deep" | "shallow";
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number; key?: V3;
  people?: Person3[]; subjects?: [string, V3, number][];
  /** the water's level (default: 1948's, or today's in "today" light), its ripples, the sun's glare on it */
  level?: number; rip?: number; glare?: number;
  plane?: PlanePose; loose?: { p: V3; r: V3 }[]; spray?: { p: V3; yaw: number; k: number; r: number; h: number }[];
  wake?: { a: [number, number]; b: [number, number]; w: number; s: number; fresh?: number }; hull?: { a: [number, number]; b: [number, number]; r: number; s: number }; ring?: { c: [number, number]; r: number; s: number };
  rafts?: { p: V3; yaw: number }[]; launch?: { p: V3; yaw: number }; sonar?: { p: V3; yaw: number };
  cabin?: boolean; alt?: number;
  /** the cabin's shell widened this many times (side-on shots of the pilots) */ cabinWide?: number;
  /** the captain's side console and the bulkhead behind the seats left out (Lake Mead fix 7: the glare's camera over the captain's shoulder stands behind the bulkhead) */ noConsole?: boolean;
  /** where the cabin (the nose from inside) is, when not at its usual place high over the lake (set-local) */ cabinAt?: V3;
  /** today: the wreck's dark shape under the water at (x, z), this strong */ ghost?: [number, number, number];
  /** the sun as the water's glare sees it (a shot's own glare spot), when it is not the set's sun */ glareSun?: V3;
  wreck?: { skin: Skin; finDown: boolean; macro?: boolean | "a" };
  /** foam round the torn-off engines lying in the water: (x, z, radius, strength) */ splash?: [number, number, number, number][];
  /** the whole town must be in frame: every foundation whole or fully out (Lake Mead recheck 5) */ townWhole?: boolean;
  /** the splash collar of thrown water round the belly where it meets the water, 0..1 (Lake Mead recheck 5) */ collar?: number;
  /** the water mirrors the banks (default on) */ bank?: number;
  /** the pilots' instrument panel hidden (where it stood cut in a corner of the frame) */ noPanel?: boolean;
  /** the plane's mirror image in glassy water (a dim copy under the surface) */ mirror?: number;
  /** (Lake Mead fix 12) the bathtub ring drawn as tan-brown desert rock in this shot */ ringTan?: number;
  /** the plane's soft dark shadow on the water right under it, this strong (Lake Mead fix 12: in place of the mirror image) */ shade?: number;
  /** foreground rocks on the bed or the shore near the lens (world x, z, radius), so no lower half is bare (Lake Mead fix 6) */
  fore?: [number, number, number][];
  /** a deliberate close-up on part of the aircraft: the whole-plane-in-frame check is off */ planeCrop?: boolean;
  /** a soft white bloom of the sun's glare (world point, size in metres) */ glow?: { p: V3; r: number };
  /** the sonar boat's towfish and cable coil left out (they sit under a close camera aft) */ noFish?: boolean;
};

// ---------------- helpers (the house kit) ----------------
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const expo = (u: number) => { const x = clamp01(u); return x >= 1 ? 1 : 1 - Math.pow(2, -9 * x); };
const L3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
type Shot = Partial<Cam> & { pos: V3; look: V3 };
const full = (c: Shot): Cam => ({ fov: 42, roll: 0, ...c });
const mix = (a: Cam, b: Cam, k: number): Cam => ({ pos: L3(a.pos, b.pos, k), look: L3(a.look, b.look, k), fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k });
const move = (a: Shot, b: Shot, f: number, f0: number, f1: number, ease: (u: number) => number = smooth): Cam => mix(full(a), full(b), ease((f - f0) / Math.max(1, f1 - f0)));
const kick = (c: Cam, f: number, f0: number, k = 1): Cam => {
  if (f < f0 || f >= f0 + 7) return c;
  const e = f - f0, s = kickWave(e, k), d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]);
  const a = 0.012 * Math.max(1.2, Math.min(40, d));
  return { ...c, pos: [c.pos[0], c.pos[1] + a * s, c.pos[2] + 0.6 * a * s], roll: c.roll + 0.014 * s };
};
const t = (f: number) => f / FPS;
const P = (who: string, p: V3, expr: Expr, look = 0, extra: Partial<Person3> = {}): Person3 => ({ who, p, expr, look, ...extra });
const add = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z];
const mv = (s: ShotDef, f: number, a: Shot, b: Shot) => move(a, b, f, s.a, s.b, smooth);
const u01 = (s: ShotDef, f: number) => clamp01((f - s.a) / Math.max(1, s.b - s.a));
/** a standing person's head; a seated one's (sit draws the head 0.8 m lower) */
const head = (p: V3, y = 1.5): V3 => add(p, 0, y, 0);
const sHead = (p: V3): V3 => add(p, 0, 0.72, 0);
const C = (x: number, y: number, z: number): V3 => [CAB[0] + x, CAB[1] + y, CAB[2] + z];
/** a point on the instrument panel (panel-local) in the world */
const PNL = (x: number, y: number, z: number): V3 => C(...panelPt(x, y, z));

/** foreground rocks where screen points (NDC x, y; y -1 = the bottom edge) look down onto the ground at height gy: each a rock of
 *  radius r (Lake Mead fix 6, dead ground: a low mound of stones in the bottom fifth). The camera's own sway is ignored. */
const foreAt = (c: Shot, gy: number, pts: [number, number, number][]): [number, number, number][] => { const fov = c.fov ?? 42;
  const F = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]], fl = Math.hypot(F[0], F[1], F[2]); F[0] /= fl; F[1] /= fl; F[2] /= fl;
  const Rr = [-F[2], 0, F[0]], rl = Math.hypot(Rr[0], Rr[2]); Rr[0] /= rl; Rr[2] /= rl; const U = [Rr[1] * F[2] - Rr[2] * F[1], Rr[2] * F[0] - Rr[0] * F[2], Rr[0] * F[1] - Rr[1] * F[0]];
  const tv = Math.tan((fov * Math.PI) / 360), th = tv * (9 / 16);
  return pts.map(([x, y, r]) => { const d = [F[0] + Rr[0] * x * th + U[0] * y * tv, F[1] + Rr[1] * x * th + U[1] * y * tv, F[2] + Rr[2] * x * th + U[2] * y * tv];
    let g = gy; for (let it = 0; it < (pts === MOUND ? 3 : 1); it++) { // (Lake Mead fix 13) on the bed: aimed at the real silt height under each stone (a stone aimed at a nominal height sank out of the frame's bottom)
      const k0 = (g - c.pos[1]) / Math.min(-1e-3, d[1]), rad = r * k0 * Math.hypot(d[0], d[1], d[2]) * 0.075, k = (g + 0.25 * rad - c.pos[1]) / Math.min(-1e-3, d[1]), out: [number, number, number] = [c.pos[0] + d[0] * k, c.pos[2] + d[2] * k, rad];
      if (pts !== MOUND || it === 2) return out; g = bedY(out[0] - SET.deep[0], out[1]); }
    return [0, 0, 0] as [number, number, number]; }); };
/** stones across the bottom of the end card, clear of the captain's feet in the middle */
const END_STONES: [number, number, number][] = [[-0.82, -0.62, 0.7], [-0.5, -0.86, 1.0], [-0.9, -0.95, 0.9], [0.55, -0.84, 0.9], [0.86, -0.6, 0.6], [0.88, -0.97, 1.0], [0.05, -0.98, 0.55], [-0.3, -0.7, 0.4], [0.32, -0.66, 0.35], [-0.15, -0.9, 0.5]];
/** the standard low mound of stones across the bottom of a frame (radii relative to the distance) */
// (Lake Mead fix 13: ten big stones filled the bottom 30-45 % of every bed shot as flat brown blobs) two small groups of
// round crusted boulders low in the bottom corners, soft silt showing between and above them
const MOUND: [number, number, number][] = [[-0.48, -0.72, 0.7], [-0.2, -0.79, 0.4], [-0.4, -0.55, 0.3], [0.48, -0.7, 0.75], [0.2, -0.78, 0.38], [0.4, -0.54, 0.28], [0.02, -0.64, 0.2]];

// ---------------- the plane ----------------
/** flying up the arm (+z) along its middle: the nose toward +z */
const YAW_N = -Math.PI / 2;
const fly = (z: number, h: number, pitch = 0, roll = 0, extra: Partial<PlanePose> = {}): PlanePose => ({ p: Lk(midX(z), h, z), yaw: YAW_N - Math.atan((midX(z + 1) - midX(z - 1)) / 2), pitch, roll, prop: 1, skin: "metal", ...extra });
/** on the crash line (x = PX) */
const line = (z: number, h: number, pitch = 0, roll = 0, extra: Partial<PlanePose> = {}): PlanePose => ({ p: Lk(PX, h, z), yaw: YAW_N, pitch, roll, prop: 1, skin: "metal", ...extra });
const V_PLANE = 102;
/** gone A's camera: low and close on the sinking fin */
const TODAY_A: Shot = { pos: Lk(PX + 16, WATER_NOW + 34, STOP_Z - 2), look: Lk(PX, WATER_NOW, STOP_Z + 1), fov: 62, roll: 0.03 };
const TODAY_B: Shot = { pos: Lk(PX + 2, WATER_NOW + 20, STOP_Z - 24), look: Lk(PX, WATER_NOW, STOP_Z - 1), fov: 58, roll: 0.02 };
const GONE_A: Shot = { pos: Lk(PX + 5, 0.9, STOP_Z - 17.5), look: Lk(PX, 3.2, STOP_Z - 10.5), fov: 52, roll: 0.03 };
/** (Lake Mead fix 8: the fin sank into flat water and was gone 8 frames before the cut) higher, so the rings and the bubbles
 *  round the fin read; it sinks slower and its tip is still above the water at the cut */
/** a camera held on the plane (offsets from its middle, world axes): Lake Mead fix 6, the bomber close and big, the glazed nose in
 *  the bottom fifth from a front quarter on its right (it still flies screen left), its long wings out past the edges */
const pc = (q: PlanePose, o: V3, l: V3, fov = 56, roll = 0): Cam => ({ pos: add(q.p, o[0], o[1], o[2]), look: add(q.p, l[0], l[1], l[2]), fov, roll }); // 230 mph in m/s
/** the drop's swing: round the plane at about 25 m, from behind its tail (θ ≈ 0) over its right wingtip to ahead on its right */
const dropCam = (q: PlanePose, u: number): Cam => { const k = smooth(u), th = DR[0] + DR[1] * k, R = DR[2] + DR[3] * Math.sin(k * Math.PI), h = DR[4] - DR[5] * k;
  return pc(q, [R * Math.sin(th), h, -R * Math.cos(th)], [-2.0 * (1 - k) - 2.8 * k, DR[6], -0.8 + 1.8 * k], DR[7], 0.02 - 0.04 * u); };
/** the plane's middle as a subject (a point on its upper fuselage, radius ~5 m) */
const planeAt = (q: PlanePose): V3 => add(q.p, 0, 1.4, 0);
const TORN: [boolean, boolean, boolean, boolean] = [false, false, true, false];
/** the crash, in one timeline (frames from the hit): z of the plane's middle, the height of its axis, its pitch */
const HIT_F = () => W(5, "hit") + 1;
const crash = (f: number) => {
  const d = f - HIT_F(), dt = d / FPS;
  // coming down the last few metres: the belly a hand's width over the water at the hit
  if (d < 0) { const z = HIT_Z + V_PLANE * dt; return { z, h: 1.6 + Math.min(2.2, -dt * 2.6), pitch: 0.03, roll: 0.01 }; }
  // slowing from 102 m/s to a stop at STOP_Z. The belly is IN the water from the hit (Lake Mead review 2: at the impact it
  // hovered above it): it ploughs for 0.9 s, skips once (on "skipped", a hop of 3 m), comes down again and slides to a stop,
  // settling lower as it slows
  const T = (STOP_Z - HIT_Z) * 2 / V_PLANE, z = dt < T ? HIT_Z + V_PLANE * (dt - dt * dt / (2 * T)) : STOP_Z;
  const sk = dt > 0.9 && dt < 1.8 ? 3.0 * Math.sin(((dt - 0.9) / 0.9) * Math.PI) : 0;
  const h = 1.22 + sk - 0.35 * smooth((dt - 1.8) / 1.6);
  return { z: Math.min(z, STOP_Z), h, pitch: 0.025 + 0.075 * (sk / 3), roll: 0.025 * Math.sin(dt * 2.3) }; // nearly level in the water, so the belly meets it from the tail to the wing (Lake Mead recheck 5)
};
/** the plane's speed (m/s) after the hit */
const speedAt = (f: number) => { const dt = (f - HIT_F()) / FPS, T = (STOP_Z - HIT_Z) * 2 / V_PLANE; return dt < 0 ? V_PLANE : Math.max(0, V_PLANE * (1 - dt / T)); };
/** is the belly in the water (ploughing) at f? */
const inWater = (f: number) => { const dt = (f - HIT_F()) / FPS; return dt >= 0 && (dt < 0.9 || dt > 1.8); };
/** the hit's second picture, on the caption group "It skipped" */
const SKIP_B = () => gs(Wc(6, "it"));
/** the three engines tear off as it skis, on "tore" */
const TEAR_F = () => W(6, "tore") + 4;
const ALL4: [boolean, boolean, boolean, boolean] = [true, true, true, true];
const crashPose = (f: number, engines?: [boolean, boolean, boolean, boolean]): PlanePose => { const c = crash(f); return line(c.z, c.h, c.pitch, c.roll, { engines: engines ?? (f < TEAR_F() ? ALL4 : TORN), prop: f < HIT_F() ? 1 : 0.3 }); };
/** the three torn-off engines: thrown up and forward from their spots, tumbling, then lying low in the water behind */
const looseAt = (f: number): { p: V3; r: V3 }[] => { const d = (f - TEAR_F()) / FPS; if (d < 0) return [];
  // (Lake Mead review 4: thrown up, they hung beside the wing with a gap under them) torn off INTO the water: each engine lands
  // just behind its place on the wing and skids on along the surface, slower than the plane, half sunk, spinning flat
  return [0, 1, 3].map((i, k) => { const ez = [-13.2, -6.8, 6.8, 13.2][i], tt = Math.min(d, 1.6), z0 = crash(TEAR_F()).z;
    // (Lake Mead fix 14 W: lagging 10-17 m back they ran off 13A's frame and under the captions, and the far one hid behind the
    // fuselage) each skids on close behind its wing, slowing with the plane, and is flung out sideways as it goes: the near two
    // well apart (6 and 11.5 m out), the far one 11 m out on the far side, so from the side all three stay apart and in view
    const z = z0 - 2 + (STOP_Z + [-3.5, -1.8, -4.4][k] - z0 + 2) * (1 - Math.exp(-0.9 * d)); void tt; // skidding on beside the plane and slowing with it, so all three stay beside it in the picture
    const xs = PX - 0.6 * ez - Math.sign(ez) * 0.3, x = xs + (PX + [11.5, 6, -11][k] - xs) * (1 - Math.exp(-1.6 * d)); // (Lake Mead fix 9: out beside the wingtips they were off the frame) skidding on in close behind the wings
    const y = 0.3 - 0.15 * Math.min(1, d * 0.6);
    return { p: Lk(x, y, z), r: [0.25 * Math.sin(d * 3 + k), 1.4 * tt * (k + 1) * 0.6 + 0.6 * k, 0.12] }; }); };
const sprayAt = (f: number): St3["spray"] => { const f0 = HIT_F(), f1 = f0 + Math.round(1.8 * FPS), c = crash(f), v = speedAt(f) / V_PLANE;
  // a big burst where the belly first hits, one where it comes down after the skip (both left behind, rising and falling), and
  // a sheet thrown up from under the belly while it ploughs, carried with the plane and dying down as it slows
  const plough = inWater(f) && v > 0.05 ? { p: Lk(PX, 0, c.z + 5), yaw: Math.PI, k: 0.42, r: 4 + 5 * v, h: 2.5 + 7 * v } : { p: Lk(PX, 0, c.z), yaw: 0, k: -1, r: 1, h: 1 };
  void plough; // (Lake Mead review 4: the sheet carried with the plane drew white streaks through the fuselage) the bursts stay behind it
  return [{ p: Lk(PX, 0, HIT_Z - 2), yaw: Math.PI, k: (f - f0) / 30, r: 9, h: 11 }, { p: Lk(PX, 0, c.z), yaw: 0, k: -1, r: 1, h: 1 }, { p: Lk(PX, 0, crash(f1).z - 4), yaw: Math.PI, k: (f - f1) / 30, r: 8, h: 8 }]; };
/** the splash collar's strength: up within a few frames of each touch-down, gone within a few frames of the skip, dying away
 *  as the plane slows (Lake Mead recheck 5: no collar, only a thin white line where the belly met the water) */
const collarAt = (f: number) => { const dt = (f - HIT_F()) / FPS; if (dt < 0) return 0; const v = speedAt(f) / V_PLANE, sp = Math.min(1, 2 * v);
  const a = dt < 0.9 ? Math.min(1, dt / 0.12) : dt <= 1.8 ? Math.max(0, 1 - (dt - 0.9) / 0.12) : Math.min(1, (dt - 1.8) / 0.12); return a * sp; };
/** foam round each torn-off engine once it is down in the water */
const splashAt = (f: number): St3["splash"] => looseAt(f).map((e) => { const d = (f - TEAR_F()) / FPS + 0.3; return [e.p[0], e.p[2], 3.2 + 1.5 * clamp01(d), d < 0 ? 0 : clamp01(d * 4) * (1 - 0.4 * clamp01(d / 2))] as [number, number, number, number]; });
const wakeAt = (f: number): St3["wake"] => { const d = f - HIT_F(); if (d < 0) return undefined; const c = crash(f); return { a: [PX, HIT_Z - 4], b: [PX, c.z - 10], w: 13, s: 1, fresh: clamp01(1 - d / 90) }; };

// ---------------- the rafts and the crew ----------------
const bob = (f: number, k: number) => 0.035 * Math.sin(f * 0.11 + k * 1.7);
/** both rafts lie with their long axis along z (across the view of a camera on +x), side by side */
const raftsAt = (f: number): St3["rafts"] => [{ p: add(RAFT1, 0, bob(f, 0), 0), yaw: 0.04 }, { p: add(RAFT2, 0, bob(f, 1), 0), yaw: -0.05 }];
/** five men seated in the two rafts, spread across each raft so no face hides another from a camera on +x; eyes to `look` */
const crew = (f: number, expr: Expr, look = 0, waves = false): Person3[] => {
  const r1 = add(RAFT1, 0, 0.13 + bob(f, 0), 0), r2 = add(RAFT2, 0, 0.13 + bob(f, 1), 0); // on the raft's floor
  const sit = (who: string, p: V3, k: number, e: Expr = expr): Person3 => P(who, p, e, look, { mode: "sit", seated: true, onBoard: true, wave: waves && (k === 0 || k === 3) ? 1 : undefined, noCast: true });
  // raft 1 (screen right): Hesler, Madison and Simeroth side by side across it; raft 2: Rico and Burns
  return [sit("hesler", add(r1, 0.1, 0, -0.64), 0), sit("madison", add(r1, 0.15, 0, 0.0), 1), sit("simeroth", add(r1, 0.0, 0, 0.64), 2),
    sit("rico", add(r2, 0.1, 0, -0.42), 3), sit("burns", add(r2, 0.0, 0, 0.42), 4)];
};
const RM = (): V3 => L3(RAFT1, RAFT2, 0.5);
/** One raft staging for every raft shot (Lake Mead review 3: two raft models, men standing in open rings in some shots and in a
 *  line along the view with heads overlapping in another). The same fat raft with its floor, the five men always seated side-on
 *  (bodySide "sit") on it, spread along each raft's long axis, which lies across the camera's view, so they sit side by side
 *  across the frame. Each raft is placed by its bearing (degrees, + = screen right) and distance from the camera; the near raft
 *  sits low in the frame and the far one higher, clear of the near men's heads. face: each raft's men face screen right (true)
 *  or left (false). */
/** a look point d metres from cp along the heading (dx, dz), at height y */
const aim = (cp: V3, dx: number, dz: number, d: number, y: number): V3 => { const l = Math.hypot(dx, dz); return [cp[0] + dx / l * d, y, cp[2] + dz / l * d]; };
/** the heading (dx, dz) from cp toward a point p, turned so p lands `deg` degrees right of the frame's middle */
const headTo = (cp: V3, p: V3, deg: number): [number, number] => { const a = Math.atan2(p[2] - cp[2], p[0] - cp[0]) + (deg * Math.PI) / 180; return [Math.cos(a), Math.sin(a)]; };
/** the opening's second picture starts on the caption group "bottom of Lake" (Clark review 1: three pictures in the first 3 s
 *  without a shot under 45 frames, by a whip inside the opening shot) */
const HOOK_WHIP = () => GROUP_STARTS.reduce((b, g) => (Math.abs(g - W(0, "bottom")) < Math.abs(b - W(0, "bottom")) ? g : b), GROUP_STARTS[0]);
const RAFT_CREW: string[][] = [["hesler", "madison", "simeroth"], ["rico", "burns"]];
const stageRafts = (cp: V3, lk: V3, f: number, place: [number, number][], face: [boolean, boolean], expr: Expr, more: (who: string) => Partial<Person3> = () => ({})) => {
  const fx0 = lk[0] - cp[0], fz0 = lk[2] - cp[2], fl = Math.hypot(fx0, fz0), fx = fx0 / fl, fz = fz0 / fl, rx = -fz, rz = fx;
  const at = (deg: number, d: number): V3 => { const a = (deg * Math.PI) / 180; return [cp[0] + (fx * Math.cos(a) + rx * Math.sin(a)) * d, 0, cp[2] + (fz * Math.cos(a) + rz * Math.sin(a)) * d]; };
  const yaw = Math.atan2(-rz, rx);
  // each raft turned square to its own line of sight (Lake Mead fix 7: a raft off to one side showed its near tube outside the
  // frame and only open water under the men)
  const rafts = place.map(([deg, d], i) => ({ p: add(at(deg, d), 0, bob(f, i), 0), yaw: yaw - (deg * Math.PI) / 180 + (i ? 0.04 : -0.03) }));
  const people: Person3[] = [];
  rafts.forEach((r, i) => { const ws = RAFT_CREW[i], sp = ws.length === 3 ? [-0.66, 0, 0.66] : [-0.5, 0.5], a = (place[i][0] * Math.PI) / 180, qx = rx * Math.cos(a) - fx * Math.sin(a), qz = rz * Math.cos(a) - fz * Math.sin(a);
    ws.forEach((w, k) => people.push(P(w, add(r.p, qx * sp[k], 0.13, qz * sp[k]), expr, 0, { seated: true, onBoard: true, noCast: true, side: { phase: 0, mirror: face[i] ? rx < 0 : !(rx < 0), sit: true }, ...more(w) }))); });
  return { rafts, people, right: [rx, 0, rz] as V3, at };
};
/** (Lake Mead fix 11: three men in a row in the raft, idle, the same picture three times) put raft i's men at their own places
 *  in the raft (x across the view, + = screen right; z along the view, + = away from the camera; metres from its middle), each
 *  with an action. Front-on (mode "sit"): wave raises the right (1), left (-1) or both (2) hands beside the head, hold puts hands on the tube
 *  (raft-local x, z). Side-on: point aims the arm toward a world point, level at shoulder height (an arm aimed up at a far
 *  thing ran up behind the head and did not show); carry puts the hand on a world point */
type Spot = { mode?: "sit"; wave?: number; look?: number; hold?: [number, number][]; point?: V3; carry?: V3; face?: boolean; expr?: Expr };
const restage = (R: ReturnType<typeof stageRafts>, i: number, cp: V3, at: Record<string, [number, number, Spot]>) => {
  const r = R.rafts![i], fx0 = r.p[0] - cp[0], fz0 = r.p[2] - cp[2], fl = Math.hypot(fx0, fz0), fx = fx0 / fl, fz = fz0 / fl, rx = -fz, rz = fx;
  const wp = (x: number, z: number, y: number): V3 => [r.p[0] + rx * x + fx * z, r.p[1] + y, r.p[2] + rz * x + fz * z];
  R.people.forEach((q, k) => { const a = at[q.who]; if (!a) return; const [x, z, o] = a, p = wp(x, z, 0.13);
    const hw = [...(o.hold ?? []).map(([hx, hz]) => wp(hx, hz, 0.62)), ...(o.wave === 2 ? [wp(x - 0.45, z, 1.3), wp(x + 0.45, z, 1.3)] : o.wave ? [wp(x + o.wave * 0.45, z, 1.3)] : [])];
    const pt = o.point ? (() => { const dx = o.point![0] - p[0], dz = o.point![2] - p[2], l = Math.hypot(dx, dz) || 1; return [p[0] + dx / l * 1.4, p[1] + 1.0, p[2] + dz / l * 1.4] as V3; })() : undefined;
    R.people[k] = o.mode === "sit" ? P(q.who, p, o.expr ?? q.expr, o.look ?? 0, { mode: "sit", seated: true, onBoard: true, noCast: true, hw: hw.length ? hw : undefined })
      : { ...q, p, expr: o.expr ?? q.expr, side: { ...q.side!, ...(o.face === undefined ? {} : { mirror: o.face ? rx < 0 : !(rx < 0) }), point: pt, carry: o.carry } }; });
};

// ---------------- the launch and the sonar boat ----------------
const SB: V3 = SONAR;
/** a point in the sonar boat (boat-local x along its length, bow +x; the boat lies along world x) */
const sb = (x: number, y: number, z: number): V3 => add(SB, x, y, z);
/** the launch lies along z, its bow toward -z (yaw pi/2): boat-local (x fore, z starboard) to world */
const lw = (lp: V3, x: number, y: number, z: number): V3 => add(lp, z, y, -x);
/** the same for any yaw */
const lwY = (lp: V3, yaw: number, x: number, y: number, z: number): V3 => add(lp, x * Math.cos(yaw) + z * Math.sin(yaw), y, -x * Math.sin(yaw) + z * Math.cos(yaw));

// ---------------- the deep ----------------
/** the wreck's parts (world): the nose, the middle, a nacelle stub where an engine tore off, the fallen fin */
const WR_NOSE: V3 = Dp(0.9, WRECK_AXIS + 0.2, 14.5), WR_MID: V3 = Dp(0, WRECK_AXIS + 1.2, 0), WR_STUB: V3 = Dp(6.9, WRECK_AXIS - 0.55, 1.4), WR_WING: V3 = Dp(4.6, WRECK_AXIS - 0.32, 0.4), WR_FIN: V3 = Dp(2.9, bedY(2.9, -18.6) + 0.4, -18.6);
const WR_ENG3: V3 = Dp(-6.5, WRECK_AXIS - 0.4, 5.3); // the one engine still on the wreck (engine 3, on the left wing seen from the nose), at its prop
const WR_ENG3F: V3 = add(WR_ENG3, 0.05, 0.29, 0.78); // (Lake Mead fix 13) the centre of its cowling's round face
const MUSSEL: St3["wreck"] = { skin: "mussel", finDown: true }, Y2001: St3["wreck"] = { skin: "silt", finDown: false };

// ---------------- St. Thomas, today; the 1948 shore ----------------
const gL = (x: number, z: number): V3 => Lk(x, lakeY(x, z), z);
const SIGN: V3 = Lk(ST.x - 34, lakeY(ST.x - 34, ST.z - 18) + 1.7, ST.z - 18);
const MAD_END: V3 = gL(SHORE[0], SHORE[2]);
/** the crash site's water point under the plane and a camera: the sun placed so its glare lies on the water there */
const glareOn = (cam: V3, w: V3): V3 => { const v = [w[0] - cam[0], w[1] - cam[1], w[2] - cam[2]], l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, -v[1] / l, v[2] / l]; };
/** the pilots seated side-on (bodySide "sit"): the point under each seat's front edge on the floor, the wheel each holds */
const pilotsSide = () => ({ MF: C(0.55, 0, -0.62), HF: C(-0.55, 0, -0.62), wm: C(0.55, 0.8, -0.16), wh: C(-0.55, 0.8, -0.16) });
/** one face for the captain (and his co-pilot) across every cockpit shot (Lake Mead review 2, fault 12) */
const PILOT_FACE: Expr = "firm";
const PILOT_MIRROR = true;
const pilotsAt = (): { M: V3; H: V3; hm: V3[]; hh: V3[] } => { const M = C(0.55, 0.42, -0.55), H = C(-0.55, 0.42, -0.55);
  const grips = (x: number): V3[] => [C(x - 0.17, 0.82, -0.14), C(x + 0.17, 0.82, -0.14)]; return { M, H, hm: grips(0.55), hh: grips(-0.55) }; };

/** tuning hook for the framing search tools (/home/user/tools/lmq.sh sets globalThis[k]); the defaults are the chosen values */
const TU = (k: string, d: number[]): number[] => ((globalThis as unknown as Record<string, number[]>)[k]) ?? d;
const GA10 = TU("GA10", [PX + 4.2, 2.2, STOP_Z - 21.5, PX, 1.0, STOP_Z - 11.5, 50, 3.0, -0.5, 1.2]);
const GA9 = TU("GA9", [PX + 4.5, 0.3, STOP_Z - 20, PX, 2.35, STOP_Z - 11.5, 52, PX + 3.2, 0.3, STOP_Z - 17, PX, 1.4, STOP_Z - 11.5]); // (Lake Mead fix 9: the lower 40 % empty water) the lens on the water, tilted up: the near water a thin band under the fin void GA9;
const GA8 = TU("GA8", [PX + 5.5, 3.4, STOP_Z - 20, PX, 1.0, STOP_Z - 11, 52, 7.6, 0.7]); // (Lake Mead fix 11: by the cut the serial had gone under and the bare fin read as a gravestone) it sinks a quarter as far: the serial 521847 stays above the water // (Lake Mead fix 8b: the fin sank into the caption band) aimed lower: the fin and its rings above the captions // (Lake Mead fix 7: the captions sat on the fin's serial) aimed higher: the serial under the caption band
// (Lake Mead fix 7: the raft's bottom edge at 75 % over empty water, the white-shirt man cut by the right edge) closer, the
// near raft's tube into the bottom tenth, the three men closer together and left of the Like column
const WA = TU("WA", [15, 1.6, 34, 14, -11.5, 3.3, 0.0]) /* (Lake Mead fix 11: the sinking fin's foot sat on the white man's head) turned so the fin stands clear to the right of his head; was 10 */, WB = TU("WB", [14, 1.6, 32, 10, -2, 3.1, 0.0, 60]);
// (Lake Mead fix 7: the raft ended at 77 % over empty water; the launch ran past the right edge with its stern inside) the near
// raft closer, its tube into the bottom tenth; the launch smaller and whole above and right of the men
const RS = TU("RS", [2.2, 0.05, 1.3, -1.5, -1.5, 9.5, 55, 0.35]); // (Lake Mead fix 12) wide with the launch: camera height, look height, the raft's place right of and toward us from the boatman, the launch's bearing and distance, fov, the launch's turn // // (Lake Mead fix 11: the same three men in a row front-on as shots 2 and 14, facing away from the launch) lower, the launch coming in from the left, the men turned to it; was [3.2, -1.5, 4.0, -2, 4, 16] // (Lake Mead fix 9) the launch further off, turned three-quarters, whole
const R16 = TU("R16", [-0.45, -0.5, 0.6, 1.2, 0.3, 1.05]); // (Lake Mead fix 12) the captain's place in the end-on raft (across, along the view), his hand (out to the left, height), the boatman's hand (out to the right, height) // (Lake Mead fix 11) rescue: the side men's distance out, how much the olive man's point turns from across the frame toward the launch
const TN13 = TU("TN13", [25.9, 32.7, 73.8, 2, 0, 8, 64]); // (Lake Mead fix 13) the town shot: camera x, y, z and look x, y, z from St. Thomas, fov
const EN8 = TU("EN8", [3.5, 2.5, 1.55, 50]); // (Lake Mead fix 13: the mascot's feet stood on the far shore and water band) closer, higher and looking down more: the lake's near edge rises to about a third down, so sand runs from there to the bottom behind and under his feet; the cap still under the card // (Lake Mead fix 9: the caption touched his chin) a little further back and aimed lower: his chin clear of the captions, the cap still under the card // (Lake Mead fix 8b: the card sat on his cap) further back, aimed lower: his head under the raised card
const AR = TU("AR", [-1.3, 3.0, -1.2, 0.8, 54, -1.35, 2.75, -0.95, 0.88, -1.3]); // (Lake Mead fix 14: under him flat bands of rail, plank and floor, two rounds running) from over the port rail looking down 43 degrees onto the deck: Rico on a slatted bench on legs, the deck boards running toward him, the first-aid kit, a roll of bandage and a coil of rope at his feet; was [-1.25, 2.7, -1.9, 0.85, 54, -1.3, 2.35, -1.4, 0.95, -1.25] // (Lake Mead fix 13: Rico 17 % of the frame over a lower half of bare planking; the cabin's wheel cut by the left edge) close and looking down at 32 degrees (the far shore above the top edge): Rico big, his sling just over the middle, the first-aid kit on the deck at his feet in the lower part under the captions, the cabin out of frame left; was [-1.2, 3.6, -4.4, 0.2, 54, -1.4, 3.1, -3.0, 0.52] // (Lake Mead fix 12: the caption sat on the first-aid box on the deck, and as the camera pushed in a sliver of far shore was cut by the top edge) the box moved up onto the bench beside him; looking down at 34 degrees all the way, so the top edge stays on the water, a shorter push (5.3 m to 3.9 m), his head still at the pill's tail; was [-1.2, 3.2, -4.6, 0.1, 58, -1.5, 2.1, -1.85, 0.81] // (Lake Mead fix 11: a 1.3 m arc, a hold; the pill's tail 90 px over his head) a crane down and push in from 6 m to 3 m, his head top held at the tail // (Lake Mead fix 9: the caption sat on the sling, the first-aid box cut by the bottom edge) further back: the sling above the captions, the box whole // (Lake Mead fix 8b: a life ring cut by the right edge, a small arc) closer, a wider arc
const R11 = TU("R11", [0.0, 0.4]); // (Lake Mead fix 15) the far three closer together, clear of the near pair; was 0.6 // (Lake Mead fix 13) the side men closer in (0.7), so the first raft fits between Burns and Rico // (Lake Mead fix 11) rafts2: the captain's place across the near raft, the side men's distance out
const R2 = TU("R2", [19, 1.6, -8, 0.1, -0.6, -14, 5.5, 2, 2.7, 84, 0.3, 0.6, -0.3, 0.6]); // (Lake Mead fix 15: the near pair sat under the captions, cut by the bottom edge, under the far raft) a low wide lens (1.6 m) close to the near raft: the two rafts side by side in one band between the pill and the captions, the far three on the left, Rico and Burns whole on the right sitting back against their raft's far tube, its near tube under the captions into the bottom fifth; was [19, 4.2, -8, 0.1, 0.72, -1, 6.5, -1, 3.2, 55, 0.45, 0, -0.42, 0] // (Lake Mead fix 14: the far three tiny, idle in a row between the near men's heads; the near pair nose to nose) high, looking down 27 degrees over open water: the far raft nearer (6.5 m), its three men big (about 20 % of the frame) above the captions and busy (Hesler waving both arms, the captain holding the bow, Simeroth gripping the side); the near raft right under the lens, its two men below the captions, Rico waving to the far raft and Burns gripping the tube, looking up at it; was [19, 1.3, -8, 0.1, 0.4, -1, 10, -1, 3.9, 55, -0.63, 0, 0.6, 0] // (Lake Mead fix 13: "all 5 men" with four in the picture) the near raft in the middle, Burns at its left end and Rico at its right end facing each other, the first raft with its three men further off between them; + Rico's place // was [19, 1.3, -8, 0.1, 0.15, 4, 8, -16, 3.6, 55, 0.4, 0] // (Lake Mead fix 12) over the shoulder: camera x, y, z, heading dz, look height, the far raft's bearing and distance, the near raft's, fov, Burns's place in the near raft // // (Lake Mead fix 11: the same three men in a row as shots 2 and 16) the men restaged in a triangle with actions, aimed a little lower so the front-on faces clear the captions; shot 2A is now one raft alone (from the other side of the rafts the far shore was one straight line) // (Lake Mead fix 10: the far raft was cut by the left edge) further off and nearer the middle, whole // (Lake Mead fix 9) low and close: the near raft past both edges, its tube in the bottom fifth, the men's faces above the captions; the far raft small up on the left, clear of the pill
const SE = TU("SE", [1.12, 1.38, 1.3, 0.8, 1.25, 1.66, 1.10, 1.6, 64]), SE8 = TU("SE8", [0.9, 1.15, 0.95, -0.6, 1.0, 1.2, 86]) /* (Lake Mead fix 11: arcing on to z 1.6 the box slid over the front half of his face) the arc ends with the box clear of his nose, the box whole */, SS8 = TU("SS8", [1.0, 1.3, 0.6, -0.6, 1.05, 1.25, 80]); // (Lake Mead fix 9: bare floor under his feet, a creeping push-in) bigger, his feet near the bottom fifth, the camera arcing a metre round him
const PI6 = TU("PI6", [1.6, 1.7, 2.0, 0.12, 0.86, -0.6, 50]); // (Lake Mead fix 12: the captions sat across the hands on the wheels and the throttles) further back and a little higher, aimed lower: the hands at ~46 %, the heads still under the ~400 FT? stamp; was [1.6, 1.55, 0.95, 0.12, 0.92, -0.6, 68]
const GL = TU("GL", [-0.9, 0.8, -2.2, 1.6, 0.9, 1.0, 52, 25, 60, 1.4, 1.6, 1.6, 3.2]); // (Lake Mead fix 10: no glare, a crate for a seat, no wheel) + the glare's bloom ahead of his face (x, y, z, size): a white starburst just inside the glazing, in front of his face (further out it sat behind his head and only greyed the glass) // (Lake Mead fix 9: from high behind he read as standing in the nose, hand on his chest, over bare floor) from low behind the empty co-pilot seat: he sits in profile at his wheel, the glare blazing through the panes ahead of his face // (Lake Mead fix 8b: the glare sat behind his head) from behind the empty right seat: he sits left of the frame facing right, the blazing glazing ahead of his face // (Lake Mead fix 8: from behind him the captain's profile faced away from the glare) from his left side, the glare ahead of his face
const FB = TU("FB", [47.6, 10.5, -14.5, -0.4, -1.5, -1.1, 63]); // (Lake Mead fix 15: about 30 degrees down off the front-left quarter it was nearly the same view as found A, one wing in and one out, two rounds running) off its left side, a little behind abeam, about 10 degrees down: the whole plane in profile, nose to the left, the near wing with its star toward us, the tall fin standing under the stamp, both wingtips inside the frame (a rear quarter read as the tail close-up of gone B); was [10.5, 5.6, 34, -2, 0.6, 0, 58] // (Lake Mead fix 14: from straight behind the tail and above it read as a cross, the left wingtip in frame and the right wing past the edge) low (about 9 degrees) off its left front quarter, close and pushing in a little (moving back, set stones near the lens came in at the bottom corners): the glazed nose on the left, the fuselage running back to the tall fin on the right under the stamp, the near wing past the right edge and the far wing past the left; was [-0.7, 10.1, -40.7, -5.0, -0.5, 9.0, 60] // (Lake Mead fix 10: from a high rear quarter it read as an X, one wing inside the frame) low from behind the tail, the tall fin standing, the wings past both edges // (Lake Mead fix 8: the bomber sat in the caption band over bare silt) off its right rear quarter, higher in the frame
const GB8 = TU("GB8", [0.38, 0.96, -0.14]); // (Lake Mead fix 13) shot 8B: the captain's second hand on the wheel's rim (the wheel: centre x 0.55, y 0.86, z -0.14, radius 0.2)
const GB = TU("GB", [-16, 5.1, -33.5, -1, 4.4, -10, 55]); // (Lake Mead fix 14: the same low far side profile as today B three shots later, the plane 11 % of the frame high) close on the tail off its right rear quarter: the tall fin with its serial big under the stamp (the fin that just sank in A), the stabilizer and the rear fuselage running away to the nose, the wings past both edges; was [64, 4.4, 22, 0, 3.3, 0.5, 55] // (Lake Mead fix 13: from a raised front quarter, 30 degrees down, it read as an X and the same picture as found A) low off its left side, about 2 degrees up from the bed: the whole plane nearly in profile, nose to the left, the fin standing, alone in the dark water; was [42.7, 19.5, 32.2, 1.2, 1.5, -5.2, 74] // (Lake Mead fix 9: from above the clean wreck read as a cross) low off its left front quarter, the whole plane clear of the Like column
const FA = TU("FA", [-3.9, 3.5, 32.2, 3.4, 0.3, 4, 57]); // (Lake Mead fix 15: from high in front, looking down on the nose, it read as a cross, the fin under the top buttons, the left wing cut and the right inside) low off its right front quarter, about 5 degrees down: the glazed nose right of centre, the fuselage running back to the fin on the left (fin top ~28 %), both wings past both edges, the one engine left outside the frame; pushing in along the view, the stones placed for the last frame; was [0.8, 4.5, 30, 0.6, -0.5, 12, 55] // (Lake Mead fix 14: the plane 10 % of the frame high, a big stone cut by the bottom right corner) closer and a little higher, aimed down at the nose: the glazed nose at 45 % above the captions, the fin up to about 15 %, the wings past both edges; was [-2.5, 3.3, 38, 0, 2.9, 0, 60] // (Lake Mead fix 13: the same raised front quarter as gone B, about 30 degrees down, an X) low head-on off its nose at the bed, a few degrees up: the glazed nose toward us, both wings out past both edges, the tall fin standing behind; was [-14.6, 10.8, 34.9, -2.5, 1.5, 9.0, 62]
const SN = TU("SN", [-4.2, 1.55, 0.35, 0.1, 1.5, 0.56, 54]); // (Lake Mead fix 11: the searcher's feet at 72 %, the bottom quarter bare deck) aimed higher and tighter: his feet in the bottom fifth; was [-4.2, 1.55, 0.35, 0.1, 1.1, 0.35, 58]
const FN = TU("FN", [1.2, 16.5, 2.5, 2, 0, -17, 58]);
const HA = TU("HA", [11, 21.5, -22, -2.2, 3, -2.7, 62]) /* (Lake Mead fix 15 Y: a far side profile from -x flying screen RIGHT between shots 7 and 13 flying screen left, the lower 40 % bare water) high (about 40 degrees) off its left rear quarter on +x like every crash camera: the nose up at the top left, the plane running down the frame to the tail and fin bottom right, the near stabilizer in the bottom fifth, spray along the belly; was [-54, 15.5, -5, 0, 0.5, 0, 58] */ /* (Lake Mead fix 14: close behind the tail from the left rear, the same picture as glare A four shots before) off its right side, 54 m out and 15 degrees up: the whole plane in profile, nose to the right, the belly slamming into the water in its collar of spray (close on the water it read as a blank grey wall); was [-6.1, 6.3, -26.9, 0.8, 4.6, -3.2, 44] */ /* (Lake Mead fix 13: the whole plane small at 40 % down over a lower half of bare open water) chasing low (8-12 degrees) close behind it, off its right: the tail and stabilizers big down into the bottom fifth, the fuselage running ahead to the nose in its collar of spray; was [-15, 10, 50, 1, -1, 2, 66] */ /* (Lake Mead fix 12: from high above the plane was a cross and the prop discs lay on the water like ripple rings) low (13 degrees) off its left front quarter, the opposite side from B: the nose, the four engines with their discs standing upright, the wings past both edges; was [10.4, 35.4, 21.3, 3.9, 4, -2, 60] */, HB8 = TU("HB8", [7.5, 11.5, 18.5, -2.5, 0.2, 1, 60]); // (Lake Mead fix 8: hit B's nose ended at 68 % over empty water) closer, the nose into the bottom fifth
const EA = TU("EA", [12, 7, 20, -4, 3.5, 4, 60]), EB = TU("EB", [5.5, 7.5, 25, -2.8, 4.4, 1, 56]), EC = TU("EC", [37, 13.5, 6, 2, 8.7, -6, 68]); /* (Lake Mead fix 14 W: close behind the tail again, engine 1 off the left edge, engine 2 under the captions, engine 3 behind the fuselage) off its right side (+x, the plane skiing screen left), just ahead of abeam, 37 m out and 20 degrees up: the near wing big down into the bottom tenth, the tail and fin whole on the right, the nose off the left edge, the three torn engines tumbling beside it, the far one over the fuselage; was [15, 6.5, -24, -1.5, 4.5, -5.5, 60] with look y + 1.6 * (1 - u) */ // (Lake Mead fix 14: 13A's lower 40 % and 13B's bottom quarter bare water) both aimed higher so the plane sits lower: A closer off its right rear quarter, the tail whole and the torn engines in their foam in the bottom fifth; B the nose and its foam ring down into the bottom fifth // was EB [5.5, 7.5, 25, -2.8, 1.6, 1, 56], EC [22, 8.4, -33, 0, 0.6, -5.5, 58] // (Lake Mead fix 13: from 35-40 degrees above its nose the skidding plane read as a cross) low (about 10 degrees) off its left rear quarter: the plane skiing away from us, the three torn engines thrown off beside it above the captions; was [-10, 18, 36, 2, 3, -12, 52]
const MU = TU("MU", [-2.6, 4.4, 5.6, 0.7, -1.2, -1.2, 56]); // (Lake Mead fix 13: the crust a fine sandy speckle) the same line a quarter closer (7.5 m), for the heaps of shells on the wing and nacelle (b29 macro "a") // (Lake Mead fix 11: from low the crusted nacelle hung under the wing like a log) higher off its outboard front quarter: the nacelle running back into the wing's top, its round face and prop stubs, the fuselage beyond // (Lake Mead fix 10: the crusted engine sat in the caption band) aimed lower, so the engine sits above the captions; the shells themselves are read in the close-up B
const TA = TU("TA", [-3.9, 7.8, 22.5, 3.8, 1.0, 1.4, 62]), TB = TU("TB", [-6, 24, 19, 2, 2, 1, 70]);
const SB2 = TU("SB2", [5, 7.1, 20.2, -5.8, 2, 1.7, 66]);
const DR = TU("DR", [0.3, 2.3, 20, 2, 12, 7, 3.0, 58]); // (Lake Mead fix 9: at the end of the swing the nose sat in the captions over empty water) closer, aimed higher: the nose runs into the bottom fifth // (Lake Mead fix 8: the bomber sat in the caption band over an empty lower quarter) closer, aimed at the plane
const RZ = TU("RZ", [-1.8, 12.3, 13, 22.9, -2.4, -2, 3, 0, 62]); // (Lake Mead fix 7: engine 3's prop ran out of the left edge at the start) shifted left
const MB = TU("MB", [3.2, 2.2, 2.6, -0.2, 52]); void MB;
const MB2 = TU("MB2", [-1.25, 0.9, 2.25, 0.12, -0.35, -0.45, 50, 0.1, -0.05, -0.15]); // (Lake Mead fix 13: a frame filled edge to edge with zigzag shells read as a chevron print and showed nothing of what they cover) 2.7 m off the engine's face, from ahead, outboard and above (offsets from WR_ENG3F): the round cowling, its lip, the hub and the broken blade stubs, heaped with shells 6 cm long, the wing behind // (Lake Mead fix 12: the crust read as popcorn or cork at phone size) right up to the cowling's top and outboard flank, about half a metre off: its real shells (b29 macro) one by one, each a dark striped D-shaped dome big on screen // (Lake Mead fix 11: 2.7 m under the cowling the shells filled the frame like leaves) the same line as A, half as far
const RB = TU("RB", [-3, 0, 0, -2, 0, 62]);
const RA = TU("RA", [3.6, -2.2, 3.0, 1.3, 0.8, 3.6, -4.5, -2.5]); // (Lake Mead fix 15: the captions ran across the three men) A looks down 44 degrees from 3 m: the men end above 58 %, the near tube runs under the captions into the bottom fifth; was [3.6, -0.6, 3.5, ..] // (Lake Mead fix 14: B looked down from 3.3 m, its top 45 % empty haze and the pair low left) B low at head height, level: the far shore and sky close the top, the pair centred; was [.., 3.3, -0.7, 3.3, .., -3] // (Lake Mead fix 11) A: the near raft a little left, the man in white clear of the Like column; was -3
const T2A = TU("T2A", [0.0, 0.5, 0.5, 40, 12, 0.25, 0.05]); // (Lake Mead fix 15) + the side men's place along the view, their hands' offset on the side tubes; // (Lake Mead fix 11) rafts A: the captain's place in the raft (across, along the view), the side men's distance out, the far raft's bearing and distance
// Lake Mead fix 8 tuning: hook A (oblique off the left rear quarter), today A/B, shallow's orbit, raise's rise (front-left
// quarter), the fin's crane, found B, the arm's arc, the end card's hold
const HK = TU("HK", [8.6, 3.2, 27.5, -2.5, -2.5, -3.0, 60]); // (Lake Mead fix 10: shots 1, 21 and 23 were the same low right-front-quarter view) low off its left front quarter, rising, the wings past both edges // (Lake Mead fix 8b: from high off the left rear the wreck still read as a cross) low off its right side: the bomber in profile on the bed
const TA8 = TU("TA8", [-21, 8, 37, -1, -1.0, 4, 60]) /* (Lake Mead fix 12: from 11 m up, 35-40 degrees down to the nose, the wreck read as an X) low off its right front quarter, about 9-12 degrees down */, TB8 = TU("TB8", [-46, 23.2, 36, -3, -0.5, 4, 60]); // (Lake Mead fix 9: from a high quarter the wreck read as an X, 18 % of the frame) low off its right front quarter, the whole plane in profile above the captions, the fallen fin by the tail
const SH8 = TU("SH8", [-7.9, 4.6, -42.2, 5.0, -4.5, 6.0, 60, -5.4, 6.6, -38.8, 5.0, -4.2, 6.0, 60]); // (Lake Mead fix 10: the same view as shots 1 and 21B) low off its right rear quarter, craning up and in, the wings past both edges, the fallen fin by the tail // (Lake Mead fix 9: 13 % of the frame and the camera hardly moved) the camera arcs a quarter turn from its right front quarter to abeam, the whole plane above the captions
const RZ8 = TU("RZ8", [3.0, 3.6, 22.0, -1.0, 1.8, 8, 3.4, 4.8, 21.5, -1.0, 1.6, 8, 60]); // (Lake Mead fix 13: head-on from 13 m the wreck was a tenth of the frame over bare bed, its glazed nose the biggest thing, a pineapple) close (8 m) a little off the nose to its left and a little above it (about 15 degrees down): the crusted nose low in the middle, the fuselage's top running back up to the tail stub on the right, the wings past both edges, the one engine on the left, rising // (Lake Mead fix 10: from high off the nose it read as a cross) low head-on off its nose, rising toward the surface, the wings past both edges // (Lake Mead fix 9: a slow creeping rise for 2 s) a real arc across the nose from its left front quarter to its right, rising
const FN9 = TU("FN9", [9, 10.5, -37, 0, -1.2, -16, 52]); // (Lake Mead fix 9: the fuselage ran off the left edge with the tail inside) ends low behind the tail on its left, the wings past both edges, the nose inside
const TH = TU("TH", [-0.4, 0.8, 1.0, 50]);
const FN8 = TU("FN8", [-2, 10, -38, 0.6, 0.5, -18, 60]); // (Lake Mead fix 9: from straight above the tail read as a cross and the crane barely moved) from low behind the tail, arcing round to its left // (Lake Mead fix 8b: the crane ended on a stabilizer cut by the left edge) a shorter crane
// Lake Mead fix 11 (agent F): 21B, 23 and the end of 25 low (the wreck from a high quarter read as an X; 23 was 9 % of the frame
// and nearly still). Each is pos x y z, look x y z, fov (deep set); two cameras where the shot moves
const TB11 = TU("TB11", [7.5, 7.0, 22.5, 0.5, 0.2, 11.5, 56, 7.9, 7.4, 23.2]); // (Lake Mead fix 15: the whole crusted plane a far profile 12 % of the frame high over a bare lower half) close on the crusted nose off its left front quarter, from about 13 m: the glazed nose with its panes through the crust big above the captions, the engine on its wing behind, the fuselage running out of the right edge (about half the frame); easing back along the view; was [-57, 11.5, 16, 1, -5.5, -0.5, 64, -55.5, 12, 17.5] // 21B: low off its right side, about 8 degrees down to the wreck: the whole crusted bomber in profile, nose to the right, the fallen fin by the tail
const SH11 = TU("SH11", [9.4, 13.6, 25.8, -2, 1, -3, 58, 11.2, 13.8, 24.9, -2, 1, -3, 58]); // (Lake Mead fix 15 Y: from over the right wing the near tailplane and wing were a flat brown slab across the bottom third, the fuselage off the right edge) raised (about 24 degrees) off its left front quarter, the side no other wreck shot uses: the whole crusted plane, glazed nose low on the left in the bottom fifth, the fuselage running up to the jagged stub under the pill, the wings past both edges, the engine on the far wing // (Lake Mead fix 14: raised 30 degrees from straight behind, the same picture as shot 25 two shots later, the plane a cross) from over the right wing by the fuselage, looking back along the crusted fuselage to the torn tail stub, about 6 degrees down, sliding aft: the wing in the foreground, the fuselage running away to the tail, the fallen fin small beyond it; was [0, 9.3, -44.5, -2, -1.8, -8, 50, -14.0, 14.5, -51.9, 0, -1.8, -10, 50] // 23: low behind the tail (about 8 degrees down), arcing round to its right rear quarter and rising (about 16 m, 8 to 12 degrees down), on a narrower lens (fov 50): the fuselage about 14 % of the frame high, the wings past both edges, the stabilizers and the fallen fin whole above the captions (closer in, the fin lying behind the tail ran into the captions or out of the edge; higher up, the wreck read as an X)
const FN11 = TU("FN11", [3.0, 1.7, -34.2, -1.3, -1.0, -18, 56, 2.6, 1.65, -33.0, -1.1, -1.0, -17.8, 56]); // (Lake Mead fix 14: the same raised rear view as shot 23, the fin low on the caption line) low behind the fallen fin, a metre and a half off the bed and pushing in: the fin big in the middle above the captions, the torn tail stub behind it; was [-1, 8.5, -38, 0.6, 0, -18, 60, 7, 6.5, -40, -1, -2, -14, 52] // 25: from low behind the tail, craning down round to its left, ending about 14 degrees down to the fallen fin (it was 25-30)
export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // There's a B-29 bomber at the bottom of Lake Mead...: today, from high off its nose on the left, the whole crusted plane on
  // the silt above the captions: the glazed nose, the long fuselage, the long straight wings, the fallen fin by the tail
  hook: (s, f) => { const w2 = HOOK_WHIP();
    // the second picture: high over today's shrunken lake, the arm of blue water between the desert hills with its pale bathtub
    // ring, the wreck's dark shape under the water (Lake Mead review 3: the first 3 s were only two pictures)
    // (Lake Mead review 4: the top-down picture cut a shore blob at its corner, and "today" repeated it) an oblique high view up
    // the arm: the blue water winding between the desert hills, its pale bathtub ring on both banks
    if (f >= w2) { const z0 = STOP_Z - 330, z1 = STOP_Z + 260;
      return { light: "today", dof: 0, focus: Lk(midX(z1), WATER_NOW, z1), shadowR: 400, glare: 0,
      // (Lake Mead fix 6: an empty lower half of water) lower, over the +x bank: the pale ringed bank in the bottom of the frame
      cam: move({ pos: Lk(220, WATER_NOW + 70, z0), look: Lk(midX(z1), WATER_NOW - 30, z1), fov: 56, roll: 0.02 }, { pos: Lk(219, WATER_NOW + 68, z0 + 6), look: Lk(midX(z1), WATER_NOW - 30, z1), fov: 56, roll: -0.01 }, f, w2, s.b),
      subjects: [["the lake", Lk(midX(z1), WATER_NOW, z1), 30]] }; }
    // the first: today, from high off its nose on the right, the whole crusted plane on the silt above the captions, the broken
    // fin lying flat on the bed behind the tail
    // (Lake Mead fix 6: bare silt filled the lower half) a low mound of crusted stones on the bed near the lens fills the bottom fifth
    // (Lake Mead fix 6: a small wreck over bare silt) high behind its tail, close: the crusted plane running up the frame from the
    // fallen fin in the bottom fifth to the glazed nose, its long wings out past both edges (a deliberate close crop)
    // (Lake Mead fix 8: from straight behind and high, the fuselage up the frame and the wings across it read as a brown cross)
    // (Lake Mead fix 8b: from high off its left rear quarter it still read as a cross) low off its right side: the whole crusted
    // bomber in profile on the bed, nose to the right, the fallen fin by the tail; crusted stones near the lens
    const h0: Shot = { pos: Dp(HK[0], HK[1], HK[2]), look: Dp(HK[3], HK[4], HK[5]), fov: HK[6], roll: 0.02 };
    return { light: "shallow", dof: 0, focus: WR_MID, wreck: MUSSEL, planeCrop: true, fore: foreAt(h0, 0.15, MOUND),
      cam: move(h0, { pos: Dp(HK[0] + 3.6, HK[1] + 2.2, HK[2] + 0.9), look: Dp(HK[3], HK[4], HK[5]), fov: HK[6], roll: -0.01 }, f, 0, w2),
      subjects: [["the bomber", WR_MID, 4]] }; },
  // ...and everyone on board walked away.: 1948, the five men safe in their two rafts on the calm lake
  rafts: (s0, f) => { const [i, s] = beat(s0, f, [gs(Wc(0, "away."))]);
    // (Lake Mead fix 6: the men were 8 % of the frame over a lower half of empty water) A: close and a little above the near
    // raft, the three men big across the frame, the raft's yellow tube running into the bottom fifth, the second raft beyond;
    // B (on "away."): low beside the second raft, Rico and Burns big, the first raft behind them
    const cp0 = i === 0 ? Lk(PX + 22, RA[0], STOP_Z - 17) : Lk(PX + 20, RA[3], STOP_Z - 6), lk0 = i === 0 ? aim(cp0, -10.5, 2.8, 6, RA[1]) : aim(cp0, -6, -8, 6, RA[4]);
    const cam = mv(s, f, { pos: cp0, look: lk0, fov: 54, roll: 0.02 }, { pos: add(cp0, -0.25, -0.05, 0.15), look: lk0, fov: 54, roll: -0.02 });
    // one raft near and lower in the frame, the other further and higher, the men in each facing the other raft, smiling: safe
    const R = i === 0 ? stageRafts(cp0, lk0, f, [[RA[6], RA[2]], [T2A[3], T2A[4]]], [true, false], "smile") : stageRafts(cp0, lk0, f, [[-40, 12], [RA[7], RA[5]]], [true, false], "smile");
    // (Lake Mead fix 11: the same three men in a row, front-on, hands in laps, as in shots 14 and 16) A: one raft alone, the men
    // round the raft in a triangle, each doing something: the captain at its far side waves to us, the man in olive holds on to
    // the near tube, the man in white throws both hands up
    if (i === 0) restage(R, 0, cp0, { madison: [T2A[0], T2A[1], { mode: "sit", wave: 1 }], hesler: [-T2A[2], T2A[5], { mode: "sit", look: 0.4, hold: [[-0.82, T2A[5] + T2A[6]], [-0.25, T2A[5] - 0.35]] }],
      simeroth: [T2A[2], T2A[5] + 0.05, { mode: "sit", wave: 1, look: -0.3, hold: [[0.85, T2A[5] + T2A[6]]] }] }); // (Lake Mead fix 15: the captions ran across the three men's bodies and hands) the side men sit further back and hold the side tube or their lap, not the near tube, so with the camera looking down more steeply the men end above the captions and the near tube carries them // (Lake Mead fix 14: his inner raised hand ended on the captain's mouth) one wave on his own outer side, the other hand on the near tube
    // (Lake Mead fix 11: Rico and Burns sat idle facing each other) B: Burns waves
    else restage(R, 1, cp0, { burns: [0.5, 0, { mode: "sit", wave: -1 }] });
    const near = R.rafts[i === 0 ? 0 : 1];
    return { light: "lake", dof: 0.15, focus: add(near.p, 0, 0.9, 0), rafts: R.rafts, people: R.people, cam,
      subjects: [["the crew", add(near.p, 0, 0.8, 0), 0.5]] }; }, // the other raft is out of frame in both pictures (fix 6)
  // You see, on July 21, 1948, this Superfortress...: the B-29 high over the lake and the desert, the camera flying with it
  fly: (s0, f) => { const [i, s] = beat(s0, f, [gs(Wc(1, "1948,"))]), z = -1500 + V_PLANE * t(f - s0.a), q = fly(z, 160, 0.02, -0.05), u = u01(s, f), c = planeAt(q);
    // (Lake Mead fix 6: the plane 10 % of the frame over empty water, one setup 2.8 s) A: high off its nose's right quarter, close,
    // the glazed nose in the bottom fifth, the fin up by the date stamp's foot; B (on "1948"): low ahead on its right, the nose big
    return { light: "lake", dof: 0, focus: c, shadowR: 120, plane: q, planeCrop: true,
      cam: i === 0 ? pc(q, [13.0 - 0.8 * u, 21.9 - 0.6 * u, 26.5 - 0.8 * u], [-1.7, 1.3, 1.0], 56, 0.03 - 0.04 * u) : pc(q, [5.5 + 0.6 * u, 5.5, 24.0 - 0.6 * u], [-2.8, 0.3, 1.0], 56, -0.02 + 0.03 * u),
      subjects: [["the bomber", c, 5]] }; },
  // ...was flying a secret navigation test.: inside the glazed nose, the civilian scientist standing on the cabin floor at his
  // instrument, both hands on it, its SECRET plate toward us, the lake far below through the glass
  secret: (s, f) => { const SIM = C(-0.6, 0, 1.05), i = 0;
    // (Lake Mead review 4: the near arm read as a strap across his chest, no hand on the box, no instrument to read) the scientist
    // in profile at his instrument, both hands on its knobs; its face square to the camera with the compass card and the SECRET
    // plate; the sky and the lake far below through the glazing behind him
    return { light: "cabin", dof: 0.25, focus: head(SIM), cabin: true, alt: 4200, noPanel: true /* (Lake Mead fix 11: the pilots' panel crossed the bottom-right corner, cut by two edges) */,
      // (Lake Mead fix 7: in B a sliver of his head poked in at the top right) B is the instrument alone, close and whole
      people: i === 0 ? [P("simeroth", SIM, "smile", 0, { onBoard: true, noCast: true, side: { phase: 0, mirror: true, stand: true, carry: C(-0.48, 1.45, 1.42), carry2: C(-0.48, 1.45, 1.58) } })] : [],
      // (Lake Mead fix 6: one setup 2.1 s) B (on "navigation test"): close on the instrument under his hands, its SECRET plate
      // (Lake Mead fix 7: his nose and the back of his head touched the right edge; in B a sliver of his head poked in at the top
      // right and the SECRET plate ran out of the left edge with its right end inside) A: the camera turned toward him, his whole
      // head inside; B: the instrument board whole in frame, from further left so his head is well out to the right
      // (Lake Mead fix 8: the instrument-only picture was 25 frames after a 25-frame first picture, and its SECRET plate sat under
      // the caption) one picture: the camera pushes in on him at his instrument, the SECRET plate above the captions throughout
      cam: i === 0 ? mv(s, f, { pos: C(SS8[0], SS8[1], SS8[2]), look: C(SS8[3], SS8[4], SS8[5]), fov: SS8[6], roll: 0.0 }, /* (Lake Mead fix 8b: his head was cut by the right edge and touched the top band) wider, aimed higher and toward him */ { pos: C(SE8[0], SE8[1], SE8[2]), look: C(SE8[3], SE8[4], SE8[5]), fov: SE8[6], roll: 0.01 })
        : mv(s, f, { pos: C(SE[3], SE[4], SE[5]), look: C(-0.45, SE[6], SE[7]), fov: SE[8], roll: 0.0 }, { pos: C(SE[3] - 0.04, SE[4], SE[5] + 0.02), look: C(-0.45, SE[6], SE[7]), fov: SE[8], roll: 0.01 }),
      subjects: i === 0 ? [["the scientist", head(SIM), 0.25], ["the instrument", C(-0.4, 1.05, 1.62), 0.2]] : [["the instrument", C(-0.4, 1.05, 1.62), 0.2]] }; },
  // Then the pilots dropped low over the lake.: from the water on its right, the bomber coming down out of the sky
  drop: (s0, f) => { const u = u01(s0, f), z = -1300 /* (Lake Mead fix 11) further down the arm, over the smoothed shore */ + V_PLANE * t(f - s0.a), h = 128 - 106 * smooth(u * 1.05), q = fly(z, h, -0.16 * (1 - smooth(u * 1.2)) - 0.03, 0.03 * Math.sin(u * 3)), c = planeAt(q);
    // abeam on its right and a little ahead (every flying shot keeps it flying screen left; Lake Mead review 3: head-on it broke
    // screen direction): the camera comes down less than the plane, so the bomber sinks from the sky to low over the water
    // (Lake Mead fix 6: the plane 8 % of the frame) chasing it close from behind its right side, a little above: the tail in the
    // bottom fifth, the plane flying away up the frame toward the far shore as the lake rises under it
    return { light: "lake", dof: 0, focus: c, shadowR: 160, plane: q, planeCrop: true, bank: 0 /* (Lake Mead fix 11: from above, the bank's mirror hung under the near shore in drooping tongues with shards on the water) */,
      // B (on "the lake"): low ahead on its right, the glazed nose big, the plane skimming the water
      // (Lake Mead fix 7: the second picture on "the lake" was only 19 frames) one picture: the camera swings round the plane as it
      // comes down, from close behind its tail out over its right wingtip to low ahead on its right, the nose big over the water
      cam: dropCam(q, u), subjects: [["the bomber", c, 5]] }; },
  // They thought they were hundreds of feet up.: from behind the pilot's right shoulder, the two pilots side-on in their seats
  // facing the nose, hands on their wheels, the instrument panel in front of them and the glazed nose and the lake beyond
  // (Lake Mead review 2: seen from the nose, facing the camera with the dome behind them, they read as sitting backwards)
  pilots: (s, f) => { const { MF, HF } = pilotsSide(), wm = C(0.55, 1.0, -0.125), wh = C(-0.55, 1.0, -0.125); // (Lake Mead fix 12: the captions sat across their hands) the hands on the top of the wheels' rims, as in the verdict shot
    return { light: "cabin", dof: 0.2, focus: L3(head(MF, 1.15), head(HF, 1.15), 0.5), cabin: true, cabinWide: 2.4, alt: 400, noPanel: true /* (Lake Mead fix 11: wider, the main panel's end stood cut in the bottom-left corner; the side console stays) */,
      people: [P("madison", MF, PILOT_FACE, 0, { onBoard: true, seated: true, noCast: true, side: { phase: 0, mirror: PILOT_MIRROR, sit: true, carry: wm } }),
        P("hesler", HF, PILOT_FACE, 0, { onBoard: true, seated: true, noCast: true, side: { phase: 0, mirror: PILOT_MIRROR, sit: true, carry: wh } })],
      cam: mv(s, f, { pos: C(PI6[0], PI6[1], PI6[2]), look: C(PI6[3], PI6[4], PI6[5]), fov: PI6[6], roll: -0.02 }, { pos: C(PI6[0] - 0.04, PI6[1] - 0.01, PI6[2] - 0.05), look: C(PI6[3], PI6[4], PI6[5]), fov: PI6[6], roll: 0.02 }), // (Lake Mead fix 12: the captions sat across the captain's hands on his wheel and the throttles) PI6 // (Lake Mead fix 6: the pilots 15 % of the frame) closer // aimed low so the hands on the wheels ride above the captions (Lake Mead review 4) // ahead on the captain's side: the two side by side across the frame, the co-pilot's head clear of the captain's brim (Lake Mead review 3)
      subjects: [["the pilot", head(MF, 1.15), 0.25], ["the co-pilot", head(HF, 1.15), 0.25]] }; },
  // But the lake was smooth as glass...: alongside, low over the mirror-calm water, the bomber big, flying screen left
  glass: (s, f) => { const u = u01(s, f), z = -330 + V_PLANE * t(f - s.a), q = fly(z, 4.2, 0, 0.01), c = planeAt(q);
    // from its right, a little ahead and above, low over the water: the bomber flying screen left, its mirror image under it in
    // the glassy water, the far shore and the hills on the horizon (Lake Mead review 3: from above, plane on blue read as sky)
    // (Lake Mead fix 6: the plane 4 % of the frame over empty water) high over its right side, close: the plane across the frame,
    // its shadow right under it on the glassy water that mirrors the clouds
    return { light: "lake", dof: 0, focus: c, shadowR: 160, rip: 0.03, plane: q, planeCrop: true, cam: pc(q, [24, 12 - 1 * u, 17 - 1.5 * u], [-2, -1.5, 1], 60, 0.01), subjects: [["the bomber", c, 5]] }; }, // the camera just over the water: the mirror image sits right under the plane, its own shape turned over (Lake Mead review 4)
  // ...and with the glare, they couldn't tell where the water was.: the crew's own view out of the glazed nose, low over the
  // lake (from the bombardier's place, so no dial is half in frame), and ahead the sun's glare blazing off the water so the water and the sky run together
  glare: (s0, f) => { const [i, s] = beat(s0, f, [gs(Wc(3, "tell"))]), u = u01(s0, f), O: V3 = Lk(midX(-200) + 4, 7.5 - 1.2 * u, -200 + V_PLANE * t(f - s.a)), cp = add(O, 0.0, 0.95, 1.8);
    // (Lake Mead fix 6: "they couldn't tell" with no pilot on screen) B (on "tell where the water was"): over the captain's right
    // shoulder, the co-pilot beside him, the glare blazing through the glass ahead of them
    // (Lake Mead fix 7: the captain faced the camera with his back to the glare, over an empty brown box) from behind his right
    // shoulder: the captain side-on, facing the nose, hands on his wheel, staring into the white glare blazing off the water
    // ahead of him through the glazing; the panel under his hands in the lower frame, the side console left out
    if (i === 1) { const MF = add(O, 0.55, 0, -0.62), cb = add(O, GL[0], GL[1], GL[2]), gw = add(O, GL[7], -O[1], GL[8]);
      return { light: "cabin", dof: 0, cabin: true, cabinAt: O, cabinWide: 2.4, noConsole: true, alt: 300 - 30 * u, rip: 0.25, glare: 6, glareSun: glareOn(cb, gw), glow: { p: add(O, GL[9], GL[10], GL[11]), r: GL[12] * (1 + 0.08 * Math.sin(u * 7)) },
        people: [P("madison", MF, PILOT_FACE, 0, { onBoard: true, seated: true, noCast: true, side: { phase: 0, mirror: PILOT_MIRROR, sit: true, carry: add(O, 0.6, 1.04, -0.14) /* (Lake Mead fix 13) on the rim's top, not inside it */ /* (Lake Mead fix 12: the captions sat across his hands) on the top of the wheel's rim */, carry2: add(O, GB8[0], GB8[1], GB8[2]) /* (Lake Mead fix 13: his near hand lay on his belly) the other hand on the rim too */ } })],
        cam: { pos: cb, look: add(O, GL[3], GL[4], GL[5]), fov: GL[6], roll: 0.02 * Math.sin(u * 3) }, focus: add(O, 0, 0, 30),
        subjects: [["the pilot", head(MF, 1.15), 0.25]] }; }
    // (Lake Mead fix 6: the crew's view had a third of bare cabin floor) A: close behind the bomber, low over the lake, flying
    // straight into the sun's glare blazing off the water ahead, the water and the sky running together
    const q = fly(O[2] + 1.3, O[1], 0, 0.01), ca = pc(q, [2.5, 4.2 - 0.4 * u, -25], [0, 3.6, 15], 58, 0.01);
    return { light: "lake", dof: 0, shadowR: 160, plane: q, planeCrop: true, rip: 0.25, glare: 3.2, glareSun: glareOn(ca.pos, add(q.p, 0, -q.p[1], 90)),
      cam: ca, focus: add(O, 0, 0, 30), subjects: [["the bomber", planeAt(q), 5], ["the glare on the water", add(q.p, -8, -q.p[1], 90), 3]] /* (Lake Mead fix 10: the check point straight ahead sat behind the fin) */ }; },
  // Their altimeter may have been off, too.: the altimeter, close and square on, reading a few hundred feet and drifting down
  altim: (s, f) => { const u = u01(s, f), AC = PNL(0.3, 0.56, -0.084), Uc = Math.cos(PANEL_RAKE), Us = Math.sin(PANEL_RAKE);
    const at = (d: number): V3 => add(AC, PANEL_N[0] * d, PANEL_N[1] * d + 0.03 * Uc, PANEL_N[2] * d + 0.03 * Us), lk = add(AC, 0, -0.07 * Uc, -0.07 * Us);
    return { light: "cabin", dof: 0.4, focus: AC, closeup: true, cabin: true, alt: 380 - 40 * u,
      cam: mv(s, f, { pos: at(0.82), look: lk, fov: 64, roll: 0.0 }, { pos: at(0.78), look: lk, fov: 64, roll: 0.0 }),
      subjects: [["the altimeter", AC, 0.05]] }; },
  // The official verdict was pilot error.: the pilot, closer, side-on at his wheel, the same face as in the pilots' shot (one face
  // per person per scene), his head well above the captions
  verdict: (s, f) => { const { MF } = pilotsSide(), hd = head(MF, 1.15), wm = C(...(TU("LM_VW", [0.55, 1.0, -0.125]) as V3)) /* (Lake Mead review 12: the hand ended in mid-air under the caption) on the top of the wheel's rim as seen here, above the caption */;
    return { light: "cabin", dof: 0.5, focus: hd, closeup: true, cabin: true, cabinWide: 2.4, alt: 330,
      people: [P("madison", MF, PILOT_FACE, 0, { onBoard: true, seated: true, noCast: true, side: { phase: 0, mirror: PILOT_MIRROR, sit: true, carry: wm } })],
      cam: mv(s, f, { pos: add(hd, 1.9, 0.3, 0.6), look: add(hd, 0, -0.04, 0.12), fov: 52, roll: 0.02 }, { pos: add(hd, 1.86, 0.29, 0.58), look: add(hd, 0, -0.04, 0.12), fov: 52, roll: -0.01 }), // (Lake Mead fix 10: the pill's edge sat on his cap) aimed higher: a clear gap under the pill // the cap well under the name pill and its tail (Lake Mead review 3)
      subjects: [["the pilot", hd, 0.25]] }; },
  // At about 230 miles an hour...: alongside the bomber, its props a few feet off the water, racing
  speed: (s, f) => { const q = crashPose(f, [true, true, true, true]), c = planeAt(q), u = u01(s, f);
    // ahead of it on its right, a little above: the bomber racing at us a few feet off the water
    // the camera low over the glassy water, the plane's soft shadow on the water right under it
    return { light: "lake", dof: 0, focus: c, shadowR: 90, rip: 0.05, shade: 0.75 /* (Lake Mead fix 12: the mirror image read as a see-through ghost of a second plane under glass, three rounds) no mirror: a soft dark shadow on the water under it */, plane: q, planeCrop: true, cam: pc(q, [3.3 + 0.8 * u, 3.3, 23.6 - 1.0 * u], [0, 1.95, 0], 56, 0.02), subjects: [["the bomber", c, 5]] }; }, // (Lake Mead review 12: the fin tip sat 20 px under the 230 MPH stamp, which cannot go higher) aimed higher: the plane lower, a clear gap under the stamp
  // ...the bomber hit the lake.: from above on its right, flying with it: open water all round, its belly hits, spray thrown up
  hit: (s, f) => { const q = crashPose(f), c = planeAt(q), cz = crash(f).z;
    // from behind its right wing, flying with it: its belly hits, ploughs, skips once and comes down again in the spray
    // (Lake Mead review 4: it never touched the water; streaks ran through the fuselage) from abeam on its right, a little
    // ahead: the belly down in the water in a ragged collar of foam while it ploughs, the bursts thrown up behind it
    const wet = inWater(f);
    // (Lake Mead recheck 5: the burst where it came down after the skip stood alone behind the tail as a floating patch of
    // streaks) no burst behind it here: the collar round the belly carries the spray
    return { light: "lake", dof: 0, focus: c, shadowR: 140, plane: q, spray: sprayAt(f)!.map((sp) => ({ ...sp, k: -1 })) /* (Lake Mead fix 8: the burst behind the tail read as a beam of light) the collar carries the spray */, wake: f < SKIP_B() ? undefined : { ...wakeAt(f)!, s: 0.55 } /* (Lake Mead fix 8: seen from high off the nose, the fresh wake's streaks fanned up from the tail like a beam) */, loose: looseAt(f), rip: 0.3, collar: collarAt(f),
      hull: wet && f < SKIP_B() ? { a: [PX, cz - 9.5] /* (Lake Mead fix 15 Y: seen from high behind, the foam's rounded end drew a white ring round the tail) the end under the fuselage */, b: [PX, cz + 13], r: 1.3, s: 1 } : undefined, // (Lake Mead fix 11: in B the hull foam's lumps read as cotton-ball puffs trailing the plane) B: the collar alone
      // (Lake Mead fix 6: the plane 8 % of the frame over empty water, one setup 2.5 s) A: high off its nose's right, close, the belly
      // hitting in its collar of spray, the nose in the bottom fifth; B (on "It skipped"): chasing close behind its right side
      // (Lake Mead fix 7: the nose ended at 76 % over empty water) A tilted so the glazed nose reaches into the bottom fifth
      planeCrop: true, cam: kick(f < SKIP_B() ? { pos: Lk(PX + HA[0], HA[1], cz + HA[2]), look: Lk(PX + HA[3], HA[4], cz + HA[5]), fov: HA[6], roll: -0.02 } : { pos: Lk(PX + HB8[0], HB8[1], cz + HB8[2]), look: Lk(PX + HB8[3], HB8[4], cz + HB8[5]), fov: HB8[6], roll: 0.02 }, f, HIT_F(), 1.0), subjects: [["the bomber", c, 5]] }; },
  // ...tore off three engines, and slid to a stop.: from high ahead of it on its right, the plane skiing toward us and slowing to
  // a stop, the three torn-off engines tumbling on the water behind it (higher in the frame, clear of the captions)
  engines: (s, f) => { const q = crashPose(f), c: V3 = [PX, 1.5, crash(f).z], le = looseAt(f), cz = crash(f).z, u = u01(s, f);
    // from high over its right side, looking down (Lake Mead review 3: the same view as the hit a little further back): the plane
    // skiing screen left and slowing to a stop, the three torn-off engines thrown off and down into the water within a second,
    // lying half sunk in rings of foam
    return { light: "lake", dof: 0, focus: c, shadowR: 160, plane: q, spray: sprayAt(f)!.map((sp) => ({ ...sp, k: -1 })), wake: { ...wakeAt(f)!, s: 0.55 }, loose: le, splash: splashAt(f), collar: collarAt(f),
      hull: { a: [PX, cz - 13], b: [PX, cz + 8], r: 1.4, s: 0.9 }, // (Lake Mead fix 9: the foam round the nose end drew big ring arcs under the lens in B) the collar along the sides only
      // (Lake Mead fix 6: empty water filled the lower 40 %, one setup 2.1 s) A: high off its right side, close, the plane across the
      // frame with the engines thrown off behind it; B (on "and slid to a stop"): low ahead on its right, the nose sliding in big
      planeCrop: true, cam: kick(f < gs(Wc(6, "and"))
        /* (Lake Mead fix 9: A, from straight above, read as a cross; the engines sat in rings of dashes) A (fix 14 W): off its right
           side, the plane skiing screen left with the three torn engines tumbling beside it */
        ? { pos: Lk(PX + EC[0] - 1.5 * u, EC[1], cz + EC[2]), look: Lk(PX + EC[3], EC[4], cz + EC[5]), fov: EC[6], roll: 0.02 } // (Lake Mead fix 14 W) easing in a little
        /* (Lake Mead fix 9: B had big ring arcs under the lens) B: low ahead, the nose sliding in */
        : { pos: Lk(PX + EB[0], EB[1], STOP_Z + EB[2]), look: Lk(PX + EB[3], EB[4], STOP_Z + EB[5]), fov: EB[6], roll: -0.01 }, f, TEAR_F(), 0.6),
      subjects: [["the bomber", c, 6], ...(f < gs(Wc(6, "and")) ? le.map((e, i) => [`engine ${i + 1}`, add(e.p, 0, 0.6, 0), 2.8] as [string, V3, number]) : [])] }; },
  // All 5 men got into 2...: from high off the rafts, both rafts side by side on the water by the floating bomber, the five men
  // seated in them, worried, looking back at the plane they just left
  rafts2: (s, f) => { const u = u01(s, f), q = line(STOP_Z, -0.9 - 0.5 * u, -0.06 - 0.04 * u, 0.03, { engines: TORN, prop: 0 });
    // (Lake Mead review 4: the same set-up as the first rafts shot) low over the water and close: the near raft big on the left,
    // the far raft smaller on the right, both whole, the five men worried
    // (Lake Mead fix 6: the men were 8 % of the frame over empty water) higher and close: the near raft big and low, its tube
    // running into the bottom fifth, the far raft just behind it and higher, all five men's heads clear of each other
    // (Lake Mead fix 8: the near raft overlapped the far one and the far one was cut by the right edge) higher, the far raft
    // further off and higher in the frame, whole, clear of the near men's heads
    // (Lake Mead fix 12: the same three men in a row front-on in the same raft as shots 2 and 16, the captain's arm out into
    // the air behind the olive man's head) over the shoulder: low beside the second raft, Burns big and side-on in front on
    // the left, hands on his knees, looking across the water at the first raft; there the captain sits at the front
    // with both hands on the tube, the men in olive and white behind him look across (a wave ran up to the captain's cap); Rico
    // is out of frame
    const cp0 = Lk(PX + R2[0], R2[1], STOP_Z + R2[2]), lk0 = aim(cp0, -1, R2[3], 6, R2[4]);
    const cam = mv(s, f, { pos: cp0, look: lk0, fov: R2[9], roll: 0.0 }, { pos: add(cp0, -0.12, 0.03, 0.12), look: lk0, fov: R2[9], roll: 0.015 });
    const R = stageRafts(cp0, lk0, f, [[R2[5], R2[6]], [R2[7], R2[8]]], [false, true], "firm");
    restage(R, 0, cp0, { madison: [R11[0], -0.3, { mode: "sit", look: -0.3, hold: [[R11[0] - 0.4, -0.92], [R11[0] + 0.4, -0.92]] }],
      hesler: [-R11[1], 0.4, { mode: "sit", look: -0.4, wave: 2 }], simeroth: [R11[1], 0.4, { mode: "sit", look: -0.4, hold: [[R11[1] + 0.55, 0.25]] }] }); // (Lake Mead fix 14) each with an action: Hesler waving both arms, Simeroth gripping the side
    restage(R, 1, cp0, { burns: [R2[10], R2[11], { mode: "sit", look: -0.3, hold: [[R2[10] + 0.5, R2[11] - 0.15]], wave: 1 }], rico: [R2[12], R2[13], { mode: "sit", look: 0.3, hold: [[R2[12] - 0.5, R2[13] - 0.15]] }] }); // (Lake Mead fix 15: side by side, Rico's wave landed on the far raft's man in white) Burns waves, his other hand on the side tube; Rico holds the side tube on his side // (Lake Mead fix 14: nose to nose doing nothing) Burns gripping the tube, Rico waving to the first raft // (Lake Mead fix 13: only four men showed for "all 5 men") Rico back in frame at the near raft's other end, facing Burns and the first raft between them
    void q; // the bomber is behind the camera: looking back down its wake (Lake Mead review 3 by eye: the bomber whole would make the men tiny)
    return { light: "lake", dof: 0, bank: 0, focus: add(R.rafts[0].p, 0, 0.8, 0), rafts: R.rafts, people: R.people,
      cam, subjects: [["the crew", add(R.rafts[0].p, 0, 0.9, 0), 0.5]] /* (Lake Mead fix 14) the far raft's five-men count is the subject; the near pair now sits under the lens below the captions (faces at 75-85 %, clear of the caption band by eye), so no subject point on them */ }; },
  // ...life rafts and watched their plane sink.: lower and further round, the two rafts on the left of the frame, the men turned
  // side-on to the right, all looking at the bomber's tail and tall fin standing up out of the water as it goes down nose first
  // (Lake Mead review 3: they faced away from the fin, and the fin stood behind the captain's head)
  watch: (s0, f) => { const i = 0, s = s0, uu = u01(s0, f), /* (Lake Mead fix 8: the second picture was 23 frames, a flash, and Burns turned his back to the fin) one picture */ q = line(STOP_Z, -5.4 - 1.4 * uu, -0.36 - 0.05 * uu, 0.04, { engines: TORN, prop: 0 }), T = Lk(PX, 3.5, STOP_Z - 14.5);
    // (Lake Mead fix 6: small men over a lower half of empty water) A: high and close behind the near raft's quarter, the three
    // men big and side-on facing the fin, the raft's tube into the bottom fifth, the second raft beyond them, the fin standing
    // up on the right; B (on "plane sink"): low beside the second raft, Rico and Burns side-on looking at the fin going down
    // (Lake Mead fix 7: the men had their backs to the fin standing behind them; the raft ended at 72 % over empty water) the fin
    // to the right of the men and nearer, the men side-on facing it, the captain (A) and Rico (B) pointing at it, the raft's
    // tube into the bottom tenth
    const V = i === 0 ? WA : WB, cp0 = Lk(PX + V[0], V[1], STOP_Z - V[2]), hd = headTo(cp0, T, -V[3]), lk0 = aim(cp0, hd[0], hd[1], 10, V[6]);
    const fv = V[7] ?? 56, cam = mv(s, f, { pos: cp0, look: lk0, fov: fv, roll: 0.02 }, { pos: add(cp0, 0.08, -0.03, -0.06), look: lk0, fov: fv, roll: -0.01 });
    const pointer = i === 0 ? "madison" : "rico", R = i === 0 ? stageRafts(cp0, lk0, f, [[V[4], V[5]], [-45, 9]], [true, true], "shock") : stageRafts(cp0, lk0, f, [[-60, 9], [V[4], V[5]]], [true, true], "shock");
    R.people.forEach((q2) => { if (q2.who === pointer && q2.side) q2.side = { ...q2.side, point: add(T, 0, 1.0, 0) }; });
    // (Lake Mead fix 7: the third man's face poked in at the left edge) in A he sits further along the raft, well out of frame
    R.people.forEach((q2) => { if (i === 0 && q2.who === "hesler") q2.p = add(q2.p, -R.right[0] * 0.35, 0, -R.right[2] * 0.35); });
    const near = R.rafts[i === 0 ? 0 : 1];
    return { light: "lake", dof: 0, bank: 0, focus: add(near.p, 0, 0.8, 0), plane: q, rafts: R.rafts, people: R.people,
      hull: { a: [PX, STOP_Z - 14.5], b: [PX, STOP_Z - 5], r: 1.5, s: 0.9 }, wake: { a: [PX, HIT_Z], b: [PX, STOP_Z - 15], w: 12, s: 0.3, fresh: 0 },
      cam, subjects: [["the crew", add(near.p, 0, 0.9, 0), 0.5], ["the tail", T, 3]] }; },
  // They were rescued hours later.: late light, from high beyond the rafts: the Park Service launch coming alongside, its boatman
  // at the wheel, the men in the same rafts turned to it, two of them pointing at it
  rescue: (s, f) => { const u = u01(s, f), cp0 = Lk(PX + 27, RS[0], STOP_Z - 9), lk0 = aim(cp0, -14, -6, 10, RS[1]);
    const cam = mv(s, f, { pos: cp0, look: lk0, fov: RS[6], roll: -0.02 }, { pos: add(cp0, -0.3, -0.1, -0.15), look: lk0, fov: RS[6], roll: 0.02 });
    // (Lake Mead review 4: the boat's stern was cut by the left edge, the boatman only 9 % of the frame) the launch whole and
    // close, turned a little toward us as it comes alongside the near raft, the boatman at its wheel; the other raft is off to
    // the right, out of the picture
    // (Lake Mead fix 12: the same three men in a row front-on as shots 2 and 14; the boatman 8 % of the frame) wide with the
    // launch: the launch near and whole, three-quarters on, the boatman big on its foredeck reaching down; the raft alongside
    // its bow, turned end-on, the men side-on in it facing the launch, spread across it, the captain reaching up to
    // take the boatman's hand
    const R = stageRafts(cp0, lk0, f, [[0, 8], [70, 9]], [false, false], "smile");
    const lp = add(R.at(RS[4] - 0.3 * smooth(u), RS[5] - 0.3 * smooth(u)), 0, 0.02, 0), dl = [cp0[0] - lp[0], cp0[2] - lp[2]], LY = Math.atan2(-dl[1], dl[0]) - RS[7];
    const BM = lwY(lp, LY, 2.45, 0.08, 0), fl = Math.hypot(lk0[0] - cp0[0], lk0[2] - cp0[2]), fx = (lk0[0] - cp0[0]) / fl, fz = (lk0[2] - cp0[2]) / fl;
    const r0 = R.rafts![0]; r0.p = [BM[0] + R.right[0] * RS[2] + fx * RS[3], r0.p[1], BM[2] + R.right[2] * RS[2] + fz * RS[3]]; r0.yaw += Math.PI / 2;
    const rl = Math.hypot(r0.p[0] - cp0[0], r0.p[2] - cp0[2]), ax = (r0.p[0] - cp0[0]) / rl, az = (r0.p[2] - cp0[2]) / rl;
    const MP: V3 = [r0.p[0] - az * R16[0] + ax * R16[1], 0, r0.p[2] + ax * R16[0] + az * R16[1]], G: V3 = [MP[0] - R.right[0] * R16[2], R16[3], MP[2] - R.right[2] * R16[2]];
    restage(R, 0, cp0, { madison: [R16[0], R16[1], { face: false, carry: G }], hesler: [0.1, 0.0, { face: false }], simeroth: [0.7, 0.45, { face: false }] });
    const people = R.people;
    return { light: "late", dof: 0, bank: 0, focus: add(R.rafts[0].p, 0, 0.8, 0), rafts: R.rafts, people: [...people, P("boatman", BM, "smile", 0, { onBoard: true, noCast: true, s: 1.3, hw: [[BM[0] + R.right[0] * R16[4], BM[1] + R16[5], BM[2] + R.right[2] * R16[4]]] })],
      launch: { p: lp, yaw: LY }, cam,
      subjects: [["the crew", add(R.rafts[0].p, 0, 0.8, 0), 0.5], ["the boatman", head(BM), 0.25]] }; },
  // The worst injury? One broken arm.: aboard the launch, from above its side, Sgt. Rico sitting on the deck, his left arm in a
  // white sling, alone and centred under his name tag (Lake Mead review 2: two men stood on the rail; the tag sat over both)
  arm: (s, f) => { const lp: V3 = Lk(PX + 22, 0.02, STOP_Z - 34), R = lw(lp, -1.4, 0.4, 0.98);
    // from the other side of the launch, a little above: Rico seated on the bench against the far side, his left arm in a white
    // sling, the boat's rail and the cabin with its life ring beside him and the lake beyond (Lake Mead review 3: seen from
    // straight above, the sling read as a tray and the deck as blank brown planes)
    return { light: "late", dof: 0.3, bank: 0, focus: add(R, 0, 0.7, 0), launch: { p: lp, yaw: Math.PI / 2 },
      people: [P("rico", R, "smile", 0, { mode: "sit", seated: true, onBoard: true, noCast: true, sling: "#f4f1ea" /* (Lake Mead fix 9: the bandaged hand read as a white disc with a red dot, a flower or a target) the bare hand out of the sling */ })],
      // (Lake Mead fix 8: one still picture for 1.9 s, the name pill on his hair, a life ring cut by the right edge) the camera arcs
      // round him from his right front to his left front, aimed higher so his head sits a clear gap under the pill
      // (Lake Mead fix 11: the 1.3 m arc round a figure who always faces the lens drew nearly the same picture for 1.9 s, and the
      // pill's tail stopped short of his head) a crane down and push in of several metres from high off the launch's port side,
      // aimed so his head top meets the pill's tail while the pill shows
      cam: mv(s, f, { pos: lw(lp, AR[0], AR[1], AR[2]), look: lw(lp, AR[9] ?? -1.3, AR[3], 0.85), fov: AR[4], roll: 0.02 }, { pos: lw(lp, AR[5], AR[6], AR[7]), look: lw(lp, AR[9] ?? -1.3, AR[8], 0.85), fov: AR[4], roll: -0.01 }),
      subjects: [["Rico", add(R, 0, 0.72, 0), 0.25]] }; },
  // Then it was gone for over 50 years.: the fin's tip slipping under, rings spreading on the calm water
  gone: (s0, f) => { const [i, s] = beat(s0, f, [gs(Wc(8, "50"))]), u = u01(s, f), q = line(STOP_Z, -GA8[7] - GA8[8] * u, -0.45, 0.05, { engines: TORN, prop: 0 }); // (Lake Mead fix 7) starts lower: the serial is under the captions from the first frame
    // (Lake Mead fix 6: a small fin over a lower half of water, one setup 2.2 s) A: low and close on the fin's tip as it slips
    // under, the rings spreading round it near the lens; B (on "50 years"): the plane alone in the dark water on the bed, from
    // high off its right side, its nose to the left, the dark above it
    if (i === 1) return { light: "deep", dof: 0, focus: WR_MID, wreck: Y2001, planeCrop: true,
      // (Lake Mead fix 7: its tail and right wing ran out of the right edge with the nose inside) further and higher off its right
      // side: the whole plane inside the frame, left of the Like column, under the stamp
      // (Lake Mead fix 9: from high above, the clean wreck read as a cross on the bed) low off its left front quarter, the whole
      // plane in profile on the bed under the stamp, its tall fin standing; stones near the lens
      fore: foreAt({ pos: Dp(GB[0], GB[1], GB[2]), look: Dp(GB[3], GB[4], GB[5]), fov: GB[6] }, 0.15, MOUND),
      cam: mv(s, f, { pos: Dp(GB[0], GB[1], GB[2]), look: Dp(GB[3], GB[4], GB[5]), fov: GB[6], roll: 0.02 }, { pos: Dp(GB[0] + 1.2, GB[1] + 0.4, GB[2] + 0.9), look: Dp(GB[3], GB[4], GB[5]), fov: GB[6], roll: -0.01 }),
      subjects: [["the bomber", WR_MID, 4]] };
    // (Lake Mead fix 10: from the lens on the water the lake was a pale featureless sheet, the fin a grey gravestone in fog, the
    // bottom third empty white) from inside the near raft, a man's eye height over the water: the raft's yellow front tube across the
    // bottom of the frame past both edges, the blue rippled water beyond, the fin going under in a ring of foam
    const gc0 = Lk(GA10[0], GA10[1], GA10[2]), gl0 = Lk(GA10[3], GA10[4], GA10[5]), gfx = gl0[0] - gc0[0], gfz = gl0[2] - gc0[2], gfl = Math.hypot(gfx, gfz);
    // (Lake Mead fix 11: the camera drifted forward past the raft, so its tube left the bottom of the frame and the lower third was
    // bare water) the raft drifts with the lens: its front tube stays across the bottom of the frame for the whole picture
    const gcam = mv(s, f, { pos: gc0, look: gl0, fov: GA10[6], roll: 0.03 }, { pos: add(gc0, GA10[8], 0, GA10[9]), look: gl0, fov: GA10[6], roll: -0.02 });
    const graft = { p: add(gcam.pos, gfx / gfl * GA10[7], -gcam.pos[1] + bob(f, 0), gfz / gfl * GA10[7]), yaw: Math.atan2(-gfx / gfl, -gfz / gfl) + 0.03 };
    return { light: "lake", dof: 0, bank: 0, focus: Lk(PX, 0, STOP_Z - 12), plane: q, rafts: [graft], glare: 0, ring: { c: [PX, STOP_Z - 11.5], r: 2.0 + 3 * u, s: 0.55 } /* (Lake Mead fix 8b: rings spread under the lens read as white blobs) small rings round the fin */, rip: 0.4,
      hull: { a: [PX, STOP_Z - 12.6], b: [PX, STOP_Z - 10.6], r: 1.1, s: 0.9 },
      cam: gcam,
      subjects: [["where it went down", Lk(PX, 2.2, STOP_Z - 10), 3]] }; }, // (Lake Mead fix 7) the fin above the water, not the water under the captions
  // In 2001, a private team searching with sonar found it...: the team's boat, two of them at the screen, the plane's shape on it
  sonar: (s0, f) => { const [i, s] = beat(s0, f, [gs(Wc(9, "searching"))]), OP = sb(-0.12, 0.06, 0.86), O2 = sb(-0.5, 0.06, -0.9), SC = sb(0.11, 1.36, 0);
    return { light: "lake", level: -3, dof: 0.3, focus: SC, sonar: { p: SB, yaw: 0 }, noFish: i === 1,
      people: [P("sonar1", OP, "smile", 0, { onBoard: true, noCast: true, side: { phase: 0, mirror: true, stand: true, point: add(SC, -0.05, 0, 0.24) } }), ...(i === 0 ? [P("sonar2", O2, "smile", 1, { onBoard: true, noCast: true /* its shadow read as a third person (Lake Mead review 2) */, side: { phase: 0, mirror: false, stand: true, point: add(SC, -0.05, 0.1, -0.2) } /* (Lake Mead fix 9: he stood idle, arms hanging, smiling at the camera) side-on, pointing at the find on the screen */ })] : [])],
      // (Lake Mead fix 6: one setup 2.9 s) B (on "searching with sonar"): close over the searcher's shoulder on the sonar screen
      cam: i === 0 ? mv(s, f, { pos: sb(-4.7, 1.6, -0.2), look: sb(-0.2, 0.95, 0.12), fov: 66, roll: 0.03 }, { pos: sb(-4.6, 1.58, -0.2), look: sb(-0.2, 0.95, 0.12), fov: 66, roll: -0.02 })
        // (Lake Mead fix 7: the captions sat on his chin and his pointing hand, the screen ran out of the left edge and cut its DEPTH
        // text) further back and lower: the whole screen with its text and his head and pointing hand above the captions
        : mv(s, f, { pos: sb(SN[0], SN[1], SN[2]), look: sb(SN[3], SN[4], SN[5]), fov: SN[6], roll: 0.02 }, { pos: sb(SN[0] + 0.08, SN[1] - 0.01, SN[2] - 0.02), look: sb(SN[3], SN[4], SN[5]), fov: SN[6], roll: -0.01 }), // both searchers left of the Like/Share column (Lake Mead review 3)
      subjects: i === 0 ? [["the sonar screen", SC, 0.2], ["the searcher", head(OP), 0.25], ["the second searcher", head(O2), 0.25]] : [["the sonar screen", SC, 0.2], ["the searcher", head(OP), 0.25]] }; },
  // ...almost in one piece, about 280 feet down.: 2001, in the dark water, from high off its nose: the whole plane on the bed,
  // its tall fin still standing
  found: (s0, f) => { const [i, s] = beat(s0, f, [gs(Wc(9, "about"))]);
    // (Lake Mead fix 6: bare silt under the wreck, one setup 2.7 s) A: high off its nose, the whole plane, stones near the lens in
    // the bottom fifth; B (on "about 280 feet down"): high off its left rear, the tall fin still standing, the dark water above
    // (Lake Mead fix 7: from high behind, the standing fin was edge-on and the 280 FT DOWN stamp sat on the fuselage's end) B: low
    // off its right side, a little behind: the whole plane side-on below the stamp, its tall fin standing up in profile at the tail
    const c0: Shot = i === 0 ? /* (Lake Mead fix 9: from high off the nose the clean wreck read as a cross, captions on the fuselage) low off its right front quarter */ { pos: Dp(FA[0], FA[1], FA[2]), look: Dp(FA[3], FA[4], FA[5]), fov: FA[6], roll: 0.03 } : { pos: Dp(FB[0], FB[1], FB[2]), look: Dp(FB[3], FB[4], FB[5]), fov: FB[6], roll: -0.02 };
    const c1: Shot = i === 0 ? { pos: Dp(FA[0] + 0.3, FA[1] - 0.2, FA[2] - 1.2), look: Dp(FA[3], FA[4], FA[5]), fov: FA[6], roll: -0.02 } : { pos: Dp(FB[0] - 1.2, FB[1] - 0.3, FB[2] - 1.0), look: Dp(FB[3], FB[4], FB[5]), fov: FB[6], roll: 0.01 };
    return { light: "deep", dof: 0, focus: WR_MID, wreck: Y2001, planeCrop: true, fore: foreAt(c1, 0.15, MOUND) /* (Lake Mead fix 14) B pushes in: its stones placed for the last frame, so none leaves by the bottom edge */,
      cam: mv(s, f, c0, c1), subjects: [["the bomber", i === 0 ? WR_NOSE : WR_MID, 4]] /* (Lake Mead fix 13) A head-on: its middle is behind the nose */ }; },
  // And now, the lake is giving it back.: today, from high over the shrunken lake, its pale bathtub ring, and the bomber's dark
  // shape under the water where it lies
  // (Lake Mead fix 6: a small shape over a lower half of empty blue, one setup 2.1 s) A: high and close over the water, the
  // bomber's dark shape big down the frame; B (on "giving it back"): from low on the bank, its pale bathtub ring in the bottom of
  // the frame and the shape in the water beyond
  today: (s0, f) => { const [i, s] = beat(s0, f, [gs(Wc(10, "giving"))]), u = u01(s, f);
    // (Lake Mead fix 7: a blurred dark cross-shaped shadow on blue water, twice: nothing read as a bomber, and a dark cross read as
    // a grave) under the water today, in the bright shallows: A low off its left front quarter, looking up a little, the
    // crusted nose big in the lower frame, the wings out past both edges, the bright water toward the surface above it; B (on
    // "giving it back"): the camera rising toward the surface over its nose, the whole crusted plane below from nose to tail,
    // wings past both edges, the fallen fin by the tail
    // (Lake Mead fix 8: A, low off the crusted nose, read as a barrel; B, high over the front left, had the cross outline and the lone
    // engine read as a toy plane) A: from high off its right front quarter, the whole crusted plane on the bed, its nose to the
    // right; B (on "giving it back"): rising off its right rear quarter, the fallen fin by the tail; crusted stones near the lens
    const c0: Shot = i === 0 ? { pos: Dp(TA8[0], TA8[1], TA8[2]), look: Dp(TA8[3], TA8[4], TA8[5]), fov: TA8[6], roll: 0.02 } : { pos: Dp(TB11[0], TB11[1], TB11[2]), look: Dp(TB11[3], TB11[4], TB11[5]), fov: TB11[6], roll: 0.02 }; // (Lake Mead fix 11: B from a high right quarter read as an X) low off its right side
    const c1: Shot = i === 0 ? { ...c0, pos: Dp(TA8[0] + 1.4, TA8[1] - 0.5, TA8[2] - 1.0), roll: -0.01 } : { ...c0, pos: Dp(TB11[7], TB11[8], TB11[9]), roll: -0.01 };
    return { light: "shallow", dof: 0, focus: WR_MID, wreck: MUSSEL, planeCrop: true, cam: mv(s, f, c0, c1), fore: foreAt(c0, 0.15, MOUND), subjects: [["the bomber", WR_MID, 4]] }; },
  // Drought has dropped Lake Mead so far...: a bank of the arm, its pale bathtub ring growing as the water drops down it
  drought: (s, f) => { const u = u01(s, f);
    return { light: "today", dof: 0, focus: gL(230, 30), shadowR: 200, level: -24 - 7 * smooth(u * 1.2), glare: 0, rip: 0.5, // (Lake Mead fix 8: soft white streaks on the near water read as rain or scratches)
      cam: mv(s, f, { pos: Lk(150, 12, -62), look: Lk(238, -32, 38), fov: 54, roll: -0.03 }, { pos: Lk(153, 11, -58), look: Lk(238, -32, 38), fov: 54, roll: 0.02 }), // higher, looking down on the bank: no flat water horizon (Lake Mead review 4)
      subjects: [["the ring", add(gL(255, 30), 0, 0.3, 0), 6]] }; },
  // ...sits only about 100 feet down...: today, from high off its right rear quarter, the whole crusted plane on the bed
  shallow: (s, f) => {
    // (Lake Mead fix 8: its first picture was only 25 frames, a flash) one picture: the camera arcs round the plane's left side,
    // from off its left rear quarter to abeam, the whole crusted plane on the bed, the fallen fin by the tail; crusted stones near
    // the lens
    // (Lake Mead fix 11: from far behind the wreck was 9 % of the frame, a barrel with sticks, and the camera hardly moved) closer, off
    // its right rear quarter, craning up and round toward the tail
    const c0: Shot = { pos: Dp(SH11[0], SH11[1], SH11[2]), look: Dp(SH11[3], SH11[4], SH11[5]), fov: SH11[6], roll: -0.02 }, c1: Shot = { pos: Dp(SH11[7], SH11[8], SH11[9]), look: Dp(SH11[10], SH11[11], SH11[12]), fov: SH11[13], roll: 0.02 };
    return { light: "shallow", dof: 0, focus: WR_MID, wreck: MUSSEL, planeCrop: true, cam: mv(s, f, c0, c1) /* (Lake Mead fix 14) no stones near the lens: the crusted wing is the foreground (one peeked over its edge) */, subjects: [["the bomber", Dp(-1.2, 3.4, -6.8), 4] /* (Lake Mead fix 12: the new ragged fin stump hid the old point from the low start; a little aft, still on the top, clear of it) (Lake Mead fix 10: from behind, the mid point sat under the rear fuselage's top) a point on the rear fuselage's top */] }; },
  // Tons of invasive mussels cover it...: close on the one engine still on the wing, its bent prop and nacelle crusted over
  // with shells, the wing and the fuselage behind it (Lake Mead review 2: a crust with no bomber part in it showed nothing)
  mussels: (s0, f) => { const [i, s] = beat(s0, f, [gs(Wc(11, "mussels"))]);
    // (Lake Mead fix 6: one setup 2.1 s) B (on "mussels cover it"): close on the crusted nose, its glazing frames thick with shells
    // (Lake Mead fix 10: the crust read as sand or cork grain, and the glazed nose as white smears with its brown tip in the
    // captions) B: right up to the crusted engine's face, the shells big enough to see one by one, the hub and the blade stubs
    if (i === 1) return { light: "shallow", dof: 0, focus: add(WR_ENG3F, MB2[3], MB2[4], MB2[5]), wreck: { ...MUSSEL!, macro: true }, planeCrop: true,
      cam: mv(s, f, { pos: add(WR_ENG3F, MB2[0], MB2[1], MB2[2]), look: add(WR_ENG3F, MB2[3], MB2[4], MB2[5]), fov: MB2[6], roll: 0.02 }, { pos: add(WR_ENG3F, MB2[0] + MB2[7], MB2[1] + MB2[8], MB2[2] + MB2[9]), look: add(WR_ENG3F, MB2[3], MB2[4], MB2[5]), fov: MB2[6], roll: -0.01 }),
      subjects: [["the crusted engine", WR_ENG3F, 0.3]] /* (Lake Mead fix 13) the cowling's face, whole in this frame */ };
    return { light: "shallow", dof: 0.2, focus: WR_ENG3, wreck: { ...MUSSEL!, macro: "a" } /* (Lake Mead fix 13: a fine sandy speckle, no shell to be seen) heaps of shells over the wing and nacelle */, planeCrop: true,
    // (Lake Mead review 4: the engine filled the frame under the caption and read as lying loose in front of the wing) from above
    // and behind the wing: the crusted wing running up from the bottom of the frame into the nacelle, the engine and its curled
    // prop above the captions
    // (Lake Mead recheck 5: the wing behind the engine was further off and seen edge-on, so its shells read as fine gravel next
    // to the engine's) from almost straight above: the nacelle lying on the wing's top, both the same distance from the lens,
    // so the shells on the wing and on the engine are the same size on screen
    // (Lake Mead fix 7: from above, the crusted engine read as a brown figure with bent arms over a flat slab) low off its front
    // quarter: the crusted cowling's round face and its curled blades, the wing's leading edge running off both sides, the
    // fuselage beyond
    // the bed in front of the engine: a low mound of crusted stones near the lens fills the bottom fifth (dead ground)
    fore: foreAt({ pos: add(WR_ENG3, MU[0], MU[1], MU[2]), look: add(WR_ENG3, MU[3], MU[4], MU[5]), fov: MU[6] }, bedY(WR_ENG3[0] - SET.deep[0] + MU[0] / 2, WR_ENG3[2] + MU[2] / 2), MOUND),
    cam: mv(s, f, { pos: add(WR_ENG3, MU[0], MU[1], MU[2]), look: add(WR_ENG3, MU[3], MU[4], MU[5]), fov: MU[6], roll: 0.03 }, { pos: add(WR_ENG3, MU[0] + 0.2, MU[1] + 0.1, MU[2] - 0.3), look: add(WR_ENG3, MU[3], MU[4], MU[5]), fov: MU[6], roll: -0.02 }),
    subjects: [["the crusted engine", WR_ENG3, 1.2]] }; },
  // ...and its tail fin has already broken off.: from behind and above, the bare tail stub and the tall fin lying flat on the
  // silt beside it, both above the captions, close enough for the shells to read
  // (Lake Mead review 4: both wings cut, the fin read as a tent) from high behind the tail on its left: the whole plane, the fin
  // lying flat beside the tail stub, its serial up
  // (Lake Mead fix 6: a small wreck over bare silt) close and high behind the tail on its left: the bare tail stub at the top, the
  // fin lying flat on the silt beside it filling the lower frame, its serial up, the stabilizers out past the edges
  fin: (s, f) => ({ light: "shallow", dof: 0, focus: WR_FIN, wreck: MUSSEL, planeCrop: true,
    // (Lake Mead fix 7: the captions sat across the fin's serial) from high over the rear fuselage looking back: the crusted
    // fuselage running up the frame from the bottom to the bare tail stub, the fallen fin lying beyond it with its serial above
    // the captions
    // (Lake Mead fix 8: one still picture held 1.9 s) the camera cranes down from over the rear fuselage round to the plane's
    // left, beside the tail stub, the fallen fin lying whole in front of it
    // (Lake Mead fix 9: the rear fuselage ended in a smooth point, and the crane barely moved) the jagged stub of the fin's root on
    // the fuselage; the camera cranes down from high over the rear fuselage to low behind the tail on its left, crusted stones near
    // the lens at the end
    // (Lake Mead fix 11: it ended on a high left rear quarter, an X) lower all the way, ending low behind the tail on its left
    fore: foreAt(mix(full({ pos: Dp(FN11[0], FN11[1], FN11[2]), look: Dp(FN11[3], FN11[4], FN11[5]), fov: FN11[6] }), full({ pos: Dp(FN11[7], FN11[8], FN11[9]), look: Dp(FN11[10], FN11[11], FN11[12]), fov: FN11[13] }), 1.0), 0.15, MOUND), // (Lake Mead fix 14: with the low push-in they sat cut by the bottom edge at the end: aimed at the end) (Lake Mead fix 13: aimed at the crane's end they sat cut by the frame's bottom mid-shot)
    cam: mv(s, f, { pos: Dp(FN11[0], FN11[1], FN11[2]), look: Dp(FN11[3], FN11[4], FN11[5]), fov: FN11[6], roll: 0.0 }, { pos: Dp(FN11[7], FN11[8], FN11[9]), look: Dp(FN11[10], FN11[11], FN11[12]), fov: FN11[13], roll: 0.02 }),
    subjects: [["the fin", Dp(2.8, 2.05, -20.0), 1.5] /* (Lake Mead fix 10: tilted, the fin plate covered the old point) on its upper face */, ["the tail", Dp(0.3, WRECK_AXIS + 1.3, -12.0), 1]] }),
  // The same shrinking lake has even brought back a drowned town...: from above, the old town's foundations on the dry flat
  // (Lake Mead review 4: the foundations filled the lower half under the caption, walls cut by the edges, the lake ruled) from
  // further and higher: the whole cluster of broken walls above the captions, the sand flat in front, the calm lake beyond
  town: (s, f) => ({ light: "today", dof: 0, focus: gL(ST.x, ST.z), shadowR: 160, rip: 0.02, bank: 0, townWhole: true, ringTan: 1,
    // (Lake Mead fix 11: the far bank's rock outcrops hung cut from the top edge above the pale band) aimed a little lower, so the
    // top edge falls in the pale band below them (the foundations rise further from the captions)
    // (Lake Mead fix 13: from 46 m up the top edge still cut the far bank's pale band, and the low walls read as dotted lines drawn on
    // the sand) much lower and further back, looking across the town and the lake to the far hills: the hills whole with clear
    // sky over them at the top, the broken walls seen from the side so their height and shadows show
    cam: mv(s, f, { pos: Lk(ST.x + TN13[0], ST.y + TN13[1], ST.z + TN13[2]), look: Lk(ST.x + TN13[3], ST.y + TN13[4], ST.z + TN13[5]), fov: TN13[6], roll: 0.02 }, { pos: Lk(ST.x + TN13[0] - 1.2, ST.y + TN13[1] - 0.6, ST.z + TN13[2] - 0.8), look: Lk(ST.x + TN13[3], ST.y + TN13[4], ST.z + TN13[5]), fov: TN13[6], roll: -0.015 }), // (Lake Mead fix 6: the foundations were specks) closer // (Lake Mead recheck 5: walls cut by the edges) further back, centred on the cluster: every foundation whole
    subjects: [["the ruins", add(gL(ST.x - 3, ST.z + 4), 0, 0.6, 0), 2]] }),
  // ...St. Thomas.: the Park Service sign among the foundations, from low, above the captions
  // (Lake Mead fix 8: at the right end with his hand at his cap he read as saluting) at the sign's screen-left end, his hand on the
  // board's lower corner
  thomas: (s, f) => { const u = u01(s, f), RG = gL(ST.x - 34.35, ST.z - 19.75), hand = add(SIGN, -0.07, -0.4, -1.22);
    // (Lake Mead review 4: a sign with nobody at it, the ruins hidden behind it, empty sand below) a park ranger beside the sign,
    // his hand on its board, the town's broken walls round it and behind it, the camera arcing in
    return { light: "today", dof: 0.2, focus: SIGN, shadowR: 60, ringTan: 1,
      people: [P("ranger", RG, "smile", 0, { noCast: true, side: { phase: 0, mirror: true, stand: true, carry: hand } })],
      cam: { pos: add(SIGN, -8.6 + TH[1] * smooth(u), -0.2 - 0.2 * u, -3.4 + TH[2] * smooth(u)), look: add(SIGN, 0, -0.75, TH[0]), fov: TH[3], roll: -0.02 + 0.04 * u }, // (Lake Mead fix 8b: he slid out of the left edge) aimed between him and the sign, a shorter arc
      subjects: [["the sign", SIGN, 0.8], ["the ranger", head(RG), 0.25]] }; },
  // So... should they raise the bomber...: head-on to the crusted nose, low on the bed and rising toward the bright surface, the
  // wreck big across the frame, its wings running out past the edges (Lake Mead review 2: a small, thin wreck far off over an
  // empty lower half, and the fourth wide shot of it on the bed)
  raise: (s, f) => { const u = u01(s, f);
    // (Lake Mead fix 8: A from high head-on read as a cross, and B was only 25 frames) one picture: low off its left front quarter,
    // rising toward the bright surface, the crusted nose to the left above the captions, the wings out past both edges, the
    // fallen fin behind the tail; crusted stones near the lens
    const c0: Shot = { pos: Dp(RZ8[0], RZ8[1], RZ8[2]), look: Dp(RZ8[3], RZ8[4], RZ8[5]), fov: RZ8[12], roll: 0.03 }, c1: Shot = { pos: Dp(RZ8[6], RZ8[7], RZ8[8]), look: Dp(RZ8[9], RZ8[10], RZ8[11]), fov: RZ8[12], roll: -0.02 };
    void u; return { light: "shallow", dof: 0, focus: WR_NOSE, wreck: MUSSEL, planeCrop: true, cam: mv(s, f, c0, c1), fore: foreAt(mix(full(c0), full(c1), 0.5), 0.15, MOUND), subjects: [["the bomber", Dp(0.4, 3.25, 7.0), 4] /* (Lake Mead fix 10: head-on, the mid point sat behind the nose) a point on the front fuselage's top */] }; },
  // ...or leave it where it fell?: Capt. Madison on the 1948 shore in the late light, the lake where it sank behind him; the
  // subscribe card over the open ground left of him, held to the last frame
  // (Lake Mead review 4: his head sat in the caption band, and he was drawn smaller than the mascot behind him) close: his head
  // under the card and above the captions, his figure bigger than the mascot's
  // (Lake Mead fix 8: the caption touched his chin and the card sat on his cap) further back and aimed higher: his head between the
  // card and the captions with a gap above and below
  end: (s, f) => { const hold: Cam = { pos: add(MAD_END, EN8[0], EN8[1], 0.27), look: add(MAD_END, 0, EN8[2], 0.27), fov: EN8[3], roll: 0.02 }; // (Lake Mead fix 6: bare sand under his feet) nearer, his feet in the bottom fifth // his head well under the card (Lake Mead review 3: the card sat over his cap) // high and looking down: sand under the mascot's spot on the left (Lake Mead review 2: his feet stood on the water)
    const cam = move({ ...hold, pos: add(hold.pos, 0.4, 0.05, 0.2) }, hold, f, s.a, s.a + 24);
    // (Lake Mead fix 10: the bottom quarter was bare flat sand for 4.6 s) desert stones on the beach in front of him, across the
    // bottom of the frame, clear of his feet
    return { light: "late", dof: 0.3, focus: head(MAD_END), shadowR: 40, cam, fore: foreAt(hold, MAD_END[1], END_STONES), people: [P("madison", MAD_END, "smile", 0, { heading: Math.PI / 2, noCast: true /* his card's shadow, cast edge-on, drew a thin ruled line across the beach */ })], subjects: [["the captain", head(MAD_END), 0.25]] }; },
};

/** every shot is hand-held: a slow sway on top of its move (not the loop frames) */
/** a shot's framing nudged across the screen (NDC: + moves the picture left / up) and widened (k > 1): keeps the bomber clear of
 *  the frame edges and the Like/Share column (Lake Mead review 4, fault 3) */
const NUDGE: Record<string, [number, number, number]> = { rafts: [0, 0, 1.05] /* (Lake Mead fix 10: the third man's face touched the Like column) a little wider */, town: [0.16, 0, 1.12], pilots: [0.0, 0.07, 1.4] /* (Lake Mead fix 11: the co-pilot's wheel cut by the left edge, the captain's hands under the captions) wider, the picture right and up: both wheels whole, the hands above the captions */, rescue: [0.0, -0.04, 1.08], secret: [-0.15, -0.02, 0.96], rafts2: [0.03, -0.1, 0.95] /* (Lake Mead fix 10: the third man at the Like column) */, hook: [-0.02, 0, 1.14], raise: [0.04, 0, 1.06], shallow: [0.01, 0, 1.08], thomas: [0.06, 0, 1.0] }; // (Lake Mead fix 9: the captain's cheek in the Like column) // (Lake Mead fix 8: a foundation in the Like column)
const nudge = (c: Cam, n?: [number, number, number]): Cam => { if (!n) return c;
  const fw = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]], d = Math.hypot(fw[0], fw[1], fw[2]), F = fw.map((x) => x / d);
  const r0 = [-F[2], 0, F[0]], rl = Math.hypot(r0[0], r0[2]) || 1, R = [r0[0] / rl, 0, r0[2] / rl], U = [R[1] * F[2] - R[2] * F[1], R[2] * F[0] - R[0] * F[2], R[0] * F[1] - R[1] * F[0]];
  const fov = (2 * Math.atan(Math.tan((c.fov * Math.PI) / 360) * n[2]) * 180) / Math.PI, tv = Math.tan((fov * Math.PI) / 360) * d, th = tv * (9 / 16);
  return { ...c, fov, look: [c.look[0] + R[0] * n[0] * th - U[0] * n[1] * tv, c.look[1] + R[1] * n[0] * th - U[1] * n[1] * tv, c.look[2] + R[2] * n[0] * th - U[2] * n[1] * tv] }; };
export const specAt = (s: ShotDef, f: number): St3 => {
  const st0 = SPECS[s.g](s, f), st = { ...st0, cam: nudge(st0.cam, NUDGE[s.g]) }, c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, loop = s.g === "hook" ? clamp01(f / 20) : s.g === "end" ? clamp01((TOTAL - 3 - f) / 20) : 1, sw = SHAKE.sway * 0.0032 * Math.min(d, 60) * loop;
  return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
/** a sideways blur on the cuts that whip */
const WHIP = new Set(["fly", "drop", "speed", "sonar", "today", "town"]);
export const whipAt = (s: ShotDef, f: number) => Math.max(WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0,
  s.g === "hook" ? Math.max(0, 1 - Math.abs(f - (HOOK_WHIP() + 1)) / 3) : 0);

// ---------------- name tags and stamps (Shorts: nothing important above y = 19.6 %) ----------------
export type Item = { /** a pill's pointer down at the person it names (centred under it) */ tail?: boolean; key: string; kind: "stamp" | "pill" | "call"; text: string; sub?: string; f0: number; f1: number; y: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const DARK = "#2f2a3a", RED = "#e0332e", BLUE = "#2f6fb0";
export const ITEMS = (): Item[] => ([
  { key: "mead", kind: "pill", text: "LAKE MEAD", sub: "Nevada", f0: HOOK_WHIP() + 3, f1: B("hook"), y: 21, size: 86 },
  { key: "date", kind: "stamp", text: "JULY 21, 1948", f0: W(1, "july"), f1: B("fly"), y: 21.5, rot: -3, bg: DARK, fg: "#ffffff", size: 120 },
  // every narrated number gets a callout (Lake Mead review 4): what they thought, about 400 feet (NPS)
  { key: "400", kind: "stamp", text: "~400 FT?", f0: W(3, "hundreds"), f1: B("pilots"), y: 21, rot: -3, bg: BLUE, fg: "#ffffff", size: 96 },
  { key: "madison", kind: "pill", text: "CAPT. ROBERT MADISON", sub: "pilot", f0: W(4, "verdict"), f1: B("verdict"), y: 21, size: 70, tail: true },
  { key: "230", kind: "stamp", text: "230 MPH", f0: W(5, "230"), f1: B("speed"), y: 17 /* (Lake Mead review 12: the fin tip sat 20 px under it) a clear gap over the fin */, rot: 3, bg: RED, fg: "#ffffff", size: 140 },
  { key: "five", kind: "pill", text: "5 MEN", sub: "2 rafts", f0: W(7, "5"), f1: B("rafts2"), y: 12, size: 90 },
  { key: "rico", kind: "pill", text: "SGT. FRANK RICO", f0: W(7, "one"), f1: B("arm"), y: 15, size: 76, tail: true },
  { key: "50", kind: "stamp", text: "50+ YEARS", f0: W(8, "50"), f1: B("gone"), y: 21.5, rot: -3, bg: DARK, fg: "#ffffff", size: 130 },
  { key: "2001", kind: "stamp", text: "2001", f0: W(9, "2001"), f1: B("sonar"), y: 21.5, rot: 3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "280", kind: "stamp", text: "280 FT DOWN", f0: W(9, "280"), f1: B("found"), y: 21.5, rot: -3, bg: BLUE, fg: "#ffffff", size: 120 },
  { key: "100", kind: "stamp", text: "~100 FT", f0: W(10, "100"), f1: B("shallow"), y: 21.5, rot: 3, bg: BLUE, fg: "#ffffff", size: 140 },
  // (Lake Mead review 4: the QUAGGA MUSSELS / INVASIVE pill repeated the caption and sat on the plane) no label on the close-up
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }))
  .map((i) => { const n = i.text.length, fit = i.kind === "stamp" ? Math.min(i.size ?? 160, 700 / (n * 0.75)) : i.kind === "pill" ? Math.min(i.size ?? 66, 840 / (n * 0.68)) : Math.min(i.size ?? 130, 960 / (n * 0.7));
    const halfPx = i.kind === "stamp" ? (fit + 80) / 2 + 24 : i.kind === "pill" ? (fit * 1.05 + (i.sub ? SUB * 1.1 : 0) + 60) / 2 : fit / 2;
    return { ...i, y: Math.max(i.y, 19.6 + (halfPx / 1920) * 100) }; });
/** a pill's red second line: big enough to read on a phone */
export const SUB = 58;
/** caption words that something on screen already says are left out of the captions: the St. Thomas sign says the town's name
 *  (Lake Mead review: ST. THOMAS was shown three times), so the caption group "St. Thomas." is muted while the sign is up */
export const CAPTION_MUTE: [number, number][] = [[Wc(12, "st."), TOTAL]].map(([a]) => [a, SHOTS.find((x) => x.g === "thomas")!.b] as [number, number]);
void expo; void VOICE_END; void SINK; void RAFT2;
