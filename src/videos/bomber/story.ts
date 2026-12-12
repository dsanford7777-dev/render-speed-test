// The Bomber Mountain Short: every shot's camera, cast and props, frame by frame (house moving camera: nothing is still).
// Cuts come from the narration (timeline.ts), so re-timing the voice re-times the shots. Sets are in place.ts; inside
// each, cameras sit on the -z side looking toward +z (world +x is screen LEFT), unless a shot turns round.
// Non-graphic throughout: the crash itself is never shown, nobody is shown hurt, the wreck is seen among the rocks.
import * as THREE from "three";
import { Expr } from "../bridge/toon";
import type { Gait } from "../hayes/horse";
import type { PlanePose, Skin } from "./b17";
import { B17 } from "./b17";
import { V3, FPS, Pk, Fd, Rm, Sk, peakY, fineY, WRECK_X, WRECK_Z, LAKE, CAMP, MEADOW, PARK, RWY_Z0, RWY_Z1, MAP, RADIO, crestY, CREST_Z } from "./place";
import type { Page } from "./bpaint";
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
  ["hook", 0], ["mountain", W(0, "on") - 2], ["because", W(0, "because") - 2],
  ["night", A(1)], ["new", W(1, "brand-new") - 2], ["takeoff", W(1, "took") - 2], ["ten", W(1, "10") - 2],
  ["route", A(2)], ["europe", W(2, "and") - 2],
  ["cockpit", A(3)], ["powder", W(3, "they") - 2],
  ["radio", A(4)],
  ["week", A(5)], ["nothing", W(5, "nothing") - 2],
  ["ranges", A(6)], ["climbers", W(6, "climbers") - 2], ["ring", W(6, "even") - 2], ["ringc", W(6, "ring") - 2], ["still", W(6, "still") - 2],
  ["painted", A(7)], ["trees", W(7, "way") - 2], ["snow", W(7, "under") - 2], ["rocks", W(7, "looked") - 2],
  ["cowboys", A(8)], ["names", W(8, "berl") - 2], ["cattle", W(8, "working") - 2], ["look", Wn(8, "and", 2) - 2], ["flash", W(8, "flashed") - 2],
  ["worn", A(9)], ["bare", W(9, "bare") - 2], ["found", W(9, "they'd") - 2],
  ["twist", A(10)], ["ride", Wn(10, "the", 2) - 2], ["down", W(10, "came") - 2], ["over", W(10, "war") - 2], ["ended", W(10, "it") - 2],
  ["today", A(11)], ["hiker", W(11, "when") - 2], ["shines", W(11, "tail") - 2],
  ["course", A(12)], ["end", VOICE_END],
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
export type CowSt = { p: V3; yaw: number; gait?: Gait; phase?: number; head?: number };
export type Puff = { p: V3; s: number; c: [number, number, number]; a: number; add?: boolean };
export type CardKind = "paper" | "news" | "telegram";
export type Card = { kind: CardKind; p: V3; spin: number; s: number; flat?: boolean };
export type St3 = {
  light: "alpine" | "search" | "winter" | "night" | "today" | "afternoon" | "dusk" | "skydusk" | "skynight" | "cockpit" | "radio" | "ops" | "parlour" | "museum";
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number;
  people?: Person3[]; horses?: HorseSt[]; cows?: CowSt[]; subjects?: [string, V3, number][];
  planes?: (PlanePose | null)[]; cub?: { p: V3; yaw: number; bank?: number };
  cards?: Card[]; puffs?: Puff[];
  /** the peak: the wreck's paint (absent = no wreck yet), the glint (0..1) and its size, snow cover, the camp, the plaque */
  wreck?: Skin; glint?: number; glintSize?: number; snow?: "heavy" | "light"; camp?: boolean; plaque?: boolean;
  /** the operations office's wall board */
  page?: Page;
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
/** a horse heading along x (v > 0: toward +x, screen left); its stride phase follows the distance it covers */
const horse = (k: number, x: number, z: number, v: number, gait: Gait, who: string | null, expr: Expr = "neutral", extra: Partial<HorseSt> = {}): HorseSt =>
  ({ k, p: [x, peakY(x, z), z], yaw: v >= 0 ? 0 : Math.PI, gait, phase: Math.abs(x) / STRIDE[gait] + k * 0.31, rider: who ? { who, expr, pose: 0 } : undefined, ...extra });
/** ground on the peak (on the fine rubble near the wreck) */
const gP = (x: number, z: number): V3 => [x, Math.max(peakY(x, z), Math.abs(x - WRECK_X) < 44 && z > WRECK_Z - 32 && z < CREST_Z + 12 ? fineY(x, z) : -99), z];

// ---------------- the B-17 as the shots use it ----------------
const flying = (p: V3, yaw: number, extra: Partial<PlanePose> = {}): PlanePose => ({ p, yaw, pitch: 0.02, roll: 0, prop: 1, gear: false, skin: "od", lights: 0, exhaust: 0, ...extra });
/** the plane flying toward +x (screen left) at speed v from x0 over the cloud deck, banked a touch */
const cruise = (f: number, f0: number, x0: number, z: number, y: number, v: number, extra: Partial<PlanePose> = {}): PlanePose => flying(Sk(x0 + v * t(f - f0), y + 0.6 * Math.sin(t(f) * 0.9), z), 0, { roll: 0.06 * Math.sin(t(f) * 0.5), ...extra });
const PARKED: PlanePose = { p: Fd(PARK[0], B17.GROUND_Y, PARK[2]), yaw: 0, pitch: B17.GROUND_PITCH, gear: true, prop: 0, skin: "od", lights: 0 };
const OTHERS = (): PlanePose[] => [{ p: Fd(-44, B17.GROUND_Y, 18), yaw: 0.35, pitch: B17.GROUND_PITCH, gear: true, prop: 0, skin: "od" }, { p: Fd(46, B17.GROUND_Y, 30), yaw: -0.3, pitch: B17.GROUND_PITCH, gear: true, prop: 0, skin: "od" }];
const RWY = (RWY_Z0 + RWY_Z1) / 2;

// ---------------- the wreck as the shots use it ----------------
/** where the tail and its fin tip are (the same transform as Wreck in b17.ts) */
const tailM = (() => { const o = new THREE.Object3D(); o.rotation.set(0.95, 0.12, -0.06); o.position.set(4.5, fineY(WRECK_X + 4.5, WRECK_Z + 1.0) + 0.95, 1.0); o.updateMatrix(); return o.matrix; })();
const inTail = (x: number, y: number, z: number): V3 => { const v = new THREE.Vector3(x, y, z).applyMatrix4(tailM); return [WRECK_X + v.x, v.y, WRECK_Z + v.z]; };
const TIP: V3 = inTail(-12.2, 4.3, 0), FIN: V3 = inTail(-11.8, 2.6, 0), TAILMID: V3 = inTail(-8.0, 0.6, 0), STAR: V3 = inTail(-6.6, 0.2, 1.0);
const WMID: V3 = gP(WRECK_X, WRECK_Z);
/** the ridge seen from the meadow by the lake (the glint is the tail) */
const MEAD_CAM: V3 = Pk(4, 2.0, -60), RIDGE_LOOK: V3 = Pk(WRECK_X, crestY(WRECK_X) - 12, CREST_Z);

// ---------------- the room ----------------
const BOARD: V3 = Rm(MAP.x, MAP.y, 3.86);
const ringAt = Rm(MAP.x - 0.08 * MAP.w, MAP.y + 0.08, 3.86);
const LAMP_K: V3 = Rm(RADIO[0] + 1.0, 1.4, RADIO[2] - 0.3);
const PILOT: V3 = Rm(-0.55, 0.42, 0.85), COPILOT: V3 = Rm(0.55, 0.42, 0.85);
const OPER: V3 = Rm(0.35, 0.05, 2.45);

// ---------------- the meadow: cattle, the cowboys ----------------
const HERD: [number, number, number][] = [[-22, -8, 0.4], [-27, -4, 2.6], [-31, -11, 1.2], [-18, -2, 3.4], [-36, -6, 0.2], [-25, -14, 2.0], [-40, -1, 4.2], [-15, -12, 1.7], [-33, 1, 2.9], [-44, -9, 0.9], [-20, 4, 5.0], [-29, 6, 1.4]];
const herd = (dx = 0): CowSt[] => HERD.map(([x, z, yaw], i) => ({ p: [MEADOW[0] + x + 54 + dx, peakY(MEADOW[0] + x + 54 + dx, MEADOW[2] + z + 30), MEADOW[2] + z + 30], yaw, head: i % 3 === 0 ? 0.1 : -0.7, phase: i * 0.3 }));

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // This bomber...: the B-17 at dusk over the clouds, big, three-quarter from the front (frame 0 = frames 1..14: a creep)
  hook: (s, f) => hookSt(f),
  // ...was lost on a mountain for two years: the ridge from the lake, rising; nothing to see on it
  mountain: (s, f) => ({ light: "alpine", dof: 0, focus: RIDGE_LOOK, wreck: "od", snow: "light", shadowR: 200,
    cam: mv(s, f, { pos: Pk(-10, 14, -250), look: Pk(-26, 58, 150), fov: 44, roll: 0.03 }, { pos: Pk(-14, 22, -236), look: Pk(-26, 64, 150), fov: 42, roll: -0.02 }),
    subjects: [["the ridge", RIDGE_LOOK, 6]] }),
  // ...because its own paint was hiding it: snap in on the tail lying in the rocks, olive drab on grey granite
  because: (s, f) => ({ light: "alpine", dof: 0.6, focus: TAILMID, wreck: "od", snow: "light",
    cam: kick(snap(add(TAILMID, -1.0, 5.0, -13.0), add(TAILMID, 0.4, 0.8, 0), f, s.a, { fov: 46, roll: 0.05 }, 1.5, 6), f, W(0, "hiding"), 0.8),
    subjects: [["the tail", TAILMID, 6]] }),
  // You see, on the night of June 28, 1943: Pendleton at dusk, the bomber on the apron, engines turning over; crane down
  night: (s, f) => ({ light: "dusk", dof: 0, focus: add(PARKED.p, 0, 0, 0), planes: [{ ...PARKED, prop: 0.5 + 0.5 * smooth(t(f - s.a) / 3), exhaust: 0.6, lights: 1 }, ...OTHERS()],
    cam: mv(s, f, { pos: Fd(-22, 14, -18), look: Fd(2, 2.5, 22), fov: 52, roll: -0.04 }, { pos: Fd(-16, 3.5, -12), look: Fd(2, 3.0, 22), fov: 50, roll: 0.03 }),
    subjects: [["the B-17", Fd(0, 3.0, 24), 2]] }),
  // ...a brand-new B-17 Flying Fortress: orbit the nose and the inner engines, props spinning up
  new: (s, f) => ({ light: "dusk", dof: 0.6, focus: Fd(5, 2.8, 20), planes: [{ ...PARKED, prop: 1, exhaust: 0.8, lights: 1 }, ...OTHERS()],
    cam: orbit(s, f, Fd(4, 3.0, 22), [64, 40], [27, 24], [1.0, 2.2], 50),
    subjects: [["the nose", Fd(8.6, 3.8, 24), 1], ["the engines", Fd(4.2, 2.6, 20.4), 0.8]] }),
  // ...took off from Oregon: on the runway, the bomber thunders past and lifts, the camera low at the edge
  takeoff: (s, f) => { const u = t(f - s.a), x = -40 + 26 * u + 5 * u * u, lift = Math.max(0, x - 10) * 0.18, pitch = Math.min(0.12, Math.max(0, x - 6) * 0.01);
    return { light: "dusk", dof: 0, focus: Fd(x, 3, RWY), planes: [{ p: Fd(x, B17.GROUND_Y + lift, RWY), yaw: 0, pitch: B17.GROUND_PITCH * Math.max(0, 1 - Math.max(0, x + 20) / 30) + pitch, gear: lift < 6, prop: 1, exhaust: 0.8, lights: 1, skin: "od" }],
      cam: { pos: Fd(14, 1.1, RWY_Z0 - 3), look: Fd(x + 6, 3.5 + lift * 0.6, RWY), fov: 56, roll: 0.05 - 0.05 * smooth(u / 1.5) },
      subjects: [["the B-17", Fd(x, 3 + lift, RWY), 3]] }; },
  // ...with 10 young men on board: the crew in a row under the wing, the bomber behind them
  ten: (s, f) => ({ light: "dusk", dof: 0.5, focus: Fd(0, 1.6, 4), planes: [{ ...PARKED, prop: 0, lights: 0 }, ...OTHERS()],
    people: CREW_LINE.map(([w, , e], i) => P(w, Fd(2.6 - (i % 5) * 1.3 + (i >= 5 ? 0.65 : 0), 0.04, i >= 5 ? 6.6 : 4.2), e, 0)),
    cam: mv(s, f, { pos: Fd(0.4, 1.7, -7.2), look: Fd(0, 1.9, 6), fov: 56, roll: -0.03 }, { pos: Fd(-0.2, 1.8, -6.4), look: Fd(0, 2.0, 6), fov: 56, roll: 0.03 }),
    subjects: [["the crew", Fd(0, 1.6, 4), 1.5]] }),
  // They were headed for Nebraska: the operations board, the route from Pendleton to Grand Island
  route: (s, f) => ({ light: "ops", dof: 0, focus: BOARD, page: "route", key: Rm(0, 2.6, 1),
    cam: mv(s, f, { pos: Rm(0.5, 1.85, -2.6), look: Rm(0.2, 1.35, 3.86), fov: 46, roll: 0.04 }, { pos: Rm(-0.3, 1.85, -1.9), look: Rm(-0.2, 1.35, 3.86), fov: 44, roll: -0.03 }),
    subjects: [["the route", BOARD, 0.4]] }),
  // ...and then the war in Europe: the bomber climbing away into the last light
  europe: (s, f) => ({ light: "skydusk", dof: 0, focus: cruise(f, s.a, 0, 0, 0, 42).p, planes: [cruise(f, s.a, 0, 0, 0, 42, { pitch: 0.08, lights: 1, exhaust: 0.5 })],
    cam: { pos: Sk(-30 + 42 * t(f - s.a) * 0.6, 6, -44), look: add(cruise(f, s.a, 0, 0, 0, 42).p, 4, 0, 0), fov: 40, roll: -0.05 },
    subjects: [["the bomber", cruise(f, s.a, 0, 0, 0, 42).p, 4]] }),
  // Around midnight, the pilot, Billy Ronaghan, radioed in: the cockpit at night, the panel glowing, Ronaghan at the yoke
  cockpit: (s, f) => ({ light: "cockpit", dof: 0.8, closeup: true, focus: head(PILOT, 0.85), key: Rm(0, 1.1, -0.4),
    people: [P("ronaghan", PILOT, "neutral", 0, { mode: "sit", hw: [Rm(-0.35, 1.0, -0.2)] })],
    cam: kick(mv(s, f, { pos: Rm(-0.3, 1.5, -1.5), look: Rm(-0.5, 1.2, 0.85), fov: 62, roll: -0.04 }, { pos: Rm(-0.35, 1.5, -1.35), look: Rm(-0.5, 1.2, 0.85), fov: 62, roll: 0.03 }), f, W(3, "radioed"), 0.4),
    subjects: [["Ronaghan", head(PILOT, 0.85), 0.2]] }),
  // They were near the Powder River, in Wyoming: the bomber at night over the cloud deck, its lights and exhausts
  powder: (s, f) => { const p = cruise(f, s.a, -6, 0, 0, 40, { lights: 1, exhaust: 1 });
    return { light: "skynight", dof: 0, focus: p.p, planes: [p],
      cam: { pos: add(p.p, -6, 6, -42), look: add(p.p, -1, 0, 0), fov: 44, roll: 0.06 - 0.04 * smooth(t(f - s.a) / 2) },
      subjects: [["the bomber", p.p, 4]] }; },
  // Nobody ever heard from them again: the radio room at Casper, the operator listening to nothing
  radio: (s, f) => ({ light: "radio", dof: 0.8, focus: head(OPER, 0.85), key: LAMP_K,
    people: [P("radioman", OPER, "nervous", 1, { mode: "sit", hw: [Rm(0.85, 1.0, 2.7)] })],
    cam: mv(s, f, { pos: Rm(-1.0, 1.45, -1.6), look: Rm(0.7, 1.05, 2.6), fov: 48, roll: 0.04 }, { pos: Rm(-0.8, 1.4, -1.1), look: Rm(0.7, 1.05, 2.6), fov: 48, roll: -0.03 }),
    subjects: [["the operator", head(OPER, 0.85), 0.2], ["the radio", Rm(RADIO[0] - 0.4, 1.12, RADIO[2] - 0.12), 0.3]] }),
  // The Army searched for a week: a search plane low over the sagebrush hills
  week: (s, f) => { const x = -520 + 34 * t(f - s.a);
    return { light: "afternoon", dof: 0, focus: Fd(x, 40, 300), cub: { p: Fd(x, 40, 300), yaw: 0, bank: 0.12 },
      cam: { pos: Fd(-470, 30, 250), look: Fd(x + 6, 38, 300), fov: 40, roll: -0.04 },
      subjects: [["the search plane", Fd(x, 40, 300), 3]] }; },
  // Nothing.: the empty hills, the plane small and leaving
  nothing: (s, f) => { const x = -480 + 34 * t(f - s.a);
    return { light: "afternoon", dof: 0, focus: Fd(-500, 20, 420), cub: { p: Fd(x, 46, 330), yaw: 0, bank: -0.1 },
      cam: mv(s, f, { pos: Fd(-560, 18, 260), look: Fd(-480, 30, 420), fov: 50, roll: 0.03 }, { pos: Fd(-560, 22, 262), look: Fd(-470, 34, 420), fov: 46, roll: -0.03 }),
      subjects: [["the empty hills", Fd(-500, 12, 440), 10]] }; },
  // The next summer, they searched 3 whole mountain ranges: the search plane over the Bighorns, the ridge below
  ranges: (s, f) => { const x = 104 - 16 * t(f - s.a);
    return { light: "search", dof: 0, focus: Pk(x, 130, 96), cub: { p: Pk(x, 134, 96), yaw: Math.PI, bank: -0.15 }, wreck: "worn", snow: "light", shadowR: 220,
      cam: mv(s, f, { pos: Pk(150, 128, 40), look: Pk(60, 115, 140), fov: 54, roll: 0.05 }, { pos: Pk(140, 136, 46), look: Pk(40, 118, 150), fov: 52, roll: -0.03 }),
      subjects: [["the search plane", Pk(x, 134, 96), 3]] }; },
  // ...with climbers from Utah helping: three men climbing the boulder slope, packs and ropes
  climbers: (s, f) => { const u = t(f - s.a), base = (dx: number, dz: number): V3 => gP(-60 + dx + 0.9 * u, 165 + dz);
    return { light: "search", dof: 0.6, focus: head(base(0, 0)), wreck: "worn", snow: "light",
      people: [walker("sol1", base(0, 0)[0], base(0, 0)[1], base(0, 0)[2], 0.01, 0, "stern", { side: { phase: (u * 0.8) % 1, mirror: false, stride: 0.6 } }), walker("sol2", base(-2.6, -1.2)[0], base(-2.6, -1.2)[1], base(-2.6, -1.2)[2], 0.01, 0, "neutral", { side: { phase: (u * 0.8 + 0.4) % 1, mirror: false, stride: 0.6 } })],
      cam: mv(s, f, { pos: add(base(-2, -1), -3.5, 2.6, -10.5), look: add(base(-2, -1), 0, 1.4, 0), fov: 50, roll: 0.04 }, { pos: add(base(-2, -1), -2.0, 2.2, -9.8), look: add(base(-2, -1), 0.5, 1.4, 0), fov: 50, roll: -0.04 }),
      subjects: [["the climbers", head(base(0, 0)), 0.4]] }; },
  // They were even told the one spot they'd missed: a ring around Cloud Peak: the board, the forest supervisor's ring
  ring: (s, f) => { const p = Rm(1.25, 0, 2.9), hand = add(ringAt, 0.18, -0.02, -0.12);
    return { light: "ops", dof: 0.6, focus: L3(head(p), ringAt, 0.5), page: "ring", key: Rm(0, 2.6, 1), people: [P("ranger", p, "stern", 1, { hw: [hand] })],
      cam: kick(mv(s, f, { pos: Rm(0.9, 1.7, -1.3), look: Rm(0.75, 1.6, 3.0), fov: 54, roll: 0.05 }, { pos: Rm(0.8, 1.7, -0.8), look: Rm(0.7, 1.6, 3.0), fov: 54, roll: -0.03 }), f, W(6, "ring"), 0.8),
      subjects: [["the ring", ringAt, 0.15], ["the forest supervisor", head(p), 0.2]] }; },
  // ...a ring around Cloud Peak: snap close on the red ring on the map
  ringc: (s, f) => ({ light: "ops", dof: 0.5, focus: ringAt, page: "ring", key: Rm(0, 2.6, 1),
    cam: kick(snap(add(ringAt, -0.15, 0.02, -1.05), ringAt, f, s.a, { fov: 46, roll: -0.05 }, 1.6, 6), f, W(6, "cloud"), 0.8),
    subjects: [["the ring", ringAt, 0.12]] }),
  // Still nothing.: the search plane drones over the ridge, and right under the camera the wreck lies in the rocks
  still: (s, f) => { const u = t(f - s.a), cp: V3 = add(TAILMID, 9 - 18 * u, 13, 19);
    return { light: "search", dof: 0, focus: L3(TAILMID, cp, 0.4), cub: { p: cp, yaw: Math.PI, bank: 0.1 }, wreck: "worn", snow: "light",
      cam: mv(s, f, { pos: add(TAILMID, -1.5, 3.4, -9.0), look: add(TAILMID, 1.0, 5.0, 14), fov: 74, roll: -0.05 }, { pos: add(TAILMID, -1.0, 3.6, -8.4), look: add(TAILMID, 0.5, 5.4, 14), fov: 74, roll: 0.03 }),
      subjects: [["the search plane", cp, 3], ["the tail fin", FIN, 4.5]] }; },
  // Because that bomber was painted to blend in: the drab fin against the grey granite, close
  painted: (s, f) => ({ light: "alpine", dof: 0.7, focus: FIN, wreck: "od", snow: "light",
    cam: kick(snap(add(FIN, -3.5, 3.0, -10.5), add(FIN, 1.5, -0.5, 0), f, s.a, { fov: 46, roll: -0.05 }, 1.5, 6), f, W(7, "blend"), 0.7),
    subjects: [["the fin", FIN, 4.5]] }),
  // Way up above the trees: crane up from the wreck, looking back down the slope to the lake and the trees far below
  trees: (s, f) => ({ light: "alpine", dof: 0, focus: Pk(4, 10, -10), wreck: "od", snow: "light", shadowR: 220,
    cam: mv(s, f, { pos: add(WMID, 6, 3, 8), look: Pk(4, 6, -20), fov: 56, roll: 0.04 }, { pos: add(WMID, 6, 14, 12), look: Pk(4, 0, -30), fov: 58, roll: -0.03 }),
    subjects: [["the trees far below", Pk(-60, 8, 0), 300]] }),
  // ...under snow: winter, the pieces half buried, snow blowing
  snow: (s, f) => ({ light: "winter", dof: 0.3, focus: FIN, wreck: "od", snow: "heavy",
    cam: mv(s, f, { pos: add(FIN, 7.5, 4.5, -13), look: add(FIN, 0.5, -0.8, 0), fov: 50, roll: 0.05 }, { pos: add(FIN, 6.2, 4.0, -11.5), look: add(FIN, 0.5, -0.8, 0), fov: 50, roll: -0.03 }),
    subjects: [["the fin", FIN, 4.5]] }),
  // ...it looked just like the rocks: a slow slide across the rubble, the drab skin among the stones
  rocks: (s, f) => ({ light: "alpine", dof: 0.6, focus: add(WMID, -3, 0.5, 3), wreck: "od", snow: "light",
    cam: mv(s, f, { pos: add(WMID, 1, 2.4, -4.5), look: add(WMID, -2, 0.4, 3.5), fov: 50, roll: -0.05 }, { pos: add(WMID, -2.5, 2.2, -4.2), look: add(WMID, -4.5, 0.4, 3.5), fov: 50, roll: 0.04 }),
    subjects: [["the wreck among the rocks", add(WMID, -3.3, 0.5, 3.5), 3]] }),
  // Then, on August 12, 1945, two cowboys...: the meadow by the lake, the two riders walking their horses past the herd
  cowboys: (s, f) => { const u = t(f - s.a), x = -2 + 1.7 * u, z = -6;
    return { light: "alpine", dof: 0, focus: Pk(x, 2, z), wreck: "worn", snow: "light", cows: herd(),
      horses: [horse(0, x, z, 1.7, "walk", "bader", "neutral"), horse(1, x - 3.4, z + 1.6, 1.7, "walk", "kirk", "neutral")],
      cam: { pos: Pk(x - 1.0, 2.2, z - 13), look: Pk(x + 0.8, 2.6, z + 4), fov: 54, roll: 0.04 - 0.07 * smooth(u / 2.5) },
      subjects: [["the cowboys", Pk(x, 2.4, z), 0.6]] }; },
  // ...Berl Bader and Albert Kirkpatrick: the two of them closer, riding side by side
  names: (s, f) => { const u = t(f - s.a), x = 3 + 1.7 * u, z = -6;
    return { light: "alpine", dof: 0.6, focus: Pk(x - 1.5, 2.3, z + 0.8), wreck: "worn", snow: "light", cows: herd(),
      horses: [horse(0, x, z, 1.7, "walk", "bader", "grin"), horse(1, x - 2.8, z + 1.5, 1.7, "walk", "kirk", "neutral")],
      cam: { pos: Pk(x - 1.0, 1.9, z - 7.2), look: Pk(x - 1.2, 2.3, z + 0.8), fov: 52, roll: -0.05 },
      subjects: [["Bader", Pk(x, 2.4, z), 0.4], ["Kirkpatrick", Pk(x - 2.8, 2.4, z + 1.5), 0.4]] }; },
  // ...were working cattle below the peaks: a cowboy turning the herd, the cattle moving, the peaks behind
  cattle: (s, f) => { const u = t(f - s.a), x = -10 + 2.4 * u, z = 10;
    return { light: "alpine", dof: 0, focus: Pk(-2, 1, -10), wreck: "worn", snow: "light", cows: herd(-6 + 1.0 * u).map((c, i) => (i % 2 ? { ...c, gait: "walk" as Gait, yaw: 0, phase: u * 1.2 + i * 0.3, head: 0 } : c)),
      horses: [horse(1, x, z, 2.4, "trot", "kirk", "grin")],
      cam: mv(s, f, { pos: Pk(2, 6.5, -16), look: Pk(-10, 1.5, 22), fov: 54, roll: 0.04 }, { pos: Pk(0, 7, -14), look: Pk(-12, 2, 22), fov: 52, roll: -0.03 }),
      subjects: [["the cattle", Pk(-6, 1, 20), 6], ["the cowboy", Pk(x, 2.4, z), 0.5]] }; },
  // And something on the skyline flashed: Bader reins in and looks up, close
  look: (s, f) => { const p = gP(6, -6), hp: V3 = [p[0], p[1], p[2]];
    return { light: "alpine", dof: 1, closeup: true, focus: add(hp, -0.2, 2.5, 0), wreck: "bare", snow: "light",
      horses: [{ k: 0, p: hp, yaw: Math.PI / 2, gait: "stand", phase: 0, head: 0.4, rider: { who: "bader", expr: "shock" } }],
      cam: kick(snap(add(hp, -0.4, 1.9, -3.6), add(hp, -0.2, 2.55, 0), f, s.a, { fov: 46, roll: 0.05 }, 1.5, 6), f, W(8, "skyline"), 0.5),
      subjects: [["Bader", add(hp, -0.2, 2.5, 0), 0.3]] }; },
  // ...flashed.: the ridge from the meadow, a flash of light on the skyline
  flash: (s, f) => { const k = clamp01(1 - Math.abs(t(f - W(8, "flashed")) - 0.15) / 0.7);
    return { light: "alpine", dof: 0, focus: TIP, wreck: "bare", glint: 0.3 + 0.7 * k, glintSize: 26, snow: "light", shadowR: 200,
      cam: kick(move({ pos: add(MEAD_CAM, 10, 0, 10), look: TIP, fov: 22, roll: 0.03 }, { pos: add(MEAD_CAM, 10, 0.5, 12), look: TIP, fov: 16, roll: -0.02 }, f, s.a, s.b, smooth, 0), f, W(8, "flashed"), 1.0),
      subjects: [["the flash", TIP, 45]] }; }, // the glint is drawn over everything; the fin tip sits just behind a rock lip from the meadow
  // Two years of sun and snow had worn the paint off: time passing on the tail: the drab paint patchy, the metal coming through
  worn: (s, f) => { const u = (f - s.a) / Math.max(1, s.b - s.a);
    return { light: u < 0.33 ? "winter" : "alpine", dof: 0.5, focus: TAILMID, wreck: u < 0.33 ? "od" : u < 0.7 ? "worn" : "bare", snow: u < 0.33 ? "heavy" : "light",
      cam: mv(s, f, { pos: add(FIN, -4.5, 3.2, -11.5), look: add(FIN, -0.6, -0.6, 0), fov: 48, roll: -0.04 }, { pos: add(FIN, -3.6, 2.8, -9.8), look: add(FIN, -0.6, -0.6, 0), fov: 48, roll: 0.04 }),
      subjects: [["the fin", FIN, 4.5]] }; },
  // The bare metal was shining: the fin, bare aluminium, blazing in the sun
  bare: (s, f) => ({ light: "alpine", dof: 0.6, focus: FIN, wreck: "bare", glint: 0.7, glintSize: 1.6, snow: "light",
    cam: kick(snap(add(FIN, 2.6, 1.4, -5.6), FIN, f, s.a, { fov: 46, roll: 0.06 }, 1.6, 6), f, W(9, "shining"), 0.8),
    subjects: [["the fin", FIN, 4.5]] }),
  // They'd found it.: the two cowboys come up over the boulders and stop, the wreck spread out in front of them
  found: (s, f) => { const u = t(f - s.a), a = gP(WRECK_X + 9 - 0.4 * Math.min(u, 1), WRECK_Z - 9), b = gP(WRECK_X + 10.6 - 0.4 * Math.min(u, 1), WRECK_Z - 10.6);
    return { light: "alpine", dof: 0.3, focus: L3(head(a), WMID, 0.5), wreck: "bare", glint: 0.4, glintSize: 1.6, snow: "light",
      people: [P("bader", a, "shock", -1, { facing: -1 }), P("kirk", b, "shock", -1, { facing: -1 })],
      cam: mv(s, f, { pos: add(gP(WRECK_X + 13, WRECK_Z - 19), 0, 2.0, 0), look: add(gP(WRECK_X + 3, WRECK_Z - 2), 0, 1.0, 0), fov: 56, roll: 0.04 }, { pos: add(gP(WRECK_X + 12.5, WRECK_Z - 18), 0, 2.1, 0), look: add(gP(WRECK_X + 3, WRECK_Z - 2), 0, 1.1, 0), fov: 56, roll: -0.03 }),
      subjects: [["the cowboys", head(a), 0.3], ["the wreck", WMID, 3]] }; },
  // And here's the twist.: back to the meadow, the recovery party riding out past the lake toward the ridge
  twist: (s, f) => { const u = t(f - s.a), x = -30 + 1.8 * u, z = LAKE.z + LAKE.rz + 6;
    return { light: "alpine", dof: 0, focus: Pk(x - 3, 2.2, z), wreck: "bare", snow: "light",
      horses: [horse(2, x, z, 1.8, "walk", "capt", "stern"), horse(3, x - 3.6, z + 0.6, 1.8, "walk", "sol1", "neutral"), horse(4, x - 7.2, z, 1.8, "walk", "sol2", "neutral"), horse(5, x - 10.8, z + 0.6, 1.8, "walk", "hiker1", "neutral")],
      cam: { pos: Pk(x - 1, 2.6, z - 17), look: Pk(x - 4.5, 4.5, z + 10), fov: 54, roll: -0.04 + 0.06 * smooth(u / 2) },
      subjects: [["the recovery party", Pk(x - 3.6, 2.4, z + 0.6), 1]] }; },
  // The men who rode up to bring the crew home...: the party climbing the boulder field on foot, slow
  ride: (s, f) => { const u = t(f - s.a), base = gP(WRECK_X - 24 + 0.8 * u, WRECK_Z - 26);
    return { light: "alpine", dof: 0.4, focus: head(base), wreck: "bare", snow: "light",
      people: ["capt", "sol1", "sol2"].map((w, i) => { const q = gP(base[0] - i * 1.6, base[2] - i * 0.9); return walker(w, q[0], q[1], q[2], 0.01, 0, i % 2 ? "stern" : "neutral", { side: { phase: (u * 0.7 + i * 0.3) % 1, mirror: false, stride: 0.55 } }); }),
      cam: mv(s, f, { pos: add(base, -5, 2.8, -11), look: add(base, -3, 1.6, 0), fov: 52, roll: 0.04 }, { pos: add(base, -3.5, 2.4, -10.4), look: add(base, -2.5, 1.6, 0), fov: 52, roll: -0.03 }),
      subjects: [["the recovery party", head(base), 0.6]] }; },
  // ...came back down... to find out the war was over: the camp below, the ranger runs out waving the newspaper
  down: (s, f) => { const r0 = gP(CAMP[0] - 1.5, CAMP[2] - 5.0), hand = add(r0, -0.3, 1.75, -0.2);
    return { light: "alpine", dof: 0.5, focus: head(r0), wreck: "bare", camp: true, snow: "light",
      people: [P("ranger", r0, "laugh", 1, { hw: [hand], wave: 1 }), P("capt", gP(CAMP[0] - 2.9, CAMP[2] - 6.4), "nervous", 1), P("sol2", gP(CAMP[0] - 3.9, CAMP[2] - 5.6), "nervous", 1)],
      cards: [{ kind: "news", p: add(hand, -0.05, 0.12, -0.05), spin: 0.08, s: 1.2 }],
      cam: mv(s, f, { pos: add(r0, -1.6, 1.6, -8.0), look: add(r0, -1.3, 1.4, 0.4), fov: 54, roll: -0.04 }, { pos: add(r0, -1.5, 1.6, -7.4), look: add(r0, -1.25, 1.4, 0.4), fov: 54, roll: 0.03 }),
      subjects: [["the ranger", head(r0), 0.2], ["the newspaper", add(hand, -0.05, 0.12, -0.05), 0.1]] }; },
  // ...the war was over.: the headline, close
  over: (s, f) => { const r0 = gP(CAMP[0] - 1.5, CAMP[2] - 5.0), hand = add(r0, -0.3, 1.75, -0.2), np = add(hand, -0.05, 0.12, -0.05);
    return { light: "alpine", dof: 1, focus: np, wreck: "bare", camp: true, snow: "light", people: [P("ranger", r0, "laugh", 1, { hw: [hand] })],
      cards: [{ kind: "news", p: np, spin: 0.08, s: 1.2 }],
      cam: kick(snap(add(r0, -0.15, 1.35, -2.6), add(r0, -0.15, 1.35, 0), f, s.a, { fov: 46, roll: 0.04 }, 1.5, 6), f, W(10, "over"), 0.9),
      subjects: [["the headline", np, 0.05]] }; },
  // It ended while they were up there.: the soldiers turn and look back up at the ridge
  ended: (s, f) => { const a = gP(CAMP[0] - 4.2, CAMP[2] - 8.0), b = gP(CAMP[0] - 5.0, CAMP[2] - 6.8);
    return { light: "alpine", dof: 0.6, focus: L3(head(a), head(b), 0.5), wreck: "bare", camp: true, snow: "light",
      people: [P("capt", a, "relief", 1, { headTilt: 0.06 }), P("sol2", b, "relief_open", 1, { headTilt: -0.06 })],
      cam: mv(s, f, { pos: add(L3(a, b, 0.5), 0.6, 1.4, -4.4), look: add(L3(a, b, 0.5), 0, 1.5, 0), fov: 48, roll: 0.05 }, { pos: add(L3(a, b, 0.5), 0.3, 1.4, -3.9), look: add(L3(a, b, 0.5), 0, 1.5, 0), fov: 48, roll: -0.04 }),
      subjects: [["the soldiers", head(a), 0.3]] }; },
  // Today, that ridge is called Bomber Mountain.: the lake today, the ridge above it
  today: (s, f) => ({ light: "today", dof: 0, focus: RIDGE_LOOK, wreck: "bare", snow: "light", plaque: true, shadowR: 200,
    cam: mv(s, f, { pos: add(MEAD_CAM, -12, 1.0, 2), look: add(RIDGE_LOOK, 0, -10, 0), fov: 50, roll: 0.03 }, { pos: add(MEAD_CAM, -12, 7, 6), look: RIDGE_LOOK, fov: 46, roll: -0.03 }),
    subjects: [["the ridge", RIDGE_LOOK, 6]] }),
  // And when the sun hits it just right: a hiker by the lake shades her eyes and looks up
  hiker: (s, f) => { const p = gP(-6, -14);
    return { light: "today", dof: 0.6, focus: head(p), wreck: "bare", snow: "light", plaque: true, people: [P("hiker", p, "grin", 0, { headTilt: -0.15, hw: [add(p, 0.1, 1.68, -0.18)] })],
      cam: mv(s, f, { pos: add(p, 0.6, 0.9, -3.2), look: add(p, 0, 1.75, 0), fov: 50, roll: -0.05 }, { pos: add(p, 0.4, 0.85, -2.8), look: add(p, 0, 1.75, 0), fov: 50, roll: 0.04 }),
      subjects: [["the hiker", head(p), 0.2]] }; },
  // ...the tail still shines.: the fin today, the glint
  shines: (s, f) => ({ light: "today", dof: 0.6, focus: FIN, wreck: "bare", glint: 0.8, glintSize: 1.8, snow: "light",
    cam: kick(mv(s, f, { pos: add(FIN, 3.4, 1.8, -6.4), look: FIN, fov: 46, roll: 0.05 }, { pos: add(FIN, 2.6, 1.5, -5.6), look: FIN, fov: 46, roll: -0.03 }), f, W(11, "shines"), 0.6),
    subjects: [["the fin", FIN, 4.5]] }),
  // So... what sent them more than 100 miles off course?: night, the bomber flying on toward the dark ridge
  course: (s, f) => { const u = t(f - s.a), p: V3 = Pk(WRECK_X - 2, crestY(WRECK_X) - 14, 30 + 40 * u);
    return { light: "night", dof: 0, focus: p, planes: [flying(p, -Math.PI / 2, { lights: 1, exhaust: 1, roll: 0.05 })], shadowR: 200,
      cam: { pos: add(p, 0.5, 5, -34), look: add(p, 0, 5, 60), fov: 48, roll: -0.04 },
      subjects: [["the bomber", p, 6], ["the ridge", Pk(WRECK_X, crestY(WRECK_X) - 4, CREST_Z), 20]] }; },
  // loop: back to the opening frame over the clouds (the subscribe card plays here)
  end: (s, f) => { const st = hookSt(0), c0 = st.cam, hold: Cam = { ...c0, pos: add(c0.pos, 12, -0.5, -3), look: add(c0.look, 0, 4.5, 8) };
    // the card and the mascot play over the left of frame: the bomber is held on the right, then settles to frame 0
    return { ...st, cam: f < s.b - 10 ? move({ ...hold, pos: add(hold.pos, -1.5, 0.5, -2) }, hold, f, s.a, s.a + 20, smooth, 0) : move(hold, c0, f, s.b - 10, s.b - 3, smooth, 0) }; },
};
// the crew in a row under the wing, left to right on screen (officers in the middle)
const CREW_LINE: [string, number, Expr][] = [["penick", 7.2, "grin"], ["shepard", 5.6, "neutral"], ["miller", 4.0, "grin"], ["phillips", 2.4, "neutral"], ["ronaghan", 0.8, "grin"],
  ["tilotta", -0.8, "grin"], ["suppes", -2.4, "neutral"], ["hinds", -4.0, "grin"], ["newburn", -5.6, "neutral"], ["bell", -7.2, "grin"]];
