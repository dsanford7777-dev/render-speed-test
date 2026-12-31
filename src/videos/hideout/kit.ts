// The survival video's shot kit (16:9): the camera moves and the places. A story lists its cuts and a spec per cut
// (makeStory). Cameras look toward +z, so world +x is screen LEFT. Low camera shake (shared/shake.ts).
import type { HoSt, Drone, Puff, Tag, Bot } from "./world";
import type { V3, Item } from "./geo";
import { at, KX, FRONT, ROOM, DEPOT, CONTROL, SX, TW, TD } from "./geo";
import type { Expr } from "../bridge/toon";
import type { Person3 } from "../cfp/story";
import { AI, AIS, AI_COL, AI_LIT, AI_NAME, HUMAN, Dist, DISTS, Kind } from "./looks";
import { distTex, plate, Board } from "./paint";
import { kick, mv, clamp01, smooth, L3, add, makeStory as make, cuesFor, ShotDef, Item as Label, Cam } from "../endcrime/kit";
export { kick, mv, clamp01, smooth, L3, add, cuesFor };
export type { V3, Item, Label, ShotDef, Cam, Drone, Puff, Tag, Bot, Person3, Expr, Board, HoSt };
export type St3 = HoSt & { light: "day" | "dusk" | "storm" | "night"; cam: Cam };
export type Spec = (s: ShotDef, f: number) => St3;
export type Story = { SHOTS: ShotDef[]; shotAt: (f: number) => ShotDef; specAt: (s: ShotDef, f: number) => St3; whipAt: (s: ShotDef, f: number) => number; has: (s: ShotDef) => boolean };
export const makeStory = (cuts: [string, number][], total: number, specs: Record<string, Spec>): Story => make(cuts, total, specs as never) as never;
export type X = Partial<St3>;
const G = 0.05;
export const P = (who: string, x: number, z: number, expr: Expr, look = 0, extra: Partial<Person3> = {}): Person3 => ({ who, p: [x, G, z], expr, look, heading: Math.PI, ...extra });
const hd = (x: number, z: number): V3 => [x, 1.5, z];

// ---------------- the map ----------------
/** where a human hides, on the map */
export type Spot = [Dist, Kind];
export const spot = ([d, k]: Spot): V3 => { const o = at(d); return [o[0] + KX[k], 0, o[2] + 3]; };
export type Tok = { dx?: number; up?: number; a: AI; at: Spot; expr?: Expr; dead?: boolean; shield?: boolean; label?: boolean };
const TS = 8.4;
const tokAt = (t: Tok): V3 => add(spot(t.at), t.dx ?? 0, 0, 0);
/** humans in the same hiding place stand side by side, not inside each other */
const spread = (T: Tok[]): Tok[] => T.map((t) => { const m = T.filter((q) => q.at[0] === t.at[0] && q.at[1] === t.at[1]), i = m.indexOf(t); return m.length > 1 ? { ...t, dx: (i - (m.length - 1) / 2) * 7.6, up: i * 4.4 } : t; });
/** tokens: each human stands six times life size on a disc of their AI's colour, with a name plate over them */
const toks = (T: Tok[]): X => ({
  people: T.filter((t) => !t.dead).map((t) => { const p = tokAt(t); return { ...P(t.a, p[0], p[2], t.expr ?? "neutral", 0, { extra: true, s: TS }), p: [p[0], 0.3, p[2]] as V3 }; }),
  discs: T.map((t) => ({ p: add(tokAt(t), 0, 0.15, 0), r: 5, col: t.dead ? "#55555f" : AI_LIT[t.a] })),
  domes: T.filter((t) => t.shield && !t.dead).map((t) => ({ p: tokAt(t), r: 9, col: "#4fd0ff", a: 0.24 })) });
