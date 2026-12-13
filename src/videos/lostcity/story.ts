// The Lost City Short: every shot's camera, cast and props, frame by frame (house moving camera: nothing is still).
// Cuts come from the narration (timeline.ts), so re-timing the voice re-times the shots. Sets are in place.ts / csets.ts.
// In the valley the river runs along +z at x ~ 50; the Lost City's terrace is on its +x side (x ~ 250). Cameras mostly stand
// east of what they show (+x) and look west, so the river valley and the far ranges are behind the people.
import { Expr } from "../bridge/toon";
import { V3, FPS, Lk, Dm, lakeY, damY, LC, MUS, RIDGE, RIVER, DAM_H, SET, BIG, SMALL, cellAt, MUS_DOOR, RE_PUEBLO, PIT, archZ, PropKind } from "./place";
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
  // the first 3 s are three pictures (inside the opening shot: beats)
  ["hook", 0],
  ["y1924", A(1)], ["perkins", Wc(1, "john")],
  ["harr", A(2)], ["rooms", Wc(2, "and")],
  ["named", A(3)], ["paper", Wc(3, "the")],
  ["ancient", A(4)], ["leave", Wc(4, "and")],
  ["dam", A(5)], ["towers", Wc(6, "the")], ["rise", Wc(6, "and")],
  ["ccc", A(7)], ["dig", Wc(7, "to")],
  ["record", A(8)], ["seep", Wc(8, "water")],
  ["saved", A(9)], ["hill", Wc(9, "on")],
  ["sign", A(11)],
  ["under", A(12)], ["fay", A(13)],
  ["q", A(14)],
  // the end card's shot starts a few frames before the subscribe card does (104 frames before the end)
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
export type Prop = { k: PropKind; p: V3; r?: V3; to?: V3; s?: number };
export type St3 = {
  light: "day" | "old" | "late" | "dam";
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number; key?: V3;
  people?: Person3[]; subjects?: [string, V3, number][];
  /** the valley's water: its level (default the river's), its colour family, ripples, glare, the bank mirror */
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
/** a camera-facing unit vector across the picture (screen right) and toward the camera, at a person */
const axes = (p: V3, c: Shot) => { const dx = c.pos[0] - p[0], dz = c.pos[2] - p[2], l = Math.hypot(dx, dz) || 1; const tx = dx / l, tz = dz / l; return { tx, tz, rx: tz, rz: -tx }; };
/** a paper (notebook, newspaper) held up at chest height facing the camera, its centre at y over the feet; hands on its sides */
const held = (p: V3, c: Shot, k: PropKind, y: number, half: number, out = 0.22): { prop: Prop; hands: V3[] } => { const a = axes(p, c), m = add(p, a.tx * out, y, a.tz * out);
  return { prop: { k, p: m, r: [-0.12, faceYaw(m, c), 0] }, hands: [add(m, a.rx * half, -0.02, a.rz * half), add(m, -a.rx * half, -0.02, -a.rz * half)] }; };
/** a shovel held two-handed in front of a standing man, its blade on the ground to his right (screen) and the handle across him */
const dig = (p: V3, c: Shot, side = 1, lift = 0): { props: Prop[]; hands: V3[] } => { const a = axes(p, c);
  const B = add(p, a.rx * 0.32 * side + a.tx * 0.3, 0.12 + lift, a.rz * 0.32 * side + a.tz * 0.3), T = add(p, -a.rx * 0.12 * side + a.tx * 0.18, 1.32 + lift, -a.rz * 0.12 * side + a.tz * 0.18);
  const at = (u: number): V3 => L3(B, T, u); return { props: [{ k: "shovel", p: B, to: T }], hands: [at(0.62), at(0.97)] }; };
/** a pot held in both hands at the waist, its rim up */
const holdPot = (p: V3, c: Shot, y = 0.82): { prop: Prop; hands: V3[] } => { const a = axes(p, c), m = add(p, a.tx * 0.24, y, a.tz * 0.24);
  return { prop: { k: "pot", p: add(m, 0, -0.15, 0), s: 1.1 }, hands: [add(m, a.rx * 0.2, 0, a.rz * 0.2), add(m, -a.rx * 0.2, 0, -a.rz * 0.2)] }; };

// ---------------- places ----------------
// the big house: the west rooms (i = 0..2) are the low side, where the water comes in first
const HOOK_W = () => gs(45), HOOK_C = () => gs(100);
/** the water creeping onto the terrace (seep): the edge reaches the big house's west wall at about -27.12 */
const SEEP0 = -27.24, SEEP1 = -27.02;
// the Perkins brothers, 1924: on the terrace's west edge among the house's low walls, the river below
const JOHN: V3 = room(1, 2, -0.3, -0.5), FAY: V3 = room(1, 2, 0.3, 0.8);
const HARR: V3 = room(2, 5);
const NB = TU("NB", [70, 14, 3.5, 44, 1.15]);
// the museum
const MDOOR: V3 = gL(MUS_DOOR[0] - 3.4, MUS_DOOR[1] - 0.6);

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // An ancient city in the Nevada desert was about to go underwater...: (A) in a room of the big house, a CCC man with a shovel,
  // the lake's edge creeping over the ground past the low walls behind him; (B) high over the valley, the lake filling it and
  // lapping at the terrace with the ruins on it; (C) ...a crew was racing the lake: the dig among the walls, a man running a
  // barrow, the archaeologist writing, the water just beyond
  hook: (s, f) => { const [i, b] = beat(s, f, [HOOK_W(), HOOK_C()]), u = u01(b, f);
    if (i === 0) { const p = room(1, 6, 0.2, 0), c0 = orb(p, 80, 30, 5.6, 50, 0.7), c1 = orb(p, 72, 28, 5.1, 50, 0.7), c = mv(b, f, c0, c1), d = dig(p, c, 1);
      return { light: "day", level: SEEP0 + 0.1, water: "flood", dof: 0.25, focus: head(p), camp: true, cam: c, props: d.props, people: [P("ccc1", p, "firm", 0, { hw: d.hands })], subjects: [["the digger", head(p), 0.3]] }; }
    if (i === 1) { const t = gL(LC.x - 10, LC.z + 4);
      return { light: "day", level: -28.6 + 0.4 * u, water: "flood", dof: 0, focus: t, shadowR: 200, cam: mv(b, f, orb(t, 115, 30, 120, 56, 0), orb(t, 108, 28, 112, 56, 0)), whole: ["big"], subjects: [["the ruins", add(t, 14, 1, 0), 6]] }; }
    const pa = room(2, 5, 0.2, 0), pb = room(1, 5, -0.1, 0.3), m = L3(pa, pb, 0.5), c = mv(b, f, orb(m, 24, 30, 9.6, 52, 0.7), orb(m, 16, 28, 9.0, 52, 0.7));
    const nb = held(pb, c, "notebook", 0.55, 0.17, 0.3);
    return { light: "day", level: SEEP0 + 0.12, water: "flood", dof: 0.2, focus: head(pa), camp: true, cam: c,
      props: [{ k: "barrow", p: add(pa, 0.9, 0, 0.0), r: [0, Math.PI * 0.95, 0] }, nb.prop],
      people: [P("ccc2", pa, "firm", 0, { side: { phase: f / 14, mirror: false, stride: 0.9, carry: add(pa, 0.35, 0.72, -0.25), carry2: add(pa, 0.35, 0.72, 0.25) } }), P("arch", pb, "firm", 0, { mode: "kneel", hw: nb.hands })],
      subjects: [["the archaeologist", add(pb, 0, 1.0, 0), 0.3]] }; },
  // In 1924, two brothers from Overton...: the two Perkins brothers on the terrace among low mounds of broken wall, the river
  // below; the camera arcs in
  y1924: (s, f) => { const m = L3(JOHN, FAY, 0.5), c = mv(s, f, orb(m, 92, 20, 7.6, 46, 0.9), orb(m, 78, 18, 6.6, 46, 0.9));
    return { light: "day", dof: 0.2, focus: head(m), cam: c, people: [P("john", JOHN, "smile"), P("fay", FAY, "smile", 0, { side: { phase: 0, mirror: true, stand: true, point: room(0, 3, -1, 0) } })], subjects: [["the brothers", head(m), 0.4]] }; },
  // John and Fay Perkins, reported ruins along the Muddy River: (A) close two-shot, the pill naming them; (B) high over them: the
  // brothers small at the terrace's edge, the broken walls round them, the river winding below
  perkins: (s, f) => { const [i, b] = beat(s, f, [gs(Wc(1, "along"))]), m = L3(JOHN, FAY, 0.5);
    if (i === 0) { const c = mv(b, f, orb(m, 70, 12, 4.8, 46, 1.1), orb(m, 62, 12, 4.4, 46, 1.1));
      return { light: "day", dof: 0.3, focus: head(m), cam: c, people: [P("john", JOHN, "smile"), P("fay", FAY, "smile")], subjects: [["john", head(JOHN), 0.25], ["fay", head(FAY), 0.25]] }; }
    const t = add(m, -40, -10, 0);
    return { light: "day", dof: 0, focus: m, shadowR: 120, cam: mv(b, f, orb(m, 96, 22, 13, 56, -0.5), orb(m, 90, 21, 12, 56, -0.5)), people: [P("john", JOHN, "smile"), P("fay", FAY, "smile", 0, { side: { phase: 0, mirror: true, stand: true, point: add(t, -20, 0, 0) } })],
      subjects: [["the brothers", head(m), 0.4], ["the river", gL(55, m[2]), 10]] }; },
  // The governor sent for archaeologist Mark Harrington: he walks in among the walls with his notebook, the brothers beside him
  harr: (s, f) => { const u = u01(s, f), hp = add(HARR, 0, 0, 0), c = mv(s, f, orb(hp, 64, 10, 5.2, 48, 1.2), orb(hp, 52, 9, 4.6, 48, 1.2)), nb = held(hp, c, "notebook", 0.92, 0.17);
    void u; return { light: "day", dof: 0.25, focus: head(hp), cam: c, props: [nb.prop], people: [P("harrington", hp, "smile", 0, { hw: nb.hands })], subjects: [["harrington", head(hp), 0.25]] }; },
  // ...houses of 20 rooms or more: (A) the camera cranes down over the smaller house, a man in one of its rooms for scale; (B)
  // ...one with over 100: high over the big house, its many rooms whole in the frame
  rooms: (s, f) => { const [i, b] = beat(s, f, [gs(Wc(2, "one"))]);
    if (i === 0) { const t = sroom(2, 1), hp = sroom(1, 2), c = mv(b, f, orb(t, 70, 52, 22, 52, 0), orb(t, 62, 42, 18, 52, 0));
      return { light: "day", dof: 0, focus: t, shadowR: 50, cam: c, whole: ["small"], people: [P("harrington", hp, "smile")], subjects: [["the house", t, 2]] }; }
    const t = gL(BIG.cx, BIG.cz);
    return { light: "day", dof: 0, focus: t, shadowR: 80, cam: mv(b, f, orb(t, 75, 58, 46, 54, 0), orb(t, 65, 60, 44, 54, 0)), whole: ["big"], people: [P("harrington", HARR, "smile")], subjects: [["the big house", t, 3]] }; },
  // He named it Pueblo Grande de Nevada: Harrington close, writing in his notebook among the walls
  named: (s, f) => { const hp = HARR, c = mv(s, f, orb(hp, NB[0], NB[1], NB[2], NB[3], NB[4]), orb(hp, NB[0] - 12, NB[1], NB[2] - 0.3, NB[3], NB[4])), nb = held(hp, c, "notebook", 0.92, 0.17);
    return { light: "day", dof: 0.35, focus: head(hp), cam: c, props: [nb.prop], people: [P("harrington", hp, "smile", 0, { hw: nb.hands })], subjects: [["harrington", head(hp), 0.25]] }; },
  // The newspapers called it the Lost City: Fay holds up the paper with the headline, the ruins behind him
  paper: (s, f) => { const fp = FAY, c = mv(s, f, orb(fp, 60, 8, 3.7, 46, 1.05), orb(fp, 52, 8, 3.4, 46, 1.05)), np = held(fp, c, "paper", 0.9, 0.24);
    return { light: "day", dof: 0.4, focus: np.prop.p, cam: c, props: [np.prop], people: [P("fay", fp, "smile", 0, { hw: np.hands })], subjects: [["the newspaper", np.prop.p, 0.2], ["fay", head(fp), 0.25]] }; },
  // Ancestral Puebloan people built it...: (A) the houses whole about AD 1100, plastered walls and roofs, a woman setting down a
  // painted pot, a man carrying one past; (B) ...at the far western edge of their world: high, the village small on its terrace,
  // the empty desert running off to the west
  ancient: (s, f) => { const [i, b] = beat(s, f, [gs(Wc(4, "at"))]);
    if (i === 0) { const pw = room(-1, 4, -0.6, 0), pm = room(-1, 4, 0.2, 1.6), c = mv(b, f, orb(pw, 262, 14, 8.4, 50, 1.2), orb(pw, 272, 13, 7.8, 50, 1.2)), pt = holdPot(pw, c, 0.3);
      return { light: "old", era: "whole", dof: 0.25, focus: head(pw), cam: c, props: [pt.prop, { k: "pot", p: add(pm, 0, 1.25, 0), s: 1.0 }],
        people: [P("pw", pw, "smile", 0, { mode: "kneel", hw: pt.hands }), P("pm", pm, "smile", 0, { side: { phase: f / 16, mirror: false, stride: 0.7, carry: add(pm, 0.05, 1.4, 0) } }), P("pk", room(-1, 4, -0.2, -1.3), "smile")],
        subjects: [["the woman", add(pw, 0, 1.0, 0), 0.3]] }; }
    const t = gL(BIG.cx - 6, BIG.cz);
    return { light: "old", era: "whole", dof: 0, focus: t, shadowR: 200, cam: mv(b, f, orb(t, 92, 18, 110, 58, 4), orb(t, 86, 19, 102, 58, 4)), whole: ["big"], subjects: [["the village", add(t, 6, 2, 0), 6]] }; },
  // ...and lived there until around 1150: sundown, a family walking away from the village with what they carry
  leave: (s, f) => { const u = u01(s, f), p0 = room(-2.5, 2, 0, -2), dz = 1.0 * u, pm = add(p0, 0, 0, dz), pw = add(p0, 0.3, 0, dz - 1.1), pk = add(p0, 0.1, 0, dz - 2.0);
    const g = (p: V3): V3 => gL(p[0], p[2]); const c = mv(s, f, orb(g(pw), 95, 6, 8, 50, 1.0), orb(g(pw), 90, 6, 7.6, 50, 1.0));
    return { light: "late", era: "whole", dof: 0.2, focus: head(g(pw)), cam: c, props: [{ k: "pot", p: add(g(pm), 0.05, 1.33, 0) }],
      people: [P("pm", g(pm), "weary", 0, { side: { phase: f / 16, mirror: true, stride: 0.7, carry: add(g(pm), 0.05, 1.45, 0) } }), P("pw", g(pw), "weary", 0, { side: { phase: f / 16 + 0.5, mirror: true, stride: 0.7 } }), P("pk", g(pk), "weary", 0, { side: { phase: f / 14, mirror: true, stride: 0.6 } })],
      subjects: [["the family", head(g(pw)), 0.4]] }; },
  // Then came Hoover Dam. ...February 1, 1935: the arch across Black Canyon from downstream, low on the river, the powerhouse at
  // its foot; the camera rises slowly
  dam: (s, f) => { const t = Dm(0, DAM_H * 0.45, archZ(0)), c = mv(s, f, { pos: Dm(10, 14, 230), look: t, fov: 56, roll: 0.02 }, { pos: Dm(6, 26, 205), look: t, fov: 56, roll: -0.01 });
    return { light: "dam", damUp: DAM_H - 22, dof: 0, focus: t, shadowR: 300, cam: c, subjects: [["the dam", Dm(0, DAM_H - 6, archZ(0)), 6]] }; },
  // ...the dam began holding back the Colorado: upstream, the intake towers standing in the lake as it climbs them
  towers: (s, f) => { const u = u01(s, f), t = Dm(0, DAM_H * 0.6, -50);
    return { light: "dam", damUp: DAM_H - 40 + 8 * u, dof: 0, focus: t, shadowR: 300, cam: mv(s, f, { pos: Dm(-30, DAM_H + 46, -330), look: t, fov: 52, roll: 0.02 }, { pos: Dm(-24, DAM_H + 40, -300), look: t, fov: 52, roll: -0.01 }), subjects: [["the towers", Dm(26, DAM_H, -40), 6]] }; },
  // ...and the water started to rise: the river in the valley swelling out over its banks toward the terrace
  rise: (s, f) => { const u = u01(s, f), t = gL(190, LC.z + 10);
    return { light: "day", level: -60 + 14 * smooth(u), water: "flood", dof: 0, focus: t, shadowR: 300, camp: true, cam: mv(s, f, orb(t, 105, 24, 170, 56, 0), orb(t, 98, 23, 160, 56, 0)), subjects: [["the ruins", gL(BIG.cx, BIG.cz), 8]] }; },
  // The Park Service had already sent young men of the CCC to dig...: (A) three of them in the big house's rooms with shovels,
  // the tents behind; (B) the camera crosses to the other side of the room: one digging close, the pill naming the Corps
  ccc: (s, f) => { const [i, b] = beat(s, f, [gs(Wc(7, "young"))]);
    if (i === 0) { const p1 = room(3, 6, 0, -0.3), p2 = room(4, 6, 0.3, 0.6), p3 = room(3, 7, -0.3, 0.6), c = mv(b, f, orb(p2, 105, 32, 8.8, 50, 0.95), orb(p2, 97, 30, 8.2, 50, 0.95));
      const d1 = dig(p1, c, 1), d2 = dig(p2, c, -1), d3 = dig(p3, c, 1);
      return { light: "day", level: -50, dof: 0.1, focus: head(p2), camp: true, cam: c, props: [...d1.props, ...d2.props, ...d3.props],
        people: [P("ccc1", p1, "smile", 0, { hw: d1.hands }), P("ccc3", p2, "firm", 0, { hw: d2.hands }), P("ccc4", p3, "smile", 0, { hw: d3.hands })], subjects: [["the crew", head(p2), 0.4]] }; }
    const p = room(5, 6, 0, 0), c = mv(b, f, orb(p, 230, 26, 4.8, 48, 0.8), orb(p, 238, 24, 4.4, 48, 0.8)), d = dig(p, c, 1, 0.05 * Math.sin(f * 0.3));
    return { light: "day", level: -50, dof: 0.3, focus: head(p), camp: true, cam: c, props: d.props, people: [P("ccc4", p, "firm", 0, { hw: d.hands })], subjects: [["the digger", head(p), 0.25]] }; },
  // ...as much as they could: the sifting screen with soil on it, a man shovelling onto it, the barrow beside
  dig: (s, f) => { const p = room(6, 4, 0.3, 0.3), c = mv(s, f, orb(p, 40, 28, 5.2, 52, 0.6), orb(p, 30, 26, 4.8, 52, 0.6)), d = dig(p, c, -1, 0.06 * Math.sin(f * 0.35)), a = axes(p, c);
    return { light: "day", level: -48, dof: 0.25, focus: head(p), camp: true, cam: c, props: [...d.props, { k: "sifter", p: add(p, a.rx * 0.85 - a.tx * 0.5, 0, a.rz * 0.85 - a.tz * 0.5), r: [0, faceYaw(p, c) + Math.PI / 2, 0] }, { k: "barrow", p: add(p, -a.rx * 1.3 + a.tx * 0.2, 0, -a.rz * 1.3 + a.tz * 0.2), r: [0, faceYaw(p, c) - 0.4, 0] }],
      people: [P("ccc2", p, "firm", 0, { hw: d.hands })], subjects: [["the digger", head(p), 0.25]] }; },
  // By the Park Service's account, its archaeologists kept recording...: the archaeologist kneeling in a west room, writing in his
  // notebook, the lake's edge beyond the wall behind him
  record: (s, f) => { const p = room(0, 6, 0.2, 0), c = mv(s, f, orb(p, 80, 30, 4.0, 48, 0.6), orb(p, 66, 28, 3.7, 48, 0.6)), nb = held(p, c, "notebook", 0.52, 0.17, 0.34);
    return { light: "day", level: SEEP0, water: "flood", dof: 0.3, focus: add(p, 0, 0.9, 0), cam: c, props: [nb.prop], people: [P("arch", p, "firm", 0, { mode: "kneel", hw: nb.hands })], subjects: [["the archaeologist", add(p, 0, 1.0, 0), 0.25]] }; },
  // ...as water began to seep into the site: low across the west room, the water's edge sliding in under the broken wall toward
  // him as he writes on
  seep: (s, f) => { const u = u01(s, f), p = room(0, 6, 0.2, 0), c = mv(s, f, orb(p, 150, 22, 4.0, 50, 0.5), orb(p, 158, 20, 3.8, 50, 0.5)), nb = held(p, c, "notebook", 0.52, 0.17, 0.34);
    return { light: "day", level: SEEP0 + (SEEP1 - SEEP0) * smooth(u), water: "flood", dof: 0.3, focus: add(p, 0, 0.9, 0), cam: c, props: [nb.prop], people: [P("arch", p, "nervous", 0, { mode: "kneel", hw: nb.hands })], subjects: [["the archaeologist", add(p, 0, 1.0, 0), 0.25]] }; },
  // What they saved needed a home: (A) a CCC man carries a crate of pots out of the rooms; (B) so another CCC crew built an adobe
  // museum: on the hilltop in Overton, men laying adobe bricks on its walls
  saved: (s, f) => { const [i, b] = beat(s, f, [gs(Wc(9, "so"))]), u = u01(b, f);
    if (i === 0) { const p = room(4, 3, 0, -0.6 + 1.0 * u), c = mv(b, f, orb(p, 85, 24, 5.0, 48, 0.8), orb(p, 78, 22, 4.6, 48, 0.8)), a = axes(p, c), cr = add(p, a.tx * 0.3, 0.72, a.tz * 0.3);
      return { light: "day", level: -46, dof: 0.25, focus: head(p), camp: true, cam: c, props: [{ k: "crate", p: cr, r: [0, faceYaw(p, c), 0] }], people: [P("ccc3", p, "smile", 0, { hw: [add(cr, a.rx * 0.32, 0.2, a.rz * 0.32), add(cr, -a.rx * 0.32, 0.2, -a.rz * 0.32)] })], subjects: [["the crate", add(cr, 0, 0.2, 0), 0.25]] }; }
    const w = gL(MUS.x - 1.5, MUS.z + 13.0), m1 = gL(MUS.x - 1.5, MUS.z + 14.0), m2 = gL(MUS.x + 0.2, MUS.z + 14.4), c = mv(b, f, orb(L3(m1, m2, 0.5), 18, 16, 6.6, 50, 1.0), orb(L3(m1, m2, 0.5), 8, 15, 6.0, 50, 1.0)), a = axes(m2, c), br = add(m2, a.tx * 0.28, 0.82, a.tz * 0.28);
    return { light: "day", museum: "build", dof: 0.2, focus: head(m1), cam: c, props: [{ k: "brick", p: add(w, 0, 1.42, 0.25), r: [0, 0, 0] }, { k: "brick", p: br, r: [0, faceYaw(m2, c), 0] }],
      people: [P("ccc1", m1, "smile", 0, { side: { phase: 0, mirror: true, stand: true, carry: add(w, 0, 1.5, 0.25) } }), P("ccc2", m2, "smile", 0, { hw: [add(br, a.rx * 0.2, 0, a.rz * 0.2), add(br, -a.rx * 0.2, 0, -a.rz * 0.2)] })],
      subjects: [["the wall", add(w, 0, 1.2, 0.3), 0.4]] }; },
  // ...on a hill in Overton. Beside it, they rebuilt a pueblo and a pit house: the finished museum on its hilltop, the camera
  // swinging round its front to the rebuilt pueblo and the pit house beside it
  hill: (s, f) => { const u = u01(s, f), k = smooth(u), t = L3(gL(MUS.x - 4, MUS.z), gL(MUS.x + 2, MUS.z - 29), k), az = 285 - 45 * k, dd = 56 - 8 * k;
    return { light: "day", museum: "done", dof: 0, focus: t, shadowR: 90, cam: { ...full(orb(t, az, 10, dd, 54, 4)) }, subjects: [["the museum", add(t, 0, 3, 0), 3], ...(u > 0.5 ? [["the pit house", gL(PIT[0], PIT[1]), 2] as [string, V3, number]] : [])] }; },
  // It was first called the Boulder Dam Park Museum: the sign over the porch, a CCC man in the doorway under it
  sign: (s, f) => { const sp = gL(MUS_DOOR[0] - 2.2, MUS.z), t = add(sp, 0, 3.6, 0), man = gL(MUS_DOOR[0] - 3.4, MUS.z + 1.1);
    return { light: "day", museum: "done", dof: 0.15, focus: t, cam: mv(s, f, { pos: add(sp, -11, 1.6, -1.2), look: add(t, 0, -0.8, 0), fov: 46, roll: 0.02 }, { pos: add(sp, -9.6, 1.4, 0.6), look: add(t, 0, -0.8, 0), fov: 46, roll: -0.02 }),
      people: [P("ccc3", man, "smile")], subjects: [["the sign", t, 0.6], ["the man", head(man), 0.25]] }; },
  // Parts of the Lost City went under the lake: the lake over the terrace today... the small house on the ridge still dry at its
  // shore, the water where the big house stood
  under: (s, f) => { const t = gL(RIDGE.x, RIDGE.z), c = mv(s, f, orb(t, 70, 14, 24, 54, 1), orb(t, 62, 13, 22, 54, 1));
    return { light: "day", level: -9, water: "lake", dof: 0, focus: t, shadowR: 80, cam: c, whole: ["ridge"], subjects: [["the ridge house", add(t, 0, 0.6, 0), 1.5]] }; },
  // And the brother who first reported the ruins...: (A) Fay in 1924 among the walls; (B) Fay Perkins, the museum's curator:
  // years later at the museum's door, a painted pot in his hands
  fay: (s, f) => { const [i, b] = beat(s, f, [gs(Wc(13, "fay"))]);
    if (i === 0) { const c = mv(b, f, orb(FAY, 110, 8, 4.4, 46, 1.1), orb(FAY, 100, 8, 4.0, 46, 1.1));
      return { light: "day", dof: 0.3, focus: head(FAY), cam: c, people: [P("fay", FAY, "smile", 0, { side: { phase: 0, mirror: false, stand: true, point: room(0, 1, -2, 0) } })], subjects: [["fay", head(FAY), 0.25]] }; }
    const p = MDOOR, c = mv(b, f, orb(p, 270, 6, 3.4, 46, 1.1), orb(p, 262, 6, 3.1, 46, 1.1)), pt = holdPot(p, c);
    return { light: "day", museum: "done", dof: 0.35, focus: head(p), cam: c, props: [pt.prop], people: [P("fayOld", p, "smile", 0, { hw: pt.hands })], subjects: [["the curator", head(p), 0.25]] }; },
  // Would you have kept digging with the water coming in?: the CCC man ankle-deep in a west room, shovel in hand, the lake behind
  q: (s, f) => { const p = room(0, 5, 0.3, 0), c = mv(s, f, orb(p, 60, 16, 4.0, 48, 0.95), orb(p, 54, 15, 3.7, 48, 0.95)), d = dig(p, c, 1);
    return { light: "day", level: SEEP1 + 0.05, water: "flood", dof: 0.3, focus: head(p), cam: c, props: d.props, people: [P("ccc1", p, "firm", 0, { hw: d.hands, wade: true })], subjects: [["the digger", head(p), 0.25]] }; },
  // the end card: the same man at the wall, right of centre, open sky left of him for the mascot and the card
  end: (s, f) => { const p = room(0, 5, 0.3, 0), c0 = orb(p, 60, 14, 4.8, 50, 1.0), a = axes(p, c0), hold: Shot = { ...c0, look: add(c0.look, -a.rx * 0.3, 0.15, -a.rz * 0.3) }, c = move({ ...hold, pos: add(hold.pos, 0.4, 0.05, 0.3) }, hold, f, s.a, s.a + 24), d = dig(p, c, 1);
    return { light: "day", level: SEEP1 + 0.05, water: "flood", dof: 0.3, focus: head(p), cam: c, props: d.props, people: [P("ccc1", p, "smile", 0, { hw: d.hands, wade: true })], subjects: [["the digger", head(p), 0.25]] }; },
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
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, loop = s.g === "hook" ? clamp01(f / 20) : s.g === "end" ? clamp01((TOTAL - 3 - f) / 20) : 1, sw = SHAKE.sway * 0.0032 * Math.min(d, 60) * loop;
  return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
/** a sideways blur on the cuts that whip */
const WHIP = new Set(["y1924", "ancient", "dam", "rise", "saved", "under"]);
export const whipAt = (s: ShotDef, f: number) => WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0;

// ---------------- name tags and stamps (Shorts: nothing important above y = 19.6 %) ----------------
export type Item = { /** a pill's pointer down at the person it names (centred under it) */ tail?: boolean; key: string; kind: "stamp" | "pill" | "call"; text: string; sub?: string; f0: number; f1: number; y: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const DARK = "#2a2230", RED = "#c8402e", BLUE = "#2a5a8a";
export const ITEMS = (): Item[] => ([
  { key: "1924", kind: "stamp", text: "1924", f0: W(1, "1924"), f1: B("y1924"), y: 21.5, rot: -3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "perkins", kind: "pill", text: "JOHN & FAY PERKINS", f0: W(1, "john"), f1: gs(Wc(1, "along")), y: 21, size: 74 },
  { key: "harr", kind: "pill", text: "MARK HARRINGTON", sub: "archaeologist", f0: W(2, "mark"), f1: B("harr"), y: 21, size: 74 },
  { key: "100", kind: "stamp", text: "100+ ROOMS", f0: W(2, "100"), f1: B("rooms"), y: 21.5, rot: 3, bg: RED, fg: "#ffffff", size: 130 },
  { key: "pgn", kind: "pill", text: "PUEBLO GRANDE DE NEVADA", f0: W(3, "pueblo"), f1: B("named"), y: 21, size: 64 },
  { key: "dam", kind: "pill", text: "HOOVER DAM", f0: W(5, "hoover"), f1: W(6, "february"), y: 21, size: 86 },
  { key: "feb", kind: "stamp", text: "FEB. 1, 1935", f0: W(6, "february"), f1: B("dam"), y: 21.5, rot: -3, bg: DARK, fg: "#ffffff", size: 120 },
  { key: "ccc", kind: "pill", text: "CIVILIAN CONSERVATION CORPS", f0: W(7, "civilian"), f1: B("ccc"), y: 21, size: 60 },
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
export const CAPTION_MUTE: [number, number][] = [[Wc(3, "the", 2), B("paper")], [Wc(11, "the"), B("sign")]];
void VOICE_END; void RIVER; void SET; void BLUE; void RE_PUEBLO; void gD;