/** frame 0: the B-17 at dusk over the clouds, its nose toward screen left, three-quarter from the front */
function hookSt(f: number): St3 {
  const p: V3 = Sk(0, 0.4 * Math.sin(t(f) * 0.9), 0), pl = flying(p, 0, { roll: 0.05 * Math.sin(t(f) * 0.6), lights: 1, exhaust: 0.4 });
  const c0: Cam = { pos: Sk(40, -4.5, -12), look: Sk(2, -3.0, -2.5), fov: 42, roll: 0.03 };
  return { light: "skydusk", dof: 0, focus: p, planes: [pl], closeup: true, cam: move(c0, { ...c0, pos: L3(c0.pos, c0.look, 0.04) }, f, 0, 14, smooth, 0), subjects: [["the bomber", add(p, 3, 0, 0), 4]] };
}
/** the house kit, for the long-form */
export { clamp01, smooth, expo, L3, move, orb, orbit, snap, kick, t as secs, P, walker, horse, add, head, hookSt, gP, flying, cruise, PARKED, OTHERS, RWY, inTail, TIP, FIN, TAILMID, STAR, WMID, MEAD_CAM, RIDGE_LOOK, BOARD, ringAt, LAMP_K, PILOT, COPILOT, OPER, herd, CREW_LINE };