const tokTag = (t: Tok): Tag => ({ p: add(tokAt(t), 0, (t.dead ? 4 : 18.6) + (t.up ?? 0), 0), tex: () => plate(t.dead ? `${HUMAN[t.a]} OUT` : HUMAN[t.a], t.dead ? "#a8182a" : AI_COL[t.a]), key: `tok_${t.a}_${!!t.dead}`, w: 0.082, ar: 0.2 });
const distTag = (d: Dist, note = "", bg?: string): Tag => { const o = at(d); return { p: [o[0], 1, o[2] - (note ? 5 : 4)], tex: () => distTex(d, note, bg), key: `d_${d}_${note}_${bg}`, w: note ? 0.19 : 0.118, ar: note ? 0.34 : 0.2 }; };
export type MapO = { toks?: Tok[]; taken?: Dist[]; warn?: Dist; dark?: Dist; notes?: Partial<Record<Dist, string>>; names?: boolean; zoom?: Dist; dir?: number };
/** the whole city from above; `zoom` leans toward one district */
export const MAP = (s: ShotDef, f: number, o: MapO = {}, x: X = {}): St3 => { const u = (f - s.a) / Math.max(1, s.b - s.a), dir = o.dir ?? 1, th = dir * (0.06 - 0.12 * u), c: V3 = [0, 0, 45], z = o.zoom ? at(o.zoom) : null, k = z ? 0.42 : 0, R = 134 * (1 - (z && z[2] > 40 ? 0.13 : 0.32) * (z ? smooth(u * 1.4) : 0)) - 4 * u;
  const e = z ? smooth(u * 1.4) : 0, far = !!z && z[2] > 40, look: V3 = [c[0] + (z ? z[0] - c[0] : 0) * k * e * (far ? 0.7 : 1.6), 0, c[2] - (z ? (far ? 7 + 5 * e : 7 * (1 - e)) : 7) + (z ? z[2] + 6 - c[2] : 0) * e * (far ? 0.12 : 0.67)];
  const zones: HoSt["zones"] = {}; for (const d of o.taken ?? []) zones[d] = { col: "#d81408", a: 0.5 }; if (o.warn) zones[o.warn] = { col: "#ff3010", a: 0.2 + 0.22 * (0.5 + 0.5 * Math.sin(f * 0.25)) }; if (o.dark) zones[o.dark] = { col: "#060a24", a: 0.62 };
  const bots: Bot[] = (o.taken ?? []).slice(0, 4).flatMap((d) => { const q = at(d); return [-9, 9].map((dx) => ({ p: [q[0] + dx, 0.05, q[2] + 1] as V3, s: 4.2 })); });
  const T = spread(o.toks ?? []);
  return { light: "day", dof: 0, shadowR: 140, focus: [0, 0, 45], zones, bots, ...toks(T), tags: [...(o.names === false ? [] : DISTS.map((d) => distTag(d, o.notes?.[d], (o.taken ?? []).includes(d) ? "#b8140c" : undefined))), ...T.filter((t) => t.label !== false).map(tokTag)].slice(0, 14),
    cam: { pos: [look[0] + Math.sin(th) * R * 0.72, R * 0.74, look[2] - Math.cos(th) * R * 0.72], look: [look[0], 0, look[2] - 13], fov: 46, roll: 0 }, ...x }; };
/** a drone of `a` sweeping one district on the map */
export const sweep = (a: AI, d: Dist, f: number, f0 = 0): Drone[] => { const o = at(d), u = f - f0, px = o[0] + 13 * Math.sin(u * 0.07), pz = o[2] + 3; return [{ p: [px, 26, pz + 3], s: 6.5, col: AI_LIT[a], yaw: 0.3 * Math.sin(u * 0.05), beam: [px, 0.2, pz], r: 7.5 }]; };
/** a hit at a point: flash, dust, smoke; `s` = size (1 on the street, about 6 on the map) */
export const blast = (p: V3, f: number, f0: number, s = 1): Puff[] => { const u = (f - f0) / 30; if (u < 0 || u > 2.6) return []; const out: Puff[] = []; if (u < 0.22) out.push({ p: add(p, 0, 1.2 * s, -0.5 * s), s: (2 + 14 * u) * s, c: [2.4, 1.6, 0.7], a: 1 - u * 4.4, add: true });
  for (let i = 0; i < 9; i++) { const a = i * 2.4, k = 1 - Math.exp(-2.6 * u), g = 0.32 + 0.05 * (i % 4); out.push({ p: add(p, Math.cos(a) * 1.9 * k * s, (0.7 + (0.9 + 0.25 * i) * k) * s, (Math.sin(a) * 0.8 * k - 0.3) * s), s: (1.1 + 2.3 * k) * s, c: [g * 1.05, g, g * 0.95], a: 0.85 * Math.max(0, 1 - u / 2.6) }); } return out; };
/** a raid from above on the map: the drone dives, then the hit */
export const strike = (a: AI, sp: Spot, f: number, f0: number): X => { const p = spot(sp), u = clamp01((f - f0 + 16) / 16), y = 34 - 24 * u * u; return { drones: [{ p: f < f0 + 6 ? [p[0], y, p[2] - 2] : [p[0], 10 + (f - f0) * 0.9, p[2] - 2 - (f - f0) * 0.4], s: 6.5, col: AI_LIT[a], tilt: 0.3 }], puffs: blast(p, f, f0, 5.5) }; };

