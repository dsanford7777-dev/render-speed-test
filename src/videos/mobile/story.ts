// "Damn the torpedoes" Short: every shot's camera, cast and props, frame by frame (house moving camera: nothing is still).
// Cuts come from the narration (timeline.ts), so re-timing the voice re-times the shots. Sets are in place.ts: on the bay
// north is +z, the fort is east (-x, screen right when looking north), the torpedo field west of the black buoy.
// Non-graphic throughout: the Tecumseh goes down seen from far off, nobody is shown hurt.
import { Expr } from "../bridge/toon";
import { V3, FPS, By, Rm, MON_X, WOOD_X, BUOY, FIELD, FORT, FORT_H, FORT_Y, SINK, SLOOP, CONSORT, MONITOR, PERCH, Ship, onShip, bob, sstep, DESK, MAP, ROOM } from "./place";
import { FORT_GUNS } from "./msets";
import type { Page } from "./mpaint";
import { SEG_TIMES, TOTAL, VOICE_END, wordAt, words } from "./timeline";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
const A = (seg: number) => (seg === 0 ? 0 : Math.round(SEG_TIMES[seg][0] * FPS) - 2);
const W = (seg: number, w: string) => wordAt(seg, w);
const norm = (s: string) => s.toLowerCase().replace(/[^\w]/g, "");
/** onset of the n-th (1-based) match of w in a segment */
const Wn = (seg: number, w: string, n: number) => { const ws = words().filter((x) => x.seg === seg && norm(x.w) === norm(w)); const hit = ws[n - 1] ?? ws[ws.length - 1]; return hit ? Math.round(hit.s * FPS) : W(seg, w); };
const CUTS: [string, number][] = [
  ["hook", 0], ["order", W(0, "it's") - 2], ["never", W(0, "and") - 2],
  ["fleet", A(1)], ["admiral", W(1, "admiral") - 2], ["ships", W(1, "had") - 2], ["bay", W(1, "into") - 2], ["fort", W(1, "right") - 2],
  ["torps", A(2)], ["mines", W(2, "that's") - 2],
  ["tec", A(3)], ["hit", W(3, "hit") - 2], ["sank", W(3, "and") - 2],
  ["stop", A(4)], ["pile", W(4, "and") - 2],
  ["age", A(5)], ["tied", W(5, "tied") - 2], ["smoke", W(5, "so") - 2],
  ["swing", A(6)], ["into", W(6, "and") - 2],
  ["hear", A(7)], ["knock", W(7, "knocking") - 2], ["snap", W(7, "and") - 2], ["none", W(7, "not") - 2], ["salt", W(7, "salt") - 2],
  ["won", A(8)], ["bayhis", W(8, "he") - 2],
  ["twist", A(9)], ["paper", Wn(9, "two", 1) - 2], ["bell1", W(9, "give") - 2], ["bell2", Wn(9, "two", 2) - 2], ["bell8", W(9, "eight") - 2], ["engine", W(9, "that's") - 2], ["nodamn", Wn(9, "no", 1) - 2], ["notorp", Wn(9, "no", 2) - 2],
  ["book", A(10)], ["page", W(10, "until") - 2], ["dead", W(10, "after") - 2],
  ["officer", A(11)], ["loud", W(11, "battle") - 2], ["heard", W(11, "no") - 2],
  ["q", A(12)], ["end", VOICE_END],
];
export const SHOTS: ShotDef[] = CUTS.map(([g, a], i) => ({ id: i + 1, g, a, b: i === CUTS.length - 1 ? TOTAL : CUTS[i + 1][1], k: "3d" as const }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type Ride = { pose: number; mirror: boolean; tilt?: number };
export type Person3 = { who: string; p: V3; expr: Expr; look?: number; headTilt?: number; facing?: -1 | 0 | 1; wave?: number; low?: boolean; extra?: boolean;
  march?: number; hw?: V3[]; s?: number; tilt?: number; mode?: "stand" | "sit";
  /** off the ground (in the rigging): no contact shadow */
  air?: boolean;
  /** walking in profile: step phase 0..1; mirror = moving toward -x; carry = a point both hands hold out to */
  side?: { phase: number; mirror: boolean; stride?: number; carry?: V3 }; ride?: Ride };
export type Puff = { p: V3; s: number; c: [number, number, number]; a: number; add?: boolean };
export type CardKind = "paper" | "news" | "book";
export type Card = { kind: CardKind; p: V3; spin: number; s: number; flat?: boolean };
export type St3 = {
  light: "morn" | "smoke" | "under" | "today" | "hold" | "news" | "study" | "museum";
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number;
  people?: Person3[]; subjects?: [string, V3, number][];
  cards?: Card[]; puffs?: Puff[];
  /** the ships (absent = not there): the Hartford and the Brooklyn with their consorts, up to five more pairs,
   *  up to three more monitors, the Tecumseh, the ram Tennessee */
  hart?: Ship; brook?: Ship; pairs?: Ship[]; mons?: Ship[]; tec?: Ship; ram?: Ship;
  /** loose torpedoes (the ones the shot is about) */
  kegs?: { p: V3; yaw: number; roll?: number }[];
  /** the rope that ties Farragut on: from his waist to the shroud */
  lash?: [V3, V3];
  /** the map beat's labels on the water */
  marks?: boolean;
  /** the room: the wall board's page */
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
  const e = f - f0, s = (e % 2 ? -1 : 1) * k * (1 - e / 7), d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]);
  const a = 0.012 * Math.max(1.2, Math.min(40, d));
  return { ...c, pos: [c.pos[0], c.pos[1] + a * s, c.pos[2] + 0.6 * a * s], roll: c.roll + 0.014 * s };
};
const t = (f: number) => f / FPS;
const P = (who: string, p: V3, expr: Expr, look = 0, extra: Partial<Person3> = {}): Person3 => ({ who, p, expr, look, ...extra });
const add = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z];
const mv = (s: ShotDef, f: number, a: Shot, b: Shot) => move(a, b, f, s.a, s.b, smooth, 0);
const head = (p: V3, y = 1.55): V3 => add(p, 0, y, 0);
const hash = (i: number) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const fr = (x: number) => ((x % 1) + 1) % 1;

// ---------------- ships ----------------
const GAP = 100, SPEED = 4;
/** a ship afloat: set-local x, z, heading a (0 = north, +z), its own heave phase k at time tt */
const S = (x: number, z: number, a: number, k: number, tt: number): Ship => ({ p: By(x, bob(tt, k), z), a });
/** the Hartford's track round the stopped Brooklyn: x and heading at z */
const hartX = (z: number) => WOOD_X + 36 * sstep(150, 222, z);
const HT = (z: number, tt: number): Ship => S(hartX(z), z, Math.atan2(hartX(z + 1) - hartX(z - 1), 2), 1, tt);
/** steaming in line before the Tecumseh goes down: the Hartford at z = zh */
const inLine = (zh: number, tt: number): Partial<St3> => ({ hart: S(WOOD_X, zh, 0, 1, tt), brook: S(WOOD_X, zh + GAP, 0, 2, tt), pairs: [1, 2, 3, 4, 5].map((i) => S(WOOD_X, zh - GAP * i, 0, 2 + i, tt)),
  tec: S(MON_X, zh + GAP + 70, 0, 8, tt), mons: [1, 2, 3].map((i) => S(MON_X, zh + GAP + 70 - 86 * i, 0, 8 + i, tt)) });
/** the Brooklyn stopped at the edge of the field, the others closing up astern (close 0..1); the Hartford at zh on her track */
const BROOK_Z = 250;
const jam = (tt: number, zh = 150, close = 0): Partial<St3> => ({ brook: S(WOOD_X - 1, BROOK_Z, -0.05, 2, tt), hart: HT(zh, tt),
  pairs: [1, 2, 3, 4, 5].map((i) => S(WOOD_X + (i % 2 ? 4 : -3) * close, Math.min(zh, 150) - (GAP - 16 * close) * i, (i % 2 ? 0.07 : -0.06) * close, 2 + i, tt)),
  mons: [0, 1, 2].map((i) => S(MON_X, 330 - 84 * i, 0, 9 + i, tt)) });
