// The grocery video's shot kit (16:9): the house camera moves and the shots a set can show. A story lists its cuts and a spec per
// cut; makeStory() poses them frame by frame. Cameras look toward +z, so world +x is screen LEFT; people stand at z 17.
import type { IsSt, Person3, Prop } from "./world";
import type { V3, Place } from "./sets";
import type { Expr } from "../bridge/toon";
import type { Board } from "./paint";
import { AI, AIS } from "./looks";
import { SHAKE, kickWave } from "../shared/shake";
export type { V3, Person3, Expr, Board, Place, Prop };
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type St3 = IsSt & { light: "day" | "dusk" | "storm" | "night"; cam: Cam };
export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
export type Spec = (s: ShotDef, f: number) => St3;
export type Item = { key: string; kind: "stamp" | "pill" | "call" | "chips" | "tag"; text: string; sub?: string; f0: number; f1: number; y: number; x?: number; rot?: number; bg?: string; fg?: string; size?: number };
export type Story = { SHOTS: ShotDef[]; shotAt: (f: number) => ShotDef; specAt: (s: ShotDef, f: number) => St3; whipAt: (s: ShotDef, f: number) => number; has: (s: ShotDef) => boolean };

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const expo = (u: number) => { const x = clamp01(u); return x >= 1 ? 1 : 1 - Math.pow(2, -9 * x); };
export const L3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export const add = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z];
type Shot = Partial<Cam> & { pos: V3; look: V3 };
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const mix = (a: Cam, b: Cam, k: number): Cam => ({ pos: L3(a.pos, b.pos, k), look: L3(a.look, b.look, k), fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k });
const move = (a: Shot, b: Shot, f: number, f0: number, f1: number, ease: (u: number) => number = expo, creep = 0.0012): Cam => {
  const c = mix(full(a), full(b), ease((f - f0) / Math.max(1, f1 - f0))), k = 1 - Math.exp(-creep * Math.max(0, f - f1)); return { ...c, pos: L3(c.pos, c.look, k) }; };
const snap = (pos: V3, look: V3, f: number, f0: number, rest: Partial<Cam> = {}, back = 1.35, n = 6): Cam => { const far = L3(look, pos, back), fov = rest.fov ?? 40; return move({ pos: far, look, ...rest, fov: fov * 1.12 }, { pos, look, ...rest, fov }, f, f0, f0 + n, expo, 0.0012); };
export const kick = (c: Cam, f: number, f0: number, k = 0.8): Cam => { if (f0 < 0 || f < f0 || f >= f0 + 7) return c; const s = kickWave(f - f0, k), d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), a = 0.012 * Math.max(1.2, Math.min(40, d)); return { ...c, pos: [c.pos[0], c.pos[1] + a * s, c.pos[2] + 0.6 * a * s], roll: c.roll + 0.014 * s }; };
export const mv = (s: ShotDef, f: number, a: Shot, b: Shot) => move(a, b, f, s.a, s.b, smooth, 0);
const G = 0.05;
export const P = (who: string, x: number, z: number, expr: Expr, look = 0, extra: Partial<Person3> = {}): Person3 => ({ who, p: [x, G, z], expr, look, heading: Math.PI, ...extra });
const hd = (x: number, z: number): V3 => [x, 1.5, z];
export type X = Partial<St3>;
export const LIT: Record<Place, "day" | "dusk" | "storm" | "night"> = { kitchen: "day", aisle: "day", produce: "day", front: "day", town: "day", vote: "day", office: "day" };
/** a set, wide: the whole world of a movie, nobody in it (or one AI small at the side) */
export const WIDE = (place: Place, s: ShotDef, f: number, dir = 1, x: X = {}): St3 => ({ light: LIT[place], place, dof: 0, shadowR: 60, focus: [0, 2, 22],
  cam: mv(s, f, { pos: [5 * dir, 3.4, 3.6], look: [0.6 * dir, 4.0, 26], fov: 46 }, { pos: [2.2 * dir, 3.0, 5.6], look: [0, 3.8, 26], fov: 46 }), ...x });
/** low and slow across a set, looking up at it */
export const LOW = (place: Place, s: ShotDef, f: number, dir = 1, x: X = {}): St3 => ({ light: LIT[place], place, dof: 0, shadowR: 60, focus: [0, 2, 22],
  cam: mv(s, f, { pos: [-6 * dir, 1.3, 9.5], look: [2 * dir, 4.6, 27], fov: 48 }, { pos: [-2.5 * dir, 1.5, 9.5], look: [2.6 * dir, 4.4, 27], fov: 48 }), ...x });
