// The Lake Mead B-29 Short: every shot's camera, cast and props, frame by frame (house moving camera: nothing is still).
// Cuts come from the narration (timeline.ts), so re-timing the voice re-times the shots. Sets are in place.ts. On the lake
// the plane flies up the arm (+z); cameras mostly look toward +z (world +x is screen LEFT then).
import { Expr } from "../bridge/toon";
import { V3, FPS, Lk, Dp, lakeY, midX, CAB, PX, HIT_Z, STOP_Z, SINK, RAFT1, RAFT2, SONAR, ST, WATER_NOW, bedY, WRECK_AXIS } from "./place";
import type { PlanePose, Skin } from "./b29";
import { SEG_TIMES, TOTAL, VOICE_END, wordAt, words } from "./timeline";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
const A = (seg: number) => (seg === 0 ? 0 : Math.round(SEG_TIMES[seg][0] * FPS) - 2);
const W = (seg: number, w: string) => wordAt(seg, w);
const norm = (s: string) => s.toLowerCase().replace(/[^\w]/g, "");
/** onset of the n-th (1-based) match of w in a segment */
const Wn = (seg: number, w: string, n: number) => { const ws = words().filter((x) => x.seg === seg && norm(x.w) === norm(w)); const hit = ws[n - 1] ?? ws[ws.length - 1]; return hit ? Math.round(hit.s * FPS) : W(seg, w); };
const CUTS: [string, number][] = [
  // the first 3 s are three pictures: the wreck on the bed today, the five men safe in their rafts, the plane in the air
  ["hook", 0], ["rafts", W(0, "and") - 2],
  ["fly", A(1)], ["secret", W(1, "flying") - 2],
  ["drop", A(2)],
  ["pilots", A(3)], ["glass", W(3, "but") - 2], ["glare", Wn(3, "and", 1) - 2],
  ["altim", A(4)], ["verdict", W(4, "the") - 2],
  ["speed", A(5)], ["hit", W(5, "the") - 2], ["engines", W(6, "water") - 2], ["stop", W(6, "and") - 2],
  ["rafts2", W(7, "got") - 2], ["rescue", W(7, "they") - 5], ["arm", Wn(7, "the", 2) - 2],
  ["gone", A(8)],
  ["sonar", A(9)], ["found", W(9, "almost") - 4],
  ["today", A(10)], ["drought", W(10, "drought") - 2], ["shallow", W(10, "bomber") - 2],
  ["mussels", A(11)], ["fin", W(11, "its") - 2],
  ["town", A(12)], ["thomas", W(12, "a") - 2],
  ["raise", A(13)],
  // the end card's shot starts a few frames before the subscribe card does
  ["end", W(13, "or") - 2],
];
export const SHOTS: ShotDef[] = CUTS.map(([g, a], i) => ({ id: i + 1, g, a, b: i === CUTS.length - 1 ? TOTAL : CUTS[i + 1][1], k: "3d" as const }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type Ride = { pose: number; mirror: boolean; tilt?: number };
export type Person3 = { who: string; p: V3; expr: Expr; look?: number; headTilt?: number; facing?: -1 | 0 | 1; wave?: number; low?: boolean; extra?: boolean;
  march?: number; hw?: V3[]; s?: number; tilt?: number; mode?: "stand" | "sit" | "kneel" | "kneel2";
  lean?: number; eyes?: number;
  /** really sitting (in a raft, in a seat): only then is mode "sit" right */
  seated?: boolean; air?: boolean; noCast?: boolean;
  /** standing or sitting on something (a raft, a boat, the cabin's floor), not on the ground */
  onBoard?: boolean;
  heading?: number;
  side?: { phase: number; mirror: boolean; stride?: number; carry?: V3; stand?: boolean; point?: V3 }; ride?: Ride };
export type St3 = {
  light: "lake" | "late" | "today" | "cabin" | "deep" | "shallow";
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number; key?: V3;
  people?: Person3[]; subjects?: [string, V3, number][];
  /** the water's level (default: 1948's, or today's in "today" light), its ripples, the sun's glare on it */
  level?: number; rip?: number; glare?: number;
  plane?: PlanePose; loose?: { p: V3; r: V3 }[]; spray?: { p: V3; yaw: number; k: number; r: number; h: number }[];
  wake?: { a: [number, number]; b: [number, number]; w: number; s: number; fresh?: number }; hull?: { a: [number, number]; b: [number, number]; r: number; s: number }; ring?: { c: [number, number]; r: number; s: number };
  rafts?: { p: V3; yaw: number }[]; launch?: { p: V3; yaw: number }; sonar?: { p: V3; yaw: number };
  cabin?: boolean; alt?: number;
  wreck?: { skin: Skin; finDown: boolean };
};

// ---------------- helpers (the house kit) ----------------
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const expo = (u: number) => { const x = clamp01(u); return x >= 1 ? 1 : 1 - Math.pow(2, -9 * x); };
const L3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
type Shot = Partial<Cam> & { pos: V3; look: V3 };
const full = (c: Shot): Cam => ({ fov: 42, roll: 0, ...c });
const mix = (a: Cam, b: Cam, k: number): Cam => ({ pos: L3(a.pos, b.pos, k), look: L3(a.look, b.look, k), fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k });
const move = (a: Shot, b: Shot, f: number, f0: number, f1: number, ease: (u: number) => number = smooth): Cam => mix(full(a), full(b), ease((f - f0) / Math.max(1, f1 - f0)));
const kick = (c: Cam, f: number, f0: number, k = 1): Cam => {
  if (f < f0 || f >= f0 + 7) return c;
  const e = f - f0, s = (e % 2 ? -1 : 1) * k * (1 - e / 7), d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]);
  const a = 0.012 * Math.max(1.2, Math.min(40, d));
  return { ...c, pos: [c.pos[0], c.pos[1] + a * s, c.pos[2] + 0.6 * a * s], roll: c.roll + 0.014 * s };
};
const t = (f: number) => f / FPS;
const P = (who: string, p: V3, expr: Expr, look = 0, extra: Partial<Person3> = {}): Person3 => ({ who, p, expr, look, ...extra });
const add = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z];
const mv = (s: ShotDef, f: number, a: Shot, b: Shot) => move(a, b, f, s.a, s.b, smooth);
const u01 = (s: ShotDef, f: number) => clamp01((f - s.a) / Math.max(1, s.b - s.a));
/** a standing person's head; a seated one's (sit draws the head 0.8 m lower) */
const head = (p: V3, y = 1.5): V3 => add(p, 0, y, 0);
const sHead = (p: V3): V3 => add(p, 0, 0.72, 0);
const C = (x: number, y: number, z: number): V3 => [CAB[0] + x, CAB[1] + y, CAB[2] + z];