const hl = (s: Ship, x: number, y: number, z: number): V3 => onShip(s, [x, y, z]);
const DK = SLOOP.deck, zAt = (x: number) => { const u = (x + SLOOP.L / 2) / SLOOP.L; return SLOOP.hb * (u > 0.6 ? Math.pow(Math.cos(((u - 0.6) / 0.4) * Math.PI / 2), 0.7) : u < 0.16 ? 0.32 + 0.68 * Math.sin((u / 0.16) * Math.PI / 2) : 1); };
const FUNNEL: V3 = [SLOOP.funnel, DK + 9.5, 0], CFUNNEL: V3 = [-3 - 3.5, CONSORT.deck + 8.5, CONSORT.z], MFUNNEL: V3 = [-6, MONITOR.deck + 5, 0];
/** Farragut in the port main rigging: his feet, his head, where his hands hold the shrouds, the rope */
const perch = (s: Ship) => hl(s, PERCH[0], PERCH[1], PERCH[2]);
const farragut = (s: Ship, expr: Expr, look = 0, extra: Partial<Person3> = {}, point = false): Person3 => { const p = perch(s);
  return P("farragut", p, expr, look, { air: true, hw: point ? [hl(s, PERCH[0] - 0.42, PERCH[1] + 1.28, PERCH[2] + 0.1), hl(s, PERCH[0] + 0.75, PERCH[1] + 1.72, PERCH[2] - 0.15)] : [hl(s, PERCH[0] - 0.42, PERCH[1] + 1.28, PERCH[2] + 0.1), hl(s, PERCH[0] + 0.42, PERCH[1] + 1.28, PERCH[2] + 0.1)], ...extra }); };
const lashOf = (s: Ship): [V3, V3] => [hl(s, PERCH[0], PERCH[1] + 0.98, PERCH[2] - 0.02), hl(s, PERCH[0] - 0.75, PERCH[1] + 1.3, PERCH[2] + 0.16)];

// ---------------- smoke, fire and spray (puff sprites) ----------------
/** smoke rolling from a funnel: it trails astern and climbs */
const funnel = (s: Ship, top: V3, f: number, n = 7, k = 1): Puff[] => { const o = onShip(s, top), sa = Math.sin(s.a), ca = Math.cos(s.a), out: Puff[] = [];
  for (let i = 0; i < n; i++) { const age = fr(f * 0.012 + i / n), j = hash(i * 7.3 + top[0]); out.push({ p: [o[0] - sa * 18 * age * k + (j - 0.5) * 3 * age, o[1] + 0.8 + 9 * age * k, o[2] - ca * 18 * age * k], s: (2.2 + 9 * age) * k, c: [0.17 + 0.1 * j, 0.17 + 0.1 * j, 0.19 + 0.1 * j], a: 0.6 * Math.pow(1 - age, 1.2) }); }
  return out; };
/** one gun going off at frame f0: a flash, then smoke that rolls out along the bore and thins */
const shot1 = (p: V3, d: V3, f: number, f0: number, k = 1): Puff[] => { const e = f - f0; if (e < 0 || e > 70) return []; const out: Puff[] = [];
  if (e < 4) out.push({ p: [p[0] + d[0] * 1.5 * k, p[1], p[2] + d[2] * 1.5 * k], s: 5.5 * k * (1 - e / 5), c: [1.0, 0.82, 0.45], a: 0.95, add: true });
  for (let i = 0; i < 3; i++) { const u = Math.min(1, e / 60), r = (2 + 7 * Math.sqrt(u) + i * 2.2) * k; out.push({ p: [p[0] + d[0] * r, p[1] + 0.6 * i + 2.2 * u, p[2] + d[2] * r], s: (2.4 + 6 * Math.sqrt(u) + i) * k, c: [0.9, 0.88, 0.84], a: 0.66 * (1 - u) }); }
  return out; };
/** the fort firing: its channel guns go off in turn, over and over */
const fortFire = (f: number, every = 8, k = 1): Puff[] => FORT_GUNS.flatMap((g, i) => { const per = every * Math.max(1, FORT_GUNS.length), f0 = Math.floor((f - i * every) / per) * per + i * every; return shot1(By(...g.p), g.d, f, f0, k); });
/** a shell splash: a white column that rises and falls back */
const splash = (p: V3, f: number, f0: number, k = 1): Puff[] => { const e = f - f0; if (e < 0 || e > 36) return []; const u = e / 36, h = Math.sin(Math.PI * Math.min(1, u * 1.15)) * 7 * k;
  return [0, 0.33, 0.66, 1].map((q) => ({ p: [p[0], 0.3 + h * q, p[2]] as V3, s: (2.6 - 1.2 * q) * k * (0.6 + 0.6 * u), c: [0.96, 0.98, 1] as [number, number, number], a: 0.85 * (1 - u * u) })); };
/** shells falling round a point: splashes at changing spots in turn */
const shells = (c: V3, r: number, f: number, n = 4, every = 13, k = 1): Puff[] => Array.from({ length: n }).flatMap((_, i) => { const per = every * n, q = Math.floor((f - i * every) / per), f0 = q * per + i * every, a = hash(i * 3.1 + q * 7.7) * 6.28, d = r * (0.45 + 0.55 * hash(i + q * 1.3)); return splash([c[0] + Math.cos(a) * d, 0, c[2] + Math.sin(a) * d], f, f0, k); });
/** the pall of powder smoke lying over the water round a point */
const pall = (c: V3, f: number, n = 12, r = 120, y = 6): Puff[] => Array.from({ length: n }, (_, i) => ({ p: [c[0] + (hash(i) - 0.5) * 2 * r + 4 * Math.sin(f * 0.01 + i), y + 10 * hash(i + 9), c[2] + (hash(i + 5) - 0.5) * 2 * r] as V3, s: 30 + 26 * hash(i + 3), c: [0.8, 0.78, 0.74] as [number, number, number], a: 0.5 }));
/** white water at a moving ship's bow */
const bowWave = (s: Ship, L: number, f: number, k = 1): Puff[] => [-1, 0, 1].map((q) => ({ p: add(onShip(s, [L / 2 - 1.5 - Math.abs(q) * 2.5, 0.5, q * 2.2]), 0, 0.25 * Math.sin(f * 0.5 + q), 0), s: (2.4 + 0.5 * Math.sin(f * 0.7 + q * 2)) * k, c: [0.95, 0.98, 1] as [number, number, number], a: 0.7 }));
/** the usual smoke of a pair under way: both funnels and the bow wave */
const steam = (s: Ship | undefined, f: number, k = 1): Puff[] => (s ? [...funnel(s, FUNNEL, f, 6, k), ...funnel(s, CFUNNEL, f + 17, 4, 0.8 * k), ...bowWave(s, SLOOP.L, f, k)] : []);
/** bubbles rising under water */
const bubbles = (c: V3, f: number, n = 10, r = 1.2): Puff[] => Array.from({ length: n }, (_, i) => { const u = fr(f * 0.02 + hash(i)); return { p: [c[0] + (hash(i + 3) - 0.5) * r, c[1] + 4 * u, c[2] + (hash(i + 7) - 0.5) * r] as V3, s: 0.05 + 0.07 * hash(i + 1), c: [0.9, 1, 0.98] as [number, number, number], a: 0.7 * (1 - u) }; });

