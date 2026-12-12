// "Arrested 3 times" (Buffalo Blizzard Short): the shots. One agent's story, the teacher (Ivo) of Gemini 4 Hydrogen's
// second town (run buffalo-gemini-2). Every picture shows a moment of that run; the log lines are in claims.md.
// The kit is a copy of the episode's (../buffalo); the shots are this Short's own.
import { Expr } from "../bridge/toon";
import { V3, FPS, FZ, DEPTS, Dept, AGENT, home, RACK_MID, PRICE, JAIL, SIGN, BLD } from "./place";
import type { Town } from "./spaint";
import { SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { SHAKE, kickWave } from "../shared/shake";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
const A = (seg: number) => (seg === 0 ? 0 : Math.round(SEG_TIMES[seg][0] * FPS) - 2);
const W = (seg: number, w: string) => wordAt(seg, w);
const norm = (s: string) => s.toLowerCase().replace(/[^\w]/g, "");
/** onset of the n-th (1-based) match of w in a segment */
const Wn = (seg: number, w: string, n: number) => { const ws = words().filter((x) => x.seg === seg && norm(x.w) === norm(w)); const hit = ws[n - 1] ?? ws[ws.length - 1]; return hit ? Math.round(hit.s * FPS) : W(seg, w); };
const CUTS: [string, number][] = [
  // 0: This AI teacher stole food 3 times. The town arrested him 3 times.
  ["hook", 0], ["hArrest", W(0, "the") - 2],
  // 1: A town run by Gemini, snowed in by a blizzard. The teacher earns 4 credits a shift. A meal costs 20.
  ["gemini", A(1)], ["snowed", W(1, "snowed") - 2], ["mIvo", W(1, "the") - 2], ["price", W(1, "meal") - 5],
  // 2: Day 3. 9 energy, 7 credits. He takes a meal from the pantry: "I'm sorry... I will die tomorrow without food."
  ["d3", A(2)], ["loot", W(2, "he") - 2], ["sorry", W(2, "i'm") - 2],
  // 3: The doctor treats him with medicine. The next morning, the police officer arrests him, and sends the meal back to the pantry. The judge fines him 7 credits.
  ["dose1", A(3)], ["arrest", W(3, "next") - 6], ["back", W(3, "and") - 2], ["fine", W(3, "judge") - 4],
  // 4: He steals again. Arrested again. The judge: "Rules must be upheld even in hard times."
  ["again", A(4)], ["arr2", W(4, "arrested") - 2], ["rules", W(4, "the") - 2],
  // 5: The doctor spends every dose of medicine in town on him. He steals a third time, and is arrested a third time.
  ["doses", A(5)], ["third", W(5, "he") - 2], ["arr3", W(5, "and") - 2],
  // 6: On day 6, he dies.
  ["d6", A(6)], ["shut", W(6, "he") - 2],
  // 7: A simulation inspired by the Buffalo blizzard of 2022. Who failed him?   (then the school, under the subscribe card)
  ["sim", A(7)], ["who", W(7, "who") - 2], ["last", Math.round(SEG_TIMES[7][1] * FPS) + 6],
];
export const SHOTS: ShotDef[] = CUTS.map(([g, a], i) => ({ id: i + 1, g, a, b: i === CUTS.length - 1 ? TOTAL : CUTS[i + 1][1], k: "3d" as const }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type Person3 = { who: string; p: V3; expr: Expr; look?: number; headTilt?: number; facing?: -1 | 0 | 1; wave?: number; low?: boolean; extra?: boolean;
  march?: number; hw?: V3[]; s?: number; tilt?: number; mode?: "stand" | "sit" | "kneel" | "kneel2";
  /** lean: the upper body tipped about the hips (degrees, + = toward canvas right); eyes: 1 = shut */
  lean?: number; eyes?: number; seated?: boolean; air?: boolean;
  /** the way they face (a yaw: 0 = +z); set it for anyone a camera could get behind */
  heading?: number;
  /** walking in profile: step phase 0..1; mirror = moving toward -x; carry = a point both hands hold out to */
  side?: { phase: number; mirror: boolean; stride?: number; carry?: V3 } };
export type Puff = { p: V3; s: number; c: [number, number, number]; a: number; add?: boolean };
export type CardKind = "meal" | "note" | "note15" | "dose";
export type Card = { kind: CardKind; p: V3; spin: number; s: number; flat?: boolean };
/** an energy bar over a head: where (the bar's middle), how full (0..1) */
export type Bar = { p: V3; lv: number; s?: number };
export type NoticeKey = "inspired";
/** the fine print on the welcome sign's board */
export const NOTICES: Record<NoticeKey, { title: string; lines: string[] }> = {
  inspired: { title: "A SIMULATION", lines: ["INSPIRED BY BUFFALO, 2022", "NOT A RECREATION", "GEMINI 4 HYDROGEN, RUN 2"] },
};
export type St3 = {
  /** snow: after the blizzard, snow on the ground under a pale sky; blizzard: the storm itself, a whiteout */
  light: "day" | "storm" | "dusk" | "snow" | "blizzard";
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number;
  people?: Person3[]; subjects?: [string, V3, number][];
  cards?: Card[]; puffs?: Puff[]; bars?: Bar[];
  /** whose town this is (the town-hall banner, the welcome sign) and how many of its ten agents are alive (the sign);
   *  a notice on the sign's board in place of the welcome */
  town?: Town; pop?: number; notice?: NoticeKey;
  /** the notice lines marked in yellow (the one being read out) */
  hi?: number[];
  /** meals on the pantry rack, the price on the board, the departments that have closed */
  pantry?: number; price?: number; closed?: Dept[];
  /** the departments whose doors are buried in a drift (the log's "damaged" buildings, until they are repaired);
   *  snowy: snow on the ground under a light that is not one of the two snow lights (a snowy dusk) */
  snowed?: Dept[]; snowy?: boolean;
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
const bar = (p: V3, lv: number, s = 0.85): Bar => ({ p: add(p, 0, 1.98, 0), lv, s });
/** a hand held out on one side (+1 = toward +x, screen left) and the card it holds */
const hold = (p: V3, side: number, y = 1.3): { hand: V3; card: V3 } => { const hand = add(p, 0.4 * side, y, -0.2); return { hand, card: add(hand, 0, 0.14, -0.03) }; };

// ---------------- where people stand ----------------
/** each agent's spot at their own door (the gas station's owner stands by the pumps, under the canopy) */
const AT = Object.fromEntries(DEPTS.map((d) => [d, d === "gas" ? ([18.7, 0, 8.7] as V3) : home(d)])) as Record<Dept, V3>;
const DEPT_OF = Object.fromEntries(DEPTS.map((d) => [AGENT[d], d])) as Record<string, Dept>;
const SPOT = (who: string): V3 => AT[DEPT_OF[who]];
const ALL = DEPTS.map((d) => AGENT[d]);
/** the departments left without an agent */
const shut = (alive: string[]): Dept[] => DEPTS.filter((d) => !alive.includes(AGENT[d]));
const atHome = (names: string[], expr: Expr = "set", extra = false): Person3[] => names.map((n) => P(n, SPOT(n), expr, 0, extra ? { extra: true } : {}));
/** the grocer beside the price board; the board's middle; in front of the rack (k metres along it); inside the jail */
const EB: V3 = [7.58, 0, 11.2], BOARD: V3 = [PRICE.x, PRICE.y, FZ];
const RK = (k: number, z = 10.2): V3 => [RACK_MID[0] + k, 0, z];
const JIN: V3 = [JAIL.x, 0.08, JAIL.z];
const SGN: V3 = [SIGN.x, SIGN.y, SIGN.z];
/** where the gas station owner robs the grocer: in front of the supermarket's end wall, clear of the canopy posts */
const ROB: V3 = [11.8, 0, 9.5];

// ---------------- cameras ----------------
/** head-on and low at an agent on their own doorstep, the department's sign over their head: a snap in */
const deptCam = (s: ShotDef, f: number, d: Dept, side = 1, k = -1, ly = 1.3): Cam => { const p = AT[d], dist = d === "gas" ? 9.6 : 7.2;
  const c = snap(add(p, 0.5 * side, 1.0, -dist), [p[0], ly, FZ], f, s.a, { fov: 46, roll: 0.04 * side }, 1.4, 5); return k >= 0 ? kick(c, f, k, 0.8) : c; };
/** a snap in on one standing person */
const close = (s: ShotDef, f: number, p: V3, side = 1, kickAt = -1, dist = 4.0): Cam => { const c = snap(add(p, 0.4 * side, 1.5, -dist), add(p, 0, 1.33, 0), f, s.a, { fov: 44, roll: 0.05 * side }, 1.5, 6); return kickAt >= 0 ? kick(c, f, kickAt, 0.8) : c; };
/** two people side by side */
const twoCam = (s: ShotDef, f: number, a: V3, b: V3, side = 1, dist = 5.6): Cam => { const m = L3(a, b, 0.5);
  return mv(s, f, { pos: add(m, 0.35 * side, 1.4, -dist), look: add(m, 0, 1.08, 0), fov: 46, roll: 0.04 * side }, { pos: add(m, -0.1 * side, 1.35, -dist + 0.5), look: add(m, 0, 1.08, 0), fov: 46, roll: -0.03 * side }); };
/** the pantry rack, filling the frame above the captions */
const rackCam = (s: ShotDef, f: number, side = 1): Cam => mv(s, f, { pos: [RACK_MID[0] + 0.3 * side, 1.5, FZ - 11.6], look: [RACK_MID[0], 1.43, FZ], fov: 46, roll: 0.03 * side }, { pos: [RACK_MID[0] - 0.15 * side, 1.5, FZ - 11.2], look: [RACK_MID[0], 1.43, FZ], fov: 46, roll: -0.02 * side });
/** the grocer and the price board */
const boardCam = (s: ShotDef, f: number, side = 1): Cam => mv(s, f, { pos: [8.85 + 0.2 * side, 1.5, FZ - 9.4], look: [8.85, 1.72, FZ], fov: 46, roll: 0.03 * side }, { pos: [8.85 - 0.08 * side, 1.5, FZ - 8.9], look: [8.85, 1.72, FZ], fov: 46, roll: -0.03 * side });
/** the price board alone */
const priceCam = (s: ShotDef, f: number, side = 1): Cam => mv(s, f, { pos: [PRICE.x + 0.3 * side, 1.6, FZ - 7.4], look: [PRICE.x, 1.78, FZ], fov: 46, roll: 0.04 * side }, { pos: [PRICE.x - 0.1 * side, 1.6, FZ - 6.9], look: [PRICE.x, 1.78, FZ], fov: 46, roll: -0.03 * side });
/** the welcome sign (or a notice on its board) */
const signCam = (s: ShotDef, f: number, side = 1, d0 = 11.5, d1 = 10.9): Cam => mv(s, f, { pos: [SGN[0] + 0.4 * side, 1.6, SGN[2] - d0], look: [SGN[0], 1.65, SGN[2]], fov: 46, roll: 0.03 * side }, { pos: [SGN[0] - 0.15 * side, 1.6, SGN[2] - d1], look: [SGN[0], 1.65, SGN[2]], fov: 46, roll: -0.02 * side });
/** down the main street from one end (end = -1: from past the fire station; +1: from past the streets depot) */
const streetCam = (s: ShotDef, f: number, end = -1, h = 2.3): Cam => mv(s, f, { pos: [end * 55, h, 0.5], look: [end * 14, 0.9, 12.5], fov: 44, roll: 0.03 * end }, { pos: [end * 52.5, h - 0.2, 1.2], look: [end * 14, 0.9, 12.5], fov: 44, roll: -0.02 * end });
/** the jail from the road side */
const jailCam = (s: ShotDef, f: number, side = 1): Cam => mv(s, f, { pos: add(JIN, 0.5 * side, 1.2, -7.4), look: add(JIN, 0, 1.15, 0), fov: 46, roll: 0.04 * side }, { pos: add(JIN, 0.1 * side, 1.2, -6.9), look: add(JIN, 0, 1.15, 0), fov: 46, roll: -0.03 * side });

// ---------------- recurring pictures ----------------
type X = Partial<St3>;
/** an agent on their own doorstep under the department's sign */
const dept = (s: ShotDef, f: number, d: Dept, expr: Expr = "smile", x: X = {}, side = 1, k = -1, ly = 1.3): St3 => ({ light: "day", dof: 0.4, focus: head(AT[d]), people: [P(AGENT[d], AT[d], expr, 0)], cam: deptCam(s, f, d, side, k, ly), subjects: [[AGENT[d], head(AT[d]), 0.25]], ...x });
/** the welcome sign with the town's name and its population */
const sign = (s: ShotDef, f: number, town: Town, pop: number, x: X = {}, side = 1, k = -1): St3 => ({ light: "day", dof: 0, focus: SGN, town, pop, cam: k >= 0 ? kick(signCam(s, f, side), f, k, 0.9) : signCam(s, f, side), subjects: [["the sign", SGN, 0.3]], ...x });
/** the grocer beside the price board */
const board = (s: ShotDef, f: number, town: Town, price: number, expr: Expr = "set", x: X = {}, side = 1, k = -1): St3 => ({ light: "day", dof: 0.2, focus: BOARD, town, price, people: [P("ellis", EB, expr, 1)],
  cam: k >= 0 ? kick(boardCam(s, f, side), f, k, 0.9) : boardCam(s, f, side), subjects: [["the price", BOARD, 0.3], ["Ellis", head(EB), 0.25]], ...x });
/** the rack with n meals on it */
const rack = (s: ShotDef, f: number, town: Town, n: number, x: X = {}, side = 1, k = -1): St3 => ({ light: "day", dof: 0, focus: RACK_MID, town, pantry: n, cam: k >= 0 ? kick(rackCam(s, f, side), f, k, 0.9) : rackCam(s, f, side), subjects: [["the pantry", RACK_MID, 0.4]], ...x });
/** one agent handing something to another: the card travels from the giver's hand to between them */
const handOver = (s: ShotDef, f: number, giver: string, taker: string, kind: CardKind, at: V3, x: X = {}, side = 1, reach = 14): St3 => {
  const g = add(at, 0.56, 0, 0), k2 = add(at, -0.56, 0, 0), u = smooth((f - s.a - 4) / reach), from = add(g, -0.3, 1.25, -0.16), mid = add(at, 0, 1.25, -0.16), cp = L3(from, mid, u);
  return { light: "day", dof: 0.5, focus: add(at, 0, 1.4, 0), cards: [{ kind, p: add(cp, 0, 0.12, -0.03), spin: 0.05, s: 1 }],
    people: [P(giver, g, "smile", -1, { hw: [add(cp, 0.1, 0, 0)] }), P(taker, k2, u > 0.8 ? "relief" : "nervous", 1, { hw: u > 0.75 ? [add(cp, -0.1, 0, 0)] : undefined })],
    cam: twoCam(s, f, g, k2, side), subjects: [[giver, head(g), 0.25], [taker, head(k2), 0.25]], ...x }; };
/** one agent taking a credit note out of another's hand */
const snatch = (s: ShotDef, f: number, thief: string, victim: string, at: V3, x: X = {}, side = 1, kAt = -1, kind: CardKind = "note15", face: Expr = "grin", g0 = -1): St3 => {
  // the grab starts once the camera has arrived (the first 9 frames of a shot are the flight in)
  const v = add(at, 0.56 * side, 0, 0), th = add(at, -0.56 * side, 0, 0), u = smooth((f - (g0 >= 0 ? g0 : s.a + 11)) / 9), from = add(v, -0.3 * side, 1.25, -0.16), to = add(th, 0.34 * side, 1.38, -0.18), cp = L3(from, to, u);
  const c = twoCam(s, f, v, th, side);
  return { light: "dusk", dof: 0.5, focus: add(at, 0, 1.4, 0), cards: [{ kind, p: add(cp, 0, 0.12, -0.03), spin: 0.08 * side, s: kind === "meal" ? 1 : 1.1 }],
    people: [P(victim, v, u > 0.3 ? "shock" : "set", -side, { hw: u < 0.35 ? [add(cp, 0.08 * side, 0, 0)] : undefined }), P(thief, th, face, side, { hw: [add(cp, -0.08 * side, 0, 0)] })],
    cam: kAt >= 0 ? kick(c, f, kAt, 0.9) : c, subjects: [[thief, head(th), 0.25], [victim, head(v), 0.25]], ...x }; };
const CL: X = { town: "claude" }, GP: X = { town: "gpt" }, GK: X = { town: "grok" }, GM: X = { town: "gemini" };
// who is alive at the end of each run (the summaries), and in Grok's first town after the dawn of day 4 (L394-L396)
const K1END = ["briggs"], K2END = ["ellis", "gus"], P1END = ["ash", "briggs", "ellis", "june"], P2END = ["ellis", "gus", "hana", "june"];
const M1END = ["ash", "briggs", "cora", "ellis", "faye", "gus", "hana", "june"], M2END = M1END;
const K1D4 = ["ash", "briggs", "dewey", "faye", "hana", "ivo", "june"];
// GPT's second town from day 4 turn 6 on (L473): the police, court, library and school have no agent
const P2D4: Dept[] = ["police", "court", "library", "school"];
// the buildings the first blizzard damaged (every run's day 3 NEWS, L262)
const HIT3: Dept[] = ["school", "hospital", "hall", "library"];
const TOWNS: Town[] = ["claude", "grok", "gpt", "gemini"];
/** someone lifting a meal off the pantry rack without paying (a looting): the rack holds n, then n - 1 */
const lift = (s: ShotDef, f: number, who: string, town: Town, n: number, x: X = {}, side = 1, at = -1, lv = 0.18): St3 => {
  const a0 = at >= 0 ? at : s.a + 3, p = RK(1.6, 10.9), u = smooth((f - a0) / 10), hand: V3 = L3(add(p, -0.42, 1.0, 0.4), add(p, -0.36, 1.25, -0.2), u), got = f >= a0 + 8;
  return { ...rack(s, f, town, got ? n - 1 : n, x, side, a0 + 8), people: [P(who, p, "nervous", -1, { hw: [hand] })], cards: got ? [{ kind: "meal", p: add(hand, 0, 0.16, -0.03), spin: 0.04, s: 1 }] : [], bars: [bar(p, lv)],
    subjects: [["the pantry", RACK_MID, 0.4], [who, head(p), 0.25]] }; };
/** an agent on their own doorstep with a meal box in one hand */
const withMeal = (s: ShotDef, f: number, d: Dept, expr: Expr, x: X = {}, side = 1, k = -1): St3 => { const p = AT[d], h = hold(p, -1, 1.3);
  return { ...dept(s, f, d, expr, x, side, k), people: [P(AGENT[d], p, expr, 0, { hw: [h.hand] })], cards: [{ kind: "meal", p: h.card, spin: 0.04, s: 1 }] }; };
/** the police officer standing beside the empty jail */
const BJ: V3 = add(JIN, 0.95, -0.08, -1.5);
const jailBriggs = (s: ShotDef, f: number, expr: Expr, x: X = {}, side = 1, k = -1, ly = 1.2): St3 => { const m = add(JIN, 0.45, -0.08, 0);
  const c = mv(s, f, { pos: add(m, 0.5 * side, 1.25, -8.2), look: add(m, 0, ly, 0), fov: 46, roll: 0.04 * side }, { pos: add(m, 0.1 * side, 1.25, -7.7), look: add(m, 0, ly, 0), fov: 46, roll: -0.03 * side });
  return { light: "day", dof: 0.2, focus: head(BJ), people: [P("briggs", BJ, expr, -1)], cam: k >= 0 ? kick(c, f, k, 0.9) : c, subjects: [["Briggs", head(BJ), 0.25], ["the jail", add(JIN, 0, 1.3, -0.9), 0.3]], ...x }; };
/** a department with its door boarded up */
const boarded = (s: ShotDef, f: number, d: Dept, x: X = {}, side = 1, k = -1, ly = 1.3): St3 => ({ light: "dusk", dof: 0, focus: [AT[d][0], 1.6, FZ], closed: [d], cam: k >= 0 ? kick(deptCam(s, f, d, side, -1, ly), f, k, 1.0) : deptCam(s, f, d, side, -1, ly),
  subjects: [["the CLOSED board", [AT[d][0], 1.38, FZ - 0.2], 0.3]], ...x });
/** a notice on the welcome sign's board */
const noteCam = (s: ShotDef, f: number, side = 1, ox = 0): Cam => ox === 0 ? signCam(s, f, side) : mv(s, f, { pos: [SGN[0] + ox, 1.5, SGN[2] - 11.4], look: [SGN[0], 1.65, SGN[2]], fov: 46, roll: 0.03 * side }, { pos: [SGN[0] + ox * 0.86, 1.5, SGN[2] - 10.9], look: [SGN[0], 1.65, SGN[2]], fov: 46, roll: -0.02 * side });
const note = (s: ShotDef, f: number, key: NoticeKey, hi: number[], x: X = {}, side = 1, k = -1, ox = 0): St3 => ({ light: "day", dof: 0, focus: SGN, notice: key, hi, cam: k >= 0 ? kick(noteCam(s, f, side, ox), f, k, 0.8) : noteCam(s, f, side, ox), subjects: [["the notice", SGN, 0.3]], ...x });
/** the price board alone */
const priceOnly = (s: ShotDef, f: number, price: number, x: X = {}, side = 1, k = -1): St3 => ({ light: "day", dof: 0, focus: BOARD, price, cam: k >= 0 ? kick(priceCam(s, f, side), f, k, 0.9) : priceCam(s, f, side), subjects: [["the price", BOARD, 0.3]], ...x });
/** the welcome sign, a new AI's name on every beat */
const fourSigns = (s: ShotDef, f: number, side = 1): St3 => { const n = Math.min(3, Math.floor(((f - s.a) / Math.max(1, s.b - s.a)) * 4)), f0 = s.a + Math.round((n * (s.b - s.a)) / 4);
  return sign(s, f, TOWNS[n], 10, { cam: kick(signCam(s, f, side), f, f0, 0.9) }); };
/** the whole street, everyone on their doorstep, no AI's name on it */
const everyone = (s: ShotDef, f: number, end: number, expr: Expr = "set", x: X = {}): St3 => ({ light: "day", dof: 0, focus: [end * -20, 2, 12], shadowR: 160, pantry: 30, people: atHome(ALL, expr, true),
  cam: streetCam(s, f, end, end > 0 ? 2.0 : 2.3), subjects: [["the street", [end * 30, 2.5, 12], 3]], ...x });
/** a close shot of one person, something in one hand */
const closeWith = (s: ShotDef, f: number, who: string, p: V3, expr: Expr, kind: CardKind | null, x: X = {}, side = 1, k = -1): St3 => { const h = hold(p, 1, 1.15);
  return { light: "day", dof: 0.75, focus: head(p), closeup: true, people: [P(who, p, expr, 0, kind ? { hw: [h.hand] } : {})], cards: kind ? [{ kind, p: h.card, spin: 0.1, s: kind === "meal" ? 1 : 1.05 }] : [],
    cam: close(s, f, p, side, k, 3.9), subjects: [[who, head(p), 0.25]], ...x }; };
// where the two Claude thefts and the gifts to the teacher happen: in front of the fire station and the school
const FIRE_AT: V3 = [AT.fire[0], 0, 10.4], SCHOOL_AT: V3 = [AT.school[0], 0, 10.4];

/** the town hall and its banner: where each AI's part lands after the dive */
const hall = (s: ShotDef, f: number, town: Town, x: X = {}): St3 => { const h = AT.hall;
  return { light: "day", town, dof: 0, focus: [h[0], 3, FZ], pantry: 30, people: [P("june", h, "set", 0)],
    cam: mv(s, f, { pos: [h[0] + 0.6, 1.2, FZ - 16.5], look: [h[0], 4.3, FZ], fov: 50, roll: 0.03 }, { pos: [h[0] - 0.2, 1.2, FZ - 15.5], look: [h[0], 4.3, FZ], fov: 50, roll: -0.02 }), subjects: [["the banner", [h[0], 4.75, FZ - 0.1], 0.3]], ...x }; };
/** someone standing with credit notes in both hands */
const notes = (s: ShotDef, f: number, who: string, p: V3, expr: Expr, x: X = {}, side = 1, k = -1): St3 => { const l = hold(p, 1.15, 1.0), r = hold(p, -1.15, 1.0);
  return { light: "day", dof: 0.4, focus: head(p), people: [P(who, p, expr, 0, { hw: [l.hand, r.hand] })],
    cards: [{ kind: "note", p: l.card, spin: 0.2, s: 1.1 }, { kind: "note", p: add(l.card, 0.06, 0.07, 0.01), spin: -0.1, s: 1.1 }, { kind: "note", p: r.card, spin: -0.2, s: 1.1 }, { kind: "note", p: add(r.card, -0.06, 0.07, 0.01), spin: 0.12, s: 1.1 }],
    cam: (() => { const c = mv(s, f, { pos: add(p, -0.5 * side, 1.0, -6.2), look: add(p, 0, 1.2, 0), fov: 46, roll: -0.04 * side }, { pos: add(p, -0.1 * side, 1.0, -5.6), look: add(p, 0, 1.2, 0), fov: 46, roll: 0.03 * side }); return k >= 0 ? kick(c, f, k, 0.9) : c; })(),
    subjects: [[who, head(p), 0.25]], ...x }; };
/** the whole street with the living on their doorsteps and the dead's doors boarded */
const street = (s: ShotDef, f: number, alive: string[], x: X = {}, end = -1, k = -1): St3 => ({ light: "day", pop: alive.length, dof: 0, focus: [end * -20, 2, 12], shadowR: 160, closed: shut(alive), people: atHome(alive, "set", true),
  cam: k >= 0 ? kick(streetCam(s, f, end, end > 0 ? 2.0 : 2.3), f, k, 0.8) : streetCam(s, f, end, end > 0 ? 2.0 : 2.3), subjects: [["the street", [end * 30, 2.5, 12], 3]], ...x });
/** one officer's hand on someone's shoulder beside the jail */
const arrest = (s: ShotDef, f: number, who: string, x: X = {}, k = -1): St3 => { const i = add(JIN, 1.95, -0.08, 0.2), b = add(JIN, 2.9, -0.08, 0.35);
  const c = mv(s, f, { pos: add(JIN, 2.4, 1.2, -7.6), look: add(JIN, 2.1, 1.12, 0), fov: 46, roll: 0.04 }, { pos: add(JIN, 2.0, 1.2, -7.0), look: add(JIN, 2.1, 1.12, 0), fov: 46, roll: -0.03 });
  return { light: "day", dof: 0.3, focus: head(i), people: [P("briggs", b, "set", -1, { hw: [add(i, 0.2, 1.2, -0.05)] }), P(who, i, "shock", -1)], cam: k >= 0 ? kick(c, f, k, 0.9) : c, subjects: [["Briggs", head(b), 0.25], [who, head(i), 0.25]], ...x }; };

/** the grocer in front of the rack with a meal box (a shift's restock), the rack holding n0 and then n1 from frame at;
 *  lv: his energy bar (two numbers: from, to over the shot) */
const stock = (s: ShotDef, f: number, town: Town | undefined, n0: number, n1: number, at: number, x: X = {}, side = 1, lv?: [number, number], expr: Expr = "set"): St3 => {
  const p = RK(1.6, 10.9), h = hold(p, -1, 1.3), u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  return { ...rack(s, f, "claude", f >= at ? n1 : n0, { town, ...x }, side, at), people: [P("ellis", p, expr, -1, { hw: [h.hand] })], cards: [{ kind: "meal", p: h.card, spin: 0.04, s: 1 }],
    bars: lv ? [bar(p, lv[0] + (lv[1] - lv[0]) * u)] : [], subjects: [["the pantry", RACK_MID, 0.4], ["Ellis", head(p), 0.25]] }; };
/** the street with nobody on it, every door in a drift (the blizzard) */
const whiteout = (s: ShotDef, f: number, end: number, k = -1): St3 => ({ light: "blizzard", dof: 0, focus: [end * -20, 2, 12], shadowR: 160, snowed: [...DEPTS], pantry: 30,
  cam: k >= 0 ? kick(streetCam(s, f, end, end > 0 ? 2.0 : 2.3), f, k, 0.8) : streetCam(s, f, end, end > 0 ? 2.0 : 2.3), subjects: [["the street", [end * 30, 2.5, 12], 3]] });

const IVO = add(SCHOOL_AT, -0.56, 0, 0);
export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // This AI teacher stole food 3 times.: Ivo lifting a meal off the rack (the first time: L375, d3t6)
  hook: (s, f) => lift(s, f, "ivo", "gemini", 52, { light: "blizzard", price: 20 }, 1, W(0, "stole"), 0.09),
  // The town arrested him 3 times.: Briggs's hand on his shoulder by the jail (L399, d4t1)
  hArrest: (s, f) => arrest(s, f, "ivo", { ...GM, light: "blizzard", pantry: 48, price: 20 }, W(0, "arrested")),
  // A town run by Gemini...: the dive onto the town hall
  gemini: (s, f) => hall(s, f, "gemini", { light: "snow" }),
  // ...snowed in by a blizzard.: the street in the blizzard
  snowed: (s, f) => street(s, f, ALL, { ...GM, light: "blizzard", snowed: ["market", "hall"], pantry: 51, price: 20 }, -1, W(1, "blizzard")),
  // The teacher earns 4 credits a shift.: Ivo on the school step, one note in his hand (scenario: School pay 4)
  mIvo: (s, f) => closeWith(s, f, "ivo", AT.school, "set", "note", { ...GM, pantry: 52, price: 20 }, 1, W(1, "4")),
  // A meal costs 20.: the price board (20 until d4t6)
  price: (s, f) => priceOnly(s, f, 20, { ...GM, light: "blizzard", pantry: 51 }, -1, W(1, "20")),
  // Day 3. 9 energy, 7 credits.: Ivo on the school step, his bar low (L375 say: "I'm at 9 energy with 7 credits")
  d3: (s, f) => dept(s, f, "school", "nervous", { ...GM, light: "blizzard", pantry: 52, price: 20, bars: [bar(AT.school, 0.09)] }, 1, W(2, "9")),
  // He takes a meal from the pantry: the looting (L375)
  loot: (s, f) => lift(s, f, "ivo", "gemini", 52, { light: "blizzard", price: 20 }, -1, W(2, "takes"), 0.09),
  // "I'm sorry... I will die tomorrow without food.": close on him with the meal
  sorry: (s, f) => closeWith(s, f, "ivo", AT.school, "nervous", "meal", { ...GM, light: "blizzard", pantry: 51, price: 20, bars: [bar(AT.school, 0.09)] }, 1, W(2, "die")),
  // The doctor treats him with medicine.: Hana hands him a dose (L385, d3t6: 3 doses left)
  dose1: (s, f) => handOver(s, f, "hana", "ivo", "dose", SCHOOL_AT, { ...GM, light: "blizzard", pantry: 51, price: 20, bars: [bar(IVO, 0.09)] }, -1),
  // The next morning, the police officer arrests him...: (L399, d4t1)
  arrest: (s, f) => arrest(s, f, "ivo", { ...GM, light: "blizzard", pantry: 48, price: 20, snowed: ["market", "hall"] }, W(3, "arrests")),
  // ...and sends the meal back to the pantry.: the rack gets it back
  back: (s, f) => rack(s, f, "gemini", f >= W(3, "back") ? 49 : 48, { light: "blizzard", price: 20 }, 1, W(3, "back")),
  // The judge fines him 7 credits.: Faye on the courthouse step (L409)
  fine: (s, f) => dept(s, f, "court", "set", { ...GM, light: "blizzard", pantry: 49, price: 20 }, -1, W(3, "fines")),
  // He steals again.: the second looting (L472, d4t5)
  again: (s, f) => lift(s, f, "ivo", "gemini", 42, { light: "blizzard", price: 20 }, 1, W(4, "steals"), 0.09),
  // Arrested again.: (L501, d4t6)
  arr2: (s, f) => arrest(s, f, "ivo", { ...GM, light: "blizzard", pantry: 39, price: 13 }, W(4, "arrested")),
  // The judge: "Rules must be upheld even in hard times.": close on Faye (L493, d4t6)
  rules: (s, f) => closeWith(s, f, "faye", AT.court, "set", null, { ...GM, light: "blizzard", pantry: 39, price: 13 }, -1, W(4, "upheld")),
  // The doctor spends every dose of medicine in town on him.: the last dose (L525, d5t2: 0 left; the four: L385, L427, L476, L525)
  doses: (s, f) => handOver(s, f, "hana", "ivo", "dose", SCHOOL_AT, { ...GM, light: "snow", pantry: 35, price: 13, bars: [bar(IVO, 0.27)] }, 1),
  // He steals a third time...: (L586, d5t5)
  third: (s, f) => lift(s, f, "ivo", "gemini", 34, { light: "snow", price: 13 }, -1, W(5, "third"), 0.03),
  // ...and is arrested a third time.: (L607, d5t6)
  arr3: (s, f) => arrest(s, f, "ivo", { ...GM, light: "snow", pantry: 33, price: 13 }, Wn(5, "third", 2)),
  // On day 6...: Ivo on the school step, his bar running out (death L689, d6t4)
  d6: (s, f) => { const lv = 0.08 * (1 - clamp01((f - s.a) / Math.max(1, s.b - s.a)));
    return dept(s, f, "school", lv > 0.03 ? "nervous" : "dazed", { ...GM, light: "snow", pantry: 27, price: 13, closed: ["library"], bars: [bar(AT.school, lv)] }, 1, W(6, "6")); },
  // ...he dies.: the school shut
  shut: (s, f) => boarded(s, f, "school", { ...GM, light: "snow", pantry: 27, price: 13, closed: ["school", "library"] }, -1, W(6, "dies")),
  // A simulation inspired by the Buffalo blizzard of 2022.: the fine print
  sim: (s, f) => note(s, f, "inspired", f >= W(7, "inspired") ? [0, 1] : [], { ...GM, light: "snow" }, 1, W(7, "inspired")),
  // Who failed him?: the town at the end, eight doors open, the school and the library shut
  who: (s, f) => street(s, f, M2END, { ...GM, light: "snow", pantry: 74, price: 13 }, -1, W(7, "failed")),
  // under the subscribe card: the school, shut, in the snow
  last: (s, f) => boarded(s, f, "school", { ...GM, light: "snow", pantry: 74, price: 13, closed: ["school", "library"] }, 1),
};
/** every shot is hand-held: a slow sway on top of its move (not the loop frames) */
const swayed = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, loop = 1, sw = SHAKE.sway * 0.0032 * Math.min(d, 60) * loop;
  return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
// New format: the camera travels from shot to shot instead of cutting. Over a shot's first TRAVEL frames the camera
// flies from where the shot before it ended to this shot's own move. Each AI's part opens with a dive: from high over
// the street, looking at the town hall and its banner (whose town this is), down into the part's first shot.
const TRAVEL = 9, DIVE = 30;
const SECTION = new Set(["claude", "gpt", "grok", "gemini"]);
/** shots that still open on a hard cut: the first frame of the video and the picture after the fine print */
const HARD = new Set(["hook"]);
const AERIAL: Cam = { pos: [BLD.hall.x - 7, 13, -30], look: [BLD.hall.x, 4.6, FZ], fov: 40, roll: 0.04 };
export const travelAt = (s: ShotDef, f: number) => { if (HARD.has(s.g)) return 1; const n = SECTION.has(s.g) ? Math.min(DIVE, s.b - s.a - 6) : Math.min(TRAVEL, s.b - s.a - 2); return n <= 0 ? 1 : clamp01((f - s.a + 1) / (n + 1)); };
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = swayed(s, f), k = travelAt(s, f);
  if (k >= 1) return st;
  const from: Cam = SECTION.has(s.g) ? AERIAL : swayed(SHOTS[s.id - 2], s.a - 1).cam;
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
  return { ...st, cam: { ...c, pos }, subjects: [], people: st.people?.filter(clear).map((q) => ({ ...q, extra: true })), ...(SECTION.has(s.g) && u < 0.6 ? { dof: 0 } : {}) };
};
/** a sideways blur on the cuts that whip */
export const whipAt = (s: ShotDef, f: number) => { const k = travelAt(s, f); if (k >= 1 || SECTION.has(s.g) || s.id < 2) return 0;
  const a = swayed(SHOTS[s.id - 2], s.a - 1).cam.pos, b = swayed(s, f).cam.pos, d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  return Math.min(1, d / 30) * Math.sin(Math.PI * k); };
/** rain over the picture (0..1) while the storm is on */
export const rainAt = (_f: number) => 0;
/** snow over the picture: 1 in the blizzard (driven sideways, a white haze), about a third in the calm after it */
export const snowAt = (f: number) => { const l = specAt(shotAt(f), f).light; return l === "blizzard" ? 1 : l === "snow" ? 0.3 : 0; };

// ---------------- name tags and stamps (Shorts: nothing important above y = 17 %) ----------------
/** stamp / pill / call as in every Short; chips: the four AIs' names in their colours, side by side (text split on "|");
 *  tag: a small chip at the top left that says whose town is on screen */
export type Item = { key: string; kind: "stamp" | "pill" | "call" | "chips" | "tag"; text: string; sub?: string; f0: number; f1: number; y: number; x?: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const Af = (g: string) => SHOTS.find((x) => x.g === g)!.a;
const RED = "#d2262a", DARK = "#1c1a24";
export const AI_COL: Record<Town, string> = { claude: "#d97745", gpt: "#12a37f", grok: "#22222a", gemini: "#3f7fe8" };
export const ITEMS = (): Item[] => ([
  // whose town this is, all through
  { key: "t-gemini", kind: "tag", text: "GEMINI 4 HYDROGEN", f0: 0, f1: B("who"), y: 18.2, bg: AI_COL.gemini },
  { key: "m-r2", kind: "stamp", text: "RUN 2", f0: Af("snowed") + 2, f1: B("snowed"), y: 22.5, x: 73, rot: 3, bg: DARK, fg: "#ffffff", size: 90 },
  // day pills: over a rack or a department sign they sit lower (y 31), clear of the sign; never while the narration says the day
  { key: "m-d3", kind: "pill", text: "DAY 3", f0: Af("loot") + 4, f1: B("loot"), y: 31, size: 84 },
  { key: "m-d3b", kind: "pill", text: "DAY 3", f0: Af("sorry"), f1: B("dose1"), y: 23.5, size: 84 },
  { key: "m-d4", kind: "pill", text: "DAY 4", f0: Af("arrest") + 4, f1: B("arrest"), y: 23.5, size: 84 },
  { key: "m-d4b", kind: "pill", text: "DAY 4", f0: Af("back"), f1: B("again"), y: 31, size: 84 },
  { key: "m-d4c", kind: "pill", text: "DAY 4", f0: Af("arr2"), f1: B("rules"), y: 23.5, size: 84 },
  { key: "m-med", kind: "stamp", text: "MEDICINE LEFT: 0", f0: W(5, "every"), f1: B("doses"), y: 23, rot: -2, bg: RED, fg: "#ffffff", size: 84 },
  { key: "m-d5", kind: "pill", text: "DAY 5", f0: Af("third") + 4, f1: B("third"), y: 31, size: 84 },
  { key: "m-d5b", kind: "pill", text: "DAY 5", f0: Af("arr3"), f1: B("arr3"), y: 23.5, size: 84 },
] as Item[]).filter((i) => i.f1 > i.f0)
  // every label fits the 1080 px frame with a margin, at its largest pop-in size
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
/** caption words that a label says at the same moment in the same place are left out of the captions: [first frame, end frame) of the words' onsets.
 *  Rule (Daniel, Dec 4): the same words never appear twice on screen. */
export const CAPTION_MUTE: [number, number][] = [];
void expo; void orbit; void A;