// ---------------- the plane ----------------
/** flying up the arm (+z) along its middle: the nose toward +z */
const YAW_N = -Math.PI / 2;
const fly = (z: number, h: number, pitch = 0, roll = 0, extra: Partial<PlanePose> = {}): PlanePose => ({ p: Lk(midX(z), h, z), yaw: YAW_N - Math.atan((midX(z + 1) - midX(z - 1)) / 2), pitch, roll, prop: 1, skin: "metal", ...extra });
/** on the crash line (x = PX) */
const line = (z: number, h: number, pitch = 0, roll = 0, extra: Partial<PlanePose> = {}): PlanePose => ({ p: Lk(PX, h, z), yaw: YAW_N, pitch, roll, prop: 1, skin: "metal", ...extra });
const V_PLANE = 102; // 230 mph in m/s
/** the plane's middle as a subject (a point on its upper fuselage, radius ~5 m) */
const planeAt = (q: PlanePose): V3 => add(q.p, 0, 1.4, 0);
const TORN: [boolean, boolean, boolean, boolean] = [false, false, true, false];
/** the crash, in one timeline (frames from the hit): z of the plane's middle, the height of its axis, its pitch */
const HIT_F = () => W(5, "hit") + 1;
const crash = (f: number) => {
  const d = f - HIT_F(), dt = d / FPS;
  if (d < 0) { const z = HIT_Z + V_PLANE * dt; return { z, h: 1.55 + Math.min(2.2, -dt * 2.6), pitch: 0.02, roll: 0.01 }; }
  // skidding: slowing from 102 m/s; one long skip (up ~9 m and down) in its first two seconds, then skiing to a stop, nose up
  const v0 = V_PLANE, T = (STOP_Z - HIT_Z) * 2 / V_PLANE, z = HIT_Z + v0 * (dt - dt * dt / (2 * T) * (dt < T ? 1 : 0)) * (dt < T ? 1 : 0) + (dt >= T ? v0 * T / 2 : 0);
  const sk = dt < 1.6 ? 9 * Math.sin((dt / 1.6) * Math.PI) : 0;
  const h = 1.15 + sk - 0.25 * smooth((dt - 1.6) / 1.2);
  return { z: Math.min(z, STOP_Z), h, pitch: 0.06 + 0.06 * Math.sin(Math.min(1, dt / 1.6) * Math.PI), roll: 0.03 * Math.sin(dt * 2.3) };
};
/** the three engines tear off as it skis, on "tore" */
const TEAR_F = () => W(6, "tore") - 3;
const ALL4: [boolean, boolean, boolean, boolean] = [true, true, true, true];
const crashPose = (f: number, engines?: [boolean, boolean, boolean, boolean]): PlanePose => { const c = crash(f); return line(c.z, c.h, c.pitch, c.roll, { engines: engines ?? (f < TEAR_F() ? ALL4 : TORN), prop: f < HIT_F() ? 1 : 0.3 }); };
/** the three torn-off engines: thrown up and forward from their spots, tumbling, then lying low in the water behind */
const looseAt = (f: number): { p: V3; r: V3 }[] => { const d = (f - TEAR_F()) / FPS; if (d < 0) return [];
  return [0, 1, 3].map((i, k) => { const ez = [-13.2, -6.8, 6.8, 13.2][i], tt = Math.min(d, 1.4), z0 = crash(TEAR_F()).z;
    const z = z0 + 1.5 + 26 * tt - 9 * tt * tt - k * 2, y = Math.max(-0.2, 1 + 6 * tt - 5 * tt * tt), x = PX - ez * 1.0 - Math.sign(ez) * 3 * tt;
    return { p: Lk(x, y, z), r: [3.1 * tt + k, 1.4 * tt * (k + 1), 0.8 * tt] }; }); };
