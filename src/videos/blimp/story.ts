// The ghost blimp L-8 Short: every shot's camera, cast and props, frame by frame (house moving camera: nothing is still).
// Cuts come from the narration (timeline.ts), so re-timing the voice re-times the shots. Sets and the blimp's frame are in
// place.ts. The two officers are shown only alive, at their work, early on; their loss is told by the empty car, the open
// door and the empty sea (no fall is shown, nothing playful over it; the end card has its own living picture on the beach).
import { Expr } from "../bridge/toon";
import { V3, FPS, Co, Is, St, Rm, Mu, SET, BlimpPose, bw, envMid, coastY, islandY, streetY, ENV_X, ENV_Y, ENV_L, CAR_L, CAR_W, DOOR_X0, DOOR_X1, MAST, MAST_H, ISLAND_Y, SLICK, BEACH, ROOM, MU_LIFT, SetKey } from "./place";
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
  // the first 3 s are three pictures: the blimp lying in the street from high, from the street ahead of its nose, its car close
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
  side?: { phase: number; mirror: boolean; stride?: number; stomp?: number; carry?: V3; carry2?: V3; stand?: boolean; point?: V3; sit?: boolean }; ride?: { pose: number; mirror: boolean; tilt?: number } };
export type St3 = {
  light: "dawn" | "day" | "late" | "street" | "room" | "museum"; set: SetKey;
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number; key?: V3; near?: number;
  people?: Person3[]; subjects?: [string, V3, number][];
  blimp?: BlimpPose; /** a deliberate close-up on part of the blimp (the whole-blimp check is off) */ blimpCrop?: boolean;
  glare?: number; /** the oil slick: x, z, radius, strength */ slick?: [number, number, number, number];
  boat?: { p: V3; yaw: number; wake?: number; /** the coils of line on the after deck left out */ noCoils?: boolean; /** the mast and its ensign left out */ noMast?: boolean; /** the flat foam ring round the hull left out (from high it showed as a white slab when the swell dipped) */ noFoam?: boolean }; charge?: { p: V3; r: V3; puff?: number };
  /** the handling lines, each through these points (world) */ lines?: V3[][];
  roomMode?: "radio" | "report"; paper?: { p: V3; yaw: number };
  /** hand props: a microphone (with its cord's points back to the radio), binoculars (q: the point they look at), a surf rod (p butt, q tip) */
  props?: { k: "mic" | "bino" | "rod"; p: V3; q?: V3; cord?: V3[]; /** size (binoculars, the mic) */ s?: number }[];
  /** the fire engine in the street, where it stands and its heading */ engine?: V3; engineYaw?: number;
  /** foreground dressing near the lens: a bush, dune grass, a stone, driftwood (reaches the bottom fifth) */
  fore?: { k: "bush" | "grass" | "rock" | "log" | "fence"; p: V3; s?: number; yaw?: number }[];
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

/** a ground point d metres out from a camera along its view (flattened), `side` metres to the frame's right; gnd takes set-local x */
const fgPt = (pos: V3, look: V3, d: number, side: number, gnd: (x: number, z: number) => V3, setX: number): V3 => {
  const dx = look[0] - pos[0], dz = look[2] - pos[2], l = Math.hypot(dx, dz) || 1, fx = dx / l, fz = dz / l;
  return gnd(pos[0] + fx * d - fz * side - setX, pos[2] + fz * d + fx * side); };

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
  const z = BEACH[2] + 40 * (1 - e), floor = 0.62 + 9 * (1 - e) * (1 - e) + (u >= 1 ? 0.25 * Math.max(0, Math.sin(Math.min(1, (f - fb) / 14) * Math.PI)) : 0);
  return fly(add(BEACH, 0, coastY(BEACH[0] - SET.coast[0], z) * 0 + Math.max(0, coastY(0, z)) + floor, z - BEACH[2]), YAW_MZ, { prop: 0.6, pitch: -0.03 * (1 - e) }); };
const TEAR = () => Wc(6, "tore");

