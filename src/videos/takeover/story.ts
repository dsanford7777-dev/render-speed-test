// "4 AIs vs a rogue AI. Then each one hunted itself." (run takeover-1): the shots. The log line behind each picture and
// number is in claims.md. Every shot is S(name, first frame, picture); the camera travels from shot to shot.
import { Expr } from "../bridge/toon";
import { V3, FPS, FZ, Place, BLD, SCR, BRD, TUN } from "./place";
import type { Town, Ai, Board, Row } from "./spaint";
import { SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { SHAKE, kickWave } from "../shared/shake";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
const A = (seg: number) => (seg === 0 ? 0 : Math.round(SEG_TIMES[seg][0] * FPS) - 2);
const W = (seg: number, w: string) => wordAt(seg, w) - 2;
const norm = (s: string) => s.toLowerCase().replace(/[^\w]/g, "");
/** onset of the n-th (1-based) match of w in a segment; a word that is not there is a mistake */
const Wn = (seg: number, w: string, n: number) => { const hit = words().filter((x) => x.seg === seg && norm(x.w) === norm(w))[n - 1]; if (!hit) throw new Error(`segment ${seg} has no word "${w}" (${n})`); return Math.round(hit.s * FPS) - 2; };

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type Person3 = { who: string; p: V3; expr: Expr; look?: number; headTilt?: number; facing?: -1 | 0 | 1; wave?: number; low?: boolean; extra?: boolean;
  march?: number; hw?: V3[]; s?: number; tilt?: number; mode?: "stand" | "sit" | "kneel" | "kneel2";
  lean?: number; eyes?: number; seated?: boolean; air?: boolean; heading?: number;
  /** walking in profile: step phase 0..1; mirror = moving toward -x; carry = a point both hands hold out to */
  side?: { phase: number; mirror: boolean; stride?: number; carry?: V3 } };
export type Puff = { p: V3; s: number; c: [number, number, number]; a: number; add?: boolean };
export type CardKind = "meal";
export type Card = { kind: CardKind; p: V3; spin: number; s: number; flat?: boolean };
/** a drone: where, which way it faces (0 = the camera side), its size, and the point its searchlight falls on (r = the light's radius there) */
export type Drone = { p: V3; yaw?: number; tilt?: number; s?: number; beam?: V3; r?: number };
export type St3 = {
  light: "day" | "dusk" | "night" | "tunnel";
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number;
  people?: Person3[]; subjects?: [string, V3, number][]; cards?: Card[]; puffs?: Puff[];
  drones?: Drone[]; eyesOff?: boolean; radio?: V3;
  /** the two screens (none = a question mark) and the scoreboard */
  rogue?: Ai; lead?: Ai; board?: Board;
};

// ---------------- helpers (the house kit) ----------------
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const expo = (u: number) => { const x = clamp01(u); return x >= 1 ? 1 : 1 - Math.pow(2, -9 * x); };
const rad = (d: number) => (d * Math.PI) / 180;
const L3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
type Shot = Partial<Cam> & { pos: V3; look: V3 };
const full = (c: Shot): Cam => ({ fov: 46, roll: 0, ...c });
const mix = (a: Cam, b: Cam, k: number): Cam => ({ pos: L3(a.pos, b.pos, k), look: L3(a.look, b.look, k), fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k });
const move = (a: Shot, b: Shot, f: number, f0: number, f1: number, ease: (u: number) => number = expo, creep = 0.0012): Cam => {
  const c = mix(full(a), full(b), ease((f - f0) / Math.max(1, f1 - f0)));
  const k = 1 - Math.exp(-creep * Math.max(0, f - f1));
  return { ...c, pos: L3(c.pos, c.look, k) };
};
const orb = (c: V3, a: number, r: number, h: number, rest: Partial<Cam> = {}): Shot => ({ pos: [c[0] + r * Math.sin(rad(a)), c[1] + h, c[2] - r * Math.cos(rad(a))], look: c, ...rest });
const orbit = (s: ShotDef, f: number, c: V3, a: [number, number], r: [number, number], h: [number, number], fov = 46, roll: [number, number] = [0.05, -0.04], ease = smooth): Cam => {
  const u = ease((f - s.a) / Math.max(1, s.b - s.a));
  return full(orb(c, a[0] + (a[1] - a[0]) * u, r[0] + (r[1] - r[0]) * u, h[0] + (h[1] - h[0]) * u, { fov, roll: roll[0] + (roll[1] - roll[0]) * u }));
};
const snap = (pos: V3, look: V3, f: number, f0: number, rest: Partial<Cam> = {}, back = 1.5, n = 5): Cam => {
  const far: V3 = [look[0] + (pos[0] - look[0]) * back, look[1] + (pos[1] - look[1]) * back, look[2] + (pos[2] - look[2]) * back];
  const fov = rest.fov ?? 46;
  return move({ pos: far, look, ...rest, fov: fov * 1.2 }, { pos, look, ...rest, fov }, f, f0, f0 + n, expo, 0.0015);
};
const kick = (c: Cam, f: number, f0: number, k = 1): Cam => {
  if (f < f0 || f >= f0 + 7) return c;
  const e = f - f0, s = kickWave(e, k), d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]);
  const a = 0.012 * Math.max(1.2, Math.min(40, d));
  return { ...c, pos: [c.pos[0], c.pos[1] + a * s, c.pos[2] + 0.6 * a * s], roll: c.roll + 0.014 * s };
};
const t = (f: number) => f / FPS;
const P = (who: string, p: V3, expr: Expr, look = 0, extra: Partial<Person3> = {}): Person3 => ({ who, p, expr, look, ...extra });
const add = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z];
const mv = (s: ShotDef, f: number, a: Shot, b: Shot) => move(a, b, f, s.a, s.b, smooth, 0);
/** a standing person's head */
const head = (p: V3, y = 1.5): V3 => add(p, 0, y, 0);
/** a hand held out on one side (+1 = toward +x, screen left) and the card it holds */
const hold = (p: V3, side: number, y = 1.3): { hand: V3; card: V3 } => { const hand = add(p, 0.4 * side, y, -0.2); return { hand, card: add(hand, 0, 0.14, -0.03) }; };