const sprayAt = (f: number): St3["spray"] => { const f0 = HIT_F(), z0 = HIT_Z, z1 = crash(f0 + Math.round(1.6 * FPS)).z;
  const k1 = (f - f0) / 28, k2 = (f - f0 - Math.round(1.6 * FPS)) / 30;
  return [{ p: Lk(PX, 0, z0 + 6), yaw: Math.PI, k: k1, r: 9, h: 11 }, { p: Lk(PX + 6, 0, z0 + 14), yaw: Math.PI + 0.3, k: k1 - 0.15, r: 6, h: 7 }, { p: Lk(PX, 0, z1 + 4), yaw: Math.PI, k: k2, r: 8, h: 7 }]; };
const wakeAt = (f: number): St3["wake"] => { const d = f - HIT_F(); if (d < 0) return undefined; const c = crash(f); return { a: [PX, HIT_Z - 4], b: [PX, c.z - 10], w: 13, s: 1, fresh: clamp01(1 - d / 90) }; };

// ---------------- the rafts and the crew ----------------
const bob = (f: number, k: number) => 0.035 * Math.sin(f * 0.11 + k * 1.7);
const raftsAt = (f: number): St3["rafts"] => [{ p: add(RAFT1, 0, bob(f, 0), 0), yaw: 0.3 }, { p: add(RAFT2, 0, bob(f, 1), 0), yaw: -0.2 }];
/** five men seated in the two rafts (each a raft-local spot), all facing the way given, eyes to `look` */
const crew = (f: number, expr: Expr, look = 0, waves = false): Person3[] => {
  const r1 = add(RAFT1, 0, 0.1 + bob(f, 0), 0), r2 = add(RAFT2, 0, 0.1 + bob(f, 1), 0);
  const sit = (who: string, p: V3, k: number, e: Expr = expr): Person3 => P(who, p, e, look, { mode: "sit", seated: true, onBoard: true, wave: waves && k === 0 ? 1 : undefined, noCast: true });
  return [sit("madison", add(r1, 0.55, 0, 0.15), 1), sit("hesler", add(r1, -0.5, 0, 0.3), 0), sit("simeroth", add(r1, 0.0, 0, -0.4), 2),
    sit("rico", add(r2, 0.42, 0, 0.1), 3), sit("burns", add(r2, -0.42, 0, -0.1), 4)];
};

// ---------------- the launch and the sonar boat ----------------
const LAUNCH_AT = (f: number, s: ShotDef): V3 => add(L3(RAFT1, RAFT2, 0.5), 5.5 - 2.5 * smooth(u01(s, f)), 0.02, 5.5);
const SB: V3 = SONAR;
/** a point in the sonar boat (boat-local x along its length, bow +x; the boat lies along world x) */
const sb = (x: number, y: number, z: number): V3 => add(SB, x, y, z);

// ---------------- the deep ----------------
/** the wreck's parts (world): the nose, the middle, the one engine left on, the fallen fin */
const WR_NOSE: V3 = Dp(0.9, WRECK_AXIS + 0.2, 14.5), WR_MID: V3 = Dp(0, WRECK_AXIS + 1.2, 0), WR_ENG: V3 = Dp(-6.6, WRECK_AXIS - 0.4, 4.4), WR_FIN: V3 = Dp(3.6, bedY(3.6, -13) + 0.4, -13.5);
const MUSSEL: St3["wreck"] = { skin: "mussel", finDown: true }, Y2001: St3["wreck"] = { skin: "silt", finDown: false };

