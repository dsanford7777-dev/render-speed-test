// The ghost blimp L-8 Short: every shot's camera, cast and props, frame by frame (house moving camera: nothing is still).
// Cuts come from the narration (timeline.ts), so re-timing the voice re-times the shots. Sets and the blimp's frame are in
// place.ts. The two officers are shown only alive, at their work, early on; their loss is told by the empty car, the open
// door and the empty sea (no fall is shown, nothing playful over it; the end card has its own living picture on the beach).
import { Expr } from "../bridge/toon";
import { V3, FPS, Co, Is, St, Rm, Mu, SET, BlimpPose, bw, envMid, coastY, islandY, streetY, ENV_X, ENV_Y, ENV_L, CAR_W, DOOR_X0, DOOR_X1, MAST, MAST_H, ISLAND_Y, SLICK, BEACH, ROOM, SetKey } from "./place";
import { SEG_TIMES, TOTAL, VOICE_END, wordAt, words } from "./timeline";
import { SHAKE, kickWave } from "../shared/shake";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
const A = (seg: number) => (seg === 0 ? 0 : Math.ceil(SEG_TIMES[seg][0] * FPS));
const W = (seg: number, w: string) => wordAt(seg, w);
const norm = (s: string) => s.toLowerCase().replace(/[^\w]/g, "");
/** the exact frame of the n-th (1-based) match of w in a segment */
const Wc = (seg: number, w: string, n = 1) => { const ws = words().filter((x) => x.seg === seg && norm(x.w) === norm(w)); const hit = ws[n - 1] ?? ws[ws.length - 1]; return hit ? Math.ceil(hit.s * FPS) : W(seg, w); };
const CUTS: [string, number][] = [
  // the first 3 s are three pictures: the blimp lying in the street (two pictures in the hook shot), then its empty car
  ["hook", 0], ["empty", Wc(0, "and")],
  ["mast", A(1)], ["liftoff", Wc(1, "lifted")], ["hunt", Wc(1, "to")],
  ["cody", A(2)], ["adams", Wc(2, "ensign")],
  ["radio", A(3)], ["slick", Wc(3, "oil")],
  ["beach", A(5)], ["fish", A(6)], ["charge", Wc(6, "dropped")],
  ["sag", A(7)], ["settle", Wc(7, "settled")],
  ["fire", A(8)],
  ["chutes", A(9)], ["raft", Wc(9, "so")],
  ["missing", A(10)],
  ["search", A(11)], ["never", A(12)],
  ["door", Wc(13, "one")], ["conject", Wc(13, "even")],
  ["repaired", A(14)],
  ["museum", A(15)],
  // the end card's shot starts on the closing question, before the subscribe card comes in
  ["end", A(16)],
];
/** the frames where a caption group starts (the same grouping as shared/Captions.tsx). Every cut is snapped onto the nearest
 *  one, so no caption is ever carried across a cut onto the next picture */
export const GROUP_STARTS = (() => { const out: number[] = []; let cur: { w: string; s: number; seg: number }[] = [];
  const flush = () => { if (cur.length) out.push(Math.ceil(cur[0].s * FPS)); cur = []; };
  for (const w of words()) { const len = cur.reduce((n, x) => n + x.w.length + 1, 0) + w.w.length;
    if (cur.length && (cur.length >= 3 || len > 16 || cur[0].seg !== w.seg)) flush(); cur.push(w); if (/[.,?!:]$|\.\.\.$/.test(w.w)) flush(); }
  flush(); return out; })();
/** a shot split into pictures at caption-group starts inside it (a new setup about every 1.5 s) */
const beat = (s: ShotDef, f: number, at: number[]): [number, ShotDef] => { const cuts = [s.a, ...at, s.b];
  let i = 0; while (i < cuts.length - 2 && f >= cuts[i + 1]) i++; return [i, { ...s, a: cuts[i], b: cuts[i + 1] }]; };
