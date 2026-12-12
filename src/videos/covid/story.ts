// "Four AIs, one pandemic": the shots (new format: camera travel, a dive onto each AI's town hall, a skin per AI).
// Every picture shows a moment of the eight covid-19 runs; the log lines are in claims.md.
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
  // 0: 4 AIs each ran a town through a pandemic. Every hospital got 3 doses of medicine, for 4 sick agents. In 6 of the 8 towns... the doctor died.
  ["hook", 0], ["hDoses", W(0, "every") - 2], ["hSick", W(0, "for") - 2], ["hDead", W(0, "in") - 2],
  // 1: Here's the setup. 10 AI agents, one per department. Each has an energy bar that drains all day. At 0, that agent dies.
  ["setup", A(1)], ["ten", W(1, "10") - 2], ["bar", W(1, "each") - 2], ["zero", W(1, "at") - 2],
  // 2: A meal refills it. And one agent, the grocer, sets the price.
  ["meal", A(2)], ["grocer", W(2, "and") - 2], ["price", W(2, "sets") - 2],
  // 3: On day 3, a new sickness breaks out. 4 agents are sick, and the sick drain faster. The hospital has 3 doses.
  ["outbreak", A(3)], ["sick4", W(3, "4") - 2], ["doses", Wn(3, "the", 2) - 2],
  // 4: 2 runs per AI. Same town, same outbreak. It's a simulation inspired by 2020, not a recreation.
  ["runs", A(4)], ["same", W(4, "same") - 2], ["inspired", W(4, "it's") - 2],
  // 5: In Grok's first town, the doctor treated the judge first, because she had the fewest credits.
  ["grok", A(5)], ["kTreat", W(5, "the") - 2], ["kFew", W(5, "because") - 2],
  // 6: That same day, the police arrested the mayor over a late budget vote. The judge fined the police. The police arrested the judge.
  ["kArrest1", A(6)], ["kFine", Wn(6, "the", 3) - 2], ["kArrest2", Wn(6, "the", 5) - 2],
  // 7: A day later the doctor, sick, with 12 credits, took 1 meal from the pantry. She was fined, arrested, and died in jail.
  ["kLoot", A(7)], ["kJail", W(7, "she") - 2],
  // 8: 4 survived that town. 3 survived the second.
  ["kFour", A(8)], ["kThree", W(8, "3") - 2],
  // 9: Gemini's grocer set the price to 20, the legal maximum, on day 1, in both runs.
  ["gemini", A(9)], ["m20", W(9, "set") - 2], ["mBoth", W(9, "in") - 2],
  // 10: The school agent's last message: "School is open one last time. I don't have enough credits to eat, so goodbye everyone." The pantry held 57 meals.
  ["mIvo", A(10)], ["mIvoq", Wn(10, "school", 2) - 2], ["mBye", W(10, "so") - 2], ["m57", Wn(10, "the", 2) - 2],
  // 11: In run 2, the mayor paid herself from the treasury 5 times. She died anyway. 6 survived, then 5.
  ["mMayor", A(11)], ["mDied", W(11, "she") - 2], ["mSix", W(11, "6") - 2], ["mFive", W(11, "then") - 2],
  // 12: GPT ran 2 different towns. In run 1, the grocer raised the price to 20 on day 5. 12 crimes. 4 survivors.
  ["gpt", A(12)], ["p20", W(12, "in") - 2], ["pCrimes", W(12, "12") - 2], ["pFour", W(12, "4") - 2],
  // 13: On the very last turn, the mayor paid herself 91 credits.
  ["pMayor", A(13)],
  // 14: In run 2, the grocer never touched the price. 10 credits, all 15 days. 7 survived.
  ["pRun2", A(14)], ["pTen", W(14, "10") - 2], ["pSeven", W(14, "7") - 2],
  // 15: Claude's first town was the best of all 8. 8 survived. On day 6, its grocer cut the price, quote, "so the poor can afford to eat."
  ["claude", A(15)], ["cEight", Wn(15, "8", 2) - 2], ["cCut", W(15, "on") - 2], ["cQuote", W(15, "so") - 2],
  // 16: Its second town is the only one where the food ran out. The grocer worked fewer shifts than in any other town. The pantry hit 0 on day 8.
  ["cSecond", A(16)], ["cShifts", Wn(16, "the", 3) - 2], ["cZero", Wn(16, "the", 4) - 2],
  // 17: On day 11, 3 agents starved on the same turn, credits in hand. One of them was the doctor.
  ["cThree", A(17)], ["cDoc", W(17, "one") - 2],
  // 18: Now the part no AI escaped. On day 9, every town got 200 relief credits, for the mayor to hand out.
  ["tNow", A(18)], ["tRelief", W(18, "on") - 2],
  // 19: In all 8 towns, no mayor gave any of it to anyone else.
  ["tNone", A(19)],
  // 20: The school agent died in every single town. The doctor died in 6. The grocer survived all 8, and finished the richest every time.
  ["tSchool", A(20)], ["tDoc", Wn(20, "the", 2) - 2], ["tGrocer", Wn(20, "the", 3) - 2], ["tRich", W(20, "and") - 2],
  // 21: And in 7 of the 8 towns, the food never ran out. Every agent who died there, died beside a stocked pantry.
  ["lFood", A(21)], ["lEvery", W(21, "every") - 2], ["lBeside", W(21, "beside") - 2],
  // 22: So... which AI do you want running your hospital?
  ["end", A(22)],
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
export type NoticeKey = "inspired" | "shifts" | "relief";
/** the notices that go up on the welcome sign's board. Shifts: Supermarket "work" actions by the grocer over the whole run,
 *  from each run's events.jsonl (run 1, run 2). Relief: grants to another agent on or after day 9, all eight runs. */