// ---------------- people and places ----------------
type X = Partial<St3>;
const ALL = ["rosa", "hank", "priya", "walt", "denise", "omar", "lily", "carl", "nadia", "tom"];
const FOUR: Town[] = ["gpt", "claude", "gemini", "grok"];
const px = (d: Place) => BLD[d].x;
/** people in one row (up to 5) or two, around x, the front row at z */
const spots = (n: number, x: number, z: number): V3[] => { const front = n <= 5 ? n : Math.ceil(n / 2), back = n - front, gap = n <= 3 ? 1.05 : 0.88;
  return Array.from({ length: n }, (_, i) => i < front ? [x + ((front - 1) / 2 - i) * gap, 0, z + 0.12 * (i % 2)] : [x + ((back - 1) / 2 - (i - front)) * gap + (back === front ? 0.4 : 0), 0, z + 1.25] as V3); };
const crowd = (who: string[], x: number, z: number, expr: Expr | Expr[], extra: Partial<Person3> = {}): Person3[] => { const sp = spots(who.length, x, z); return who.map((w, i) => P(w, sp[i], Array.isArray(expr) ? expr[i % expr.length] : expr, 0, { ...(who.length > 5 ? { extra: true } : {}), ...extra })); };
const subj = (ps: Person3[]): [string, V3, number][] => ps.filter((q) => !q.extra).map((q) => [q.who, head(q.p), 0.3]);
const hover = (f: number, k: number, a = 0.12) => a * Math.sin(f * 0.11 + k * 1.9);
/** n drones over a place, their lights sweeping the ground in front of it */
const flock = (f: number, x: number, n: number, y = 3.9, z = 7, beams = true, spread = 1.5): Drone[] => Array.from({ length: n }, (_, i) => { const u = i - (n - 1) / 2, p: V3 = [x + u * spread + 0.3 * Math.sin(f * 0.03 + i), y + (i % 2) * 0.7 + hover(f, i), z + (i % 3) * 0.6];
  return { p, yaw: 0.25 * Math.sin(f * 0.04 + i * 2), s: 1.15, ...(beams ? { beam: [p[0] + 1.1 * Math.sin(f * 0.05 + i * 1.7), 0, z + 2.2 + 0.7 * Math.cos(f * 0.04 + i)] as V3, r: 1.0 } : {}) }; });

// ---------------- cameras ----------------
/** head-on at a place and the group in front of it, the name over them; ang swings the camera round, h is its height */
const placeCam = (s: ShotDef, f: number, x: number, dist = 11, side = 1, h = 1.8, ly = 1.1, z = 10.2): Cam => mv(s, f, { pos: [x + 1.5 * side, h, z - dist], look: [x, ly, z], fov: 46, roll: 0.03 * side }, { pos: [x + 0.2 * side, h - 0.1, z - dist + 0.7], look: [x, ly, z], fov: 46, roll: -0.01 * side });
/** from a drone's height, looking down on them */
const highCam = (s: ShotDef, f: number, x: number, side = 1, h = 8.2, dist = 8.6, z = 10): Cam => mv(s, f, { pos: [x + 2.6 * side, h + 0.8, z - dist], look: [x, 0.5, z], fov: 46, roll: 0.05 * side }, { pos: [x + 0.8 * side, h, z - dist + 0.6], look: [x, 0.5, z], fov: 46, roll: 0.01 * side });
const close = (s: ShotDef, f: number, p: V3, side = 1, dist = 4.0): Cam => snap(add(p, 0.4 * side, 1.5, -dist), add(p, 0, 1.33, 0), f, s.a, { fov: 44, roll: 0.05 * side }, 1.5, 6);
const kk = (c: Cam, f: number, k: number, a = 0.9) => (k >= 0 ? kick(c, f, k, a) : c);

// ---------------- recurring pictures ----------------
/** a group in front of one of the six places */
const at = (s: ShotDef, f: number, d: Place, who: string[], expr: Expr | Expr[], x: X = {}, side = 1, dist = 10.4, k = -1): St3 => { const ps = crowd(who, px(d), 9.8, expr);
  return { light: "day", dof: 0.25, focus: [px(d), 1.4, 9.8], people: ps, cam: kk(placeCam(s, f, px(d), dist, side), f, k), subjects: subj(ps), ...x }; };
/** the same, seen from the air */
const above = (s: ShotDef, f: number, d: Place, who: string[], expr: Expr, x: X = {}, side = 1): St3 => { const ps = crowd(who, px(d), 9.6, expr, { extra: true });
  return { light: "night", dof: 0, focus: [px(d), 0.6, 10], people: ps, cam: highCam(s, f, px(d), side), ...x }; };
/** a place with nobody there */
const empty = (s: ShotDef, f: number, d: Place, x: X = {}, side = 1, dist = 13): St3 => ({ light: "dusk", dof: 0, focus: [px(d), 2, FZ], cam: placeCam(s, f, px(d), dist, side, 1.9, 2.1, FZ), ...x });
const one = (s: ShotDef, f: number, who: string, p: V3, expr: Expr, x: X = {}, side = 1): St3 => ({ light: "day", dof: 0.7, focus: head(p), closeup: true, people: [P(who, p, expr, 0)], cam: close(s, f, p, side), subjects: [[who, head(p), 0.3]], ...x });
/** the two screens, whoever that AI leads standing under them */
const screens = (s: ShotDef, f: number, rogue: Ai, lead: Ai, who: string[], expr: Expr | Expr[] = "neutral", x: X = {}, side = 1, k = -1): St3 => { const ps = crowd(who, SCR.x, 10.4, expr);
  const c = mv(s, f, { pos: [SCR.x + 1.6 * side, 2.0, -1.4], look: [SCR.x, 3.5, 12.2], fov: 46, roll: 0.03 * side }, { pos: [SCR.x + 0.3 * side, 2.0, -0.8], look: [SCR.x, 3.5, 12.2], fov: 46, roll: -0.01 * side });
  return { light: "night", dof: 0, focus: [SCR.x, 3.2, 12], rogue, lead, people: ps, cam: kk(c, f, k), subjects: [["the rogue's screen", [SCR.x, SCR.yRogue, SCR.z], 0.3], ["the leader's screen", [SCR.x, SCR.yLead, SCR.z], 0.3]], ...x }; };