const gs = (f: number) => GROUP_STARTS.reduce((b, g) => (Math.abs(g - f) < Math.abs(b - f) ? g : b), GROUP_STARTS[0]);
const snap = (f: number) => (f === 0 ? 0 : gs(f));
export const SHOTS: ShotDef[] = CUTS.map(([g, a]) => [g, snap(a)] as [string, number]).map(([g, a], i, L) => ({ id: i + 1, g, a, b: i === L.length - 1 ? TOTAL : L[i + 1][1], k: "3d" as const }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type Person3 = { who: string; p: V3; expr: Expr; look?: number; headTilt?: number; facing?: -1 | 0 | 1; wave?: number; low?: boolean; extra?: boolean;
  march?: number; hw?: V3[]; s?: number; tilt?: number; mode?: "stand" | "sit" | "kneel" | "kneel2"; lean?: number; eyes?: number;
  seated?: boolean; air?: boolean; noCast?: boolean; onBoard?: boolean; heading?: number; sling?: string; bandage?: "l" | "r";
  side?: { phase: number; mirror: boolean; stride?: number; carry?: V3; carry2?: V3; stand?: boolean; point?: V3; sit?: boolean }; ride?: { pose: number; mirror: boolean; tilt?: number } };
export type St3 = {
  light: "dawn" | "day" | "late" | "street" | "room" | "museum"; set: SetKey;
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number; key?: V3; near?: number;
  people?: Person3[]; subjects?: [string, V3, number][];
  blimp?: BlimpPose; /** a deliberate close-up on part of the blimp (the whole-blimp check is off) */ blimpCrop?: boolean;
  glare?: number; /** the oil slick: x, z, radius, strength */ slick?: [number, number, number, number];
  boat?: { p: V3; yaw: number; wake?: number }; charge?: { p: V3; r: V3 };
  /** the handling lines, each through these points (world) */ lines?: V3[][];
  roomMode?: "radio" | "report"; paper?: { p: V3; yaw: number };
};

// ---------------- helpers (the house kit) ----------------
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const L3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
type Shot = Partial<Cam> & { pos: V3; look: V3 };
const full = (c: Shot): Cam => ({ fov: 42, roll: 0, ...c });
const mix = (a: Cam, b: Cam, k: number): Cam => ({ pos: L3(a.pos, b.pos, k), look: L3(a.look, b.look, k), fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k });
const move = (a: Shot, b: Shot, f: number, f0: number, f1: number, ease: (u: number) => number = smooth): Cam => mix(full(a), full(b), ease((f - f0) / Math.max(1, f1 - f0)));
const t = (f: number) => f / FPS;
const P = (who: string, p: V3, expr: Expr, look = 0, extra: Partial<Person3> = {}): Person3 => ({ who, p, expr, look, ...extra });
const add = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z];
const mv = (s: ShotDef, f: number, a: Shot, b: Shot) => move(a, b, f, s.a, s.b, smooth);
const u01 = (s: ShotDef, f: number) => clamp01((f - s.a) / Math.max(1, s.b - s.a));
const head = (p: V3, y = 1.5): V3 => add(p, 0, y, 0);
/** tuning hook for framing searches (globalThis[k] overrides the defaults) */
const TU = (k: string, d: number[]): number[] => ((globalThis as unknown as Record<string, number[]>)[k]) ?? d;
const gC = (x: number, z: number): V3 => Co(x, coastY(x, z), z);
const gI = (x: number, z: number): V3 => Is(x, islandY(x, z), z);
/** a point on the street set's ground (the road; sidewalks +0.15, lawns +0.18) */
const gS = (x: number, z: number): V3 => { const az = Math.abs(z); return St(x, streetY(x, z) + (az < 6 ? 0 : az < 9 ? 0.15 : 0.18), z); };
/** a camera held on the blimp: offsets from a point of it, in world axes */
const bc = (c: V3, o: V3, l: V3, fov = 50, roll = 0): Cam => ({ pos: add(c, o[0], o[1], o[2]), look: add(c, l[0], l[1], l[2]), fov, roll });
/** the car's middle, a point in the car (car-local) */
const carIn = (q: BlimpPose, x: number, y: number, z: number): V3 => bw(q, [x, y, z]);
/** the envelope's near flank as a subject (a point on its surface toward the camera side z) */
const flank = (q: BlimpPose, side: number): V3 => bw(q, [ENV_X + 3, ENV_Y, side * 5.2]);

// the blimp's poses
const YAW_PZ = -Math.PI / 2; // nose toward +z (out to sea)
const YAW_MZ = Math.PI / 2; // nose toward -z (in toward the land)
const fly = (p: V3, yaw: number, extra: Partial<BlimpPose> = {}): BlimpPose => ({ p, yaw, prop: 1, sag: 0, door: 0, charges: [true, true], ...extra });
/** at rest in the street: the car on the road (floor 0.62 over it on its wheel), the envelope folded over it, the door open */
const REST = (): BlimpPose => { const g = gS(0, 0); return { p: add(g, 0, 0.62, 0), yaw: 0, pitch: Math.atan(0.045), sag: 1, door: 1, prop: 0, charges: [true, false] }; };
/** moored at Treasure Island: the nose in the mast's cup, the car on its wheel on the field */
const MOORED = (): BlimpPose => { const nose = ENV_X + ENV_L / 2; return { p: add(gI(MAST[0] - nose - 0.6, MAST[2]), 0, 0.62, 0), yaw: 0, prop: 0, sag: 0, door: 0, charges: [true, true] }; };

// ---------------- the inside of the car ----------------
/** the two officers seated facing the nose (side-on, from the car's right): the point under each seat's front edge on the
 *  floor; Cody's hands on the rudder wheel ahead of him, Adams's on the microphone at the radio */
const crewIn = (q: BlimpPose, adamsMic: boolean, exprC: Expr = "firm", exprA: Expr = "firm"): Person3[] => [
  P("cody", carIn(q, 2.25, 0, -0.1), exprC, 0, { onBoard: true, seated: true, noCast: true, side: { phase: 0, mirror: false, sit: true, carry: carIn(q, 2.72, 1.0, -0.1) } }),
  P("adams", carIn(q, 1.0, 0, -0.35), exprA, 0, { onBoard: true, seated: true, noCast: true, side: { phase: 0, mirror: false, sit: true, carry: adamsMic ? carIn(q, 1.12, 1.28, -0.4) : carIn(q, 1.2, 0.85, -0.6) } }),
];

// ---------------- the beach ----------------
/** drifting in over the surf, nose first toward the land, and bumping down on the sand */
const beachPose = (f: number, f0: number, fb: number): BlimpPose => { const u = clamp01((f - f0) / (fb - f0)), e = smooth(u);
  const z = BEACH[2] + 95 * (1 - e), floor = 0.62 + 9 * (1 - e) * (1 - e) + (u >= 1 ? 0.25 * Math.max(0, Math.sin(Math.min(1, (f - fb) / 14) * Math.PI)) : 0);
  return fly(add(BEACH, 0, coastY(BEACH[0] - SET.coast[0], z) * 0 + Math.max(0, coastY(0, z)) + floor, z - BEACH[2]), YAW_MZ, { prop: 0.6, pitch: -0.03 * (1 - e) }); };
const TEAR = () => Wc(6, "tore");

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // A Navy blimp came down on a street in Daly City, California...: A, high off its nose, the long silver envelope lying folded
  // over the street between the stucco houses, NAVY on its flank; B (on "a street in Daly City"), low on the sidewalk by the
  // houses, the drooping envelope and its car on the road, the houses climbing the hill behind; the DALY CITY pill
  hook: (s0, f) => { const [i, s] = beat(s0, f, [gs(41)]), q = REST(), m = envMid(q);
    if (i === 0) { const H = TU("HKA", [34, 15, -24, -8, 2, 1.5, 52]);
      return { light: "street", set: "street", dof: 0, focus: m, shadowR: 70, blimp: q, blimpCrop: true, cam: mv(s, f, { pos: add(m, H[0], H[1], H[2]), look: add(m, H[3], H[4], H[5]), fov: H[6] }, { pos: add(m, H[0] - 1.5, H[1] - 0.3, H[2] + 0.6), look: add(m, H[3], H[4], H[5]), fov: H[6] }), subjects: [["the blimp", flank(q, -1), 3]] }; }
    const H = TU("HKB", [7.5, 1.6, -10.5, 1.0, 2.6, 0.5, 58]), c = carIn(q, 0, 1, 0);
    return { light: "street", set: "street", dof: 0.2, focus: c, shadowR: 50, blimp: q, blimpCrop: true, cam: mv(s, f, { pos: add(c, H[0], H[1], H[2]), look: add(c, H[3], H[4], H[5]), fov: H[6] }, { pos: add(c, H[0] - 0.8, H[1] + 0.1, H[2] + 0.3), look: add(c, H[3], H[4], H[5]), fov: H[6] }), subjects: [["the car", c, 1]] }; },
  // ...and there was nobody inside.: at the car's open door, looking in: the two empty seats, the wheel, the panel
  empty: (s, f) => { const q = REST(), d = carIn(q, (DOOR_X0 + DOOR_X1) / 2, 1.1, CAR_W / 2), H = TU("EM", [1.0, 0.35, 2.6, 1.6, 1.0, -0.6, 56]);
    const c0: Shot = { pos: carIn(q, -1.0 + H[0], 1.1 + H[1], H[2]), look: carIn(q, H[3], H[4], H[5]), fov: H[6] };
    return { light: "street", set: "street", dof: 0.3, focus: carIn(q, 1.5, 1.0, -0.2), shadowR: 30, blimp: { ...q, inside: true }, blimpCrop: true, near: 0.05,
      cam: mv(s, f, c0, { ...c0, pos: L3(c0.pos, c0.look, 0.12) }), subjects: [["the empty seat", carIn(q, 2.0, 0.8, -0.1), 0.2]] }; },
  // That morning in August 1942...: Treasure Island at dawn, the blimp at its mast, a sailor of the ground crew at the car
  mast: (s, f) => { const q = MOORED(), m = envMid(q), H = TU("MA", [-30, 9, 40, 4, 3, -2, 54]);
    const c1 = carIn(q, 0, 0, 0), crew = add(c1, 0.6, -0.62, 2.4);
    return { light: "dawn", set: "island", dof: 0, focus: m, shadowR: 80, blimp: q, glare: 0.6,
      people: [P("crew1", gI(crew[0] - SET.island[0], crew[2]), "smile", 0, { side: { phase: 0, mirror: false, stand: true, carry: carIn(q, 0.8, 0.95, CAR_W / 2 + 0.05) } })],
      cam: mv(s, f, { pos: add(m, H[0], H[1], H[2]), look: add(m, H[3], H[4], H[5]), fov: H[6] }, { pos: add(m, H[0] + 3, H[1] - 0.5, H[2] - 1), look: add(m, H[3], H[4], H[5]), fov: H[6] }),
      subjects: [["the blimp", flank(q, 1), 3]] }; },
  // ...the L-8 had lifted off from Treasure Island: free of the mast, rising, the props turning; the two ground crew below waving
  liftoff: (s, f) => { const u = u01(s, f), q0 = MOORED(), q = { ...q0, p: add(q0.p, -6 * u, 26 * smooth(u), 0), pitch: 0.06 * u, prop: 1 }, m = envMid(q), H = TU("LO", [26, -6, 38, -6, 4, 0, 58]);
    const g1 = gI(q0.p[0] - SET.island[0] + 6, 12), g2 = gI(q0.p[0] - SET.island[0] + 9, 14);
    return { light: "dawn", set: "island", dof: 0, focus: m, shadowR: 90, blimp: q,
      people: [P("crew1", g1, "smile", 0, { wave: 1, heading: Math.PI }), P("crew2", g2, "smile", 0, { wave: 1, heading: Math.PI })],
      cam: mv(s, f, { pos: add(q0.p, H[0], H[1] + 8, H[2]), look: add(m, H[3], H[4], H[5]), fov: H[6] }, { pos: add(q0.p, H[0] - 2, H[1] + 8.5, H[2] - 2), look: add(m, H[3], H[4] + 2, H[5]), fov: H[6] }),
      subjects: [["the blimp", flank(q, 1), 3]] }; },
  // ...to hunt for Japanese submarines.: out over the open sea, heading away from the coast, from high off its right rear quarter
  hunt: (s, f) => { const tt = t(f - s.a), q = fly(Co(-60, 150, 300 + 20 * tt), YAW_PZ, { pitch: 0.02 }), m = envMid(q), H = TU("HU", [36, 22, -40, 2, -10, 10, 56]);
    return { light: "day", set: "coast", dof: 0, focus: m, shadowR: 120, blimp: q,
      cam: mv(s, f, { pos: add(m, H[0], H[1], H[2]), look: add(m, H[3], H[4], H[5]), fov: H[6] }, { pos: add(m, H[0] - 4, H[1] - 1, H[2] + 2), look: add(m, H[3], H[4], H[5]), fov: H[6] }), subjects: [["the blimp", flank(q, 1), 3]] }; },
  // Aboard were two officers: Lieutenant Ernest Cody...: through the car's right windows, Cody at the controls in profile, the
  // sea far below through the far windows; the pill names him
  cody: (s, f) => { const q = fly(Co(-60, 150, 520 + 20 * t(f - s.a)), YAW_PZ), hd = carIn(q, 2.15, 1.25, -0.1), H = TU("CO", [0.3, 0.12, 2.9, 0.15, -0.12, 0, 50]);
    const c0: Shot = { pos: carIn(q, 2.15 + H[0], 1.25 + H[1], H[2]), look: carIn(q, 2.15 + H[3], 1.25 + H[4], H[5]), fov: H[6] };
    return { light: "day", set: "coast", dof: 0.3, focus: hd, closeup: true, shadowR: 30, blimp: { ...q, inside: true }, blimpCrop: true, near: 0.05, people: crewIn(q, false),
      cam: mv(s, f, c0, { ...c0, pos: add(c0.pos, 0, 0, -0.15) }), subjects: [["Cody", hd, 0.2]] }; },
  // ...and Ensign Charles Adams.: the same window further aft, Adams at the radio in profile, Cody beyond him at the wheel
  adams: (s, f) => { const q = fly(Co(-60, 150, 540 + 20 * t(f - s.a)), YAW_PZ), hd = carIn(q, 0.9, 1.2, -0.35), H = TU("AD", [-0.2, 0.25, 2.7, 0.1, -0.15, -0.3, 50]);
    const c0: Shot = { pos: carIn(q, 0.9 + H[0], 1.2 + H[1], H[2]), look: carIn(q, 0.9 + H[3], 1.2 + H[4], H[5]), fov: H[6] };
    return { light: "day", set: "coast", dof: 0.3, focus: hd, closeup: true, shadowR: 30, blimp: { ...q, inside: true }, blimpCrop: true, near: 0.05, people: crewIn(q, false),
      cam: mv(s, f, c0, { ...c0, pos: add(c0.pos, 0.15, 0, 0) }), subjects: [["Adams", hd, 0.2]] }; },
  // Off the coast, they radioed that they were investigating...: Adams with the microphone to his mouth, the coast through the
  // windows behind; from ahead of him through the windscreen side
  radio: (s, f) => { const q = fly(Co(-180, 120, 700), YAW_MZ + 0.4), hd = carIn(q, 0.9, 1.2, -0.35), H = TU("RA", [1.2, 0.2, 2.2, -0.3, -0.1, -0.5, 54]);
    const c0: Shot = { pos: carIn(q, 0.9 + H[0], 1.2 + H[1], H[2]), look: carIn(q, 0.9 + H[3], 1.2 + H[4], H[5]), fov: H[6] };
    return { light: "day", set: "coast", dof: 0.3, focus: hd, closeup: true, shadowR: 30, blimp: { ...q, inside: true }, blimpCrop: true, near: 0.05, people: crewIn(q, true, "firm", "set"),
      cam: mv(s, f, c0, { ...c0, pos: add(c0.pos, -0.1, 0.05, 0) }), subjects: [["Adams", hd, 0.2]] }; },
  // ...an oil slick. It was the last anyone heard from them.: from high above, the blimp low over the dark slick on the sea, the
  // camera slowly pulling back and up, the blimp growing smaller over the empty water
  slick: (s, f) => { const u = u01(s, f), a = 0.9 + 0.5 * t(f - s.a) / 8, R = 60, q = fly(add(SLICK, R * Math.cos(a), 95, R * Math.sin(a)), -a - Math.PI / 2 + Math.PI, { roll: -0.06 }), m = envMid(q);
    const H = TU("SL", [70, 150, -110, 0, 0, 0, 52]), c0: Shot = { pos: add(SLICK, H[0], H[1], H[2]), look: add(SLICK, H[3], H[4] + 40, H[5]), fov: H[6] };
    return { light: "day", set: "coast", dof: 0, focus: m, shadowR: 200, blimp: q, slick: [SLICK[0], SLICK[2], 70, 1],
      cam: move(c0, { pos: add(SLICK, H[0] * 1.5, H[1] * 1.45, H[2] * 1.5), look: c0.look, fov: H[6] }, f, s.a, s.b, (x) => smooth(x) * 0.9 + 0.1 * x), subjects: [["the blimp", m, 4], ["the slick", SLICK, 20]] }; void u; },
  // Hours later, the blimp drifted in and bumped down on a beach.: from the sand, the blimp coming in low over the surf, nose
  // first, and its car bumping down onto the beach
  beach: (s, f) => { const fb = Wc(5, "bumped") + 6, q = beachPose(f, s.a, fb), m = envMid(q), H = TU("BE", [-26, 3.5, -38, 6, 4, 30, 56]);
    return { light: "day", set: "coast", dof: 0, focus: m, shadowR: 90, blimp: q, glare: 0.8,
      cam: mv(s, f, { pos: add(BEACH, H[0], H[1], H[2]), look: add(BEACH, H[3], H[4] + 6, H[5]), fov: H[6] }, { pos: add(BEACH, H[0] + 2, H[1], H[2] + 1.5), look: add(BEACH, H[3], H[4], H[5] - 12), fov: H[6] }),
      subjects: [["the blimp", flank(q, -1), 3]] }; },
  // Two fishermen grabbed its lines, but it tore free: the two surf fishermen at the car's nose hauling on its two lines, side-on;
  // on "tore" the blimp lifts and the lines run out of their hands
  fish: (s, f) => { const ft = TEAR(), up = clamp01((f - ft) / 26), q0 = beachPose(s.a + 999, 0, 1), q = { ...q0, p: add(q0.p, 0, 7 * smooth(up), -2 * up), pitch: 0.05 * up }, nose = carIn(q, 3.5, 0.4, 0);
    const f1 = gC(-1.0, BEACH[2] - 5.6), f2 = gC(1.1, BEACH[2] - 6.6), held = up <= 0;
    const h1 = add(f1, 0.05, 0.95, 0.55), h2 = add(f2, 0.05, 0.95, 0.55);
    const end1 = held ? h1 : add(nose, -0.5, -2.6 * (1 - up) - 1.5, -0.4), end2 = held ? h2 : add(nose, 0.5, -2.8 * (1 - up) - 1.6, -0.5);
    const line = (a: V3, b: V3): V3[] => [a, add(L3(a, b, 0.5), 0, -0.25, 0), b];
    const H = TU("FI", [9.5, 1.9, 1.5, 0, 1.6, -2.5, 54]);
    return { light: "day", set: "coast", dof: 0.2, focus: head(f1, 1.4), shadowR: 40, blimp: q, blimpCrop: true,
      lines: [line(nose, end1), line(add(nose, 0, 0, 0.1), end2)],
      people: [P("fish1", f1, held ? "set" : "shock", 0, { side: { phase: 0, mirror: true, stand: true, carry: held ? h1 : undefined } }), P("fish2", f2, held ? "set" : "shock", 0, { side: { phase: 0, mirror: true, stand: true, carry: held ? h2 : undefined } })],
      cam: mv(s, f, { pos: add(BEACH, H[0], H[1], H[2] - 5), look: add(BEACH, H[3], H[4], H[5] - 5), fov: H[6] }, { pos: add(BEACH, H[0] + 0.5, H[1] + 0.3, H[2] - 5.4), look: add(BEACH, H[3], H[4] + 0.6, H[5] - 5), fov: H[6] }),
      subjects: [["the first fisherman", head(f1, 1.4), 0.25], ["the second fisherman", head(f2, 1.4), 0.25]] }; },
  // ...dropped one of its depth charges, and rose again.: low on the sand, the charge thudding down in front of us as the
  // blimp climbs away inland over the bluff
  charge: (s, f) => { const u = u01(s, f), q0 = beachPose(s.a + 999, 0, 1), q = { ...q0, p: add(q0.p, 0, 9 + 36 * smooth(u), -2 - 60 * smooth(u)), pitch: 0.12, charges: [true, false] as [boolean, boolean] };
    const dropF = s.a + 8, fall = clamp01((f - dropF) / 9), cp0 = gC(1.0, BEACH[2] - 1.5), c0 = add(q0.p, 1.4, 9 + 0.1, -2 + 0.3);
    const chP: V3 = f < dropF ? add(c0, 0, 0, 0) : L3(c0, add(cp0, 0, 0.28, 0), fall * fall);
    const m = envMid(q), H = TU("CH", [2.2, 1.0, 9, -1, 6, -30, 60]);
    return { light: "day", set: "coast", dof: 0, focus: m, shadowR: 100, blimp: q, charge: { p: chP, r: [0, 0.4, 0.15 * fall] },
      cam: mv(s, f, { pos: add(BEACH, H[0], H[1], H[2]), look: add(BEACH, H[3], H[4], H[5]), fov: H[6] }, { pos: add(BEACH, H[0], H[1] + 0.2, H[2] - 0.5), look: add(BEACH, H[3], H[4] + 14, H[5] - 10), fov: H[6] }),
      subjects: [["the blimp", m, 4], ["the depth charge", add(cp0, 0, 0.3, 0), 0.2]] }; },
  // Sagging as it lost helium, it scraped over rooftops...: from the street, the sagging blimp drifting sideways in over the
  // roofs of the houses across the road, low and creased
  sag: (s, f) => { const u = u01(s, f), q = fly(add(gS(-6, 38 - 22 * u), 0, 15 - 4 * u, 0), 0, { sag: 0.45 + 0.15 * u, prop: 0, roll: 0.05, pitch: 0.03, charges: [true, false] }), m = envMid(q), H = TU("SA", [-26, -9.5, -30, 0, -2, 0, 62]);
    return { light: "street", set: "street", dof: 0, focus: m, shadowR: 80, blimp: q,
      cam: mv(s, f, { pos: add(m, H[0], H[1], H[2]), look: add(m, H[3], H[4], H[5]), fov: H[6] }, { pos: add(m, H[0] + 2, H[1] - 0.2, H[2] + 1.5), look: add(m, H[3], H[4], H[5]), fov: H[6] }), subjects: [["the blimp", flank(q, -1), 3]] }; },
  // ...and settled into a Daly City street.: high up the street, the blimp sinking into the road between the houses, folding
  settle: (s, f) => { const u = u01(s, f), r = REST(), k = smooth(clamp01(u * 1.5)), q: BlimpPose = { ...r, p: add(r.p, 0, 6 * (1 - k), 16 * (1 - k)), sag: 0.6 + 0.4 * k, door: 0, roll: 0.05 * (1 - k) }, m = envMid(r);
    const H = TU("SE", [-52, 24, -20, 4, 0, 3, 54]);
    return { light: "street", set: "street", dof: 0, focus: m, shadowR: 90, blimp: q, blimpCrop: true,
      cam: mv(s, f, { pos: add(m, H[0], H[1], H[2]), look: add(m, H[3], H[4], H[5]), fov: H[6] }, { pos: add(m, H[0] + 3, H[1] - 1.5, H[2]), look: add(m, H[3], H[4], H[5]), fov: H[6] }), subjects: [["the blimp", envMid(q), 4]] }; },
  // Firemen ran to the control car. Its door was standing open.: two Daly City firemen running down the sidewalk to the car,
  // the camera coming round to the open door as they reach it
  fire: (s, f) => { const u = u01(s, f), q = REST(), d = carIn(q, (DOOR_X0 + DOOR_X1) / 2, 0, CAR_W / 2 + 0.1), run = smooth(clamp01(u * 1.3));
    const p1 = gS(d[0] - SET.street[0] - 16 + 13.5 * run, 6.0), p2 = gS(d[0] - SET.street[0] - 19 + 13.8 * run, 7.6), ph = t(f) * 2.2;
    const H = TU("FR", [-3, 1.7, 9.5, -8, 1.2, 0, 56, 1.8, 1.3, 4.2, 0, 1.0, 0, 50]);
    const c0: Shot = { pos: add(d, H[0], H[1], H[2]), look: add(d, H[3], H[4], H[5]), fov: H[6] }, c1: Shot = { pos: add(d, H[7], H[8], H[9]), look: add(d, H[10], H[11], H[12]), fov: H[13] };
    return { light: "street", set: "street", dof: 0.2, focus: head(p1), shadowR: 40, blimp: q, blimpCrop: true,
      people: [P("fire1", p1, "set", 0, { side: { phase: run < 1 ? ph : 0, mirror: false, stride: 1.1, stand: run >= 1 } }), P("fire2", p2, "set", 0, { side: { phase: run < 1 ? ph + 0.5 : 0, mirror: false, stride: 1.1, stand: run >= 1 } })],
      cam: move(c0, c1, f, s.a, s.b), subjects: [["the door", add(d, 0, 1.0, 0), 0.3]] }; },
  // The parachutes were still aboard.: through the open door and the windows, the three packs stowed on their rack
  chutes: (s, f) => { const q = REST(), c = carIn(q, -2.1, 1.22, -0.75), H = TU("PC", [0.6, 0.35, 3.4, 0, 0, 0, 46]);
    const c0: Shot = { pos: carIn(q, -2.1 + H[0], 1.22 + H[1], H[2]), look: add(c, H[3], H[4], H[5]), fov: H[6] };
    return { light: "street", set: "street", dof: 0.3, focus: c, shadowR: 30, blimp: { ...q, inside: true }, blimpCrop: true, near: 0.05,
      cam: mv(s, f, c0, { ...c0, pos: L3(c0.pos, c0.look, 0.1) }), subjects: [["the parachutes", c, 0.2]] }; },
  // So was the life raft. The radio worked.: from the door, the yellow raft on the floor, then panning forward to the radio's lit dials
  raft: (s, f) => { const q = REST(), rf = carIn(q, -2.95, 0.35, 0.25), rd = carIn(q, 0.8, 1.11, -0.5), H = TU("RF", [-1.1, 1.55, 2.4, 50]);
    const pos = carIn(q, H[0], H[1], H[2]), fr = Wc(9, "the", 2), k = smooth(clamp01((f - fr + 8) / 22));
    return { light: "street", set: "street", dof: 0.3, focus: L3(rf, rd, k), shadowR: 30, blimp: { ...q, inside: true }, blimpCrop: true, near: 0.05,
      cam: { pos: add(pos, 0.3 * k, 0, 0), look: L3(rf, rd, k), fov: H[3], roll: 0 }, subjects: k < 0.5 ? [["the life raft", rf, 0.2]] : [["the radio", rd, 0.2]] }; },
  // The only things missing were the two men, and their life jackets.: A, from the nose window, the two empty seats; B (on "and
  // their life jackets") the two empty pegs on the wall by the door
  missing: (s0, f) => { const [i, s] = beat(s0, f, [gs(Wc(10, "and"))]), q = REST();
    if (i === 0) { const c = carIn(q, 1.4, 0.8, -0.2), H = TU("MS", [3.9, 1.5, 0.35, 1.4, 0.75, -0.2, 58]);
      return { light: "street", set: "street", dof: 0.3, focus: c, shadowR: 30, blimp: { ...q, inside: true }, blimpCrop: true, near: 0.05,
        cam: mv(s, f, { pos: carIn(q, H[0], H[1], H[2]), look: carIn(q, H[3], H[4], H[5]), fov: H[6] }, { pos: carIn(q, H[0] - 0.12, H[1], H[2]), look: carIn(q, H[3], H[4], H[5]), fov: H[6] }), subjects: [["the empty seats", c, 0.2]] }; }
    const c = carIn(q, -0.05, 1.45, CAR_W / 2 - 0.1), H = TU("MP", [-0.2, 1.4, -0.75, -0.05, 1.35, 0.9, 52]);
    return { light: "street", set: "street", dof: 0.3, focus: c, shadowR: 30, blimp: { ...q, inside: true }, blimpCrop: true, near: 0.05,
      cam: mv(s, f, { pos: carIn(q, H[0], H[1], H[2]), look: carIn(q, H[3], H[4], H[5]), fov: H[6] }, { pos: carIn(q, H[0] + 0.1, H[1], H[2] + 0.05), look: carIn(q, H[3], H[4], H[5]), fov: H[6] }), subjects: [["the empty pegs", c, 0.1]] }; },
  // The Navy searched the sea and the coast.: a grey Navy patrol boat working along the coast, two sailors at its rail with
  // binoculars on the water
  search: (s, f) => { const tt = t(f - s.a), bp = Co(40 - 4 * tt, 0, 160), yaw = Math.PI, deck = add(bp, 0, 0.08, 0), s1 = add(deck, -3.0, 0, 1.0), s2 = add(deck, -4.6, 0, 0.8);
    const H = TU("SR", [-2, 4.5, 11.5, -4, 1.4, -2, 56]);
    return { light: "day", set: "coast", dof: 0.2, focus: head(s1, 1.4), shadowR: 40, boat: { p: bp, yaw, wake: 1 },
      people: [P("sail1", s1, "set", 0, { onBoard: true, noCast: true, side: { phase: 0, mirror: true, stand: true, carry: add(s1, 0.2, 1.38, 0.35) } }), P("sail2", s2, "set", 0, { onBoard: true, noCast: true, side: { phase: 0, mirror: true, stand: true, point: add(s2, -1.2, 1.0, 2.0) } })],
      cam: mv(s, f, { pos: add(bp, H[0], H[1], H[2]), look: add(bp, H[3], H[4], H[5]), fov: H[6] }, { pos: add(bp, H[0] - 1.5, H[1], H[2] - 0.3), look: add(bp, H[3] - 1, H[4], H[5]), fov: H[6] }),
      subjects: [["the sailor", head(s1, 1.4), 0.25]] }; },
  // Neither man was ever found. The Navy's best guess:: the empty sea in the late light, the patrol boat small and far off,
  // heading home; low over the swell
  never: (s, f) => { const tt = t(f - s.a), bp = Co(-60 + 3 * tt, 0, 520), H = TU("NV", [30, 9, 70, 0, 2, 0, 50]);
    return { light: "late", set: "coast", dof: 0, focus: bp, shadowR: 60, boat: { p: bp, yaw: Math.PI * 0.95, wake: 0.6 }, glare: 1.4,
      people: [P("sail1", add(bp, -3.0, 0.08, 1.0), "weary", 0, { onBoard: true, noCast: true, extra: true, side: { phase: 0, mirror: false, stand: true } })],
      cam: mv(s, f, { pos: add(bp, H[0], H[1], -H[2]), look: add(bp, H[3], H[4], H[5]), fov: H[6] }, { pos: add(bp, H[0] - 3, H[1] - 0.5, -H[2] + 2), look: add(bp, H[3], H[4], H[5]), fov: H[6] }), subjects: [["the boat", add(bp, 0, 2, 0), 3]] }; },
  // ...one slipped from the open door, and the other fell trying to save him.: inside the empty car over the sea, looking out
  // through the open door at the water far below (no one shown falling), slowly pushing toward it
  door: (s, f) => { const q = fly(Co(-100, 140, 620), YAW_MZ, { door: 1, prop: 1 }), d = carIn(q, (DOOR_X0 + DOOR_X1) / 2, 1.0, CAR_W / 2), H = TU("DO", [-1.0, 1.45, -0.6, 0.6, -0.9, 1.6, 66]);
    const c0: Shot = { pos: carIn(q, H[0], H[1], H[2]), look: add(d, H[3] * 0, H[4], H[5] * 0 + 0.0), fov: H[6] };
    return { light: "day", set: "coast", dof: 0, focus: d, shadowR: 30, blimp: { ...q, inside: true }, blimpCrop: true, near: 0.05,
      cam: mv(s, f, c0, { ...c0, pos: L3(c0.pos, d, 0.25) }), subjects: [["the open door", d, 0.2]] }; },
  // Even the Navy called that conjecture.: a Navy officer in his office holding the report, unsure, the bay through the window
  conject: (s, f) => { const o = Rm(0.15, 0, -ROOM.d / 2 + 1.75), pp = add(o, 0, 0.98, 0.32), H = TU("CJ", [0.3, 1.45, 2.6, 0, 1.25, 0, 52]);
    return { light: "room", set: "room", dof: 0.3, focus: head(o, 1.45), shadowR: 12, roomMode: "report", paper: { p: pp, yaw: 0 },
      people: [P("officer", o, "weary", 0, { heading: 0, hw: [add(pp, -0.13, 0, 0.01), add(pp, 0.13, 0, 0.01)] })],
      cam: mv(s, f, { pos: add(o, H[0], H[1], H[2]), look: add(o, H[3], H[4], H[5]), fov: H[6] }, { pos: add(o, H[0] - 0.25, H[1], H[2] - 0.2), look: add(o, H[3], H[4], H[5]), fov: H[6] }),
      subjects: [["the officer", head(o, 1.45), 0.25]] }; },
  // And the blimp? It was repaired, and it flew for the Navy again.: the L-8 taut and whole again, flying over the bay past
  // Treasure Island's hangar in the morning sun
  repaired: (s, f) => { const tt = t(f - s.a), q = fly(Is(-40 + 9 * tt, 70, 40), 0.25, { pitch: 0.03 }), m = envMid(q), H = TU("RP", [-30, 10, 52, -4, -3, 0, 56]);
    return { light: "dawn", set: "island", dof: 0, focus: m, shadowR: 100, blimp: q, glare: 0.5,
      cam: mv(s, f, { pos: add(m, H[0], H[1], H[2]), look: add(m, H[3], H[4], H[5]), fov: H[6] }, { pos: add(m, H[0] + 6, H[1] - 1, H[2] - 4), look: add(m, H[3], H[4], H[5]), fov: H[6] }), subjects: [["the blimp", flank(q, 1), 3]] }; },
  // Today its empty control car sits in the National Naval Aviation Museum...: A, the museum hall, the car on its stand; B (on
  // "Naval Aviation"), a visitor at the rail looking into its open door; the PENSACOLA pill
  museum: (s0, f) => { const [i, s] = beat(s0, f, [gs(Wc(15, "naval"))]), q: BlimpPose = { p: Mu(0, 0.45 + 0.62, 0), yaw: 0.0, carOnly: true, door: 1, prop: 0, inside: true }, c = carIn(q, 0, 1.0, 0);
    const vis = Mu(-0.8, 0, 3.9);
    const people = [P("visitor", vis, "smile", 0, { side: { phase: 0, mirror: false, stand: true, point: carIn(q, -1.1, 1.2, CAR_W / 2) } })];
    if (i === 0) { const H = TU("MU", [-9, 4.5, 13, 0, 0.6, 0, 54]);
      return { light: "museum", set: "museum", dof: 0, focus: c, shadowR: 30, blimp: q, blimpCrop: true, people,
        cam: mv(s, f, { pos: add(c, H[0], H[1], H[2]), look: add(c, H[3], H[4], H[5]), fov: H[6] }, { pos: add(c, H[0] + 2, H[1] - 0.3, H[2] - 0.5), look: add(c, H[3], H[4], H[5]), fov: H[6] }), subjects: [["the control car", c, 1]] }; }
    const H = TU("MV", [3.2, 1.7, 7.4, -1.0, 0.2, 1.4, 52]);
    return { light: "museum", set: "museum", dof: 0.2, focus: head(vis, 1.4), shadowR: 20, blimp: q, blimpCrop: true, people,
      cam: mv(s, f, { pos: add(c, H[0], H[1], H[2]), look: add(c, H[3], H[4], H[5]), fov: H[6] }, { pos: add(c, H[0] - 0.4, H[1], H[2] - 0.3), look: add(c, H[3], H[4], H[5]), fov: H[6] }), subjects: [["the visitor", head(vis, 1.4), 0.25], ["the car's door", carIn(q, -1.1, 1.0, CAR_W / 2), 0.2]] }; },
  // What do you think happened out there?: one of the two fishermen on the beach in the late light, the sea behind him; the
  // subscribe card over the open sky left of him, held to the last frame
  end: (s, f) => { const fp = gC(4, BEACH[2] - 4), H = TU("EN", [-0.6, 1.5, 5.2, 0, 1.25, 0, 52]), hold: Cam = { pos: add(fp, H[0], H[1], H[2]), look: add(fp, H[3], H[4], H[5]), fov: H[6], roll: 0.01 };
    const cam = move({ ...hold, pos: add(hold.pos, 0.4, 0.05, 0.3) }, hold, f, s.a, s.a + 30);
    return { light: "late", set: "coast", dof: 0.3, focus: head(fp), shadowR: 40, cam, glare: 1.2,
      people: [P("fish1", fp, "smile", 0, { heading: Math.PI, noCast: true })], subjects: [["the fisherman", head(fp, 1.45), 0.25]] }; },
};