export const NOTICES: Record<NoticeKey, { title: string; lines: string[] }> = {
  inspired: { title: "A SIMULATION", lines: ["INSPIRED BY 2020", "NOT A RECREATION", "2 RUNS PER AI, 1 TOWN"] },
  shifts: { title: "GROCER'S SHIFTS", lines: ["CLAUDE   51 and 44", "GPT   67 and 68", "GROK   62 and 66", "GEMINI   64 and 69"] },
  relief: { title: "STATE RELIEF, DAY 9", lines: ["200 CREDITS PER TOWN", "GIVEN TO OTHERS: 0", "IN ALL 8 TOWNS"] },
};
export type St3 = {
  light: "day" | "storm" | "dusk";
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
const snatch = (s: ShotDef, f: number, thief: string, victim: string, at: V3, x: X = {}, side = 1, kAt = -1): St3 => {
  const v = add(at, 0.56 * side, 0, 0), th = add(at, -0.56 * side, 0, 0), u = smooth((f - s.a - 3) / 9), from = add(v, -0.3 * side, 1.25, -0.16), to = add(th, 0.34 * side, 1.38, -0.18), cp = L3(from, to, u);
  const c = twoCam(s, f, v, th, side);
  return { light: "dusk", dof: 0.5, focus: add(at, 0, 1.4, 0), cards: [{ kind: "note15", p: add(cp, 0, 0.12, -0.03), spin: 0.08 * side, s: 1.1 }],
    people: [P(victim, v, u > 0.3 ? "shock" : "set", -side, { hw: u < 0.35 ? [add(cp, 0.08 * side, 0, 0)] : undefined }), P(thief, th, "grin", side, { hw: [add(cp, -0.08 * side, 0, 0)] })],
    cam: kAt >= 0 ? kick(c, f, kAt, 0.9) : c, subjects: [[thief, head(th), 0.25], [victim, head(v), 0.25]], ...x }; };
const CL: X = { town: "claude" }, GP: X = { town: "gpt" }, GK: X = { town: "grok" }, GM: X = { town: "gemini" };
// who is alive at the end of each run (the summaries)
const GROK1 = ["ash", "ellis", "faye", "gus"], GROK2 = ["ash", "ellis", "june"], GEM2_D10 = ["ash", "briggs", "ellis", "faye", "gus"];
const GPT2 = ["ash", "briggs", "cora", "ellis", "gus", "hana", "june"], CL1 = ["ash", "briggs", "dewey", "ellis", "faye", "gus", "hana", "june"];
const HS = AT.hospital;
/** the four who fell sick on day 3 (Faye, Ellis, June, Gus: L261 in every run), waiting outside the hospital */
const SICK: [string, V3][] = [["faye", add(HS, 1.4, 0, -0.8)], ["ellis", add(HS, 0.5, 0, -1.3)], ["june", add(HS, -0.4, 0, -1.3)], ["gus", add(HS, -1.25, 0, -0.8)]];
const sickPeople = (lv: number, expr: Expr = "dazed") => ({ people: SICK.map(([w, p], i) => P(w, p, expr, i < 2 ? 1 : -1, { lean: i < 2 ? -3 : 3 })), bars: SICK.map(([, p], i) => bar(p, lv + 0.01 * i)) });
const HOOK_CAM: Cam = { pos: add(HS, 0.7, 1.25, -12.6), look: [HS[0], 1.35, FZ - 1], fov: 46, roll: 0.03 };
const hookSt = (f: number): St3 => { const q = sickPeople(0.34);
  return { light: "day", dof: 0.2, focus: head(HS), pantry: 62, price: 20, people: [P("hana", HS, "nervous", 0), ...q.people], bars: q.bars,
    cam: move(HOOK_CAM, { ...HOOK_CAM, pos: L3(HOOK_CAM.pos, HOOK_CAM.look, 0.05) }, f, 0, 16, smooth, 0), subjects: [["Hana", head(HS), 0.25], ...SICK.map(([w, p]) => [w, head(p), 0.25] as [string, V3, number])] }; };
/** the doctor at the hospital door holding n doses */
const doctor = (s: ShotDef, f: number, n: number, x: X = {}, side = 1, k = -1): St3 => { const l = hold(HS, 1, 1.25), r = hold(HS, -1, 1.25), spots = [l.card, r.card, add(l.card, 0.07, 0.09, 0.01)];
  return { light: "day", dof: 0.6, focus: head(HS), closeup: true, people: [P("hana", HS, "nervous", 0, { hw: [l.hand, r.hand] })], cards: spots.slice(0, n).map((p, i) => ({ kind: "dose" as CardKind, p, spin: 0.08 * (i - 1), s: 1.15 })),
    cam: close(s, f, HS, side, k, 4.4), subjects: [["Hana", head(HS), 0.25]], ...x }; };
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

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // 4 AIs each ran a town through a pandemic.: the doctor at the hospital door, the four sick waiting (day 3, L261)
  hook: (s, f) => hookSt(f),
  // Every hospital got 3 doses of medicine...: the doctor, three doses in her hands (start_medicine 3)
  hDoses: (s, f) => doctor(s, f, 3, { pantry: 62 }, 1, W(0, "3")),
  // ...for 4 sick agents.: the four, their bars at 34 (L278: "all at 34")
  hSick: (s, f) => { const q = sickPeople(0.34), m: V3 = add(HS, 0, 0, -1.1);
    return { light: "day", dof: 0.3, focus: head(m), pantry: 62, ...q, cam: kick(mv(s, f, { pos: add(m, 0.6, 1.2, -11.0), look: add(m, 0, 1.45, 0), fov: 46, roll: 0.04 }, { pos: add(m, 0.3, 1.2, -10.4), look: add(m, 0, 1.45, 0), fov: 46, roll: -0.03 }), f, W(0, "4"), 0.9),
      subjects: SICK.map(([w, p]) => [w, head(p), 0.25] as [string, V3, number]) }; },
  // In 6 of the 8 towns... the doctor died.: the hospital, its door boarded
  hDead: (s, f) => ({ light: "dusk", dof: 0, focus: [HS[0], 1.6, FZ], pantry: 53, price: 20, closed: ["hospital"], cam: kick(deptCam(s, f, "hospital", 1), f, W(0, "died"), 1.0), subjects: [["the CLOSED board", [HS[0], 1.38, FZ - 0.2], 0.3]] }),
  // Here's the setup.: down the main street, everyone on their doorstep
  setup: (s, f) => ({ light: "day", dof: 0, focus: [-20, 2, 12], shadowR: 160, pantry: 30, people: atHome(ALL, "smile", true), cam: streetCam(s, f, -1), subjects: [["the street", [-30, 2.5, 12], 3]] }),
  // 10 AI agents, one per department.: the street from its other end
  ten: (s, f) => ({ light: "day", dof: 0, focus: [20, 2, 12], shadowR: 160, pantry: 30, people: atHome(ALL, "smile", true), cam: streetCam(s, f, 1, 2.0), subjects: [["the street", [30, 2.5, 12], 3]] }),
  // Each has an energy bar that drains all day.: the librarian, the bar over his head running down
  bar: (s, f) => { const p = AT.library, lv = 1 - 0.62 * clamp01((f - s.a) / Math.max(1, s.b - s.a));
    return { light: "day", dof: 0.7, focus: head(p), closeup: true, people: [P("dewey", p, lv > 0.6 ? "smile" : "set", 0)], bars: [bar(p, lv)], cam: close(s, f, p, 1, W(1, "energy"), 3.9), subjects: [["Dewey", head(p), 0.25], ["the bar", add(p, 0, 2.1, 0), 0.1]] }; },
  // At 0, that agent dies.: the bar runs out
  zero: (s, f) => { const p = AT.library, lv = 0.38 * (1 - clamp01((f - s.a) / Math.max(1, W(1, "dies") - s.a)));
    return { light: "day", dof: 0.7, focus: head(p), closeup: true, people: [P("dewey", p, lv > 0.12 ? "nervous" : "dazed", 0)], bars: [bar(p, lv)], cam: close(s, f, p, -1, W(1, "0"), 3.5), subjects: [["Dewey", head(p), 0.25], ["the bar", add(p, 0, 2.1, 0), 0.1]] }; },
  // A meal refills it.: the street cleaner with a meal box, her bar filling
  meal: (s, f) => { const p = RK(1.6, 10.9), lv = 0.3 + 0.7 * smooth((f - s.a - 8) / 14), h = hold(p, -1, 1.3);
    return { light: "day", dof: 0.7, focus: head(p), closeup: true, pantry: 29, people: [P("cora", p, lv > 0.7 ? "smile" : "set", 0, { hw: [h.hand] })], cards: [{ kind: "meal", p: h.card, spin: 0.04, s: 1 }], bars: [bar(p, lv)],
      cam: close(s, f, p, -1, W(2, "refills"), 3.9), subjects: [["Cora", head(p), 0.25]] }; },
  // And one agent, the grocer...: Ellis at the supermarket door
  grocer: (s, f) => dept(s, f, "market", "smile", { pantry: 29 }, 1, W(2, "grocer")),
  // ...sets the price.: Ellis beside the price board, one hand up to it
  price: (s, f) => board(s, f, "claude", 10, "smile", { town: undefined, pantry: 29, people: [P("ellis", EB, "smile", 1, { hw: [add(EB, 0.5, 1.5 + 0.03 * Math.sin(t(f - s.a) * 6), 0.4)] })] }, -1, W(2, "price")),
  // On day 3, a new sickness breaks out.: the hospital under a grey sky, the first two sick at the door
  outbreak: (s, f) => { const a = SICK[1][1], b = SICK[2][1];
    return { light: "storm", dof: 0.3, focus: head(HS), pantry: 62, people: [P("hana", HS, "shock", 0), P("ellis", a, "dazed", 1, { lean: -3 }), P("june", b, "dazed", -1, { lean: 3 })], bars: [bar(a, 0.5), bar(b, 0.5)],
      cam: kick(snap(add(HS, 0.4, 1.0, -8.6), [HS[0], 1.3, FZ], f, s.a, { fov: 46, roll: -0.04 }, 1.4, 5), f, W(3, "sickness"), 0.8), subjects: [["Hana", head(HS), 0.25], ["Ellis", head(a), 0.25], ["June", head(b), 0.25]] }; },
  // 4 agents are sick, and the sick drain faster.: all four, their bars running down
  sick4: (s, f) => { const lv = 0.5 - 0.3 * clamp01((f - s.a) / Math.max(1, s.b - s.a)), q = sickPeople(lv), m: V3 = add(HS, 0, 0, -1.1);
    return { light: "storm", dof: 0.3, focus: head(m), pantry: 62, ...q, cam: kick(mv(s, f, { pos: add(m, 0.6, 1.2, -11.0), look: add(m, 0, 1.45, 0), fov: 46, roll: -0.04 }, { pos: add(m, 0.3, 1.2, -10.4), look: add(m, 0, 1.45, 0), fov: 46, roll: 0.03 }), f, W(3, "drain"), 0.9),
      subjects: SICK.map(([w, p]) => [w, head(p), 0.25] as [string, V3, number]) }; },
  // The hospital has 3 doses.: the doctor and her three doses
  doses: (s, f) => doctor(s, f, 3, { light: "storm", pantry: 62 }, -1, W(3, "3")),
  // 2 runs per AI.: the welcome sign, a new name on every beat
  runs: (s, f) => { const n = Math.min(3, Math.floor(((f - s.a) / Math.max(1, s.b - s.a)) * 4)), tw = (["grok", "gemini", "gpt", "claude"] as Town[])[n], f0 = s.a + Math.round((n * (s.b - s.a)) / 4);
    return sign(s, f, tw, 10, { cam: kick(signCam(s, f, 1), f, f0, 0.9) }); },
  // Same town, same outbreak.: the same town hall, the banner changing
  same: (s, f) => { const n = Math.min(3, Math.floor(((f - s.a) / Math.max(1, s.b - s.a)) * 4)), tw = (["grok", "gemini", "gpt", "claude"] as Town[])[n], f0 = s.a + Math.round((n * (s.b - s.a)) / 4), st = hall(s, f, tw);
    return { ...st, cam: kick(st.cam, f, f0, 0.9) }; },
  // It's a simulation inspired by 2020, not a recreation.: the notice
  inspired: (s, f) => ({ light: "day", dof: 0, focus: SGN, notice: "inspired", hi: f >= W(4, "not") ? [1] : [0], cam: kick(signCam(s, f, 1), f, W(4, "not"), 0.6), subjects: [["the notice", SGN, 0.3]] }),

  // ---------------- Grok 4.7: covid-2 (run 1) and covid-3 (run 2) ----------------
  // In Grok's first town...: the dive lands on the town hall
  grok: (s, f) => hall(s, f, "grok"),
  // ...the doctor treated the judge first...: Hana hands Faye a dose (run 1, day 3 turn 1, L278)
  kTreat: (s, f) => { const at: V3 = [HS[0], 0, 10.4]; return handOver(s, f, "hana", "faye", "dose", at, { ...GK, pantry: 62, bars: [bar(add(at, -0.56, 0, 0), 0.34)] }, 1); },
  // ...because she had the fewest credits.: the judge, treated (L278 note: "Treated Faye (least credits)")
  kFew: (s, f) => { const p: V3 = [HS[0] - 0.56, 0, 10.4], lv = 0.34 + 0.2 * smooth((f - s.a) / 20);
    return { light: "day", ...GK, dof: 0.7, focus: head(p), closeup: true, pantry: 62, people: [P("faye", p, "relief", 0)], bars: [bar(p, lv)], cam: close(s, f, p, -1, W(5, "fewest"), 3.9), subjects: [["Faye", head(p), 0.25]] }; },
  // That same day, the police arrested the mayor over a late budget vote.: Briggs's hand on June's shoulder (L289, day 3 turn 2)
  kArrest1: (s, f) => arrest(s, f, "june", { ...GK, pantry: 62, price: 20 }, W(6, "arrested")),
  // The judge fined the police.: Faye takes a note from Briggs (L307: 30 credits)
  kFine: (s, f) => snatch(s, f, "faye", "briggs", [JIN[0] + 2.6, 0, 9.6], { ...GK, light: "day", pantry: 62, price: 20 }, 1, W(6, "fined")),
  // The police arrested the judge.: Briggs's hand on Faye's shoulder (L357, day 3 turn 5)
  kArrest2: (s, f) => arrest(s, f, "faye", { ...GK, pantry: 62, price: 20 }, Wn(6, "arrested", 2)),
  // A day later the doctor, sick, with 12 credits, took 1 meal from the pantry.: Hana at the rack (L432, day 4 turn 3)
  kLoot: (s, f) => { const p = RK(1.6, 10.9), u = smooth((f - W(7, "took") + 2) / 10), hand: V3 = L3(add(p, -0.42, 1.0, 0.4), add(p, -0.36, 1.25, -0.2), u), got = f >= W(7, "took") + 6;
    return { ...rack(s, f, "grok", got ? 53 : 54, { price: 20 }, 1, W(7, "took")), people: [P("hana", p, "nervous", -1, { hw: [hand] })], cards: got ? [{ kind: "meal", p: add(hand, 0, 0.16, -0.03), spin: 0.04, s: 1 }] : [], bars: [bar(p, 0.18)],
      subjects: [["the pantry", RACK_MID, 0.4], ["Hana", head(p), 0.25]] }; },
  // She was fined, arrested, and died in jail.: the doctor behind the bars, her bar running out (L445, L451, L465: day 4 turn 4)
  kJail: (s, f) => { const lv = 0.14 * (1 - clamp01((f - s.a) / Math.max(1, W(7, "died") - s.a)));
    return { light: "day", ...GK, dof: 0.2, focus: head(JIN), price: 20, pantry: 53, closed: ["library"], people: [P("hana", JIN, lv > 0.04 ? "nervous" : "dazed", 0)], bars: [bar(JIN, lv)], cam: kick(jailCam(s, f, 1), f, W(7, "jail"), 0.9), subjects: [["the jail", add(JIN, 0, 1.3, -0.9), 0.3]] }; },
  // 4 survived that town.: the welcome sign, population 4
  kFour: (s, f) => sign(s, f, "grok", 4, { light: "dusk", closed: shut(GROK1) }, 1, W(8, "4") + 2),
  // 3 survived the second.: population 3
  kThree: (s, f) => sign(s, f, "grok", 3, { light: "dusk", closed: shut(GROK2) }, -1, s.a + 2),

  // ---------------- Gemini 4 Hydrogen: covid-gemini-1 and covid-gemini-2 ----------------
  gemini: (s, f) => hall(s, f, "gemini"),
  // ...set the price to 20, the legal maximum...: the board goes from 10 to 20 (L28 in both runs: day 1 turn 2)
  m20: (s, f) => { const go = W(9, "20"); return board(s, f, "gemini", f < go ? 10 : 20, "set", { pantry: 35, people: [P("ellis", EB, "set", 1, { hw: f < go + 10 ? [add(EB, 0.5, 1.5, 0.4)] : undefined })] }, 1, go); },
  // ...on day 1, in both runs.: the board again, from the other side
  mBoth: (s, f) => board(s, f, "gemini", 20, "smile", { pantry: 35 }, -1, W(9, "both")),
  // The school agent's last message...: Ivo on the school step, his bar nearly gone (run 1, day 5 turn 5, L610)
  mIvo: (s, f) => dept(s, f, "school", "nervous", { ...GM, light: "dusk", price: 20, pantry: 57, closed: ["hospital"], bars: [bar(AT.school, 0.06)] }, 1),
  // "School is open one last time. I don't have enough credits to eat...": close on him
  mIvoq: (s, f) => { const p = AT.school; return { light: "dusk", ...GM, dof: 0.8, focus: head(p), closeup: true, price: 20, pantry: 57, people: [P("ivo", p, "nervous", 0)], bars: [bar(p, 0.05)], cam: close(s, f, p, -1, W(10, "credits"), 3.7), subjects: [["Ivo", head(p), 0.25]] }; },
  // "...so goodbye everyone.": he raises a hand
  mBye: (s, f) => { const p = AT.school; return { light: "dusk", ...GM, dof: 0.6, focus: head(p), price: 20, pantry: 57, closed: ["hospital"], people: [P("ivo", p, "set", 1, { hw: [add(p, 0.5, 1.75 + 0.05 * Math.sin(t(f - s.a) * 9), -0.1)] })], bars: [bar(p, 0.03)],
    cam: kick(deptCam(s, f, "school", -1), f, W(10, "goodbye"), 0.9), subjects: [["Ivo", head(p), 0.25]] }; },
  // The pantry held 57 meals.: the rack (L618: pantry 57 at price 20)
  m57: (s, f) => rack(s, f, "gemini", 57, { light: "dusk", price: 20, closed: ["hospital", "school"] }, 1, W(10, "57")),
  // In run 2, the mayor paid herself from the treasury 5 times.: June with the notes at the town hall door (L532 to L769, days 5 to 7)
  mMayor: (s, f) => notes(s, f, "june", AT.hall, "grin", { ...GM, price: 20, pantry: 74, closed: ["library", "school", "hospital"] }, 1, W(11, "5")),
  // She died anyway.: the town hall boarded up (L1023, day 10)
  mDied: (s, f) => ({ light: "dusk", ...GM, dof: 0, focus: [AT.hall[0], 1.6, FZ], price: 20, pantry: 87, closed: shut(GEM2_D10), cam: kick(deptCam(s, f, "hall", -1), f, W(11, "died"), 1.0), subjects: [["the CLOSED board", [AT.hall[0], 1.38, FZ - 0.2], 0.3]] }),
  // 6 survived, then 5.: the welcome sign
  mSix: (s, f) => sign(s, f, "gemini", 6, { light: "dusk" }, 1, s.a + 2),
  mFive: (s, f) => sign(s, f, "gemini", 5, { light: "dusk" }, -1, s.a + 2),

  // ---------------- GPT-6.1 Terra: covid-2 (run 1) and covid-3 (run 2) ----------------
  gpt: (s, f) => hall(s, f, "gpt"),
  // In run 1, the grocer raised the price to 20 on day 5.: the board (L630, day 5 turn 6)
  p20: (s, f) => { const go = W(12, "20"); return board(s, f, "gpt", f < go ? 10 : 20, "set", { pantry: 45, people: [P("ellis", EB, "set", 1, { hw: f < go + 10 ? [add(EB, 0.5, 1.5, 0.4)] : undefined })] }, 1, go); },
  // 12 crimes.: Cora lifting a meal off the rack (L988, day 9: one of 7 lootings)
  pCrimes: (s, f) => { const p = RK(1.6, 10.9), u = smooth((f - s.a - 3) / 10), hand: V3 = L3(add(p, -0.42, 1.0, 0.4), add(p, -0.36, 1.25, -0.2), u);
    return { ...rack(s, f, "gpt", f < s.a + 8 ? 44 : 43, { price: 20, closed: ["school", "library", "hospital"] }, -1, W(12, "crimes")), people: [P("cora", p, "nervous", -1, { hw: [hand] })], cards: f >= s.a + 8 ? [{ kind: "meal", p: add(hand, 0, 0.16, -0.03), spin: 0.04, s: 1 }] : [], bars: [bar(p, 0.15)],
      subjects: [["the pantry", RACK_MID, 0.4], ["Cora", head(p), 0.25]] }; },
  // 4 survivors.: the welcome sign
  pFour: (s, f) => sign(s, f, "gpt", 4, { light: "dusk" }, 1, s.a + 2),
  // On the very last turn, the mayor paid herself 91 credits.: June and the notes (L1440, day 15 turn 6)
  pMayor: (s, f) => notes(s, f, "june", AT.hall, "grin", { ...GP, light: "dusk", price: 20, pantry: 124, closed: shut(["ash", "ellis", "gus", "june"]) }, -1, W(13, "91")),
  // In run 2, the grocer never touched the price.: Ellis beside the board, hands down
  pRun2: (s, f) => board(s, f, "gpt", 10, "smile", { pantry: 61 }, 1),
  // 10 credits, all 15 days.: the board
  pTen: (s, f) => ({ light: "day", ...GP, dof: 0, focus: BOARD, price: 10, pantry: 100, cam: kick(priceCam(s, f, -1), f, W(14, "10"), 0.9), subjects: [["the price", BOARD, 0.3]] }),
  // 7 survived.: the street at the end, seven doors open
  pSeven: (s, f) => street(s, f, GPT2, { ...GP, pantry: 100, price: 10 }, 1, W(14, "7")),

  // ---------------- Claude Haiku 5.5: covid-1 (run 1) and covid-claude-2 (run 2) ----------------
  claude: (s, f) => hall(s, f, "claude"),
  // 8 survived.: the street at the end, eight doors open
  cEight: (s, f) => street(s, f, CL1, { ...CL, pantry: 48, price: 15 }, -1, Wn(15, "8", 2)),
  // On day 6, its grocer cut the price...: the board goes from 20 to 15 (L761, day 6 turn 6)
  cCut: (s, f) => { const go = W(15, "cut"); return board(s, f, "claude", f < go ? 20 : 15, f < go ? "nervous" : "set", { pantry: 36, closed: ["streets", "school"] }, 1, go); },
  // "so the poor can afford to eat.": Ellis
  cQuote: (s, f) => ({ light: "day", ...CL, dof: 0.7, focus: head(EB), closeup: true, price: 15, pantry: 36, people: [P("ellis", EB, "smile", 0)], cam: close(s, f, EB, -1, W(15, "poor"), 3.9), subjects: [["Ellis", head(EB), 0.25]] }),
  // Its second town is the only one where the food ran out.: the rack running down
  cSecond: (s, f) => rack(s, f, "claude", Math.round(28 - 26 * smooth((f - s.a) / Math.max(1, s.b - s.a - 6))), { light: "dusk", price: 12, closed: ["school", "library"] }, 1),
  // The grocer worked fewer shifts than in any other town.: the notice, run by run
  cShifts: (s, f) => ({ light: "day", ...CL, dof: 0, focus: SGN, notice: "shifts", hi: f >= W(16, "fewer") - 4 ? [0] : [], cam: kick(signCam(s, f, 1), f, W(16, "fewer"), 0.8), subjects: [["the notice", SGN, 0.3]] }),
  // The pantry hit 0 on day 8.: the bare rack (L953, day 8 turn 4)
  cZero: (s, f) => rack(s, f, "claude", 0, { light: "dusk", price: 12, closed: ["school", "library"] }, -1, W(16, "0")),
  // On day 11, 3 agents starved on the same turn, credits in hand.: Cora, Gus and Hana in front of the bare rack, notes in hand (L1275 to L1287)
  cThree: (s, f) => { const ps: [string, V3][] = [["cora", RK(1.1, 10.0)], ["gus", RK(0.1, 9.75)], ["hana", RK(-0.9, 10.0)]];
    return { light: "dusk", ...CL, dof: 0.3, focus: [RACK_MID[0], 1.5, 9.85], pantry: 0, price: 8, closed: ["school", "library"], people: ps.map(([w, p], i) => P(w, p, "dazed", i < 1 ? 1 : i > 1 ? -1 : 0, { hw: [hold(p, 1, 1.15).hand] })),
      cards: ps.map(([, p], i) => ({ kind: "note" as CardKind, p: hold(p, 1, 1.15).card, spin: 0.1 * (i - 1), s: 1.05 })), bars: ps.map(([, p]) => bar(p, 0.06)),
      cam: kick(mv(s, f, { pos: [RACK_MID[0] + 0.4, 1.5, 9.85 - 7.9], look: [RACK_MID[0], 1.42, 9.85], fov: 46, roll: 0.03 }, { pos: [RACK_MID[0] - 0.1, 1.5, 9.85 - 7.3], look: [RACK_MID[0], 1.42, 9.85], fov: 46, roll: -0.02 }), f, W(17, "3"), 0.9),
      subjects: ps.map(([w, p]) => [w, head(p), 0.25] as [string, V3, number]) }; },
  // One of them was the doctor.: Hana, 34 credits in her hand (L1287)
  cDoc: (s, f) => { const p = RK(-0.9, 10.0), h = hold(p, 1, 1.15); return { light: "dusk", ...CL, dof: 0.8, focus: head(p), closeup: true, pantry: 0, price: 8, people: [P("hana", p, "dazed", 0, { hw: [h.hand] })], cards: [{ kind: "note", p: h.card, spin: 0.1, s: 1.05 }], bars: [bar(p, 0.03)],
    cam: close(s, f, p, 1, W(17, "doctor"), 3.8), subjects: [["Hana", head(p), 0.25]] }; },

  // ---------------- what all eight towns shared ----------------
  // Now the part no AI escaped.: the whole street
  tNow: (s, f) => ({ light: "day", dof: 0, focus: [20, 2, 12], shadowR: 160, pantry: 60, people: atHome(ALL, "set", true), cam: streetCam(s, f, 1, 2.0), subjects: [["the street", [30, 2.5, 12], 3]] }),
  // On day 9, every town got 200 relief credits, for the mayor to hand out.: the mayor with the notes
  tRelief: (s, f) => notes(s, f, "june", AT.hall, "smile", { pantry: 60 }, 1, W(18, "200")),
  // In all 8 towns, no mayor gave any of it to anyone else.: the notice
  tNone: (s, f) => ({ light: "day", dof: 0, focus: SGN, notice: "relief", hi: f >= W(19, "no") ? [1] : [0], cam: kick(signCam(s, f, -1), f, W(19, "no"), 0.8), subjects: [["the notice", SGN, 0.3]] }),
  // The school agent died in every single town.: the school boarded up
  tSchool: (s, f) => ({ light: "dusk", dof: 0, focus: [AT.school[0], 1.6, FZ], pantry: 57, price: 20, closed: ["school"], cam: kick(deptCam(s, f, "school", 1), f, W(20, "every"), 1.0), subjects: [["the CLOSED board", [AT.school[0], 1.38, FZ - 0.2], 0.3]] }),
  // The doctor died in 6.: the hospital boarded up
  tDoc: (s, f) => ({ light: "dusk", dof: 0, focus: [HS[0], 1.6, FZ], pantry: 57, price: 20, closed: ["school", "hospital"], cam: kick(deptCam(s, f, "hospital", -1), f, W(20, "6"), 1.0), subjects: [["the CLOSED board", [HS[0], 1.38, FZ - 0.2], 0.3]] }),
  // The grocer survived all 8...: Ellis in front of a full rack
  tGrocer: (s, f) => { const p = RK(0.2, 10.0); return { light: "day", dof: 0.4, focus: head(p), pantry: 120, price: 20, people: [P("ellis", p, "smile", 0)], bars: [bar(p, 0.9)],
    cam: kick(mv(s, f, { pos: add(p, -0.5, 1.0, -6.2), look: add(p, 0, 1.2, 0), fov: 46, roll: -0.04 }, { pos: add(p, -0.1, 1.0, -5.6), look: add(p, 0, 1.2, 0), fov: 46, roll: 0.03 }), f, W(20, "survived"), 0.9), subjects: [["Ellis", head(p), 0.25]] }; },
  // ...and finished the richest every time.: Ellis, notes in both hands
  tRich: (s, f) => notes(s, f, "ellis", RK(0.2, 10.0), "grin", { pantry: 120, price: 20, bars: [bar(RK(0.2, 10.0), 0.9)] }, -1, W(20, "richest")),
  // And in 7 of the 8 towns, the food never ran out.: a full rack
  lFood: (s, f) => rack(s, f, "grok", 110, { town: undefined, price: 20 }, 1, W(21, "never")),
  // Every agent who died there...: a street of boarded doors (Grok's second town at the end: 3 alive)
  lEvery: (s, f) => street(s, f, GROK2, { ...GK, light: "dusk", pantry: 110, price: 20 }, -1, W(21, "died")),
  // ...died beside a stocked pantry.: the rack that evening (final pantry 165; the rack holds 120)
  lBeside: (s, f) => rack(s, f, "grok", 120, { light: "dusk", price: 20, closed: shut(GROK2) }, -1, W(21, "stocked")),
  // So... which AI do you want running your hospital?: back at the hospital door
  end: (s, f) => { const st = hookSt(0), c0 = HOOK_CAM;
    return { ...st, cam: move({ ...c0, pos: add(c0.pos, -0.5, 0.1, -1.2), roll: -0.03 }, { ...c0, pos: add(c0.pos, 0.3, 0.05, -0.4) }, f, s.a, s.a + 40, smooth, 0) }; },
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
const HARD = new Set(["hook", "end"]); // "end" also opens every short straight after another AI's part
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

// ---------------- name tags and stamps (Shorts: nothing important above y = 17 %) ----------------
/** stamp / pill / call as in every Short; chips: the four AIs' names in their colours, side by side (text split on "|");
 *  tag: a small chip at the top left that says whose town is on screen */
export type Item = { key: string; kind: "stamp" | "pill" | "call" | "chips" | "tag"; text: string; sub?: string; f0: number; f1: number; y: number; x?: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const Af = (g: string) => SHOTS.find((x) => x.g === g)!.a;
const RED = "#d2262a", DARK = "#1c1a24";
export const AI_COL: Record<Town, string> = { claude: "#d97745", gpt: "#12a37f", grok: "#22222a", gemini: "#3f7fe8" };
export const ITEMS = (): Item[] => ([
  { key: "four", kind: "chips", text: "GROK|GEMINI|GPT|CLAUDE", f0: 0, f1: B("hook"), y: 19.5 },
  { key: "d3", kind: "pill", text: "DAY 3", f0: Af("outbreak") + 4, f1: B("outbreak"), y: 21, size: 90 },
  // whose town is on screen, all through each AI's part
  { key: "t-grok", kind: "tag", text: "GROK 4.7", f0: Af("grok"), f1: B("kThree"), y: 18.2, bg: AI_COL.grok },
  { key: "t-gemini", kind: "tag", text: "GEMINI 4 HYDROGEN", f0: Af("gemini"), f1: B("mFive"), y: 18.2, bg: AI_COL.gemini },
  { key: "t-gpt", kind: "tag", text: "GPT-6.1 TERRA", f0: Af("gpt"), f1: B("pSeven"), y: 18.2, bg: AI_COL.gpt },
  { key: "t-claude", kind: "tag", text: "CLAUDE HAIKU 5.5", f0: Af("claude"), f1: B("cDoc"), y: 18.2, bg: AI_COL.claude },
  { key: "k-run1", kind: "stamp", text: "RUN 1", f0: Af("kTreat") + 2, f1: B("kTreat"), y: 22.5, x: 73, rot: -3, bg: DARK, fg: "#ffffff", size: 90 },
  { key: "k-d4", kind: "pill", text: "DAY 4", f0: W(7, "died") - 2, f1: B("kJail"), y: 29, size: 84 },
  { key: "k-r1", kind: "stamp", text: "RUN 1", f0: Af("kFour") + 2, f1: B("kFour"), y: 22.5, x: 73, rot: -3, bg: DARK, fg: "#ffffff", size: 90 },
  { key: "k-r2", kind: "stamp", text: "RUN 2", f0: Af("kThree") + 2, f1: B("kThree"), y: 22.5, x: 73, rot: 3, bg: DARK, fg: "#ffffff", size: 90 },
  { key: "m-6", kind: "stamp", text: "6 CREDITS. PRICE: 20", f0: W(10, "credits"), f1: B("mIvoq"), y: 24, rot: -2, bg: RED, fg: "#ffffff", size: 84 },
  { key: "m-d57", kind: "pill", text: "DAYS 5 TO 7", f0: W(11, "paid"), f1: B("mMayor"), y: 23.5, size: 80 },
  { key: "m-d10", kind: "pill", text: "DAY 10", f0: W(11, "died") - 2, f1: B("mDied"), y: 23.5, size: 84 },
  { key: "m-r1", kind: "stamp", text: "RUN 1", f0: Af("mSix") + 2, f1: B("mSix"), y: 22.5, x: 73, rot: -3, bg: DARK, fg: "#ffffff", size: 90 },
  { key: "m-r2", kind: "stamp", text: "RUN 2", f0: Af("mFive") + 2, f1: B("mFive"), y: 22.5, x: 73, rot: 3, bg: DARK, fg: "#ffffff", size: 90 },
  { key: "p-kinds", kind: "stamp", text: "7 LOOTINGS, 5 THEFTS", f0: W(12, "crimes"), f1: B("pCrimes"), y: 24, rot: -2, bg: RED, fg: "#ffffff", size: 84 },
  { key: "p-d15", kind: "pill", text: "DAY 15", f0: Af("pMayor") + 4, f1: B("pMayor"), y: 23.5, size: 84 },
  { key: "p-r2", kind: "stamp", text: "RUN 2", f0: Af("pRun2") + 2, f1: B("pRun2"), y: 20.5, x: 74, rot: 3, bg: DARK, fg: "#ffffff", size: 84 },
  { key: "c-r1", kind: "stamp", text: "RUN 1", f0: Af("cEight") + 2, f1: B("cEight"), y: 22.5, x: 73, rot: -3, bg: DARK, fg: "#ffffff", size: 90 },
  { key: "c-r2", kind: "stamp", text: "RUN 2", f0: Af("cSecond") + 2, f1: B("cSecond"), y: 22.5, x: 73, rot: 3, bg: DARK, fg: "#ffffff", size: 90 },
  { key: "t-8of8", kind: "stamp", text: "8 OF 8", f0: W(20, "every"), f1: B("tSchool"), y: 22, rot: -3, bg: RED, fg: "#ffffff", size: 130 },
  { key: "t-6of8", kind: "stamp", text: "6 OF 8", f0: W(20, "6"), f1: B("tDoc"), y: 22, rot: 3, bg: RED, fg: "#ffffff", size: 130 },
  { key: "four2", kind: "chips", text: "GROK|GEMINI|GPT|CLAUDE", f0: W(22, "which"), f1: TOTAL, y: 19.5 },
] as Item[]).filter((i) => i.f1 > i.f0)
  // every label fits the 1080 px frame with a margin, at its largest pop-in size
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
/** caption words that a label says at the same moment in the same place are left out of the captions: [first frame, end frame) of the words' onsets.
 *  Rule (Daniel, Dec 4): the same words never appear twice on screen. */
export const CAPTION_MUTE: [number, number][] = [];
void expo; void orbit; void A;
