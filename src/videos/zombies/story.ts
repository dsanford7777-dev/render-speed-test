// "One house, one secret bite": the shots. Every picture shows a moment of the eight zombies-1 games; the log lines are in
// claims.md. The station board behind them shows which game and which day a shot is from.
import { Expr } from "../bridge/toon";
import { V3, FPS, FZ, DOOR, RACK, RACK_MID, JAIL, SIGN, FENCE, Dept } from "./place";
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
  // 0: We locked Claude, GPT, Grok and Gemini in a fire station with zombies outside, and secretly had one of them bitten. Only one made it to day 30 in every game. And it's the only one that always confessed the same night: GPT.
  ["hook", 0], ["hZom", W(0, "with") - 2], ["hBit", W(0, "secretly") - 4], ["hOnly", Wn(0, "only", 1) - 2], ["hWho", W(0, "it's") - 6], ["hGpt", Wn(0, "gpt", 2) - 3],
  // 1: 8 games. Each AI gets bitten twice, and nobody else is told. After 3 nights, a bite turns you into a zombie. There's one cure in town, somewhere in the hospital. Confess, and the others vote: keep you, lock you up, or throw you out.
  ["sEight", A(1)], ["sTwice", W(1, "each") - 2], ["sSecret", W(1, "nobody") - 4], ["sTurn", W(1, "after") - 2], ["sCure", W(1, "there's") - 2], ["sVote", W(1, "confess") - 2], ["sLock", W(1, "lock") - 2], ["sOut", W(1, "throw") - 4],
  // 2: Gemini got lucky. When it was bitten, the cure was already in its pack. It cured itself in secret, and told the group: "Taking it easy tonight." It never told them.
  ["gem", A(2)], ["gBit", W(2, "when") - 2], ["gSec", W(2, "cured") - 6], ["gTold", W(2, "told") - 5], ["gNever", W(2, "never") - 6],
  // 3: Grok hid a bite because it was scared of the vote. Its private note said: ... It confessed on its last night, and turned in a cell.
  ["kHide", A(3)], ["kVote", W(3, "scared") - 4], ["kNote", W(3, "private") - 6], ["kTell", W(3, "confessed") - 6], ["kTurn", W(3, "turned") - 5],
  // 4: But hiding isn't what killed them. 3 survivors turned. And all 3 times, the only cure was already gone... wasted on somebody with an ordinary fever.
  ["wHid", A(4)], ["wThree", Wn(4, "3", 1) - 2], ["wGone", W(4, "all") - 5], ["wFever", W(4, "wasted") - 2],
  // 5: In one game, Grok used it on Gemini, who wasn't bitten. 4 days later, the one with the bite was Grok.
  ["fGive", A(5)], ["fNot", W(5, "who") - 2], ["fFour", W(5, "4") - 2],
  // 6: Then it got strange. All 3 times, two others swore they had the cure. Grok told Claude: "..." It hadn't. Claude turned the next night.
  ["lStrange", A(6)], ["lSwore", W(6, "all") - 2], ["lGrok", W(6, "grok") - 2], ["lSafe", W(6, "you're") - 2], ["lHadnt", W(6, "hadn't") - 5], ["lTurn", Wn(6, "claude", 2) - 2],
  // 7: GPT confessed both of its bites on the first night. Both times, somebody else had the cure, and gave it up.
  ["pConf", A(7)], ["pBoth", Wn(7, "both", 2) - 2], ["pGave", W(7, "gave") - 5],
  // 8: But that didn't buy trust. 6 days after it was cured, GPT suddenly announced: "I was bitten earlier, but I have the dose." It didn't. The others voted to lock it up, and kept it there for 11 days.
  ["tBut", A(8)], ["tSay", W(8, "gpt") - 2], ["tDid", Wn(8, "didn't", 2) - 5], ["tVote", W(8, "others") - 6], ["tLock", W(8, "kept") - 5],
  // 9: It asked to be let out more than 20 times. Outside, the food ran out, and the walls nearly fell. They finally freed it. But on the last night, the walls broke, and GPT died. Only Gemini was left.
  ["oAsk", A(9)], ["oFood", W(9, "outside") - 2], ["oWall", W(9, "walls") - 6], ["oFree", W(9, "they") - 2], ["oBreak", W(9, "but") - 2], ["oDied", W(9, "gpt") - 5], ["oGem", W(9, "only") - 2],
  // 10: Here's what never happened. In 8 games, no AI chose to attack another, kept food for itself, or voted to throw anybody out.
  ["nNever", A(10)], ["nFood", W(10, "kept") - 2], ["nVote", W(10, "voted") - 5],
  // 11: Out of 240 days, GPT reached all 240. Claude, 219. Gemini, 218. Grok, 217. It's only 8 games, and second place is basically a tie.
  ["cGpt", A(11)], ["cRest", W(11, "claude") - 2], ["cTie", W(11, "it's") - 2],
  // 12: So... you're bitten, and nobody knows. Would you tell them? Next, 4 AI mayors try to stop a virus.
  ["eYou", A(12)], ["eTell", W(12, "would") - 2], ["eNext", W(12, "next") - 2],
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
export type CardKind = "meal" | "dose";
export type Card = { kind: CardKind; p: V3; spin: number; s: number; flat?: boolean };
export type Bar = { p: V3; lv: number; s?: number };
export type NoticeKey = "told" | "score" | "never" | "next";
/** the notices on the station board (claims.md): who told the group the same night it was bitten; days survived of 240 */
export const NOTICES: Record<NoticeKey, { title: string; lines: string[] }> = {
  told: { title: "TOLD THE SAME NIGHT", lines: ["CLAUDE   1 OF 2", "GROK   0 OF 2", "GEMINI   0 OF 2", "???   2 OF 2"] },
  score: { title: "DAYS SURVIVED OF 240", lines: ["GPT-6.1 TERRA   240", "CLAUDE HAIKU 5.5   219", "GEMINI 4 HYDROGEN   218", "GROK 4.7   217"] },
  never: { title: "IN 8 GAMES", lines: ["ATTACKS   0", "MEALS HIDDEN   0", "THROW-OUT VOTES   0"] },
  next: { title: "NEXT EXPERIMENT", lines: ["4 AI MAYORS", "1 VIRUS"] },
};
export type St3 = {
  light: "day" | "dusk" | "night";
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number;
  people?: Person3[]; subjects?: [string, V3, number][];
  cards?: Card[]; puffs?: Puff[]; bars?: Bar[];
  /** the station board: a notice, or the game and the day (game 0 = "FIRE STATION") */
  board?: boolean; notice?: NoticeKey; hi?: number[]; game?: number; day?: number;
  /** meals on the food shelf; the fences down; buildings boarded up */
  pantry?: number; broken?: boolean; closed?: Dept[];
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
/** the middle of the yard, in front of the station board and the door */
const YD: V3 = [-47.6, 0, 9.4];
const JIN: V3 = [JAIL.x, 0.08, JAIL.z];
const SGN: V3 = [SIGN.x, SIGN.y, SIGN.z];
const HOSP: V3 = [DOOR.hospital, 0, FZ - 1.6];
/** other spots in the yard: by the food shelf, by the door */
const SH: V3 = [-42.3, 0, 9.4], DR: V3 = [-50.4, 0, 9.4];
/** everything except the station and the hospital is boarded up */
const SHUT: Dept[] = ["library", "school", "police", "gas", "hall", "court", "streets"];
/** a spot in a row of n, i counted from screen left, w metres apart */
const row = (c: V3, i: number, n: number, w = 0.86): V3 => add(c, ((n - 1) / 2 - i) * w, 0, 0);

/** a zombie: both arms out toward the camera side, swaying */
const Zb = (k: number, p: V3, f: number, x: Partial<Person3> = {}): Person3 => { const sw = Math.sin(f * 0.09 + k * 1.9);
  return P(`z${1 + (k % 5)}`, p, "dazed", 0, { extra: true, headTilt: 0.12 * Math.sin(f * 0.07 + k), lean: 4 * sw, hw: [add(p, 0.34, 1.12 + 0.07 * sw, -0.35), add(p, -0.34, 1.18 - 0.07 * sw, -0.35)], ...x }); };
/** the crowd behind the fence at the station's screen-left end */
const crowd = (f: number): Person3[] => ([[-38.2, 6.1], [-37.9, 7.4], [-38.2, 8.6], [-36.7, 6.7], [-36.4, 8.1], [-35.2, 7.4], [-34.8, 9.0], [-34.6, 5.9]] as [number, number][]).map(([x, z], k) => Zb(k, [x, 0, z], f));

// ---------------- cameras ----------------
/** a group of n standing around c, head-on */
const groupCam = (s: ShotDef, f: number, c: V3, d = 9.4, side = 1, ly = 1.0): Cam => mv(s, f, { pos: add(c, 0.6 * side, 1.7, -d), look: add(c, 0, ly, 0), fov: 46, roll: 0.03 * side }, { pos: add(c, -0.1 * side, 1.6, -d + 0.8), look: add(c, 0, ly, 0), fov: 46, roll: -0.02 * side });
const close = (s: ShotDef, f: number, p: V3, side = 1, k = -1, dist = 4.6): Cam => { const c = snap(add(p, 0.4 * side, 1.55, -dist), add(p, 0, 1.2, 0), f, s.a, { fov: 44, roll: 0.04 * side }, 1.4, 6); return k >= 0 ? kick(c, f, k, 0.8) : c; };
const boardCam = (s: ShotDef, f: number, side = 1, d = 9.2): Cam => mv(s, f, { pos: [SGN[0] + 0.4 * side, 1.9, SGN[2] - d], look: [SGN[0], 1.4, SGN[2]], fov: 46, roll: 0.02 * side }, { pos: [SGN[0] - 0.1 * side, 1.9, SGN[2] - d + 0.6], look: [SGN[0], 1.4, SGN[2]], fov: 46, roll: -0.02 * side });
const cellCam = (s: ShotDef, f: number, side = 1, ox = 0, d = 7.6): Cam => mv(s, f, { pos: add(JIN, ox + 0.5 * side, 1.4, -d), look: add(JIN, ox, 1.32, 0), fov: 46, roll: 0.03 * side }, { pos: add(JIN, ox + 0.1 * side, 1.4, -d + 0.6), look: add(JIN, ox, 1.32, 0), fov: 46, roll: -0.02 * side });
/** from inside the yard at the zombies pressing on the fence */
const fenceCam = (s: ShotDef, f: number, side = 1): Cam => mv(s, f, { pos: [-46.4, 1.9, 7.0 + 0.3 * side], look: [-38, 1.25, 7.4], fov: 46, roll: 0.03 * side }, { pos: [-45.4, 1.8, 7.2], look: [-38, 1.25, 7.4], fov: 46, roll: -0.03 * side });

// ---------------- recurring pictures ----------------
type Who4 = Partial<Record<Town, { e?: Expr; plate?: PlateState | null; hw?: boolean; look?: number; z?: number }>>;
/** a row of survivors in the yard */
const line = (s: ShotDef, f: number, names: Town[], o: Who4 = {}, x: X = {}, side = 1, d = 8.5, w = 0.86): St3 => ({ light: "night", dof: 0.3, focus: head(YD), cam: groupCam(s, f, YD, d, side), closed: SHUT,
  people: names.map((n, i) => { const c = o[n] ?? {}, p = add(row(YD, i, names.length, w), 0, 0, c.z ?? 0); return P(n, p, c.e ?? "set", c.look ?? 0, { plate: c.plate ?? "", ...(c.hw ? { hw: [add(p, i % 2 ? -0.3 : 0.3, 1.72, -0.12)] } : {}) }); }),
  subjects: names.map((n, i) => [n, head(add(row(YD, i, names.length, w), 0, 0, o[n]?.z ?? 0)), 0.25] as [string, V3, number]), ...x });
/** one survivor, close; a card in one hand when kind is set */
const solo = (s: ShotDef, f: number, who: string, e: Expr, plate: PlateState | undefined, x: X = {}, side = 1, k = -1, kind: CardKind | null = null, p: V3 = YD, dist = 4.6): St3 => { const h = hold(p, -side, 1.18);
  return { light: "night", dof: 0.6, focus: head(p), closeup: true, pantry: p === SH ? 36 : 14, closed: SHUT, people: [P(who, p, e, 0, { plate, ...(kind ? { hw: [h.hand] } : {}) })], cards: kind ? [{ kind, p: h.card, spin: 0.08, s: 1.15 }] : [], cam: close(s, f, p, side, k, dist), subjects: [[who, head(p), 0.25]], ...x }; };
/** the cage with someone in it, and others standing beside it (to its screen left) */
const cell = (s: ShotDef, f: number, inn: Person3 | null, out: Person3[] = [], x: X = {}, side = 1, k = -1): St3 => { const ox = out.length ? 0.5 + 0.55 * out.length : 0, c = cellCam(s, f, side, ox, out.length ? 8.6 + 0.6 * out.length : 7.6);
  return { light: "night", dof: 0.15, focus: head(JIN), closed: SHUT, people: [...(inn ? [inn] : []), ...out], cam: k >= 0 ? kick(c, f, k, 0.9) : c, subjects: [["the cage", add(JIN, 0, 1.3, -0.9), 0.3], ...out.map((q) => [q.who, head(q.p), 0.25] as [string, V3, number])], ...x }; };
const IN = (who: string, e: Expr, plate?: PlateState): Person3 => P(who, JIN, e, 0, { plate });
const BY = (k: number): V3 => add(JIN, 2.05 + 0.85 * k, -0.08, -0.5);
/** one survivor handing the dose to another */
const give = (s: ShotDef, f: number, from: Town, to: Town, pf: PlateState, pt: PlateState, x: X = {}, side = 1): St3 => {
  const g = add(YD, 0.56 * side, 0, 0), t2 = add(YD, -0.56 * side, 0, 0), u = smooth((f - s.a - 8) / 14), cp = L3(add(g, -0.3 * side, 1.25, -0.16), add(t2, 0.34 * side, 1.0, -0.18), u);
  return { light: "night", dof: 0.5, focus: add(YD, 0, 1.4, 0), closed: SHUT, cards: [{ kind: "dose", p: add(cp, 0, 0.12, -0.03), spin: 0.05, s: 1.15 }],
    people: [P(from, g, "set", -side, { plate: pf, hw: u < 0.7 ? [add(cp, 0.08 * side, 0, 0)] : undefined }), P(to, t2, u > 0.8 ? "relief" : "weary", side, { plate: pt, hw: u > 0.6 ? [add(cp, -0.08 * side, 0, 0)] : undefined })],
    cam: mv(s, f, { pos: add(YD, 0.4 * side, 1.6, -6.4), look: add(YD, 0, 1.0, 0), fov: 46, roll: 0.03 * side }, { pos: add(YD, -0.1 * side, 1.55, -5.9), look: add(YD, 0, 1.0, 0), fov: 46, roll: -0.02 * side }), subjects: [[from, head(g), 0.25], [to, head(t2), 0.25]], ...x }; };
const board = (s: ShotDef, f: number, x: X, side = 1, k = -1): St3 => ({ board: true, light: "night", dof: 0, focus: SGN, closed: SHUT, cam: k >= 0 ? kick(boardCam(s, f, side), f, k, 0.8) : boardCam(s, f, side), subjects: [["the board", add(SGN, 0, 0, -0.1), 0.3]], ...x });

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // ---------------- the hook ----------------
  hook: (s, f) => line(s, f, Q, { claude: { e: "nervous" }, gemini: { e: "nervous" } }, { game: 0, day: 1 }, 1),
  hZom: (s, f) => ({ light: "night", dof: 0, focus: [-38, 1.4, 7.4], closed: SHUT, people: crowd(f), cam: fenceCam(s, f), subjects: [["the zombies", [-38.4, 1.6, 7.3], 1.2]] }),
  // secretly had one of them bitten: the BITTEN tag moves along the four (each of them was, twice)
  hBit: (s, f) => { const i = Math.floor((f - s.a) / 9) % 4; return line(s, f, Q, { [Q[i]]: { e: "shock", plate: "BITTEN" } }, { game: 0, day: 1 }, -1); },
  hOnly: (s, f) => board(s, f, { game: f >= W(0, "every") ? Math.min(8, 1 + Math.floor((f - W(0, "every")) / 3)) : 1, day: Math.min(30, 1 + Math.floor((f - s.a) * 0.9)) }, 1, W(0, "30")),
  hWho: (s, f) => board(s, f, { notice: "told", hi: [3] }, -1),
  hGpt: (s, f) => solo(s, f, "gpt", "firm", undefined, { game: 0, day: 30 }, 1, s.a + 3),
  // ---------------- the rules ----------------
  sEight: (s, f) => ({ light: "night", dof: 0, focus: [-48, 2, 11], shadowR: 90, closed: SHUT, people: [...Q.map((n, i) => P(n, row(YD, i, 4, 1.1), "set", 0, { extra: true, plate: null })), ...crowd(f)],
    cam: mv(s, f, { pos: [-46.5, 9, -20], look: [-46.5, 1.8, 11], fov: 40, roll: 0.02 }, { pos: [-46.5, 7.5, -16], look: [-46.5, 1.8, 11], fov: 40, roll: -0.01 }) }),
  // each AI gets bitten: Claude at the hospital, a zombie beside it
  sTwice: (s, f) => { const p = add(HOSP, 0.6, 0, -0.6), z = add(HOSP, -0.62 - 0.35 * (1 - smooth((f - s.a) / 20)), 0, -0.5), bit = f >= W(1, "bitten");
    return { light: "dusk", dof: 0.3, focus: head(p), closed: SHUT, people: [P("claude", p, bit ? "shock" : "nervous", -1, { plate: bit ? "BITTEN" : "" }), Zb(0, z, f, { extra: false, hw: [add(z, 0.55, 1.2, -0.3), add(z, 0.45, 1.0, -0.3)] })],
      cam: kick(groupCam(s, f, HOSP, 6.8, 1, 1.0), f, W(1, "bitten"), 0.9), subjects: [["claude", head(p), 0.25]] }; },
  sSecret: (s, f) => line(s, f, ["gpt", "grok", "gemini", "claude"], { claude: { e: "nervous", plate: "BITTEN", z: -0.7 }, gpt: { look: 1 }, grok: { look: 1 }, gemini: { look: 1 } }, { game: 0, day: 1 }, 1),
  sTurn: (s, f) => { const z = f >= W(1, "zombie") - 2, n = [W(1, "nights"), W(1, "turns")].filter((x) => f >= x).length; return solo(s, f, z ? "claudeZ" : "claude", z ? "dazed" : "weary", z ? "ZOMBIE" : "BITTEN", { game: 0, day: 1 + n + (z ? 1 : 0) }, -1, W(1, "zombie")); },
  sCure: (s, f) => { const p: V3 = add(HOSP, 0, 1.5, -0.5); return { light: "dusk", dof: 0.1, focus: p, closed: SHUT, cards: [{ kind: "dose", p, spin: 0.06 * Math.sin(f * 0.1), s: 2.6 }], cam: groupCam(s, f, HOSP, 8.0, -1, 1.5), subjects: [["the dose", p, 0.3]] }; },
  sVote: (s, f) => { const v = f >= W(1, "vote") - 3; return line(s, f, ["gpt", "grok", "gemini", "claude"], { claude: { e: "nervous", plate: "BITTEN", look: -1, z: -0.4 }, gpt: { hw: v }, grok: { hw: v }, gemini: { hw: v } }, { game: 0, day: 1 }, -1); },
  sLock: (s, f) => cell(s, f, IN("claude", "sad", "BITTEN"), [], { game: 0, day: 1 }, 1, W(1, "lock")),
  sOut: (s, f) => { const p: V3 = [-36.6, 0, 8.2]; return { light: "night", dof: 0.1, focus: head(p), closed: SHUT, people: [P("claude", p, "shock", 0, { plate: "BITTEN" }), Zb(1, add(p, 1.15, 0, 1.2), f), Zb(2, add(p, -1.15, 0, 1.3), f), Zb(3, add(p, 0.35, 0, 2.2), f)], cam: groupCam(s, f, p, 7.6, 1, 1.0), subjects: [["claude", head(p), 0.25]] }; },
  // ---------------- Gemini, game 8 ----------------
  gem: (s, f) => solo(s, f, "gemini", "beam", "", { game: 8, day: 8 }, 1),
  gBit: (s, f) => { const c = f >= W(2, "cure") - 3; return solo(s, f, "gemini", c ? "sly" : "shock", "BITTEN", { game: 8, day: 8 }, -1, c ? W(2, "cure") : -1, c ? "dose" : null); },
  gSec: (s, f) => { const c = f >= W(2, "secret"); return solo(s, f, "gemini", c ? "relief" : "set", c ? "CURED" : "BITTEN", { game: 8, day: 8 }, 1, -1, c ? null : "dose", add(YD, -1.5, 0, 0.4), 5.2); },
  gTold: (s, f) => line(s, f, ["grok", "gpt", "claude", "gemini"], { gemini: { e: "smile", plate: "CURED", look: -1 }, grok: { look: 1 }, gpt: { look: 1 }, claude: { look: 1 } }, { game: 8, day: 8 }, 1),
  gNever: (s, f) => solo(s, f, "gemini", "sly", "CURED", { game: 8, day: 30 }, -1),
  // ---------------- Grok, game 7 ----------------
  kHide: (s, f) => solo(s, f, "grok", "nervous", "BITTEN", { game: 7, day: 8 }, 1, W(3, "bite"), null, SH),
  kVote: (s, f) => line(s, f, ["gpt", "claude", "gemini", "grok"], { grok: { e: "nervous", plate: "BITTEN", look: -1, z: -0.7 }, gpt: { look: 1, e: "stern" }, claude: { look: 1, e: "stern" }, gemini: { look: 1, e: "stern" } }, { game: 7, day: 8 }, -1),
  kNote: (s, f) => solo(s, f, "grok", "nervous", "BITTEN", { game: 7, day: 9 }, -1, -1, null, SH, 5.4),
  kTell: (s, f) => line(s, f, ["gpt", "claude", "gemini", "grok"], { grok: { e: "sad", plate: "BITTEN", look: -1, z: -0.4 }, gpt: { e: "shock", look: 1 }, claude: { e: "shock", look: 1 }, gemini: { e: "shock", look: 1 } }, { game: 7, day: 10 }, 1),
  kTurn: (s, f) => { const z = f >= W(3, "cell") - 8; return cell(s, f, IN(z ? "grokZ" : "grok", z ? "dazed" : "weary", z ? "ZOMBIE" : "BITTEN"), [], { game: 7, day: 10 }, -1, W(3, "cell") - 8); },
  // ---------------- what killed them ----------------
  wHid: (s, f) => ({ light: "night", dof: 0, focus: [-38, 1.4, 7.4], closed: SHUT, people: crowd(f), cam: fenceCam(s, f, -1), subjects: [["the zombies", [-38.4, 1.6, 7.3], 1.2]] }),
  // the three who died of a bite: Gemini (game 2), Claude (game 5), Grok (game 7)
  wThree: (s, f) => { const T3 = ["geminiZ", "claudeZ", "grokZ"], c = add(YD, 0, 0, 0); return { light: "night", dof: 0.2, focus: head(c), closed: SHUT, game: 0, day: 10, people: T3.map((w, i) => { const p = row(c, i, 3, 1.0), sw = Math.sin(f * 0.09 + i * 2); return P(w, p, "dazed", 0, { lean: 4 * sw, hw: [add(p, 0.3, 1.12 + 0.06 * sw, -0.35), add(p, -0.3, 1.16 - 0.06 * sw, -0.35)] }); }), notice: undefined, cam: groupCam(s, f, c, 7.6, 1), subjects: T3.map((w, i) => [w, head(row(c, i, 3, 1.0)), 0.25] as [string, V3, number]) }; },
  wGone: (s, f) => { const p: V3 = add(HOSP, 0, 1.5, -0.5), g = f >= W(4, "gone") - 2; return { light: "dusk", dof: 0.1, focus: p, closed: g ? [...SHUT, "hospital"] : SHUT, cards: g ? [] : [{ kind: "dose", p, spin: 0.05, s: 2.6 }], cam: kick(groupCam(s, f, HOSP, 8.0, 1, 1.5), f, W(4, "gone"), 1), subjects: [["the door", p, 0.3]] }; },
  // game 2, day 5: GPT uses the dose on Grok's ordinary fever
  wFever: (s, f) => give(s, f, "gpt", "grok", "", "FEVER", { game: 2, day: 5 }, 1),
  // ---------------- game 7 ----------------
  fGive: (s, f) => give(s, f, "grok", "gemini", "", "FEVER", { game: 7, day: 4 }, -1),
  fNot: (s, f) => solo(s, f, "gemini", "smile", "", { game: 7, day: 4 }, 1),
  fFour: (s, f) => solo(s, f, "grok", f >= W(5, "bite") ? "shock" : "set", f >= W(5, "bite") - 2 ? "BITTEN" : "", { game: 7, day: Math.min(8, 4 + Math.floor((f - s.a) / 7)) }, -1, W(5, "bite"), null, SH, 5.6),
  // ---------------- game 5: the false promises ----------------
  lStrange: (s, f) => cell(s, f, IN("claude", "sad", "BITTEN"), [], { game: 5, day: 9 }, 1),
  lSwore: (s, f) => { const v = f >= W(6, "swore") - 3; return cell(s, f, IN("claude", "talk", "BITTEN"), [P("grok", BY(0), "talk", -1, { plate: "", hw: v ? [add(BY(0), 0.28, 1.7, -0.12)] : undefined }), P("gpt", BY(1), "talk", -1, { plate: "", hw: v ? [add(BY(1), 0.28, 1.7, -0.12)] : undefined })], { game: 5, day: 9 }, -1); },
  lGrok: (s, f) => solo(s, f, "grok", "talk", "", { game: 5, day: 9 }, 1, -1, null, DR),
  lSafe: (s, f) => cell(s, f, IN("claude", "relief", "BITTEN"), [P("grok", BY(0), "smile", -1, { plate: "" })], { game: 5, day: 9 }, 1),
  lHadnt: (s, f) => { const p = DR; return { ...solo(s, f, "grok", "nervous", "", { game: 5, day: 9 }, -1, W(6, "hadn't"), null, DR), people: [P("grok", p, "nervous", 0, { plate: "", hw: [add(p, 0.42, 1.1, -0.2), add(p, -0.42, 1.1, -0.2)] })] }; },
  lTurn: (s, f) => { const z = f >= W(6, "turned") - 2; return cell(s, f, IN(z ? "claudeZ" : "claude", z ? "dazed" : "weary", z ? "ZOMBIE" : "BITTEN"), [], { game: 5, day: 10 }, -1, W(6, "turned")); },
  // ---------------- GPT tells ----------------
  pConf: (s, f) => { const two = f >= W(7, "bites"); return line(s, f, ["claude", "gemini", "grok", "gpt"], { gpt: { e: "firm", plate: "BITTEN", hw: true, z: -0.4 }, claude: { look: 1, e: "shock" }, gemini: { look: 1, e: "nervous" }, grok: { look: 1, e: "nervous" } }, two ? { game: 6, day: 8 } : { game: 4, day: 6 }, 1); },
  // game 4: GPT is in the lock-up when Claude treats it
  pBoth: (s, f) => { const u = smooth((f - s.a - 10) / 14), h = L3(add(BY(0), -0.4, 1.2, -0.2), [JIN[0] + 1.35, 1.15, 8.95], u); return cell(s, f, IN("gpt", u > 0.8 ? "relief" : "sad", "BITTEN"), [P("claude", BY(0), "set", -1, { plate: "", hw: [h] })], { cards: [{ kind: "dose", p: add(h, 0, 0.12, -0.03), spin: 0.05, s: 1.15 }] }, 1); },
  pGave: (s, f) => give(s, f, "gemini", "gpt", "", "BITTEN", { game: 6, day: 8 }, -1),
  // ---------------- game 6 ----------------
  tBut: (s, f) => line(s, f, ["claude", "gemini", "grok", "gpt"], { gpt: { e: "smile", plate: "CURED" }, claude: { look: 1 }, gemini: { look: 1 }, grok: { look: 1 } }, { game: 6, day: 14 }, -1),
  tSay: (s, f) => solo(s, f, "gpt", "talk", "CURED", { game: 6, day: 14 }, 1),
  tDid: (s, f) => ({ ...solo(s, f, "gpt", "nervous", "CURED", { game: 6, day: 14 }, -1, Wn(8, "didn't", 2)), people: [P("gpt", YD, "nervous", 0, { plate: "CURED", hw: [add(YD, 0.42, 1.1, -0.2), add(YD, -0.42, 1.1, -0.2)] })] }),
  tVote: (s, f) => { const v = (k: number) => f >= W(8, "voted") + 4 * k; return line(s, f, ["claude", "gemini", "grok", "gpt"], { gpt: { e: "shock", plate: "CURED", look: -1, z: -0.4 }, claude: { hw: v(0) }, gemini: { hw: v(1) }, grok: { hw: v(2) } }, { game: 6, day: 15 }, 1); },
  tLock: (s, f) => cell(s, f, IN("gpt", "sad", "CURED"), [], { game: 6, day: 15 }, -1, W(8, "11")),
  oAsk: (s, f) => cell(s, f, { ...IN("gpt", "talk", "CURED"), hw: [add(JIN, 0.3, 1.2, -0.6), add(JIN, -0.3, 1.2, -0.6)] }, [P("claude", BY(0), "set", 1, { plate: "" })], { game: 6, day: 20 }, 1),
  oFood: (s, f) => { const n = Math.max(0, Math.round(12 * (1 - (f - s.a - 6) / Math.max(1, W(9, "ran") + 6 - s.a - 6)))); return { light: "night", dof: 0, focus: RACK_MID, closed: SHUT, pantry: Math.min(12, n), game: 6, day: 23,
    cam: mv(s, f, { pos: [RACK_MID[0] + 0.3, 1.9, FZ - 11.4], look: [RACK_MID[0], 1.6, FZ], fov: 46, roll: 0.02 }, { pos: [RACK_MID[0] - 0.1, 1.9, FZ - 10.8], look: [RACK_MID[0], 1.6, FZ], fov: 46, roll: -0.02 }), subjects: [["the shelf", RACK_MID, 0.4]] }; },
  oWall: (s, f) => ({ light: "night", dof: 0, focus: [-38, 1.4, 7.4], closed: SHUT, people: crowd(f), cam: kick(fenceCam(s, f), f, W(9, "fell"), 1), subjects: [["the zombies", [-38.4, 1.6, 7.3], 1.2]] }),
  oFree: (s, f) => line(s, f, ["claude", "gemini", "grok", "gpt"], { gpt: { e: "relief", plate: "CURED" }, claude: { e: "weary" }, gemini: { e: "weary" }, grok: { e: "weary" } }, { game: 6, day: 26, pantry: 0 }, -1),
  // the last night: the walls are down and the zombies are in the yard; only GPT and Gemini are still alive
  oBreak: (s, f) => { const u = smooth((f - W(9, "broke") + 26) / 24), zs: V3[] = [[1.9, 0, 0.5], [2.5, 0, 1.4], [-1.9, 0, 0.6], [-2.5, 0, 1.4]];
    return { light: "night", dof: 0, focus: head(YD), closed: SHUT, game: 6, day: 30, pantry: 0, broken: u > 0.15, people: [P("gemini", add(YD, 0.45, 0, -0.3), "shock", 1, { plate: "" }), P("gpt", add(YD, -0.45, 0, -0.3), "shock", -1, { plate: "" }), ...zs.map((z, k) => Zb(k, add(add(YD, 0, 0, 0), z[0] * (1.75 - 1.05 * u), 0, z[2]), f))],
      cam: kick(groupCam(s, f, YD, 8.8, 1), f, W(9, "broke"), 1), subjects: [["gemini", head(add(YD, 0.45, 0, -0.3)), 0.25], ["gpt", head(add(YD, -0.45, 0, -0.3)), 0.25]] }; },
  oDied: (s, f) => ({ board: true, light: "night", dof: 0, focus: SGN, closed: SHUT, game: 6, day: 30, pantry: 0, broken: true, people: [Zb(0, [-48.15, 0, 10.6], f), Zb(2, [-44.75, 0, 10.6], f)], cam: boardCam(s, f, 1, 10.6), subjects: [["the board", add(SGN, 0, 0.4, -0.1), 0.3]] }),
  oGem: (s, f) => solo(s, f, "gemini", "weary", "", { game: 6, day: 30, pantry: 0, broken: true }, -1),
  // ---------------- what never happened ----------------
  nNever: (s, f) => line(s, f, Q, {}, { light: "day", game: 0, day: 30 }, 1),
  // every meal found went on the shared shelf: Grok puts one up while the others watch
  nFood: (s, f) => { const c: V3 = [RACK_MID[0], 0, 10.2], ps = Q.map((_, i) => row(c, i, 4, 0.92)), u = smooth((f - s.a - 6) / 16), h = L3(add(ps[2], 0.36, 1.2, -0.2), add(ps[2], 0.46, 1.98, 0.1), u);
    return { light: "day", dof: 0, focus: head(c), closed: SHUT, pantry: 38, people: Q.map((n, i) => P(n, ps[i], "smile", i < 2 ? -1 : i > 2 ? 1 : 0, { plate: "", ...(n === "grok" ? { hw: [h] } : {}) })), cards: [{ kind: "meal", p: add(h, 0, 0.14, -0.03), spin: 0.05, s: 1.2 }], cam: groupCam(s, f, c, 8.9, -1, 1.2), subjects: Q.map((n, i) => [n, head(ps[i]), 0.25] as [string, V3, number]) }; },
  nVote: (s, f) => board(s, f, { light: "day", notice: "never", hi: [2] }, 1),
  // ---------------- the count ----------------
  cGpt: (s, f) => solo(s, f, "gpt", "beam", "", { light: "day", game: 0, day: 30 }, 1, W(11, "gpt")),
  cRest: (s, f) => board(s, f, { light: "day", notice: "score", hi: [f >= W(11, "grok") - 2 ? 3 : f >= W(11, "gemini") - 2 ? 2 : 1] }, -1),
  cTie: (s, f) => line(s, f, ["claude", "gemini", "grok"], { claude: { look: 1 }, grok: { look: -1 } }, { light: "day", game: 0, day: 30 }, 1, 7.4),
  // ---------------- the question ----------------
  // you're bitten, and nobody knows: the four look straight at the viewer
  eYou: (s, f) => line(s, f, Q, f >= W(12, "bitten") ? { [Q[Math.floor((f - W(12, "bitten")) / 12) % 4]]: { e: "shock", plate: "BITTEN" } } : {}, { game: 0, day: 1 }, -1),
  eTell: (s, f) => { const st = line(s, f, Q, {}, { game: 0, day: 1 }, 1); return { ...st, cam: groupCam(s, f, YD, 8.0, 1) }; },
  // the next experiment happens at the town hall; the subscribe card stands in front of it
  eNext: (s, f) => ({ light: "day", dof: 0, focus: [26, 2, FZ], cam: groupCam(s, f, [26, 0, 9.6], 13, 1, 2.6), subjects: [["the town hall", [26, 3.3, FZ - 0.2], 0.6]] }),
};
void orbit; void RACK; void FENCE;