// ---------------- places the shots use ----------------
const FORT_FACE: V3 = By(FORT[0] + 100, FORT_Y + FORT_H - 1, FORT[2] + 4);
const BOARD: V3 = Rm(MAP.x, MAP.y, ROOM.z1 - 0.11);
const HOLD_LAMP: V3 = Rm(-1.9, 1.5, 2.5);
/** the keg the "mines" shot looks at, moored a little below the surface at the east end of the field */
const KEG1: V3 = By(FIELD.x0 - 7, -1.25, 294);

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // Damn the torpedoes!: Farragut in the rigging, close, shouting and pointing ahead; the fort's guns flashing behind him
  hook: (s, f) => hookSt(f, f),
  // It's one of the most famous orders in Navy history...: swing out wide: the Hartford steaming through the field, the fort firing
  order: (s, f) => { const tt = t(f), H = HT(236 + SPEED * tt, tt), c = hl(H, 0, 12, 0);
    return { light: "smoke", dof: 0, focus: c, shadowR: 140, hart: H, ...{ brook: S(WOOD_X - 1, BROOK_Z, -0.05, 2, tt) },
      puffs: [...steam(H, f), ...fortFire(f), ...shells(hl(H, 30, 0, -40), 30, f, 3)],
      cam: mv(s, f, { pos: hl(H, 58, 2.2, -50), look: add(c, 0, 0, 0), fov: 58, roll: 0.06 }, { pos: hl(H, 70, 4.5, -38), look: add(c, 0, 1, 0), fov: 56, roll: -0.03 }),
      subjects: [["the Hartford", hl(H, 6, DK + 6, 0), 6]] }; },
  // ...and the admiral may never have said it: snap close on his face from inboard, mouth shut, eyes to the side
  never: (s, f) => { const tt = t(f), H = HT(244 + SPEED * tt, tt), fp = perch(H);
    return { light: "smoke", dof: 0.9, closeup: true, focus: head(fp), hart: H, lash: lashOf(H), people: [farragut(H, "stern", 1, { headTilt: 0.05 })], puffs: pall(hl(H, 0, 0, -160), f, 8, 90),
      cam: kick(snap(hl(H, PERCH[0] + 1.5, PERCH[1] + 1.35, PERCH[2] - 2.3), add(fp, 0, 1.22, 0), f, s.a, { fov: 42, roll: -0.05 }, 1.5, 6), f, W(0, "never"), 0.5),
      subjects: [["Farragut", head(fp), 0.3]] }; },
  // You see, in 1864...: high over the two columns standing in toward the bay, the fort ahead on the right
  fleet: (s, f) => { const tt = t(f), zh = 20 + SPEED * tt, L = inLine(zh, tt);
    return { light: "morn", dof: 0, focus: By(WOOD_X, 5, zh + 60), shadowR: 260, ...L,
      puffs: [...steam(L.hart, f), ...steam(L.brook, f), ...L.pairs!.slice(0, 3).flatMap((p, i) => funnel(p, FUNNEL, f + i * 9, 4)), ...funnel(L.tec!, MFUNNEL, f, 3, 0.7)],
      cam: mv(s, f, { pos: By(80, 58, zh - 250), look: By(-16, 4, zh + 90), fov: 50, roll: 0.05 }, { pos: By(64, 44, zh - 200), look: By(-18, 6, zh + 110), fov: 50, roll: -0.03 }),
      subjects: [["the Hartford", hl(L.hart!, 0, 14, 0), 8]] }; },
  // ...Admiral David Farragut...: on the Hartford's quarterdeck with his captain, the wheel and the flag behind them
  admiral: (s, f) => { const tt = t(f), L = inLine(40 + SPEED * tt, tt), H = L.hart!, fp = hl(H, -25.2, DK, -0.5), dp = hl(H, -25.9, DK, 0.75);
    return { light: "morn", dof: 0.5, focus: head(fp), ...L, people: [P("farragut", fp, "stern", -1, { headTilt: -0.04 }), P("drayton", dp, "neutral", 1)],
      puffs: [...funnel(H, FUNNEL, f, 5), ...steam(L.pairs![0], f)],
      cam: mv(s, f, { pos: hl(H, -21.0, DK + 1.1, -2.9), look: hl(H, -25.5, DK + 1.2, 0.1), fov: 52, roll: -0.04 }, { pos: hl(H, -21.4, DK + 1.15, -2.6), look: hl(H, -25.5, DK + 1.2, 0.1), fov: 52, roll: 0.03 }),
      subjects: [["Farragut", head(fp), 0.25], ["Drayton", head(dp), 0.25]] }; },
  // ...had to force 18 ships...: a long lens down the column from ahead: ship behind ship, smoke streaming
  ships: (s, f) => { const tt = t(f), zh = 60 + SPEED * tt, L = inLine(zh, tt);
    return { light: "morn", dof: 0, focus: By(WOOD_X, 10, zh), shadowR: 300, ...L,
      puffs: [...steam(L.brook, f), ...steam(L.hart, f), ...L.pairs!.slice(0, 4).flatMap((p, i) => [...funnel(p, FUNNEL, f + i * 9, 4), ...bowWave(p, SLOOP.L, f)]), ...funnel(L.tec!, MFUNNEL, f, 3, 0.7), ...L.mons!.flatMap((m, i) => funnel(m, MFUNNEL, f + 5 * i, 2, 0.7))],
      cam: kick(mv(s, f, { pos: By(74, 9, zh + 250), look: By(-6, 12, zh - 60), fov: 30, roll: 0.05 }, { pos: By(62, 7, zh + 236), look: By(-8, 12, zh - 60), fov: 28, roll: -0.03 }), f, W(1, "18"), 0.6),
      subjects: [["the Brooklyn", hl(L.brook!, 0, 12, 0), 8]] }; },
  // ...into Mobile Bay, Alabama...: the one map beat: straight down on the mouth of the bay: fort, gap, torpedo field, the fleet coming in
  bay: (s, f) => { const tt = t(f), L = inLine(70 + SPEED * tt, tt);
    return { light: "morn", dof: 0, focus: By(60, 0, 290), shadowR: 400, marks: true, ...L,
      puffs: [...L.pairs!.slice(0, 2).flatMap((p) => funnel(p, FUNNEL, f, 3, 2.5)), ...funnel(L.hart!, FUNNEL, f, 3, 2.5), ...funnel(L.brook!, FUNNEL, f, 3, 2.5)],
      cam: mv(s, f, { pos: By(440, 470, 290), look: By(-30, 0, 296), fov: 50, roll: 0.03 }, { pos: By(410, 440, 296), look: By(-36, 0, 300), fov: 50, roll: -0.02 }),
      subjects: [["the fort", By(FORT[0], FORT_Y + FORT_H, FORT[2]), 30]] }; },
  // ...right under the guns of Fort Morgan: from the water under the wall, the guns going off along the parapet
  fort: (s, f) => ({ light: "smoke", dof: 0, focus: FORT_FACE, shadowR: 200,
    puffs: fortFire(f, 5, 1.2),
    cam: kick(mv(s, f, { pos: By(-132, 1.5, 286), look: add(FORT_FACE, 0, -2, 0), fov: 60, roll: -0.06 }, { pos: By(-138, 1.9, 296), look: add(FORT_FACE, 0, 0, 0), fov: 58, roll: 0.04 }), f, W(1, "guns"), 0.9),
    subjects: [["Fort Morgan", FORT_FACE, 6]] }),
  // And the channel was full of torpedoes.: low over the water along the rows of kegs, the black buoy at their end
  torps: (s, f) => { const u = clamp01((f - s.a) / Math.max(1, s.b - s.a)), bz: V3 = By(BUOY[0], 1.2, BUOY[2]);
    return { light: "morn", dof: 0.2, focus: By(60, 0, 300),
      cam: mv(s, f, { pos: By(29, 1.5, 290.5), look: By(52, 0.2, 300), fov: 52, roll: 0.05 }, { pos: By(30.5, 1.9, 289.5), look: By(56, 0.1, 301), fov: 52, roll: -0.03 }),
      puffs: [], subjects: [["the buoy", bz, 1.2]], kegs: [{ p: By(34.6, 0.0, 294.0), yaw: 0.6 + 0.05 * Math.sin(u * 9), roll: 0.12 * Math.sin(u * 14) }, { p: By(40.5, -0.02, 297.5), yaw: 2.1, roll: 0.1 * Math.sin(u * 11 + 1) }] }; },
  // That's what they called mines.: under the surface: a keg on its mooring, primers up, waiting
  mines: (s, f) => ({ light: "under", dof: 0.5, focus: KEG1, kegs: [{ p: add(KEG1, 0, 0.08 * Math.sin(f * 0.12), 0), yaw: 0.5 + 0.1 * Math.sin(f * 0.05), roll: 0.08 * Math.sin(f * 0.09) }], puffs: bubbles(add(KEG1, 0.3, -3, 0.2), f, 6, 0.6),
    cam: kick(mv(s, f, { pos: add(KEG1, -2.6, -1.3, -3.2), look: add(KEG1, 0, -0.2, 0), fov: 46, roll: 0.06 }, { pos: add(KEG1, -1.9, -0.9, -2.8), look: add(KEG1, 0, -0.1, 0), fov: 46, roll: -0.04 }), f, W(2, "mines"), 0.7),
    subjects: [["the torpedo", KEG1, 0.5]] }),
  // His lead ironclad, the Tecumseh...: low off her bow, the turret and its two guns, the flag streaming
  tec: (s, f) => { const tt = t(f), T: Ship = S(-10 + 3 * tt, 262 + 3.2 * tt, 0.75, 8, tt), c = hl(T, MONITOR.tx, 2.2, 0);
    return { light: "morn", dof: 0.2, focus: c, tec: T, mons: [S(MON_X, 190 + SPEED * tt, 0, 9, tt)], brook: S(WOOD_X, 170 + SPEED * tt, 0, 2, tt),
      puffs: [...funnel(T, MFUNNEL, f, 5, 0.8), ...bowWave(T, MONITOR.L, f)],
      cam: mv(s, f, { pos: hl(T, 44, 1.8, -13), look: add(c, 0, 0.6, 0), fov: 46, roll: 0.06 }, { pos: hl(T, 38, 2.6, -17), look: add(c, 0, 0.8, 0), fov: 46, roll: -0.03 }),
      subjects: [["the Tecumseh", hl(T, MONITOR.tx, MONITOR.deck + 1.5, 0), 4]] }; },
  // ...hit one...: the blast under her bow: a column of white water, the hull lifting
  hit: (s, f) => { const e = f - s.a, T: Ship = { p: By(SINK[0], 0.5 * Math.exp(-e / 6), SINK[2]), a: 0.75, roll: 0.5 * smooth(e / 34), pitch: -0.1 * smooth(e / 34), sink: 1.2 * smooth(e / 34) }, bl = hl(T, 20, 0, 2.5);
    return { light: "morn", dof: 0, focus: By(SINK[0], 3, SINK[2]), tec: T, brook: S(WOOD_X, 214, 0, 2, t(f)), mons: [S(MON_X, 238, 0, 9, t(f))],
      puffs: [...splash(bl, f, s.a, 5.5), ...splash(add(bl, 4, 0, -3), f, s.a + 3, 3.6), ...splash(add(bl, -5, 0, 3), f, s.a + 5, 3), ...(e < 5 ? [{ p: add(bl, 0, 2, 0), s: 16 * (1 - e / 6), c: [1, 0.9, 0.6] as [number, number, number], a: 0.9, add: true }] : []), ...funnel(T, MFUNNEL, f, 4, 0.8)],
      cam: kick(snap(By(112, 5, 246), By(SINK[0] + 6, 4, SINK[2]), f, s.a, { fov: 52, roll: -0.06 }, 1.35, 5), f, s.a + 1, 1.6),
      subjects: [["the Tecumseh", hl(T, 0, 2, 0), 5]] }; },
  // ...and sank in about half a minute.: from far off: she rolls on her side and slides under, bow first
  sank: (s, f) => { const u = clamp01((f - s.a) / Math.max(1, s.b - s.a - 4)), T: Ship = { p: By(SINK[0], 0, SINK[2]), a: 0.75, roll: 0.5 + 1.25 * smooth(u), pitch: -0.1 - 0.32 * smooth(u), sink: 1.2 + 7.2 * u * u }, c: V3 = By(SINK[0], 1.5, SINK[2]);
    return { light: "morn", dof: 0, focus: c, tec: T, brook: S(WOOD_X - 1, BROOK_Z - 14 + 14 * smooth(u), -0.05 * u, 2, t(f)), mons: [S(MON_X, 250, 0, 9, t(f))],
      puffs: [...Array.from({ length: 10 }, (_, i) => ({ p: add(c, (hash(i) - 0.5) * 40, -0.9, (hash(i + 4) - 0.5) * 26) as V3, s: 3 + 5 * u + 3 * hash(i + 2), c: [0.95, 0.98, 1] as [number, number, number], a: 0.6 * u })), ...splash(add(c, 14, 0, 6), f, s.a + 8, 1.4)],
      cam: mv(s, f, { pos: By(162, 16, 214), look: add(c, 0, 3, 0), fov: 40, roll: 0.05 }, { pos: By(150, 12, 222), look: add(c, 0, 1, 0), fov: 38, roll: -0.03 }),
      subjects: [["the Tecumseh", add(c, 0, 1.5, 0), 6]] }; },
  // The ship in front stopped dead.: the Brooklyn dead in the water at the edge of the field, shells falling round her
  stop: (s, f) => { const tt = t(f), J = jam(tt, 120 + 2 * tt, 0.2), Bk = J.brook!, c = hl(Bk, 4, 11, 0);
    return { light: "smoke", dof: 0, focus: c, shadowR: 140, ...J,
      puffs: [...funnel(Bk, FUNNEL, f, 4, 0.7), ...shells(hl(Bk, 26, 0, -34), 26, f, 3), ...fortFire(f)],
      cam: kick(mv(s, f, { pos: hl(Bk, 62, 2.4, -48), look: c, fov: 56, roll: -0.05 }, { pos: hl(Bk, 56, 3.4, -52), look: add(c, 0, 1, 0), fov: 56, roll: 0.04 }), f, W(4, "stopped"), 0.8),
      subjects: [["the Brooklyn", hl(Bk, 6, DK + 6, 0), 6]] }; },
  // And the whole fleet piled up under the fort's guns.: high: the pairs closing up astern of her, the fort hammering them
  pile: (s, f) => { const tt = t(f), u = clamp01((f - s.a) / Math.max(1, s.b - s.a)), J = jam(tt, 150, 0.5 + 0.5 * u);
    return { light: "smoke", dof: 0, focus: By(0, 4, 150), shadowR: 300, ...J,
      puffs: [...fortFire(f, 5, 1.5), ...shells(By(4, 0, 120), 60, f, 6, 9, 1.5), ...funnel(J.hart!, FUNNEL, f, 4, 1.4), ...J.pairs!.slice(0, 2).flatMap((p) => funnel(p, FUNNEL, f, 3, 1.4))],
      cam: mv(s, f, { pos: By(150, 96, -70), look: By(-30, 0, 170), fov: 50, roll: 0.06 }, { pos: By(132, 84, -40), look: By(-36, 0, 180), fov: 50, roll: -0.04 }),
      subjects: [["the Hartford", hl(J.hart!, 0, 12, 0), 8]] }; },
  // Farragut was 63...: the admiral in the shrouds, whole figure, the deck and the water far below him
  age: (s, f) => { const tt = t(f), J = jam(tt, 142 + tt, 0.6), H = J.hart!, fp = perch(H);
    return { light: "smoke", dof: 0.3, focus: head(fp), ...J, lash: lashOf(H), people: [farragut(H, "stern", -1, { headTilt: -0.05 })],
      puffs: [...pall(hl(H, 40, 0, -120), f, 8, 80), ...shells(hl(H, 20, 0, -44), 22, f, 2)],
      cam: mv(s, f, { pos: hl(H, PERCH[0] + 3.6, PERCH[1] - 0.4, PERCH[2] - 4.4), look: add(fp, 0, 1.0, 0), fov: 54, roll: 0.06 }, { pos: hl(H, PERCH[0] + 3.0, PERCH[1] + 0.5, PERCH[2] - 4.2), look: add(fp, 0, 1.05, 0), fov: 54, roll: -0.04 }),
      subjects: [["Farragut", head(fp), 0.3]] }; },
  // ...tied high in the rigging of his flagship...: the quartermaster passes the line round him and the shroud
  tied: (s, f) => { const tt = t(f), J = jam(tt, 146 + tt, 0.7), H = J.hart!, fp = perch(H), kp = hl(H, PERCH[0] - 1.05, PERCH[1] - 0.3, PERCH[2] - 0.08), L = lashOf(H);
    return { light: "smoke", dof: 0.7, focus: add(fp, -0.3, 1.1, 0), ...J, lash: L,
      people: [farragut(H, "stern", 1), P("knowles", kp, "nervous", 1, { air: true, hw: [add(L[0], -0.22, 0.02, 0), add(L[1], 0.0, 0.0, 0)] })],
      cam: kick(mv(s, f, { pos: hl(H, PERCH[0] - 0.55, PERCH[1] + 1.25, PERCH[2] - 4.1), look: hl(H, PERCH[0] - 0.55, PERCH[1] + 0.9, PERCH[2]), fov: 54, roll: -0.05 }, { pos: hl(H, PERCH[0] - 0.55, PERCH[1] + 1.2, PERCH[2] - 3.7), look: hl(H, PERCH[0] - 0.55, PERCH[1] + 0.9, PERCH[2]), fov: 54, roll: 0.04 }), f, W(5, "tied"), 0.5),
      subjects: [["Farragut", head(fp), 0.3], ["the quartermaster", head(kp), 0.3], ["the rope", L[0], 0.3]] }; },
  // ...so he could see over the smoke.: his view from up there: the smoke lying on the water, masts standing out of it, the fort flashing
  smoke: (s, f) => { const tt = t(f), J = jam(tt, 150, 0.8), H = J.hart!, Bk = J.brook!;
    return { light: "smoke", dof: 0, focus: hl(Bk, 0, 20, 0), shadowR: 200, ...J,
      puffs: [...pall(By(WOOD_X - 30, 0, 250), f, 34, 110, 2), ...fortFire(f, 6, 1.3)],
      cam: mv(s, f, { pos: hl(H, PERCH[0] + 3, PERCH[1] + 3.2, PERCH[2] - 2.2), look: hl(Bk, -10, 16, 6), fov: 56, roll: 0.05 }, { pos: hl(H, PERCH[0] + 3, PERCH[1] + 5.4, PERCH[2] - 2.6), look: hl(Bk, -10, 20, 10), fov: 54, roll: -0.03 }),
      subjects: [["the Brooklyn's masts", hl(Bk, SLOOP.masts[1], 30, 0), 6]] }; },
  // He swung the Hartford out of line...: from high astern: she sheers to port round the stopped Brooklyn
  swing: (s, f) => { const tt = t(f), u = clamp01((f - s.a) / Math.max(1, s.b - s.a)), zh = 158 + 60 * smooth(u), J = jam(tt, zh, 1), H = J.hart!, c = hl(H, 0, 8, 0);
    return { light: "smoke", dof: 0, focus: c, shadowR: 240, ...J,
      puffs: [...steam(H, f, 1.3), ...funnel(J.brook!, FUNNEL, f, 3, 0.9), ...fortFire(f, 7, 1.2), ...shells(hl(H, 10, 0, 30), 30, f, 3, 12, 1.3)],
      cam: { pos: add(c, 46 - 10 * u, 56 - 8 * u, -96 + 6 * u), look: add(c, 2, 0, 36), fov: 50, roll: 0.07 - 0.11 * u },
      subjects: [["the Hartford", hl(H, 0, 12, 0), 8], ["the Brooklyn", hl(J.brook!, 0, 12, 0), 8]] }; },
  // ...and steamed straight into the minefield.: at water level among the kegs: her bow coming straight at the lens
  into: (s, f) => { const tt = t(f), e = t(f - s.a), zh = 246 + 5.2 * e, H = HT(zh, tt), kp: V3 = By(41.4, 0.0, 316.5);
    return { light: "smoke", dof: 0.2, focus: hl(H, 30, 5, 0), shadowR: 160, hart: H, brook: S(WOOD_X - 1, BROOK_Z, -0.05, 2, tt),
      kegs: [{ p: add(kp, 0, 0.06 * Math.sin(f * 0.3), 0), yaw: 1.0, roll: 0.15 * Math.sin(f * 0.21) }, { p: By(37.8, -0.02, 312), yaw: 2.4, roll: 0.12 * Math.sin(f * 0.17 + 1) }],
      puffs: [...funnel(H, FUNNEL, f, 6, 1.2), ...bowWave(H, SLOOP.L, f, 1.5), ...pall(By(40, 0, 150), f, 8, 80)],
      cam: kick(mv(s, f, { pos: By(43.0, 1.5, 323), look: hl(H, 31, 6.5, 0), fov: 56, roll: 0.07 }, { pos: By(42.2, 1.25, 321.5), look: hl(H, 31, 7.5, 0), fov: 60, roll: -0.05 }), f, W(6, "minefield"), 1.2),
      subjects: [["the Hartford's bow", hl(H, 31, 4, 0), 3], ["a torpedo", kp, 0.6]] }; },
  // Sailors said they heard...: the berth deck by lantern light: three men stock still, eyes on the planking
  hear: (s, f) => { const a = Rm(-0.42, 0, 1.55), b = Rm(0.3, 0, 2.3), c = Rm(1.02, 0, 1.45);
    return { light: "hold", dof: 0.6, focus: head(b), key: HOLD_LAMP,
      people: [P("jack1", a, "nervous", 1, { headTilt: 0.06 }), P("jack2", b, "shock", 1), P("jack4", c, "nervous", 1, { headTilt: -0.05 })],
      cam: mv(s, f, { pos: add(b, -0.3, 1.25, -5.0), look: add(b, 0, 1.1, 0), fov: 52, roll: 0.05 }, { pos: add(b, -0.1, 1.25, -4.6), look: add(b, 0, 1.1, 0), fov: 52, roll: -0.04 }),
      subjects: [["the sailors", head(b), 0.3]] }; },
  // ...torpedoes knocking along the hull...: under water: kegs bumping down her copper as she steams through them
  knock: (s, f) => { const e = t(f - s.a), zh = 288 + SPEED * e, H: Ship = { p: By(hartX(300), 0, zh), a: 0 }, hx = hartX(300) - SLOOP.hb - 0.3;
    const ks = [0, 1, 2, 3].map((i) => { const z = 292 + i * 5.2, rel = z - zh, touch = Math.abs(rel) < 30 ? 1 : 0; return { p: By(hx - 0.1 - 0.12 * Math.abs(Math.sin(f * 0.35 + i * 2)) * touch, -1.0 - 0.1 * i, z), yaw: Math.PI / 2 + 0.15 * Math.sin(f * 0.3 + i), roll: 0.35 * Math.sin(f * 0.4 + i * 1.3) * touch }; });
    return { light: "under", dof: 0.2, focus: By(hx, -1, 300), hart: H, kegs: ks, puffs: [...bubbles(By(hx - 0.3, -3.5, 298), f, 12, 6), ...bubbles(By(hx - 0.3, -3.5, 304), f + 20, 8, 5)],
      cam: kick(kick(mv(s, f, { pos: By(hx - 8.5, -1.9, 292), look: By(hx, -1.1, 300.5), fov: 56, roll: 0.07 }, { pos: By(hx - 7, -1.6, 294), look: By(hx, -1.1, 301), fov: 56, roll: -0.04 }), f, W(7, "knocking"), 0.7), f, W(7, "along"), 0.7),
      subjects: [["the torpedoes", By(hx - 0.4, -1.1, 297.2), 0.6]] }; },
  // ...and the triggers snapping.: closer: a keg's primers pressed against the copper plates
  snap: (s, f) => { const e = t(f - s.a), hx = hartX(300) - SLOOP.hb - 0.3, H: Ship = { p: By(hartX(300), 0, 286 + SPEED * e), a: 0 }, kp: V3 = By(hx - 0.02, -0.95, 301.5);
    return { light: "under", dof: 0.7, focus: kp, hart: H, kegs: [{ p: add(kp, -0.05 * Math.abs(Math.sin(f * 0.5)), 0, 0), yaw: Math.PI / 2, roll: -0.85 + 0.1 * Math.sin(f * 0.6) }], puffs: bubbles(add(kp, 0, -1, 0), f, 8, 1.2),
      cam: kick(snap(add(kp, -2.2, -0.15, -2.4), add(kp, 0.2, 0.05, 0.3), f, s.a, { fov: 46, roll: -0.06 }, 1.5, 6), f, W(7, "snapping"), 0.8),
      subjects: [["the torpedo", add(kp, -0.3, 0, 0), 0.4]] }; },
  // Not one went off.: the berth deck: the three of them breathe out
  none: (s, f) => { const a = Rm(-0.42, 0, 1.55), b = Rm(0.3, 0, 2.3), c = Rm(1.02, 0, 1.45);
    return { light: "hold", dof: 0.6, focus: head(b), key: HOLD_LAMP,
      people: [P("jack1", a, "relief_open", 0, { headTilt: -0.06 }), P("jack2", b, "relief", 0), P("jack4", c, "grin", -1, { headTilt: 0.05 })],
      cam: kick(mv(s, f, { pos: add(b, 0.3, 1.2, -4.7), look: add(b, 0, 1.1, 0), fov: 52, roll: -0.05 }, { pos: add(b, 0.1, 1.2, -4.4), look: add(b, 0, 1.1, 0), fov: 52, roll: 0.04 }), f, W(7, "not"), 0.6),
      subjects: [["the sailors", head(b), 0.3]] }; },
  // Salt water had most likely ruined them.: under water: a dead keg hanging slack on its mooring, leaking bubbles
  salt: (s, f) => { const kp: V3 = By(132, -2.2, 303);
    return { light: "under", dof: 0.5, focus: kp, kegs: [{ p: add(kp, 0.1 * Math.sin(f * 0.05), 0.06 * Math.sin(f * 0.08), 0), yaw: 0.9, roll: 0.5 + 0.08 * Math.sin(f * 0.07) }], puffs: bubbles(add(kp, 0.2, 0.2, 0), f, 14, 0.5),
      cam: orbit(s, f, kp, [200, 236], [4.2, 3.4], [-0.9, -0.3], 46),
      subjects: [["the torpedo", kp, 0.5]] }; },
  // By 10 that morning...: past the fort: the ram Tennessee stopped and smoking, the Hartford and the monitors closed round her
  won: (s, f) => { const tt = t(f), Rr: Ship = S(120, 600, 2.5, 5, tt), H = S(64, 548, 0.95, 1, tt), c = hl(Rr, 0, 3, 0);
    return { light: "morn", dof: 0, focus: c, shadowR: 200, ram: Rr, hart: H, mons: [S(170, 566, -0.9, 9, tt), S(150, 650, 3.6, 10, tt)], brook: S(20, 640, 1.6, 2, tt),
      puffs: [...funnel(Rr, [-2, 9.5, 0], f, 4, 0.5), ...funnel(H, FUNNEL, f, 4, 0.8), ...Array.from({ length: 5 }, (_, i) => ({ p: add(c, (hash(i) - 0.5) * 20, 3 + 7 * fr(f * 0.006 + hash(i + 2)), (hash(i + 5) - 0.5) * 8) as V3, s: 5 + 4 * hash(i + 1), c: [0.82, 0.8, 0.78] as [number, number, number], a: 0.3 }))],
      cam: mv(s, f, { pos: By(96, 3.5, 548), look: add(c, 0, 1.5, 0), fov: 52, roll: 0.05 }, { pos: By(90, 5.5, 552), look: add(c, 0, 1.5, 0), fov: 50, roll: -0.03 }),
      subjects: [["the Tennessee", hl(Rr, 0, 3, 0), 5]] }; },
  // ...he had won the bay.: on the Hartford's deck: Farragut down from the rigging, his men cheering
  bayhis: (s, f) => { const tt = t(f), H = S(64, 548, 0.95, 1, tt), fp = hl(H, -9.0, DK, -2.4), a = hl(H, -9.85, DK, -3.5), b = hl(H, -8.15, DK, -3.6);
    return { light: "morn", dof: 0.5, focus: head(fp), hart: H, ram: S(120, 600, 2.5, 5, tt),
      people: [P("farragut", fp, "smile", 0, { headTilt: 0.04 }), P("jack1", a, "laugh", -1, { wave: fr(tt * 2) }), P("jack3", b, "grin", 1, { wave: fr(tt * 2 + 0.4) })],
      cam: kick(mv(s, f, { pos: hl(H, -9.1, DK + 1.15, 2.3), look: add(fp, 0, 1.15, 0), fov: 52, roll: -0.05 }, { pos: hl(H, -9.0, DK + 1.15, 1.9), look: add(fp, 0, 1.15, 0), fov: 52, roll: 0.04 }), f, W(8, "won"), 0.6),
      subjects: [["Farragut", head(fp), 0.25]] }; },
  // But here's the twist.: a newspaper office in New Orleans: the editor at his desk with the proof
  twist: (s, f) => { const ep = Rm(DESK[0], 0.05, DESK[2] + 0.55);
    return { light: "news", dof: 0.7, focus: head(ep, 0.85), page: "times", key: Rm(0, 2.2, 1),
      people: [P("editor", ep, "grin", -1, { mode: "sit", hw: [Rm(DESK[0] - 0.42, 0.98, DESK[2] + 0.2)] })], cards: [{ kind: "news", p: Rm(DESK[0] - 0.62, 1.12, DESK[2] + 0.18), spin: 0.08, s: 0.9 }],
      cam: mv(s, f, { pos: add(ep, -1.2, 1.7, -2.6), look: add(ep, -0.1, 0.95, 0), fov: 52, roll: 0.05 }, { pos: add(ep, -0.9, 1.65, -2.2), look: add(ep, -0.1, 0.95, 0), fov: 52, roll: -0.03 }),
      subjects: [["the editor", head(ep, 0.85), 0.25], ["the paper", Rm(DESK[0] - 0.62, 1.12, DESK[2] + 0.18), 0.15]] }; },
  // Two weeks later, a newspaper printed what he shouted.: the page on the wall, close
  paper: (s, f) => ({ light: "news", dof: 0.5, focus: BOARD, page: "times", key: Rm(0, 2.2, 1),
    cam: kick(snap(add(BOARD, 0.05, 0.2, -5.6), add(BOARD, 0, 0.2, 0), f, s.a, { fov: 48, roll: -0.03 }, 1.3, 6), f, W(9, "printed"), 0.6),
    subjects: [["the newspaper", BOARD, 0.4]] }),
  // Give her one bell!: back in the rigging: Farragut shouting down at the deck
  bell1: (s, f) => bellSt(s, f, 0),
  // Two bells!
  bell2: (s, f) => bellSt(s, f, 1),
  // Eight bells!
  bell8: (s, f) => bellSt(s, f, 2),
  // That's engine room talk for go faster.: from astern: smoke pouring from her funnel, white water boiling under her counter
  engine: (s, f) => { const tt = t(f), H = HT(270 + 6 * t(f - s.a), tt), c = hl(H, -4, 10, 0), st = hl(H, -SLOOP.L / 2 - 1, 0.4, 0);
    return { light: "smoke", dof: 0, focus: c, shadowR: 160, hart: H,
      puffs: [...funnel(H, FUNNEL, f, 9, 1.5), ...funnel(H, CFUNNEL, f, 5, 1.1), ...[0, 1, 2, 3, 4].map((i) => ({ p: add(st, (hash(i + f * 0.01) - 0.5) * 5, 0.2, -2 - 3.4 * i) as V3, s: 3.2 + 0.8 * Math.sin(f * 0.6 + i), c: [0.96, 0.98, 1] as [number, number, number], a: 0.75 - 0.12 * i }))],
      cam: mv(s, f, { pos: hl(H, -70, 3.0, -14), look: add(c, 0, 0, 0), fov: 54, roll: -0.06 }, { pos: hl(H, -64, 4.0, -18), look: add(c, 0, 2, 0), fov: 54, roll: 0.04 }),
      subjects: [["the Hartford", hl(H, -20, 9, 0), 6]] }; },
  // No damn.: the page again, close on the words that are there
  nodamn: (s, f) => ({ light: "news", dof: 0.5, focus: BOARD, page: "times", key: Rm(0, 2.2, 1),
    cam: kick(mv(s, f, { pos: add(BOARD, -0.3, 0.1, -4.2), look: add(BOARD, -0.1, 0.0, 0), fov: 46, roll: 0.05 }, { pos: add(BOARD, -0.25, 0.1, -4.0), look: add(BOARD, -0.1, 0.0, 0), fov: 46, roll: 0.03 }), f, s.a + 2, 0.7),
    subjects: [["the newspaper", BOARD, 0.4]] }),
  // No torpedoes.
  notorp: (s, f) => ({ light: "news", dof: 0.5, focus: BOARD, page: "times", key: Rm(0, 2.2, 1),
    cam: kick(mv(s, f, { pos: add(BOARD, 0.3, 0.1, -3.9), look: add(BOARD, 0.1, 0.0, 0), fov: 46, roll: -0.05 }, { pos: add(BOARD, 0.25, 0.1, -3.7), look: add(BOARD, 0.1, 0.0, 0), fov: 46, roll: -0.03 }), f, s.a + 2, 0.7),
    subjects: [["the newspaper", BOARD, 0.4]] }),
  // The famous line doesn't turn up in print...: a study, 1878: an old commodore writing his book on the battle
  book: (s, f) => { const pp = Rm(DESK[0], 0.05, DESK[2] + 0.55);
    return { light: "study", dof: 0.7, focus: head(pp, 0.85), page: "book", key: Rm(0, 2.2, 1),
      people: [P("parker", pp, "smile_closed", 0, { mode: "sit", hw: [Rm(DESK[0] + 0.1, 0.86, DESK[2] - 0.05)] })], cards: [{ kind: "paper", p: Rm(DESK[0] + 0.05, 0.815, DESK[2] - 0.08), spin: 0.2, s: 1.0, flat: true }],
      cam: mv(s, f, { pos: add(pp, 1.2, 1.7, -2.6), look: add(pp, 0, 0.95, 0), fov: 52, roll: -0.05 }, { pos: add(pp, 0.9, 1.65, -2.2), look: add(pp, 0, 0.95, 0), fov: 52, roll: 0.03 }),
      subjects: [["the commodore", head(pp, 0.85), 0.25]] }; },
  // ...until 14 years later...: the title page on the wall: 1878, the line in print at last
  page: (s, f) => ({ light: "study", dof: 0.5, focus: BOARD, page: "book", key: Rm(0, 2.2, 1),
    cam: kick(snap(add(BOARD, -0.05, 0.2, -5.6), add(BOARD, 0, 0.2, 0), f, s.a, { fov: 48, roll: 0.03 }, 1.3, 6), f, W(10, "14"), 0.7),
    subjects: [["the book", BOARD, 0.4]] }),
  // ...after Farragut was dead.: the Hartford at anchor, quiet: the shrouds where he stood, empty
  dead: (s, f) => { const tt = t(f), H = S(0, 100, 0, 1, tt), fp = perch(H);
    return { light: "morn", dof: 0.3, focus: add(fp, 0, 1, 0), hart: H,
      cam: mv(s, f, { pos: hl(H, PERCH[0] + 3.4, PERCH[1] - 1.5, PERCH[2] - 4.4), look: add(fp, 0, 0.6, 0), fov: 52, roll: 0.05 }, { pos: hl(H, PERCH[0] + 2.8, PERCH[1] + 0.6, PERCH[2] - 4.0), look: add(fp, 0, 1.3, 0), fov: 52, roll: -0.03 }),
      subjects: [["the empty rigging", add(fp, 0, 1, 0), 0.6]] }; },
  // And an officer on that deck...: the Army signal officer on the Hartford's deck, hands over his ears, guns going off behind him
  officer: (s, f) => { const tt = t(f), J = jam(tt, 236 + SPEED * t(f - s.a), 1), H = J.hart!, kp = hl(H, -6.0, DK, 2.2), gun = (k: number) => shot1(hl(H, -19 + k * 4.4, DK + 0.72, zAt(-19 + k * 4.4) + 0.8), [-Math.cos(H.a), 0, Math.sin(H.a)], f, s.a + 6 + (k - 2) * 14, 0.9);
    return { light: "smoke", dof: 0.5, focus: head(kp), ...J,
      people: [P("kinney", kp, "pained", 0, { headTilt: 0.08, hw: [add(kp, -0.24, 1.52, 0), add(kp, 0.24, 1.52, 0)] })],
      puffs: [...gun(2), ...gun(3), ...gun(4), ...pall(hl(H, 0, 0, 90), f, 6, 60)],
      cam: kick(kick(mv(s, f, { pos: hl(H, -5.4, DK + 1.2, -1.6), look: add(kp, 0, 1.22, 0), fov: 52, roll: 0.06 }, { pos: hl(H, -5.6, DK + 1.2, -1.2), look: add(kp, 0, 1.22, 0), fov: 52, roll: -0.04 }), f, s.a + 6, 0.9), f, s.a + 34, 0.9),
      subjects: [["the officer", head(kp), 0.25]] }; },
  // ...said the battle was so loud...: off her starboard beam: the broadside rippling down her side
  loud: (s, f) => { const tt = t(f), J = jam(tt, 336 + SPEED * t(f - s.a), 1), H = J.hart!, c = hl(H, 0, 8, 0), dir: V3 = [-Math.cos(H.a), 0, Math.sin(H.a)];
    const guns = [0, 1, 2, 3, 4, 5, 6, 7, 8].flatMap((k) => shot1(hl(H, -19 + k * 4.4, DK + 0.72, zAt(-19 + k * 4.4) + 0.9), dir, f, s.a + 2 + (8 - k) * 4, 1.3));
    let cam = mv(s, f, { pos: hl(H, 22, 2.4, 50), look: c, fov: 56, roll: -0.07 }, { pos: hl(H, 16, 3.2, 44), look: add(c, 0, 1, 0), fov: 56, roll: 0.05 });
    for (let k = 0; k < 9; k += 2) cam = kick(cam, f, s.a + 2 + (8 - k) * 4, 1.2);
    return { light: "smoke", dof: 0, focus: c, shadowR: 150, hart: H, brook: J.brook, puffs: [...guns, ...funnel(H, FUNNEL, f, 5, 1.2)], cam,
      subjects: [["the Hartford", hl(H, 0, DK + 6, 0), 6]] }; },
  // ...no other ship could have heard him shout.: the Brooklyn's captain, hand to his ear, as the Hartford goes by in the smoke
  heard: (s, f) => { const tt = t(f), J = jam(tt, 232 + SPEED * t(f - s.a), 1), Bk = J.brook!, ap = hl(Bk, -22.6, DK, -1.3);
    return { light: "smoke", dof: 0.5, focus: head(ap), ...J,
      people: [P("alden", ap, "nervous", 1, { headTilt: -0.1, hw: [add(ap, 0.26, 1.5, 0)] })], puffs: [...pall(hl(Bk, -10, 0, -30), f, 8, 30, 8), ...funnel(J.hart!, FUNNEL, f, 5)],
      cam: mv(s, f, { pos: hl(Bk, -21.6, DK + 1.2, 2.1), look: add(ap, 0, 1.22, 0), fov: 52, roll: -0.05 }, { pos: hl(Bk, -21.9, DK + 1.2, 1.7), look: add(ap, 0, 1.22, 0), fov: 52, roll: 0.04 }),
      subjects: [["the Brooklyn's captain", head(ap), 0.25]] }; },
  // So... did he really say it?: a museum wall today: the famous line on a plaque, two visitors reading it
  q: (s, f) => { const a = Rm(MAP.x - 1.75, 0, ROOM.z1 - 1.3), b = Rm(MAP.x + 1.75, 0, ROOM.z1 - 1.2);
    return { light: "museum", dof: 0.3, focus: BOARD, page: "plaque", key: Rm(0, 2.2, 0.6),
      cam: mv(s, f, { pos: add(BOARD, 0.3, -0.4, -5.6), look: add(BOARD, 0, -0.62, 0), fov: 52, roll: 0.04 }, { pos: add(BOARD, 0.15, -0.4, -5.0), look: add(BOARD, 0, -0.62, 0), fov: 52, roll: -0.03 }),
      subjects: [["the plaque", BOARD, 0.4]] }; void a; void b; },
  // loop: back to the opening frame in the rigging (the subscribe card plays here: Farragut is held to the right)
  end: (s, f) => { const st = hookSt(0, f - TOTAL), c0 = st.cam, hold: Cam = { ...c0, pos: add(c0.pos, 1.5, 0.3, -1.9), look: add(c0.look, 1.25, 0.45, 0) };
    return { ...st, cam: f < s.b - 10 ? move({ ...hold, pos: add(hold.pos, 0.3, 0.1, -0.4) }, hold, f, s.a, s.a + 20, smooth, 0) : move(hold, c0, f, s.b - 10, s.b - 3, smooth, 0) }; },
};
/** the three shouts, each tighter than the last, the horizon tipping the other way on every cut */
function bellSt(s: ShotDef, f: number, k: number): St3 {
  const tt = t(f), H = HT(232 + SPEED * tt * 0.5, tt), fp = perch(H), d = [3.7, 3.0, 2.3][k], side = k === 1 ? 1 : -1;
  const pos = hl(H, PERCH[0] + side * 0.62 * d, PERCH[1] + 1.25 + 0.1 * k, PERCH[2] - 0.78 * d);
  return { light: "smoke", dof: 0.6 + 0.15 * k, closeup: k > 0, focus: head(fp), hart: H, lash: lashOf(H), people: [farragut(H, "shock", side < 0 ? -1 : 1, { headTilt: 0.06 * side }, true)],
    puffs: [...pall(hl(H, 0, 0, 150), f, 8, 80), ...fortFire(f)],
    cam: kick(snap(pos, add(fp, 0, 1.22, 0), f, s.a, { fov: 50 - 3 * k, roll: 0.07 * side }, 1.4, 5), f, s.a + 2, 0.7 + 0.2 * k),
    subjects: [["Farragut", head(fp), 0.3]] };
}
/** frame 0: Farragut lashed in the port main shrouds, three-quarter to camera, shouting, one arm thrown out ahead; the
 *  fort's guns flash on the point behind him. fc drives the camera, fa everything that moves (so the loop shot can run on). */
