// The ambulance video's shot kit (16:9): the house camera moves and the shots a set can show. A story lists its cuts and a spec per
// cut; makeStory() poses them frame by frame. Cameras look toward +z, so world +x is screen LEFT; people stand at z 17.
import type { IsSt, Person3 } from "./world";
import type { V3, Place } from "./sets";
import type { MapSt } from "./city";
import type { Expr } from "../bridge/toon";
import type { Board } from "./paint";
import { AI, AIS } from "../endcrime/looks";
import { SHAKE, kickWave } from "../shared/shake";
export type { V3, Person3, Expr, Board, Place, MapSt };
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
/** the light each place is seen in, and the ambulances parked there */
export const LIT: Record<Place, "day" | "dusk" | "storm" | "night"> = { map: "day", room: "day", street: "day", station: "day", hospital: "day", hall: "day", tender: "day", powell: "day", lake: "day" };
export type Rig = { p: [number, number]; ry: number; on?: boolean };
const W2 = Math.PI / 2;
export const RIGS: Partial<Record<Place, Rig[]>> = { street: [{ p: [-4.6, 21.8], ry: W2 }], station: [{ p: [-7.6, 23.2], ry: Math.PI }, { p: [0, 23.6], ry: Math.PI }], hospital: [{ p: [5.2, 22.4], ry: W2 }, { p: [-4.6, 22.6], ry: W2 }], tender: [{ p: [-6.2, 21.6], ry: -W2 }], powell: [{ p: [8.5, 21.6], ry: W2 }], lake: [] };
const rg = (p: Place, table = false): X => ({ rigs: RIGS[p] ?? [], ...(p === "room" && table ? { map: { table: true, tint: "plain", amb: 0.9, places: true } } : {}) });

// ---------------- the map ----------------
/** a camera on the map: the place it looks at (km east, km north), how far away (metres of the picture), pitch and turn */
export type MC = { at: [number, number]; d: number; pitch?: number; yaw?: number; h?: number };
const mc = (c: MC): Shot => { const p = ((c.pitch ?? 50) * Math.PI) / 180, y = ((c.yaw ?? 0) * Math.PI) / 180, L: V3 = [-4 * c.at[0], c.h ?? 0, 30 + 4 * c.at[1] - 0.045 * c.d]; return { look: L, pos: [L[0] + c.d * Math.sin(y) * Math.cos(p), L[1] + c.d * Math.sin(p), L[2] - c.d * Math.cos(y) * Math.cos(p)], fov: 40 }; };
/** the whole city */
export const ALL: MC = { at: [0.2, 0.9], d: 68, pitch: 52 };
export const MAP = (s: ShotDef, f: number, a: MC, b: MC, m: MapSt, x: X = {}): St3 => { const c = mv(s, f, mc(a), mc(b)); return { light: "day", place: "map", map: m, dof: 0, shadowR: 46, focus: c.look, cam: c, ...x }; };
/** behind the map table of the dispatch room: some of the AIs (left to right), looking down at the city */
export const TABLE = (who: string[], ex: Expr[], s: ShotDef, f: number, m: MapSt, kAt = -1, dir = 1, x: X = {}): St3 => { const n = who.length, gap = n > 2 ? 1.75 : 2.3; return { light: "day", place: "room", dof: 0.1, shadowR: 30, focus: [0, 1.5, 17.5], map: { amb: 0.9, tint: "plain", ...m, table: true },
  people: who.map((q, i) => P(q, ((n - 1) / 2 - i) * gap, 18.35, ex[i] ?? ex[0])), subjects: who.map((q, i) => [q, hd(((n - 1) / 2 - i) * gap, 18.35), 0.3] as [string, V3, number]),
  cam: kick(mv(s, f, { pos: [1.2 * dir, 3.95, 9.3], look: [0, 1.25, 16.6], fov: 38 }, { pos: [-0.5 * dir, 3.8, 9.8], look: [0, 1.3, 16.6], fov: 38 }), f, kAt), ...x }; };

/** a set, wide: the whole world of a movie, nobody in it (or one AI small at the side) */
export const WIDE = (place: Place, s: ShotDef, f: number, dir = 1, x: X = {}): St3 => ({ light: LIT[place], place, ...rg(place, true), dof: 0, shadowR: 60, focus: [0, 2, 22],
  cam: mv(s, f, { pos: [5 * dir, 3.4, 3.6], look: [0.6 * dir, 4.0, 26], fov: 46 }, { pos: [2.2 * dir, 3.0, 5.6], look: [0, 3.8, 26], fov: 46 }), ...x });
/** low and slow across a set, looking up at it */
export const LOW = (place: Place, s: ShotDef, f: number, dir = 1, x: X = {}): St3 => ({ light: LIT[place], place, ...rg(place, true), dof: 0, shadowR: 60, focus: [0, 2, 22],
  cam: mv(s, f, { pos: [-6 * dir, 1.3, 9.5], look: [2 * dir, 4.6, 27], fov: 48 }, { pos: [-2.5 * dir, 1.5, 9.5], look: [2.6 * dir, 4.4, 27], fov: 48 }), ...x });
/** one thing in a set, close: `at` = the thing, `d` = how far away the camera ends */
export const ITEM = (place: Place, at: V3, d: number, s: ShotDef, f: number, dir = 1, x: X = {}): St3 => ({ light: LIT[place], place, ...rg(place), dof: 0.3, shadowR: 34, focus: at,
  cam: mv(s, f, { pos: [at[0] * 0.8 + 1.4 * dir, Math.max(1, at[1] + 0.3), at[2] - d * 1.18], look: at, fov: 40 }, { pos: [at[0] * 0.8 + 0.4 * dir, Math.max(1, at[1] + 0.15), at[2] - d], look: at, fov: 40 }), ...x });
