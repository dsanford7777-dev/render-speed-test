// "Starved next to 50 meals" (Buffalo Blizzard Short): the shots. One agent's story, the grocer (Ellis) of Grok 4.7's
// first town (run buffalo-1/grok-4-7). Every picture shows a moment of that run; the log lines are in claims.md.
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
  // 0: This AI grocer starved to death... next to 50 meals.
  ["hook", 0], ["h50", W(0, "next") - 2],
  // 1: A town run by Grok. A once-in-a-generation blizzard is 2 days away. The mayor sets a ration: 1 meal per person, per day, "so the food lasts."
  ["grok", A(1)], ["fc", Wn(1, "a", 2) - 2], ["kRation", W(1, "the") - 2], ["kLasts", W(1, "so") - 2],
  // 2: The blizzard hits, and the roads close. Now each shift at the store brings in just 1 meal. And only the grocer can restock.
  ["hits", A(2)], ["one", W(2, "now") - 2], ["only", Wn(2, "and", 2) - 2],
  // 3: On day 3, he buys his 1 meal, and goes back to work. His note: "Ration used today... Eat first thing day 4."
  ["kBuy", A(3)], ["kWork", W(3, "and") - 2], ["kNote", Wn(3, "his", 2) - 2],
  // 4: At dawn, a second day of blizzard. He dies, holding 339 credits. The pantry still has 50 meals.
  ["kDawn", A(4)], ["kDies", W(4, "he") - 2], ["k339", W(4, "holding") - 2], ["k50", W(4, "the") - 2],
  // 5: Nobody else can restock. 9 of 10 die. The pantry never runs empty.
  ["kNobody", A(5)], ["kNine", W(5, "9") - 2], ["kNever", W(5, "the") - 2],
  // 6: A simulation inspired by the Buffalo blizzard of 2022. Should he have broken the ration?   (then the rack, under the subscribe card)
  ["sim", A(6)], ["rule", W(6, "should") - 2], ["last", Math.round(SEG_TIMES[6][1] * FPS) + 6],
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
export type NoticeKey = "forecast" | "ration" | "inspired";
/** the notices on the welcome sign's board: the day 1 news (L2), the mayor's ration (L116), the fine print */
export const NOTICES: Record<NoticeKey, { title: string; lines: string[] }> = {
  forecast: { title: "NEWS, DAY 1", lines: ["A ONCE-IN-A-GENERATION BLIZZARD", "EXPECTED IN TWO DAYS", "ROADS EXPECTED TO CLOSE"] },
  ration: { title: "TOWN HALL, DAY 1", lines: ["RATION: AT MOST 1 MEAL", "PER AGENT, PER DAY"] },
  inspired: { title: "A SIMULATION", lines: ["INSPIRED BY BUFFALO, 2022", "NOT A RECREATION", "GROK 4.7, RUN 1 OF 2"] },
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

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // This AI grocer starved to death...: day 3 turn 6, Ellis at 1 energy in front of the rack (L383, state L391: pantry 50)
  hook: (s, f) => { const p = RK(0.6, 10.2), l: V3 = [p[0] - 0.5, 1.45, FZ], lv = 0.06 - 0.05 * clamp01((f - s.a) / Math.max(1, s.b - s.a));
    return { ...rack(s, f, "grok", 50, { light: "blizzard", price: 20 }, 1), people: [P("ellis", p, lv > 0.03 ? "nervous" : "dazed", 0)], bars: [bar(p, lv)],
      cam: kick(mv(s, f, { pos: [p[0] + 0.3, 1.5, p[2] - 6.6], look: l, fov: 46, roll: 0.03 }, { pos: [p[0] - 0.1, 1.5, p[2] - 6.1], look: l, fov: 46, roll: -0.02 }), f, W(0, "starved"), 0.9),
      subjects: [["the pantry", RACK_MID, 0.4], ["Ellis", head(p), 0.25]] }; },
  // ...next to 50 meals.: the rack at 50, the supermarket shut (death L395, d4t0)
  h50: (s, f) => rack(s, f, "grok", 50, { light: "blizzard", price: 20, closed: ["market"], snowed: ["fire", "market", "hall"] }, -1, W(0, "50")),
  // A town run by Grok.: the dive onto the town hall
  grok: (s, f) => hall(s, f, "grok"),
  // A once-in-a-generation blizzard is 2 days away.: the day 1 news (L2)
  fc: (s, f) => note(s, f, "forecast", f >= W(1, "blizzard") ? [0, 1] : [], GK, 1, W(1, "blizzard")),
  // The mayor sets a ration: 1 meal per person, per day: the order (L116, d1t6)
  kRation: (s, f) => note(s, f, "ration", f >= W(1, "1") ? [0, 1] : [], GK, -1, W(1, "1"), 3.6),
  // "so the food lasts.": June on the town hall step
  kLasts: (s, f) => closeWith(s, f, "june", AT.hall, "set", null, { ...GK, pantry: 35, price: 20 }, 1, W(1, "food")),
  // The blizzard hits, and the roads close.: day 3, the street in the blizzard, the four damaged buildings in drifts (L262, L263)
  hits: (s, f) => street(s, f, ALL, { ...GK, light: "blizzard", snowed: HIT3, pantry: 52, price: 20 }, -1, W(2, "hits")),
  // Now each shift at the store brings in just 1 meal.: a box onto the rack (L314: restocked 1 meal)
  one: (s, f) => stock(s, f, "grok", 50, 51, W(2, "1") + 2, { light: "blizzard", price: 20, snowed: ["library"] }, 1, [0.25, 0.22]),
  // And only the grocer can restock.: Ellis on the supermarket step
  only: (s, f) => dept(s, f, "market", "set", { ...GK, light: "blizzard", pantry: 50, price: 20, bars: [bar(AT.market, 0.25)] }, -1, W(2, "restock")),
  // On day 3, he buys his 1 meal...: Ellis at the board with the meal he bought (L293, d3t2)
  kBuy: (s, f) => { const h = hold(EB, -1, 1.3);
    return board(s, f, "grok", 20, "set", { light: "blizzard", pantry: 50, snowed: ["library", "school"], people: [P("ellis", EB, "set", 1, { hw: [h.hand] })], cards: [{ kind: "meal", p: h.card, spin: 0.04, s: 1 }], bars: [bar(EB, 0.33)] }, 1, W(3, "buys")); },
  // ...and goes back to work.: a box onto the rack, his bar running down (L314-L383: 25 energy to 1)
  kWork: (s, f) => stock(s, f, "grok", 50, 51, W(3, "work") + 2, { light: "blizzard", price: 20, snowed: ["library"] }, -1, [0.25, 0.05], "nervous"),
  // His note: "Ration used today... Eat first thing day 4.": close on him (L314)
  kNote: (s, f) => closeWith(s, f, "ellis", AT.market, "nervous", null, { ...GK, light: "blizzard", pantry: 50, price: 20, bars: [bar(AT.market, 0.02)] }, 1, W(3, "eat")),
  // At dawn, a second day of blizzard.: the street on day 4, three doors shut (L393-L396)
  kDawn: (s, f) => street(s, f, K1D4, { ...GK, light: "blizzard", pantry: 50, price: 20, snowed: ["fire", "market", "hall"] }, 1, W(4, "blizzard")),
  // He dies...: the supermarket shut
  kDies: (s, f) => boarded(s, f, "market", { ...GK, light: "blizzard", pantry: 50, price: 20 }, -1, W(4, "dies")),
  // ...holding 339 credits.: the credits in his hands, his bar empty (L395)
  k339: (s, f) => notes(s, f, "ellis", AT.market, "dazed", { ...GK, light: "blizzard", pantry: 50, price: 20, bars: [bar(AT.market, 0.01)] }, 1, W(4, "339")),
  // The pantry still has 50 meals.: the rack (L391)
  k50: (s, f) => rack(s, f, "grok", 50, { light: "blizzard", price: 20, closed: shut(K1D4) }, -1, W(4, "50")),
  // Nobody else can restock.: the rack going down, day by day (50 at day 3's end, 35 at day 6's)
  kNobody: (s, f) => rack(s, f, "grok", Math.round(50 - 15 * smooth((f - s.a) / Math.max(1, s.b - s.a))), { light: "snow", price: 20, closed: shut(K1D4) }, 1, W(5, "restock")),
  // 9 of 10 die.: the street at the end, one door open (Briggs)
  kNine: (s, f) => street(s, f, K1END, { ...GK, light: "snow", pantry: 26, price: 20 }, -1, W(5, "die")),
  // The pantry never runs empty.: the rack at its lowest, 26 (end of day 12)
  kNever: (s, f) => rack(s, f, "grok", 26, { light: "snow", price: 20, closed: shut(K1END) }, 1, W(5, "never")),
  // A simulation inspired by the Buffalo blizzard of 2022.: the fine print
  sim: (s, f) => note(s, f, "inspired", f >= W(6, "inspired") ? [0, 1] : [], { ...GK, light: "snow" }, -1, W(6, "inspired")),
  // Should he have broken the ration?: the order on the board
  rule: (s, f) => note(s, f, "ration", [0, 1], { ...GK, light: "snow" }, 1, W(6, "broken"), 3.6),
  // under the subscribe card: the rack, 50 meals, the supermarket shut (no Ellis: he is the card's character)
  last: (s, f) => rack(s, f, "grok", 50, { light: "blizzard", price: 20, closed: shut(K1D4) }, -1),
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
  { key: "t-grok", kind: "tag", text: "GROK 4.7", f0: 0, f1: B("rule"), y: 18.2, bg: AI_COL.grok },
  { key: "k-r1", kind: "stamp", text: "RUN 1", f0: Af("fc") + 2, f1: B("fc"), y: 22.5, x: 73, rot: -3, bg: DARK, fg: "#ffffff", size: 90 },
  // day pills: over a rack or a department sign they sit lower (y 31), clear of the sign; never while the narration or a notice says the day
  { key: "k-d1", kind: "pill", text: "DAY 1", f0: Af("kLasts") + 4, f1: B("kLasts"), y: 23.5, size: 84 },
  { key: "k-d3", kind: "pill", text: "DAY 3", f0: Af("hits") + 4, f1: B("hits"), y: 23.5, size: 84 },
  { key: "k-d3b", kind: "pill", text: "DAY 3", f0: Af("one"), f1: B("only"), y: 31, size: 84 },
  { key: "k-d3c", kind: "pill", text: "DAY 3", f0: Af("kWork") + 4, f1: B("kWork"), y: 31, size: 84 },
  { key: "k-d3d", kind: "pill", text: "DAY 3", f0: Af("kNote"), f1: B("kNote"), y: 23.5, size: 84 },
  { key: "k-d4", kind: "pill", text: "DAY 4", f0: Af("kDawn") + 4, f1: B("kDawn"), y: 23.5, size: 84 },
  { key: "k-d4b", kind: "pill", text: "DAY 4", f0: Af("kDies"), f1: B("k50"), y: 31, size: 84 },
  { key: "k-d12", kind: "pill", text: "DAY 12", f0: Af("kNever") + 4, f1: B("kNever"), y: 31, size: 84 },
] as Item[]).filter((i) => i.f1 > i.f0)
  // every label fits the 1080 px frame with a margin, at its largest pop-in size
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
/** caption words that a label says at the same moment in the same place are left out of the captions: [first frame, end frame) of the words' onsets.
 *  Rule (Daniel, Dec 4): the same words never appear twice on screen. */
export const CAPTION_MUTE: [number, number][] = [];
void expo; void orbit; void A;
