// The cut-crime Short's shot kit (9:16) on the city set of the long video (endcrime/). An upright frame is narrow, so the
// notice board stands high at the back (lifted on its posts) with one person in front of it, pairs stand close together,
// and heads stay above the captions (64 % down). Cameras look toward +z: world +x is screen LEFT.
import type { IsSt, Seats } from "../endcrime/world";
import type { V3 } from "../endcrime/isets";
import type { Expr } from "../bridge/toon";
import type { Board } from "../endcrime/paint";
import { AI, AIS } from "../endcrime/looks";
import { P, mv, kick, sideOf, ShotDef, St3, X, Cam } from "../endcrime/kit";
export { makeStory, cuesFor, smooth, clamp01 } from "../endcrime/kit";
export type { ShotDef, St3, Spec, Item, Story, Seats, Board, Expr } from "../endcrime/kit";

const hd = (x: number, z: number): V3 => [x, 1.5, z];
type C = { pos: V3; look: V3; fov: number };
/** camera on the line through the person's head height `cy` and looking at (lx, ly, lz) */
const c = (x: number, y: number, z: number, lx: number, ly: number, lz: number, fov: number): C => ({ pos: [x, y, z], look: [lx, ly, lz], fov });

/** the city from the air; the labels say which AI runs which quarter */
export const MAP = (seats: Seats, s: ShotDef, f: number, maps: IsSt["maps"] = {}, dir = 1, x: X = {}): St3 => { const u = (f - s.a) / Math.max(1, s.b - s.a), th = dir * (0.12 - 0.24 * u), R = 186 - 10 * u;
  return { light: "day", seats, maps: { s: 0.62, ...maps }, dof: 0, shadowR: 120, focus: [0, 0, 0], cam: { pos: [Math.sin(th) * R, 208 - 8 * u, -Math.cos(th) * R], look: [0, 0, -4], fov: 41, roll: 0 } as Cam, ...x }; };
/** the board at the back, one person in front of it, left (dir 1) or right of the middle */
export const LEAD = (seats: Seats, a: AI, s: ShotDef, f: number, b: Board, expr: Expr = "set", dir = 1, x: X = {}, who: string = a): St3 => { const px = (dir > 0 ? 0.95 : 0.74) * dir; return { light: "day", seats, face: sideOf(seats, a), dof: 0.1, shadowR: 34, focus: [0, 2, 17.5],
  board: { b, x: 0, z: 18.6, y: 1.05 }, people: [P(who, px, 10.3, expr, dir)], subjects: [["the board", [0, 4.0, 18.5], 0.4], [who, hd(px, 10.3), 0.3]],
  cam: mv(s, f, c(0.5 * dir, 1.8, 2.3, 0, 2.14, 18.6, 40), c(-0.3 * dir, 1.8, 2.75, 0, 2.14, 18.6, 40)), ...x }; };
/** one person close up */
export const CLOSE = (seats: Seats, a: AI, s: ShotDef, f: number, expr: Expr, dir = 1, x: X = {}, who: string = a): St3 => ({ light: "day", seats, face: sideOf(seats, a), dof: 0.5, closeup: true, shadowR: 30, focus: [0, 1.5, 17],
  people: [P(who, 0.1 * dir, 17, expr)], subjects: [[who, hd(0.1 * dir, 17), 0.3]], cam: mv(s, f, c(0.75 * dir, 1.6, 12.2, 0.1 * dir, 1.26, 17, 36), c(0.25 * dir, 1.58, 12.9, 0.1 * dir, 1.28, 17, 36)), ...x });