// ---------------- the street ----------------
const dz = (d: Dist, x: number, y: number, z: number): V3 => add(at(d), x, y, z);
/** a hiding place from the street, a human in front of it (or nobody: who = null) */
export const FRONTS = (d: Dist, k: Kind, s: ShotDef, f: number, who: string | null, expr: Expr = "neutral", dir = 1, x: X = {}): St3 => { const bx = KX[k], px = bx + 2.2 * dir, tall = k === "apartment" ? 1 : 0; return { light: "day", dof: 0.1, shadowR: 50, focus: dz(d, bx, 1.8, 6),
  people: who ? [{ ...P(who, 0, 0, expr, -dir), p: dz(d, px, G, 3.2) }] : [], cam: mv(s, f, { pos: dz(d, bx + 1.4 * dir, 2.2, -7.2 - 1.8 * tall), look: dz(d, bx + 0.2 * dir, 2.2 + 0.7 * tall, 8), fov: 44 }, { pos: dz(d, bx - 0.2 * dir, 2.1, -6.4 - 1.8 * tall), look: dz(d, bx + 0.2 * dir, 2.15 + 0.7 * tall, 8), fov: 44 }), ...x }; };
/** a district's landmark, wide, people crossing in front */
export const PLACE = (d: Dist, s: ShotDef, f: number, ppl: [string, number, Expr][] = [], dir = 1, x: X = {}): St3 => ({ light: "day", dof: 0, shadowR: 70, focus: dz(d, 0, 3, 14), people: ppl.map(([w, px, e]) => ({ ...P(w, 0, 0, e), p: dz(d, px, G, 1.6) })),
  cam: mv(s, f, { pos: dz(d, 3 * dir, 3.0, -8.4), look: dz(d, 0.8 * dir, 2.6, 22), fov: 52 }, { pos: dz(d, 0.6 * dir, 2.8, -7.8), look: dz(d, 0, 2.5, 22), fov: 52 }), ...x });
/** one human close up on the street */
export const CLOSE = (d: Dist, who: string, s: ShotDef, f: number, expr: Expr, dir = 1, kAt = -1, x: X = {}): St3 => { const px = -5.2 + 0.8 * dir; return { light: "day", dof: 0.55, closeup: true, shadowR: 30, focus: dz(d, px, 1.5, 2), people: [{ ...P(who, 0, 0, expr), p: dz(d, px, G, 2) }],
  subjects: [[who, dz(d, px, 1.5, 2), 0.3]], cam: kick(mv(s, f, { pos: dz(d, px - 0.7 * dir, 1.62, -2.9), look: dz(d, px - 0.75 * dir, 1.38, 2), fov: 38 }, { pos: dz(d, px - 0.4 * dir, 1.58, -2.5), look: dz(d, px - 0.75 * dir, 1.38, 2), fov: 38 }), f, kAt), ...x }; };
/** a human on the move: walking along the pavement with the camera beside them */
export const WALK = (d: Dist, who: string, s: ShotDef, f: number, expr: Expr = "nervous", dir = 1, k: Kind = "house", x: X = {}): St3 => { const u = f - (s.a + s.b) / 2, bx = KX[k] + (k === "bunker" ? 3 * dir : 0), px = bx - 1 + dir * u * 0.045, cx = bx - 1 + dir * u * 0.036; return { light: "dusk", dof: 0.15, shadowR: 44, focus: dz(d, px, 1.5, 2.6), people: [{ ...P(who, 0, 0, expr), p: dz(d, px, G, 2.6), side: { phase: (((f - s.a) * 0.034) % 1 + 1) % 1, mirror: dir < 0, stride: 0.8 } }],
  cam: { pos: dz(d, cx - 0.8 * dir, 1.9, -4.8), look: dz(d, cx + 0.2 * dir, 1.55, 6), fov: 42, roll: 0 }, ...x }; };
/** drones sweep a street with their beams while a human hides behind the rubble or stands in the light */
export const SCAN = (d: Dist, k: Kind, a: AI, s: ShotDef, f: number, who: string | null, expr: Expr = "nervous", dir = 1, x: X = {}): St3 => { const bx = KX[k], u = (f - s.a) / Math.max(1, s.b - s.a), D: Drone[] = [0, 1, 2].map((i) => { const px = bx + (i - 1) * 5.4 + 2.2 * Math.sin(f * 0.05 + i * 2), y = 5.6 + 0.7 * Math.sin(f * 0.07 + i) + (i === 1 ? 1.3 : 0); return { p: dz(d, px, y, 5.4 + i * 0.4), s: 1.5, col: AI_LIT[a], yaw: 0.2 * Math.sin(f * 0.04 + i), beam: dz(d, px + 1.5 * Math.sin(f * 0.06 + i * 1.7), 0.05, 6.2), r: 1.5 }; }); void u;
  return { ...FRONTS(d, k, s, f, who, expr, dir), light: "night", drones: D, ...x }; };
