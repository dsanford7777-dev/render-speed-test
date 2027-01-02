// The house video's shot kit (16:9): the camera moves and the kinds of picture. A story lists its cuts and a spec per cut;
// makeStory() turns that into the frame-by-frame specs View3D poses. Cameras stand near the origin and look toward +z, so
// world +x is screen LEFT. People stand on the gravel yard (z 16 to 21) in front of a house (front wall at z 24). Low camera
// shake (shared/shake.ts).
import type { IsSt, Person3, HousePose, PropName, Light } from "./world";
import type { V3 } from "./isets";
import type { HouseId } from "./data";
import type { Expr } from "../bridge/toon";
import type { Board } from "./paint";
import { AI, AIS } from "./looks";
import { SHAKE, kickWave } from "../shared/shake";
export type { V3, Person3, Expr, Board, HousePose };
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type St3 = IsSt & { light: Light; cam: Cam };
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
/** a house by its id with the parts its designer chose at that point: `1` = first draft, no mark = final */
export type Hs = HouseId | "claude1" | "gpt1" | "grok1" | "gemini1";
export const H = (h: Hs, x: Partial<HousePose> = {}): HousePose => { const id = h.replace("1", "") as HouseId, first = h.endsWith("1");
  return { id, stove: id === "claude" || id === "claude2" || id === "all" || (!first && (id === "gpt" || id === "grok")), solar: h === "grok1", shelter: id === "claude2" || id === "gpt" || id === "grok", ...x }; };
const base = (h: Hs | HousePose): HousePose => (typeof h === "string" ? H(h) : h);
type HX = Hs | HousePose;
/** a whole house from the front corner; `who` stand on the gravel beside the door */
export const HERO = (h: HX, s: ShotDef, f: number, who: [string, Expr][] = [], dir = 1, x: X = {}): St3 => ({ light: "day", houses: [base(h)], dof: 0, shadowR: 40, focus: [0, 1.6, 24],
  people: who.map(([p, e], i) => P(p, dir * (4.18 - i * 1.25), 19.6 + (i % 2) * 0.5, e, -dir)),
  cam: mv(s, f, { pos: [-6.4 * dir, 3.3, 10.6], look: [0.7 * dir, 1.9, 24], fov: 40 }, { pos: [-4.6 * dir, 3.0, 11.2], look: [0.5 * dir, 1.9, 24], fov: 40 }), ...x });
/** the same house from above with its roof off: the real rooms */
export const TOP = (h: HX, s: ShotDef, f: number, who: [string, Expr][] = [], dir = 1, x: X = {}): St3 => ({ light: "day", houses: [{ ...base(h), cut: true }], dof: 0, shadowR: 40, focus: [0, 0.6, 26],
  people: who.map(([p, e], i) => P(p, (dir > 0 ? 4.6 - i * 1.5 : -3.5 + i * 1.3), 21.3 - i * 0.2, e, -dir)),
  cam: mv(s, f, { pos: [-2.6 * dir, 9.8, 15.6], look: [0.35 * dir, 0.2, 25.7], fov: 35.5 }, { pos: [-1.0 * dir, 9.2, 16.2], look: [0.35 * dir, 0.2, 25.6], fov: 35.5 }), ...x });
/** TOP with the house lower in the frame, so a stamp at the top covers grass and not rooms */
export const TOPL = (h: HX, s: ShotDef, f: number, who: [string, Expr][] = [], dir = 1): St3 => TOP(h, s, f, who, dir, { cam: mv(s, f, { pos: [-2.6 * dir, 10.0, 15.4], look: [0.35 * dir, 0.2, 26.7], fov: 37 }, { pos: [-1.0 * dir, 9.4, 16.0], look: [0.35 * dir, 0.2, 26.6], fov: 37 }) });
/** several houses side by side from the air, each designer before its own */
export const ROW = (hs: Hs[], s: ShotDef, f: number, dir = 1, x: X = {}): St3 => { const n = hs.length, st = 10.4, X0 = ((n - 1) * st) / 2; return { light: "day", houses: hs.map((h, i) => H(h, { x: X0 - i * st })), dof: 0, shadowR: 60, focus: [0, 1, 24],
  people: hs.filter((h) => h !== "con" && h !== "all").map((h) => P(h.replace("1", ""), X0 - hs.indexOf(h) * st - 1.6, 20.6, "set", 0, { extra: true, s: 1.25 })),
  cam: mv(s, f, { pos: [6 * dir, 10.5, -3.4 - (n - 4) * 5], look: [0.4 * dir, 0.2, 25], fov: 48 }, { pos: [2 * dir, 9.6, -2.2 - (n - 4) * 5], look: [0, 0.2, 25], fov: 48 }), ...x }; };