/** one thing in a set, close: `at` = the thing, `d` = how far away the camera ends */
export const ITEM = (place: Place, at: V3, d: number, s: ShotDef, f: number, dir = 1, x: X = {}): St3 => ({ light: LIT[place], place, dof: 0.3, shadowR: 34, focus: at,
  cam: mv(s, f, { pos: [at[0] * 0.8 + 1.4 * dir, Math.max(1, at[1] + 0.3), at[2] - d * 1.18], look: at, fov: 40 }, { pos: [at[0] * 0.8 + 0.4 * dir, Math.max(1, at[1] + 0.15), at[2] - d], look: at, fov: 40 }), ...x });
/** an AI (left) beside the notice board (right), in a movie's world */
export const LEAD = (place: Place, a: string, s: ShotDef, f: number, b: Board, expr: Expr = "set", kAt = -1, dir = 1, x: X = {}): St3 => ({ light: LIT[place], place, dof: 0.15, shadowR: 34, focus: [0, 1.8, 18],
  board: { b, x: -1.75, z: 18.6 }, people: [P(a, 2.85, 14.9, expr, 1)], subjects: [["the board", [-1.75, 3.0, 18.5], 0.4], [a, hd(2.85, 14.9), 0.3]],
  cam: kick(mv(s, f, { pos: [0.5 * dir, 2.2, 7.4], look: [0.1, 2.28, 18], fov: 38 }, { pos: [-0.3 * dir, 2.15, 7.9], look: [0.1, 2.28, 18], fov: 38 }), f, kAt), ...x });
/** the board alone in a set */
export const BOARDS = (place: Place, s: ShotDef, f: number, b: Board, kAt = -1, dir = 1, x: X = {}): St3 => ({ light: LIT[place], place, dof: 0.1, shadowR: 34, focus: [0, 2.4, 18.4],
  board: { b, x: 0, z: 18.6 }, subjects: [["the board", [0, 3.0, 18.5], 0.4]],
  cam: kick(mv(s, f, { pos: [0.7 * dir, 2.1, 8.5], look: [0, 2.25, 18.4], fov: 36 }, { pos: [-0.4 * dir, 2.1, 9.1], look: [0, 2.25, 18.4], fov: 36 }), f, kAt), ...x });
/** one AI close up in a set */
export const CLOSE = (place: Place, a: string, s: ShotDef, f: number, expr: Expr, kAt = -1, dir = 1, x: X = {}): St3 => { const px = 0.9 * dir; return { light: LIT[place], place, dof: 0.45, closeup: true, nosign: true, shadowR: 30, focus: [px, 1.5, 17],
  people: [P(a, px, 17, expr)], subjects: [[a, hd(px, 17), 0.3]], cam: kick(snap([0.2 * dir, 1.55, 12.3], [0.15 * dir, 1.08, 17], f, s.a, { fov: 30, roll: 0.012 * dir }), f, kAt), ...x }; };
/** one AI standing in a set, head to foot, the world round it */
export const STAND = (place: Place, a: string, s: ShotDef, f: number, expr: Expr, dir = 1, x: X = {}): St3 => ({ light: LIT[place], place, dof: 0.1, shadowR: 40, focus: [1.6 * dir, 1.5, 17.5],
  people: [P(a, 1.7 * dir, 17.5, expr, -dir)], subjects: [[a, hd(1.7 * dir, 17.5), 0.3]], cam: mv(s, f, { pos: [-1.1 * dir, 1.8, 10.2], look: [0, 1.62, 18], fov: 39 }, { pos: [-0.3 * dir, 1.75, 10.8], look: [0, 1.62, 18], fov: 39 }), ...x });
/** two AIs side by side */
export const TWO = (place: Place, a: string, b: string, s: ShotDef, f: number, ea: Expr, eb: Expr, kAt = -1, dir = 1, x: X = {}): St3 => ({ light: LIT[place], place, dof: 0.3, nosign: true, shadowR: 30, focus: [0, 1.5, 17],
  people: [P(a, 1.15, 17, ea, 1), P(b, -1.15, 17, eb, -1)], subjects: [[a, hd(1.15, 17), 0.3], [b, hd(-1.15, 17), 0.3]],
  cam: kick(mv(s, f, { pos: [0.7 * dir, 1.75, 10.3], look: [0, 1.12, 17], fov: 31 }, { pos: [-0.3 * dir, 1.7, 10.9], look: [0, 1.12, 17], fov: 31 }), f, kAt), ...x });