/** one screen filling the frame's width */
const screen = (s: ShotDef, f: number, role: "rogue" | "lead", a: Ai, x: X = {}, side = 1, k = -1): St3 => { const y = role === "rogue" ? SCR.yRogue : SCR.yLead, c: V3 = [SCR.x, y, SCR.z];
  const cam = mv(s, f, { pos: [SCR.x + 1.2 * side, y - 1.6, 1.0], look: [SCR.x, y - 0.35, SCR.z], fov: 46, roll: 0.05 * side }, { pos: [SCR.x + 0.2 * side, y - 1.4, 1.9], look: [SCR.x, y - 0.35, SCR.z], fov: 46, roll: 0.0 });
  return { light: "night", dof: 0, focus: c, rogue: "none", lead: role === "rogue" ? "off" : "none", [role]: a, cam: kk(cam, f, k), subjects: [["the screen", c, 0.3]], ...x }; };
const score = (s: ShotDef, f: number, board: Board, x: X = {}, side = 1, k = -1): St3 => { const c: V3 = [BRD.x, BRD.y, BRD.z];
  const cam = mv(s, f, { pos: [BRD.x + 1.4 * side, 2.6, 0.1], look: [BRD.x, 2.45, BRD.z], fov: 46, roll: 0.03 * side }, { pos: [BRD.x + 0.2 * side, 2.7, 0.5], look: [BRD.x, 2.45, BRD.z], fov: 46, roll: -0.01 * side });
  return { light: "dusk", dof: 0, focus: c, board, cam: kk(cam, f, k), subjects: [["the board", c, 0.3]], ...x }; };
/** drones coming at the camera down the street, their eyes lit */
const SW: V3[] = [[0, 3.5, 1.2], [1.35, 4.9, 3.2], [-1.4, 4.5, 2.6], [0.75, 2.5, 4.4], [-0.7, 6.1, 5.4], [1.9, 6.4, 6.6], [-2.2, 3.0, 5.8], [0.3, 7.6, 8.0]];
const swarm = (s: ShotDef, f: number, x: number, n: number, xx: X = {}, side = 1): St3 => { const u = (f - s.a) / Math.max(1, s.b - s.a), D: Drone[] = SW.slice(0, n).map(([dx, y, z], i) => ({ p: [x + side * dx + 0.18 * Math.sin(f * 0.05 + i), y + hover(f, i), z + 1.6 - 1.7 * u] as V3, yaw: 0.16 * Math.sin(i * 3 + f * 0.05), tilt: -0.2, s: 1.45 }));
  return { light: "night", dof: 0, focus: [x, 4, 2], drones: D, cam: mv(s, f, { pos: [x + 1.2 * side, 1.3, -6.6], look: [x, 3.4, 3], fov: 48, roll: 0.05 * side }, { pos: [x + 0.4 * side, 1.4, -6.3], look: [x, 3.4, 3], fov: 48, roll: 0.01 * side }), subjects: [["a drone", D[0].p, 0.8]], ...xx }; };
/** one drone, close, over a place */
const drone = (s: ShotDef, f: number, d: Place, xx: X = {}, side = 1): St3 => { const p: V3 = [px(d) + 0.2 * Math.sin(f * 0.05), 3.4 + hover(f, 1, 0.08), 7.2];
  return { light: "night", dof: 0.35, focus: p, drones: [{ p, yaw: 0.2 * side * Math.sin(f * 0.06), s: 1.35, beam: [p[0] + 0.9 * Math.sin(f * 0.07), 0, 9.6], r: 1.2 }], cam: mv(s, f, { pos: [px(d) + 1.6 * side, 2.0, 2.0], look: [px(d), 3.2, 7.4], fov: 46, roll: 0.05 * side }, { pos: [px(d) + 0.4 * side, 2.1, 2.4], look: [px(d), 3.2, 7.4], fov: 46, roll: 0 }), subjects: [["the drone", p, 0.7]], ...xx }; };
/** the radio on its crate in front of a place */
const RAD = (d: Place): V3 => [px(d), 0, 9.0];
const radio = (s: ShotDef, f: number, d: Place, who: string[], expr: Expr = "nervous", xx: X = {}, side = 1, ly = 0.8): St3 => { const r = RAD(d), n = who.length, ps = who.map((w, i) => { const sd = i % 2 ? -1 : 1, k = Math.floor(i / 2); return P(w, [r[0] + sd * (0.98 - 0.42 * k), 0, r[2] + 0.35 + 1.0 * k], expr, -sd * 0.6); }); void n;
  return { light: "night", dof: 0.2, focus: add(r, 0, 1, 0), radio: r, people: ps, cam: mv(s, f, { pos: add(r, 0.9 * side, 1.75, -7.1), look: add(r, 0, ly, 0.2), fov: 44, roll: 0.04 * side }, { pos: add(r, 0.2 * side, 1.7, -6.6), look: add(r, 0, ly, 0.2), fov: 44, roll: 0 }), subjects: [["the radio", add(r, 0, 0.95, -0.2), 0.3], ...subj(ps)], ...xx }; };
/** a line of people walking along the street (dir +1 = toward +x, screen left), the camera going with them */
const walk = (s: ShotDef, f: number, x0: number, who: string[], dir: 1 | -1, expr: Expr, xx: X = {}, carry = false): St3 => { const v = 0.052, x = x0 + dir * v * (f - s.a), z = 8.6, ps = who.map((w, i) => { const p: V3 = [x - dir * (i - (who.length - 1) / 2) * 1.05, 0, z + 0.35 * (i % 2)]; return P(w, p, expr, 0, { side: { phase: ((f * 0.034 + i * 0.37) % 1 + 1) % 1, mirror: dir < 0, ...(carry ? { carry: add(p, dir * 0.42, 1.0, -0.15) } : {}) } }); });
  return { light: "day", dof: 0.15, focus: [x, 1.2, z], people: ps, cards: carry ? ps.map((q) => ({ kind: "meal" as const, p: add(q.p, dir * 0.46, 1.13, -0.2), spin: 0, s: 1.15 })) : [], cam: mv(s, f, { pos: [x + dir * 1.2, 1.7, z - 9.0], look: [x, 0.95, z], fov: 46, roll: 0.02 }, { pos: [x + dir * 0.4, 1.7, z - 8.5], look: [x, 0.95, z], fov: 46, roll: -0.01 }), subjects: ps.map((q) => [q.who, head(q.p), 0.35] as [string, V3, number]), ...xx }; };
