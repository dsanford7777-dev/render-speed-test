// The Lost City Short: every shot's camera, cast and props, frame by frame (house moving camera: nothing is still).
// Cuts come from the narration (timeline.ts), so re-timing the voice re-times the shots. Sets are in place.ts / csets.ts.
// In the valley the river runs along +z at x ~ 50; the Lost City's terrace is on its +x side (x ~ 250). Cameras mostly stand
// east of what they show (+x) and look west, so the river valley and the far ranges are behind the people.
import { Expr } from "../bridge/toon";
import { V3, FPS, Lk, Dm, lakeY, damY, LC, MUS, RIDGE, RIVER, DAM_H, SET, BIG, SMALL, cellAt, MUS_DOOR, RE_PUEBLO, PIT, SIGN, archZ, PropKind, midX, MUS_BACK_H } from "./place";
import { SEG_TIMES, TOTAL, VOICE_END, wordAt, words } from "./timeline";
import { SHAKE } from "../shared/shake";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
// every cut lands on the frame where the caption changes (Lake Mead review: a caption carried across a cut onto the next shot)
const A = (seg: number) => (seg === 0 ? 0 : Math.ceil(SEG_TIMES[seg][0] * FPS));
const W = (seg: number, w: string) => wordAt(seg, w);
const norm = (s: string) => s.toLowerCase().replace(/[^\w]/g, "");
/** the exact frame of the n-th (1-based) match of w in a segment */
const Wc = (seg: number, w: string, n = 1) => { const ws = words().filter((x) => x.seg === seg && norm(x.w) === norm(w)); const hit = ws[n - 1] ?? ws[ws.length - 1]; return hit ? Math.ceil(hit.s * FPS) : W(seg, w); };
const CUTS: [string, number][] = [
  // (Lost City review 2: ten shots were under 45 frames) every shot is at least 45 frames; where a line has two beats, the camera
  // moves from one to the other inside the shot (a crane from the builders up to the whole village, from the bricklayers back to
  // the museum on its hill), never a cut under 1.5 s
  ["hookA", 0], ["hookB", Wc(0, "underwater")],
  ["y1924", A(1)], ["perkins", Wc(1, "john")],
  ["gov", A(2)], ["rooms", Wc(2, "and")], ["big", Wc(2, "more")],
  ["named", A(3)], ["paper", Wc(3, "the")],
  ["built", A(4)], ["lived", Wc(4, "and")],
  ["dam", A(5)], ["towers", Wc(6, "the")], ["rise", Wc(6, "and")],
  ["ccc", A(7)], ["corps", Wc(7, "the", 2)],
  ["account", A(8)], ["seep", Wc(8, "as")],
  ["saved", A(9)], ["museum", Wc(9, "crew")], ["rebuilt", A(10)],
  ["sign", A(11)],
  ["under", A(12)], ["fayYoung", Wc(13, "who")], ["fay", Wc(13, "ended")],
  ["q", A(14)],
  // the end card's own picture starts 104 frames before the end, with the card
  ["end", TOTAL - 104],
];
/** the frames where a caption group starts (the same grouping as shared/Captions.tsx: breaks on punctuation, at most 3 words
 *  or ~16 characters, never across a segment). Every cut is snapped onto the nearest one */
export const GROUP_STARTS = (() => { const out: number[] = []; let cur: { w: string; s: number; seg: number }[] = [];
  const flush = () => { if (cur.length) out.push(Math.ceil(cur[0].s * FPS)); cur = []; };
  for (const w of words()) { const len = cur.reduce((n, x) => n + x.w.length + 1, 0) + w.w.length;
    if (cur.length && (cur.length >= 3 || len > 16 || cur[0].seg !== w.seg)) flush(); cur.push(w); if (/[.,?!:]$|\.\.\.$/.test(w.w)) flush(); }
  flush(); return out; })();
/** a shot split into pictures at caption-group starts inside it (Clark fix 5: a new setup about every 1.5 s) */
const beat = (s: ShotDef, f: number, at: number[]): [number, ShotDef] => { const cuts = [s.a, ...at, s.b];
  let i = 0; while (i < cuts.length - 2 && f >= cuts[i + 1]) i++; return [i, { ...s, a: cuts[i], b: cuts[i + 1] }]; };
/** the caption-group start nearest a frame */
const gs = (f: number) => GROUP_STARTS.reduce((b, g) => (Math.abs(g - f) < Math.abs(b - f) ? g : b), GROUP_STARTS[0]);
/** (Lost City review 3, new fault 1) the hook's second picture starts on the caption group "desert was about" (frame 41), so
 *  the first 3 s are three pictures: the diggers at the water (0-40), the whole city's west side going under (41-75), hookB */
const HOOK_WHIP = gs(Wc(0, "desert"));
const snap = (f: number) => (f === 0 ? 0 : f >= TOTAL - 104 ? f : gs(f));
export const SHOTS: ShotDef[] = CUTS.map(([g, a]) => [g, snap(a)] as [string, number]).map(([g, a], i, L) => ({ id: i + 1, g, a, b: i === L.length - 1 ? TOTAL : L[i + 1][1], k: "3d" as const }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type Ride = { pose: number; mirror: boolean; tilt?: number };
export type Person3 = { who: string; p: V3; expr: Expr; look?: number; headTilt?: number; facing?: -1 | 0 | 1; wave?: number; low?: boolean; extra?: boolean;
  march?: number; hw?: V3[]; s?: number; tilt?: number; mode?: "stand" | "sit" | "kneel" | "kneel2";
  lean?: number; eyes?: number;
  /** really sitting: only then is mode "sit" right */
  seated?: boolean; air?: boolean; noCast?: boolean;
  /** standing on something (a roof, a ladder), not on the ground */
  onBoard?: boolean;
  /** standing in shallow water on purpose (the question at the end) */
  wade?: boolean;
  heading?: number;
  sling?: string; bandage?: "l" | "r";
  side?: { phase: number; mirror: boolean; stride?: number; carry?: V3; carry2?: V3; stand?: boolean; point?: V3; sit?: boolean }; ride?: Ride };
export type Prop = { k: PropKind; p: V3; r?: V3; to?: V3; s?: number; col?: string; /** a prop laid along a line turns its flat face to the camera */ face?: boolean };
export type St3 = {
  light: "day" | "old" | "late" | "dam";
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number; key?: V3;
  people?: Person3[]; subjects?: [string, V3, number][];
  /** the valley's water: its level (default the river's), its colour family, ripples, glare, the bank mirror */
  /** the water's mirror strength (default 0.4 on river and flood water, 1 on the lake) */ mir?: number;
  level?: number; water?: "river" | "flood" | "lake"; rip?: number; glare?: number; bank?: number;
  /** silty water: how muddy (default 0.88), and its ripple crests' strength (1 = default), turn (radians, so their long axis
   *  runs across the picture), fineness (1 = default) and the wet line's depth
   *  (metres, default 0.045; 0: no wet line) */ mud?: number; crest?: [number, number, number?, number?];
  /** the clear blue lake drawn with the silty water's mottling and ripple crests in its own blues (0 = off, the default; round-4
   *  group 08: the reservoir seen from high above was one flat blue plane) */ lakeMud?: number;
  /** the terrace's ground west of the big house swells gently so the flood's edge wanders (1), not the default fine ripple (0) */ shore?: number;
  /** up to four thin broken foam collars on the water, [x, z, size, strength] (the ring sits at 0.55 x size) */ spl?: [number, number, number, number][];
  /** the houses as ruins (1924-35) or whole (about AD 1100) */ era?: "ruin" | "whole";
  /** the 1934 dig's tents */ camp?: boolean;
  /** the museum half-built or done (hidden otherwise) */ museum?: "build" | "done";
  /** the lake's level behind the dam */ damUp?: number;
  props?: Prop[];
  /** foreground stones near the lens (world x, z, radius), so no lower half is bare (Lake Mead fix 6) */
  fore?: [number, number, number][];
  /** shot 7: the big house drawn as rooms (standing walls, earth floors; place.ts BIG_ROOMS) instead of the rubble ruin */ bigRooms?: boolean;
  /** (round-4 group 13) clear water you see into: [clearness 0-1, metres of depth over which the bottom fades, and optionally
   *  the centre x, z and the inner and outer radii (m) of the patch it is clear in]; default opaque */ see?: number[];
  /** the small ruin on the ridge above the terrace drawn (default) or left out */ ridge?: boolean;
  /** houses that must be whole or fully out of the frame */ whole?: ("big" | "small" | "ridge")[];
};

/** the lake over the drowned city in shot 23: every wall top of the big and small houses a little under the surface */
const UNDER_LVL = lakeY(BIG.cx, BIG.cz) + 2.9;
// ---------------- helpers (the house kit) ----------------
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const L3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
type Shot = Partial<Cam> & { pos: V3; look: V3 };
const full = (c: Shot): Cam => ({ fov: 42, roll: 0, ...c });
const mix = (a: Cam, b: Cam, k: number): Cam => ({ pos: L3(a.pos, b.pos, k), look: L3(a.look, b.look, k), fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k });
const move = (a: Shot, b: Shot, f: number, f0: number, f1: number, ease: (u: number) => number = smooth): Cam => mix(full(a), full(b), ease((f - f0) / Math.max(1, f1 - f0)));
const P = (who: string, p: V3, expr: Expr, look = 0, extra: Partial<Person3> = {}): Person3 => ({ who, p, expr, look, ...extra });
const add = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z];
const mv = (s: ShotDef, f: number, a: Shot, b: Shot) => move(a, b, f, s.a, s.b, smooth);
const u01 = (s: ShotDef, f: number) => clamp01((f - s.a) / Math.max(1, s.b - s.a));
const head = (p: V3, y = 1.5): V3 => add(p, 0, y, 0);
/** the middle of several points */
const cen = (...ps: V3[]): V3 => ps.reduce((a, b) => add(a, b[0] / ps.length, b[1] / ps.length, b[2] / ps.length), [0, 0, 0] as V3);
/** a camera behind `from` on the line away from `to`, `back` metres back and `up` metres up, looking at the point k of the way from `from` to `to` */
const along = (from: V3, to: V3, back: number, up: number, k: number, fov = 50, side = 0): Shot => { const dx = from[0] - to[0], dz = from[2] - to[2], l = Math.hypot(dx, dz) || 1;
  return { pos: [from[0] + (dx / l) * back + (dz / l) * side, from[1] + up, from[2] + (dz / l) * back - (dx / l) * side], look: L3(from, to, k), fov, roll: 0 }; };
/** a point on the valley's ground */
const gL = (x: number, z: number): V3 => Lk(x, lakeY(x, z), z);
/** a point on the canyon's ground */
const gD = (x: number, z: number): V3 => Dm(x, damY(x, z), z);
/** the middle of a room of the big house (i across, k along), on its floor; with an offset (metres) */
const room = (i: number, k: number, dx = 0, dz = 0): V3 => { const [x, z] = cellAt(BIG, i, k); return gL(x + dx, z + dz); };
const sroom = (i: number, k: number, dx = 0, dz = 0): V3 => { const [x, z] = cellAt(SMALL, i, k); return gL(x + dx, z + dz); };
/** a camera round a target: az (degrees, 0 = from +z, 90 = from +x), el (degrees up), dist, the look point raised by dy */
const orb = (t: V3, az: number, el: number, dist: number, fov = 50, dy = 0, roll = 0): Shot => { const a = (az * Math.PI) / 180, e = (el * Math.PI) / 180;
  return { pos: [t[0] + dist * Math.cos(e) * Math.sin(a), t[1] + dy + dist * Math.sin(e), t[2] + dist * Math.cos(e) * Math.cos(a)], look: add(t, 0, dy, 0), fov, roll }; };
/** the yaw that turns a prop's face (+z) toward the camera */
const faceYaw = (p: V3, c: Shot) => Math.atan2(c.pos[0] - p[0], c.pos[2] - p[2]);
/** foreground stones where screen points (NDC x, y) look down onto the ground at height gy (Lake Mead fix 6, dead ground) */
const foreAt = (c: Shot, gy: number, pts: [number, number, number][], gf?: (x: number, z: number) => number): [number, number, number][] => { const fov = c.fov ?? 42;
  const F = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]], fl = Math.hypot(F[0], F[1], F[2]); F[0] /= fl; F[1] /= fl; F[2] /= fl;
  const Rr = [-F[2], 0, F[0]], rl = Math.hypot(Rr[0], Rr[2]); Rr[0] /= rl; Rr[2] /= rl; const U = [Rr[1] * F[2] - Rr[2] * F[1], Rr[2] * F[0] - Rr[0] * F[2], Rr[0] * F[1] - Rr[1] * F[0]];
  const tv = Math.tan((fov * Math.PI) / 360), th = tv * (9 / 16);
  return pts.map(([x, y, r]) => { const d = [F[0] + Rr[0] * x * th + U[0] * y * tv, F[1] + Rr[1] * x * th + U[1] * y * tv, F[2] + Rr[2] * x * th + U[2] * y * tv];
    // (round-4 group 12) on a slope (gf: the ground's height) the ray is marched to the real ground instead of a level plane
    if (gf) { let k = 0.5; while (k < 400 && c.pos[1] + d[1] * k > gf(c.pos[0] + d[0] * k, c.pos[2] + d[2] * k)) k += 0.1;
      const rad = r * k * Math.hypot(d[0], d[1], d[2]) * 0.075; return [c.pos[0] + d[0] * k, c.pos[2] + d[2] * k, rad]; }
    const k0 = (gy - c.pos[1]) / Math.min(-1e-3, d[1]), rad = r * k0 * Math.hypot(d[0], d[1], d[2]) * 0.075, k = (gy + 0.25 * rad - c.pos[1]) / Math.min(-1e-3, d[1]); return [c.pos[0] + d[0] * k, c.pos[2] + d[2] * k, rad]; }); };