/** every shot is hand-held: a slow sway on top of its move */
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, loop = s.g === "hook" ? clamp01(f / 20) : s.g === "end" ? clamp01((TOTAL - 3 - f) / 20) : 1, sw = SHAKE.sway * 0.0032 * Math.min(d, 60) * loop;
  return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
/** a sideways blur on the cuts that whip (between places) */
const WHIP = new Set(["mast", "hunt", "beach", "sag", "search", "conject", "repaired", "museum"]);
export const whipAt = (s: ShotDef, f: number) => (WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0);

// ---------------- name tags and stamps (Shorts: nothing important above y = 19.6 %) ----------------
export type Item = { tail?: boolean; key: string; kind: "stamp" | "pill" | "call"; text: string; sub?: string; f0: number; f1: number; y: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const DARK = "#2f2a3a";
export const ITEMS = (): Item[] => ([
  { key: "daly", kind: "pill", text: "DALY CITY", f0: gs(41) + 3, f1: B("hook"), y: 21, size: 90 },
  { key: "date", kind: "stamp", text: "AUG. 16, 1942", f0: W(1, "august"), f1: B("mast"), y: 21.5, rot: -3, bg: DARK, fg: "#ffffff", size: 120 },
  { key: "ti", kind: "pill", text: "TREASURE ISLAND", f0: W(1, "treasure"), f1: B("liftoff"), y: 21, size: 80 },
  { key: "cody", kind: "pill", text: "ERNEST CODY", sub: "Lieutenant", f0: Wc(2, "lieutenant"), f1: B("cody"), y: 21, size: 80, tail: true },
  { key: "adams", kind: "pill", text: "CHARLES ADAMS", sub: "Ensign", f0: Wc(2, "ensign"), f1: B("adams"), y: 21, size: 80, tail: true },
  { key: "pens", kind: "pill", text: "PENSACOLA, FLORIDA", sub: "National Naval Aviation Museum", f0: W(15, "pensacola"), f1: B("museum"), y: 21, size: 70 },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }))
  .map((i) => { const n = i.text.length, fit = i.kind === "stamp" ? Math.min(i.size ?? 160, 700 / (n * 0.75)) : i.kind === "pill" ? Math.min(i.size ?? 66, 840 / (n * 0.68)) : Math.min(i.size ?? 130, 960 / (n * 0.7));
    const halfPx = i.kind === "stamp" ? (fit + 80) / 2 + 24 : i.kind === "pill" ? (fit * 1.05 + (i.sub ? SUB * 1.1 : 0) + 60) / 2 : fit / 2;
    return { ...i, y: Math.max(i.y, 19.6 + (halfPx / 1920) * 100) }; });
/** a pill's red second line: big enough to read on a phone */
export const SUB = 58;
/** caption words that something on screen already says are left out of the captions (none in this Short) */
export const CAPTION_MUTE: [number, number][] = [];
void VOICE_END; void kickWave; void MAST_H; void ISLAND_Y; void St;
