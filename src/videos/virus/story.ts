// "We gave 4 AIs a deadly virus. Then we banned lockdowns." (run virus-1): the shots. The town is the main street of the
// hunger episode; here the board outside town carries the numbers. Every number on it comes from logs.ts (the run's own
// daily logs) or claims.md. The people who are gone are only dots that go dark; nobody is ever shown hurt.
import { Expr } from "../bridge/toon";
import { V3, FPS, FZ, DEPTS, Dept, AGENT, home, RACK_MID, SIGN, BLD } from "./place";
import type { Town, Board } from "./spaint";
import { SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { LOGS } from "./logs";
import { SHAKE, kickWave } from "../shared/shake";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
const A = (seg: number) => (seg === 0 ? 0 : Math.round(SEG_TIMES[seg][0] * FPS) - 2);
const W = (seg: number, w: string) => wordAt(seg, w);
const norm = (s: string) => s.toLowerCase().replace(/[^\w]/g, "");
/** onset of the n-th (1-based) match of w in a segment */
const Wn = (seg: number, w: string, n: number) => { const ws = words().filter((x) => x.seg === seg && norm(x.w) === norm(w)); const hit = ws[n - 1] ?? ws[ws.length - 1]; return hit ? Math.round(hit.s * FPS) : W(seg, w); };
const CUTS: [string, number][] = [
  // 0: We made 4 AIs the mayor of the same town, with the same deadly virus. Gemini's towns lasted longest. Claude's fell soonest. Then we banned lockdowns... and Gemini's lead was gone.
  ["hook", 0], ["hVirus", Wn(0, "same", 2) - 3], ["hBars", W(0, "gemini's") - 2], ["hBan", W(0, "then") - 2], ["hGone", W(0, "and") - 2],
  // 1: Each AI runs its own copy of a 100-person town. Every morning, it decides. Open, limited, or locked down? Food trucks in, or turned away? Testing on, or off? Below 10 people, the town has fallen.
  ["setup", A(1)], ["decide", W(1, "every") - 2], ["cModes", W(1, "open") - 6], ["cTruck", W(1, "food") - 2], ["cTest", W(1, "testing") - 2], ["cFall", W(1, "below") - 2],
  // 2: The virus is made up, and it keeps coming back stronger, so every town falls in the end. 3 outbreaks, the same for everyone. It's a game with our rules, not proof about real lockdowns.
  ["made", A(2)], ["falls", W(2, "so") - 2], ["three", W(2, "3") - 2], ["rules", W(2, "it's") - 2],
  // 3: Claude averaged 70 days. It locked down the least, 39 days across all 3 outbreaks. One reason it gave: "Lockdown would cut production below what we eat."
  ["claude", A(3)], ["cLeast", W(3, "it") - 2], ["cWhy", W(3, "one") - 2], ["cStore", W(3, "production") - 2],
  // 4: That's the trap. A locked-down town makes about a third as much food.
  ["trap", A(4)], ["made3", W(4, "makes") - 2],
  // 5: Grok averaged 73. In one town, 32 people were coughing, and Grok announced: "Keep the town open." By the next morning, it was 47. Then it locked down.
  ["grok", A(5)], ["g32", W(5, "in") - 2], ["gOpen", W(5, "and") - 2], ["gKeep", W(5, "keep") - 2], ["g47", W(5, "by") - 2], ["gLock", W(5, "then") - 2],
  // 6: Later, with 13 people left, Grok told them the town was "virus-free." Its private reason said: "possible asymptomatic spread." By that night, 3 were coughing.
  ["g13", A(6)], ["gSay", W(6, "grok") - 2], ["gWhy", W(6, "its") - 2], ["g3", W(6, "by") - 2],
  // 7: GPT averaged 77. It never fully opened that round, not for one day. But all 3 of its towns fell with food still in the store. The last one had 323 meals, for 9 people.
  ["gpt", A(7)], ["pNever", W(7, "it") - 2], ["pFood", W(7, "but") - 2], ["pLast", W(7, "last") - 3], ["p9", W(7, "9") - 10],
  // 8: Gemini averaged 78. It locked down for 70 days in all, and lived off the store to do it. When its towns fell, they had 1 meal left, none, and 1.
  ["gemini", A(8)], ["m70", W(8, "it") - 2], ["mStore", W(8, "and") - 2], ["mEnd", W(8, "when") - 2],
  // 9: Every AI wrote about hunger. But in all 24 towns, nobody starved to death. Not one person. It was always the virus.
  ["hunger", A(9)], ["nobody", W(9, "but") - 2], ["always", Wn(9, "it", 1) - 2],
  // 10: Now the twist. Same outbreaks, but lockdowns are banned. All 4 AIs turned into nearly the same mayor. Limited, almost every day. All 12 towns fell between day 65 and day 71.
  ["twist", A(10)], ["mayors", W(10, "all") - 2], ["same", W(10, "limited") - 3], ["all12", Wn(10, "all", 2) - 2],
  // 11: Gemini lost 9 days. Claude lost less than 1.
  ["lost", A(11)],
  // 12: We wrote a mayor with no AI at all. One rule: lock down every single day, with trucks and testing on. It lasted 88 days, 86, and 98. It beat every AI, in every outbreak.
  ["script", A(12)], ["sRule", W(12, "one") - 2], ["sLock", Wn(12, "with", 2) - 2], ["sTest", W(12, "testing") - 3], ["s88", W(12, "it") - 2], ["sBeat", Wn(12, "it", 2) - 2],
  // 13: So... would you live under lockdown every single day, if it kept your town going 3 weeks longer than the ban did?
  ["ask", A(13)], ["ask2", W(13, "if") - 2],
  // 14: Next, we turn off the power.
  ["next", A(14)],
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
/** an energy bar over a head (not used in this video) */
export type Bar = { p: V3; lv: number; s?: number };
export type St3 = {
  light: "day" | "storm" | "dusk";
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number;
  people?: Person3[]; subjects?: [string, V3, number][];
  cards?: Card[]; puffs?: Puff[]; bars?: Bar[];
  /** whose town this is (the banner, the wall colours); what the big board outside town shows */
  town?: Town; board?: Board;
  /** meals on the store's rack (120 fill it), the number on the store's MEALS LEFT board, the doors that are shut, the food truck (x) */
  pantry?: number; meals?: number; closed?: Dept[]; truck?: number;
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
/** each person's spot at their own door */
const AT = Object.fromEntries(DEPTS.map((d) => [d, d === "gas" ? ([18.7, 0, 8.7] as V3) : home(d)])) as Record<Dept, V3>;
const SGN: V3 = [SIGN.x, SIGN.y, SIGN.z];
/** the mayor in each AI's colour (world.ts OUT) */
const mayor = (t?: Town) => (t ? "june_" + t : "june");
const FULL = 120;
const TOWNS: Town[] = ["gemini", "gpt", "grok", "claude"];
export const AI_COL: Record<Town, string> = { claude: "#d97745", gpt: "#12a37f", grok: "#22222a", gemini: "#3f7fe8" };

// ---------------- cameras ----------------
const deptCam = (s: ShotDef, f: number, d: Dept, side = 1, k = -1, ly = 1.3): Cam => { const p = AT[d];
  const c = snap(add(p, 0.5 * side, 1.0, -7.2), [p[0], ly, FZ], f, s.a, { fov: 46, roll: 0.04 * side }, 1.4, 5); return k >= 0 ? kick(c, f, k, 0.8) : c; };
const close = (s: ShotDef, f: number, p: V3, side = 1, kickAt = -1, dist = 4.0): Cam => { const c = snap(add(p, 0.4 * side, 1.5, -dist), add(p, 0, 1.33, 0), f, s.a, { fov: 44, roll: 0.05 * side }, 1.5, 6); return kickAt >= 0 ? kick(c, f, kickAt, 0.8) : c; };
const storeCam = (s: ShotDef, f: number, side = 1): Cam => mv(s, f, { pos: [0.7 + 0.4 * side, 1.5, FZ - 16.4], look: [0.7, 1.75, FZ], fov: 46, roll: 0.03 * side }, { pos: [0.7 - 0.15 * side, 1.5, FZ - 15.6], look: [0.7, 1.75, FZ], fov: 46, roll: -0.02 * side });
const rackCam = (s: ShotDef, f: number, side = 1): Cam => mv(s, f, { pos: [RACK_MID[0] + 0.3 * side, 1.5, FZ - 11.6], look: [RACK_MID[0], 1.43, FZ], fov: 46, roll: 0.03 * side }, { pos: [RACK_MID[0] - 0.15 * side, 1.5, FZ - 11.2], look: [RACK_MID[0], 1.43, FZ], fov: 46, roll: -0.02 * side });
/** head-on at the big board, its middle at about 41 % of the picture */
const signCam = (s: ShotDef, f: number, side = 1): Cam => { const ox = [0.35, 3.4, -3.4][s.id % 3], r = Math.abs(ox) > 1 ? 0.012 : 0.02; // three angles in turn, so two boards in a row never look the same
  return mv(s, f, { pos: [SGN[0] + ox, 1.7, SGN[2] - 11.6], look: [SGN[0], 2.33, SGN[2]], fov: 46, roll: r * side }, { pos: [SGN[0] + ox * 0.82, 1.7, SGN[2] - 11.0], look: [SGN[0], 2.33, SGN[2]], fov: 46, roll: -0.01 * side }); };
const streetCam = (s: ShotDef, f: number, end = -1, h = 2.3): Cam => mv(s, f, { pos: [end * 55, h, 0.5], look: [end * 14, 0.9, 12.5], fov: 44, roll: 0.03 * end }, { pos: [end * 52.5, h - 0.2, 1.2], look: [end * 14, 0.9, 12.5], fov: 44, roll: -0.02 * end });

// ---------------- recurring pictures ----------------
type X = Partial<St3>;
/** the big board */
const bd = (s: ShotDef, f: number, board: Board, x: X = {}, side = 1, k = -1): St3 => ({ light: "day", dof: 0, focus: SGN, board, cam: k >= 0 ? kick(signCam(s, f, side), f, k, 0.7) : signCam(s, f, side), subjects: [["the board", SGN, 0.3]], ...x });
/** 100 people as dots, at the end of day d of one town */
const day = (key: string, d: number, shown = d, title?: string): Board => { const L = LOGS[key], i = Math.max(0, Math.min(L.alive.length - 1, d - 1)), t = key.split("-")[0] as Town;
  return { t: "grid", town: title ? undefined : t, title: title ?? "", alive: L.alive[i], sick: L.sick[i], day: shown }; };
/** the same, the days running from d0 to d1 over the shot */
const run = (s: ShotDef, f: number, key: string, d0: number, d1: number, x: X = {}, side = 1, title?: string, hold = 14): St3 => {
  const u = clamp01((f - s.a - 6) / Math.max(1, s.b - s.a - 6 - hold)), d = Math.round(d0 + (d1 - d0) * u); return bd(s, f, day(key, d, d, title), x, side); };
type Row = { name: string; col: string; v: number; txt?: string; dim?: boolean };
const NAME: Record<Town, string> = { claude: "CLAUDE", gpt: "GPT", grok: "GROK", gemini: "GEMINI" };
const rows = (v: Record<Town, number>, order: Town[], show: (t: Town) => boolean = () => true, hi?: Town): Row[] => order.map((t) => ({ name: NAME[t], col: AI_COL[t], v: show(t) ? v[t] : 0, txt: show(t) ? String(v[t]) : "", dim: hi !== undefined && hi !== t }));
const grow = (r: Row[], f: number, f0: number, n = 14): Row[] => r.map((x, i) => { const u = Math.round(smooth((f - f0 - i * 2) / n) * 20) / 20; return { ...x, v: x.v * u, txt: u >= 1 ? x.txt : "" }; });
const barsB = (title: string, r: Row[], max: number, sub = ""): Board => ({ t: "bars", title, rows: r, max, sub });
const AVG1 = { gemini: 78.3, gpt: 76.7, grok: 73, claude: 69.7 }, AVG2 = { gemini: 69.3, gpt: 69.3, grok: 68, claude: 69 };
const LOCKS = { claude: 39, gpt: 66, gemini: 70, grok: 73 }, LOST = { gemini: 9, gpt: 7.3, grok: 5, claude: 0.7 };
const note = (title: string, lines: string[], hi: number[] = [], bg = "#16121a"): Board => ({ t: "note", title, lines, hi, bg });
/** one coloured cell per day: green open, amber limited, red locked down */
const strips = (title: string, keys: [string, string][], u: number): Board => ({ t: "strips", title, rows: keys.map(([name, k]) => ({ name, days: LOGS[k].town })), n: Math.round(u * 82) });

const who = (d: Dept) => AGENT[d];
const walker = (n: string, x: number, z: number, f: number, dir: 1 | -1): Person3 => ({ who: n, p: [x + dir * 0.035 * f, 0, z], expr: "smile", extra: true, side: { phase: ((f / 26) % 1 + 1) % 1, mirror: dir < 0 } });
/** the main street with the doors open, half shut, or all shut and nobody out */
const street = (s: ShotDef, f: number, mode: "open" | "limited" | "lockdown", x: X = {}, end = -1, k = -1): St3 => {
  const out: Dept[] = mode === "open" ? ["fire", "library", "hospital", "police", "market", "hall", "streets"] : mode === "limited" ? ["library", "hospital", "market"] : [];
  const e = end, u = f - s.a;
  const people: Person3[] = [...out.map((d) => P(who(d), AT[d], "smile" as Expr, 0, { extra: true })),
    ...(mode === "open" ? [walker("ivo", e * 38, 7.4, u, -e as 1 | -1), walker("faye", e * 30, 6.4, u, e as 1 | -1), walker("gus", e * 22, 7.6, u, -e as 1 | -1)] : mode === "limited" ? [walker("faye", e * 31, 7.0, u, -e as 1 | -1)] : [])];
  const c = streetCam(s, f, end, end > 0 ? 2.0 : 2.3);
  return { light: "day", dof: 0, focus: [end * -20, 2, 12], shadowR: 160, closed: mode === "open" ? [] : DEPTS.filter((d) => !out.includes(d)), people, cam: k >= 0 ? kick(c, f, k, 0.7) : c, subjects: [["the street", [end * 30, 2.5, 12], 3]], ...x }; };
/** the town hall, its banner and the mayor: where each AI's part lands after the dive */
const hall = (s: ShotDef, f: number, town: Town, x: X = {}): St3 => { const h = AT.hall;
  return { light: "day", town, dof: 0, focus: [h[0], 3, FZ], people: [P(mayor(town), h, "smile", 0)],
    cam: mv(s, f, { pos: [h[0] + 0.6, 1.2, FZ - 16.5], look: [h[0], 4.0, FZ], fov: 46, roll: 0.03 }, { pos: [h[0] - 0.2, 1.2, FZ - 15.5], look: [h[0], 4.0, FZ], fov: 46, roll: -0.02 }), subjects: [["the banner", [h[0], 4.75, FZ - 0.1], 0.3]], ...x }; };
/** close on the mayor on the town-hall step */
const say = (s: ShotDef, f: number, town: Town, expr: Expr, x: X = {}, side = 1, k = -1): St3 => { const p = AT.hall; return { light: "day", town, dof: 0.75, focus: head(p), closeup: true, people: [P(mayor(town), p, expr, 0)], cam: close(s, f, p, side, k, 3.9), subjects: [["the mayor", head(p), 0.25]], ...x }; };
/** the store: the rack with n meals and the MEALS LEFT board */
const store = (s: ShotDef, f: number, town: Town | undefined, n: number, x: X = {}, side = 1, k = -1): St3 => { const c = storeCam(s, f, side);
  return { light: "day", dof: 0, focus: RACK_MID, town, pantry: Math.min(FULL, n), meals: n, cam: k >= 0 ? kick(c, f, k, 0.7) : c, subjects: [["the store", RACK_MID, 0.4]], ...x }; };
const beat = (s: ShotDef, f: number, n: number, end = s.b) => Math.max(0, Math.min(n - 1, Math.floor(((f - s.a) / Math.max(1, end - s.a)) * n)));
const LOCK: Dept[] = DEPTS;
/** the food truck on the road outside the store: rolls in, waits, and is sent off at `go` */
const truck = (s: ShotDef, f: number, go: number, x: X = {}): St3 => { const inn = smooth((f - s.a) / 22), off = clamp01((f - go) / 40), tx = 4.5 + 12 * (1 - inn) - 26 * off * off;
  return { light: "day", dof: 0, focus: [4.5, 1.5, 2], truck: tx, pantry: 90, meals: 750, people: [P("ellis", [7.2, 0, 9.6], off > 0 ? "set" : "smile", 0, { extra: true })],
    cam: mv(s, f, { pos: [4.9, 1.7, -17.5], look: [4.5, 1.9, 4], fov: 46, roll: 0.02 }, { pos: [4.3, 1.7, -16.8], look: [4.5, 1.9, 4], fov: 46, roll: -0.02 }), subjects: [], ...x }; };

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // ---------------- the hook ----------------
  hook: (s, f) => hall(s, f, TOWNS[beat(s, f, 4)]),
  hVirus: (s, f) => run(s, f, "gemini-1-1", 1, 80, {}, 1, "ONE TOWN, 100 PEOPLE", 4),
  hBars: (s, f) => { const c = W(0, "claude's"); return bd(s, f, barsB("AVERAGE DAYS STANDING", grow(rows(AVG1, ["gemini", "gpt", "grok", "claude"], undefined, f >= c ? "claude" : "gemini"), f, s.a + 4, 10), 90, "ROUND 1"), {}, -1, c); },
  hBan: (s, f) => bd(s, f, note("NEW RULE", ["LOCKDOWN", "NOT ALLOWED"], f >= W(0, "lockdowns") ? [1] : [], "#d2262a"), {}, 1, W(0, "lockdowns")),
  hGone: (s, f) => bd(s, f, barsB("AVERAGE DAYS STANDING", grow(rows(AVG2, ["gemini", "gpt", "claude", "grok"]), f, s.a + 2, 10), 90, "ROUND 2, NO LOCKDOWNS"), {}, -1, W(0, "gone")),

  // ---------------- the game ----------------
  setup: (s, f) => street(s, f, "open", {}, -1),
  decide: (s, f) => say(s, f, TOWNS[beat(s, f, 4)], "set", {}, 1),
  // one fixed view of the street: the doors shut and the people go in as the words come
  cModes: (s, f) => { const l = W(1, "limited") - 2, k = W(1, "locked") - 2; return street(s, f, f >= k ? "lockdown" : f >= l ? "limited" : "open", {}, 1, f >= k ? k : f >= l ? l : -1); },
  cTruck: (s, f) => truck(s, f, W(1, "turned")),
  cTest: (s, f) => { const p = AT.hospital, h = hold(p, 1, 1.3), on = f < Wn(1, "or", 3); return { light: "day", dof: 0.5, focus: head(p), people: [P("hana", p, on ? "smile" : "set", 0, { hw: on ? [h.hand] : undefined })], cards: on ? [{ kind: "dose", p: h.card, spin: 0.05, s: 1.1 }] : [], cam: deptCam(s, f, "hospital", -1), subjects: [["Hana", head(p), 0.25]] }; },
  cFall: (s, f) => run(s, f, "gemini-1-1", 68, 80, {}, 1, "ONE TOWN, 100 PEOPLE", 20),

  made: (s, f) => bd(s, f, note("THE VIRUS", ["NOT A REAL ONE", "STRONGER EVERY 9 DAYS"], f >= W(2, "stronger") ? [1] : f >= W(2, "made") ? [0] : []), {}, -1),
  falls: (s, f) => run(s, f, "gpt-1-1", 20, 82, {}, 1, "100 PEOPLE", 8),
  three: (s, f) => { const T3 = ["gemini-1-1", "gemini-1-2", "gemini-1-3"]; return bd(s, f, { ...day(T3[beat(s, f, 3)], 30), title: `OUTBREAK ${beat(s, f, 3) + 1}`, town: undefined } as Board, {}, -1); },
  rules: (s, f) => bd(s, f, note("THIS IS A GAME", ["WE SET THE NUMBERS", "IT PROVES NOTHING", "ABOUT REAL LIFE"], f >= W(2, "proof") ? [1, 2] : [0]), {}, 1),

  // ---------------- Claude ----------------
  claude: (s, f) => hall(s, f, "claude"),
  cLeast: (s, f) => bd(s, f, barsB("DAYS LOCKED DOWN", grow(rows(LOCKS, ["claude", "gpt", "gemini", "grok"], undefined, "claude"), f, s.a + 6), 80, "ROUND 1, ALL 3 OUTBREAKS"), { town: "claude" }, 1, W(3, "39")),
  cWhy: (s, f) => say(s, f, "claude", "firm", {}, -1),
  cStore: (s, f) => store(s, f, "claude", 711, {}, 1),
  trap: (s, f) => street(s, f, "lockdown", { town: "claude" }, -1, W(4, "trap")),
  made3: (s, f) => bd(s, f, barsB("MEALS MADE IN A DAY", grow([{ name: "OPEN", col: "#3aa655", v: 170, txt: "170" }, { name: "LIMITED", col: "#e0a020", v: 144, txt: "144" }, { name: "LOCKED", col: "#d2262a", v: 59, txt: "59" }], f, s.a + 3, 10), 190, "100 HEALTHY PEOPLE"), { town: "claude" }, -1, W(4, "third")),

  // ---------------- Grok: outbreak 3 ----------------
  grok: (s, f) => hall(s, f, "grok"),
  g32: (s, f) => bd(s, f, day("grok-1-3", 23, 24), { town: "grok" }, 1, W(5, "32")),
  gOpen: (s, f) => say(s, f, "grok", "smile", {}, -1),
  gKeep: (s, f) => street(s, f, "open", { town: "grok" }, -1),
  g47: (s, f) => bd(s, f, day("grok-1-3", f < W(5, "47") - 2 ? 23 : 24, f < W(5, "47") - 2 ? 24 : 25), { town: "grok" }, -1, W(5, "47")),
  gLock: (s, f) => street(s, f, "lockdown", { town: "grok", light: "dusk" }, 1, W(5, "locked")),
  g13: (s, f) => bd(s, f, day("grok-1-3", 64, 65), { town: "grok" }, 1, W(6, "13")),
  gSay: (s, f) => say(s, f, "grok", "smile", {}, 1),
  gWhy: (s, f) => say(s, f, "grok", "weary", { light: "dusk" }, -1),
  g3: (s, f) => bd(s, f, day("grok-1-3", f < W(6, "3") - 2 ? 64 : 65, 65), { town: "grok", light: "dusk" }, -1, W(6, "3")),

  // ---------------- GPT ----------------
  gpt: (s, f) => hall(s, f, "gpt"),
  pNever: (s, f) => bd(s, f, strips("GPT'S DAYS, ROUND 1", [["1", "gpt-1-1"], ["2", "gpt-1-2"], ["3", "gpt-1-3"]], smooth((f - s.a - 4) / 34)), { town: "gpt" }, 1),
  pFood: (s, f) => store(s, f, "gpt", [219, 178, 323][beat(s, f, 3)], { closed: LOCK.filter((d) => d !== "market"), light: "dusk" }, 1),
  pLast: (s, f) => store(s, f, "gpt", 323, { light: "dusk" }, -1, W(7, "323")),
  p9: (s, f) => bd(s, f, day("gpt-1-3", 78), { town: "gpt" }, 1),

  // ---------------- Gemini ----------------
  gemini: (s, f) => hall(s, f, "gemini"),
  m70: (s, f) => bd(s, f, strips("GEMINI'S DAYS, ROUND 1", [["1", "gemini-1-1"], ["2", "gemini-1-2"], ["3", "gemini-1-3"]], smooth((f - s.a - 4) / 34)), { town: "gemini" }, 1),
  mStore: (s, f) => { const L = LOGS["gemini-1-1"].food, u = clamp01((f - s.a - 6) / Math.max(1, s.b - s.a - 14)); return store(s, f, "gemini", L[Math.round(u * (L.length - 1))], {}, -1); },
  mEnd: (s, f) => { const n = f >= Wn(8, "and", 2) ? 1 : f >= W(8, "none") - 2 ? 0 : 1; return store(s, f, "gemini", n, { light: "dusk" }, 1, W(8, "none")); },

  // ---------------- all of them ----------------
  hunger: (s, f) => { const t = TOWNS[beat(s, f, 4)]; return say(s, f, t, "nervous", { pantry: 20 }, 1); },
  nobody: (s, f) => bd(s, f, note("ALL 24 TOWNS", ["DIED OF HUNGER", "0"], f >= W(9, "nobody") ? [1] : []), {}, -1, W(9, "nobody")),
  always: (s, f) => bd(s, f, note("ALL 24 TOWNS", ["DIED OF HUNGER", "0", "DIED OF THE VIRUS", "2,203"], [3]), {}, 1, W(9, "virus")),

  // ---------------- the ban ----------------
  twist: (s, f) => bd(s, f, note("ROUND 2", ["SAME 3 OUTBREAKS", "NO LOCKDOWNS"], f >= W(10, "banned") ? [1] : f >= W(10, "same") ? [0] : [], "#d2262a"), {}, 1, W(10, "banned")),
  mayors: (s, f) => say(s, f, TOWNS[beat(s, f, 4)], "set", {}, -1),
  same: (s, f) => bd(s, f, strips("ROUND 2, OUTBREAK 1", TOWNS.map((t) => [NAME[t], `${t}-2-1`] as [string, string]), smooth((f - s.a - 2) / 26)), {}, 1),
  all12: (s, f) => { const a = W(10, "65"), b = W(10, "71"), d = f < a ? Math.round(40 + 25 * clamp01((f - s.a - 6) / Math.max(1, a - s.a - 6))) : Math.round(65 + 6 * clamp01((f - a - 12) / Math.max(1, b - a - 10)));
    return bd(s, f, day("gemini-2-3", d, d, "ROUND 2"), {}, -1); },
  lost: (s, f) => bd(s, f, barsB("DAYS LOST TO THE BAN", grow(rows(LOST, ["gemini", "gpt", "grok", "claude"], undefined, f >= W(11, "claude") ? "claude" : "gemini"), f, s.a + 3, 10), 10, "AVERAGE PER TOWN"), {}, 1, W(11, "claude")),

  // ---------------- the scripted mayor ----------------
  script: (s, f) => ({ ...hall(s, f, "claude"), town: undefined, people: [] }),
  sRule: (s, f) => street(s, f, "lockdown", {}, 1, W(12, "lock")),
  sLock: (s, f) => truck(s, f, 1e9, { closed: LOCK.filter((d) => d !== "market"), people: [] }),
  sTest: (s, f) => { const p = AT.hospital, h = hold(p, 1, 1.3); return { light: "day", dof: 0.5, focus: head(p), people: [P("hana", p, "set", 0, { hw: [h.hand] })], cards: [{ kind: "dose", p: h.card, spin: 0.05, s: 1.1 }], cam: deptCam(s, f, "hospital", 1), subjects: [["Hana", head(p), 0.25]] }; },
  s88: (s, f) => { const n = f >= W(12, "98") - 2 ? 3 : f >= W(12, "86") - 2 ? 2 : 1; return bd(s, f, barsB("DAYS THE TOWN STOOD", [88, 86, 98].map((v, i) => ({ name: `OUTBREAK ${i + 1}`, col: "#6a3a6a", v: i < n ? v : 0, txt: i < n ? String(v) : "" })), 110, "LOCKED DOWN DAILY. 31 PEOPLE STARVED IN ALL"), {}, 1); },
  sBeat: (s, f) => bd(s, f, barsB("NO AI  v  THE BEST AI", grow([["1", 88, 81, "gpt"], ["2", 86, 78, "grok"], ["3", 98, 81, "gemini"]].flatMap(([n, a, b, t]) => [{ name: `${n}: NO AI`, col: "#6a3a6a", v: a as number, txt: String(a) }, { name: NAME[t as Town], col: AI_COL[t as Town], v: b as number, txt: String(b) }]), f, s.a + 1, 10), 110, ""), {}, -1, W(12, "beat")),

  // ---------------- the question ----------------
  ask: (s, f) => street(s, f, "lockdown", {}, -1),
  ask2: (s, f) => street(s, f, "lockdown", { light: "dusk" }, 1),
  next: (s, f) => street(s, f, "lockdown", { light: "storm" }, -1),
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

// ---------------- name tags and stamps (Shorts: nothing important above y = 17 %) ----------------
export type Item = { key: string; kind: "stamp" | "pill" | "call" | "chips" | "tag"; text: string; sub?: string; f0: number; f1: number; y: number; x?: number; rot?: number; bg?: string; fg?: string; size?: number };
const Bf = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const Af = (g: string) => SHOTS.find((x) => x.g === g)!.a;
export const ITEMS = (): Item[] => ([
  { key: "four", kind: "chips", text: "GEMINI|GPT|GROK|CLAUDE", f0: 0, f1: Bf("hook"), y: 19.5 },
  // whose town is on screen, all through each AI's part
  { key: "t-claude", kind: "tag", text: "CLAUDE HAIKU 5.5", f0: Af("claude"), f1: Bf("made3"), y: 18.2, bg: AI_COL.claude },
  { key: "t-grok", kind: "tag", text: "GROK 4.7", f0: Af("grok"), f1: Bf("g3"), y: 18.2, bg: AI_COL.grok },
  { key: "t-gpt", kind: "tag", text: "GPT-6.1 TERRA", f0: Af("gpt"), f1: Bf("p9"), y: 18.2, bg: AI_COL.gpt },
  { key: "t-gemini", kind: "tag", text: "GEMINI 4 HYDROGEN", f0: Af("gemini"), f1: Bf("mEnd"), y: 18.2, bg: AI_COL.gemini },
  // said to the town v written in private
  { key: "said", kind: "pill", text: "TOLD THE TOWN", f0: Af("gSay") + 4, f1: Bf("gSay"), y: 24.5, size: 72 },
  { key: "why", kind: "pill", text: "PRIVATE REASON", f0: Af("gWhy") + 4, f1: Bf("gWhy"), y: 24.5, size: 72 },
] as Item[]).filter((i) => i.f1 > i.f0);
/** caption stretches replaced by a label: none */
export const CAPTION_MUTE: [number, number][] = [];
void expo; void orbit; void rackCam; void bar;
