// The house Short's shot kit (9:16) on the lot, houses and cast of the long video (house/). Same upright rules as
// crimemayor/kit.ts: the board stands high at the back with one person in front, heads stay above the captions (64 % down).
import type { V3 } from "../house/isets";
import type { Expr } from "../bridge/toon";
import type { Board } from "../house/paint";
import type { PropName, HousePose } from "../house/world";
import { AIS } from "../house/looks";
import { P, mv, H, Hs, ShotDef, St3, X } from "../house/kit";
export { makeStory, cuesFor, smooth, H, P, mv } from "../house/kit";
export type { ShotDef, St3, Spec, Item, Story, Board, Expr, Hs, X } from "../house/kit";

type HX = Hs | null;
const hd = (x: number, z: number): V3 => [x, 1.5, z];
const c = (x: number, y: number, z: number, lx: number, ly: number, lz: number, fov: number) => ({ pos: [x, y, z] as V3, look: [lx, ly, lz] as V3, fov });
const hs = (h: HX, x: Partial<HousePose> = {}): HousePose[] => (h ? [H(h, { x: 0, z: 27, ...x })] : []);
export const STORM: X = { light: "storm", tornado: true, tornadoX: 40 };
/** the board at the back, one person in front of it, left (dir 1) or right of the middle */
export const LEAD = (a: string, s: ShotDef, f: number, b: Board, expr: Expr = "set", dir = 1, x: X = {}): St3 => { const px = (dir > 0 ? 0.95 : 0.74) * dir; return { light: "day", dof: 0.1, shadowR: 34, focus: [0, 2, 17.5],
  board: { b, x: 0, z: 18.6, y: 1.05 }, people: [P(a, px, 10.3, expr, dir)], subjects: [["the board", [0, 4.0, 18.5], 0.4], [a, hd(px, 10.3), 0.3]],
  cam: mv(s, f, c(0.5 * dir, 1.8, 2.3, 0, 2.14, 18.6, 40), c(-0.3 * dir, 1.8, 2.75, 0, 2.14, 18.6, 40)), ...x }; };
/** one person close up, a house soft behind */
export const CLOSE = (a: string, h: HX, s: ShotDef, f: number, expr: Expr, dir = 1, x: X = {}): St3 => ({ light: "day", houses: hs(h, { x: -1.5 * dir, z: 30 }), dof: 0.45, closeup: true, shadowR: 30, focus: [0, 1.5, 17],
  people: [P(a, 0.1 * dir, 17, expr)], subjects: [[a, hd(0.1 * dir, 17), 0.3]], cam: mv(s, f, c(0.75 * dir, 1.6, 12.2, 0.1 * dir, 1.26, 17, 36), c(0.25 * dir, 1.58, 12.9, 0.1 * dir, 1.28, 17, 36)), ...x });
/** two to four people in a row, a house behind them */
export const ROW = (who: string[], ex: Expr[], h: HX, s: ShotDef, f: number, dir = 1, x: X = {}): St3 => { const n = who.length, two = n < 3, z = two ? 17 : 15.5, px = (i: number) => ((n - 1) / 2 - i) * (two ? 1.24 : 0.98), z0 = two ? 9.9 : 3.6 + (4 - n) * 2.4; return { light: "day", houses: hs(h), dof: 0.15, shadowR: 40, focus: [0, 1.5, z],
  people: who.map((q, i) => P(q, px(i), z + (two ? 0 : (i % 2) * 0.12), ex[i] ?? ex[0])), subjects: who.map((q, i) => [q, hd(px(i), z), 0.3] as [string, V3, number]),
  cam: mv(s, f, c(0.8 * dir, 1.9, z0 - 0.5, 0, two ? 1.25 : 1.45, z, two ? 36 : 38), c(-0.35 * dir, 1.85, z0 + 0.3, 0, two ? 1.25 : 1.42, z, two ? 36 : 38)), ...x }; };