/** two people side by side */
export const TWO = (seats: Seats, a: AI, pa: string, pb: string, s: ShotDef, f: number, ea: Expr, eb: Expr, dir = 1, x: X = {}): St3 => ({ light: "day", seats, face: sideOf(seats, a), dof: 0.35, shadowR: 30, focus: [0, 1.5, 17],
  people: [P(pa, 0.62, 17, ea, 1), P(pb, -0.62, 17, eb, -1)], subjects: [[pa, hd(0.62, 17), 0.3], [pb, hd(-0.62, 17), 0.3]],
  cam: mv(s, f, c(0.7 * dir, 1.75, 9.6, 0, 1.25, 17, 36), c(-0.3 * dir, 1.7, 10.2, 0, 1.25, 17, 36)), ...x });
/** all four mayors in a row */
export const FOUR = (seats: Seats, a: AI, s: ShotDef, f: number, ex: Partial<Record<AI, Expr>> = {}, dir = 1, x: X = {}, who: AI[] = AIS): St3 => ({ light: "day", seats, face: sideOf(seats, a), dof: 0.2, shadowR: 34, focus: [0, 1.5, 15.5],
  people: who.map((q, i) => P(q, ((who.length - 1) / 2 - i) * 1.02, 15.5 + (i % 2) * 0.12, ex[q] ?? "set")), cam: mv(s, f, c(0.9 * dir, 1.9, 2.9 + (4 - who.length) * 2.4, 0, 1.45, 15.5, 38), c(-0.4 * dir, 1.85, 3.9 + (4 - who.length) * 2.4, 0, 1.4, 15.5, 38)), ...x });
/** the people of a city, three in front */
export const FOLK = (seats: Seats, a: AI, s: ShotDef, f: number, expr: Expr, dir = 1, x: X = {}): St3 => ({ light: "day", seats, face: sideOf(seats, a), dof: 0.15, shadowR: 34, focus: [0, 1.5, 16.6],
  people: [[0.95, 16.6, 1], [0, 16.4, 2], [-0.95, 16.6, 3], [1.45, 18.9, 3], [0.5, 19.4, 3], [-0.5, 19.2, 1], [-1.5, 19.1, 2]].map(([px, pz, n]) => P(`${a}:${n}`, px, pz, expr, 0, { extra: pz > 18 })),
  cam: mv(s, f, c(1.0 * dir, 1.95, 6.6, 0, 1.35, 16.6, 38), c(-0.2 * dir, 1.9, 7.4, 0, 1.35, 16.6, 38)), ...x });
/** one city's street and landmark, its mayor and a neighbour in front */
export const AREA = (seats: Seats, a: AI, s: ShotDef, f: number, expr: Expr = "smile", dir = 1, x: X = {}): St3 => ({ light: "day", seats, face: sideOf(seats, a), dof: 0, shadowR: 60, focus: [0, 2, 18],
  people: [P(a, 0.9, 14.6, expr), P(`${a}:1`, -0.9, 14.9, expr), P(`${a}:3`, 2.6, 18.4, expr, 0, { extra: true }), P(`${a}:2`, -2.6, 18.6, expr, 0, { extra: true })], subjects: [[a, hd(0.9, 14.6), 0.3]],
  cam: mv(s, f, c(3.4 * dir, 3.0, -1.2, 0.3 * dir, 2.6, 22, 42), c(1.6 * dir, 2.8, 0.6, 0, 2.6, 22, 42)), ...x });
/** police walking their round */
export const PATROL = (seats: Seats, a: AI, s: ShotDef, f: number, dir = 1, x: X = {}): St3 => { const v = Math.min(1, 1.0 / ((s.b - s.a) * 0.036)), d = (f - (s.a + s.b) / 2) * 0.036 * v; return { light: "night", seats, face: sideOf(seats, a), dof: 0, shadowR: 44, focus: [0, 1.5, 16.6],
  people: Array.from({ length: 3 }, (_, i) => { const px = dir * (1.08 - i * 1.08 + d); return { ...P(`${a}:p${(i % 2) + 1}`, px, 16.3 + (i % 2) * 0.7, "stern", 0, { extra: true }), side: { phase: ((f - s.a) * 0.03 * v + i * 0.27) % 1, mirror: dir < 0, stride: 0.75 } }; }),
  cam: mv(s, f, c(-0.7 * dir, 1.9, 6.4, 0, 1.7, 17, 40), c(0.5 * dir, 1.85, 7.2, 0, 1.7, 17, 40)), ...x }; };
