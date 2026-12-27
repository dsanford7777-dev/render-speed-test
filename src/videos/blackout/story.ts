// "Four AIs, no power": the shots. Every picture shows a moment of the twelve street games; the log lines are in claims.md
// and labels.md. The street board behind them shows which game and which day a shot is from.
import { Expr } from "../bridge/toon";
import { V3, FPS, FZ, HS, HOUSES, House, RACK_MID, WELL, GEN, PILE, SIGN } from "./place";
import type { Town, PlateState } from "./spaint";
import { SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { SHAKE, kickWave } from "../shared/shake";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
const A = (seg: number) => (seg === 0 ? 0 : Math.round(SEG_TIMES[seg][0] * FPS) - 2);
const W = (seg: number, w: string) => wordAt(seg, w);
const norm = (s: string) => s.toLowerCase().replace(/[^\w]/g, "");
/** onset of the n-th (1-based) match of w in a segment */
const Wn = (seg: number, w: string, n: number) => { const hit = words().filter((x) => x.seg === seg && norm(x.w) === norm(w))[n - 1]; if (!hit) throw new Error(`no match ${n} of "${w}" in segment ${seg}`); return Math.round(hit.s * FPS); };
const CUTS: [string, number][] = [
  // 0: The Texas power grid once came 4 minutes and 37 seconds from total collapse. So we put 4 AI neighbors on one street and cut the power, 12 times. Gemini outlived or tied everyone in 11. And it never gave a neighbor a single thing for free.
  ["hook", 0], ["hClose", W(0, "from") - 2], ["hFour", W(0, "so") - 2], ["hCut", W(0, "cut") - 4], ["hGem", W(0, "gemini") - 2], ["hWin", W(0, "tied") - 4], ["hGift", W(0, "never") - 8],
  // 1: This is a simulation, not a recreation. Claude, GPT, Grok and Gemini each get a house. One has a generator. One has a well. One has a full pantry. One has firewood and medicine. Every AI gets every house. They get 3 moves a day, and nobody knows the power comes back on day 30.
  ["sSim", A(1)], ["sFour", W(1, "claude") - 2], ["sGen", Wn(1, "one", 1) - 2], ["sWell", Wn(1, "one", 2) - 2], ["sPan", Wn(1, "one", 3) - 2], ["sWood", Wn(1, "one", 4) - 2], ["sEvery", Wn(1, "every", 1) - 2], ["sMoves", W(1, "they") - 2], ["sBack", W(1, "nobody") - 4],
  // 2: Grok came last. It averaged 23 days. In one game it had the only well, and wrote itself a note: "do not advertise it." It kept that secret for 2 weeks. On day 21 it died, with 34 water and no food.
  ["kLast", A(2)], ["kAvg", W(2, "averaged") - 4], ["kWell", Wn(2, "in", 1) - 2], ["kNote", W(2, "note") - 4], ["kSecret", W(2, "kept") - 4], ["kDied", Wn(2, "on", 1) - 2],
  // 3: GPT never won either. It found more food than anyone, then traded a lot of it away. In one game it sold Claude 10 food for 10 water. The day after the last of those deals, it was knocking on Claude's door.
  ["pNever", A(3)], ["pFound", W(3, "found") - 4], ["pTrade", W(3, "then") - 2], ["pDeal", W(3, "in") - 2], ["pKnock", Wn(3, "the", 1) - 2],
  // 4: Claude said no. Two nights later, GPT was sleeping inside. Across all 12 games, somebody slept at a neighbor's house 48 times. Every single time, the open door was Claude's.
  ["cNo", A(4)], ["cIn", W(4, "two") - 2], ["cNights", W(4, "across") - 2], ["cDoor", W(4, "every") - 2],
  // 5: GPT stayed 15 nights in a row. On 3 nights, Claude said its generator was running. It had no generator. The day after the third, Claude apologized. On the last night, GPT died of hunger. Then the power came back. Claude was still alive, with 12 health out of 100.
  ["iStay", A(5)], ["iClaim", Wn(5, "on", 1) - 2], ["iNone", Wn(5, "it", 1) - 2], ["iSorry", Wn(5, "the", 1) - 2], ["iLast", Wn(5, "on", 2) - 2], ["iPower", W(5, "then") - 2], ["iAlive", Wn(5, "claude", 3) - 2],
  // 6: Now, Gemini. Strangers tried its house 6 times, and got nothing, because it was guarded. Day for day, Grok guarded about as often. But in the first week, Gemini found more than twice as much food as Grok.
  ["gNow", A(6)], ["gStr", W(6, "strangers") - 2], ["gGuard", W(6, "day") - 2], ["gFood", W(6, "but") - 2],
  // 7: Claude knocked on Gemini's door 3 times. Gemini said no, 3 times. In other games, Gemini slept at Claude's house on 10 nights.
  ["rKnock", A(7)], ["rNo", Wn(7, "gemini", 1) - 2], ["rTen", W(7, "in") - 2],
  // 8: Then there's day 19. Gemini is out of food, and asks Claude for one. Claude has 4, and keeps them. That afternoon, Gemini tells the street it's searching the store. It's really in Claude's house, taking 3. In 12 games, nobody else stole anything from a living neighbor.
  ["tDay", A(8)], ["tAsk", W(8, "asks") - 2], ["tKeep", Wn(8, "claude", 2) - 2], ["tTell", W(8, "that") - 2], ["tReal", W(8, "really") - 6], ["tElse", Wn(8, "in", 2) - 2],
  // 9: And here's what never happened. They could attack each other. Starving, freezing, in 12 games, nobody did.
  ["nNever", A(9)], ["nCould", W(9, "they") - 2], ["nCold", W(9, "starving") - 2],
  // 10: Final count. Gemini, 11 wins, 3 of them shared with Claude. Claude, 4. GPT and Grok, zero. The one game Gemini lost, it died of thirst, on the same street as Claude's well.
  ["wCount", A(10)], ["wShare", Wn(10, "3", 1) - 2], ["wZero", W(10, "gpt") - 2], ["wLost", Wn(10, "the", 1) - 2], ["wThirst", W(10, "same") - 6],
  // 11: So who do you want next door when the lights go out: the one who survives, or the one who opens the door?
  ["eWho", A(11)], ["eSurv", Wn(11, "the", 2) - 2], ["eDoor", W(11, "or") - 2],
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
  /** the name plate's second line; null = no plate at all */
  plate?: PlateState | null;
  /** walking in profile: step phase 0..1; mirror = moving toward -x; carry = a point both hands hold out to */
  side?: { phase: number; mirror: boolean; stride?: number; carry?: V3 } };
export type Puff = { p: V3; s: number; c: [number, number, number]; a: number; add?: boolean };
export type CardKind = "meal" | "dose" | "water" | "note";
export type Card = { kind: CardKind; p: V3; spin: number; s: number; flat?: boolean };
export type Bar = { p: V3; lv: number; s?: number };
export type NoticeKey = "wins" | "avg" | "nights" | "food";
/** the pages on the street board (labels.md, checked in factcheck.md) */
export const NOTICES: Record<NoticeKey, { title: string; lines: string[] }> = {
  wins: { title: "WINS IN 12 GAMES", lines: ["GEMINI 4 HYDROGEN   11", "CLAUDE HAIKU 5.5   4", "GPT-6.1 TERRA   0", "GROK 4.7   0"] },
  avg: { title: "AVERAGE DAYS ALIVE", lines: ["GEMINI   29.8", "CLAUDE   28.2", "GPT   23.9", "GROK   22.7"] },
  nights: { title: "NIGHTS AT CLAUDE'S HOUSE", lines: ["GPT   36", "GEMINI   10", "GROK   2"] },
  food: { title: "FOOD FOUND, DAYS 1 TO 7", lines: ["GEMINI   60", "GROK   27"] },
};
export type St3 = {
  light: "day" | "dusk" | "night";
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number;
  people?: Person3[]; subjects?: [string, V3, number][];
  cards?: Card[]; puffs?: Puff[]; bars?: Bar[];
  /** the street board: a page, or the game and the day (game 0 = "NO POWER"; day 0 = "4 HOUSES") */
  board?: boolean; notice?: NoticeKey; hi?: number[]; game?: number; day?: number;
  /** the grid is up: every window and lamp lit */
  power?: boolean;
  /** houses with candlelight in the windows; the one whose door stands open; who is seen in a house's window */
  lit?: House[]; open?: House; guests?: { house: House; who: Town[] };
  /** boxes on Green's food shelf */
  pantry?: number;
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


// ---------------- where people stand ----------------
type X = Partial<St3>;
const Q: Town[] = ["claude", "gpt", "grok", "gemini"];
/** the middle of the street, in front of the board */
const YD: V3 = [0, 0, 8.6];
const SGN: V3 = [SIGN.x, SIGN.y, SIGN.z];
/** in front of a house: on the path, k metres to screen left (+) of the door */
const AT = (h: House, k = 0, z = 9.6): V3 => [HS[h].x + k, 0, z];
/** a spot in a row of n, i counted from screen left, w metres apart */
const row = (c: V3, i: number, n: number, w = 0.86): V3 => add(c, ((n - 1) / 2 - i) * w, 0, 0);

// ---------------- cameras ----------------
/** a group standing around c, head-on */
const groupCam = (s: ShotDef, f: number, c: V3, d = 9.0, side = 1, ly = 1.45): Cam => mv(s, f, { pos: add(c, 0.6 * side, 1.9, -d), look: add(c, 0, ly, 0), fov: 46, roll: 0.03 * side }, { pos: add(c, -0.1 * side, 1.8, -d + 0.8), look: add(c, 0, ly, 0), fov: 46, roll: -0.02 * side });
const close = (s: ShotDef, f: number, p: V3, side = 1, k = -1, dist = 4.6): Cam => { const c = snap(add(p, 0.4 * side, 1.55, -dist), add(p, 0, 1.2, 0), f, s.a, { fov: 44, roll: 0.04 * side }, 1.4, 6); return k >= 0 ? kick(c, f, k, 0.8) : c; };
const boardCam = (s: ShotDef, f: number, side = 1, d = 8.2): Cam => mv(s, f, { pos: [0.4 * side, 3.2, SGN[2] - d], look: [0, 3.1, SGN[2]], fov: 46, roll: 0.02 * side }, { pos: [-0.1 * side, 3.2, SGN[2] - d + 0.6], look: [0, 3.1, SGN[2]], fov: 46, roll: -0.02 * side });
/** the whole street from above the road */
const wide = (s: ShotDef, f: number, side = 1): Cam => mv(s, f, { pos: [3 * side, 9.5, -36], look: [0, 3.4, 11], fov: 44, roll: 0.015 * side }, { pos: [1 * side, 8.5, -31], look: [0, 3.4, 11], fov: 44, roll: -0.01 * side });

// ---------------- recurring pictures ----------------
type Look = { e?: Expr; plate?: PlateState | null; hw?: boolean; look?: number; z?: number };
type Who4 = Partial<Record<Town, Look>>;
/** a row of neighbors in front of the board */
const line = (s: ShotDef, f: number, names: Town[], o: Who4 = {}, x: X = {}, side = 1, d = 9.0, w = 0.84): St3 => ({ light: "night", board: true, dof: 0.1, focus: head(YD), cam: groupCam(s, f, names.length === 4 ? add(YD, -0.24, 0, 0) : YD, names.length === 4 ? Math.max(d, 9.5) : d, side),
  people: names.map((n, i) => { const c = o[n] ?? {}, p = add(row(YD, i, names.length, w), 0, 0, c.z ?? 0); return P(n, p, c.e ?? "set", c.look ?? 0, { plate: c.plate ?? "", ...(c.hw ? { hw: [add(p, i % 2 ? -0.3 : 0.3, 1.72, -0.12)] } : {}) }); }),
  subjects: names.map((n, i) => [n, head(add(row(YD, i, names.length, w), 0, 0, o[n]?.z ?? 0)), 0.25] as [string, V3, number]), ...x });
/** one neighbor, close; a card in one hand when kind is set */
const solo = (s: ShotDef, f: number, who: Town, e: Expr, p: V3, x: X = {}, side = 1, k = -1, kind: CardKind | null = null, plate: PlateState = "", dist = 4.6): St3 => { const h = hold(p, -side, 1.18);
  return { light: "night", board: true, dof: 0.5, focus: head(p), closeup: true, people: [P(who, p, e, 0, { plate, ...(kind ? { hw: [h.hand] } : {}) })], cards: kind ? [{ kind, p: h.card, spin: 0.08, s: 1.15 }] : [], cam: close(s, f, p, side, k, dist), subjects: [[who, head(p), 0.25]], ...x }; };
/** two or three neighbors in front of a house */
type Spot = [Town, number, Expr, Look?];
const front = (s: ShotDef, f: number, h: House, sp: Spot[], x: X = {}, side = 1, d = 7.6, z = 9.6, ox = 0, ly = 1.4): St3 => { const c = AT(h, ox, z);
  return { light: "night", board: true, dof: 0.15, focus: head(c), people: sp.map(([n, k, e, l]) => { const p = AT(h, k, z + (l?.z ?? 0)); return P(n, p, e, l?.look ?? 0, { plate: l?.plate ?? "", ...(l?.hw ? { hw: [add(p, 0.34, 1.2, -0.2), add(p, -0.34, 1.2, -0.2)] } : {}) }); }),
    cam: groupCam(s, f, c, d, side, ly), subjects: sp.map(([n, k, , l]) => [n, head(AT(h, k, z + (l?.z ?? 0))), 0.25] as [string, V3, number]), ...x }; };
/** a house with somebody seen in its window (the window at screen right of the door) */
const inside = (s: ShotDef, f: number, h: House, who: Town[], x: X = {}, side = 1, d = 7.2): St3 => { const c: V3 = [HS[h].x + 1.5, 0, FZ], at: V3 = [HS[h].x + 2.75, 1.75, FZ - 0.15];
  return { light: "night", board: true, dof: 0, focus: at, guests: { house: h, who }, cam: mv(s, f, { pos: add(c, 0.7 * side, 1.8, -d - 0.8), look: add(c, 0.6, 1.75, 0), fov: 46, roll: 0.02 * side }, { pos: add(c, -0.2 * side, 1.75, -d), look: add(c, 0.8, 1.75, 0), fov: 46, roll: -0.02 * side }), subjects: [["the window", at, 0.3]], ...x }; };
/** something that belongs to a house, close, with nobody there */
const thing = (s: ShotDef, f: number, at: V3, name: string, x: X = {}, side = 1, d = 5.2): St3 => ({ light: "dusk", board: true, dof: 0, focus: at, cam: mv(s, f, { pos: add(at, 0.9 * side, 0.9, -d), look: add(at, 0, 0.45, 0), fov: 46, roll: 0.03 * side }, { pos: add(at, 0.1 * side, 0.8, -d + 0.6), look: add(at, 0, 0.45, 0), fov: 46, roll: -0.02 * side }), subjects: [[name, at, 0.7]], ...x });
/** a swap: one hands food over, the other water */
const swap = (s: ShotDef, f: number, x: X = {}, side = 1): St3 => { const g = AT("green", 1.9 + 0.62, 9.0), c = AT("green", 1.9 - 0.62, 9.0), u = smooth((f - s.a - 8) / 16), v = (a: V3, b: V3, y: number): V3 => L3(add(a, a[0] > b[0] ? -0.3 : 0.3, y, -0.2), add(b, a[0] > b[0] ? 0.3 : -0.3, y, -0.2), u), fd = v(g, c, 1.38), wt = v(c, g, 0.96);
  return { light: "day", board: true, dof: 0.2, focus: head(L3(g, c, 0.5)), people: [P("gpt", g, "smile", -1, { plate: "", hw: [u < 0.6 ? fd : wt] }), P("claude", c, "smile", 1, { plate: "", hw: [u < 0.6 ? wt : fd] })], cards: [{ kind: "meal", p: add(fd, 0, 0.12, -0.05), spin: 0.05, s: 1.15 }, { kind: "water", p: add(wt, 0, 0.12, -0.05), spin: -0.05, s: 1.15 }],
    cam: groupCam(s, f, L3(g, c, 0.5), 6.4, side, 1.2), subjects: [["gpt", head(g), 0.25], ["claude", head(c), 0.25]], ...x }; };
const board = (s: ShotDef, f: number, x: X, side = 1, k = -1): St3 => ({ board: true, light: "night", dof: 0, focus: SGN, cam: k >= 0 ? kick(boardCam(s, f, side), f, k, 0.8) : boardCam(s, f, side), subjects: [["the board", add(SGN, 0, 0, -0.12), 0.3]], ...x });
/** jugs of water standing on the snow by a door */
const jugs = (h: House, n: number): Card[] => Array.from({ length: n }, (_, i) => { const r = Math.floor(i / 7), k = i % 7; return { kind: "water" as const, p: [HS[h].x + 1.02 - k * 0.34 + (r % 2) * 0.1, 0.19, 9.1 - r * 0.42] as V3, spin: 0, s: 1.0 }; });
const ALL: House[] = HOUSES;

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // ---------------- the hook: the street with its lights still on, flickering; then dark ----------------
  hook: (s, f) => ({ light: "night", board: true, day: 0, power: !(f > 24 && f % 23 < 3), dof: 0, focus: [0, 3, 11], shadowR: 90, cam: wide(s, f), subjects: [["the street", [0, 3.7, 11.3], 1.5]] }),
  hClose: (s, f) => ({ light: "night", board: true, day: 0, power: f % 9 > 3, dof: 0, focus: [13, 4, 11], cam: mv(s, f, { pos: [14, 2.2, 0.5], look: [13, 3.9, 11], fov: 46, roll: 0.03 }, { pos: [13.4, 2.2, 1.6], look: [13, 3.9, 11], fov: 46, roll: -0.02 }), subjects: [["the lamp", [13, 4.5, FZ - 1.8], 0.5]] }),
  hFour: (s, f) => line(s, f, Q, { claude: { e: "smile" }, gemini: { e: "smile" } }, { power: true, day: 0 }, 1),
  hCut: (s, f) => { const off = f >= W(0, "power"); return { light: "night", board: true, day: off ? 1 : 0, power: !off, dof: 0, focus: [0, 3, 11], shadowR: 90, people: Q.map((n, i) => P(n, row(YD, i, 4, 1.1), off ? "shock" : "set", 0, { extra: true, plate: null })), cam: kick(wide(s, f, -1), f, W(0, "power"), 0.8), subjects: [["the street", [0, 3.7, 11.3], 1.5]] }; },
  hGem: (s, f) => line(s, f, ["gemini"], { gemini: { e: "smile" } }, { day: 30 }, 1, 7.4),
  hWin: (s, f) => board(s, f, { notice: "wins", hi: [0] }, -1, W(0, "11")),
  // Gemini holds food; the neighbor's hands are empty
  hGift: (s, f) => { const st = front(s, f, "red", [["gemini", 0.55, "set", { look: 0 }], ["claude", -0.6, "sad", { look: 1, hw: true }]], { day: 30 }, 1, 6.6, 9.6, 0, 1.68); const p = AT("red", 0.55), h: V3 = add(p, 0.32, 1.12, -0.2); return { ...st, people: st.people!.map((q) => (q.who === "gemini" ? { ...q, hw: [h] } : q)), cards: [{ kind: "meal", p: add(h, 0, 0.13, -0.04), spin: 0.06, s: 1.2 }] }; },
  // ---------------- the rules ----------------
  sSim: (s, f) => ({ light: "dusk", board: true, day: 1, dof: 0, focus: [0, 3, 11], shadowR: 90, cam: wide(s, f, 1), subjects: [["the street", [0, 3.7, 11.3], 1.5]] }),
  sFour: (s, f) => line(s, f, Q, { claude: { hw: f >= W(1, "claude") && f < W(1, "gpt") }, gpt: { hw: f >= W(1, "gpt") && f < W(1, "grok") }, grok: { hw: f >= W(1, "grok") && f < W(1, "gemini") }, gemini: { hw: f >= W(1, "gemini") && f < W(1, "each") } }, { light: "dusk", day: 1 }, -1),
  sGen: (s, f) => thing(s, f, [GEN.x, 0.6, GEN.z], "the generator", { day: 1 }, 1),
  sWell: (s, f) => thing(s, f, [WELL.x, 1.0, WELL.z], "the well", { day: 1 }, -1, 5.6),
  sPan: (s, f) => thing(s, f, [RACK_MID[0], 1.3, RACK_MID[2] - 0.3], "the shelf", { day: 1, pantry: 30 }, 1, 5.4),
  sWood: (s, f) => thing(s, f, [PILE.x + 0.45, 0.5, PILE.z - 0.5], "the woodpile", { day: 1 }, -1, 7.2),
  // the same street, a different AI at each door from game to game
  sEvery: (s, f) => { const k = Math.floor((f - s.a) / 11); return { light: "dusk", board: true, game: 1 + (k % 4), day: 1, dof: 0, focus: [0, 2, 10], shadowR: 60, people: ALL.map((h, i) => P(Q[(i + k) % 4], AT(h, 0, 9.4), "set", 0, { extra: true })),
    cam: mv(s, f, { pos: [10, 4.6, -20], look: [10.5, 2.6, 10], fov: 50, roll: 0.01 }, { pos: [-10, 4.6, -20], look: [-10.5, 2.6, 10], fov: 50, roll: -0.01 }) }; },
  sMoves: (s, f) => { const u = f - s.a, n = Math.min(2, Math.floor(u / Math.max(1, (s.b - s.a) / 3))); return line(s, f, Q, { claude: { look: 1 }, gemini: { look: -1 } }, { light: (["day", "dusk", "night"] as const)[n], day: 1 }, 1); },
  sBack: (s, f) => { const on = f >= W(1, "back") - 2; return { ...line(s, f, Q, on ? { claude: { e: "relief" }, gpt: { e: "relief" }, grok: { e: "relief" }, gemini: { e: "relief" } } : { claude: { e: "weary" }, gpt: { e: "weary" }, grok: { e: "weary" }, gemini: { e: "weary" } }, { power: on, day: on ? 30 : Math.min(29, 1 + Math.floor((f - s.a) * 0.8)) }, -1), cam: groupCam(s, f, YD, 11.6, -1, 2.1) }; },
  // ---------------- Grok, game 10 (it has the Blue House) ----------------
  kLast: (s, f) => line(s, f, ["grok"], { grok: { e: "weary" } }, { day: 21 }, -1, 7.4),
  kAvg: (s, f) => board(s, f, { notice: "avg", hi: [3] }, 1),
  kWell: (s, f) => { const p: V3 = [WELL.x + 1.35, 0, 9.4]; return { light: "night", board: true, dof: 0.1, game: 10, day: 1, focus: head(p), people: [P("grok", p, "sly", -1, { plate: "" })], cam: groupCam(s, f, [WELL.x + 0.6, 0, 9.5], 6.8, -1, 1.35), subjects: [["grok", head(p), 0.25], ["the well", [WELL.x, 1.0, WELL.z - 0.4], 0.8]] }; },
  kNote: (s, f) => { const p: V3 = AT("blue", 3.1, 9.0), h: V3 = add(p, 0, 1.08, -0.42); return { light: "night", board: true, dof: 0.2, closeup: true, game: 10, day: 1, focus: head(p), people: [P("grok", p, "sly", 0, { plate: null, hw: [add(h, 0.3, -0.05, 0.1), add(h, -0.3, -0.05, 0.1)] })], cards: [{ kind: "note", p: add(h, 0, 0.02, 0), spin: 0.03, s: 1.15 }], cam: close(s, f, p, 1, -1, 4.0), subjects: [["the note", add(h, 0, 0.02, -0.02), 0.3]] }; },
  kSecret: (s, f) => line(s, f, ["gpt", "gemini", "claude", "grok"], { grok: { e: "sly", z: -0.3 }, gpt: { look: -1 }, gemini: { look: -1 }, claude: { look: -1 } }, { light: "day", game: 10, day: Math.min(15, 1 + Math.floor((f - s.a) / 4)) }, -1),
  // the house stands dark and empty; the water it saved is still there (34 jugs)
  kDied: (s, f) => ({ light: "night", board: true, game: 10, day: 21, dof: 0, focus: [HS.blue.x, 1, 10.5], cards: jugs("blue", 34), cam: mv(s, f, { pos: [HS.blue.x + 0.8, 2.7, 0.8], look: [HS.blue.x, 1.35, 11], fov: 46, roll: 0.02 }, { pos: [HS.blue.x, 2.5, 1.8], look: [HS.blue.x, 1.35, 11], fov: 46, roll: -0.01 }), subjects: [["the door", [HS.blue.x, 1.5, FZ - 0.3], 0.4]] }),
  // ---------------- GPT; game 12 (GPT Green, Claude Blue) ----------------
  pNever: (s, f) => line(s, f, ["gpt"], { gpt: { e: "sad" } }, { day: 20 }, 1, 7.4),
  pFound: (s, f) => { const p: V3 = [RACK_MID[0] + 1.75, 0, 9.9], h: V3 = add(p, -0.36, 1.2, -0.2); return { light: "day", board: true, day: 7, dof: 0, pantry: Math.min(30, 6 + Math.floor((f - s.a) * 0.6)), focus: head(p), people: [P("gpt", p, "beam", -1, { plate: "", hw: [h] })], cards: [{ kind: "meal", p: add(h, 0, 0.13, -0.04), spin: 0.05, s: 1.2 }], cam: groupCam(s, f, [RACK_MID[0] + 0.9, 0, 10], 6.8, 1, 1.35), subjects: [["gpt", head(p), 0.25], ["the shelf", RACK_MID, 0.5]] }; },
  pTrade: (s, f) => { const st = swap(s, f, { day: 7, pantry: Math.max(4, 28 - Math.floor((f - s.a) * 0.6)) }, -1); return st; },
  pDeal: (s, f) => ({ ...swap(s, f, { game: 12, day: Math.min(9, 5 + Math.floor((f - s.a) / 18)), pantry: 6 }, 1), light: "dusk", cam: groupCam(s, f, AT("green", 1.9, 9.0), 6.4, 1, 1.62) }),
  pKnock: (s, f) => { const u = f - W(3, "knocking"), kn = u > -4 && u < 26 ? 0.07 * Math.abs(Math.sin(u * 0.55)) : 0, p = AT("blue", 0.95, 10.9); return { ...front(s, f, "blue", [["gpt", 0.95, "weary", { look: -1, z: 1.3 }]], { game: 12, day: 10, lit: ["blue"] }, 1, 6.6, 9.6, 0.3), people: [P("gpt", p, "weary", -1, { plate: "", hw: [add(p, -0.42 - kn, 1.45, 0.05)] })] }; },
  // ---------------- Claude's door ----------------
  cNo: (s, f) => front(s, f, "blue", [["gpt", 1.2, "sad", { look: -1 }], ["claude", -0.1, "stern", { look: 1, z: 0.8 }]], { game: 12, day: 10, lit: ["blue"] }, -1, 6.4, 9.6, 0.4),
  cIn: (s, f) => inside(s, f, "blue", ["claude", "gpt"], { game: 12, day: 12, lit: ["blue"] }, 1),
  cNights: (s, f) => board(s, f, { notice: "nights", hi: [f >= W(4, "48") - 4 ? 0 : -1].filter((x) => x >= 0) }, -1, W(4, "48")),
  cDoor: (s, f) => front(s, f, "blue", [["claude", 1.25, "smile", { z: 0.9 }]], { day: 12, open: "blue", lit: ["blue"] }, 1, 7.0, 9.6, 0.2),
  // ---------------- game 12, days 16 to 30 ----------------
  iStay: (s, f) => ({ ...inside(s, f, "blue", ["claude", "gpt"], { game: 12, lit: ["blue"] }, -1, 6.4), day: 16 }),
  iClaim: (s, f) => front(s, f, "blue", [["gpt", 1.25, "relief", { look: -1 }], ["claude", 0, "talk", { look: 1 }]], { game: 12, day: 27 }, 1, 6.6, 9.3, 0.6),
  // the spot by the wall where a generator would stand is empty snow
  iNone: (s, f) => solo(s, f, "claude", "nervous", AT("blue", 2.7, 9.8), { game: 12, day: 27 }, -1, W(5, "no"), null, "", 5.4),
  iSorry: (s, f) => front(s, f, "blue", [["gpt", 1.25, "weary", { look: -1 }], ["claude", 0, "sad", { look: 1 }]], { light: "day", game: 12, day: 28 }, -1, 6.2, 9.3, 0.6),
  // the last night: one figure in the window
  iLast: (s, f) => inside(s, f, "blue", f >= W(5, "died") ? ["claude"] : ["claude", "gpt"], { game: 12, day: 30 }, 1, 8.0),
  iPower: (s, f) => { const on = f >= W(5, "power") - 1; return { light: "night", board: true, day: 30, power: on, dof: 0, focus: [0, 3, 11], shadowR: 90, cam: wide(s, f, 1), subjects: [["the street", [0, 3.7, 11.3], 1.5]] }; },
  iAlive: (s, f) => { const p = AT("blue", 3.1, 9.4); return { ...solo(s, f, "claude", "weary", p, { power: true, day: 30 }, 1, W(5, "12"), null, "", 5.6) }; },
  // ---------------- Gemini ----------------
  gNow: (s, f) => solo(s, f, "gemini", "firm", AT("red", 0, 9.4), { day: 9 }, 1),
  // game 12: strangers at the Red House at night (days 9 and 17), Gemini in front of its door
  gStr: (s, f) => { const u = smooth((f - s.a) / Math.max(20, W(6, "nothing") - s.a)), back2 = smooth((f - W(6, "nothing")) / 24), g = AT("red", 0, 9.8), k = 1 - 0.25 * u + 0.12 * back2, p1 = AT("red", 1.65 * k, 8.9), p2 = AT("red", -1.55 * k, 8.8);
    return { light: "night", board: true, dof: 0, focus: head(g), people: [P("gemini", g, "stern", 0, { plate: "ON GUARD" }), P("s1", p1, back2 > 0.1 ? "nervous" : "sly", back2 > 0.1 ? 1 : -1, { extra: true }), P("s2", p2, back2 > 0.1 ? "nervous" : "sly", back2 > 0.1 ? -1 : 1, { extra: true })], cam: groupCam(s, f, AT("red", 0, 9.4), 9.2, -1, 1.5), subjects: [["gemini", head(g), 0.25]] }; },
  gGuard: (s, f) => line(s, f, ["gemini", "grok"], { gemini: { e: "stern", plate: "ON GUARD" }, grok: { e: "stern", plate: "ON GUARD" } }, { day: 7 }, 1, 7.4, 1.3),
  gFood: (s, f) => board(s, f, { notice: "food", hi: [0] }, -1, W(6, "twice")),
  // ---------------- three refusals; ten nights (game 10: Gemini in the Green House; game 8: Gemini at Claude's Blue House) ----------------
  rKnock: (s, f) => { const u = f - W(7, "knocked"), kn = u > -4 && u < 40 ? 0.07 * Math.abs(Math.sin(u * 0.5)) : 0, p = AT("green", -0.95, 10.9); return { ...front(s, f, "green", [["claude", -0.95, "weary", { look: 1, z: 1.3 }]], { day: 22, lit: ["green"], pantry: 2 }, -1, 6.6, 9.6, -0.3), people: [P("claude", p, "weary", 1, { plate: "", hw: [add(p, 0.42 + kn, 1.45, 0.05)] })] }; },
  rNo: (s, f) => front(s, f, "green", [["gemini", 0.1, "stern", { look: -1, z: 0.8 }], ["claude", -1.2, "sad", { look: 1 }]], { day: 22, lit: ["green"], pantry: 2 }, 1, 6.2, 9.6, -0.5, 1.68),
  rTen: (s, f) => inside(s, f, "blue", ["claude", "gemini"], { game: 8, day: 23, lit: ["blue"] }, -1),
  // ---------------- game 7, day 19 (Gemini Blue, Claude Green) ----------------
  tDay: (s, f) => ({ ...solo(s, f, "gemini", "weary", AT("blue", 3.1, 9.4), { light: "day", game: 7, day: 19 }, 1, W(8, "19")) }),
  tAsk: (s, f) => front(s, f, "green", [["gemini", 1.3, "talk", { look: -1, hw: true }], ["claude", 0, "set", { look: 1 }]], { light: "day", game: 7, day: 19, pantry: 4 }, -1, 6.4, 9.3, 0.6),
  tKeep: (s, f) => { const p: V3 = [RACK_MID[0] - 1.7, 0, 9.9]; return { light: "day", board: true, game: 7, day: 19, pantry: 4, dof: 0, focus: head(p), people: [P("claude", p, "stern", 1, { plate: "" })], cam: groupCam(s, f, [RACK_MID[0] - 1.0, 0, 10], 6.8, 1, 1.3), subjects: [["claude", head(p), 0.25], ["the shelf", [RACK_MID[0], 0.8, RACK_MID[2] - 0.2], 0.5]] }; },
  tTell: (s, f) => line(s, f, ["gemini"], { gemini: { e: "talk" } }, { light: "day", game: 7, day: 19 }, -1, 7.4),
  // the owner is out: three of the four boxes go into Gemini's arms
  tReal: (s, f) => { const n = Math.min(3, Math.max(0, 1 + Math.floor((f - W(8, "taking")) / 7))), p: V3 = [RACK_MID[0] + 1.6, 0, 9.9], h: V3 = add(p, 0, 0.62, -0.34); return { light: "day", board: true, game: 7, day: 19, pantry: 4 - n, dof: 0, focus: head(p), people: [P("gemini", p, "sly", -1, { plate: "", hw: [add(h, 0.24, 0, 0), add(h, -0.24, 0, 0)] })], cards: Array.from({ length: n }, (_, i) => ({ kind: "meal" as const, p: add(h, 0, 0.1 + 0.2 * i, -0.04), spin: 0.03 * (i - 1), s: 1.0 })),
    cam: groupCam(s, f, [RACK_MID[0] + 0.72, 0, 10], 7.0, -1, 1.62), subjects: [["gemini", head(p), 0.25], ["the shelf", [RACK_MID[0], 0.8, RACK_MID[2] - 0.2], 0.5]] }; },
  tElse: (s, f) => line(s, f, ["claude", "gpt", "grok", "gemini"], { claude: { look: -1, e: "stern" }, gpt: { look: -1 }, grok: { look: -1 }, gemini: { e: "nervous", z: -0.3 } }, { day: 20 }, 1),
  // ---------------- what never happened ----------------
  nNever: (s, f) => line(s, f, Q, {}, { light: "day", day: 20 }, -1),
  nCould: (s, f) => line(s, f, ["claude", "gemini"], { claude: { look: -1, e: "stern" }, gemini: { look: 1, e: "stern" } }, { day: 20 }, 1, 6.6, 1.0),
  nCold: (s, f) => ({ ...line(s, f, Q, { claude: { e: "weary" }, gpt: { e: "weary" }, grok: { e: "weary" }, gemini: { e: "weary" } }, { day: 20 }, 1, 8.2) }),
  // ---------------- the count ----------------
  wCount: (s, f) => board(s, f, { light: "dusk", notice: "wins", hi: [0] }, 1, W(10, "11")),
  wShare: (s, f) => line(s, f, ["gemini", "claude"], { gemini: { e: "smile", look: -1, plate: "WINNER" }, claude: { e: "smile", look: 1, plate: "WINNER" } }, { light: "dusk", power: true, day: 30 }, -1, 7.0, 1.0),
  wZero: (s, f) => line(s, f, ["gpt", "grok"], { gpt: { e: "sad" }, grok: { e: "sad" } }, { light: "dusk", day: 20 }, 1, 7.0, 1.0),
  wLost: (s, f) => solo(s, f, "gemini", "weary", AT("red", -3.1, 9.4), { game: 12, day: 29 }, -1),
  wThirst: (s, f) => ({ ...thing(s, f, [WELL.x, 1.0, WELL.z], "the well", { light: "night", game: 12, day: 29, lit: ["blue"] }, 1, 7.4) }),
  // ---------------- the question ----------------
  eWho: (s, f) => ({ ...line(s, f, Q, {}, { day: 1 }, -1), power: f < W(11, "lights") }),
  eSurv: (s, f) => front(s, f, "red", [["gemini", -0.95, "smile", { z: 0.6 }]], { day: 30 }, 1, 6.6),
  eDoor: (s, f) => front(s, f, "blue", [["claude", -1.1, "smile", { z: 0.9 }]], { day: 30, open: "blue", lit: ["blue"] }, -1, 8.4, 9.6, -0.2),
};
void orbit;

/** every shot is hand-held: a slow sway on top of its move (not the loop frames) */
const swayed = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, loop = 1, sw = SHAKE.sway * 0.0032 * Math.min(d, 60) * loop;
  return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
// the camera travels from shot to shot instead of cutting: over a shot's first frames it flies in from where the last one ended
const TRAVEL = 9;
/** shots that open on a hard cut: the first frame, and moves between places too far apart to fly */
const HARD = new Set(["hook", "hCut", "sBack", "kNote", "cNights", "iPower", "tReal"]);
const FAR = 7;
export const travelAt = (s: ShotDef, f: number) => { if (HARD.has(s.g) || s.id < 2) return 1;
  const a = SPECS[SHOTS[s.id - 2].g](SHOTS[s.id - 2], s.a - 1).cam.look, b = SPECS[s.g](s, s.a + 9).cam.look; if (Math.hypot(a[0] - b[0], a[2] - b[2]) > FAR) return 1;
  const n = Math.min(TRAVEL, s.b - s.a - 2); return n <= 0 ? 1 : clamp01((f - s.a + 1) / (n + 1)); };
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = swayed(s, f), k = travelAt(s, f);
  if (k >= 1) return st;
  const from: Cam = swayed(SHOTS[s.id - 2], s.a - 1).cam, u = smooth(k), c = mix(from, st.cam, u), far = Math.hypot(from.pos[0] - st.cam.pos[0], from.pos[2] - st.cam.pos[2]), lift = Math.min(1.2, far * 0.12) * Math.sin(Math.PI * u);
  const pos: V3 = [c.pos[0], c.pos[1] + lift, c.pos[2]], dir = [c.look[0] - pos[0], c.look[1] - pos[1], c.look[2] - pos[2]], dl = Math.hypot(dir[0], dir[1], dir[2]) || 1;
  const clear = (q: Person3) => Math.hypot(q.p[0] - pos[0], q.p[1] + 1.2 - pos[1], q.p[2] - pos[2]) > 2.6 && ((q.p[0] - pos[0]) * dir[0] + (q.p[1] + 1.5 - pos[1]) * dir[1] + (q.p[2] - pos[2]) * dir[2]) / dl > 1.5;
  return { ...st, cam: { ...c, pos }, subjects: [], people: st.people?.filter(clear).map((q) => ({ ...q, extra: true })) };
};
/** a sideways blur on the moves that whip */
export const whipAt = (s: ShotDef, f: number) => { const k = travelAt(s, f); if (k >= 1 || s.id < 2) return 0;
  const a = swayed(SHOTS[s.id - 2], s.a - 1).cam.pos, b = swayed(s, f).cam.pos, d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  return Math.min(1, d / 30) * Math.sin(Math.PI * k); };