/** a raid on a hiding place: `held` = the door stops it (a blue flash), else smoke */
export const RAID = (d: Dist, k: Kind, a: AI, s: ShotDef, f: number, f0: number, held: boolean, x: X = {}): St3 => { const bx = KX[k], p = dz(d, bx, 0.6, FRONT - 0.8), u = clamp01((f - f0 + 20) / 20), back = Math.max(0, f - f0), D: Drone[] = [-1, 1].map((q) => ({ p: dz(d, bx + q * (3.6 - 1.6 * u) + q * back * 0.05, 5.3 - 2.5 * u * u + back * 0.07, 1 + 6.4 * u - back * 0.05), s: 1.7, col: AI_LIT[a], tilt: 0.25 }));
  const c = mv(s, f, { pos: dz(d, bx + 1.6, 2.3, -7.6), look: dz(d, bx, 3.1, 9), fov: 44 }, { pos: dz(d, bx - 0.4, 2.2, -6.8), look: dz(d, bx, 3.0, 9), fov: 44 });
  return { light: "night", dof: 0, shadowR: 50, focus: dz(d, bx, 2, FRONT), drones: D, puffs: blast(p, f, f0, held ? 0.55 : 1.35).map((q) => q.add ? q : { ...q, c: [q.c[0] * 0.55, q.c[1] * 0.55, q.c[2] * 0.6] as V3 }), domes: held && f >= f0 ? [{ p: dz(d, bx, 0, FRONT + 1), r: 5.4, col: "#4fd0ff", a: 0.4 * Math.exp(-(f - f0) / 26) + 0.1 }] : [], cam: kick(c, f, f0, 0.8), ...x }; };
/** the machines walk into a district under a red sky of drones */
export const TAKE = (d: Dist, s: ShotDef, f: number, dir = 1, x: X = {}): St3 => { const u = f - s.a, B: Bot[] = [[-7, 7, 0], [-2.4, 5.6, 0.3], [2.6, 6.4, 0.6], [7.4, 7.6, 0.15], [-11, 9, 0.5], [11.5, 9.4, 0.8]].map(([bx, bz, q]) => ({ p: dz(d, bx, G, bz + 3 - u * 0.022), s: 1.05, ph: u * 0.024 + q }));
  return { light: "night", dof: 0, shadowR: 60, focus: dz(d, 0, 2, 7), bots: B, drones: [-8, 0, 8].map((q, i) => ({ p: dz(d, q + Math.sin(f * 0.04 + i), 8.6 + 0.5 * Math.sin(f * 0.06 + i * 2), 9 + i), s: 1.6, col: "#ff2a18", beam: dz(d, q * 0.8 + 2 * Math.sin(f * 0.05 + i), 0.05, 5), r: 1.8 })),
    zones: { [d]: { col: "#d81408", a: 0.22 } }, cam: mv(s, f, { pos: dz(d, 2.4 * dir, 1.9, -7.4), look: dz(d, 0.6 * dir, 3.6, 10), fov: 52 }, { pos: dz(d, 0.4 * dir, 1.8, -6.6), look: dz(d, 0, 3.6, 10), fov: 52 }), ...x }; };

// ---------------- inside ----------------
/** a human in their hiding place, supplies on the shelves (one can = a day of food, one jug = a day of water) */
export const INSIDE = (k: Kind, who: string, s: ShotDef, f: number, food: number, water: number, expr: Expr = "neutral", dir = 1, o: { items?: [Item, number, number, number?][]; close?: boolean } = {}, x: X = {}): St3 => { const px = ROOM + 1.3; return { light: "dusk", dof: 0.1, shadowR: 24, focus: [px, 1.5, 3], room: { kind: k, food: Math.min(24, Math.round(food)), water: Math.min(24, Math.round(water)), items: o.items },
  people: [P(who, px, 3, expr, -1)], subjects: [[who, hd(px, 3), 0.3]], cam: o.close ? mv(s, f, { pos: [px - 0.5 * dir, 1.65, -2.2], look: [px - 0.7, 1.45, 3], fov: 38 }, { pos: [px - 0.8 * dir, 1.6, -1.8], look: [px - 0.7, 1.45, 3], fov: 38 }) : mv(s, f, { pos: [ROOM + 0.9 * dir, 2.1, -5.6], look: [ROOM - 0.2, 1.85, 4], fov: 42 }, { pos: [ROOM + 0.1 * dir, 2.0, -4.9], look: [ROOM - 0.2, 1.8, 4], fov: 42 }), ...x }; };
