// The graves of Sacagawea (Short #27): every shot's camera, cast and props, frame by frame (house moving camera).
// Cuts come from the narration (timeline.ts). Non-graphic: nobody is shown sick or dying; nobody stands on a grave.
import { Expr } from "../bridge/toon";
import type { Gait } from "../hayes/horse";
import { V3, FPS, Rv, Wd, Rm, Nt, CHAPEL_Z, TABLE, MAP, DESK, DESK_Y, GRAVE, STONE_Z, STONE, FORT, FHOUSE, FHOUSE_H, SHORE_Z } from "./place";
import { onPage, PG } from "./pages";
import { SEG_TIMES, TOTAL, VOICE_END, wordAt, words } from "./timeline";
import { SHAKE, kickWave } from "../shared/shake";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
const A = (seg: number) => (seg === 0 ? 0 : Math.round(SEG_TIMES[seg][0] * FPS) - 2);
const W = (seg: number, w: string) => wordAt(seg, w);
const norm = (s: string) => s.toLowerCase().replace(/[^\w]/g, "");
/** onset of the n-th (1-based) match of w in a segment */
const Wn = (seg: number, w: string, n: number) => { const ws = words().filter((x) => x.seg === seg && norm(x.w) === norm(w)); const hit = ws[n - 1] ?? ws[ws.length - 1]; return hit ? Math.round(hit.s * FPS) : W(seg, w); };
const CUTS: [string, number][] = [
  ["hook", 0], ["stone84", W(0, "it") - 2],
  ["clerk", A(1)], ["map1", W(1, "72") - 2],
  ["couple", A(2)], ["fort", W(2, "went") - 2], ["river", W(2, "fur") - 2],
  ["write", A(3)], ["journal", W(3, "wrote") - 2], ["window", W(3, "had") - 2], ["best", W(3, "he") - 2],
  ["clark", A(4)], ["dead", W(4, "one") - 2],
  ["noname", A(5)], ["wives", W(5, "and") - 2],
  ["windriver", A(6)], ["porivo", W(6, "very") - 2], ["tale", W(6, "who") - 2],
  ["burial", A(7)], ["book", W(7, "wrote") - 2],
  ["said", A(8)], ["raised", W(8, "and") - 2],
  ["twist", A(9)], ["elder", W(9, "hidatsa") - 2], ["council", W(9, "say") - 2],
  ["map3", A(10)],
  ["three", A(11)], ["which", W(11, "so") - 2], ["end", VOICE_END - 10],   // 10 frames early: the subscribe card comes up about here, and it never plays over the grave
];
export const SHOTS: ShotDef[] = CUTS.map(([g, a], i) => ({ id: i + 1, g, a, b: i === CUTS.length - 1 ? TOTAL : CUTS[i + 1][1], k: "3d" as const }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type Ride = { pose: number; mirror: boolean; tilt?: number };
export type Person3 = { who: string; p: V3; expr: Expr; look?: number; headTilt?: number; facing?: -1 | 0 | 1; wave?: number; low?: boolean; extra?: boolean;
  march?: number; hw?: V3[]; s?: number; tilt?: number; mode?: "stand" | "sit";
  /** the way this person faces (yaw, 0 = +z): seen from behind, the card draws their back, and the framing check fails if the shot is about them */
  heading?: number;
  /** in the air: no contact shadow */
  air?: boolean;
  /** walking in profile: step phase 0..1; mirror = moving toward -x; carry = a point both hands hold out to */
  side?: { phase: number; mirror: boolean; stride?: number; carry?: V3 }; ride?: Ride };
/** a horse at p (its hooves on the ground), heading yaw (0: toward +x); gait and stride phase; an optional rider */
export type HorseSt = { k: number; p: V3; yaw: number; gait: Gait; phase: number; head?: number; rider?: { who: string; expr: Expr; pose?: number } };
/** musket: g = the butt at the shoulder, b = the muzzle; knife and pick: g = the hand, b = the way the blade points */
export type Tool = { kind: "musket" | "knife" | "pick"; g: V3; b: V3 };
/** a cane: g = the knob (in the hand), b = the tip */
export type Cane = { g: V3; b: V3 };
export type Puff = { p: V3; s: number; c: [number, number, number]; a: number; add?: boolean };
export type CardKind = "paper" | "spark" | "flake" | "nugget" | "note" | "coin" | "coal" | "dot" | "comma" | "qmark" | "sack";
export type Card = { kind: CardKind; p: V3; spin: number; s: number; flat?: boolean };
export type St3 = {
  light: "valley" | "today" | "mission" | "cabin" | "capitol" | "office" | "fort" | "fortnight"; cam: Cam; dof?: number; focus?: V3; closeup?: boolean;
  people?: Person3[]; horses?: HorseSt[]; subjects?: [string, V3, number][];
  tools?: Tool[]; canes?: Cane[]; cards?: Card[]; puffs?: Puff[];
  posign?: boolean; plate?: boolean;
  /** the wall board's page */
  page?: "journal" | "list" | "list0" | "burial" | "map2" | "map3";
  /** the grave at the mission: the fresh mound with a wooden cross (1884, the default) or the granite headstone (today) */
  grave?: "mound" | "stone";
  /** the lamp lamp-lit shadows fall from */
  key?: V3;
};

// ---------------- helpers (the house kit) ----------------
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const LAKE0 = -0.5;
const expo = (u: number) => { const x = clamp01(u); return x >= 1 ? 1 : 1 - Math.pow(2, -9 * x); };
const rad = (d: number) => (d * Math.PI) / 180;
const L3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
type Shot = Partial<Cam> & { pos: V3; look: V3 };
const full = (c: Shot): Cam => ({ fov: 42, roll: 0, ...c });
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
  const fov = rest.fov ?? 42;
  return move({ pos: far, look, ...rest, fov: fov * 1.25 }, { pos, look, ...rest, fov }, f, f0, f0 + n, expo, 0.0015);
};
const kick = (c: Cam, f: number, f0: number, k = 1): Cam => {
  if (f < f0 || f >= f0 + 7) return c;
  const e = f - f0, s = kickWave(e, k), d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]);
  const a = 0.012 * Math.max(1.2, Math.min(40, d));
  return { ...c, pos: [c.pos[0], c.pos[1] + a * s, c.pos[2] + 0.6 * a * s], roll: c.roll + 0.014 * s };
};
const t = (f: number) => f / FPS;
const P = (who: string, p: V3, expr: Expr, look = 0, extra: Partial<Person3> = {}): Person3 => ({ who, p, expr, look, ...extra });
/** someone walking in profile along x from x0 (absolute) at v m/s */
const walker = (who: string, x0: number, y: number, z: number, v: number, tt: number, expr: Expr = "neutral", extra: Partial<Person3> = {}): Person3 => {
  const d = Math.abs(v) * tt, p: V3 = [x0 + v * tt, y, z];
  return { who, p, expr, side: { phase: ((d / 1.6) % 1 + 1) % 1, mirror: v < 0, stride: Math.min(1.25, Math.abs(v) / 1.6) }, ...extra };
};
const add = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z];
const mv = (s: ShotDef, f: number, a: Shot, b: Shot) => move(a, b, f, s.a, s.b, smooth, 0);
const head = (p: V3, y = 1.55): V3 => add(p, 0, y, 0);
const STRIDE: Record<Gait, number> = { gallop: 6.8, canter: 3.6, trot: 2.9, walk: 1.7, stand: 1 };
/** a horse heading along x (v > 0: toward +x, screen left); its stride phase follows the distance it covers */
const horse = (k: number, x: number, y: number, z: number, v: number, gait: Gait, who: string | null, expr: Expr = "neutral", extra: Partial<HorseSt> = {}): HorseSt =>
  ({ k, p: [x, y, z], yaw: v >= 0 ? 0 : Math.PI, gait, phase: Math.abs(x) / STRIDE[gait] + k * 0.31, rider: who ? { who, expr, pose: 0 } : undefined, ...extra });

