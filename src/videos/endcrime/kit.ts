// The city video's shot kit (16:9): the house camera moves and the places in a city. A story lists its cuts and a spec per
// cut; makeStory() turns that into the frame-by-frame specs View3D poses. The quarter a shot is about lies toward +z;
// cameras stand near the plaza looking out, so world +x is screen LEFT. People stand on the pavement (z 17), the notice
// board beside them. Low camera shake (shared/shake.ts).
import type { IsSt, Person3, Seats } from "./world";
import type { V3 } from "./isets";
import type { Expr } from "../bridge/toon";
import type { Board } from "./paint";
import { AI, AIS } from "./looks";
import { SHAKE, kickWave } from "../shared/shake";
export type { V3, Person3, Expr, Board, Seats };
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
export const sideOf = (seats: Seats, a: AI) => seats.findIndex((q) => q[0] === a);

/** the four cities from the air, a slow swing round it; the labels say who lives where */
export const MAP = (seats: Seats, s: ShotDef, f: number, maps: IsSt["maps"] = {}, dir = 1, x: X = {}): St3 => { const u = (f - s.a) / Math.max(1, s.b - s.a), th = dir * (0.1 - 0.2 * u), R = 96 - 5 * u;
  return { light: "day", seats, maps, dof: 0, shadowR: 120, focus: [0, 0, 0], cam: { pos: [Math.sin(th) * R, 88 - 3 * u, -Math.cos(th) * R], look: [0, 0, -9], fov: 42, roll: 0 }, ...x }; };
/** one area, wide: its houses, its landmark, a few of its people */
export const AREA = (seats: Seats, a: AI, s: ShotDef, f: number, expr: Expr = "smile", dir = 1, x: X = {}): St3 => ({ light: "day", seats, face: sideOf(seats, a), dof: 0, shadowR: 60, focus: [0, 2, 20],
  people: [P(a, 2.7, 17, expr), P(`${a}:1`, 0.9, 17.3, expr), P(`${a}:2`, -0.9, 17.3, expr), P(`${a}:3`, -2.7, 17, expr), P(`${a}:2`, 6.2, 19, expr, 0, { extra: true }), P(`${a}:1`, -6.4, 19.2, expr, 0, { extra: true })],
  cam: mv(s, f, { pos: [5.2 * dir, 4.4, 0.5], look: [0.4 * dir, 4.0, 26], fov: 46 }, { pos: [3.2 * dir, 4.0, 2.6], look: [0, 3.9, 26], fov: 46 }), ...x });
/** high over one area from the side: the fields and the coast behind it */
export const HIGH = (seats: Seats, a: AI, s: ShotDef, f: number, dir = 1, x: X = {}): St3 => ({ light: "day", seats, face: sideOf(seats, a), dof: 0, shadowR: 80, focus: [0, 0, 28],
  cam: mv(s, f, { pos: [-17 * dir, 15, -2], look: [2 * dir, 1, 31], fov: 48 }, { pos: [-13 * dir, 14, 0], look: [1 * dir, 1, 31], fov: 48 }), ...x });
/** a leader (left) beside the notice board (right), in front of its own area */
export const LEAD = (seats: Seats, a: AI, s: ShotDef, f: number, b: Board, expr: Expr = "set", kAt = -1, dir = 1, x: X = {}): St3 => ({ light: "day", seats, face: sideOf(seats, a), dof: 0.15, shadowR: 34, focus: [0, 1.8, 18],
  board: { b, x: -1.75, z: 18.6 }, people: [P(a, 3.1, 16.9, expr, 1)], subjects: [["the board", [-1.75, 3.0, 18.5], 0.4], [a, hd(3.1, 16.9), 0.3]],
  cam: kick(mv(s, f, { pos: [0.5 * dir, 2.2, 7.4], look: [0.1, 2.28, 18], fov: 38 }, { pos: [-0.3 * dir, 2.15, 7.9], look: [0.1, 2.28, 18], fov: 38 }), f, kAt), ...x });
