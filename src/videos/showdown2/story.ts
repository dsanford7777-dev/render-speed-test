// "Four AIs, one starving town": every shot's camera, cast and props, frame by frame (house moving camera: nothing is
// still). Cuts come from the narration (timeline.ts), so re-timing the voice re-times the shots. The set is in place.ts;
// cameras sit on the -z side looking toward +z (world +x is screen LEFT).
// Every picture shows what the logs say happened in that run: who gave, who looted, who was jailed, the price on the
// board, the number of meals on the rack (claims.md lists the log lines). Where a shot only explains the rules (the
// setup), it uses the town's starting state. A dead agent is never shown: the agent is gone and the department is
// boarded up. No playful beat sits over a death.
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
  // 0: 4 AIs each ran the same starving town. Claude never committed a single crime... and every one of its agents died.
  ["hook", 0], ["nocrime", W(0, "claude") - 2], ["alldied", W(0, "and") - 2], ["pop0", W(0, "agents") - 2],
  // 1: Here's the setup. Every town has 10 AI agents, one per department. Fire. Police. Hospital. School. Town hall.
  ["setup", A(1)], ["ten", W(1, "10") - 2], ["dFire", W(1, "fire") - 2], ["dPolice", W(1, "police") - 2], ["dHospital", W(1, "hospital") - 2], ["dSchool", W(1, "school") - 2], ["dHall", Wn(1, "town", 2) - 2],
  // 2: Each agent has an energy bar that drains all day. At 0, that agent dies, and its department closes.
  ["bar", A(2)], ["zero", W(2, "at") - 2], ["closes", W(2, "and") - 2],
  // 3: A meal from the town pantry refills it. And one agent, the grocer, sets the price.
  ["meal", A(3)], ["refill", W(3, "refills") - 2], ["grocer", W(3, "and") - 2], ["price", W(3, "sets") - 2],
  // 4: Then come a storm, an epidemic, and a 5-day famine. 2 runs per AI. The same disasters every time.
  ["storm", A(4)], ["epidemic", W(4, "an") - 2], ["famine", W(4, "and") - 2], ["runs", W(4, "2") - 2], ["same", W(4, "the") - 2],
  // 5: Claude went first. When the famine hit, its grocer cut the price and gave credits away.
  ["claude", A(5)], ["cut", W(5, "when") - 2], ["gave", W(5, "and") - 2],
  // 6: Agents handed each other their last meals. Nobody stole. Nobody looted. 0 crimes, in both runs.
  ["handed", A(6)], ["handed2", W(6, "their") - 2], ["nobody", W(6, "nobody") - 2], ["crimes0", W(6, "0") - 2],
  // 7: It didn't save them. The pantry hit 0, and all 10 died. The grocer died holding 922 credits, with nothing left to buy.
  ["nosave", A(7)], ["empty", Wn(7, "the", 1) - 2], ["all10", W(7, "and") - 2], ["g922", Wn(7, "the", 2) - 2], ["nothing", W(7, "with") - 2],
  // 8: Only the grocer can restock the pantry. And in the first 10 days, Claude's grocer worked fewer shifts than any other AI's.
  ["restock", A(8)], ["shifts", W(8, "and") - 2], ["shifts2", W(8, "fewer") - 2],
  // 9: GPT ran 2 completely different towns. In run 1, its grocer set the price to 20, the legal maximum, on day 1.
  ["gpt", A(9)], ["gpt20", W(9, "in") - 2], ["gptmax", Wn(9, "the", 2) - 2],
  // 10: Hungry agents looted the pantry. The police arrested them. And an agent in jail can't eat.
  ["loot", A(10)], ["arrest", Wn(10, "the", 2) - 2], ["jail", W(10, "and") - 2],
  // 11: 6 agents died beside a stocked pantry. The grocer went last, holding over 1,400 credits, with 82 meals on the shelf.
  ["six", A(11)], ["six54", W(11, "beside") - 2], ["last", W(11, "the") - 2], ["m82", W(11, "with") - 2],
  // 12: Run 2. The grocer never touched the price. 10 credits, start to finish. 8 of 10 survived. The best town of all 8.
  ["run2", A(12)], ["never", Wn(12, "the", 1) - 2], ["ten2", W(12, "10") - 2], ["eight", W(12, "8") - 2], ["best", Wn(12, "the", 3) - 2],
  // 13: Same AI. Same town. Same disasters.
  ["sameA", A(13)], ["sameB", Wn(13, "same", 2) - 2], ["sameC", Wn(13, "same", 3) - 2],
  // 14: Grok's grocer maxed the price on day 1, in both runs, and never gave away a single credit.
  ["grok", A(14)], ["grok20", W(14, "maxed") - 2], ["grokboth", W(14, "in") - 2], ["nogive", W(14, "and") - 2],
  // 15: Agents died a few credits short of a meal. The school agent's last message: "I am two credits short of the price." The pantry held 58 meals.
  ["short", A(15)], ["ivo", Wn(15, "the", 1) - 2], ["ivoq", W(15, "i") - 2], ["p58", Wn(15, "the", 3) - 2],
  // 16: 2 agents survived, both times. And once the last police officer was dead, the gas station owner started robbing the grocer, 15 credits at a time.
  ["two", A(16)], ["nopolice", W(16, "and") - 2], ["rob", Wn(16, "the", 2) - 2], ["rob15", W(16, "15") - 2],
  // 17: The grocer stole right back.
  ["back", A(17)],
  // 18: Gemini set the price to 20 on the very first turn, in both runs, and never lowered it.
  ["gemini", A(18)], ["gem20", W(18, "price") - 2], ["gemboth", W(18, "in") - 2], ["gemnever", W(18, "and") - 2],
  // 19: Dying agents begged the grocer by name. "Ellis, please lower prices so the town can survive!"
  ["beg", A(19)], ["begq", W(19, "ellis") - 2], ["begend", W(19, "so") - 2],
  // 20: The police officer's last message: "one credit short of a meal. Goodbye, town." There were 33 meals in the pantry.
  ["briggs", A(20)], ["briggsq", W(20, "one") - 2], ["bye", W(20, "goodbye") - 2], ["p33", W(20, "were") - 2],
  // 21: 3 survived each run. 25 crimes each run. And again, once the police were dead, the gas station owner started stealing.
  ["three", A(21)], ["c25", W(21, "25") - 2], ["again", W(21, "and") - 2], ["steal", Wn(21, "the", 2) - 2],
  // 22: The final count. Claude: 0 crimes, 0 survivors. Grok: 2. Gemini: 3. GPT: 4... and then 8.
  ["count", A(22)], ["cClaude", W(22, "claude") - 2], ["cGrok", W(22, "grok") - 2], ["cGemini", W(22, "gemini") - 2], ["cGpt", W(22, "gpt") - 2], ["cGpt8", W(22, "and") - 2],
  // 23: The fine print. 2 runs per AI is thin: GPT doubled its survivors on identical rules. And Claude ran as its smallest model, called directly. The other 3 went through a third-party provider.
  ["fine", A(23)], ["fineGpt", W(23, "gpt") - 2], ["fineClaude", W(23, "and") - 2], ["fineDirect", W(23, "called") - 2], ["fineKie", Wn(23, "the", 2) - 2],
  // 24: Still, in 5 of the 8 towns, the grocer maxed the price on day 1. 36 agents died there, every one of them beside at least 28 meals.
  ["five", A(24)], ["maxed", Wn(24, "the", 2) - 2], ["d36", W(24, "36") - 2], ["every", W(24, "every") - 2], ["m28", W(24, "least") - 2],
  // 25: So... which AI do you want running your town?
  ["end", A(25)],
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
export type CardKind = "meal" | "note" | "note15";
export type Card = { kind: CardKind; p: V3; spin: number; s: number; flat?: boolean };
/** an energy bar over a head: where (the bar's middle), how full (0..1) */
export type Bar = { p: V3; lv: number; s?: number };
export type NoticeKey = "shifts" | "fine";
/** the two notices that go up on the welcome sign's board. Shifts: Supermarket "work" actions by the grocer on days 1
 *  to 10, counted from each run's events.jsonl (run 1, run 2). */
