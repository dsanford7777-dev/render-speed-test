// The Lost City Short: every shot's camera, cast and props, frame by frame (house moving camera: nothing is still).
// Cuts come from the narration (timeline.ts), so re-timing the voice re-times the shots. Sets are in place.ts / csets.ts.
// In the valley the river runs along +z at x ~ 50; the Lost City's terrace is on its +x side (x ~ 250). Cameras mostly stand
// east of what they show (+x) and look west, so the river valley and the far ranges are behind the people.
import { Expr } from "../bridge/toon";
import { V3, FPS, Lk, Dm, lakeY, damY, LC, MUS, RIDGE, RIVER, DAM_H, SET, BIG, SMALL, cellAt, MUS_DOOR, RE_PUEBLO, PIT, SIGN, archZ, PropKind, midX } from "./place";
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
  // the first 3 s are three pictures
  ["hookA", 0], ["hookB", Wc(0, "desert")], ["hookC", Wc(0, "and")],
  ["y1924", A(1)], ["perkins", Wc(1, "john")], ["river", Wc(1, "along")],
  ["gov", A(2)], ["rooms", Wc(2, "and")], ["big", Wc(2, "one")],
  ["named", A(3)], ["paper", Wc(3, "the")],
  ["built", A(4)], ["edge", Wc(4, "at")], ["lived", Wc(4, "and")],
  ["dam", A(5)], ["feb", A(6)], ["towers", Wc(6, "the")], ["rise", Wc(6, "and")],
  ["ccc", A(7)], ["corps", Wc(7, "the", 2)], ["dig", Wc(7, "as")],
  ["account", A(8)], ["record", Wc(8, "its")], ["seep", Wc(8, "as")],
  ["saved", A(9)], ["museum", Wc(9, "so")], ["hill", Wc(9, "a", 2)], ["rebuilt", A(10)],
  ["sign", A(11)],
  ["under", A(12)], ["fayYoung", A(13)], ["fay", Wc(13, "fay")],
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
  /** the houses as ruins (1924-35) or whole (about AD 1100) */ era?: "ruin" | "whole";
  /** the 1934 dig's tents */ camp?: boolean;
  /** the museum half-built or done (hidden otherwise) */ museum?: "build" | "done";
  /** the lake's level behind the dam */ damUp?: number;
  props?: Prop[];
  /** foreground stones near the lens (world x, z, radius), so no lower half is bare (Lake Mead fix 6) */
  fore?: [number, number, number][];
  /** houses that must be whole or fully out of the frame */ whole?: ("big" | "small" | "ridge")[];
};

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
const foreAt = (c: Shot, gy: number, pts: [number, number, number][]): [number, number, number][] => { const fov = c.fov ?? 42;
  const F = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]], fl = Math.hypot(F[0], F[1], F[2]); F[0] /= fl; F[1] /= fl; F[2] /= fl;
  const Rr = [-F[2], 0, F[0]], rl = Math.hypot(Rr[0], Rr[2]); Rr[0] /= rl; Rr[2] /= rl; const U = [Rr[1] * F[2] - Rr[2] * F[1], Rr[2] * F[0] - Rr[0] * F[2], Rr[0] * F[1] - Rr[1] * F[0]];
  const tv = Math.tan((fov * Math.PI) / 360), th = tv * (9 / 16);
  return pts.map(([x, y, r]) => { const d = [F[0] + Rr[0] * x * th + U[0] * y * tv, F[1] + Rr[1] * x * th + U[1] * y * tv, F[2] + Rr[2] * x * th + U[2] * y * tv];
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
/** a pot held in both hands at the waist, its rim up */
const holdPot = (who: string, p: V3, c: Shot, y = 0.9): { props: Prop[]; hands: V3[] } => { const a = axes(p, c), m = add(p, a.tx * 0.26, y, a.tz * 0.26);
  const hands = [add(m, a.rx * 0.19, 0, a.rz * 0.19), add(m, -a.rx * 0.19, 0, -a.rz * 0.19)];
  return { props: [{ k: "pot", p: add(m, 0, -0.15, 0), s: 1.1 }, ...grips(who, c, hands)], hands }; };
/** a stone carried in both hands at the chest */
const carryStone = (who: string, p: V3, c: Shot, y = 0.95): { props: Prop[]; hands: V3[] } => { const a = axes(p, c), m = add(p, a.tx * 0.28, y, a.tz * 0.28);
  const hands = [add(m, a.rx * 0.19, 0, a.rz * 0.19), add(m, -a.rx * 0.19, 0, -a.rz * 0.19)];
  return { props: [{ k: "stone", p: m, r: [0, faceYaw(m, c), 0], s: 1.0 }, ...grips(who, c, hands)], hands }; };

// ---------------- places ----------------
const SEEP0 = -27.24, SEEP1 = -27.02;
// the Perkins brothers, 1924: on the terrace among the low broken walls; Fay half a step behind John so their brims have a gap
const JOHN: V3 = room(1, 2, -0.4, -0.6), FAY: V3 = room(1, 2, 0.45, 0.65);
const HARR: V3 = room(2, 5), GOV: V3 = room(2, 5, -0.35, -1.15);
// on the open terrace just outside the big house (no wall between them and the lens, the ruins behind): the brothers west of it, the
// governor and Harrington east of it
const JOHN2: V3 = room(-1.3, 3, 0, -0.55), FAY2: V3 = room(-1.3, 3, 0.35, 0.6);
const HARR2: V3 = room(10.4, 4, 0, 0.6), GOV2: V3 = room(10.4, 4, 0.3, -0.6);
// the museum's yard
const MDOOR: V3 = gL(MUS_DOOR[0] - 3.6, MUS_DOOR[1] - 0.8);
/** the wall-building spot about AD 1100 (outside the big house's west rooms, where a new room is going up) */
const NEW: V3 = gL(BIG.cx + 17.5, BIG.cz + 3);

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // An ancient city in the...: the ruins of the big house close and high, three CCC men digging in its rooms, the tents behind
  hookA: (s, f) => { const p1 = room(4, 6, 0, -0.3), p2 = room(5, 7, 0.3, 0.4), p3 = room(3, 7, -0.2, 0.7), m = cen(p1, p2, p3), c = mv(s, f, orb(m, 112, 28, 14, 50, 0.8), orb(m, 104, 27, 13.2, 50, 0.8));
    const d1 = dig(p1, c, 1), d2 = dig(p2, c, -1), d3 = dig(p3, c, 1);
    return { light: "day", level: SEEP0 + 0.04, water: "flood", rip: 2, dof: 0.1, focus: head(p1), camp: true, cam: c, props: [...d1.props, ...d2.props, ...d3.props],
      people: [P("ccc1", p1, "set", 0, { hw: d1.hands }), P("ccc2", p2, "set", 0, { hw: d2.hands }), P("ccc4", p3, "set", 0, { hw: d3.hands })], subjects: [["the crew", head(p1), 0.4]] }; },
  // ...Nevada desert was about to go underwater: low at the west wall, the muddy water sliding in round the stones
  hookB: (s, f) => { const u = u01(s, f), t = room(0, 6, -1.3, 0), c = mv(s, f, orb(t, 200, 14, 6.5, 50, 0.3), orb(t, 192, 12, 6.0, 50, 0.3));
    return { light: "day", level: -27.1 + 0.12 * u, water: "flood", rip: 2.2, dof: 0, focus: t, cam: c, subjects: [["the wall", add(t, 0, 0.4, 0), 0.5]] }; },
  // ...and a crew was racing the lake: the archaeologist kneeling with his notebook, a CCC man digging beside him, the water close
  hookC: (s, f) => { const pa = room(1, 5, 0.3, 0), pb = room(1, 4, 0.2, 0.3), m = L3(pa, pb, 0.5), c = mv(s, f, orb(m, 42, 26, 6.4, 50, 0.7), orb(m, 34, 25, 6.0, 50, 0.7));
    const d = dig(pa, c, 1, 0.04 * Math.sin(f * 0.4)), w = writing("arch", pb, c, 0.55, 0.32);
    return { light: "day", level: SEEP0 + 0.12, water: "flood", rip: 2, dof: 0.15, focus: head(pa), camp: true, cam: c, props: [...d.props, ...w.props],
      people: [P("ccc3", pa, "set", 0, { hw: d.hands }), P("arch", pb, "set", 0, { mode: "kneel", hw: w.hands })], subjects: [["the archaeologist", add(pb, 0, 1.0, 0), 0.3]] }; },
  // In 1924, two brothers from Overton: the brothers on the terrace among the broken walls, John pointing at the wall stub beside him
  y1924: (s, f) => { const m = L3(JOHN, FAY, 0.5), c = mv(s, f, orb(m, 96, 24, 7.4, 46, 0.9), orb(m, 84, 22, 6.8, 46, 0.9)), wp = room(1, 2, -0.2, -1.6);
    return { light: "day", dof: 0.2, focus: head(m), cam: c, people: [P("john", JOHN, "smile", 0, { side: { phase: 0, mirror: false, stand: true, point: add(wp, 0, 0.55, 0) } }), P("fay", FAY, "smile")], subjects: [["the brothers", head(m), 0.4]] }; },
  // John and Fay Perkins, reported ruins: close two-shot, low, from the other side (west, the valley behind them)
  perkins: (s, f) => { const m = L3(JOHN2, FAY2, 0.5), c = mv(s, f, orb(m, 262, 9, 5.4, 46, 1.15), orb(m, 270, 9, 5.1, 46, 1.15));
    return { light: "day", dof: 0.3, focus: head(m), cam: c, people: [P("john", JOHN2, "smile"), P("fay", FAY2, "smile")], subjects: [["john", head(JOHN2), 0.25], ["fay", head(FAY2), 0.25]] }; },
  // ...along the Muddy River: high over the ruins at the terrace's edge, the valley falling away to the river below
  river: (s, f) => { const m = L3(JOHN, FAY, 0.5), rv = gL(midX(m[2] - 50) + 35, m[2] - 50), c = mv(s, f, along(m, rv, 40, 35, 0.3, 50, 4), along(m, rv, 38, 33, 0.3, 50, -2));
    return { light: "day", level: RIVER, water: "river", dof: 0, focus: m, shadowR: 200, cam: c,
      subjects: [["the ruins", add(m, 0, 0.5, 0), 2], ["the river", add(rv, 0, 1, 0), 10]] }; },
  // The governor sent for archaeologist Mark Harrington: the governor (navy suit) shaking Harrington's hand among the walls
  gov: (s, f) => { const m = L3(GOV2, HARR2, 0.5), c = mv(s, f, orb(m, 96, 12, 5.4, 46, 1.1), orb(m, 86, 11, 5.0, 46, 1.1)), a = axes(m, c), hs = add(m, a.tx * 0.25, 1.0, a.tz * 0.25);
    return { light: "day", dof: 0.25, focus: head(m), cam: c, props: grips("gov", c, [hs]),
      people: [P("gov", GOV2, "smile", 0, { hw: [hs] }), P("harrington", HARR2, "smile", 0, { hw: [hs] })], subjects: [["the governor", head(GOV2), 0.25], ["harrington", head(HARR2), 0.25]] }; },
  // ...and the ruins held houses of 20 rooms or more: Harrington near the lens with his notebook, the small house's rooms behind him
  rooms: (s, f) => { const hp = sroom(2, -1.6), t = sroom(2, 1.5), c = mv(s, f, along(head(hp, 1.0), t, 4.6, 2.0, 0.45, 52, 0.8), along(head(hp, 1.0), t, 4.2, 1.9, 0.45, 52, 0.4)), nb = held("harrington", hp, c, "notebook", 0.92, 0.17);
    return { light: "day", dof: 0, focus: t, shadowR: 60, cam: c, whole: ["small"], props: nb.props, people: [P("harrington", hp, "smile", 0, { hw: nb.hands })], subjects: [["harrington", head(hp), 0.25], ["the house", t, 2]] }; },
  // ...one with over 100: high over the big house, its rooms whole in the frame, the crane coming round
  big: (s, f) => { const t = gL(BIG.cx, BIG.cz);
    return { light: "day", dof: 0, focus: t, shadowR: 80, cam: mv(s, f, orb(t, 40, 42, 40, 54, 0), orb(t, 25, 44, 38, 54, 0)), whole: ["big"], subjects: [["the big house", t, 3]] }; },
  // He named it Pueblo Grande de Nevada: Harrington writing it in his notebook, a low angle from the west, the sky behind
  named: (s, f) => { const hp = room(2, 5), c = mv(s, f, orb(hp, 250, 4, 3.3, 46, 1.25), orb(hp, 238, 4, 3.1, 46, 1.25)), w = writing("harrington", hp, c, 1.0);
    return { light: "day", dof: 0.35, focus: head(hp), cam: c, props: w.props, people: [P("harrington", hp, "set", 0, { hw: w.hands })], subjects: [["harrington", head(hp), 0.25]] }; },
  // The newspapers called it the Lost City: Fay holding up the paper with the headline, high-ish from the south-east
  paper: (s, f) => { const fp = room(3, 1, 0, -0.4), c = mv(s, f, orb(fp, 150, 18, 3.6, 46, 1.0), orb(fp, 140, 17, 3.4, 46, 1.0)), np = held("fay", fp, c, "paper", 0.88, 0.235);
    return { light: "day", dof: 0.4, focus: np.props[0].p, cam: c, props: np.props, people: [P("fay", fp, "smile", 0, { hw: np.hands })], subjects: [["the newspaper", np.props[0].p, 0.2], ["fay", head(fp), 0.25]] }; },
  // Ancestral Puebloan people built it: a new room's stone wall going up beside the house, a man setting a stone on it, a woman
  // bringing mud in a pot, a boy carrying a small stone; friendly faces, plain cotton and hide
  built: (s, f) => { const pm = add(NEW, 0.1, 0, -0.5), pw = add(NEW, -0.5, 0, 0.6), pk = add(NEW, 0.6, 0, 1.3), cc = cen(pm, pw, pk), c = mv(s, f, orb(cc, 100, 12, 6.6, 50, 0.7), orb(cc, 90, 11, 6.3, 50, 0.7));
    const g = (p: V3): V3 => gL(p[0], p[2]); const st = carryStone("pm", g(pm), c, 1.0), pt = holdPot("pw", g(pw), c, 0.95), ks = carryStone("pk", g(pk), c, 0.7);
    return { light: "old", era: "whole", level: -61.5, water: "river", dof: 0.2, focus: head(g(pm)), cam: c, props: [{ k: "newwall", p: g(add(NEW, -1.4, 0, 0.1)), r: [0, Math.PI / 2, 0] }, ...st.props, ...pt.props, ...ks.props.map((x) => x.k === "stone" ? { ...x, s: 0.6 } : x)],
      people: [P("pm", g(pm), "smile", 0, { hw: st.hands }), P("pw", g(pw), "smile", 0, { hw: pt.hands }), P("pk", g(pk), "smile", 0, { hw: ks.hands })], subjects: [["the builders", head(g(pm)), 0.4]] }; },
  // ...at the far western edge of their world: high, the village whole on its terrace, the empty desert running off to the
  // west beyond the narrow river
  edge: (s, f) => { const t = gL(BIG.cx - 6, BIG.cz);
    return { light: "old", era: "whole", level: -61.5, water: "river", dof: 0, focus: t, shadowR: 220, cam: mv(s, f, orb(t, 232, 26, 64, 52, 3), orb(t, 224, 27, 60, 52, 3)), whole: ["big", "small"], subjects: [["the village", add(t, 6, 2, 0), 6]] }; },
  // ...and lived there until around 1150: late light at a house front, a family at home: the woman with a pot at the doorway,
  // the man on the roof by the ladder, the boy beside her
  lived: (s, f) => { const d = cellAt(BIG, 0, 3), dx = d[0] - BIG.cell / 2 - 1.3, pw = gL(dx, d[1] + 0.5), pk = gL(dx - 0.3, d[1] + 1.4), pm = gL(dx + 0.2, d[1] - 0.6), cc = cen(pw, pk, pm), c = mv(s, f, orb(cc, 262, 9, 6.6, 50, 1.25), orb(cc, 252, 8, 6.3, 50, 1.25)), pt = holdPot("pw", pw, c, 0.95);
    return { light: "late", era: "whole", level: -61.5, water: "river", dof: 0.2, focus: head(pw), cam: c, props: pt.props,
      people: [P("pw", pw, "smile", 0, { hw: pt.hands }), P("pk", pk, "smile", 0, { wave: 1 }), P("pm", pm, "smile", 0, { wave: 1 })], subjects: [["the family", head(pw), 0.4]] }; },
  // Then came Hoover Dam.: the arch across Black Canyon from downstream, low on the river, the powerhouses at its foot
  dam: (s, f) => { const t = Dm(0, DAM_H * 0.5, archZ(0)), c = mv(s, f, { pos: Dm(6, 18, 235), look: t, fov: 54, roll: 0.02 }, { pos: Dm(3, 24, 222), look: t, fov: 54, roll: -0.01 });
    return { light: "dam", damUp: DAM_H - 22, bank: 0, glare: 0, dof: 0, focus: t, shadowR: 300, cam: c, subjects: [["the dam", Dm(0, DAM_H - 6, archZ(0)), 6]] }; },
  // On February 1, 1935: from the canyon's rim, the crest and the gorge below, a quarter view (the stamp over the sky)
  feb: (s, f) => { const t = Dm(0, DAM_H * 0.45, archZ(0)), c = mv(s, f, { pos: Dm(70, DAM_H + 8, 190), look: t, fov: 50, roll: 0 }, { pos: Dm(62, DAM_H + 4, 180), look: t, fov: 50, roll: 0 });
    return { light: "dam", damUp: DAM_H - 22, bank: 0, glare: 0, dof: 0, focus: t, shadowR: 300, cam: c, subjects: [["the dam", Dm(0, DAM_H - 4, archZ(0)), 6]] }; },
  // ...the dam began holding back the Colorado: high over the lake side, the reservoir right up the dam's face, the towers
  // standing in it, the canyon dropping away below the crest to the low river
  towers: (s, f) => { const u = u01(s, f), t = Dm(0, DAM_H * 0.4, 30), c = mv(s, f, { pos: Dm(0, DAM_H + 80, -250), look: t, fov: 50, roll: 0 }, { pos: Dm(0, DAM_H + 76, -238), look: t, fov: 50, roll: 0 });
    return { light: "dam", damUp: DAM_H - 14 + 4 * u, bank: 0, glare: 0, dof: 0, focus: t, shadowR: 300, cam: c, subjects: [["the towers", Dm(26, DAM_H + 8, -40), 6]] }; },
  // ...and the water started to rise: at the terrace's edge, the wall stubs near, the brown water climbing up the slope toward them
  rise: (s, f) => { const u = u01(s, f), t = room(0, 6, -1.3, 0), o1 = orb(add(t, -4, 0, 0), 75, 22, 12, 50, 0), o2 = orb(add(t, -4, 0, 0), 82, 21, 11.4, 50, 0), c = mv(s, f, { ...o1, look: add(t, -15, -0.3, 0) }, { ...o2, look: add(t, -15, -0.3, 0) });
    return { light: "day", level: -27.75 + 0.6 * smooth(u), water: "flood", rip: 2, dof: 0, focus: t, shadowR: 120, cam: c, subjects: [["the ruins", add(t, 0, 0.4, 0), 2]] }; },
  // The Park Service had already sent young men of the: three young CCC men in the rooms, shovels in the dirt, the tents behind
  ccc: (s, f) => { const p1 = room(6, 6, -0.6, -0.3), p2 = room(6, 6, 0.7, 0.5), p3 = room(6, 7, -0.1, 0.6), m = cen(p1, p2, p3), c = mv(s, f, orb(m, 160, 22, 9.6, 50, 0.9), orb(m, 168, 21, 9.2, 50, 0.9));
    const d1 = dig(p1, c, 1), d2 = dig(p2, c, -1), d3 = dig(p3, c, 1);
    return { light: "day", level: -50, dof: 0.1, focus: head(p2), camp: true, cam: c, props: [...d1.props, ...d2.props, ...d3.props],
      people: [P("ccc1", p1, "smile", 0, { hw: d1.hands }), P("ccc3", p2, "set", 0, { hw: d2.hands }), P("ccc4", p3, "smile", 0, { hw: d3.hands })], subjects: [["the crew", head(p2), 0.4]] }; },
  // ...Civilian Conservation Corps to dig: two of them close, digging side by side, from low
  corps: (s, f) => { const p1 = room(5, 3, -0.5, 0), p2 = room(5, 3, 0.7, 0.6), m = L3(p1, p2, 0.5), c = mv(s, f, orb(m, 150, 12, 5.0, 48, 0.9), orb(m, 158, 12, 4.7, 48, 0.9)), d1 = dig(p1, c, -1, 0.05 * Math.sin(f * 0.3)), d2 = dig(p2, c, 1, 0.05 * Math.sin(f * 0.3 + 2));
    return { light: "day", level: -50, dof: 0.25, focus: head(m), camp: true, cam: c, props: [...d1.props, ...d2.props], people: [P("ccc2", p1, "set", 0, { hw: d1.hands }), P("ccc4", p2, "set", 0, { hw: d2.hands })], subjects: [["the diggers", head(m), 0.3]] }; },
  // ...as much as they could: the sifting screen, a man digging beside it, the dirt heaped under it
  dig: (s, f) => { const p = room(6, 4, 0.3, 0.3), c = mv(s, f, orb(p, 40, 28, 5.0, 52, 0.6), orb(p, 30, 26, 4.6, 52, 0.6)), d = dig(p, c, -1, 0.06 * Math.sin(f * 0.35)), a = axes(p, c);
    return { light: "day", level: -48, dof: 0.25, focus: head(p), camp: true, cam: c, props: [...d.props, { k: "sifter", p: add(p, a.rx * 1.0 - a.tx * 0.4, 0, a.rz * 1.0 - a.tz * 0.4), r: [0, faceYaw(p, c) + Math.PI / 2, 0] }],
      people: [P("ccc2", p, "set", 0, { hw: d.hands })], subjects: [["the digger", head(p), 0.25]] }; },
  // By the Park Service's account: the dig from above its west end, the crew at work and the water at the wall
  account: (s, f) => { const p1 = room(1, 6, 0.2, 0), p2 = room(2, 7, 0, 0.3), pa = room(1, 7, 0.3, 0.4), m = cen(p1, p2, pa), c = mv(s, f, orb(m, 128, 31, 11.2, 50, 0.6), orb(m, 120, 30, 10.6, 50, 0.6)), d1 = dig(p1, c, 1), d2 = dig(p2, c, -1), w = writing("arch", pa, c, 0.55, 0.32);
    return { light: "day", level: SEEP0, water: "flood", rip: 2, dof: 0.05, focus: m, camp: true, cam: c, props: [...d1.props, ...d2.props, ...w.props],
      people: [P("ccc1", p1, "set", 0, { hw: d1.hands }), P("ccc3", p2, "set", 0, { hw: d2.hands }), P("arch", pa, "set", 0, { mode: "kneel", hw: w.hands })], subjects: [["the dig", head(p1), 0.4]] }; },
  // ...its archaeologists kept recording: close on him writing in his notebook, pencil on the page
  record: (s, f) => { const p = room(0, 6, 0.4, 0), c = mv(s, f, orb(p, 70, 22, 3.4, 46, 0.6), orb(p, 60, 20, 3.2, 46, 0.6)), w = writing("arch", p, c, 0.78, 0.3);
    return { light: "day", level: SEEP0, water: "flood", rip: 2, dof: 0.3, focus: add(p, 0, 0.9, 0), cam: c, props: w.props, people: [P("arch", p, "set", 0, { mode: "kneel", hw: w.hands })], subjects: [["the archaeologist", add(p, 0, 1.0, 0), 0.25]] }; },
  // ...as water began to seep into the site: low and wide across the west rooms, the water's edge creeping in over the floor
  // in the foreground, him writing on beyond it
  seep: (s, f) => { const u = u01(s, f), p = room(0, 6, 0.4, 0), t = add(p, -0.8, 0, 0.2), c = mv(s, f, orb(t, 205, 10, 6.6, 50, 0.5), orb(t, 198, 9, 6.2, 50, 0.5)), w = writing("arch", p, c, 0.6, 0.3);
    return { light: "day", level: SEEP0 + (SEEP1 - SEEP0) * smooth(u), water: "flood", rip: 2.4, mir: 0.22, dof: 0.1, focus: add(p, 0, 0.9, 0), cam: c, props: w.props, people: [P("arch", p, "set", 0, { mode: "kneel", hw: w.hands })], subjects: [["the archaeologist", add(p, 0, 1.0, 0), 0.25]] }; },
  // What they saved needed a home: a CCC man kneeling, packing a painted pot into a slatted crate of finds
  saved: (s, f) => { const p = room(4, 2, 0, 0), c0 = orb(p, 82, 16, 4.4, 48, 1.0), a = axes(p, c0), c = mv(s, f, orb(add(p, a.rx * 0.3, 0, a.rz * 0.3), 82, 16, 4.4, 48, 1.0), orb(add(p, a.rx * 0.3, 0, a.rz * 0.3), 74, 15, 4.2, 48, 1.0)), wl = add(p, a.rx * 0.55 + a.tx * 0.45, 0, a.rz * 0.55 + a.tz * 0.45), cr = add(wl, 0, 0.62, 0), pt = add(p, a.rx * 0.32 + a.tx * 0.35, 1.0, a.rz * 0.32 + a.tz * 0.35);
    const hs = [add(pt, a.rx * 0.17, 0.04, a.rz * 0.17), add(pt, -a.rx * 0.17, 0.04, -a.rz * 0.17)];
    return { light: "day", level: -46, dof: 0.25, focus: head(p), camp: true, cam: c, props: [{ k: "newwall", p: wl, r: [0, faceYaw(p, c), 0], s: 0.5 }, { k: "crate", p: cr, r: [0, faceYaw(p, c), 0] }, { k: "pot", p: add(pt, 0, -0.15, 0), s: 0.9 }, ...grips("ccc3", c, hs)],
      people: [P("ccc3", p, "smile", 0, { hw: hs })], subjects: [["the crate", add(cr, 0, 0.3, 0), 0.25]] }; },
  // ...so another CCC crew built an adobe museum on: the museum's adobe walls going up course by course on the hilltop, one man
  // laying a brick on the wall, another bringing one
  museum: (s, f) => { const w = gL(MUS.x - 5, MUS.z + 6.5), m1 = gL(MUS.x - 5.6, MUS.z + 6.5), m2 = gL(MUS.x - 6.6, MUS.z + 4.9), c = mv(s, f, orb(cen(m1, m2), 236, 16, 6.4, 50, 1.0), orb(cen(m1, m2), 228, 15, 6.0, 50, 1.0)), a = axes(m2, c), br = add(m2, a.tx * 0.28, 0.95, a.tz * 0.28), lb = add(w, 0, 1.25 + 0.06, 0);
    const h1 = [add(lb, 0, 0.06, 0.18), add(lb, 0, 0.06, -0.18)], h2 = [add(br, a.rx * 0.2, 0, a.rz * 0.2), add(br, -a.rx * 0.2, 0, -a.rz * 0.2)];
    return { light: "day", museum: "build", dof: 0.15, focus: head(m1), cam: c, props: [{ k: "brick", p: lb, r: [0, Math.PI / 2, 0] }, { k: "brick", p: br, r: [0, faceYaw(m2, c), 0] }, ...grips("ccc1", c, h1), ...grips("ccc2", c, h2)],
      people: [P("ccc1", m1, "smile", 0, { hw: h1 }), P("ccc2", m2, "smile", 0, { hw: h2 })], subjects: [["the wall", add(w, 0, 1.0, 0), 0.4]] }; },
  // ...a hill in Overton.: the finished museum on its hilltop from below, the slope in front
  hill: (s, f) => { const t = gL(MUS.x, MUS.z), c = mv(s, f, orb(t, 262, 9, 52, 46, 2), orb(t, 256, 10, 49, 46, 2));
    return { light: "day", museum: "done", dof: 0, focus: t, shadowR: 120, cam: c, fore: foreAt(c, lakeY(c.pos[0], c.pos[2]) - 0.5, MOUND), subjects: [["the museum", add(t, -5, 3, 0), 3]] }; },
  // Beside it, they rebuilt a pueblo and a pit house: close on the two, a CCC man at the pit house ladder, the camera arcing
  rebuilt: (s, f) => { const u = u01(s, f), t = L3(gL(RE_PUEBLO.cx, RE_PUEBLO.cz), gL(PIT[0], PIT[1]), 0.5), pm = L3(gL(PIT[0], PIT[1]), gL(RE_PUEBLO.cx, RE_PUEBLO.cz), 0.42), c = { ...full(orb(L3(t, gL(RE_PUEBLO.cx, RE_PUEBLO.cz), 0.3), 95 - 4 * smooth(u), 17, 41, 50, 1.5)) };
    return { light: "day", museum: "done", dof: 0, focus: t, shadowR: 80, cam: c, fore: foreAt(c, lakeY(c.pos[0], c.pos[2]) - 0.5, MOUND), subjects: [["the pueblo", gL(RE_PUEBLO.cx, RE_PUEBLO.cz), 2], ["the pit house", add(gL(PIT[0], PIT[1]), 0, 1.4, 0), 2]] }; },
  // It was first called the Boulder Dam Park Museum: a CCC man with his hand on the sign in the yard, the museum's door behind
  sign: (s, f) => { const sp = gL(SIGN[0], SIGN[1]), man = gL(SIGN[0] - 0.5, SIGN[1] - 1.7), t = add(sp, 0, 1.3, 0), c = mv(s, f, { pos: add(sp, -6.2, 1.1, -3.2), look: add(sp, 0, 1.15, -0.4), fov: 48, roll: 0 }, { pos: add(sp, -5.8, 1.05, -2.0), look: add(sp, 0, 1.15, -0.4), fov: 48, roll: 0 });
    const hs = [add(sp, -0.08, 1.05, -1.22)];
    return { light: "day", museum: "done", dof: 0.1, focus: t, cam: c, props: grips("ccc3", c, hs), people: [P("ccc3", man, "smile", 0, { hw: hs })], subjects: [["the sign", add(t, -0.1, 0, 0), 0.6], ["the man", head(man), 0.25]] }; },
  // Parts of the Lost City went under the lake.: the lake over the terrace, the broken walls' tops just showing, the shore near
  under: (s, f) => { const t = room(1, 5), c = mv(s, f, orb(t, 80, 16, 26, 50, 0), orb(t, 72, 15, 24, 50, 0));
    return { light: "day", level: -26.75, water: "lake", rip: 1.4, mir: 0.6, dof: 0, focus: t, shadowR: 120, cam: c, subjects: [["the drowned walls", add(t, 0, 0.3, 0), 1.5]] }; },
  // And the brother who first reported the ruins,: young Fay in 1924 at a wall, his hand on its top stones
  fayYoung: (s, f) => { const fp = room(2, 1, -0.4, 0), c = mv(s, f, orb(fp, 196, 14, 4.2, 46, 1.1), orb(fp, 186, 13, 3.9, 46, 1.1)), wt = room(2, 1, -1.3, 0);
    return { light: "day", dof: 0.3, focus: head(fp), cam: c, people: [P("fay", fp, "smile", 0, { side: { phase: 0, mirror: true, stand: true, point: add(wt, 0, 0.5, 0) } })], subjects: [["fay", head(fp), 0.25]] }; },
  // ...Fay Perkins, ended up as the museum's curator.: Fay older, in his suit, at the museum's door with a painted pot
  fay: (s, f) => { const p = MDOOR, c = mv(s, f, orb(p, 232, 10, 7.0, 46, 1.05), orb(p, 224, 10, 6.7, 46, 1.05)), pt = holdPot("fayOld", p, c, 1.05);
    return { light: "day", museum: "done", dof: 0.2, focus: head(p), cam: c, props: pt.props, people: [P("fayOld", p, "smile", 0, { hw: pt.hands })], subjects: [["the curator", head(p), 0.25]] }; },
  // Would you have kept digging with the water coming in?: a CCC man digging ankle-deep in a west room, the water round him
  q: (s, f) => { const p = room(0, 5, 0.3, 0), c = mv(s, f, orb(p, 300, 18, 5.4, 48, 0.9), orb(p, 292, 17, 5.1, 48, 0.9)), d = dig(p, c, -1, 0.32 + 0.04 * Math.sin(f * 0.35));
    return { light: "day", level: SEEP1 + 0.05, water: "flood", rip: 2.4, dof: 0.3, focus: head(p), cam: c, props: d.props, people: [P("ccc1", p, "set", 0, { hw: d.hands, wade: true })], subjects: [["the digger", head(p), 0.25]] }; },
  // the end card's own picture: the museum's yard, Fay the curator standing right of centre with a friendly face, the open yard
  // left of him (floor under the mascot's walk), sky above for the card
  end: (s, f) => { const p = gL(MUS_DOOR[0] - 7.5, MUS_DOOR[1] + 2.0), c0 = orb(p, 248, 32, 6.0, 50, 1.6), a = axes(p, c0), hold: Shot = { ...c0, look: add(c0.look, -a.rx * 0.55, 0, -a.rz * 0.55) }, c = move({ ...hold, pos: add(hold.pos, 0, 0.2, 0.5) }, hold, f, s.a, s.a + 24);
    return { light: "day", museum: "done", dof: 0.15, focus: head(p), cam: c, people: [P("fayOld", p, "smile")], subjects: [["the curator", head(p), 0.25]] }; },
};

/** a shot's framing nudged across the screen (NDC: + moves the picture left / up) and widened (k > 1) */
const NUDGE: Record<string, [number, number, number]> = { account: [0.14, 0, 1.05], rebuilt: [0.2, 0, 1.0], sign: [-0.12, 0, 1.0] };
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
/** a sideways blur on the cuts that whip */
const WHIP = new Set(["y1924", "built", "dam", "rise", "saved", "under"]);
export const whipAt = (s: ShotDef, f: number) => WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0;

// ---------------- name tags and stamps (Shorts: nothing important above y = 19.6 %) ----------------
export type Item = { /** a pill's pointer down at the person it names (centred under it) */ tail?: boolean; key: string; kind: "stamp" | "pill" | "call"; text: string; sub?: string; f0: number; f1: number; y: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const DARK = "#2a2230", RED = "#c8402e", BLUE = "#2a5a8a";
export const ITEMS = (): Item[] => ([
  { key: "1924", kind: "stamp", text: "1924", f0: W(1, "1924"), f1: B("y1924"), y: 21.5, rot: -3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "perkins", kind: "pill", text: "JOHN & FAY PERKINS", f0: W(1, "john"), f1: gs(Wc(1, "along")), y: 21, size: 74 },
  { key: "harr", kind: "pill", text: "MARK HARRINGTON", sub: "archaeologist", f0: W(2, "mark"), f1: B("gov"), y: 21, size: 74 },
  { key: "100", kind: "stamp", text: "100+ ROOMS", f0: W(2, "100"), f1: B("big"), y: 21.5, rot: 3, bg: RED, fg: "#ffffff", size: 130 },
  { key: "pgn", kind: "pill", text: "PUEBLO GRANDE DE NEVADA", f0: W(3, "pueblo"), f1: B("named"), y: 21, size: 64 },
  { key: "dam", kind: "pill", text: "HOOVER DAM", f0: W(5, "hoover"), f1: B("dam"), y: 21, size: 86 },
  { key: "feb", kind: "stamp", text: "FEB. 1, 1935", f0: W(6, "february"), f1: B("feb"), y: 21.5, rot: -3, bg: DARK, fg: "#ffffff", size: 120 },
  { key: "ccc", kind: "pill", text: "CIVILIAN CONSERVATION CORPS", f0: W(7, "civilian"), f1: B("corps"), y: 21, size: 60 },
  { key: "fay", kind: "pill", text: "FAY PERKINS", sub: "curator", f0: W(13, "fay"), f1: B("fay"), y: 21, size: 80 },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }))
  .map((i) => { const n = i.text.length, fit = i.kind === "stamp" ? Math.min(i.size ?? 160, 700 / (n * 0.75)) : i.kind === "pill" ? Math.min(i.size ?? 66, 840 / (n * 0.68)) : Math.min(i.size ?? 130, 960 / (n * 0.7));
    const halfPx = i.kind === "stamp" ? (fit + 80) / 2 + 24 : i.kind === "pill" ? (fit * 1.05 + (i.sub ? SUB * 1.1 : 0) + 60) / 2 : fit / 2;
    return { ...i, y: Math.max(i.y, 19.6 + (halfPx / 1920) * 100) }; });
/** a pill's red second line: big enough to read on a phone */
export const SUB = 58;
/** caption words that something on screen already says: the newspaper's headline says THE LOST CITY, and the museum's sign says
 *  BOULDER DAM PARK MUSEUM, so those caption groups are left out while each is up */
export const CAPTION_MUTE: [number, number][] = [
  // the names and numbers a pill or stamp on screen already says (Lost City review 1: PUEBLO GRANDE DE under the same pill)
  [W(1, "1924"), Wc(1, "two")], [Wc(1, "john"), Wc(1, "reported")], [Wc(2, "mark"), Wc(2, "and")], [Wc(2, "100"), A(3)],
  [Wc(3, "pueblo"), Wc(3, "the")], [Wc(3, "the", 2), B("paper")], [Wc(5, "hoover"), A(6)], [A(6), Wc(6, "the")],
  [Wc(7, "civilian"), Wc(7, "to")], [Wc(11, "the"), B("sign")], [Wc(13, "fay"), Wc(13, "ended")]];
void VOICE_END; void RIVER; void SET; void BLUE; void RE_PUEBLO; void gD;