/** all four in a row */
export const FOUR = (place: Place, s: ShotDef, f: number, ex: Partial<Record<AI, Expr>> = {}, kAt = -1, dir = 1, x: X = {}): St3 => ({ light: LIT[place], place, dof: 0.2, shadowR: 34, focus: [0, 1.5, 16.5],
  people: AIS.map((q, i) => P(q, 2.4 - i * 1.6, 16.5, ex[q] ?? "resolve")), cam: kick(mv(s, f, { pos: [0.9 * dir, 2.0, 8.4], look: [0, 1.5, 16.5], fov: 37 }, { pos: [-0.4 * dir, 1.95, 8.9], look: [0, 1.5, 16.5], fov: 37 }), f, kAt), ...x });

/** the camera travels between neighbouring shots of one area; a change of area or a far move is a straight cut */
export const makeStory = (cuts: [string, number][], total: number, specs: Record<string, Spec>, hard: string[] = []): Story => {
  const SHOTS: ShotDef[] = cuts.map(([g, a], i) => ({ id: i + 1, g, a, b: i === cuts.length - 1 ? total : cuts[i + 1][1], k: "3d" as const }));
  for (const s of SHOTS) { if (!specs[s.g]) throw new Error("no spec for shot " + s.g); if (s.b <= s.a) throw new Error(`shot ${s.g} is empty (${s.a} to ${s.b})`); }
  const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
  const swayed = (s: ShotDef, f: number): St3 => { const st = specs[s.g](s, f), c = st.cam, d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, sw = SHAKE.sway * 0.0026 * Math.min(d, 40);
    return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2]] } }; };
  const HARD = new Set([cuts[0][0], ...hard]);
  // the board and the people jump with the cut, so only a map shot into the same map travels; everything else cuts
  const specAt = (s: ShotDef, f: number): St3 => swayed(s, f);
  void HARD; return { SHOTS, shotAt, specAt, whipAt: () => 0, has: (s) => !!specs[s.g] };
};
export const cuesFor = (SEG_TIMES: [number, number][], FPS: number, wordAt: (seg: number, w: string) => number, words: () => { w: string; s: number; seg: number }[]) => {
  const norm = (s: string) => s.toLowerCase().replace(/[^\w]/g, "");
  const A = (seg: number) => (seg === 0 ? 0 : Math.round(SEG_TIMES[seg][0] * FPS) - 2), W = (seg: number, w: string) => wordAt(seg, w);
  const Wn = (seg: number, w: string, n: number) => { const ws = words().filter((x) => x.seg === seg && norm(x.w) === norm(w)), hit = ws[n - 1]; if (!hit) throw new Error(`segment ${seg} has no "${w}" number ${n}`); return Math.round(hit.s * FPS); };
  return { A, W, Wn };
};
/** ordinary people (or police) in a set: one or two of them, waist up */
export const FOLK = (place: Place, who: string[], ex: Expr[], s: ShotDef, f: number, dir = 1, x: X = {}): St3 => { const n = who.length, px = (i: number) => (n === 1 ? 0.8 * dir : 1.0 - 2.0 * i); return { light: LIT[place], place, dof: 0.2, nosign: true, shadowR: 32, focus: [0, 1.5, 17],
  people: who.map((q, i) => P(q, px(i), 17, ex[i] ?? ex[0], n === 1 ? -dir : i ? 1 : -1)), subjects: who.map((q, i) => [q, hd(px(i), 17), 0.3] as [string, V3, number]),
  cam: mv(s, f, { pos: [-0.9 * dir, 1.8, 10.2], look: [0, 1.35, 17.4], fov: 30 }, { pos: [0.2 * dir, 1.75, 10.9], look: [0, 1.35, 17.4], fov: 30 }), ...x }; };

// ---------------- food on the table, piles on the floor ----------------
const TOP = 0.95;
/** the dinner table with people behind it and things on it: [kind, x, size] or a plate for each person */
export const EAT = (place: Place, who: string[], ex: Expr[], items: string[] | [string, number, number][], s: ShotDef, f: number, dir = 1, x: X = {}): St3 => { const n = who.length, gap = n > 3 ? 1.12 : n > 2 ? 1.35 : 1.5, px = (i: number) => ((n - 1) / 2 - i) * gap;
  const it: [string, number, number][] = items.map((q, i) => (typeof q === "string" ? [q, px(i), n > 3 ? 1.75 : 2.0] : q) as [string, number, number]);
  return { light: LIT[place], place, dof: 0.12, nosign: true, shadowR: 30, focus: [0, 1.3, 16.6], props: [{ k: "table", p: [0, 0, 16.05] }, ...it.map(([k, X0, z]) => ({ k, p: [X0, TOP, 15.95] as V3, s: z }))],
    people: who.map((q, i) => P(q, px(i), 17.05, ex[i] ?? ex[0])), subjects: who.map((q, i) => [q, hd(px(i), 17.05), 0.3] as [string, V3, number]),
    cam: mv(s, f, { pos: [0.75 * dir, 2.55, 10.7], look: [0, 1.02, 16.4], fov: n > 2 ? 32 : 28 }, { pos: [-0.35 * dir, 2.45, 11.0], look: [0, 1.02, 16.4], fov: n > 2 ? 32 : 28 }), ...x }; };
