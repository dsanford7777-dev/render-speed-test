// The Uncle Sam Short: every shot's camera, cast and props, frame by frame (house moving camera: nothing is still).
// Cuts come from the narration (timeline.ts), so re-timing the voice re-times the shots. Sets are in place.ts; in each,
// cameras sit on the -z side looking toward +z (world +x is screen LEFT).
// Barrels (vehicles.ts): the "E.A.-U.S." brand is on the barrel's local -z side; `faceTo` turns it toward a camera.
// The wagon: local +x is the tongue (the team walks ahead of it); yaw 0 = toward screen left, yaw PI = toward screen right.
import { Expr } from "../bridge/toon";
import type { Gait } from "../hayes/horse";
import { V3, FPS, Yd, Rm, yardY, SHOP, CAMP, EASEL, MAP, ROOM, ROSTRUM, RACK } from "./place";
import type { PageKind, PosterStage } from "./dpaint";
import { BARREL } from "./place";
import { SEG_TIMES, TOTAL, wordAt } from "./timeline";
import { SHAKE, kickWave } from "../shared/shake";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
const A = (seg: number) => (seg === 0 ? 0 : Math.round(SEG_TIMES[seg][0] * FPS) - 2);
const W = (seg: number, w: string) => wordAt(seg, w);
const CUTS: [string, number][] = [
  ["hook", 0], ["meat", W(0, "and") - 1],
  ["name", W(1, "samuel") - 2], ["town", W(1, "and") - 2],
  ["war", A(2)], ["packing", W(2, "his") - 2], ["pack", W(2, "for") - 2],
  ["stamp", A(3)], ["ea", W(3, "for") - 2],
  ["camp", A(4)],
  ["ask", A(5)], ["joke", W(5, "worker") - 6],
  ["laugh", W(6, "knew") - 2], ["anything", W(6, "soon") - 2],
  ["artist", A(7)], ["face", W(7, "pointing") - 2],
  ["congress", A(8)], ["res", W(8, "saluted") - 2],
  ["twist", A(9)], ["gazette", W(9, "first") - 2],
  ["diary", A(10)], ["timeline", W(10, "2") - 2],
  ["stuck", A(11)], ["man", W(11, "he") - 2],
  ["question", A(12)], ["end", TOTAL - 104],
];
export const SHOTS: ShotDef[] = CUTS.map(([g, a], i) => ({ id: i + 1, g, a, b: i === CUTS.length - 1 ? TOTAL : CUTS[i + 1][1], k: "3d" as const }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type Ride = { pose: number; mirror: boolean; tilt?: number };
export type Person3 = { who: string; p: V3; expr: Expr; look?: number; headTilt?: number; facing?: -1 | 0 | 1; wave?: number; low?: boolean; extra?: boolean;
  march?: number; hw?: V3[]; s?: number; tilt?: number; mode?: "stand" | "sit" | "kneel" | "kneel2";
  /** lean: the upper body tipped about the hips (degrees, + = toward canvas right); eyes: 1 = shut */
  lean?: number; eyes?: number;
  /** really sitting (on a bench, a plank): only then is mode "sit" right; the framing check fails a "sit" without it */
  seated?: boolean; air?: boolean;
  /** the way they face (a yaw: 0 = +z); set it for anyone a camera could get behind */
  heading?: number;
  /** walking in profile: step phase 0..1; mirror = moving toward -x; carry = a point both hands hold out to */
  side?: { phase: number; mirror: boolean; stride?: number; carry?: V3 }; ride?: Ride };
/** a horse at p (its hooves on the ground), heading yaw (0: toward +x); gait and stride phase; an optional rider */
export type HorseSt = { k: number; p: V3; yaw: number; gait: Gait; phase: number; head?: number; rider?: { who: string; expr: Expr; pose?: number } };
export type Puff = { p: V3; s: number; c: [number, number, number]; a: number; add?: boolean };
export type CardKind = "paper" | "form" | "mirror" | "brush" | "ham" | "gazette" | "resdoc" | "diary";
export type Card = { kind: CardKind; p: V3; spin: number; s: number; flat?: boolean };
/** a barrel: where it stands (its foot), turned yaw; lying on its side and rolled; stamped "E.A.-U.S." or plain */
export type BarrelSt = { p: V3; yaw?: number; lying?: boolean; roll?: number; stamp?: boolean; open?: boolean };
export type St3 = {
  light: "yard" | "studio" | "congress" | "board";
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number;
  people?: Person3[]; subjects?: [string, V3, number][];
  cards?: Card[]; puffs?: Puff[]; horses?: HorseSt[];
  /** the meat rack in the yard (hams hanging from a rail) is shown */
  rack?: boolean;
  barrels?: BarrelSt[]; wagon?: { p: V3; yaw: number; us?: boolean };
  /** the board's page; the poster on the easel (a sketch with no face yet, or done) */
  page?: PageKind; poster?: PosterStage;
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
/** a ground point on the yard set */
const gY = (x: number, z: number): V3 => Yd(x, yardY(x, z), z);
/** someone walking in profile along x at v m/s, kept on the ground as they go */
const walkOn = (who: string, x0: number, z: number, v: number, tt: number, expr: Expr = "set", extra: Partial<Person3> = {}): Person3 => { const x = x0 + v * tt; return walker(who, x0, yardY(x, z), z, v, tt, expr, extra); };
const STRIDE: Record<Gait, number> = { gallop: 6.8, canter: 3.6, trot: 2.9, walk: 1.7, stand: 1 };
const PI = Math.PI;

// ---------------- where things stand ----------------
/** turn a barrel's brand toward a camera position */
const faceTo = (p: V3, c: V3) => Math.atan2(-(c[0] - p[0]), -(c[2] - p[2]));
const BH = BARREL.h, BD = 0.7;
/** a wall of barrels standing two high along x (n wide, starting at x0 going toward +x by dx), their brands to the camera */
const wall = (x0: number, z: number, n: number, tiers: number, cam: V3, dx = BD): BarrelSt[] => { const out: BarrelSt[] = [];
  for (let t = 0; t < tiers; t++) for (let k = 0; k < n - (t ? 1 : 0); k++) { const p = Yd(x0 + k * dx + (t ? dx / 2 : 0) * 0, yardY(x0 + k * dx, z) + t * BH, z); out.push({ p, yaw: faceTo(p, cam), stamp: true }); }
  return out; };
/** the two walls of barrels each side of the packing-house doors */
const walls = (cam: V3): BarrelSt[] => [...wall(2.4, SHOP.z - 1.2, 8, 2, cam), ...wall(-7.3, SHOP.z - 1.2, 8, 2, cam)];
/** the yard full: the walls three high and a row standing in front of each */
const walls3 = (cam: V3): BarrelSt[] => [...wall(2.4, SHOP.z - 1.2, 8, 3, cam), ...wall(-7.3, SHOP.z - 1.2, 8, 3, cam), ...wall(2.75, SHOP.z - 2.0, 6, 1, cam), ...wall(-6.95, SHOP.z - 2.0, 6, 1, cam)];
// spot A: the open corner of the yard past the packing house (screen right of it), where the sky is clear behind Sam
const SAM0: V3 = gY(-13.3, 8.15);
const BESIDE: V3 = gY(-13.85, 8.55);
const stackA = (cam: V3): BarrelSt[] => { const out: BarrelSt[] = [{ p: BESIDE, yaw: faceTo(BESIDE, cam), stamp: true }];
  for (const [x, t] of [[-14.1, 0], [-14.8, 0], [-15.5, 0], [-14.1, 1], [-14.8, 1]] as [number, number][]) { const p = Yd(x, yardY(x, 9.1) + t * BH, 9.1); out.push({ p, yaw: faceTo(p, cam), stamp: true }); }
  return out; };
/** the brand on the top barrel of the stack behind Sam (clear of the subtitles) */
const TOPB: V3 = Yd(-14.1, yardY(-14.1, 9.1) + BH + 0.45, 9.1 - 0.34);
const SAMHAND: V3 = add(BESIDE, 0.2, 0.9, -0.3);
const HOOK_CAM: Cam = { pos: Yd(-12.95, 1.0, 2.1), look: Yd(-13.45, 0.5, 8.2), fov: 44, roll: 0.03 };
const hookSt = (f: number): St3 => ({ light: "yard", dof: 0.3, focus: head(SAM0), shadowR: 30, barrels: stackA(HOOK_CAM.pos),
  people: [P("sam", SAM0, "smile", -1, { hw: [SAMHAND] })],
  cam: move(HOOK_CAM, { ...HOOK_CAM, pos: L3(HOOK_CAM.pos, HOOK_CAM.look, 0.05) }, f, 0, 50, smooth, 0),
  subjects: [["Sam", head(SAM0), 0.25], ["the barrels", TOPB, 0.1]] });
/** the army wagon and its team: the box's middle at x (yaw 0: the team ahead toward screen left); barrels on its bed */
const WBED = 0.95;
const wagonLoad = (wx: number, z: number, cam: V3, n = 8): BarrelSt[] => { const out: BarrelSt[] = [];
  for (const lx of [-1.25, -0.45, 0.35, 1.15]) for (const lz of [-0.33, 0.33]) { if (out.length >= n) break; const p = Yd(wx + lx, yardY(wx, z) + WBED, z + lz); out.push({ p, yaw: faceTo(p, cam), stamp: true }); }
  return out; };
const team = (wx: number, z: number, moving: boolean): HorseSt[] => [0, 1].map((k) => ({ k, p: gY(wx + 5.9, z + (k ? 0.55 : -0.55)), yaw: 0, gait: moving ? "walk" as Gait : "stand" as Gait, phase: (wx + 5.9) / STRIDE.walk + k * 0.5 }));
// the room
const BOARD: V3 = Rm(MAP.x, MAP.y, ROOM.z1 - 0.13);
const boardCam = (s: ShotDef, f: number, dz = 0): Cam => mv(s, f, { pos: add(BOARD, 0.2, -0.3, -6.6 + dz), look: add(BOARD, 0, -0.38, 0), fov: 50, roll: 0.03 }, { pos: add(BOARD, -0.1, -0.33, -6.2 + dz), look: add(BOARD, 0, -0.38, 0), fov: 50, roll: -0.02 });
const KEYL: V3 = Rm(-1.0, 2.6, 0.6);
const CANVAS: V3 = Rm(EASEL.x, EASEL.y, EASEL.z - 0.07);
/** the poster's face on the canvas (the painted head is in its upper middle) */
const PFACE: V3 = add(CANVAS, 0, 0.32, 0);
const ART: V3 = Rm(EASEL.x + 0.85, 0, EASEL.z - 0.35);
/** a held brush (a camera-facing card): its handle in the hand, its bristle tip on `tip`. The card's top is the bristle
 *  end; the hand grips 70 % of the way down. Turned in the screen plane so the handle runs from hand to tip. */
const brushCard = (c: Cam, hand: V3, tip: V3): Card => {
  const fw = norm3(sub3(c.look, c.pos)), r = norm3([fw[2] * 0 - fw[1] * 0 + -fw[2], 0, fw[0]] as V3), up = cross3(r, fw), d = sub3(tip, hand);
  const dx = dot3(d, r), dy = dot3(d, up), len = Math.hypot(dx, dy) / 0.7;
  return { kind: "brush", p: L3(tip, hand, 0.5 / 0.7), spin: Math.atan2(-dx, dy), s: len / 0.32 };
};
const sub3 = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot3 = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross3 = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm3 = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
/** someone holding a document up in front of them, toward the camera at cp: the sheet's middle `dy` above their feet,
 *  `fwd` metres in front of them, scale s (a 0.66 x 0.447 m card); their hands on its two side edges, low */
const holdDoc = (who: string, p: V3, cp: V3, kind: CardKind, dy: number, s: number, expr: Expr, fwd = 0.18, extra: Partial<Person3> = {}): { person: Person3; card: Card } => {
  const dx = cp[0] - p[0], dz = cp[2] - p[2], l = Math.hypot(dx, dz) || 1, n: V3 = [dx / l, 0, dz / l], rt: V3 = [n[2], 0, -n[0]], c = add(p, n[0] * fwd, dy, n[2] * fwd), hw = 0.33 * s + 0.03;
  return { person: P(who, p, expr, 0, { hw: [add(c, rt[0] * hw, -0.06 * s, rt[2] * hw), add(c, -rt[0] * hw, -0.06 * s, -rt[2] * hw)], ...extra }), card: { kind, p: c, spin: 0, s } };
};
/** someone holding a document up beside their head (screen side `side`: 1 = screen left), one hand on its lower inner
 *  corner: the sheet's middle `dy` above their feet, `off` metres to the side */
const raiseDoc = (who: string, p: V3, cp: V3, kind: CardKind, dy: number, off: number, side: 1 | -1, s: number, expr: Expr, fwd = 0.1): { person: Person3; card: Card } => {
  const dx = cp[0] - p[0], dz = cp[2] - p[2], l = Math.hypot(dx, dz) || 1, n: V3 = [dx / l, 0, dz / l], rt: V3 = [-n[2] * side, 0, n[0] * side], c = add(p, n[0] * fwd + rt[0] * off, dy, n[2] * fwd + rt[2] * off), w = 0.33 * s;
  return { person: P(who, p, expr, side, { hw: [add(c, -rt[0] * (w - 0.05), -0.2 * s, -rt[2] * (w - 0.05))] }), card: { kind, p: c, spin: 0.06 * side, s } };
};
/** a snap in on one standing person */
const close = (s: ShotDef, f: number, p: V3, side = 1, kickAt = -1): Cam => { const c = snap(add(p, 0.4 * side, 1.45, -3.2), add(p, 0, 1.3, 0), f, s.a, { fov: 44, roll: 0.05 * side }, 1.5, 6); return kickAt >= 0 ? kick(c, f, kickAt, 0.8) : c; };

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // Uncle Sam was a real man...: Sam Wilson in his top hat, a hand on one of his barrels (frame 0 = frames 1..50: a creep)
  hook: (s, f) => hookSt(f),
  // ...and he sold meat.: the meat itself (review 3: closed barrels read as whiskey): an open barrel packed with salt
  // pork, a worker lowering a cured ham into it, hams and sides of pork hanging from the rack behind him, the wall of
  // stamped barrels behind that
  meat: (s, f) => { const u = smooth((f - s.a) / (s.b - s.a)), ob = gY(4.3, 8.85), wk = gY(3.98, 9.45), camP = Yd(5.0 - 0.25 * u, 2.65, 4.9 + 0.3 * u), dn = 0.06 * u;
    const hand: V3 = Yd(4.22, 1.12 - dn, 9.05);
    return { light: "yard", dof: 0.2, focus: add(ob, 0, 0.9, 0), shadowR: 25, rack: true,
      barrels: [{ p: ob, yaw: faceTo(ob, camP), stamp: true, open: true }, ...walls(camP)],
      people: [P("w1", wk, "smile", 1, { hw: [hand, add(hand, 0.12, 0, 0)] }), P("sam", gY(4.72, 8.45), "smile", -1, { hw: [add(ob, 0.3, BH + 0.02, -0.1)] })], cards: [{ kind: "ham", p: add(hand, 0.08, -0.16, -0.02), spin: 0.15, s: 1.45 }, ...RACK.hams.map((hx, k): Card => ({ kind: "ham", p: Yd(hx, RACK.h - 0.18 - 0.245, RACK.z - 0.03), spin: 0.04 * (k % 2 ? 1 : -1), s: 1.25 }))],
      cam: { pos: camP, look: Yd(4.2, 0.62, 9.3), fov: 46, roll: 0.04 - 0.06 * u },
      subjects: [["the meat in the barrel", add(ob, 0, BH - 0.05, 0), 0.05], ["the worker", head(wk), 0.25], ["Sam", head(gY(4.72, 8.45)), 0.25], ["the hams", Yd(4.45, 1.5, RACK.z), 0.2]] }; },
  // His name was Samuel Wilson, a meat packer in Troy, New York...: Sam at his doors, the sign over him
  name: (s, f) => { const c = gY(0.3, SHOP.z - 3.5);
    return { light: "yard", dof: 0.3, focus: head(c), shadowR: 30, barrels: walls(Yd(0.4, 0.9, 1.2)), people: [P("sam", c, "smile", 0)],
      cam: kick(mv(s, f, { pos: Yd(0.4, 0.6, 1.0), look: Yd(0.2, 2.25, SHOP.z), fov: 60, roll: 0.03 }, { pos: Yd(0.3, 0.62, 1.4), look: Yd(0.2, 2.25, SHOP.z), fov: 60, roll: -0.02 }), f, W(1, "samuel"), 0.8),
      subjects: [["Sam", head(c), 0.25], ["the sign", Yd(0, 4.05, SHOP.z - 0.06), 0.1]] }; },
  // ...and the whole town called him Uncle Sam.: a townsman tips his hat, a woman waves, Sam waves back
  town: (s, f) => { const c = gY(0.15, SHOP.z - 5.8), wp = gY(-1.0, SHOP.z - 3.0), cam0: V3 = Yd(-0.6, 1.2, 2.8), tt = t(f - s.a), ww = 0.5 + 0.5 * Math.sin(tt * 8);
    return { light: "yard", dof: 0.2, focus: head(c), shadowR: 30, barrels: walls(cam0),
      people: [P("sam", c, "smile", -1, { wave: ww }), P("tw", wp, "smile", 1, { hw: [add(wp, -0.42 + 0.05 * Math.sin(tt * 9), 1.62, -0.12)] }),
        P("tm", gY(1.45, SHOP.z - 3.2), "smile", -1, { hw: [add(gY(1.45, SHOP.z - 3.2), -0.12, 1.78, -0.12)] }), P("news", gY(-1.9, SHOP.z - 2.2), "smile", 1, { wave: 0.5 + 0.5 * Math.sin(tt * 7 + 1) }),
        P("w2", gY(0.6, SHOP.z - 1.6), "smile", 1, { wave: 0.5 + 0.5 * Math.sin(tt * 6 + 2) })],
      cam: mv(s, f, { pos: Yd(-0.1, 1.5, 0.4), look: Yd(-0.1, 0.95, SHOP.z - 3.6), fov: 50, roll: -0.04 }, { pos: Yd(-0.3, 1.5, 0.8), look: Yd(-0.1, 0.95, SHOP.z - 3.6), fov: 50, roll: 0.03 }),
      subjects: [["Sam", head(c), 0.25], ["the woman", head(wp), 0.25], ["the man tipping his hat", head(gY(1.45, SHOP.z - 3.2)), 0.25]] }; },
  // In the War of 1812...: soldiers march into the yard past the barrels
  war: (s, f) => { const tt = t(f - s.a), z = SHOP.z - 5.2, cam0: V3 = Yd(-7.5, 1.6, 1.0);
    return { light: "yard", dof: 0.1, focus: Yd(-8.0 + 1.1 * tt, 1.4, z), shadowR: 30, barrels: walls(cam0),
      people: [walkOn("s1", -6.9, z, 1.1, tt, "set"), walkOn("s2", -7.75, z - 0.4, 1.1, tt, "set"), walkOn("s3", -8.6, z, 1.1, tt, "set")],
      cam: { pos: Yd(-7.4 + 1.1 * tt, 1.6, 0.6), look: Yd(-7.75 + 1.1 * tt, 1.35, z), fov: 52, roll: 0.03 - 0.05 * smooth(tt / 1.6) },
      subjects: [["the soldiers", Yd(-8.0 + 1.1 * tt, 1.5, z), 0.25]] }; },
  // ...his company packed: Sam's two workers lower hams into open barrels under the rack, Sam beside them
  packing: (s, f) => { const u = smooth((f - s.a) / (s.b - s.a)), b1 = gY(3.7, 8.75), b2 = gY(4.9, 8.75), k1 = gY(3.7, 9.35), k2 = gY(4.9, 9.35), sp = gY(2.85, 8.4), camP = Yd(3.75 - 0.15 * u, 1.9, 3.2 + 0.3 * u);
    const h1: V3 = add(b1, 0, BH + 0.22 - 0.08 * u, -0.2), h2: V3 = add(b2, 0, BH + 0.16 + 0.06 * u, -0.2);
    return { light: "yard", dof: 0.2, focus: add(L3(b1, b2, 0.5), 0, 1.0, 0), shadowR: 25, rack: true,
      barrels: [{ p: b1, yaw: faceTo(b1, camP), stamp: true, open: true }, { p: b2, yaw: faceTo(b2, camP), stamp: true, open: true }, ...walls(camP)],
      people: [P("w1", k1, "smile", 1, { hw: [add(h1, 0.1, 0.05, 0), add(h1, -0.1, 0.05, 0)] }), P("w2", k2, "smile", -1, { hw: [add(h2, 0.1, 0.05, 0), add(h2, -0.1, 0.05, 0)] }), P("sam", sp, "smile", 1)],
      cards: [{ kind: "ham", p: add(h1, 0, -0.14, -0.02), spin: 0.1, s: 1.2 }, { kind: "ham", p: add(h2, 0, -0.14, -0.02), spin: -0.1, s: 1.2 }, ...RACK.hams.map((hx, k): Card => ({ kind: "ham", p: Yd(hx, RACK.h - 0.18 - 0.245, RACK.z - 0.03), spin: 0.04 * (k % 2 ? 1 : -1), s: 1.25 }))],
      cam: { pos: camP, look: Yd(3.75, 0.4, 9.0), fov: 50, roll: 0.03 - 0.05 * u },
      subjects: [["Sam", head(sp), 0.25], ["a worker", head(k1), 0.25], ["the other worker", head(k2), 0.25], ["the meat", add(b1, 0, BH, 0), 0.05]] }; },
  // ...his company packed beef and pork for the army. 5,000 barrels.: a worker rolls a barrel; at "5,000" the camera
  // rises over the walls of barrels
  pack: (s, f) => { const tt = t(f - s.a), z = SHOP.z - 3.6, v = 0.75, x0 = -7.7, bx = x0 + 0.55 + v * tt, k5 = W(2, "5,000"), up = smooth((f - k5) / 30), cam0: V3 = Yd(-2, 2.2, 2);
    const rolling: BarrelSt = { p: gY(bx, z), yaw: Math.PI / 2, lying: true, roll: -(v * tt) / BARREL.r1, stamp: true };
    return { light: "yard", dof: 0, focus: Yd(bx, 0.8, z), shadowR: 40, barrels: [...walls3(cam0), rolling, ...[-6.35, -5.65].map((x): BarrelSt => ({ p: gY(x, z + 1.0), yaw: faceTo(gY(x, z + 1.0), Yd(bx, 2.4, z - 6.5)), stamp: true, open: true }))],
      people: [walkOn("w1", x0, z, v, tt, "set", { side: { phase: ((v * tt / 1.6) % 1), mirror: false, stride: 0.6, carry: Yd(bx - 0.2, 0.6, z) } }), walkOn("s1", -6.75, z - 0.55, v, tt, "set", { extra: true })],
      cam: kick(mv(s, f, { pos: Yd(bx + 0.25, 2.4, z - 6.5), look: Yd(bx - 0.3, 0.7, z), fov: 46, roll: 0.04 }, { pos: Yd(bx + 0.25 + 0.3 * up, 2.4 + 0.25 * up, z - 6.5 - 1.6 * up), look: Yd(bx - 0.3 + 0.2 * up, 0.7, z), fov: 46, roll: -0.03 }), f, k5, 0.8),
      subjects: [["the worker", head(gY(x0 + v * tt, z)), 0.25], ["the barrel", Yd(bx, BARREL.r1, z - BARREL.r1 - 0.02), 0.15]] }; },
  // Every barrel was stamped E.A.-U.S....: a worker paints the brand on through a stencil; it shows on "stamped"
  stamp: (s, f) => { const bp = gY(5.2, 7.2), c = add(bp, 0.6, 0, -0.55), camP = Yd(5.45, 1.35, 1.4), on = f >= W(3, "stamped") + 6, sw = 0.06 * Math.sin(t(f - s.a) * 10);
    const brush = add(bp, 0.16 + sw, 0.55, -0.42);
    return { light: "yard", dof: 0.3, focus: add(bp, 0, 0.6, -0.3), shadowR: 25, barrels: [{ p: bp, yaw: faceTo(bp, camP), stamp: on }, ...walls(camP)],
      people: [P("w2", c, "smile", -1, { lean: -8, hw: [add(brush, 0.05, -0.2, -0.02)] })], cards: [{ kind: "brush", p: brush, spin: 0.6, s: 2.0 }],
      cam: kick(mv(s, f, { pos: camP, look: add(bp, 0.2, 0.38, 0), fov: 46, roll: 0.04 }, { pos: add(camP, -0.1, 0, 0), look: add(bp, 0.2, 0.38, 0), fov: 46, roll: -0.03 }), f, W(3, "stamped"), 0.9),
      subjects: [["the brand", add(bp, 0, 0.45, -0.31), 0.05], ["the worker", head(c), 0.25]] }; },
  // ...for the contractor, Elbert Anderson, and the United States.: along the front row of branded barrels
  ea: (s, f) => { const u = smooth((f - s.a) / (s.b - s.a)), cam0: V3 = Yd(5.8, 1.25, 3.4), an = gY(6.25, 9.4), so = gY(4.95, 9.5);
    return { light: "yard", dof: 0, focus: Yd(5.6, 1.2, 9.4), shadowR: 25, barrels: walls(cam0),
      people: [P("anderson", an, "smile", -1, { hw: [add(an, -0.3, 1.05, -0.2)] }), P("s1", so, "smile", 1)], cards: [{ kind: "paper", p: add(an, -0.34, 1.12, -0.24), spin: 0.1, s: 1 }],
      cam: kick({ pos: Yd(6.0 - 0.4 * u, 1.25, 3.4), look: Yd(5.9 - 0.5 * u, 1.2, SHOP.z - 1.2), fov: 46, roll: 0.03 - 0.05 * u }, f, W(3, "united"), 0.7),
      subjects: [["Elbert Anderson", head(an), 0.25], ["the soldier", head(so), 0.25], ["the brand", Yd(5.6, 0.45, SHOP.z - 1.53), 0.05]] }; },
  // Most of it went to an army camp nearby, with about 6,000 soldiers.: the camp at Greenbush from above; the wagon
  // brings barrels in, soldiers wait in front of the tents
  camp: (s, f) => { const cx = CAMP.x, tt = t(f - s.a), SS = ["s1", "s2", "s3"], men: Person3[] = [];
    // a company drilling on the parade ground in front of the tents, and a column marching up the lane
    for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) men.push(walkOn(SS[(r + c) % 3], cx - 2.9 + c * 0.9, 25.2 + r * 1.0, 0.28, tt, "set", { extra: true }));
    const camP = Yd(cx + 1.0, 6.5, 8.0);
    return { light: "yard", dof: 0, focus: Yd(cx, 0.8, 22), shadowR: 60, people: men,
      cam: kick(mv(s, f, { pos: camP, look: Yd(cx, 0.6, 30), fov: 50, roll: 0.03 }, { pos: add(camP, -0.6, 0.4, 1.2), look: Yd(cx, 0.6, 30), fov: 50, roll: -0.03 }), f, W(4, "6,000"), 0.8),
      subjects: [["the tents", Yd(cx, 1.2, CAMP.z + 6), 4], ["the company", Yd(cx, 1.4, 26.7), 0.3]] }; },
  // And as the story goes, someone asked what U.S. stood for...: a soldier points at the brand, puzzled; the worker beside it
  ask: (s, f) => { const b0 = gY(-5.5, 7.5), bp = add(b0, 0, BH, 0), camP = Yd(-5.5, 1.7, 2.5), so = gY(-6.05, 6.9), wk = gY(-4.95, 6.9);
    return { light: "yard", dof: 0.3, focus: add(bp, 0, 0.4, 0), shadowR: 25, barrels: [{ p: b0, yaw: faceTo(b0, camP), stamp: true }, { p: bp, yaw: faceTo(bp, camP), stamp: true }, ...walls(camP)],
      people: [P("s1", so, "nervous", 1, { hw: [add(bp, -0.08, 0.5, -0.75)] }), P("w1", wk, "smile", -1)],
      cam: kick(mv(s, f, { pos: camP, look: add(b0, 0, 1.2, 0), fov: 50, roll: -0.04 }, { pos: add(camP, 0.1, 0, 0.3), look: add(b0, 0, 1.2, 0), fov: 50, roll: 0.03 }), f, W(5, "u.s."), 0.8),
      subjects: [["the soldier", head(so), 0.25], ["the brand", add(bp, 0, 0.45, -0.31), 0.05], ["the worker", head(wk), 0.25]] }; },
  // ...and a worker joked, "Uncle Sam.": close on the worker grinning, the soldier laughing
  joke: (s, f) => { const b0 = gY(-5.5, 7.5), bp = add(b0, 0, BH, 0), camP = Yd(-5.5, 1.7, 2.5), so = gY(-6.05, 6.9), wk = gY(-4.95, 6.9), lol = f >= W(5, "uncle");
    return { light: "yard", dof: 0.5, focus: head(wk), shadowR: 25, closeup: true, barrels: [{ p: b0, yaw: faceTo(b0, camP), stamp: true }, { p: bp, yaw: faceTo(bp, camP), stamp: true }, ...walls(camP)],
      people: [P("w1", wk, lol ? "laugh" : "grin", -1), P("s1", so, lol ? "laugh" : "nervous", 1)],
      cam: kick(mv(s, f, { pos: Yd(-6.45, 1.45, 3.5), look: add(L3(so, wk, 0.5), -0.1, 1.3, 0), fov: 58, roll: 0.04 }, { pos: Yd(-6.4, 1.45, 3.75), look: add(L3(so, wk, 0.5), -0.1, 1.3, 0), fov: 58, roll: -0.02 }), f, W(5, "uncle"), 0.9),
      subjects: [["the worker", head(wk), 0.25], ["the soldier", head(so), 0.25]] }; },
  // The soldiers knew Sam. The joke spread.: soldiers laughing in the yard, Sam at his doors waving to them
  laugh: (s, f) => { const c = gY(-0.1, 8.0), ww = 0.5 + 0.5 * Math.sin(t(f - s.a) * 8), cam0: V3 = Yd(-0.3, 2.0, 3.2);
    const a = gY(0.7, 9.6), b = gY(-0.9, 9.9), d = gY(0.1, 10.3);
    return { light: "yard", dof: 0.2, focus: head(c), shadowR: 30, barrels: walls(cam0),
      people: [P("sam", c, "smile", 0, { wave: ww }), P("s1", a, "laugh", -1), P("s2", b, "laugh", 1), P("s3", d, "laugh", 0)],
      cam: mv(s, f, { pos: cam0, look: Yd(-0.2, 1.07, 8.0), fov: 40, roll: 0.04 }, { pos: add(cam0, -0.1, 0, 0.15), look: Yd(-0.2, 1.07, 8.0), fov: 40, roll: -0.03 }),
      subjects: [["Sam", head(c), 0.25], ["the soldiers", head(d), 0.25]] }; },
  // Soon, anything stamped U.S. belonged to Uncle Sam.: the army wagon standing loaded, "U.S." on its side, its team
  // standing whole in front of it (a rear three-quarter view: the team ahead, foreshortened, both horses inside the
  // frame), and Sam a step clear of the wagon's back corner, smiling and waving to the camera: the "U.S." and "Uncle Sam" in one picture. No
  // teamster walking against the horses (review 3: he merged into the near horse); the horses carry no saddle cloth.
  anything: (s, f) => { const u = smooth((f - s.a) / (s.b - s.a)), z = SHOP.z - 5.0, wx = -9.0, sp = gY(wx - 5.6, z - 4.1), camP = Yd(wx - 8.0 + 0.3 * u, 1.2, z - 6.5 + 0.4 * u);
    return { light: "yard", dof: 0, focus: Yd(wx, 1.2, z), shadowR: 40, wagon: { p: gY(wx, z), yaw: 0, us: true }, horses: team(wx, z, false),
      barrels: [...wagonLoad(wx, z, camP), ...walls(camP)], people: [P("sam", sp, "smile", -1, { wave: 0.5 + 0.5 * Math.sin(t(f - s.a) * 8) })],
      cam: { pos: camP, look: Yd(wx + 1.3, 1.2, z), fov: 60, roll: 0.03 - 0.05 * u },
      subjects: [["the U.S. on the wagon", Yd(wx + 0.6, 1.22, z - 0.8), 0.1], ["the near horse's head", Yd(wx + 7.2, 1.6, z - 0.55), 3], ["the far horse's head", Yd(wx + 7.2, 1.6, z + 0.55), 3], ["the horses", Yd(wx + 5.9, 1.3, z - 0.95), 0.25], ["Sam", head(sp), 0.25]] }; },
  // A century later, an artist painted Uncle Sam pointing right at you...: the studio, seen from the side: the artist in
  // profile at the easel's right edge, facing the canvas, both hands out to it at chest height (review 3: a hand target
  // more than ~0.3 m sideways of the shoulder leaves the prop floating, so he stands right at the canvas edge); the brush
  // runs from his hand to the coat he is painting, its bristles on the canvas. The poster is half done: coat painted,
  // head still in pencil.
  artist: (s, f) => { const tt = t(f - s.a), sw = 0.025 * Math.sin(tt * 7), tip = add(CANVAS, -0.22, -0.2 + sw, -0.03), hand = add(tip, -0.2, -0.08, -0.12), AP = Rm(EASEL.x - 0.3 - 0.47, 0, EASEL.z - 0.22);
    const cam = kick(mv(s, f, { pos: Rm(-0.45, 1.5, -1.35), look: Rm(-1.25, 1.45, EASEL.z - 0.1), fov: 50, roll: 0.04 }, { pos: Rm(-0.55, 1.5, -1.1), look: Rm(-1.25, 1.45, EASEL.z - 0.1), fov: 50, roll: -0.03 }), f, W(7, "artist"), 0.7);
    return { light: "studio", dof: 0.3, focus: head(AP), key: KEYL, poster: "half",
      people: [{ who: "artist", p: AP, expr: "smile", side: { phase: 0, mirror: false, stride: 0.001, carry: hand } }], cards: [brushCard(cam, hand, tip)],
      cam, subjects: [["the artist", head(AP), 0.25], ["the poster", CANVAS, 0.1]] }; },
  // ...and used his own face.: the poster done, the brush put down; the artist beside it holding up a hand mirror, the
  // same face twice
  face: (s, f) => { const ku = W(7, "used"), AF = Rm(EASEL.x + 0.62, 0, EASEL.z - 0.3), mx = EASEL.x + 0.22;
    // review 4: "his own face" must read: on "used" the camera pushes in until his head and the poster's face sit side by
    // side, the same round face, the same eyes and brows; the poster's white sideburns and goatee are the only difference
    const wide: Shot = { pos: Rm(-0.35, 1.62, -4.6), look: add(L3(PFACE, head(AF, 1.55), 0.5), 0, -0.3, 0), fov: 50, roll: -0.04 }, near: Shot = { pos: Rm(mx, 1.45, EASEL.z - 0.07 - 3.0), look: Rm(mx, 1.38, EASEL.z), fov: 50, roll: 0 };
    return { light: "studio", dof: 0.2, focus: L3(PFACE, head(AF), 0.5), key: KEYL, poster: "done", closeup: true,
      people: [P("artist", AF, "smile", 0, { s: 1.12 })],
      cam: kick(f < ku ? mv({ ...s, b: ku }, f, wide, { ...wide, pos: add(wide.pos, -0.05, 0, 0.3) }) : move({ ...wide, pos: add(wide.pos, -0.05, 0, 0.3) }, near, f, ku, ku + 14, smooth, 0.0006), f, W(7, "face"), 0.6),
      subjects: [["the poster's face", PFACE, 0.05], ["the artist", head(AF), 0.25]] }; },
  // And in 1961, Congress made it official...: the chamber: a member at the rostrum, members at their desks
  congress: (s, f) => { const sp = Rm(0, 0.3, ROSTRUM.z + 0.35), tt = t(f - s.a);
    // members in front of the dais voting aye, hands going up one after another; the speaker at the rostrum above them
    const men = ([["c2", -0.82, 0.7], ["c3", 0.95, 1.0], ["man", -0.2, 1.6], ["anderson", 0.55, 2.15], ["c2", -0.75, 2.3]] as [string, number, number][]).map(([w, x, z], k) =>
      P(w === "anderson" ? "c3" : w, Rm(x, 0, z), "smile", 0, { extra: true, hw: [add(Rm(x, 0, z), 0.3 * (k % 2 ? 1 : -1), 1.05 + 0.7 * clamp01((tt - 0.1 - 0.2 * k) * 3), -0.05)] }));
    return { light: "congress", dof: 0.2, focus: head(sp), key: Rm(0, 3.0, 0),
      people: [P("c1", sp, "smile", 0, { wave: 0.5 + 0.5 * Math.sin(tt * 9) }), ...men],
      cam: kick(mv(s, f, { pos: Rm(0.1, 2.45, -4.1), look: Rm(0, 1.8, 3.0), fov: 50, roll: 0.03 }, { pos: Rm(0.05, 2.43, -3.95), look: Rm(0, 1.8, 3.0), fov: 50, roll: -0.03 }), f, W(8, "1961"), 0.8),
      subjects: [["the member at the rostrum", head(sp), 0.25], ["the name board", Rm(0, 2.75, ROOM.z1 - 0.1), 0.3]] }; },
  // ...and saluted Sam Wilson as the original Uncle Sam.: closer, at the rostrum: the presiding officer holds the
  // resolution up to the chamber, its line "...salutes Uncle Sam Wilson of Troy, New York..." readable; the name board
  // and a flag behind him (review 3: four flat shots of framed papers in a row: now each paper is held by someone)
  res: (s, f) => { const u = smooth((f - s.a) / (s.b - s.a)), sp = Rm(0, 0.3, ROSTRUM.z + 0.35), camP = Rm(0.1, 2.3, 0.4 + 0.2 * u), d = raiseDoc("c1", sp, camP, "resdoc", 1.5, 0.6, -1, 0.9, "smile");
    return { light: "congress", dof: 0.2, focus: head(sp), key: Rm(0, 3.0, 0), people: [d.person], cards: [d.card],
      cam: kick({ pos: camP, look: add(sp, -0.3, 0.92, 0), fov: 46, roll: 0.03 - 0.05 * u }, f, W(8, "saluted"), 0.8),
      subjects: [["the member at the rostrum", head(sp), 0.25], ["the resolution", d.card.p, 0.05]] }; },
  // But here's the twist.: Sam, close, not so sure now
  twist: (s, f) => ({ light: "yard", dof: 0.6, focus: head(SAM0), shadowR: 25, closeup: true, barrels: stackA(Yd(-12.9, 1.5, 4.8)), people: [P("sam", SAM0, "nervous", -1, { hw: [SAMHAND] })],
    cam: close(s, f, SAM0, 1, W(9, "twist")), subjects: [["Sam", head(SAM0), 0.25]] }),
  // The Wilson story first showed up in print in 1830...: a news crier in the street holds the New-York Gazette up beside
  // his head, its masthead and the ringed "UNCLE SAM" story toward us, calling it out; the masthead sits below the
  // "1830" stamp and the whole sheet above the captions
  gazette: (s, f) => { const u = smooth((f - s.a) / (s.b - s.a)), nb = gY(-5.6, 8.2), camP = Yd(-5.7 + 0.2 * u, 1.45, 5.0 + 0.25 * u), d = raiseDoc("news", nb, camP, "gazette", 1.45, 0.55, 1, 0.85, "smile");
    return { light: "yard", dof: 0.4, focus: d.card.p, shadowR: 25, barrels: walls(camP), people: [d.person], cards: [d.card],
      cam: kick({ pos: camP, look: add(nb, 0.27, 1.45, 0), fov: 44, roll: -0.03 + 0.05 * u }, f, W(9, "1830"), 0.8),
      subjects: [["the newsboy", head(nb), 0.25], ["the newspaper", d.card.p, 0.05]] }; },
  // And historians found "Uncle Sam" in a navy midshipman's diary from 1810...: a historian holds the journal open toward
  // us ("Journal of a Midshipman, U.S. Navy" / "March 24th, 1810 ...uncle Sam, as they call him..."); on "diary" the
  // camera pushes in on the book but stops with the whole spread inside the frame (review 3: the push cut the page)
  diary: (s, f) => { const hp = Rm(2.75, 0, 2.6), camP = Rm(2.85, 1.5, -0.6), d = raiseDoc("hist", hp, camP, "diary", 1.45, 0.62, 1, 1.0, "smile"), k = W(10, "diary");
    return { light: "board", dof: 0.3, focus: d.card.p, key: KEYL, page: "timeline", people: [d.person], cards: [d.card],
      cam: kick(move({ pos: camP, look: add(hp, 0.25, 1.32, 0), fov: 50, roll: 0.03 }, { pos: add(camP, 0.08, -0.02, 0.15), look: add(hp, 0.25, 1.36, 0), fov: 50, roll: -0.03 }, f, k, k + 20, smooth, 0.0008), f, W(10, "1810"), 0.8),
      subjects: [["the historian", head(hp), 0.25], ["the diary", d.card.p, 0.05]] }; },
  // ...2 years before the war even started.: the timeline on the board, the historian at its left edge (in front of the
  // frame, clear of the writing), the camera a little to that side
  timeline: (s, f) => { const u = smooth((f - s.a) / (s.b - s.a)), hp = Rm(MAP.x + 1.75, 0, ROOM.z1 - 0.45), camP = Rm(0.45, 1.7, -1.9 + 0.1 * u);
    return { light: "board", dof: 0, focus: BOARD, page: "timeline", key: KEYL, people: [P("hist", hp, "smile", -1, { hw: [add(hp, -0.6, 1.45, -0.05)] })],
      cam: kick({ pos: camP, look: add(BOARD, 0.28, -0.45, 0), fov: 63, roll: 0.03 - 0.05 * u }, f, W(10, "before"), 0.8),
      subjects: [["the timeline", BOARD, 0.3], ["the historian", head(hp), 0.25]] }; },
  // So Sam Wilson may not have started the name at all.: Sam looks down at the brand on his barrel, thinking
  stuck: (s, f) => { const camP = Yd(-13.05, 1.5, 5.0);
    return { light: "yard", dof: 0.3, focus: head(SAM0), shadowR: 25, barrels: stackA(camP), people: [P("sam", SAM0, "nervous", -1, { hw: [SAMHAND], headTilt: -0.12 })],
      cam: mv(s, f, { pos: camP, look: Yd(-13.5, 1.45, 8.2), fov: 46, roll: -0.04 }, { pos: add(camP, -0.15, 0.05, 0.35), look: Yd(-13.5, 1.45, 8.2), fov: 46, roll: 0.03 }),
      subjects: [["Sam", head(SAM0), 0.25], ["the brand", TOPB, 0.05]] }; },
  // He may just be the man it stuck to.: Sam looks up and smiles
  man: (s, f) => ({ light: "yard", dof: 0.6, focus: head(SAM0), shadowR: 25, closeup: true, barrels: stackA(Yd(-12.9, 1.5, 4.8)), people: [P("sam", SAM0, "smile", 0, { hw: [SAMHAND] })],
    cam: close(s, f, SAM0, -1, W(11, "stuck")), subjects: [["Sam", head(SAM0), 0.25]] }),
  // So was the real Uncle Sam a meat packer... or a joke on a barrel?: the yard from above: the wagon loading, soldiers,
  // Sam at his doors, the walls of barrels
  question: (s, f) => { const u = smooth((f - s.a) / (s.b - s.a)), tt = t(f - s.a), c = gY(0.0, SHOP.z - 3.4), camP = Yd(0.0, 2.3, 3.0), bq = gY(1.15, 8.6), wk = gY(1.15, 9.2), so = gY(-1.2, 9.0), sb = gY(-0.65, 8.7), hq: V3 = add(bq, 0, BH + 0.18, -0.2), sm = gY(0.05, 7.4);
    return { light: "yard", dof: 0, focus: head(sm), shadowR: 30, barrels: [{ p: bq, yaw: faceTo(bq, camP), stamp: true, open: true }, { p: sb, yaw: faceTo(sb, camP), stamp: true }, ...walls(camP)],
      people: [P("sam", sm, "smile", 0, { headTilt: 0.1, hw: [add(sm, 0.1, 1.28, -0.12)] }), P("w1", wk, "smile", -1, { hw: [add(hq, 0.1, 0.05, 0), add(hq, -0.1, 0.05, 0)] }),
        P("s1", so, "laugh", 1, { hw: [add(sb, -0.12, 0.55, -0.45)] })], cards: [{ kind: "ham", p: add(hq, 0, -0.14, -0.02), spin: 0.1, s: 1.2 }],
      cam: { pos: Yd(0.05 - 0.1 * u, 1.7, 2.2 - 0.3 * u), look: Yd(0.0, 0.7, SHOP.z - 3.4), fov: 52, roll: 0.03 - 0.05 * u },
      subjects: [["Sam", head(sm), 0.25], ["the worker", head(wk), 0.25], ["the soldier", head(so), 0.25], ["the brand", add(sb, 0, 0.45, -0.31), 0.05]] }; },
  // loop: back to the opening frame. The subscribe card plays here: Sam right of centre, seen from low down, so the
  // mascot's spot on the left is open sky
  end: (s, f) => { const st = hookSt(0), hold: Cam = { pos: add(SAM0, 1.3, 1.5, -4.6), look: add(SAM0, 0.3, 1.5, 0), fov: 46, roll: 0 };
    return { ...st, barrels: stackA(hold.pos), subjects: [["Sam", head(SAM0), 0.25]], cam: move({ ...hold, pos: add(hold.pos, 0.3, 0.05, -0.4) }, hold, f, s.a, s.a + 20, smooth, 0) }; },
};

/** every shot is hand-held: a slow sway on top of its move (not the loop frames) */
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, loop = s.g === "hook" ? clamp01(f / 20) : 1, sw = SHAKE.sway * 0.0032 * Math.min(d, 60) * loop;
  return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
/** a sideways blur on the cuts that whip */
const WHIP = new Set(["meat", "name", "war", "packing", "stamp", "camp", "ask", "laugh", "artist", "congress", "twist", "diary", "stuck", "question"]);
export const whipAt = (s: ShotDef, f: number) => (WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0);

// ---------------- name tags and stamps (Shorts: nothing important above y = 19 %) ----------------
export type Item = { key: string; kind: "stamp" | "pill" | "call"; text: string; sub?: string; f0: number; f1: number; y: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const DARK = "#2f2a3a", RED = "#e0332e", BLUE = "#2a4a8a";
export const ITEMS = (): Item[] => ([
  { key: "sam", kind: "pill", text: "SAMUEL WILSON", sub: "meat packer, Troy, N.Y.", f0: W(1, "samuel"), f1: B("name"), y: 25, size: 84 },
  { key: "1812", kind: "stamp", text: "1812", f0: W(2, "1812"), f1: B("war"), y: 25, rot: -3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "5000", kind: "stamp", text: "5,000 BARRELS", f0: W(2, "5,000"), f1: B("pack"), y: 25, rot: -3, bg: RED, fg: "#ffffff", size: 120 },
  { key: "ea", kind: "pill", text: "E.A. = ELBERT ANDERSON", sub: "the army's contractor", f0: W(3, "elbert"), f1: W(3, "united"), y: 25, size: 70 },
  { key: "us", kind: "pill", text: "U.S. = UNITED STATES", sub: "the buyer", f0: W(3, "united"), f1: B("ea"), y: 25, size: 70 },
  { key: "6000", kind: "stamp", text: "6,000 SOLDIERS", f0: W(4, "6,000"), f1: B("camp"), y: 25, rot: 3, bg: BLUE, fg: "#ffffff", size: 120 },
  { key: "1917", kind: "stamp", text: "1917", f0: W(7, "century"), f1: B("artist"), y: 25, rot: 3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "flagg", kind: "pill", text: "JAMES MONTGOMERY FLAGG", sub: "the artist", f0: W(7, "used"), f1: B("face"), y: 25, size: 62 },
  { key: "1961", kind: "stamp", text: "1961", f0: W(8, "1961"), f1: B("congress"), y: 25, rot: -3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "1830", kind: "stamp", text: "1830", f0: W(9, "1830"), f1: B("gazette"), y: 25, rot: 3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "1810", kind: "stamp", text: "1810", f0: W(10, "1810"), f1: B("diary"), y: 25, rot: -3, bg: RED, fg: "#ffffff", size: 150 },
] as Item[]).filter((i) => i.f1 > i.f0)
  // every label fits the 1080 px frame with a margin, at its largest pop-in size
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
/** caption words that a label says at the same moment in the same place are left out of the captions: [first frame, end frame) of the words' onsets.
 *  Rule (Daniel, Dec 4): the same words never appear twice on screen. A gold callout that only repeats the caption is not made at all. */
export const CAPTION_MUTE: [number, number][] = [];
void Rm;