/** a person (left) beside the notice board (right), a house behind */
export const LEAD = (who: string, h: HX | null, s: ShotDef, f: number, b: Board, expr: Expr = "set", kAt = -1, dir = 1, x: X = {}): St3 => ({ light: "day", houses: h ? [{ ...base(h), x: 3.6, z: 27 }] : [], dof: 0.15, shadowR: 34, focus: [0, 1.8, 18],
  board: { b, x: -1.75, z: 18.6 }, people: [P(who, 3.1, 16.9, expr, 1)], subjects: [["the board", [-1.75, 3.0, 18.5], 0.4], [who, hd(3.1, 16.9), 0.3]],
  cam: kick(mv(s, f, { pos: [0.5 * dir, 2.2, 7.4], look: [0.1, 2.28, 18], fov: 38 }, { pos: [-0.3 * dir, 2.15, 7.9], look: [0.1, 2.28, 18], fov: 38 }), f, kAt), ...x });
/** the board in the middle, two people at its sides */
export const BOARDS = (pair: [string, string], s: ShotDef, f: number, b: Board, expr: Expr = "neutral", kAt = -1, dir = 1, x: X = {}): St3 => ({ light: "day", dof: 0.1, shadowR: 34, focus: [0, 2.4, 18.4],
  board: { b, x: 0, z: 18.6 }, people: [P(pair[0], 3.95, 17.6, expr, 1), P(pair[1], -3.95, 17.6, expr, -1)], subjects: [["the board", [0, 3.0, 18.5], 0.4]],
  cam: kick(mv(s, f, { pos: [0.7 * dir, 2.1, 7.7], look: [0, 2.32, 18.4], fov: 37.8 }, { pos: [-0.4 * dir, 2.1, 8.2], look: [0, 2.32, 18.4], fov: 37.8 }), f, kAt), ...x });
/** one person close up, a house soft behind them */
export const CLOSE = (who: string, h: HX | null, s: ShotDef, f: number, expr: Expr, kAt = -1, dir = 1, x: X = {}): St3 => { const p: V3 = [0.9 * dir, G, 17]; return { light: "day", houses: h ? [{ ...base(h), x: -2.4 * dir, z: 25 }] : [], dof: 0.5, closeup: true, shadowR: 30, focus: [p[0], 1.5, 17],
  people: [P(who, p[0], 17, expr)], subjects: [[who, hd(p[0], 17), 0.3]], cam: kick(snap([0.2 * dir, 1.55, 12.3], [0.15 * dir, 1.32, 17], f, s.a, { fov: 38, roll: 0.012 * dir }), f, kAt), ...x }; };
/** two people side by side */
export const TWO = (a: string, b: string, h: HX | null, s: ShotDef, f: number, ea: Expr, eb: Expr, kAt = -1, dir = 1, x: X = {}): St3 => ({ light: "day", houses: h ? [{ ...base(h), x: 0, z: 25 }] : [], dof: 0.35, shadowR: 30, focus: [0, 1.5, 17],
  people: [P(a, 1.15, 17, ea, 1), P(b, -1.15, 17, eb, -1)], subjects: [[a, hd(1.15, 17), 0.3], [b, hd(-1.15, 17), 0.3]],
  cam: kick(mv(s, f, { pos: [0.7 * dir, 1.75, 9.9], look: [0, 1.5, 17], fov: 38 }, { pos: [-0.3 * dir, 1.7, 10.5], look: [0, 1.5, 17], fov: 38 }), f, kAt), ...x });
/** up to five people in one row before a house */
export const LINE = (who: string[], h: HX | null, s: ShotDef, f: number, ex: Partial<Record<string, Expr>> | Expr = "set", kAt = -1, dir = 1, x: X = {}): St3 => { const n = who.length, st = n > 4 ? 1.6 : 1.9; return { light: "day", houses: h ? [{ ...base(h), z: 25 }] : [], dof: 0.25, shadowR: 34, focus: [0, 1.5, 16.5],
  people: who.map((q, i) => P(q, ((n - 1) / 2 - i) * st, 16.5, typeof ex === "string" ? ex : ex[q] ?? "set")), cam: kick(mv(s, f, { pos: [0.9 * dir, 2.0, 7.2], look: [0, 1.75, 16.5], fov: 42 }, { pos: [-0.4 * dir, 1.95, 7.9], look: [0, 1.75, 16.5], fov: 42 }), f, kAt), ...x }; };
export const FOUR = (h: HX | null, s: ShotDef, f: number, ex: Partial<Record<string, Expr>> | Expr = "set", kAt = -1, dir = 1, x: X = {}) => LINE([...AIS], h, s, f, ex, kAt, dir, x);
/** the big thermometer (right), the house (left) and whoever is living through it */
export const THERMO = (h: HX, s: ShotDef, f: number, v: number, who: [string, Expr][], dir = 1, x: X = {}): St3 => ({ light: "day", houses: [{ ...base(h), x: 2.6, z: 25 }], dof: 0, shadowR: 40, focus: [0, 2.4, 19], thermo: { v, x: -3.2, z: 19.4 },
  people: who.map(([p, e], i) => P(p, 3.6 - i * 1.5, 18.2, e)), subjects: [["the thermometer", [-3.2, 5.0, 19.3], 0.4]],
  cam: mv(s, f, { pos: [0.9 * dir, 2.5, 5.0], look: [0, 2.75, 19], fov: 38 }, { pos: [-0.3 * dir, 2.4, 5.8], look: [0, 2.75, 19], fov: 38 }), ...x });