/** every shot is hand-held: a slow sway on top of its move (not the loop frames) */
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, loop = s.g === "hook" ? clamp01(f / 20) : s.g === "end" ? clamp01((TOTAL - 3 - f) / 20) : 1, sw = SHAKE.sway * 0.0032 * Math.min(d, 60) * loop;
  return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
/** a sideways blur on the cuts that whip */
const WHIP = new Set(["mountain", "night", "takeoff", "route", "cockpit", "radio", "week", "ranges", "painted", "cowboys", "worn", "twist", "today", "course"]);
export const whipAt = (s: ShotDef, f: number) => (WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0);

// ---------------- name tags and stamps (Shorts: nothing important above y = 19 %) ----------------
export type Item = { key: string; kind: "stamp" | "pill" | "call"; text: string; sub?: string; f0: number; f1: number; y: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const S0 = (g: string) => SHOTS.find((x) => x.g === g)!.a;
export const ITEMS = (): Item[] => ([
  { key: "2y", kind: "stamp", text: "LOST 2 YEARS", f0: W(0, "two"), f1: B("mountain"), y: 26, rot: -4, bg: "#2f2a3a", fg: "#ffffff", size: 120 },
  { key: "paint", kind: "call", text: "HIDDEN BY ITS PAINT", f0: W(0, "paint"), f1: B("because"), y: 56, fg: "#ffd166", size: 96 },
  { key: "pend", kind: "pill", text: "PENDLETON, OREGON", sub: "June 28, 1943", f0: W(1, "june") , f1: B("new"), y: 22, size: 70 },
  { key: "ten", kind: "stamp", text: "10 MEN", f0: W(1, "10"), f1: B("ten"), y: 26, rot: 4, bg: "#e0332e", fg: "#ffffff", size: 150 },
  { key: "neb", kind: "call", text: "TO NEBRASKA", f0: W(2, "nebraska"), f1: B("route"), y: 24, fg: "#ffd166", size: 110 },
  { key: "eur", kind: "call", text: "THEN EUROPE", f0: W(2, "europe"), f1: B("europe"), y: 24, fg: "#ffd166", size: 110 },
  { key: "pilot", kind: "pill", text: "BILLY RONAGHAN", sub: "the pilot, 24", f0: W(3, "billy"), f1: B("cockpit"), y: 22, size: 84 },
  { key: "pr", kind: "pill", text: "NEAR THE POWDER RIVER", sub: "Wyoming · around midnight", f0: W(3, "powder"), f1: B("powder"), y: 22, size: 70 },
  { key: "silence", kind: "stamp", text: "NO REPLY", f0: W(4, "heard"), f1: B("radio"), y: 26, rot: -4, bg: "#2f2a3a", fg: "#ffffff", size: 130 },
  { key: "week", kind: "stamp", text: "1 WEEK", f0: W(5, "week"), f1: B("week"), y: 26, rot: 4, bg: "#2f2a3a", fg: "#ffffff", size: 140 },
  { key: "nothing", kind: "stamp", text: "NOTHING", f0: W(5, "nothing"), f1: B("nothing"), y: 26, rot: -4, bg: "#e0332e", fg: "#ffffff", size: 140 },
  { key: "3r", kind: "stamp", text: "3 MOUNTAIN RANGES", f0: W(6, "3"), f1: B("ranges"), y: 26, rot: 4, bg: "#2f2a3a", fg: "#ffffff", size: 96 },
  { key: "utah", kind: "pill", text: "CLIMBERS FROM UTAH", sub: "summer 1944", f0: W(6, "climbers"), f1: B("climbers"), y: 22, size: 70 },
  { key: "cp", kind: "call", text: "CLOUD PEAK", f0: W(6, "cloud"), f1: B("ringc"), y: 24, fg: "#ff6a5a", size: 120 },
  { key: "still", kind: "stamp", text: "STILL NOTHING", f0: W(6, "still"), f1: B("still"), y: 26, rot: -4, bg: "#e0332e", fg: "#ffffff", size: 120 },
  { key: "blend", kind: "call", text: "PAINTED TO BLEND IN", f0: W(7, "painted"), f1: B("painted"), y: 24, fg: "#ffd166", size: 92 },
  { key: "aug", kind: "pill", text: "AUGUST 12, 1945", sub: "the Bighorn Mountains", f0: W(8, "august"), f1: B("cowboys"), y: 22, size: 84 },
  { key: "names", kind: "pill", text: "BERL BADER & ALBERT KIRKPATRICK", sub: "cowboys", f0: W(8, "berl"), f1: B("names"), y: 22, size: 52 },
  { key: "flash", kind: "stamp", text: "FLASH!", f0: W(8, "flashed"), f1: B("flash"), y: 56, rot: -4, bg: "#e0a32e", fg: "#1e1a22", size: 150 },
  { key: "found", kind: "stamp", text: "FOUND", f0: W(9, "found"), f1: B("found"), y: 26, rot: 4, bg: "#2f9a57", fg: "#ffffff", size: 150 },
  { key: "bm", kind: "pill", text: "BOMBER MOUNTAIN", sub: "named in 1946", f0: W(11, "bomber"), f1: B("today"), y: 22, size: 84 },
  { key: "q", kind: "call", text: "100+ MILES OFF COURSE?", f0: W(12, "100"), f1: B("course"), y: 52, fg: "#ffd166", size: 90 },
] as Item[]).filter((i) => i.f1 > i.f0);
void S0; void RWY_Z1; void LAKE;