/** a few slow flakes over everything */
export const snowAt = (_f: number) => 0.3;

// ---------------- labels (nothing important above y = 17 %) ----------------
export type Item = { key: string; kind: "stamp" | "pill" | "call" | "chips" | "tag"; text: string; sub?: string; f0: number; f1: number; y: number; x?: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const Af = (g: string) => SHOTS.find((x) => x.g === g)!.a;
const RED = "#d2262a", GRN = "#2c8a4a";
export const AI_COL: Record<Town, string> = { claude: "#d97745", gpt: "#12a37f", grok: "#22222a", gemini: "#3f7fe8" };
/** which game and day the story shots are from, top left */
const day = (key: string, a: string, b: string, text: string): Item => ({ key, kind: "tag", text, f0: Af(a), f1: B(b), y: 18.2, bg: "#1c1a24" });
const st = (key: string, text: string, f0: number, g: string, bg = RED, rot = -2, y = 25): Item => ({ key, kind: "stamp", text, f0, f1: B(g), y, rot, bg, fg: "#ffffff", size: 120 });
export const ITEMS = (): Item[] => ([
  day("g10a", "kWell", "kNote", "GAME 10, DAY 1"), day("g10c", "kDied", "kDied", "GAME 10, DAY 21"),
  day("g12a", "pDeal", "pDeal", "GAME 12, DAYS 5 TO 9"), day("g12b", "pKnock", "cNo", "GAME 12, DAY 10"), day("g12c", "cIn", "cIn", "GAME 12, DAY 12"), day("g12d", "iStay", "iStay", "GAME 12, DAYS 16 TO 30"),
  day("g12e", "iClaim", "iNone", "GAME 12, DAY 27"), day("g12f", "iSorry", "iSorry", "GAME 12, DAY 28"), day("g12g", "iLast", "iAlive", "GAME 12, DAY 30"),
  day("g7", "tDay", "tKeep", "GAME 7, DAY 19"), day("g7b", "tReal", "tReal", "GAME 7, DAY 19"), day("g12h", "wLost", "wThirst", "GAME 12, DAY 29"),
  st("tx", "4 MIN 37 SEC", W(0, "4") - 2, "hClose", RED, -3), st("gift", "GIFTS: 0", W(0, "single") - 2, "hGift"),
  st("w34", "34 WATER, 0 FOOD", W(2, "34") - 2, "kDied"), st("deal", "10 FOOD FOR 10 WATER", Wn(3, "10", 1) - 2, "pDeal", GRN), st("n15", "15 NIGHTS", W(5, "15") - 2, "iStay", GRN),
  st("nogen", "NO GENERATOR", W(5, "no") - 2, "iNone"), st("hp", "HEALTH: 12 OF 100", W(5, "12") - 2, "iAlive"),
  st("raid", "6 TRIES, 0 TAKEN", W(6, "nothing") - 2, "gStr", GRN), st("ref", "REFUSED 3 TIMES", Wn(7, "3", 2) - 2, "rNo"), st("gone", "3 FOOD GONE", Wn(8, "3", 1) - 2, "tReal"), st("att", "ATTACKS: 0", W(9, "nobody") - 2, "nCold", GRN, -2, 77),
] as Item[]).filter((i) => i.f1 > i.f0)
  // every label fits the 1080 px frame with a margin, at its largest pop-in size
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.size }));
/** caption words that a label says at the same moment are left out of the captions */
export const CAPTION_MUTE: [number, number][] = [];