/** one dish, big, beside the person who gets it (dir 1: the person stands left) */
export const DISH = (place: Place, k: string, who: string, e: Expr, s: ShotDef, f: number, dir = 1, z = 2.7, x: X = {}): St3 => ({ light: LIT[place], place, dof: 0.18, nosign: true, shadowR: 24, focus: [0, 1.15, 16.2],
  props: [{ k: "table", p: [0, 0, 16.0] }, { k, p: [-0.62 * dir, TOP, 15.75], s: z }], people: [P(who, 0.95 * dir, 17.0, e, -dir)], subjects: [[who, hd(0.95 * dir, 17.0), 0.3]],
  cam: mv(s, f, { pos: [0.5 * dir, 2.6, 11.4], look: [0.05 * dir, 1.08, 16.2], fov: 28 }, { pos: [-0.25 * dir, 2.5, 11.8], look: [0.05 * dir, 1.08, 16.2], fov: 28 }), ...x });
/** a pile (or any things) standing on the floor beside one or two people */
export const HEAP = (place: Place, props: [string, number, number, number, number?, number?][], who: string[], ex: Expr[], s: ShotDef, f: number, dir = 1, x: X = {}): St3 => { const px = (i: number) => dir * (who.length === 1 ? 1.75 : 1.35 + 1.15 * i);
  return { light: LIT[place], place, dof: 0.12, nosign: true, shadowR: 32, focus: [0, 1.2, 17], props: props.map(([k, X0, y, z, sz, ry]) => ({ k, p: [X0 * dir, y + 0.05, z] as V3, s: sz ?? 1, ry: ry ?? 0 })),
    people: who.map((q, i) => P(q, px(i), 17.1, ex[i] ?? ex[0], -dir)), subjects: who.map((q, i) => [q, hd(px(i), 17.1), 0.3] as [string, V3, number]),
    cam: mv(s, f, { pos: [0.9 * dir, 2.0, 10.4], look: [0.1 * dir, 0.98, 17], fov: 31 }, { pos: [-0.35 * dir, 1.9, 10.9], look: [0.1 * dir, 0.98, 17], fov: 31 }), ...x }; };
/** three or four people in a row, waist up and more */
export const ROW = (place: Place, who: string[], ex: Expr[], s: ShotDef, f: number, dir = 1, x: X = {}): St3 => { const n = who.length, px = (i: number) => ((n - 1) / 2 - i) * 1.25; return { light: LIT[place], place, dof: 0.15, shadowR: 32, focus: [0, 1.5, 17],
  people: who.map((q, i) => P(q, px(i), 17, ex[i] ?? ex[0])), subjects: who.map((q, i) => [q, hd(px(i), 17), 0.3] as [string, V3, number]),
  cam: mv(s, f, { pos: [0.8 * dir, 1.9, 9.6], look: [0, 1.18, 17], fov: 31 }, { pos: [-0.35 * dir, 1.8, 10.0], look: [0, 1.18, 17], fov: 31 }), ...x }; };
/** a car drives across; people watch from the pavement */
export const DRIVE = (place: Place, x0: number, x1: number, who: string[], ex: Expr[], s: ShotDef, f: number, x: X = {}): St3 => { const u = (f - s.a) / (s.b - s.a), cx = x0 + (x1 - x0) * u; return { light: LIT[place], place, dof: 0, nosign: true, shadowR: 50, focus: [0, 1.4, 18],
  props: [{ k: "car", p: [cx, 0.05, 20.2], ry: x1 > x0 ? 0 : Math.PI, s: 1.25 }], people: who.map((q, i) => P(q, ((who.length - 1) / 2 - i) * 1.3 + 2.6, 17, ex[i] ?? ex[0], -1)),
  cam: mv(s, f, { pos: [0.8, 2.2, 8.6], look: [0, 1.75, 20], fov: 38 }, { pos: [-0.4, 2.1, 9.0], look: [0, 1.75, 20], fov: 38 }), ...x }; };