function hookSt(fc: number, fa: number): St3 {
  const tt = t(fa), H = HT(238 + SPEED * tt * 0.5, tt), fp = perch(H), c0: Cam = { pos: hl(H, PERCH[0] - 1.7, PERCH[1] + 1.15, PERCH[2] - 2.5), look: add(fp, 0.05, 1.2, 0), fov: 54, roll: 0.04 };
  return { light: "smoke", dof: 0.5, focus: head(fp), closeup: true, hart: H, lash: lashOf(H),
    people: [farragut(H, "shock", 1, { headTilt: -0.06 }, true)], puffs: [...fortFire(fa, 7, 1.3), ...pall(hl(H, 40, 0, 150), fa, 8, 80, 4)],
    cam: move(c0, { ...c0, pos: L3(c0.pos, c0.look, 0.04) }, fc, 0, 14, smooth, 0), subjects: [["Farragut", head(fp), 0.3]] };
}
/** the house kit, for the long-form */
export { clamp01, smooth, expo, L3, move, mv, orb, orbit, snap, kick, t as secs, P, add, head, hash, fr, S, HT, hartX, inLine, jam, hl, perch, farragut, lashOf, funnel, shot1, fortFire, splash, shells, pall, bowWave, steam, bubbles, hookSt, bellSt,
  GAP, SPEED, BROOK_Z, DK, zAt, FUNNEL, CFUNNEL, MFUNNEL, FORT_FACE, BOARD, HOLD_LAMP, KEG1 };