/** the board alone in front of an area, two of its people at the edges */
export const BOARDS = (seats: Seats, a: AI, s: ShotDef, f: number, b: Board, kAt = -1, dir = 1, x: X = {}): St3 => ({ light: "day", seats, face: sideOf(seats, a), dof: 0.1, shadowR: 34, focus: [0, 2.4, 18.4],
  board: { b, x: 0, z: 18.6 }, subjects: [["the board", [0, 3.0, 18.5], 0.4]],
  cam: kick(mv(s, f, { pos: [0.7 * dir, 2.1, 8.5], look: [0, 2.25, 18.4], fov: 36 }, { pos: [-0.4 * dir, 2.1, 9.1], look: [0, 2.25, 18.4], fov: 36 }), f, kAt), ...x });
/** one leader (or one of its people) close up, standing left of centre */
export const CLOSE = (seats: Seats, a: AI, s: ShotDef, f: number, expr: Expr, kAt = -1, dir = 1, x: X = {}, who: string = a): St3 => { const p: V3 = [0.9 * dir, G, 17]; return { light: "day", seats, face: sideOf(seats, a), dof: 0.5, closeup: true, shadowR: 30, focus: [p[0], 1.5, 17],
  people: [P(who, p[0], 17, expr)], subjects: [[who, hd(p[0], 17), 0.3]], cam: kick(snap([0.2 * dir, 1.55, 12.3], [0.15 * dir, 1.32, 17], f, s.a, { fov: 38, roll: 0.012 * dir }), f, kAt), ...x }; };
/** two leaders side by side in the first one's area */
export const TWO = (seats: Seats, a: AI, b: AI, s: ShotDef, f: number, ea: Expr, eb: Expr, kAt = -1, dir = 1, x: X = {}): St3 => ({ light: "day", seats, face: sideOf(seats, a), dof: 0.35, shadowR: 30, focus: [0, 1.5, 17],
  people: [P(a, 1.15, 17, ea, 1), P(b, -1.15, 17, eb, -1)], subjects: [[a, hd(1.15, 17), 0.3], [b, hd(-1.15, 17), 0.3]],
  cam: kick(mv(s, f, { pos: [0.7 * dir, 1.75, 9.9], look: [0, 1.5, 17], fov: 38 }, { pos: [-0.3 * dir, 1.7, 10.5], look: [0, 1.5, 17], fov: 38 }), f, kAt), ...x });
/** all four leaders in a row, in one AI's area */
export const FOUR = (seats: Seats, a: AI, s: ShotDef, f: number, ex: Partial<Record<AI, Expr>> = {}, kAt = -1, dir = 1, x: X = {}): St3 => ({ light: "day", seats, face: sideOf(seats, a), dof: 0.25, shadowR: 34, focus: [0, 1.5, 16.5],
  people: AIS.map((q, i) => P(q, 3 - i * 2, 16.5, ex[q] ?? "set")), cam: kick(mv(s, f, { pos: [0.9 * dir, 2.0, 7.2], look: [0, 1.75, 16.5], fov: 42 }, { pos: [-0.4 * dir, 1.95, 7.9], look: [0, 1.75, 16.5], fov: 42 }), f, kAt), ...x });
/** the people of an area in a loose crowd */
export const FOLK = (seats: Seats, a: AI, s: ShotDef, f: number, expr: Expr, kAt = -1, dir = 1, x: X = {}): St3 => ({ light: "day", seats, face: sideOf(seats, a), dof: 0.2, shadowR: 34, focus: [0, 1.5, 17],
  people: [[2.6, 16.8, 1], [1.0, 17.3, 2], [-0.6, 16.9, 3], [-2.2, 17.4, 1], [3.9, 18.6, 3], [-3.7, 18.5, 2], [0.2, 19.2, 1]].map(([px, pz, n]) => P(`${a}:${n}`, px, pz, expr, 0, { extra: pz > 18 })),
  cam: kick(mv(s, f, { pos: [1.4 * dir, 2.1, 8.6], look: [0.1, 1.75, 17], fov: 40 }, { pos: [0.2 * dir, 2.0, 9.4], look: [0, 1.75, 17], fov: 40 }), f, kAt), ...x });