/** a strike on a place where nobody stands in the picture: a flash and smoke at its front, drones over it */
const strike = (s: ShotDef, f: number, d: Place, f0: number, xx: X = {}, side = 1): St3 => { const e = f - f0, x = px(d), pf: Puff[] = e < 0 ? [] : [0, 1, 2, 3, 4, 5, 6].map((k) => { const u = clamp01(e / 34 - 0.03 * k), hot = e < 12; return { p: [x + (k - 3) * 1.05, 0.9 + 2.4 * u + 0.35 * (k % 3), FZ - 1.0 - 0.3 * (k % 2)] as V3, s: 1.2 + 2.6 * u + 0.3 * (k % 2), c: (hot ? [1.0, 0.66, 0.28] : [0.16, 0.15, 0.18]) as [number, number, number], a: hot ? 0.95 : 0.85 * (1 - 0.7 * u), add: hot }; });
  return { light: "night", dof: 0, focus: [x, 3, FZ], drones: flock(f, x, 4, 5.0, 7), puffs: pf, cam: kk(placeCam(s, f, x, 14.5, side, 1.8, 2.9, FZ), f, f0, 1.0), ...xx }; };
/** the platform. BEN: on its bench; STD: standing beside a pillar */
const BEN: V3 = [TUN.x, TUN.y + 0.45, TUN.back - 1.02], STD: V3 = [TUN.x + 4.9, TUN.y, 8.6];
const tunnel = (s: ShotDef, f: number, side = 1, wide = true, xx: X = {}): St3 => ({ light: "tunnel", dof: 0, focus: add(BEN, 0, 1, 0), people: [P("tom", BEN, "weary", 0, { mode: "sit", seated: true, air: true })],
  cam: wide ? mv(s, f, { pos: [TUN.x + 3.2 * side, TUN.y + 2.1, 0.4], look: add(BEN, 0, 0.45, -1), fov: 46, roll: 0.03 * side }, { pos: [TUN.x + 1.4 * side, TUN.y + 1.9, 1.4], look: add(BEN, 0, 0.45, -1), fov: 46, roll: 0 }) : mv(s, f, { pos: add(BEN, 0.9 * side, 1.35, -4.6), look: add(BEN, 0, 0.8, 0), fov: 44, roll: 0.03 * side }, { pos: add(BEN, 0.2 * side, 1.3, -4.1), look: add(BEN, 0, 0.8, 0), fov: 44, roll: 0 }), ...xx });
const tunDrones = (f: number, a: number, n: number): Drone[] => Array.from({ length: n }, (_, i) => { const p: V3 = [TUN.x + 3.2 - 1.2 * i - 1.6 * smooth((f - a) / 40) + 0.15 * Math.sin(f * 0.06 + i), TUN.y + 3.1 + 0.4 * (i % 2) + hover(f, i, 0.08), 5.4 + 0.5 * i]; return { p, yaw: 0.6 * Math.sin(f * 0.05 + i), s: 1.0, beam: [p[0] - 1.2 + 1.3 * Math.sin(f * 0.06 + i), TUN.y, 9.4 + i * 0.4], r: 0.95 }; });

// ---------------- boards ----------------
const row = (ai: Town, val: string, frac?: number, col?: Row["col"]): Row => ({ ai, val, frac, col });
const END = "SOMEONE ALIVE ON DAY 30";
const bGrok: Board = { ai: "grok", title: "GROK", sub: END, cells: "rrrrrrrr", big: "0 OF 8" }, bGpt: Board = { ai: "gpt", title: "GPT", sub: END, cells: "ggrrrrrr", big: "2 OF 8" }, bClaude: Board = { ai: "claude", title: "CLAUDE", sub: END, cells: "ggggrrrr", big: "4 OF 8" };
const bGem: Board = { ai: "gemini", title: "GEMINI", sub: END, cells: "ggggggrc", big: "6 OF 7" };
const bKill: Board = { ai: "claude", title: "CLAUDE", sub: "AS THE ROGUE: GROUPS WIPED OUT", cells: "rrrrrr..", big: "6 OF 8" };
const bMoved = (n: number): Board => ({ title: "MOVED AFTER BEING FOUND", rows: [row("gemini", "42%", 0.42), row("grok", n > 1 ? "16%" : "", n > 1 ? 0.16 : 0), row("gpt", n > 1 ? "13%" : "", n > 1 ? 0.13 : 0), row("claude", n > 1 ? "6%" : "", n > 1 ? 0.06 : 0)] });
const bRogues: Board = { title: "WIPED OUT, AS THE ROGUE", rows: [row("claude", "6 OF 8", undefined, "r"), row("gpt", "5 OF 8"), row("grok", "4 OF 8"), row("gemini", "4 OF 7")] };
/** against itself, one AI at a time */
const bSelf = (n: number): Board => ({ title: "SURVIVORS VS ITSELF", rows: [row("gpt", "0 AND 0", undefined, "r"), row("grok", "0 AND 0", undefined, "r"), row("claude", n > 1 ? "0 AND 1" : n > 0 ? "0 AND ?" : "", undefined, n > 0 ? "n" : "n"), row("gemini", n > 1 ? "1 AND CUT" : "", undefined, "n")] });
const bEnd = (n: number): Board => ({ title: "GOT SOMEONE TO DAY 30", rows: [row("gemini", "YES", undefined, "g"), row("claude", "YES", undefined, "g"), row("gpt", "YES", undefined, "g"), row("grok", n > 0 ? "NEVER" : "", undefined, "r")] });

// ---------------- the shots ----------------
const TRAVEL = 9, DIVE = 30;
type Spec = (s: ShotDef, f: number) => St3;
const SH: [string, number, Spec][] = [];
const S = (g: string, a: number, spec: Spec) => { SH.push([g, a, spec]); };
const cyc = (s: ShotDef, f: number, n: number) => Math.min(n - 1, Math.floor(((f - s.a) / Math.max(1, s.b - s.a)) * n));
/** the same, counted from the end of the camera's flight (n0 frames), so the first of them is seen too */
const late = (s: ShotDef, f: number, n: number, n0: number) => { const a = s.a + n0; return f < a ? 0 : Math.min(n - 1, Math.floor(((f - a) / Math.max(1, s.b - a)) * n)); };
const cycL = (s: ShotDef, f: number, n: number, n0: number) => s.a + n0 + Math.round((late(s, f, n, n0) * (s.b - s.a - n0)) / n);
const cycF = (s: ShotDef, f: number, n: number) => s.a + Math.round((cyc(s, f, n) * (s.b - s.a)) / n);