/** one big object (right) and a person or two beside it (left) */
export const THING = (p: PropName, h: HX | null, s: ShotDef, f: number, who: [string, Expr][], dir = 1, x: X = {}, px = -1.3): St3 => ({ light: "day", houses: h ? [{ ...base(h), x: 3.2, z: 27 }] : [], dof: 0.1, shadowR: 32, focus: [0, 1.4, 18], props: [{ p, x: px, z: 18 }],
  people: who.map(([q, e], i) => P(q, 1.5 + i * 1.35, 17.3 + i * 0.2, e, 1)), subjects: who.map(([q], i) => [q, hd(1.5 + i * 1.35, 17.3 + i * 0.2), 0.4] as [string, V3, number]),
  cam: mv(s, f, { pos: [0.9 * dir, 1.95, 8.9], look: [0.05, 1.45, 18], fov: 38 }, { pos: [-0.3 * dir, 1.85, 9.5], look: [0.05, 1.45, 18], fov: 38 }), ...x });
/** a wall being framed or painted by two people */
export const WORK = (p: "frame" | "paint", s: ShotDef, f: number, who: [string, Expr][], dir = 1, x: X = {}): St3 => ({ light: "day", dof: 0, shadowR: 32, focus: [0, 1.4, 18], props: [{ p, x: 0, z: 18.4 }],
  people: who.map(([q, e], i) => { const px = i ? -1.25 : 1.35, up = 1.75 + 0.22 * Math.sin((f - s.a) * 0.16 + i * 2); return P(q, px, 17.5, e, 0, { hw: [[px + (i ? 0.62 : -0.62), up, 17.7]] }); }),
  cam: mv(s, f, { pos: [1.2 * dir, 1.9, 10.2], look: [0, 1.4, 18], fov: 38 }, { pos: [-0.2 * dir, 1.8, 10.8], look: [0, 1.4, 18], fov: 38 }), ...x });
/** along the row of small sample buildings, from number i0 to number i1; `who` stand between them */
export const MENU = (s: ShotDef, f: number, i0: number, i1: number, who: [string, number, Expr][] = [], x: X = {}): St3 => { const X0 = (i: number) => (3 - i) * 3.3; return { light: "day", dof: 0, shadowR: 40, focus: [X0((i0 + i1) / 2), 1, 19], props: [{ p: "menu", x: 0, z: 19 }],
  people: who.map(([q, i, e]) => P(q, X0(i), 18.1, e, 0)), cam: mv(s, f, { pos: [X0(i0), 2.5, 9.8], look: [X0(i0), 1.35, 19], fov: 38 }, { pos: [X0(i1), 2.4, 9.9], look: [X0(i1), 1.35, 19], fov: 38 }), ...x }; };
/** half a house arrives on a truck */
export const TRUCK = (s: ShotDef, f: number, who: [string, Expr][], x: X = {}): St3 => { const u = smooth((f - s.a) / Math.min(50, s.b - s.a)); return { light: "day", dof: 0, shadowR: 46, focus: [0, 1.6, 19], props: [{ p: "truck", x: -2.6 + 2.6 * u, z: 20 }], people: who.map(([q, e], i) => P(q, -5.5 - i * 1.05, 17.9, e, -1)),
  cam: mv(s, f, { pos: [0.6, 2.4, 5.2], look: [-0.45, 1.95, 19], fov: 44 }, { pos: [-0.2, 2.3, 5.8], look: [-0.55, 1.95, 19], fov: 44 }), ...x }; };
/** two piles of money; h = their heights */
export const CASH = (s: ShotDef, f: number, a: [number, string], b: [number, string] | null, who: [string, Expr][], dir = 1, x: X = {}): St3 => ({ light: "day", dof: 0.1, shadowR: 32, focus: [0, 1.4, 18], cash: [{ h: a[0], label: a[1], x: 1.0, z: 18 }, ...(b ? [{ h: b[0], label: b[1], x: -1.6, z: 18 }] : [])],
  people: who.map(([q, e], i) => P(q, i ? -3.7 : 3.1, 17.8, e, i ? -1 : 1)), cam: mv(s, f, { pos: [0.8 * dir, 2.0, 8.6], look: [-0.2, 1.5, 18], fov: 38 }, { pos: [-0.4 * dir, 1.9, 9.2], look: [-0.2, 1.5, 18], fov: 38 }), ...x });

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