const MOUND: [number, number, number][] = [[-0.72, -0.86, 0.8], [-0.1, -0.92, 1.0], [0.55, -0.88, 0.9]];
/** tuning hook for framing searches (globalThis[k]); the defaults are the chosen values */
const TU = (k: string, d: number[]): number[] => ((globalThis as unknown as Record<string, number[]>)[k]) ?? d;

// ---------------- held things ----------------
/** each person's skin, for the grips drawn over a held edge */
const SKIN: Record<string, string> = { john: "#e8c09a", fay: "#ecc6a0", fayOld: "#ecc6a0", harrington: "#f0d0ae", gov: "#f0cfae", ccc1: "#f0d0ae", ccc2: "#d8ae86", ccc3: "#f4d6b8", ccc4: "#f2d2b0", arch: "#eccaa8", pw: "#a8724e", pm: "#9a6644", pk: "#a8724e", pe: "#966444" };
/** a camera-facing unit vector across the picture (screen right) and toward the camera, at a person */
const axes = (p: V3, c: Shot) => { const dx = c.pos[0] - p[0], dz = c.pos[2] - p[2], l = Math.hypot(dx, dz) || 1; const tx = dx / l, tz = dz / l; return { tx, tz, rx: tz, rz: -tx }; };
/** grips drawn just in front of a held edge (Lost City review 1: arms ended at the paper's sides with no hands) */
const grips = (who: string, c: Shot, hs: V3[]): Prop[] => hs.map((h) => { const a = axes(h, c); return { k: "grip" as PropKind, p: add(h, a.tx * 0.035, 0, a.tz * 0.035), col: SKIN[who] ?? "#e8c09a" }; });
/** a paper (notebook, newspaper) held up at chest height facing the camera, its centre at y over the feet; hands on its sides */
const held = (who: string, p: V3, c: Shot, k: PropKind, y: number, half: number, out = 0.22): { props: Prop[]; hands: V3[] } => { const a = axes(p, c), m = add(p, a.tx * out, y, a.tz * out);
  const hands = [add(m, a.rx * half, -0.02, a.rz * half), add(m, -a.rx * half, -0.02, -a.rz * half)];
  return { props: [{ k, p: m, r: [-0.12, faceYaw(m, c), 0] }, ...grips(who, c, hands)], hands }; };
/** writing: the open notebook held up in the left hand at its edge, the right hand on the page with a pencil */
const writing = (who: string, p: V3, c: Shot, y: number, out = 0.26): { props: Prop[]; hands: V3[] } => { const a = axes(p, c), m = add(p, a.tx * out, y, a.tz * out);
  const hl = add(m, -a.rx * 0.17, -0.02, -a.rz * 0.17), hr = add(m, a.rx * 0.07 + a.tx * 0.03, -0.03, a.rz * 0.07 + a.tz * 0.03);
  return { props: [{ k: "notebook", p: m, r: [-0.12, faceYaw(m, c), 0] }, { k: "pencil", p: add(hr, a.tx * 0.02, 0.06, a.tz * 0.02), r: [0, faceYaw(m, c), -0.5] }, ...grips(who, c, [hl, hr])], hands: [hl, hr] }; };
/** digging: the blade driven into the soil beside and in front of him, the handle angled up across his body to a grip at the
 *  waist (never across the face), a clod of dirt heaped at the blade (Lost City review 1: a spade held upright like a cane, its
 *  handle in his eye) */
const dig = (p: V3, c: Shot, side = 1, lift = 0): { props: Prop[]; hands: V3[] } => { const a = axes(p, c);
  const B = add(p, a.rx * 0.62 * side + a.tx * 0.55, -0.04 + lift, a.rz * 0.62 * side + a.tz * 0.55), T = add(p, -a.rx * 0.12 * side + a.tx * 0.2, 1.0 + lift * 0.1, -a.rz * 0.12 * side + a.tz * 0.2);
  const at = (u: number): V3 => L3(B, T, u); return { props: [{ k: "shovel", p: B, to: T, face: true }, ...(lift < 0.2 ? [{ k: "heap" as PropKind, p: add(B, a.tx * 0.04, -0.12, a.tz * 0.04), s: 0.9 }] : [])], hands: [at(0.55), at(0.9)] }; };
/** a pot held in both hands at the waist, its rim up (hx: the hands' half spread; round-4 group 14, review 3 fault 17: at 0.19 m
 *  the hands sat inside the pot's 0.22 m belly, so the pot hid them and it read as floating on his chest with no hands on it) */
const holdPot = (who: string, p: V3, c: Shot, y = 0.9, hx = 0.19): { props: Prop[]; hands: V3[] } => { const a = axes(p, c), m = add(p, a.tx * 0.26, y, a.tz * 0.26);
  const hands = [add(m, a.rx * hx, 0, a.rz * hx), add(m, -a.rx * hx, 0, -a.rz * hx)];
  return { props: [{ k: "pot", p: add(m, 0, -0.15, 0), s: 1.1 }, ...grips(who, c, hands)], hands }; };
/** a stone carried in both hands at the chest */
const carryStone = (who: string, p: V3, c: Shot, y = 0.95): { props: Prop[]; hands: V3[] } => { const a = axes(p, c), m = add(p, a.tx * 0.28, y, a.tz * 0.28);
  const hands = [add(m, a.rx * 0.19, 0, a.rz * 0.19), add(m, -a.rx * 0.19, 0, -a.rz * 0.19)];
  return { props: [{ k: "stone", p: m, r: [0, faceYaw(m, c), 0], s: 1.0 }, ...grips(who, c, hands)], hands }; };

// ---------------- places ----------------
const SEEP0 = -27.24, SEEP1 = -27.02;
/** a digger in profile (Crater review 2, `digSide`): the shovel lies in his own card's plane, both hands on its shaft (the near
 *  hand a third of the way down, the far hand on the T grip), the blade in the soil in front of him from the first frame, pushed
 *  in, levered back and lifted with a load, then put back in (u runs a smooth cycle), a heap of dug dirt beside the hole
 *  (Lost City review 2: a front-on digger, a spade held across the body with its blade in the air) */
const digS = (p: V3, u: number, c: Shot, faceRight: boolean, load = false) => { const a = axes(p, c), dx = faceRight ? a.rx : -a.rx, dz = faceRight ? a.rz : -a.rz, at = (k: number, y: number): V3 => add(p, dx * k, y, dz * k);
  const k1 = smooth(u / 0.35), k2 = smooth((u - 0.35) / 0.2), k3 = smooth((u - 0.55) / 0.45);
  const tip = at(0.84 + 0.04 * k2 + 0.06 * k3, -0.08 - 0.08 * k1 + 0.08 * k2 + 0.62 * k3), grip = at(0.4 - 0.1 * k2 + 0.06 * k3, 0.88 - 0.06 * k1 - 0.04 * k2 + 0.1 * k3);
  const props: Prop[] = [{ k: "shovel", p: tip, to: grip, face: true, s: 0.82 }, { k: "heap", p: add(at(1.3, -0.1), a.tx * -0.2, 0, a.tz * -0.2), s: 1.1 }];
  // (Lost City review 3, hookB: a spade lifted with nothing on it read as held across the body, not dug) with `load`, a shovelful
  // of dirt sits on the blade's lens side from the moment it levers out of the soil until it comes back down
  if (load && k2 > 0.5) props.push({ k: "heap", p: add(tip, a.tx * 0.05, 0.05, a.tz * 0.05), s: 0.5 });
  return { props, side: { phase: 0, mirror: faceRight ? a.rx < 0 : !(a.rx < 0), stand: true, carry: L3(grip, tip, 0.33), carry2: add(grip, 0, -0.01, 0) } }; };
/** the dig's cycle over a shot: from the blade going in, to the load lifted, and back down (no jump) */
const cyc = (s: ShotDef, f: number, per = 40, ph = 0) => 0.3 + 0.7 * (0.5 - 0.5 * Math.cos(((f - s.a) / per) * Math.PI * 2 + ph));
/** a hand resting on the top of a low wall stub beside a person (screen side sd), the stub turned square to the lens.
 *  (round-4 group 14, review 3 fault 16: the hand 0.5 m out to the side at 0.76 m drew the arm ~1.6x the hanging one, down to a
 *  stone like a walking stick) the hand sits where a hanging hand would be, 0.3 m out at hip height (0.83 m), and the stub
 *  stands beside him (its near end 0.12 m out, the same depth as the hand) with its top just under the hand */
const stub = (p: V3, c: Shot, sd: number, s = 1.3): { prop: Prop; hand: V3 } => { const a = axes(p, c), lx = (0.12 + 1.1 * s) * sd, w = add(p, a.rx * lx + a.tx * 0.12, 0, a.rz * lx + a.tz * 0.12);
  return { prop: { k: "newwall", p: w, r: [0, faceYaw(w, c), 0], s }, hand: add(p, a.rx * 0.3 * sd + a.tx * 0.12, 0.62 * s + 0.02, a.rz * 0.3 * sd + a.tz * 0.12) }; };
/** a point on the swelling sand west of the big house as the ground is drawn with `shore: 1` (csets.ts buildValley's uShore:
 *  the slow swell, fading in from 2 to 9 m west of the house, in place of the fine sheet's 4 cm ripple) */
const shoreL = (x: number, z: number): V3 => { const w0 = BIG.cx - (BIG.nx * BIG.cell) / 2, t = clamp01((x - (w0 - 9)) / 7), fd = 1 - t * t * (3 - 2 * t);
  const sw = 0.05 * Math.sin(x * 0.19 + z * 0.11 + 0.4) * Math.sin(z * 0.23 - x * 0.05 + 1.1) + 0.025 * Math.sin(z * 0.47 + x * 0.13);
  return Lk(x, lakeY(x, z) + fd * sw + (1 - fd) * 0.04 * Math.sin(x * 1.7 + z * 0.9), z); };