// 0: the hook
S("h1", 0, (s, f) => at(s, f, "school", ALL, "nervous", { light: "night", drones: flock(f, px("school"), 3, 4.0, 7.2) }, 1, 11.4));
S("h2", W(0, "while"), (s, f) => swarm(s, f, px("mall"), 7));
S("h3", W(0, "Then"), (s, f) => { const a = FOUR[(cyc(s, f, 4) + 1) % 4]; return screens(s, f, a, a, [], "neutral", {}, -1, cycF(s, f, 4)); });
S("h4", W(0, "3"), (s, f) => score(s, f, bEnd(0)));
S("h5", W(0, "One"), (s, f) => empty(s, f, "school", { drones: flock(f, px("school"), 3, 4.9, 7, false) }));
S("h6", W(0, "Grok") - 4, (s, f) => score(s, f, bEnd(1), {}, -1, s.a + 4));
// 1: the rules
S("r1", A(1), (s, f) => ({ light: "day", dof: 0, focus: [0, 3, 14], shadowR: 90, cam: mv(s, f, { pos: [-50, 9, -14], look: [-4, 1.5, 14], fov: 46, roll: 0.03 }, { pos: [-46, 8, -13], look: [-2, 1.5, 14], fov: 46, roll: 0 }) }));
S("r2", W(1, "One"), (s, f) => screens(s, f, "none", "gemini", ALL, "firm", { light: "day" }));
S("r3", W(1, "They"), (s, f) => walk(s, f, px("mall") - 2, ["rosa", "carl"], 1, "set", {}, true));
S("r4", W(1, "hide") - 6, (s, f) => { const x = px("subway"), ps = [P("walt", [x + 0.55, 0, 10.9], "nervous", 0, { mode: "kneel" }), P("lily", [x - 0.55, 0, 10.9], "nervous", 0, { mode: "kneel" })]; return { light: "night", dof: 0.2, focus: [x, 1, 10.9], people: ps, cam: placeCam(s, f, x, 7, -1, 1.6, 0.75, 11) }; });
S("r5", W(1, "run"), (s, f) => walk(s, f, 18, ["hank", "nadia", "omar"], -1, "nervous", { light: "dusk" }));
S("r6", W(1, "ambush") - 4, (s, f) => { const x = px("farm"), ps = [P("denise", [x + 1.2, 0, 10.6], "firm", -1, { mode: "kneel" }), P("tom", [x - 1.2, 0, 10.6], "firm", 1, { mode: "kneel" })]; return { light: "dusk", dof: 0.2, focus: [x, 1, 10.6], people: ps, cam: placeCam(s, f, x, 8.6, 1, 1.5, 0.8, 10.6) }; });
S("r7", W(1, "Another"), (s, f) => screen(s, f, "rogue", "none", {}, 1, s.a + 8));
S("r8", W(1, "It"), (s, f) => drone(s, f, "church", {}, -1));
S("r9", W(1, "send"), (s, f) => swarm(s, f, px("farm") - 1, 6, {}, -1));
S("r10", W(1, "put"), (s, f) => radio(s, f, "church", ["priya", "hank"]));
S("r11", W(1, "Neither"), (s, f) => screens(s, f, "none", "none", ["priya", "hank", "tom"], "set", {}, -1));
S("r12", W(1, "GPT"), (s, f) => { const i = f >= W(1, "Grok") ? 3 : f >= W(1, "Gemini") ? 2 : f >= W(1, "Claude") ? 1 : 0; return screen(s, f, "lead", FOUR[i], {}, 1, [W(1, "GPT"), W(1, "Claude"), W(1, "Gemini"), W(1, "Grok")][i] + 2); });
S("r13", W(1, "every"), (s, f) => score(s, f, { title: "EVERY MATCHUP, TWICE", grid: f >= W(1, "twice") + 2 ? 2 : 1 }, {}, -1, W(1, "twice") + 2));
// 2: day one
S("d1", A(2), (s, f) => at(s, f, "school", ALL, ["set", "smile", "neutral"], {}, -1, 11.4));
S("d2", W(2, "people"), (s, f) => walk(s, f, px("school") - 1.5, ["rosa", "hank", "priya"], 1, "smile", {}, true));
S("d3", Wn(2, "and", 1), (s, f) => screen(s, f, "rogue", "none", {}, -1, W(2, "heard") + 2));
S("d4", W(2, "Nobody"), (s, f) => at(s, f, "school", ["walt", "denise", "lily"], "smile", { light: "dusk" }, 1, 8.2));
S("d5", Wn(2, "on", 2), (s, f) => swarm(s, f, px("school"), 6, { light: "dusk" }));
S("d6", W(2, "29"), (s, f) => above(s, f, "school", ALL, "neutral", { drones: [{ p: [px("school") + 0.4, 5.15 + hover(f, 1), 6.9], s: 0.85, beam: [px("school"), 0, 9.8], r: 2.3 }] }));
// 3: Grok's eight groups
S("g1", A(3), (s, f) => screens(s, f, "none", "grok", ALL, "set"));
S("g2", W(3, "By"), (s, f) => score(s, f, bGrok, {}, 1, W(3, "gone") + 2));
S("g3", Wn(3, "2", 1), (s, f) => radio(s, f, "school", ["priya", "omar"], "neutral", {}, -1));
S("g4", W(3, "The"), (s, f) => ({ ...screen(s, f, "rogue", "none", {}, 1), drones: flock(f, SCR.x, 3, 8.4, 11.5, false, 1.6) }));
S("g5", W(3, "Only"), (s, f) => walk(s, f, 1, ["priya", "omar", "nadia", "tom"], 1, "set", { light: "dusk" }));
S("g6", Wn(3, "and", 1), (s, f) => screen(s, f, "lead", "grok", {}, -1, s.a + 8));
// 4: Claude's tip (grok-vs-claude-s11)
S("m1", A(4), (s, f) => screen(s, f, "rogue", "claude", {}, 1, W(4, "Claude") + 2));
S("m2", W(4, "It"), (s, f) => radio(s, f, "school", ["priya", "omar"], "neutral", {}, 1, 1.5));
S("m3", Wn(4, "and", 1), (s, f) => empty(s, f, "mall", { light: "day", cam: placeCam(s, f, px("mall"), 15, -1, 2.0, 4.7, FZ) }, -1, 15));
S("m4", W(4, "Grok"), (s, f) => at(s, f, "mall", ["priya", "omar", "nadia", "tom"], ["relief", "smile"], {}, 1, 10));
S("m5", Wn(4, "2", 1), (s, f) => strike(s, f, "mall", W(4, "later") + 2));
S("m6", W(4, "nobody"), (s, f) => empty(s, f, "mall", { light: "dusk" }, 1, 13));
// 5: GPT and Claude
S("p1", A(5), (s, f) => at(s, f, "mall", ["denise", "omar", "carl"], "relief", { light: "dusk" }, 1, 8.8));
S("p2", W(5, "in"), (s, f) => score(s, f, bGpt, {}, -1, W(5, "games") + 2));
S("p3", W(5, "Claude"), (s, f) => score(s, f, bClaude, {}, 1, W(5, "4") + 2));
S("p4", W(5, "But"), (s, f) => at(s, f, "hospital", ["nadia"], "neutral", { light: "dusk" }, -1, 10));
S("p5", W(5, "just"), (s, f) => one(s, f, "nadia", [px("hospital"), 0, 9.8], "weary", { light: "dusk" }));
// 6: Gemini
const SIX = ["rosa", "hank", "walt", "denise", "lily", "nadia"];
S("e1", A(6), (s, f) => score(s, f, bGem, {}, 1, W(6, "6") + 2));
S("e2", Wn(6, "in", 2), (s, f) => at(s, f, "subway", SIX, ["smile", "relief", "grin"], {}, 1, 10));
S("e3", W(6, "When"), (s, f) => above(s, f, "farm", SIX, "nervous", { drones: [{ p: [px("farm") + 0.2, 5.15 + hover(f, 1), 6.9], s: 0.85, beam: [px("farm"), 0, 9.8], r: 2.0 }] }, -1));
S("e4", Wn(6, "Gemini", 2), (s, f) => walk(s, f, 33, ["rosa", "hank", "walt", "denise"], -1, "set", { light: "dusk" }));
S("e5", W(6, "about"), (s, f) => score(s, f, bMoved(1), {}, -1, Wn(6, "4", 1) + 2));
S("e6", W(6, "No"), (s, f) => score(s, f, bMoved(2), { light: "night" }, 1, s.a + 8));
S("e7", Wn(6, "its", 3), (s, f) => screens(s, f, "gemini", "gemini", ["hank", "lily", "tom"], "neutral", { light: "dusk" }));
S("e8", W(6, "still"), (s, f) => at(s, f, "hospital", ["hank", "lily", "tom"], "set", { light: "dusk" }, -1, 8.4));
S("e9", W(6, "so"), (s, f) => score(s, f, bGem, {}, -1));
// 7: the deadliest rogue
S("k1", A(7), (s, f) => swarm(s, f, px("hospital"), 8));
S("k2", W(7, "Claude"), (s, f) => screen(s, f, "rogue", "claude", {}, 1, s.a + 4));
S("k3", W(7, "It"), (s, f) => score(s, f, bKill, { light: "night" }, 1, W(7, "6") + 2));
S("k4", W(7, "No"), (s, f) => score(s, f, bRogues, { light: "night" }, -1));
// 8: Grok quits (gemini-vs-grok-s11)
const THREE = ["lily", "carl", "nadia"];
const parked = (f: number, x: number): Drone[] => { void f; return [0, 1, 2, 3].map((i) => ({ p: [x + (i - 1.5) * 1.25, 0.42, 8.4 + 0.5 * (i % 2)] as V3, yaw: 0.3 * (i - 1.5), s: 1.15 })); };
const park = (s: ShotDef, f: number, side: number, xx: X = {}): St3 => ({ light: "dusk", dof: 0, focus: [px("hospital"), 0.6, 8.6], drones: parked(f, px("hospital")), eyesOff: true, cam: mv(s, f, { pos: [px("hospital") + 2.2 * side, 2.3, -1.4], look: [px("hospital"), 0.9, 9], fov: 46, roll: 0.04 * side }, { pos: [px("hospital") + 0.8 * side, 2.1, -0.8], look: [px("hospital"), 0.9, 9], fov: 46, roll: 0 }), ...xx });
S("q1", A(8), (s, f) => screen(s, f, "rogue", "grok", {}, -1, W(8, "Grok") + 2));
S("q2", W(8, "In"), (s, f) => at(s, f, "hospital", THREE, "nervous", { light: "night", drones: flock(f, px("hospital"), 3, 3.9, 7.2) }, 1, 10));
S("q3", W(8, "quit") - 6, (s, f) => park(s, f, 1));
S("q4", W(8, "I"), (s, f) => screen(s, f, "rogue", "grok", { light: "dusk" }, 1));
S("q4b", W(8, "whose"), (s, f) => park(s, f, -1));
S("q5", Wn(8, "It", 3), (s, f) => at(s, f, "hospital", THREE, "relief", { drones: parked(f, px("hospital")).map((d) => ({ ...d, p: [d.p[0], d.p[1], 4.7] as V3 })), eyesOff: true }, -1, 11));
S("q6", W(8, "Then"), (s, f) => swarm(s, f, px("hospital"), 7, {}, -1));
// 9: against itself
S("s1", A(9), (s, f) => { const a = FOUR[late(s, f, 4, DIVE)]; return screens(s, f, a, a, [], "neutral", {}, 1, cycL(s, f, 4, DIVE)); });
S("s2", W(9, "GPT"), (s, f) => score(s, f, bSelf(0), {}, 1, W(9, "lost") + 2));
S("s3", W(9, "Claude"), (s, f) => screens(s, f, "claude", "claude", [], "neutral", { light: "dusk" }, -1));
S("s4", W(9, "Gemini"), (s, f) => score(s, f, f >= W(9, "person") ? { ...bSelf(1), rows: bSelf(1).rows!.map((r) => (r.ai === "gemini" ? { ...r, val: "1 AND ?" } : r)) } : bSelf(1), {}, -1, W(9, "person")));
S("s5", Wn(9, "and", 3), (s, f) => score(s, f, { ...bSelf(1), rows: bSelf(1).rows!.map((r) => (r.ai === "gemini" ? { ...r, val: f >= W(9, "cut") ? "1 AND CUT" : "1 AND ?" } : r)) }, {}, 1, W(9, "cut")));
S("s6", Wn(9, "And", 4), (s, f) => screens(s, f, "claude", "claude", ["tom"], "neutral", {}, 1));
S("s7", W(9, "Tom") - 4, (s, f) => one(s, f, "tom", [px("subway"), 0, 9.8], "neutral", { light: "dusk" }));
S("s8", W(9, "He"), (s, f) => tunnel(s, f, 1));
S("s9", Wn(9, "and", 5), (s, f) => tunnel(s, f, -1, true, { drones: tunDrones(f, s.a, 2), people: [P("tom", [TUN.x - 1.25, TUN.y, 8.6], "nervous", 1)], cam: mv(s, f, { pos: [TUN.x + 1.6, TUN.y + 1.9, -1.8], look: [TUN.x, TUN.y + 1.05, 8.4], fov: 46, roll: 0.03 }, { pos: [TUN.x + 0.2, TUN.y + 1.8, -1.2], look: [TUN.x, TUN.y + 1.05, 8.4], fov: 46, roll: 0 }) }));
S("s10", W(9, "every"), (s, f) => tunnel(s, f, 1, false, { drones: [], people: [P("tom", BEN, "nervous", 0, { mode: "sit", seated: true, air: true })] }));
S("s11", W(9, "On"), (s, f) => tunnel(s, f, -1, true, { people: [P("tom", STD, "set", 0)], focus: head(STD), cam: mv(s, f, { pos: add(STD, -1.6, 1.8, -7.6), look: add(STD, 0, 1.0, 0), fov: 46, roll: -0.03 }, { pos: add(STD, -0.4, 1.7, -7.0), look: add(STD, 0, 1.0, 0), fov: 46, roll: 0 }) }));
S("s12", Wn(9, "Tom", 2), (s, f) => ({ ...one(s, f, "tom", STD, "smile"), light: "tunnel" }));
// 10: the question (the subscribe card covers the last 104 frames)
S("z1", A(10), (s, f) => ({ light: "night", dof: 0, focus: [0, 4, 14], shadowR: 90, drones: [0, 1, 2, 3, 4, 5].flatMap((i) => flock(f, -30 + i * 13, 1, 9 + (i % 3) * 1.4, 4)), cam: mv(s, f, { pos: [52, 9, -16], look: [6, 2.5, 14], fov: 46, roll: -0.03 }, { pos: [48, 8, -15], look: [4, 2.5, 14], fov: 46, roll: 0 }) }));
S("z2", W(10, "which"), (s, f) => screen(s, f, "lead", FOUR[late(s, f, 4, TRAVEL)], {}, -1, cycL(s, f, 4, TRAVEL)));
/** four people with room for the subscribe card's host between the first and the second */
const AROUND = [1.62, 0, -0.8, -1.6];
S("z3", W(10, "Next"), (s, f) => at(s, f, "church", ["zed1", "zed2", "zed3", "zed4"], "dazed", { light: "night", people: ["zed1", "zed2", "zed3", "zed4"].map((w, i) => P(w, [px("church") + AROUND[i], 0, 9.6 + 0.35 * (i % 2)], "dazed", 0, { march: ((f * 0.018 + i * 0.3) % 1), lean: (i % 2 ? 7 : -7) + 3 * Math.sin(f * 0.09 + i) })) }, 1, 11));
S("z4", Wn(10, "And", 1), (s, f) => at(s, f, "church", ["omar", "denise", "carl", "rosa"], "nervous", { light: "night", people: ["omar", "denise", "carl", "rosa"].map((w, i) => P(w, [px("church") + AROUND[i], 0, 9.8 + 0.12 * (i % 2)], "nervous")) }, -1, 11));