/** people behind the bars of a holding cell, under the red plate HELD WITHOUT A TRIAL */
export const HELD = (seats: Seats, a: AI, s: ShotDef, f: number, expr: Expr = "sad", dir = 1, x: X = {}): St3 => ({ light: "day", seats, face: sideOf(seats, a), dof: 0, shadowR: 34, focus: [0, 1.6, 17], cell: "sign",
  people: [[1.75, 1], [0, 2], [-1.75, 3], [0.9, 3], [-0.9, 1]].map(([px, n], i) => P(`${a}:${n}`, px, i < 3 ? 16.7 : 18.2, expr, 0, { extra: i >= 3, s: 1.42 })),
  cam: mv(s, f, c(1.0 * dir, 1.9, -0.9, 0, 2.0, 16, 40), c(0.1 * dir, 1.9, 0.0, 0, 2.0, 16, 40)), ...x });
/** the two paper piles: what the police wrote down (left), what really happened (right), an officer in front */
export const PILES = (seats: Seats, a: AI, s: ShotDef, f: number, paper: number, real?: number, dir = 1, x: X = {}, expr: Expr = "neutral", who = `${a}:p1`): St3 => ({ light: "day", seats, face: sideOf(seats, a), dof: 0.05, shadowR: 34, focus: [0, 1.9, 16], piles: { x: 0, z: 17, paper, real },
  people: [P(who, 0, 11.4, expr, dir)], subjects: [[who, hd(0, 11.4), 0.3], ["the piles", [1.45, 1.6, 16.3], 0.6]],
  cam: mv(s, f, c(0.6 * dir, 2.5, 3.9, 0, 2.1, 17, 42), c(-0.3 * dir, 2.45, 4.6, 0, 2.1, 17, 42)), ...x });
/** an officer drops reports into the wastepaper bin */
export const BIN = (seats: Seats, a: AI, s: ShotDef, f: number, expr: Expr = "neutral", dir = 1, x: X = {}): St3 => { const px = 0.72 * dir, h: V3 = [px - 0.62 * dir, 1.42, 16.7]; return { light: "day", seats, face: sideOf(seats, a), dof: 0.3, shadowR: 30, focus: [0, 1.3, 17],
  bin: { x: -0.62 * dir, z: 16.7, from: h, fall: true }, people: [P(`${a}:p1`, px, 17, expr, -dir, { hw: [h] })], subjects: [["officer", hd(px, 17), 0.4]],
  cam: mv(s, f, c(0.6 * dir, 1.75, 9.3, 0.05 * dir, 1.15, 17, 36), c(0.1 * dir, 1.7, 9.9, 0.05 * dir, 1.15, 17, 36)), ...x }; };
/** three mayors at the right of the picture at the end, clear of the channel card's mascot at the left; the camera drifts off them */
export const END3 = (seats: Seats, a: AI, s: ShotDef, f: number, who: AI[], expr: Expr, x: X = {}): St3 => { const u = smoothU((f - s.a) / 42), cx = -0.95 * (1 - u); return { light: "night", seats, face: sideOf(seats, a), dof: 0.15, shadowR: 34, focus: [-0.9, 1.5, 15.5],
  people: who.map((q, i) => P(q, 0.04 - i * 0.84, 15.5 + (i % 2) * 0.12, expr)), cam: { ...c(cx, 1.85, 3.4 - 0.5 * u, cx, 1.5, 15.5, 38), roll: 0 }, ...x }; };
const smoothU = (q: number) => { const v = Math.max(0, Math.min(1, q)); return v * v * (3 - 2 * v); };
void kick;