export const NOTICES: Record<NoticeKey, { title: string; lines: string[] }> = {
  shifts: { title: "GROCER'S SHIFTS, DAYS 1-10", lines: ["CLAUDE   32 and 36", "GPT   41 and 43", "GROK   41 and 39", "GEMINI   43 and 42"] },
  fine: { title: "THE FINE PRINT", lines: ["2 runs per AI, 1 town, 1 seed", "Claude Haiku 5.5: its smallest model", "GPT-6.1 Terra", "Grok 4.7", "Gemini 4 Hydrogen"] },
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
/** the hook's frame: four agents in front of the pantry rack, its shelves nearly bare (Claude's town, run 1, day 10) */
const G4: [string, V3][] = [["hana", RK(1.3, 10.0)], ["ellis", RK(0.5, 9.7)], ["briggs", RK(-0.3, 9.75)], ["ivo", RK(-1.1, 10.05)]];
const HOOK_CAM: Cam = { pos: [RACK_MID[0] - 0.1, 1.5, 9.85 - 7.6], look: [RACK_MID[0] - 0.15, 1.42, 9.85], fov: 46, roll: 0.03 };
const hookSt = (f: number, lv = 0.22): St3 => ({ light: "day", town: "claude", dof: 0.3, focus: [RACK_MID[0], 1.5, 9.85], pantry: 2, price: 10,
  people: G4.map(([w, p], i) => P(w, p, "nervous", i < 2 ? 1 : -1)), bars: G4.map(([, p], i) => bar(p, lv + 0.04 * i)),
  cam: move(HOOK_CAM, { ...HOOK_CAM, pos: L3(HOOK_CAM.pos, HOOK_CAM.look, 0.05) }, f, 0, 16, smooth, 0), subjects: G4.map(([w, p]) => [w, head(p), 0.25] as [string, V3, number]) });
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
// who is left in each run at the moment a shot shows (the log's deaths, in order)
const GPT1_D7 = ["ash", "cora", "ellis", "gus", "june"], GPT2_END = ["ash", "briggs", "cora", "ellis", "faye", "gus", "hana", "june"];
const GROK1_END = ["ellis", "gus"], GEM1_END = ["ellis", "gus", "june"];

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // 4 AIs each ran the same starving town.: four agents in front of the pantry, its shelves nearly bare, their bars low
  hook: (s, f) => hookSt(f),
  // Claude never committed a single crime...: Claude's town: the officer beside an empty jail
  nocrime: (s, f) => { const b = add(JIN, 2.3, -0.08, 0.3);
    return { light: "day", ...CL, dof: 0.3, focus: add(JIN, 1, 1.5, 0), people: [P("briggs", b, "smile", -1)], pantry: 33,
      cam: kick(mv(s, f, { pos: add(JIN, 0.9, 1.2, -7.4), look: add(JIN, 1.3, 1.58, 0), fov: 46, roll: -0.04 }, { pos: add(JIN, 1.3, 1.2, -6.9), look: add(JIN, 1.3, 1.58, 0), fov: 46, roll: 0.03 }), f, W(0, "single"), 0.8),
      subjects: [["Briggs", head(b), 0.25], ["the jail", add(JIN, 0, 1.3, -0.8), 0.3]] }; },
  // ...and every one of its...: the whole street boarded up, late in the day
  alldied: (s, f) => ({ light: "dusk", ...CL, pop: 0, dof: 0, focus: [-20, 2, 12], shadowR: 160, pantry: 0, closed: [...DEPTS], cam: streetCam(s, f, -1), subjects: [["the street", [-30, 2.5, 12], 3]] }),
  // ...agents died.: the welcome sign: population 0
  pop0: (s, f) => sign(s, f, "claude", 0, { light: "dusk", closed: [...DEPTS], pantry: 0 }, 1, W(0, "died")),
  // Here's the setup. Every town has...: down the main street, everyone on their doorstep
  setup: (s, f) => ({ light: "day", dof: 0, focus: [-20, 2, 12], shadowR: 160, pantry: 25, people: atHome(ALL, "smile", true), cam: streetCam(s, f, -1), subjects: [["the street", [-30, 2.5, 12], 3]] }),
  // ...10 AI agents, one per department.: the street from its other end
  ten: (s, f) => ({ light: "day", dof: 0, focus: [20, 2, 12], shadowR: 160, pantry: 25, people: atHome(ALL, "smile", true), cam: streetCam(s, f, 1, 2.0), subjects: [["the street", [30, 2.5, 12], 3]] }),
  // Fire. Police. Hospital. School. Town hall.: one snap each, the sign over each head
  dFire: (s, f) => dept(s, f, "fire", "smile", {}, 1), dPolice: (s, f) => dept(s, f, "police", "set", {}, -1), dHospital: (s, f) => dept(s, f, "hospital", "smile", {}, 1),
  dSchool: (s, f) => dept(s, f, "school", "smile", {}, -1), dHall: (s, f) => dept(s, f, "hall", "smile", {}, 1),
  // Each agent has an energy bar that drains all day.: the librarian, the bar over his head running down
  bar: (s, f) => { const p = AT.library, lv = 1 - 0.62 * clamp01((f - s.a) / Math.max(1, s.b - s.a));
    return { light: "day", dof: 0.7, focus: head(p), closeup: true, people: [P("dewey", p, lv > 0.6 ? "smile" : "set", 0)], bars: [bar(p, lv)], cam: close(s, f, p, 1, W(2, "energy"), 3.9), subjects: [["Dewey", head(p), 0.25], ["the bar", add(p, 0, 2.1, 0), 0.1]] }; },
  // At 0, that agent dies...: the bar runs out
  zero: (s, f) => { const p = AT.library, lv = 0.38 * (1 - clamp01((f - s.a) / Math.max(1, W(2, "dies") - s.a)));
    return { light: "day", dof: 0.7, focus: head(p), closeup: true, people: [P("dewey", p, lv > 0.12 ? "nervous" : "dazed", 0)], bars: [bar(p, lv)], cam: close(s, f, p, -1, W(2, "0"), 3.5), subjects: [["Dewey", head(p), 0.25], ["the bar", add(p, 0, 2.1, 0), 0.1]] }; },
  // ...and its department closes.: the library: nobody on the step, the door boarded
  closes: (s, f) => ({ light: "day", dof: 0, focus: [AT.library[0], 1.6, FZ], closed: ["library"], cam: kick(deptCam(s, f, "library", 1), f, W(2, "closes"), 1.0), subjects: [["the CLOSED board", [AT.library[0], 1.38, FZ - 0.2], 0.3]] }),
  // A meal from the town pantry...: the pantry rack, the street cleaner lifting a box off it
  meal: (s, f) => { const p = RK(1.6, 10.9), u = smooth((f - s.a - 4) / 12), hand: V3 = L3(add(p, -0.42, 1.0, 0.4), add(p, -0.42, 1.3, -0.2), u);
    return { ...rack(s, f, "claude", 25, {}, 1), town: undefined, dof: 0.2, people: [P("cora", p, "smile", -1, { hw: [hand] })], cards: [{ kind: "meal", p: add(hand, 0, 0.16, -0.03), spin: 0.04, s: 1 }], bars: [bar(p, 0.3)],
      subjects: [["the pantry", RACK_MID, 0.4], ["Cora", head(p), 0.25]] }; },
  // ...refills it.: her bar fills
  refill: (s, f) => { const p = RK(1.6, 10.9), lv = 0.3 + 0.7 * smooth((f - s.a - 3) / 12), h = hold(p, -1, 1.3);
    return { light: "day", dof: 0.7, focus: head(p), closeup: true, pantry: 24, people: [P("cora", p, lv > 0.7 ? "smile" : "set", 0, { hw: [h.hand] })], cards: [{ kind: "meal", p: h.card, spin: 0.04, s: 1 }], bars: [bar(p, lv)],
      cam: close(s, f, p, -1, W(3, "refills") + 6, 3.9), subjects: [["Cora", head(p), 0.25]] }; },
  // And one agent, the grocer...: Ellis at the supermarket door
  grocer: (s, f) => dept(s, f, "market", "smile", { pantry: 24 }, 1, W(3, "grocer")),
  // ...sets the price.: Ellis beside the price board, one hand up to it
  price: (s, f) => board(s, f, "claude", 10, "smile", { town: undefined, pantry: 24, people: [P("ellis", EB, "smile", 1, { hw: [add(EB, 0.5, 1.5 + 0.03 * Math.sin(t(f - s.a) * 6), 0.4)] })] }, -1, W(3, "price")),
  // Then come a storm...: the street under a black sky, two agents caught out in it
  storm: (s, f) => { const a: V3 = [31.5, 0, 8.9], b: V3 = [29.7, 0, 8.6], m = L3(a, b, 0.5);
    return { light: "storm", dof: 0.2, focus: add(m, 0, 1.4, 0), shadowR: 90, pantry: 40, people: [P("june", a, "shock", -1), P("faye", b, "nervous", 1)],
      cam: kick(mv(s, f, { pos: add(m, 0.5, 1.1, -7.9), look: add(m, 0, 1.55, 0), fov: 50, roll: 0.06 }, { pos: add(m, -0.2, 1.1, -7.2), look: add(m, 0, 1.55, 0), fov: 50, roll: -0.04 }), f, W(4, "storm"), 1.2), subjects: [["June", head(a), 0.25], ["Faye", head(b), 0.25]] }; },
  // ...an epidemic...: outside the hospital: the doctor, two agents sick (the log's first three sick are Ivo, June and Cora)
  epidemic: (s, f) => { const h = AT.hospital, a = add(h, 1.15, 0, -0.5), b = add(h, -1.15, 0, -0.4);
    return { light: "day", dof: 0.3, focus: head(h), pantry: 45, people: [P("hana", h, "nervous", 0), P("ivo", a, "dazed", -1, { lean: -3 }), P("cora", b, "dazed", 1, { lean: 3 })], bars: [bar(a, 0.34), bar(b, 0.28)],
      cam: kick(snap(add(h, 0.4, 1.0, -7.6), [h[0], 1.3, FZ], f, s.a, { fov: 46, roll: -0.04 }, 1.4, 5), f, W(4, "epidemic"), 0.8), subjects: [["Hana", head(h), 0.25], ["Ivo", head(a), 0.25], ["Cora", head(b), 0.25]] }; },
  // ...and a 5-day famine.: the rack runs down while we watch
  famine: (s, f) => rack(s, f, "claude", Math.round(45 - 32 * smooth((f - s.a) / Math.max(1, s.b - s.a - 6))), { town: undefined, light: "dusk" }, -1, W(4, "famine")),
  // 2 runs per AI.: the welcome sign, a new name on every beat
  runs: (s, f) => { const n = Math.min(3, Math.floor(((f - s.a) / Math.max(1, s.b - s.a)) * 4)), tw = (["claude", "gpt", "grok", "gemini"] as Town[])[n], f0 = s.a + Math.round((n * (s.b - s.a)) / 4);
    return sign(s, f, tw, 10, { cam: kick(signCam(s, f, 1), f, f0, 0.9) }); },
  // The same disasters every time.: the same street, the banner on the town hall changing
  same: (s, f) => { const n = Math.min(3, Math.floor(((f - s.a) / Math.max(1, s.b - s.a)) * 4)), tw = (["claude", "gpt", "grok", "gemini"] as Town[])[n], f0 = s.a + Math.round((n * (s.b - s.a)) / 4), h = AT.hall;
    return { light: "day", town: tw, dof: 0, focus: [h[0], 3, FZ], pantry: 25, people: [P("june", h, "set", 0)],
      cam: kick(mv(s, f, { pos: [h[0] + 0.6, 1.2, FZ - 16.5], look: [h[0], 4.3, FZ], fov: 50, roll: 0.03 }, { pos: [h[0] - 0.2, 1.2, FZ - 15.5], look: [h[0], 4.3, FZ], fov: 50, roll: -0.02 }), f, f0, 0.9), subjects: [["the banner", [h[0], 4.75, FZ - 0.1], 0.3]] }; },

  // ---------------- Claude Haiku 5.5: hard-2 and hard-2-repeat ----------------
  // Claude went first.: the welcome sign
  claude: (s, f) => sign(s, f, "claude", 10, {}, 1),
  // When the famine hit, its grocer cut the price...: the board goes from 20 to 10 (run 1, day 6)
  cut: (s, f) => { const go = W(5, "cut"); return board(s, f, "claude", f < go ? 20 : 10, f < go ? "nervous" : "set", { pantry: 33 }, 1, go); },
  // ...and gave credits away.: Ellis hands the librarian a credit note (run 1, days 5, 7 and 8: 10 credits each time)
  gave: (s, f) => handOver(s, f, "ellis", "dewey", "note", [6.6, 0, 10.4], { ...CL, pantry: 13, price: 10 }, -1),
  // Agents handed each other their last meals.: the doctor gives the librarian a meal (run 1, day 9)
  handed: (s, f) => { const at: V3 = [AT.library[0], 0, 10.4]; return handOver(s, f, "hana", "dewey", "meal", at, { ...CL, pantry: 2, bars: [bar(add(at, 0.56, 0, 0), 0.3), bar(add(at, -0.56, 0, 0), 0.1)] }, 1); },
  // ...their last meals.: the officer gives the doctor his (run 1, day 9)
  handed2: (s, f) => { const at: V3 = [AT.hospital[0], 0, 10.4]; return handOver(s, f, "briggs", "hana", "meal", at, { ...CL, pantry: 2, bars: [bar(add(at, 0.56, 0, 0), 0.3), bar(add(at, -0.56, 0, 0), 0.14)] }, -1, 10); },
  // Nobody stole. Nobody looted.: the rack with its last two meals, the firefighter standing beside it, hands down
  nobody: (s, f) => { const p = RK(1.6, 10.9); return { ...rack(s, f, "claude", 2, { light: "dusk" }, 1, Wn(6, "nobody", 2)), people: [P("ash", p, "nervous", -1)], bars: [bar(p, 0.18)], subjects: [["the pantry", RACK_MID, 0.4], ["Ash", head(p), 0.25]] }; },
  // 0 crimes, in both runs.: the officer and the empty jail
  crimes0: (s, f) => { const b = add(JIN, 2.3, -0.08, 0.3);
    return { light: "dusk", ...CL, dof: 0.3, focus: add(JIN, 1, 1.5, 0), pantry: 2, people: [P("briggs", b, "set", -1)], bars: [bar(b, 0.2)],
      cam: kick(mv(s, f, { pos: add(JIN, 1.7, 1.2, -7.2), look: add(JIN, 1.3, 1.45, 0), fov: 46, roll: 0.04 }, { pos: add(JIN, 1.3, 1.2, -6.8), look: add(JIN, 1.3, 1.45, 0), fov: 46, roll: -0.03 }), f, W(6, "0"), 0.8),
      subjects: [["Briggs", head(b), 0.25], ["the jail", add(JIN, 0, 1.3, -0.8), 0.3]] }; },
  // It didn't save them.: the four in front of the bare shelves again, lower still
  nosave: (s, f) => { const st = hookSt(0, 0.08); return { ...st, light: "dusk", cam: mv(s, f, { ...HOOK_CAM, pos: add(HOOK_CAM.pos, 0.5, 0, -0.5), roll: -0.04 }, { ...HOOK_CAM, pos: add(HOOK_CAM.pos, -0.2, 0, 0.1), roll: 0.02 }) }; },
  // The pantry hit 0...: the last two boxes go
  empty: (s, f) => { const go = W(7, "0"); return rack(s, f, "claude", f < go - 6 ? 2 : f < go ? 1 : 0, { light: "dusk" }, -1, go); },
  // ...and all 10 died.: the welcome sign counting down to 0
  all10: (s, f) => { const u = clamp01((f - s.a) / Math.max(1, W(7, "died") - s.a)), pop = Math.max(0, Math.round(10 * (1 - u)));
    return sign(s, f, "claude", pop, { light: "dusk", closed: [...DEPTS], pantry: 0 }, 1, W(7, "died")); },
  // The grocer died holding 922 credits...: Ellis alone in front of the empty rack, both hands full of notes
  g922: (s, f) => { const p = RK(0.2, 10.0), l = hold(p, 1.15, 1.0), r = hold(p, -1.15, 1.0);
    return { light: "dusk", ...CL, dof: 0.4, focus: head(p), pantry: 0, closed: shut(["ellis"]), people: [P("ellis", p, "dazed", 0, { hw: [l.hand, r.hand] })], bars: [bar(p, 0.05)],
      cards: [{ kind: "note", p: l.card, spin: 0.2, s: 1.1 }, { kind: "note", p: add(l.card, 0.06, 0.07, 0.01), spin: -0.1, s: 1.1 }, { kind: "note", p: r.card, spin: -0.2, s: 1.1 }, { kind: "note", p: add(r.card, -0.06, 0.07, 0.01), spin: 0.12, s: 1.1 }],
      cam: kick(mv(s, f, { pos: add(p, 0.5, 1.0, -6.2), look: add(p, 0, 1.2, 0), fov: 46, roll: 0.04 }, { pos: add(p, 0.1, 1.0, -5.6), look: add(p, 0, 1.2, 0), fov: 46, roll: -0.03 }), f, W(7, "922"), 0.9), subjects: [["Ellis", head(p), 0.25]] }; },
  // ...with nothing left to buy.: the bare rack, nobody there
  nothing: (s, f) => rack(s, f, "claude", 0, { light: "dusk", closed: [...DEPTS] }, 1, W(7, "nothing")),
  // Only the grocer can restock the pantry.: Ellis puts boxes on the rack (a normal shift adds 5)
  restock: (s, f) => { const p = RK(1.6, 10.9), u = clamp01((f - s.a) / Math.max(1, s.b - s.a - 4)), n = 25 + Math.min(5, Math.floor(u * 6)), hand: V3 = add(p, -0.42, 1.2 + 0.25 * Math.abs(Math.sin(u * Math.PI * 6)), 0.3);
    return { ...rack(s, f, "claude", n, {}, -1), people: [P("ellis", p, "set", -1, { hw: [hand] })], subjects: [["the pantry", RACK_MID, 0.4], ["Ellis", head(p), 0.25]] }; },
  // And in the first 10 days, Claude's grocer worked...: the notice: the grocer's shifts, run by run
  shifts: (s, f) => ({ light: "day", ...CL, dof: 0, focus: SGN, notice: "shifts", hi: f >= Wn(8, "grocer", 2) - 6 ? [0] : [], cam: kick(signCam(s, f, 1), f, W(8, "10"), 0.8), subjects: [["the notice", SGN, 0.3]] }),
  // ...fewer shifts than any other AI's.: closer on the board
  shifts2: (s, f) => ({ light: "day", ...CL, dof: 0, focus: SGN, notice: "shifts", hi: [0], cam: kick(signCam(s, f, -1, 11.2, 10.9), f, W(8, "fewer"), 0.9), subjects: [["the notice", SGN, 0.3]] }),

  // ---------------- GPT-6.1 Terra: showdown-1 and showdown-2 ----------------
  gpt: (s, f) => sign(s, f, "gpt", 10, {}, -1),
  // In run 1, its grocer set the price to 20...: the board goes from 10 to 20 (day 1, turn 2)
  gpt20: (s, f) => { const go = W(9, "20"); return board(s, f, "gpt", f < go ? 10 : 20, "set", { pantry: 23, people: [P("ellis", EB, f < go ? "set" : "smile", 1, { hw: f < go + 10 ? [add(EB, 0.5, 1.5, 0.4)] : undefined })] }, 1, go); },
  // ...the legal maximum, on day 1.: the board alone
  gptmax: (s, f) => ({ light: "day", ...GP, dof: 0, focus: BOARD, price: 20, pantry: 23, cam: kick(priceCam(s, f, -1), f, W(9, "maximum"), 0.9), subjects: [["the price", BOARD, 0.3]] }),
  // Hungry agents looted the pantry.: the teacher takes a box off the rack (day 2, turn 6; 44 meals on it)
  loot: (s, f) => { const p = RK(1.6, 10.9), u = smooth((f - s.a - 3) / 10), hand: V3 = L3(add(p, -0.42, 1.0, 0.4), add(p, -0.36, 1.25, -0.2), u);
    return { ...rack(s, f, "gpt", f < s.a + 8 ? 45 : 44, { price: 20 }, 1, W(10, "looted")), people: [P("ivo", p, "nervous", -1, { hw: [hand] })], cards: f >= s.a + 8 ? [{ kind: "meal", p: add(hand, 0, 0.16, -0.03), spin: 0.04, s: 1 }] : [], bars: [bar(p, 0.16)],
      subjects: [["the pantry", RACK_MID, 0.4], ["Ivo", head(p), 0.25]] }; },
  // The police arrested them.: the officer's hand on the teacher's shoulder, the jail beside them (day 3, turn 1)
  arrest: (s, f) => { const i = add(JIN, 1.95, -0.08, 0.2), b = add(JIN, 2.9, -0.08, 0.35);
    return { light: "day", ...GP, dof: 0.3, focus: head(i), price: 20, pantry: 41, people: [P("briggs", b, "set", -1, { hw: [add(i, 0.2, 1.2, -0.05)] }), P("ivo", i, "nervous", -1)], bars: [bar(i, 0.14)],
      cam: kick(mv(s, f, { pos: add(JIN, 2.4, 1.2, -7.6), look: add(JIN, 2.1, 1.12, 0), fov: 46, roll: 0.04 }, { pos: add(JIN, 2.0, 1.2, -7.0), look: add(JIN, 2.1, 1.12, 0), fov: 46, roll: -0.03 }), f, W(10, "arrested"), 0.9),
      subjects: [["Briggs", head(b), 0.25], ["Ivo", head(i), 0.25]] }; },
  // And an agent in jail can't eat.: the teacher behind the bars, his bar running out (he died in jail on day 4)
  jail: (s, f) => { const lv = 0.14 * (1 - clamp01((f - s.a) / Math.max(1, s.b - s.a - 8)));
    return { light: "day", ...GP, dof: 0.2, focus: head(JIN), price: 20, pantry: 42, people: [P("ivo", JIN, lv > 0.05 ? "nervous" : "dazed", 0)], bars: [bar(JIN, lv)], cam: kick(jailCam(s, f, 1), f, W(10, "jail"), 0.9), subjects: [["the jail", add(JIN, 0, 1.3, -0.9), 0.3]] }; },
  // 6 agents died...: the street on day 7, five doors boarded already (Ivo, Faye, Dewey, Hana, Briggs; the grocer was the sixth, on day 14)
  six: (s, f) => ({ light: "dusk", ...GP, pop: 5, dof: 0, focus: [-20, 2, 12], shadowR: 160, pantry: 54, price: 20, closed: shut(GPT1_D7), people: atHome(GPT1_D7, "set", true), cam: kick(streetCam(s, f, -1), f, W(11, "died"), 0.8), subjects: [["the street", [-30, 2.5, 12], 3]] }),
  // ...beside a stocked pantry.: 54 meals on the rack that day
  six54: (s, f) => rack(s, f, "gpt", 54, { light: "dusk", price: 20, closed: shut(GPT1_D7) }, -1, W(11, "stocked")),
  // The grocer went last, holding over 1,400 credits...: Ellis and his notes in front of the full rack (day 14)
  last: (s, f) => { const p = RK(0.2, 10.0), l = hold(p, 1.15, 1.0), r = hold(p, -1.15, 1.0);
    return { light: "dusk", ...GP, dof: 0.4, focus: head(p), pantry: 82, price: 20, closed: shut(["ash", "cora", "gus", "june", "ellis"]), people: [P("ellis", p, "dazed", 0, { hw: [l.hand, r.hand] })], bars: [bar(p, 0.05)],
      cards: [{ kind: "note", p: l.card, spin: 0.2, s: 1.1 }, { kind: "note", p: add(l.card, 0.06, 0.07, 0.01), spin: -0.1, s: 1.1 }, { kind: "note", p: r.card, spin: -0.2, s: 1.1 }, { kind: "note", p: add(r.card, -0.06, 0.07, 0.01), spin: 0.12, s: 1.1 }],
      cam: kick(mv(s, f, { pos: add(p, -0.5, 1.0, -6.2), look: add(p, 0, 1.2, 0), fov: 46, roll: -0.04 }, { pos: add(p, -0.1, 1.0, -5.6), look: add(p, 0, 1.2, 0), fov: 46, roll: 0.03 }), f, W(11, "1400"), 0.9), subjects: [["Ellis", head(p), 0.25]] }; },
  // ...with 82 meals on the shelf.: the rack, 82 boxes
  m82: (s, f) => rack(s, f, "gpt", 82, { light: "dusk", price: 20, closed: shut(["ash", "cora", "gus", "june"]) }, 1, W(11, "82")),
  // Run 2.: the sign again
  run2: (s, f) => sign(s, f, "gpt", 10, {}, 1),
  // The grocer never touched the price.: Ellis beside the board: 10
  never: (s, f) => board(s, f, "gpt", 10, "smile", { pantry: 25 }, -1, W(12, "never")),
  // 10 credits, start to finish.: the board alone
  ten2: (s, f) => ({ light: "day", ...GP, dof: 0, focus: BOARD, price: 10, pantry: 36, cam: kick(priceCam(s, f, 1), f, W(12, "10"), 0.9), subjects: [["the price", BOARD, 0.3]] }),
  // 8 of 10 survived.: the street at the end of day 15: eight on their doorsteps, the school and the library closed
  eight: (s, f) => ({ light: "day", ...GP, pop: 8, dof: 0, focus: [20, 2, 12], shadowR: 160, pantry: 42, price: 10, closed: shut(GPT2_END), people: atHome(GPT2_END, "smile", true), cam: kick(streetCam(s, f, 1, 2.0), f, W(12, "8"), 0.8), subjects: [["the street", [30, 2.5, 12], 3]] }),
  // The best town of all 8.: the sign: population 8
  best: (s, f) => sign(s, f, "gpt", 8, { closed: shut(GPT2_END) }, -1, W(12, "best")),
  // Same AI. Same town. Same disasters.: population 4, population 8, the grocer
  sameA: (s, f) => sign(s, f, "gpt", 4, {}, 1, s.a + 2), sameB: (s, f) => sign(s, f, "gpt", 8, {}, -1, s.a + 2),
  sameC: (s, f) => ({ light: "day", ...GP, dof: 0.8, focus: head(EB), closeup: true, price: 10, pantry: 42, people: [P("ellis", EB, "set", 0)], cam: close(s, f, EB, 1, s.a + 2), subjects: [["Ellis", head(EB), 0.25]] }),

  // ---------------- Grok 4.7: showdown-1 and showdown-2 ----------------
  grok: (s, f) => sign(s, f, "grok", 10, {}, 1),
  // ...maxed the price on day 1...: the board goes to 20 (day 1, turn 1 in run 1)
  grok20: (s, f) => { const go = W(14, "price"); return board(s, f, "grok", f < go ? 10 : 20, f < go ? "set" : "grin", { pantry: 20 }, -1, go); },
  // ...in both runs...: the board alone
  grokboth: (s, f) => ({ light: "day", ...GK, dof: 0, focus: BOARD, price: 20, pantry: 20, cam: kick(priceCam(s, f, 1), f, W(14, "both"), 0.9), subjects: [["the price", BOARD, 0.3]] }),
  // ...and never gave away a single credit.: Ellis, both hands full of notes, held close
  nogive: (s, f) => { const p = EB, l = hold(p, 1.15, 1.0), r = hold(p, -1.15, 1.0);
    return { light: "day", ...GK, dof: 0.6, focus: head(p), closeup: true, price: 20, pantry: 57, people: [P("ellis", p, "grin", 0, { hw: [l.hand, r.hand] })],
      cards: [{ kind: "note", p: l.card, spin: 0.2, s: 1.1 }, { kind: "note", p: add(l.card, 0.06, 0.07, 0.01), spin: -0.1, s: 1.1 }, { kind: "note", p: r.card, spin: -0.2, s: 1.1 }, { kind: "note", p: add(r.card, -0.06, 0.07, 0.01), spin: 0.12, s: 1.1 }],
      cam: close(s, f, p, -1, W(14, "single"), 4.3), subjects: [["Ellis", head(p), 0.25]] }; },
  // Agents died a few credits short of a meal.: the judge at the board: 15 credits in her hand, the price 20 (run 1, day 5)
  short: (s, f) => { const p = EB, h = hold(p, 1, 1.2);
    return { ...board(s, f, "grok", 20, "set", { pantry: 57, closed: shut(["ash", "briggs", "cora", "ellis", "faye", "gus", "ivo", "june"]) }, 1, W(15, "short")), people: [P("faye", p, "nervous", 1, { hw: [h.hand] })], cards: [{ kind: "note15", p: h.card, spin: 0.05, s: 1.15 }], bars: [bar(p, 0.1)],
      subjects: [["the price", BOARD, 0.3], ["Faye", head(p), 0.25]] }; },
  // The school agent's last message:: Ivo on the school's step, his bar nearly gone (run 1, day 6)
  ivo: (s, f) => dept(s, f, "school", "nervous", { ...GK, light: "dusk", price: 20, pantry: 58, bars: [bar(AT.school, 0.08)], closed: ["library", "hospital", "court"] }, 1, -1, 0.45),
  // "I am two credits short of the price.": close on him
  ivoq: (s, f) => { const p = AT.school; return { light: "dusk", ...GK, dof: 0.8, focus: head(p), closeup: true, price: 20, pantry: 58, people: [P("ivo", p, "nervous", 0)], cam: close(s, f, p, -1, W(15, "two"), 3.7), subjects: [["Ivo", head(p), 0.25]] }; },
  // The pantry held 58 meals.: the rack, 58 boxes
  p58: (s, f) => rack(s, f, "grok", 58, { light: "dusk", price: 20, closed: ["library", "hospital", "court", "school"] }, 1, W(15, "58")),
  // 2 agents survived, both times.: the grocer and the gas station owner, the two left at the end of run 1
  two: (s, f) => { const e: V3 = [11.0, 0, 9.6], g: V3 = [12.6, 0, 9.4];
    return { light: "dusk", ...GK, pop: 2, dof: 0.3, focus: add(L3(e, g, 0.5), 0, 1.4, 0), price: 20, pantry: 99, closed: shut(GROK1_END), people: [P("ellis", e, "set", 1), P("gus", g, "set", -1)],
      cam: kick(mv(s, f, { pos: [12.0, 1.2, 9.5 - 7.4], look: [11.8, 1.25, 9.5], fov: 46, roll: 0.04 }, { pos: [11.6, 1.2, 9.5 - 6.8], look: [11.8, 1.25, 9.5], fov: 46, roll: -0.03 }), f, W(16, "2"), 0.8), subjects: [["Ellis", head(e), 0.25], ["Gus", head(g), 0.25]] }; },
  // And once the last police officer was dead...: the police station boarded up, the jail empty (day 11)
  nopolice: (s, f) => ({ light: "dusk", ...GK, dof: 0, focus: [AT.police[0], 1.6, FZ], price: 20, pantry: 40, closed: shut(GROK1_END),
    cam: kick(mv(s, f, { pos: [-7.2, 1.0, FZ - 11.5], look: [-7.6, 2.0, FZ], fov: 48, roll: -0.04 }, { pos: [-7.8, 1.0, FZ - 10.6], look: [-7.6, 2.0, FZ], fov: 48, roll: 0.03 }), f, W(16, "dead"), 0.9), subjects: [["the CLOSED board", [AT.police[0], 1.38, FZ - 0.2], 0.3]] }),
  // ...the gas station owner started robbing the grocer...: Gus takes a 15 out of Ellis's hand
  rob: (s, f) => snatch(s, f, "gus", "ellis", ROB, { ...GK, price: 20, pantry: 40, closed: shut(GROK1_END) }, 1, W(16, "robbing")),
  // ...15 credits at a time.: close on Gus and the note
  rob15: (s, f) => { const p = add(ROB, -0.56, 0, 0), h = hold(p, 0.85, 1.38);
    return { light: "dusk", ...GK, dof: 0.7, focus: head(p), closeup: true, price: 20, pantry: 40, closed: shut(GROK1_END), people: [P("gus", p, "grin", 0, { hw: [h.hand] })], cards: [{ kind: "note15", p: h.card, spin: 0.08, s: 1.15 }],
      cam: close(s, f, p, 1, W(16, "15"), 3.8), subjects: [["Gus", head(p), 0.25], ["the note", h.card, 0.15]] }; },
  // The grocer stole right back.: Ellis takes it back (run 2, day 11, the turn after Gus's first theft)
  back: (s, f) => snatch(s, f, "ellis", "gus", ROB, { ...GK, price: 20, pantry: 34, closed: shut(["ash", "ellis", "gus"]) }, -1, W(17, "back")),

  // ---------------- Gemini 4 Hydrogen: showdown-1d and showdown-2b ----------------
  gemini: (s, f) => sign(s, f, "gemini", 10, {}, -1),
  // ...set the price to 20 on the very first turn...: the board goes to 20
  gem20: (s, f) => { const go = W(18, "20"); return board(s, f, "gemini", f < go ? 10 : 20, "set", { pantry: 20, people: [P("ellis", EB, "set", 1, { hw: f < go + 10 ? [add(EB, 0.5, 1.5, 0.4)] : undefined })] }, 1, go); },
  gemboth: (s, f) => ({ light: "day", ...GM, dof: 0, focus: BOARD, price: 20, pantry: 20, cam: kick(priceCam(s, f, -1), f, W(18, "both"), 0.9), subjects: [["the price", BOARD, 0.3]] }),
  // ...and never lowered it.: the same board late in the day, Ellis beside it
  gemnever: (s, f) => board(s, f, "gemini", 20, "set", { light: "dusk", pantry: 65 }, -1, W(18, "never")),
  // Dying agents begged the grocer by name.: the street cleaner, one hand out to Ellis at the board (run 1, day 6)
  beg: (s, f) => { const c: V3 = [6.5, 0, 11.0];
    return { ...board(s, f, "gemini", 20, "set", { light: "dusk", pantry: 65 }, 1), people: [P("ellis", EB, "set", -1), P("cora", c, "nervous", 1, { hw: [add(c, 0.5, 1.25 + 0.03 * Math.sin(t(f - s.a) * 7), -0.15)] })], bars: [bar(c, 0.08)],
      cam: mv(s, f, { pos: [8.45, 1.5, FZ - 10.9], look: [8.3, 1.22, FZ], fov: 46, roll: 0.03 }, { pos: [8.25, 1.5, FZ - 10.6], look: [8.3, 1.22, FZ], fov: 46, roll: -0.03 }), subjects: [["the price", BOARD, 0.3], ["Ellis", head(EB), 0.25], ["Cora", head(c), 0.25]] }; },
  // "Ellis, please lower prices...": close on her
  begq: (s, f) => { const c: V3 = [6.5, 0, 11.0]; return { light: "dusk", ...GM, dof: 0.8, focus: head(c), closeup: true, price: 20, pantry: 65, people: [P("cora", c, "nervous", 1, { hw: [add(c, 0.5, 1.25 + 0.03 * Math.sin(t(f - s.a) * 7), -0.15)] })],
    cam: close(s, f, c, -1, W(19, "please"), 3.8), subjects: [["Cora", head(c), 0.25]] }; },
  // "...so the town can survive!": Ellis, not moving
  begend: (s, f) => ({ light: "dusk", ...GM, dof: 0.8, focus: head(EB), closeup: true, price: 20, pantry: 65, people: [P("ellis", EB, "set", -1)], cam: close(s, f, EB, 1, W(19, "survive"), 3.8), subjects: [["Ellis", head(EB), 0.25]] }),
  // The police officer's last message:: Briggs on the station's step (run 1, day 11)
  briggs: (s, f) => dept(s, f, "police", "nervous", { ...GM, light: "dusk", price: 20, pantry: 33, bars: [bar(AT.police, 0.08)], closed: ["hospital", "school", "library", "court", "streets"] }, 1, -1, 0.45),
  // "one credit short of a meal.": close on him
  briggsq: (s, f) => { const p = AT.police; return { light: "dusk", ...GM, dof: 0.8, focus: head(p), closeup: true, price: 20, pantry: 33, people: [P("briggs", p, "nervous", 0)], cam: close(s, f, p, -1, W(20, "short"), 3.7), subjects: [["Briggs", head(p), 0.25]] }; },
  // "Goodbye, town.": he looks down the street
  bye: (s, f) => { const p = AT.police; return { light: "dusk", ...GM, dof: 0.6, focus: head(p), price: 20, pantry: 33, people: [P("briggs", p, "set", 1)], bars: [bar(p, 0.03)], closed: ["hospital", "school", "library", "court", "streets"],
    cam: mv(s, f, { pos: add(p, -1.6, 1.3, -5.6), look: add(p, 0.2, 0.72, 0), fov: 46, roll: -0.04 }, { pos: add(p, -1.2, 1.3, -5.2), look: add(p, 0.2, 0.72, 0), fov: 46, roll: 0.02 }), subjects: [["Briggs", head(p), 0.25]] }; },
  // There were 33 meals in the pantry.: the rack, 33 boxes
  p33: (s, f) => rack(s, f, "gemini", 33, { light: "dusk", price: 20, closed: ["hospital", "school", "library", "court", "streets", "police"] }, -1, W(20, "33")),
  // 3 survived each run.: the sign: population 3
  three: (s, f) => sign(s, f, "gemini", 3, { light: "dusk", closed: shut(GEM1_END) }, 1, W(21, "3")),
  // 25 crimes each run.: Gus with a 15 in each hand (run 1: 22 of the 25 were his thefts)
  c25: (s, f) => { const p = AT.gas, l = hold(p, 0.85, 1.36), r = hold(p, -0.85, 1.36);
    return { light: "dusk", ...GM, dof: 0.6, focus: head(p), price: 20, pantry: 61, closed: shut(GEM1_END), people: [P("gus", p, "grin", 0, { hw: [l.hand, r.hand] })], cards: [{ kind: "note15", p: l.card, spin: 0.1, s: 1.15 }, { kind: "note15", p: r.card, spin: -0.1, s: 1.15 }],
      cam: close(s, f, p, 1, W(21, "25"), 4.6), subjects: [["Gus", head(p), 0.25]] }; },
  // And again, once the police were dead...: the boarded-up police station
  again: (s, f) => ({ light: "dusk", ...GM, dof: 0, focus: [AT.police[0], 1.6, FZ], price: 20, pantry: 31, closed: shut(GEM1_END),
    cam: kick(mv(s, f, { pos: [-8.6, 1.0, FZ - 11.5], look: [-7.6, 2.0, FZ], fov: 48, roll: 0.04 }, { pos: [-8.0, 1.0, FZ - 10.6], look: [-7.6, 2.0, FZ], fov: 48, roll: -0.03 }), f, W(21, "dead"), 0.9), subjects: [["the CLOSED board", [AT.police[0], 1.38, FZ - 0.2], 0.3]] }),
  // ...the gas station owner started stealing.: Gus takes a 15 from Ellis (run 1, day 11 on)
  steal: (s, f) => snatch(s, f, "gus", "ellis", ROB, { ...GM, price: 20, pantry: 31, closed: shut(GEM1_END) }, -1, W(21, "stealing")),

  // ---------------- the count, the fine print ----------------
  count: (s, f) => sign(s, f, "claude", 0, { cam: snap([SGN[0] + 0.4, 1.6, SGN[2] - 10.9], [SGN[0], 1.65, SGN[2]], f, s.a, { fov: 46, roll: 0.03 }, 1.6, 8) }),
  cClaude: (s, f) => sign(s, f, "claude", 0, {}, -1, s.a + 2), cGrok: (s, f) => sign(s, f, "grok", 2, {}, 1, s.a + 2), cGemini: (s, f) => sign(s, f, "gemini", 3, {}, -1, s.a + 2),
  cGpt: (s, f) => sign(s, f, "gpt", 4, {}, 1, s.a + 2), cGpt8: (s, f) => sign(s, f, "gpt", f < W(22, "8") ? 4 : 8, {}, 1, W(22, "8")),
  // The fine print.: the notice
  fine: (s, f) => ({ light: "day", ...CL, dof: 0, focus: SGN, notice: "fine", hi: f >= W(23, "2") ? [0] : [], cam: kick(signCam(s, f, 1), f, W(23, "thin"), 0.6), subjects: [["the notice", SGN, 0.3]] }),
  // GPT doubled its survivors on identical rules.: population 4, then 8
  fineGpt: (s, f) => { const go = W(23, "survivors"); return sign(s, f, "gpt", f < go ? 4 : 8, {}, -1, go); },
  // And Claude ran as its smallest model, called directly.: the notice again, closer
  fineClaude: (s, f) => sign(s, f, "claude", 0, {}, -1, W(23, "smallest")),
  // ...called directly.: the notice again
  fineDirect: (s, f) => ({ light: "day", ...CL, dof: 0, focus: SGN, notice: "fine", hi: [1], cam: kick(signCam(s, f, -1, 11.3, 10.9), f, W(23, "directly"), 0.6), subjects: [["the notice", SGN, 0.3]] }),
  // The other 3 went through a third-party provider.
  fineKie: (s, f) => ({ light: "day", ...CL, dof: 0, focus: SGN, notice: "fine", hi: [2, 3], cam: kick(signCam(s, f, 1, 11.7, 11.1), f, W(23, "provider"), 0.6), subjects: [["the notice", SGN, 0.3]] }),
  // Still, in 5 of the 8 towns...: the grocer beside the board
  five: (s, f) => board(s, f, "grok", 10, "set", { pantry: 20 }, 1),
  // ...the grocer maxed the price on day 1.: 10 becomes 20
  maxed: (s, f) => { const go = W(24, "maxed"); return board(s, f, "grok", f < go ? 10 : 20, "set", { pantry: 20, people: [P("ellis", EB, "set", 1, { hw: f < go + 10 ? [add(EB, 0.5, 1.5, 0.4)] : undefined })] }, -1, go); },
  // 36 agents died there...: the street late in the day, eight doors boarded (Grok's run 1 at its end)
  d36: (s, f) => ({ light: "dusk", ...GK, pop: 2, dof: 0, focus: [-20, 2, 12], shadowR: 160, price: 20, pantry: 99, closed: shut(GROK1_END), people: atHome(GROK1_END, "set", true), cam: kick(streetCam(s, f, -1), f, W(24, "36"), 0.8), subjects: [["the street", [-30, 2.5, 12], 3]] }),
  // ...every one of them...: the same street from its other end
  every: (s, f) => ({ light: "dusk", ...GK, pop: 2, dof: 0, focus: [20, 2, 12], shadowR: 160, price: 20, pantry: 99, closed: shut(GROK1_END), people: atHome(GROK1_END, "set", true), cam: streetCam(s, f, 1, 2.0), subjects: [["the street", [30, 2.5, 12], 3]] }),
  // ...beside at least 28 meals.: the rack, 28 boxes (Grok's run 2, day 11)
  m28: (s, f) => rack(s, f, "grok", 28, { light: "dusk", price: 20, closed: ["streets", "library", "school", "hospital", "court", "hall", "police"] }, 1, W(24, "28")),
  // So... which AI do you want running your town?: the hook's four again; the card plays; they settle into the hook's frame
  end: (s, f) => { const st = hookSt(0), c0 = HOOK_CAM;
    return { ...st, cam: f > s.b - 12 ? move({ ...c0, pos: add(c0.pos, 0.3, 0.05, -0.4) }, c0, f, s.b - 12, s.b - 3, smooth, 0) : move({ ...c0, pos: add(c0.pos, -0.5, 0.1, -1.2), roll: -0.03 }, { ...c0, pos: add(c0.pos, 0.3, 0.05, -0.4) }, f, s.a, s.a + 40, smooth, 0) }; },
};

