// The Bomber Mountain long-form (16:9, re-uses the Short's specs through R()): every shot's camera, cast and props, frame by frame (house moving camera: nothing is still).
// Cuts come from the narration (timeline.ts), so re-timing the voice re-times the shots. Sets are in place.ts; inside
// each, cameras sit on the -z side looking toward +z (world +x is screen LEFT), unless a shot turns round.
// Non-graphic throughout: the crash itself is never shown, nobody is shown hurt, the wreck is seen among the rocks.
import { Expr } from "../bridge/toon";
import type { Gait } from "../hayes/horse";
import type { PlanePose, Skin } from "./b17";
/** B17.GROUND_Y and GROUND_PITCH (b17.ts), here as numbers so the plan check can load this file without three.js */
const B17 = { GROUND_Y: 2.55, GROUND_PITCH: 0.165 };
import { V3, FPS, Pk, Fd, Rm, Sk, peakY, fineY, WRECK_X, WRECK_Z, LAKE, CAMP, MEADOW, PARK, RWY_Z0, RWY_Z1, MAP, RADIO, crestY, CREST_Z, PLAQUE, PLAQUE_SHORE, BRIDGE, TOWER, SET, fieldY } from "./place";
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
/** a cut just before a word is said */
const C = (seg: number, w: string) => W(seg, w) - 2;
const Cn = (seg: number, w: string, n: number) => Wn(seg, w, n) - 2;
const CUTS: [string, number][] = [
  // cold open: the recovery party climbing to the wreck, the search, the cowboys, the flash
  ["open", 0], ["climb", C(0, "soldiers") - 6], ["high", C(0, "13,000")], ["noidea", C(0, "they")],
  ["wreckup", A(1)], ["tenB", C(1, "with")],
  ["week0", A(2)], ["searchers0", W(2, "planes") - 26], ["threeR", C(2, "3")], ["cowboys0", C(2, "in")], ["flash0", C(2, "and")],
  ["because", A(3)], ["sub1", C(3, "if")],
  // 1 A brand-new plane
  ["new", A(4)], ["ferry", C(4, "built")], ["fieldday", C(4, "pendleton") - 6],
  ["crewwalk", A(5)], ["meet", C(5, "and")],
  ["row30", A(6)], ["slot", C(6, "after")],
  ["rush", A(7)], ["europe", C(7, "crews")], ["brief", C(7, "parts")], ["notime", C(7, "one")],
  // 2 Ten men
  ["pilot", A(8)], ["cop", C(8, "before")], ["ownplane", Cn(8, "he", 2)], ["brothers", C(8, "after")],
  ["fixer", A(9)], ["family", C(9, "he")],
  ["navi", A(10)], ["suppes", C(10, "bombardier")], ["cartoon", C(10, "drew")],
  ["hinds", A(11)],
  ["miller", A(12)], ["bridge", C(12, "a")],
  ["bell", A(13)], ["newburn", C(13, "his")], ["dishes", C(13, "mother") - 7],
  ["penick", A(14)], ["shepard", C(14, "and")], ["letter", C(14, "wrote")], ["metpilot", Cn(14, "and", 3)],
  ["tenclose", A(15)],
  // 3 The last call
  ["route", A(16)], ["europe2", C(16, "after")],
  ["night", A(17)], ["takeoff", C(17, "took") - 6], ["plan", C(17, "plan") + 11],
  ["second", A(18)], ["late", C(18, "but")], ["onlyone", C(18, "and")],
  ["cockpit", A(19)], ["powder", C(19, "near")],
  ["radio", A(20)],
  ["nomoon", A(21)], ["empty", C(21, "in")],
  // 4 The search
  ["week", A(22)], ["hills", C(22, "searchers")],
  ["nothing", A(23)], ["calledoff", C(23, "then")], ["telegram", C(23, "and")],
  ["snow", A(24)], ["again", C(24, "so")],
  ["ranges", A(25)], ["rangesB", C(25, "wind")], ["climbers", C(25, "with")],
  ["ring", A(26)], ["ringc", C(26, "area")], ["cloudpk", C(26, "highest")],
  ["still", A(27)],
  // 5 Hiding in plain sight
  ["span", A(28)],
  ["wrong", A(29)], ["offroute", C(29, "more")],
  ["trees", A(30)], ["pines", C(30, "there")],
  ["painted", A(31)], ["rocks", C(31, "on")], ["mountain", C(31, "it") - 14],
  // 6 The glint
  ["cowboys", A(32)], ["names", C(32, "cowboys")], ["cattle", C(32, "working") - 12],
  ["look", A(33)], ["flash", C(33, "something") - 3],
  ["worn", A(34)], ["bare", C(34, "bare")],
  ["cclimb", A(35)], ["found", C(35, "and")], ["report", C(35, "then") + 18],
  // 7 Bringing them home
  ["army", A(36)], ["onway", C(36, "men")],
  ["lakeride", A(37)], ["ride", C(37, "then")], ["hikers", C(37, "hikers")],
  ["spread", A(38)], ["work", C(38, "recovery")],
  ["over", A(39)], ["tailq", C(39, "war")], ["down", C(39, "recovery")],
  ["answer", A(40)], ["home", C(40, "and")],
  ["sub2", A(41)],
  // 8 What happened?
  ["course", A(42)], ["report2", C(42, "army's")],
  ["clue", A(43)], ["mask", C(43, "oxygen") - 20], ["climbing", C(43, "that")],
  ["dark", A(44)], ["saw", C(44, "ronaghan")], ["pullup", C(44, "pulled") - 8],
  ["almost", A(45)], ["feet", C(45, "by") + 9],
  ["ridgen", A(46)], ["tenmem", C(46, "report")],
  ["weather", A(47) - 11], ["compass", C(47, "bad")], ["crew2", C(47, "crew") + 6], ["nobody", C(47, "nobody") - 8],
  ["myth", A(48)], ["historian", C(48, "historian") - 6], ["payroll", C(48, "as")],
  // END Bomber Mountain
  ["plaque", A(49)], ["plaquec", C(49, "near")],
  ["todayR", A(50)],
  ["wrecktoday", A(51)], ["engines", C(51, "engines")],
  ["haul", A(52)], ["museum", C(52, "some")], ["gun", C(52, "buffalo")],
  ["hiker", A(53)], ["shines", Cn(53, "you", 2)], ["flashT", C(53, "same")],
  ["q", A(54)],
  // the end card (2D, drawn over this): a shot of its own so the music runs under it
  ["endcard", VOICE_END],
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
export type CardKind = "paper" | "news" | "telegram" | "cartoon" | "salvage" | "litter";
export type Card = { kind: CardKind; p: V3; spin: number; s: number; flat?: boolean };
export type St3 = {
  light: "alpine" | "search" | "winter" | "night" | "today" | "dawn" | "afternoon" | "dusk" | "skydusk" | "skynight" | "cockpit" | "radio" | "ops" | "parlour" | "museum";
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number;
  people?: Person3[]; horses?: HorseSt[]; cows?: CowSt[]; subjects?: [string, V3, number][];
  planes?: (PlanePose | null)[]; cub?: { p: V3; yaw: number; bank?: number };
  cards?: Card[]; puffs?: Puff[];
  /** the peak: the wreck's paint (absent = no wreck yet), the glint (0..1) and its size, snow cover, the camp, the plaque */
  wreck?: Skin; glint?: number; glintSize?: number; glintAt?: V3; breakup?: { hit: V3; d: number }; snow?: "heavy" | "light"; camp?: boolean; plaque?: boolean;
  /** long-form: the new dishes in the parlour; the washed-out bridge on the peak set */
  dishes?: boolean; bridge?: boolean; sapling?: V3;
  /** long-form: the radio room is the one inside the bomber; the churchyard funeral on the field set */
  bomber?: boolean; funeral?: boolean;
  /** long-form: the Bronx street, brick tenements (stood on the field's apron) */
  street?: boolean;
  /** the plaque moved from its usual spot (to stand with the lake behind it) */
  plaqueAt?: V3;
  /** in the air: flying inside bad weather (storm.ts); flash = the lightning at this frame, 0..1 */
  storm?: { flash: number };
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
/** the tail's transform (Wreck in b17.ts): Euler XYZ (0.95, 0.12, -0.06), then the offset; plain maths, no three.js */
const tailRot = (() => { const [a, b, c] = [0.95, 0.12, -0.06], ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c);
  return [[cb * cc, -cb * sc, sb], [ca * sc + sa * sb * cc, ca * cc - sa * sb * sc, -sa * cb], [sa * sc - ca * sb * cc, sa * cc + ca * sb * sc, ca * cb]]; })();
const tailT: V3 = [4.5, fineY(WRECK_X + 4.5, WRECK_Z + 1.0) + 0.95, 1.0];
const inTail = (x: number, y: number, z: number): V3 => { const m = tailRot, v = [m[0][0] * x + m[0][1] * y + m[0][2] * z + tailT[0], m[1][0] * x + m[1][1] * y + m[1][2] * z + tailT[1], m[2][0] * x + m[2][1] * y + m[2][2] * z + tailT[2]]; return [WRECK_X + v[0], v[1], WRECK_Z + v[2]]; };
const TIP: V3 = inTail(-12.2, 4.3, 0), FIN: V3 = inTail(-11.8, 2.6, 0), TAILMID: V3 = inTail(-8.0, 0.6, 0), STAR: V3 = inTail(-6.6, 0.2, 1.0);
const WMID: V3 = gP(WRECK_X, WRECK_Z);
/** the engine thrown nearest the front of the debris, its face toward -z (Wreck in b17.ts: eng(-2.5, -3.2)) */
const ENGINE: V3 = [WRECK_X - 2.5, fineY(WRECK_X - 2.5, WRECK_Z - 3.2) + 0.45, WRECK_Z - 3.2];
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

/** the Short's specs (9:16), re-used by the long-form through R() */
const SS: Record<string, (s: ShotDef, f: number) => St3> = {
  // This bomber...: the B-17 at dusk over the clouds, big, three-quarter from the front (frame 0 = frames 1..14: a creep)
  hook: (s, f) => hookSt(f),
  // ...was lost on a mountain for two years: the ridge from the lake, rising; nothing to see on it
  mountain: (s, f) => ({ light: "alpine", dof: 0, focus: RIDGE_LOOK, wreck: "od", snow: "light", shadowR: 200,
    cam: mv(s, f, { pos: Pk(-10, 14, -250), look: Pk(-26, 58, 150), fov: 44, roll: 0.03 }, { pos: Pk(-14, 22, -236), look: Pk(-26, 64, 150), fov: 42, roll: -0.02 }),
    subjects: [["the ridge", RIDGE_LOOK, 6]] }),
  // ...because its own paint was hiding it: snap in on the tail lying in the rocks, olive drab on grey granite
  because: (s, f) => ({ light: "alpine", dof: 0.6, focus: TAILMID, wreck: "od", snow: "light",
    cam: kick(snap(add(TAILMID, -1.0, 5.0, -13.0), add(TAILMID, 0.4, 0.8, 0), f, s.a, { fov: 46, roll: 0.05 }, 1.5, 6), f, W(31, "blended"), 0.8),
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
    cam: kick(mv(s, f, { pos: Rm(-0.3, 1.5, -1.5), look: Rm(-0.5, 1.2, 0.85), fov: 62, roll: -0.04 }, { pos: Rm(-0.35, 1.5, -1.35), look: Rm(-0.5, 1.2, 0.85), fov: 62, roll: 0.03 }), f, W(19, "radio"), 0.4),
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
      people: [walker("sol1", base(0, 0)[0], base(0, 0)[1], base(0, 0)[2], 0.01, 0, "set", { side: { phase: (u * 0.8) % 1, mirror: false, stride: 0.6 } }), walker("sol2", base(-2.6, -1.2)[0], base(-2.6, -1.2)[1], base(-2.6, -1.2)[2], 0.01, 0, "set", { side: { phase: (u * 0.8 + 0.4) % 1, mirror: false, stride: 0.6 } })],
      cam: mv(s, f, { pos: add(base(-2, -1), -3.5, 2.6, -10.5), look: add(base(-2, -1), 0, 1.4, 0), fov: 50, roll: 0.04 }, { pos: add(base(-2, -1), -2.0, 2.2, -9.8), look: add(base(-2, -1), 0.5, 1.4, 0), fov: 50, roll: -0.04 }),
      subjects: [["the climbers", head(base(0, 0)), 0.4]] }; },
  // They were even told the one spot they'd missed: a ring around Cloud Peak: the board, the forest supervisor's ring
  ring: (s, f) => { const p = Rm(1.25, 0, 2.9), hand = add(ringAt, 0.18, -0.02, -0.12);
    return { light: "ops", dof: 0.6, focus: L3(head(p), ringAt, 0.5), page: "ring", key: Rm(0, 2.6, 1), people: [P("ranger", p, "stern", 1, { hw: [hand] })],
      cam: kick(mv(s, f, { pos: Rm(0.9, 1.7, -1.3), look: Rm(0.75, 1.6, 3.0), fov: 54, roll: 0.05 }, { pos: Rm(0.8, 1.7, -0.8), look: Rm(0.7, 1.6, 3.0), fov: 54, roll: -0.03 }), f, W(26, "area"), 0.8),
      subjects: [["the ring", ringAt, 0.15], ["the forest supervisor", head(p), 0.2]] }; },
  // ...a ring around Cloud Peak: snap close on the red ring on the map
  ringc: (s, f) => ({ light: "ops", dof: 0.5, focus: ringAt, page: "ring", key: Rm(0, 2.6, 1),
    cam: kick(snap(add(ringAt, -0.15, 0.02, -1.05), ringAt, f, s.a, { fov: 46, roll: -0.05 }, 1.6, 6), f, W(26, "cloud"), 0.8),
    subjects: [["the ring", ringAt, 0.12]] }),
  // Still nothing.: the search plane drones over the ridge, and right under the camera the wreck lies in the rocks
  still: (s, f) => { const u = t(f - s.a), cp: V3 = add(TAILMID, 9 - 18 * u, 13, 19);
    return { light: "search", dof: 0, focus: L3(TAILMID, cp, 0.4), cub: { p: cp, yaw: Math.PI, bank: 0.1 }, wreck: "worn", snow: "light",
      cam: mv(s, f, { pos: add(TAILMID, -1.5, 3.4, -9.0), look: add(TAILMID, 1.0, 3.8, 14), fov: 74, roll: -0.05 }, { pos: add(TAILMID, -1.0, 3.6, -8.4), look: add(TAILMID, 0.5, 2.2, 14), fov: 74, roll: 0.03 }),
      subjects: [["the search plane", cp, 3], ["the tail fin", FIN, 4.5]] }; },
  // Because that bomber was painted to blend in: the drab fin against the grey granite, close
  painted: (s, f) => ({ light: "alpine", dof: 0.7, focus: FIN, wreck: "od", snow: "light",
    cam: kick(snap(add(FIN, -3.5, 3.0, -10.5), add(FIN, 1.5, -0.5, 0), f, s.a, { fov: 46, roll: -0.05 }, 1.5, 6), f, W(31, "paint"), 0.7),
    subjects: [["the fin", FIN, 4.5]] }),
  // Way up above the trees: crane up from the wreck, looking back down the slope to the lake and the trees far below
  trees: (s, f) => ({ light: "alpine", dof: 0, focus: Pk(4, 10, -10), wreck: "od", snow: "light", shadowR: 220,
    cam: mv(s, f, { pos: add(WMID, 6, 3, 8), look: Pk(4, 6, -20), fov: 56, roll: 0.04 }, { pos: add(WMID, 6, 14, 12), look: Pk(4, 0, -30), fov: 58, roll: -0.03 }),
    subjects: [["the trees far below", Pk(-60, 8, 0), 300]] }),
  // ...under snow: winter, the pieces half buried, snow blowing
  snow: (s, f) => ({ light: "winter", dof: 0.3, focus: FIN, wreck: "od", snow: "heavy",
    cam: mv(s, f, { pos: add(FIN, 7.5, 6.5, -13), look: add(FIN, 0.5, -0.8, 0), fov: 50, roll: 0.05 }, { pos: add(FIN, 6.2, 6.0, -11.5), look: add(FIN, 0.5, -0.8, 0), fov: 50, roll: -0.03 }),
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
      cam: kick(snap(add(hp, -0.4, 1.9, -3.6), add(hp, -0.2, 2.55, 0), f, s.a, { fov: 46, roll: 0.05 }, 1.5, 6), f, W(33, "skyline"), 0.5),
      subjects: [["Bader", add(hp, -0.2, 2.5, 0), 0.3]] }; },
  // ...flashed.: the ridge from the meadow, a flash of light on the skyline
  flash: (s, f) => { const k = clamp01(1 - Math.abs(t(f - W(33, "flashed")) - 0.15) / 0.7);
    return { light: "alpine", dof: 0, focus: TIP, wreck: "bare", glint: 0.3 + 0.7 * k, glintSize: 26, snow: "light", shadowR: 200,
      cam: kick(move({ pos: add(MEAD_CAM, 10, 0, 10), look: TIP, fov: 22, roll: 0.03 }, { pos: add(MEAD_CAM, 10, 0.5, 12), look: TIP, fov: 16, roll: -0.02 }, f, s.a, s.b, smooth, 0), f, W(33, "flashed"), 1.0),
      subjects: [["the flash", TIP, 45]] }; }, // the glint is drawn over everything; the fin tip sits just behind a rock lip from the meadow
  // Two years of sun and snow had worn the paint off: time passing on the tail: the drab paint patchy, the metal coming through
  worn: (s, f) => { const u = (f - s.a) / Math.max(1, s.b - s.a);
    return { light: u < 0.33 ? "winter" : "alpine", dof: 0.5, focus: TAILMID, wreck: u < 0.33 ? "od" : u < 0.7 ? "worn" : "bare", snow: u < 0.33 ? "heavy" : "light",
      cam: mv(s, f, { pos: add(FIN, -4.5, 3.2, -11.5), look: add(FIN, -0.6, -0.6, 0), fov: 48, roll: -0.04 }, { pos: add(FIN, -3.6, 2.8, -9.8), look: add(FIN, -0.6, -0.6, 0), fov: 48, roll: 0.04 }),
      subjects: [["the fin", FIN, 4.5]] }; },
  // The bare metal was shining: the fin, bare aluminium, blazing in the sun
  bare: (s, f) => ({ light: "alpine", dof: 0.6, focus: FIN, wreck: "bare", glint: 0.7, glintSize: 1.6, snow: "light",
    cam: kick(snap(add(FIN, 2.6, 1.4, -5.6), FIN, f, s.a, { fov: 46, roll: 0.06 }, 1.6, 6), f, W(34, "shining"), 0.8),
    subjects: [["the fin", FIN, 4.5]] }),
  // They'd found it.: the two cowboys come up over the boulders and stop, the wreck spread out in front of them
  found: (s, f) => { const u = t(f - s.a), a = gP(WRECK_X + 8.4 - 0.15 * Math.min(u, 1), WRECK_Z - 10), b = gP(WRECK_X + 9.4 - 0.15 * Math.min(u, 1), WRECK_Z - 10.4);
    return { light: "alpine", dof: 0.3, focus: L3(head(a), WMID, 0.5), wreck: "bare", glint: 0.4, glintSize: 1.6, snow: "light",
      people: [P("bader", a, "shock", -1, { facing: -1 }), P("kirk", b, "shock", -1, { facing: -1 })],
      cam: mv(s, f, { pos: add(gP(WRECK_X + 13, WRECK_Z - 19), 0, 4.4, 0), look: add(gP(WRECK_X + 3, WRECK_Z - 2), 0, -1.7, 0), fov: 50, roll: 0.04 }, { pos: add(gP(WRECK_X + 12.5, WRECK_Z - 18), 0, 4.5, 0), look: add(gP(WRECK_X + 3, WRECK_Z - 2), 0, -1.6, 0), fov: 50, roll: -0.03 }),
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
      cam: kick(snap(add(r0, -0.15, 1.35, -2.6), add(r0, -0.15, 1.35, 0), f, s.a, { fov: 46, roll: 0.04 }, 1.5, 6), f, W(39, "surrendered"), 0.9),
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
    cam: kick(mv(s, f, { pos: add(FIN, 3.4, 1.8, -6.4), look: FIN, fov: 46, roll: 0.05 }, { pos: add(FIN, 2.6, 1.5, -5.6), look: FIN, fov: 46, roll: -0.03 }), f, W(53, "flash"), 0.6),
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

// ---------------- the long-form (16:9) ----------------
/** a Short spec framed for 16:9: the vertical field narrowed so the subject keeps about the portrait shot's width */
const vfov = (v: number) => (2 * Math.atan(0.74 * Math.tan((v * Math.PI) / 360)) * 180) / Math.PI;
const wide = (st: St3): St3 => ({ ...st, cam: { ...st.cam, fov: vfov(st.cam.fov) } });
const R = (k: string, mod?: (st: St3, s: ShotDef, f: number) => St3) => (s: ShotDef, f: number): St3 => { const st = wide(SS[k](s, f)); return mod ? mod(st, s, f) : st; };
/** pull the camera back (k > 1) along its line of sight; shift camera and target together */
const far = (st: St3, k: number): St3 => ({ ...st, cam: { ...st.cam, pos: L3(st.cam.look, st.cam.pos, k) } });
const shift = (st: St3, x: number, y: number, z: number): St3 => ({ ...st, cam: { ...st.cam, pos: add(st.cam.pos, x, y, z), look: add(st.cam.look, x, y, z) } });
/** re-route a walk on the peak: the people move (dx, dz) over the ground to a strip clear of boulders, the camera, focus and
 *  subjects come along (raised or lowered with the ground under the first walker), so the framing stays the same */
const reroute = (st: St3, dx: number, dz: number): St3 => { const q0 = st.people![0].p, dy = gP(q0[0] + dx, q0[2] + dz)[1] - q0[1];
  return { ...shift(st, dx, dy, dz), focus: st.focus && add(st.focus, dx, dy, dz), people: st.people!.map((q) => ({ ...q, p: gP(q.p[0] + dx, q.p[2] + dz) })),
    subjects: st.subjects?.map(([n, at, r]) => [n, add(at, dx, dy, dz), r] as [string, V3, number]) }; };
/** lightning: a flash at each frame in `at` (counted from the cut), dying away over 8 frames */
const bolt = (d: number, at: number[]) => Math.max(0, ...at.map((a) => (d >= a && d < a + 8 ? 1 - (d - a) / 8 : 0)));
const mirrorRoll = (st: St3): St3 => ({ ...st, cam: { ...st.cam, roll: -st.cam.roll } });
const DAYPLANES = (): PlanePose[] => [{ ...PARKED, prop: 0, lights: 0 }, ...OTHERS()];
/** a crew member standing on the apron in the afternoon, the bomber behind him; side > 0 swings the camera to screen left */
const onApron = (who: string, x: number, z: number, expr: Expr, side: number, extra: Partial<Person3> = {}, light: St3["light"] = "afternoon") => (s: ShotDef, f: number): St3 => {
  const p = Fd(x, 0.04, z);
  return { light, dof: 0.6, focus: head(p), planes: DAYPLANES(), people: [P(who, p, expr, 0, extra)],
    cam: mv(s, f, { pos: add(p, side, 1.4, -3.6), look: add(p, 0.2 * side, 1.3, 0), fov: 40, roll: 0.03 }, { pos: add(p, 0.7 * side, 1.45, -3.1), look: add(p, 0.15 * side, 1.35, 0), fov: 40, roll: -0.02 }),
    subjects: [[who, head(p), 0.2]] }; };
/** the churchyard: far out on the flat beyond the runway, nothing military in view (world.ts builds the church there) */
const FUNERAL: V3 = Fd(-300, 0, 420);
/** the parlour: the armchair to screen right, the side table in the middle, the window and the service flag to screen left */
const PAR = (x: number, z: number): V3 => Rm(x, 0, z);
const parlourCam = (s: ShotDef, f: number, look: V3, d = 3.4, side = 0.6): Cam =>
  mv(s, f, { pos: add(look, side, 0.15, -d), look, fov: 40, roll: 0.03 }, { pos: add(look, 0.6 * side, 0.15, -0.88 * d), look, fov: 40, roll: -0.02 });
/** a museum visitor or the historian among the blades */
const MUS = (x: number, z: number): V3 => Rm(x, 0, z);
const TODAY: Partial<St3> = { wreck: "bare", snow: "light" };
/** the War Dads at their stone on the near shore: three older men, calm (a memorial: no grins) */
const warDads = (): Person3[] => { const q = PLAQUE_SHORE, y = peakY(q[0], q[2]), at = (dx: number): V3 => [q[0] + dx, y, q[2] - 0.3];
  return [P("dad1", at(1.5), "set", -1, { hw: [[q[0] + 0.9, y + 1.5, q[2] - 0.35]] }), P("dad2", at(2.7), "set", -1), P("dad3", at(-1.8), "set", 1)]; };

const LONG: Record<string, (s: ShotDef, f: number) => St3> = {
  // ===== cold open =====
  // In August, 1945, while America celebrated the end of World War 2...: frame 0, soldiers climbing the boulders, the wreck on the ridge above them
  // the file walks clear ground (no boulder ever between the lens and a soldier), level across
  // the slope, so all three stay whole above the caption
  open: R("ride", (st) => { const m = mirrorRoll(far(st, 0.9)), lead = st.people![0].p; return { ...m, cam: { ...m.cam, look: add(m.cam.look, 0, -1.9, 0) },
    people: m.people!.map((q, i) => ({ ...q, p: gP(lead[0] - 0.6 - 1.8 * i, lead[2] - 1.4) })) }; }),
  // ...a group of soldiers were climbing a ridge: the party close, slow steps on the boulders
  climb: R("climbers", (st) => far(st, 0.8)),
  // ...almost 13,000 feet up in Wyoming: the ridge from the lake, the crest high above the meadow
  high: R("mountain", (st) => ({ ...st, wreck: "bare" })),
  // They had no idea the war was over.: two soldiers stop for breath and look up the slope, unaware
  // (the pair walks 1.4 m further down the slope and to screen right: the captain's old line crossed two boulders)
  noidea: R("ride", (st) => reroute({ ...far(st, 0.5), cam: { ...far(st, 0.5).cam, look: add(st.cam.look, 0, -0.7, 0) }, dof: 0.6, people: (st.people ?? []).slice(0, 2).map((q, i) => ({ ...q, expr: i === 1 ? "dazed" : "neutral" })) }, -0.8, -1.2)),
  // They were climbing to a bomber that had been missing for two years.: the tail in the rocks above them, bare metal
  // (aimed at the fin: the tail's fuselage lies half sunk in the rubble hump left of it, so from below only the fin shows)
  wreckup: (s, f) => ({ light: "alpine", dof: 0.3, focus: FIN, wreck: "bare", snow: "light",
    cam: mv(s, f, { pos: add(FIN, -6, 3.0, -16), look: add(FIN, 0, 1.0, 0), fov: 40, roll: 0.03 }, { pos: add(FIN, -4.8, 3.2, -14), look: add(FIN, 0, 1.2, 0), fov: 40, roll: -0.02 }),
    subjects: [["the tail", FIN, 4]] }),
  // With ten men still on board.: back to 1943, the ten in a row under the wing
  // no grin over "still on board"; all ten in one row at the same depth with 1 m gaps (as tenclose), so nobody stands behind
  // anybody, and the camera raised 1.4 m so every head sits below the wing, the gear legs and the prop tips
  tenB: R("ten", (st) => { const q = far(st, 1.15);
    return { ...q, cam: { ...q.cam, pos: add(q.cam.pos, 0, 1.4, 0), look: add(q.cam.look, 0, -0.2, 0) }, people: q.people!.map((p, i) => ({ ...p, p: Fd(4.5 - i, 0.04, 4.2), expr: "set" as const })) }; }),
  // The Army had searched for it twice.: a search plane over the sagebrush hills
  week0: R("week"),
  // Planes, climbers,: one shot holds both (never a cut per comma of a list): two climbers on the crest against the sky,
  // the search plane crossing above them
  searchers0: (s, f) => { const u = t(f - s.a), a = add(gP(-73, 230), 0, 0.55, 0), b = add(gP(-75.6, 229.4), 0, 0.4, 0), g0 = gP(-74.3, 230), c0 = gP(-74.3, 222.5), c1 = gP(-74.0, 223.2);
    const cp: V3 = [g0[0] - 3 + 6 * u, g0[1] + 19, g0[2] + 24], side = (ph: number) => ({ side: { phase: ph % 1, mirror: false, stride: 0.6 } });
    return { light: "search", dof: 0.2, focus: head(a), wreck: "worn", snow: "light",
      people: [walker("sol1", a[0], a[1], a[2], 0.01, 0, "set", side(u * 0.8)), walker("sol2", b[0], b[1], b[2], 0.01, 0, "set", side(u * 0.8 + 0.4))],
      cub: { p: cp, yaw: 0, bank: 0.12 },
      cam: mv(s, f, { pos: add(c0, 0.6, 1.2, 0), look: add(g0, 0, 1.9, 0), fov: 38, roll: 0.03 }, { pos: add(c1, 0.2, 1.25, 0), look: add(g0, 0, 1.9, 0), fov: 38, roll: -0.03 }),
      subjects: [["the climbers", head(a), 0.4], ["the search plane", cp, 3]] }; },
  // 3 whole mountain ranges.: high and wide over the peaks, ridge after ridge
  threeR: (s, f) => ({ light: "search", dof: 0, focus: Pk(-40, 110, 200), wreck: "worn", snow: "light", shadowR: 260,
    cam: mv(s, f, { pos: Pk(220, 170, -120), look: Pk(-60, 95, 220), fov: 42, roll: 0.03 }, { pos: Pk(200, 176, -100), look: Pk(-80, 98, 220), fov: 40, roll: -0.03 }),
    subjects: [["the ranges", Pk(-40, 100, 220), 40]] }),
  // In the end, it was found by 2 cowboys: the two riders by the lake
  cowboys0: R("cowboys"),
  // ...and 1 flash of light.: the flash on the skyline
  flash0: (s, f) => { const k = clamp01(1 - Math.abs(t(f - W(2, "flash")) - 0.2) / 0.8);
    return { light: "alpine", dof: 0, focus: TIP, wreck: "bare", glint: 0.3 + 0.7 * k, glintSize: 26, snow: "light", shadowR: 200,
      cam: kick(move({ pos: add(MEAD_CAM, 10, 0, 10), look: TIP, fov: vfov(22), roll: 0.03 }, { pos: add(MEAD_CAM, 10, 0.5, 12), look: TIP, fov: vfov(16), roll: -0.02 }, f, s.a, s.b, smooth, 0), f, W(2, "flash"), 1.0),
      subjects: [["the flash", TIP, 45]] }; },
  // And how it stayed hidden for so long is the strangest part.: the drab tail among the grey rocks
  because: R("because", (st) => far(st, 1.2)),
  // If you like weird history, subscribe.: the bomber over the clouds at dusk, held to screen left of the card
  sub1: (s, f) => ({ light: "afternoon", dof: 0, focus: PARKED.p, planes: DAYPLANES(), shadowR: 90,
    cam: mv(s, f, { pos: Fd(-10, 1.4, -8), look: Fd(-10, 0.27, 4), fov: 40 }, { pos: Fd(-9.4, 1.4, -7.6), look: Fd(-9.6, 0.27, 4.4), fov: 40 }),
    subjects: [["the B-17", Fd(0, 3, 24), 3]] }),

  // ===== 1 A brand-new plane =====
  // It starts with a brand-new B-17 Flying Fortress.: orbit the nose and the engines
  new: R("new", (st) => far(st, 1.1)),
  // Built in California, flown to Texas for changes, then on: the bomber flying west in daylight over the clouds
  ferry: (s, f) => { const p = cruise(f, s.a, 0, 0, 0, 38, { lights: 0, exhaust: 0.2 });
    return { light: "skydusk", dof: 0, focus: p.p, planes: [p], cam: { pos: add(p.p, 26, 4, -40), look: add(p.p, 4, 0, 0), fov: 32, roll: 0.04 - 0.05 * smooth(t(f - s.a) / 2) }, subjects: [["the bomber", p.p, 4]] }; },
  // ...to Pendleton, Oregon.: the field in the afternoon, the bombers parked on the apron, the hangar and the tower
  fieldday: (s, f) => ({ light: "afternoon", dof: 0, focus: PARKED.p, planes: DAYPLANES(), shadowR: 120,
    cam: mv(s, f, { pos: Fd(-36, 16, -44), look: Fd(0, 3, 26), fov: 40, roll: -0.03 }, { pos: Fd(-28, 12, -38), look: Fd(2, 3, 26), fov: 40, roll: 0.03 }),
    subjects: [["the B-17", Fd(0, 3, 24), 2]] }),
  // Its crew got there on the afternoon of June 28th, 1943.: the ten walking across the apron toward the bomber
  crewwalk: (s, f) => { const u = t(f - s.a);
    const crew = CREW_LINE.map(([w], i) => walker(w, 14 - 2.2 * (i % 5) - 0.9 * u * 0 + -1.1 * u, 0.04, -2 + (i >= 5 ? 1.6 : 0), -1.1, 0, i % 3 ? "neutral" : "grin", { side: { phase: (u * 0.7 + i * 0.23) % 1, mirror: true, stride: 0.7 } }))
      .map((q) => ({ ...q, p: Fd(q.p[0], q.p[1], q.p[2]) }));
    return { light: "afternoon", dof: 0.3, focus: Fd(6, 1.5, -1), planes: DAYPLANES(), people: crew,
      cam: mv(s, f, { pos: Fd(4, 2.4, -16), look: Fd(5, 1.6, 2), fov: 40, roll: 0.03 }, { pos: Fd(3, 2.2, -14.5), look: Fd(4, 1.6, 2), fov: 40, roll: -0.02 }),
      subjects: [["the crew", Fd(6, 1.5, -1), 2]] }; },
  // And most of them had barely met.: two of them face each other, a little awkward
  meet: (s, f) => { const a = Fd(-2.4, 0.04, 3.2), b = Fd(-3.5, 0.04, 3.3), m = L3(a, b, 0.5);
    return { light: "afternoon", dof: 0.6, focus: head(m), planes: DAYPLANES(), people: [P("shepard", a, "nervous", 1, { facing: 1 }), P("miller", b, "grin", -1, { facing: -1 })],
      cam: mv(s, f, { pos: add(m, 0.5, 1.4, -3.6), look: add(m, 0, 1.4, 0), fov: 40, roll: 0.03 }, { pos: add(m, 0.3, 1.45, -3.1), look: add(m, 0, 1.45, 0), fov: 40, roll: -0.02 }),
      subjects: [["Shepard", head(a), 0.2], ["Miller", head(b), 0.2]] }; },
  // They'd been picked to fill the last slot in a group of 30 bombers: a long line of bombers on the apron
  row30: (s, f) => ({ light: "afternoon", dof: 0, focus: PARKED.p, shadowR: 160,
    planes: [{ ...PARKED }, { ...PARKED, p: Fd(-40, B17.GROUND_Y, 24) }, { ...PARKED, p: Fd(40, B17.GROUND_Y, 24) }],
    cam: mv(s, f, { pos: Fd(70, 5, -20), look: Fd(0, 3, 24), fov: 36, roll: 0.03 }, { pos: Fd(62, 6, -24), look: Fd(-6, 3, 24), fov: 36, roll: -0.02 }),
    subjects: [["the bombers", Fd(0, 3, 24), 3]] }),
  // ...after another crew couldn't make the trip.: the operations officer at the board, a sheet in his hand
  slot: (s, f) => { const p = Rm(-1.1, 0, 2.9), hand = add(p, 0.3, 1.15, -0.25);
    return { light: "ops", dof: 0.5, focus: head(p), page: "route", key: Rm(0, 2.6, 1), people: [P("officer", p, "stern", 1, { hw: [hand] })], cards: [{ kind: "paper", p: add(hand, 0, 0.05, -0.02), spin: 0.1, s: 1 }],
      cam: mv(s, f, { pos: Rm(-0.4, 1.55, -0.9), look: Rm(-0.6, 1.4, 2.9), fov: 40, roll: 0.03 }, { pos: Rm(-0.5, 1.55, -0.5), look: Rm(-0.6, 1.4, 2.9), fov: 40, roll: -0.02 }),
      subjects: [["the officer", head(p), 0.2]] }; },
  // And they were being rushed.: the crew hurrying across the apron, fast
  rush: (s, f) => { const u = t(f - s.a);
    const crew = ["ronaghan", "tilotta", "hinds", "bell", "penick"].map((w, i) => { const x = 10 - 2.6 * i - 3.2 * u; return { ...walker(w, x, 0.04, 6 + (i % 2) * 1.2, -3.2, 0, i % 2 ? "nervous" : "stern", { side: { phase: (u * 2 + i * 0.3) % 1, mirror: true, stride: 1.2 } }), p: Fd(x, 0.04, 6 + (i % 2) * 1.2) }; });
    return { light: "afternoon", dof: 0.3, focus: Fd(2 - 3.2 * u, 1.5, 6.5), planes: DAYPLANES(), people: crew,
      cam: { pos: Fd(4 - 3.0 * u, 1.7, -6), look: Fd(1 - 3.2 * u, 1.5, 6.5), fov: 40, roll: 0.05 },
      subjects: [["the crew", Fd(1 - 3.2 * u, 1.5, 6.5), 2]] }; },
  // Crews were needed in Europe: the bomber climbing away into the last light
  europe: R("europe"),
  // ...and parts of their training had been cut short.: the crew in the operations office, the officer at the board
  brief: (s, f) => { const o = Rm(1.2, 0, 3.0);
    const sit = (w: string, x: number, z: number, e: Expr): Person3 => P(w, Rm(x, 0.05, z), e, 1, { mode: "sit", seated: true } as Partial<Person3>);
    return { light: "ops", dof: 0.4, focus: head(o), page: "route", key: Rm(0, 2.6, 1),
      people: [P("officer", o, "stern", -1, { hw: [add(o, -0.55, 1.5, 0.3)] }), sit("ronaghan", -0.4, 1.2, "neutral"), sit("phillips", 0.5, 1.2, "nervous"), sit("bell", -1.3, 1.3, "neutral")],
      cam: mv(s, f, { pos: Rm(-1.6, 1.7, -2.2), look: Rm(0.2, 1.2, 2.4), fov: 40, roll: 0.03 }, { pos: Rm(-1.3, 1.7, -1.8), look: Rm(0.2, 1.2, 2.4), fov: 40, roll: -0.02 }),
      subjects: [["the officer", head(o), 0.2]] }; },
  // One historian who studied them put it simply: they didn't have enough time.: Ronaghan at the yoke, close, the light going
  notime: (s, f) => ({ light: "cockpit", dof: 0.8, closeup: true, focus: head(PILOT, 0.85), key: Rm(0, 1.1, -0.4),
    people: [P("ronaghan", PILOT, "nervous", 0, { mode: "sit", hw: [Rm(-0.35, 1.0, -0.2)] }), P("tilotta", COPILOT, "neutral", 0, { mode: "sit", hw: [Rm(0.35, 1.0, -0.2)] })],
    cam: mv(s, f, { pos: Rm(0, 1.45, -1.9), look: Rm(0, 1.2, 0.85), fov: 44, roll: -0.03 }, { pos: Rm(0, 1.45, -1.6), look: Rm(0, 1.2, 0.85), fov: 44, roll: 0.03 }),
    subjects: [["Ronaghan", head(PILOT, 0.85), 0.2], ["Tilotta", head(COPILOT, 0.85), 0.2]] }),

  // ===== 2 Ten men =====
  // The pilot was Billy Ronaghan, 24.: Ronaghan by the bomber's nose
  pilot: onApron("ronaghan", 9, 13, "grin", 1.2),
  // Before the war, he was a New York City cop in the Bronx.: Ronaghan in his police blues, on a street of brick tenements
  cop: (s, f) => { const p = Fd(1.3, 0.1, -12); return { light: "afternoon", street: true, dof: 0.4, focus: head(p), people: [P("ronacop", p, "grin", 0)],
    cam: mv(s, f, { pos: add(p, 1.0, 1.2, -7.2), look: add(p, 0.2, 1.45, 0), fov: 46, roll: 0.02 }, { pos: add(p, 0.6, 1.2, -6.5), look: add(p, 0.1, 1.45, 0), fov: 46, roll: -0.02 }),
    subjects: [["Ronaghan", head(p), 0.2]] }; },
  // He already flew his own small plane: a small plane low over the field, banking
  ownplane: (s, f) => { const u = t(f - s.a), x = 60 - 14 * u, p = Fd(x, 22 + 2 * u, 120);
    return { light: "afternoon", dof: 0, focus: p, cub: { p, yaw: Math.PI, bank: 0.2 }, shadowR: 160,
      cam: { pos: Fd(30, 6, 40), look: add(p, -4, 0, 0), fov: 32, roll: 0.04 }, subjects: [["the small plane", p, 2]] }; },
  // ...and after Pearl Harbor, he signed up along with his 2 older brothers.: the three brothers in uniform side by side
  brothers: (s, f) => { const a = Fd(-1.0, 0.04, 3.0), b = Fd(0.1, 0.04, 3.2), c = Fd(-2.1, 0.04, 3.2);
    return { light: "afternoon", dof: 0.5, focus: head(a), planes: DAYPLANES(), people: [P("bro1", b, "grin", 0), P("ronaghan", a, "grin", 0), P("bro2", c, "neutral", 0)],
      cam: mv(s, f, { pos: add(a, 0.4, 1.35, -4.6), look: add(a, 0, 1.3, 0), fov: 40, roll: 0.03 }, { pos: add(a, 0.2, 1.4, -4.1), look: add(a, 0, 1.35, 0), fov: 40, roll: -0.02 }),
      subjects: [["the brothers", head(a), 0.6]] }; },
  // His co-pilot, Tony Tilotta, had fixed airplanes in Houston.: Tilotta at an engine, hands up on the cowling
  fixer: (s, f) => { const p = Fd(6.6, 0.04, 17.6), eng = Fd(5.0, 2.55, 20.2);
    return { light: "afternoon", dof: 0.5, focus: L3(head(p), eng, 0.4), planes: DAYPLANES(), people: [P("tilotta", p, "grin", -1, { hw: [add(eng, 0.5, -0.5, -1.0)], facing: -1 })],
      cam: mv(s, f, { pos: add(p, 3.2, 1.0, -4.8), look: add(p, -0.6, 1.5, 0.8), fov: 40, roll: 0.03 }, { pos: add(p, 2.6, 1.1, -4.2), look: add(p, -0.6, 1.5, 0.8), fov: 40, roll: -0.02 }),
      subjects: [["Tilotta", head(p), 0.2], ["the engine", eng, 0.8]] }; },
  // He had a little boy at home, and his wife Elsie was expecting their second.: Elsie and the boy in their parlour
  family: (s, f) => { const e = PAR(0.2, 2.6), b = PAR(0.85, 2.5);
    return { light: "parlour", dof: 0.6, focus: head(e), people: [P("elsie", e, "grin", 1), P("boy", b, "grin", -1)], cam: parlourCam(s, f, add(L3(e, b, 0.4), 0, 1.15, 0), 3.2), subjects: [["Elsie", head(e), 0.2], ["the boy", head(b, 1.1), 0.15]] }; },
  // The navigator, Leonard Phillips, had been in the Army since 1940.: Phillips at the route board, finger on the map
  navi: (s, f) => { const p = Rm(-0.9, 0, 3.0), hand = Rm(-0.45, 1.6, 3.76);
    return { light: "ops", dof: 0.5, focus: head(p), page: "route", key: Rm(0, 2.6, 1), people: [P("phillips", p, "neutral", 1, { hw: [hand] })],
      cam: mv(s, f, { pos: Rm(-1.9, 1.6, -0.6), look: Rm(-0.6, 1.5, 3.0), fov: 40, roll: 0.03 }, { pos: Rm(-1.7, 1.6, -0.2), look: Rm(-0.6, 1.5, 3.0), fov: 40, roll: -0.02 }),
      subjects: [["Phillips", head(p), 0.2]] }; },
  // The bombardier, Charles Suppes, loved drama and art: Suppes under the wing, a sketch pad in his hands
  suppes: (s, f) => { const p = Fd(-6, 0.04, 9), hand = add(p, 0, 1.05, -0.3);
    return { light: "afternoon", dof: 0.6, focus: head(p), planes: DAYPLANES(), people: [P("suppes", p, "grin", 0, { hw: [add(hand, -0.15, 0, 0), add(hand, 0.15, 0, 0)] })], cards: [{ kind: "paper", p: add(hand, 0, 0.08, -0.02), spin: 0, s: 1.1 }],
      cam: mv(s, f, { pos: add(p, -0.9, 1.35, -3.4), look: add(p, 0, 1.3, 0), fov: 40, roll: -0.03 }, { pos: add(p, -0.6, 1.4, -2.9), look: add(p, 0, 1.3, 0), fov: 40, roll: 0.02 }),
      subjects: [["Suppes", head(p), 0.2], ["the sketch", add(hand, 0, 0.08, -0.02), 0.1]] }; },
  // ...and drew cartoons in his spare time.: the cartoon itself, close in his hands
  cartoon: (s, f) => { const p = Fd(-6, 0.04, 9), hand = add(p, 0, 1.05, -0.3), cp = add(hand, 0, 0.08, -0.02);
    return { light: "afternoon", dof: 0.8, focus: cp, planes: DAYPLANES(), people: [P("suppes", p, "laugh", 0, { hw: [add(hand, -0.15, 0, 0), add(hand, 0.15, 0, 0)] })], cards: [{ kind: "cartoon", p: cp, spin: 0, s: 1.3 }],
      cam: kick(snap(add(cp, -0.15, 0.35, -2.1), add(cp, 0, 0.3, 0), f, s.a, { fov: 40, roll: 0.03 }, 1.5, 6), f, W(10, "cartoons"), 0.5),
      subjects: [["the cartoon", cp, 0.1]] }; },
  // The flight engineer, James Hinds, was 25, the oldest man on board.: Hinds by the waist gun window, the younger men beside him
  hinds: (s, f) => { const p = Fd(-9.5, 0.04, 14), a = Fd(-8.4, 0.04, 14.4), b = Fd(-10.6, 0.04, 14.4);
    return { light: "afternoon", dof: 0.5, focus: head(p), planes: DAYPLANES(), people: [P("hinds", p, "neutral", 0), P("newburn", a, "grin", -1), P("penick", b, "grin", 1)],
      cam: mv(s, f, { pos: add(p, 0.4, 1.4, -4.4), look: add(p, 0, 1.35, 0), fov: 40, roll: 0.03 }, { pos: add(p, 0.2, 1.45, -3.9), look: add(p, 0, 1.4, 0), fov: 40, roll: -0.02 }),
      subjects: [["Hinds", head(p), 0.2]] }; },
  // His assistant, Vaughn Miller, had tried to marry his sweetheart, Ruth: Miller and Ruth side by side, in their best
  miller: (s, f) => { const a = PAR(0.1, 2.6), b = PAR(0.8, 2.6);
    return { light: "parlour", dof: 0.6, focus: head(L3(a, b, 0.5)), people: [P("miller", a, "grin", 1), P("ruth", b, "grin", -1)], cam: parlourCam(s, f, add(L3(a, b, 0.5), 0, 1.4, 0), 3.4), subjects: [["Miller", head(a), 0.2], ["Ruth", head(b), 0.2]] }; },
  // A washed-out bridge stopped the wedding.: the plank bridge broken by the flooded creek, the middle gone
  bridge: (s, f) => { const c = Pk(BRIDGE[0], peakY(BRIDGE[0], BRIDGE[2]) + 1.2, BRIDGE[2]);
    return { light: "search", dof: 0, focus: c, bridge: true, shadowR: 80,
      cam: mv(s, f, { pos: add(c, 3, 8.2, -17), look: add(c, 0, -0.9, 0), fov: 44, roll: 0.03 }, { pos: add(c, 2, 7.4, -15.2), look: add(c, 0, -0.8, 0), fov: 44, roll: -0.02 }),
      subjects: [["the bridge", c, 3]] }; },
  // Ferguson Bell, from Alabama, ran the radio.: Bell at the radio set inside the bomber, headphones on
  bell: (s, f) => ({ light: "radio", bomber: true, dof: 0.8, focus: head(OPER, 0.85), key: LAMP_K, people: [P("bellR", OPER, "neutral", 1, { mode: "sit", hw: [Rm(0.85, 1.0, 2.7)] })],
    cam: mv(s, f, { pos: Rm(-0.6, 1.45, -1.2), look: Rm(0.6, 1.1, 2.6), fov: 40, roll: 0.03 }, { pos: Rm(-0.4, 1.4, -0.8), look: Rm(0.6, 1.1, 2.6), fov: 40, roll: -0.02 }),
    subjects: [["Bell", head(OPER, 0.85), 0.2], ["the radio", Rm(RADIO[0] - 0.4, 1.12, RADIO[2] - 0.12), 0.3]] }),
  // His assistant, Junior Newburn, from Oklahoma: Newburn on the apron
  newburn: onApron("newburn", -12, 8, "grin", -1.0),
  // ...had just bought his mother a new set of dishes.: his mother in the parlour, the new dishes stacked on the table
  dishes: (s, f) => { const m = PAR(0.35, 2.3), d = Rm(-0.47, 0.8, 1.78);
    return { light: "parlour", dof: 0.6, focus: L3(head(m), d, 0.5), dishes: true, people: [P("mother", m, "laugh", -1)],
      cam: mv(s, f, { pos: Rm(0.4, 1.4, -1.2), look: L3(add(m, 0, 1.2, 0), d, 0.5), fov: 40, roll: 0.03 }, { pos: Rm(0.25, 1.35, -0.8), look: L3(add(m, 0, 1.2, 0), d, 0.5), fov: 40, roll: -0.02 }),
      subjects: [["his mother", head(m), 0.2], ["the dishes", d, 0.15]] }; },
  // Jake Penick, a gunner from Texas, had planted trees in a national forest: Penick setting a pine seedling in the ground
  penick: (s, f) => { const p = gP(-120, -110), sap = gP(-119.45, -110.25);
    return { light: "search", dof: 0.6, focus: head(p), shadowR: 60, sapling: sap, people: [P("penick", p, "grin", 1, { hw: [add(sap, 0, 0.62, 0)] })],
      cam: mv(s, f, { pos: add(p, 0.8, 1.4, -4.0), look: add(p, 0.3, 1.1, 0), fov: 40, roll: 0.03 }, { pos: add(p, 0.6, 1.4, -3.5), look: add(p, 0.3, 1.1, 0), fov: 40, roll: -0.02 }),
      subjects: [["Penick", head(p), 0.2]] }; },
  // And Lewis Shepard, 6 foot 3 and the oldest of 5 boys: Shepard standing tall beside a shorter crewman
  shepard: (s, f) => { const p = Fd(3.6, 0.04, 9), q = Fd(4.6, 0.04, 9.2);
    return { light: "afternoon", dof: 0.6, focus: head(p, 1.7), planes: DAYPLANES(), people: [P("shepard", p, "grin", 0, { s: 1.1 }), P("bell", q, "neutral", -1)],
      cam: mv(s, f, { pos: add(p, 0.6, 1.4, -4.2), look: add(p, 0.4, 1.4, 0), fov: 40, roll: -0.03 }, { pos: add(p, 0.5, 1.45, -3.7), look: add(p, 0.4, 1.45, 0), fov: 40, roll: 0.02 }),
      subjects: [["Shepard", head(p, 1.7), 0.2]] }; },
  // ...wrote to his mother: his mother at the window reading his letter
  letter: (s, f) => { const m = PAR(1.2, 2.8), hand = add(m, -0.05, 0.9, -0.28);
    return { light: "parlour", dof: 0.7, focus: L3(head(m), hand, 0.5), people: [P("mother", m, "smile", 0, { hw: [add(hand, -0.12, 0, 0), add(hand, 0.12, 0, 0)] })], cards: [{ kind: "paper", p: add(hand, 0, 0.06, -0.02), spin: 0.05, s: 1 }],
      cam: parlourCam(s, f, add(m, 0, 1.25, 0), 2.9, -0.5), subjects: [["his mother", head(m), 0.2], ["the letter", add(hand, 0, 0.06, -0.02), 0.1]] }; },
  // ...that he'd just met the pilot, and that he seemed responsible.: Shepard and Ronaghan side by side by the nose
  metpilot: (s, f) => { const a = Fd(8.2, 0.04, 12.6), b = Fd(9.3, 0.04, 12.8), m = L3(a, b, 0.5);
    return { light: "afternoon", dof: 0.6, focus: head(m), planes: DAYPLANES(), people: [P("shepard", a, "grin", 1, { s: 1.1 }), P("ronaghan", b, "smile", -1)],
      cam: mv(s, f, { pos: add(m, -0.6, 1.4, -4.0), look: add(m, 0, 1.45, 0), fov: 40, roll: 0.03 }, { pos: add(m, -0.4, 1.45, -3.5), look: add(m, 0, 1.5, 0), fov: 40, roll: -0.02 }),
      subjects: [["Shepard", head(a, 1.7), 0.2], ["Ronaghan", head(b), 0.2]] }; },
  // 10 men. Most of them 21 or 22.: all ten in one row with gaps under the wing, one slow drift in (one shot, so no flash
  // cut; every man stays whole, the row's ends 8 % inside the frame at the end)
  tenclose: (s, f) => { const st = wide(SS.ten(s, f));
    return { ...st, light: "afternoon",
      people: CREW_LINE.map(([w], i) => P(w, Fd(4.5 - i, 0.04, 4.2), "smile", 0)),
      cam: mv(s, f, { pos: Fd(0.5, 3.1, -6.3), look: Fd(0, 1.15, 4.2), fov: 40, roll: 0.02 }, { pos: Fd(-0.2, 2.9, -4.6), look: Fd(0, 1.15, 4.2), fov: 40, roll: -0.02 }),
      subjects: [["the crew", Fd(0, 1.6, 4.2), 1.5]] }; },

  // ===== 3 The last call =====
  // Their orders were to fly to Grand Island, Nebraska: the route on the board
  route: R("route"),
  // After that, almost certainly, the war in Europe.: the bomber over the clouds at dusk
  europe2: (s, f) => { const st = hookSt(f - s.a + 40); return { ...st, closeup: false, cam: { ...st.cam, pos: add(st.cam.pos, -4, 2, -12), fov: 36, roll: -0.03 } }; },
  // At about 9 that night: the field at dusk, engines turning over
  night: R("night"),
  // ...they took off.: down the runway and up
  takeoff: R("takeoff"),
  // The plan was 4 hours, straight east, at 15,000 feet.: the bomber cruising over the cloud deck at dusk, from below and behind
  plan: (s, f) => { const p = cruise(f, s.a, 0, 0, 0, 40, { lights: 1, exhaust: 0.5 });
    return { light: "skydusk", dof: 0, focus: p.p, planes: [p], cam: { pos: add(p.p, -30, -3, -26), look: add(p.p, 2, 0, 0), fov: 32, roll: -0.04 }, subjects: [["the bomber", p.p, 4]] }; },
  // A second bomber was meant to fly with them.: two bombers on the apron at dusk, side by side
  second: (s, f) => ({ light: "dusk", dof: 0, focus: Fd(-20, 3, 22), shadowR: 120,
    planes: [{ ...PARKED, prop: 1, exhaust: 0.6, lights: 1 }, { ...PARKED, p: Fd(-40, B17.GROUND_Y, 24), prop: 1, exhaust: 0.6, lights: 1 }],
    cam: mv(s, f, { pos: Fd(-20, 6, -30), look: Fd(-20, 3, 24), fov: 40, roll: 0.03 }, { pos: Fd(-18, 5.5, -26), look: Fd(-20, 3, 24), fov: 40, roll: -0.02 }),
    subjects: [["the two bombers", Fd(-20, 3, 24), 3]] }),
  // But they were 10 minutes late taking off: the crew running to their plane at dusk
  late: (s, f) => { const u = t(f - s.a);
    const crew = ["shepard", "miller", "suppes", "newburn"].map((w, i) => { const x = -6 + 2.0 * i + 3.4 * u; return { ...walker(w, x, 0.04, 9 + (i % 2), 3.4, 0, "nervous", { side: { phase: (u * 2.1 + i * 0.27) % 1, mirror: false, stride: 1.25 } }), p: Fd(x, 0.04, 9 + (i % 2)) }; });
    return { light: "dusk", dof: 0.3, focus: Fd(-2 + 3.4 * u, 1.5, 9.5), planes: [{ ...PARKED, prop: 1, exhaust: 0.7, lights: 1 }], people: crew,
      cam: { pos: Fd(-3 + 3.2 * u, 1.6, -3.5), look: Fd(-1 + 3.4 * u, 1.6, 9.5), fov: 40, roll: -0.05 }, subjects: [["the crew", Fd(-1 + 3.4 * u, 1.5, 9.5), 2]] }; },
  // ...and only 1 of the 2 reached Nebraska.: one bomber alone over the clouds in the last light
  onlyone: (s, f) => { const p = cruise(f, s.a, 30, 10, 2, 40, { lights: 1, exhaust: 0.5 });
    return { light: "skydusk", dof: 0, focus: p.p, planes: [p], cam: { pos: add(p.p, 34, 6, -60), look: add(p.p, 6, 0, 0), fov: 30, roll: 0.03 }, subjects: [["the bomber", p.p, 4]] }; },
  // Around midnight, Ronaghan came on the radio.: the cockpit at night
  cockpit: R("cockpit"),
  // He gave his position: near the Powder River, in Wyoming.: the bomber at night over the clouds
  powder: R("powder"),
  // It was the last thing anyone ever heard from that plane.: the radio room at Casper, listening
  radio: R("radio"),
  // There was no moon that night, and the weather was bad.: the bomber in the dark, cloud tops close below
  nomoon: (s, f) => { const p = cruise(f, s.a, -10, 0, -2, 40, { lights: 1, exhaust: 1 });
    return { light: "skynight", dof: 0, focus: p.p, planes: [p], storm: { flash: 0 }, cam: { pos: add(p.p, 30, -1, -34), look: add(p.p, 3, 0, 0), fov: 34, roll: 0.07 * Math.sin(t(f) * 0.8) }, subjects: [["the bomber", p.p, 4]] }; },
  // In Nebraska, the bomber never landed.: an empty runway, its lights on, nobody coming
  empty: (s, f) => ({ light: "dusk", dof: 0, focus: Fd(20, 1, RWY), shadowR: 100,
    cam: mv(s, f, { pos: Fd(80, 3, RWY - 2), look: Fd(-60, 2, RWY), fov: 36, roll: 0.02 }, { pos: Fd(74, 3.2, RWY - 2), look: Fd(-60, 3, RWY), fov: 36, roll: -0.02 }),
    subjects: [["the runway", Fd(20, 0.2, RWY), 10]] }),

  // ===== 4 The search =====
  week: R("week", (st) => shift(st, 0, 4, 0)),
  // Searchers out of Casper covered central Wyoming, from the Idaho line all the way to South Dakota.: high over the empty hills
  hills: (s, f) => { const x = -520 + 30 * t(f - s.a), cp = Fd(x, 46, 300);
    return { light: "afternoon", dof: 0, focus: cp, cub: { p: cp, yaw: 0, bank: 0.12 },
      cam: { pos: add(cp, -16, 10, -34), look: add(cp, 6, -14, 30), fov: 44, roll: 0.03 - 0.05 * smooth(t(f - s.a) / 3) },
      subjects: [["the search plane", cp, 3]] }; },
  // For a week, they found nothing.: the empty hills, the plane small
  nothing: R("nothing"),
  // Then the search was called off: the officer turns away from the board, the sheet face down
  calledoff: (s, f) => { const p = Rm(-0.9, 0, 3.0);
    return { light: "ops", dof: 0.5, focus: head(p), page: "ranges", key: Rm(0, 2.6, 1), people: [P("officer", p, "stern", -1, { facing: -1 })],
      cam: mv(s, f, { pos: Rm(0.6, 1.5, -0.8), look: Rm(-0.7, 1.45, 3.0), fov: 40, roll: -0.03 }, { pos: Rm(0.5, 1.5, -0.4), look: Rm(-0.7, 1.45, 3.0), fov: 40, roll: 0.02 }),
      subjects: [["the officer", head(p), 0.2]] }; },
  // ...and in July, 10 families got the same news. Missing.: a mother in her parlour with the telegram
  telegram: (s, f) => { const m = PAR(0.6, 2.6), hand = add(m, -0.05, 1.05, -0.28);
    return { light: "parlour", dof: 0.7, focus: L3(head(m), hand, 0.5), people: [P("mother", m, "shock", 0, { hw: [add(hand, -0.1, 0, 0), add(hand, 0.1, 0, 0)] })], cards: [{ kind: "telegram", p: add(hand, 0, 0.06, -0.02), spin: 0.04, s: 1.1 }],
      cam: parlourCam(s, f, add(m, 0, 1.25, 0), 2.8), subjects: [["the mother", head(m), 0.2], ["the telegram", add(hand, 0, 0.06, -0.02), 0.1]] }; },
  // A year went by, and the plane still hadn't turned up.: winter on the ridge, the wreck under snow
  snow: R("snow"),
  // So the Army tried again.: the officer and the forest supervisor at the ranges board
  again: (s, f) => { const o = Rm(-1.2, 0, 3.0), r = Rm(1.2, 0, 3.0);
    return { light: "ops", dof: 0.3, focus: BOARD, page: "ranges", key: Rm(0, 2.6, 1), people: [P("officer", o, "stern", 1), P("ranger", r, "neutral", -1)],
      cam: mv(s, f, { pos: Rm(0.3, 1.6, -2.4), look: Rm(0, 1.45, 3.2), fov: 40, roll: 0.03 }, { pos: Rm(0.2, 1.6, -1.9), look: Rm(0, 1.45, 3.2), fov: 40, roll: -0.02 }),
      subjects: [["the board", BOARD, 0.4]] }; },
  // This time they went after the mountains.: the search plane over the Bighorns
  ranges: R("ranges"),
  // The Wind River Range, the Absaroka Range and the Bighorns: the board with the three ranges, close
  rangesB: (s, f) => ({ light: "ops", dof: 0, focus: BOARD, page: "ranges", key: Rm(0, 2.6, 1),
    cam: mv(s, f, { pos: Rm(0.3, 1.85, 1.5), look: Rm(0.1, 1.8, 3.86), fov: 40, roll: 0.03 }, { pos: Rm(-0.2, 1.85, 1.75), look: Rm(-0.1, 1.8, 3.86), fov: 40, roll: -0.02 }),
    subjects: [["the ranges", BOARD, 0.4]] }),
  // ...with a mountain and ski team from Utah helping on the ground.: the climbers on the boulders
  climbers: R("climbers", (st) => far(mirrorRoll(st), 1.1)),
  // The Bighorn forest supervisor even told them the one place nobody had checked: the supervisor at the board
  ring: R("ring", (st) => far(st, 1.15)),
  // ...the area within 5 miles of Cloud Peak: the red ring, closer, the forest supervisor from #69 still at the board,
  // his hand on the CLOUD PEAK ring (a person in this run: FAULTS.md, Bomber r4 #70-80)
  ringc: (s, f) => { const p = Rm(0.42, 0, 3.32), hand = add(ringAt, 0.1, -0.04, -0.06);
    return { light: "ops", dof: 0.4, focus: L3(head(p), ringAt, 0.6), page: "ring", key: Rm(0, 2.6, 1), people: [P("ranger", p, "set", 1, { hw: [hand] })],
      cam: kick(mv(s, f, { pos: Rm(-0.75, 1.78, 1.0), look: Rm(0.08, 1.7, 3.7), fov: 42, roll: -0.04 }, { pos: Rm(-0.65, 1.78, 1.3), look: Rm(0.06, 1.72, 3.7), fov: 42, roll: 0.02 }), f, W(26, "cloud"), 0.6),
      subjects: [["the ring", ringAt, 0.12], ["the forest supervisor", head(p), 0.2]] }; },
  // ...the highest point in the range.: the two Utah climbers from #68 on the slope below, one shading his eyes, and
  // Cloud Peak high above them
  cloudpk: (s, f) => { const a = gP(-40, 38), b = gP(-42.6, 39.6), u = smooth((f - s.a) / Math.max(1, s.b - s.a));
    const cam0: V3 = add(gP(-37.6, 33.2), 0, 1.4, 0), cam1: V3 = add(gP(-38.0, 33.9), 0, 1.4, 0), cp = L3(cam0, cam1, u);
    const dx = cp[0] - b[0], dz = cp[2] - b[2], n = Math.hypot(dx, dz) || 1, tx = dx / n, tz = dz / n;
    const shade: V3 = [b[0] + 0.18 * tx - 0.27 * tz, b[1] + 1.7, b[2] + 0.18 * tz + 0.27 * tx];
    return { light: "search", dof: 0, focus: head(a), wreck: "worn", snow: "light", shadowR: 160,
      people: [P("sol1", a, "set", 1, { headTilt: -0.12 }), P("sol2", b, "nervous", 1, { headTilt: -0.15, hw: [shade] })],
      cam: mv(s, f, { pos: cam0, look: add(cam0, -4.4, 2.0, 9.0), fov: 62, roll: -0.03 }, { pos: cam1, look: add(cam1, -4.6, 2.1, 9.0), fov: 60, roll: 0.03 }),
      subjects: [["Cloud Peak", Pk(-150, 158, 265), 30], ["the climbers", head(a), 0.3]] }; },
  // And still, they found nothing.: the search plane overhead, the wreck right under it
  still: R("still"),

  // ===== 5 Hiding in plain sight =====
  // So how do you lose a bomber with wings more than 100 feet across?: the whole bomber from the front, wingtip to wingtip,
  // three ground crew standing in front of the wing for scale
  span: (s, f) => { const g1 = Fd(11.6, 0.04, 16.4), g2 = Fd(12.3, 0.04, 18.0), g3 = Fd(11.3, 0.04, 31.8);
    return { light: "afternoon", dof: 0, focus: PARKED.p, planes: DAYPLANES(), shadowR: 120,
      people: [P("gc1", g1, "set", 1), P("gc2", g2, "set", 0), P("gc3", g3, "set", -1)],
      cam: mv(s, f, { pos: Fd(23, 1.9, 23.2), look: Fd(0, 3.4, 24), fov: 56, roll: 0.02 }, { pos: Fd(21.2, 2.0, 23.6), look: Fd(0, 3.4, 24), fov: 56, roll: -0.02 }),
      subjects: [["the wings", Fd(0, 3, 24), 3], ["the ground crew", head(g1), 0.2]] }; },
  // First, it was in the wrong place.: the operations officer at the route board, his finger on the gap between the
  // planned line and the Bighorns
  wrong: (s, f) => { const o = Rm(0.78, 0, 3.3), hand = Rm(0.2, 1.78, 3.8);
    return { light: "ops", dof: 0.4, focus: L3(head(o), hand, 0.5), page: "route", key: Rm(0, 2.6, 1), people: [P("officer", o, "set", 1, { hw: [hand] })],
      cam: mv(s, f, { pos: Rm(-0.9, 1.72, -0.5), look: Rm(0.1, 1.62, 3.86), fov: 42, roll: -0.03 }, { pos: Rm(-0.8, 1.72, -0.1), look: Rm(0.1, 1.62, 3.86), fov: 42, roll: 0.02 }),
      subjects: [["the route", BOARD, 0.4], ["the officer", head(o), 0.2]] }; },
  // More than 100 miles off its route.: at night, the bomber heading toward mountains it was never meant to see
  offroute: R("course", mirrorRoll),
  // Second, it hit way up above the tree line.: the two searchers walking under the last pines, the grey ridge far above
  trees: (s, f) => { const u = t(f - s.a), a = gP(72 - 0.9 * u, 26), b = gP(74.4 - 0.9 * u, 27.0), mid = L3(a, b, 0.5);
    return { light: "search", dof: 0, focus: head(a), wreck: "worn", snow: "light", shadowR: 160,
      people: [walker("sol1", a[0], a[1], a[2], -0.01, 0, "set", { side: { phase: (u * 0.6) % 1, mirror: true, stride: 0.55 } }), walker("sol2", b[0], b[1], b[2], -0.01, 0, "nervous", { side: { phase: (u * 0.6 + 0.45) % 1, mirror: true, stride: 0.55 } })],
      cam: mv(s, f, { pos: add(mid, -1.0, 1.0, -9.5), look: add(mid, -4, 7.5, 30), fov: 50, roll: 0.03 }, { pos: add(mid, -1.4, 1.0, -8.8), look: add(mid, -4.4, 8.5, 30), fov: 50, roll: -0.02 }),
      subjects: [["the searchers", head(a), 0.3], ["the ridge", Pk(WRECK_X, crestY(WRECK_X) - 8, CREST_Z), 20]] }; },
  // There were no snapped trees and no burned forest to point the way.: two searchers on horseback at the edge of the
  // pines, the forest below the slope whole and green
  pines: (s, f) => { const u = t(f - s.a), x = -53.6 - 0.5 * u;
    return { light: "search", dof: 0, focus: Pk(x - 1.5, 2.2, -109.5), shadowR: 160, wreck: "worn", snow: "light",
      horses: [horse(2, x, -110.5, -0.5, "walk", "hiker1", "nervous"), horse(3, x - 2.3, -112.6, -0.5, "walk", "hiker2", "set")],
      cam: mv(s, f, { pos: Pk(-49.0, 2.3, -117.5), look: Pk(-110, 8, -40), fov: 44, roll: 0.03 }, { pos: Pk(-51.2, 2.5, -116.0), look: Pk(-113, 8, -40), fov: 42, roll: -0.02 }),
      subjects: [["the searchers", Pk(x - 1.5, 2.4, -109.5), 0.6], ["the trees", Pk(-120, 6, -60), 20]] }; },
  // And third, its own paint.: back at Pendleton, a ground crewman by the bomber's olive-drab tail, the paint fresh
  painted: (s, f) => { const g = Fd(-10.9, 0.04, 15.9);
    return { light: "afternoon", dof: 0.4, focus: Fd(-12, 3.2, 24), planes: DAYPLANES(), shadowR: 120, people: [P("gc1", g, "set", -1)],
      cam: kick(mv(s, f, { pos: Fd(-3.5, 3.4, 12.0), look: Fd(-11.5, 1.6, 24), fov: 46, roll: -0.03 }, { pos: Fd(-4.2, 3.4, 12.8), look: Fd(-11.5, 1.6, 24), fov: 46, roll: 0.02 }), f, W(31, "paint"), 0.6),
      subjects: [["the tail", Fd(-12, 3.2, 24), 2], ["the ground crewman", head(g), 0.2]] }; },
  // On a gray ridge of broken rock, the bomber's paint blended right in.: across the rubble, the drab skin among the stones
  rocks: R("rocks", (st) => far(st, 1.15)),
  // It looked like more rock.: a searcher in the meadow shades his eyes and looks up at the grey ridge: nothing to see
  mountain: (s, f) => { const p = gP(-10.6, -226.5), u = smooth((f - s.a) / Math.max(1, s.b - s.a)), cp: V3 = Pk(-12.6 + 0.3 * u, 1.2, -233.5 + 0.4 * u);
    const dx = cp[0] - p[0], dz = cp[2] - p[2], n = Math.hypot(dx, dz) || 1, tx = dx / n, tz = dz / n;
    return { light: "alpine", dof: 0, focus: head(p), wreck: "od", snow: "light", shadowR: 200,
      people: [P("sol3", p, "set", 0, { headTilt: -0.15, hw: [[p[0] + 0.18 * tx - 0.27 * tz, p[1] + 1.7, p[2] + 0.18 * tz + 0.27 * tx]] })],
      cam: { pos: cp, look: L3(head(p), RIDGE_LOOK, 0.035), fov: 40, roll: 0.03 - 0.04 * u },
      subjects: [["the searcher", head(p), 0.2], ["the ridge", RIDGE_LOOK, 6]] }; },

  // ===== 6 The glint =====
  cowboys: R("cowboys", (st) => far(st, 1.1)),
  names: R("names", (st) => far(st, 1.2)),
  cattle: R("cattle"),
  look: R("look", (st) => shift(far(st, 1.0), 1.3, 0.3, 0)), // held right of the caption, so it never covers his face
  flash: R("flash"),
  // 2 years of sun, wind and snow had worn the paint away.: one engine and its propeller, the same view as time passes:
  // drab under heavy snow, the paint patchy, then bare metal
  worn: (s, f) => { const u = (f - s.a) / Math.max(1, s.b - s.a);
    return { light: u < 0.34 ? "winter" : "alpine", dof: 0.3, focus: ENGINE, wreck: u < 0.34 ? "od" : u < 0.67 ? "worn" : "bare", snow: u < 0.34 ? "heavy" : "light", shadowR: 60,
      cam: mv(s, f, { pos: add(ENGINE, 0.9, 1.9, -5.6), look: add(ENGINE, -0.2, -0.15, 0), fov: 40, roll: -0.03 }, { pos: add(ENGINE, 0.8, 1.75, -5.0), look: add(ENGINE, -0.2, -0.15, 0), fov: 40, roll: 0.02 }),
      subjects: [["the engine", ENGINE, 1.3]] }; },
  // The bare aluminum underneath was shining.: that engine, bare metal, the sun glinting off its ring
  bare: (s, f) => { const g = add(ENGINE, -0.45, 0.6, -0.75), k = clamp01(1 - Math.abs(t(f - W(34, "shining")) - 0.15) / 0.8);
    return { light: "alpine", dof: 0.3, focus: ENGINE, wreck: "bare", snow: "light", shadowR: 60, glint: 0.45 + 0.55 * k, glintSize: 2.0, glintAt: g,
      cam: kick(mv(s, f, { pos: add(ENGINE, -1.0, 1.4, -4.4), look: add(ENGINE, -0.25, -0.05, 0), fov: 40, roll: 0.04 }, { pos: add(ENGINE, -0.9, 1.3, -3.9), look: add(ENGINE, -0.25, -0.05, 0), fov: 40, roll: -0.02 }), f, W(34, "shining"), 0.6),
      subjects: [["the engine", ENGINE, 1.3]] }; },
  // The 2 men climbed up: the two cowboys on foot in the boulders, climbing
  cclimb: (s, f) => { const u = t(f - s.a), base = gP(WRECK_X + 21.4 - 0.6 * u, WRECK_Z - 22.8); // a strip clear of boulders (the old one ran through two)
    return { light: "alpine", dof: 0.4, focus: head(base), wreck: "bare", snow: "light",
      people: [walker("bader", base[0], base[1], base[2], -0.01, 0, "stern", { side: { phase: (u * 0.7) % 1, mirror: true, stride: 0.55 } }), (() => { const q = gP(base[0] + 1.8, base[2] - 1.0); return walker("kirk", q[0], q[1], q[2], -0.01, 0, "neutral", { side: { phase: (u * 0.7 + 0.4) % 1, mirror: true, stride: 0.55 } }); })()],
      cam: mv(s, f, { pos: add(base, 5, 5.2, -10.5), look: add(base, 1, 0.6, 0), fov: 40, roll: -0.04 }, { pos: add(base, 3.8, 4.9, -9.8), look: add(base, 0.6, 0.6, 0), fov: 40, roll: 0.03 }),
      subjects: [["the cowboys", head(base), 0.4]] }; },
  // ...and they found the wreck.: they stop, the wreck spread out in front of them
  found: R("found"),
  // Then they went to the nearest Forest Service work site to report it.: the two ride into the Forest Service camp, the ranger comes out
  report: (s, f) => { const u = t(f - s.a), x = CAMP[0] - 10.5 + 1.6 * u, z = CAMP[2] - 3, r = gP(CAMP[0] - 1.5, CAMP[2] - 5.0);
    return { light: "alpine", dof: 0, focus: Pk(x, 2.2, z), wreck: "bare", camp: true, snow: "light",
      horses: [horse(0, x, z, 1.6, "walk", "bader", "nervous"), horse(1, x - 3.0, z + 1.2, 1.6, "walk", "kirk", "neutral")], people: [P("ranger", r, "neutral", -1)],
      cam: mv(s, f, { pos: Pk(CAMP[0] - 6, 2.6, CAMP[2] - 18), look: Pk(CAMP[0] - 5, 2.0, CAMP[2] - 3), fov: 40, roll: 0.03 }, { pos: Pk(CAMP[0] - 5, 2.6, CAMP[2] - 16.5), look: Pk(CAMP[0] - 4, 2.0, CAMP[2] - 3), fov: 40, roll: -0.02 }),
      subjects: [["the cowboys", Pk(x, 2.4, z), 0.6], ["the ranger", head(r), 0.2]] }; },

  // ===== 7 Bringing them home =====
  // The Army moved fast.: officers striding across the apron in daylight (another air base, the same kind of field)
  army: (s, f) => { const u = t(f - s.a);
    const men = ["capt", "sol1", "sol2"].map((w, i) => { const x = 6 - 1.6 * i - 1.8 * u; return { ...walker(w, x, 0.04, 2 + 0.8 * i, -1.8, 0, "stern", { side: { phase: (u * 1.2 + i * 0.3) % 1, mirror: true, stride: 0.9 } }), p: Fd(x, 0.04, 2 + 0.8 * i) }; });
    return { light: "afternoon", dof: 0.3, focus: Fd(4 - 1.8 * u, 1.5, 3), planes: DAYPLANES(), people: men,
      cam: { pos: Fd(2 - 1.6 * u, 1.5, -7), look: Fd(3 - 1.8 * u, 1.5, 3), fov: 40, roll: 0.04 }, subjects: [["the soldiers", Fd(3 - 1.8 * u, 1.5, 3), 1.5]] }; },
  // By the next day, men from the air base at Rapid City and from Air Force headquarters in Colorado were on their way.: the party riding out past the lake
  onway: R("twist"),
  // They rode horses up to Misty Moon Lake: the riders along the shore, closer, the water beside them
  lakeride: (s, f) => { const u = t(f - s.a), x = -8 + 1.8 * u, z = LAKE.z - LAKE.rz * 1.36 + 0.8, mid = x - 5.4;
    return { light: "alpine", dof: 0, focus: Pk(mid, 1.6, z), wreck: "bare", snow: "light", shadowR: 60,
      horses: [horse(2, x, z, 1.8, "walk", "capt", "stern"), horse(3, x - 3.6, z + 0.4, 1.8, "walk", "sol1", "neutral"), horse(4, x - 7.2, z, 1.8, "walk", "sol2", "neutral"), horse(5, x - 10.8, z + 0.4, 1.8, "walk", "hiker1", "neutral")],
      cam: { pos: Pk(mid + 2.4, 5.6, z - 17), look: Pk(mid + 0.3, 1.7, z), fov: 40, roll: 0.03 - 0.05 * smooth(u / 2) },
      subjects: [["the recovery party", Pk(mid, 2.0, z), 1]] }; },
  // ...then climbed through boulder fields to the ridge.: on foot in the boulders, on a strip computed clear of every
  // boulder (0.6 m round each walker, nothing between them and the lens on any frame), slow, camera a little higher
  ride: R("ride", (st, s, f) => { const u = t(f - s.a), base = gP(WRECK_X + 25.5 + 0.55 * u, WRECK_Z - 29);
    const people = st.people!.map((q, i) => ({ ...q, p: gP(base[0] - 1.6 * i, base[2] - 0.9 * i) }));
    return { ...st, focus: head(base), people,
      cam: { ...mv(s, f, { pos: add(base, -5, 3.6, -11), look: add(base, -3, 1.6, 0), fov: 52, roll: 0.04 }, { pos: add(base, -3.5, 3.2, -10.4), look: add(base, -2.5, 1.6, 0), fov: 52, roll: -0.03 }), fov: st.cam.fov * 0.85 },
      subjects: [["the recovery party", head(base), 0.6]] }; }),
  // Hikers in the mountains were asked to help carry the men down.: two hikers in fedoras carry an empty stretcher up
  // behind a soldier (a strip of ground with no boulder on it or between it and the lens)
  hikers: (s, f) => { const u = t(f - s.a), x = -32 + 0.5 * u, z = 203, gap = 2.3;
    const a = gP(x + gap / 2, z), b = gP(x - gap / 2, z), lead = gP(x + 2.9, z), mid = gP(x, z), ha = a[1] + 0.82, hb = b[1] + 0.82;
    const bearer = (who: string, p: V3, hand: V3, off: number) => walker(who, p[0], p[1], p[2], 0.01, 0, "set", { side: { phase: (u * 0.7 + off) % 1, mirror: false, stride: 0.5, carry: hand } });
    return { light: "alpine", dof: 0.3, focus: head(mid), wreck: "bare", snow: "light",
      people: [bearer("hiker1", a, [a[0] - 0.36, ha, z], 0), bearer("hiker2", b, [b[0] + 0.36, hb, z], 0.45),
        walker("sol3", lead[0], lead[1], lead[2], 0.01, 0, "set", { side: { phase: (u * 0.7 + 0.2) % 1, mirror: false, stride: 0.55 } })],
      cards: [{ kind: "litter", p: [x, (ha + hb) / 2, z - 0.06], spin: -Math.atan2(ha - hb, gap - 0.72), s: 1 }],
      cam: mv(s, f, { pos: add(mid, -0.3, 3.7, -8.2), look: add(mid, 0.5, 0.8, 0), fov: 40, roll: 0.03 }, { pos: add(mid, 0.2, 3.4, -7.4), look: add(mid, 0.5, 0.8, 0), fov: 40, roll: -0.02 }),
      subjects: [["the hikers", head(mid), 0.6], ["the stretcher", [x, (ha + hb) / 2, z], 0.3]] }; },
  // The wreck was spread across about a third of a mile.: high over the ridge, the pieces scattered down the slope
  spread: (s, f) => ({ light: "alpine", dof: 0, focus: WMID, wreck: "bare", snow: "light", shadowR: 200,
    cam: mv(s, f, { pos: add(WMID, 16, 12, -24), look: add(WMID, -2, 0, 3), fov: 44, roll: 0.03 }, { pos: add(WMID, 12, 11, -21), look: add(WMID, -3, 0, 3), fov: 44, roll: -0.02 }),
    subjects: [["the wreck", WMID, 4]] }),
  // The recovery crew worked to make sure every family got something of their son back.: two soldiers kneeling by the wreck, heads bowed
  // (the captain stands 0.6 m right of his old spot, which was inside a boulder; the camera is higher and further back,
  // looking down, so the rubble in front no longer hides the wreck and the captain stays above the captions)
  work: (s, f) => { const a = gP(WRECK_X - 5, WRECK_Z - 7), b = gP(WRECK_X - 7.2, WRECK_Z - 7.2), m = L3(a, b, 0.5);
    return { light: "alpine", dof: 0.3, focus: L3(head(m), WMID, 0.3), wreck: "bare", snow: "light",
      people: [P("sol1", a, "stern", 0, { headTilt: 0.12 }), P("capt", b, "stern", 0, { headTilt: 0.1 })],
      cam: mv(s, f, { pos: add(m, -2.4, 5.6, -11.6), look: L3(add(m, 0, -1.4, 0), WMID, 0.3), fov: 44, roll: 0.03 }, { pos: add(m, -2.0, 6.0, -11.0), look: L3(add(m, 0, -1.4, 0), WMID, 0.3), fov: 44, roll: -0.02 }),
      subjects: [["the soldiers", head(a), 0.3], ["the wreck", WMID, 4]] }; },
  // And while they were up there, Japan surrendered.: the headline in the ranger's hands at the camp
  over: R("over", (st) => shift(far(st, 1.25), 0.9, 0.05, 0)),
  // The war those 10 men had been flying toward was over.: the bare tail on the ridge, quiet
  tailq: R("europe", (st) => mirrorRoll(far(st, 1.2))),
  // The recovery crew only found out when they came back down.: the camp, the ranger waving the paper at the soldiers
  down: R("down", (st) => far(st, 1.1)),
  // Within days, the families finally had their answer.: a mother at her window, grieving, a folded letter held to her chest
  answer: (s, f) => { const m = PAR(1.4, 3.2), hand = add(m, 0, 1.04, -0.22);
    return { light: "parlour", dof: 0.6, focus: head(m), people: [P("mother", m, "sad", 0, { hw: [add(hand, -0.09, 0, 0), add(hand, 0.09, 0, 0)], headTilt: 0.1 })], cards: [{ kind: "paper", p: add(hand, 0, -0.04, -0.02), spin: -0.08, s: 0.85 }],
      cam: parlourCam(s, f, add(m, 0, 1.3, 0), 3.0, -0.7), subjects: [["the mother", head(m), 0.2]] }; },
  // And the 10 men went home, to be buried in their own towns.: a flag-draped coffin carried to a small-town church
  home: (s, f) => { const x = FUNERAL[0], z = FUNERAL[2], y = fieldY(FUNERAL[0] - SET.field[0], z);
    const c = Fd(x - SET.field[0], y, z), bearer = (w: string, dx: number): Person3 => P(w, add(c, dx, 0, 0.32), "pray", 0, { headTilt: 0.1, hw: [add(c, dx - 0.16, 0.98, 0.1), add(c, dx + 0.16, 0.98, 0.1)] });
    return { light: "afternoon", dof: 0.3, focus: add(c, 0, 1.3, 0), funeral: true,
      people: [bearer("bear1", 0.85), bearer("bear2", 0), bearer("bear3", -0.85), P("mourner", add(c, 2.4, 0, 0.7), "sad", 0, { headTilt: 0.12 }), P("mournerM", add(c, 3.2, 0, 1.1), "pray", 0, { headTilt: 0.1 })],
      cards: [],
      cam: mv(s, f, { pos: add(c, 0.9, 1.9, -8.6), look: add(c, 0.5, 1.75, 0), fov: 40, roll: 0.02 }, { pos: add(c, 0.6, 1.85, -7.8), look: add(c, 0.5, 1.7, 0), fov: 40, roll: -0.02 }),
      subjects: [["the coffin", add(c, 0, 1.0, 0), 1], ["the mother", add(c, 2.4, 1.55, 0.7), 0.2]] }; },
  // If you want more stories like this one, subscribe.: a quiet afternoon on the empty apron at Pendleton, the tower standing
  sub2: (s, f) => ({ light: "afternoon", dof: 0, focus: Fd(TOWER[0], 6, TOWER[2]), shadowR: 90,
    cam: mv(s, f, { pos: Fd(53.5, 1.4, -14), look: Fd(53.5, 0.27, -2), fov: 40 }, { pos: Fd(54.1, 1.4, -13.4), look: Fd(53.9, 0.27, -1.4), fov: 40 }),
    subjects: [["the tower", Fd(TOWER[0], 8, TOWER[2] - 4.5), 5]] }),

  // ===== 8 What happened? =====
  // So what happened that night?: the bomber in the dark toward the ridge
  course: R("course"),
  // The Army's report never named a cause.: the officer with the report, a single sheet
  report2: (s, f) => { const p = Rm(-0.4, 0, 2.8), hand = add(p, 0, 1.08, -0.3);
    return { light: "ops", dof: 0.6, focus: L3(head(p), hand, 0.4), page: "route", key: Rm(0, 2.6, 1), people: [P("officer", p, "stern", 0, { hw: [add(hand, -0.13, 0, 0), add(hand, 0.13, 0, 0)] })], cards: [{ kind: "paper", p: add(hand, 0, 0.06, -0.02), spin: 0.02, s: 1.1 }],
      cam: mv(s, f, { pos: Rm(0.2, 1.5, -1.0), look: add(p, 0, 1.3, 0), fov: 40, roll: 0.03 }, { pos: Rm(0.1, 1.5, -0.6), look: add(p, 0, 1.3, 0), fov: 40, roll: -0.02 }),
      subjects: [["the report", add(hand, 0, 0.06, -0.02), 0.1], ["the officer", head(p), 0.2]] }; },
  // There is one clue.: the wreck in the rocks, close and still
  clue: R("because", (st) => ({ ...mirrorRoll(far(st, 0.85)), wreck: "bare" })),
  // One of the men was found wearing an oxygen mask.: the cockpit at night, the pilots in their masks
  mask: (s, f) => ({ light: "cockpit", dof: 0.8, closeup: true, focus: head(PILOT, 0.85), key: Rm(0, 1.1, -0.4),
    people: [P("ronaghanM", PILOT, "stern", 0, { mode: "sit", hw: [Rm(-0.35, 1.0, -0.2)] }), P("tilottaM", COPILOT, "stern", 0, { mode: "sit", hw: [Rm(0.35, 1.0, -0.2)] })],
    cam: mv(s, f, { pos: Rm(0.2, 1.45, -1.5), look: Rm(-0.1, 1.25, 0.85), fov: 44, roll: 0.03 }, { pos: Rm(0.15, 1.45, -1.25), look: Rm(-0.1, 1.25, 0.85), fov: 44, roll: -0.02 }),
    subjects: [["Ronaghan", head(PILOT, 0.85), 0.2]] }),
  // That suggests the plane was climbing.: the bomber at night, nose up, climbing
  climbing: (s, f) => { const u = t(f - s.a), p: V3 = Sk(40 * u, 3 * u, 0), pl = flying(p, 0, { pitch: 0.16, lights: 1, exhaust: 1 });
    return { light: "skynight", dof: 0, focus: p, planes: [pl], cam: { pos: add(p, 24, -6, -34), look: add(p, 2, 1, 0), fov: 34, roll: 0.05 }, subjects: [["the bomber", p, 4]] }; },
  // The best guess is that in the dark and the bad weather: the bomber in cloud, dark
  dark: R("powder", (st, s, f) => ({ ...mirrorRoll(st), storm: { flash: bolt(f - s.a, [38, 62]) } })),
  // Ronaghan saw the ridge at the last second: Ronaghan, close, the shock
  saw: (s, f) => ({ light: "cockpit", dof: 0.8, closeup: true, focus: head(PILOT, 0.85), key: Rm(0, 1.1, -0.4),
    people: [P("ronaghan", PILOT, "shock", 0, { mode: "sit", hw: [Rm(-0.35, 1.0, -0.2)] })],
    cam: kick(snap(Rm(-0.45, 1.45, -1.25), Rm(-0.5, 1.25, 0.85), f, s.a, { fov: 44, roll: -0.03 }, 1.5, 6), f, W(44, "ridge"), 0.8),
    subjects: [["Ronaghan", head(PILOT, 0.85), 0.2]] }),
  // ...and pulled the nose up.: the bomber pitching up hard toward the dark crest
  pullup: (s, f) => { const u = t(f - s.a), p: V3 = Pk(WRECK_X - 2, crestY(WRECK_X) - 14 + 4 * u * u, 40 + 40 * u);
    return { light: "night", dof: 0, focus: p, planes: [flying(p, -Math.PI / 2, { lights: 1, exhaust: 1, pitch: 0.05 + 0.2 * smooth(u / 1.2) })], shadowR: 200,
      cam: { pos: add(p, 22, 2, -26), look: add(p, 0, 4, 30), fov: 40, roll: 0.05 }, subjects: [["the bomber", p, 6]] }; },
  // He almost made it.: the bomber climbing, all but over the black crest
  almost: (s, f) => { const u = clamp01((f - s.a) / Math.max(1, s.b - s.a)), y = crestY(WRECK_X), p = Pk(WRECK_X, y + 1.2 + 2.0 * u, CREST_Z - 30 + 20 * u);
    return { light: "night", dof: 0, focus: p, planes: [flying(p, -Math.PI / 2, { lights: 1, exhaust: 1, pitch: 0.18 })], shadowR: 200,
      cam: mv(s, f, { pos: Pk(WRECK_X + 46, y - 7, CREST_Z - 46), look: Pk(WRECK_X, y + 2, CREST_Z - 17), fov: 40, roll: 0.03 }, { pos: Pk(WRECK_X + 43, y - 6, CREST_Z - 43), look: Pk(WRECK_X, y + 2.5, CREST_Z - 14), fov: 40, roll: -0.02 }),
      subjects: [["the bomber", p, 8]] }; },
  // By one estimate, he needed just 50 to 100 more feet.: the crest in daylight, side on, the little height that was missing
  feet: (s, f) => ({ light: "alpine", dof: 0, focus: Pk(WRECK_X, crestY(WRECK_X), CREST_Z), wreck: "bare", snow: "light", shadowR: 200,
    cam: mv(s, f, { pos: Pk(WRECK_X + 160, crestY(WRECK_X) - 6, CREST_Z - 30), look: Pk(WRECK_X, crestY(WRECK_X) + 6, CREST_Z), fov: 36, roll: 0.02 }, { pos: Pk(WRECK_X + 150, crestY(WRECK_X) - 4, CREST_Z - 30), look: Pk(WRECK_X, crestY(WRECK_X) + 6, CREST_Z), fov: 36, roll: -0.02 }),
    subjects: [["the crest", Pk(WRECK_X, crestY(WRECK_X), CREST_Z), 20]] }),
  // The tail hit the top, and the plane came apart over the ridge.: wide at night: the tail strikes the crest, breaks off,
  // and the bomber and its pieces carry on over the far side (nobody shown)
  ridgen: (s, f) => { const X = WRECK_X + 22, y = crestY(X), d = t(f - W(46, "top")), after = Math.max(0, d);
    const p = Pk(X, y + 2.6 + (d < 0 ? 0.6 * d : 1.6 * after - 1.5 * after * after), CREST_Z + 12 + (d < 0 ? 24 * d : 13 * d));
    const pl = flying(p, -Math.PI / 2, { lights: d < 0.5 ? 1 : 0, exhaust: d < 0.9 ? 1 : 0, pitch: 0.18 - 0.3 * after, roll: 0.35 * after, broken: d >= 0 });
    const spark = d >= 0 && d < 0.7 ? 1 - d / 0.7 : 0, dust = d >= 0 ? clamp01(1 - d / 2.6) : 0;
    const puffs = d < 0 ? [] : [
      ...[0, 1, 2, 3, 4, 5].map((i) => ({ p: Pk(X + (i - 2.5) * (0.7 + 1.1 * d), y + 0.8 + (i % 3) * 0.7 + 1.2 * d, CREST_Z + (i % 2) * 2 + 2.5 * d), s: 3 + 4 * d + (i % 3), c: [0.34, 0.38, 0.52] as V3, a: 0.75 * dust })),
      { p: Pk(X + 1, y + 1.4, CREST_Z), s: 9 * (0.4 + spark), c: [1.6, 0.9, 0.35] as V3, a: spark, add: true }];
    return { light: "night", dof: 0, focus: Pk(X, y + 3, CREST_Z), shadowR: 200, planes: [pl], puffs, breakup: d >= 0 ? { hit: Pk(X, y, CREST_Z), d } : undefined,
      cam: kick(mv(s, f, { pos: Pk(X + 54, y + 9, CREST_Z - 26), look: Pk(X, y + 0.5, CREST_Z + 5), fov: 42, roll: 0.02 }, { pos: Pk(X + 57, y + 9.5, CREST_Z - 28), look: Pk(X, y + 0.5, CREST_Z + 10), fov: 42, roll: -0.02 }), f, W(46, "top"), 1.0),
      subjects: [["the crest", Pk(X, y + 1, CREST_Z), 14]] }; },
  // The report says all 10 were killed instantly.: the empty ridge at first light, nothing on it
  tenmem: (s, f) => { const c = Pk(WRECK_X, crestY(WRECK_X) - 6, CREST_Z);
    return { light: "dawn", dof: 0, focus: c, snow: "light", shadowR: 200,
      cam: mv(s, f, { pos: add(c, -62, -16, -96), look: add(c, 0, 2, 0), fov: 40, roll: 0.02 }, { pos: add(c, -56, -14, -88), look: add(c, 0, 3, 0), fov: 40, roll: -0.02 }),
      subjects: [["the ridge", c, 8]] }; },
  // Was it the weather?: storm cloud around the bomber at night
  weather: R("powder", (st, s, f) => ({ ...far(st, 1.3), storm: { flash: bolt(f - s.a, [4, 15]) } })),
  // A bad compass?: the instrument panel glowing, close
  compass: (s, f) => ({ light: "cockpit", dof: 0.4, closeup: true, focus: Rm(0, 0.72, -0.55), key: Rm(0, 1.1, -0.4),
    cam: mv(s, f, { pos: Rm(0.25, 1.2, 0.75), look: Rm(0.1, 0.74, -0.55), fov: 44, roll: 0.03 }, { pos: Rm(0.15, 1.12, 0.45), look: Rm(0.05, 0.74, -0.55), fov: 44, roll: -0.02 }),
    subjects: [["the panel", Rm(0, 0.72, -0.55), 0.3]] }),
  // A crew that never had enough time to train together?: the crew walking out to the plane, not quite in step
  crew2: (s, f) => { const st = shift(LONG.crewwalk(s, f), 1.0, 0, 0); return { ...st, light: "dusk", cam: { ...st.cam, roll: -st.cam.roll } }; }, // 1 m to screen left: Penick whole at the start
  // Nobody knows.: the ridge, quiet, today's light
  nobody: R("mountain", (st) => ({ ...shift(st, 10, 0, 0), light: "today" })),
  // And the stories people tell, about a lone survivor, or gold on board?: the wreck at evening, nobody there
  myth: (s, f) => { const st = LONG.wrecktoday(s, f); return { ...st, light: "alpine", cam: { ...st.cam, roll: -st.cam.roll } }; },
  // The historian who has studied this crash says neither is true.: the historian in the museum among the blades
  historian: (s, f) => { const p = MUS(-1.9, 2.0);
    return { light: "museum", dof: 0.5, focus: head(p), people: [P("historian", p, "set", -1)],
      cam: mv(s, f, { pos: Rm(-1.0, 1.45, -1.6), look: Rm(-1.0, 1.4, 2.4), fov: 40, roll: 0.03 }, { pos: Rm(-1.0, 1.45, -1.2), look: Rm(-1.0, 1.4, 2.4), fov: 40, roll: -0.02 }),
      subjects: [["the historian", head(p), 0.2]] }; },
  // As she put it, you didn't send payroll with a bombing crew.: the historian, close, calm
  payroll: (s, f) => { const p = MUS(-1.9, 2.0);
    return { light: "museum", dof: 0.7, focus: head(p), people: [P("historian", p, "set", -1)],
      cam: kick(snap(add(p, 0.5, 1.5, -2.2), add(p, 0, 1.5, 0), f, s.a, { fov: 40, roll: -0.03 }, 1.5, 6), f, W(48, "payroll"), 0.5),
      subjects: [["the historian", head(p), 0.2]] }; },

  // ===== END Bomber Mountain =====
  // A local group called the War Dads put up a plaque for the crew: the three War Dads at the stone by the lake, one with
  // his hand on it (the line's subject is on screen, not only its object)
  plaque: (s, f) => { const q = PLAQUE_SHORE, pl: V3 = [q[0], peakY(q[0], q[2]) + 1.0, q[2]];
    return { light: "alpine", dof: 0, focus: pl, ...TODAY, plaque: true, plaqueAt: q, shadowR: 160, people: warDads(),
      cam: mv(s, f, { pos: add(pl, 0.9, 1.0, -7.0), look: add(pl, 0.4, 0.1, 0), fov: 34, roll: 0.03 }, { pos: add(pl, 0.6, 0.95, -6.4), look: add(pl, 0.4, 0.1, 0), fov: 34, roll: -0.02 }),
      subjects: [["the plaque", pl, 0.5]] }; },
  // ...near Florence Lake, below the ridge.: the wide, from the other side and higher, the men still at the stone
  plaquec: (s, f) => { const q = PLAQUE_SHORE, pl: V3 = [q[0], peakY(q[0], q[2]) + 1.0, q[2]];
    return { light: "alpine", dof: 0.3, focus: pl, ...TODAY, plaque: true, plaqueAt: q, shadowR: 160, people: warDads(),
      cam: mv(s, f, { pos: add(pl, -4.5, 3.4, -10.5), look: add(pl, 0.5, 0.2, 6), fov: 40, roll: -0.03 }, { pos: add(pl, -4.1, 3.2, -9.8), look: add(pl, 0.5, 0.2, 6), fov: 40, roll: 0.02 }),
      subjects: [["the plaque", pl, 0.5]] }; },
  // And on August 22nd, 1946, the Forest Service gave that unnamed ridge a name. Bomber Mountain.: the ridge from the lake, held through the name
  todayR: R("today"),
  // The wreck is still up there today.: the wreck in today's light, wide
  wrecktoday: (s, f) => ({ light: "today", dof: 0, focus: WMID, ...TODAY, shadowR: 200,
    cam: mv(s, f, { pos: add(WMID, -16, 8, -24), look: add(WMID, 0, 0, 2), fov: 40, roll: -0.03 }, { pos: add(WMID, -14, 7.5, -22), look: add(WMID, 0, 0, 2), fov: 40, roll: 0.02 }),
    subjects: [["the wreck", WMID, 4]] }),
  // The engines and pieces of the plane, still lying on the rocks.: along the rubble, the engines among the stones
  engines: (s, f) => ({ light: "today", dof: 0.35, focus: ENGINE, ...TODAY, shadowR: 60,
    // low beside one engine, its cylinders and hub toward us, the wing panel on the rocks beyond
    cam: mv(s, f, { pos: add(ENGINE, -4.1, 1.9, -2.9), look: add(ENGINE, 1.3, -0.3, -0.6), fov: 42, roll: -0.03 }, { pos: add(ENGINE, -3.6, 1.75, -2.7), look: add(ENGINE, 1.3, -0.3, -0.6), fov: 40, roll: 0.02 }),
    subjects: [["the engine", ENGINE, 1.3]] }),
  // Over the years, people hauled off pieces.: two people carry a torn piece of the plane's skin between them, away from the wreck
  haul: (s, f) => { const u = t(f - s.a), x = WRECK_X - 2.75 + 0.7 * u, z = WRECK_Z - 9, gap = 2.3;
    // screen left is +x: both walk that way, the piece held at hip height, one end each
    const mid = gP(x, z), y = mid[1], a: V3 = [x + gap / 2, y, z], b: V3 = [x - gap / 2, y, z];
    const bearer = (who: string, p: V3, hand: V3, off: number) => walker(who, p[0], p[1], p[2], 0.01, 0, "stern", { side: { phase: (u * 0.7 + off) % 1, mirror: false, stride: 0.5, carry: hand } });
    return { light: "today", dof: 0.3, focus: head(mid), ...TODAY,
      people: [bearer("hiker", a, [a[0] - 0.36, y + 0.8, z], 0), bearer("visitor", b, [b[0] + 0.36, y + 0.8, z], 0.45)],
      cards: [{ kind: "salvage", p: [x, y + 0.98, z + 0.06], spin: 0.02 * Math.sin(u * 4.4), s: 1 }],
      cam: mv(s, f, { pos: add(mid, -1.2, 3.3, -7.8), look: add(mid, 0.2, 1.05, 1), fov: 40, roll: 0.03 }, { pos: add(mid, -0.6, 3.1, -7.3), look: add(mid, 0.2, 1.05, 1), fov: 40, roll: -0.02 }),
      subjects: [["the hikers", head(mid), 0.2], ["the piece", [x, y + 0.98, z], 0.3], ["the wreck", WMID, 4]] }; },
  // Some of them, propeller blades and machine guns, were left at a museum: the museum, the three blades standing in a row
  museum: (s, f) => ({ light: "museum", dof: 0, focus: Rm(0.9, 1.2, 2.8),
    cam: mv(s, f, { pos: Rm(1.0, 1.5, -2.6), look: Rm(0.9, 1.2, 2.8), fov: 46, roll: 0.03 }, { pos: Rm(0.8, 1.5, -2.2), look: Rm(0.9, 1.2, 2.8), fov: 46, roll: -0.02 }),
    subjects: [["the blades", Rm(0, 1.3, 2.8), 0.4]] }),
  // ...in Buffalo, Wyoming, with no name attached.: the machine gun on its case, a visitor looking
  gun: (s, f) => { const p = Rm(1.6, 0, 2.0);
    return { light: "museum", dof: 0.4, focus: Rm(2.9, 1.0, 3.0), people: [P("visitor", p, "neutral", 1)],
      cam: mv(s, f, { pos: Rm(2.3, 1.4, -0.6), look: Rm(2.3, 1.05, 2.9), fov: 40, roll: -0.03 }, { pos: Rm(2.4, 1.4, -0.3), look: Rm(2.35, 1.05, 2.9), fov: 40, roll: 0.02 }),
      subjects: [["the gun", Rm(2.9, 1.0, 3.0), 0.3], ["the visitor", head(p), 0.2]] }; },
  // And if you stand below the ridge when the sun is just right: a hiker by the lake, in profile, turned up toward the ridge
  hiker: (s, f) => { const p = gP(-6, -14), look = add(p, 0.77, 1.45, 0.64);
    return { light: "today", dof: 0.3, focus: head(p), wreck: "bare", snow: "light", plaque: true, shadowR: 40,
      people: [P("hiker", p, "smile", 0, { side: { phase: 0, mirror: false, stride: 0 }, tilt: -0.14 })],
      cam: mv(s, f, { pos: add(look, 3.0, -0.4, -3.6), look, fov: 57, roll: -0.02 }, { pos: add(look, 2.7, -0.4, -3.25), look, fov: 57, roll: 0.02 }),
      subjects: [["the hiker", head(p), 0.2]] }; },
  // ...you might still catch a flash.: the fin today, the glint
  shines: (s, f) => { const st = LONG.bare(s, f), k = clamp01(1 - Math.abs(t(f - Cn(53, "flash", 1)) - 0.1) / 0.7);
    return { ...st, light: "today", glint: 0.4 + 0.6 * k, cam: { ...st.cam, pos: add(st.cam.pos, 0.6, 0.3, -0.8), roll: -st.cam.roll } }; },
  // The same flash that brought them home.: from the meadow, the flash on the skyline
  flashT: R("flash", (st) => ({ ...st, light: "today" })),
  // So, what do you think sent them more than 100 miles off course?: at night, the bomber flying on toward the dark ridge
  // (the bomber flies at 3/4 speed: at full speed it reached the slope and flew into it on the last frames)
  q: (s, f) => R("course", (st) => far(st, 1.1))(s, s.a + 0.75 * (f - s.a)),
  // the end card is drawn over this
  endcard: R("today"),
};
// Long-form thumbnail concepts (Dec 31, 2026; PRODUCTION.md "Long-form title and thumbnail").
const heldAt = (g: string, u: number) => { const k = SHOTS.find((x) => x.g === g)!; return LONG[g](k, Math.round(k.a + u * (k.b - k.a))); };
/** 1: the B-17, low and head-on, flying at the snowy ridge in daylight (the Nov 29 Bomber thumbnail, rebuilt on this world) */
LONG.thumb = () => { const p: V3 = Pk(WRECK_X - 6, crestY(WRECK_X) - 4, 150);
  return { light: "alpine", dof: 0, focus: p, snow: "light", planes: [flying(p, 0.9, { roll: -0.15, pitch: 0.06, prop: 1 })],
    cam: { pos: add(p, 4, -7, -44), look: add(p, -2, 0, 20), fov: 26, roll: 0.02 } }; };
/** 2: the B-17 at night, lights on, flying at the dark rock ridge ("more than 100 miles off its route") */
LONG.thumb2 = () => heldAt("offroute", 0.5);
/** 3: the ten men lined up in front of their B-17 at sunset ("With ten men still on board.") */
LONG.thumb3 = () => { const k = SHOTS.find((x) => x.g === "tenB")!, st = far(wide(SS.ten(k, Math.round(k.a + 0.5 * (k.b - k.a)))), 1.15), c = st.cam, ppl = st.people!, z = Math.min(...ppl.map((q) => q.p[2]));
  // one row (nobody behind anybody), the camera brought in so the faces read small
  return { ...st, people: ppl.map((q) => ({ ...q, p: [q.p[0], q.p[1], z] as V3, expr: "neutral" as const })), cam: { ...c, pos: add(L3(c.pos, c.look, 0.4), 0, 1.4, 0) } }; };
export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = LONG;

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
  { key: "wy", kind: "pill", text: "BIGHORN MOUNTAINS, WYOMING", sub: "August 1945", f0: W(0, "wyoming"), f1: B("high"), y: 18, size: 60 },
  { key: "pend", kind: "pill", text: "PENDLETON, OREGON", sub: "June 28, 1943", f0: W(4, "pendleton"), f1: B("crewwalk"), y: 18, size: 60 },
  { key: "pilot", kind: "pill", text: "BILLY RONAGHAN", sub: "pilot, 24", f0: W(8, "billy"), f1: B("pilot"), y: 18, size: 64 },
  { key: "tilotta", kind: "pill", text: "TONY TILOTTA", sub: "co-pilot", f0: W(9, "tony"), f1: B("fixer"), y: 18, size: 64 },
  { key: "phillips", kind: "pill", text: "LEONARD PHILLIPS", sub: "navigator", f0: W(10, "leonard"), f1: B("navi"), y: 18, size: 64 },
  { key: "suppes", kind: "pill", text: "CHARLES SUPPES", sub: "bombardier", f0: W(10, "charles"), f1: B("suppes"), y: 18, size: 64 },
  { key: "hinds", kind: "pill", text: "JAMES HINDS", sub: "flight engineer, 25", f0: W(11, "james"), f1: B("hinds"), y: 18, size: 64 },
  { key: "miller", kind: "pill", text: "VAUGHN MILLER", sub: "assistant engineer", f0: W(12, "vaughn"), f1: B("miller"), y: 18, size: 64 },
  { key: "bell", kind: "pill", text: "FERGUSON BELL", sub: "radio operator, Alabama", f0: W(13, "ferguson"), f1: B("bell"), y: 18, size: 64 },
  { key: "newburn", kind: "pill", text: "JUNIOR NEWBURN", sub: "assistant radio operator, Oklahoma", f0: W(13, "junior"), f1: B("newburn"), y: 18, size: 64 },
  { key: "penick", kind: "pill", text: "JAKE PENICK", sub: "gunner, Texas", f0: W(14, "jake"), f1: B("penick"), y: 18, size: 64 },
  { key: "shepard", kind: "pill", text: "LEWIS SHEPARD", sub: "6 foot 3", f0: W(14, "lewis"), f1: B("shepard"), y: 18, size: 64 },
  { key: "gi", kind: "pill", text: "GRAND ISLAND, NEBRASKA", sub: "4 hours east", f0: W(16, "grand"), f1: B("route"), y: 18, size: 60 },
  { key: "pr", kind: "pill", text: "NEAR THE POWDER RIVER", sub: "Wyoming, around midnight", f0: W(19, "powder"), f1: B("powder"), y: 18, size: 60 },
  { key: "cp", kind: "call", text: "CLOUD PEAK", f0: W(26, "cloud"), f1: B("ringc"), y: 24, fg: "#ff6a5a", size: 110 },
  { key: "aug", kind: "pill", text: "SUNDAY, AUGUST 12, 1945", sub: "the Bighorn Mountains", f0: W(32, "sunday"), f1: B("cowboys"), y: 18, size: 64 },
  { key: "names", kind: "pill", text: "BERL BADER & ALBERT KIRKPATRICK", sub: "cowboys", f0: W(32, "berl"), f1: B("names"), y: 18, size: 52 },
  { key: "mml", kind: "pill", text: "MISTY MOON LAKE", f0: W(37, "misty"), f1: B("lakeride"), y: 18, size: 60 },
  { key: "fl", kind: "pill", text: "FLORENCE LAKE", sub: "the War Dads' plaque", f0: W(49, "florence"), f1: B("plaquec"), y: 18, size: 60 },
  { key: "bm", kind: "pill", text: "BOMBER MOUNTAIN", sub: "named August 22, 1946", f0: W(50, "bomber"), f1: W(50, "bomber") + 60, y: 18, size: 72 },
  { key: "buffalo", kind: "pill", text: "BUFFALO, WYOMING", f0: W(52, "buffalo"), f1: B("gun"), y: 18, size: 60 },
] as Item[]).filter((i) => i.f1 > i.f0);
void S0; void RWY_Z1; void LAKE;