/** a crane: the first part of the shot holds near a, then the camera rises and pulls back to b */
const crane = (s: ShotDef, f: number, a: Shot, b: Shot, hold = 0.35) => move(a, b, f, s.a + hold * (s.b - s.a), s.b);
// the Perkins brothers, 1924: on the terrace among the low broken walls
const JOHN: V3 = room(1, 2, -0.4, -0.6), FAY: V3 = room(1, 2, 0.45, 0.65);
// the brothers at the terrace's west edge, the valley and the river below behind them
const JOHN3: V3 = gL(LC.x - 44, LC.z - 2.2), FAY3: V3 = gL(LC.x - 43.5, LC.z - 1.25);
// the governor and Harrington on the open terrace east of the big house
const HARR2: V3 = room(12.6, 4, 0, 0.42), GOV2: V3 = room(12.6, 4, 0.15, -0.42);
/** the wall-building spot about AD 1100 (outside the big house's east rooms, where a new room is going up) */
const NEW: V3 = gL(BIG.cx + 20, BIG.cz + 3);

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // An ancient city in the Nevada desert was about to go...: from over the flood water at the west edge, two CCC men digging in a
  // west room close to the water, the ruined city's stone walls running back behind them to the hills. (Lost City review 3: the
  // second man stood behind a wall with his blade floating over its top) both stand on open floor in front of every wall: the
  // second in the west room whose outer wall has fallen, a step from the water, his whole spade in both hands, blade in the soil
  hookA: (s0, f) => { const [bi, s] = beat(s0, f, [HOOK_WHIP]), q2 = TU("hA2", [0, 6, 0.8, -0.9, 1]), q1 = TU("hA1", [0.1, 0.6]), p1 = room(1, 5, q1[0], q1[1]), p2 = room(q2[0], q2[1], q2[2], q2[3]), m = L3(p1, p2, 0.58), o = TU("hA", [256, 17, 10.5, 52, 0.2, 0.0]), a0 = orb(m, o[0], o[1], o[2], o[3], o[4]), a1 = orb(m, o[0] + 8, o[1] + 1, o[2] - 0.6, o[3], o[4]);
    const sh = (c: Shot): Shot => { const a = axes(m, c); return { ...c, look: add(c.look, a.tx * o[5], -0.6, a.tz * o[5]) }; };
    // (Lost City review 3, new fault 1: the first 3 s were two pictures) on "desert was about to go" the picture whips to a second
    // setup: from higher up off the city's south-west corner, the whole west side of the ruined city running away along the
    // flood's edge, the two diggers small at the water, the brown water spreading over the desert to the far hills
    const t3 = TU("hA3", [1, 5, -3, 0]), t2 = room(t3[0], t3[1], t3[2], t3[3]), o2 = TU("hA4", [210, 24, 22, 46, 0]),
      c = bi === 0 ? mv(s, f, sh(a0), sh(a1)) : mv(s, f, orb(t2, o2[0], o2[1], o2[2], o2[3], o2[4]), orb(t2, o2[0] - 4, o2[1] - 1, o2[2] - 1.5, o2[3], o2[4]));
    // each lifted blade carries a shovelful (a bare lifted blade read as a spade held up in the air)
    const d1 = digS(p1, cyc(s0, f, 34), c, false, true), d2 = digS(p2, cyc(s0, f, 34, 2.2), c, q2[4] > 0, true);
    // (Lost City review 3: the near water was a blurred grey smear with pale vertical streaks) no lens blur, and the crests turned
    // across the view and made finer, so the near water reads as rippling water; no pale wet-line sheet over the flat floor
    // the second picture's water stands a few cm higher (TU hA5), so the low sand south of the house is under it (at 5 cm, pale
    // saw-toothed sand wedges stuck out into the water from this height)
    return { light: "day", level: SEEP0 + (bi === 1 ? TU("hA5", [0.075])[0] : 0.05), water: "flood", rip: 2, dof: 0, focus: head(m), camp: true, cam: c, crest: bi === 0 ? [1, Math.PI / 2, 3, 0] : [1, 0, 2, 0], props: [...d1.props, ...d2.props],
      people: [P("ccc1", p1, "firm", 0, { side: d1.side }), P("ccc4", p2, "firm", 0, { side: d2.side })], subjects: [["the crew", head(m), 0.5], ["the water", add(m, -4, -0.2, 0), 1]] }; },
  // ...underwater, and a crew was racing the lake: close and low from the east on the crew in the westmost room, both digging fast,
  // the archaeologist kneeling with his notebook, the muddy water right behind them at the wall. (Lost City review 3: the bottom
  // 28 % was bare sand with three loose rocks) seen over a broken rubble wall of the rooms between, whose top runs across the
  // bottom fifth below the captions; the archaeologist kneels just out of the picture (never half in it). The water stands just
  // behind the outer wall, not over their floor (no pale shallow sheet under their feet)
  // (Lost City review 4, new fault 1: the right man dug toward his partner, his loaded blade against the left man's shin and the
  // two shafts tangled with the left man's legs) the two men now stand back to back and each digs AWAY from the other: the
  // left man's stroke goes out to the left, the right man's out to the right, so no blade or shaft comes near the other man;
  // the right man's dirt heap lies behind his heels (between them), so nothing sits in the Like/Share column
  hookB: (s, f) => { const q = TU("hB2", [0.6, -0.42, -0.4, 0.45]), pa = room(0, 5, q[0], q[1]), pb = room(0, 5, q[2], q[3]), pc = room(0, 5, 1.6, -2.9), m = cen(pa, pb), o = TU("hB", [84, 10, 9.6, 44, 0.5, 5, 0.15]),
      sh = (q0: Shot): Shot => { const a = axes(m, q0); return { ...q0, look: add(q0.look, a.rx * o[6], 0, a.rz * o[6]) }; }, cA = sh(orb(m, o[0], o[1], o[2], o[3], o[4])), cB = sh(orb(m, o[0] + o[5], o[1], o[2] - 0.4, o[3], o[4])), c = mv(s, f, cA, cB);
    // (Lost City review 3: "a crew was racing the lake" read as two men standing still) both dig hard and fast, leaning into it,
    // out of step: at the middle frame both heave shovelfuls of dirt out of the soil, one a beat behind the other;
    // the brown water creeps up behind the outer wall through the shot
    const d1 = digS(pa, cyc(s, f, 22, 3.23), c, true, true), d2 = digS(pb, cyc(s, f, 22, 2.34), c, false, true), w = writing("arch", pc, c, 0.62, 0.3);
    { const a = axes(pa, c), hp = d1.props.findIndex((x) => x.k === "heap"); if (hp >= 0) d1.props[hp] = { ...d1.props[hp], p: add(pa, -a.rx * 0.42 + a.tx * 0.1, -0.1, -a.rz * 0.42 + a.tz * 0.1), s: 0.8 }; }
    return { light: "day", level: SEEP0 + 0.035 * u01(s, f) - 0.005, water: "flood", rip: 2.4, dof: 0, focus: head(m), camp: true, cam: c, crest: [1, 0, 1, 0], props: [...d1.props, ...d2.props, ...w.props],
      people: [P("ccc3", pa, "nervous", 0, { side: d1.side }), P("ccc2", pb, "nervous", 0, { side: d2.side }), P("arch", pc, "talk", 0, { mode: "kneel", hw: w.hands, extra: true })], subjects: [["the crew", head(m), 0.4]] }; },
  // In 1924, two brothers from Overton: the two brothers side by side among the broken walls, smiling at us, arms at their sides
  // (Lost City review 3: the right brother's brim reached 93 % across, into the Like/Share column) the camera a little further
  // back and its look stepped right (o[5] metres), so the pair sits left of centre with both brims inside 8-84 %
  y1924: (s, f) => { const m = L3(JOHN, FAY, 0.5), o = TU("y24", [96, 10, 5.4, 46, 1.5, 0.14]), sh = (q: Shot): Shot => { const a = axes(m, q); return { ...q, look: add(q.look, a.rx * o[5], 0, a.rz * o[5]) }; }, c = mv(s, f, sh(orb(m, o[0], o[1], o[2], o[3], o[4])), sh(orb(m, o[0] - 10, o[1], o[2] - 0.3, o[3], o[4]))), a = axes(m, c);
    const jl = add(m, -a.rx * 0.48, 0, -a.rz * 0.48), fl = add(m, a.rx * 0.48 - a.tx * 0.2, 0, a.rz * 0.48 - a.tz * 0.2);
    return { light: "day", dof: 0.2, focus: head(m), cam: c, people: [P("john", jl, "beam"), P("fay", fl, "smile")], subjects: [["the brothers", head(m), 0.5]] }; },
  // John and Fay Perkins, reported ruins along the Muddy River.: high over the brothers at the terrace's west edge, the valley
  // falling away behind them to the Muddy River winding along its floor
  perkins: (s, f) => { const m0 = L3(JOHN3, FAY3, 0.5), o = TU("pk", [128, 16, 4.6, 58, 1.5]), c0 = orb(m0, o[0], o[1], o[2], o[3], o[4]), a = axes(m0, c0);
    // (Lost City review 3: the river was a flat teal band with ruled straight edges across the picture) the camera turned so it
    // looks north-west, down the valley: the Muddy River runs away from the brothers on a slant and narrows into the distance,
    // with big drifting silt mottling, ripple crests large enough to survive 150 m off, and the sun's glare on it. The brothers
    // stand side by side across the view (John on the left, as in shot 3)
    // (their brims clear of the Like/Share column: the look stepped 0.16 m right so the pair sits a little left of centre)
    const jp = gL(m0[0] - a.rx * 0.44, m0[2] - a.rz * 0.44), fp = gL(m0[0] + a.rx * 0.44, m0[2] + a.rz * 0.44), m = L3(jp, fp, 0.5), rv = gL(midX(m[2] + 160) + 8, m[2] + 160);
    const sh = (q: Shot): Shot => ({ ...q, look: add(q.look, a.rx * 0.16, 0, a.rz * 0.16) }), c = mv(s, f, sh(orb(m, o[0], o[1], o[2], o[3], o[4])), sh(orb(m, o[0] - 8, o[1] - 2, o[2] - 0.3, o[3], o[4])));
    // the bottom fifth: a low line of fallen wall stones along the bluff's lip in front of them (no bare sand under the captions),
    // placed from the first frame's camera so they stay put
    const fr = foreAt(sh(orb(m, o[0], o[1], o[2], o[3], o[4])), m[1], [[-0.9, -0.71, 1.9], [-0.3, -0.83, 2.3], [0.3, -0.75, 1.8], [0.88, -0.79, 2.1]]);
    // (Lost City review 3: "reported ruins along the Muddy River" showed no ruins) the broken stone walls of a block of rooms on
    // the bluff behind them, running down toward the river: rows across the view and walls between them, some fallen away
    // (each [across, behind, 0 = across the view / 1 = running away], metres from the pair, placed from the first frame's camera)
    const RU = TU("pkR", [4.2, 3.6, 1.8, 1.4, 0.55]), ruins: Prop[] = ([
      [-3.9, 0, 0], [-1.3, 0, 0], [1.3, 0, 0], [3.9, 0, 0], [-2.6, 1, 1], [0, 1, 1], [2.6, 1, 1], [5.2, 1, 1],
      [-3.9, 2, 0], [1.3, 2, 0], [3.9, 2, 0], [-2.6, 3, 1], [2.6, 3, 1], [-1.3, 4, 0], [3.9, 4, 0], [0, 5, 1],
    ] as [number, number, number][]).map(([x, r, run]) => { const th = RU[4], ux = a.rx * Math.cos(th) - a.tx * Math.sin(th), uz = a.rz * Math.cos(th) - a.tz * Math.sin(th), vx = -a.rx * Math.sin(th) - a.tx * Math.cos(th), vz = -a.rz * Math.sin(th) - a.tz * Math.cos(th);
      const X = x * RU[2] / 1.3, D = r * RU[1] * 0.5 - RU[1], p0 = gL(m0[0] - a.tx * (RU[0] + RU[1]) + ux * X + vx * D, m0[2] - a.tz * (RU[0] + RU[1]) + uz * X + vz * D);
      // the block turned th off the view, so no wall is seen end-on (end-on they read as stacked pillars)
      return { k: "ruin" as PropKind, p: add(p0, 0, -0.08, 0), r: [0, run ? Math.atan2(-vz, vx) : Math.atan2(-uz, ux), 0], s: RU[3] }; });
    // (framing check: no "the river" measure point: the visible river runs between the bluff and the rubble rows, and no single point on it stays in shot and clear of the rubble through the pan)
    return { light: "day", level: RIVER, water: "river", rip: 1.6, glare: 2.2, crest: [1.4, 0.6, 0.55, 0], dof: 0, focus: head(m), shadowR: 220, cam: c, fore: fr, props: ruins,
      people: [P("john", jp, "beam", 0, {}), P("fay", fp, "smile", 0, {})], subjects: [["john", head(jp), 0.25], ["fay", head(fp), 0.25]] }; },
  // The governor sent for archaeologist Mark Harrington: the governor in his dark suit and Harrington side by side on the open
  // terrace, the ruins behind, Nevada's state flag on its pole between and behind them, flying over the governor
  // (Lost City review 3: the US flag is federal and said nothing about a governor; its pole rose out of Harrington's hat; the
  // handshake's grip and sleeve read as a floating stick with a knob) the 1924 Nevada flag, its pole in the gap between the two
  // hats and its cloth flying above the governor's hat, low enough to stay clear of the MARK HARRINGTON label; no handshake,
  // arms at their sides; a small orbit so the pole stays in the gap; everything placed from the first frame's camera
  gov: (s, f) => { const m = L3(GOV2, HARR2, 0.5), o = TU("gv", [96, 8, 4.6, 46, 1.55, 0.47, 0.13, 4.4, 0.78, 0.12, 3]), c0 = orb(m, o[0], o[1], o[2], o[3], o[4]), a = axes(m, c0);
    const sh = (q: Shot): Shot => ({ ...q, look: add(q.look, a.rx * o[6], 0, a.rz * o[6]) }), c = mv(s, f, sh(c0), sh(orb(m, o[0] - o[10], o[1], o[2] - 0.3, o[3], o[4])));
    const gp = gL(m[0] + a.rx * o[5], m[2] + a.rz * o[5]), hp = gL(m[0] - a.rx * o[5], m[2] - a.rz * o[5]), fp = gL(m[0] - a.tx * o[7] + a.rx * o[9], m[2] - a.tz * o[7] + a.rz * o[9]);
    return { light: "day", dof: 0.25, focus: head(m), cam: c, props: [{ k: "flag", p: fp, r: [0, faceYaw(fp, c0), 0], s: o[8] }],
      people: [P("gov", gp, "beam"), P("harrington", hp, "smile")], subjects: [["the governor", head(gp), 0.25], ["harrington", head(hp), 0.25], ["the flag", add(fp, 0, 2.6 * o[8], 0), 0.5]] }; },
  // ...and the ruins held houses of 20 rooms or more: (Lost City review 3, shots 6-7: both shots showed the same even rubble field
  // from above, "a maze of pebbles", and the bottom 27 % was bare sand) one house block of 20 rooms (place.ts SMALL: 4 across,
  // 5 deep, chest-high walls of big stones, dark packed-earth floors) seen whole from its north end, high enough (el 32) that
  // every room shows as a room (from lower, the walls stack and hide the floors); its near wall reaches the bottom fifth.
  // Harrington stands in a far room, the walls round his chest, for size. Shot 7 is the big house of 118 rooms
  // (Lost City review 4, faults 21 + new 2: shots 6 and 7 were both high near-top-down views of a grid of rooms, back to back,
  // the second reading as the first zoomed out; in shot 6 the top half was bare hillside, Harrington a speck about 5 % tall, and
  // the house's corner ran into the Like/Share column) shot 6 is now LOW (el 20) and NEAR, from off the house's south-east corner
  // (az 125): Harrington stands in the corner room right at its wall, ~16 % tall, face at ~46 % (above the captions); the house's
  // rooms with their earth floors run back and away to his left (off the left edge), its far corner at ~80 % across (clear of
  // the Like/Share column); the dunes, the big house's rubble far off and the sky above. Its walls are now waist-high (place.ts
  // SMALL), since from this low a chest-high wall hid the room behind it. The bottom fifth is the broken stub walls of the next
  // house near the lens. Shot 7 stays the high wide of the big house.
  rooms: (s, f) => { const t = gL(SMALL.cx, SMALL.cz), o = TU("rm", [125, 20, 10.5, 55, 1.35, 1.15, 0.25, 0.3]), o2 = TU("rm2", [3, 0, 0.15, -0.15]);
    // Harrington standing in one of the house's rooms (o2: its cell and an offset), the camera low and near on him
    const hp = sroom(o2[0], o2[1], o2[2], o2[3]);
    // the move: a slow pan (o[7] metres of look) with a slight push-in (o[6]), so the stub walls near the lens stay in the bottom
    const sh = (q0: Shot, k = 0): Shot => { const a = axes(hp, q0); return { ...q0, look: add(q0.look, a.rx * (o[5] + k), 0, a.rz * (o[5] + k)) }; };
    const c0 = sh(orb(hp, o[0], o[1], o[2], o[3], o[4])), c = mv(s, f, c0, sh(orb(hp, o[0], o[1], o[2] - o[6], o[3], o[4]), o[7]));
    // the bottom fifth: seen over the broken stub walls of the next house's rooms, low across the view near the lens (no bare
    // sand under the captions; as hookB), placed from the first frame's camera
    const a0 = axes(hp, c0), RU = TU("rm3", [-0.5, -0.79, 0.45, -0.8, 1.1]), rus: Prop[] = foreAt(c0, hp[1], [[RU[0], RU[1], 0.01], [RU[2], RU[3], 0.01]], lakeY).map(([x, z], n) => ({ k: "ruin" as PropKind, p: add(gL(x, z), 0, 0.03, 0), r: [0, Math.atan2(-a0.rz, a0.rx) + (n ? -0.1 : 0.12), 0], s: RU[4] }));
    return { light: "day", dof: 0, focus: head(hp), shadowR: 60, cam: c, props: rus,
      fore: foreAt(c0, hp[1], [[-0.8, -0.4, 0.4], [0.1, -0.45, 0.32], [0.75, -0.38, 0.4]], lakeY),
      people: [P("harrington", hp, "smile")], subjects: [["harrington", head(hp), 0.25], ["the house", add(sroom(0, 1), 0, 1.1, 0), 1]] }; },
  // ...more, one with over 100.: the big house drawn as rooms (place.ts BIG_ROOMS: its 118 rooms with chest-high walls of big
  // blocks and earth floors round an open plaza). (Lost City review 4, new fault 3: the near top-down plan read as a map or an
  // ice-cube tray, the two men were 1-2 % specks with no size cue, and the top 45 % was empty sand) a lower oblique (el ~30-35)
  // off the house's north-east corner, so the walls show their height and the rooms run back in rows: Harrington and a CCC man
  // stand waving in the corner room right behind the near wall (the wall round their chests gives the size), ~12 %+ tall and
  // above the captions; the house runs off both side edges and back to the far rooms near the top, the desert and sky above
  // it. A slow rise and pull back over the shot (a real crane, not a creep). Shot 6 is the small house low (el 20) from the
  // south-east with one man; this is the big one from the north-east, higher, with two
  big: (s, f) => { const q = TU("bgP", [9, 8, 0, 0, 0.55]), pc = room(q[0], q[1], q[2], q[3]), t = gL(BIG.cx, BIG.cz);
    const o = TU("bg", [48, 34, 13, 50, 0.3, -1, 0, 12, 2]);
    // the look point: o[4] of the way from the men to the house's middle, lifted o[5]; the camera rises o[8] degrees, backs off
    // o[6] m and swings o[7] degrees round over the shot
    const lk = (k: number): V3 => add(L3(pc, t, k), 0, o[5], 0);
    const cam = (az: number, el: number, d: number): Shot => { const c0 = orb(pc, az, el, d, o[3]); return { ...c0, look: lk(o[4]) }; };
    const c0 = cam(o[0], o[1], o[2]), c = mv(s, f, c0, cam(o[0] + o[7], o[1] + o[8], o[2] + o[6]));
    const a = axes(pc, c0), p1 = gL(pc[0] - a.rx * q[4], pc[2] - a.rz * q[4]), p2 = gL(pc[0] + a.rx * q[4], pc[2] + a.rz * q[4]);
    return { light: "day", dof: 0, focus: head(pc), shadowR: 80, cam: c, bigRooms: true,
      people: [P("harrington", p1, "smile", 0, { wave: 1 }), P("ccc1", p2, "beam", 0, { wave: 1 })],
      subjects: [["the big house", t, 14], ["harrington", head(p1), 0.25], ["the ccc man", head(p2), 0.25]] }; },
  // He named it Pueblo Grande de Nevada: Harrington writing it in his notebook, pleased, a low angle from the west, the sky behind
  named: (s, f) => { const hp = room(2, 5), c = mv(s, f, orb(hp, 250, 4, 3.3, 46, 1.25), orb(hp, 238, 4, 3.1, 46, 1.25)), w = writing("harrington", hp, c, 1.0);
    return { light: "day", dof: 0.35, focus: head(hp), cam: c, props: w.props, people: [P("harrington", hp, "beam", 0, { hw: w.hands })], subjects: [["harrington", head(hp), 0.25]] }; },
  // The newspapers called it the Lost City: Fay holding the paper up at his chest, the headline well above the captions
  paper: (s, f) => { const fp = gL(BIG.cx + 22, BIG.cz + 4), o = TU("pa", [96, 10, 3.6, 46, 0.95]), c = mv(s, f, orb(fp, o[0], o[1], o[2], o[3], o[4]), orb(fp, o[0] - 8, o[1] - 1, o[2] - 0.2, o[3], o[4])), np = held("fay", fp, c, "paper", 0.98, 0.235);
    return { light: "day", dof: 0.4, focus: np.props[0].p, cam: c, props: np.props, people: [P("fay", fp, "beam", 0, { hw: np.hands })], subjects: [["the newspaper", np.props[0].p, 0.2], ["fay", head(fp), 0.25]] }; },
  // Ancestral Puebloan people built it, at the far western edge of their world: close and low on three builders at a new room's
  // wall, the wall across the picture between them and us, then the camera cranes up and back over the whole village standing
  // on its terrace, the empty desert running off to the west beyond the river. (Lost City review 3, N12: three people stood
  // facing us holding a pot, a stone and a lump, nobody built, the bottom 20 % bare; the caption hid the props) all three work
  // ON the wall, their hands on it above the caption band: the man lowers a stone onto its top course, the boy lifts the next
  // stone up to it, the woman presses mud from her pot along the top; the wall's stone face and a pile of building stones fill
  // the bottom of the picture. (N13: "the far western edge" was not shown) the EdgeMap overlay (LostCity.tsx) pins the village
  // at the west tip of the Ancestral Puebloan world as the crane rises (the crane starts about "far": the work holds for 1.7 s)
  built: (s, f) => { const W0 = gL(NEW[0], NEW[2]), o = TU("bu", [96, 10, 4.5, 50, 1.0, 1.3]), a0 = orb(W0, o[0], o[1], o[2], o[3], o[4]), a = axes(W0, a0);
    // (Lost City review 3, fault 8: as the camera craned up, the three builders sank through the caption band and stayed as specks
    // at the bottom left) the camera first pans right along the wall, so the builders leave by the left edge at chest height,
    // then cranes up and back to the village from further round (az 128), where the builders stay off the left edge
    const t2 = gL(BIG.cx - 4, BIG.cz), o2 = TU("bu2", [128, 22, 64, 54, 9]), pp = TU("buP", [0.5, 0.6, 3.2]), b2 = orb(t2, o2[0], o2[1], o2[2], o2[3], o2[4]);
    // (Lost City review 4, N13: the map card came up over the bare wall face and empty sand of the early crane) the crane eases
    // OUT (fast start, slow settle), so by the card's first frames the camera is already up over the village on its terrace with
    // the river and the empty west beyond it
    const aP: Shot = { ...a0, look: add(a0.look, a.rx * pp[2], 0, a.rz * pp[2]) }, c = f < s.a + pp[1] * (s.b - s.a) ? move(a0, aP, f, s.a + pp[0] * (s.b - s.a), s.a + pp[1] * (s.b - s.a)) : move(aP, b2, f, s.a + pp[1] * (s.b - s.a), s.b, (u) => 1 - Math.pow(1 - clamp01(u), TU("buE", [2.6])[0]));
    // the wall (newwall: 2.2 m long at s 1) square to the first frame's lens; `top`: where its top course reads on screen (measured on stills)
    const ws = o[5], top = 0.62 * ws - 0.1, at = (r: number, t: number, y = 0): V3 => { const q = gL(W0[0] + a.rx * r + a.tx * t, W0[2] + a.rz * r + a.tz * t); return add(q, 0, y, 0); };
    const pm = at(-0.62, -0.4), pk = at(0.06, -1.7), pw = at(0.68, -0.42);
    // the man: a stone held in both hands comes down onto the wall's top over the first part of the shot, then sits there
    const u = smooth(u01(s, f) / 0.38), sm = at(-0.55 + 0.25 * (1 - u), -0.02, top + 0.1 + 0.06 * (1 - u)), mh = [add(sm, a.rx * 0.17, 0.02, a.rz * 0.17), add(sm, -a.rx * 0.17, 0.02, -a.rz * 0.17)];
    // the boy: behind the builders, bringing the next stone to the wall in both hands at his chest
    const ub = 0.5 - 0.5 * Math.cos(((f - s.a) / 40) * Math.PI * 2), sk = add(pk, a.rx * 0.12 - a.tx * 0.05, 0.47 + 0.03 * ub, a.rz * 0.12 - a.tz * 0.05), kh = [add(sk, a.rx * 0.15, 0, a.rz * 0.15), add(sk, -a.rx * 0.15, 0, -a.rz * 0.15)];
    // the woman: her pot standing on the wall's top, one hand on its rim, the other pressing a lump of mud along the top
    const pot = at(0.92, -0.04, top - 0.01), mud = at(0.46, -0.04, top - 0.02), wh = [add(pot, -a.rx * 0.15, 0.26, -a.rz * 0.15), add(mud, 0, 0.06, 0)];
    // building stones piled in front of the wall (the bottom of the picture), placed from the first frame's camera
    const fr = foreAt(a0, W0[1], TU("buF", [-0.82, -0.84, 0.9, -0.4, -0.96, 1.1, 0.1, -0.86, 0.8, 0.5, -0.97, 1.0, 0.86, -0.85, 0.9]).reduce((L: [number, number, number][], v, i, A) => (i % 3 === 0 ? [...L, [v, A[i + 1], A[i + 2]] as [number, number, number]] : L), []));
    const props: Prop[] = [{ k: "newwall", p: at(0, 0), r: [0, faceYaw(W0, a0), 0], s: ws },
      { k: "stone", p: sm, r: [0, faceYaw(sm, a0), 0], s: 0.9 }, ...grips("pm", a0, mh),
      { k: "stone", p: sk, r: [0, faceYaw(sk, a0) + 0.4, 0], s: 0.7 }, ...grips("pk", a0, kh),
      { k: "pot", p: pot, s: 1.0 }, { k: "heap", p: mud, s: 0.42 }, ...grips("pw", a0, wh)];
    return { light: "old", era: "whole", level: -61.5, water: "river", dof: 0.1, focus: head(pm), shadowR: 200, cam: c, fore: fr, props,
      people: [P("pm", pm, "beam", 0, { hw: mh, extra: true }), P("pk", pk, "beam", 0, { hw: kh, extra: true }), P("pw", pw, "smile", 0, { hw: wh, extra: true })],
      // (framing check: the pan takes the builders out by the left edge on purpose from about 54 % of the shot, then the crane shows the village)
      subjects: f < s.a + 0.5 * (s.b - s.a) ? [["the builders", head(pm), 0.4], ["the boy", add(pk, 0, 1.05, 0), 0.25], ["the woman", head(pw), 0.25]] : [] }; },
  // ...and lived there until around 1150: late light at a house front, a family at home. (Lost City review 3, fault 9: the pot
  // floated over the woman's chin with no hands on it, the 1150 caption across it, and the same three front-on in a row, at the
  // same low height, right after shot 10) seen from higher and from the south-west, the house's wall running away on a slant:
  // the woman nearest us with the pot held at her waist in both hands on its sides, the man behind her in front of the doorway waving,
  // the boy between them waving, staged in depth; the pot sits well above the caption band
  lived: (s, f) => { const d = cellAt(BIG, 0, 3), wx = d[0] - BIG.cell / 2, o = TU("lv", [-1.4, -1.75, -1.0, -0.2, -0.8, 0.8, 228, 21, 6.6, 46, 0.4]);
    const pw = gL(wx + o[0], d[1] + o[1]), pm = gL(wx + o[2], d[1] + o[3]), pk = gL(wx + o[4], d[1] + o[5]), cc = cen(pw, pk, pm);
    const c = mv(s, f, orb(cc, o[6], o[7], o[8], o[9], o[10]), orb(cc, o[6] - 3, o[7] - 1, o[8] - 0.3, o[9], o[10])), pt = holdPot("pw", pw, c, TU("lvP", [0.8])[0]);
    // stones along the bottom of the picture (no bare sand under the woman's feet), from the first frame's camera
    const c0 = orb(cc, o[6], o[7], o[8], o[9], o[10]), fr = foreAt(c0, pw[1], TU("lvF", [-0.75, -0.8, 1.1, 0.05, -0.86, 1.2, 0.78, -0.78, 1.0]).reduce((L: [number, number, number][], v, i, A) => (i % 3 === 0 ? [...L, [v, A[i + 1], A[i + 2]] as [number, number, number]] : L), []));
    return { light: "late", era: "whole", level: -61.5, water: "river", dof: 0.2, focus: head(pw), cam: c, props: pt.props, fore: fr,
      people: [P("pw", pw, "smile", 0, { hw: pt.hands }), P("pk", pk, "beam", 0, { wave: 1 }), P("pm", pm, "smile", 0, { wave: 1 })], subjects: [["the family", head(pw), 0.4], ["the pot", pt.props[0].p, 0.3]] }; },
  // Then came Hoover Dam. On February 1, 1935,: the arch across Black Canyon from downstream, low on the river, the powerhouses at
  // its foot; the camera creeps in toward it (one picture for both lines, the stamp over the sky)
  dam: (s, f) => { const t = Dm(0, DAM_H * 0.5, archZ(0)), c = mv(s, f, { pos: Dm(6, 18, 250), look: t, fov: 54, roll: 0.02 }, { pos: Dm(2, 26, 214), look: t, fov: 54, roll: -0.01 });
    return { light: "dam", damUp: DAM_H - 22, bank: 0, glare: 0, dof: 0, focus: t, shadowR: 300, cam: c, subjects: [["the dam", Dm(0, DAM_H - 6, archZ(0)), 6]] }; },
  // ...the dam began holding back the Colorado: high over the lake side, the reservoir right up the dam's face, the towers
  // standing in it, the canyon dropping away below the crest to the low river
  towers: (s, f) => { const u = u01(s, f), g = TU("twC", [0, 0.35, 0, 16, 44, 300, 4]), t = Dm(g[0], DAM_H * g[1], g[2]), c = mv(s, f, orb(t, g[3], g[4], g[5], 50), orb(t, g[3] - g[6], g[4] + 1, g[5] - 8, 50));
    // (Lost City review 3, fault 10: the lower half was one flat blue plane) the reservoir gets the silty water's slow mottling in
    // its own blues and wind ripple crests across the picture, a broken collar of foam where it presses round each tower's foot,
    // and a soft sun glare
    const o = TU("tw", [0.55, 1.4, 0, 0.32, 1.4]), spl = ([[-26, -40], [26, -40], [-30, -78], [30, -78]] as [number, number][]).map(([x, z]) => { const q = Dm(x, 0, z); return [q[0], q[2], 12, 1] as [number, number, number, number]; });
    return { light: "dam", damUp: DAM_H - 14 + 4 * u, bank: 0, glare: o[4], dof: 0, focus: t, shadowR: 300, cam: c, lakeMud: o[0], crest: [o[1], o[2], o[3], 0], spl, subjects: [["the towers", Dm(26, DAM_H + 8, -40), 6]] }; },
  // ...and the water started to rise. (Lost City review 3, R1-33/N16: a still water band far off, empty sand, a see-through band
  // with ruled wedges, rock piles cut by the edges; nothing rising, no ruins or people under threat) from low over the flood to
  // the south-west, looking up the shore at the big house's west wall: two CCC men still at work in front of it (one digging in
  // profile, one holding a pot he has saved), the muddy water in the bottom of the picture, its wandering edge (shore: 1, no wet
  // line) creeping up the sand to their feet over the shot
  rise: (s, f) => { const u = u01(s, f), d0 = cellAt(BIG, 0, 5), xw = d0[0] - BIG.cell / 2, q = TU("rsP", [-1.5, 1.0, -2.6, -1.0]), p1 = gL(xw + q[0], d0[1] + q[1]), p2 = gL(xw + q[2], d0[1] + q[3]), m = cen(p1, p2);
    const o = TU("rs", [236, 12, 24, 36, 0.9, 4]), c0 = orb(m, o[0], o[1], o[2], o[3], o[4]), c = mv(s, f, c0, orb(m, o[0] + o[5], o[1] - 1, o[2] - 1.2, o[3], o[4])), w = TU("rsW", [-27.35, 0.085, 1.2, 0.6]);
    const d1 = digS(p1, cyc(s, f, 32), c, true), pt = holdPot("ccc2", p2, c, 0.9);
    return { light: "day", bigRooms: true, shore: 1, camp: true, level: w[0] + w[1] * smooth(u), water: "flood", rip: 2.2, crest: [w[2], w[3], 1, 0], dof: 0, focus: head(m), shadowR: 120, cam: c, props: [...d1.props, ...pt.props],
      people: [P("ccc4", p1, "nervous", 0, { side: d1.side }), P("ccc2", p2, "nervous", 0, { hw: pt.hands })], subjects: [["the men", head(m), 0.4], ["edgeA", gL(xw - 6.5, d0[1]), 1], ["edgeB", gL(xw - 4, d0[1]), 1]] }; },
  // The Park Service had already sent young men of the: three young CCC men digging in the rooms, the tents behind
  ccc: (s, f) => { const q = TU("ccP", [4, 6, 0.05, 0.1, 5, 6, 0.1, -0.15, 4.5, 6, 0, 0.95]), p1 = room(q[0], q[1], q[2], q[3]), p2 = room(q[4], q[5], q[6], q[7]), p3 = room(q[8], q[9], q[10], q[11]), m = cen(p1, p2, p3), o = TU("cc", [174, 15, 11.2, 50, 0.1, 0.05]), sh = (c: Shot): Shot => { const a = axes(m, c); return { ...c, look: add(c.look, a.rx * o[5], 0, a.rz * o[5]) }; }, c = mv(s, f, sh(orb(m, o[0], o[1], o[2], o[3], o[4])), sh(orb(m, o[0] + 8, o[1] - 1, o[2] - 0.4, o[3], o[4])));
    // (Lost City review 4, new fault 8: the third man reached out with empty hands over dark specks, and the two diggers' shafts
    // met in a V with both blades hidden behind the room's near wall stones) the crew now works on the open floor at the north
    // end of the big house's plaza (no wall between the lens and the dig; the plaza's far rooms stand behind them): the two
    // diggers side by side, both stroking to the same side (a row along a trench, not back to back as hookB nor face to face as
    // corps), each blade in his own spot; the third man behind them carries a stone out in both hands at his chest
    const d1 = digS(p1, cyc(s, f, 38), c, false, true), d2 = digS(p2, cyc(s, f, 38, Math.PI), c, false, true), cs = carryStone("ccc4", p3, c, 1.0);
    const fr = foreAt(sh(orb(m, o[0], o[1], o[2], o[3], o[4])), m[1], [[-0.85, -0.8, 1.8], [-0.3, -0.92, 2.2], [0.3, -0.82, 1.8], [0.88, -0.9, 2.1], [-0.62, -0.58, 1.0], [0.05, -0.63, 0.9], [0.66, -0.56, 1.0]]);
    return { light: "day", level: -50, dof: 0.1, focus: head(m), camp: true, cam: c, fore: fr, props: [...d1.props, ...d2.props, ...cs.props],
      people: [P("ccc1", p1, "beam", 0, { side: d1.side }), P("ccc3", p2, "smile", 0, { side: d2.side }), P("ccc4", p3, "beam", 0, { hw: cs.hands })], subjects: [["the crew", head(m), 0.4]] }; },
  // ...Civilian Conservation Corps to dig as much as they could.: two of them digging in profile, the sifting screen with its finds
  // whole beside them, the dirt heaped under it
  corps: (s, f) => { const m0 = room(5, 3, 0, 0.15), o = TU("co", [150, 32, 7.8, 50, 0.45, 1.0]), a0 = axes(m0, orb(m0, o[0], o[1], o[2])), side = (k: number) => { const q = add(m0, a0.rx * k, 0, a0.rz * k); return gL(q[0], q[2]); };
    const p1 = side(-o[5]), p2 = side(o[5]), m = L3(p1, p2, 0.5), c = mv(s, f, orb(m, o[0], o[1], o[2], o[3], o[4]), orb(m, o[0] + 8, o[1], o[2] - 0.4, o[3], o[4])), a = axes(m, c);
    // (Lost City review 3, N17: "to dig as much as they could" showed two men standing, one spade held across the body like a
    // rifle, the other hanging at his side) the two faced away from each other, so both blades were off the frame's edges and
    // hidden by the near wall: now they face each other across one pit, a step apart, from higher, so both blades go into the
    // soil in the middle of the picture, out of step (at the middle frame one heaves a shovelful out, the other drives in)
    const d1 = digS(p1, cyc(s, f, 30, 3.2), c, true, true), d2 = digS(p2, cyc(s, f, 30, 0.6), c, false, true), sf = add(m, a.tx * -2.2, 0, a.tz * -2.2);
    const fr = foreAt(orb(m, o[0], o[1], o[2], o[3], o[4]), m[1], [[-0.85, -0.8, 1.8], [-0.3, -0.92, 2.2], [0.3, -0.82, 1.8], [0.88, -0.9, 2.1]]);
    return { light: "day", level: -50, dof: 0.2, focus: head(m), camp: true, cam: c, fore: fr, props: [...d1.props, ...d2.props, { k: "sifter", p: sf, r: [0, faceYaw(sf, c) + Math.PI / 2, 0] }],
      people: [P("ccc4", p1, "smile", 0, { side: d1.side }), P("ccc2", p2, "beam", 0, { side: d2.side })], subjects: [["the diggers", head(m), 0.6], ["the sifter", add(sf, 0, 0.6, 0), 0.6]] }; },
  // By the Park Service's account, its archaeologists kept recording: the Park Service archaeologist (the service's green coat and
  // broad hat) close, writing in his notebook, the crew digging behind him. (Lost City review 3, N18: nothing showed the Park
  // Service) he wears the ranger's campaign hat and gold badge (world.ts parkRanger); his tall crown and wide brim sit at the
  // far diggers' head height, so they stand clear of it, one each side (acP), and the orbit is cut to 3 degrees so they stay there
  account: (s, f) => { const qa = TU("acP", [4.2, 5.0, 4.9, 6.6, 3]), pa = room(1, 7, 0.3, 0.4), p1 = room(qa[0], qa[1], 0, 0), o = TU("ac", [290, 10, 4.2, 46, 1.0]), c = mv(s, f, orb(pa, o[0], o[1], o[2], o[3], o[4]), orb(pa, o[0] - qa[4], o[1], o[2] - 0.3, o[3], o[4])), w = writing("arch", pa, c, 0.9, 0.3);
    // (Lost City review 4, new fault 9: the right man's spade, dug toward the ranger, sank behind the rubble between them and only
    // its dark blade tip showed, a detached V floating left of him) the right man is gone: from this low lens the rubble hides
    // everything below his chest (a carried stone sank behind it too, leaving only his arms' outline), so the ranger writes with
    // one digger behind him on the left, whose whole spade and blade show over the open floor; the right side is the ruin's rubble
    const d1 = digS(p1, cyc(s, f, 36), c, true);
    return { light: "day", level: SEEP0, water: "flood", rip: 2, dof: 0.25, focus: add(pa, 0, 1.2, 0), camp: true, cam: c, props: [...w.props, ...d1.props],
      people: [P("arch", pa, "smile", 0, { hw: w.hands }), P("ccc1", p1, "firm", 0, { side: d1.side })], subjects: [["the archaeologist", add(pa, 0, 1.3, 0), 0.3]] }; },
  // ...as water began to seep into the site.: low and wide across the west rooms, the muddy water's edge creeping in over the floor
  // in the foreground, him writing on beyond it
  seep: (s, f) => { const u = u01(s, f), p = room(0, 6, 0.4, 0), t = add(p, -0.8, 0, 0.2), c = mv(s, f, orb(t, 205, 10, 6.2, 50, 0.6), orb(t, 198, 9, 5.8, 50, 0.6)), w = writing("arch", p, c, 0.6, 0.3);
    return { light: "day", level: SEEP0 + (SEEP1 - SEEP0) * smooth(u), water: "flood", rip: 2.4, mir: 0.22, dof: 0.1, focus: add(p, 0, 0.9, 0), cam: c, props: w.props, people: [P("arch", p, "firm", 0, { mode: "kneel", hw: w.hands })], subjects: [["the archaeologist", add(p, 0, 1.0, 0), 0.25]] }; },
  // What they saved needed a home, so another CCC: a CCC man lowering a painted pot into a plank crate packed with straw, the
  // crate standing on another (round-4 group 10, review 3 fault 13: the slatted crate low by his feet read as a chest of drawers
  // with a ring on top) so the pot goes down into the straw in both hands through the shot
  saved: (s, f) => { const p = room(4, 2, 0, 0), o = TU("sv", [82, 8, 4.2, 48, 0.85]), c0 = orb(p, o[0], o[1], o[2], o[3], o[4]), a = axes(p, c0), side = (k: number) => add(p, a.rx * 0.55 * k + a.tx * 0.35, 0, a.rz * 0.55 * k + a.tz * 0.35);
    const ctr = add(p, a.rx * 0.36, 0, a.rz * 0.36), c = mv(s, f, orb(ctr, o[0], o[1], o[2], o[3], o[4]), orb(ctr, o[0] - 8, o[1], o[2] - 0.3, o[3], o[4])), cb = side(1), u = u01(s, f), sv2 = TU("sv2", [1.06, 0.2]), pt = add(cb, -a.tx * 0.02, sv2[0] - sv2[1] * smooth(u), -a.tz * 0.02);
    const hs = [add(pt, a.rx * 0.17, 0.0, a.rz * 0.17), add(pt, -a.rx * 0.17, 0.0, -a.rz * 0.17)];
    return { light: "day", level: -46, dof: 0.25, focus: head(p), camp: true, cam: c, props: [{ k: "crate", p: cb, r: [0, faceYaw(cb, c), 0] }, { k: "crate", p: add(cb, 0, 0.43, 0), r: [0, faceYaw(cb, c) + 0.06, 0] }, { k: "pot", p: add(pt, 0, -0.15, 0), s: 0.9 }, ...grips("ccc3", c, hs)],
      people: [P("ccc3", p, "beam", 0, { hw: hs })], subjects: [["the crate", add(cb, 0, 0.75, 0), 0.3], ["the pot", pt, 0.3]] }; },
  // ...crew built an adobe museum on a hill in Overton.: (round-4 group 11, review 3 R1-47/N20/N21: the bare sand bottom third,
  // bricks that read as hay bales or crates, and "on a hill" falling on a picture with no hill) close and low outside the
  // half-built museum's low north end wall: one CCC man inside lays a mud brick on its top course, both hands on it, the other
  // brings the next; the wall's face and a stack of bricks fill the bottom. Then (from "adobe") the camera rises and pulls back
  // down the knoll's north slope until, on "on a hill", it looks up the slope (creosote, boulders, the cart track) at the
  // whole half-built museum standing on the hilltop against the sky
  // (Lost City review 4, R1-46/R1-47/new fault 6: the hill view at the end of the crane showed the half-built museum as a thin
  // 2 m strip on the horizon, about 8 % of the frame tall, over a bare slope, so no building read) the shot is now two pictures.
  // 1 (crew built an adobe museum): the bricklayers close at the low north end wall, then the camera rises and swings round
  // the north-west corner until the half-built museum reads as a building going up: its mud-brick walls, the front wall's door
  // frame and window frames, the two men laying the north wall, brick stacks in the yard. 2 (from "a hill", f1388): a cut to the
  // finished adobe museum seen from down its west slope, near enough that the building (plastered walls, flat roof with its
  // log ends, the porch, door and glass windows) fills most of the width on the hilltop against the sky, creosote and stones
  // on the slope across the bottom
  museum: (s0, f) => { const [bi, s] = beat(s0, f, [gs(Wc(9, "hill"))]), W0 = gL(MUS.x - 1.4, MUS.z + 13), o = TU("mu", [6, 4, 3.5, 50, 0.85]), a0 = orb(W0, o[0], o[1], o[2], o[3], o[4]), a = axes(W0, a0);
    const at = (r: number, t: number): V3 => gL(W0[0] + a.rx * r + a.tx * t, W0[2] + a.rz * r + a.tz * t), top = W0[1] + MUS_BACK_H;
    const o2 = TU("mu2", [2, 20.5, 7, -1.4, 11.8, 0.3, 46]), b1: Shot = { pos: add(gL(MUS.x + o2[0], MUS.z + o2[1]), 0, o2[2], 0), look: add(gL(MUS.x + o2[3], MUS.z + o2[4]), 0, o2[5], 0), fov: o2[6], roll: 0 };
    const b2: Shot = { ...b1, pos: L3(b1.pos, b1.look, 0.04) }, mt = TU("muT", [0.12, 0.8, 2]), n = s.b - s.a, f0 = s.a + mt[0] * n, f1 = s.a + mt[1] * n;
    // the crane: up and back on an arc (rising mt[2] m over the straight line at its middle), so it never dips into the slope
    const k = bi === 0 ? smooth((f - f0) / (f1 - f0)) : 1, arc = (A: V3, B: V3): V3 => add(L3(A, B, k), 0, 4 * k * (1 - k) * mt[2], 0);
    const o3 = TU("mu3", [-24, 58, 12, 3.2, 0, 1.6, 44]), h1: Shot = { pos: add(gL(MUS.x + o3[0], MUS.z + o3[1]), 0, o3[2], 0), look: add(gL(MUS.x + o3[3], MUS.z + o3[4]), 0, o3[5], 0), fov: o3[6], roll: 0 };
    const h2: Shot = { ...h1, pos: L3(h1.pos, h1.look, 0.03) };
    const c: Cam = bi === 1 ? full(mv(s, f, h1, h2)) : f < f1 ? { pos: arc(a0.pos, b1.pos), look: L3(a0.look, b1.look, k), fov: a0.fov! + (b1.fov! - a0.fov!) * k, roll: 0 } : full(move(b1, b2, f, f1, s.b, (x) => x));
    const m1 = at(-0.45, -0.62), m2 = at(0.75, -1.9);
    // the laying man: a brick in both hands comes down onto the wall's top over the first part of the shot, then sits there
    const u = smooth(u01(s, f) / 0.3), lb: V3 = [...at(-0.42 + 0.18 * (1 - u), -0.04)].map((v, i) => (i === 1 ? top + 0.064 + 0.14 * (1 - u) : v)) as V3;
    const hb = [add(lb, a.rx * 0.2, 0.02, a.rz * 0.2), add(lb, -a.rx * 0.2, 0.02, -a.rz * 0.2)];
    // the other brings the next brick in both hands at his chest
    const bb = add(m2, a.tx * 0.28, 0.95, a.tz * 0.28), hb2 = [add(bb, a.rx * 0.2, 0, a.rz * 0.2), add(bb, -a.rx * 0.2, 0, -a.rz * 0.2)];
    const tri = (A: number[]) => A.reduce((L: [number, number, number][], v, i) => (i % 3 === 0 ? [...L, [v, A[i + 1], A[i + 2]] as [number, number, number]] : L), []);
    if (bi === 1) {
      // the finished museum's west slope: stones and creosote placed from the camera across the bottom of the picture
      const fr3 = foreAt(h1, 0, tri(TU("muF3", [-0.8, -0.9, 0.8, -0.2, -0.95, 0.6, 0.45, -0.88, 0.75, 0.88, -0.8, 0.6, -0.5, -0.62, 0.4, 0.2, -0.6, 0.35, 0.7, -0.55, 0.3])), lakeY);
      return { light: "day", museum: "done", dof: 0, focus: add(gL(MUS.x, MUS.z), 0, 2, 0), shadowR: 160, cam: c, fore: fr3, subjects: [["the museum", add(gL(MUS.x, MUS.z), 0, 2.3, 0), 16]] };
    }
    // the yard in front of the wall (the bottom of the first picture): a few stones placed from the first frame's camera
    const fr = foreAt(a0, W0[1], tri(TU("muF", [-0.78, -0.9, 0.9, -0.1, -0.97, 0.8])));
    // the risen view's own foreground: stones in the yard at the bottom of the frame
    const fr2 = foreAt(b1, 0, tri(TU("muF2", [-0.78, -0.88, 0.6, 0.05, -0.95, 0.5, 0.75, -0.86, 0.6, -0.4, -0.6, 0.4, 0.3, -0.52, 0.35, 0.62, -0.68, 0.45, -0.1, -0.75, 0.4])), lakeY);
    return { light: "day", museum: "build", dof: 0.1 * (1 - k), focus: head(m1), shadowR: 160, cam: c, fore: [...fr, ...fr2],
      props: [{ k: "brick", p: lb, r: [0, faceYaw(lb, a0) + 0.45, 0] }, { k: "brick", p: bb, r: [0.25, faceYaw(bb, a0) - 0.5, 0] }, ...grips("ccc1", a0, hb), ...grips("ccc2", a0, hb2)],
      people: [P("ccc1", m1, "beam", 0, { hw: hb }), P("ccc2", m2, "smile", 0, { hw: hb2 })], subjects: [["the wall", add(W0, 0, MUS_BACK_H, 0), 0.4]] }; },
  // Beside it, they rebuilt a pueblo and a pit house.: (round-4 group 12, review 3 N22 / fault 14: from due south the museum was
  // its blank south end, a plain box that read as nothing; the pit house was cut by the left edge; the near worker's head was
  // under the captions and a tiny idle man stood at the pueblo) from the south-west and a little higher: the finished museum's
  // west front with its porch, door, windows and sign at the back, the rebuilt pueblo beside it, the pit house whole in front of
  // them, all above the captions; one CCC man near the lens carries a stone toward the pueblo (head above 61 %); stones fill
  // the bottom
  rebuilt: (s, f) => { const o = TU("rb", [155, 36, 72, 44, -5.5, 0, -18]), t = gL(MUS.x + o[5], MUS.z + o[6]);
    // the wide: o[2] m out from t at azimuth o[0], o[1] m over the ground there, looking at t raised o[4] m
    const cAt = (az: number, d: number): Shot => { const r = (az * Math.PI) / 180; return { pos: add(gL(t[0] + d * Math.sin(r), t[2] + d * Math.cos(r)), 0, o[1], 0), look: add(t, 0, o[4], 0), fov: o[3], roll: 0 }; };
    const wA = cAt(o[0], o[2]), wB = cAt(o[0] - 1.5, o[2] - 2.5), pp = gL(RE_PUEBLO.cx, RE_PUEBLO.cz), pit = gL(PIT[0], PIT[1]);
    // the worker beside the pit house, on the wide's side of it, a stone at his chest (w: metres off the pit's centre)
    const w = TU("rbW", [8, 0]), m1 = gL(PIT[0] + w[0], PIT[1] + w[1]), fx = t[0] - wA.pos[0], fz = t[2] - wA.pos[2], fl = Math.hypot(fx, fz), ux = fx / fl, uz = fz / fl;
    // the opening: close on him from the wide's direction (the pit house and the pueblo behind him), then the crane up and back,
    // the look staying on him until late in the move so he stays above the captions
    const q = TU("rbC", [4.2, 1.4, 0.8, 46, 0.12, 0.45, 6]), cO: Shot = { pos: add(m1, -ux * q[0], q[1], -uz * q[0]), look: add(m1, ux * 2, q[2], uz * 2), fov: q[3], roll: 0 };
    const n = s.b - s.a, f0 = s.a + q[4] * n, f1 = s.a + q[5] * n, k = smooth(clamp01((f - f0) / (f1 - f0)));
    const c: Cam = f < f1 ? { pos: add(L3(cO.pos, wA.pos, k), 0, 4 * k * (1 - k) * q[6], 0), look: L3(cO.look, wA.look, k * k * k), fov: cO.fov + (wA.fov - cO.fov) * k, roll: 0 } : full(move(wA, wB, f, f1, s.b, (x) => x));
    const b1 = carryStone("ccc1", m1, cO, 0.95), fr = foreAt(wA, m1[1], TU("rbF", [-0.8, -0.9, 0.8, -0.15, -0.96, 0.65, 0.5, -0.9, 0.85]).reduce((L: [number, number, number][], v, i, A) => (i % 3 === 0 ? [...L, [v, A[i + 1], A[i + 2]] as [number, number, number]] : L), []));
    // the opening's own foreground: a few stones round his feet (the pile he takes them from), placed from the close camera
    const frO = foreAt(cO, m1[1], TU("rbF0", [-0.72, -0.9, 1.3, 0.68, -0.86, 1.1, 0.1, -0.97, 0.9]).reduce((L: [number, number, number][], v, i, A) => (i % 3 === 0 ? [...L, [v, A[i + 1], A[i + 2]] as [number, number, number]] : L), []));
    return { light: "day", museum: "done", dof: 0.1 * (1 - k), focus: k < 0.5 ? head(m1) : t, shadowR: 120, cam: c, fore: [...fr, ...frO], props: [...b1.props, ...grips("ccc1", cO, b1.hands)], people: [P("ccc1", m1, "beam", 0, { hw: b1.hands, extra: true })],
      // (framing check: the worker is a small figure by design here, the buildings carry the line; the buildings are measured once the crane is up)
      subjects: k > 0.8 ? [["the pueblo", add(pp, 0, 2, 0), 4], ["the pit house", add(pit, 0, 1.4, 0), 4], ["the museum", add(gL(MUS.x, MUS.z), 0, 3, 0), 16]] : [] }; },
  // It was first called the Boulder Dam Park Museum: a CCC man with his hand on the sign's left corner, the sign whole with a
  // margin round it, the museum's porch behind
  sign: (s, f) => { const sp = gL(SIGN[0], SIGN[1]), man = gL(SIGN[0] - 0.5, SIGN[1] - 1.8), t = add(sp, 0, 1.45, -0.15), o = TU("sg", [-8.4, 0.4, -3.3, 50]), c = mv(s, f, { pos: add(sp, o[0], o[1], o[2]), look: t, fov: o[3], roll: 0 }, { pos: add(sp, o[0] * 0.93, o[1], o[2] * 0.93), look: t, fov: o[3], roll: 0 });
    const hs = [add(sp, -0.08, 1.05, -1.22)];
    // (round-4 group 13, review 3 N23: the bottom 32 % was bare sand below the man's feet) the yard in front of the sign planted
    // as a desert bed: agaves low in the two corners and a curb of fieldstones edging the walk up to the porch, all
    // placed from the first frame's camera, below the man's feet and the sign's posts (screen x -1..1, y -1 the bottom edge)
    const c0: Shot = { pos: add(sp, o[0], o[1], o[2]), look: t, fov: o[3] }, trip = (v: number[]) => v.reduce((L: [number, number, number][], _, i, A) => (i % 3 === 0 ? [...L, [A[i], A[i + 1], A[i + 2]] as [number, number, number]] : L), []);
    const fr = foreAt(c0, sp[1], trip(TU("sgF", [-0.92, -0.95, 0.5, -0.5, -0.9, 0.42, -0.1, -0.96, 0.46, 0.32, -0.88, 0.4, 0.75, -0.97, 0.5, -0.75, -0.66, 0.3, -0.3, -0.7, 0.26, 0.1, -0.64, 0.24, 0.5, -0.62, 0.26, 0.95, -0.7, 0.3])));
    const bz = foreAt(c0, sp[1], trip(TU("sgB", [-0.85, -0.78, 1.0, 0.8, -0.7, 0.95, 0.0, -0.86, 0.8, -0.2, -0.58, 0.5, 0.42, -0.54, 0.45])));
    const bushes: Prop[] = bz.map(([x, z, rad], i) => ({ k: "agave", p: gL(x, z), r: [0, i * 2.1, 0], s: rad / 0.45 }));
    return { light: "day", museum: "done", dof: 0.1, focus: t, cam: c, fore: fr, props: [...bushes, ...grips("ccc3", c, hs)], people: [P("ccc3", man, "beam", 0, { hw: hs })], subjects: [["the sign", add(sp, 0, 1.32, 0), 1.3], ["sign L", add(sp, 0, 1.32, -1.28), 0.1], ["sign R", add(sp, 0, 1.32, 1.28), 0.1], ["the man", head(man), 0.25]] }; },
  // Parts of the Lost City went under the lake.: (round-4 group 13, review 3 N24 / fault 15: the drowned city was a grid of pebble
  // walls standing above the water, like a waffle or rice paddies, not "under" anything; the ridge house on the far dune read as
  // scribbled letters; the near water was flat) from over the lake, looking down through clear shallow water at the big house's
  // rooms lying under the surface (every wall top under it), the lake's shore and the empty terrace beyond, the ridge house left
  // out; ripple crests over the near water
  under: (s, f) => { const t = gL(BIG.cx, BIG.cz), o = TU("un", [252, 34, 46, 50, 0, 6, 4]), c = mv(s, f, orb(t, o[0], o[1], o[2], o[3], o[4]), orb(t, o[0] + o[5], o[1] + 2, o[2] - o[6], o[3], o[4]));
    return { light: "day", level: UNDER_LVL, water: "lake", rip: 1.6, mir: 0.5, bank: 0, see: [...TU("unS", [0.85, 4.5]), BIG.cx, BIG.cz, TU("unR", [19, 26])[0], TU("unR", [19, 26])[1]], lakeMud: 0.35, crest: TU("unC", [3, Math.PI / 2, 0.6, 0]) as [number, number, number, number], glare: 1.2,
      ridge: false, bigRooms: true, dof: 0, focus: t, shadowR: 140, cam: c, subjects: [["the drowned walls", add(t, 0, 0.3, 0), 6]] }; },
  // And the brother who first reported the ruins, Fay Perkins,: young Fay in 1924, front-on and smiling, his hand on a wall stub of
  // the ruins he found; low from the west
  fayYoung: (s, f) => { const fp = room(2, 1, -0.4, 0), o = TU("fy", [236, 6, 4.4, 46, 1.45]), c = mv(s, f, orb(fp, o[0], o[1], o[2], o[3], o[4]), orb(fp, o[0] - 8, o[1], o[2] - 0.3, o[3], o[4])), st = stub(fp, c, 1);
    return { light: "day", dof: 0.3, focus: head(fp), cam: c, props: [st.prop, ...grips("fay", c, [st.hand])], people: [P("fay", fp, "beam", 0, { hw: [st.hand] })], subjects: [["fay", head(fp), 0.25]] }; },
  // ...ended up as the museum's curator.: Fay older, in his suit, in the museum's yard with a painted pot, the museum's front door
  // whole behind him on the left. (round-4 group 14, review 3 fault 17: no hands on the pot, it floated on his chest under the
  // caption; the door was cut by the left edge) he stands 6 m out in the yard, a metre south of the door's line, the camera further
  // back from the south-west (az 239, so the yard sign stays off the left edge) with a slow push-in (no orbit, so the door does not
  // slide out of the frame), the door with its frame whole at ~5-42 % across,
  // Fay right of it (brim inside ~46-80 %), the pot held at the waist with both hands on its belly's sides (pot bottom ~56 %,
  // above the caption band), and the yard below his feet planted like the sign's (agaves, a fieldstone curb), not bare sand
  fay: (s, f) => { const q = TU("foP", [-6, -1]), p = gL(MUS.x - 5 + q[0], MUS.z + q[1]), o = TU("fo", [239, 8, 7.2, 44, 1.15, -0.4, 0.4]), sh = (c: Shot): Shot => { const a = axes(p, c); return { ...c, look: add(c.look, a.rx * o[5], 0, a.rz * o[5]) }; };
    const c0 = sh(orb(p, o[0], o[1], o[2], o[3], o[4])), c = mv(s, f, c0, sh(orb(p, o[0] + 1, o[1], o[2] - o[6], o[3], o[4]))), pt = holdPot("fay", p, c, 1.0, 0.25);
    const trip = (v: number[]) => v.reduce((L: [number, number, number][], _, i, A) => (i % 3 === 0 ? [...L, [A[i], A[i + 1], A[i + 2]] as [number, number, number]] : L), []);
    const fr = foreAt(c0, p[1], trip(TU("foF", [-0.95, -0.96, 0.42, -0.45, -0.92, 0.36, 0.05, -0.97, 0.4, 0.5, -0.93, 0.36, -0.35, -0.57, 0.4, 0.62, -0.55, 0.32])));
    const bz = foreAt(c0, p[1], trip(TU("foB", [-0.8, -0.82, 0.85, 0.85, -0.8, 0.9, 0.3, -0.62, 0.42])));
    const bushes: Prop[] = bz.map(([x, z, rad], i) => ({ k: "agave", p: gL(x, z), r: [0, 0.7 + i * 1.9, 0], s: rad / 0.45 }));
    return { light: "day", museum: "done", dof: 0.2, focus: head(p), cam: c, fore: fr, props: [...bushes, ...pt.props], people: [P("fay", p, "beam", 0, { hw: pt.hands })], subjects: [["the curator", head(p), 0.25]] }; },
  // Would you have kept digging with the water coming in?: a CCC man digging in profile on the dry sand just west of the big
  // house, the muddy flood creeping up the slope toward him from the bottom of the picture
  // (round-4 group 15, review 3 N27 + fault 18: inside the west room the flood covered the flat floor, so he stood on the water;
  // the blade sat in that water behind a stone, the shovel read as a bare pole leant on a rock like a cane; a tan wedge was cut by
  // the left edge) he stands 2 m out from the wall's foot on the swelling sand (shore: 1), the camera low from the west-north-west
  // over the water; the water's level runs from ~11 cm to ~3 cm under his feet, so its wandering edge creeps from the near
  // foreground to a stride short of him and never reaches him or the blade; each shovelful comes up loaded (load) so the blade
  // reads; the big house drawn as rooms (bigRooms) behind him
  q: (s, f) => { const d0 = cellAt(BIG, 0, 8), xw = d0[0] - BIG.cell / 2, k = TU("qP", [-10, 0.0]), p = shoreL(xw + k[0], d0[1] + k[1]), o = TU("qq", [106, 16, 6.5, 48, 0.6, 0.4]), w = TU("qW", [-0.045, 0.027]);
    // the look stepped to his left (o[5]) so he stands right of centre and the shovel and its dirt heap, on his left, stay whole
    const sh = (c: Shot): Shot => { const a = axes(p, c); return { ...c, look: add(c.look, -a.rx * o[5], 0, -a.rz * o[5]) }; };
    const c = mv(s, f, sh(orb(p, o[0], o[1], o[2], o[3], o[4])), sh(orb(p, o[0] - 8, o[1], o[2] - 0.3, o[3], o[4]))), d = digS(p, cyc(s, f, 36, 4.53), c, false, true);
    // the dug-dirt heap set on the sand as drawn here (digS puts it 10 cm under his feet; on this slope that buried it to a flat
    // tan lid with an outline, review 3 fault 18's "tan object"), a little larger so it reads as a mound of dirt
    const dp = d.props.map((r, i) => (i === 1 && r.k === "heap" ? { ...r, p: shoreL(r.p[0], r.p[2]).map((v, j) => (j === 1 ? v - 0.02 : v)) as V3, s: 1.25 } : r));
    const fr = foreAt(sh(orb(p, o[0], o[1], o[2], o[3], o[4])), p[1], [[-0.85, -0.86, 1.6], [-0.25, -0.93, 2.0], [0.35, -0.86, 1.7], [0.9, -0.92, 2.0], [-0.6, -0.64, 0.9], [0.1, -0.67, 0.8], [0.7, -0.62, 0.9]]);
    return { light: "day", bigRooms: true, shore: 1, level: p[1] + w[0] + w[1] * smooth(u01(s, f)), water: "flood", rip: 2.2, crest: TU("qC", [1.2, 0.6, 1, 0]) as [number, number, number, number], glare: 1.4, dof: 0.3, focus: head(p), cam: c, fore: fr, props: dp, people: [P("ccc1", p, "firm", 0, { side: d.side })], subjects: [["the digger", head(p), 0.25]] }; },
  // the end card's own picture: the museum's yard, Fay the curator standing right of centre with a friendly face, the open yard
  // left of him (floor under the mascot's walk), sky above for the card
  // (round-4 group 15, review 3 fault 19: Fay's brim tip reached ~86 % across at ~60 % down, in the Like/Share column) the look
  // stepped 0.3 m (was 0.55) to his right of him, so he stands just right of centre with the brim's right tip at ~77 %; the look
  // point 0.2 m lower so his face sits above the 61 % line; a few yard stones along the bottom edge (no bare sand there)
  end: (s, f) => { const p = gL(MUS_DOOR[0] - 7.5, MUS_DOOR[1] + 2.0), eo = TU("enO", [0.3, 1.9]), c0 = orb(p, 248, 20, 5.2, 50, eo[1]), a = axes(p, c0), hold: Shot = { ...c0, look: add(c0.look, -a.rx * eo[0], 0, -a.rz * eo[0]) }, c = move({ ...hold, pos: add(hold.pos, 0, 0.2, 0.5) }, hold, f, s.a, s.a + 24);
    const fr = foreAt(hold, p[1], [[-0.8, -0.86, 0.9], [-0.15, -0.9, 0.8], [0.45, -0.87, 1.0], [0.95, -0.83, 0.8]]);
    return { light: "day", museum: "done", dof: 0.15, focus: head(p), cam: c, fore: fr, people: [P("fay", p, "smile")], subjects: [["the curator", head(p), 0.25]] }; },
};