// ---------------- St. Thomas, today ----------------
const gL = (x: number, z: number): V3 => Lk(x, lakeY(x, z), z);
const SIGN: V3 = Lk(ST.x - 34, lakeY(ST.x - 34, ST.z - 18) + 1.7, ST.z - 18);
const RANGER: V3 = gL(ST.x - 40, ST.z - 30);

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // There's a B-29 bomber at the bottom of Lake Mead...: on the bed today, close past its crusted nose along the wing to the
  // one engine left on it, the surface shimmering far overhead
  hook: (s, f) => ({ light: "shallow", dof: 0, focus: WR_NOSE, wreck: MUSSEL,
    cam: move({ pos: Dp(-12, 6.5, 27), look: Dp(-0.5, 0.8, 8), fov: 54, roll: 0.03 }, { pos: Dp(-10.5, 5.8, 24.5), look: Dp(-0.5, 0.8, 8), fov: 54, roll: -0.02 }, f, 0, s.b),
    subjects: [["the bomber", Dp(0, WRECK_AXIS + 0.6, 6), 3]] }),
  // ...and everyone on board walked away.: 1948, the five men safe in their two rafts on the calm lake
  rafts: (s, f) => { const m = L3(RAFT1, RAFT2, 0.5);
    return { light: "lake", dof: 0.2, focus: add(m, 0, 0.9, 0), rafts: raftsAt(f), people: crew(f, "smile", 0),
      cam: mv(s, f, { pos: add(m, 2.2, 3.4, -10.5), look: add(m, 0.2, 0.4, 0), fov: 46, roll: 0.03 }, { pos: add(m, 1.8, 3.2, -9.6), look: add(m, 0.2, 0.4, 0), fov: 46, roll: -0.02 }),
      subjects: [["the crew", add(RAFT1, 0, 0.8, 0), 0.5], ["the second raft", add(RAFT2, 0, 0.8, 0), 0.5]] }; },
  // You see, on July 21, 1948, this Superfortress...: the B-29 high over the lake and the desert, the camera flying with it
  fly: (s, f) => { const z = -1500 + V_PLANE * t(f - s.a), q = fly(z, 160, 0.02, -0.05), u = u01(s, f), c = planeAt(q);
    return { light: "lake", dof: 0, focus: c, shadowR: 120, plane: q,
      cam: { pos: add(c, 58 - 8 * u, 16 - 4 * u, 62 - 10 * u), look: add(c, 0, -3, 0), fov: 46, roll: 0.05 - 0.07 * u },
      subjects: [["the bomber", c, 5]] }; },
  // ...was flying a secret navigation test.: in the nose, the civilian scientist at his instrument (SECRET on its plate)
  secret: (s, f) => { const SIM = C(-0.95, 0, 1.12), box = C(-0.95, 1.0, 1.32);
    return { light: "cabin", dof: 0.4, focus: head(SIM, 1.45), cabin: true, alt: 4200,
      people: [P("simeroth", SIM, "smile", 1, { onBoard: true, hw: [add(box, -0.29, 0, 0), add(box, 0.29, 0, 0)], heading: 0 }),
        P("madison", C(0.55, 0.42, -0.6), "smile", -1, { mode: "sit", seated: true, onBoard: true, extra: true }), P("hesler", C(-0.55, 0.42, -0.6), "smile", 1, { mode: "sit", seated: true, onBoard: true, extra: true })],
      cam: mv(s, f, { pos: C(-0.5, 1.75, 3.7), look: C(-0.85, 1.3, 1.2), fov: 50, roll: 0.03 }, { pos: C(-0.58, 1.72, 3.45), look: C(-0.85, 1.22, 1.2), fov: 50, roll: -0.02 }),
      subjects: [["the scientist", head(SIM, 1.45), 0.25], ["the instrument", C(-0.95, 1.0, 1.84), 0.2]] }; },
  // Then the pilots dropped low over the lake.: from the water, the bomber coming down out of the sky toward the lake
  drop: (s, f) => { const u = u01(s, f), z = -900 + V_PLANE * t(f - s.a), h = 120 - 100 * smooth(u * 1.1), q = fly(z, h, -0.12 * (1 - u), 0.06 * Math.sin(u * 3)), c = planeAt(q);
    const cp = Lk(c[0] - 62, Math.max(5, c[1] * 0.5), c[2] + 70 - 16 * u);
    return { light: "lake", dof: 0, focus: c, shadowR: 140, plane: q, cam: { pos: cp, look: add(c, 0, -2, 0), fov: 48, roll: 0.04 - 0.06 * u }, subjects: [["the bomber", c, 5]] }; },
  // They thought they were hundreds of feet up.: in the nose, the two pilots at the controls, calm
  pilots: (s, f) => { const M = C(0.55, 0.42, -0.6), H = C(-0.55, 0.42, -0.6);
    return { light: "cabin", dof: 0.3, focus: L3(sHead(M), sHead(H), 0.5), cabin: true, alt: 400,
      people: [P("madison", M, "smile", -1, { mode: "sit", seated: true, onBoard: true, heading: 0 }), P("hesler", H, "smile", 1, { mode: "sit", seated: true, onBoard: true, heading: 0 })],
      cam: mv(s, f, { pos: C(0.12, 1.66, 2.75), look: C(0.12, 1.0, -0.6), fov: 62, roll: -0.03 }, { pos: C(0.12, 1.64, 2.68), look: C(0.12, 1.0, -0.6), fov: 62, roll: 0.02 }),
      subjects: [["the pilot", sHead(M), 0.25], ["the co-pilot", sHead(H), 0.25]] }; },
  // But the lake was smooth as glass...: down on the glassy water, the sky and the ranges mirrored in it, the bomber low over it
  glass: (s, f) => { const u = u01(s, f), z = -330 + V_PLANE * t(f - s.a), q = fly(z, 14, 0, 0.02), c = planeAt(q), cp = Lk(midX(-120) + 40, 1.2, -120);
    return { light: "lake", dof: 0, focus: c, shadowR: 160, rip: 0.6, plane: q, cam: { pos: cp, look: add(L3(c, cp, 0.0), 0, -3 + 2 * u, 0), fov: 50, roll: 0.03 - 0.05 * u }, subjects: [["the bomber", c, 5]] }; },
  // ...and with the glare, they couldn't tell where the water was.: out of the nose, the sun's glare on the water ahead
  glare: (s, f) => { const u = u01(s, f);
    return { light: "cabin", dof: 0, focus: C(18, -28, 30), alt: 380, glare: 2.4, rip: 0.8,
      cam: { pos: C(0.3, 1.25 - 0.05 * u, 1.6 + 0.1 * u), look: C(16 + 2 * u, -21, 24), fov: 54, roll: 0.05 * Math.sin(u * 2.5) },
      subjects: [["the water", C(20, -28, 32), 2]] }; },
  // Their altimeter may have been off, too.: the altimeter, close, reading a few hundred feet and drifting down
  altim: (s, f) => { const u = u01(s, f);
    return { light: "cabin", dof: 0.6, focus: C(0.3, 0.56, 0.34), closeup: true, cabin: true, alt: 380 - 40 * u,
      cam: mv(s, f, { pos: C(0.32, 0.98, -0.18), look: C(0.3, 0.5, 0.34), fov: 44, roll: 0.04 }, { pos: C(0.31, 0.92, -0.06), look: C(0.3, 0.5, 0.34), fov: 44, roll: -0.02 }),
      subjects: [["the altimeter", C(0.3, 0.56, 0.33), 0.05]] }; },
  // The official verdict was pilot error.: the pilot, close, at the controls
  verdict: (s, f) => { const M = C(0.55, 0.42, -0.6);
    return { light: "cabin", dof: 0.6, focus: sHead(M), closeup: true, cabin: true, alt: 330,
      people: [P("madison", M, "nervous", 0, { mode: "sit", seated: true, onBoard: true, heading: 0 })],
      cam: mv(s, f, { pos: C(0.62, 1.32, 1.75), look: add(sHead(M), 0, 0.1, 0), fov: 46, roll: 0.04 }, { pos: C(0.6, 1.3, 1.6), look: add(sHead(M), 0, 0.1, 0), fov: 46, roll: -0.02 }),
      subjects: [["the pilot", sHead(M), 0.25]] }; },
  // At about 230 miles an hour...: alongside the bomber, its props a few feet off the water, racing
  speed: (s, f) => { const q = crashPose(f, [true, true, true, true]), c = planeAt(q), u = u01(s, f);
    return { light: "lake", dof: 0, focus: c, shadowR: 90, rip: 0.7, plane: q, cam: { pos: add(c, 34, 2.4, 100 - 22 * u), look: add(c, 0, -1.2, 0), fov: 48, roll: 0.02 }, subjects: [["the bomber", c, 5]] }; },
  // ...the bomber hit the lake.: from ahead and to the side, its belly hits the water: spray thrown up and back
  hit: (s, f) => { const q = crashPose(f), c = planeAt(q), cp = Lk(PX + 85, 4, HIT_Z + 120);
    return { light: "lake", dof: 0, focus: c, shadowR: 120, plane: q, spray: sprayAt(f), wake: wakeAt(f), loose: looseAt(f),
      cam: kick({ pos: cp, look: add(L3(c, cp, 0.0), -2, -1.5, 0), fov: 50, roll: -0.03 }, f, HIT_F(), 1.2), subjects: [["the bomber", c, 5]] }; },
  // ...tore off three engines...: from behind and to the side, three engines tumbling away over the water
  engines: (s, f) => { const q = crashPose(f), c = planeAt(q), le = looseAt(f), m = le.length ? le[1].p : c, u = u01(s, f), cp = Lk(PX + 72, 6, crash(f).z - 26 + 6 * u);
    return { light: "lake", dof: 0, focus: m, shadowR: 140, plane: q, spray: sprayAt(f), wake: wakeAt(f), loose: le,
      cam: kick({ pos: cp, look: add(L3(c, m, 0.5), 0, -1, 0), fov: 52, roll: 0.03 }, f, TEAR_F(), 0.8), subjects: [["the bomber", c, 6], ["an engine", m, 1]] }; },
  // ...and slid to a stop.: low ahead of it, the bomber skiing to a stop, nose up, its wake behind it
  stop: (s, f) => { const q = crashPose(f), c = planeAt(q), u = u01(s, f), cp = Lk(PX - 46, 2.8, STOP_Z + 40);
    return { light: "lake", dof: 0, focus: c, shadowR: 140, plane: q, wake: wakeAt(f), loose: looseAt(f), hull: { a: [PX, c[2] - 13], b: [PX, c[2] + 14], r: 1.6, s: 0.8 },
      cam: { pos: add(cp, 6 * u, 0, -4 * u), look: add(c, 0, -1.8, 0), fov: 46, roll: 0.03 - 0.04 * u }, subjects: [["the bomber", c, 6]] }; },
  // All 5 men got into 2 life rafts and watched their plane sink.: the rafts in front, the bomber settling behind them
  rafts2: (s, f) => { const u = u01(s, f), q = line(STOP_Z, 0.6 - 1.6 * u, 0.12 + 0.06 * u, 0.04, { engines: TORN, prop: 0 }), m = L3(RAFT1, RAFT2, 0.5);
    return { light: "lake", dof: 0, focus: add(m, 0, 0.8, 0), plane: q, rafts: raftsAt(f), people: crew(f, "nervous", -1),
      hull: { a: [PX, STOP_Z - 13], b: [PX, STOP_Z + 14], r: 1.7, s: 0.9 }, wake: { a: [PX, HIT_Z], b: [PX, STOP_Z - 12], w: 12, s: 0.45, fresh: 0 },
      cam: mv(s, f, { pos: add(m, -11.1, 2.6, -5.4), look: add(L3(m, SINK, 0.3), -0.3, 3.6, 0.5), fov: 56, roll: 0.03 }, { pos: add(m, -10.4, 2.5, -5.0), look: add(L3(m, SINK, 0.3), -0.3, 3.6, 0.5), fov: 56, roll: -0.02 }),
      subjects: [["the crew", add(RAFT1, 0, 0.8, 0), 0.5], ["the bomber", add(SINK, 0, 2.2, 0), 5]] }; },
  // They were rescued hours later.: late light, the Park Service launch coming alongside the rafts
  rescue: (s, f) => { const lp = LAUNCH_AT(f, s), m = L3(RAFT1, RAFT2, 0.5);
    return { light: "late", dof: 0, focus: add(m, 0, 0.8, 0), rafts: raftsAt(f), people: crew(f, "smile", 1, true), launch: { p: lp, yaw: Math.PI * 0.85 }, ring: { c: [PX, STOP_Z], r: 20, s: 0.25 },
      cam: mv(s, f, { pos: add(m, -8.5, 4.2, -11), look: add(m, 1.6, 0.4, 2.2), fov: 54, roll: -0.03 }, { pos: add(m, -8.3, 4.1, -10.7), look: add(m, 1.6, 0.4, 2.2), fov: 54, roll: 0.02 }),
      subjects: [["the crew", add(RAFT1, 0, 0.8, 0), 0.5], ["the launch", add(lp, 0, 2.0, 0), 1.5]] }; },
  // The worst injury? One broken arm.: the five men aboard the launch, safe, Rico in front
  arm: (s, f) => { const lp = add(RAFT1, 4, 0.02, -6), deck = (x: number, z: number): V3 => add(lp, x, 0.06, z);
    // the launch's bow points away to -x (yaw pi): the open cockpit is on its +x side; the men stand there in two rows
    const R = deck(1.2, -0.2), B1 = deck(1.9, 0.55), M = deck(2.2, -0.9), H = deck(2.9, 0.1), Sm = deck(3.1, -1.0);
    return { light: "late", dof: 0.4, focus: head(R), launch: { p: lp, yaw: Math.PI },
      people: [P("rico", R, "smile", 0, { onBoard: true }), P("burns", B1, "smile", -1, { onBoard: true, hw: [add(R, 0.22, 1.3, 0)] }), P("madison", M, "smile", 1, { onBoard: true }),
        P("hesler", H, "smile", 0, { onBoard: true, wave: 1 }), P("simeroth", Sm, "smile", 1, { onBoard: true })],
      cam: mv(s, f, { pos: add(R, -0.8, 2.3, -6.6), look: add(R, 0.9, 1.05, 0.3), fov: 52, roll: 0.03 }, { pos: add(R, -0.75, 2.28, -6.4), look: add(R, 0.9, 1.05, 0.3), fov: 52, roll: -0.02 }),
      subjects: [["Rico", head(R), 0.25]] }; },
  // Then it was gone for over 50 years.: the fin's tip slipping under, rings spreading on the calm water
  gone: (s, f) => { const u = u01(s, f), q = line(STOP_Z, -6.5 - 8 * u, -0.45, 0.05, { engines: TORN, prop: 0 });
    return { light: "lake", dof: 0, focus: Lk(PX, 0, STOP_Z - 12), plane: q, ring: { c: [PX, STOP_Z - 10], r: 14 + 18 * u, s: 0.9 }, rip: 0.6,
      cam: mv(s, f, { pos: Lk(PX - 26, 6, STOP_Z - 44), look: Lk(PX, 0.6, STOP_Z - 10), fov: 46, roll: 0.03 }, { pos: Lk(PX - 24, 5.4, STOP_Z - 40), look: Lk(PX, 0.6, STOP_Z - 10), fov: 46, roll: -0.02 }),
      subjects: [["where it went down", Lk(PX, 0.1, STOP_Z - 10), 3]] }; },
  // In 2001, a private team searching with sonar found it...: the team's boat, the plane's shape on the sonar screen
  sonar: (s, f) => { const OP = sb(-0.62, 0.06, 0.32), SC = sb(0.11, 1.29, 0);
    return { light: "lake", level: -3, dof: 0.3, focus: SC, sonar: { p: SB, yaw: 0 },
      people: [P("sonar1", OP, "smile", 0, { onBoard: true, side: { phase: 0, mirror: false, stand: true, point: add(SC, -0.08, -0.05, 0.1) } })],
      cam: mv(s, f, { pos: sb(-3.0, 2.05, -2.2), look: sb(-0.3, 1.45, 0), fov: 46, roll: 0.03 }, { pos: sb(-2.7, 1.98, -1.95), look: sb(-0.3, 1.45, 0), fov: 46, roll: -0.02 }),
      subjects: [["the sonar screen", SC, 0.2], ["the searcher", head(OP), 0.25]] }; },
  // ...almost in one piece, about 280 feet down.: 2001, in the dark water, down onto the whole plane on the bed
  found: (s, f) => ({ light: "deep", dof: 0, focus: WR_MID, wreck: Y2001,
    cam: mv(s, f, { pos: Dp(-17, 15, 24), look: Dp(-1, 0.2, 0), fov: 56, roll: 0.03 }, { pos: Dp(-14.5, 13, 20.5), look: Dp(-1, 0.2, 0), fov: 56, roll: -0.02 }),
    subjects: [["the bomber", WR_MID, 4]] }),
  // And now, the lake is giving it back.: today, from high over the arm, the water far down inside its pale bathtub ring
  today: (s, f) => ({ light: "today", dof: 0, focus: Lk(midX(200), WATER_NOW, 200), shadowR: 400,
    cam: mv(s, f, { pos: Lk(midX(-250) - 30, WATER_NOW + 70, -250), look: Lk(midX(150), WATER_NOW, 150), fov: 50, roll: 0.03 }, { pos: Lk(midX(-200) - 30, WATER_NOW + 62, -200), look: Lk(midX(150), WATER_NOW, 150), fov: 50, roll: -0.02 }),
    subjects: [["the lake", Lk(midX(150), WATER_NOW + 0.2, 150), 10]] }),
  // Drought has dropped Lake Mead so far...: low on the water by a bank, the pale ring climbing high above it
  drought: (s, f) => ({ light: "today", dof: 0, focus: gL(215, 20), shadowR: 200,
    cam: mv(s, f, { pos: Lk(120, WATER_NOW + 3, -60), look: Lk(230, WATER_NOW + 16, 40), fov: 50, roll: -0.03 }, { pos: Lk(126, WATER_NOW + 3.4, -50), look: Lk(230, WATER_NOW + 16, 40), fov: 50, roll: 0.02 }),
    subjects: [["the ring", gL(240, 40), 6]] }),
  // ...that the bomber sits only about 100 feet down...: today, the wreck with the surface bright and near overhead
  shallow: (s, f) => ({ light: "shallow", dof: 0, focus: WR_MID, wreck: MUSSEL,
    cam: mv(s, f, { pos: Dp(-12, 9, 14), look: Dp(-1, 0.6, 3), fov: 56, roll: -0.03 }, { pos: Dp(-11, 8.4, 13), look: Dp(-1, 0.6, 3), fov: 56, roll: 0.02 }),
    subjects: [["the bomber", WR_MID, 4]] }),
  // Tons of invasive mussels cover it...: close on the engine still on its wing, crusted all over
  mussels: (s, f) => ({ light: "shallow", dof: 0.3, focus: WR_ENG, wreck: MUSSEL,
    cam: mv(s, f, { pos: add(WR_ENG, -3.4, 2.4, 6.2), look: add(WR_ENG, 0, -0.3, 0), fov: 46, roll: 0.03 }, { pos: add(WR_ENG, -3.0, 2.2, 5.5), look: add(WR_ENG, 0, -0.3, 0), fov: 46, roll: -0.02 }),
    subjects: [["the engine", add(WR_ENG, 0, 0.2, 1.2), 0.8]] }),
  // ...and its tail fin has already broken off.: the tall fin lying flat on the silt beside the broken tail
  fin: (s, f) => ({ light: "shallow", dof: 0, focus: WR_FIN, wreck: MUSSEL,
    cam: mv(s, f, { pos: Dp(9.5, 13, -21), look: add(WR_FIN, -1.2, -0.6, 1.5), fov: 50, roll: 0.03 }, { pos: Dp(8.8, 12, -20), look: add(WR_FIN, -1.2, -0.6, 1.5), fov: 50, roll: -0.02 }),
    subjects: [["the fin", add(WR_FIN, 0, 0.5, 0), 1.5], ["the tail", Dp(0.3, WRECK_AXIS + 0.5, -12.5), 1]] }),
  // The same shrinking lake has even brought back a drowned town...: over today's water, the old town's ruins on the flat
  town: (s, f) => ({ light: "today", dof: 0, focus: gL(ST.x, ST.z), shadowR: 160,
    cam: mv(s, f, { pos: Lk(ST.x - 52, ST.y + 11, ST.z - 34), look: Lk(ST.x - 4, ST.y - 1.5, ST.z + 2), fov: 46, roll: 0.03 }, { pos: Lk(ST.x - 47, ST.y + 10, ST.z - 30), look: Lk(ST.x - 4, ST.y - 1.5, ST.z + 2), fov: 46, roll: -0.02 }),
    subjects: [["the ruins", add(gL(ST.x - 6, ST.z + 10), 0, 0.6, 0), 2]] }),
  // ...St. Thomas.: among the foundations, the Park Service sign
  thomas: (s, f) => ({ light: "today", dof: 0.3, focus: SIGN, shadowR: 60,
    cam: mv(s, f, { pos: add(SIGN, -9.5, 0.4, -2.2), look: add(SIGN, 0, -1.0, 0.2), fov: 46, roll: -0.03 }, { pos: add(SIGN, -8.8, 0.35, -1.8), look: add(SIGN, 0, -1.0, 0.2), fov: 46, roll: 0.02 }),
    subjects: [["the sign", SIGN, 0.8]] }),
  // So... should they raise the bomber...: rising up off the wreck toward the bright surface
  raise: (s, f) => { const u = u01(s, f);
    return { light: "shallow", dof: 0, focus: WR_MID, wreck: MUSSEL,
      cam: { pos: Dp(-9 - 2 * u, 9 + 9 * smooth(u), 16 - 2 * u), look: Dp(0, 0.8, 0), fov: 56, roll: 0.03 - 0.05 * u }, subjects: [["the bomber", WR_MID, 4]] }; },
  // ...or leave it where it fell?: a ranger on the old town's flat today, the low lake behind; the subscribe card over the open
  // ground left of him, held to the last frame
  end: (s, f) => { const hold: Cam = { pos: add(RANGER, 5.6, 1.5, 0.48), look: add(RANGER, 0, 1.15, 0.48), fov: 46, roll: 0.02 };
    const cam = move({ ...hold, pos: add(hold.pos, 0.4, 0.05, 0.2) }, hold, f, s.a, s.a + 24);
    return { light: "today", dof: 0.3, focus: head(RANGER), shadowR: 40, cam, people: [P("ranger", RANGER, "smile", 0, { heading: Math.PI / 2 })], subjects: [["the ranger", head(RANGER), 0.25]] }; },
};