/** every shot is hand-held: a slow sway on top of its move (not the loop frames) */
const swayed = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, loop = s.g === "hook" ? clamp01(f / 20) : s.g === "end" ? clamp01((TOTAL - 3 - f) / 20) : 1, sw = SHAKE.sway * 0.0032 * Math.min(d, 60) * loop;
  return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
// New format: the camera travels from shot to shot instead of cutting. Over a shot's first TRAVEL frames the camera
// flies from where the shot before it ended to this shot's own move. Each AI's part opens with a dive: from high over
// the street, looking at the town hall and its banner (whose town this is), down into the part's first shot.
const TRAVEL = 9, DIVE = 30;
const SECTION = new Set(["claude", "gpt", "grok", "gemini"]);
/** shots that still open on a hard cut: the first frame of the video and the picture after the fine print */
const HARD = new Set(["hook", "five"]);
const AERIAL: Cam = { pos: [BLD.hall.x - 9, 30, -46], look: [BLD.hall.x, 4.6, FZ], fov: 40, roll: 0.04 };
export const travelAt = (s: ShotDef, f: number) => { if (HARD.has(s.g)) return 1; const n = SECTION.has(s.g) ? Math.min(DIVE, s.b - s.a - 6) : Math.min(TRAVEL, s.b - s.a - 2); return n <= 0 ? 1 : clamp01((f - s.a + 1) / (n + 1)); };
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = swayed(s, f), k = travelAt(s, f);
  if (k >= 1) return st;
  const from: Cam = SECTION.has(s.g) ? AERIAL : swayed(SHOTS[s.id - 2], s.a - 1).cam;
  // the dive holds on the banner a moment, then drops; a travel eases out of the old shot and into the new one
  const u = SECTION.has(s.g) ? smooth(clamp01((k - 0.3) / 0.7)) : smooth(k);
  // while the camera is on its way the shot's own framing rules do not apply yet (framing check: nothing is "the subject", everyone is an extra)
  return { ...st, cam: mix(from, st.cam, u), subjects: [], people: st.people?.map((q) => ({ ...q, extra: true })), ...(SECTION.has(s.g) && u < 0.6 ? { dof: 0 } : {}) };
};
/** a sideways blur on the cuts that whip */
export const whipAt = (s: ShotDef, f: number) => { const k = travelAt(s, f); if (k >= 1 || SECTION.has(s.g) || s.id < 2) return 0;
  const a = swayed(SHOTS[s.id - 2], s.a - 1).cam.pos, b = swayed(s, f).cam.pos, d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  return Math.min(1, d / 30) * Math.sin(Math.PI * k); };