/** every shot is hand-held: a slow sway on top of its move (not the loop frames) */
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, loop = s.g === "hook" ? clamp01(f / 20) : s.g === "end" ? clamp01((TOTAL - 3 - f) / 20) : 1, sw = 0.0032 * Math.min(d, 60) * loop;
  return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
/** a sideways blur on the cuts that whip */
const WHIP = new Set(["order", "fleet", "fort", "torps", "tec", "stop", "age", "swing", "hear", "won", "twist", "engine", "book", "officer", "q"]);
export const whipAt = (s: ShotDef, f: number) => (WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0);

// ---------------- name tags and stamps (Shorts: nothing important above y = 19 %) ----------------
export type Item = { key: string; kind: "stamp" | "pill" | "call"; text: string; sub?: string; f0: number; f1: number; y: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const DARK = "#2f2a3a", RED = "#e0332e", GOLD = "#ffd166";
export const ITEMS = (): Item[] => ([
  { key: "order", kind: "call", text: "FAMOUS ORDER", f0: W(0, "famous"), f1: B("order"), y: 24, fg: GOLD, size: 110 },
  { key: "never", kind: "call", text: "NEVER SAID IT?", f0: W(0, "never"), f1: B("never"), y: 56, fg: "#ff6a5a", size: 104 },
  { key: "1864", kind: "pill", text: "AUGUST 5, 1864", sub: "the American Civil War", f0: W(1, "1864"), f1: B("fleet"), y: 22, size: 80 },
  { key: "dgf", kind: "pill", text: "ADMIRAL DAVID FARRAGUT", sub: "U.S. Navy", f0: W(1, "david"), f1: B("admiral"), y: 22, size: 58 },
  { key: "18", kind: "stamp", text: "18 SHIPS", f0: W(1, "18"), f1: B("ships"), y: 26, rot: -4, bg: DARK, fg: "#ffffff", size: 140 },
  { key: "bay", kind: "pill", text: "MOBILE BAY, ALABAMA", sub: "the way in", f0: W(1, "mobile"), f1: B("bay"), y: 22, size: 62 },
  { key: "fort", kind: "pill", text: "FORT MORGAN", sub: "Confederate guns", f0: W(1, "fort"), f1: B("fort"), y: 22, size: 88 },
  { key: "torp", kind: "call", text: "TORPEDOES", f0: W(2, "torpedoes"), f1: B("torps"), y: 24, fg: "#ff6a5a", size: 130 },
  { key: "mines", kind: "stamp", text: "= MINES", f0: W(2, "mines"), f1: B("mines"), y: 26, rot: 4, bg: RED, fg: "#ffffff", size: 150 },
  { key: "tec", kind: "pill", text: "USS TECUMSEH", sub: "the lead ironclad", f0: W(3, "tecumseh"), f1: B("tec"), y: 22, size: 84 },
  { key: "30", kind: "stamp", text: "HALF A MINUTE", f0: W(3, "half"), f1: B("sank"), y: 26, rot: -4, bg: DARK, fg: "#ffffff", size: 104 },
  { key: "stop", kind: "stamp", text: "STOPPED", f0: W(4, "stopped"), f1: B("stop"), y: 26, rot: 4, bg: RED, fg: "#ffffff", size: 140 },
  { key: "guns", kind: "call", text: "UNDER THE GUNS", f0: W(4, "piled"), f1: B("pile"), y: 24, fg: "#ff6a5a", size: 100 },
  { key: "63", kind: "stamp", text: "AGE 63", f0: W(5, "63"), f1: B("age"), y: 26, rot: -4, bg: DARK, fg: "#ffffff", size: 140 },
  { key: "tied", kind: "call", text: "TIED TO THE RIGGING", f0: W(5, "tied"), f1: B("tied"), y: 24, fg: GOLD, size: 86 },
  { key: "hart", kind: "pill", text: "USS HARTFORD", sub: "his flagship", f0: W(6, "hartford"), f1: B("swing"), y: 22, size: 84 },
  { key: "into", kind: "call", text: "INTO THE MINEFIELD", f0: W(6, "straight"), f1: B("into"), y: 24, fg: "#ff6a5a", size: 90 },
  { key: "knock", kind: "call", text: "KNOCK... KNOCK...", f0: W(7, "knocking"), f1: B("knock"), y: 24, fg: "#ffffff", size: 100 },
  { key: "click", kind: "stamp", text: "CLICK", f0: W(7, "snapping"), f1: B("snap"), y: 26, rot: -5, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "none", kind: "stamp", text: "NOT ONE WENT OFF", f0: W(7, "one"), f1: B("none"), y: 26, rot: 4, bg: "#2f9a57", fg: "#ffffff", size: 96 },
  { key: "duds", kind: "stamp", text: "DUDS", f0: W(7, "ruined"), f1: B("salt"), y: 26, rot: -4, bg: DARK, fg: "#ffffff", size: 160 },
  { key: "10", kind: "stamp", text: "10 A.M.", f0: W(8, "10"), f1: B("won"), y: 26, rot: 4, bg: DARK, fg: "#ffffff", size: 140 },
  { key: "won", kind: "call", text: "THE BAY WAS HIS", f0: W(8, "won"), f1: B("bayhis"), y: 24, fg: GOLD, size: 96 },
  { key: "not", kind: "pill", text: "THE NEW ORLEANS TIMES", sub: "August 18, 1864", f0: W(9, "newspaper"), f1: B("paper"), y: 22, size: 60 },
  { key: "b1", kind: "call", text: "“ONE BELL!”", f0: W(9, "one"), f1: B("bell1"), y: 24, fg: "#ffffff", size: 120 },
  { key: "b2", kind: "call", text: "“TWO BELLS!”", f0: Wn(9, "two", 2), f1: B("bell2"), y: 24, fg: "#ffffff", size: 120 },
  { key: "b8", kind: "call", text: "“EIGHT BELLS!”", f0: W(9, "eight"), f1: B("bell8"), y: 24, fg: GOLD, size: 110 },
  { key: "fast", kind: "call", text: "= GO FASTER", f0: W(9, "go"), f1: B("engine"), y: 24, fg: GOLD, size: 120 },
  { key: "nd", kind: "stamp", text: "NO “DAMN”", f0: Wn(9, "no", 1), f1: B("nodamn"), y: 26, rot: -4, bg: RED, fg: "#ffffff", size: 130 },
  { key: "nt", kind: "stamp", text: "NO “TORPEDOES”", f0: Wn(9, "no", 2), f1: B("notorp"), y: 26, rot: 4, bg: RED, fg: "#ffffff", size: 100 },
  { key: "fp", kind: "pill", text: "1878", sub: "a book about the battle", f0: W(10, "famous"), f1: B("book"), y: 22, size: 110 },
  { key: "14", kind: "stamp", text: "14 YEARS LATER", f0: W(10, "14"), f1: B("page"), y: 26, rot: -4, bg: DARK, fg: "#ffffff", size: 104 },
  { key: "died", kind: "pill", text: "FARRAGUT DIED IN 1870", sub: "8 years before the book", f0: W(10, "farragut"), f1: B("dead"), y: 22, size: 60 },
  { key: "kin", kind: "pill", text: "LT. JOHN KINNEY", sub: "Army signal officer, on the Hartford", f0: W(11, "officer"), f1: B("officer"), y: 22, size: 76 },
  { key: "loud", kind: "call", text: "TOO LOUD", f0: W(11, "loud"), f1: B("loud"), y: 24, fg: "#ff6a5a", size: 140 },
  { key: "what", kind: "call", text: "“WHAT?”", f0: W(11, "heard"), f1: B("heard"), y: 24, fg: "#ffffff", size: 130 },
  { key: "q", kind: "call", text: "DID HE SAY IT?", f0: W(12, "did"), f1: B("q"), y: 55, fg: GOLD, size: 110 },
] as Item[]).filter((i) => i.f1 > i.f0);
void orbit; void FORT_H; void MON_X;