// ---------------- the places the shots use ----------------
const Ms = Wd;
/** the grave at the mission cemetery, the headstone's face, the line on it that says 1884 */
const GR: V3 = Ms(GRAVE[0], 0, GRAVE[2]), FACE: V3 = Ms(GRAVE[0], STONE.y, STONE_Z - 0.16), L84: V3 = Ms(GRAVE[0], STONE.y + (0.5 - 268 / 1000) * STONE.h, STONE_Z - 0.16), NAME: V3 = Ms(GRAVE[0], STONE.y + (0.5 - 130 / 1000) * STONE.h, STONE_Z - 0.16);
const HOOK_POS: V3 = Ms(GRAVE[0] + 0.55, 1.15, STONE_Z - 5.3), HOOK_LOOK: V3 = Ms(GRAVE[0], 0.92, STONE_Z), HOOK = { fov: 50, roll: 0.03 };
// frame 0 is the same framing as the frames after it (a slow creep, no snap), and it is also the last frame (the loop)
const hookCam = (f: number) => move({ pos: HOOK_POS, look: HOOK_LOOK, ...HOOK }, { pos: L3(HOOK_POS, HOOK_LOOK, 0.05), look: HOOK_LOOK, ...HOOK }, f, 0, 14, smooth, 0);
/** the wall board and a point on its page; the camera that holds the middle of the board above the captions */
const BOARD: V3 = Rm(MAP.x, MAP.y, 3.86);
const at = ([px, py]: [number, number]): V3 => { const [dx, dy] = onPage(px, py); return Rm(MAP.x + dx, MAP.y + dy, 3.85); };
const pageCam = (s: ShotDef, f: number, to: V3, k = 1): Cam => snap(Rm(MAP.x + 0.05 * k, 1.92, 0.45), [BOARD[0] + 0 * to[0], 2.03, 3.86], f, s.a, { fov: 46, roll: 0.035 * k }, 1.5, 6);
const WIN_K: V3 = Rm(4.2, 2.4, -1.4), LAMP_K: V3 = Rm(1.6, 2.4, 0.2);
/** the log room's table: the writer in front of it, his hand on the page */
const TBL: V3 = Rm(TABLE[0], 0.79, TABLE[2]), WR: V3 = Rm(TABLE[0] - 0.25, 0, TABLE[2] - 0.8), WR2: V3 = Rm(TABLE[0] + 0.75, 0, TABLE[2] - 0.45), HAND: V3 = add(TBL, -0.2, 0.04, -0.3);
/** the study's standing desk */
const DSK: V3 = Rm(DESK[0], DESK_Y, DESK[2]), CLK: V3 = Rm(DESK[0] + 0.05, 0, DESK[2] + 0.62);
/** Fort Manuel: before the gate, the trade house window */
const GATE = (x: number, z = 2.6): V3 => Nt(FORT.x + x, 0, z);
const WINDOW: V3 = Nt(FHOUSE[0] + 1.75, FHOUSE_H * 0.55, FHOUSE[2] - 0.02);
const smoke = (f: number, n = 6): Puff[] => Array.from({ length: n }, (_, i) => { const u = (((f * 0.01 + i / n) % 1) + 1) % 1; return { p: Nt(FHOUSE[0] + 2.55 - 1.6 * u, FHOUSE_H + 2.7 + 5 * u, FHOUSE[2] + 3.9), s: 0.7 + 2.2 * u, c: [0.72, 0.72, 0.76] as [number, number, number], a: 0.5 * (1 - u) }; });
/** the mission: Porivo and the people round her, in front of the chapel */
const PV: V3 = Ms(0.3, 0, CHAPEL_Z - 2.6), E1: V3 = Ms(1.3, 0, CHAPEL_Z - 2.0), E2: V3 = Ms(-0.7, 0, CHAPEL_Z - 1.9), KID: V3 = Ms(-0.42, 0, CHAPEL_Z - 3.1);
/** beside the grave (never on it): the priest at its left, the others at its right */
const RB: V3 = Ms(GRAVE[0] - 1.15, 0, GRAVE[2] + 0.5), G1: V3 = Ms(GRAVE[0] + 1.15, 0, GRAVE[2] + 0.6), G2: V3 = Ms(GRAVE[0] + 0.95, 0, GRAVE[2] + 2.4);
const stoneState = (): Partial<St3> => ({ light: "mission", grave: "stone", subjects: [["the headstone", FACE, 0.3]] });

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // Sacagawea has a headstone in Wyoming.: the granite headstone, close and low, the cemetery behind it (frame 0)
  hook: (s, f) => ({ ...stoneState(), dof: 0.5, focus: FACE, cam: hookCam(f) }) as St3,
  // It says she died in 1884.: snap onto the line that says so
  stone84: (s, f) => ({ ...stoneState(), dof: 0.8, focus: L84, cam: kick(snap(add(L84, 0.2, 0.05, -4.0), add(L84, 0, -0.35, 0), f, s.a, { fov: 40, roll: -0.04 }, 1.6, 6), f, W(0, "1884"), 0.9), subjects: [["the date on the stone", L84, 0.1]] }) as St3,
  // But a clerk wrote down her death...: a log room by lantern light, the clerk bent over his journal
  clerk: (s, f) => ({ light: "cabin", dof: 1, focus: head(WR), key: LAMP_K, people: [P("luttig", WR, "neutral", 0, { hw: [HAND], headTilt: 0.16 })], cards: [{ kind: "paper", p: add(TBL, -0.12, 0.012, -0.12), spin: 0.2, s: 1.4, flat: true }],
    cam: mv(s, f, { pos: Rm(TABLE[0] + 0.3, 2.3, TABLE[2] - 3.7), look: add(TBL, 0.0, 0.6, -0.3), fov: 54, roll: 0.05 }, { pos: Rm(TABLE[0] + 0.2, 2.2, TABLE[2] - 3.3), look: add(TBL, 0.0, 0.6, -0.3), fov: 54, roll: -0.03 }),
    subjects: [["the clerk", head(WR), 0.2], ["his journal", add(TBL, -0.12, 0.02, -0.12), 0.08]] }),
  // ...72 years earlier, more than 400 miles away.: the map: the two places and the line between them
  map1: (s, f) => ({ light: "capitol", dof: 0.3, focus: BOARD, key: WIN_K, page: "map2", cam: kick(pageCam(s, f, at(PG.manuel)), f, W(1, "400"), 0.7), subjects: [["Fort Manuel on the map", at(PG.manuel), 0.06], ["the grave on the map", at(PG.washakie), 0.06]] }),
  // You see, after Lewis and Clark, she and her husband, Toussaint Charbonneau...: the two of them before the fort's gate
  couple: (s, f) => { const a = GATE(0.75), b = GATE(-0.85, 2.9);
    return { light: "fort", dof: 0.5, focus: head(a), people: [P("sacagawea", a, "smile_closed", -1), P("charbonneau", b, "smile_closed", 1)], puffs: smoke(f),
      cam: mv(s, f, { pos: GATE(0.3, -3.4).map((v, i) => v + (i === 1 ? 1.5 : 0)) as V3, look: add(GATE(0, 2.7), 0, 1.3, 0), fov: 50, roll: 0.05 }, { pos: GATE(0.1, -2.9).map((v, i) => v + (i === 1 ? 1.5 : 0)) as V3, look: add(GATE(0, 2.7), 0, 1.3, 0), fov: 50, roll: -0.03 }),
      subjects: [["Sacagawea", head(a), 0.2], ["Charbonneau", head(b), 0.2]] }; },
  // ...went to work at Fort Manuel...: the stockade on its bluff, smoke from the trade house, snow falling
  fort: (s, f) => ({ light: "fort", dof: 0, focus: Nt(FORT.x, 2, FORT.z0), puffs: smoke(f, 8),
    cam: kick(orbit(s, f, Nt(FORT.x, 1.0, FORT.z0 + 5), [-7, 5], [41, 37], [8.5, 7.2], 50), f, W(2, "fort"), 0.7),
    subjects: [["Fort Manuel", Nt(FORT.x, 3.5, FORT.z0 - 0.4), 0.6]] }),
  // ...a fur trading post on the Missouri River.: up and over: the frozen river beyond the back wall
  river: (s, f) => ({ light: "fort", dof: 0, focus: Nt(FORT.x, 0, SHORE_Z + 30), puffs: smoke(f, 8),
    cam: mv(s, f, { pos: Nt(FORT.x + 7, 15, -16), look: Nt(FORT.x - 1, 0, SHORE_Z + 14), fov: 54, roll: -0.05 }, { pos: Nt(FORT.x + 5, 19, -11), look: Nt(FORT.x - 1, 0, SHORE_Z + 24), fov: 54, roll: 0.03 }),
    subjects: [["the frozen Missouri", Nt(FORT.x, LAKE0, SHORE_Z + 26), 5]] }),
  // On December 20th, 1812, the fort's clerk...: the clerk writing, closer
  write: (s, f) => ({ light: "cabin", dof: 1, closeup: true, focus: head(WR), key: LAMP_K, people: [P("luttig", WR, "neutral", 0, { hw: [HAND], headTilt: 0.14 })], cards: [{ kind: "paper", p: add(TBL, -0.12, 0.012, -0.12), spin: 0.2, s: 1.4, flat: true }],
    cam: kick(mv(s, f, { pos: add(WR, 0.5, 1.55, -2.5), look: head(WR, 1.25), fov: 46, roll: -0.05 }, { pos: add(WR, 0.4, 1.5, -2.2), look: head(WR, 1.25), fov: 46, roll: 0.04 }), f, W(3, "1812"), 0.6),
    subjects: [["the clerk", head(WR), 0.2]] }),
  // ...wrote that Charbonneau's wife, a Shoshone woman of about 25...: the entry itself
  journal: (s, f) => ({ light: "capitol", dof: 0.3, focus: at(PG.wife), key: WIN_K, page: "journal", cam: pageCam(s, f, at(PG.wife), -1), subjects: [["the entry", at(PG.wife), 0.08]] }),
  // ...had died of a fever.: that evening: the trade house inside the stockade, one window lit, snow coming down. Nobody is shown
  window: (s, f) => ({ light: "fortnight", dof: 0.3, focus: WINDOW, puffs: smoke(f, 5),
    cam: mv(s, f, { pos: add(WINDOW, 1.6, 0.6, -9.5), look: add(WINDOW, 0.6, 0.9, 0), fov: 50, roll: 0.05 }, { pos: add(WINDOW, 1.2, 0.4, -8.0), look: add(WINDOW, 0.5, 0.8, 0), fov: 50, roll: -0.03 }),
    subjects: [["the lit window", WINDOW, 0.3]] }),
  // He called her the best woman in the fort.: the clerk looks up from the page
  best: (s, f) => ({ light: "cabin", dof: 1, closeup: true, focus: head(WR), key: LAMP_K, people: [P("luttig", WR, "stern", 0, { headTilt: -0.06 })],
    cam: kick(snap(add(WR, -0.25, 1.3, -2.0), head(WR, 1.22), f, s.a, { fov: 44, roll: 0.05 }, 1.5, 6), f, W(3, "best"), 0.6),
    subjects: [["the clerk", head(WR), 0.2]] }),
  // Years later, William Clark listed her in his own notebook...: Clark at his standing desk, pen down on the page
  clark: (s, f) => ({ light: "office", dof: 0.8, focus: head(CLK), key: WIN_K, page: "list", people: [P("clark", CLK, "stern", 0, { hw: [add(DSK, -0.2, 0.08, 0.0)], headTilt: 0.1 })],
    cam: kick(mv(s, f, { pos: Rm(DESK[0] + 0.7, 1.7, DESK[2] - 3.3), look: add(CLK, 0, 1.12, 0), fov: 48, roll: -0.05 }, { pos: Rm(DESK[0] + 0.5, 1.65, DESK[2] - 2.9), look: add(CLK, 0, 1.12, 0), fov: 48, roll: 0.04 }), f, W(4, "clark"), 0.6),
    subjects: [["Clark", head(CLK), 0.2]] }),
  // ...with one word. Dead.: his list: her name, and the word beside it ringed
  dead: (s, f) => ({ light: "capitol", dof: 0.3, focus: at(PG.dead), key: WIN_K, page: "list", cam: kick(pageCam(s, f, at(PG.dead)), f, W(4, "dead"), 1.0), subjects: [["her line on the list", at(PG.dead), 0.08]] }),
  // But the clerk never wrote her name.: the entry again: "the Wife of Charbonneau", and nothing more
  noname: (s, f) => ({ light: "capitol", dof: 0.3, focus: at(PG.wife), key: WIN_K, page: "journal", cam: kick(pageCam(s, f, at(PG.wife)), f, W(5, "name"), 0.8), subjects: [["the wife of Charbonneau", at(PG.wife), 0.08]] }),
  // And Charbonneau had two Shoshone wives.: Charbonneau before the gate with both of them
  wives: (s, f) => { const c = GATE(0, 2.5), a = GATE(1.15, 2.9), b = GATE(-1.15, 2.9);
    return { light: "fort", dof: 0.5, focus: head(c), people: [P("charbonneau", c, "nervous", 0), P("sacagawea", a, "neutral", -1), P("otter", b, "neutral", 1)], puffs: smoke(f),
      cam: kick(mv(s, f, { pos: add(c, 0.4, 1.5, -6.6), look: add(c, 0, 1.3, 0.2), fov: 50, roll: -0.05 }, { pos: add(c, 0.2, 1.5, -6.0), look: add(c, 0, 1.3, 0.2), fov: 50, roll: 0.04 }), f, W(5, "two"), 0.8),
      subjects: [["Charbonneau", head(c), 0.2], ["one wife", head(a), 0.2], ["the other wife", head(b), 0.2]] }; },
  // On the Wind River Reservation in Wyoming...: the mission on the sagebrush, the chapel and its cross, the mountains
  windriver: (s, f) => ({ light: "mission", dof: 0, focus: Ms(0, 3, CHAPEL_Z), people: [P("sh1", E1, "smile_closed", -1, { extra: true }), P("sh3", E2, "neutral", 1, { extra: true })],
    cam: mv(s, f, { pos: Ms(1.5, 4.6, CHAPEL_Z - 19), look: Ms(0, 3.4, CHAPEL_Z), fov: 54, roll: 0.05 }, { pos: Ms(1.0, 3.6, CHAPEL_Z - 16), look: Ms(0, 3.6, CHAPEL_Z), fov: 54, roll: -0.03 }),
    subjects: [["the mission", Ms(0, 4, CHAPEL_Z - 0.4), 1]] }),
  // ...the Eastern Shoshone remembered a very old woman called Porivo...: Porivo among them, before the chapel
  porivo: (s, f) => ({ light: "mission", dof: 0.6, focus: head(PV), people: [P("porivo", PV, "smile_closed", 0), P("sh1", E1, "smile", -1), P("sh3", E2, "smile_closed", 1)],
    cam: kick(mv(s, f, { pos: add(PV, 0.1, 1.45, -6.2), look: add(PV, 0.0, 1.3, 0.3), fov: 50, roll: -0.04 }, { pos: add(PV, 0.05, 1.45, -5.7), look: add(PV, 0.0, 1.3, 0.3), fov: 50, roll: 0.03 }), f, W(6, "porivo"), 0.6),
    subjects: [["Porivo", head(PV), 0.2], ["an elder", head(E1), 0.2]] }),
  // ...who told of a long journey with white men to the great water.: she tells it, a child listening
  tale: (s, f) => ({ light: "mission", dof: 1, focus: head(PV), people: [P("porivo", PV, "smile", 1, { wave: 0.5 + 0.5 * Math.sin(t(f) * 5), headTilt: 0.06 }), P("shkid", KID, "grin", -1)],
    cam: mv(s, f, { pos: add(PV, -0.4, 1.3, -4.6), look: add(PV, -0.3, 1.05, 0), fov: 48, roll: 0.05 }, { pos: add(PV, -0.35, 1.3, -4.2), look: add(PV, -0.3, 1.05, 0), fov: 48, roll: -0.04 }),
    subjects: [["Porivo", head(PV), 0.2], ["the child", head(KID, 1.1), 0.2]] }),
  // She died in 1884.: the cemetery: a fresh mound and a wooden cross, the priest and two elders beside it
  burial: (s, f) => ({ light: "mission", grave: "mound", dof: 0.4, focus: add(GR, 0, 0.6, 0.8), people: [P("roberts", RB, "neutral", 1, { headTilt: 0.14 }), P("sh1", G1, "neutral", -1, { headTilt: 0.12 }), P("sh2", G2, "neutral", -1, { headTilt: 0.1 })],
    cam: mv(s, f, { pos: add(GR, 0.2, 1.9, -6.2), look: add(GR, 0.0, 0.85, 1.0), fov: 54, roll: 0.04 }, { pos: add(GR, 0.1, 1.7, -5.7), look: add(GR, 0.0, 0.85, 1.0), fov: 54, roll: -0.03 }),
    subjects: [["the grave", add(GR, 0, 0.9, STONE_Z - GRAVE[2]), 0.4], ["the priest", head(RB), 0.2]] }),
  // The priest who buried her wrote: Bazil's mother. Age, 100.: the burial book
  book: (s, f) => ({ light: "capitol", dof: 0.3, focus: at(PG.bazil), key: WIN_K, page: "burial", cam: kick(pageCam(s, f, at(PG.bazil), -1), f, W(7, "100"), 0.7), subjects: [["the entry in the burial book", at(PG.bazil), 0.08]] }),
  // 23 years later, he said that grave was hers...: 1907: Roberts, older, shows the professor the grave
  said: (s, f) => ({ light: "mission", grave: "mound", dof: 0.5, focus: add(GR, 0, 1.0, 0.8), people: [P("roberts", RB, "smile_closed", 1, { wave: 0.3 }), P("hebard", G1, "smile", -1)],
    cam: kick(mv(s, f, { pos: add(GR, -0.1, 1.6, -6.0), look: add(GR, 0, 0.95, 0.8), fov: 54, roll: -0.05 }, { pos: add(GR, -0.05, 1.6, -5.6), look: add(GR, 0, 0.95, 0.8), fov: 54, roll: 0.04 }), f, W(8, "hers"), 0.6),
    subjects: [["the priest", head(RB), 0.2], ["the professor", head(G1), 0.2], ["the grave", add(GR, 0, 0.9, STONE_Z - GRAVE[2]), 0.4]] }),
  // ...and a headstone went up.: the granite stone, from low down
  raised: (s, f) => ({ ...stoneState(), dof: 0.5, focus: FACE, cam: kick(snap(add(FACE, -0.9, -0.75, -4.4), add(FACE, 0, -0.35, 0), f, s.a, { fov: 54, roll: -0.05 }, 1.5, 6), f, W(8, "headstone"), 0.9) }) as St3,
  // But here's the twist.: the map again
  twist: (s, f) => ({ light: "capitol", dof: 0.3, focus: BOARD, key: WIN_K, page: "map2", cam: pageCam(s, f, at(PG.washakie), -1), subjects: [["the two places", at(PG.manuel), 0.06]] }),
  // The Hidatsa, the people she lived among...: Fort Berthold, 1923: Bulls Eye, an elder who said she was his grandmother
  elder: (s, f) => ({ light: "cabin", dof: 1, closeup: true, focus: head(WR2), key: LAMP_K, people: [P("bullseye", WR2, "stern", 0, { headTilt: 0.05 })],
    cam: kick(snap(add(WR2, 0.2, 1.45, -2.3), head(WR2, 1.5), f, s.a, { fov: 44, roll: -0.05 }, 1.5, 6), f, W(9, "hidatsa"), 0.6),
    subjects: [["the elder", head(WR2), 0.2]] }),
  // ...say both stories are wrong.: he tells it; the Army officer writes it down
  council: (s, f) => ({ light: "cabin", dof: 0.8, focus: L3(head(WR), head(WR2), 0.5), key: LAMP_K, people: [P("welch", WR, "neutral", 1, { hw: [HAND], headTilt: 0.12 }), P("bullseye", WR2, "stern", -1, { wave: 0.4 })], cards: [{ kind: "paper", p: add(TBL, -0.12, 0.012, -0.12), spin: 0.2, s: 1.4, flat: true }],
    cam: kick(mv(s, f, { pos: Rm(TABLE[0] + 0.35, 2.2, TABLE[2] - 3.9), look: add(TBL, 0.2, 0.62, -0.3), fov: 56, roll: 0.05 }, { pos: Rm(TABLE[0] + 0.3, 2.2, TABLE[2] - 3.5), look: add(TBL, 0.2, 0.62, -0.3), fov: 56, roll: -0.03 }), f, W(9, "wrong"), 0.8),
    subjects: [["the elder", head(WR2), 0.2], ["the officer", head(WR), 0.2]] }),
  // Their elders say she lived until 1869, and died in Montana.: the map with its third place
  map3: (s, f) => ({ light: "capitol", dof: 0.3, focus: at(PG.wolf), key: WIN_K, page: "map3", cam: kick(pageCam(s, f, at(PG.wolf)), f, W(10, "1869"), 0.9), subjects: [["Montana on the map", at(PG.wolf), 0.06]] }),
  // Three peoples. Three endings. One woman.: the headstone today, a visitor beside it, the camera coming round
  three: (s, f) => ({ ...stoneState(), dof: 0.4, focus: FACE, people: [P("visitor2", add(GR, 1.75, 0, 0.9), "neutral", -1, { headTilt: 0.1 })],
    cam: orbit(s, f, add(FACE, 0.5, -0.3, 0), [16, -6], [7.2, 6.2], [0.9, 0.6], 52), subjects: [["the headstone", FACE, 0.3], ["a visitor", head(add(GR, 1.75, 0, 0.9)), 0.2]] }) as St3,
  // So... which one do you believe?: her name on the stone
  which: (s, f) => ({ ...stoneState(), dof: 0.8, focus: NAME, cam: kick(snap(add(NAME, -0.2, -0.1, -4.0), add(NAME, 0, -0.75, 0), f, s.a, { fov: 40, roll: 0.04 }, 1.5, 6), f, W(11, "believe"), 0.6), subjects: [["her name on the stone", NAME, 0.1]] }) as St3,
  // the end: the subscribe card plays over the mission in the sagebrush (never over the grave); the last frames are frame 0 again
  end: (s, f) => (f >= s.b - 3 ? ({ ...stoneState(), dof: 0.5, focus: FACE, cam: hookCam(0) }) as St3
    : { light: "mission", dof: 0, focus: Ms(0, 3, CHAPEL_Z), cam: mv(s, f, { pos: Ms(-1.2, 3.2, CHAPEL_Z - 17), look: Ms(0, 2.2, CHAPEL_Z), fov: 54, roll: 0.02 }, { pos: Ms(-0.8, 3.0, CHAPEL_Z - 15.5), look: Ms(0, 2.2, CHAPEL_Z), fov: 54, roll: 0.0 }), subjects: [["the mission", Ms(0, 4, CHAPEL_Z - 0.4), 1]] }),
};
/** the house kit, for the long-form */
export { clamp01, smooth, expo, L3, move, orb, orbit, snap, kick, t as secs, P, walker, horse, add, head, hookCam, stoneState, pageCam, at, BOARD, GR, FACE, L84, NAME, RB, G1, G2, PV, E1, E2, KID, WR, WR2, TBL, HAND, DSK, CLK, GATE, WINDOW, smoke, Ms, WIN_K, LAMP_K };