export const FOUR = (h: HX, ex: Expr[], s: ShotDef, f: number, dir = 1, x: X = {}) => ROW([...AIS], ex, h, s, f, dir, x);
/** a whole house, one or two people on the gravel in front of it */
export const HERO = (h: Hs, who: [string, Expr][], s: ShotDef, f: number, dir = 1, x: X = {}): St3 => ({ light: "day", houses: [H(h, { x: -0.3 * dir, z: 25 })], dof: 0, shadowR: 46, focus: [0, 1.6, 22],
  people: who.map(([q, e], i) => P(q, (0.6 - i * 1.0) * dir, 13.2 + i * 0.15, e, -dir)), subjects: who.map(([q], i) => [q, hd((0.6 - i * 1.0) * dir, 13.2), 0.3] as [string, V3, number]),
  cam: mv(s, f, c(-2.6 * dir, 3.1, 0.4, 0.1 * dir, 1.2, 24, 38), c(-1.8 * dir, 2.9, 1.0, 0.1 * dir, 1.2, 24, 38)), ...x });
/** one big object and the person beside it */
export const THING = (p: PropName, a: string, e: Expr, s: ShotDef, f: number, dir = 1, x: X = {}, h: HX = null): St3 => ({ light: "day", houses: hs(h, { x: 2 * dir, z: 31 }), dof: 0.1, shadowR: 32, focus: [0, 1.3, 17], props: [{ p, x: -0.55 * dir, z: 17 }],
  people: [P(a, 1.05 * dir, 16.5, e, -dir)], subjects: [[a, hd(1.05 * dir, 16.5), 0.3]], cam: mv(s, f, c(0.8 * dir, 2.0, 6.7, 0.02 * dir, 0.98, 17, 36), c(-0.3 * dir, 1.9, 7.3, 0.02 * dir, 0.98, 17, 36)), ...x });
/** two piles of money (the second one from frame f2), one person in front of them */
export const CASH = (a: [number, string], b: [number, string], f2: number, who: string, e: Expr, s: ShotDef, f: number, dir = 1): St3 => ({ light: "day", dof: 0.05, shadowR: 32, focus: [0, 1.4, 17], cash: [{ h: a[0], label: a[1], x: 1.25, z: 18 }, ...(f >= f2 ? [{ h: b[0], label: b[1], x: -1.25, z: 18 }] : [])],
  people: [P(who, 0, 15.4, e, dir)], subjects: [[who, hd(0, 15.4), 0.3]], cam: mv(s, f, c(0.5 * dir, 2.3, 4.3, 0, 1.15, 17.5, 38), c(-0.3 * dir, 2.2, 4.9, 0, 1.15, 17.5, 38)) });
/** the 375 square feet chalked beside a 20 x 20 garage, from above */
export const GARAGE = (s: ShotDef, f: number, x: X = {}): St3 => ({ light: "day", dof: 0, shadowR: 44, focus: [0, 0, 22], props: [{ p: "garage", x: 0, z: 20 }], people: [P("mark", 0.9, 13.2, "nervous", 0, { s: 1.5 }), P("dana", -0.9, 13.4, "sad", 0, { s: 1.5 })],
  cam: mv(s, f, c(1.0, 13.4, -8.6, 0, 0, 16.4, 42), c(-0.5, 13.0, -7.8, 0, 0, 16.4, 42)), ...x });
/** three AIs at the right at the end, clear of the channel card's mascot at the left; the camera drifts off them */
export const END3 = (s: ShotDef, f: number, who: string[], expr: Expr, x: X = {}): St3 => { const v = Math.max(0, Math.min(1, (f - s.a) / 30)), u = v * v * (3 - 2 * v), cx = -0.95 * (1 - u); return { light: "night", dof: 0.15, shadowR: 34, focus: [-0.9, 1.5, 15.5],
  people: who.map((q, i) => P(q, 0.04 - i * 0.84, 15.5 + (i % 2) * 0.12, expr)), cam: { ...c(cx, 1.85, 3.4 - 0.5 * u, cx, 1.5, 15.5, 38), roll: 0 }, ...x }; };