/** a shot's framing nudged across the screen (NDC: + moves the picture left / up) and widened (k > 1) */
const NUDGE: Record<string, [number, number, number]> = {};
const nudge = (c: Cam, n?: [number, number, number]): Cam => { if (!n) return c;
  const fw = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]], d = Math.hypot(fw[0], fw[1], fw[2]), F = fw.map((x) => x / d);
  const r0 = [-F[2], 0, F[0]], rl = Math.hypot(r0[0], r0[2]) || 1, R = [r0[0] / rl, 0, r0[2] / rl], U = [R[1] * F[2] - R[2] * F[1], R[2] * F[0] - R[0] * F[2], R[0] * F[1] - R[1] * F[0]];
  const fov = (2 * Math.atan(Math.tan((c.fov * Math.PI) / 360) * n[2]) * 180) / Math.PI, tv = Math.tan((fov * Math.PI) / 360) * d, th = tv * (9 / 16);
  return { ...c, fov, look: [c.look[0] + R[0] * n[0] * th - U[0] * n[1] * tv, c.look[1] + R[1] * n[0] * th - U[1] * n[1] * tv, c.look[2] + R[2] * n[0] * th - U[2] * n[1] * tv] }; };
export const specAt = (s: ShotDef, f: number): St3 => {
  const st0 = SPECS[s.g](s, f), st = { ...st0, cam: nudge(st0.cam, NUDGE[s.g]) }, c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, loop = s.g === "hookA" ? clamp01(f / 20) : s.g === "end" ? clamp01((TOTAL - 3 - f) / 20) : 1, sw = SHAKE.sway * 0.0032 * Math.min(d, 60) * loop;
  return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
/** the EdgeMap card (LostCity.tsx) comes up just after "far" in the built shot, once the pan has taken the builders out of the
 *  frame (round-4 group 07: the card landed on the woman's head as she left) */
export const EDGE_MAP_F0 = Wc(4, "far") + 6;
/** a sideways blur on the cuts that whip */
const WHIP = new Set(["y1924", "built", "dam", "rise", "saved", "under"]);
export const whipAt = (s: ShotDef, f: number) => Math.max(WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0,
  // the hook's second picture whips in (as Clark's `whipAt`), so the first 3 s are three pictures
  s.g === "hookA" ? Math.max(0, 1 - Math.abs(f - (HOOK_WHIP + 1)) / 3) : 0);

// ---------------- name tags and stamps (Shorts: nothing important above y = 19.6 %) ----------------
export type Item = { /** pill centre (% of width, default 50), tail offset from the pill centre (px) and length (px) */ x?: number; tailX?: number; tailLen?: number; /** a pill's pointer down at the person it names (centred under it) */ tail?: boolean; key: string; kind: "stamp" | "pill" | "call"; text: string; sub?: string; f0: number; f1: number; y: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const DARK = "#2a2230", RED = "#c8402e", BLUE = "#2a5a8a";
export const ITEMS = (): Item[] => ([
  { key: "1924", kind: "stamp", text: "1924", f0: W(1, "1924"), f1: B("y1924"), y: 21.5, rot: -3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "perkins", kind: "pill", text: "JOHN & FAY PERKINS", f0: W(1, "john"), f1: gs(Wc(1, "along")), y: 21, size: 74 },
  { key: "harr", kind: "pill", text: "MARK HARRINGTON", sub: "archaeologist", f0: B("gov") - 46, f1: B("gov"), y: 21, size: 60, x: 40, tail: true, tailX: -178, tailLen: 295 },
  // (Lost City review 3: "no 100+ ROOMS label in the still" of shot 7) up from "one", as the crane shows the whole house, not
  // only on the last word
  { key: "100", kind: "stamp", text: "100+ ROOMS", f0: W(2, "one"), f1: B("big"), y: 21.5, rot: 3, bg: RED, fg: "#ffffff", size: 130 },
  { key: "pgn", kind: "pill", text: "PUEBLO GRANDE DE NEVADA", f0: W(3, "pueblo"), f1: B("named"), y: 21, size: 64 },
  { key: "dam", kind: "pill", text: "HOOVER DAM", f0: W(5, "hoover"), f1: W(6, "february"), y: 21, size: 86 },
  { key: "feb", kind: "stamp", text: "FEB. 1, 1935", f0: W(6, "february"), f1: B("dam"), y: 21.5, rot: -3, bg: DARK, fg: "#ffffff", size: 120 },
  { key: "ccc", kind: "pill", text: "CIVILIAN CONSERVATION CORPS", f0: Wc(7, "the", 2), f1: B("corps"), y: 21, size: 60 },
  { key: "fay", kind: "pill", text: "FAY PERKINS", sub: "curator", f0: Wc(13, "ended"), f1: B("fay"), y: 21, size: 80 },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }))
  .map((i) => { const n = i.text.length, fit = i.kind === "stamp" ? Math.min(i.size ?? 160, 700 / (n * 0.75)) : i.kind === "pill" ? Math.min(i.size ?? 66, 840 / (n * 0.68)) : Math.min(i.size ?? 130, 960 / (n * 0.7));
    const halfPx = i.kind === "stamp" ? (fit + 80) / 2 + 24 : i.kind === "pill" ? (fit * 1.05 + (i.sub ? SUB * 1.1 : 0) + 60) / 2 : fit / 2;
    return { ...i, y: Math.max(i.y, 19.6 + (halfPx / 1920) * 100) }; });
/** a pill's red second line: big enough to read on a phone */
export const SUB = 58;
/** caption groups that the shared captions' size estimate wraps onto two lines (round-4 group 12, review 3 fault 22: ADOBE MUSEUM /
 *  ON at f1384, two lines over the picture): drawn wider and scaled down so they sit on one line (Captions.tsx) */
export const CAPTION_ONE_LINE: [number, number][] = [[Wc(9, "adobe"), Wc(9, "a", 2)]];
/** caption words that something on screen already says: the newspaper's headline says THE LOST CITY, and the museum's sign says
 *  BOULDER DAM PARK MUSEUM, so those caption groups are left out while each is up */
export const CAPTION_MUTE: [number, number][] = [
  // the names and numbers a pill or stamp on screen already says (Lost City review 1: PUEBLO GRANDE DE under the same pill)
  [W(1, "in"), W(1, "two")], [Wc(1, "john"), Wc(1, "reported")], [Wc(2, "archaeologist"), Wc(2, "and")], [Wc(2, "100"), A(3)],
  [Wc(3, "pueblo"), Wc(3, "the")], [Wc(3, "the", 2), B("paper")], [Wc(5, "hoover"), A(6)], [A(6), Wc(6, "the")],
  [Wc(7, "the", 2), Wc(7, "to")], [Wc(11, "the"), B("sign") - 1]];
void VOICE_END; void RIVER; void SET; void BLUE; void RE_PUEBLO; void gD;