/** the supply counter; `show` = only these things; people stand behind it */
export const SHOP = (s: ShotDef, f: number, show?: Item[], ppl: [string, number, Expr][] = [], dir = 1, x: X = {}): St3 => ({ light: "day", dof: 0, shadowR: 30, focus: [DEPOT, 1.4, 2.4], depot: { show }, people: ppl.map(([w, px, e]) => ({ ...P(w, DEPOT + px, 3.25, e, 0, { air: true }), p: [DEPOT + px, 0.42, 3.25] as V3 })), cam: mv(s, f, { pos: [DEPOT + 1.0 * dir, 2.7, -6.9], look: [DEPOT + 0.2 * dir, 1.45, 2.4], fov: 46 }, { pos: [DEPOT - 0.3 * dir, 2.6, -6.4], look: [DEPOT, 1.45, 2.4], fov: 46 }), ...x });
/** the control room: the four humans under their AIs' screens (`dead` = that screen is dark and nobody stands there) */
export const FOUR = (s: ShotDef, f: number, ex: Partial<Record<AI, Expr>> = {}, dead: AI[] = [], dir = 1, x: X = {}): St3 => ({ light: "day", dof: 0, shadowR: 34, focus: [CONTROL, 2, 2.6], dead, people: AIS.filter((a) => !dead.includes(a)).map((a) => P(a, CONTROL + SX[a] * 0.83, 2.6, ex[a] ?? "neutral")), cam: mv(s, f, { pos: [CONTROL + 0.8 * dir, 2.4, -5.9], look: [CONTROL + 0.15 * dir, 2.25, 3], fov: 46 }, { pos: [CONTROL - 0.2 * dir, 2.3, -5.4], look: [CONTROL, 2.25, 3], fov: 46 }), ...x });
/** one human under their AI's screen */
export const ONE = (a: AI, s: ShotDef, f: number, expr: Expr = "neutral", dir = 1, x: X = {}): St3 => { const px = CONTROL + SX[a]; return { light: "day", dof: 0, shadowR: 24, focus: [px, 2, 2.6], people: [P(a, px, 2.6, expr)], cam: mv(s, f, { pos: [px + 0.8 * dir, 1.9, -4.7], look: [px, 1.62, 3], fov: 43 }, { pos: [px + 0.1 * dir, 1.85, -4.1], look: [px, 1.6, 3], fov: 43 }), ...x }; };
/** a human (left) beside the notice board (right) in the control room or on a street */
export const LEAD = (who: string, s: ShotDef, f: number, b: Board, expr: Expr = "neutral", dir = 1, d?: Dist, x: X = {}): St3 => { const o: V3 = d ? at(d) : [DEPOT, 0, 0]; const q = (a1: number, b1: number, c1: number): V3 => add(o, a1, b1, c1), z = d ? 2 : -1; return { light: "day", dof: 0.12, shadowR: 30, focus: q(0, 1.8, z), board: { b, x: o[0] - 1.75, z: o[2] + z + 1.6 }, people: [{ ...P(who, 0, 0, expr, 1), p: q(3.1, G, z) }], depot: { show: [], tags: false },
  subjects: [["the board", q(-1.75, 3, z + 1.5), 0.4]], cam: mv(s, f, { pos: q(0.5 * dir, 2.2, z - 9.6), look: q(0.1, 2.28, z + 1), fov: 38 }, { pos: q(-0.3 * dir, 2.15, z - 9.1), look: q(0.1, 2.28, z + 1), fov: 38 }), ...x }; };
void L3; void AI_NAME; void TW; void TD;
/** two humans in the same hiding place */
export const DUO = (k: Kind, a: string, b: string, s: ShotDef, f: number, food: number, water: number, expr: Expr = "nervous", dir = 1, x: X = {}): St3 => ({ ...INSIDE(k, a, s, f, food, water, expr, dir), people: [P(a, ROOM + 2.7, 3, expr, -1), P(b, ROOM + 0.7, 3, expr, 1)], subjects: [[a, hd(ROOM + 2.7, 3), 0.3], [b, hd(ROOM + 0.7, 3), 0.3]], ...x });
/** a hiding place with nobody in it */
export const EMPTY = (k: Kind, s: ShotDef, f: number, food: number, water: number, items?: [Item, number, number, number?][], dir = 1, x: X = {}): St3 => ({ ...INSIDE(k, "claude", s, f, food, water, "neutral", dir, { items }), people: [], subjects: [], ...x });
