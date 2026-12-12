// The Serum Run Short: every shot's camera, cast, dogs and props, frame by frame (house moving camera: nothing is still).
// Cuts come from the narration (timeline.ts), so re-timing the voice re-times the shots. Sets are in place.ts.
// Teams follow paths on the ground: pT on the river trail (toward +z), pS on Norton Sound (toward +z), pN down Front
// Street (toward -z, at the lens). The musher of each team stands on its runner tails (mush()).
// Non-graphic throughout: sick children sit up in bed with their mother beside them; nobody is shown hurt.
import { Expr } from "../bridge/toon";
import { V3, FPS, SET, SetKey, Tr, Sd, Nm, Pk, Rm, trailX, trailY, soundX, soundY, soundStand, nomeY, ROADHOUSE, DEPOT, SEA_Z, ROCK, ROCK_TOP, BEDS, BED_Z, MAP, ROOM, DESK, STOVE, CASE, STREET_W, WALK } from "./place";
import type { Page } from "./spaint";
import type { RoomKind } from "./ssets";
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
  ["hook", 0], ["park", W(0, "central") - 2], ["last", W(0, "for") - 2],
  ["togo", A(1)], ["nothing", W(1, "got") - 2],
  ["nome", A(2)], ["ward", W(2, "children") - 2], ["welch", W(2, "town's") - 2],
  ["sea", A(3)], ["planes", W(3, "and") - 2],
  ["relay", A(4)], ["map", W(4, "674") - 2], ["cold", W(4, "at") - 2], ["native", W(4, "many") - 2],
  ["seppala", A(5)], ["togoc", Wn(5, "togo", 1) - 2], ["age12", Wn(5, "togo", 2) - 2],
  ["out", A(6)], ["turn", W(6, "then") - 2], ["cross", W(6, "crossed") - 2], ["gale", W(6, "norton") - 2],
  ["later", A(7)], ["blew", W(7, "blew") - 2],
  ["kaasen", A(8)], ["spare", W(8, "behind") - 2], ["balto", W(8, "balto") - 2],
  ["blizzard", A(9)], ["asleep", W(9, "found") - 2], ["kept", W(9, "so") - 2], ["frontst", W(9, "at") - 2], ["arrive", W(9, "front") - 2],
  ["reporters", A(10)], ["statue", W(10, "balto") - 2], ["movie", W(10, "and") - 2], ["newsdog", W(10, "seppala") - 2],
  ["twist", A(11)], ["crate", W(11, "this") - 2], ["home", W(11, "bones") - 2],
  ["q", A(12)], ["end", VOICE_END],
];
export const SHOTS: ShotDef[] = CUTS.map(([g, a], i) => ({ id: i + 1, g, a, b: i === CUTS.length - 1 ? TOTAL : CUTS[i + 1][1], k: "3d" }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type Person3 = { who: string; p: V3; expr: Expr; look?: number; headTilt?: number; facing?: -1 | 0 | 1; wave?: number; low?: boolean; extra?: boolean;
  march?: number; hw?: V3[]; s?: number; tilt?: number; mode?: "stand" | "sit"; air?: boolean;
  /** the way this person faces (yaw, 0 = +z). Set it on anyone who rides or drives something: seen from behind, the card
   *  draws their back instead of a face looking the wrong way, and the framing check fails if the shot is about them */
  heading?: number;
  side?: { phase: number; mirror: boolean; stride?: number; carry?: V3 } };
export type Puff = { p: V3; s: number; c: [number, number, number]; a: number; add?: boolean };
export type Card = { p: V3; spin: number; s: number };
export type Path = (s: number) => [number, number];
export type TeamSpec = { k: "a" | "b" | "c"; path: Path; s0: number; gait: "trot" | "lope" | "stand" | "lie" | "sit"; tip?: number; t0?: number; gang?: boolean };
export type DogSpec = { coat: string; p: V3; a: number; gait: string; phase?: number; head?: number; tail?: number; pant?: boolean; harness?: boolean; s?: number; roll?: number };
export type St3 = {
  set: SetKey; light: "night" | "storm" | "dawn" | "day" | "dusk" | "city" | "ward" | "wire" | "news" | "road" | "museum" | "show";
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number; fog?: [number, number];
  people?: Person3[]; subjects?: [string, V3, number][]; cards?: Card[]; puffs?: Puff[];
  teams?: TeamSpec[]; dogs?: DogSpec[];
  /** the train's offset along the rails from the depot (m); the floes' breakup (0..1); falling snow (0..1) and its wind */
  train?: number; breakup?: number; snow?: number; wind?: [number, number];
  room?: RoomKind; page?: Page; key?: V3;
  vial?: V3; lantern?: V3; press?: { p: V3; a: number };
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
const add = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z];
const mv = (s: ShotDef, f: number, a: Shot, b: Shot) => move(a, b, f, s.a, s.b, smooth, 0);
const head = (p: V3, y = 1.55): V3 => add(p, 0, y, 0);
const hash = (i: number) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const fr = (x: number) => ((x % 1) + 1) % 1;
const uOf = (s: ShotDef, f: number) => clamp01((f - s.a) / Math.max(1, s.b - s.a));

// ---------------- paths and the ground ----------------
const OX = { trail: SET.trail[0], sound: SET.sound[0], nome: SET.nome[0] };
const gT = (x: number, z: number) => trailY(x - OX.trail, z), gS = (x: number, z: number) => soundStand(x - OX.sound, z), gN = (x: number, z: number) => nomeY(x - OX.nome, z);
/** the river trail, toward +z */
export const pT: Path = (s) => [OX.trail + trailX(s), s];
/** across the sound, toward +z; the same line the other way (toward -z) a few metres over */
export const pS: Path = (s) => [OX.sound + soundX(s), s];
export const pS2: Path = (s) => [OX.sound + soundX(-s) + 4.5, -s];
/** down Front Street toward -z */
export const pN: Path = (s) => [OX.nome + 1.0 * Math.sin(s * 0.045), -s];
/** a U-turn on the sound: out toward +z to s = S1, round a half circle of radius R, back toward -z */
const U1 = -390, UR = 4;
export const pU: Path = (s) => { const x0 = OX.sound + soundX(U1); if (s <= U1) return [OX.sound + soundX(s), s]; const a = (s - U1) / UR; if (a <= Math.PI) return [x0 - UR + UR * Math.cos(a), U1 + UR * Math.sin(a)]; return [x0 - 2 * UR, U1 - (s - U1 - Math.PI * UR)]; };
const G: Record<string, (x: number, z: number) => number> = { trail: gT, sound: gS, nome: gN };
/** a point on a path at distance s (lateral offset dl to the team's left, height up over the ground) */
const on = (set: "trail" | "sound" | "nome", path: Path, s: number, dl = 0, up = 0, df = 0): V3 => {
  const [x0, z0] = path(s - 0.25), [x1, z1] = path(s + 0.25), a = Math.atan2(x1 - x0, z1 - z0), [x, z] = path(s);
  const px = x + Math.cos(a) * dl + Math.sin(a) * df, pz = z - Math.sin(a) * dl + Math.cos(a) * df; return [px, G[set](px, pz) + up, pz]; };
/** how far the sled's tail runs behind the lead dog's nose (Team.sledD) */
const SLED: Record<"a" | "b" | "c", number> = { a: 14.0, b: 14.0, c: 11.1 };
const SCALE: Record<"a" | "b" | "c", number> = { a: 0.86, b: 1.0, c: 1.05 };
/** the musher on his runners, both hands on the handlebar */
const mush = (k: "a" | "b" | "c", who: string, set: "trail" | "sound" | "nome", path: Path, s0: number, expr: Expr, extra: Partial<Person3> = {}): Person3 => {
  const p = on(set, path, s0 - SLED[k] - 0.05, 0, 0.06), hb = s0 - SLED[k] + 0.22, [xa, za] = path(s0 - SLED[k] - 0.3), [xb, zb] = path(s0 - SLED[k] + 0.3);
  return P(who, p, expr, 0, { heading: Math.atan2(xb - xa, zb - za), hw: [on(set, path, hb, 0.3, 0.93), on(set, path, hb, -0.3, 0.93)], ...extra }); };
/** the lead dog's head, a team's middle */
const leadHead = (k: "a" | "b" | "c", set: "trail" | "sound" | "nome", path: Path, s0: number): V3 => on(set, path, s0 + 0.32 * SCALE[k], 0, 0.6 * SCALE[k]);
const T = (k: "a" | "b" | "c", path: Path, s0: number, gait: TeamSpec["gait"] = "lope", extra: Partial<TeamSpec> = {}): TeamSpec => ({ k, path, s0, gait, ...extra });
const V_TROT = 3.6, V_LOPE = 5.2;

// ---------------- puffs: breath, chimney smoke, blowing snow, a flash ----------------
const breath = (p: V3, f: number, k = 1): Puff[] => [0, 1, 2].map((i) => { const u = fr(f * 0.03 + i / 3); return { p: add(p, 0.1 + 0.25 * u * k, 0.05 + 0.15 * u, -0.1 - 0.2 * u * k), s: (0.12 + 0.3 * u) * k, c: [0.95, 0.97, 1] as [number, number, number], a: 0.5 * (1 - u) }; });
const chimney = (p: V3, f: number, n = 6): Puff[] => Array.from({ length: n }, (_, i) => { const u = fr(f * 0.01 + i / n); return { p: add(p, 2.5 * u + (hash(i) - 0.5), 6 * u, 0.6 * u), s: 0.8 + 2.4 * u, c: [0.7, 0.7, 0.74] as [number, number, number], a: 0.5 * (1 - u) }; });
const drift = (c: V3, f: number, n = 10, r = 8, dir: [number, number] = [1, 0]): Puff[] => Array.from({ length: n }, (_, i) => { const u = fr(f * 0.02 + hash(i)); return { p: [c[0] + (hash(i + 3) - 0.5) * r + dir[0] * 10 * u, c[1] + 0.25 + 0.4 * u, c[2] + (hash(i + 7) - 0.5) * r + dir[1] * 10 * u] as V3, s: 1.2 + 1.6 * u, c: [0.95, 0.97, 1] as [number, number, number], a: 0.45 * Math.sin(Math.PI * u) }; });
const flash = (p: V3, f: number, f0: number): Puff[] => { const e = f - f0; if (e < 0 || e > 10) return []; return [{ p, s: 1.6 * (1 - e / 12), c: [1, 0.98, 0.9], a: 0.95 * (1 - e / 10), add: true }, { p: add(p, 0, 0.3, 0), s: 0.8 + 0.08 * e, c: [0.9, 0.9, 0.9], a: 0.5 * (1 - e / 10) }]; };

// ---------------- places the shots use ----------------
const STAT: V3 = Pk(ROCK[0], ROCK_TOP, ROCK[2]), STAT_HEAD: V3 = add(STAT, 0, 0.62, -0.42);
const TOGO_SIT: V3 = Pk(-2.4, 0, 2.2);
const BOARD: V3 = Rm(MAP.x, MAP.y, ROOM.z1 - 0.11);
const RH: V3 = Tr(ROADHOUSE[0], ROADHOUSE[1], ROADHOUSE[2]);
const statue = (): DogSpec => ({ coat: "bronze", p: STAT, a: Math.PI, gait: "stand", phase: 0, head: 0.35, tail: 0.5, pant: false });
const togoSit = (look = 0): DogSpec => ({ coat: "togo", p: TOGO_SIT, a: Math.PI - 0.5 + look, gait: "sit", phase: 0, head: 0.1, pant: false });
const kidIn = (i: number, who: string, expr: Expr, look = 0): Person3 => P(who, Rm(BEDS[i], 0.62, BED_Z + 0.35), expr, look, { mode: "sit", s: 0.72 });

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // This dog got a statue...: the bronze sled dog's head, close and low, Central Park in December behind it
  hook: (s, f) => hookSt(f, f),
  // ...in New York's Central Park...: swing out round the rock: the statue, the lamps, the bare trees, the skyline
  park: (s, f) => ({ set: "park", light: "city", dof: 0, focus: STAT, shadowR: 40, dogs: [statue()], snow: 0.25,
    people: [P("ny1", Pk(3.5, 0, -1.5), "smile", -1, { extra: true }), P("ny2", Pk(4.3, 0, -0.8), "smile_closed", -1, { extra: true })],
    cam: orbit(s, f, add(STAT, 0, -0.2, 0), [-34, -12], [8.5, 7.2], [1.3, 1.9], 48),
    subjects: [["the statue", STAT_HEAD, 0.6]] }),
  // ...for running the last 55 miles.: Balto in the lead in a blizzard, coming at the lens
  last: (s, f) => { const s0 = 520 + V_LOPE * t(f - s.a), hd = leadHead("b", "trail", pT, s0);
    return { set: "trail", light: "storm", dof: 0.4, focus: hd, snow: 1, wind: [6, -2], teams: [T("b", pT, s0)], people: [mush("b", "kaasen", "trail", pT, s0, "stern", { extra: true })],
      puffs: drift(add(hd, 0, -0.6, 4), f, 8, 10, [1, 0]),
      cam: kick(mv(s, f, { pos: on("trail", pT, s0 + 4.2, 0.6, 0.55), look: add(hd, 0, -0.05, -1.5), fov: 50, roll: 0.06 }, { pos: on("trail", pT, s0 + 3.6, 0.4, 0.5), look: add(hd, 0, 0, -1.5), fov: 50, roll: -0.04 }), f, W(0, "55"), 0.8),
      subjects: [["Balto", hd, 0.4]] }; },
  // The dog who ran 261 miles...: Togo leading Seppala's team over the sea ice at dusk, the camera tracking low beside him
  togo: (s, f) => { const s0 = -330 + V_LOPE * t(f - s.a), hd = leadHead("a", "sound", pS, s0);
    return { set: "sound", light: "dusk", dof: 0.3, focus: hd, snow: 0.15, wind: [2, 0], teams: [T("a", pS, s0)], people: [mush("a", "seppala", "sound", pS, s0, "stern", { extra: true })],
      cam: kick(mv(s, f, { pos: on("sound", pS, s0 + 3.2, 1.0, 0.6), look: on("sound", pS, s0 - 1.5, 0, 0.5), fov: 46, roll: -0.05 }, { pos: on("sound", pS, s0 + 2.8, 0.9, 0.6), look: on("sound", pS, s0 - 1.5, 0, 0.5), fov: 46, roll: 0.04 }), f, W(1, "261"), 0.8),
      subjects: [["Togo", hd, 0.4]] }; },
  // ...got almost nothing.: low beside the rock: the statue up there, Togo sitting in the snow below it
  nothing: (s, f) => ({ set: "park", light: "city", dof: 0.3, focus: add(TOGO_SIT, 0, 0.5, 0), dogs: [statue(), togoSit()], snow: 0.35,
    cam: kick(mv(s, f, { pos: Pk(-1.5, 0.75, -3.0), look: Pk(-1.4, 1.5, 5.0), fov: 54, roll: 0.05 }, { pos: Pk(-1.6, 0.75, -2.6), look: Pk(-1.4, 1.5, 5.0), fov: 54, roll: -0.03 }), f, W(1, "nothing"), 0.6),
    subjects: [["Togo", add(TOGO_SIT, -0.2, 0.55, -0.25), 0.25], ["the statue", STAT_HEAD, 0.6]] }),
  // You see, in January 1925... Nome, Alaska: high over Front Street on a low winter day, the frozen sea at its end
  nome: (s, f) => ({ set: "nome", light: "day", dof: 0, focus: Nm(0, 3, 40), shadowR: 160,
    people: [P("nome1", Nm(2.5, 0, -40), "neutral", 0, { side: { phase: fr(t(f) * 0.9), mirror: false } }), P("nome2", Nm(-STREET_W - 0.8, 0.38, -20), "neutral", 0, { extra: true }), P("nome4", Nm(-2.2, 0, 10), "neutral", 0, { side: { phase: fr(t(f) * 0.9 + 0.4), mirror: true } })],
    puffs: [-60, -10, 40].flatMap((z, i) => chimney(Nm(i % 2 ? 14 : -14, 7.5, z), f + i * 40, 4)),
    cam: mv(s, f, { pos: Nm(5, 24, -140), look: Nm(0, 0, 40), fov: 48, roll: 0.05 }, { pos: Nm(3, 20, -118), look: Nm(0, 0, 50), fov: 48, roll: -0.03 }),
    subjects: [["Front Street", Nm(0, 2, -20), 4]] }),
  // Children were falling sick...: the ward: two children sitting up in bed, a mother between them
  ward: (s, f) => ({ set: "room", light: "ward", room: "ward", dof: 0.5, focus: Rm(-0.9, 1.0, 2.4), key: Rm(0.2, 2.4, 1.2),
    people: [kidIn(0, "kid1", "pained", -1), P("mother", Rm(-1.35, 0, 2.5), "nervous", 1, { headTilt: 0.08 })],
    cam: mv(s, f, { pos: Rm(0.2, 1.5, -1.7), look: Rm(-1.8, 1.1, 2.5), fov: 50, roll: 0.05 }, { pos: Rm(0.15, 1.5, -1.4), look: Rm(-1.8, 1.1, 2.5), fov: 50, roll: -0.03 }),
    subjects: [["the child", Rm(BEDS[0], 1.2, BED_Z + 0.35), 0.3], ["the mother", head(Rm(-1.35, 0, 2.5)), 0.25]] }),
  // ...the town's only doctor had nothing but expired serum.: Dr. Welch at the medicine cabinet, a vial held up to the lamp
  welch: (s, f) => { const wp = Rm(2.2, 0, 2.1), vp = Rm(1.86, 1.36, 1.86);
    return { set: "room", light: "ward", room: "ward", dof: 0.6, focus: head(wp), key: Rm(0.2, 2.4, 1.2), vial: vp,
      people: [P("welch", wp, "stern", -1, { headTilt: 0.06, hw: [add(vp, 0.0, -0.05, 0)] })],
      cam: kick(mv(s, f, { pos: Rm(1.2, 1.5, -0.4), look: add(wp, -0.2, 1.3, 0), fov: 46, roll: -0.05 }, { pos: Rm(1.35, 1.5, -0.1), look: add(wp, -0.2, 1.3, 0), fov: 46, roll: 0.04 }), f, W(2, "expired"), 0.7),
      subjects: [["Dr. Welch", head(wp), 0.25], ["the vial", vp, 0.1]] }; },
  // The sea was frozen...: the end of Front Street: the frozen Bering Sea out to the horizon, no ship anywhere
  sea: (s, f) => ({ set: "nome", light: "day", dof: 0, focus: Nm(0, 0, SEA_Z + 200), shadowR: 160,
    people: [P("nome4", Nm(2.0, 0.02, SEA_Z - 4), "nervous", 1, { extra: true })],
    cam: mv(s, f, { pos: Nm(1.5, 1.9, SEA_Z - 14), look: Nm(-6, 1.4, SEA_Z + 200), fov: 50, roll: -0.04 }, { pos: Nm(2.2, 2.6, SEA_Z - 11), look: Nm(-8, 1.0, SEA_Z + 200), fov: 50, roll: 0.03 }),
    subjects: [["the frozen sea", Nm(-6, 0, SEA_Z + 120), 10]] }),
  // ...the few planes in Alaska had been taken apart for the winter.: the biplane in pieces on the beach ice
  planes: (s, f) => { const pl = Nm(22, 1.4, SEA_Z + 6);
    return { set: "nome", light: "day", dof: 0.3, focus: pl, snow: 0.2,
      cam: kick(orbit(s, f, add(pl, 0.4, -2.6, -1.6), [-20, 4], [22, 20], [7.0, 6.2], 46), f, W(3, "apart"), 0.7),
      subjects: [["the plane", pl, 1.5]] }; },
  // So 20 mushers and about 150 dogs...: night on the river: a team running past the roadhouse, its window lit
  relay: (s, f) => { const s0 = 268 + V_LOPE * t(f - s.a), hd = leadHead("c", "trail", pT, s0);
    return { set: "trail", light: "night", dof: 0, focus: add(hd, 0, 0, -4), shadowR: 60, teams: [T("c", pT, s0)], people: [mush("c", "shannon", "trail", pT, s0, "stern", { extra: true })], snow: 0.2,
      puffs: chimney(add(RH, 0, 3.6, 0), f, 6),
      cam: kick(mv(s, f, { pos: on("trail", pT, s0 - 3, -7.5, 2.2), look: on("trail", pT, s0 - 1, 0, 0.8), fov: 50, roll: 0.05 }, { pos: on("trail", pT, s0 - 3.5, -7.0, 2.0), look: on("trail", pT, s0 - 1, 0, 0.8), fov: 50, roll: -0.03 }), f, W(4, "150"), 0.7),
      subjects: [["the team", hd, 0.3]] }; },
  // ...ran the serum 674 miles, in a relay...: the telegraph office's wall map: the route from the railhead to Nome
  map: (s, f) => ({ set: "room", light: "wire", room: "wire", page: "route", dof: 0.4, focus: BOARD, key: Rm(0.2, 2.4, 1.2),
    cam: kick(snap(add(BOARD, -0.1, -0.1, -3.6), add(BOARD, 0, -0.1, 0), f, s.a, { fov: 46, roll: 0.03 }, 1.4, 6), f, W(4, "relay"), 0.6),
    subjects: [["the map", BOARD, 0.4]] }),
  // ...at 50 below.: Wild Bill Shannon close, frost on his hood, his breath smoking, the team behind him
  cold: (s, f) => { const s0 = 340 + V_TROT * t(f - s.a), mp = on("trail", pT, s0 - SLED.c - 0.05, 0, 0.06);
    return { set: "trail", light: "night", dof: 0.7, closeup: true, focus: head(mp), teams: [T("c", pT, s0, "trot")], people: [mush("c", "shannon", "trail", pT, s0, "pained", { headTilt: -0.06 })], snow: 0.3, wind: [2, 0],
      puffs: breath(add(mp, 0.1, 1.5, 0.15), f),
      cam: kick(mv(s, f, { pos: on("trail", pT, s0 - SLED.c + 1.8, -0.9, 1.6), look: head(mp, 1.45), fov: 44, roll: -0.06 }, { pos: on("trail", pT, s0 - SLED.c + 1.6, -0.8, 1.6), look: head(mp, 1.45), fov: 44, roll: 0.04 }), f, W(4, "50"), 0.9),
      subjects: [["Shannon", head(mp), 0.25]] }; },
  // Many of them were Alaska Native mail carriers.: the handoff at the roadhouse: Shannon hands the package to Kallands
  native: (s, f) => { const s0 = 306, b = s0 - SLED.c - 0.4, sp = on("trail", pT, b, -0.3, 0), kp = on("trail", pT, b, 0.95, 0), ld = on("trail", pT, b, 0.33, 1.25);
    return { set: "trail", light: "night", dof: 0.5, focus: ld, teams: [T("c", pT, s0, "stand")], snow: 0.15, lantern: add(on("trail", pT, b - 0.6, 1.9, 0), 0, 0.12, 0),
      people: [P("shannon", sp, "smile", 1, { hw: [add(ld, -0.12, -0.02, -0.08), add(ld, -0.12, 0.02, 0.1)] }), P("kallands", kp, "stern", -1, { hw: [add(ld, 0.12, -0.02, -0.08), add(ld, 0.12, 0.02, 0.1)] })],
      puffs: [...breath(add(sp, 0.05, 1.5, 0.1), f), ...breath(add(kp, -0.05, 1.5, 0.1), f + 13)],
      cam: kick(mv(s, f, { pos: on("trail", pT, b - 4.2, 0.6, 1.6), look: on("trail", pT, b + 0.2, 0.33, 1.15), fov: 48, roll: 0.05 }, { pos: on("trail", pT, b - 3.8, 0.55, 1.6), look: on("trail", pT, b + 0.2, 0.33, 1.15), fov: 48, roll: -0.03 }), f, W(4, "native"), 0.6),
      subjects: [["Kallands", head(kp), 0.25], ["Shannon", head(sp), 0.25], ["the serum", ld, 0.2]] }; },
  // The longest, worst stretch went to Leonhard Seppala...: on the sea ice at dusk, from beside the wheel dogs looking back
  // at him on the runners, the team running past the lens (the camera is AHEAD of him: from behind, a card shows a face
  // looking backwards over a team that runs away from it)
  seppala: (s, f) => { const s0 = -280 + V_LOPE * t(f - s.a), mp = on("sound", pS, s0 - SLED.a, 0, 0);
    return { set: "sound", light: "dusk", dof: 0.3, focus: head(mp), teams: [T("a", pS, s0)], people: [mush("a", "seppala", "sound", pS, s0, "stern", { look: 1 })], snow: 0.1,
      cam: mv(s, f, { pos: on("sound", pS, s0 - SLED.a + 9.6, -1.5, 2.3), look: on("sound", pS, s0 - SLED.a + 2.6, 0, 0.85), fov: 46, roll: -0.05 }, { pos: on("sound", pS, s0 - SLED.a + 8.6, -1.4, 2.2), look: on("sound", pS, s0 - SLED.a + 2.6, 0, 0.85), fov: 46, roll: 0.04 }),
      subjects: [["Seppala", head(mp), 0.25]] }; },
  // ...and his lead dog, Togo.: snap low and close on the old lead dog at the front of the line
  togoc: (s, f) => { const s0 = -250 + V_LOPE * t(f - s.a), hd = leadHead("a", "sound", pS, s0);
    return { set: "sound", light: "dusk", dof: 0.6, focus: hd, teams: [T("a", pS, s0)], snow: 0.1,
      cam: snap(on("sound", pS, s0 + 1.6, -1.1, 0.5), add(hd, 0, -0.08, 0), f, s.a, { fov: 42, roll: 0.06 }, 1.5, 5),
      subjects: [["Togo", hd, 0.2]] }; },
  // Togo was 12.: closer still: his grizzled face, the frost on his muzzle
  age12: (s, f) => { const s0 = -238 + V_LOPE * t(f - s.a), hd = leadHead("a", "sound", pS, s0);
    return { set: "sound", light: "dusk", dof: 0.8, closeup: true, focus: hd, teams: [T("a", pS, s0)], snow: 0.1,
      cam: kick(mv(s, f, { pos: on("sound", pS, s0 + 0.95, 0.75, 0.62), look: add(hd, 0, 0.02, 0), fov: 40, roll: -0.07 }, { pos: on("sound", pS, s0 + 0.85, 0.65, 0.62), look: add(hd, 0, 0.02, 0), fov: 40, roll: 0.05 }), f, W(5, "12."), 0.8),
      subjects: [["Togo", hd, 0.2]] }; },
  // They ran 170 miles out to meet the serum...: from high over the sea ice at dusk: Seppala's team going out, Ivanoff's
  // coming the other way with the serum; they pass
  out: (s, f) => { const e = t(f - s.a), sa = -470 + V_LOPE * e, sc = 452 + V_LOPE * e, zc = -462, xc = soundX(zc) + 2.2, ha = leadHead("a", "sound", pS, sa), hc = leadHead("c", "sound", pS2, sc);
    return { set: "sound", light: "dusk", dof: 0, focus: Sd(xc, 0, zc), shadowR: 60, teams: [T("a", pS, sa), T("c", pS2, sc)],
      people: [mush("a", "seppala", "sound", pS, sa, "stern", { extra: true }), mush("c", "ivanoff", "sound", pS2, sc, "shock", { extra: true })],
      cam: kick(mv(s, f, { pos: Sd(xc - 7, 15, zc - 12), look: Sd(xc, 0, zc - 3), fov: 50, roll: 0.05 }, { pos: Sd(xc - 6, 13, zc - 10.5), look: Sd(xc, 0, zc + 2), fov: 50, roll: -0.03 }), f, W(6, "170"), 0.6),
      subjects: [["Seppala's team", ha, 0.4], ["Ivanoff's team", hc, 0.4]] }; },
  // ...then turned around in the dark...: from above, Seppala's team swinging round in a tight half circle
  turn: (s, f) => { const u = uOf(s, f), s0 = U1 - 4 + (Math.PI * UR + 6) * u, c = Sd(soundX(U1) - UR, 0, U1);
    return { set: "sound", light: "night", dof: 0, focus: c, teams: [T("a", pU, s0)], people: [mush("a", "seppala", "sound", pU, s0, "stern", { extra: true })], snow: 0.2,
      cam: mv(s, f, { pos: add(c, 10, 22, -16), look: add(c, 2, 0, 0), fov: 58, roll: 0.06 }, { pos: add(c, 8, 20, -14), look: add(c, -2, 0, -2), fov: 58, roll: -0.04 }),
      subjects: [["the team", on("sound", pU, s0, 0, 0.5), 3]] }; },
  // ...and crossed the sea ice of Norton Sound...: the gale: snow streaming flat across the ice, the team leaning into it
  cross: (s, f) => { const s0 = 160 + V_LOPE * t(f - s.a), hd = leadHead("a", "sound", pS, s0), mp = on("sound", pS, s0 - SLED.a, 0, 0);
    return { set: "sound", light: "storm", dof: 0.2, focus: add(hd, 0, 0, -6), snow: 1, wind: [-9, 1], fog: [10, 160], teams: [T("a", pS, s0)], people: [mush("a", "seppala", "sound", pS, s0, "pained", { extra: true })],
      puffs: drift(add(hd, 3, -0.5, -4), f, 12, 14, [-1, 0]),
      cam: kick(mv(s, f, { pos: on("sound", pS, s0 + 4, -3.5, 2.0), look: on("sound", pS, s0 - 6, 0, 0.7), fov: 50, roll: -0.08 }, { pos: on("sound", pS, s0 + 3.4, -3.2, 1.9), look: on("sound", pS, s0 - 6, 0, 0.7), fov: 50, roll: 0.05 }), f, W(6, "crossed"), 0.8),
      subjects: [["the team", on("sound", pS, s0 - 6, 0, 0.5), 1], ["Seppala", head(mp), 0.3]] }; },
  // ...of Norton Sound in a gale.: Seppala close, hood rimed white, squinting into the wind
  gale: (s, f) => { const s0 = 200 + V_LOPE * t(f - s.a), mp = on("sound", pS, s0 - SLED.a - 0.05, 0, 0.06);
    return { set: "sound", light: "storm", dof: 0.7, closeup: true, focus: head(mp), snow: 1, wind: [-9, 1], fog: [8, 120], teams: [T("a", pS, s0)], people: [mush("a", "seppala", "sound", pS, s0, "pained", { headTilt: 0.08 })],
      puffs: breath(add(mp, 0.05, 1.5, 0.15), f),
      cam: kick(mv(s, f, { pos: on("sound", pS, s0 - SLED.a + 1.7, 0.9, 1.65), look: head(mp, 1.45), fov: 44, roll: 0.07 }, { pos: on("sound", pS, s0 - SLED.a + 1.55, 0.8, 1.65), look: head(mp, 1.45), fov: 44, roll: -0.05 }), f, W(6, "gale"), 0.9),
      subjects: [["Seppala", head(mp), 0.25]] }; },
  // A few hours later, that ice broke up...: high over the floe field at night: the sea ice cracking into plates
  later: (s, f) => { const u = uOf(s, f);
    return { set: "sound", light: "night", dof: 0, focus: Sd(-30, 0, 220), shadowR: 300, breakup: 0.05 + 0.3 * smooth(u),
      cam: mv(s, f, { pos: Sd(70, 70, 40), look: Sd(-40, 0, 240), fov: 52, roll: 0.05 }, { pos: Sd(60, 64, 50), look: Sd(-46, 0, 246), fov: 52, roll: -0.03 }),
      subjects: [["the ice", Sd(-30, 0, 220), 10]] }; },
  // ...and blew out to sea.: low at the edge: the plates drifting off on black water
  blew: (s, f) => { const u = uOf(s, f);
    return { set: "sound", light: "night", dof: 0, focus: Sd(-170, 0, 220), shadowR: 200, breakup: 0.35 + 0.65 * smooth(u), snow: 0.15, wind: [-4, 0],
      cam: kick(mv(s, f, { pos: Sd(-60, 3.2, 120), look: Sd(-200, 0, 240), fov: 50, roll: -0.05 }, { pos: Sd(-70, 3.6, 126), look: Sd(-220, 0, 250), fov: 50, roll: 0.04 }), f, W(7, "blew"), 0.7),
      subjects: [["the drifting ice", Sd(-190, 0.2, 230), 12]] }; },
  // The last leg went to Gunnar Kaasen...: night at the roadhouse: Kaasen with his team staked out, waiting
  kaasen: (s, f) => { const s0 = 300, kp = on("trail", pT, s0 - SLED.b - 0.05, 0, 0.06), lt = add(on("trail", pT, s0 - SLED.b - 0.4, 1.4, 0), 0, 0.12, 0);
    return { set: "trail", light: "night", dof: 0.5, focus: head(kp), teams: [T("b", pT, s0, "stand")], snow: 0.2, lantern: lt,
      people: [P("kaasen", kp, "stern", 1, { hw: [on("trail", pT, s0 - SLED.b + 0.22, 0.3, 0.93), on("trail", pT, s0 - SLED.b + 0.22, -0.3, 0.93)] })],
      puffs: [...breath(add(kp, 0.05, 1.5, 0.12), f), ...chimney(add(RH, 0, 3.6, 0), f, 4)],
      cam: kick(mv(s, f, { pos: on("trail", pT, s0 - SLED.b + 2.2, -2.2, 1.5), look: head(kp, 1.25), fov: 48, roll: -0.05 }, { pos: on("trail", pT, s0 - SLED.b + 2.0, -2.0, 1.5), look: head(kp, 1.25), fov: 48, roll: 0.04 }), f, W(8, "kaasen"), 0.6),
      subjects: [["Kaasen", head(kp), 0.25]] }; },
  // ...behind a dog Seppala had left at home as a spare...: along the staked-out team to its leader, standing
  spare: (s, f) => { const s0 = 300, hd = leadHead("b", "trail", pT, s0), u = uOf(s, f);
    return { set: "trail", light: "night", dof: 0.4, focus: hd, teams: [T("b", pT, s0, "stand")], snow: 0.2, lantern: add(on("trail", pT, s0 - 2, -1.4, 0), 0, 0.12, 0),
      cam: { pos: on("trail", pT, s0 - 9 + 7 * smooth(u), -2.2, 1.35), look: add(hd, 0, -0.1, 0), fov: 44, roll: 0.05 - 0.08 * u },
      subjects: [["the lead dog", hd, 0.2]] }; },
  // ...Balto.: snap onto his face
  balto: (s, f) => { const s0 = 300, hd = leadHead("b", "trail", pT, s0);
    return { set: "trail", light: "night", dof: 0.8, closeup: true, focus: hd, teams: [T("b", pT, s0, "stand")], snow: 0.2, lantern: add(on("trail", pT, s0 + 0.6, -1.0, 0), 0, 0.12, 0),
      cam: kick(snap(on("trail", pT, s0 + 1.5, -0.75, 0.7), add(hd, 0, 0.08, 0), f, s.a, { fov: 40, roll: -0.06 }, 1.5, 5), f, s.a + 2, 0.7),
      subjects: [["Balto", hd, 0.2]] }; },
  // In a blizzard...: Kaasen's team in the storm, coming through the snow at the lens
  blizzard: (s, f) => { const s0 = 700 + V_LOPE * t(f - s.a), hd = leadHead("b", "trail", pT, s0);
    return { set: "trail", light: "storm", dof: 0.3, focus: hd, snow: 1, wind: [8, -3], fog: [8, 90], teams: [T("b", pT, s0)], people: [mush("b", "kaasen", "trail", pT, s0, "pained", { extra: true })],
      puffs: drift(add(hd, 0, -0.5, 3), f, 10, 10, [1, 0]),
      cam: kick(mv(s, f, { pos: on("trail", pT, s0 + 6, 1.6, 1.0), look: on("trail", pT, s0 - 5, 0, 0.7), fov: 52, roll: 0.07 }, { pos: on("trail", pT, s0 + 5, 1.3, 0.9), look: on("trail", pT, s0 - 5, 0, 0.7), fov: 52, roll: -0.05 }), f, W(9, "blizzard"), 0.8),
      subjects: [["the team", hd, 0.3]] }; },
  // ...Kaasen found the next musher asleep...: the roadhouse in the storm, its lamp out; Kaasen pulls up and looks
  asleep: (s, f) => { const kp = add(RH, -6, 0, -4);
    return { set: "trail", light: "storm", dof: 0.3, focus: add(RH, 0, 1.5, 0), snow: 0.9, wind: [8, -3], fog: [12, 140],
      people: [P("kaasen", kp, "nervous", 1)],
      cam: mv(s, f, { pos: add(RH, -11, 1.7, -8.5), look: add(RH, -0.5, 1.6, -2), fov: 48, roll: -0.04 }, { pos: add(RH, -10.5, 1.7, -8), look: add(RH, -0.5, 1.6, -2), fov: 48, roll: 0.03 }),
      subjects: [["Kaasen", head(kp), 0.25], ["the roadhouse", add(RH, 0, 1.6, -3.2), 1]] }; },
  // ...so he kept going.: the team whips past the camera, snow kicking up
  kept: (s, f) => { const s0 = 344 + 7.0 * t(f - s.a), hd = leadHead("b", "trail", pT, s0);
    return { set: "trail", light: "storm", dof: 0.1, focus: add(hd, 0, 0, -5), snow: 1, wind: [8, -3], fog: [10, 120], teams: [T("b", pT, s0)], people: [mush("b", "kaasen", "trail", pT, s0, "stern", { extra: true })],
      cam: kick(mv(s, f, { pos: Tr(trailX(356) - 2.6, trailY(trailX(356) - 2.6, 356) + 0.7, 356), look: on("trail", pT, s0 - 4, 0, 0.6), fov: 56, roll: 0.07 }, { pos: Tr(trailX(356) - 2.8, trailY(trailX(356) - 2.8, 356) + 0.8, 357), look: on("trail", pT, s0 - 4, 0, 0.6), fov: 56, roll: -0.05 }), f, W(9, "going."), 0.8),
      subjects: [["the team", on("trail", pT, s0 - 4, 0, 0.5), 1]] }; },
  // At 5:30 in the morning...: Front Street in the dark, the lamps on, the team coming down the middle of it
  frontst: (s, f) => { const s0 = -40 + V_TROT * t(f - s.a), hd = leadHead("b", "nome", pN, s0);
    return { set: "nome", light: "dawn", dof: 0, focus: add(hd, 0, 0, 8), shadowR: 80, snow: 0.15, teams: [T("b", pN, s0, "trot")], people: [mush("b", "kaasen", "nome", pN, s0, "stern", { extra: true }), P("nome1", Nm(-STREET_W - 0.6, 0.38, 30), "shock", 1, { extra: true }), P("nome2", Nm(STREET_W + 0.6, 0.38, 22), "grin", -1, { extra: true })],
      cam: mv(s, f, { pos: Nm(-2.5, 5.5, 18), look: on("nome", pN, s0 - 6, 0, 0.6), fov: 50, roll: -0.05 }, { pos: Nm(-2.2, 4.4, 14), look: on("nome", pN, s0 - 6, 0, 0.6), fov: 50, roll: 0.04 }),
      subjects: [["the team", hd, 0.3]] }; },
  // ...Balto led the team down Front Street in Nome.: low ahead of Balto, people with lanterns on the walks behind him
  arrive: (s, f) => { const s0 = -60 + V_TROT * t(f - s.a), hd = leadHead("b", "nome", pN, s0);
    return { set: "nome", light: "dawn", dof: 0.4, focus: hd, snow: 0.15, teams: [T("b", pN, s0, "trot")], lantern: Nm(-STREET_W - 0.3, 1.5, 70),
      people: [P("nome1", Nm(-STREET_W - 0.6, 0.38, 76), "grin", 1, { extra: true }), P("nome3", Nm(STREET_W + 0.4, 0.38, 80), "laugh", -1, { extra: true, wave: fr(t(f) * 2) }), P("nome2", Nm(STREET_W + 0.6, 0.38, 86), "smile", -1, { extra: true })],
      cam: kick(mv(s, f, { pos: on("nome", pN, s0 + 3.4, 0.5, 0.5), look: add(hd, 0, 0.05, 0), fov: 48, roll: 0.05 }, { pos: on("nome", pN, s0 + 2.8, 0.4, 0.5), look: add(hd, 0, 0.05, 0), fov: 48, roll: -0.04 }), f, W(9, "nome."), 0.7),
      subjects: [["Balto", hd, 0.4]] }; },
  // The reporters only saw the dog at the finish line.: the team pulled up on Front Street, a photographer's flash on Balto
  reporters: (s, f) => { const s0 = 40, hd = leadHead("b", "nome", pN, s0), cp = add(hd, 1.1, -0.6, -1.8), rp = add(cp, 0.45, 0, -0.2);
    return { set: "nome", light: "dawn", dof: 0.4, focus: hd, teams: [T("b", pN, s0, "stand")], press: { p: cp, a: 0.1 },
      people: [P("reporter", rp, "grin", 1, { hw: [add(cp, 0.18, 1.45, -0.05)] }), P("reporter2", add(cp, 0.9, 0, 0.6), "smile", 1, { extra: true }), P("kaasen", on("nome", pN, s0 - SLED.b - 0.05, 0, 0.06), "relief", -1, { extra: true })],
      puffs: [...flash(add(cp, 0, 1.9, 0), f, s.a + 10), ...breath(add(hd, 0, -0.05, -0.35), f)],
      cam: kick(mv(s, f, { pos: add(hd, -0.5, 1.0, -7.5), look: add(hd, 0.8, 0.5, -1.0), fov: 50, roll: -0.05 }, { pos: add(hd, -0.4, 1.0, -7.0), look: add(hd, 0.8, 0.5, -1.0), fov: 50, roll: 0.04 }), f, s.a + 10, 1.0),
      subjects: [["Balto", hd, 0.2], ["the photographer", head(rp), 0.25]] }; },
  // Balto got the statue...: Central Park, December 1925: the crowd round the new bronze, Balto himself below it
  statue: (s, f) => { const bp = Pk(1.2, 0, 2.6);
    return { set: "park", light: "city", dof: 0.2, focus: add(STAT, 0, -0.4, -1), snow: 0.3, dogs: [statue(), { coat: "balto", p: bp, a: Math.PI + 0.3, gait: "sit", phase: 0, pant: true }],
      people: [P("ny1", Pk(-2.3, 0, 2.6), "grin", 1, { extra: true }), P("ny2", Pk(-3.1, 0, 3.6), "smile", 1, { extra: true }), P("nykid", Pk(2.5, 0, 1.8), "laugh", -1, { extra: true, wave: fr(t(f) * 2) }), P("kaasen", Pk(2.9, 0, 3.4), "smile_closed", -1, { extra: true })],
      cam: kick(mv(s, f, { pos: Pk(0.9, 1.6, -3.4), look: Pk(0.3, 1.75, 5.0), fov: 52, roll: 0.04 }, { pos: Pk(0.8, 1.7, -3.0), look: Pk(0.3, 1.85, 5.0), fov: 52, roll: -0.03 }), f, W(10, "statue"), 0.7),
      subjects: [["the statue", STAT_HEAD, 0.6], ["Balto", add(bp, 0, 0.55, -0.3), 0.25]] }; },
  // ...and a movie.: the newspaper office: the front page on the wall, the editor beaming at it
  movie: (s, f) => { const ep = Rm(0.75, 0, 2.9);
    return { set: "room", light: "news", room: "news", page: "paper", dof: 0.4, focus: BOARD, key: Rm(0.2, 2.4, 1.2),
      people: [P("editor", ep, "grin", -1)],
      cam: kick(mv(s, f, { pos: add(BOARD, 0.9, -0.2, -4.6), look: add(BOARD, 0.7, -0.35, 0), fov: 50, roll: -0.04 }, { pos: add(BOARD, 0.85, -0.2, -4.3), look: add(BOARD, 0.7, -0.35, 0), fov: 50, roll: 0.03 }), f, W(10, "movie."), 0.6),
      subjects: [["the front page", BOARD, 0.4], ["the editor", head(ep), 0.25]] }; },
  // Seppala called him "the newspaper dog.": Seppala in the roadhouse by the stove, the paper in his hand, not smiling
  newsdog: (s, f) => { const sp = Rm(STOVE[0] + 1.3, 0, STOVE[2] - 0.6), np = add(sp, -0.32, 1.15, -0.25);
    return { set: "room", light: "road", room: "road", dof: 0.6, focus: head(sp), key: Rm(STOVE[0], 1.2, STOVE[2] - 0.5), cards: [{ p: np, spin: 0.15, s: 0.7 }],
      people: [P("seppala", sp, "stern", 1, { headTilt: -0.05, hw: [add(np, -0.2, -0.05, 0), add(np, 0.2, -0.05, 0)] })],
      cam: kick(mv(s, f, { pos: add(sp, 0.6, 1.35, -2.2), look: head(sp, 1.3), fov: 46, roll: 0.05 }, { pos: add(sp, 0.5, 1.35, -1.9), look: head(sp, 1.3), fov: 46, roll: -0.04 }), f, W(10, "newspaper"), 0.7),
      subjects: [["Seppala", head(sp), 0.25]] }; },
  // But here's the twist.: a museum today: Togo himself, mounted in a glass case
  twist: (s, f) => { const tp = Rm(CASE[0], 0.71, CASE[2]);
    return { set: "room", light: "museum", room: "museum", page: "togo", dof: 0.3, focus: add(tp, 0, 0.5, 0), key: Rm(CASE[0], 2.4, CASE[2] - 0.4),
      dogs: [{ coat: "togo", p: tp, a: Math.PI * 0.82, gait: "stand", phase: 0, head: 0.2, pant: false }],
      people: [P("visitor", Rm(-1.6, 0, 0.6), "smile", -1, { extra: true }), P("kid", Rm(-0.9, 0, 0.2), "grin", -1, { extra: true })],
      cam: orbit(s, f, add(tp, 0, 0.45, 0), [-26, -6], [2.6, 2.3], [0.2, 0.35], 46),
      subjects: [["Togo", add(tp, 0, 0.55, -0.3), 0.3]] }; },
  // This year, Togo's own bones...: the shipping crate on the wall board: from Yale to Fairbanks
  crate: (s, f) => { const cp = Rm(1.5, 0, 2.2);
    return { set: "room", light: "museum", room: "museum", page: "crate", dof: 0.4, focus: BOARD, key: Rm(0.2, 2.4, 1.2),
      people: [P("curator", cp, "smile", -1, { extra: true })],
      cam: kick(snap(add(BOARD, -1.6, -0.1, -3.4), add(BOARD, -0.1, 0.2, 0), f, s.a, { fov: 50, roll: 0.04 }, 1.4, 6), f, W(11, "year,"), 0.6),
      subjects: [["the crate label", BOARD, 0.4]] }; },
  // ...finally came home to Alaska.: the museum label, a child pointing at it
  home: (s, f) => { const kp = Rm(-1.4, 0, 2.4), vp = Rm(1.2, 0, 2.2);
    return { set: "room", light: "museum", room: "museum", page: "bones", dof: 0.3, focus: BOARD, key: Rm(0.2, 2.4, 1.2),
      people: [P("kid", kp, "laugh", 1, { hw: [add(BOARD, -0.9, -0.5, -0.2)] }), P("visitor2", vp, "smile", -1, { extra: true })],
      cam: kick(mv(s, f, { pos: add(BOARD, -1.9, -0.3, -4.2), look: add(BOARD, -0.2, -0.45, 0), fov: 50, roll: -0.04 }, { pos: add(BOARD, -1.8, -0.3, -3.9), look: add(BOARD, -0.2, -0.45, 0), fov: 50, roll: 0.03 }), f, W(11, "home"), 0.6),
      subjects: [["the museum label", BOARD, 0.4]] }; },
  // So... which dog was the real hero?: the statue above, Togo below it, both in one frame
  q: (s, f) => ({ set: "park", light: "city", dof: 0.2, focus: add(STAT, -1.4, -1, -1.6), snow: 0.35, dogs: [statue(), togoSit(0.2)],
    cam: mv(s, f, { pos: Pk(-0.9, 1.0, -3.6), look: Pk(-1.8, 1.55, 5.0), fov: 54, roll: 0.04 }, { pos: Pk(-1.0, 1.05, -3.2), look: Pk(-1.8, 1.6, 5.0), fov: 54, roll: -0.03 }),
    subjects: [["the statue", STAT_HEAD, 0.6], ["Togo", add(TOGO_SIT, -0.2, 0.55, -0.25), 0.25]] }),
  // loop: back to the opening frame on the statue's head (the subscribe card plays here: the head held to the right)
  end: (s, f) => { const st = hookSt(0, f - TOTAL), c0 = st.cam, hold: Cam = { ...c0, pos: add(c0.pos, 0.55, 0.05, -0.6), look: add(c0.look, 0.42, 0.12, 0) };
    return { ...st, cam: f < s.b - 10 ? move({ ...hold, pos: add(hold.pos, 0.1, 0.03, -0.12) }, hold, f, s.a, s.a + 20, smooth, 0) : move(hold, c0, f, s.b - 10, s.b - 3, smooth, 0) }; },
};
/** frame 0: the bronze dog's head, three-quarter, close and low against the grey December sky; snow drifting past.
 *  fc drives the camera, fa everything that moves (so the loop shot can run on). */
function hookSt(fc: number, fa: number): St3 {
  void fa; const c0: Cam = { pos: add(STAT_HEAD, 0.95, -0.25, -1.55), look: add(STAT_HEAD, 0.02, -0.02, 0), fov: 44, roll: 0.05 };
  return { set: "park", light: "city", dof: 0.6, focus: STAT_HEAD, closeup: true, dogs: [statue()], snow: 0.3,
    cam: move(c0, { ...c0, pos: L3(c0.pos, c0.look, 0.05) }, fc, 0, 14, smooth, 0), subjects: [["the statue", STAT_HEAD, 0.6]] };
}
/** the house kit and the places, for the long-form */
export { clamp01, smooth, expo, L3, move, mv, orb, orbit, snap, kick, t as secs, P, add, head, hash, fr, uOf, on, mush, leadHead, T, SLED, SCALE, V_TROT, V_LOPE, U1, UR,
  breath, chimney, drift, flash, STAT, STAT_HEAD, TOGO_SIT, BOARD, RH, statue, togoSit, kidIn, hookSt, gT, gS, gN };

/** every shot is hand-held: a slow sway on top of its move (not the loop frames) */
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, loop = s.g === "hook" ? clamp01(f / 20) : s.g === "end" ? clamp01((TOTAL - 3 - f) / 20) : 1, sw = SHAKE.sway * 0.0032 * Math.min(d, 60) * loop;
  return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
/** a sideways blur on the cuts that whip */
const WHIP = new Set(["last", "togo", "nome", "sea", "relay", "seppala", "out", "cross", "later", "kaasen", "blizzard", "frontst", "reporters", "twist", "q"]);
export const whipAt = (s: ShotDef, f: number) => (WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0);

// ---------------- name tags and stamps (Shorts: nothing important above y = 19 %) ----------------
export type Item = { key: string; kind: "stamp" | "pill" | "call"; text: string; sub?: string; f0: number; f1: number; y: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const DARK = "#2f2a3a", RED = "#e0332e", GOLD = "#ffd166", BLUE = "#2a5a9a";
export const ITEMS = (): Item[] => ([
  { key: "cp", kind: "pill", text: "CENTRAL PARK, NEW YORK", sub: "Balto's statue", f0: W(0, "central"), f1: B("park"), y: 22, size: 60 },
  { key: "55", kind: "stamp", text: "LAST 55 MILES", f0: W(0, "55"), f1: B("last"), y: 26, rot: -4, bg: BLUE, fg: "#ffffff", size: 110 },
  { key: "261", kind: "stamp", text: "261 MILES", f0: W(1, "261"), f1: B("togo"), y: 26, rot: 4, bg: DARK, fg: GOLD, size: 140 },
  { key: "nothing", kind: "call", text: "NO STATUE?", f0: W(1, "nothing"), f1: B("nothing"), y: 24, fg: "#ffffff", size: 120 },
  { key: "nome", kind: "pill", text: "NOME, ALASKA", sub: "January 1925", f0: W(2, "1925"), f1: B("nome"), y: 22, size: 84 },
  { key: "dip", kind: "call", text: "DIPHTHERIA", f0: W(2, "diphtheria"), f1: B("nome"), y: 34, fg: "#ff6a5a", size: 120 },
  { key: "exp", kind: "stamp", text: "EXPIRED", f0: W(2, "expired"), f1: B("welch"), y: 26, rot: -5, bg: RED, fg: "#ffffff", size: 150 },
  { key: "ship", kind: "call", text: "NO SHIPS TILL SPRING", f0: W(3, "ship"), f1: B("sea"), y: 24, fg: "#ffffff", size: 90 },
  { key: "apart", kind: "stamp", text: "TAKEN APART", f0: W(3, "apart"), f1: B("planes"), y: 26, rot: 4, bg: DARK, fg: "#ffffff", size: 110 },
  { key: "20", kind: "stamp", text: "20 MUSHERS", f0: W(4, "20"), f1: W(4, "150"), y: 26, rot: -4, bg: DARK, fg: "#ffffff", size: 120 },
  { key: "150", kind: "stamp", text: "150 DOGS", f0: W(4, "150"), f1: B("relay"), y: 26, rot: 4, bg: DARK, fg: GOLD, size: 130 },
  { key: "relay", kind: "pill", text: "THE RELAY", sub: "railhead to Nome", f0: W(4, "relay,"), f1: B("map"), y: 13, size: 90 },
  { key: "50", kind: "stamp", text: "–50°F", f0: W(4, "50"), f1: B("cold"), y: 24, rot: -4, bg: BLUE, fg: "#ffffff", size: 160 },
  { key: "native", kind: "pill", text: "ALASKA NATIVE MUSHERS", sub: "mail carriers", f0: W(4, "alaska"), f1: B("native"), y: 22, size: 62 },
  { key: "sep", kind: "pill", text: "LEONHARD SEPPALA", sub: "champion musher", f0: W(5, "leonhard"), f1: B("seppala"), y: 22, size: 74 },
  { key: "togo", kind: "pill", text: "TOGO", sub: "his lead dog", f0: Wn(5, "togo", 1), f1: B("togoc"), y: 22, size: 120 },
  { key: "12", kind: "stamp", text: "AGE 12", f0: W(5, "12."), f1: B("age12"), y: 24, rot: -4, bg: DARK, fg: GOLD, size: 150 },
  { key: "170", kind: "stamp", text: "170 MILES OUT", f0: W(6, "170"), f1: W(6, "meet"), y: 26, rot: 4, bg: DARK, fg: "#ffffff", size: 110 },
  { key: "dark", kind: "call", text: "TURN BACK", f0: W(6, "turned"), f1: B("turn"), y: 24, fg: GOLD, size: 120 },
  { key: "ns", kind: "pill", text: "NORTON SOUND", sub: "frozen sea, in a gale", f0: W(6, "norton"), f1: B("gale"), y: 22, size: 84 },
  { key: "later", kind: "stamp", text: "HOURS LATER", f0: A(7) + 2, f1: B("later"), y: 26, rot: -4, bg: DARK, fg: "#ffffff", size: 120 },
  { key: "blew", kind: "call", text: "GONE", f0: W(7, "blew"), f1: B("blew"), y: 24, fg: "#ff6a5a", size: 170 },
  { key: "kaa", kind: "pill", text: "GUNNAR KAASEN", sub: "the last leg", f0: W(8, "gunnar"), f1: B("kaasen"), y: 22, size: 80 },
  { key: "spare", kind: "call", text: "THE SPARE", f0: W(8, "spare..."), f1: B("spare"), y: 24, fg: "#ffffff", size: 130 },
  { key: "balto", kind: "pill", text: "BALTO", sub: "lead dog, last leg", f0: W(8, "balto"), f1: B("balto"), y: 22, size: 120 },
  { key: "bliz", kind: "call", text: "BLIZZARD", f0: W(9, "blizzard"), f1: B("blizzard"), y: 24, fg: "#ffffff", size: 130 },
  { key: "zzz", kind: "call", text: "ASLEEP", f0: W(9, "asleep"), f1: B("asleep"), y: 24, fg: GOLD, size: 140 },
  { key: "530", kind: "stamp", text: "5:30 A.M.", f0: W(9, "5:30"), f1: B("frontst"), y: 26, rot: 4, bg: DARK, fg: "#ffffff", size: 140 },
  { key: "fs", kind: "pill", text: "FRONT STREET, NOME", sub: "February 2, 1925", f0: W(9, "front"), f1: B("arrive"), y: 22, size: 70 },
  { key: "fin", kind: "call", text: "THE FINISH LINE", f0: W(10, "finish"), f1: B("reporters"), y: 24, fg: GOLD, size: 100 },
  { key: "stat", kind: "stamp", text: "A STATUE", f0: W(10, "statue,"), f1: B("statue"), y: 26, rot: -4, bg: DARK, fg: GOLD, size: 130 },
  { key: "movie", kind: "stamp", text: "+ A MOVIE", f0: W(10, "movie."), f1: B("movie"), y: 26, rot: 4, bg: RED, fg: "#ffffff", size: 130 },
  { key: "nd", kind: "call", text: "“THE NEWSPAPER DOG”", f0: W(10, "newspaper"), f1: B("newsdog"), y: 24, fg: "#ffffff", size: 80 },
  { key: "2026", kind: "stamp", text: "2026", f0: W(11, "year,"), f1: B("crate"), y: 26, rot: -4, bg: DARK, fg: GOLD, size: 170 },
  { key: "home", kind: "call", text: "HOME TO ALASKA", f0: W(11, "home"), f1: B("home"), y: 24, fg: GOLD, size: 100 },
  { key: "q", kind: "call", text: "WHICH WAS THE HERO?", f0: W(12, "which"), f1: B("q"), y: 24, fg: GOLD, size: 90 },
] as Item[]).filter((i) => i.f1 > i.f0);
void orb; void DEPOT; void DESK; void ROOM; void WALK; void hash;
