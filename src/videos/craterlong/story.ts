// The Crater of Diamonds long-form (16:9): every shot's camera, cast and props, frame by frame (house moving camera: nothing
// is still). Cuts come from the narration (timeline.ts) and are snapped onto caption-group starts, so no caption runs across a
// cut. The shot plan is /mnt/project-files/longforms/craterlong/shotplan.md. Sets: the Short's farm and office
// (../crater/place.ts) and the long-form's own (clplace.ts); cameras mostly sit on the -z side looking toward +z (world +x
// is screen LEFT). Lines 34-38 (Janine Roberts' account of Justice Department files, credited to her on screen) are shown as files, offices and people
// reading, never as proven fact. Plain data only: the plan check bundles this file without three.js.
import type { Expr } from "../bridge/toon";
import type { Gait } from "../hayes/horse";
import { V3, FPS, Fm, Rm, groundY, FIELD, HOUSE, ROAD, HOTEL, STORE, TOWN, PLANT1, PLANT2, ENGINE, PSIGN, BOOTH, ROOM, TSIGN, BANK, plantFire, engineFire } from "../crater/place";
import { Cy, Pp, Bh, Fa, Bl, CITY, KERB, CUT, pipeR, HOLE, HALL, BALL, HEAP, SHED, CRUSH, GATE, STAND, RIGS, TPLANT, DRY, LANE, KIMB } from "./clplace";
import type { PropKind } from "./clsets";
import { SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { SHAKE } from "../shared/shake";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
const W = (seg: number, w: string) => wordAt(seg, w);
const norm = (s: string) => s.toLowerCase().replace(/[^\w]/g, "");
/** onset of the n-th (1-based) match of w in a segment */
const Wn = (seg: number, w: string, n = 1) => { const ws = words().filter((x) => x.seg === seg && norm(x.w) === norm(w)); const hit = ws[n - 1] ?? ws[ws.length - 1]; return hit ? Math.round(hit.s * FPS) : W(seg, w); };
void SEG_TIMES;
/** the shots in order: name, segment, the word it starts on, which match of that word */
const PLAN: [string, number, string, number?][] = [
  ["open", 0, "In"], ["dirt", 0, "diamonds"], ["fee", 0, "And"],
  ["before", 1, "But"], ["lost", 1, "every"],
  ["burned", 2, "Its"], ["accused", 2, "A"], ["ford0", 2, "Henry"], ["nosell", 2, "and"],
  ["lawyer0", 3, "And"], ["memo0", 3, "the", 2], ["sub1", 3, "If"],
  // 1 A pebble with a fiery eye
  ["rough", 4, "It"], ["farmer", 4, "when"], ["buy05", 4, "bought"], ["murf", 4, "near"],
  ["gold", 5, "He"], ["hot", 6, "in"], ["crawl", 6, "he"], ["pebble", 6, "on", 2],
  ["later", 7, "Later"], ["fiery", 7, "that"],
  ["mule", 8, "He"], ["lane", 8, "he", 2],
  ["advice", 9, "On"], ["jeweler", 9, "he"], ["newyork", 9, "and"], ["answer", 9, "The", 2],
  ["hailed", 10, "He"], ["safrica", 10, "South"],
  ["pipe", 11, "His"], ["ancient", 11, "about"], ["carried", 11, "That's"],
  ["calling", 12, "Mining"], ["sell", 12, "In"], ["reyburn", 12, "to", 2],
  ["seekers", 13, "Word"], ["boom", 13, "Murfreesboro"],
  // 2 Kimberley
  ["mauney", 14, "A"], ["layout", 14, "even"], ["kimb", 14, "He"],
  ["lotsale", 15, "At"], ["firstlot", 15, "Huddleston"], ["hotel", 15, "A"], ["bank", 15, "along"],
  ["walked", 16, "A"], ["bare", 16, "The", 2],
  // 3 The man from De Beers
  ["real", 17, "Because"], ["profit", 17, "but"],
  ["adc", 18, "Reyburn's"], ["hired", 18, "hired"], ["fuller", 18, "John"], ["debeers", 18, "who", 2],
  ["ranout", 19, "Under"], ["closed12", 19, "and"], ["locals", 19, "Some"], ["crippled", 19, "he"],
  ["nextdoor", 20, "Next"], ["millars", 20, "A"], ["volcano", 20, "worked"],
  // 4 One night in 1919
  ["night19", 21, "Then"], ["fires", 21, "fires"],
  ["machines", 22, "Buildings"], ["endmill", 22, "and", 2],
  ["blamed", 23, "The"], ["noproof", 23, "but"], ["arson", 23, "And"],
  ["startover", 24, "That"], ["zimmerman", 24, "with"],
  ["crusher", 25, "His"], ["fewfound", 25, "It"], ["hopeless", 25, "and"],
  // 5 Uncle Sam
  ["basham", 26, "In"], ["dug", 26, "dug"], ["unclesam", 26, "It"], ["biggest", 26, "and"],
  ["nosave", 27, "Even"],
  ["ford", 28, "A"], ["offer", 28, "reportedly"], ["factory", 28, "He"], ["turned", 28, "The", 2],
  ["stopped", 29, "And"],
  // 6 The war and the cartel
  ["war", 30, "Then"], ["lathe", 30, "Factories"],
  ["cartel", 31, "And"], ["london", 31, "run"],
  ["govt", 32, "So"], ["bureau", 32, "In"], ["tons", 32, "dug"], ["found32", 32, "They"],
  ["justice", 33, "But"], ["arkansas", 33, "about"],
  ["writer", 34, "In"], ["files", 34, "who"], ["vitt", 34, "an"], ["destroy", 34, "that"], ["hidden", 34, "had"],
  ["waste", 35, "Vitt"], ["rich", 35, "as"],
  ["daly", 36, "A"], ["memo", 36, "wrote"],
  ["secretly", 37, "He"], ["fifth", 37, "and"],
  ["shewrites", 38, "She"], ["neverone", 38, "but"], ["proven", 38, "And"],
  ["sub2", 39, "If"],
  // 7 Yours to keep
  ["afterwar", 40, "After"], ["tourists", 40, "They"],
  ["bought72", 41, "In"], ["price", 41, "for"], ["park", 41, "and"],
  ["rule", 42, "And"], ["yours", 42, "Whatever"],
  ["plow", 43, "The"], ["rain", 43, "and"], ["surface", 43, "diamonds"],
  ["v77", 44, "In"], ["canary", 44, "a", 2], ["ring", 44, "In", 2], ["ball", 44, "to"],
  ["strawn", 45, "In"], ["found90", 45, "found"], ["graded", 45, "most"],
  ["oskarson", 46, "And"], ["mud", 46, "picked"], ["carat852", 46, "It"],
  ["esperanza", 47, "She"], ["found37", 48, "Visitors"],
  // 8 What lies deeper
  ["wonder", 49, "And"], ["deeper", 49, "what"],
  ["rigs", 50, "In"], ["testplant", 50, "and"], ["cores", 50, "The", 3], ["holes", 50, "hundreds"],
  ["toofew", 51, "But"],
  ["banned", 52, "Soon"], ["twenty", 52, "for"], ["lawmakers", 52, "and"],
  // 9 The farmer
  ["stories", 53, "As"], ["records", 53, "Historians"], ["land", 53, "put"], ["car", 53, "moved"], ["depression", 53, "Then"], ["gaveup", 53, "and", 2],
  ["died", 54, "He"], ["buried", 54, "and"],
  ["badluck", 55, "Bad"], ["lost2", 55, "Either"], ["shovel", 55, "And"],
];
/** caption-group starts (the same grouping as Captions.tsx): every cut is snapped onto the nearest one */
export const GROUP_STARTS = (() => { const out: number[] = []; let cur: { w: string; s: number; seg: number }[] = [];
  const flush = () => { if (cur.length) out.push(Math.round(cur[0].s * FPS)); cur = []; };
  for (const w of words()) { const len = cur.reduce((n, x) => n + x.w.length + 1, 0) + w.w.length;
    if (cur.length && (cur.length >= 3 || len > 18 || cur[0].seg !== w.seg)) flush(); cur.push(w); if (/[.,?!:]$|\.\.\.$/.test(w.w)) flush(); }
  flush(); return out; })();
const snap = (f: number) => (f === 0 ? 0 : GROUP_STARTS.reduce((b, g) => (Math.abs(g - f) < Math.abs(b - f) ? g : b), GROUP_STARTS[0]) - 2);
const CUTS: [string, number][] = PLAN.map(([g, seg, w, n]) => [g, seg === 0 && w === "In" ? 0 : snap(Wn(seg, w, n ?? 1))]);
export const SHOTS: ShotDef[] = CUTS.map(([g, a], i) => ({ id: i + 1, g, a, b: i === CUTS.length - 1 ? TOTAL : CUTS[i + 1][1], k: "3d" as const }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type Person3 = { who: string; p: V3; expr: Expr; look?: number; headTilt?: number; facing?: -1 | 0 | 1; wave?: number; low?: boolean; extra?: boolean;
  march?: number; hw?: V3[]; s?: number; tilt?: number; mode?: "stand" | "sit" | "kneel" | "kneel2";
  lean?: number; eyes?: number; lift?: number; seated?: boolean; air?: boolean; noCast?: boolean; onBoard?: boolean; heading?: number;
  side?: { phase: number; mirror: boolean; stride?: number; carry?: V3; carry2?: V3; stand?: boolean; point?: V3; sit?: boolean; kneel?: boolean; crawl?: boolean };
  /** a rider (set by the world from st.horses) */
  ride?: { pose: number; mirror: boolean } };
export type CardKind = "ledger" | "report" | "ticket" | "bill" | "deed" | "deed06" | "cash" | "memo" | "folder" | "letter" | "check" | "offer" | "notebook" | "plan";
export type Card = { kind: CardKind; p: V3; spin: number; s: number; flat?: boolean };
export type HorseSt = { k: number; p: V3; yaw: number; gait: Gait; phase: number; head?: number; rider?: { who: string; expr: Expr; pose?: number } };
export type Prop = { k: PropKind; p: V3; yaw?: number; s?: number; tilt?: number };
export type Sign = { text: string; sub?: string; p: V3; w: number; yaw?: number; bg?: string; fg?: string };
export type St3 = {
  light: "day" | "today" | "night" | "office" | "board" | "rain" | "city" | "pipe" | "hole" | "factory" | "ball";
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number; key?: V3;
  people?: Person3[]; subjects?: [string, V3, number][];
  cards?: Card[];
  gems?: { p: V3; s: number; spark?: number; yellow?: boolean }[];
  gemShadow?: { p: V3; s: number };
  pools?: { p: V3; r: number; k?: number }[];
  shovels?: { a: V3; b: V3; roll?: number; load?: boolean }[];
  grips?: V3[];
  heaps?: { p: V3; r: number }[];
  holes?: { p: V3; r: number }[];
  glows?: { p: V3; s: number }[];
  wagon?: { p: V3; yaw: number; phase: number };
  sieve?: { p: V3; tilt?: number; tiltZ?: number }; bucket?: V3;
  fire?: { p: V3; s: number; toCam?: number }[]; smoke?: { p: V3; s: number; a: number }[]; fireLight?: [V3, number][]; glow?: number;
  plants?: ("whole" | "burnt" | "none")[]; closed?: boolean;
  table?: boolean; desk?: boolean; goods?: string[]; noEngine?: boolean; noSigns?: boolean; noHouse?: boolean;
  roomSign?: { text: string; sub?: string; p: V3; w: number; bg?: string; fg?: string };
  // ---- the long-form's ----
  /** the office's wall colour (each dressing its own) */
  wall?: string;
  /** the factory hall's dressing */
  hall?: "ford" | "war";
  props?: Prop[]; signs?: Sign[]; rain?: boolean; horses?: HorseSt[];
  /** leave today's park sign and booth out (the 1950s field, the drill tests) */
  noPark?: boolean;
  /** a hot day: a blazing sun disc at this far point, and the sky washed pale (0..1) */
  sun?: V3; haze?: number;
};

// ---------------- helpers (the house kit) ----------------
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const L3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const rad = (d: number) => (d * Math.PI) / 180;
const u01 = (s: ShotDef, f: number) => clamp01((f - s.a) / Math.max(1, s.b - s.a));
const t = (f: number) => f / FPS;
const P = (who: string, p: V3, expr: Expr, look = 0, extra: Partial<Person3> = {}): Person3 => ({ who, p, expr, look, ...extra });
const add = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z];
const head = (p: V3, y = 1.5): V3 => add(p, 0, y, 0);
/** a farm ground point */
const gF = (x: number, z: number): V3 => Fm(x, groundY(x, z), z);
/** a camera circling a point: azimuth a (degrees, 0 = on the -z side looking +z, positive = round toward +x), distance r,
 *  height h above the point, aimed at the point raised by ly; it moves from the first to the second of each pair over the shot */
const orbit = (s: ShotDef, f: number, c: V3, a: [number, number], r: [number, number], h: [number, number], fov = 34, ly = 0, roll: [number, number] = [0.012, -0.012]): Cam => {
  const k = smooth(u01(s, f)), A = rad(a[0] + (a[1] - a[0]) * k), R = r[0] + (r[1] - r[0]) * k, H = h[0] + (h[1] - h[0]) * k;
  return { pos: [c[0] + R * Math.sin(A), c[1] + H, c[2] - R * Math.cos(A)], look: add(c, 0, ly, 0), fov, roll: roll[0] + (roll[1] - roll[0]) * k }; };
/** a straight slide of the camera and its aim, both moved by d (x, y, z) over the shot */
const slide = (s: ShotDef, f: number, pos: V3, look: V3, d: V3, fov = 34, roll = 0.01): Cam => { const k = smooth(u01(s, f)) - 0.5; return { pos: add(pos, d[0] * k, d[1] * k, d[2] * k), look: add(look, d[0] * k, d[1] * k, d[2] * k), fov, roll: roll * (1 - 2 * Math.abs(k)) }; };
/** a far point in the sky at screen position (nx, ny) (-1..1, +y up) of camera c (16:9), d metres out */
const skyPt = (c: Cam, nx: number, ny: number, d = 1000): V3 => { const fx = c.look[0] - c.pos[0], fy = c.look[1] - c.pos[1], fz = c.look[2] - c.pos[2], fl = Math.hypot(fx, fy, fz) || 1;
  const F: V3 = [fx / fl, fy / fl, fz / fl], R = camRight(c), U: V3 = [R[1] * F[2] - R[2] * F[1], R[2] * F[0] - R[0] * F[2], R[0] * F[1] - R[1] * F[0]], ty = Math.tan((c.fov * Math.PI) / 360), tx = ty * 16 / 9;
  const D: V3 = [F[0] + R[0] * nx * tx + U[0] * ny * ty, F[1] + R[1] * nx * tx + U[1] * ny * ty, F[2] + R[2] * nx * tx + U[2] * ny * ty], dl = Math.hypot(...D);
  return [c.pos[0] + (D[0] / dl) * d, c.pos[1] + (D[1] / dl) * d, c.pos[2] + (D[2] / dl) * d]; };
const camRight = (c: Cam): V3 => { const fx = c.look[0] - c.pos[0], fz = c.look[2] - c.pos[2], l = Math.hypot(fx, fz) || 1; return [-fz / l, 0, fx / l]; };
const CARD_W: Record<CardKind, number> = { ledger: 0.3, report: 0.3, bill: 0.3, deed: 0.3, deed06: 0.3, ticket: 0.12, cash: 0.2, memo: 0.3, folder: 0.3, letter: 0.3, check: 0.36, offer: 0.3, notebook: 0.3, plan: 0.5 };
/** a paper held up in front of a standing figure at p, at height y, both hands on its side edges */
const held = (c: Cam, p: V3, kind: CardKind, y = 0.95, s = 1): { card: Card; hw: V3[]; grips: V3[] } => {
  const tx = c.pos[0] - p[0], tz = c.pos[2] - p[2], l = Math.hypot(tx, tz) || 1, cp = add(p, (tx / l) * 0.22, y, (tz / l) * 0.22), r = camRight(c), e = (CARD_W[kind] / 2 - 0.002) * s;
  const L = add(cp, -r[0] * e, -0.04, -r[2] * e), Rr = add(cp, r[0] * e, -0.04, r[2] * e);
  return { card: { kind, p: cp, spin: 0, s }, hw: [L, Rr], grips: [L, Rr] }; };
/** a thing changing hands between two people standing side by side, both hands on it */
const swap = (c: Cam, a: V3, b: V3, kind: CardKind, y: number, s = 1): { card: Card; a: V3; b: V3 } => {
  const m = L3(a, b, 0.5), tx = c.pos[0] - m[0], tz = c.pos[2] - m[2], l = Math.hypot(tx, tz) || 1, cp = add(m, (tx / l) * 0.22, y, (tz / l) * 0.22), r = camRight(c), e = (CARD_W[kind] * s) / 2;
  const sa = Math.sign((a[0] - m[0]) * r[0] + (a[2] - m[2]) * r[2]) || 1;
  return { card: { kind, p: cp, spin: 0, s }, a: add(cp, r[0] * e * sa, -0.01, r[2] * e * sa), b: add(cp, -r[0] * e * sa, -0.01, -r[2] * e * sa) }; };
/** a small thing (a stone) held out on the palm in front of a standing figure, toward the camera, at height y; the near hand under it */
const palm = (c: Cam, p: V3, y = 1.1, out = 0.3, sideK = 0.12): { at: V3; hw: V3[] } => { const tx = c.pos[0] - p[0], tz = c.pos[2] - p[2], l = Math.hypot(tx, tz) || 1, r = camRight(c);
  const h = add(p, (tx / l) * out + r[0] * sideK, y, (tz / l) * out + r[2] * sideK); return { at: add(h, 0, 0.03, 0), hw: [h] }; };
/** a digger in profile: the blade in a dug hole, levered back, lifted out with a load (the Short's digSide) */
const digSide = (p: V3, u: number, c: Cam, faceRight: boolean) => {
  const r = camRight(c), dx = faceRight ? r[0] : -r[0], dz = faceRight ? r[2] : -r[2], at = (k: number, y: number): V3 => add(p, dx * k, y, dz * k);
  const k1 = smooth(u / 0.35), k2 = smooth((u - 0.35) / 0.2), k3 = smooth((u - 0.55) / 0.45);
  const tipX = 0.84 + 0.04 * k2 + 0.06 * k3, tipY = -0.22 - 0.08 * k1 + 0.08 * k2 + 0.72 * k3, gX = 0.36 - 0.1 * k2 + 0.06 * k3, gY = 1.06 - 0.08 * k1 - 0.04 * k2 + 0.14 * k3;
  const tip = at(tipX, tipY), grip = at(gX, gY);
  return { sh: { a: grip, b: tip, load: k3 > 0.15 }, h1: L3(grip, tip, 0.33), h2: add(grip, 0, -0.01, 0), hole: { p: at(0.84, 0), r: 0.42 }, mirror: faceRight ? r[0] < 0 : !(r[0] < 0) }; };
/** a digger in profile, the whole figure posed for it */
const digger = (who: string, p: V3, u: number, c: Cam, faceRight: boolean, expr: Expr = "smile") => { const d = digSide(p, u, c, faceRight);
  return { q: P(who, p, expr, 0, { side: { phase: 0, mirror: d.mirror, stand: true, carry: d.h1, carry2: d.h2 } }), sh: d.sh, hole: d.hole }; };
/** someone walking in profile along x at v m/s on the farm */
const walkOn = (who: string, x0: number, z: number, v: number, tt: number, expr: Expr = "smile", extra: Partial<Person3> = {}): Person3 => {
  const x = x0 + v * tt, d = Math.abs(v) * tt; return { who, p: gF(x, z), expr, side: { phase: ((d / 1.6) % 1 + 1) % 1, mirror: v < 0, stride: Math.min(1.25, Math.abs(v) / 1.6) }, ...extra }; };
/** someone walking on flat ground (y = y0) along x */
const walkFlat = (who: string, x0: number, y0: number, z: number, v: number, tt: number, expr: Expr = "smile"): Person3 => {
  const d = Math.abs(v) * tt; return { who, p: [x0 + v * tt, y0, z], expr, side: { phase: ((d / 1.6) % 1 + 1) % 1, mirror: v < 0, stride: Math.min(1.25, Math.abs(v) / 1.6) } }; };
const flames = (pts: V3[], s: number, f: number, seed = 0): { p: V3; s: number }[] => pts.map((p, i) => ({ p, s: s * (0.75 + 0.35 * Math.abs(Math.sin(i * 2.7 + seed + f * 0.06))) }));
const smokeFrom = (pts: V3[], f: number, k = 1, n = 5): { p: V3; s: number; a: number }[] => { const out: { p: V3; s: number; a: number }[] = [];
  pts.forEach((b, i) => { for (let j = 0; j < n; j++) { const u = ((f * 0.012 * k + j / n + i * 0.37) % 1 + 1) % 1; out.push({ p: add(b, 1.5 * Math.sin(i + j) + 3 * u, 2 + 16 * u * k, 0.8 * Math.cos(i * 1.3 + j)), s: (3 + 9 * u) * k, a: 0.55 * (1 - u) * smooth(u * 6) }); } }); return out; };
/** the same angle twice is never cut together: this tags a spec's camera so the plan check can read it */
const PI = Math.PI;
void PI; void HOUSE; void ROOM;

// ---------------- the Short's shots, re-used (widened for 16:9) ----------------
import { SPECS as SHORT } from "../crater/story";
const vfov = (v: number) => (2 * Math.atan(0.74 * Math.tan((v * Math.PI) / 360)) * 180) / Math.PI;
const wide = (st: St3): St3 => ({ ...st, cam: { ...st.cam, fov: vfov(st.cam.fov) } });
const RS = (k: string, mod?: (st: St3, s: ShotDef, f: number) => St3) => (s: ShotDef, f: number): St3 => { const st = wide(SHORT[k](s, f) as St3); return mod ? mod(st, s, f) : st; };
const far = (st: St3, k: number): St3 => ({ ...st, cam: { ...st.cam, pos: L3(st.cam.look, st.cam.pos, k) } });
const shift = (st: St3, x: number, y: number, z: number): St3 => ({ ...st, cam: { ...st.cam, pos: add(st.cam.pos, x, y, z), look: add(st.cam.look, x, y, z) } });
/** the camera's aim turned d degrees about the vertical (positive: toward +x, which is screen left when looking +z) */
const turn = (st: St3, d: number): St3 => { const c = st.cam, a = rad(d), dx = c.look[0] - c.pos[0], dz = c.look[2] - c.pos[2];
  return { ...st, cam: { ...c, look: [c.pos[0] + dx * Math.cos(a) + dz * Math.sin(a), c.look[1], c.pos[2] - dx * Math.sin(a) + dz * Math.cos(a)] } }; };

// ---------------- where things stand (farm-local unless said) ----------------
/** the field's middle; today's dig spot (the family); the booth */
const FC = gF(0, 17), DIG = gF(4, 10);
/** the bare town site west of the field (before Kimberley was built, and after it was taken down) */
const SITE = { x: -150, z: -30 };
const site = (dx: number, dz: number) => gF(SITE.x + dx, SITE.z + dz);
/** plant 1's yard (in front of its door) */
const YARD = (dx: number, dz: number) => gF(PLANT1.x + dx, PLANT1.z - 8 + dz);
const YARD2 = (dx: number, dz: number) => gF(PLANT2.x + dx, PLANT2.z - 8 + dz);
/** Huddleston's farmhouse yard (in front of the house, the field behind the camera) */
const HY = (dx: number, dz: number) => gF(HOUSE.x + dx, HOUSE.z - 5 + dz);
/** the cemetery (a far corner of the farm set, three miles off in the story) */
const GRAVE = { x: -96, z: 70 };
const gv = (dx: number, dz: number) => gF(GRAVE.x + dx, GRAVE.z + dz);
/** the 1950s and today's diggers on the field (each a spot, a facing) */
const CROWD: [string, number, number, boolean][] = [["vis2", 9, 14, true], ["vis3", -6, 18, false], ["mom", 13, 22, false], ["t1", -12, 12, true], ["dad", -2, 26, true], ["strawn", 18, 9, false], ["v77", -17, 24, true], ["t2", 6, 30, false]];
const stakes = (n = 18): Prop[] => { const out: Prop[] = []; for (let i = 0; i < n; i++) out.push({ k: "stake", p: site(-12 + (i % 6) * 5, 2 + Math.floor(i / 6) * 6) }); return out; };
const fireAt = (k: 0 | 1, f: number, s = 3.2) => ({ fire: flames(plantFire(k), s, f, k * 3), smoke: smokeFrom(plantFire(k).filter((_, i) => i % 3 === 0), f, 1.1, 4) });
const engineFlames = (f: number) => flames(engineFire(), 2.4, f, 7);
/** a room dressing: the wall's colour, its sign and its furniture */
type Dress = "justice" | "archive" | "law" | "jeweler" | "bank" | "adc" | "dealers" | "hearing" | "county";
const RZ = ROOM.z1;
const DRESS: Record<Dress, Partial<St3>> = {
  justice: { light: "office", wall: "#c8c0a6", roomSign: { text: "DEPARTMENT OF JUSTICE", p: Rm(0, 2.55, RZ - 0.06), w: 2.9, bg: "#2a2e3a", fg: "#f2ead2" }, desk: false,
    props: [{ k: "cabinet", p: Rm(-1.7, 0, RZ - 0.4) }, { k: "cabinet", p: Rm(-1.15, 0, RZ - 0.4) }, { k: "cabinet", p: Rm(1.5, 0, RZ - 0.4) }] },
  archive: { light: "board", wall: "#a8b0b4", desk: false,
    props: [{ k: "table", p: Rm(0, 0, 1.2) }, { k: "abox", p: Rm(-0.9, 0.8, 1.2) }, { k: "abox", p: Rm(-0.4, 0.8, 1.3) }, { k: "abox", p: Rm(-0.9, 1.11, 1.2) }, ...[-3, -2.4, -1.8, 1.8, 2.4, 3].map((x) => ({ k: "cabinet" as const, p: Rm(x, 0, RZ - 0.4) }))] },
  law: { light: "office", wall: "#b8a888", roomSign: { text: "ATTORNEY AT LAW", p: Rm(0, 2.55, RZ - 0.06), w: 2.4 } },
  jeweler: { light: "office", wall: "#c2b89c", roomSign: { text: "JEWELER", p: Rm(0, 2.55, RZ - 0.06), w: 2.0, bg: "#3a2a4a", fg: "#f2e2b0" }, desk: false, props: [{ k: "counter", p: Rm(0, 0, 1.4) }] },
  bank: { light: "office", wall: "#a8b498", roomSign: { text: "BANK", p: Rm(0, 2.55, RZ - 0.06), w: 1.6, bg: "#2f4a3e", fg: "#f2e8c8" } },
  adc: { light: "office", wall: "#b4bca2", roomSign: { text: "ARKANSAS DIAMOND COMPANY", p: Rm(0, 2.55, RZ - 0.06), w: 3.0 } },
  dealers: { light: "board", wall: "#b8a890", desk: false, props: [{ k: "table", p: Rm(0, 0, 1.3) }, { k: "tray", p: Rm(0, 0.8, 1.2) }] },
  hearing: { light: "board", wall: "#c8c0b0", desk: false, props: [{ k: "table", p: Rm(-1.4, 0, 1.6) }, { k: "table", p: Rm(1.4, 0, 1.6) }] },
  county: { light: "office", wall: "#c8b890", roomSign: { text: "PIKE COUNTY", p: Rm(0, 2.55, RZ - 0.06), w: 2.2 }, desk: false,
    props: [{ k: "cabinet", p: Rm(-1.6, 0, RZ - 0.4) }, { k: "cabinet", p: Rm(-1.05, 0, RZ - 0.4) }, { k: "abox", p: Rm(1.5, 0, RZ - 0.5) }, { k: "abox", p: Rm(1.5, 0.31, RZ - 0.5) }] },
};
/** a room shot: the dressing, its people, the camera, more of anything */
const room = (d: Dress, cam: Cam, people: Person3[], x: Partial<St3> = {}): St3 => { const D = DRESS[d];
  return { ...D, light: D.light!, cam, people, dof: 0.08, focus: people[0] ? head(people[0].p) : cam.look, key: Rm(1.6, 2.6, 0.5), ...x, props: [...(D.props ?? []), ...(x.props ?? [])] } as St3; };
const RP = (x: number, z: number) => Rm(x, 0, z);
/** a room camera on a pair or one person at c: from the door side, drifting sideways */
/** a room camera for shots with a name pill: higher and tilted down, and the wall sign taken off (the pill names the place), so no sign peeks out
 *  from behind the pill (review: GEORGE VITT / THOMAS DALY / U.S. JUSTICE DEPARTMENT pills half-covered the DEPARTMENT OF JUSTICE sign) */
const pcam = (s: ShotDef, f: number, c: V3, a: [number, number]) => orbit(s, f, c, a, [4.5, 4.4], [2.2, 2.2], 36, 0.95);
const rcam = (s: ShotDef, f: number, c: V3, a: [number, number] = [-6, 6], d = 4.2, fov = 36, ly = 1.25) => orbit(s, f, c, a, [d, d * 0.97], [1.6, 1.6], fov, ly);
/** a day / today / night shot on the farm */
const farm = (light: St3["light"], cam: Cam, people: Person3[], x: Partial<St3> = {}): St3 => ({ light, cam, people, dof: 0.03, focus: people[0] ? head(people[0].p) : cam.look, ...x });
/** a medium camera on a standing group at ground point c */
const gcam = (s: ShotDef, f: number, c: V3, a: [number, number], d = 5.6, fov = 34, h = 1.6, ly = 1.15) => orbit(s, f, c, a, [d, d * 0.96], [h, h], fov, ly);
/** a ground-level close camera on something at point c (not a person) */
const low = (s: ShotDef, f: number, c: V3, a: [number, number], d: [number, number], h: [number, number], fov = 36) => orbit(s, f, c, a, d, h, fov, 0);
/** the family digging today, kid and father */
const family = (s: ShotDef, f: number, cam: Cam, at: V3) => { const u = u01(s, f), D = digger("dad", add(at, -1.4, 0, 1.2), (u * 1.6) % 1, cam, true, "smile"); return { people: [D.q], shovels: [D.sh], holes: [D.hole] }; };

/** the gem close-up, shared by fiery, unclesam, canary and carat852 (contact review 1, faults 2, 11, 19, 21: face-filling close-ups
 *  cut the head off at the top, the pill sat on the face or the hat, and the stone floated with no hand on it). Now waist-up from
 *  3.5 m: the whole head and hat in frame with the crown at about 31 % (the top pill ends near 24 %, so a clear gap), and the stone
 *  held up beside the shoulder at about 1.15 m (above the captions' 61 %) on the near hand, palm up, an ink grip dot under it;
 *  the big stone (`two`) in both hands in front of the chest, a hand and a grip dot on each side. A slow arc. */
const gemUp = (s: ShotDef, f: number, H0: V3, a: [number, number], size: number, two = false, sd: 1 | -1 = 1, ly = 1.4, hy = 1.17) => {
  const cam = orbit(s, f, H0, a, [3.5, 3.35], [1.3, 1.3], 30, ly), r = camRight(cam), tx = cam.pos[0] - H0[0], tz = cam.pos[2] - H0[2], l = Math.hypot(tx, tz) || 1, tw: V3 = [tx / l, 0, tz / l];
  const toCam = (q: V3, k: number) => add(q, tw[0] * k, 0, tw[2] * k);
  if (two) { const st = toCam(add(H0, 0, hy, 0), 0.3), e = size * 0.55, hL = add(st, -r[0] * e, -0.01, -r[2] * e), hR = add(st, r[0] * e, -0.01, r[2] * e);
    return { cam, hw: [hL, hR], grips: [toCam(hL, 0.02), toCam(hR, 0.02)], at: st }; }
  const h = toCam(add(H0, r[0] * 0.34 * sd, 1.1, r[2] * 0.34 * sd), 0.18);
  return { cam, hw: [h], grips: [toCam(h, 0.02)], at: toCam(add(h, 0, 0.62 * size + 0.01, 0), 0.01) }; };

/** tiny miners standing on the Big Hole's terrace ledges (each at ledge k's outer edge, at angle a round the pit), for scale */
const LEDGERS: Person3[] = ([[5, 0.95, "bm2"], [4, -1.25, "bm3"], [3, 1.2, "fs3"], [3, -1.4, "fs6"]] as [number, number, string][]).map(([k, a, who]) => {
  const r = HOLE.r * (0.35 + 0.65 * k / HOLE.steps) - 1.6, y = HOLE.water + -HOLE.water * (k / HOLE.steps);
  return P(who, Bh(r * Math.sin(a), y + 0.06, r * Math.cos(a)), "neutral", 0, { extra: true, s: 1 }); });
const SS: Record<string, (s: ShotDef, f: number) => St3> = {
  // 0 ---- the cold open ----
  // In a field in Arkansas,: a girl in the dug field holding up a sparkling diamond on her palm, her father digging behind her
  // (framing check: "the girl" was measured at 1.1 m, in the air over her hair; a kid's face is at about 0.78 m, here and below)
  open: (s, f) => { const K = DIG, cam = orbit(s, f, K, [-10, 4], [2.9, 2.5], [1.0, 0.95], 36, 0.8), pm = palm(cam, K, 0.88, 0.26, 0.1), F2 = family(s, f, cam, K);
    return farm("today", cam, [P("kid", K, "beam", 0.2, { hw: pm.hw }), ...F2.people], { focus: add(K, 0, 0.9, 0), dof: 0.12, gems: [{ p: pm.at, s: 0.03, spark: 1.6 }], shovels: F2.shovels, holes: F2.holes,
      subjects: [["the girl", head(K, 0.78), 0.2], ["the diamond", pm.at, 0.03]] }); },
  // there are diamonds in the dirt.: low over the soil, a diamond lying in it, its shadow beside it; diggers soft behind
  dirt: (s, f) => { const G = add(gF(2, 8), 0, 0.012, 0), u = u01(s, f), D = digger("vis2", gF(3.5, 24), (u * 1.4) % 1, { pos: [0, 0, 0], look: [0, 0, 1], fov: 30, roll: 0 }, false, "smile");
    return farm("today", low(s, f, G, [-8, 6], [1.5, 1.1], [0.32, 0.24], 40), [D.q, P("mom", gF(-2.5, 22), "smile", 0.3, { mode: "kneel" })], { closeup: true, dof: 0.12, focus: G,
      gems: [{ p: G, s: 0.03, spark: 1.4 }], gemShadow: { p: gF(2, 8), s: 0.03 }, shovels: [D.sh], holes: [D.hole], subjects: [["the diamond", G, 0.03]] }); },
  // And anyone who pays a small fee can dig them up and keep them.: at the park's fee booth: a father pays the ranger, his girl
  // beside him with a shovel; beyond, people digging the field
  fee: (s, f) => { const R0 = gF(BOOTH.x - 0.4, BOOTH.z - 1.3), D0 = gF(BOOTH.x + 0.75, BOOTH.z - 1.4), K0 = gF(BOOTH.x + 1.65, BOOTH.z - 1.6);
    const cam = gcam(s, f, gF(BOOTH.x + 0.5, BOOTH.z - 1.4), [-14, 4], 5.4, 36), H = swap(cam, R0, D0, "cash", 1.0);
    return farm("today", cam, [P("ranger", R0, "smile", 0.4, { hw: [H.a] }), P("dad", D0, "smile", -0.4, { hw: [H.b] }), P("kid", K0, "beam", -0.3)], { cards: [H.card], grips: [H.a, H.b],
      subjects: [["the ranger", head(R0), 0.25], ["the father", head(D0), 0.25], ["the money", H.card.p, 0.05]] }); },
  // But for more than 60 years before that,: the field and its plant in the 1910s, from high over the road, craning down
  before: (s, f) => { const u = smooth(u01(s, f)), W1 = walkOn("worker", PLANT1.x - 22, PLANT1.z - 12, 1.1, t(f - s.a), "neutral");
    return farm("day", { pos: Fm(PLANT1.x - 46 + 4 * u, 16 - 7 * u, PLANT1.z - 52), look: Fm(PLANT1.x - 6, 3.5, PLANT1.z), fov: 38, roll: 0.01 }, [W1], { shadowR: 120, focus: Fm(PLANT1.x, 4, PLANT1.z), subjects: [["plant 1", Fm(PLANT1.x, 5, PLANT1.z), 4]] }); },
  // every company that tried to mine this field lost money.: the Short's manager and partner holding up the ledger, LOSS on it
  lost: RS("company"),
  // Its plants burned in the night.: both plants burning in the dark, from high across the yard
  burned: (s, f) => { const u = smooth(u01(s, f)), F1 = fireAt(0, f), F2 = fireAt(1, f, 2.8);
    return farm("night", { pos: Fm(PLANT1.x - 34 + 6 * u, 24 - 3 * u, PLANT1.z - 48), look: Fm(PLANT1.x + 2, 5, PLANT1.z + 24), fov: 40, roll: 0.01 }, [], { noEngine: true, glow: 1, shadowR: 140,
      fire: [...F1.fire, ...F2.fire], smoke: [...F1.smoke, ...F2.smoke], fireLight: [[Fm(PLANT1.x, 6, PLANT1.z - 2), 40], [Fm(PLANT2.x, 6, PLANT2.z - 2), 30]],
      pools: [{ p: YARD(0, -2), r: 16, k: 0.6 }], subjects: [["plant 1", Fm(PLANT1.x, 5, PLANT1.z), 4], ["plant 2", Fm(PLANT2.x, 5, PLANT2.z), 4]] }); },
  // A manager was accused of wrecking his own mine.: the manager in front of his shut plant, nervous; two locals face him,
  // one pointing at him
  accused: (s, f) => {
    // (contact review 4, fault 1: the planks across the boarded door ran into and out of heads on the first, middle and last
    // frames, and the pointer's head covered half the CLOSED sign): the door's planks span x -1.7..+1.7 m on the wall 9 m
    // behind the men; over this camera's whole move they cover screen positions that, at the men's depth, run from about
    // YARD x -0.6 to +1.3 m. So the manager stands at +2.0 (left of the door on screen), the pointer at -1.95 and the other
    // local at -3.0 (both right of it), each head 0.35 m+ clear of the planks' screen band; the camera move is smaller
    // ([-4, 4] degrees) so the band stays narrow; the pointer points across, under the sign
    const M0 = YARD(2.0, -1), L1 = YARD(-1.95, -1.5), L2 = YARD(-3.0, -1.2), cam = gcam(s, f, YARD(-0.4, -1.25), [-4, 4], 6.8, 34);
    return farm("day", cam, [P("fuller", M0, "nervous", -0.4), P("fs3", L1, "angry", 0, { side: { phase: 0, mirror: false, stand: true, point: add(M0, 0, 1.3, 0) } }), P("mauney", L2, "nervous", 0.5)],
      { closed: true, subjects: [["the manager", head(M0), 0.25], ["local 1", head(L1), 0.25]] }); },
  // Henry Ford wanted the diamonds,: a lean man in a grey suit beside his black car on the road by the field, looking at it
  ford0: (s, f) => { const CP = gF(-22, ROAD.z), FD = gF(-24.9, ROAD.z - 1.4), cam = orbit(s, f, gF(-23.2, ROAD.z + 1.1), [-34, -22], [7.6, 7.2], [1.2, 1.3], 34, 1.0);
    return farm("day", cam, [P("ford", FD, "resolve", -0.3)], { props: [{ k: "carford", p: CP, yaw: 0 }], subjects: [["Ford", head(FD), 0.25]] }); },
  // and reportedly the owners wouldn't sell.: the plant's two owners in front of it shake their heads at the offer Ford's man holds out
  nosell: (s, f) => { const O1 = YARD(1.2, -1.0), O2 = YARD(2.3, -0.8), FM = YARD(-0.6, -1.4), cam = gcam(s, f, YARD(0.9, -1.1), [10, -4], 5.8, 34), H = held(cam, FM, "offer", 1.0);
    return farm("day", cam, [P("own1", O1, "firm", -0.5, { headTilt: 0.06 * Math.sin(f * 0.25) }), P("own2", O2, "firm", -0.6), P("fordman", FM, "talk", 0.4, { hw: H.hw })], { cards: [H.card], grips: H.grips,
      subjects: [["owner 1", head(O1), 0.25], ["owner 2", head(O2), 0.25], ["Ford's man", head(FM), 0.25]] }); },
  // And a lawyer at the U.S. Justice Department wrote that the: a lawyer in a 1940s Justice Department office, a memo in his hands
  lawyer0: (s, f) => { const D0 = RP(0.3, 0.7), cam = orbit(s, f, D0, [-10, 2], [4.5, 4.4], [2.2, 2.2], 36, 1.17), H = held(cam, D0, "memo", 1.05);
    return room("justice", cam, [P("daly", D0, "resolve", -0.2, { hw: H.hw })], { roomSign: undefined, cards: [H.card], grips: H.grips, subjects: [["the lawyer", head(D0), 0.25], ["the memo", H.card.p, 0.05]] }); },
  // evidence pointed to a secret deal to sabotage it.: close: he and an investigator over the open ARKANSAS file
  memo0: (s, f) => { const D0 = RP(-0.45, 0.8), I0 = RP(0.55, 0.8), cam = rcam(s, f, RP(0.05, 0.8), [8, -4], 3.9, 34, 1.2), H = swap(cam, D0, I0, "folder", 1.1);
    return room("justice", cam, [P("daly", D0, "nervous", 0.4, { hw: [H.a] }), P("inv", I0, "nervous", -0.4, { hw: [H.b] })], { cards: [H.card], grips: [H.a, H.b],
      subjects: [["the lawyer", head(D0), 0.25], ["the investigator", head(I0), 0.25], ["the file", H.card.p, 0.05]] }); },
  // If you like weird history, subscribe.: today's field, low and wide: the family digging on the left third, the right of
  // the frame open soil and sky (the subscribe card stands there)
  sub1: (s, f) => { const K = gF(4.5, 12), cam: Cam = { pos: Fm(1.2 - 0.6 * u01(s, f), 1.1, 3.2), look: Fm(1.2 - 0.6 * u01(s, f), 0.9, 20), fov: 40, roll: 0.005 }, D = digger("dad", add(K, 1.2, 0, 1.0), (u01(s, f) * 1.4) % 1, cam, false);
    return farm("today", cam, [P("kid", K, "beam", 0.3), D.q], { shovels: [D.sh], holes: [D.hole], subjects: [["the girl", head(K, 0.78), 0.2]] }); },

  // 1 ---- a pebble with a fiery eye ----
  // It starts in 1905,: the Short's walk across his land
  rough: RS("walk", (st) => turn(st, 5)),
  // when a farmer named John Wesley Huddleston bought: Huddleston at his rail fence, the farmhouse behind him
  farmer: (s, f) => { const H0 = HY(-2, -2), cam = gcam(s, f, H0, [8, -6], 4.6, 34, 1.6, 1.25);
    return farm("day", cam, [P("hud", H0, "smile", 0.1)], { subjects: [["Huddleston", head(H0), 0.25]] }); },
  // 243 acres of rough land near: he buys it: the seller hands him the deed, he hands over the money, on the rough land
  buy05: (s, f) => { const H0 = gF(-8, 2), S0 = gF(-9.1, 2.1), cam = gcam(s, f, gF(-8.5, 2), [-17, -5], 5.2, 34), D1 = swap(cam, S0, H0, "deed06", 1.06), C1 = swap(cam, H0, S0, "cash", 0.9, 1.3);
    return farm("day", cam, [P("hud", H0, "smile", 0.3, { hw: [D1.b, C1.a] }), P("man", S0, "smile", -0.3, { hw: [D1.a, C1.b] })], { cards: [D1.card, C1.card], grips: [D1.a, D1.b, C1.a, C1.b],
      subjects: [["Huddleston", head(H0), 0.25], ["the deed", D1.card.p, 0.05]] }); },
  // Murfreesboro, in Pike County, for $2,000.: the road by his land and its sign pointing to MURFREESBORO, Huddleston walking past
  murf: (s, f) => { const q = walkOn("hud", -2.0, ROAD.z + 1.0, -0.55, t(f - s.a), "smile"), SG = gF(-6, ROAD.z + 3.2);
    return farm("day", { pos: add(SG, 1.6, 1.6, -9.5), look: add(SG, 0.4, 1.4, 0), fov: 34, roll: 0.008 }, [q], {
      props: [{ k: "post", p: add(SG, -1.1, 0, 0) }, { k: "post", p: add(SG, 1.1, 0, 0) }], signs: [{ text: "MURFREESBORO", p: add(SG, 0, 2.25, -0.08), w: 2.6 }],
      subjects: [["the sign", add(SG, 0, 2.25, 0), 0.3], ["Huddleston", head(q.p), 0.25]] }); },
  // He was hoping to find gold. By his own account,: kneeling in the field with a gold pan, sifting soil in it
  gold: (s, f) => { const K = gF(-4, 9), cam = gcam(s, f, K, [28, 18], 4.0, 34, 1.15, 0.75), w = 0.03 * Math.sin(f * 0.4), pn = add(K, 0.42 + w, 0.62, -0.04);
    return farm("day", cam, [P("hud", K, "smile", 0, { side: { phase: 0, mirror: false, stand: true, kneel: true, carry: add(pn, 0.18, 0.03, 0), carry2: add(pn, -0.16, 0.03, 0) } })],
      { props: [{ k: "pan", p: pn, tilt: 0.15 * Math.sin(f * 0.4) }], subjects: [["Huddleston", add(K, 0, 0.95, 0), 0.25]] }); },
  // in August 1906, on a hot day,: (contact review 4, fault 2: he was a 6 % figure at the far left of an ordinary blue-sky field,
  // nothing hot) Huddleston stands big in the middle of his field, about 38 % of the frame, squinting, his hand up at his brow
  // against the glare; a blazing white sun in a pale, washed-out sky at the top right (clear of the AUGUST 1906 stamp, which
  // sits over a gap above his crown); the farmhouse behind; a slow push in
  hot: (s, f) => { const H0 = gF(1, 4), oc = (ff: number) => orbit(s, ff, H0, [-7, -4], [8.0, 7.4], [1.0, 1.0], 34, 1.13), cam = oc(f);
    const r = camRight(cam), wipe = 0.025 * Math.sin(f * 0.3);
    // in profile facing screen right (toward the sun), his near hand flat at his brow under the hat brim, wiping across it
    const hb = add(H0, r[0] * (0.4 + wipe), 1.44, r[2] * (0.4 + wipe)), hf = add(H0, r[0] * 0.1, 0.82, r[2] * 0.1);
    return farm("day", cam, [P("hud", H0, "weary", 0, { side: { phase: 0, mirror: true, stand: true, carry: hb, carry2: hf } })], { sun: skyPt(oc((s.a + s.b) / 2), 0.78, 0.7), haze: 1, shadowR: 60,
      subjects: [["Huddleston", head(H0), 0.25]] }); },
  // he was crawling across his land: on his hands and knees in profile (contact review 1, fault 19: he knelt upright on one knee
  // with two stick arms to the ground, like canes): the side-on crawl pose, torso level, both knees down, both hands flat under the
  // shoulders and stepping in turn; a low camera beside him, tracking
  crawl: (s, f) => { const tt = t(f - s.a), x = -2 - 0.32 * tt, K = gF(x, 6);
    return farm("day", { pos: add(K, 0.25, 0.95, -2.9), look: add(K, -0.25, 0.3, 0), fov: 34, roll: 0.01 }, [P("hud", K, "smile", 0, { side: { phase: (tt * 0.8) % 1, mirror: true, crawl: true } })],
      { closeup: true, noHouse: true, subjects: [["Huddleston", add(K, -0.3, 0.6, 0), 0.25]] }); },
  // on his hands and knees when he picked up a pebble.: close: still on hands and knees, his near hand closes on a small stone in
  // the soil ahead of him and lifts it up under his chin (contact review 1, fault 20: the pebble was never picked up): in his hand
  // and up by a third of the shot, the far hand still flat on the ground
  // (framing check: the pebble sat 1.5 cm deep in the dirt, sunk out of sight behind a bump): set on the ground under it
  pebble: (s, f) => { const K = gF(-4.2, 6.1), u = u01(s, f), k = smooth((u - 0.06) / 0.24), G = add(gF(-4.56, 6.04), 0, 0.035, 0), hp = L3(G, add(K, -0.48, 0.28, -0.06), k);
    return farm("day", orbit(s, f, add(K, -0.2, 0, 0), [-6, 4], [2.5, 2.4], [0.8, 0.8], 34, 0.32), [P("hud", K, k > 0.5 ? "beam" : "smile", 0, { side: { phase: 0.25, mirror: true, crawl: true, carry: hp } })],
      { closeup: true, noHouse: true, dof: 0.12, focus: hp, gems: [{ p: add(hp, 0, 0.03, -0.04), s: 0.035, spark: 0.7 + 0.9 * k }], subjects: [["Huddleston", add(K, -0.3, 0.6, 0), 0.25], ["the pebble", hp, 0.03]] }); },
  // Later he said it had "a fiery eye that: standing in his field holding the stone up to the sun, looking at it
  later: (s, f) => { const H0 = gF(-3, 10), cam = gcam(s, f, H0, [-14, -4], 4.4, 34, 1.6, 1.25), pm = palm(cam, H0, 1.42, 0.3, 0.2);
    return farm("day", cam, [P("hud", H0, "smile", 0.4, { hw: pm.hw, headTilt: 0.12 })], { gems: [{ p: pm.at, s: 0.028, spark: 1.4 }], subjects: [["Huddleston", head(H0), 0.25], ["the stone", pm.at, 0.03]] }); },
  // blazed up at me every way I turned it.": waist-up (gemUp): the stone flashing in his hand beside his shoulder; a slow arc
  fiery: (s, f) => { const H0 = gF(-3, 10), G = gemUp(s, f, H0, [-34, -4], 0.055);
    return farm("day", G.cam, [P("hud", H0, "smile", 0.25, { hw: G.hw })], { closeup: true, dof: 0.2, focus: G.at, grips: G.grips,
      gems: [{ p: G.at, s: 0.055, spark: 1.2 + 0.6 * Math.abs(Math.sin(f * 0.15)) }], subjects: [["Huddleston", head(H0), 0.25], ["the stone", G.at, 0.055]] }); },
  // He rode his mule toward town to show someone. On the way,: on his mule on the dirt road, tracking alongside (contact review 4,
  // fault 3: steed 0 read as a horse): steed 4, the mule build (long upright ears, a short upright mane, a thin tufted tail,
  // a heavier head with a pale muzzle)
  mule: (s, f) => { const tt = t(f - s.a), x = -30 - 1.4 * tt, p = gF(x, ROAD.z);
    return farm("day", { pos: Fm(x + 1.2, 1.9, ROAD.z - 9.5), look: Fm(x - 0.6, 1.4, ROAD.z), fov: 34, roll: 0.01 }, [], { horses: [{ k: 4, p, yaw: PI, gait: "walk", phase: (Math.abs(x) / 1.7) % 1, rider: { who: "hud", expr: "smile" } }],
      focus: add(p, 0, 1.8, 0), subjects: [["Huddleston", add(p, 0, 2.2, 0), 0.3]] }); },
  // he spotted a second stone, lying in the lane.: low on the wheel rut: the second stone glinting in it; beyond, he has got
  // down from the mule and points at it
  lane: (s, f) => { const G = add(gF(LANE.x, LANE.z), 0, 0.012, 0), H0 = gF(LANE.x - 2.0, LANE.z + 1.5), Mp = gF(LANE.x - 4.4, LANE.z + 2.3);
    return farm("day", low(s, f, add(G, -1.9, 0.5, 0.9), [10, 6], [6.6, 6.2], [1.5, 1.4], 40), [P("hud", H0, "smile", 0, { side: { phase: 0, mirror: false, stand: true, point: add(G, 0, 0.2, 0) } })], {
      horses: [{ k: 4, p: Mp, yaw: PI * 0.92, gait: "stand", phase: 0, head: -0.4 }], gems: [{ p: G, s: 0.05, spark: 2.2 }], gemShadow: { p: gF(LANE.x, LANE.z), s: 0.05 },
      subjects: [["the stone", G, 0.05], ["Huddleston", head(H0), 0.25]] }); },
  // On a local lawyer's advice,: the lawyer's office: the lawyer, one hand raised, telling Huddleston what to do
  advice: (s, f) => { const L0 = RP(0.55, 0.7), H0 = RP(-0.55, 0.7), cam = rcam(s, f, RP(0, 0.7), [-8, 4], 4.4);
    return room("law", cam, [P("lawyer", L0, "talk", -0.4, { hw: [add(L0, -0.35, 1.25, -0.2)] }), P("hud", H0, "smile", 0.4)], { subjects: [["the lawyer", head(L0), 0.25], ["Huddleston", head(H0), 0.25]] }); },
  // he sent the stones to a jeweler in Little Rock,: the jeweller behind his glass counter, one of the stones on his palm
  jeweler: (s, f) => { const J0 = RP(0, 0.8), cam = orbit(s, f, RP(0, 0.8), [6, -6], [3.6, 3.5], [2.0, 2.0], 34, 1.25), pm = palm(cam, J0, 1.28, 0.45, 0.1);
    return room("jeweler", cam, [P("exp1", J0, "smile", 0.1, { hw: pm.hw })], { roomSign: undefined, gems: [{ p: pm.at, s: 0.026, spark: 1.2 }], subjects: [["the jeweller", head(J0), 0.25], ["the stone", pm.at, 0.03]] }); },
  // and from there they went to New York.: a New York street of brownstones: a man hurrying along the sidewalk with a small parcel
  newyork: (s, f) => { const q = walkFlat("exp2", Cy(CITY.ny + 6, 0, 0)[0], 0.15, -1.3, -1.3, t(f - s.a), "resolve"), p0 = q.p, u = u01(s, f);
    return { light: "city", dof: 0.02, focus: head(p0), people: [q, P("man", Cy(CITY.ny - 8, 0.15, -1.0), "neutral", 0, { extra: true })], cam: { pos: Cy(CITY.ny + 4 - 2 * u, 2.4, -16), look: Cy(CITY.ny + 1 - 2 * u, 4, 0), fov: 40, roll: 0.01 },
      subjects: [["the man", head(p0), 0.25]] }; },
  // The answer came back. They were real diamonds.: Huddleston and his wife in their yard reading the letter, relieved
  answer: (s, f) => { const H0 = HY(-1, -1), W0 = HY(0.1, -0.9), cam = gcam(s, f, HY(-0.45, -1), [-6, 6], 4.8, 34), H = swap(cam, H0, W0, "letter", 1.08);
    return farm("day", cam, [P("hud", H0, "relief", 0.4, { hw: [H.a] }), P("wife", W0, "beam", -0.4, { hw: [H.b] })], { cards: [H.card], grips: [H.a, H.b], subjects: [["Huddleston", head(H0), 0.25], ["his wife", head(W0), 0.25]] }); },
  // He was hailed as the first person outside: his neighbours crowd round him in his yard, cheering, one shaking a hat
  hailed: (s, f) => { const H0 = HY(0, -1.5), cam = gcam(s, f, HY(0, -1.4), [12, -4], 6.4, 36);
    return farm("day", cam, [P("hud", H0, "beam", 0), P("fs3", HY(1.15, -1.1), "laugh", -0.4, { wave: 1 }), P("mauney", HY(-1.2, -1.2), "beam", 0.4), P("fs6", HY(2.2, -0.4), "smile", -0.3), P("fs1", HY(-2.2, -0.5), "laugh", 0.3, { wave: 1 })],
      { subjects: [["Huddleston", head(H0), 0.25]] }); },
  // South Africa to find diamonds at their volcanic source.: the Big Hole at Kimberley, South Africa: miners at its near rim
  // (contact review 2, fault 9: two specks under the captions, then an empty cut-away; two shots with nobody): two miners large
  // on a waste heap at the near rim with shovels, the camera close behind them and 7 m up (4 m above their heads), so the stepped pit reads below
  safrica: (s, f) => { const u = smooth(u01(s, f)), HP = Bh(-6, 0, -HOLE.r - 7.5), hy = (dx: number) => 3.6 * Math.sqrt(1 - (dx / 8) ** 2) - 0.04;
    const M1 = add(HP, -0.75, hy(0.75), -0.3), M2 = add(HP, 0.8, hy(0.8), 0), cam = { pos: Bh(-7.4 + 2.0 * u, 7.4, -HOLE.r - 12.3), look: Bh(-5 + 1.5 * u, -55, -7.3), fov: 66, roll: 0.008 };
    const g1 = add(M1, -0.32, 0.95, -0.22), g2 = add(M2, 0.34, 0.92, -0.22);
    return { light: "hole", dof: 0, focus: head(M1), shadowR: 200,
      heaps: [{ p: HP, r: 8 }, { p: add(HP, -6.8, 0, 1.0), r: 4.4 }, { p: add(HP, 6.4, 0, 0.8), r: 4.0 }],
      people: [P("worker", M1, "resolve", 0.3, { onBoard: true, hw: [g1] }), P("worker2", M2, "smile", -0.3, { onBoard: true, hw: [g2] }), ...LEDGERS],
      shovels: [{ a: add(g1, 0, 0.1, 0), b: add(M1, -0.55, 0.02 - hy(0.75) + hy(1.3), -0.3) }, { a: add(g2, 0, 0.1, 0), b: add(M2, 0.6, 0.02 - hy(0.8) + hy(1.4), -0.3) }],
      grips: [g1, g2], cam, subjects: [["the miners", head(M1), 0.25], ["the hole", Bh(0, -30, 0), 10]] }; },
  // His farm sat on top of an old volcanic pipe,: the farm's ground cut open: the field on top, the pipe going down
  pipe: (s, f) => { const u = smooth(u01(s, f));
    return { light: "pipe", dof: 0, focus: Pp(0, -50, 0), shadowR: 260, people: [P("hud", Pp(4, 0, 6), "smile", 0, { extra: true })],
      cam: { pos: Pp(-20 + 30 * u, 40 - 12 * u, -260), look: Pp(0, -58, 0), fov: 40, roll: 0.01 }, subjects: [["the pipe", Pp(0, -60, 0), 20]] }; },
  // about 100 million years old.: back up top: he kneels and turns the old, dark soil in his hand
  // (contact review 1, fault 3: the 100 MILLION YEARS stamp sat on his hat crown): pulled back and aimed higher, so the crown sits
  // about 34 % down, a clear gap under the stamp (smaller and higher, ending near 25 %)
  ancient: (s, f) => { const K = gF(-5, 12), cam = gcam(s, f, K, [-24, -8], 4.4, 34, 1.1, 0.92);
    return farm("day", cam, [P("hud", K, "smile", 0, { side: { phase: 0, mirror: true, stand: true, kneel: true, carry: add(K, -0.45, 0.4 + 0.05 * Math.sin(f * 0.2), 0), carry2: add(K, -0.35, 0.35, 0.03) } })],
      { holes: [{ p: add(K, -0.6, 0, 0), r: 0.35 }], subjects: [["Huddleston", add(K, 0, 0.95, 0), 0.25]] }); },
  // That's what had carried the diamonds up from deep underground.: low on the cut face, diamonds rising up the pipe; the camera tilts up after them
  carried: (s, f) => { const u = smooth(u01(s, f)), gems: St3["gems"] = [];
    for (let i = 0; i < 9; i++) { const k = ((u * 0.8 + i / 9) % 1), y = -140 + 135 * k, x = (rr(i) - 0.5) * pipeR(y) * 1.2; gems.push({ p: Pp(x, y, -1.5), s: 2.2, spark: 1.2 }); }
    return { light: "pipe", dof: 0, focus: Pp(0, -60, 0), shadowR: 260, gems, people: [P("hud", Pp(4, 0, 6), "smile", 0, { extra: true })],
      // (the subject is the stretch of pipe in view: the camera tilts up the pipe with the diamonds)
      cam: { pos: Pp(8, -110 + 80 * u, -150), look: Pp(0, -110 + 95 * u, 0), fov: 46, roll: 0.01 }, subjects: [["the pipe", Pp(0, -110 + 95 * u, 0), 20]] }; },
  // Mining men came calling.: three mining men in suits and hats walk up his yard to him; he waits at his porch (contact review
  // 1, fault 34: the camera stood outside the yard fence, a post ran through him and no mining men showed): the camera stands
  // high enough over the yard fence that it is under the frame, the whole house behind as the backdrop; each man walks inside a
  // gap between the porch posts' screen positions, so no post stands behind anyone
  calling: (s, f) => { const tt = t(f - s.a), z = 47.0, H0 = gF(18.25, 47.6);
    const men = [walkOn("buyer", 15.35, z, 0.4, tt, "smile"), walkOn("buyer2", 13.4, z, 0.4, tt, "smile"), walkOn("synd2", 11.85, z, 0.4, tt, "smile")];
    const k = smooth(u01(s, f)), cam: Cam = { pos: Fm(15.9, 2.3, 40.3), look: Fm(15.9, 1.6 + 0.15 * k, 50), fov: 40, roll: 0.008 - 0.012 * k };
    return farm("day", cam, [...men, P("hud", H0, "smile", -0.5)], { subjects: [["Huddleston", head(H0), 0.25], ["the lead mining man", head(men[0].p), 0.25]] }); },
  // In September, Huddleston agreed to sell the land for $36,000,: the Short's deal by the back fence
  sell: RS("deal"),
  // to a group led by a Little Rock banker named Samuel Reyburn.: his bank office: the banker holding up the deed
  reyburn: (s, f) => { const B0 = RP(0.2, 0.7), cam = rcam(s, f, B0, [10, -2], 4.2), H = held(cam, B0, "deed06", 0.92);
    return room("bank", cam, [P("banker", B0, "smile", -0.2, { hw: H.hw })], { cards: [H.card], grips: H.grips, subjects: [["the banker", head(B0), 0.25]] }); },
  // Word got out, and fortune seekers poured into Pike County.: the Short's road full of seekers
  seekers: RS("seekers"),
  // Murfreesboro became a boom town.: tents and a lumber wagon beside the road, seekers everywhere
  boom: (s, f) => { const u = smooth(u01(s, f)), c = gF(-120, -24), tt = t(f - s.a);
    const tents: Prop[] = [[-6, 4], [-1, 7], [4, 4], [9, 8], [-10, 9], [13, 3], [-14, 3]].map(([x, z], i) => ({ k: "tent" as const, p: add(c, x, 0, z), yaw: 0.2 * Math.sin(i * 2) }));
    const ppl = [walkOn("fs1", -130, -20, 1.1, tt), walkOn("fs4", -112, -19.5, -1.0, tt), P("fs2", add(c, -3, 0, 1.5), "smile", 0.3), P("fs5", add(c, 2.2, 0, 1.2), "laugh", -0.3), walkOn("fs7", -125, -21.5, 1.2, tt, "smile"), P("fs8", add(c, 6.4, 0, 2.2), "smile", 0)];
    return farm("day", { pos: add(c, -2 + 4 * u, 3.2 - 0.6 * u, -14), look: add(c, 0, 1.4, 4), fov: 40, roll: 0.01 }, ppl, { props: [...tents, { k: "lumber", p: add(gF(-108, ROAD.z), 0, 1.0, 0), yaw: 0 }],
      wagon: { p: gF(-108, ROAD.z), yaw: 0, phase: 0 }, subjects: [["seeker", head(ppl[2].p), 0.25]] }); },

  // 2 ---- Kimberley ----
  // A local landowner, Millard Mauney,: on the bare ground west of the field, the landowner holding up his plan of a town
  mauney: (s, f) => { const M0 = site(0, 0), cam = gcam(s, f, M0, [-10, 2], 4.6, 34, 1.6, 1.25), H = held(cam, M0, "plan", 1.05);
    return farm("day", cam, [P("mauney", M0, "smile", -0.2, { hw: H.hw })], { cards: [H.card], grips: H.grips, props: stakes(6), subjects: [["Mauney", head(M0), 0.25], ["the plan", H.card.p, 0.08]] }); },
  // even laid out a brand-new town beside the diamond field.: wide: rows of survey stakes; he and a promoter pace them, one pointing down the rows
  layout: (s, f) => { const u = smooth(u01(s, f)), M0 = site(-3, 5), P0 = site(-4.2, 5.4);
    return farm("day", { pos: add(site(0, 0), 6 - 6 * u, 3.4, -12), look: add(site(0, 6), -1, 0.6, 0), fov: 40, roll: 0.01 }, [P("mauney", M0, "smile", 0, { side: { phase: 0, mirror: true, stand: true, point: add(M0, -2.5, 0.9, 1) } }), P("promo", P0, "smile", 0.3)],
      { props: stakes(), subjects: [["Mauney", head(M0), 0.25]] }); },
  // He called it Kimberley, after South Africa's diamond city.: the Short's town and its KIMBERLEY sign
  kimb: RS("town"),
  // At the big lot sale in January 1909,: a crowd of buyers round the promoter, who stands on a crate holding up the plan
  lotsale: (s, f) => { const P0 = add(site(0, 3), 0, 0.7, 0), cam = gcam(s, f, site(0, 2), [14, -2], 8.2, 36, 2.2, 1.4), H = held(cam, P0, "plan", 1.05);
    const buyers = [P("fs1", site(-1.7, 0.3), "smile", 0.4, { heading: 0, extra: true }), P("fs5", site(1.8, 0.0), "smile", -0.4), P("fs7", site(-2.6, -0.6), "smile", 0.4), P("fs2", site(0.8, -0.8), "beam", 0), P("fs8", site(2.7, 0.8), "smile", -0.3)];
    return farm("day", cam, [P("promo", P0, "talk", 0, { hw: H.hw, air: true }), ...buyers], { cards: [H.card], grips: H.grips, props: [{ k: "crate", p: site(0, 3) }, ...stakes(12)],
      subjects: [["the promoter", head(P0), 0.25]] }); },
  // Huddleston himself bought the very first lot.: at the LOT 1 stake: Huddleston pays the promoter, who hands him the deed
  firstlot: (s, f) => { const H0 = site(-5, 2.5), P0 = site(-6.15, 2.5), cam = gcam(s, f, site(-5.6, 2.5), [-12, 2], 4.8, 34), D1 = swap(cam, P0, H0, "deed", 1.06), C1 = swap(cam, H0, P0, "cash", 0.9, 1.3), LS = site(-4.0, 3.6);
    return farm("day", cam, [P("hud", H0, "beam", 0.3, { hw: [D1.b, C1.a] }), P("promo", P0, "smile", -0.3, { hw: [D1.a, C1.b] })], { cards: [D1.card, C1.card], grips: [D1.a, D1.b, C1.a, C1.b],
      props: [{ k: "post", p: LS, s: 0.5 }, ...stakes(12)], signs: [{ text: "LOT 1", p: add(LS, 0, 1.15, -0.08), w: 0.7 }], subjects: [["Huddleston", head(H0), 0.25], ["the lot sign", add(LS, 0, 1.15, 0), 0.1]] }); },
  // A three-story hotel went up,: the Short's hotel
  // (contact review 1, fault 44: the general store was cut by the left frame edge, "AL STORE"): from further west across the
  // square and turned toward the hotel, so the store (east of it, nearer the road) is wholly out of shot; the two promoters in
  // front at the right, the hotel whole at the left of centre
  hotel: (s, f) => { const k = smooth(u01(s, f)), G1 = gF(TOWN.x - 22.95, -12.25), G2 = gF(TOWN.x - 21.9, -12.4), C0 = Fm(TOWN.x - 25 + 0.25 * k, 1.75, -20 - 0.15 * k);
    const L0 = add(C0, 30 * Math.sin(rad(32)), 0.5, 30 * Math.cos(rad(32)));
    return farm("day", { pos: C0, look: L0, fov: 36, roll: 0.01 - 0.015 * k }, [P("promo", G1, "smile", 0.2, { wave: 1 }), P("promo2", G2, "relief", 0.4)], { dof: 0, focus: Fm(HOTEL.x, 5, HOTEL.z), goods: ["hotel"],
      subjects: [["the hotel", Fm(HOTEL.x, 6, HOTEL.z), 4], ["promoter", head(G1), 0.25]] }); },
  // along with a bank and a store.: the town's street again, from nearer the bank: the bank and the store, townsfolk
  // (contact review 1, fault 45: no bank showed, the red brick building was cut at the right edge with no sign, nobody was there and
  // the bottom half was empty ground): square on to the street, the brick bank with BANK on its false front whole at the right,
  // the hotel in the middle, the general store whole at the left; two townsmen walk across the square toward the bank in front
  bank: (s, f) => { const tt = t(f - s.a), k = smooth(u01(s, f)), C0 = Fm(TOWN.x + 3 + 0.2 * k, 1.6, -30 + 0.3 * k);
    const W1 = walkOn("man", TOWN.x + 2.7, -23.0, -0.9, tt, "smile"), W2 = walkOn("fs2", TOWN.x + 4.1, -22.4, -0.9, tt, "smile");
    return farm("day", { pos: C0, look: add(C0, 0.73, 0.6, 22), fov: 40, roll: 0.008 }, [W1, W2], { dof: 0, focus: Fm(BANK.x, 3, BANK.z), goods: ["town2"],
      signs: [{ text: "BANK", p: Fm(BANK.x, BANK.h + 0.6, BANK.z - 0.17), w: 4.6, bg: "#2f4a3e", fg: "#f2e8c8" }],
      subjects: [["the bank sign", Fm(BANK.x, BANK.h + 0.62, BANK.z - 0.2), 0.3], ["townsman", head(W1.p), 0.25]] }); },
  // A year later, the investors gave up and walked away.: the promoters walking off down the road with their bags, the town behind
  walked: (s, f) => { const tt = t(f - s.a), A1 = walkOn("promo", TOWN.x + 22 + 1.1 * tt, ROAD.z - 1.0, 1.1, 0, "weary"), A2 = walkOn("promo2", TOWN.x + 20.6 + 1.1 * tt, ROAD.z - 0.2, 1.1, 0, "sad");
    A1.side!.phase = (tt * 0.69) % 1; A2.side!.phase = (tt * 0.69 + 0.5) % 1;
    return farm("day", { pos: Fm(TOWN.x + 30 + 0.6 * tt, 1.7, ROAD.z - 9), look: Fm(TOWN.x + 10 + 0.6 * tt, 2.4, ROAD.z + 10), fov: 38, roll: 0.01 }, [A1, A2], { goods: ["town2"], subjects: [["promoter", head(A1.p), 0.25]] }); },
  // The buildings were taken down, and the land went back to farms.: the town site bare again: a farmer behind a mule and plough
  bare: (s, f) => { const tt = t(f - s.a), x = SITE.x + 2 - 0.9 * tt, M0 = gF(x, SITE.z + 6), W0 = walkOn("worker", x + 3.3, SITE.z + 6.3, -0.9, tt, "smile");
    W0.p = gF(x + 3.3, SITE.z + 6.3);
    return farm("day", { pos: add(site(0, 0), 4 - 1.5 * tt * 0.3, 2.6, -10), look: add(site(0, 6), 0, 1.2, 0), fov: 38, roll: 0.008 }, [W0], { horses: [{ k: 0, p: M0, yaw: PI, gait: "walk", phase: (tt * 0.53) % 1 }],
      props: [{ k: "plow", p: gF(x + 2.2, SITE.z + 6), yaw: PI }], subjects: [["the farmer", head(W0.p), 0.25]] }); },

  // 3 ---- the man from De Beers ----
  // Because the diamonds were real,: the Short's sorting table, a stone picked out of the gravel
  real: RS("sorting"),
  // but getting them out at a profit was another thing.: the yard heaped high with dug ground, workers shovelling; the manager
  // holds up the one small stone it gave, nervous
  profit: (s, f) => { const u = u01(s, f), M0 = YARD(-1, -2), cam = gcam(s, f, YARD(0, -1.5), [-16, -4], 7.0, 36), pm = palm(cam, M0, 1.2, 0.3, 0.12);
    const D1 = digger("worker", YARD(2.4, 1.0), (u * 1.5) % 1, cam, true, "weary"), D2 = digger("worker2", YARD(-3.6, 1.4), (u * 1.5 + 0.5) % 1, cam, false, "weary");
    return farm("day", cam, [P("manager", M0, "nervous", 0.2, { hw: pm.hw }), D1.q, D2.q], { gems: [{ p: pm.at, s: 0.02, spark: 1 }], shovels: [D1.sh, D2.sh], holes: [D1.hole, D2.hole],
      heaps: [{ p: YARD(5, 4), r: 3.2 }, { p: YARD(-6.5, 4.5), r: 3.6 }, { p: YARD(0.5, 6), r: 2.6 }], subjects: [["the manager", head(M0), 0.25]] }); },
  // Reyburn's group, the Arkansas Diamond Company,: their plant, its new name on a board on the yard's posts; Reyburn in front
  adc: (s, f) => { const SG = YARD(-3, -2.5), B0 = YARD(1.4, -3.2), u = smooth(u01(s, f));
    return farm("day", { pos: Fm(PLANT1.x - 1 + 1 * u, 2.2, PLANT1.z - 27), look: Fm(PLANT1.x + 4.5 + 1 * u, 3.2, PLANT1.z), fov: 40, roll: 0.01 }, [P("banker", B0, "smile", 0.2)], { noSigns: true,
      props: [{ k: "post", p: add(SG, -2.6, 0, 0) }, { k: "post", p: add(SG, 2.6, 0, 0) }], signs: [{ text: "ARKANSAS DIAMOND COMPANY", p: add(SG, 0, 2.3, -0.08), w: 5.6 }],
      subjects: [["the sign", add(SG, 0, 2.3, 0), 0.5], ["Reyburn", head(B0), 0.25]] }); },
  // hired a man who knew diamond mines.: Reyburn hands the engineer his contract in the yard, both their hands on it
  hired: (s, f) => { const B0 = YARD(0.6, -2), F0 = YARD(-0.55, -2), cam = gcam(s, f, YARD(0, -2), [8, -6], 5.0, 34), H = swap(cam, B0, F0, "letter", 1.05);
    return farm("day", cam, [P("banker", B0, "smile", -0.4, { hw: [H.a] }), P("fuller", F0, "smile", 0.4, { hw: [H.b] })], { cards: [H.card], grips: [H.a, H.b], noSigns: true,
      subjects: [["Reyburn", head(B0), 0.25], ["Fuller", head(F0), 0.25]] }); },
  // John Fuller, an engineer who: the engineer alone, closer, his plant behind him
  fuller: (s, f) => { const F0 = YARD(-0.4, -2.4), cam = gcam(s, f, F0, [-4, 6], 4.0, 34, 1.65, 1.3);
    return farm("day", cam, [P("fuller", F0, "resolve", 0.1)], { noSigns: true, subjects: [["Fuller", head(F0), 0.25]] }); },
  // had worked for De Beers, the giant South African diamond company.: Fuller and two miners on the near rim of the Big Hole, seen
  // from high behind them over the whole stepped pit (contact review 1, fault 53, a logged fault back again: from rim height the pit
  // read as one flat brown wall): the camera high enough that the terrace ledges read as steps, the far rim near the top of the
  // frame, tiny miners on the ledges for scale
  debeers: (s, f) => { const u = smooth(u01(s, f)), HP = Bh(4, 0, -HOLE.r - 7.5), hy = (dx: number) => 3.6 * Math.sqrt(1 - (dx / 8) ** 2) - 0.04;
    // they stand on a waste heap at the rim (it fills the near ground, and lifts them clear of the captions)
    const F0 = add(HP, 0, hy(0), 0), M1 = add(HP, 1.35, hy(1.35), 0.1), M2 = add(HP, -1.4, hy(1.4), 0.05);
    const C0 = Bh(7 - 2 * u, 12, -HOLE.r - 20.5), L0 = Bh(-1 - 2 * u, -14, -HOLE.r + 32);
    return { light: "hole", dof: 0, focus: Bh(0, -30, 0), shadowR: 220,
      heaps: [{ p: HP, r: 8 }, { p: add(HP, -6.5, 0, 0.5), r: 4.6 }, { p: add(HP, 6.2, 0, 1.2), r: 4.2 }, { p: add(HP, -3.4, 0, -5.2), r: 3.0 }, { p: add(HP, 3.6, 0, -4.8), r: 2.6 }],
      // (they are the scale figures of this wide of the pit, by design small: extras to the framing check)
      people: [P("fuller", F0, "smile", 0.2, { onBoard: true, extra: true }), P("worker", M1, "neutral", -0.2, { onBoard: true, extra: true }), P("worker2", M2, "smile", 0.2, { onBoard: true, extra: true }), ...LEDGERS],
      cam: { pos: C0, look: L0, fov: 56, roll: 0.008 }, subjects: [["Fuller", head(F0), 0.25]] }; },
  // Under Fuller, the money ran out,: the company office: Fuller and the manager over the ledger, LOSS on it
  ranout: (s, f) => { const F0 = RP(-0.55, 0.7), M0 = RP(0.55, 0.7), cam = rcam(s, f, RP(0, 0.7), [-6, 6], 4.4), H = swap(cam, M0, F0, "ledger", 1.08);
    return room("adc", cam, [P("fuller", F0, "nervous", 0.4, { hw: [H.b] }), P("manager", M0, "weary", -0.4, { hw: [H.a] })], { cards: [H.card], grips: [H.a, H.b],
      subjects: [["Fuller", head(F0), 0.25], ["the ledger", H.card.p, 0.05]] }); },
  // and in 1912 the mine closed.: the plant shut, CLOSED on its door, the last worker walking off
  closed12: (s, f) => { const tt = t(f - s.a), W0 = walkOn("worker", PLANT1.x + 3 + 1.0 * tt, PLANT1.z - 9, 1.0, 0, "sad"); W0.side!.phase = (tt * 0.62) % 1;
    return farm("day", { pos: Fm(PLANT1.x + 2, 2.0, PLANT1.z - 26), look: Fm(PLANT1.x + 5, 2.8, PLANT1.z), fov: 38, roll: 0.008 }, [W0], { closed: true, noSigns: true, subjects: [["the worker", head(W0.p), 0.25]] }); },
  // Some locals reportedly suspected he had: three locals on the store porch in Kimberley, talking low, one pointing off toward the plant
  locals: (s, f) => { const c = gF(STORE.x, STORE.z - 3), L1 = add(c, 1.1, 0, 0), L2 = add(c, 0, 0, 0.2), L3_ = add(c, -1.1, 0, 0), cam = gcam(s, f, c, [-14, -4], 5.2, 34);
    return farm("day", cam, [P("fs6", L1, "nervous", -0.4, { side: { phase: 0, mirror: false, stand: true, point: add(L1, 3, 1.4, -0.5) } }), P("mauney", L2, "nervous", 0.2), P("fs3", L3_, "nervous", 0.4)],
      { subjects: [["local 1", head(L2), 0.25]] }); },
  // crippled it on purpose.: the boiler house: its engine stopped, a part lying broken on the ground; Fuller beside it
  crippled: (s, f) => { const F0 = gF(ENGINE.x - 1.2, ENGINE.z - 4.2), cam = gcam(s, f, gF(ENGINE.x, ENGINE.z - 3.5), [2, -8], 7.0, 36, 1.8, 1.5);
    return farm("day", cam, [P("fuller", F0, "firm", 0.3)], { noSigns: true, subjects: [["Fuller", head(F0), 0.25]] }); },
  // Next door, other companies tried their luck.: the rival plant across the yard, men walking up to it
  nextdoor: (s, f) => { const tt = t(f - s.a), W1 = walkOn("worker2", PLANT2.x - 8 + 1.0 * tt, PLANT2.z - 10, 1.0, 0, "smile"), W2 = walkOn("fs4", PLANT2.x - 9.5 + 1.0 * tt, PLANT2.z - 11, 1.0, 0, "smile");
    W1.side!.phase = (tt * 0.62) % 1; W2.side!.phase = (tt * 0.62 + 0.5) % 1;
    return farm("day", { pos: Fm(PLANT2.x - 3 + 0.5 * tt, 3.0, PLANT2.z - 34), look: Fm(PLANT2.x - 2 + 0.5 * tt, 3.4, PLANT2.z), fov: 38, roll: 0.01 }, [W1, W2], { noSigns: true, noEngine: true, subjects: [["worker", head(W1.p), 0.25]] }); },
  // A father and son, Austin and Howard Millar,: the two of them in front of their plant
  millars: (s, f) => { const A0 = YARD2(0.6, -1.5), H0 = YARD2(-0.55, -1.5), cam = gcam(s, f, YARD2(0, -1.5), [-8, 4], 5.0, 34);
    return farm("day", cam, [P("austin", A0, "smile", -0.2), P("howard", H0, "smile", 0.2)], { noSigns: true, subjects: [["Austin", head(A0), 0.25], ["Howard", head(H0), 0.25]] }); },
  // worked another part of the old volcano.: their men digging the ground by their plant
  volcano: (s, f) => { const u = u01(s, f), cam = gcam(s, f, YARD2(0, 1), [16, 4], 7.4, 36), D1 = digger("worker2", YARD2(-1.6, 1.2), (u * 1.4) % 1, cam, true, "smile"), D2 = digger("fs4", YARD2(1.8, 2.0), (u * 1.4 + 0.4) % 1, cam, false, "smile");
    return farm("day", cam, [D1.q, D2.q, P("howard", YARD2(0.2, -1.5), "smile", 0)], { noSigns: true, shovels: [D1.sh, D2.sh], holes: [D1.hole, D2.hole], heaps: [{ p: YARD2(-4.5, 4), r: 2.4 }, { p: YARD2(4.8, 4.6), r: 2.8 }],
      subjects: [["digger", head(D1.q.p), 0.25]] }); },

  // 4 ---- one night in 1919 ----
  // Then, on a single night in January 1919,: the two plants dark under the moon; the camera eases in. (Contact review 3, fault 5:
  // the lone lantern-man in the dark yard could read as the arsonist, and the fires are not proven arson: nobody stands there now;
  // the people are the big firelit watchers in the next shot)
  night19: (s, f) => { const u = smooth(u01(s, f));
    return farm("night", { pos: Fm(PLANT1.x + 14 - 4 * u, 6 - 2 * u, PLANT1.z - 44 + 8 * u), look: Fm(PLANT1.x + 3, 4.5, PLANT1.z + 20), fov: 40, roll: 0.01 }, [],
      { noEngine: true, shadowR: 120, subjects: [["plant 1", Fm(PLANT1.x, 5, PLANT1.z), 4]] }); },
  // fires tore through two rival diamond plants.: both burning behind two watchers big in the near foreground, faces lit orange by
  // the fire, worried (contact review 3, fault 5: one 8 % watcher, nobody readable two shots running). Low camera, slow push in.
  fires: (s, f) => { const u = smooth(u01(s, f)), F1 = fireAt(0, f, 3.6), F2 = fireAt(1, f, 3.2);
    const bx = PLANT1.x + 24, bz = PLANT1.z - 36, B0 = gF(bx, bz), look = Fm(PLANT1.x + 4, B0[1] + 2.6, PLANT1.z + 22);
    const fx = look[0] - B0[0], fz = look[2] - B0[2], l = Math.hypot(fx, fz), d = [fx / l, fz / l], r = [-d[1], d[0]];
    // the watchers stand still, one each side of the burning plants; the camera only pushes in 0.8 m straight ahead, so both stay whole
    const WA = gF(bx + d[0] * 4.6 - r[0] * 2.0, bz + d[1] * 4.6 - r[1] * 2.0), WB = gF(bx + d[0] * 5.0 + r[0] * 2.2, bz + d[1] * 5.0 + r[1] * 2.2);
    const C0 = gF(bx + d[0] * 0.8 * u, bz + d[1] * 0.8 * u), cam: Cam = { pos: add(C0, 0, 1.35, 0), look: add(look, d[0] * 0.8 * u, 0, d[1] * 0.8 * u), fov: 42, roll: -0.008 };
    return farm("night", cam, [P("worker", WA, "nervous", 0.3, { extra: true }), P("worker2", WB, "set", -0.3, { extra: true })], { noEngine: true, glow: 1, shadowR: 140, focus: head(WA),
      fire: [...F1.fire, ...F2.fire], smoke: [...F1.smoke, ...F2.smoke],
      fireLight: [[Fm(PLANT1.x, 6, PLANT1.z - 2), 44], [Fm(PLANT2.x, 6, PLANT2.z - 2), 34], [add(L3(WA, WB, 0.5), -d[0] * 2.2, 2.2, -d[1] * 2.2), 9]], pools: [{ p: YARD(0, -2), r: 18, k: 0.6 }],
      subjects: [["plant 1", Fm(PLANT1.x, 5, PLANT1.z), 4], ["watcher 1", head(WA), 0.25], ["watcher 2", head(WB), 0.25]] }); },
  // Buildings and machines were destroyed,: the Short's burning machines
  machines: RS("machines"),
  // and that was the end of the Millars' mining.: next morning: their plant a black shell, father and son in front of it
  endmill: (s, f) => { const A0 = YARD2(0.7, -2), H0 = YARD2(-0.5, -2), cam = gcam(s, f, YARD2(0, -2), [6, -6], 6.4, 36, 1.8, 1.5);
    return farm("day", cam, [P("austin", A0, "sad", -0.2), P("howard", H0, "weary", 0.2)], { plants: ["whole", "burnt"], noSigns: true, smoke: smokeFrom([Fm(PLANT2.x, 4, PLANT2.z + 3)], f, 0.6, 4),
      subjects: [["Austin", head(A0), 0.25], ["Howard", head(H0), 0.25]] }); },
  // The Millars reportedly blamed the big diamond dealers overseas,: the father, angry, pointing off east past the ruin, the son beside him
  blamed: (s, f) => { const A0 = YARD2(-6, -4), H0 = YARD2(-7.1, -4), cam = gcam(s, f, YARD2(-6.5, -4), [-14, -2], 5.2, 34);
    return farm("day", cam, [P("austin", A0, "angry", 0, { side: { phase: 0, mirror: false, stand: true, point: add(A0, 3, 1.6, 0) } }), P("howard", H0, "nervous", 0.4)], { plants: ["whole", "burnt"], noSigns: true,
      subjects: [["Austin", head(A0), 0.25], ["Howard", head(H0), 0.25]] }); },
  // but they had no proof.: the son, closer, empty hands open
  noproof: (s, f) => { const H0 = YARD2(-7.1, -4), cam = gcam(s, f, H0, [10, 2], 3.6, 34, 1.65, 1.3);
    return farm("day", cam, [P("howard", H0, "weary", 0, { low: true, hw: [add(H0, -0.42, 0.95, -0.2), add(H0, 0.42, 0.95, -0.2)] })], { plants: ["whole", "burnt"], noSigns: true, subjects: [["Howard", head(H0), 0.25]] }); },
  // And many people suspected arson.: townsfolk gathered on the road looking at the burnt plant, whispering
  arson: (s, f) => { const c = gF(PLANT2.x - 4, PLANT2.z - 22), u = smooth(u01(s, f));
    const ppl = [P("fs1", add(c, -1.8, 0, 1.2), "nervous", 0.5, { heading: 0, extra: true }), P("fs3", add(c, -0.7, 0, 0.6), "nervous", 0, { heading: 0, extra: true }), P("mauney", add(c, 0.8, 0, 0.2), "nervous", -0.3, { heading: 0, extra: true }), P("fs6", add(c, 2.1, 0, 0.8), "nervous", 0.3, { heading: 0, extra: true })];
    return farm("day", { pos: add(c, 3 - 4 * u, 2.4, -7), look: add(c, 2, 3.4, 20), fov: 40, roll: 0.01 }, ppl, { plants: ["whole", "burnt"], noSigns: true, smoke: smokeFrom([Fm(PLANT2.x, 4, PLANT2.z + 3)], f, 0.6, 4),
      subjects: [["the burnt plant", Fm(PLANT2.x, 4, PLANT2.z), 4]] }); },
  // That same year, the Arkansas Diamond Company started over with: plant 1 busy again: men carrying lumber, a loaded wagon
  startover: (s, f) => { const tt = t(f - s.a), W1 = walkOn("worker", PLANT1.x - 10 + 1.0 * tt, PLANT1.z - 10, 1.0, 0, "smile"), W2 = walkOn("worker2", PLANT1.x - 13 + 1.0 * tt, PLANT1.z - 11, 1.0, 0, "smile");
    W1.side!.phase = (tt * 0.62) % 1; W2.side!.phase = (tt * 0.62 + 0.5) % 1; W1.side!.carry = add(W1.p, 0.4, 1.5, 0); W2.side!.carry = add(W2.p, 0.4, 1.5, 0);
    const SG = YARD(-3, -2.5);
    return farm("day", { pos: Fm(PLANT1.x - 8 + 0.6 * tt, 2.4, PLANT1.z - 30), look: Fm(PLANT1.x - 6 + 0.6 * tt, 3, PLANT1.z), fov: 40, roll: 0.01 }, [W1, W2], { noSigns: true,
      props: [{ k: "post", p: add(SG, -2.6, 0, 0) }, { k: "post", p: add(SG, 2.6, 0, 0) }, { k: "lumber", p: add(W1.p, 0.35, 1.55, 0), s: 0.5 }], signs: [{ text: "ARKANSAS DIAMOND COMPANY", p: add(SG, 0, 2.3, -0.08), w: 5.6 }],
      subjects: [["worker", head(W1.p), 0.25]] }); },
  // a new man in charge, Stanley Zimmerman.: the new manager in front of the plant, his hands on his lapels
  zimmerman: (s, f) => { const Z0 = YARD(0.5, -2.6), cam = gcam(s, f, Z0, [10, -2], 4.4, 34, 1.65, 1.3);
    return farm("day", cam, [P("zimm", Z0, "resolve", -0.1)], { noSigns: true, subjects: [["Zimmerman", head(Z0), 0.25]] }); },
  // His new plant was supposed to pull the diamonds out of the crushed rock.: the crusher and its belt, a worker tipping rock in, dust
  crusher: (s, f) => { const CR = gF(CRUSH.x, CRUSH.z), W0 = add(CR, -1.9, 0, -1.4), u = smooth(u01(s, f));
    return farm("day", { pos: add(CR, 4 - 5 * u, 2.6, -11), look: add(CR, 1.5, 2.4, 0), fov: 38, roll: 0.01 }, [P("worker", W0, "smile", 0.3, { side: { phase: 0, mirror: false, stand: true, carry: add(W0, 0.5, 1.5, -0.1) } }), P("zimm", add(CR, 3.2, 0, -2.6), "smile", -0.4)],
      { noSigns: true, props: [{ k: "crusher", p: CR }], smoke: smokeFrom([add(CR, 0, 4.5, 0)], f, 0.35, 4), subjects: [["the crusher", add(CR, 0, 3, 0), 1.6]] }); },
  // It recovered very few,: close on the sorting table: a sorter finds one small stone in a whole tray of gravel
  fewfound: RS("sorting", (st) => far(shift(st, 0.6, 0.1, 0.4), 0.85)),
  // and he called the mine hopeless.: the office: Zimmerman, weary, holding his report up
  hopeless: (s, f) => { const Z0 = RP(-0.3, 0.7), cam = rcam(s, f, Z0, [-10, 0], 4.0), H = held(cam, Z0, "letter", 1.05);
    return room("adc", cam, [P("zimm", Z0, "weary", 0.2, { hw: H.hw })], { cards: [H.card], grips: H.grips, subjects: [["Zimmerman", head(Z0), 0.25]] }); },

  // 5 ---- Uncle Sam ----
  // In 1924, a worker named Wesley Basham dug: the worker digging in the plant's yard
  // (contact review 1, fault 10: the 1924 stamp, then the name pill, sat on his cap): pulled back and aimed higher, the cap
  // about 30 % down, under the pill with a clear gap
  basham: (s, f) => { const B0 = YARD(-6, 0), cam = gcam(s, f, add(B0, 0.4, 0, 0), [-12, 0], 5.0, 34, 1.45, 1.15), D = digger("basham", B0, u01(s, f) * 0.95, cam, true, "resolve");
    return farm("day", cam, [D.q], { noSigns: true, noEngine: true, shovels: [D.sh], holes: [D.hole], heaps: [{ p: YARD(-8.5, 2.5), r: 1.4 }], subjects: [["Basham", head(B0), 0.25]] }); },
  // up a 40-carat stone.: the Short's big stone
  dug: RS("bigstone"),
  // It was called Uncle Sam,: waist-up (gemUp): the big stone in both his hands at his chest
  unclesam: (s, f) => { const B0 = YARD(-6, 0), G = gemUp(s, f, B0, [-24, -28], 0.13, true);
    return farm("day", G.cam, [P("basham", B0, "beam", 0, { hw: G.hw })], { closeup: true, dof: 0.2, focus: G.at, noSigns: true, noEngine: true, grips: G.grips,
      gems: [{ p: G.at, s: 0.13, spark: 0.5 }], subjects: [["Basham", head(B0), 0.25], ["the stone", G.at, 0.1]] }); },
  // and it's still the biggest diamond ever found in the United States.: the worker holds it high, his mates round him cheering; a slow arc
  biggest: (s, f) => { const B0 = YARD(-6, 0), cam = orbit(s, f, B0, [-20, 6], [6.4, 6.0], [1.7, 1.7], 36, 1.25), pm = palm(cam, B0, 1.55, 0.25, 0.25);
    return farm("day", cam, [P("basham", B0, "beam", 0.3, { hw: pm.hw }), P("worker", add(B0, 1.2, 0, 0.6), "laugh", -0.4, { wave: 1 }), P("worker2", add(B0, -1.25, 0, 0.5), "beam", 0.4), P("zimm", add(B0, 2.3, 0, 1.2), "smile", -0.3)],
      { noSigns: true, gems: [{ p: pm.at, s: 0.05, spark: 1.6 }], subjects: [["Basham", head(B0), 0.25], ["the stone", pm.at, 0.05]] }); },
  // Even that didn't save the mine.: the plant shut again, weeds and a cold boiler house; a worker sits on the step
  nosave: (s, f) => { const u = smooth(u01(s, f)), W0 = YARD(-2, -7);
    // (framing check: the worker was 3 % tall and the boiler house slid off the right edge): the worker nearer, a smaller pan that keeps the boiler house whole
    return farm("day", { pos: Fm(PLANT1.x - 12 + 2 * u, 3.0, PLANT1.z - 30), look: Fm(PLANT1.x - 7 + 2 * u, 2.0, PLANT1.z), fov: 40, roll: 0.01 }, [P("worker2", W0, "sad", -0.2)], { closed: true, noSigns: true, subjects: [["the worker", head(W0), 0.25]] }); },
  // A few years later, Henry Ford: the lean man in grey beside his black car at the plant's yard
  ford: (s, f) => { const CP = YARD(-6, -8), F0 = YARD(-3.4, -6.6), cam = orbit(s, f, YARD(-4.5, -7.2), [38, 30], [7.4, 7.0], [1.3, 1.3], 34, 1.1);
    return farm("day", cam, [P("ford", F0, "smile", -0.3)], { noSigns: true, props: [{ k: "carford", p: CP, yaw: PI * 0.12 }], subjects: [["Ford", head(F0), 0.25]] }); },
  // reportedly offered more than a million dollars for the field.: his man holds the written offer out to the owner; Ford watches
  offer: (s, f) => { const O1 = YARD(1.1, -3), FM = YARD(-0.05, -3), F0 = YARD(-1.4, -2.6), cam = gcam(s, f, YARD(0, -2.9), [-8, 4], 5.6, 34), H = swap(cam, FM, O1, "offer", 1.06);
    return farm("day", cam, [P("own1", O1, "nervous", -0.4, { hw: [H.b] }), P("fordman", FM, "talk", 0.4, { hw: [H.a] }), P("ford", F0, "smile", 0.3)], { noSigns: true, cards: [H.card], grips: [H.a, H.b],
      subjects: [["the owner", head(O1), 0.25], ["Ford", head(F0), 0.25], ["the offer", H.card.p, 0.05]] }); },
  // He wanted its diamonds for his factories.: a factory hall: a line of black cars being built, workers along it
  factory: (s, f) => { const u = smooth(u01(s, f)), cars: Prop[] = [0, 7, 14, 21, 28, 35, 42].map((z) => ({ k: "carford" as const, p: Fa(0, 0.35, z), yaw: -PI / 2 }));
    const ppl = [P("worker", Fa(2.3, 0, 3.5), "smile", 0.4, { extra: true }), P("worker2", Fa(-2.4, 0, 10.5), "smile", -0.4, { extra: true }), P("crew1", Fa(2.4, 0, 17.5), "smile", 0.3, { extra: true }), P("fs4", Fa(-2.3, 0, 24.5), "smile", -0.2, { extra: true })];
    return { light: "factory", hall: "ford", dof: 0.02, focus: Fa(0, 1.2, 10), people: ppl, props: cars, cam: { pos: Fa(5.5 - 3 * u, 3.6, -10), look: Fa(0.5, 1.6, 20), fov: 40, roll: 0.01 }, key: Fa(0, 7, 10),
      subjects: [["the line", Fa(0, 1.2, 7), 2.6]] }; },
  // The owners reportedly turned him down.: the two owners shake their heads; Ford's man walks away with the offer
  turned: (s, f) => { const O1 = YARD(1.5, -3), O2 = YARD(2.6, -2.8), tt = t(f - s.a), FM = walkOn("fordman", PLANT1.x + 0.2, PLANT1.z - 11.6, -0.7, tt, "sad"), cam = gcam(s, f, YARD(0.8, -3), [-4, 8], 6.4, 36);
    return farm("day", cam, [P("own1", O1, "firm", -0.3, { headTilt: 0.07 * Math.sin(f * 0.3) }), P("own2", O2, "firm", -0.4), FM], { noSigns: true, subjects: [["owner 1", head(O1), 0.25], ["owner 2", head(O2), 0.25]] }); },
  // And by 1932, the last commercial mining had stopped.: a watchman swings the yard's gate shut and chains it
  stopped: (s, f) => { const G0 = gF(GATE.gx, GATE.z), W0 = add(G0, 1.0, 0, -0.6), fence: Prop[] = [-15, -5, 9, 19].map((dx) => ({ k: "fence" as const, p: add(G0, dx, 0, 0) }));
    return farm("day", gcam(s, f, add(G0, 0, 0, -0.5), [6, 16], 9.0, 38, 2.0, 1.8), [P("worker2", W0, "sad", -0.3, { side: { phase: 0, mirror: true, stand: true, carry: add(W0, -0.5, 1.25, 0.15) } })], { closed: true, noSigns: true,
      props: [...fence, { k: "post", p: add(G0, -2, 0, 0), s: 0.62 }, { k: "post", p: add(G0, 2, 0, 0), s: 0.62 }], subjects: [["the watchman", head(W0), 0.25]] }); },

  // 6 ---- the war and the cartel ----
  // Then came World War 2.: a wartime factory hall, rows of lathes, workers at them
  war: (s, f) => { const u = smooth(u01(s, f)), ppl: Person3[] = [];
    for (let z = 2; z < 44; z += 5) for (const sx of [-1, 1]) ppl.push(P(["worker", "worker2", "crew1", "crew2", "fs4", "fs7"][(z + (sx > 0 ? 1 : 0)) % 6], Fa(sx * 4.4, 0, z), "resolve", sx * 0.5, { extra: true }));
    return { light: "factory", hall: "war", dof: 0.02, focus: Fa(0, 1.2, 12), people: ppl, cam: { pos: Fa(-2 + 4 * u, 5.6, -10), look: Fa(0, 1.2, 22), fov: 42, roll: 0.01 }, key: Fa(0, 7, 10),
      glows: [6, 16, 26].map((z) => ({ p: Fa(-5.5, 1.25, z - 0.6), s: 0.6 })), subjects: [["the lathes", Fa(-5.5, 1, 10), 2]] }; },
  // Factories needed industrial diamonds to cut and shape metal for the war.: at one lathe: a worker cutting a steel bar, sparks flying
  lathe: (s, f) => { const W0 = Fa(-4.4, 0, 11), L0 = Fa(-5.5, 1.2, 10.4), cam = orbit(s, f, Fa(-5, 0, 10.7), [32, 18], [3.6, 3.3], [1.6, 1.6], 34, 1.2);
    return { light: "factory", hall: "war", dof: 0.1, focus: L0, people: [P("worker", W0, "resolve", 0.5, { side: { phase: 0, mirror: false, stand: true, carry: add(L0, 0.3, 0, -0.2) } })], cam, key: Fa(-3, 4, 8),
      glows: [{ p: L0, s: 0.4 + 0.15 * Math.abs(Math.sin(f * 0.9)) }, { p: add(L0, 0.08, 0.05, 0.05), s: 0.2 }], subjects: [["the worker", head(W0), 0.25]] }; },
  // And the world's diamond trade was controlled by a: two dealers at a table, a tray of diamonds between them
  cartel: (s, f) => { const O0 = RP(-0.7, 2.0), D0 = RP(0.7, 2.0), cam = rcam(s, f, RP(0, 1.6), [6, -6], 4.6, 34, 1.2), gems: St3["gems"] = [];
    for (let i = 0; i < 12; i++) gems.push({ p: Rm(-0.22 + (i % 4) * 0.15, 0.835, 1.1 + Math.floor(i / 4) * 0.12), s: 0.022, spark: 0.9 });
    return room("dealers", cam, [P("oppen", O0, "sly", 0.4), P("dealer", D0, "smile", -0.4)], { gems, subjects: [["dealer 1", head(O0), 0.25], ["dealer 2", head(D0), 0.25]] }); },
  // cartel run from London, led by Ernest Oppenheimer of De Beers.: a London street: the cartel's head walking with his partner
  // (contact review 2, fault 8: it was New York's brick street with a LONDON pill, and the OPPENHEIMER pill sat over a wall):
  // London's own street (grey stone, a red telephone box, a red bus, a clock tower at the end); a tracking shot backing away
  // in front of Oppenheimer, who walks toward the camera, alone under his pill (x 36 %); his partner a step behind, to the right
  london: (s, f) => { const tt = t(f - s.a), L = CITY.london, ph = (tt * 0.62) % 1;
    const O0 = P("oppen", Cy(L + 45 + tt, 0.15, -0.5), "sly", 0, { march: ph }), D0 = P("dealer", Cy(L + 43.4 + tt, 0.15, -3.4), "smile", 0.3, { march: (ph + 0.5) % 1 });
    return { light: "city", dof: 0.02, focus: head(O0.p), people: [O0, D0], cam: { pos: Cy(L + 52 + tt, 1.45, -1.6), look: Cy(L + 12 + tt, -1.3, -1.9), fov: 38, roll: 0.008 },
      subjects: [["Oppenheimer", head(O0.p), 0.25]] }; },
  // So the government tested the Arkansas field again.: a government truck pulling up on the road by the field, 1943
  govt: (s, f) => { const tt = t(f - s.a), k = smooth(u01(s, f) * 1.4), x = -26.5 + 8.5 * k, T0 = gF(x, ROAD.z);
    return farm("day", { pos: Fm(-14, 2.2, ROAD.z - 11), look: Fm(-20, 1.6, ROAD.z + 4), fov: 38, roll: 0.01 }, [P("bm2", gF(-12, ROAD.z + 3.4), "resolve", 0.3)], { props: [{ k: "truck", p: T0, yaw: 0 }], subjects: [["the truck", add(T0, 0, 1.4, 0), 1.6]] }); },
  // In 1943 and 1944, the Bureau of: the Bureau of Mines men at their truck, unloading shovels
  bureau: (s, f) => { const T0 = gF(-18, ROAD.z), B1 = gF(-22.4, ROAD.z - 1.5), B2 = gF(-23.3, ROAD.z - 1.0), cam = orbit(s, f, gF(-19.9, ROAD.z + 1), [-28, -18], [9.2, 8.8], [1.6, 1.6], 36, 1.3);
    return farm("day", cam, [P("bm1", B1, "resolve", 0.3), P("bm2", B2, "smile", -0.2)], { props: [{ k: "truck", p: T0, yaw: 0 }], subjects: [["the truck", add(T0, -1.3, 1.36, -1.07), 0.5], ["man 1", head(B1), 0.25], ["man 2", head(B2), 0.25]] }); },
  // Mines dug out hundreds of tons of rock.: wide and low over the field: trenches, heaps of rock, the men shovelling
  tons: (s, f) => { const u = u01(s, f), cam: Cam = { pos: Fm(-4 + 3 * smooth(u), 1.6, 4), look: Fm(-4 + 3 * smooth(u), 1.2, 30), fov: 40, roll: 0.01 };
    const D1 = digger("bm1", gF(-4.5, 12), (u * 1.5) % 1, cam, true, "resolve"), D2 = digger("bm3", gF(1.5, 15), (u * 1.5 + 0.5) % 1, cam, false, "resolve");
    return farm("day", cam, [D1.q, D2.q], { shovels: [D1.sh, D2.sh], holes: [D1.hole, D2.hole], heaps: [{ p: gF(-10, 18), r: 3.4 }, { p: gF(5, 22), r: 4.2 }, { p: gF(-2, 28), r: 3.8 }, { p: gF(10, 16), r: 2.8 }],
      subjects: [["digger 1", head(D1.q.p), 0.25]] }); },
  // They found 32 diamonds.: a Bureau of Mines man stands waist-up beside the tray of the 32 stones on a crate, his near hand on its
  // rim (contact review 3, fault 6: the tray alone, then 7 % men, nobody readable two shots running). He stands beside the crate,
  // never behind it, whole, face to camera (review 1, fault 13: a body cut off behind a close-up tray)
  found32: (s, f) => { const C0 = gF(-12, 4), top = add(C0, 0, 0.72, 0), gems: St3["gems"] = [], M0 = add(C0, 0.62, 0, 0.02);
    for (let i = 0; i < 32; i++) gems.push({ p: add(top, -0.24 + (i % 8) * 0.068, 0.03, -0.12 + Math.floor(i / 8) * 0.075), s: 0.018, spark: 0.8 });
    const rim = add(top, 0.3, 0.05, -0.04), cam = orbit(s, f, add(C0, 0.08, 0, 0), [-17, -9], [3.0, 2.85], [1.7, 1.68], 36, 1.12);
    return farm("day", cam, [P("bm1", M0, "resolve", -0.3, { hw: [rim] })], { dof: 0.06, focus: add(top, 0.3, 0.4, 0), grips: [rim],
      props: [{ k: "crate", p: C0 }, { k: "tray", p: top }], gems, subjects: [["the tray", top, 0.1], ["the Bureau man", head(M0), 0.25]] }); },
  // But the Justice Department was already asking questions about: the department's columned front in Washington, two officials big
  // on its top step, the DEPARTMENT OF JUSTICE name cut in the stone band between them at the columns' feet (contact review 3, fault 6:
  // the two men were 7 % tall at the foot of the steps, under the caption; the sign now sits low, so it and the men share the frame)
  justice: (s, f) => { const u = smooth(u01(s, f)), I0 = Cy(CITY.dc - 3.1, 1.8, -4.6), D0 = Cy(CITY.dc + 3.1, 1.8, -4.5);
    return { light: "city", dof: 0, focus: head(I0), shadowR: 120, people: [P("inv", I0, "resolve", 0.25), P("daly", D0, "resolve", -0.25)],
      signs: [{ text: "DEPARTMENT OF JUSTICE", p: Cy(CITY.dc, 2.42, -2.08), w: 4.2, bg: "#e8e4da", fg: "#2a2a2a" }],
      cam: { pos: Cy(CITY.dc - 1.6 + 3.2 * u, 2.7, -13.5), look: Cy(CITY.dc + 0.4 * u, 3.6, 0), fov: 40, roll: 0.008 },
      subjects: [["the sign", Cy(CITY.dc, 2.42, -2.08), 1], ["the investigator", head(I0), 0.25], ["Daly", head(D0), 0.25]] }; },
  // the cartel, and about Arkansas.: the office: the investigator opens the ARKANSAS file
  arkansas: (s, f) => { const I0 = RP(0.4, 0.7), cam = rcam(s, f, I0, [8, -2], 3.9), H = held(cam, I0, "folder", 1.08);
    return room("justice", cam, [P("inv", I0, "nervous", -0.1, { hw: H.hw })], { cards: [H.card], grips: H.grips, subjects: [["the investigator", head(I0), 0.25], ["the file", H.card.p, 0.05]] }); },
  // In 1942, according to a: today: a writer at a table of archive boxes, among filing cabinets
  writer: (s, f) => { const W0 = RP(0.5, 0.45), cam = rcam(s, f, RP(0.2, 0.8), [-12, -2], 4.6, 36), H = held(cam, W0, "memo", 0.9);
    return room("archive", cam, [P("writer", W0, "smile", -0.2, { hw: H.hw })], { cards: [H.card], grips: H.grips, subjects: [["the writer", head(W0), 0.25]] }); },
  // writer who later went through Justice Department files,: close: the old memo in her hands, the department's name on it
  // (contact review 1, fault 14: the memo covered her chin and the pill touched her head): the paper held low (0.9 m) and bigger,
  // the camera back and slid left so she stands right of the pill (x 28)
  files: (s, f) => { const W0 = RP(0.5, 0.45), c0 = rcam(s, f, W0, [10, 2], 3.6, 34, 1.14), r = camRight(c0), cam: Cam = { ...c0, pos: add(c0.pos, -r[0] * 0.7, 0, -r[2] * 0.7), look: add(c0.look, -r[0] * 0.7, 0, -r[2] * 0.7) }, H = held(cam, W0, "memo", 0.9, 1.35);
    return room("archive", cam, [P("writer", W0, "smile", 0, { hw: H.hw })], { closeup: true, cards: [H.card], grips: H.grips, dof: 0.12, focus: H.card.p, subjects: [["the memo", H.card.p, 0.05]] }); },
  // an engineer named George Vitt told investigators that: 1942: the engineer talking, the investigator taking notes
  // (contact review 2, fault 4: the pill sat on the investigator's head, between the two): Vitt steps forward, the investigator back,
  // the aim raised so the crowns sit lower, and the pill slid over Vitt alone
  vitt: (s, f) => { const V0 = RP(-0.5, 0.3), I0 = RP(0.8, 1.2), cam = orbit(s, f, RP(0, 0.7), [-6, 6], [4.5, 4.4], [2.2, 2.2], 36, 1.18), H = held(cam, I0, "notebook", 0.9, 0.8);
    return room("justice", cam, [P("vitt", V0, "talk", 0.4, { hw: [add(V0, 0.35, 1.2, -0.2)] }), P("inv", I0, "resolve", -0.4, { hw: H.hw })], { roomSign: undefined, cards: [H.card], grips: H.grips,
      subjects: [["Vitt", head(V0), 0.25], ["the investigator", head(I0), 0.25]] }); },
  // a worker ordered to destroy the mine's papers had: the plant's yard, years before: a worker with a bundle of the company's papers by a burning barrel
  destroy: (s, f) => { const W0 = YARD(9, -3), DR = YARD(10.4, -2.6), cam = gcam(s, f, YARD(9.6, -2.9), [-12, 0], 4.6, 34);
    return farm("day", cam, [P("worker", W0, "nervous", 0.4, { side: { phase: 0, mirror: true, stand: true, carry: add(W0, -0.45, 1.05, -0.1) } })], { noSigns: true,
      props: [{ k: "drum", p: DR }, { k: "bundle", p: add(W0, -0.45, 0.93, -0.1), s: 0.8 }], fire: flames([add(DR, 0, 0.88, 0), add(DR, 0.12, 0.88, 0.05)], 0.6, f), smoke: smokeFrom([add(DR, 0, 0.6, 0)], f, 0.2, 4),
      subjects: [["the worker", head(W0), 0.25]] }); },
  // hidden them under a building instead.: low by the office shed on its piers: kneeling, he pushes the bundle into the dark gap under it
  // (framing check: the bundle went in right behind the middle pier and started behind his knee): pushed in through the gap between
  // two piers, a little in front of him
  hidden: (s, f) => { const S0 = gF(SHED.x, SHED.z), K = add(S0, 1.5, 0, -0.9), k = smooth(u01(s, f) * 1.3), BU = add(S0, 0.95, 0, -0.5 + 1.2 * k);
    return farm("day", low(s, f, add(S0, 1.1, 0.4, 0), [-22, -10], [4.2, 4.0], [0.5, 0.45], 36), [P("worker", K, "nervous", 0, { side: { phase: 0, mirror: true, stand: true, kneel: true, carry: add(BU, 0, 0.2, -0.1) } })], { noSigns: true,
      props: [{ k: "shed", p: S0 }, { k: "bundle", p: BU }], subjects: [["the worker", add(K, 0, 0.95, 0), 0.25],
        // the papers count until they go into the dark crawl space: hiding them there is what this line says. Radius: the
        // bundle's own half-diagonal (its point sits inside the 0.6 x 0.4 m bundle, whose front face is 0.2 m nearer the lens)
        ...(BU[2] - S0[2] < -0.1 ? [["the papers", add(BU, 0, 0.1, 0), 0.36] as [string, V3, number]] : [])] }); },
  // Vitt also said the rock that Zimmerman's plant had thrown away as waste was: the plant's great grey waste heap fed by its chute, an engineer looking up at it
  waste: (s, f) => { const H0 = gF(HEAP.x, HEAP.z), V0 = add(H0, -6, 0, -11), u = smooth(u01(s, f));
    return farm("day", { pos: add(H0, -4 + 4 * u, 3.0, -24), look: add(H0, 0, 3.0, 0), fov: 40, roll: 0.01 }, [P("vitt", V0, "resolve", 0.4)], { noSigns: true, props: [{ k: "wheap", p: H0 }], subjects: [["the heap", add(H0, 0, 3, 0), 6.5], ["Vitt", head(V0), 0.25]] }); },
  // as waste was rich in diamonds.: close on the heap's foot: he kneels; stones glint in the grey waste
  rich: (s, f) => { const H0 = gF(HEAP.x, HEAP.z), K = add(H0, -3.2, 0, -8.6), gems: St3["gems"] = [];
    for (let i = 0; i < 6; i++) gems.push({ p: add(K, -0.6 + 0.24 * i, 0.03 + 0.02 * (i % 2), 0.35 + 0.15 * Math.sin(i * 2)), s: 0.034, spark: 1.4 });
    const c0 = orbit(s, f, add(K, 0, 0, 0.3), [-10, 6], [4.4, 4.2], [1.7, 1.65], 34, 0.4), r = camRight(c0), cam: Cam = { ...c0, pos: add(c0.pos, r[0] * 0.5, 0, r[2] * 0.5), look: add(c0.look, r[0] * 0.5, 0, r[2] * 0.5) };
    return farm("day", cam, [P("vitt", K, "smile", 0, { side: { phase: 0, mirror: true, stand: true, kneel: true, point: add(K, -0.6, 0.1, 0.35) } })],
      { noSigns: true, props: [{ k: "wheap", p: H0 }], gems, dof: 0.1, focus: add(K, -0.4, 0.1, 0.35), subjects: [["Vitt", add(K, 0, 0.95, 0), 0.25]] }); },
  // A Justice Department lawyer, Thomas Daly,: the lawyer in the department's office
  // (contact review 2, fault 5: the pill touched his head): the aim raised so he stands lower, a gap under the pill
  daly: (s, f) => { const D0 = RP(-0.3, 0.7), cam = orbit(s, f, D0, [-10, -2], [4.5, 4.4], [2.2, 2.2], 36, 1.2);
    return room("justice", cam, [P("daly", D0, "resolve", 0.1)], { roomSign: undefined, subjects: [["Daly", head(D0), 0.25]] }); },
  // wrote that the evidence indicated a secret sabotage deal with Oppenheimer.: closer: he reads his memo through, troubled
  // (MP4 review 1, fault 1: the new DALY'S MEMO pill touched his crown at the end of the push-in): the push ends 0.6 m further back
  memo: (s, f) => { const D0 = RP(-0.3, 0.7), cam = orbit(s, f, D0, [16, 6], [3.4, 3.1], [1.5, 1.5], 34, 1.25), H = held(cam, D0, "memo", 1.08);
    return room("justice", cam, [P("daly", D0, "nervous", 0.2, { low: true, hw: H.hw })], { roomSign: undefined, cards: [H.card], grips: H.grips, subjects: [["Daly", head(D0), 0.25], ["the memo", H.card.p, 0.05]] }); },
  // He pointed to how secretly the mine had been shut,: the closed plant in daylight behind its chained gate, nobody there.
  // (MP4 review 1, fault 2: a lone nervous man with a lantern at the gate at night acted out the unproven secret shutdown and read
  // as the culprit): no person does the deed; the claim stays Daly's, in Roberts' account (the attribution pill over it)
  secretly: (s, f) => { const G0 = gF(GATE.gx, GATE.z), fence: Prop[] = [-15, -5, 9, 19].map((dx) => ({ k: "fence" as const, p: add(G0, dx, 0, 0) }));
    return farm("day", gcam(s, f, add(G0, 0, 0, 2), [-12, -4], 13.0, 40, 2.2, 3.0), [], { closed: true, noSigns: true, noEngine: true,
      props: [...fence, { k: "post", p: add(G0, -2, 0, 0), s: 0.62 }, { k: "post", p: add(G0, 2, 0, 0), s: 0.62 }], subjects: [["the closed plant", Fm(PLANT1.x, 4, PLANT1.z), 4]] }); },
  // and to Arkansas diamonds being sold to a Fifth Avenue firm in New York.: Fifth Avenue: a dealer carrying a small box past its street sign
  fifth: (s, f) => { const tt = t(f - s.a), D0 = walkFlat("dealer", Cy(CITY.fifth + 4, 0, 0)[0], 0.15, -1.4, -0.9, tt, "smile"), SG = Cy(CITY.fifth - 1.8, 0.15, KERB + 0.5); // ahead of where he stops (fault 16: the post ran through his face)
   
    return { light: "city", dof: 0.02, focus: head(D0.p), people: [D0, P("guest3", Cy(CITY.fifth - 4.5, 0.15, -1.0), "neutral", 0, { extra: true })], props: [{ k: "post", p: SG, s: 1.2 }],
      signs: [{ text: "FIFTH AVE", p: add(SG, 0, 3.0, -0.08), w: 1.6, bg: "#2a5a3a", fg: "#f2f2e8" }],
      cam: { pos: Cy(CITY.fifth + 3 - 0.8 * tt, 2.0, -12), look: Cy(CITY.fifth + 2 - 0.8 * tt, 3.6, 0), fov: 38, roll: 0.01 }, subjects: [["the dealer", head(D0.p), 0.25], ["the street sign", add(SG, 0, 3.0, 0), 0.2]] }; },
  // She writes that the lawyers thought it deserved a closer look,: today: the writer at her table writing in her notebook
  shewrites: (s, f) => { const W0 = RP(-0.6, 0.45), cam = rcam(s, f, RP(-0.3, 0.8), [10, 0], 4.2, 36), H = held(cam, W0, "notebook", 1.02);
    return room("archive", cam, [P("writer", W0, "resolve", 0.2, { hw: H.hw })], { cards: [H.card], grips: H.grips, subjects: [["the writer", head(W0), 0.25]] }); },
  // but it never got one.: the 1940s office: the investigator puts the ARKANSAS file away in a drawer
  neverone: (s, f) => { const I0 = RP(-1.4, 2.7), cam = rcam(s, f, RP(-1.2, 2.4), [-14, -4], 3.8, 36), k = smooth(u01(s, f) * 1.4), FP = add(Rm(-1.7, 0, RZ - 0.6), 0, 1.0 - 0.25 * k, 0.1 * k);
    return room("justice", cam, [P("inv", I0, "weary", 0.3, { side: { phase: 0, mirror: true, stand: true, carry: add(FP, 0.15, 0, 0), carry2: add(FP, -0.12, 0, 0) } })], { cards: [{ kind: "folder", p: FP, spin: 0, s: 0.8 }],
      subjects: [["the investigator", head(I0), 0.25]] }); },
  // And the sabotage was never proven.: the archive, wide: the writer puts the lid back on a box
  proven: (s, f) => { const W0 = RP(0.6, 0.45), u = smooth(u01(s, f)), cam: Cam = { pos: Rm(1.8 - 1.2 * u, 1.9, -3.9), look: Rm(0, 1.3, 2), fov: 40, roll: 0.01 };
    return room("archive", cam, [P("writer", W0, "weary", -0.3, { hw: [add(W0, -0.4, 0.95, 0.3), add(W0, -0.2, 0.95, 0.35)] })], { subjects: [["the writer", head(W0), 0.25]] }); },
  // If you want more stories like this one, subscribe.: today's field, low and wide: two diggers on the left third, the right open
  sub2: (s, f) => { const K = gF(6.0, 14), u = u01(s, f), cam: Cam = { pos: Fm(2 - 0.6 * u, 1.15, 4), look: Fm(2 - 0.6 * u, 0.95, 22), fov: 40, roll: -0.006 }, D = digger("vis3", K, (u * 1.4) % 1, cam, false, "smile");
    return farm("today", cam, [D.q, P("vis2", add(K, 2.2, 0, 1.6), "smile", -0.2)], { shovels: [D.sh], holes: [D.hole], subjects: [["digger", head(K), 0.25]] }); },

  // 7 ---- yours to keep ----
  // After the war, the owners found a new way to make money from the field.: the 1950s: a striped ticket stand by the field, an owner at its window
  afterwar: (s, f) => { const S0 = gF(STAND.x, STAND.z), O0 = add(S0, 1.7, 0, -1.8), cam = gcam(s, f, add(S0, 0.8, 0, -1.4), [-18, -6], 7.2, 36, 1.8, 1.4);
    return farm("day", cam, [P("own2", O0, "beam", 0.3, { wave: 1 })], { props: [{ k: "stand", p: S0 }], subjects: [["the owner", head(O0), 0.25]] }); },
  // They charged tourists to dig.: a 1950s family pays at the stand, the boy with a shovel
  tourists: (s, f) => { const S0 = gF(STAND.x, STAND.z), O0 = add(S0, 0.4, 0, -1.6), T1 = add(S0, -0.75, 0, -1.7), T2 = add(S0, -1.8, 0, -1.9), T3 = add(S0, -2.6, 0, -2.0);
    const cam = gcam(s, f, add(S0, -0.9, 0, -1.8), [-5, -16], 5.8, 34), H = swap(cam, O0, T1, "ticket", 1.0, 1.4);
    return farm("day", cam, [P("own2", O0, "smile", -0.3, { hw: [H.a] }), P("t1", T1, "smile", 0.3, { hw: [H.b] }), P("t2", T2, "beam", 0.2), P("t3", T3, "beam", 0.1)], { cards: [H.card], grips: [H.a, H.b],
      props: [{ k: "stand", p: S0 }], shovels: [{ a: add(T3, -0.3, 1.0, -0.2), b: add(T3, -0.5, 0.02, -0.25) }], subjects: [["the tourist", head(T1), 0.25]] }); },
  // In 1972, the state of Arkansas bought the land for: the Short's state official with the deed
  bought72: RS("deed"),
  // $750,000 and: close two-shot: the official hands the state's check to the owner
  // (contact review 1, fault 17: the $750,000 stamp sat on the official's head): pulled back and aimed a little higher, both
  // crowns about 33 % down, a clear gap under the stamp (which ends near 28 %)
  price: (s, f) => { const A0 = gF(-3, 3), O0 = gF(-1.9, 3.05), cam = gcam(s, f, gF(-2.45, 3), [8, -2], 4.2, 34, 1.55, 1.32), H = swap(cam, A0, O0, "check", 1.1, 1.2);
    return farm("day", cam, [P("official", A0, "smile", 0.4, { hw: [H.a] }), P("own2", O0, "beam", -0.4, { hw: [H.b] })], { noHouse: true, cards: [H.card], grips: [H.a, H.b], subjects: [["the official", head(A0), 0.25], ["the check", H.card.p, 0.06]] }); },
  // turned it into Crater of Diamonds State Park.: the Short's park sign
  park: RS("park", (st) => turn(st, 3)),
  // And the rule stayed the same.: the fee booth today: the ranger at its window handing a girl her ticket
  rule: (s, f) => { const R0 = gF(BOOTH.x - 0.4, BOOTH.z - 1.3), K0 = gF(BOOTH.x + 0.6, BOOTH.z - 1.5), cam = gcam(s, f, gF(BOOTH.x, BOOTH.z - 1.4), [0, -10], 4.8, 34), H = swap(cam, R0, K0, "ticket", 0.85, 1.4);
    return farm("today", cam, [P("ranger", R0, "smile", 0.4, { hw: [H.a] }), P("kid", K0, "beam", -0.3, { hw: [H.b] })], { cards: [H.card], grips: [H.a, H.b], subjects: [["the ranger", head(R0), 0.25]] }); },
  // Whatever you find is yours to keep.: close: the girl holds a stone up, delighted
  yours: (s, f) => { const K = gF(2, 12), cam = orbit(s, f, add(K, 0, 0.74, 0), [-16, 0], [2.0, 1.9], [0.06, 0.06], 32, 0), pm = palm(cam, K, 0.64, 0.24, 0.08);
    // (framing check: the YOURS TO KEEP stamp sat on her hair and the farmhouse slid off the left edge): back a little, the stamp higher
    // (framing check 2: aimed 0.2 m higher, the captions ran across her chin): aimed a little lower, so her face sits between the stamp and the captions
    return farm("today", { ...cam, look: add(L3(pm.at, add(K, 0, 0.82, 0), 0.5), 0, -0.05, 0) }, [P("kid", K, "beam", 0, { hw: pm.hw })], { closeup: true, dof: 0.15, focus: pm.at, gems: [{ p: pm.at, s: 0.026, spark: 1.6 }], subjects: [["the girl", head(K, 0.78), 0.2]] }); },
  // The park plows the field from time to time,: a tractor drawing a disc plough across the field, tracking beside it
  plow: (s, f) => { const tt = t(f - s.a), x = 12 - 2.2 * tt, T0 = gF(x, 14), cam: Cam = { pos: Fm(x - 1, 2.0, 4), look: Fm(x - 1.6, 1.4, 14), fov: 38, roll: 0.01 };
    return farm("today", cam, [P("crew2", add(T0, -0.8, 1.35, 0), "smile", 0, { air: true, onBoard: true, noCast: true, side: { phase: 0, mirror: true, sit: true } })], { props: [{ k: "tractor", p: T0, yaw: PI }], subjects: [["the tractor", add(T0, 0, 1.2, 0), 1]] }); },
  // and when heavy rain washes the dirt away,: rain on the field, puddles spreading in the furrows
  rain: (s, f) => { const u = smooth(u01(s, f)), pd: Prop[] = [[-4, 8, 1.6], [3, 12, 2.2], [-9, 15, 1.4], [8, 18, 2.6], [0, 22, 1.8], [-14, 24, 2.4], [12, 9, 1.2]].map(([x, z, r]) => ({ k: "puddle" as const, p: gF(x, z), s: r }));
    return farm("rain", { pos: Fm(-1 + 3 * u, 2.6, -4), look: Fm(1, 0.6, 22), fov: 40, roll: 0.008 }, [], { rain: true, props: pd, subjects: [["the field", gF(0, 15), 3]] }); },
  // diamonds can turn up right on the surface.: low and close on the wet soil: a diamond lying washed clean by a puddle; a visitor kneels to it
  surface: (s, f) => { const G = add(gF(-3, 9), 0, 0.012, 0), K = gF(-5.2, 17);
    return farm("today", low(s, f, G, [-12, 4], [1.5, 1.25], [0.34, 0.28], 40), [P("vis3", K, "beam", 0, { side: { phase: 0, mirror: false, stand: true, kneel: true, point: add(K, 0.5, 0.1, -0.5) } })], { closeup: true, dof: 0.12, focus: G,
      gems: [{ p: G, s: 0.03, spark: 1.5 }], gemShadow: { p: gF(-3, 9), s: 0.03 }, props: [{ k: "puddle", p: gF(-2.4, 9.3), s: 0.5 }], subjects: [["the diamond", G, 0.03]] }); },
  // In 1977, a visitor found: a visitor kneeling in the field, a yellow stone in his fingers
  v77: (s, f) => { const K = gF(-8, 16), hp = add(K, 0.45, 0.82, -0.05);
    return farm("today", gcam(s, f, K, [10, -2], 3.6, 34, 1.1, 0.75), [P("v77", K, "beam", 0, { side: { phase: 0, mirror: false, stand: true, kneel: true, carry: hp, carry2: add(hp, -0.07, -0.06, 0) } })],
      { noHouse: true, gems: [{ p: add(hp, 0, 0.04, -0.03), s: 0.028, spark: 1.2, yellow: true }], subjects: [["the visitor", add(K, 0, 0.95, 0), 0.25]] }); },
  // a 4.25-carat canary-yellow diamond.: waist-up (gemUp): the yellow stone in his hand beside his shoulder
  canary: (s, f) => { const H0 = gF(-8, 16), G = gemUp(s, f, H0, [-22, 6], 0.055);
    return farm("today", G.cam, [P("v77", H0, "beam", 0, { hw: G.hw })], { noHouse: true, closeup: true, dof: 0.2, focus: G.at, grips: G.grips,
      gems: [{ p: G.at, s: 0.055, spark: 1.4, yellow: true }], subjects: [["the visitor", head(H0), 0.25], ["the stone", G.at, 0.055]] }); },
  // In 1993, Hillary Clinton wore it in a ring to: the ball: a woman in a violet gown holding the open ring box at her chest,
  // the ring in it (contact review 1, fault 20: the pill sat on her hair, and the ring lay low in the caption band): framed
  // waist-up like the gem close-ups, her crown well under the pill, the box in both hands above the captions
  ring: (s, f) => { const C0 = Bl(0.2, 0, 2.4), G = gemUp(s, f, C0, [-8, 4], 0.19, true, 1, 1.28, 1.0), rb = add(G.at, 0, -0.06, 0);
    return { light: "ball", dof: 0.14, focus: G.at, closeup: true, people: [P("clinton", C0, "smile", 0, { hw: G.hw }), P("guest1", Bl(2.8, 0, 6), "smile", 0, { extra: true }), P("guest2", Bl(-2.2, 0, 7), "smile", 0, { extra: true })],
      props: [{ k: "ringbox", p: rb, s: 2.6 }, { k: "ring", p: add(rb, 0, 0.11, 0), s: 3.2 }], grips: G.grips,
      glows: BALLGLOW(), cam: G.cam, key: Bl(0, 6, 0), subjects: [["the woman", head(C0), 0.25], ["the ring", add(rb, 0, 0.11, 0), 0.04]] }; },
  // her husband's inaugural ball.: the ballroom wide: couples, chandeliers, red drapes
  ball: (s, f) => { const u = smooth(u01(s, f)), ppl: Person3[] = [];
    const pairs: [string, string, number, number][] = [["guest1", "guest2", -5, 4], ["guest3", "clinton", 1, 6], ["law1", "law2", 6, 3], ["official", "strawn", -2, 10], ["inv", "mom", 8, 10]];
    pairs.forEach(([a, b, x, z], i) => { const sw = 0.25 * Math.sin(f * 0.08 + i); ppl.push(P(a, Bl(x - 0.4 + sw, 0, z), "smile", 0, { side: { phase: 0, mirror: false, stand: true }, extra: true }), P(b, Bl(x + 0.4 + sw, 0, z), "smile", 0, { side: { phase: 0, mirror: true, stand: true }, extra: true })); });
    return { light: "ball", dof: 0.02, focus: Bl(0, 1.5, 6), people: ppl, glows: BALLGLOW(), cam: { pos: Bl(-6 + 10 * u, 3.4, -12), look: Bl(1, 2.2, 8), fov: 44, roll: 0.01 }, key: Bl(0, 6, 0), subjects: [["the couples", Bl(1, 1.5, 6), 2]] }; },
  // In 1990, a local woman named Shirley: a local woman digging the field
  strawn: (s, f) => { const K = gF(9, 20), cam = gcam(s, f, add(K, -0.4, 0, 0), [6, -6], 4.4, 34, 1.45, 1.05), D = digger("strawn", K, (u01(s, f) * 1.3) % 1, cam, false, "smile");
    return farm("today", cam, [D.q], { shovels: [D.sh], holes: [D.hole], subjects: [["Strawn", head(K), 0.25]] }); },
  // Strawn found a stone that was cut into one: she holds the stone up, beaming
  found90: (s, f) => { const K = gF(9, 20), cam = gcam(s, f, K, [-12, -2], 3.9, 34, 1.6, 1.25), pm = palm(cam, K, 1.35, 0.3, 0.18);
    return farm("today", cam, [P("strawn", K, "beam", 0.3, { hw: pm.hw })], { gems: [{ p: pm.at, s: 0.024, spark: 1.4 }], subjects: [["Strawn", head(K), 0.25], ["the stone", pm.at, 0.03]] }); },
  // of the most perfect diamonds ever graded.: a grader at a jeweller's counter studying a cut stone through a loupe
  graded: (s, f) => { const J0 = RP(0, 2.0), cam = rcam(s, f, RP(0, 1.5), [-8, 4], 3.0, 34, 1.3), G = Rm(0.05, 1.32, 1.35);
    return room("jeweler", cam, [P("exp2", J0, "smile", 0, { hw: [add(G, 0.06, -0.03, 0.04), add(G, -0.08, 0.04, 0.1)] })], { gems: [{ p: G, s: 0.03, spark: 1.6 }], props: [{ k: "loupe", p: add(G, -0.08, 0.06, 0.1), s: 1.4 }],
      dof: 0.15, focus: G, subjects: [["the grader", head(J0), 0.25], ["the stone", G, 0.03]] }); },
  // And in 2015, a woman visiting from Colorado, Bobbie Oskarson,: a woman in a blue rain jacket walking the wet, muddy field
  oskarson: (s, f) => { const q = walkOn("oskar", 6, 11, -0.8, t(f - s.a), "smile"), u = smooth(u01(s, f));
    return farm("today", { pos: add(gF(6, 11), -1.6 * u * 3 + 0.6, 1.6, -5.2), look: add(gF(6, 11), -1.6 * u * 3 + 0.8, 1.2, 0), fov: 34, roll: 0.01 }, [q],
      { props: [[3, 12, 1.4], [8, 13, 1.8], [-1, 14, 1.2]].map(([x, z, r]) => ({ k: "puddle" as const, p: gF(x, z), s: r })), subjects: [["Oskarson", head(q.p), 0.25]] }); },
  // picked up a stone in the mud she thought was quartz.: low: kneeling at a muddy puddle, she picks out a pale stone
  mud: (s, f) => { const K = gF(1, 12.4), k = smooth((u01(s, f) - 0.3) / 0.4), hp = L3(add(K, -0.5, 0.05, -0.1), add(K, -0.42, 0.75, -0.08), k);
    return farm("today", orbit(s, f, K, [-2, -14], [3.4, 3.2], [1.05, 1.0], 34, 0.7), [P("oskar", K, "smile", 0, { side: { phase: 0, mirror: true, stand: true, kneel: true, carry: hp, carry2: add(hp, 0.08, -0.06, 0) } })],
      { props: [{ k: "puddle", p: add(K, -0.6, 0, 0), s: 0.8 }], gems: [{ p: add(hp, 0, 0.035, -0.03), s: 0.026, spark: 0.4 }], dof: 0.12, focus: hp, subjects: [["Oskarson", add(K, 0, 0.95, 0), 0.25]] }); },
  // It was an 8.52-carat diamond.: waist-up (gemUp): the stone in her hand beside her shoulder, catching the light
  carat852: (s, f) => { const H0 = gF(1, 12.4), G = gemUp(s, f, H0, [30, 16], 0.06, false, -1);
    return farm("today", G.cam, [P("oskar", H0, "beam", 0, { hw: G.hw })], { closeup: true, dof: 0.2, focus: G.at, grips: G.grips,
      gems: [{ p: G.at, s: 0.06, spark: 1.4 }], subjects: [["Oskarson", head(H0), 0.25], ["the stone", G.at, 0.06]] }); },
  // She named it Esperanza.: medium: she holds it up, beaming
  esperanza: (s, f) => { const H0 = gF(1, 12.4), cam = gcam(s, f, H0, [-14, -2], 3.8, 34, 1.6, 1.25), pm = palm(cam, H0, 1.4, 0.3, 0.2);
    return farm("today", cam, [P("oskar", H0, "beam", 0.3, { hw: pm.hw })], { gems: [{ p: pm.at, s: 0.03, spark: 1.6 }], subjects: [["Oskarson", head(H0), 0.25]] }); },
  // Visitors have now found more than 37,000 diamonds here.: high and wide over the park: visitors digging all over the field
  found37: (s, f) => { const u = u01(s, f), cam: Cam = { pos: Fm(-30 + 14 * smooth(u), 16, -22), look: Fm(2, 0, 18), fov: 42, roll: 0.01 };
    const ppl: Person3[] = [], sh: St3["shovels"] = [], hl: St3["holes"] = [];
    CROWD.forEach(([w, x, z, r], i) => { const D = digger(w, gF(x, z), (u * 1.3 + i * 0.27) % 1, cam, r, "smile"); ppl.push({ ...D.q, extra: true }); sh.push(D.sh); hl.push(D.hole); });
    return farm("today", cam, ppl, { shovels: sh, holes: hl, shadowR: 90, subjects: [["the field", gF(0, 18), 4]] }); },

  // 8 ---- what lies deeper ----
  // And the mining companies never stopped wondering: two company men in suits at the field's edge today, looking out over it
  wonder: (s, f) => { const A0 = gF(-14, -4.5), B0 = gF(-12.9, -4.6), cam = gcam(s, f, gF(-13.4, -4.5), [-160, -172], 5.0, 34);
    return farm("today", cam, [P("law3", A0, "resolve", 0.2, { heading: 0 }), P("law1", B0, "smile", -0.2, { heading: 0 })], { subjects: [["man 1", head(A0), 0.25], ["man 2", head(B0), 0.25]] }); },
  // what lies deeper down.: the cut-open ground again: the camera sinks down the pipe toward the dark
  deeper: (s, f) => { const u = smooth(u01(s, f));
    return { light: "pipe", dof: 0, focus: Pp(0, -80, 0), shadowR: 260, people: [P("law3", Pp(-6, 0, 5), "smile", 0, { extra: true })],
      // (the subject is the stretch of pipe in view: the camera sinks down it)
      cam: { pos: Pp(-12, 4 - 90 * u, -120), look: Pp(0, -20 - 90 * u, 0), fov: 44, roll: -0.01 }, subjects: [["the pipe", Pp(0, -20 - 90 * u, 0), 20]] }; },
  // In the 1990s, they were allowed to drill test: drill rigs standing on the field, their crews at them
  rigs: (s, f) => { const u = smooth(u01(s, f)), R1 = gF(RIGS[0][0], RIGS[0][1]), C1 = add(R1, 2.0, 0, -2.6), C2 = add(R1, -3.2, 0, -2.4);
    return farm("today", { pos: add(R1, 0.5 - 3 * u, 3.2, -18), look: add(R1, -5.5 - 1.5 * u, 4.5, 4), fov: 40, roll: 0.01 }, [P("crew1", C1, "resolve", 0.2), P("crew2", C2, "smile", -0.2)], { noPark: true,
      props: RIGS.map(([x, z, y]) => ({ k: "rig" as const, p: gF(x, z), yaw: y })), subjects: [["rig", add(R1, 0, 5, 0), 2], ["crew 1", head(C1), 0.25]] }); },
  // holes and run the rock through a plant.: the steel test plant beside the field, a geologist and a crewman by it
  testplant: (s, f) => { const T0 = gF(TPLANT.x, TPLANT.z), G0 = add(T0, -6, 0, -7), C0 = add(T0, -7.2, 0, -7.4), u = smooth(u01(s, f));
    return farm("today", { pos: add(T0, -7 + 2 * u, 3.0, -22), look: add(T0, 0.5 + 1 * u, 4.2, 0), fov: 40, roll: 0.01 }, [P("geo90", G0, "resolve", 0.3), P("crew1", C0, "smile", 0.2)], { noPark: true,
      props: [{ k: "tplant", p: T0 }], subjects: [["the plant", add(T0, 0, 5, 0), 3], ["geologist", head(G0), 0.25]] }); },
  // The holes mapped the old volcano: close: the geologist holds up a core box of grey rock from the holes
  cores: (s, f) => { const G0 = gF(TPLANT.x - 6, TPLANT.z - 7), cam = gcam(s, f, G0, [20, 6], 3.4, 34, 1.5, 1.15), cb = add(G0, 0, 1.0, -0.3);
    return farm("today", cam, [P("geo90", G0, "resolve", 0, { hw: [add(cb, -0.62, 0.05, 0), add(cb, 0.62, 0.05, 0)] })], { noPark: true, props: [{ k: "cores", p: cb, yaw: 0 }], subjects: [["geologist", head(G0), 0.25], ["the cores", cb, 0.4]] }); },
  // hundreds of feet down.: the pipe cut open, the drill holes running down into it
  holes: (s, f) => { const u = smooth(u01(s, f)), dr: Prop[] = [-20, -8, 4, 16].map((x, i) => ({ k: "drill" as const, p: Pp(x, 0, -0.6), s: 70 + 20 * (i % 2) }));
    return { light: "pipe", dof: 0, focus: Pp(0, -50, 0), shadowR: 260, props: dr, people: [P("geo90", Pp(10, 0, 4), "smile", 0, { extra: true })],
      cam: { pos: Pp(14 - 20 * u, -40 - 20 * u, -150), look: Pp(0, -50 - 10 * u, 0), fov: 42, roll: 0.01 }, subjects: [["the pipe", Pp(0, -60, 0), 20]] }; },
  // But the tests found too few diamonds to pay. Again.: at the test plant, the geologist and the crew, weary, an almost empty tray
  toofew: (s, f) => { const T0 = gF(TPLANT.x, TPLANT.z), G0 = add(T0, -9, 0, -8), C0 = add(T0, -7.8, 0, -8.2), cam = gcam(s, f, add(T0, -8.4, 0, -8.1), [4, 14], 5.6, 34), H = swap(cam, G0, C0, "ledger", 1.05);
    return farm("today", cam, [P("geo90", G0, "weary", 0.4, { hw: [H.a] }), P("crew2", C0, "sad", -0.4, { hw: [H.b] })], { noPark: true, cards: [H.card], grips: [H.a, H.b], props: [{ k: "tplant", p: T0 }],
      subjects: [["geologist", head(G0), 0.25], ["the ledger", H.card.p, 0.05]] }); },
  // Soon after, Arkansas banned commercial mining tests at the: a hearing room: officials at their tables, one holding up the order
  banned: (s, f) => { const L1 = RP(-1.4, 2.4), L2 = RP(0, 2.5), L3p = RP(1.4, 2.4), cam = rcam(s, f, RP(0, 1.8), [-6, 6], 5.0, 36, 1.35), H = held(cam, L2, "letter", 0.91); // below his chin (contact review 2, fault 7)
    return room("hearing", cam, [P("law1", L1, "firm", 0.2), P("law2", L2, "firm", 0, { hw: H.hw }), P("law3", L3p, "firm", -0.2)], { cards: [H.card], grips: H.grips, subjects: [["official", head(L2), 0.25]] }); },
  // park for 20 years,: today's field with its park sign and diggers, from the road
  twenty: (s, f) => { const u = smooth(u01(s, f)), ppl = CROWD.slice(0, 4).map(([w, x, z]) => P(w, gF(x, z), "smile", 0, { extra: true }));
    return farm("today", { pos: Fm(PSIGN.x + 4 - 3 * u, 2.2, PSIGN.z - 13), look: Fm(PSIGN.x + 1 - 3 * u, 2.0, PSIGN.z + 10), fov: 40, roll: 0.01 }, ppl, { noHouse: true, subjects: [["the sign", Fm(PSIGN.x, PSIGN.y, PSIGN.z), 1]] }); },
  // and lawmakers later made that ban permanent.: the State Capitol's steps, lawmakers coming down them
  // (framing check: they stood 0.3 m up in the air in front of the bottom step, which begins at -8.5): on the front walk, the
  // aim lowered as much, so they keep their place in the frame
  lawmakers: (s, f) => { const u = smooth(u01(s, f)), L1 = Cy(CITY.capitol - 1.2, 0.04, -9), L2 = Cy(CITY.capitol, 0.04, -9.3), L3p = Cy(CITY.capitol + 1.3, 0.04, -9);
    return { light: "city", dof: 0, focus: Cy(CITY.capitol, 14, 0), shadowR: 160, people: [P("law1", L1, "smile", 0.2, { extra: true }), P("law2", L2, "smile", 0, { extra: true }), P("law3", L3p, "smile", -0.2, { extra: true })],
      cam: { pos: Cy(CITY.capitol + 3 - 6 * u, 1.9, -17.5), look: Cy(CITY.capitol, 2.24, -9), fov: 38, roll: 0.008 }, // (the capitol is measured at its columned front, which fills the frame; the dome stays above it at this distance, Crater long #139)
      subjects: [["the capitol", Cy(CITY.capitol, 6, -0.5), 6]] }; },

  // 9 ---- the farmer ----
  // As for Huddleston, later stories said the farmer threw his fortune away.: old men on the store porch telling the story, one laughing
  stories: (s, f) => { const c = gF(STORE.x + 1, STORE.z - 3), cam = gcam(s, f, c, [10, -4], 5.0, 34);
    return farm("day", cam, [P("fs6", add(c, 1.1, 0, 0), "laugh", -0.4, { wave: 1 }), P("mauney", add(c, 0, 0, 0.2), "smile", 0.1), P("fs1", add(c, -1.1, 0, 0), "sly", 0.4)], { subjects: [["the storyteller", head(add(c, 1.1, 0, 0)), 0.25]] }); },
  // Historians who checked the: today, the county office: a historian reading an old deed
  records: (s, f) => { const H0 = RP(0.2, 0.7), cam = rcam(s, f, H0, [-8, 2], 4.0), H = held(cam, H0, "deed06", 1.05);
    return room("county", cam, [P("hist", H0, "smile", -0.1, { hw: H.hw })], { cards: [H.card], grips: H.grips, subjects: [["the historian", head(H0), 0.25]] }); },
  // put most of the money into land,: Huddleston, older, buying another farm at its fence: the deed into his hands
  land: (s, f) => { const H0 = gF(-40, 30), S0 = gF(-41.15, 30.1), cam = gcam(s, f, gF(-40.6, 30), [14, 2], 5.0, 34), D1 = swap(cam, S0, H0, "deed06", 1.06);
    return farm("day", cam, [P("hudold", H0, "smile", 0.3, { hw: [D1.b] }), P("fs6", S0, "smile", -0.3, { hw: [D1.a] })], { cards: [D1.card], grips: [D1.a, D1.b], subjects: [["Huddleston", head(H0), 0.25]] }); },
  // moved his family to a bigger town and bought a car.: in town, Huddleston in a suit beside his new car, his wife with him
  car: (s, f) => { const CP = gF(HOTEL.x + 2, HOTEL.z - 14), H0 = add(CP, -1.0, 0, -1.6), W0 = add(CP, 0.2, 0, -1.7), cam = orbit(s, f, add(CP, -0.4, 0, -1.2), [-26, -12], [7.4, 7.0], [1.3, 1.3], 36, 1.4);
    return farm("day", cam, [P("hudsuit", H0, "beam", 0.2), P("wife", W0, "smile", -0.2)], { props: [{ k: "car", p: CP, yaw: 0.05 }], goods: ["hotel"], subjects: [["Huddleston", head(H0), 0.25], ["the car", add(CP, 0, 1.2, 0), 1.1]] }); },
  // Then the Depression came,: his land dried and cracked; he stands in it, weary
  depression: (s, f) => { const D0 = gF(DRY.x, DRY.z), H0 = add(D0, 1.5, 0, -1), u = smooth(u01(s, f));
    return farm("day", { pos: add(D0, 5 - 3 * u, 2.4, -10), look: add(D0, -1, 1.2, 0), fov: 38, roll: 0.01 }, [P("hudold", H0, "weary", 0.2)], { props: [{ k: "crack", p: D0, s: 6 }, { k: "crack", p: add(D0, 6, 0, 4), s: 4 }], subjects: [["Huddleston", head(H0), 0.25]] }); },
  // and he gave up nearly all of his land.: the county office: he hands his deeds back over the counter, sad
  gaveup: (s, f) => { const H0 = RP(-0.55, 0.7), C0 = RP(0.55, 0.7), cam = rcam(s, f, RP(0, 0.7), [8, -4], 4.4), D1 = swap(cam, H0, C0, "deed", 1.05);
    return room("county", cam, [P("hudold", H0, "sad", 0.4, { hw: [D1.a] }), P("clerk", C0, "weary", -0.4, { hw: [D1.b] })], { cards: [D1.card], grips: [D1.a, D1.b], subjects: [["Huddleston", head(H0), 0.25]] }); },
  // He died in 1941,: a country graveyard: his headstone, HUDDLESTON, 1941, flowers; his widow standing by it
  died: (s, f) => { const S0 = gv(0, 0), W0 = gv(1.4, -0.6), cam = gcam(s, f, gv(0.6, -0.3), [-10, 2], 4.2, 34, 1.4, 1.0);
    return farm("day", cam, [P("wife", W0, "sad", -0.4)], { props: [{ k: "headstone", p: S0 }, { k: "flowers", p: add(S0, 0, 0, -0.45) }, { k: "stones", p: gv(-6, 2) }], subjects: [["the headstone", add(S0, 0, 0.8, 0), 0.4], ["his widow", head(W0), 0.25]] }); },
  // and he's buried 3 miles from the diamond field.: the graveyard wide among the trees, low hills
  buried: (s, f) => { const u = smooth(u01(s, f)), S0 = gv(0, 0);
    return farm("day", { pos: add(S0, 6 - 6 * u, 3.0, -16), look: add(S0, -1, 1.2, 2), fov: 38, roll: 0.01 }, [P("wife", gv(1.4, -0.6), "sad", -0.4, { extra: true })], { props: [{ k: "headstone", p: S0 }, { k: "flowers", p: add(S0, 0, 0, -0.45) }, { k: "stones", p: gv(-6, 2) }, { k: "stones", p: gv(4, 3) }],
      subjects: [["the headstone", add(S0, 0, 0.8, 0), 0.4]] }); },
  // Bad luck, or sabotage?: the morning after, father and son facing the camera in front of their burnt plant, dismayed.
  // (MP4 review 1, note: Austin was a faceless, back-turned dark figure alone at night by the ruin, under "sabotage?", and read as
  // the culprit): both victims together in daylight, faces to the lens, the smoking ruin behind them
  badluck: (s, f) => { const A0 = YARD2(-1.6, -3), H0 = YARD2(-2.8, -3.2), cam = gcam(s, f, YARD2(-1.2, -3), [-18, -10], 6.6, 38, 1.7, 1.75);
    return farm("day", cam, [P("austin", A0, "sad", -0.15), P("howard", H0, "nervous", 0.25)], { plants: ["whole", "burnt"], noSigns: true, noEngine: true,
      smoke: smokeFrom([Fm(PLANT2.x, 4, PLANT2.z + 3)], f, 0.5, 4), subjects: [["Austin", head(A0), 0.25], ["Howard", head(H0), 0.25], ["the ruin", Fm(PLANT2.x, 4, PLANT2.z), 4]] }); },
  // Either way, the companies lost.: the Short's manager with the LOSS ledger, seen again further back
  lost2: RS("company", (st) => far(st, 1.25)),
  // And the farmer's field ended up belonging to anyone with a shovel.: today's field full of diggers; the camera cranes up and back
  shovel: (s, f) => { const u = clamp01((f - s.a) / (s.b - s.a - 240)), cam: Cam = { pos: Fm(-6 + 6 * smooth(u), 2.2 + 18 * smooth(u), -6 - 12 * smooth(u)), look: Fm(0, 0.5, 16), fov: 40, roll: 0.01 };
    const ppl: Person3[] = [], sh: St3["shovels"] = [], hl: St3["holes"] = [];
    CROWD.forEach(([w, x, z, r], i) => { const D = digger(w, gF(x * 0.6, z * 0.7), ((f - s.a) / 50 + i * 0.27) % 1, cam, r, "smile"); ppl.push({ ...D.q, extra: true }); sh.push(D.sh); hl.push(D.hole); });
    // (framing check: her head sat in the caption band; the crane ends on a wide where nobody is big, by design): she stands
    // a little further in, an extra of the closing wide
    ppl.push(P("kid", gF(-2, 6), "beam", 0, { extra: true })); return farm("today", cam, ppl, { shovels: sh, holes: hl, noHouse: false, shadowR: 80, subjects: [["the girl", head(gF(-2, 6), 1.1), 0.2]] }); },
};
const rr = (k: number) => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const BALLGLOW = () => [[-8, 0], [8, 0], [0, 8], [-8, 12], [8, 12]].map(([x, z]) => ({ p: Bl(x, BALL.h - 1.6, z), s: 2.4 }));
void HALL; void CUT; void Bl;

/** the thumbnail background: the fiery-eye close-up, held at its middle */
SS.thumb = () => { const k = SHOTS.find((x) => x.g === "fiery")!; return SS.fiery(k, Math.round((k.a + k.b) / 2)); };
// Long-form thumbnail concepts 2 and 3 (Dec 31, 2026; PRODUCTION.md "Long-form title and thumbnail"): a story shot held at one frame.
const heldAt = (g: string, u: number) => { const k = SHOTS.find((x) => x.g === g)!; return SS[g](k, Math.round(k.a + u * (k.b - k.a))); };
/** 2: Bobbie Oskarson holding up her 8.52-carat diamond */
SS.thumb2 = () => heldAt("carat852", 0.5);
/** 3: two diamond plants on fire at night, two men watching (January 1919) */
SS.thumb3 = () => heldAt("fires", 0.5);
export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = SS;
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, loop = s.g === "open" ? clamp01(f / 20) : 1, sw = SHAKE.sway * 0.0032 * Math.min(d, 60) * loop;
  return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
/** a sideways blur on the cuts that whip (place changes) */
const WHIP = new Set(["newyork", "safrica", "pipe", "night19", "war", "london", "justice", "fifth", "ring", "lawmakers", "died"]);
export const whipAt = (s: ShotDef, f: number) => (WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0);

// ---------------- name pills and stamps (16:9: at the top of the frame; captions at the bottom) ----------------
/** x: the label's centre across the frame in % (default 50); solid: a stamp that is opaque from its first frame and pops in
 *  from 1.25x, not 2x (contact review 1: a 2x see-through pop-in sat under the chapter tag); subSize: the pill's second line in px */
export type Item = { /* a solid pill is at full size from its first frame (a label carried across cuts) */ key: string; kind: "stamp" | "pill" | "call"; text: string; sub?: string; f0: number; f1: number; y: number; x?: number; solid?: boolean; subSize?: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const S0 = (g: string) => SHOTS.find((x) => x.g === g)!.a;
const ROBERTS_SUB = "writer · her account of Justice Dept. files";
const DARK = "#2a2230", RED = "#c0302a", GREEN = "#2e6a3e";
/** a pill from a word (or its shot's start) to the end of a shot */
const pill = (key: string, text: string, sub: string | undefined, f0: number, g: string, size = 60): Item => ({ key, kind: "pill", text, sub, f0, f1: B(g), y: 18, size, subSize: 58 });
const stamp = (key: string, text: string, f0: number, g: string, bg = DARK, rot = -3, size = 110): Item => ({ key, kind: "stamp", text, f0, f1: B(g), y: 18, rot, bg, fg: "#ffffff", size });
export const ITEMS = (): Item[] => ([
  pill("ark", "ARKANSAS", undefined, S0("open") + 6, "open"),
  stamp("60y", "60+ YEARS", W(1, "60"), "before", DARK, 3),
  pill("ford0", "HENRY FORD", undefined, S0("ford0") + 4, "ford0"),
  pill("doj0", "U.S. JUSTICE DEPARTMENT", undefined, W(3, "justice"), "lawyer0", 54),
  stamp("1905", "1905", W(4, "1905,"), "rough", DARK, -3, 120),
  // (the 58 px sub line made the pill taller: slid right, clear of the chapter tag)
  { ...pill("hud", "JOHN WESLEY HUDDLESTON", "farmer", W(4, "john"), "farmer", 58), x: 58 },
  stamp("243", "243 ACRES", W(4, "243"), "buy05", GREEN, 3),
  // (contact review 2, fault 1: the $2,000 stamp landed on this pill): the pill ends where the stamp starts
  { ...pill("pike", "PIKE COUNTY, ARKANSAS", undefined, W(4, "pike"), "murf", 54), f1: Math.min(W(4, "$2,000."), B("murf") - 40) },
  stamp("2000", "$2,000", W(4, "$2,000."), "murf", GREEN, -3, 120),
  stamp("1906", "AUGUST 1906", W(6, "august"), "hot", DARK, -3),
  pill("fiery", "\"A FIERY EYE\"", undefined, W(7, "fiery"), "fiery", 62),
  pill("lr", "LITTLE ROCK", undefined, W(9, "little"), "jeweler"),
  pill("ny", "NEW YORK", undefined, W(9, "new"), "newyork"),
  stamp("real", "REAL DIAMONDS", W(9, "real"), "answer", GREEN, 3),
  pill("sa", "SOUTH AFRICA", undefined, S0("safrica") + 3, "safrica"),
  pill("vp", "VOLCANIC PIPE", undefined, W(11, "volcanic"), "pipe"),
  { ...stamp("100m", "100 MILLION YEARS", W(11, "100"), "ancient", DARK, -3, 86), y: 16 },
  stamp("36000", "$36,000", W(12, "$36,000,"), "sell", GREEN, 3, 130),
  pill("reyburn", "SAMUEL REYBURN", "Little Rock banker", W(12, "samuel"), "reyburn"),
  pill("boom", "MURFREESBORO", "boom town", S0("boom") + 3, "boom"),
  { ...pill("mauney", "MILLARD MAUNEY", "local landowner", W(14, "millard"), "mauney"), x: 54 },
  // (contact review 1, fault 5: the pill said South Africa over the Arkansas town): names the town shown; higher, off the HOTEL sign
  { ...pill("kimar", "KIMBERLEY, ARKANSAS", "after South Africa's diamond city", W(14, "after"), "kimb", 60), y: 14 },
  // (contact review 3, fault 4: the stamp came down on the auctioneer's hat): higher, and a small pop-in
  { ...stamp("1909", "JANUARY 1909", W(15, "january"), "lotsale", DARK, -3), y: 14, solid: true },
  pill("adc", "ARKANSAS DIAMOND COMPANY", "Reyburn's group", W(18, "reyburn's"), "adc", 54),
  pill("fuller", "JOHN FULLER", "engineer", W(18, "john"), "fuller"),
  pill("debeers", "DE BEERS", "South Africa", W(18, "de"), "debeers"),
  stamp("1912", "1912", W(19, "1912"), "closed12", DARK, 3, 120),
  pill("millar", "AUSTIN & HOWARD MILLAR", "father and son", W(20, "austin"), "millars", 56),
  // (contact review 1, fault 9: the chapter tag "4 FIRE IN THE NIGHT" is up through the whole shot, top-left at x 1-21 %): the
  // stamp sits right of it, solid from its first frame
  { ...stamp("1919", "JANUARY 1919", W(21, "january"), "night19", DARK, -3), x: 62, solid: true },
  stamp("noproof", "NO PROOF", W(23, "no"), "noproof", RED, 3),
  stamp("arson", "ARSON?", W(23, "arson."), "arson", RED, -3),
  pill("zimm", "STANLEY ZIMMERMAN", undefined, W(24, "stanley"), "zimmerman"),
  stamp("hopeless", "HOPELESS", W(25, "hopeless."), "hopeless", RED, -3),
  // (contact review 1, fault 10: the stamp sat on Basham's cap): left of his head over the wall, right of the chapter tag, gone when
  // his name pill comes up
  { ...stamp("1924", "1924", W(26, "1924,"), "basham", DARK, 3, 120), x: 36, solid: true, f1: W(26, "wesley") - 4 },
  pill("basham", "WESLEY BASHAM", undefined, W(26, "wesley"), "basham"),
  pill("40ct", "40 CARATS", undefined, W(26, "40-carat"), "dug", 70),
  pill("unclesam", "UNCLE SAM", undefined, W(26, "uncle"), "unclesam", 70),
  stamp("biggest", "BIGGEST IN THE U.S.", W(26, "biggest"), "biggest", GREEN, -3, 96),
  pill("ford", "HENRY FORD", undefined, W(28, "henry"), "ford"),
  pill("1m", "OVER $1 MILLION", "reported offer", W(28, "million"), "offer", 64),
  stamp("1932", "1932", W(29, "1932,"), "stopped", DARK, -3, 120),
  // (contact review 1, fault 12: the chapter tag "6 THE INVESTIGATION" covered the stamp's corner): right of the tag
  { ...stamp("ww2", "WORLD WAR 2", W(30, "world"), "war", DARK, 3), x: 60, solid: true },
  // (contact review 2, fault 8): LONDON over the sky right of the clock tower; OPPENHEIMER over him alone (he walks at x ~36 %)
  { ...pill("london", "LONDON", undefined, W(31, "london,"), "london"), f1: W(31, "ernest"), x: 72 },
  { ...pill("oppen", "ERNEST OPPENHEIMER", "De Beers", W(31, "ernest"), "london"), x: 36 },
  stamp("4344", "1943-1944", W(32, "1943"), "bureau", DARK, -3),
  { ...stamp("32", "32 DIAMONDS", W(32, "32"), "found32", GREEN, 3), x: 74 },
  // (MP4 review 1, fault 1: the writer was never named, so "She writes" pointed at no one): her name pill where the voice says
  // "a writer", and again at "She writes"
  { ...pill("roberts1", "JANINE ROBERTS", ROBERTS_SUB, S0("files"), "files"), y: 14, solid: true },
  { ...pill("vitt", "GEORGE VITT", "engineer", W(34, "george"), "vitt"), x: 60.5 },
  stamp("1942", "1942", W(34, "1942,"), "writer", DARK, 3, 120),
  // (contact review 1, fault 15: Vitt's claims were acted out as plain events): each acted shot carries the attribution, one
  // item per shot (a label ends with its shot), right of the action. (MP4 review 1, fault 1: the sub named no one): "in Roberts'
  // account", her full name pill having come up two shots before; "in Janine Roberts' account" made the pill too wide and it
  // landed on Vitt's head in #97 and #99
  ...(["destroy", "hidden", "waste", "rich"] as const).map((g): Item => ({ ...pill("claim-" + g, "VITT'S CLAIM", "in Roberts' account", S0(g), g, 66), x: 76, solid: g !== "destroy" })),
  pill("daly", "THOMAS DALY", "Justice Department lawyer", W(36, "thomas"), "daly"),
  // (MP4 review 1, fault 1: Daly's memo shots carried no attribution and played as fact): one pill per shot, solid so it reads as
  // one label across the cuts; on Fifth Avenue it gives way to the street's name pill, which keeps the attribution
  ...(["memo", "secretly", "fifth"] as const).map((g): Item => ({ ...pill("dalymemo-" + g, "DALY'S MEMO", "in Janine Roberts' account", S0(g), g), y: 14, solid: true, ...(g === "fifth" ? { f1: W(37, "fifth") } : {}) })),
  { ...pill("fifth", "FIFTH AVENUE", "in Janine Roberts' account", W(37, "fifth"), "fifth"), y: 14, solid: true },
  { ...pill("roberts2", "JANINE ROBERTS", ROBERTS_SUB, S0("shewrites"), "shewrites"), y: 14, solid: true },
  stamp("never", "NEVER PROVEN", W(38, "never"), "proven", DARK, -3),
  stamp("1972", "1972", W(41, "1972,"), "bought72", DARK, 3, 120),
  stamp("750", "$750,000", W(41, "$750,000"), "price", GREEN, -3, 120),
  // (framing check: it came down on the girl's hair): higher, opaque from its first frame
  { ...stamp("keep", "YOURS TO KEEP", W(42, "yours"), "yours", GREEN, 3, 100), y: 13, solid: true },
  // (contact review 1, fault 18: the stamp sat on the visitor's cap): right of his head, over the field
  { ...stamp("1977", "1977", W(44, "1977,"), "v77", DARK, -3, 120), x: 72 },
  pill("425", "4.25 CARATS", "canary yellow", W(44, "4.25-carat"), "canary", 66),
  // (contact review 1, fault 20: the 1993 line was too small to read on a phone): the sub line at 58 px
  // (contact review 2, fault 3: the pill was caught mid pop-in, tiny): solid, full size from its first frame
  { ...pill("hrc", "HILLARY CLINTON", "1993", W(44, "hillary"), "ring"), solid: true },
  pill("ball", "INAUGURAL BALL", undefined, W(44, "inaugural"), "ball"),
  // (contact review 2, fault 6: the stamp met her head): right of her, over the sky, opaque from its first frame
  { ...stamp("1990", "1990", W(45, "1990,"), "strawn", DARK, 3, 120), x: 66, solid: true },
  pill("strawn", "SHIRLEY STRAWN", undefined, W(45, "shirley"), "found90"),
  // (contact review 2, fault 2: the 2015 stamp was still up under her name pill): gone when the pill starts
  { ...stamp("2015", "2015", W(46, "2015,"), "oskarson", DARK, -3, 120), f1: Math.min(W(46, "bobbie"), B("oskarson") - 40) },
  pill("osk", "BOBBIE OSKARSON", "from Colorado", W(46, "bobbie"), "oskarson"),
  pill("852", "8.52 CARATS", undefined, W(46, "8.52-carat"), "carat852", 70),
  pill("esp", "ESPERANZA", undefined, W(47, "esperanza."), "esperanza", 70),
  stamp("37k", "37,000+", W(48, "37,000"), "found37", GREEN, 3, 120),
  stamp("90s", "1990s", W(50, "1990s,"), "rigs", DARK, -3, 120),
  stamp("toofew", "TOO FEW", W(51, "too"), "toofew", RED, 3),
  stamp("banned", "BANNED", W(52, "banned"), "banned", RED, -3),
  stamp("20y", "20 YEARS", W(52, "20"), "twenty", DARK, 3),
  stamp("perm", "PERMANENT", W(52, "permanent."), "lawmakers", RED, -3),
  stamp("1941", "1941", W(54, "1941,"), "died", DARK, 3, 120),
  pill("3mi", "3 MILES FROM THE FIELD", undefined, W(54, "3"), "buried", 56),
] as Item[]).filter((i) => i.f1 > i.f0).map((i) => { const a = shotAt(i.f1 - 1).a; return { ...i, f0: Math.max(a, Math.min(i.f0, i.f1 - 40)) }; });
/** caption words that something on screen already says (none: the long-form keeps every word captioned) */
export const CAPTION_MUTE: [number, number][] = [];
void FIELD; void STORE; void TSIGN; void BANK; void TOWN; void ENGINE; void CRUSH; void KIMB; void DRY;
