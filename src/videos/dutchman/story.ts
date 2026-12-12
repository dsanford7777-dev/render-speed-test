// The Lost Dutchman Short: every shot's camera, cast and props, frame by frame (house moving camera: nothing is still).
// Cuts come from the narration (timeline.ts), so re-timing the voice re-times the shots. Sets are in place.ts; inside
// each, cameras sit on the -z side looking toward +z (world +x is screen LEFT), unless a shot turns round.
// Non-graphic throughout: Waltz's death is the empty bedside, Ruth is never shown hurt (his empty camp only).
import { Expr } from "../bridge/toon";
import type { Gait } from "../hayes/horse";
import { V3, FPS, Ds, Tn, Rm, Cn, groundY, townY, canyonY, crownY, faceDz, FACE_Z, CROWN_Z, MINE, HOIST, PAD_Y, ROAD_Z, FRONT_Z, TRAIL, JULIA, WALTZ_HOUSE, ROW_Z, FLOOD_Y,
  BED, COUNTER, DESK, MAP, NEEDLE, NEEDLE_H, CAMP } from "./place";
import type { Page } from "./lpaint";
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
  ["hook", 0], ["mountain", W(0, "this") - 2], ["bottom", W(0, "and") - 2],
  ["waltz", A(1)], ["stash", W(1, "stash") - 2], ["dutchman", W(1, "they") - 2], ["never", W(1, "never") - 2],
  ["flood", A(2)], ["julia", Wn(2, "a", 2) - 2],
  ["bedside", A(3)], ["died", W(3, "he") - 2], ["box", W(3, "with") - 2],
  ["sure", A(4)], ["looking", W(4, "she") - 2], ["nothing", W(4, "nothing") - 2], ["maps", W(4, "sold") - 2],
  ["writer", A(5)], ["chronicle", W(5, "san") - 2], ["born", W(5, "and") - 2],
  ["thousands", A(6)],
  ["ruth", A(7)], ["map", W(7, "map") - 2], ["gone", W(7, "never") - 2],
  ["twist", A(8)], ["wrong", W(8, "wrong") - 2], ["volcano", W(8, "it's") - 2],
  ["year", A(9)], ["foot", W(9, "right") - 2],
  ["mammoth", A(10)], ["dry", W(10, "then") - 2],
  ["today", A(11)], ["drive", W(11, "and") - 2], ["up", W(11, "on") - 2],
  ["q", A(12)], ["end", VOICE_END],
];
export const SHOTS: ShotDef[] = CUTS.map(([g, a], i) => ({ id: i + 1, g, a, b: i === CUTS.length - 1 ? TOTAL : CUTS[i + 1][1], k: "3d" as const }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type Ride = { pose: number; mirror: boolean; tilt?: number };
export type Person3 = { who: string; p: V3; expr: Expr; look?: number; headTilt?: number; facing?: -1 | 0 | 1; wave?: number; low?: boolean; extra?: boolean;
  march?: number; hw?: V3[]; s?: number; tilt?: number; mode?: "stand" | "sit";
  /** in the air: no contact shadow */
  air?: boolean;
  /** walking in profile: step phase 0..1; mirror = moving toward -x; carry = a point both hands hold out to */
  side?: { phase: number; mirror: boolean; stride?: number; carry?: V3 }; ride?: Ride };
/** a horse at p (its hooves on the ground), heading yaw (0: toward +x); gait and stride phase; an optional rider */
export type HorseSt = { k: number; p: V3; yaw: number; gait: Gait; phase: number; head?: number; rider?: { who: string; expr: Expr; pose?: number } };
export type Puff = { p: V3; s: number; c: [number, number, number]; a: number; add?: boolean };
export type CardKind = "paper" | "news" | "map";
export type Card = { kind: CardKind; p: V3; spin: number; s: number; flat?: boolean };
export type St3 = {
  light: "day" | "today" | "dusk" | "town" | "storm" | "sick" | "store" | "news" | "geo" | "canyon" | "ctoday";
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number;
  people?: Person3[]; horses?: HorseSt[]; subjects?: [string, V3, number][];
  cards?: Card[]; puffs?: Puff[];
  /** the ore cart's spot (null = hidden; absent = at the dump end of the rails) */
  cart?: V3 | null;
  /** cars on the road (today): position and heading (+1 toward +x, -1 toward -x) */
  cars?: { p: V3; dir: number }[];
  /** gold glints: [where, size] */
  glints?: [V3, number][];
  /** the town: the flood's height over its normal level (absent = no flood) */
  flood?: number;
  /** the room: the wall board's page; the ore box (false = hidden) and where it stands (default: under the bed) */
  page?: Page; box?: boolean; boxAt?: V3;
  /** the canyon: Ruth's camp */
  camp?: boolean;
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
const head = (p: V3, y = 1.55): V3 => add(p, 0, y, 0);
const STRIDE: Record<Gait, number> = { gallop: 6.8, canter: 3.6, trot: 2.9, walk: 1.7, stand: 1 };
/** ground on each set, absolute coordinates in and out */
const gD = (x: number, z: number): V3 => Ds(x, groundY(x, z), z);
const gT = (x: number, z: number): V3 => Tn(x, townY(x, z), z);
const gC = (x: number, z: number): V3 => Cn(x, canyonY(x, z), z);
/** a horse on the desert heading along x (v > 0: toward +x, screen left); its stride phase follows the distance it covers */
const horseD = (k: number, x: number, z: number, v: number, gait: Gait, who: string | null, expr: Expr = "neutral", extra: Partial<HorseSt> = {}): HorseSt =>
  ({ k, p: gD(x, z), yaw: v >= 0 ? 0 : Math.PI, gait, phase: Math.abs(x) / STRIDE[gait] + k * 0.31, rider: who ? { who, expr, pose: 0 } : undefined, ...extra });

// ---------------- places the shots use ----------------
/** the hook: a gold hunter on the trail under the face */
const HOOK_P: V3 = gD(-31, 103);
const FACE_AT = (x: number, up = 0.55): V3 => { const z = FACE_Z + faceDz(x) + (CROWN_Z - FACE_Z) * up; return Ds(x, groundY(x, z), z); };
const HEAD_F: V3 = Ds(MINE[0], PAD_Y + 14, MINE[2]);
const CART_AT = (k: number): V3 => Ds(MINE[0] - 22 + 20 * k, PAD_Y + 0.12, MINE[2] - 4.5);
const cartGlints = (c: V3): [V3, number][] => [[add(c, 0.2, 1.15, 0.1), 0.55], [add(c, -0.35, 1.1, -0.15), 0.4], [add(c, 0.4, 1.08, -0.2), 0.32]];
/** the town: the street's middle, Julia's door, Waltz's adobe */
const ST = (x: number): V3 => gT(x, 1);
const JDOOR: V3 = gT(JULIA[0], ROW_Z - 1.2);
const WH: V3 = Tn(WALTZ_HOUSE[0], 0, WALTZ_HOUSE[2]);
/** the room */
const BEDP: V3 = Rm(BED[0], 0, BED[2]), BOXP: V3 = Rm(BED[0] - 0.15, 0.2, BED[2] - 0.05);
const CTR: V3 = Rm(COUNTER[0], 0.98, COUNTER[2]);
const BOARD: V3 = Rm(MAP.x, MAP.y, 3.49);
const LAMP_K: V3 = Rm(BED[0] + 1.6, 1.2, BED[2]);
/** the canyon: Ruth's camp, the Needle */
const CAMPP: V3 = gC(CAMP[0], CAMP[2]);
const NEEDLE_TOP: V3 = Cn(NEEDLE[0], canyonY(NEEDLE[0], NEEDLE[2]) + NEEDLE_H * 0.3, NEEDLE[2]);
/** the trail: a point k (0..1) along it */
const trailAt = (k: number): V3 => { const n = TRAIL.length - 1, u = clamp01(k) * n, i = Math.min(n - 1, Math.floor(u)), r = u - i, a = TRAIL[i], b = TRAIL[i + 1]; return gD(a[0] + (b[0] - a[0]) * r, a[2] + (b[2] - a[2]) * r); };

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // Gold hunters have searched...: a hiker on the trail, close, the cliff towering behind (frame 0 = frames 1..14: a creep)
  hook: (s, f) => hookSt(f),
  // ...this mountain...: crane up the face, the light hard on the ribs of rock
  mountain: (s, f) => ({ light: "day", dof: 0, focus: FACE_AT(-14, 0.7), shadowR: 260, cart: null,
    cam: mv(s, f, { pos: Ds(-6, 14, 30), look: FACE_AT(-14, 0.2), fov: 52, roll: 0.04 }, { pos: Ds(-10, 34, 50), look: FACE_AT(-14, 0.95), fov: 50, roll: -0.03 }),
    subjects: [["the mountain", FACE_AT(-14, 0.7), 20]] }),
  // ...and the real gold was at the bottom: whip down to the foot: the mine, ore glinting in the cart
  bottom: (s, f) => { const c = CART_AT(0.9);
    return { light: "day", dof: 0, focus: c, cart: c, glints: cartGlints(c).map(([p, g]) => [p, g * 3] as [V3, number]), shadowR: 120,
      cam: kick(snap(add(c, -10, 7, -28), add(c, 0, 3.5, 0), f, s.a, { fov: 54, roll: -0.05 }, 1.4, 6), f, W(0, "bottom"), 0.9),
      subjects: [["the ore cart", add(c, 0, 0.9, 0), 0.8], ["the headframe", HEAD_F, 3]] }; },
  // You see, an old German prospector in Phoenix named Jacob Waltz: the street, Waltz walking, the camera tracking him
  waltz: (s, f) => { const u = t(f - s.a), x = 10 + 0.9 * u, p = ST(x);
    return { light: "town", dof: 0, focus: head(p), people: [walker("waltz", p[0], p[1], p[2], 0.9, 0, "neutral", { side: { phase: (u * 0.56) % 1, mirror: false, stride: 0.6 } })],
      cam: { pos: add(p, -0.6, 1.1, -6.0), look: add(p, 0.3, 1.5, 3), fov: 50, roll: 0.04 - 0.06 * smooth(u / 2) },
      subjects: [["Waltz", head(p), 0.3]] }; },
  // ...had a stash of rich gold ore: the store, his box of ore on the counter, gold glinting, Waltz behind it
  stash: (s, f) => { const bx = add(CTR, 0.1, 0, 0.05), wp = Rm(COUNTER[0] + 0.1, 0, COUNTER[2] + 0.75);
    return { light: "store", dof: 0.7, focus: add(bx, 0, 0.18, 0), boxAt: bx, glints: [[add(bx, 0.05, 0.22, -0.05), 0.22], [add(bx, -0.12, 0.2, 0.02), 0.16]], key: Rm(2, 2.4, 0),
      people: [P("waltz", wp, "smile_closed", 0, { hw: [add(bx, 0.32, 0.12, 0)] })],
      cam: kick(snap(add(bx, -0.3, 0.75, -1.9), add(bx, 0.05, 0.55, 0.5), f, s.a, { fov: 50, roll: 0.05 }, 1.6, 6), f, W(1, "gold"), 0.7),
      subjects: [["the ore", add(bx, 0, 0.18, 0), 0.25], ["Waltz", head(wp), 0.25]] }; },
  // They called him the Dutchman: on the street two townsfolk lean together and watch him go by
  dutchman: (s, f) => { const u = t(f - s.a), w0 = add(ST(13.6 + 0.8 * u), 0, 0, 0.6), a = gT(15.4, 4.2), b = gT(16.4, 4.8), mid = L3(a, w0, 0.5);
    return { light: "town", dof: 0.4, focus: L3(head(a), head(w0), 0.5),
      people: [P("townA", a, "smile_closed", -1, { headTilt: 0.08 }), P("townB", b, "grin", -1, { headTilt: -0.06 }), walker("waltz", w0[0], w0[1], w0[2], 0.8, 0, "neutral", { side: { phase: (u * 0.5) % 1, mirror: false, stride: 0.55 } })],
      cam: mv(s, f, { pos: add(mid, 0.4, 1.0, -8.2), look: add(mid, 0.2, 1.4, 0), fov: 50, roll: -0.04 }, { pos: add(mid, 0.1, 1.05, -7.4), look: add(mid, 0.1, 1.4, 0), fov: 50, roll: 0.03 }),
      subjects: [["the townsfolk", head(a), 0.3], ["Waltz", head(w0), 0.4]] }; },
  // ...and he never said where it came from: Waltz close, a sly closed smile, eyes to the side
  never: (s, f) => { const p = ST(18);
    return { light: "town", dof: 0.9, closeup: true, focus: head(p), people: [P("waltz", p, "smile_closed", 1, { headTilt: 0.06 })],
      cam: kick(snap(add(p, -0.3, 1.32, -2.4), add(p, 0, 1.45, 0), f, s.a, { fov: 46, roll: -0.05 }, 1.5, 6), f, W(1, "never"), 0.5),
      subjects: [["Waltz", head(p), 0.2]] }; },
  // In 1891, a flood wrecked his home: the storm; the Salt River over its banks round Waltz's adobe, the water rising
  flood: (s, f) => { const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
    return { light: "storm", dof: 0, focus: add(WH, 0, 1.6, 0), flood: -0.5 + 0.75 * smooth(u * 1.2),
      puffs: rain(f, add(WH, 0, 3, -4), 30),
      cam: mv(s, f, { pos: add(WH, -6, 4.0, -16), look: add(WH, 0, 1.2, 3), fov: 52, roll: 0.05 }, { pos: add(WH, -5, 2.6, -13), look: add(WH, 0, 1.4, 3), fov: 52, roll: -0.03 }),
      subjects: [["Waltz's adobe", add(WH, 0, 1.8, 0), 2]] }; },
  // A neighbor, Julia Thomas, took him in: at her door in the rain, her arm round the soaked old man
  julia: (s, f) => { const jp = add(JDOOR, -0.35, 0, -0.6), wp = add(JDOOR, 0.35, 0, -0.9);
    return { light: "storm", dof: 0.6, focus: L3(head(jp), head(wp), 0.5), puffs: rain(f, add(JDOOR, 0, 2.5, -3), 16),
      people: [P("julia", jp, "nervous", 1, { hw: [add(wp, -0.12, 1.35, 0)] }), P("waltz", wp, "pained", -1, { headTilt: 0.1 })],
      cam: mv(s, f, { pos: add(JDOOR, -0.4, 1.15, -4.0), look: add(JDOOR, 0.05, 1.15, 0), fov: 50, roll: -0.04 }, { pos: add(JDOOR, -0.3, 1.15, -3.6), look: add(JDOOR, 0.05, 1.15, 0), fov: 50, roll: 0.03 }),
      subjects: [["Julia", head(jp), 0.25], ["Waltz", head(wp), 0.25]] }; },
  // That October...: the sickroom at night, the lamp; Waltz propped up in bed, Julia at his side
  bedside: (s, f) => { const wp = add(BEDP, 0.45, 0.42, 0.05), jp = add(BEDP, 1.15, 0, -0.75);
    return { light: "sick", dof: 0.7, focus: L3(head(wp, 0.85), head(jp), 0.5), key: LAMP_K,
      people: [P("waltz", wp, "pained", -1, { mode: "sit", headTilt: 0.12 }), P("julia", jp, "nervous", -1)],
      cam: mv(s, f, { pos: add(BEDP, 0.9, 1.35, -4.6), look: add(BEDP, 0.85, 1.0, 0), fov: 54, roll: 0.04 }, { pos: add(BEDP, 0.95, 1.3, -4.2), look: add(BEDP, 0.85, 1.0, 0), fov: 54, roll: -0.03 }),
      subjects: [["Waltz", head(wp, 0.85), 0.25], ["Julia", head(jp), 0.25]] }; },
  // ...he died...: the lamp, Julia by the empty bedside, head bowed; his hat on the bedpost (nothing else shown)
  died: (s, f) => { const jp = add(BEDP, 1.1, 0, -0.75);
    return { light: "sick", dof: 0.8, focus: head(jp), key: LAMP_K, people: [P("julia", jp, "stern", -1, { headTilt: 0.2 })],
      cam: mv(s, f, { pos: add(jp, -0.9, 1.3, -2.6), look: add(jp, -0.2, 1.3, 0), fov: 48, roll: -0.04 }, { pos: add(jp, -0.7, 1.32, -2.3), look: add(jp, -0.2, 1.32, 0), fov: 48, roll: 0.03 }),
      subjects: [["Julia", head(jp), 0.25]] }; },
  // ...with a box of gold ore under his bed: snap low under the bed, the candle box of ore glowing in the lamplight
  box: (s, f) => ({ light: "sick", dof: 0.7, focus: BOXP, key: LAMP_K, glints: [[add(BOXP, 0.06, 0.03, -0.04), 0.2], [add(BOXP, -0.12, 0.02, 0.05), 0.15], [add(BOXP, 0.15, 0.0, 0.08), 0.12]],
    cam: kick(snap(add(BOXP, -0.15, 0.32, -1.25), add(BOXP, 0.02, 0.0, 0), f, s.a, { fov: 50, roll: 0.06 }, 1.7, 6), f, W(3, "gold"), 0.6),
    subjects: [["the box of ore", BOXP, 0.15]] }),
  // Julia was sure he had a secret mine in the Superstition Mountains: Julia on the plain, the mountain towering behind her
  sure: (s, f) => { const jp = gD(-80, 40);
    return { light: "day", dof: 0.2, focus: head(jp), cart: null, people: [P("julia", jp, "stern", 1, { headTilt: -0.05 })],
      cam: mv(s, f, { pos: add(jp, -0.5, 0.9, -4.6), look: add(jp, -0.4, 2.5, 8), fov: 56, roll: 0.04 }, { pos: add(jp, -0.4, 0.9, -4.1), look: add(jp, -0.4, 2.5, 8), fov: 56, roll: -0.03 }),
      subjects: [["Julia", head(jp), 0.25], ["the mountain", FACE_AT(-80, 0.4), 20]] }; },
  // She went looking.: Julia and the Petrasch brothers ride across the desert toward the mountain
  looking: (s, f) => { const u = t(f - s.a), x = -60 - 1.8 * u, z = 20;
    return { light: "day", dof: 0, focus: gD(x + 3.4, z), cart: null,
      horses: [horseD(0, x, z, -1.8, "walk", "julia", "stern"), horseD(1, x + 3.4, z - 1.6, -1.8, "walk", "rhine", "neutral"), horseD(2, x + 6.8, z, -1.8, "walk", "herman", "neutral")],
      cam: { pos: add(gD(x + 3.4, z), 0, 2.4, -16.5), look: add(gD(x + 3.4, z), 0, 3.4, 10), fov: 52, roll: -0.04 + 0.06 * smooth(u / 2) },
      subjects: [["Julia's party", add(gD(x + 3.4, z), 0, 2.4, 0), 1.2]] }; },
  // Nothing.: the three of them on foot among the boulders under the face, hands on hips, looking about
  nothing: (s, f) => { const a = gD(-70, 128), b = gD(-68.6, 129.2), c = gD(-71.5, 129.6);
    return { light: "day", dof: 0.3, focus: head(a), cart: null,
      people: [P("julia", a, "stern", 1), P("rhine", b, "nervous", -1), P("herman", c, "neutral", 1)],
      cam: mv(s, f, { pos: add(a, 0, 1.4, -6.4), look: add(a, 0, 2.4, 6), fov: 56, roll: 0.05 }, { pos: add(a, 0, 1.6, -7.2), look: add(a, 0, 2.6, 6), fov: 56, roll: -0.03 }),
      subjects: [["Julia", head(a), 0.3]] }; },
  // So she sold maps to it instead.: the store; Julia hands a map across the counter to a customer
  maps: (s, f) => { const jp = Rm(COUNTER[0] + 0.4, 0, COUNTER[2] + 0.75), cp = Rm(COUNTER[0] - 0.8, 0, COUNTER[2] - 0.5), mp = add(CTR, -0.15, 0.32, -0.05);
    return { light: "store", dof: 0.6, focus: mp, key: Rm(2, 2.4, 0), box: false,
      people: [P("julia", jp, "grin", -1, { hw: [add(mp, 0.2, 0.0, 0)] }), P("customer", cp, "grin", 1, { hw: [add(mp, -0.2, -0.02, 0)] })],
      cards: [{ kind: "map", p: mp, spin: 0.06, s: 1.1 }],
      cam: kick(mv(s, f, { pos: add(mp, -0.3, 0.35, -3.5), look: add(mp, -0.3, 0.3, 0.5), fov: 56, roll: -0.05 }, { pos: add(mp, -0.3, 0.35, -3.1), look: add(mp, -0.3, 0.3, 0.5), fov: 56, roll: 0.03 }), f, W(4, "maps"), 0.6),
      subjects: [["the map", mp, 0.12], ["Julia", head(jp), 0.25]] }; },
  // Then a writer with a taste for tall tales: the newspaper office, Bicknell at his desk, grinning as he writes
  writer: (s, f) => { const bp = Rm(DESK[0], 0.36, DESK[2] + 0.62); // on the chair: chin clear of the desk top
    return { light: "news", dof: 0.7, focus: head(bp, 0.85), page: "chronicle", key: Rm(0, 2.4, 1),
      people: [P("bicknell", bp, "grin", 0, { mode: "sit", hw: [Rm(DESK[0] + 0.05, 0.84, DESK[2] - 0.05)] })],
      cam: mv(s, f, { pos: add(bp, -1.3, 1.25, -2.6), look: add(bp, 0.15, 0.9, 0), fov: 52, roll: 0.05 }, { pos: add(bp, -1.0, 1.2, -2.2), look: add(bp, 0.15, 0.9, 0), fov: 52, roll: -0.03 }),
      subjects: [["Bicknell", head(bp, 0.85), 0.25]] }; },
  // ...put the story in the San Francisco Chronicle: the page on the wall board, close
  chronicle: (s, f) => ({ light: "news", dof: 0.5, focus: BOARD, page: "chronicle", key: Rm(0, 2.4, 1),
    cam: kick(snap(add(BOARD, 0.05, -0.1, -5.5), add(BOARD, 0, -0.1, 0), f, s.a, { fov: 48, roll: -0.03 }, 1.3, 6), f, W(5, "chronicle"), 0.7),
    subjects: [["the story", BOARD, 0.4]] }),
  // And the Lost Dutchman Mine was born.: the mountain at sunset, glowing
  born: (s, f) => ({ light: "dusk", dof: 0, focus: FACE_AT(10, 0.8), shadowR: 260, cart: null,
    cam: mv(s, f, { pos: Ds(30, 3, -120), look: FACE_AT(10, 0.55), fov: 46, roll: 0.03 }, { pos: Ds(26, 8, -96), look: FACE_AT(10, 0.62), fov: 44, roll: -0.02 }),
    subjects: [["the mountain", FACE_AT(10, 0.8), 20]] }),
  // Since then, thousands have climbed these peaks: searchers of every era on the trail, one behind another
  thousands: (s, f) => { const u = t(f - s.a), k0 = 0.05 + 0.01 * u, who = ["pros", "hunter", "hiker2", "hiker", "hiker3"];
    const ps = who.map((w, i) => trailAt(k0 + i * 0.011));
    return { light: "day", dof: 0.2, focus: head(ps[2]), cart: null,
      people: ps.map((p, i) => walker(who[i], p[0], p[1], p[2], -0.01, 0, i % 2 ? "stern" : "neutral", { side: { phase: (u * 0.7 + i * 0.27) % 1, mirror: true, stride: 0.6 } })),
      cam: mv(s, f, { pos: add(ps[2], 1.5, 1.8, -11), look: add(ps[2], 0.2, 2.2, 0), fov: 54, roll: 0.05 }, { pos: add(ps[2], 1.0, 2.6, -10.4), look: add(ps[2], 0.1, 2.2, 0), fov: 54, roll: -0.03 }),
      subjects: [["the searchers", head(ps[2]), 2]] }; },
  // In 1931, one of them, Adolph Ruth...: inside the range, his camp, Ruth with his cane, the Needle behind
  ruth: (s, f) => { const rp = add(CAMPP, -1.2, 0, -2.6);
    return { light: "canyon", dof: 0.3, focus: head(rp), camp: true, people: [P("ruth", rp, "stern", 1, { hw: [add(rp, 0.42, 0.9, -0.05)] })],
      cam: mv(s, f, { pos: add(rp, -1.6, 0.9, -6.2), look: add(rp, -0.3, 2.6, 6), fov: 50, roll: 0.04 }, { pos: add(rp, -1.3, 1.0, -5.4), look: add(rp, -0.3, 2.6, 6), fov: 50, roll: -0.03 }),
      subjects: [["Ruth", head(rp), 0.25], ["Weaver's Needle", NEEDLE_TOP, 30]] }; },
  // ...walked in with a map...: close: the map in his hands
  map: (s, f) => { const rp = add(CAMPP, -1.2, 0, -2.6), mp = add(rp, 0.05, 1.05, -0.28);
    return { light: "canyon", dof: 0.8, focus: mp, camp: true, people: [P("ruth", rp, "stern", 0, { hw: [add(mp, 0.28, -0.02, -0.02), add(mp, -0.28, -0.02, -0.02)] })],
      cards: [{ kind: "map", p: mp, spin: -0.05, s: 1.0 }],
      cam: kick(mv(s, f, { pos: add(mp, -0.3, 0.05, -1.95), look: add(mp, 0, 0.03, 0), fov: 50, roll: 0.05 }, { pos: add(mp, -0.26, 0.05, -1.85), look: add(mp, 0, 0.03, 0), fov: 50, roll: -0.03 }), f, W(7, "map"), 0.6),
      subjects: [["the map", mp, 0.12]] }; },
  // ...and never walked out.: the camp, empty; the tent, the cold fire ring, the canyon going on to the Needle
  gone: (s, f) => ({ light: "canyon", dof: 0, focus: add(CAMPP, 2, 1, 2), camp: true,
    cam: mv(s, f, { pos: add(CAMPP, -4, 2.2, -10), look: add(CAMPP, 2, 1.4, 4), fov: 54, roll: -0.04 }, { pos: add(CAMPP, -2.5, 2.6, -8.5), look: add(CAMPP, 2, 1.6, 4), fov: 54, roll: 0.03 }),
    subjects: [["the empty camp", add(CAMPP, 3, 0.7, 1), 1.4]] }),
  // But here's the twist. Geologists say...: a geologist at the foot of the face taps the rock with a hammer
  twist: (s, f) => { const gp = gD(-74, 125);
    return { light: "today", dof: 0.3, focus: head(gp), cart: null, people: [P("geo", gp, "stern", 1, { headTilt: -0.12 })],
      cam: mv(s, f, { pos: add(gp, -0.6, 1.1, -3.4), look: add(gp, -0.3, 1.9, 4), fov: 56, roll: 0.05 }, { pos: add(gp, -0.5, 1.15, -3.0), look: add(gp, -0.3, 1.9, 4), fov: 56, roll: -0.03 }),
      subjects: [["the geologist", head(gp), 0.25]] }; },
  // ...this mountain is the wrong kind of rock for rich gold: up the face from its foot, the banded ash rock
  wrong: (s, f) => { const fp = FACE_AT(-60, 0.15);
    return { light: "today", dof: 0, focus: fp, cart: null, shadowR: 200,
      cam: kick(mv(s, f, { pos: add(fp, 4, -6, -36), look: add(fp, 0, 10, 0), fov: 58, roll: -0.06 }, { pos: add(fp, 3, -5, -30), look: add(fp, 0, 24, 0), fov: 58, roll: 0.04 }), f, W(8, "wrong"), 0.8),
      subjects: [["the rock face", add(fp, 0, 12, 0), 8]] }; },
  // It's what's left of ancient volcanoes.: the geologist's office, the cross-section on the board
  volcano: (s, f) => ({ light: "geo", dof: 0.5, focus: BOARD, page: "volcano", key: Rm(0, 2.4, 1),
    cam: kick(mv(s, f, { pos: add(BOARD, 0.1, -0.45, -5.6), look: add(BOARD, 0, -0.45, 0), fov: 50, roll: 0.04 }, { pos: add(BOARD, 0.05, -0.45, -5.2), look: add(BOARD, 0, -0.45, 0), fov: 50, roll: -0.03 }), f, W(8, "volcanoes"), 0.6),
    subjects: [["the board", BOARD, 0.4]] }),
  // About a year after the Dutchman died, miners struck gold right at the foot of the mountain: Goldfield, 1892;
  // miners at the shaft, the cart full of ore, gold glinting
  year: (s, f) => { const c = CART_AT(0.55), m1 = Ds(c[0] + 1.15, PAD_Y, c[2] - 0.9), m2 = Ds(c[0] - 1.15, PAD_Y, c[2] - 0.7);
    return { light: "day", dof: 0.4, focus: L3(head(m1), add(c, 0, 1, 0), 0.5), cart: c, glints: cartGlints(c),
      people: [P("miner1", m1, "grin", -1, { hw: [add(c, 0.55, 1.05, -0.35)] }), P("miner2", m2, "laugh", 1)],
      cam: mv(s, f, { pos: add(c, 0.1, 1.5, -6.8), look: add(c, 0.1, 1.25, 0), fov: 54, roll: -0.05 }, { pos: add(c, 0.1, 1.45, -6.2), look: add(c, 0.1, 1.25, 0), fov: 54, roll: 0.04 }),
      subjects: [["the miners", head(m1), 0.3], ["the ore", add(c, 0, 1.0, 0), 0.6]] }; },
  // ...right at the foot of the mountain: crane up and back: the headframe small at the foot of the towering face
  foot: (s, f) => ({ light: "day", dof: 0, focus: HEAD_F, cart: CART_AT(0.55), shadowR: 260,
    cam: mv(s, f, { pos: Ds(MINE[0] - 18, PAD_Y + 6, MINE[2] - 40), look: add(HEAD_F, 0, 4, 20), fov: 54, roll: 0.04 }, { pos: Ds(MINE[0] - 26, PAD_Y + 20, MINE[2] - 84), look: add(HEAD_F, -8, 24, 70), fov: 56, roll: -0.03 }),
    subjects: [["the mine", HEAD_F, 3]] }),
  // The Mammoth Mine dug out over $3 million: the full cart rolls along the rails, miners pushing, glints
  mammoth: (s, f) => { const u = clamp01(t(f - s.a) / 3), c = CART_AT(0.95 - 0.5 * u), m1 = add(c, 1.3, PAD_Y - c[1], -0.2);
    return { light: "day", dof: 0.3, focus: add(c, 0, 1, 0), cart: c, glints: cartGlints(c),
      people: [walker("miner3", m1[0], c[1] - 0.12, c[2] - 0.75, -0.01, 0, "grin", { side: { phase: (u * 2) % 1, mirror: true, stride: 0.5, carry: add(c, 0.6, 0.85, -0.3) } })],
      cam: { pos: add(c, -3.2, 1.6, -6.4), look: add(c, 0.2, 1.2, 0), fov: 52, roll: -0.04 + 0.06 * smooth(u) },
      subjects: [["the ore cart", add(c, 0, 1.0, 0), 0.6]] }; },
  // ...then ran dry.: dusk; the mine quiet, the cart standing empty at the end of the rails
  dry: (s, f) => ({ light: "dusk", dof: 0.2, focus: HEAD_F, cart: CART_AT(0.2),
    cam: mv(s, f, { pos: add(HEAD_F, -14, -8, -26), look: add(HEAD_F, 0, -6, 0), fov: 52, roll: 0.04 }, { pos: add(HEAD_F, -12, -7, -22), look: add(HEAD_F, 0, -5, 0), fov: 52, roll: -0.03 }),
    subjects: [["the headframe", HEAD_F, 3]] }),
  // Today, a ghost town called Goldfield sits there.: today: the false fronts, the sign, the headframe behind
  today: (s, f) => ({ light: "today", dof: 0, focus: Ds(86, groundY(86, ROAD_Z + 7) + 3.6, ROAD_Z + 7), cart: CART_AT(0.2),
    cam: mv(s, f, { pos: Ds(80, 3.4, ROAD_Z - 16), look: Ds(86, 5.0, ROAD_Z + 14), fov: 56, roll: 0.04 }, { pos: Ds(83, 3.2, ROAD_Z - 13), look: Ds(86, 5.2, ROAD_Z + 14), fov: 56, roll: -0.03 }),
    subjects: [["the ghost town sign", Ds(86, groundY(86, ROAD_Z + 7.5) + 3.6, ROAD_Z + 7.5), 2]] }),
  // And gold hunters drive right past it...: a car on the road, the camera racing alongside, the town sliding by
  drive: (s, f) => { const u = t(f - s.a), x = 110 - 16 * u, cp = Ds(x, groundY(x, ROAD_Z - 2), ROAD_Z - 2);
    return { light: "today", dof: 0, focus: add(cp, 0, 1, 0), cart: CART_AT(0.2), cars: [{ p: cp, dir: -1 }],
      cam: { pos: add(cp, 3.5, 1.6, -9), look: add(cp, -2.5, 2.4, 6), fov: 54, roll: -0.04 },
      subjects: [["the car", add(cp, 0, 1.1, 0), 1.6]] }; },
  // ...on their way up.: hikers starting up the trail, the ghost town small below and behind
  up: (s, f) => { const u = t(f - s.a), a = trailAt(0.12 + 0.012 * u), b = trailAt(0.095 + 0.012 * u);
    return { light: "today", dof: 0.2, focus: head(a), cart: null,
      people: [walker("hiker", a[0], a[1], a[2], -0.01, 0, "grin", { side: { phase: (u * 0.8) % 1, mirror: true, stride: 0.6 } }), walker("hiker3", b[0], b[1], b[2], -0.01, 0, "neutral", { side: { phase: (u * 0.8 + 0.4) % 1, mirror: true, stride: 0.6 } })],
      cam: mv(s, f, { pos: add(L3(a, b, 0.5), 1.0, 1.5, -8.5), look: add(L3(a, b, 0.5), 0, 3.4, 12), fov: 56, roll: 0.05 }, { pos: add(L3(a, b, 0.5), 0.8, 2.2, -8.0), look: add(L3(a, b, 0.5), 0, 4.4, 14), fov: 56, roll: -0.03 }),
      subjects: [["the hikers", head(a), 0.6]] }; },
  // So... where do you think the Dutchman's gold really came from?: Waltz behind the counter, the box of ore, a sly look
  q: (s, f) => { const bx = add(CTR, 0.1, 0, 0.05), wp = Rm(COUNTER[0] + 0.1, 0, COUNTER[2] + 0.75);
    return { light: "store", dof: 0.7, closeup: true, focus: head(wp), boxAt: bx, glints: [[add(bx, 0.05, 0.22, -0.05), 0.2]], key: Rm(2, 2.4, 0),
      people: [P("waltz", wp, "smile_closed", 0, { headTilt: -0.06, hw: [add(bx, 0.32, 0.12, 0)] })],
      cam: mv(s, f, { pos: add(wp, -0.4, 1.45, -2.9), look: add(wp, 0, 1.3, 0), fov: 48, roll: 0.04 }, { pos: add(wp, -0.3, 1.45, -2.5), look: add(wp, 0, 1.32, 0), fov: 48, roll: -0.03 }),
      subjects: [["Waltz", head(wp), 0.2], ["the ore", add(bx, 0, 0.18, 0), 0.25]] }; },
  // loop: back to the opening frame on the trail (the subscribe card plays here: the hiker is held to the right)
  end: (s, f) => { const st = hookSt(0), c0 = st.cam, hold: Cam = { ...c0, pos: add(c0.pos, 1.4, 0.3, -1.6), look: add(c0.look, 1.2, 0.2, 0) };
    return { ...st, cam: f < s.b - 10 ? move({ ...hold, pos: add(hold.pos, 0.3, 0.1, -0.4) }, hold, f, s.a, s.a + 20, smooth, 0) : move(hold, c0, f, s.b - 10, s.b - 3, smooth, 0) }; },
};
/** rain: streaks falling past the camera (puff sprites, grey, thin) */
function rain(f: number, c: V3, n: number): { p: V3; s: number; c: [number, number, number]; a: number }[] {
  const out: { p: V3; s: number; c: [number, number, number]; a: number }[] = [];
  for (let i = 0; i < n; i++) { const r1 = (Math.sin(i * 12.9898) * 43758.5453) % 1, r2 = (Math.sin(i * 78.233) * 43758.5453) % 1, y = ((-(f * 0.45 + i * 1.7)) % 6 + 6) % 6;
    out.push({ p: [c[0] + 8 * (Math.abs(r1) - 0.5), c[1] + y - 3, c[2] + 6 * (Math.abs(r2) - 0.5)], s: 0.12, c: [0.85, 0.88, 0.95], a: 0.35 }); }
  return out;
}
/** frame 0: a gold hunter on the trail under the face, three-quarter to camera, the cliff towering behind */
function hookSt(f: number): St3 {
  const p = HOOK_P, c0: Cam = { pos: add(p, -1.2, 1.0, -3.3), look: add(p, -0.3, 1.46, 0), fov: 60, roll: 0.03 };
  return { light: "today", dof: 0.4, focus: head(p), cart: null, closeup: true,
    people: [P("hiker2", p, "grin", 1, { headTilt: -0.08, hw: [add(p, 0.4, 1.05, -0.3)] })], cards: [{ kind: "map", p: add(p, 0.38, 1.12, -0.32), spin: 0.1, s: 0.9 }],
    cam: move(c0, { ...c0, pos: L3(c0.pos, c0.look, 0.04) }, f, 0, 14, smooth, 0), subjects: [["the gold hunter", head(p), 0.25]] };
}
/** the house kit, for the long-form */
export { clamp01, smooth, expo, L3, move, orb, orbit, snap, kick, t as secs, P, walker, horseD, add, head, hookSt, gD, gT, gC, FACE_AT, HEAD_F, CART_AT, cartGlints, ST, JDOOR, WH, BEDP, BOXP, CTR, BOARD, LAMP_K, CAMPP, NEEDLE_TOP, trailAt, rain };

/** every shot is hand-held: a slow sway on top of its move (not the loop frames) */
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, loop = s.g === "hook" ? clamp01(f / 20) : s.g === "end" ? clamp01((TOTAL - 3 - f) / 20) : 1, sw = SHAKE.sway * 0.0032 * Math.min(d, 60) * loop;
  return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
/** a sideways blur on the cuts that whip */
const WHIP = new Set(["mountain", "waltz", "flood", "bedside", "looking", "writer", "thousands", "ruth", "twist", "year", "today", "q"]);
export const whipAt = (s: ShotDef, f: number) => (WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0);

// ---------------- name tags and stamps (Shorts: nothing important above y = 19 %) ----------------
export type Item = { key: string; kind: "stamp" | "pill" | "call"; text: string; sub?: string; f0: number; f1: number; y: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
export const ITEMS = (): Item[] => ([
  { key: "100", kind: "stamp", text: "100+ YEARS", f0: W(0, "100"), f1: B("mountain"), y: 26, rot: -4, bg: "#2f2a3a", fg: "#ffffff", size: 130 },
  { key: "bottom", kind: "call", text: "THE REAL GOLD", f0: W(0, "real"), f1: B("bottom"), y: 24, fg: "#ffd166", size: 110 },
  { key: "phx", kind: "pill", text: "PHOENIX, ARIZONA", sub: "the 1880s", f0: W(1, "phoenix"), f1: B("waltz"), y: 22, size: 70 },
  { key: "jw", kind: "pill", text: "JACOB WALTZ", sub: "\"the Dutchman\" (he was German)", f0: W(1, "they"), f1: B("dutchman"), y: 22, size: 84 },
  { key: "where", kind: "call", text: "WHERE FROM?", f0: W(1, "never"), f1: B("never"), y: 24, fg: "#ffd166", size: 120 },
  { key: "1891", kind: "stamp", text: "FLOOD · 1891", f0: W(2, "flood"), f1: B("flood"), y: 26, rot: 4, bg: "#2f2a3a", fg: "#ffffff", size: 120 },
  { key: "julia", kind: "pill", text: "JULIA THOMAS", sub: "his neighbor", f0: W(2, "julia"), f1: B("julia"), y: 22, size: 84 },
  { key: "box", kind: "stamp", text: "GOLD UNDER THE BED", f0: W(3, "gold"), f1: B("box"), y: 26, rot: -4, bg: "#e0a32e", fg: "#1e1a22", size: 92 },
  { key: "sup", kind: "pill", text: "SUPERSTITION MOUNTAINS", sub: "east of Phoenix", f0: W(4, "superstition"), f1: B("sure"), y: 22, size: 60 },
  { key: "nothing", kind: "stamp", text: "NOTHING", f0: W(4, "nothing"), f1: B("nothing"), y: 26, rot: 4, bg: "#e0332e", fg: "#ffffff", size: 140 },
  { key: "maps", kind: "stamp", text: "MAPS FOR SALE", f0: W(4, "maps"), f1: B("maps"), y: 26, rot: -4, bg: "#2f9a57", fg: "#ffffff", size: 110 },
  { key: "sfc", kind: "pill", text: "SAN FRANCISCO CHRONICLE", sub: "January 13, 1895", f0: W(5, "san"), f1: B("chronicle"), y: 22, size: 56 },
  { key: "ldm", kind: "call", text: "THE LOST DUTCHMAN MINE", f0: W(5, "lost"), f1: B("born"), y: 24, fg: "#ffd166", size: 84 },
  { key: "k", kind: "stamp", text: "THOUSANDS", f0: W(6, "thousands"), f1: B("thousands"), y: 26, rot: 4, bg: "#2f2a3a", fg: "#ffffff", size: 130 },
  { key: "ruth", kind: "pill", text: "ADOLPH RUTH", sub: "1931", f0: W(7, "adolph"), f1: B("ruth"), y: 22, size: 84 },
  { key: "gone", kind: "stamp", text: "NEVER CAME BACK", f0: W(7, "never"), f1: B("gone"), y: 26, rot: -4, bg: "#2f2a3a", fg: "#ffffff", size: 104 },
  { key: "wrong", kind: "call", text: "WRONG ROCK FOR GOLD", f0: W(8, "wrong"), f1: B("wrong"), y: 24, fg: "#ff6a5a", size: 92 },
  { key: "volc", kind: "call", text: "ANCIENT VOLCANOES", f0: W(8, "ancient"), f1: B("volcano"), y: 22, fg: "#ffd166", size: 96 },
  { key: "gf", kind: "pill", text: "1892 · GOLD STRIKE", sub: "at the foot of the mountain", f0: W(9, "miners"), f1: B("year"), y: 22, size: 70 },
  { key: "3m", kind: "stamp", text: "$3,000,000+", f0: W(10, "3"), f1: B("mammoth"), y: 26, rot: 4, bg: "#e0a32e", fg: "#1e1a22", size: 130 },
  { key: "dry", kind: "stamp", text: "RAN DRY", f0: W(10, "dry"), f1: B("dry"), y: 26, rot: -4, bg: "#2f2a3a", fg: "#ffffff", size: 140 },
  { key: "today", kind: "pill", text: "GOLDFIELD TODAY", sub: "a ghost town", f0: W(11, "goldfield"), f1: B("today"), y: 22, size: 84 },
  { key: "q", kind: "call", text: "MOUNTAIN OR BOTTOM?", f0: W(12, "where"), f1: B("q"), y: 54, fg: "#ffd166", size: 92 },
] as Item[]).filter((i) => i.f1 > i.f0);
void crownY; void HOIST; void FLOOD_Y; void orbit; void gC;