/** every shot is hand-held: a slow sway on top of its move (not the loop frames) */
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, loop = s.g === "hook" ? clamp01(f / 20) : s.g === "end" ? clamp01((TOTAL - 3 - f) / 20) : 1, sw = 0.0032 * Math.min(d, 60) * loop;
  return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
/** a sideways blur on the cuts that whip */
const WHIP = new Set(["fly", "drop", "speed", "sonar", "today", "town"]);
export const whipAt = (s: ShotDef, f: number) => (WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0);

// ---------------- name tags and stamps (Shorts: nothing important above y = 19.6 %) ----------------
export type Item = { key: string; kind: "stamp" | "pill" | "call"; text: string; sub?: string; f0: number; f1: number; y: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const DARK = "#2f2a3a", RED = "#e0332e", BLUE = "#2f6fb0";
export const ITEMS = (): Item[] => ([
  { key: "mead", kind: "pill", text: "LAKE MEAD", sub: "Nevada", f0: W(0, "lake"), f1: B("hook"), y: 21, size: 86 },
  { key: "date", kind: "stamp", text: "JULY 21, 1948", f0: W(1, "july"), f1: B("fly"), y: 21.5, rot: -3, bg: DARK, fg: "#ffffff", size: 120 },
  { key: "madison", kind: "pill", text: "CAPT. ROBERT MADISON", sub: "pilot", f0: W(4, "verdict"), f1: B("verdict"), y: 21, size: 70 },
  { key: "230", kind: "stamp", text: "230 MPH", f0: W(5, "230"), f1: B("speed"), y: 21.5, rot: 3, bg: RED, fg: "#ffffff", size: 140 },
  { key: "five", kind: "pill", text: "5 MEN", sub: "2 rafts", f0: W(7, "5"), f1: B("rafts2"), y: 21, size: 90 },
  { key: "rico", kind: "pill", text: "SGT. FRANK RICO", sub: "broken arm", f0: W(7, "one"), f1: B("arm"), y: 21, size: 76 },
  { key: "50", kind: "stamp", text: "50+ YEARS", f0: W(8, "50"), f1: B("gone"), y: 21.5, rot: -3, bg: DARK, fg: "#ffffff", size: 130 },
  { key: "2001", kind: "stamp", text: "2001", f0: W(9, "2001"), f1: B("sonar"), y: 21.5, rot: 3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "280", kind: "stamp", text: "280 FT DOWN", f0: W(9, "280"), f1: B("found"), y: 21.5, rot: -3, bg: BLUE, fg: "#ffffff", size: 120 },
  { key: "100", kind: "stamp", text: "~100 FT", f0: W(10, "100"), f1: B("shallow"), y: 21.5, rot: 3, bg: BLUE, fg: "#ffffff", size: 140 },
  { key: "quagga", kind: "pill", text: "QUAGGA MUSSELS", sub: "invasive", f0: W(11, "mussels"), f1: B("mussels"), y: 21, size: 80 },
  { key: "thomas", kind: "pill", text: "ST. THOMAS", sub: "flooded 1938", f0: W(12, "st"), f1: B("thomas"), y: 21, size: 90 },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }))
  .map((i) => { const n = i.text.length, fit = i.kind === "stamp" ? Math.min(i.size ?? 160, 700 / (n * 0.75)) : i.kind === "pill" ? Math.min(i.size ?? 66, 840 / (n * 0.68)) : Math.min(i.size ?? 130, 960 / (n * 0.7));
    const halfPx = i.kind === "stamp" ? (fit + 80) / 2 + 24 : i.kind === "pill" ? (fit * 1.05 + (i.sub ? SUB * 1.1 : 0) + 60) / 2 : fit / 2;
    return { ...i, y: Math.max(i.y, 19.6 + (halfPx / 1920) * 100) }; });
/** a pill's red second line: big enough to read on a phone */
export const SUB = 58;
/** caption words that a label says at the same moment in the same place are left out of the captions (none: labels sit at the top) */
export const CAPTION_MUTE: [number, number][] = [];
void expo; void VOICE_END; void SINK; void RAFT2;
