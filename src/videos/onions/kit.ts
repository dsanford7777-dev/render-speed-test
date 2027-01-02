// The groceries Short's shot kit (9:16) on the sets, food and cast of the long video (grocery/). Same upright rules as
// crimemayor/kit.ts: the board stands high at the back with one person in front, heads stay above the captions (64 % down).
import type { V3 } from "../grocery/sets";
import type { Expr } from "../bridge/toon";
import type { Board } from "../grocery/paint";
import { AI, AIS } from "../grocery/looks";
import { P, mv, LIT, Place, ShotDef, St3, X } from "../grocery/kit";
export { makeStory, cuesFor, smooth, LIT } from "../grocery/kit";
export type { ShotDef, St3, Spec, Item, Story, Board, Expr, Place, X } from "../grocery/kit";

const hd = (x: number, z: number): V3 => [x, 1.5, z];
const c = (x: number, y: number, z: number, lx: number, ly: number, lz: number, fov: number) => ({ pos: [x, y, z] as V3, look: [lx, ly, lz] as V3, fov });
/** the board at the back, one person in front of it, left (dir 1) or right of the middle; in the kitchen it stands before the lamp */
export const LEAD = (place: Place, a: string, s: ShotDef, f: number, b: Board, expr: Expr = "set", dir = 1, x: X = {}): St3 => { const px = (dir > 0 ? 0.95 : 0.74) * dir, dz = place === "kitchen" ? -1 : 0; return { light: LIT[place], place, dof: 0.1, nosign: true, shadowR: 34, focus: [0, 2, 17.5],
  board: { b, x: 0, z: 18.6 + dz, y: 1.05 }, people: [P(a, px, 10.3 + dz, expr, dir)], subjects: [["the board", [0, 4.0, 18.5 + dz], 0.4], [a, hd(px, 10.3 + dz), 0.3]],
  cam: mv(s, f, c(0.5 * dir, 1.8, 2.3 + dz, 0, 2.14, 18.6 + dz, 40), c(-0.3 * dir, 1.8, 2.75 + dz, 0, 2.14, 18.6 + dz, 40)), ...x }; };
/** one person close up */
export const CLOSE = (place: Place, a: string, s: ShotDef, f: number, expr: Expr, dir = 1, x: X = {}): St3 => ({ light: LIT[place], place, dof: 0.45, closeup: true, nosign: true, shadowR: 30, focus: [0, 1.5, 17],
  people: [P(a, 0.1 * dir, 17, expr)], subjects: [[a, hd(0.1 * dir, 17), 0.3]], cam: mv(s, f, c(0.75 * dir, 1.6, 12.2, 0.1 * dir, 1.26, 17, 36), c(0.25 * dir, 1.58, 12.9, 0.1 * dir, 1.28, 17, 36)), ...x });
/** two to four people in a row */
export const ROW = (place: Place, who: string[], ex: Expr[], s: ShotDef, f: number, dir = 1, x: X = {}): St3 => { const n = who.length, px = (i: number) => ((n - 1) / 2 - i) * (n < 3 ? 1.24 : 0.98), z0 = n < 3 ? 9.9 : 3.6 + (4 - n) * 2.4; return { light: LIT[place], place, dof: 0.15, shadowR: 34, focus: [0, 1.5, n < 3 ? 17 : 15.5],
  people: who.map((q, i) => P(q, px(i), n < 3 ? 17 : 15.5 + (i % 2) * 0.12, ex[i] ?? ex[0])), subjects: who.map((q, i) => [q, hd(px(i), n < 3 ? 17 : 15.5), 0.3] as [string, V3, number]),
  cam: mv(s, f, c(0.8 * dir, 1.9, z0 - 0.5, 0, n < 3 ? 1.25 : 1.45, n < 3 ? 17 : 15.5, n < 3 ? 36 : 38), c(-0.35 * dir, 1.85, z0 + 0.3, 0, n < 3 ? 1.25 : 1.42, n < 3 ? 17 : 15.5, n < 3 ? 36 : 38)), ...x }; };