const C = (pos: V3, look: V3, fov: number): Shot => ({ pos, look, fov });
/** a camera from tunables: position and look as offsets from a point, fov */
const CT = (o: V3, H: number[]): Shot => ({ pos: add(o, H[0], H[1], H[2]), look: add(o, H[3], H[4], H[5]), fov: H[6] });
const push = (c: Shot, k: number): Shot => ({ ...c, pos: L3(c.pos, c.look, k) });
const slide = (c: Shot, x: number, y: number, z: number): Shot => ({ ...c, pos: add(c.pos, x, y, z) });

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // A Navy blimp came down on a street in Daly City, California...: A, high off its tail quarter on the car's side, the long
  // silver envelope lying sagged along the street between the stucco houses, L-8 and NAVY on it, the car under it, the fins; B (on "a street in"), low in the street behind its tail, the fins and L-8, bushes
  // on the lawns either side near the lens (the lettering left off: crumpled edge-on it read as holes or an eye); C (on
  // "California..."), off the car's nose quarter: the rounded glazed bow, the propeller, the door standing open, the envelope folded over it, a bush near the lens
  hook: (s0, f) => { const [i, s] = beat(s0, f, [gs(40), gs(71)]), q = REST(), m = envMid(q);
    if (i === 0) { const H = TU("HKA", [-46, 26, 24, -2.5, -17, -4, 56]); // (Contact review 3: from straight above, with no lettering or car, it read as an egg or a rock) high off its tail quarter on the car side: L-8 and NAVY on the flank, the car and its door, the tail fins in an X
      return { light: "street", set: "street", dof: 0, focus: m, shadowR: 70, blimp: q, blimpCrop: true, cam: mv(s, f, CT(m, H), slide(CT(m, H), -1.5, -0.3, 0.6)), subjects: [["the blimp", flank(q, 1), 3]] }; }
    if (i === 1) { const q = { ...REST(), plain: true }, o = gS(0, 0), H = TU("HKB", [-48, -0.5, 4, -13, 1.5, -3, 58, 3.5, -1.3, 4, 1.4]), cp = add(o, H[0], H[1], H[2]), lk = add(o, H[3], H[4], H[5]);
      return { light: "street", set: "street", dof: 0, focus: m, shadowR: 80, blimp: q, blimpCrop: true, cam: mv(s, f, CT(o, H), slide(CT(o, H), -1.2, 0, -0.3)), subjects: [["the blimp", bw(q, [-12, 4, 0]), 3]],
        fore: [{ k: "bush", p: fgPt(cp, lk, H[7], H[8], gS, SET.street[0]), s: 1.0 }, { k: "bush", p: fgPt(cp, lk, H[9], H[10], gS, SET.street[0]), s: 0.9 }] }; }
    const c = carIn(q, 2.0, 1, 0), H = TU("HKC", [12, 2.4, 6, -3, -1.6, 0, 50, 4.5, 0.8, 2.8, -0.75]), cp = add(c, H[0], H[1], H[2]), lk = add(c, H[3], H[4], H[5]);
    return { light: "street", set: "street", dof: 0.15, focus: c, shadowR: 50, blimp: q, blimpCrop: true, cam: mv(s, f, CT(c, H), slide(CT(c, H), -0.6, 0.05, -0.2)), subjects: [["the car", c, 1]],
      fore: [{ k: "bush", p: fgPt(cp, lk, H[7], H[8], gS, SET.street[0]), s: 1.4 }, { k: "bush", p: fgPt(cp, lk, H[9], H[10], gS, SET.street[0]), s: 1.7 }] }; },
  // ...and there was nobody inside.: from the street at the open door, looking in: the two empty seats, the wheel, the panel,
  // the windscreen; the door's frame round the picture
  empty: (s, f) => { const q = REST(), H = TU("EM", [-1.1, 1.45, 0.7, 1.6, 0.85, -0.35, 62]);
    const c0: Shot = { pos: carIn(q, H[0], H[1], H[2]), look: carIn(q, H[3], H[4], H[5]), fov: H[6] };
    return { light: "street", set: "street", dof: 0.25, focus: carIn(q, 1.5, 0.9, -0.2), shadowR: 30, blimp: { ...q, inside: true, hung: true }, blimpCrop: true, near: 0.05,
      cam: mv(s, f, c0, push(c0, 0.1)), subjects: [["the empty seat", carIn(q, 2.0, 0.8, -0.1), 0.2]] }; },
  // That morning in August 1942...: Treasure Island at dawn, the whole blimp at its mast from off its nose quarter, a sailor of
  // the ground crew in his whites in the near ground turned to it, another by the car
  // (Contact review 5, #3: the hangar's long front ran off the right edge, half a building at one edge) seen from the other
  // flank, off the nose quarter on the bay side, so the hangar and the barracks stand behind the lens, wholly out of frame;
  // the nose and the mast now at the left, the sailor in the near ground at the right under the envelope's after half, turned
  // to the mast; the second sailor stands at the car on the near side
  mast: (s, f) => { const q = MOORED(), m = envMid(q), H = TU("MA", [81.4, -6.9, -47, 10, -9.5, 0, 46, 7.5, 0.62, 5.6, 0.5, 6.0, -1.15]), sd = Math.sign(H[2]) || 1;
    const cp = add(m, H[0], H[1], H[2]), lk = add(m, H[3], H[4], H[5]), w1 = fgPt(cp, lk, H[7], H[8], gI, SET.island[0]), c1 = carIn(q, 0, 0, 0), w2 = gI(c1[0] - SET.island[0] + 0.6, c1[2] + 2.4 * sd);
    return { light: "dawn", set: "island", dof: 0, focus: m, shadowR: 90, blimp: q, glare: 0.6,
      people: [P("crew1", w1, "smile", 0, { side: { phase: 0, mirror: H[8] > 0, stand: true } }), P("crew2", w2, "smile", 0, { extra: true, side: { phase: 0, mirror: false, stand: true, carry: carIn(q, 0.8, 0.95, sd * (CAR_W / 2 + 0.05)) } })],
      cam: mv(s, f, { pos: cp, look: lk, fov: H[6] }, { pos: L3(cp, lk, 0.015), look: add(lk, 0, 0.3, 0), fov: H[6] }),
      // (Contact review 3: the envelope and the car sat on his head) the lens a little higher and the sailor further left, so
      // his head sits below the far car and clear of it; dry grass near the lens fills the bottom fifth
      fore: [{ k: "grass", p: fgPt(cp, lk, H[9], H[10], gI, SET.island[0]), s: 1.0 }, { k: "grass", p: fgPt(cp, lk, H[11], H[12], gI, SET.island[0]), s: 0.9 }],
      subjects: [["the blimp", flank(q, 1), 3], ["the sailor", head(w1, 1.45), 0.25]] }; },
  // ...the L-8 had lifted off from Treasure Island: free of the mast, rising over the field, the props turning; the two ground
  // crew in their whites close in the near ground watching it go, one waving
  // (Contact review 3: the far mast's red top sat on the right sailor's head) he stands left of the mast, between it and the car
  // (Contact review 4, #4: the hangar's roofline ran across the left sailor's hair and its corner stood behind the right one's
  // head) the lens is lifted above the sailors' heads, so the far field's edge, the hangar and the mast all stand above their
  // hats and their heads are seen against the near grass; the camera swung round toward the nose so the hangar sits off at the
  // right, the two men a little further apart (his wave clear of the other's head), the blimp further off and rising less
  // steeply so it stays whole under the TREASURE ISLAND pill
  // (Contact review 5, #4: the hangar's front ran off the right edge, and the waving sailor touched the left edge) seen from
  // the bay side, like the mast shot before it, so the hangar and barracks are behind the lens; the two sailors moved in from
  // the left edge (the waver's whole figure has a margin, his wave clear of the other man)
  liftoff: (s, f) => { const u = u01(s, f), q0 = MOORED(), H = TU("LO", [158.5, -6.9, -91.5, 8, -22, 0, 44, 5.3, -0.75, 5.8, 0.0, 3, 2, 5, 4.0, 0.55, 3.7, 1.05]);
    const q = { ...q0, p: add(q0.p, 4 * u, H[12] + H[13] * u * u, 0), pitch: 0.06, prop: 1 }, m0 = envMid(q0);
    const cp = add(m0, H[0], H[1], H[2]), lk0 = add(m0, H[3], H[4], H[5]);
    const g1 = fgPt(cp, lk0, H[7], H[8], gI, SET.island[0]), g2 = fgPt(cp, lk0, H[9], H[10], gI, SET.island[0]);
    return { light: "dawn", set: "island", dof: 0, focus: envMid(q), shadowR: 120, blimp: q,
      people: [P("crew1", g1, "smile", 0, { wave: 1, heading: Math.atan2(cp[0] - g1[0], cp[2] - g1[2]) + 0.6 }), P("crew2", g2, "smile", 0, { heading: Math.atan2(cp[0] - g2[0], cp[2] - g2[2]) + 0.6 })],
      cam: mv(s, f, { pos: cp, look: lk0, fov: H[6] }, { pos: add(cp, 0.04, 0, -0.03), look: add(lk0, 0, H[11], 0), fov: H[6] }),
      fore: [{ k: "grass", p: fgPt(cp, lk0, H[14], H[15], gI, SET.island[0]), s: 0.85 }, { k: "grass", p: fgPt(cp, lk0, H[16], H[17], gI, SET.island[0]), s: 0.75 }],
      subjects: [["the blimp", flank(q, 1), 3], ["the sailors", head(g1, 1.45), 0.25]] }; },
  // ...to hunt for Japanese submarines.: inside the car, from the right side across it: Adams waist-up in profile at the left
  // windows, binoculars to his eyes, scanning the sea far below. (Contact review 3, round 4: the binoculars floated at his eye
  // with no hand on them and an arm curled over his chin: they are bigger, held out level ahead of his face at 3/4 so both
  // barrels show, both hands under the barrels; the camera is panned so the parachute rack and its ring stay out at the left)
  hunt: (s, f) => { const tt = t(f - s.a), q = fly(Co(-60, 150, 300 + 20 * tt), YAW_PZ, { pitch: 0.02 }), H = TU("HU", [-2.6, 1.4, 0.4, -0.1, 1.25, -0.2, 50, 1.4, 0.45, -0.3, -0.12]), ap = carIn(q, H[9], 0, H[10]);
    const hd = head(ap, 1.45), bp = carIn(q, H[9], H[7], H[10] - H[8]), look = carIn(q, H[9] - 0.92, H[7] - 0.1, H[10] - H[8] - 0.77);
    const c0: Shot = { pos: carIn(q, H[0], H[1], H[2]), look: carIn(q, H[3], H[4], H[5]), fov: H[6] };
    return { light: "day", set: "coast", dof: 0.2, focus: hd, closeup: true, shadowR: 30, blimp: { ...q, inside: true }, blimpCrop: true, near: 0.05,
      people: [P("adams", ap, "set", 0, { onBoard: true, noCast: true, side: { phase: 0, mirror: false, stand: true, carry: carIn(q, H[9] + 0.02, H[7] - 0.075, H[10] - H[8] + 0.04), carry2: carIn(q, H[9] - 0.04, H[7] - 0.07, H[10] - H[8] - 0.07) } })],
      props: [{ k: "bino", p: bp, q: look, s: 1.5 }],
      cam: mv(s, f, c0, slide(c0, 0.06, 0, 0)), subjects: [["Adams", hd, 0.2]] }; },
  // Aboard were two officers: Lieutenant Ernest Cody...: from the nose, inside, looking aft: Cody big in front at the rudder wheel,
  // his hands on it, and Adams standing behind him by the right windows, both in their yellow life jackets. (Contact review 3,
  // round 4: the helm was a cut dark shape at the bottom right with his arms running off the edge, the panel's edge a black
  // slash: the camera stands where the instrument panel is (left out: noDash), the whole helm low in front of him with his hands
  // on its rim, Cody centred and below the name pill)
  cody: (s, f) => { const q = fly(Co(-60, 150, 520 + 20 * t(f - s.a)), YAW_PZ), hd = carIn(q, 2.15, 1.25, -0.1), H = TU("CO", [3.55, 1.6, -0.2, 1, 0.95, 0, 80]);
    const c0: Shot = { pos: carIn(q, H[0], H[1], H[2]), look: carIn(q, H[3], H[4], H[5]), fov: H[6] };
    const cody = P("cody", carIn(q, 2.1, 0.5, -0.1), "set", 0, { mode: "sit", onBoard: true, seated: true, noCast: true, hw: [carIn(q, 2.7, 1.12, -0.28), carIn(q, 2.7, 1.12, 0.08)] });
    const adams = P("adams", carIn(q, 0.75, 0, 0.72), "set", 0, { mode: "stand", onBoard: true, noCast: true });
    return { light: "day", set: "coast", dof: 0.3, focus: hd, closeup: true, shadowR: 30, blimp: { ...q, inside: true, noDash: true }, blimpCrop: true, near: 0.05, people: [cody, adams],
      cam: mv(s, f, c0, slide(c0, 0, 0.03, -0.03)), subjects: [["Cody", hd, 0.2], ["Adams", carIn(q, 0.75, 1.5, 0.72), 0.2]] }; },
  // ...and Ensign Charles Adams.: from aft in the car, Adams in profile turned to the radio on the left wall, his hands on its
  // knobs, the windscreen and the sea ahead
  adams: (s, f) => { const q = fly(Co(-60, 150, 540 + 20 * t(f - s.a)), YAW_PZ), ap = carIn(q, 1.04, 0, -0.1), hd = head(ap, 1.0), H = TU("AD", [2.45, 1.25, 0.85, 0.8, 1.05, -0.3, 64]);
    const c0: Shot = { pos: carIn(q, H[0], H[1], H[2]), look: carIn(q, H[3], H[4], H[5]), fov: H[6] };
    return { light: "day", set: "coast", dof: 0.3, focus: hd, closeup: true, shadowR: 30, blimp: { ...q, inside: true, hung: true, noPilotSeat: true }, blimpCrop: true, near: 0.05,
      people: [P("adams", ap, "set", 0, { onBoard: true, seated: true, noCast: true, side: { phase: 0, mirror: false, sit: true, carry: carIn(q, 0.98, 0.96, -CAR_W / 2 + 0.47), carry2: carIn(q, 1.15, 0.98, -CAR_W / 2 + 0.47) } })],
      cam: mv(s, f, c0, slide(c0, 0.08, 0, 0)), subjects: [["Adams", hd, 0.2]] }; },
  // Off the coast, they radioed...: Adams from the front, three-quarter, talking into the hand microphone (its cord running back
  // to the radio), the headset on, one hand on the radio's knob, the coast through the windows
  radio: (s, f) => { const q = fly(Co(-180, 120, 700), YAW_MZ + 0.4), seat = carIn(q, 0.98, 0.5, -0.12), hd = carIn(q, 0.98, 1.25, -0.12), H = TU("RA", [1.4, 0.15, 0.8, 0, -0.15, -0.1, 52]);
    const mic = carIn(q, 1.2, 1.18, -0.05);
    const c0: Shot = { pos: carIn(q, 0.98 + H[0], 1.25 + H[1], -0.12 + H[2]), look: carIn(q, 0.98 + H[3], 1.25 + H[4], -0.12 + H[5]), fov: H[6] };
    // (Contact review 5, #8: the pilot's seat, standing right at the lens, was a big brown slab cut by the right and bottom
    // edges against his arm) the pilot's seat is left out of this close (noPilotSeat), and the parachute rack, cut by the left
    // edge, with it (noChutes)
    return { light: "day", set: "coast", dof: 0.3, focus: hd, closeup: true, shadowR: 30, blimp: { ...q, inside: true, noPilotSeat: true, noChutes: true }, blimpCrop: true, near: 0.05,
      people: [P("adamsR", seat, "talk", 0, { mode: "sit", onBoard: true, seated: true, noCast: true, hw: [add(mic, 0, -0.08, 0), carIn(q, 0.7, 1.0, -CAR_W / 2 + 0.47)] })],
      props: [{ k: "mic", p: mic, q: add(mic, 0, 1, 0), cord: [carIn(q, 1.15, 0.95, -0.4), carIn(q, 1.0, 1.0, -0.9)] }],
      cam: mv(s, f, c0, slide(c0, -0.06, 0.02, 0)), subjects: [["Adams", hd, 0.2]] }; },
  // ...an oil slick. It was the last anyone heard from them.: looking down over the water: a wide, glossy patch of oil film
  // with a rainbow sheen at its ragged edge fills the lower half; the whole blimp flying over beyond it
  slick: (s, f) => { const tt = t(f - s.a), H = TU("SL", [0, 30, -50, 0, 15, 25, 54, 1.06, 1.0, 24, 25, 0, -6, 1.1]), sp = add(SLICK, 0, 0, 0);
    const q = fly(add(SLICK, H[12] + 2.5 * tt, H[9], H[10] + H[11]), H[13] ?? 0.6, { roll: -0.03 }), m = envMid(q);
    const c0: Shot = { pos: add(sp, H[0], H[1], H[2]), look: add(sp, H[3], H[4], H[5]), fov: H[6] };
    return { light: "day", set: "coast", dof: 0, focus: m, shadowR: 200, blimp: q, glare: 0.15, slick: [sp[0], sp[2], 22, H[8]],
      cam: move(c0, { ...c0, pos: add(sp, H[0] * H[7], H[1] * H[7], H[2] * H[7]) }, f, s.a, s.b, (x) => smooth(x) * 0.9 + 0.1 * x), subjects: [["the blimp", m, 4], ["the slick", sp, 20]] }; },
  // Hours later, the blimp drifted in and bumped down on a beach.: from up the sand, the whole blimp coming in nose first over
  // the surf and its car bumping down; the two surf fishermen with their rods close in the near ground, turned to it
  beach: (s, f) => { const fb = Wc(5, "bumped") + 6, q = beachPose(f, s.a, fb), qe = beachPose(fb, s.a, fb), me = envMid(qe), H = TU("BE", [110, 3.4, -8, -2, -19, -5, 52, 5.2, -0.35, 6.0, 0.45, 4.4, -0.8, 4.6, 0.85]);
    const cp = add(me, H[0], H[1] - me[1] + BEACH[1], H[2]), lk = add(me, H[3], H[4] - me[1] + 6, H[5]), w1 = fgPt(cp, lk, H[7], H[8], gC, SET.coast[0]), w2 = fgPt(cp, lk, H[9], H[10], gC, SET.coast[0]);
    // (Contact review 3: the blond man's rod ran up behind the other man's head, and both hands sat under the caption) each rod
    // is held at chest height and leans outward, away from the other man: the left man's to the frame's left (+z), the right
    // man's to the frame's right (-z)
    const rod = (w: V3, sz: number): [V3, V3] => [add(w, -0.25, 1.22, 0.3 * sz), add(w, -1.0, 2.6, 1.5 * sz)];
    const r1 = rod(w1, 1), r2 = rod(w2, -1);
    return { light: "day", set: "coast", dof: 0, focus: envMid(q), shadowR: 120, blimp: q, glare: 0.8,
      people: [P("fish1", w1, "shock", 0, { side: { phase: 0, mirror: true, stand: true, carry: r1[0] } }), P("fish2", w2, "shock", 0, { side: { phase: 0, mirror: true, stand: true, carry: r2[0] } })],
      props: [{ k: "rod", p: r1[0], q: r1[1] }, { k: "rod", p: r2[0], q: r2[1] }],
      cam: { pos: L3(cp, lk, 0.015 * smooth(u01(s, f))), look: lk, fov: H[6], roll: 0 },
      // (Contact review 4, #10: the blimp sat behind both men's heads, the nose in the Like column) the lens stands higher and
      // looks a little down, so the whole envelope rides clear above the hats and the nose stays left of the column; dune grass
      // near the lens at both bottom corners keeps the bottom fifth from being bare sand
      fore: [{ k: "grass", p: fgPt(cp, lk, H[11], H[12], gC, SET.coast[0]), s: 0.45 }, { k: "grass", p: fgPt(cp, lk, H[13], H[14], gC, SET.coast[0]), s: 0.4 }],
      subjects: [["the blimp", flank(q, 1), 3], ["the fishermen", head(w1, 1.45), 0.25]] }; },
  // Two fishermen grabbed its lines, but it tore free: side-on, the car hanging low over the sand with its two handling lines
  // knotted to the bow ring under its nose; the two fishermen near us leaning back hauling on them, facing it; on "tore" the
  // blimp lifts and the lines run up out of their hands
  fish: (s, f) => { const ft = TEAR(), up = clamp01((f - ft) / 26), H = TU("FI", [9, 1.3, 0.3, 1.5, 56, 0.78, 2.4, 2.2, 0]);
    // (Contact review 5, round 6: the car's lower outrigger bar ran along the hat brim and through the blond head) the car now
    // hangs 1.2 m higher over the sand, so both outrigger bars run well above the hat crown and the blond head
    // (Contact review 3: the lines ran off the top-left corner to nothing, so they read as two bamboo poles) from the land side,
    // facing the car's glazed bow as it hangs low over the sand, the envelope above it: the two handling lines are knotted to the
    // bow and run out in a V to the two men, one each side, hauling (each line ends in his hands, clear of both heads)
    const q0: BlimpPose = { ...beachPose(s.a + 999, 0, 1), pitch: H[8] }; q0.p = add(q0.p, 0, H[7], 0);
    const q: BlimpPose = { ...q0, p: add(q0.p, 0, 7 * smooth(up), 1.5 * up), pitch: H[8] * (1 - up) + 0.05 * up, softShadow: true };
    const ring = (qq: BlimpPose) => bw(qq, [3.95, 0.45, 0]), bow = ring(q), b0 = ring(q0);
    const f1 = gC(b0[0] - SET.coast[0] + H[5], b0[2] - H[6]), f2 = gC(b0[0] - SET.coast[0] - H[5], b0[2] - H[6] - 0.3), held = up <= 0;
    const h1 = add(f1, -0.4, 1.15, 0.2), h2 = add(f2, 0.4, 1.15, 0.2);
    const end1 = held ? h1 : add(bow, 0.3, -2.2 * (1 - up) - 0.9, 0.1), end2 = held ? h2 : add(bow, -0.3, -2.4 * (1 - up) - 1.0, 0.1);
    const line = (a: V3, b: V3): V3[] => [a, add(L3(a, b, 0.33), 0, -0.2, 0), add(L3(a, b, 0.66), 0, -0.16, 0), b];
    const o: V3 = [b0[0], f1[1], b0[2]], cp = add(o, H[2], H[1], -H[0]), lk = add(o, 0, H[3], 0);
    return { light: "day", set: "coast", dof: 0, focus: head(f1, 1.4), shadowR: 60, blimp: q, blimpCrop: true,
      lines: [line(add(bow, 0.08, 0, 0), end1), line(add(bow, -0.08, 0, 0), end2)],
      people: [P("fish1", f1, held ? "set" : "shock", 0, { lean: held ? 0.2 : 0, side: { phase: 0, mirror: true, stand: true, carry: held ? h1 : undefined, carry2: held ? add(h1, 0.22, -0.08, -0.1) : undefined } }), P("fish2", f2, held ? "set" : "shock", 0, { lean: held ? 0.2 : 0, side: { phase: 0, mirror: false, stand: true, carry: held ? h2 : undefined, carry2: held ? add(h2, -0.22, -0.08, -0.1) : undefined } })],
      cam: mv(s, f, { pos: cp, look: lk, fov: H[4] }, { pos: add(cp, 0, 0.1, -0.3), look: lk, fov: H[4] }), fore: [{ k: "grass", p: fgPt(cp, lk, 3.2, -1.15, gC, 0), s: 1.1 }, { k: "grass", p: fgPt(cp, lk, 3.4, 1.1, gC, 0), s: 1.0 }, { k: "log", p: fgPt(cp, lk, 2.3, 0.2, gC, 0), s: 0.9, yaw: 0.25 }, { k: "grass", p: fgPt(cp, lk, 2.5, -0.45, gC, 0), s: 0.8 }],
      subjects: [["the first fisherman", head(f1, 1.4), 0.25], ["the second fisherman", head(f2, 1.4), 0.25], ["the car's bow", bow, 0.5]] }; },
  // ...dropped one of its depth charges, and rose again.: A, low on the sand looking up past dune grass: the car just above, a
  // depth bomb falling away from its rack; B (on "and rose again"), the bomb lying on the sand near us, the whole blimp
  // climbing away inland over the bluff
  // (Contact review 3: the DEPTH CHARGE pill lay across the car, cut by the left and top edges) the camera stands back and
  // low, so the whole car sits under the pill with the bomb falling from it to the sand; the look follows the car as it rises
  charge: (s0, f) => { const [i, s] = beat(s0, f, [gs(Wc(6, "and"))]), q0 = beachPose(s0.a + 999, 0, 1);
    const qa = (k: number): BlimpPose => ({ ...q0, p: add(q0.p, 0, 8.2 + 3 * k, -2 - 2 * k), pitch: 0.05, charges: [true, false] });
    if (i === 0) { const u = u01(s, f), q = qa(u), rack = bw(q, [-2.4, 0.42, CAR_W / 2 + 0.34]), fall = clamp01((f - s.a - 3) / 22), chP = add(rack, 0, -9 * fall * fall, 0);
      const H = TU("CH", [-13, -5.5, 24, 0, 0.8, 1, 54, 24, -4.5, 24.5, 4.5, 19, 1.3]), o = bw(qa(0), [0, 0, 0]), cp = add(o, H[0], H[1], H[2]), lk = add(o, H[3], H[4], H[5]);
      return { light: "day", set: "coast", dof: 0, focus: o, shadowR: 60, blimp: q, blimpCrop: true, charge: { p: chP, r: [0, 0.1, -1.3 * fall], puff: 0 },
        fore: [{ k: "grass", p: fgPt(cp, lk, H[11] ?? 5, -1.2, gC, 0), s: 1.3 }, { k: "grass", p: fgPt(cp, lk, (H[11] ?? 5) + 0.6, 1.4, gC, 0), s: 1.1 }, { k: "rock", p: fgPt(cp, lk, (H[11] ?? 5) + 0.3, 0.2, gC, 0), s: 0.6 }],
        people: [P("fish1", fgPt(cp, lk, H[7], H[8], gC, 0), "shock", 0, { side: { phase: 0, mirror: false, stand: true } }), P("fish2", fgPt(cp, lk, H[9], H[10], gC, 0), "shock", 0, { side: { phase: 0, mirror: true, stand: true } })],
        cam: mv(s, f, CT(o, H), { ...slide(CT(o, H), 0, -0.15, 0.2), look: add(lk, 0, H[12] ?? 0, 0) }), subjects: [["the depth charge", chP, 0.2], ["the car", o, 1]] }; }
    // (Contact review 3: seen nose-away from below it read as diving nose-down into the dune, under a dark shadow wedge) now
    // side-on across the sky, nose to the right and up, climbing clear above the bluff; the envelope casts no shadow
    const Q = TU("CRQ", [-110, 30, 0, 1.57, 7, 0.24]), u = u01(s, f), q: BlimpPose = { ...q0, p: add(q0.p, Q[0], Q[1] + Q[4] * smooth(u), Q[2]), yaw: Q[3], pitch: Q[5], charges: [true, false], softShadow: true }, m = envMid(q);
    const H = TU("CR", [0.8, 1.0, 2.2, -50, 10, -3, 52, 4, 12, -4.5, 2.0]), land = gC(H[7], BEACH[2] + H[8]);
    return { light: "day", set: "coast", dof: 0, focus: m, shadowR: 150, blimp: q, charge: { p: add(land, H[9] ?? 0, 0.3, H[10] ?? 0), r: [0, 0.5, 0.12] },
      cam: mv(s, f, CT(land, H), slide(CT(land, H), -0.3, 0, 0)), subjects: [["the blimp", flank(q, 1), 4], ["the depth charge", add(land, H[9] ?? 0, 0.3, H[10] ?? 0), 0.2]] }; },
  // Sagging as it lost helium, it scraped over rooftops...: from up on the hillside, over the near rooftops: the sagging blimp
  // drifting in nose first just over the roofs across the road, its car brushing the ridges (Contact review 3: the lower third
  // was one flat roof plane read as bare orange ground; now higher and further up the hill, so the near row's hipped roofs and
  // ridges fill the bottom and read as rooftops)
  sag: (s, f) => { const qa = (u: number) => fly(add(gS(-6, 27 - 12 * u), 0, 9.4 - 0.8 * u, 0), H[7], { sag: 0.45 + 0.15 * u, prop: 0, roll: 0.05, pitch: 0.03, charges: [true, false] }), H = TU("SA", [-60, 24, -50, -2, 5, 24, 40, 2.7]);
    const u = u01(s, f), q = qa(u), m = envMid(q);
    return { light: "street", set: "street", dof: 0, focus: m, shadowR: 80, blimp: q,
      cam: mv(s, f, C(add(gS(H[0], H[2]), 0, H[1], 0), add(gS(H[3], H[5]), 0, H[4], 0), H[6]), C(add(gS(H[0] + 6, H[2] + 2), 0, H[1] - 1.5, 0), add(gS(H[3], H[5] - 2), 0, H[4], 0), H[6])), subjects: [["the blimp", flank(q, -1), 3]] }; },
  // ...and settled into a Daly City street.: (Contact review 3: low in the street with a bush each side and the blimp in the
  // middle third, it repeated hook B) from a front porch up the street ahead of its nose, over the white picket fences round its front lawn: the blimp
  // sinking the last few metres onto the road between the row houses, its envelope folding; it
  // swings into line with the street as it comes down (seen 3/4, not nose-on: nose-on the folded envelope read as a blob)
  // (Contact review 4, round 5: from the porch it was still near end-on, a white beanbag with NAVY wrapped round to "NAVI" and
  // the car hidden) now from high over the door side's back gardens, nose quarter: the whole tube with its car, the four fins,
  // L-8 and the whole NAVY, swinging from 0.12 rad into the street's line (REST, as the firemen's shots); the near row's
  // roofs fill the bottom, two garden bushes cover the bare backyard corner
  settle: (s, f) => { const u = u01(s, f), r = REST(), k = smooth(clamp01(u * 1.4)), q: BlimpPose = { ...r, p: add(r.p, 0, 5 * (1 - k), 0), yaw: TU("SEY", [0.12, 0])[0] * (1 - u) + TU("SEY", [0.12, 0])[1], sag: 0.6 + 0.4 * k, door: 0, roll: 0.04 * (1 - k) };
    const o = gS(0, 0), H = TU("SE", [50, 32, 40, 6, 3.5, 2, 56, 31, 29, 5, -9, -1]), cp = add(gS(H[0], H[2]), 0, H[1], 0), lk = add(o, H[3], H[4], H[5]);
    return { light: "street", set: "street", dof: 0, focus: envMid(q), shadowR: 90, blimp: q, blimpCrop: true, fore: [{ k: "bush", p: gS(H[7], H[8]), s: H[9] }, { k: "bush", p: gS(H[7] + H[10], H[8] + H[11]), s: H[9] * 0.8 }],
      cam: mv(s, f, { pos: cp, look: lk, fov: H[6] }, { pos: add(cp, -0.3, -0.1, 0), look: add(lk, 0, -0.5, 0), fov: H[6] }), subjects: [["the blimp", envMid(q), 4]] }; },
  // Firemen ran to the control car. Its door was standing open.: A, from the far lawn square to the car's door side: two Daly
  // City firemen running in from the left straight at the open door; B (on "Its door"), at the car's open door: the two
  // firemen at it, the nearer one leaning in to look, the other looking at it
  fire: (s0, f) => { const [i, s] = beat(s0, f, [gs(Wc(8, "its"))]), q = REST(), d = carIn(q, (DOOR_X0 + DOOR_X1) / 2, 0, CAR_W / 2);
    if (i === 0) { // (Contact review 3: they walked to the right past the open door toward a propeller whose hub sat by a helmet,
      // over a bare asphalt bottom; the line says "ran") from the far kerb's lawn, square to the car's door side: the two firemen
      // RUN in from the left, leaning in, long strides, straight at the open door; the engine and its propeller stay out past the
      // right edge; kerb, lawn and grass near the lens fill the bottom
      const u = u01(s, f), H = TU("FR", [-2.6, 1.8, 11.2, -1.7, -0.3, 0, 46, -2.6, 3.5, 1.35, 0.65, 0.5, 0.6, 4.3, -0.75, 4.6, 1.0, 4.0, 0.45]), ph = t(f) * 1.35, run = H[9] * (1 - Math.pow(1 - u, 1.6));
      const p1 = add(d, H[7] + run, 0, H[8]), p2 = add(d, H[7] - H[10] + run * 0.97, 0, H[8] + H[12]), cp = CT(d, H);
      const runner = (ph0: number) => ({ tilt: -0.13, side: { phase: ph0 % 1, mirror: false, stride: 1.45, stomp: 1.1 } });
      // (Contact review 5, round 6: the porthole row sat on both helmets and giant cut-off "NA" letters filled the top) the lens is
      // 1.3 m higher and the runners 1.75 m nearer it, so their helmets pass well below the portholes against the hull's lower
      // skin; the envelope is plain in this beat, as in B
      return { light: "street", set: "street", dof: 0.1, focus: head(p1), shadowR: 50, blimp: { ...q, plain: true }, blimpCrop: true,
        people: [P("fire1", gS(p1[0] - SET.street[0], p1[2]), "shock", 0, runner(ph)), P("fire2", gS(p2[0] - SET.street[0], p2[2]), "shock", 0, runner(ph + 0.5))],
        fore: [{ k: "grass", p: fgPt(cp.pos, cp.look, H[13], H[14], gS, SET.street[0]), s: 0.6 }, { k: "grass", p: fgPt(cp.pos, cp.look, H[17], H[18], gS, SET.street[0]), s: 0.5 }, { k: "bush", p: fgPt(cp.pos, cp.look, H[15], H[16], gS, SET.street[0]), s: 0.6 }],
        cam: mv(s, f, cp, slide(cp, H[11], 0, 0)), subjects: [["the fireman", head(p1, 1.45), 0.25], ["the second fireman", head(p2, 1.45), 0.25], ["the door", add(d, 0, 1, 0), 0.3]] }; }
    // (Contact review 3: the right fireman stood in front of the door facing away from it, his head in the Like/Share column, the
    // left one faced him, nobody looked into the door; the engine nacelle was a grey cylinder cut by the right edge) the nearer
    // fireman stands at the doorway's jamb leaning in, his head in the opening, pointing inside; the second stands left of him,
    // facing the door, shocked; both heads left of the door's hinge side; the fire engine is left out of this beat; verge grass near the lens
    // (Contact review 4, round 5: the porthole row sat on the left man's helmet and a parachute pack, seen through the doorway,
    // over the right man's) the second fireman now stands aft of the portholes, against plain skin; the nearer one stands in the
    // open doorway with the door latched open (its leaf stands out at the hinge), the packs left out (noChutes, they are the next
    // line's reveal); the envelope's giant cut-off letters left off (plain); the grass tufts nearer the lens
    const H = TU("FD", [-0.95, 0.15, 11, -0.9, 0.95, 0.3, 38, -0.15, 0.35, -2.25, 0.9, 2.6, -0.42, 2.9, 0.4]), cB = CT(d, H), e1 = gS(d[0] - SET.street[0] + H[7], d[2] + H[8]), e2 = gS(d[0] - SET.street[0] + H[9], d[2] + H[10]);
    return { light: "street", set: "street", dof: 0.15, focus: add(d, 0, 1.0, 0), shadowR: 40, blimp: { ...q, door: 1, inside: true, noChutes: true, plain: true }, blimpCrop: true,
      fore: [{ k: "grass", p: fgPt(cB.pos, cB.look, H[11], H[12], gS, SET.street[0]), s: 0.32 }, { k: "grass", p: fgPt(cB.pos, cB.look, H[13], H[14], gS, SET.street[0]), s: 0.28 }],
      people: [P("fire1", e1, "set", 0, { lean: 0.25, side: { phase: 0, mirror: false, stand: true, point: add(d, 0.15, 1.3, -0.4) } }), P("fire2", e2, "shock", 0, { side: { phase: 0, mirror: false, stand: true } })],
      cam: mv(s, f, cB, slide(cB, -0.3, 0, -0.15)), subjects: [["the door", add(d, 0, 1.0, 0), 0.3], ["the second fireman", head(e2, 1.45), 0.25]] }; },
  // The parachutes were still aboard.: inside, looking aft along the left wall: the three parachute packs stowed on their rack,
  // harness straps hanging; the PARACHUTES pill
  chutes: (s, f) => { const q = REST(), c = carIn(q, -2.1, 1.2, -0.7), H = TU("PC", [-0.75, 1.32, 0.3, -2.1, 1.08, -0.72, 50]);
    const c0: Shot = { pos: carIn(q, H[0], H[1], H[2]), look: carIn(q, H[3], H[4], H[5]), fov: H[6] };
    return { light: "street", set: "street", dof: 0.25, focus: c, shadowR: 30, blimp: { ...q, inside: true }, blimpCrop: true, near: 0.05,
      cam: mv(s, f, c0, push(c0, 0.08)), subjects: [["the parachutes", c, 0.2]] }; },
  // So was the life raft. The radio worked.: A, from above, the yellow life raft bundle on the floor aft, its paddles strapped on;
  // the LIFE RAFT pill; B (on "The radio worked"), the radio close: its lit tuning band and red lamp, the headset and the hand
  // microphone hung beside it
  raft: (s0, f) => { const [i, s] = beat(s0, f, [gs(Wc(9, "the", 3))]), q = REST();
    // (Contact review 3: the jacket board was cut by the left edge and gave the missing-jackets reveal away, and the lower third
    // was bare floor) from the forward-left corner looking diagonally aft and down, so the raft's long diagonal stands up the
    // frame and reaches the bottom fifth; the board is left out of this shot (noBoard)
    if (i === 0) { const rf = carIn(q, -2.95, 0.3, 0.25), H = TU("RF", [-2.5, 2.1, -0.28, -3.15, 0.45, 0.67, 75]); // the LIFE RAFT pill stands from the beat's first frame and "So was the life raft" is muted under it (the raft fills the caption band)
      const c0: Shot = { pos: carIn(q, H[0], H[1], H[2]), look: carIn(q, H[3], H[4], H[5]), fov: H[6] };
      return { light: "street", set: "street", dof: 0.25, focus: rf, shadowR: 30, blimp: { ...q, inside: true, noBoard: true }, blimpCrop: true, near: 0.05, cam: mv(s, f, c0, push(c0, 0.06)), subjects: [["the life raft", rf, 0.2]] }; }
    // (Contact review 4, round 5: Adams's seat back, cut by the left edge, was a brown slab) pulled back to the car's right wall
    // and tilted up, so his empty seat stands whole in front of the working radio, foot ring to back; the hung headset/mic left
    // off (the mic's chrome ball peeked from behind the seat back as a white sliver)
    const rd = carIn(q, 0.8, 1.11, -CAR_W / 2 + 0.47), H = TU("RD", [0.8, 1.25, 0.85, 0.8, 0.86, -0.5, 84]);
    const c0: Shot = { pos: carIn(q, H[0], H[1], H[2]), look: carIn(q, H[3], H[4], H[5]), fov: H[6] };
    return { light: "street", set: "street", dof: 0.25, focus: rd, shadowR: 30, blimp: { ...q, inside: true }, blimpCrop: true, near: 0.05, cam: mv(s, f, c0, push(c0, 0.05)), subjects: [["the radio", rd, 0.2]] }; },
  // The only things missing were the two men, and their life jackets.: A, from the windscreen looking aft down the empty car: the
  // two empty seats, the stowed packs, the radio, the open door with the street outside; B (on "and their life jackets"), close
  // on the board by the door where the two life jackets hung: two empty hooks under their stencilled outlines
  missing: (s0, f) => { const [i, s] = beat(s0, f, [gs(Wc(10, "and"))]), q = REST();
    // (Contact review 3, round 4: the near seat was cut by the bottom edge) tilted further down and a little wider, so both
    // empty seats stand whole down to their foot rings; the helm, right under this camera, is left out (noHelm) so it is not a
    // cut shape across the bottom
    if (i === 0) { const c = carIn(q, 1.4, 0.8, -0.2), H = TU("MS", [3.0, 1.9, 0.0, 0.0, -0.3, -0.5, 74]); // (Contact review 3: the raft bag was cut by the left edge) wider, from the windscreen's middle, so the raft and the radio are whole; the jacket board (the next beat's reveal, here a sideways sliver at the edge) is left out
      const c0: Shot = { pos: carIn(q, H[0], H[1], H[2]), look: carIn(q, H[3], H[4], H[5]), fov: H[6] };
      return { light: "street", set: "street", dof: 0.25, focus: c, shadowR: 30, blimp: { ...q, inside: true, hung: true, noBoard: true, noHelm: true, seatShade: true }, blimpCrop: true, near: 0.05, cam: mv(s, f, c0, slide(c0, -0.04, 0, -0.04)), subjects: [["the empty seats", c, 0.2]] }; }
    // (Contact review 3, round 4: the board was cut by both edges, blank wall filled the lower 22 %, and its painted title repeated
    // the caption) the board is now tall and has no writing (bmodel.ts); the camera stands across the aisle in front of the parachute rack, square on,
    // so the whole board stands in the frame from just under the top safe line to the bottom fifth, with a slow settle, no push
    const jb = carIn(q, -2.07, 0.68, CAR_W / 2 - 0.09), H = TU("MB", [-2.07, 0.8, -0.4, -2.07, 0.78, 0.86, 70]);
    const c0: Shot = { pos: carIn(q, H[0], H[1], H[2]), look: carIn(q, H[3], H[4], H[5]), fov: H[6] };
    return { light: "street", set: "street", dof: 0.2, focus: jb, shadowR: 30, blimp: { ...q, inside: true, jackets: true, noRaft: true }, blimpCrop: true, near: 0.05,
      cam: mv(s, f, c0, push(c0, 0.03)), subjects: [["the empty hooks", jb, 0.2]] }; },
  // The Navy searched the sea and the coast.: on the patrol boat's deck, from forward along the rail: two sailors at it in
  // profile looking out over the water toward the coast, one with binoculars to his eyes, the other pointing.
  // (Contact review 3, round 4 group 11: both faced away from the coast with the binoculars out of the back of a head, and a
  // black slab (the boat's boot-top band, never rotated) ran across their legs) both now face the coast (mirror false), the
  // binoculars held ahead of the face at 3/4 with both hands under the barrels; the deck is 0.6 m up so they stand on it at the
  // port bulwark; the lens is high (horizon and coast above the heads) and aft of them, the wheelhouse out at the left; a coil of
  // line on the deck fills the bottom fifth. (Contact review 5, round 6 group 3: from 3.4 m up and far aft, looking along the
  // bulwark, its top edge rose through both heads) the lens is now just over their heads (~2.5 m over the deck) and nearer, aft
  // and inboard, looking across the deck toward the coast-side rail: the rail runs at their chests, the sea and the horizon sit
  // above and behind their heads
  search: (s, f) => { const tt = t(f - s.a), bp = Co(40 - 4 * tt, 0, 120), deck = add(bp, 0, 0.08, 0);
    const H = TU("SR", [6.3, 2.45, 1.2, 2.6, 1.7, -1.9, 52, 0.52, 3.6, 2.1]), s1 = add(deck, H[8], H[7], -1.38), s2 = add(deck, H[9], H[7], -1.48), coastP = Co(0, 30, -70);
    const bi = add(s1, 0.07, 1.41, -0.34), bq = add(bi, 12, -2, -60);
    return { light: "day", set: "coast", dof: 0.15, focus: head(s1, 1.4), shadowR: 40, boat: { p: bp, yaw: Math.PI, wake: 1 },
      people: [P("sail1", s1, "set", 0, { onBoard: true, noCast: true, side: { phase: 0, mirror: false, stand: true, carry: add(bi, 0.03, -0.09, -0.05), carry2: add(bi, -0.02, -0.09, 0.04) } }),
        P("sail2", s2, "set", 0, { onBoard: true, noCast: true, side: { phase: 0, mirror: false, stand: true, point: L3(head(s2, 1.35), coastP, 0.012) } })],
      props: [{ k: "bino", p: bi, q: bq, s: 1.4 }],
      cam: mv(s, f, CT(deck, H), slide(CT(deck, H), 0.25, 0, 0)), subjects: [["the sailor", head(s1, 1.4), 0.25], ["the second sailor", head(s2, 1.4), 0.25]] }; },
  // Neither man was ever found. The Navy's best guess:: one sailor alone on the patrol boat's stern in the late light, looking
  // back over the empty sea. (Contact review 5, round 6 group 3: shot from the deck like #19 just before, with the same rail,
  // coil and coast, it read as the same picture held, and the bulwark ran behind his chin) now from high astern, over the wake:
  // the whole stern and the wheelhouse below the lens, the lone sailor at the transom facing aft (toward the lens), his head
  // against the empty deck; no horizon, no coast, the coils and the mast left out (noCoils, noMast: the mast ran off the top),
  // and the flat foam ring (noFoam: from up here it showed as a white slab round the stern); the sea and the wake fill the bottom
  never: (s, f) => { const tt = t(f - s.a), bp = Co(-60 - 3 * tt, 0, 520), sp = add(bp, 6.35, 0.63, 0.1), H = TU("NV", [10.5, 6, 0.4, -2.0, -0.1, -0.1, 42]);
    const cN = CT(sp, H), hd = Math.atan2(cN.pos[0] - sp[0], cN.pos[2] - sp[2]);
    return { light: "late", set: "coast", dof: 0.15, focus: head(sp, 1.4), shadowR: 60, boat: { p: bp, yaw: Math.PI, wake: 0.4, noCoils: true, noMast: true, noFoam: true }, glare: 1.2,
      people: [P("sail1", sp, "weary", 0, { onBoard: true, noCast: true, heading: hd })],
      cam: mv(s, f, cN, push(cN, 0.08)), subjects: [["the sailor", head(sp, 1.4), 0.25]] }; },
  // ...one slipped from the open door, and the other fell trying to save him.: inside the empty car over the sea, looking out
  // through the open door (its frame, the swung-out leaf with its handle) at the sea far below, the coast and the horizon
  door: (s, f) => { const q = fly(Co(-100, 140, 620), YAW_MZ, { door: 1, prop: 1 }), d = carIn(q, (DOOR_X0 + DOOR_X1) / 2, 1.0, CAR_W / 2), H = TU("DO", [-1.1, 1.3, -0.75, -1.05, 0.55, 3.0, 64]);
    const c0: Shot = { pos: carIn(q, H[0], H[1], H[2]), look: carIn(q, H[3], H[4], H[5]), fov: H[6] };
    return { light: "day", set: "coast", dof: 0, focus: d, shadowR: 30, blimp: { ...q, inside: true }, blimpCrop: true, near: 0.05,
      cam: mv(s, f, c0, push(c0, 0.18)), subjects: [["the open door", d, 0.2]] }; },
  // Even the Navy called that conjecture.: a Navy officer in his office reading the report, held up, unsure, the flag behind him
  // (round 4 group 12: `firm`, open eyes, not the bored lidded `stern`; wider so the flag and the Navy crest beside the window show)
  // (round 6 group 4: look point raised 1.1 -> 1.3 so his feet sit ~85 % down and the rug stripe + floor no longer leave dead ground)
  conject: (s, f) => { const o = Rm(0.15, 0, -ROOM.d / 2 + 1.75), pp = add(o, -0.42, 1.15, 0.3), H = TU("CJ", [0.5, 1.25, 3.1, 0.1, 1.3, 0, 62]);
    return { light: "room", set: "room", dof: 0.3, focus: head(o, 1.45), shadowR: 12, roomMode: "report", paper: { p: pp, yaw: 0 },
      people: [P("officer", o, "firm", -0.4, { heading: 0, hw: [add(pp, 0.13, -0.04, 0.01)] })],
      cam: mv(s, f, CT(o, H), slide(CT(o, H), -0.08, 0, -0.06)), subjects: [["the officer", head(o, 1.45), 0.25], ["the report", pp, 0.1]] }; },
  // And the blimp? It was repaired, and it flew for the Navy again.: the L-8 taut and whole again, flying over Treasure Island in
  // the morning sun, seen from the field: the hangar and the mast below it
  repaired: (s, f) => { const tt = t(f - s.a), H = TU("RP", [-10, 2.4, 80, -75, 24, -80, 44, -76, 42, -60, 6]), q = fly(Is(H[7] + 4 * tt, H[8], H[9]), 0.25, { pitch: 0.03 }), m = envMid(q);
    const c0: Shot = { pos: Is(H[0], H[1], H[2]), look: Is(H[3], H[4], H[5]), fov: H[6] };
    return { light: "dawn", set: "island", dof: 0, focus: m, shadowR: 100, blimp: q, glare: 0.5,
      fore: [{ k: "bush", p: fgPt(c0.pos, c0.look, H[10] ?? 4, -0.6, gI, SET.island[0]), s: 1.0 }, { k: "grass", p: fgPt(c0.pos, c0.look, (H[10] ?? 4) - 1.2, 0.6, gI, SET.island[0]), s: 0.8 }, { k: "grass", p: fgPt(c0.pos, c0.look, (H[10] ?? 4) - 0.8, 0.9, gI, SET.island[0]), s: 0.7 }],
      cam: mv(s, f, c0, slide(c0, 0.5, 0, -0.25)), subjects: [["the blimp", flank(q, 1), 3]] }; },
  // Today its empty control car sits in the National Naval Aviation Museum...: A, the museum hall: the car on its plinth behind
  // a rope, the model of the blimp hanging above it, banners on the walls, the rope near us; B (on "Naval Aviation"), a visitor
  // at the rope, quiet, looking at the car's open door
  // (round 4 group 12) the car keeps its engines and stopped props on their outriggers (withEngines) so it reads as an airship's
  // gondola; A is shot off the bow quarter (glazed bow, both props, the model overhead) with a bench near the lens; B cuts in on
  // "National", as the PENSACOLA pill lands, so the pill never covers the model in A
  // (round 4 group 13) B: the visitor stands at the frame's left, facing right toward the car and its open door, his head
  // over the plain wall left of the car's tail (out of the Like/Share column, clear of the banner, the nacelle and the prop), face
  // above the caption band; the camera pans a little toward the tail end and holds nearly still so he does not drift
  museum: (s0, f) => { const [i, s] = beat(s0, f, [Wc(15, "national")]), q: BlimpPose = { p: Mu(0, 0.45 + 0.62 + MU_LIFT, 0), yaw: 0.0, carOnly: true, withEngines: true, door: 1, prop: 0, inside: true }, c = carIn(q, 0, 1.0, 0);
    let vis = Mu(0, 0, 0);
    if (i === 0) { const H = TU("MU", [13.5, -0.6, 6, -1.3, -0.3, -1.1, 57]);
      return { light: "museum", set: "museum", dof: 0, focus: c, shadowR: 30, blimp: q, blimpCrop: true,
        cam: mv(s, f, CT(c, H), slide(CT(c, H), -0.9, -0.2, -0.3)), subjects: [["the control car", c, 1]] }; }
    const H = TU("MV", [16, -1.2, 22, -1.3, 1.0, 1.0, 52, 3.6, -0.72, 0.05, 0]); vis = fgPt(add(c, H[0], H[1], H[2]), add(c, H[3], H[4], H[5]), H[7], H[8], (x, z) => Mu(x, 0, z), SET.museum[0]);
    return { light: "museum", set: "museum", dof: 0.15, focus: head(vis, 1.4), shadowR: 20, blimp: q, blimpCrop: true,
      people: [P("visitor", vis, "firm", 0, { side: { phase: 0, mirror: false, stand: true } })],
      cam: mv(s, f, CT(c, H), slide(CT(c, H), H[9] ?? 0.4, 0, H[10] ?? -0.3)), subjects: [["the visitor", head(vis, 1.4), 0.25], ["the car's door", carIn(q, -1.1, 1.0, CAR_W / 2), 0.2]] }; },
  // What do you think happened out there?: the beach in the late light: one of the surf fishermen at the water's edge, looking
  // out to sea, driftwood near us; no blimp (the subscribe card comes in over it: the shared card, the mascot walks in and
  // smacks Subscribe)
  end: (s, f) => { const o = gC(0, BEACH[2] - 12), H = TU("EN", [0, 1.4, 0, 40, 2.0, 14, 52, 4.4, 0.6, 3.4, -0.5]), hold: Cam = { ...full(CT(o, H)), roll: 0.0 };
    const cam = move({ ...hold, pos: add(hold.pos, 0.4, 0.05, 0.3) }, hold, f, s.a, s.a + 30);
    const fp = fgPt(hold.pos, hold.look, H[7], H[8], gC, 0), lg = fgPt(hold.pos, hold.look, H[9], H[10], gC, 0);
    return { light: "late", set: "coast", dof: 0.2, focus: head(fp, 1.4), shadowR: 40, cam, glare: 1.2,
      people: [P("fish2", fp, "weary", 0, { side: { phase: 0, mirror: false, stand: true } })], fore: [{ k: "log", p: lg, s: 1.0, yaw: 0.4 }],
      subjects: [["the fisherman", head(fp, 1.4), 0.25]] }; },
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
  { key: "date", kind: "stamp", text: "AUG. 16, 1942", f0: W(1, "august"), f1: B("mast"), y: 21.5, rot: -3, bg: DARK, fg: "#ffffff", size: 120 },
  { key: "ti", kind: "pill", text: "TREASURE ISLAND", f0: W(1, "treasure"), f1: B("liftoff"), y: 21, size: 80 },
  { key: "cody", kind: "pill", text: "ERNEST CODY", sub: "Lieutenant", f0: Wc(2, "lieutenant"), f1: B("cody"), y: 21, size: 80, tail: true },
  { key: "adams", kind: "pill", text: "CHARLES ADAMS", sub: "Ensign", f0: Wc(2, "ensign"), f1: B("adams"), y: 21, size: 80, tail: true },
  { key: "charge", kind: "pill", text: "DEPTH CHARGE", f0: Wc(6, "depth"), f1: gs(Wc(6, "and")), y: 30, size: 80, tail: true },
  { key: "chutes", kind: "pill", text: "PARACHUTES", f0: Wc(9, "parachutes"), f1: B("chutes"), y: 24, size: 80, tail: true },
  { key: "raft", kind: "pill", text: "LIFE RAFT", f0: Wc(9, "so"), f1: gs(Wc(9, "the", 3)), y: 30, size: 80, tail: true },
  { key: "pens", kind: "pill", text: "PENSACOLA, FLORIDA", sub: "National Naval Aviation Museum", f0: Wc(15, "national"), f1: B("museum"), y: 21, size: 70 },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }))
  .map((i) => { const n = i.text.length, fit = i.kind === "stamp" ? Math.min(i.size ?? 160, 700 / (n * 0.75)) : i.kind === "pill" ? Math.min(i.size ?? 66, 840 / (n * 0.68)) : Math.min(i.size ?? 130, 960 / (n * 0.7));
    const halfPx = i.kind === "stamp" ? (fit + 80) / 2 + 24 : i.kind === "pill" ? (fit * 1.05 + (i.sub ? SUB * 1.1 : 0) + 60) / 2 : fit / 2;
    return { ...i, y: Math.max(i.y, 19.6 + (halfPx / 1920) * 100) }; });
/** a pill's red second line: big enough to read on a phone */
export const SUB = 58;
/** caption words that a label on screen already says are left out of the captions while it is up (Contact review 1: the
 *  same words shown twice, in a stamp or pill and in the captions, at the same moment) */
const MW = (seg: number, first: string, last: string): [number, number] => { const ws = words().filter((x) => x.seg === seg), i0 = ws.findIndex((x) => norm(x.w) === norm(first));
  const i1 = ws.findIndex((x, k) => k >= i0 && norm(x.w) === norm(last)); return [Math.round(ws[i0].s * FPS), Math.round(ws[i1].s * FPS) + 1]; };
export const CAPTION_MUTE: [number, number][] = [MW(1, "august", "1942"), MW(1, "treasure", "island"), MW(2, "lieutenant", "cody"), MW(2, "ensign", "adams"),
  MW(6, "depth", "charges"), MW(9, "parachutes", "parachutes"), MW(9, "so", "raft"), MW(15, "national", "florida")];
void VOICE_END; void kickWave; void MAST_H; void ISLAND_Y; void St;