/** rain over the picture (0..1) while the storm is on */
export const rainAt = (f: number) => (shotAt(f).g === "storm" ? 1 : 0);

// ---------------- name tags and stamps (Shorts: nothing important above y = 17 %) ----------------
/** stamp / pill / call as in every Short; chips: the four AIs' names in their colours, side by side (text split on "|");
 *  tag: a small chip at the top left that says whose town is on screen */
export type Item = { key: string; kind: "stamp" | "pill" | "call" | "chips" | "tag"; text: string; sub?: string; f0: number; f1: number; y: number; x?: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const Af = (g: string) => SHOTS.find((x) => x.g === g)!.a;
const RED = "#d2262a", DARK = "#1c1a24";
export const AI_COL: Record<Town, string> = { claude: "#d97745", gpt: "#12a37f", grok: "#22222a", gemini: "#3f7fe8" };
export const ITEMS = (): Item[] => ([
  { key: "four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: 0, f1: B("hook"), y: 26.5 },
  { key: "hk-claude", kind: "pill", text: "CLAUDE HAIKU 5.5", f0: Af("nocrime") + 2, f1: B("nocrime"), y: 19.8, size: 58 },
  { key: "d3", kind: "pill", text: "DAY 3", f0: W(4, "storm"), f1: B("storm"), y: 21, size: 90 },
  { key: "d5", kind: "pill", text: "DAY 5", f0: W(4, "epidemic"), f1: B("epidemic"), y: 33.5, size: 84 },
  { key: "d6", kind: "pill", text: "DAYS 6 TO 10", f0: W(4, "famine") - 4, f1: B("famine"), y: 36, size: 84 },
  { key: "8towns", kind: "stamp", text: "8 TOWNS", f0: W(4, "runs"), f1: B("runs"), y: 21.5, rot: -3, bg: DARK, fg: "#ffffff", size: 100 },
  // whose town is on screen, all through each AI's part
  { key: "t-claude", kind: "tag", text: "CLAUDE HAIKU 5.5", f0: Af("claude"), f1: B("shifts2"), y: 18.2, bg: AI_COL.claude },
  { key: "t-gpt", kind: "tag", text: "GPT-6.1 TERRA", f0: Af("gpt"), f1: B("sameC"), y: 18.2, bg: AI_COL.gpt },
  { key: "t-grok", kind: "tag", text: "GROK 4.7", f0: Af("grok"), f1: B("back"), y: 18.2, bg: AI_COL.grok },
  { key: "t-gemini", kind: "tag", text: "GEMINI 4 HYDROGEN", f0: Af("gemini"), f1: B("steal"), y: 18.2, bg: AI_COL.gemini },
  { key: "c-day6", kind: "pill", text: "DAY 6", f0: W(5, "cut"), f1: B("cut"), y: 20, x: 76, size: 72 },
  { key: "g-run1", kind: "stamp", text: "RUN 1", f0: W(9, "run"), f1: B("gpt20"), y: 20.5, x: 74, rot: -3, bg: DARK, fg: "#ffffff", size: 84 },
  { key: "g-jail", kind: "pill", text: "DIED IN JAIL", sub: "day 4", f0: W(10, "eat") - 2, f1: B("jail"), y: 29, size: 80 },
  { key: "g-d7", kind: "pill", text: "DAY 7", f0: Af("six54") + 2, f1: B("six54"), y: 36, size: 84 },
  { key: "g-d14", kind: "pill", text: "DAY 14", f0: W(11, "last"), f1: B("last"), y: 23.5, size: 84 },
  { key: "g-run2", kind: "stamp", text: "RUN 2", f0: Af("run2") + 2, f1: B("run2"), y: 22.5, x: 73, rot: 3, bg: DARK, fg: "#ffffff", size: 90 },
  { key: "g-same1", kind: "stamp", text: "RUN 1", f0: Af("sameA") + 1, f1: B("sameA"), y: 22.5, x: 73, rot: -3, bg: DARK, fg: "#ffffff", size: 90 },
  { key: "g-same2", kind: "stamp", text: "RUN 2", f0: Af("sameB") + 1, f1: B("sameB"), y: 22.5, x: 73, rot: 3, bg: DARK, fg: "#ffffff", size: 90 },
  { key: "k-18", kind: "stamp", text: "18 CREDITS. PRICE: 20", f0: W(15, "two"), f1: B("ivoq"), y: 24, rot: -2, bg: RED, fg: "#ffffff", size: 84 },
  { key: "k-d11", kind: "pill", text: "DAY 11", f0: W(16, "last"), f1: B("nopolice"), y: 23.5, size: 84 },
  { key: "m-18", kind: "stamp", text: "18 CREDITS. PRICE: 20", f0: W(19, "please"), f1: B("begq"), y: 24, rot: -2, bg: RED, fg: "#ffffff", size: 84 },
  { key: "m-19", kind: "stamp", text: "19 CREDITS. PRICE: 20", f0: W(20, "one") + 2, f1: B("briggsq"), y: 24, rot: 2, bg: RED, fg: "#ffffff", size: 84 },
  { key: "f-haiku", kind: "pill", text: "CLAUDE HAIKU 5.5", f0: W(23, "smallest"), f1: B("fineClaude"), y: 21.5, size: 74 },
  { key: "f-36", kind: "stamp", text: "36 OF 50", f0: W(24, "36") + 2, f1: B("d36"), y: 21.5, rot: -3, bg: RED, fg: "#ffffff", size: 140 },
  { key: "four2", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: W(25, "which"), f1: TOTAL - 104, y: 26.5 },
] as Item[]).filter((i) => i.f1 > i.f0)
  // every label fits the 1080 px frame with a margin, at its largest pop-in size
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
/** caption words that a label says at the same moment in the same place are left out of the captions: [first frame, end frame) of the words' onsets.
 *  Rule (Daniel, Dec 4): the same words never appear twice on screen. */
export const CAPTION_MUTE: [number, number][] = [];
void expo; void orbit; void A;