export const FOUR = (place: Place, s: ShotDef, f: number, ex: Partial<Record<AI, Expr>> = {}, dir = 1, x: X = {}): St3 => ROW(place, AIS, AIS.map((q) => ex[q] ?? "set"), s, f, dir, x);
const TOP = 0.95;
/** the dinner table, people behind it, a plate for each */
export const EAT = (place: Place, who: string[], ex: Expr[], items: string[], s: ShotDef, f: number, dir = 1, x: X = {}): St3 => { const n = who.length, gap = n > 2 ? 0.96 : 1.2, px = (i: number) => ((n - 1) / 2 - i) * gap, d = n > 2 ? 10.9 : 7.9;
  return { light: LIT[place], place, dof: 0.1, nosign: true, shadowR: 30, focus: [0, 1.3, 16.6], props: [{ k: "table", p: [0, 0, 16.05] }, ...items.map((k, i) => ({ k, p: [px(i), TOP, 15.95] as V3, s: n > 2 ? 1.7 : 2.1 }))],
    people: who.map((q, i) => P(q, px(i), 17.05, ex[i] ?? ex[0])), subjects: who.map((q, i) => [q, hd(px(i), 17.05), 0.3] as [string, V3, number]),
    cam: mv(s, f, c(0.75 * dir, 2.9, 16.4 - d, 0, 1.05, 16.4, 36), c(-0.35 * dir, 2.8, 16.8 - d, 0, 1.05, 16.4, 36)), ...x }; };
/** one dish, big, in front of the person who gets it */
export const DISH = (place: Place, k: string, who: string, e: Expr, s: ShotDef, f: number, dir = 1, z = 3.2, x: X = {}): St3 => ({ light: LIT[place], place, dof: 0.14, nosign: true, shadowR: 24, focus: [0, 1.15, 16.2],
  props: [{ k: "table", p: [0, 0, 16.0] }, { k, p: [-0.2 * dir, TOP, 15.72], s: z }], people: [P(who, 0.2 * dir, 17.1, e, -dir)], subjects: [[who, hd(0.2 * dir, 17.1), 0.3]],
  cam: mv(s, f, c(0.55 * dir, 2.75, 10.6, 0, 1.12, 16.3, 36), c(-0.25 * dir, 2.65, 11.0, 0, 1.12, 16.3, 36)), ...x });
/** a pile (or any things) on the floor, one person beside it: [kind, x, height, depth, size, turn] */
export type PR = [string, number, number, number, number?, number?];
export const HEAP = (place: Place, props: PR[], who: string, e: Expr, s: ShotDef, f: number, dir = 1, x: X = {}, px = 1.0): St3 => ({ light: LIT[place], place, dof: 0.1, nosign: true, shadowR: 32, focus: [0, 1.2, 17],
  props: props.map(([k, X0, y, z, sz, ry]) => ({ k, p: [X0 * dir, y + 0.05, z] as V3, s: sz ?? 1, ry: ry ?? 0 })), people: [P(who, px * dir, 17.1, e, -dir)], subjects: [[who, hd(px * dir, 17.1), 0.3]],
  cam: mv(s, f, c(0.8 * dir, 2.0, 7.9, 0, 0.92, 17, 36), c(-0.3 * dir, 1.9, 8.5, 0, 0.92, 17, 36)), ...x });
/** three AIs at the right at the end, clear of the channel card's mascot at the left; the camera drifts off them */
export const END3 = (place: Place, s: ShotDef, f: number, who: string[], expr: Expr, x: X = {}): St3 => { const v = Math.max(0, Math.min(1, (f - s.a) / 30)), u = v * v * (3 - 2 * v), cx = -0.95 * (1 - u); return { light: LIT[place], place, dof: 0.15, nosign: true, shadowR: 34, focus: [-0.9, 1.5, 15.5],
  people: who.map((q, i) => P(q, 0.04 - i * 0.84, 15.5 + (i % 2) * 0.12, expr)), cam: { ...c(cx, 1.85, 3.4 - 0.5 * u, cx, 1.5, 15.5, 38), roll: 0 }, ...x }; };