/** every shot is hand-held: a slow sway on top of its move (not the loop frames) */
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, loop = s.g === "hook" ? clamp01(f / 20) : s.g === "end" ? (f >= s.b - 3 ? 0 : 1) : 1, sw = SHAKE.sway * 0.0032 * Math.min(d, 60) * loop;
  return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
/** a sideways blur on the cuts that whip */
const WHIP = new Set(["clerk", "couple", "write", "clark", "noname", "windriver", "burial", "said", "twist", "three"]);
export const whipAt = (s: ShotDef, f: number) => (WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0);

// ---------------- name tags and stamps (Shorts: nothing important above y = 19 %) ----------------
export type Item = { key: string; kind: "stamp" | "pill" | "call"; text: string; sub?: string; f0: number; f1: number; y: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const S0 = (g: string) => SHOTS.find((x) => x.g === g)!.a;
export const ITEMS = (): Item[] => ([
  { key: "72", kind: "stamp", text: "72 YEARS EARLIER", f0: W(1, "72"), f1: B("map1"), y: 23, rot: -3, bg: "#e0332e", fg: "#ffffff", size: 96 },
  { key: "couple", kind: "pill", text: "SACAGAWEA", sub: "and Toussaint Charbonneau", f0: W(2, "she"), f1: B("couple"), y: 22, size: 84 },
  { key: "fort", kind: "pill", text: "FORT MANUEL", sub: "on the Missouri, 1812", f0: W(2, "fort"), f1: B("river"), y: 22, size: 84 },
  { key: "date", kind: "pill", text: "DECEMBER 20, 1812", sub: "the fort's journal", f0: W(3, "december"), f1: B("journal"), y: 22, size: 70 },
  { key: "clark", kind: "pill", text: "WILLIAM CLARK", sub: "years later", f0: W(4, "william"), f1: B("clark"), y: 22, size: 84 },
  { key: "dead", kind: "stamp", text: "ONE WORD", f0: W(4, "one"), f1: B("dead"), y: 23, rot: 3, bg: "#2f2a3a", fg: "#ffffff", size: 110 },
  { key: "noname", kind: "stamp", text: "NO NAME", f0: W(5, "never"), f1: B("noname"), y: 23, rot: -4, bg: "#e0332e", fg: "#ffffff", size: 130 },
  { key: "two", kind: "call", text: "TWO WIVES", f0: W(5, "two"), f1: B("wives"), y: 24, fg: "#ffd166", size: 120 },
  { key: "wr", kind: "pill", text: "WIND RIVER RESERVATION", sub: "Wyoming", f0: W(6, "wind"), f1: B("windriver"), y: 22, size: 58 },
  { key: "porivo", kind: "pill", text: "PORIVO", sub: "\"Chief Woman\"", f0: W(6, "porivo"), f1: B("tale"), y: 22, size: 90 },
  { key: "1884", kind: "stamp", text: "APRIL 9, 1884", f0: W(7, "1884"), f1: B("burial"), y: 23, rot: 3, bg: "#2f2a3a", fg: "#ffffff", size: 104 },
  { key: "rob", kind: "pill", text: "REV. JOHN ROBERTS", sub: "23 years later", f0: S0("said") + 2, f1: B("said"), y: 22, size: 70 },
  { key: "hid", kind: "pill", text: "BULLS EYE", sub: "a Hidatsa elder, 1923", f0: W(9, "hidatsa"), f1: B("elder"), y: 22, size: 84 },
  { key: "wrong", kind: "stamp", text: "BOTH WRONG?", f0: W(9, "both"), f1: B("council"), y: 23, rot: -4, bg: "#e0332e", fg: "#ffffff", size: 116 },
  { key: "1869", kind: "stamp", text: "1869 · MONTANA", f0: W(10, "1869"), f1: B("map3"), y: 23, rot: 3, bg: "#2f8a4a", fg: "#ffffff", size: 100 },
  { key: "q", kind: "call", text: "1812? 1869? 1884?", f0: W(11, "so"), f1: B("which"), y: 50, fg: "#ffd166", size: 96 },
] as Item[]).filter((i) => i.f1 > i.f0);
void Rv; void BOARD; void DSK;