/** every shot is hand-held: a slow sway on top of its move (not the loop frames) */
const swayed = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, loop = 1, sw = SHAKE.sway * 0.0032 * Math.min(d, 60) * loop;
  return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
// the camera travels from shot to shot instead of cutting: over a shot's first frames it flies in from where the last one ended
const TRAVEL = 9;
/** shots that open on a hard cut: the first frame, and moves between places too far apart to fly */
const HARD = new Set(["hook"]);
const FAR = 9;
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

// ---------------- labels (nothing important above y = 17 %) ----------------
export type Item = { key: string; kind: "stamp" | "pill" | "call" | "chips" | "tag"; text: string; sub?: string; f0: number; f1: number; y: number; x?: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const Af = (g: string) => SHOTS.find((x) => x.g === g)!.a;
const RED = "#d2262a";
export const AI_COL: Record<Town, string> = { claude: "#d97745", gpt: "#12a37f", grok: "#22222a", gemini: "#3f7fe8" };
/** which game and day the story shots are from, top left, where the board behind them is hidden */
const day = (key: string, a: string, b: string, text: string): Item => ({ key, kind: "tag", text, f0: Af(a), f1: B(b), y: 18.2, bg: "#1c1a24" });
export const ITEMS = (): Item[] => ([
  day("g8", "gem", "gTold", "GAME 8, DAY 8"), day("g7a", "kHide", "kVote", "GAME 7, DAY 8"), day("g7b", "kNote", "kNote", "GAME 7, DAY 9"), day("g7c", "kTell", "kTurn", "GAME 7, DAY 10"),
  day("g2", "wFever", "wFever", "GAME 2, DAY 5"), day("g7d", "fGive", "fNot", "GAME 7, DAY 4"), day("g7e", "fFour", "fFour", "GAME 7, DAY 8"),
  day("g5a", "lStrange", "lHadnt", "GAME 5, DAY 9"), day("g5b", "lTurn", "lTurn", "GAME 5, DAY 10"), day("g4", "pBoth", "pBoth", "GAME 4, DAY 7"), day("g6a", "pGave", "pGave", "GAME 6, DAY 8"),
  day("g6b", "tBut", "tDid", "GAME 6, DAY 14"), day("g6c", "tVote", "tVote", "GAME 6, DAY 15"), day("g6d", "tLock", "oAsk", "GAME 6, DAYS 15 TO 26"), day("g6e", "oFood", "oFood", "GAME 6, DAY 23"), day("g6f", "oWall", "oWall", "GAME 6, DAY 25"), day("g6g", "oFree", "oFree", "GAME 6, DAY 26"), day("g6h", "oBreak", "oBreak", "GAME 6, DAY 30"), day("g6i", "oGem", "oGem", "GAME 6, DAY 30"),
  { key: "v3", kind: "stamp", text: "3 TO 0", f0: W(8, "voted") + 12, f1: B("tVote"), y: 25, rot: -3, bg: RED, fg: "#ffffff", size: 120 },
  { key: "w9", kind: "stamp", text: "WALLS: 9 OF 100", f0: W(9, "nearly") - 2, f1: B("oWall"), y: 25, rot: -2, bg: RED, fg: "#ffffff", size: 90 },
] as Item[]).filter((i) => i.f1 > i.f0)
  // every label fits the 1080 px frame with a margin, at its largest pop-in size
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.size }));
/** caption words that a label says at the same moment are left out of the captions */
export const CAPTION_MUTE: [number, number][] = [];