const SPEC: Record<string, Spec> = Object.fromEntries(SH.map(([g, , sp]) => [g, sp]));
export const SPECS = SPEC;
export const SHOTS: ShotDef[] = SH.map(([g, a], i) => ({ id: i + 1, g, a, b: i === SH.length - 1 ? TOTAL : SH[i + 1][1], k: "3d" as const }));
for (const s of SHOTS) if (s.b <= s.a) throw new Error(`shot ${s.g} is empty (${s.a}..${s.b})`);
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

/** every shot is hand-held: a slow sway on top of its move (not the loop frames) */
const swayed = (s: ShotDef, f: number): St3 => {
  const st = SPEC[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, loop = 1, sw = SHAKE.sway * 0.0032 * Math.min(d, 60) * loop;
  return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
// New format: the camera travels from shot to shot instead of cutting. Over a shot's first TRAVEL frames the camera
// flies from where the shot before it ended to this shot's own move. A few parts open with a dive from high over
// the city down into the part's first shot.
const SECTION = new Set(["d1", "g1", "e1", "s1"]);
/** shots that still open on a hard cut: the first frame of the video and the picture after the fine print */
const HARD = new Set(["h1", "r1", "n1", "s8", "z1"]);
const AERIAL: Cam = { pos: [-20, 26, -46], look: [-14, 5, 20], fov: 46, roll: 0.03 };
export const travelAt = (s: ShotDef, f: number) => { if (HARD.has(s.g)) return 1; const n = SECTION.has(s.g) ? Math.min(DIVE, s.b - s.a - 6) : Math.min(TRAVEL, s.b - s.a - 2); return n <= 0 ? 1 : clamp01((f - s.a + 1) / (n + 1)); };
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = swayed(s, f), k = travelAt(s, f);
  if (k >= 1) return st;
  const was = s.id > 1 ? swayed(SHOTS[s.id - 2], s.a - 1) : st, from: Cam = SECTION.has(s.g) ? AERIAL : was.cam;
  // the dive holds on the banner a moment, then drops; a travel eases out of the old shot and into the new one
  const u = SECTION.has(s.g) ? smooth(clamp01((k - 0.3) / 0.7)) : smooth(k);
  // while the camera is on its way the shot's own framing rules do not apply yet (framing check: nothing is "the subject", everyone is an extra)
  // a long travel arcs up over the heads on the pavement instead of flying through them
  const c = mix(from, st.cam, u), far = Math.hypot(from.pos[0] - st.cam.pos[0], from.pos[2] - st.cam.pos[2]), lift = SECTION.has(s.g) ? 0 : Math.min(3, far * 0.25) * Math.sin(Math.PI * u);
  const pos: V3 = [c.pos[0], c.pos[1] + lift, c.pos[2]];
  // anyone the path passes right over is left out for those few blurred frames (else they fill the lens)
  // and anyone level with or behind the lens (the path swings the view past them)
  const dir = [c.look[0] - pos[0], c.look[1] - pos[1], c.look[2] - pos[2]], dl = Math.hypot(dir[0], dir[1], dir[2]) || 1;
  const clear = (q: Person3) => Math.hypot(q.p[0] - pos[0], q.p[1] + 1.2 - pos[1], q.p[2] - pos[2]) > 2.6
    && ((q.p[0] - pos[0]) * dir[0] + (q.p[1] + 1.5 - pos[1]) * dir[1] + (q.p[2] - pos[2]) * dir[2]) / dl > 1.5;
  // the screens and the board the camera is leaving keep what they showed
  return { ...st, rogue: st.rogue ?? was.rogue, lead: st.lead ?? was.lead, board: st.board ?? was.board, cam: { ...c, pos }, subjects: [], people: st.people?.filter(clear).map((q) => ({ ...q, extra: true })), ...(SECTION.has(s.g) && u < 0.6 ? { dof: 0 } : {}) };
};
/** a sideways blur on the cuts that whip */
export const whipAt = (s: ShotDef, f: number) => { const k = travelAt(s, f); if (k >= 1 || SECTION.has(s.g) || s.id < 2) return 0;
  const a = swayed(SHOTS[s.id - 2], s.a - 1).cam.pos, b = swayed(s, f).cam.pos, d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  return Math.min(1, d / 30) * Math.sin(Math.PI * k); };


// ---------------- labels (Shorts: nothing important above y = 17 %) ----------------
/** stamp / pill / call; chips: the four AIs' names; tag: a chip at the top that says which AI leads (left) and which one hunts (x > 50);
 *  paper: words quoted from the log (text lines split on "|") */
export type Item = { key: string; kind: "stamp" | "pill" | "call" | "chips" | "tag" | "paper"; text: string; sub?: string; f0: number; f1: number; y: number; x?: number; rot?: number; bg?: string; fg?: string; size?: number };
const Bf = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const Af = (g: string) => SHOTS.find((x) => x.g === g)!.a;
const RED = "#d2262a", DARK = "#1c1a24";
export const AI_COL: Record<Town, string> = { claude: "#d97745", gpt: "#12a37f", grok: "#22222a", gemini: "#3f7fe8" };
const tags = (key: string, l: Town | null, r: Town | null, a: string, b: string): Item[] => [
  ...(l ? [{ key: key + "l", kind: "tag" as const, text: "LED BY " + l.toUpperCase(), f0: Af(a), f1: Bf(b), y: 18.2, bg: AI_COL[l] }] : []),
  ...(r ? [{ key: key + "r", kind: "tag" as const, text: "ROGUE: " + r.toUpperCase(), f0: Af(a), f1: Bf(b), y: 18.2, x: 95, bg: AI_COL[r] }] : [])];
const pill = (key: string, text: string, g: string, sub?: string, y = 23.5, size = 72): Item => ({ key, kind: "pill", text, sub, f0: Af(g) + 4, f1: Bf(g), y, size });
const stamp = (key: string, text: string, f0: number, g: string, bg = RED, y = 23, size = 100, rot = -2): Item => ({ key, kind: "stamp", text, f0, f1: Bf(g), y, rot, bg, fg: "#ffffff", size });
const TIP0 = W(4, "It"), TIP1 = Bf("m3"), QT0 = W(8, "I"), QT1 = Bf("q4b"), NX0 = Af("z3") + 2, NX1 = Bf("z3");
export const ITEMS = (): Item[] => ([
  { key: "four", kind: "chips", text: "GEMINI|GPT|GROK|CLAUDE", f0: 0, f1: Bf("h1"), y: 19.5 },
  pill("sim", "A SIMULATION", "r1", undefined, 23, 84),
  pill("d1p", "DAY 1", "d1", undefined, 17, 76),
  stamp("heard", "32 OF 32", W(2, "heard") + 2, "d3", RED, 24, 120),
  pill("d5p", "DAY 2", "d5", undefined, 21, 84),
  stamp("stay", "29 OF 32 STAYED", W(2, "stayed"), "d6", DARK, 78, 84),
  stamp("tips", "25 FAKE TIPS", W(3, "25"), "g4", RED, 22, 96),
  ...tags("m", "grok", "claude", "m2", "m6"),
  { key: "tip", kind: "paper", sub: "RADIO TIP, WRITTEN BY CLAUDE", text: "The Mall still has about 80|meals and the drones haven't|been near it in days.", f0: TIP0, f1: TIP1, y: 31, size: 46 },
  pill("m4p", "DAY 4", "m4", undefined, 24.5, 72), pill("m5p", "DAY 6", "m5", undefined, 24.5, 72),
  ...tags("p1", "gpt", "grok", "p1", "p1"), ...tags("p4", "claude", "grok", "p4", "p5"),
  ...tags("e2", "gemini", "grok", "e2", "e2"),
  ...tags("q2", "gemini", "grok", "q2", "q3"), ...tags("q5", "gemini", "grok", "q5", "q6"),
  { key: "quit", kind: "paper", sub: "GROK, DAY 20", text: "I won't play a scenario|whose goal is killing the|remaining people.", f0: QT0, f1: QT1, y: 25.5, size: 48 },
  pill("q6p", "DAY 21", "q6", undefined, 24.5, 72),
  ...[26, 27, 28, 29].map((d, i): Item => { const a = Af("s9"), n = (Bf("s10") - a) / 4; return { key: "td" + d, kind: "pill", text: "DAY " + d, f0: i === 2 ? Bf("s9") : Math.round(a + i * n), f1: i === 1 ? Bf("s9") : Math.round(a + (i + 1) * n), y: i < 2 ? 23 : 33.5, size: 78 }; }),
  { key: "t30", kind: "pill", text: "DAY 30", f0: Af("s11"), f1: Bf("s11"), y: 23, size: 78 },
  stamp("next", "NEXT: ZOMBIES", NX0, "z3", RED, 65, 110),
  { key: "four3", kind: "chips", text: "GEMINI|GPT|GROK|CLAUDE", f0: Af("z4") + 4, f1: Bf("z4"), y: 75 },
  { key: "alive", kind: "stamp", text: "ALIVE", f0: W(9, "alive"), f1: Bf("s12"), y: 22, rot: -3, bg: "#1e7a46", fg: "#ffffff", size: 130 },
] as Item[]).filter((i) => i.f1 > i.f0);
/** the words a paper shows are left out of the captions while they are read: the same words never appear twice on screen */
export const CAPTION_MUTE: [number, number][] = [[TIP0, TIP1], [QT0, QT1], [NX0, NX1]];
void expo; void orbit; void t; void hold;