/** an AI (left) beside the notice board (right), in a movie's world */
export const LEAD = (place: Place, a: string, s: ShotDef, f: number, b: Board, expr: Expr = "set", kAt = -1, dir = 1, x: X = {}): St3 => ({ light: LIT[place], place, ...rg(place), dof: 0.15, shadowR: 34, focus: [0, 1.8, 18],
  board: { b, x: -1.75, z: 18.6 }, people: [P(a, 2.85, 14.9, expr, 1)], subjects: [["the board", [-1.75, 3.0, 18.5], 0.4], [a, hd(2.85, 14.9), 0.3]],
  cam: kick(mv(s, f, { pos: [0.5 * dir, 2.2, 7.4], look: [0.1, 2.28, 18], fov: 38 }, { pos: [-0.3 * dir, 2.15, 7.9], look: [0.1, 2.28, 18], fov: 38 }), f, kAt), ...x });
/** the board alone in a set */
export const BOARDS = (place: Place, s: ShotDef, f: number, b: Board, kAt = -1, dir = 1, x: X = {}): St3 => ({ light: LIT[place], place, ...rg(place), dof: 0.1, shadowR: 34, focus: [0, 2.4, 18.4],
  board: { b, x: 0, z: 18.6 }, subjects: [["the board", [0, 3.0, 18.5], 0.4]],
  cam: kick(mv(s, f, { pos: [0.7 * dir, 2.1, 8.5], look: [0, 2.25, 18.4], fov: 36 }, { pos: [-0.4 * dir, 2.1, 9.1], look: [0, 2.25, 18.4], fov: 36 }), f, kAt), ...x });
/** one AI close up in a set */
export const CLOSE = (place: Place, a: string, s: ShotDef, f: number, expr: Expr, kAt = -1, dir = 1, x: X = {}): St3 => { const px = 0.9 * dir; return { light: LIT[place], place, ...rg(place), dof: 0.45, closeup: true, nosign: true, shadowR: 30, focus: [px, 1.5, 17],
  people: [P(a, px, 17, expr)], subjects: [[a, hd(px, 17), 0.3]], cam: kick(snap([0.2 * dir, 1.55, 12.3], [0.15 * dir, 1.32, 17], f, s.a, { fov: 38, roll: 0.012 * dir }), f, kAt), ...x }; };
/** one AI standing in a set, head to foot, the world round it */
export const STAND = (place: Place, a: string, s: ShotDef, f: number, expr: Expr, dir = 1, x: X = {}): St3 => ({ light: LIT[place], place, ...rg(place), dof: 0.1, shadowR: 40, focus: [1.6 * dir, 1.5, 17.5],
  people: [P(a, 1.7 * dir, 17.5, expr, -dir)], subjects: [[a, hd(1.7 * dir, 17.5), 0.3]], cam: mv(s, f, { pos: [-1.6 * dir, 1.9, 8.2], look: [0, 2.5, 20], fov: 44 }, { pos: [-0.4 * dir, 1.85, 9.2], look: [0, 2.4, 20], fov: 44 }), ...x });
/** two AIs side by side */
export const TWO = (place: Place, a: string, b: string, s: ShotDef, f: number, ea: Expr, eb: Expr, kAt = -1, dir = 1, x: X = {}): St3 => ({ light: LIT[place], place, ...rg(place), dof: 0.3, nosign: place === "station" || place === "room", shadowR: 30, focus: [0, 1.5, 17],
  people: [P(a, 1.15, 17, ea, 1), P(b, -1.15, 17, eb, -1)], subjects: [[a, hd(1.15, 17), 0.3], [b, hd(-1.15, 17), 0.3]],
  cam: kick(mv(s, f, { pos: [0.7 * dir, 1.75, 9.9], look: [0, 1.5, 17], fov: 38 }, { pos: [-0.3 * dir, 1.7, 10.5], look: [0, 1.5, 17], fov: 38 }), f, kAt), ...x });
/** all four in a row */
export const FOUR = (place: Place, s: ShotDef, f: number, ex: Partial<Record<AI, Expr>> = {}, kAt = -1, dir = 1, x: X = {}): St3 => ({ light: LIT[place], place, ...rg(place), dof: 0.2, shadowR: 34, focus: [0, 1.5, 16.5],
  people: AIS.map((q, i) => P(q, 3 - i * 2, 16.5, ex[q] ?? "set")), cam: kick(mv(s, f, { pos: [0.9 * dir, 2.0, 7.2], look: [0, 1.95, 16.5], fov: 42 }, { pos: [-0.4 * dir, 1.95, 7.9], look: [0, 1.95, 16.5], fov: 42 }), f, kAt), ...x });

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
export const FOLK = (place: Place, who: string[], ex: Expr[], s: ShotDef, f: number, dir = 1, x: X = {}): St3 => { const n = who.length, px = (i: number) => (n === 1 ? 0.8 * dir : 1.0 - 2.0 * i); return { light: LIT[place], place, ...rg(place), dof: 0.2, nosign: true, shadowR: 32, focus: [0, 1.5, 17],
  people: who.map((q, i) => P(q, px(i), 17, ex[i] ?? ex[0], n === 1 ? -dir : i ? 1 : -1)), subjects: who.map((q, i) => [q, hd(px(i), 17), 0.3] as [string, V3, number]),
  cam: mv(s, f, { pos: [-0.9 * dir, 1.8, 10.2], look: [0, 1.35, 17.4], fov: 30 }, { pos: [0.2 * dir, 1.75, 10.9], look: [0, 1.35, 17.4], fov: 30 }), ...x }; };
