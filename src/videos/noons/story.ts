// The Day of Two Noons: every shot's camera, cast and props, frame by frame (house moving camera: nothing is still).
// Cuts come from the narration (timeline.ts), so re-timing the voice re-times the shots. Sets are in place.ts; inside
// each, cameras sit on the -z side looking toward +z (world +x is screen LEFT).
import { Expr } from "../bridge/toon";
import { V3, FPS, Tn, Rm, townY, DEP, PLAT, TRAIN_X, CLOCKS, FRONT, DESK, TABLE, MAP, ROOM } from "./place";
import type { NnPage } from "./dpaint";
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
  ["hook", 0], ["cities", Wn(0, "in", 2) - 2], ["nolaw", W(0, "and") - 2],
  ["sun", A(1)], ["clocks3", W(1, "set") - 2],
  ["two", A(2)],
  ["juggle", A(3)],
  ["congress", A(4)],
  ["allen", A(5)], ["zones", W(5, "5") - 2],
  ["october", A(6)], ["hotel", W(6, "the") - 2],
  ["telegraph", A(7)],
  ["ny", A(8)], ["ny2", W(8, "3") - 2], ["chi", Wn(8, "in", 2) - 2],
  ["passed", A(9)], ["again", W(9, "then") - 2],
  ["paper", A(10)], ["marry", W(10, "marry") - 2],
  ["twist", A(11)],
  ["ag", A(12)],
  ["late", A(13)], ["act", W(13, "until") - 2],
  ["years", A(14)], ["madeup", W(14, "that") - 2],
  ["today", A(15)], ["end", TOTAL - 104],
];
export const SHOTS: ShotDef[] = CUTS.map(([g, a], i) => ({ id: i + 1, g, a, b: i === CUTS.length - 1 ? TOTAL : CUTS[i + 1][1], k: "3d" as const }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type Ride = { pose: number; mirror: boolean; tilt?: number };
export type Person3 = { who: string; p: V3; expr: Expr; look?: number; headTilt?: number; facing?: -1 | 0 | 1; wave?: number; low?: boolean; extra?: boolean;
  march?: number; hw?: V3[]; s?: number; tilt?: number; mode?: "stand" | "sit" | "kneel" | "kneel2";
  /** lean: the upper body tipped about the hips (degrees, + = toward canvas right); eyes: 1 = shut */
  lean?: number; eyes?: number;
  /** really sitting (on a chair, a bench, the ground): only then is mode "sit" right; the framing check fails a "sit" without it */
  seated?: boolean; air?: boolean;
  /** the way they face (a yaw: 0 = +z); set it for anyone a camera could get behind */
  heading?: number;
  /** walking in profile: step phase 0..1; mirror = moving toward -x; carry = a point both hands hold out to */
  side?: { phase: number; mirror: boolean; stride?: number; carry?: V3 }; ride?: Ride };
export type Puff = { p: V3; s: number; c: [number, number, number]; a: number; add?: boolean };
export type CardKind = "paper" | "form" | "news" | "watch" | "plan" | "phone";
export type Card = { kind: CardKind; p: V3; spin: number; s: number; flat?: boolean };
export type St3 = {
  light: "town" | "today" | "office" | "telegraph" | "hotel" | "washington" | "board";
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number;
  people?: Person3[]; subjects?: [string, V3, number][];
  cards?: Card[]; puffs?: Puff[];
  /** what each clock shows (hours; index = place.ts CLOCKS); a clock left out shows its usual time */
  clocks?: (number | undefined)[]; page?: NnPage;
  /** the room's wall clock is hung, at this x (room-local; only in the shots that are about it: at the edge of a close shot it would be cut by the frame) */
  wallClock?: number;
  /** the lamp lamp-lit shadows fall from */
  key?: V3;
};

// ---------------- helpers (the house kit) ----------------
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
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
/** a standing person's head */
const head = (p: V3, y = 1.5): V3 => add(p, 0, y, 0);
/** a ground point in the town (set-local x, z): the street, the board walk or the platform's deck */
const gT = (x: number, z: number): V3 => Tn(x, townY(x, z), z);

// ---------------- steam from the engine's stack ----------------
const WHITE: [number, number, number] = [0.92, 0.92, 0.94];
const steam = (tt: number): Puff[] => Array.from({ length: 5 }, (_, q) => { const u = (q + ((tt * 0.35) % 1)) / 5; return { p: Tn(TRAIN_X + 0.7 + u * u * 2.4, 4.75 + u * 4.2, 3.0), s: 0.8 + 2.6 * u, c: WHITE, a: 0.5 * (1 - u) }; });

// ---------------- where people stand ----------------
// the depot: the stationmaster beside the post clock (the clock is on screen left of him, above his head)
const SM: V3 = gT(DEP - 12.45, 8.9), PC: V3 = Tn(...CLOCKS[0].p), DUO: V3 = Tn(DEP - 11.83, 1.9, 8.75);
/** the hand a watch is held up in (screen right), and the watch in it */
const wHand = (p: V3): V3 => add(p, -0.42, 1.36, -0.2);
const watch = (p: V3, s = 2): Card => ({ kind: "watch", p: add(wHand(p), 0, 0.1, -0.03), spin: 0.05, s });
/** Chicago's own noon ran 9 minutes 32 seconds ahead of the new Central time */
const AHEAD = 9.53 / 60;
/** the hook's clock: noon; on "twice" the hands jump on past it and come back round to noon */
const noonTwice = (f: number, f0: number) => { const u = f - f0; return u < 0 ? 12 : u < 6 ? 12 + AHEAD * smooth(u / 6) : 12 + AHEAD * (1 - smooth((u - 9) / 12)); };
/** the opening two-shot: the clock top left, the stationmaster right of centre, both above the captions */
const HOOK_CAM: Cam = { pos: add(DUO, 0.15, -0.3, -6.3), look: DUO, fov: 46, roll: 0.03 };
function hookSt(f: number): St3 {
  const go = W(0, "twice"), c0 = HOOK_CAM;
  return { light: "town", dof: 0.3, focus: DUO, closeup: true, clocks: [noonTwice(f, go)], cards: [watch(SM)], people: [P("master", SM, f < go ? "set" : "nervous", 1, { hw: [wHand(SM)] })],
    cam: kick(move(c0, { ...c0, pos: L3(c0.pos, c0.look, 0.05) }, f, 0, 16, smooth, 0), f, go, 0.8), subjects: [["the clock", PC, 0.6], ["the stationmaster", head(SM), 0.25]] };
}
const duoCam = (s: ShotDef, f: number, a: [number, number]): Cam => orbit(s, f, DUO, a, [6.5, 6.2], [-0.3, -0.15], 46, [0.04, -0.03]);
// the street: the brick tower's clock over the roofs, seen from far down the street; the jeweler's window
const TW: V3 = Tn(...CLOCKS[2].p), JW: V3 = Tn(0, 1.8, FRONT - 0.25), JE: V3 = gT(-2.3, 11.2);
const towerCam = (s: ShotDef, f: number, side = 1): Cam => mv(s, f, { pos: Tn(-12.5 + 0.2 * side, 1.35, -22.4), look: Tn(-13, 2.67, 32), fov: 50, roll: 0.03 * side }, { pos: Tn(-12.5 - 0.1 * side, 1.35, -21.8), look: Tn(-13, 2.67, 32), fov: 50, roll: -0.02 * side });
const winCam = (s: ShotDef, f: number, side = 1): Cam => mv(s, f, { pos: Tn(-0.45 + 0.2 * side, 1.6, 1.4), look: Tn(-0.45, 0.6, FRONT), fov: 46, roll: 0.035 * side }, { pos: Tn(-0.45 - 0.1 * side, 1.6, 1.7), look: Tn(-0.45, 0.6, FRONT), fov: 46, roll: -0.03 * side });
// the room: whoever is behind the desk, whoever stands in front of it, the key light
const DSK: V3 = Rm(DESK[0], 0, DESK[2] + 0.95), FRT: V3 = Rm(DESK[0] - 0.85, 0, 1.75), VIS: V3 = Rm(DESK[0] - 1.3, 0, 1.75), KEY: V3 = Rm(-1.0, 2.4, 2.0);
const DESK_LOOK: V3 = Rm(DESK[0] - 0.65, 1.3, 2.3);
/** the wide of the desk: the one behind it on screen left, the visitor on screen right */
const deskCam = (s: ShotDef, f: number, flip = 1): Cam => mv(s, f, { pos: add(DESK_LOOK, 0.1 * flip, 0.35, -5.0), look: DESK_LOOK, fov: 48, roll: 0.04 * flip }, { pos: add(DESK_LOOK, -0.15 * flip, 0.3, -4.7), look: add(DESK_LOOK, 0, -0.02, 0), fov: 48, roll: -0.03 * flip });
/** one person behind the desk */
const behindCam = (s: ShotDef, f: number, side = 1): Cam => mv(s, f, { pos: add(DSK, -0.5 * side, 1.5, -4.4), look: add(DSK, 0, 1.25, 0), fov: 44, roll: 0.04 * side }, { pos: add(DSK, -0.2 * side, 1.45, -4.0), look: add(DSK, 0, 1.25, 0), fov: 44, roll: -0.02 * side });
/** the board, filling the width of the frame above the captions */
const BOARD: V3 = Rm(MAP.x, MAP.y, ROOM.z1 - 0.13);
const boardCam = (s: ShotDef, f: number): Cam => mv(s, f, { pos: add(BOARD, 0.25, -0.35, -6.6), look: add(BOARD, 0, -0.75, 0), fov: 50, roll: 0.03 }, { pos: add(BOARD, -0.1, -0.4, -6.0), look: add(BOARD, 0, -0.75, 0), fov: 50, roll: -0.02 });
/** a snap in on one standing person */
const close = (s: ShotDef, f: number, p: V3, side = 1, kickAt = -1): Cam => { const c = snap(add(p, 0.4 * side, 1.4, -3.2), add(p, 0, 1.22, 0), f, s.a, { fov: 44, roll: 0.05 * side }, 1.5, 6); return kickAt >= 0 ? kick(c, f, kickAt, 0.8) : c; };
// the hotel parlour: three railroad bosses behind the long table (staged in depth), Allen in front of its end with the plan
const T = TABLE, B1: V3 = Rm(T.x + 0.85, 0, T.z + 0.95), B2: V3 = Rm(T.x + 0.15, 0, T.z + 1.2), B3: V3 = Rm(T.x - 0.55, 0, T.z + 0.95), AL: V3 = Rm(T.x - 1.55, 0, 1.45);
const HT_LOOK: V3 = Rm(T.x - 0.68, 1.35, T.z + 0.4);
const hotelSt = (s: ShotDef, f: number, vote: boolean, side: number): St3 => { void vote; const hand = add(AL, 0.42, 1.36, -0.2), up = (p: V3): V3 => add(p, -0.3, 1.8 + 0.03 * Math.sin(t(f) * 8 + p[0]), 0);
  return { light: "hotel", dof: 0.25, focus: head(B2), key: KEY, cards: [{ kind: "plan", p: add(hand, 0, 0.22, -0.03), spin: -0.04, s: 1 }],
    people: [P("boss1", B1, "smile", -1, { hw: vote ? [up(B1)] : undefined }), P("boss2", B2, "smile", -1, { hw: vote ? [up(B2)] : undefined }), P("boss3", B3, vote ? "smile" : "set", -1, { hw: vote ? [up(B3)] : undefined }), P("allen", AL, "smile", 1, { hw: [hand] })],
    cam: mv(s, f, { pos: add(HT_LOOK, 0.25 * side, 0.3, -7.6), look: HT_LOOK, fov: 48, roll: 0.04 * side }, { pos: add(HT_LOOK, -0.1 * side, 0.25, -7.2), look: HT_LOOK, fov: 48, roll: -0.03 * side }),
    subjects: [["Allen", head(AL), 0.25], ["the bosses", head(B2), 0.25]] }; };
// the telegraph office: the operator stands at the end of the desk, his hand on the key; the regulator clock on the wall
const OP: V3 = Rm(DESK[0] - 1.32, 0, DESK[2] - 0.05), KNOB: V3 = Rm(DESK[0] - 0.84, 1.06, DESK[2] - 0.17), RC: V3 = Rm(...CLOCKS[6].p), RCT: V3 = Rm(0.75, CLOCKS[6].p[1], CLOCKS[6].p[2]);
// in front of the engine
const RM: V3 = gT(TRAIN_X - 0.75, 0.4);
// the platform's open west end, past the station house: sky behind (the end card)
const EN: V3 = gT(DEP - 17, 8.5);

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // Noon once struck twice in one day...: the stationmaster, his watch out, under the platform clock (frame 0 = frames 1..16: a creep)
  hook: (s, f) => hookSt(f),
  // ...in cities all across America.: the board: every city on its own sun time
  cities: (s, f) => ({ light: "board", dof: 0, focus: BOARD, page: "cities", key: KEY, cam: kick(boardCam(s, f), f, W(0, "america"), 0.7), subjects: [["the map", BOARD, 0.3]] }),
  // And no law made it happen.: Washington: a congressman behind an empty desk, both palms up
  nolaw: (s, f) => { const b = 0.03 * Math.sin(t(f - s.a) * 7);
    return { light: "washington", dof: 0.6, focus: head(DSK), key: KEY, people: [P("congressman", DSK, "smile", 0, { hw: [add(DSK, -0.5, 1.32 + b, -0.16), add(DSK, 0.5, 1.32 + b, -0.16)] })],
      cam: kick(behindCam(s, f, 1), f, W(0, "law"), 0.8), subjects: [["the congressman", head(DSK), 0.25]] }; },
  // You see, in the 1880s, every town...: down the street: a man checks his watch against the tower clock
  sun: (s, f) => { const m = gT(-13.2, -16);
    return { light: "town", dof: 0.15, focus: head(m), shadowR: 90, cards: [watch(m, 1.6)], people: [P("townsman", m, "smile", 0, { hw: [wHand(m)] })],
      cam: towerCam(s, f, 1), subjects: [["the tower clock", TW, 2], ["the townsman", head(m), 0.25]] }; },
  // ...set its clocks by its own sun.: the jeweler's window: three clocks, three times; the jeweler points at them
  clocks3: (s, f) => ({ light: "town", dof: 0.1, focus: JW, people: [P("jeweler", JE, "smile", 1, { hw: [add(JE, 0.5, 1.3, -0.1)] })],
    cam: kick(winCam(s, f, 1), f, W(1, "own"), 0.7), subjects: [["the window clocks", JW, 0.6], ["the jeweler", head(JE), 0.25]] }),
  // When it was noon in Chicago, it was 12:31 in Pittsburgh.: the board: two clocks at the same moment
  two: (s, f) => ({ light: "board", dof: 0, focus: BOARD, page: "two", key: KEY, cam: kick(kick(boardCam(s, f), f, W(2, "chicago"), 0.6), f, W(2, "12:31"), 0.8), subjects: [["the two clocks", BOARD, 0.3]] }),
  // The railroads juggled dozens of different times.: the depot wall: three railroad clocks, three times; the stationmaster
  // under them with a watch in each hand
  juggle: (s, f) => { const m = gT(DEP - 4.35, 8.6), hl = add(m, 0.42, 1.36, -0.2), bob = 0.05 * Math.sin(t(f - s.a) * 9);
    return { light: "town", dof: 0.15, focus: head(m), cards: [{ kind: "watch", p: add(wHand(m), 0, 0.1 + bob, -0.03), spin: 0.05, s: 1.7 }, { kind: "watch", p: add(hl, 0, 0.1 - bob, -0.03), spin: -0.05, s: 1.7 }],
      people: [P("master", m, "nervous", 0, { hw: [add(wHand(m), 0, bob, 0), add(hl, 0, -bob, 0)] })],
      cam: kick(mv(s, f, { pos: Tn(DEP - 4.2, 1.9, 2.0), look: Tn(DEP - 4.35, 1.9, 9.4), fov: 46, roll: 0.04 }, { pos: Tn(DEP - 4.5, 1.85, 2.4), look: Tn(DEP - 4.35, 1.9, 9.4), fov: 46, roll: -0.03 }), f, W(3, "dozens"), 0.8),
      subjects: [["the railroad clocks", Tn(...CLOCKS[8].p), 0.5], ["the stationmaster", head(m), 0.25]] }; },
  // Congress had been asked to fix it, more than once.: a man holds a petition out across the desk
  congress: (s, f) => { const no = Wn(4, "it", 2), back = smooth((f - no - 3) / 8), hand = add(VIS, 0.5 - 0.22 * back, 1.12 - 0.12 * back + 0.03 * Math.sin(t(f - s.a) * 6), -0.14);
    return { light: "washington", dof: 0.3, focus: head(L3(DSK, VIS, 0.5)), key: KEY, cards: [{ kind: "form", p: add(hand, 0, 0.16, -0.03), spin: 0.06, s: 1 }],
      people: [P("congressman", DSK, "set", 1, { hw: f >= no ? [add(DSK, -0.45, 1.42 + 0.04 * Math.sin(t(f - no) * 10), -0.16)] : undefined }), P("petitioner", VIS, f >= no + 6 ? "nervous" : "smile", -1, { hw: [hand] })],
      cam: kick(kick(deskCam(s, f), f, W(4, "fix"), 0.8), f, W(4, "never"), 0.9), subjects: [["the congressman", head(DSK), 0.25], ["the petitioner", head(VIS), 0.25], ["the petition", add(hand, 0, 0.16, 0), 0.2]] }; },
  // So a railroad man named William Allen drew up a plan:: Allen in his office, the plan held up
  allen: (s, f) => { const hand = add(FRT, 0.56, 1.15, -0.2);
    return { light: "office", dof: 0.8, focus: head(FRT), key: KEY, closeup: true, cards: [{ kind: "plan", p: add(hand, 0.04, 0.18, -0.03), spin: 0.05, s: 0.7 }], people: [P("allen", FRT, "smile", 0, { hw: [hand] })],
      cam: close(s, f, add(FRT, 0.17, 0, 0), 1, W(5, "plan")), subjects: [["Allen", head(FRT), 0.25], ["the plan", add(hand, 0.02, 0.18, 0), 0.25]] }; },
  // ...5 time zones, one hour apart.: the board: five bands
  zones: (s, f) => ({ light: "board", dof: 0, focus: BOARD, page: "zones", key: KEY, cam: kick(boardCam(s, f), f, W(5, "5"), 0.8), subjects: [["the plan", BOARD, 0.3]] }),
  // In October, 1883,...: Allen in the hotel parlour, the plan in his hand
  october: (s, f) => { const hand = add(AL, 0.56, 1.15, -0.2);
    return { light: "hotel", dof: 0.8, focus: head(AL), key: KEY, closeup: true, cards: [{ kind: "plan", p: add(hand, 0.04, 0.18, -0.03), spin: 0.05, s: 0.7 }], people: [P("allen", AL, "smile", 0, { hw: [hand] })],
      cam: close(s, f, add(AL, 0.17, 0, 0), 1, W(6, "1883")), subjects: [["Allen", head(AL), 0.25]] }; },
  // In October, 1883, the railroad bosses met in a Chicago hotel...: the parlour: the bosses behind the table, Allen with the plan
  hotel: (s, f) => { const st = hotelSt(s, f, f >= W(6, "voted") + 4, 1); return { ...st, cam: kick(st.cam, f, W(6, "yes"), 0.9) }; },
  // Then, on Sunday, November 18th, a telegraph signal went out at noon.: the operator's hand on the key, the wall clock coming up to twelve
  telegraph: (s, f) => { const noon = W(7, "noon"), tap = 0.03 * Math.abs(Math.sin(t(f - s.a) * 14)), look: V3 = Rm(0.05, 1.25, 3.0);
    return { light: "telegraph", dof: 0.25, focus: head(OP), key: KEY, wallClock: 0.75, clocks: [, , , , , , 12 - (3 / 60) * clamp01((noon - f) / Math.max(1, noon - s.a))],
      people: [P("operator", OP, "set", 1, { hw: [add(KNOB, 0, 0.03 + tap, 0)] })],
      puffs: f >= noon - 2 && f < noon + 24 ? [0, 1, 2].map((q) => { const u = ((f - noon + 2) / 9 + q / 3) % 1; return { p: add(KNOB, 0.1 + 0.5 * u, 0.12 + 0.25 * u, -0.05), s: 0.1 + 0.22 * u, c: [1.6, 1.3, 0.4] as [number, number, number], a: 0.9 * (1 - u), add: true }; }) : undefined,
      cam: kick(mv(s, f, { pos: add(look, 0.2, 0.1, -6.6), look, fov: 48, roll: 0.04 }, { pos: add(look, -0.1, 0.05, -6.2), look, fov: 48, roll: -0.03 }), f, noon, 0.9),
      subjects: [["the operator", head(OP), 0.25], ["the wall clock", RCT, 0.5]] }; },
  // In New York, the clocks were stopped for 3 minutes and 58 seconds.: the jeweler's window: every clock held at twelve, a boy looking up at them
  ny: (s, f) => { const boy = gT(-0.9, 9.4);
    return { light: "town", dof: 0.1, focus: JW, clocks: [, , , 12, 12, 12], people: [P("jeweler", JE, "set", 1, { hw: [add(JE, 0.5, 1.3, -0.1)] }), P("boy", boy, "smile", 1)],
      cam: kick(winCam(s, f, -1), f, W(8, "stopped"), 0.8), subjects: [["the window clocks", JW, 0.6], ["the jeweler", head(JE), 0.25]] }; },
  // ...for 3 minutes and 58 seconds.: the three clocks close, every hand still
  ny2: (s, f) => ({ light: "town", dof: 0, focus: JW, clocks: [, , , 12, 12, 12],
    cam: kick(mv(s, f, { pos: Tn(0.3, 1.5, 5.6), look: Tn(0, 1.25, FRONT), fov: 46, roll: -0.04 }, { pos: Tn(-0.1, 1.5, 6.1), look: Tn(0, 1.25, FRONT), fov: 46, roll: 0.03 }), f, W(8, "58"), 0.8), subjects: [["the window clocks", JW, 0.6]] }),
  // In Chicago, nine and a half minutes.: the platform clock held at twelve, the stationmaster counting on his watch
  chi: (s, f) => ({ light: "town", dof: 0.3, focus: DUO, clocks: [12], cards: [watch(SM)], people: [P("master", SM, "set", -1, { hw: [wHand(SM)] })],
    cam: kick(duoCam(s, f, [9, -5]), f, W(8, "nine"), 0.8), subjects: [["the clock", PC, 0.6], ["the stationmaster", head(SM), 0.25]] }),
  // Local noon had already passed.: the platform clock alone: nine minutes past twelve
  passed: (s, f) => ({ light: "town", dof: 0, focus: PC, clocks: [12 + AHEAD],
    cam: mv(s, f, { pos: add(PC, 0.35, -0.85, -5.4), look: add(PC, 0, -0.22, 0), fov: 46, roll: 0.04 }, { pos: add(PC, 0.2, -0.8, -5.1), look: add(PC, 0, -0.22, 0), fov: 46, roll: -0.02 }), subjects: [["the clock", PC, 0.6]] }),
  // Then noon came again...: its hands run back round to twelve
  again: (s, f) => { const go = Wn(9, "noon", 2);
    return { light: "town", dof: 0, focus: PC, clocks: [12 + AHEAD * (1 - smooth((f - go) / 12))],
      cam: kick(mv(s, f, { pos: add(PC, -0.3, -0.8, -5.0), look: add(PC, 0, -0.22, 0), fov: 46, roll: -0.04 }, { pos: add(PC, -0.15, -0.8, -4.8), look: add(PC, 0, -0.22, 0), fov: 46, roll: 0.02 }), f, go + 10, 0.9), subjects: [["the clock", PC, 0.6]] }; },
  // One newspaper grumbled...: the editor with his paper
  paper: (s, f) => { const hand = add(FRT, -0.56, 1.15, -0.2);
    return { light: "office", dof: 0.8, focus: head(FRT), key: KEY, closeup: true, cards: [{ kind: "news", p: add(hand, -0.04, 0.2, -0.03), spin: 0.05, s: 0.75 }], people: [P("editor", FRT, "set", 0, { hw: [hand] })],
      cam: close(s, f, add(FRT, -0.17, 0, 0), -1, W(10, "grumbled")), subjects: [["the editor", head(FRT), 0.25], ["the newspaper", add(hand, -0.02, 0.2, 0), 0.25]] }; },
  // ...people would now have to marry and die by railroad time.: a couple in the street under the tower clock
  marry: (s, f) => { const m = gT(-12.4, -16), w = gT(-13.2, -15.6);
    return { light: "town", dof: 0.15, focus: head(m), shadowR: 90, people: [P("lady", w, "smile", 1), P("townsman", m, "smile", -1)],
      cam: kick(towerCam(s, f, -1), f, W(10, "railroad"), 0.7), subjects: [["the tower clock", TW, 2], ["the couple", head(m), 0.25]] }; },
  // But here's the twist. None of it was law.: the stationmaster in front of the engine, a hand to his cap
  twist: (s, f) => ({ light: "town", dof: 0.3, focus: head(RM), puffs: steam(t(f)), people: [P("master", RM, "smile", 0, { hw: [add(RM, -0.3, 1.78, 0)] })],
    cam: kick(kick(mv(s, f, { pos: Tn(TRAIN_X + 0.4, 1.3, -7.4), look: Tn(TRAIN_X + 0.1, 1.3, 1.5), fov: 48, roll: 0.04 }, { pos: Tn(TRAIN_X + 0.2, 1.3, -6.8), look: Tn(TRAIN_X + 0.1, 1.3, 1.5), fov: 48, roll: -0.03 }), f, W(11, "twist"), 0.8), f, W(11, "law"), 0.9),
    subjects: [["the stationmaster", head(RM), 0.25], ["the engine", Tn(TRAIN_X + 0.2, 2.0, 2.2), 1.2]] }),
  // The attorney general ruled that government clocks couldn't change without Congress.: Brewster behind his desk,
  // one palm up; on "government clocks" he points at his own wall clock, still on the old local time
  ag: (s, f) => { const look: V3 = Rm(1.25, 1.6, 3.6), go = W(12, "government");
    return { light: "washington", dof: 0.2, focus: head(DSK), key: KEY, wallClock: CLOCKS[6].p[0], clocks: [, , , , , , 11 + 52 / 60],
      people: [P("brewster", DSK, "set", f < go ? 0 : 1, { hw: [f < go ? add(DSK, -0.5, 1.45 + 0.02 * Math.sin(t(f - s.a) * 6), -0.16) : add(DSK, 0.5, 1.62, 0)] })],
      cam: kick(kick(mv(s, f, { pos: add(look, 0.1, 0, -6.4), look, fov: 46, roll: 0.04 }, { pos: add(look, -0.1, 0, -6.0), look, fov: 46, roll: -0.03 }), f, W(12, "ruled"), 0.8), f, W(12, "without"), 0.8),
      subjects: [["the wall clock", RC, 0.5], ["the attorney general", head(DSK), 0.25]] }; },
  // And Congress didn't make time zones official...: the congressman at his desk at last, a bill held up
  late: (s, f) => { const hand = add(DSK, -0.5, 1.3, -0.16);
    return { light: "washington", dof: 0.7, focus: head(DSK), key: KEY, cards: [{ kind: "form", p: add(hand, -0.06, 0.2, -0.03), spin: 0.06, s: 1 }], people: [P("congressman", DSK, "smile", 0, { hw: [hand] })],
      cam: kick(behindCam(s, f, -1), f, W(13, "official"), 0.8), subjects: [["the congressman", head(DSK), 0.25], ["the bill", add(hand, -0.06, 0.2, 0), 0.2]] }; },
  // ...until 1918.: the board: the act
  act: (s, f) => ({ light: "board", dof: 0, focus: BOARD, page: "act", key: KEY, cam: kick(boardCam(s, f), f, W(13, "1918"), 0.9), subjects: [["the act", BOARD, 0.3]] }),
  // For more than 30 years, America ran on time...: along the train to its engine, the years going by
  years: (s, f) => { const u = smooth((f - s.a) / Math.max(1, s.b - s.a)), x = TRAIN_X + 30 - 24 * u;
    return { light: "town", dof: 0, focus: Tn(x - 2, 2.3, 3), shadowR: 60, puffs: steam(t(f)), cam: { pos: Tn(x, 2.0, -7.5), look: Tn(x - 0.8, 2.3, 3), fov: 50, roll: 0.03 - 0.05 * u }, subjects: [["the train", Tn(x - 0.8, 2.6, 1.6), 1.5]] }; },
  // ...that a group of train companies simply made up.: the bosses and Allen again, pleased with themselves
  madeup: (s, f) => { const st = hotelSt(s, f, false, -1); return { ...st, people: st.people!.map((q) => ({ ...q, expr: "smile" as const })), cam: kick(st.cam, f, W(14, "made"), 0.9) }; },
  // And you're still living on it today.: the same platform today: someone checks a phone under the same clock
  today: (s, f) => ({ light: "today", dof: 0.3, focus: DUO, clocks: [12], cards: [{ kind: "phone", p: add(wHand(SM), 0, 0.12, -0.03), spin: 0.04, s: 1.7 }], people: [P("now1", SM, "smile", -1, { hw: [wHand(SM)] })],
    cam: kick(duoCam(s, f, [6, -4]), f, W(15, "today"), 0.8), subjects: [["the clock", PC, 0.6], ["someone today", head(SM), 0.25]] }),
  // the subscribe card: the stationmaster at the open end of the platform, seen from low down: he is right of centre
  // (left of the Shorts buttons), the mascot's spot on the left is open sky
  end: (s, f) => { const look: V3 = add(EN, 0.48, 2.3, 0), hold: Shot = { pos: add(look, 0.1, -1.75, -6.3), look, fov: 46, roll: 0.02 };
    return { light: "town", dof: 0.3, focus: head(EN), people: [P("master", EN, "smile", 0, { hw: [add(EN, -0.3, 1.78, 0)] })], cam: move({ ...hold, pos: add(hold.pos, 0.3, 0.05, -0.4) }, hold, f, s.a, s.a + 20, smooth, 0), subjects: [["the stationmaster", head(EN), 0.25]] }; },
};

/** every shot is hand-held: a slow sway on top of its move (not the loop frames) */
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, loop = s.g === "hook" ? clamp01(f / 20) : 1, sw = SHAKE.sway * 0.0032 * Math.min(d, 60) * loop;
  return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
/** a sideways blur on the cuts that whip */
const WHIP = new Set(["cities", "nolaw", "sun", "two", "juggle", "congress", "allen", "hotel", "telegraph", "ny", "chi", "paper", "october", "late", "marry", "twist", "ag", "act", "years", "madeup", "today"]);
export const whipAt = (s: ShotDef, f: number) => (WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0);

// ---------------- name tags and stamps (Shorts: nothing important above y = 19 %) ----------------
export type Item = { key: string; kind: "stamp" | "pill" | "call"; text: string; sub?: string; f0: number; f1: number; y: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const DARK = "#2f2a3a", RED = "#e0332e", GREEN = "#2f9a57";
export const ITEMS = (): Item[] => ([
  { key: "twice", kind: "stamp", text: "NOON. TWICE.", f0: W(0, "twice"), f1: B("hook"), y: 21, rot: -3, bg: RED, fg: "#ffffff", size: 120 },
  { key: "nolaw", kind: "stamp", text: "NO LAW", f0: W(0, "no"), f1: B("nolaw"), y: 21, rot: 3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "suntime", kind: "stamp", text: "SUN TIME", f0: W(1, "own"), f1: B("clocks3"), y: 21, rot: -3, bg: DARK, fg: "#ffffff", size: 140 },
  { key: "dozens", kind: "stamp", text: "DOZENS OF TIMES", f0: W(3, "dozens"), f1: B("juggle"), y: 21, rot: -3, bg: RED, fg: "#ffffff", size: 110 },
  { key: "congress", kind: "pill", text: "CONGRESS", f0: A(4) + 3, f1: W(4, "never") - 1, y: 20.5, size: 90 },
  { key: "never", kind: "stamp", text: "NEVER", f0: W(4, "never"), f1: B("congress"), y: 21, rot: 3, bg: RED, fg: "#ffffff", size: 150 },
  { key: "allen", kind: "pill", text: "WILLIAM F. ALLEN", sub: "railway guide editor", f0: W(5, "william") - 4, f1: B("allen"), y: 21, size: 80 },
  { key: "chicago", kind: "pill", text: "CHICAGO", sub: "October 11, 1883", f0: W(6, "october") + 2, f1: W(6, "yes") - 1, y: 20.5, size: 90 },
  { key: "yes", kind: "stamp", text: "YES", f0: W(6, "yes"), f1: B("hotel"), y: 21, rot: -4, bg: GREEN, fg: "#ffffff", size: 160 },
  { key: "nov18", kind: "pill", text: "NOVEMBER 18, 1883", sub: "Sunday", f0: W(7, "sunday"), f1: B("telegraph"), y: 20, size: 76 },
  { key: "ny", kind: "pill", text: "NEW YORK", f0: W(8, "new"), f1: W(8, "3") - 1, y: 21, size: 90 },
  { key: "358", kind: "stamp", text: "3 MIN 58 SEC", f0: W(8, "3"), f1: B("ny2"), y: 21, rot: -3, bg: DARK, fg: "#ffffff", size: 120 },
  { key: "chi", kind: "pill", text: "CHICAGO", f0: Wn(8, "in", 2), f1: W(8, "nine") - 1, y: 21, size: 90 },
  { key: "930", kind: "stamp", text: "9½ MINUTES", f0: W(8, "nine"), f1: B("chi"), y: 21, rot: 3, bg: DARK, fg: "#ffffff", size: 120 },
  { key: "1209", kind: "stamp", text: "12:09", f0: A(9) + 3, f1: B("passed"), y: 21, rot: -3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "again", kind: "stamp", text: "NOON AGAIN", f0: Wn(9, "noon", 2), f1: W(9, "railroad") - 1, y: 21, rot: 3, bg: RED, fg: "#ffffff", size: 130 },
  { key: "rr", kind: "stamp", text: "RAILROAD TIME", f0: W(9, "railroad"), f1: B("again"), y: 21, rot: -3, bg: DARK, fg: "#ffffff", size: 110 },
  { key: "sentinel", kind: "pill", text: "INDIANAPOLIS SENTINEL", sub: "November 1883", f0: A(10) + 4, f1: B("paper"), y: 21, size: 66 },
  // said by the voice at the same moment: this stamp stands in the caption's place (CAPTION_MUTE), never above it
  { key: "notlaw", kind: "stamp", text: "NOT A LAW", f0: W(11, "none"), f1: B("twist"), y: 65.5, rot: -2, bg: RED, fg: "#ffffff", size: 130 },
  { key: "ag", kind: "pill", text: "ATTORNEY GENERAL", sub: "Benjamin Brewster", f0: W(12, "attorney"), f1: W(12, "without") - 1, y: 21, size: 78 },
  { key: "gov", kind: "stamp", text: "NOT WITHOUT CONGRESS", f0: W(12, "without"), f1: B("ag"), y: 21, rot: -3, bg: DARK, fg: "#ffffff", size: 90 },
  ...[1883, 1890, 1900, 1910, 1918].map((y, k, a) => { const s0 = A(14) + 2, n = Math.max(6, Math.floor((B("years") - s0) / a.length)); return { key: "y" + y, kind: "stamp" as const, text: String(y), f0: s0 + k * n, f1: k === a.length - 1 ? B("years") : s0 + (k + 1) * n, y: 21.5, rot: k % 2 ? 3 : -3, bg: DARK, fg: "#ffffff", size: 150 }; }),
  { key: "madeup", kind: "stamp", text: "MADE UP", f0: W(14, "made"), f1: B("madeup"), y: 21, rot: 3, bg: RED, fg: "#ffffff", size: 150 },
  { key: "now", kind: "pill", text: "TODAY", sub: "still railroad time", f0: A(15) + 5, f1: B("today"), y: 21, size: 90 },
] as Item[]).filter((i) => i.f1 > i.f0)
  // every label fits the 1080 px frame with a margin, at its largest pop-in size
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
/** caption words that a label says at the same moment in the same place are left out of the captions: [first frame, end frame) of the words' onsets.
 *  Rule (Daniel, Dec 4): the same words never appear twice on screen. A gold callout that only repeats the caption is not made at all. */
export const CAPTION_MUTE: [number, number][] = [[W(11, "none"), W(11, "law") + 1]];
void expo; void PLAT; void walker; void rad; void close; void behindCam; void duoCam;