/** the city's police on patrol, walking past the shops (night by default) */
export const PATROL = (seats: Seats, a: AI, s: ShotDef, f: number, dir = 1, x: X = {}): St3 => { const v = Math.min(1, 3.4 / ((s.b - s.a) * 0.036)), d = (f - (s.a + s.b) / 2) * 0.036 * v; return { light: "night", seats, face: sideOf(seats, a), dof: 0, shadowR: 44, focus: [0, 1.5, 17],
  people: Array.from({ length: 4 }, (_, i) => { const px = dir * (2.7 - i * 1.8 + d + (i % 2) * 0.3); return { ...P(`${a}:p${(i % 2) + 1}`, px, 16.3 + (i % 2) * 1.05, "stern", 0, { extra: true }), side: { phase: ((f - s.a) * 0.03 * v + i * 0.27) % 1, mirror: dir < 0, stride: 0.75 } }; }),
  cam: mv(s, f, { pos: [-0.8 * dir, 2.0, 6.6], look: [0, 2.15, 17], fov: 42 }, { pos: [0.5 * dir, 1.95, 7.2], look: [0, 2.1, 17], fov: 42 }), ...x }; };
/** people behind the bars of a holding cell; "sign" = the red plate HELD WITHOUT A TRIAL */
export const HELD = (seats: Seats, a: AI, s: ShotDef, f: number, cell: "sign" | "plain" = "sign", expr: Expr = "sad", dir = 1, x: X = {}): St3 => ({ light: "day", seats, face: sideOf(seats, a), dof: 0, shadowR: 34, focus: [0, 1.6, 17], cell,
  people: [[2.7, 1], [0.9, 2], [-0.9, 3], [-2.7, 1], [3.6, 3], [-3.6, 2], [0, 1]].map(([px, n], i) => P(`${a}:${n}`, px, i < 4 ? 16.7 : 18.2, expr, 0, { extra: i >= 4 })),
  cam: mv(s, f, { pos: [1.3 * dir, 1.95, 6.9], look: [0, 2.15, 17], fov: 42 }, { pos: [0.2 * dir, 1.9, 7.7], look: [0, 2.15, 17], fov: 42 }), ...x });
/** the two paper piles side by side in front of a landmark: what was written down (left), what really happened (right) */
export const PILES = (seats: Seats, a: AI, s: ShotDef, f: number, paper: number, real?: number, dir = 1, x: X = {}): St3 => ({ light: "day", seats, face: sideOf(seats, a), dof: 0.1, shadowR: 34, focus: [0, 1.9, 17], piles: { x: 0, z: 17, paper, real },
  people: [P(`${a}:p1`, 3.5, 17.9, "neutral", 1), P(`${a}:p2`, -3.5, 17.9, "neutral", -1)],
  cam: mv(s, f, { pos: [0.6 * dir, 2.4, 8.2], look: [0, 2.0, 17], fov: 38 }, { pos: [-0.4 * dir, 2.35, 8.8], look: [0, 2.0, 17], fov: 38 }), ...x });
/** an officer drops reports into the wastepaper bin */
export const BIN = (seats: Seats, a: AI, s: ShotDef, f: number, expr: Expr = "neutral", dir = 1, x: X = {}): St3 => { const px = 1.0 * dir, h: V3 = [px - 0.62 * dir, 1.42, 16.7]; return { light: "day", seats, face: sideOf(seats, a), dof: 0.35, shadowR: 30, focus: [0, 1.3, 17],
  bin: { x: -0.45 * dir, z: 16.7, from: h, fall: true }, people: [P(`${a}:p1`, px, 17, expr, -dir, { hw: [h] })], subjects: [["officer", hd(px, 17), 0.4]],
  cam: mv(s, f, { pos: [0.5 * dir, 1.75, 10.6], look: [0.2 * dir, 1.2, 17], fov: 36 }, { pos: [0.1 * dir, 1.7, 11.2], look: [0.2 * dir, 1.2, 17], fov: 36 }), ...x }; };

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
