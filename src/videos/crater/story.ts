// The Crater of Diamonds Short: every shot's camera, cast and props, frame by frame (house moving camera: nothing is still).
// Cuts come from the narration (timeline.ts), so re-timing the voice re-times the shots. Sets are in place.ts; in each,
// cameras mostly sit on the -z side looking toward +z (world +x is screen LEFT).
import { Expr } from "../bridge/toon";
import { V3, FPS, Fm, Rm, groundY, FIELD, HOUSE, ROAD, HOTEL, TSIGN, STORE, TOWN, PLANT1, PLANT2, ENGINE, PSIGN, MSIGN, BOOTH, DESK, BOARD, ROOM, HOOKGEM } from "./place";
import { SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { SHAKE } from "../shared/shake";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
const A = (seg: number) => (seg === 0 ? 0 : Math.ceil(SEG_TIMES[seg][0] * FPS));
const W = (seg: number, w: string) => wordAt(seg, w);
const norm = (s: string) => s.toLowerCase().replace(/[^\w]/g, "");
/** the exact frame of the n-th (1-based) match of w in a segment */
const Wc = (seg: number, w: string, n = 1) => { const ws = words().filter((x) => x.seg === seg && norm(x.w) === norm(w)); const hit = ws[n - 1] ?? ws[ws.length - 1]; return hit ? Math.ceil(hit.s * FPS) : W(seg, w); };
const CUTS: [string, number][] = [
  // the first 3 s are three pictures: a diamond lying on the soil, the field it lies in, the plant that lost money on it
  // (Crater review 1: the 42-frame opening was under the 45-frame minimum: the diamond in its field is one shot to "and")
  ["hook", 0], ["company", Wc(0, "and")],
  ["walk", A(1)], ["kneel", Wc(1, "john")], ["stones", Wc(1, "stones")],
  ["experts", A(2)],
  ["deal", A(3)], ["seekers", Wc(3, "and")],
  ["town", A(4)], ["hotel", Wc(4, "with")],
  ["sorting", A(5)], ["debt", Wc(5, "and")],
  ["night", A(6)], ["fire", Wc(6, "fires")],
  ["machines", A(7)],
  ["dig", A(8)], ["bigstone", Wc(8, "stone,")],
  ["closed", A(9)],
  ["probe", A(10)], ["syndicate", Wc(10, "powerful")], ["sabotage", Wc(10, "secretly")],
  ["deed", A(11)], ["park", Wc(11, "the")],
  ["fee", A(12)], ["dig2", Wc(12, "dig")], ["visitors", Wc(12, "visitors")],
  // the end card's shot: Huddleston on his field, held to the last frame
  ["end", A(13)],
];
/** the frames where a caption group starts (the same grouping as shared/Captions.tsx). Every cut is snapped onto the
 *  nearest one, so no caption is ever carried across a cut onto the next picture (Lake Mead review) */
const GROUP_STARTS = (() => { const out: number[] = []; let cur: { w: string; s: number; seg: number }[] = [];
  const flush = () => { if (cur.length) out.push(Math.ceil(cur[0].s * FPS)); cur = []; };
  for (const w of words()) { const len = cur.reduce((n, x) => n + x.w.length + 1, 0) + w.w.length;
    if (cur.length && (cur.length >= 3 || len > 16 || cur[0].seg !== w.seg)) flush(); cur.push(w); if (/[.,?!:]$|\.\.\.$/.test(w.w)) flush(); }
  flush(); return out; })();
const snap = (f: number) => (f === 0 ? 0 : GROUP_STARTS.reduce((b, g) => (Math.abs(g - f) < Math.abs(b - f) ? g : b), GROUP_STARTS[0]));
export const SHOTS: ShotDef[] = CUTS.map(([g, a]) => [g, snap(a)] as [string, number]).map(([g, a], i, L) => ({ id: i + 1, g, a, b: i === L.length - 1 ? TOTAL : L[i + 1][1], k: "3d" as const }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type Person3 = { who: string; p: V3; expr: Expr; look?: number; headTilt?: number; facing?: -1 | 0 | 1; wave?: number; low?: boolean; extra?: boolean;
  march?: number; hw?: V3[]; s?: number; tilt?: number; mode?: "stand" | "sit" | "kneel" | "kneel2";
  lean?: number; eyes?: number; lift?: number; seated?: boolean; air?: boolean; noCast?: boolean; onBoard?: boolean;
  /** the way they face (a yaw: 0 = +z); set it for anyone a camera could get behind */
  heading?: number;
  /** in profile: walking (phase) or standing (stand); mirror = facing -x; carry = both hands out to a point; point = the near
   *  arm pointing at a point */
  side?: { phase: number; mirror: boolean; stride?: number; carry?: V3; carry2?: V3; stand?: boolean; point?: V3; sit?: boolean; kneel?: boolean } };
export type CardKind = "ledger" | "report" | "ticket" | "bill" | "deed" | "deed06" | "cash";
export type Card = { kind: CardKind; p: V3; spin: number; s: number; flat?: boolean };
export type St3 = {
  light: "day" | "today" | "night" | "office" | "board";
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number; key?: V3;
  people?: Person3[]; subjects?: [string, V3, number][];
  cards?: Card[];
  /** diamonds: where (the stone's middle), its size (m), how much it sparkles (0..1) */
  gems?: { p: V3; s: number; spark?: number }[];
  /** a soft shadow on the ground beside a stone lying there (its ground point, the stone's size) */
  gemShadow?: { p: V3; s: number };
  /** the fire's light on the ground: soft orange pools (centre, radius, depth/width) */
  pools?: { p: V3; r: number; k?: number }[];
  /** shovels from grip (a) to blade tip (b); load = a shovelful of soil on the blade */
  shovels?: { a: V3; b: V3; roll?: number; load?: boolean }[];
  /** hands on a held card: ink dots at these points (the holder's hands end there too) */
  grips?: V3[];
  /** heaps of dug soil (the middle of the base, radius) */
  heaps?: { p: V3; r: number }[];
  /** dug holes: a dark irregular patch of turned soil on the ground (the middle, radius) */
  holes?: { p: V3; r: number }[];
  /** the fire's glow (additive discs): where, size */
  glows?: { p: V3; s: number }[];
  /** a wagon (the box's middle on the ground) and its team walking ahead of it */
  wagon?: { p: V3; yaw: number; phase: number };
  sieve?: { p: V3; tilt?: number; tiltZ?: number }; bucket?: V3;
  /** flames (base point, height), smoke puffs, the fire's lights [where, strength], the windows' glow 0..1 */
  fire?: { p: V3; s: number; toCam?: number }[]; smoke?: { p: V3; s: number; a: number }[]; fireLight?: [V3, number][]; glow?: number;
  /** each plant: whole or burnt; plant 1's door boarded up */
  plants?: ("whole" | "burnt" | "none")[]; closed?: boolean;
  /** plant 1's sorting table is there */
  table?: boolean;
  /** the office desk is there (default) */
  desk?: boolean;
  /** loose goods set out for this shot (csets: town, yard) */
  goods?: string[];
  /** the boiler house left out (the plants' night and fire shots) */
  noEngine?: boolean;
  /** hide the plants' painted name boards (their lettering would be too small to read) */
  noSigns?: boolean;
  /** leave Huddleston's farmhouse out (Crater review 3: cut by the frame edge in the park, fee and end shots) */
  noHouse?: boolean;
  /** a sign on the room's back wall (its middle, its width) that says where the room is */
  roomSign?: { text: string; sub?: string; p: V3; w: number; bg?: string; fg?: string };
};

// ---------------- helpers (the house kit) ----------------
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const L3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
type Shot = Partial<Cam> & { pos: V3; look: V3 };
const full = (c: Shot): Cam => ({ fov: 42, roll: 0, ...c });
const mix = (a: Cam, b: Cam, k: number): Cam => ({ pos: L3(a.pos, b.pos, k), look: L3(a.look, b.look, k), fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k });
const move = (a: Shot, b: Shot, f: number, f0: number, f1: number, ease: (u: number) => number = smooth): Cam => mix(full(a), full(b), ease((f - f0) / Math.max(1, f1 - f0)));
const mv = (s: ShotDef, f: number, a: Shot, b: Shot) => move(a, b, f, s.a, s.b, smooth);
const u01 = (s: ShotDef, f: number) => clamp01((f - s.a) / Math.max(1, s.b - s.a));
const t = (f: number) => f / FPS;
const P = (who: string, p: V3, expr: Expr, look = 0, extra: Partial<Person3> = {}): Person3 => ({ who, p, expr, look, ...extra });
const add = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z];
/** a standing person's head */
const head = (p: V3, y = 1.5): V3 => add(p, 0, y, 0);
/** a ground point on the farm set */
const gF = (x: number, z: number): V3 => Fm(x, groundY(x, z), z);
/** someone walking in profile along x at v m/s, kept on the ground as they go */
const walkOn = (who: string, x0: number, z: number, v: number, tt: number, expr: Expr = "smile", extra: Partial<Person3> = {}): Person3 => {
  const x = x0 + v * tt, d = Math.abs(v) * tt; return { who, p: gF(x, z), expr, side: { phase: ((d / 1.6) % 1 + 1) % 1, mirror: v < 0, stride: Math.min(1.25, Math.abs(v) / 1.6) }, ...extra }; };
/** a flickering ring of flames along a list of anchors (each a base point), sized s */
const flames = (pts: V3[], s: number, f: number, seed = 0): { p: V3; s: number }[] => pts.map((p, i) => ({ p, s: s * (0.75 + 0.35 * Math.abs(Math.sin(i * 2.7 + seed + f * 0.06))) }));
/** smoke rising from points: puffs climbing and growing, cycling */
const smokeFrom = (pts: V3[], f: number, k = 1, n = 5): { p: V3; s: number; a: number }[] => { const out: { p: V3; s: number; a: number }[] = [];
  pts.forEach((b, i) => { for (let j = 0; j < n; j++) { const u = ((f * 0.012 * k + j / n + i * 0.37) % 1 + 1) % 1; out.push({ p: add(b, 1.5 * Math.sin(i + j) + 3 * u, 2 + 16 * u * k, 0.8 * Math.cos(i * 1.3 + j)), s: (3 + 9 * u) * k, a: 0.55 * (1 - u) * smooth(u * 6) }); } }); return out; };

// ---------------- where things stand ----------------
/** the hook's diamond, lying on the soil near the field's back fence (the farmhouse behind it); its middle sits a little
 *  into the soil so it rests on it (Crater review 1: it hung 2 cm over the ground) */
const GEM0: V3 = add(gF(HOOKGEM.x, HOOKGEM.z), 0, 0.01, 0);
/** the hook's second picture starts on the caption group "Arkansas" (a whip inside the opening shot: three pictures in the first 3 s) */
const HOOK2 = snap(Wc(0, "arkansas"));
/** the fire shot's second picture (the rival plant close) starts on the caption group "rival diamond" */
const FIRE2 = snap(Wc(6, "rival"));
/** where Huddleston kneels and finds them */
const K = gF(-6.5, -1.2);
/** the deal: by the field's back fence, the farmhouse behind */
const DH = gF(-2.2, 37.2), DB = gF(-3.07, 37.0), DB2 = gF(-1.33, 37.0);
/** plant 1's front, the sorting table */
const P1F = gF(PLANT1.x, PLANT1.z), TBL = gF(PLANT1.x + 4.2, PLANT1.z - 3.0);
const P2F = gF(PLANT2.x, PLANT2.z);
/** the manager with the ledger, in front of plant 1 (screen right of the door) */
const MGR = gF(PLANT1.x - 3.2, PLANT1.z - 3.6);
/** the 1924 dig */
const DG = gF(-8, 18);
/** the end card: Huddleston on his field */
const HEND = gF(-1.5, 16);
/** (Crater review 2: the family moved right of the field's middle, so the farmhouse is fully out of the frame) */
const DAD = gF(-2.65, 8.4), MOM = gF(-1.55, 7.0);
/** the state official with the deed, 1972 */
const OFF = gF(-3, 3);
const PI = Math.PI;
/** a camera's ground point (set-local x, z) */
const SET0x = (c: Cam) => c.pos[0], SET0z = (c: Cam) => c.pos[2];
/** the camera's right (horizontal) */
const camRight = (c: Cam): V3 => { const fx = c.look[0] - c.pos[0], fz = c.look[2] - c.pos[2], l = Math.hypot(fx, fz) || 1; return [-fz / l, 0, fx / l]; };
/** a paper held up in front of a standing figure at p: centred at HOLD_Y (0.9 m) or `y`, 0.22 m toward the camera; both hands on
 *  its side edges (Eighth Sinks: a held prop sits in two visible hands at chest height; Crater review 1: the hands hung at the
 *  sides, so the hands are drawn as dots on the paper's edges and the arms end there) */
const held = (c: Cam, p: V3, kind: CardKind, y = 0.9, s = 1): { card: Card; hw: V3[]; grips: V3[] } => {
  const tx = c.pos[0] - p[0], tz = c.pos[2] - p[2], l = Math.hypot(tx, tz) || 1, cp = add(p, (tx / l) * 0.22, y, (tz / l) * 0.22), r = camRight(c), e = (CARD_W[kind] / 2 - 0.002) * s;
  const L = add(cp, -r[0] * e, -0.04, -r[2] * e), Rr = add(cp, r[0] * e, -0.04, r[2] * e);
  return { card: { kind, p: cp, spin: 0, s }, hw: [L, Rr], grips: [L, Rr] }; };
/** a digger's shovel over a shot: thrust down into the soil (first 40 %), then lifted out with a load. Blade in front of him,
 *  to his side; returns the shovel and both hands */
const digging = (p: V3, u: number, side = -1): { sh: { a: V3; b: V3; load: boolean }; hw: V3[] } => {
  const k = u < 0.4 ? smooth(u / 0.4) : 1 - smooth((u - 0.4) / 0.6) * 0.0, lift = u < 0.4 ? 0 : smooth((u - 0.4) / 0.5);
  const bl = add(p, side * 0.32, -0.02 - 0.14 * k + 0.32 * lift, -0.55 + 0.1 * lift), gp = add(p, side * 0.06, 1.12 - 0.12 * k + 0.1 * lift, -0.26 + 0.04 * lift);
  return { sh: { a: gp, b: bl, load: lift > 0.25 }, hw: [add(gp, 0, -0.02, 0), L3(gp, bl, 0.4)] }; };

/** a thing changing hands between two people standing side by side (a and b, both facing the camera), at height y: the item
 *  between them, a little toward the camera, each person's hand on its near side edge (Crater review 2: a thing given is seen
 *  being given; the hands are on it) */
const CARD_W: Record<CardKind, number> = { ledger: 0.3, report: 0.3, bill: 0.3, deed: 0.3, deed06: 0.3, ticket: 0.12, cash: 0.2 };
const swap = (c: Cam, a: V3, b: V3, kind: CardKind, y: number, s = 1): { card: Card; a: V3; b: V3 } => {
  const m = L3(a, b, 0.5), tx = c.pos[0] - m[0], tz = c.pos[2] - m[2], l = Math.hypot(tx, tz) || 1, cp = add(m, (tx / l) * 0.22, y, (tz / l) * 0.22), r = camRight(c), e = (CARD_W[kind] * s) / 2;
  const sa = Math.sign((a[0] - m[0]) * r[0] + (a[2] - m[2]) * r[2]) || 1;
  return { card: { kind, p: cp, spin: 0, s }, a: add(cp, r[0] * e * sa, -0.01, r[2] * e * sa), b: add(cp, -r[0] * e * sa, -0.01, -r[2] * e * sa) }; };
/** a digger in profile over a shot (u 0..1): the blade driven down into the soil in front of him, levered back, then lifted
 *  out with a load. The shovel lies in the figure's own card plane (along the camera's right), so both hands sit on its shaft:
 *  h1 the near hand low on the shaft, h2 the far hand on the grip (Crater review 2: "dug up" shows the blade going in) */
const digSide = (p: V3, u: number, c: Cam, faceRight: boolean) => {
  const r = camRight(c), dx = faceRight ? r[0] : -r[0], dz = faceRight ? r[2] : -r[2], at = (k: number, y: number): V3 => add(p, dx * k, y, dz * k);
  // (Crater review 3: with the grip close to the hip both arms ran along the shaft from the one shoulder and read as one arm: the
  // far hand is now high on the T grip at chest height in front of him, the near hand a third of the way down, so the two arms
  // leave the shoulder at clearly different angles; the grip held out a forearm in front of the chest, past the torso, so the
  // far arm shows)
  // (Crater review 4: the spade stood upright like a cane, its blade on the surface, no hole): from the first frame the blade is
  // in the soil of a dark dug hole and the shaft leans well forward; it is pushed deeper, levered back, then lifted with a load
  const k1 = smooth(u / 0.35), k2 = smooth((u - 0.35) / 0.2), k3 = smooth((u - 0.55) / 0.45);
  const tipX = 0.84 + 0.04 * k2 + 0.06 * k3, tipY = -0.22 - 0.08 * k1 + 0.08 * k2 + 0.72 * k3;
  const gX = 0.36 - 0.1 * k2 + 0.06 * k3, gY = 1.06 - 0.08 * k1 - 0.04 * k2 + 0.14 * k3;
  const tip = at(tipX, tipY), grip = at(gX, gY);
  return { sh: { a: grip, b: tip, load: k3 > 0.15 }, h1: L3(grip, tip, 0.33), h2: add(grip, 0, -0.01, 0), g: at(0.62, 0), hole: { p: at(0.84, 0), r: 0.42 }, mirror: faceRight ? r[0] < 0 : !(r[0] < 0) }; };

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // Diamonds were lying in this Arkansas field... : one rough diamond lying on the soil of the field, low and close, its shadow
  // beside it; behind it the rest of the field, the grass beyond its back edge, the rail fence and Huddleston's farmhouse. The
  // camera eases back and a little up
  hook: (s, f) => { const u = smooth(u01(s, f) * 1.1), hx = HOUSE.x - HOOKGEM.x, hz = HOUSE.z - HOOKGEM.z, hl = Math.hypot(hx, hz), dx = hx / hl, dz = hz / hl;
    // (Crater review 2: the stone sits in the soil in a furrow with its shadow beside it, framed at about half height, the plough
    // ridges filling the frame below it and leading to the farmhouse)
    const D = 1.2 + 0.2 * u, h = 0.26 + 0.03 * u, pos = add(GEM0, -dx * D + 0.05, h, -dz * D), a = Math.atan2(h, D) - 0.056, look = add(pos, dx * 10, -10 * Math.tan(a), dz * 10);
    // (Crater review 4: the first 3 s were only two pictures): on "Arkansas field..." the picture whips to the whole field, from
    // high at its front edge: the soil, the fence and the farmhouse behind, the diamond glinting in the soil below them
    if (f >= HOOK2) { const v = u01({ ...s, a: HOOK2 }, f), ca = Math.cos(0.11), sa = Math.sin(0.11), ex = dx * ca - dz * sa, ez = dx * sa + dz * ca, C = add(GEM0, -ex * 8.5 + 0.5 * v, 1.7, -ez * 8.5);
      return { light: "day", dof: 0, focus: GEM0, gems: [{ p: GEM0, s: 0.11, spark: 1.6 }], gemShadow: { p: gF(HOOKGEM.x, HOOKGEM.z), s: 0.1 },
        cam: { pos: C, look: add(GEM0, ex * 6 + 0.5 * v, -0.2, ez * 6), fov: 52, roll: 0.012 - 0.015 * v },
        subjects: [["the diamond", GEM0, 0.12], ["the farmhouse", Fm(HOUSE.x, 1.0, HOUSE.z - 0.2), 3]] }; }
    return { light: "day", dof: 0.1, focus: GEM0, closeup: true, gems: [{ p: GEM0, s: 0.085, spark: 0.9 }], gemShadow: { p: gF(HOOKGEM.x, HOOKGEM.z), s: 0.08 },
      cam: { pos, look, fov: 58, roll: 0.01 - 0.02 * u },
      subjects: [["the diamond", GEM0, 0.09], ["the farmhouse", Fm(HOUSE.x, 1.0, HOUSE.z - 0.2), 3]] }; },
  // ...and every company that tried to mine it lost money.: the mine manager in front of his washing plant, nervous, holding up
  // the company ledger with LOSS ringed in red, both hands on it (Crater review 2: the ledger held higher and the camera aimed
  // lower, so the LOSS stamp sits well above the captions)
  company: (s, f) => { const u = u01(s, f), M2 = gF(PLANT1.x + 0.95, PLANT1.z - 27.6), PT = gF(PLANT1.x + 2.05, PLANT1.z - 27.6);
    // (Crater review 3: one man and a ledger against a blank plank wall showed no company): the company is its plant, whole, with
    // its DIAMOND MINING CO. sign under the eaves, and two of its men on the road in front: the manager holding up the ledger with
    // LOSS on it, his partner side-on pointing at it, both worried; the camera slides sideways, never creeps in
    const cam: Cam = { pos: Fm(PLANT1.x + 1.65 - 0.2 * u, 1.4, PLANT1.z - 31.9), look: Fm(PLANT1.x + 1.5 - 0.2 * u, -0.4, PLANT1.z), fov: 68, roll: 0.012 - 0.02 * u };
    // (Crater review 4: the partner's pointing hand ended in the air short of the ledger): the two of them hold the ledger up
    // between them, each with a hand on its edge, both worried
    const H = swap(cam, M2, PT, "ledger", 0.97);
    return { light: "day", dof: 0.03, focus: head(M2), cam, goods: ["yard"],
      people: [P("manager", M2, "nervous", 0.35, { hw: [H.a], heading: PI }), P("partner", PT, "nervous", -0.35, { hw: [H.b], heading: PI })],
      cards: [H.card], grips: [H.a, H.b],
      subjects: [["the ledger", add(H.card.p, 0, -0.12, 0), 0.05], ["the manager", head(M2), 0.25], ["the partner", head(PT), 0.25], ["the plant sign", Fm(PLANT1.x, PLANT1.h - 0.8, PLANT1.z - 0.1), 0.6]] }; },
  // In August 1906, a farmer named...: Huddleston walking across his field in profile (screen left), the house behind; both
  // arms and both legs show (shared side figure), the camera aimed so his hat sits a clear gap under the AUGUST 1906 stamp
  walk: (s, f) => { const q = walkOn("hud", -17, 12.6, 1.15, t(f - s.a), "smile"), hx = q.p[0];
    return { light: "day", dof: 0.15, focus: head(q.p), people: [q],
      cam: { pos: add(q.p, -0.6, 1.3, -4.6), look: add(q.p, 0.45, 1.16, 0.6), fov: 44, roll: 0.02 * Math.sin(hx) },
      subjects: [["Huddleston", head(q.p), 0.25]] }; },
  // ...John Wesley Huddleston found two glittering...: kneeling in his field, the two stones he has just picked up glinting in
  // his open palm at his chest, seen frontally and whole (shot 5 is the close, high look over his shoulder at them) (Crater review 2: a half-crouch read as neither standing nor kneeling)
  kneel: (s, f) => { const u = u01(s, f), hand = add(K, 0.38, 0.66 + 0.05 * smooth(u / 0.4), 0), h2 = add(hand, -0.07, -0.06, 0);
    // (Crater review 3: front-on he read as standing, and the name pill's tail pointed at sky beside him): down on one knee in
    // profile in his field, the two stones he has just picked up held out in front of him at chest height, looking at them;
    // centred under the pill so its tail points at him; the camera drifts sideways
    return { light: "day", dof: 0.2, focus: add(K, 0, 0.7, 0), people: [P("hud", K, "smile", 0, { side: { phase: 0, mirror: false, stand: true, kneel: true, carry: hand, carry2: h2 } })],
      gems: [{ p: add(hand, -0.02, 0.045, -0.03), s: 0.034, spark: 1.2 }, { p: add(hand, 0.035, 0.04, -0.03), s: 0.03, spark: 1.2 }],
      // (Crater review 4: the name pill's tail pointed beside his head and stopped well above his hat): his head held under the
      // middle of the frame, where the pill's tail is, the camera only swaying; the tail reaches down to his hat
      cam: mv(s, f, { pos: add(K, 0.03, 1.05, -4.3), look: add(K, 0.045, 0.8, 0), fov: 46, roll: 0.012 }, { pos: add(K, 0.0, 1.05, -4.3), look: add(K, 0.025, 0.8, 0), fov: 46, roll: -0.008 }),
      subjects: [["Huddleston", add(K, 0, 0.95, 0), 0.25], ["the stones", add(hand, 0, 0.04, -0.03), 0.02]] }; },
  // ...stones on his land near Murfreesboro.: a new picture (Crater review 3: the same front-on view, only closer, was no cut):
  // the reverse angle from the field behind him: Huddleston kneeling near the lens with the stones in his hand, and beyond him
  // at the field's edge the TO MURFREESBORO road sign (it stands in for that caption), the road and the woods behind it
  stones: (s, f) => { const u = u01(s, f), hand = add(K, 0.38, 0.71, 0), h2 = add(hand, -0.07, -0.06, 0), MS = Fm(MSIGN.x, groundY(MSIGN.x, MSIGN.z), MSIGN.z);
    return { light: "day", dof: 0, focus: add(K, 0, 0.7, 0), people: [P("hud", K, "smile", 0, { side: { phase: 0, mirror: false, stand: true, kneel: true, carry: hand, carry2: h2 } })],
      gems: [{ p: add(hand, -0.02, 0.045, -0.03), s: 0.034, spark: 1.2 }, { p: add(hand, 0.035, 0.04, -0.03), s: 0.03, spark: 1.2 }],
      // (Crater review 4: the road sign's lettering could not be read; it is gone): the reverse angle, closer, the stones in his hand
      // well above the captions, the field and its fence behind him
      cam: mv(s, f, { pos: add(K, 1.3, 1.25, 3.2), look: add(K, -0.25, 0.55, 0), fov: 46, roll: -0.015 }, { pos: add(K, 1.42, 1.25, 3.15), look: add(K, -0.2, 0.55, 0), fov: 46, roll: 0.01 }),
      subjects: [["Huddleston", add(K, 0, 0.95, 0), 0.25], ["the stones", add(hand, 0, 0.04, -0.03), 0.02]] }; },
  // Experts confirmed it. They were real diamonds.: the assay office (its sign on the wall): the jeweller and the geologist side
  // by side, each with one of the two stones lying in his open palm at his chest, both looking at them (Crater review 2: one
  // stone floating between two hands; a bare wall)
  experts: (s, f) => { const J = Rm(0.52, 0, 0.55), G = Rm(-0.52, 0, 0.55), h1 = add(J, -0.38, 1.1, -0.05), h2 = add(h1, 0.07, -0.06, 0), g1 = add(G, 0.38, 1.1, -0.05), g2 = add(g1, -0.07, -0.06, 0);
    // (Crater review 4: each stone floated at the end of a stick arm with no hand under it): in profile, facing each other, the
    // jeweller (glasses) and the geologist each hold one of the two stones out in front of them at chest height on their
    // fingers, looking at it; no small lettering on the wall sign
    const st1 = add(h1, 0, 0.045, -0.06), st2 = add(g1, 0, 0.045, -0.06);
    return { light: "office", dof: 0.12, focus: L3(st1, st2, 0.5), key: Rm(1.6, 2.6, 0.5), desk: false,
      roomSign: { text: "ASSAY OFFICE", p: Rm(0.0, 2.5, ROOM.z1 - 0.06), w: 2.2 },
      people: [P("exp1", J, "smile", 0, { side: { phase: 0, mirror: true, stand: true, carry: h1, carry2: h2 } }),
        P("exp2", G, "smile", 0, { side: { phase: 0, mirror: false, stand: true, carry: g1, carry2: g2 } })],
      gems: [{ p: st1, s: 0.042, spark: 1.1 }, { p: st2, s: 0.04, spark: 1.1 }],
      cam: mv(s, f, { pos: Rm(0.12, 1.5, -3.9), look: Rm(0.1, 1.3, 1), fov: 48, roll: 0.015 }, { pos: Rm(0.04, 1.5, -3.8), look: Rm(0.06, 1.3, 1), fov: 48, roll: -0.015 }),
      subjects: [["the jeweller", head(J), 0.25], ["stone 1", st1, 0.06], ["stone 2", st2, 0.06], ["the geologist", head(G), 0.25], ["the sign", Rm(0.0, 2.5, ROOM.z1 - 0.06), 0.2]] }; },
  // He agreed to sell the farm to mining men for $36,000...: by the field's back fence, the farmhouse behind: the buyer hands
  // over a bundle of banknotes and Huddleston hands over the deed to his farm, each man's hands on both (Crater review 2: a
  // fist bump; no money and no deed changed hands)
  deal: (s, f) => { const cam = mv(s, f, { pos: add(DH, -0.1, 1.45, -6.7), look: add(DH, -0.12, 1.12, 1), fov: 46, roll: -0.02 }, { pos: add(DH, -0.14, 1.45, -6.7), look: add(DH, -0.16, 1.12, 1), fov: 46, roll: 0.02 });
    // (Crater review 4: deed and money were one stack held by both men at once, the deed said STATE OF ARKANSAS, and the second
    // buyer pointed at nothing): Huddleston in the middle, a mining man either side: on one side he hands his deed (DEED, no
    // state's name: a private sale) to one buyer, both their hands on it; on the other the second buyer hands him the money,
    // both their hands on it: two separate things changing hands, at two heights
    const D1 = swap(cam, DH, DB, "deed06", 1.08, 1.0), C1 = swap(cam, DB2, DH, "cash", 0.95, 1.45);
    return { light: "day", dof: 0.2, focus: head(DH), cam, people: [P("hud", DH, "smile", -0.3, { hw: [D1.a, C1.b], heading: PI }), P("buyer", DB, "smile", 0.4, { hw: [D1.b], heading: PI }),
      P("buyer2", DB2, "smile", -0.4, { hw: [C1.a], heading: PI })],
      cards: [D1.card, C1.card], grips: [D1.a, D1.b, C1.a, C1.b],
      subjects: [["Huddleston", head(DH), 0.25], ["the buyer", head(DB), 0.25], ["the second buyer", head(DB2), 0.25], ["the deed", D1.card.p, 0.05], ["the money", C1.card.p, 0.05]] }; },
  // ...and fortune seekers poured into Pike County.: a stream of people coming up the dirt road toward the camera, facing the way
  // they walk (Crater review 2: profiles walking toward the camera), shovels over their shoulders in their hands, a loaded
  // wagon among them; from high on the road's shoulder looking back down it
  seekers: (s, f) => { const tt = t(f - s.a), v = 1.3, X0 = -50, Z = ROAD.z;
    const cam: Cam = { pos: Fm(X0 + 0.4 * tt, 3.4, Z - 2.3), look: Fm(X0 - 22 + 0.6 * tt, -0.5, Z + 0.6), fov: 46, roll: 0.02 }, r = camRight(cam);
    const lanes: [string, number, number, boolean][] = [["fs1", -60, -1.4, true], ["fs2", -61, -0.2, false], ["fs3", -64.5, -1.5, true], ["fs4", -67.5, -0.3, false], ["fs5", -71, -1.4, false], ["fs6", -75, -0.2, true], ["fs7", -79.5, -1.3, false], ["fs8", -84, -0.3, true]];
    const shovels: { a: V3; b: V3 }[] = [];
    const ppl = lanes.map(([w, x0, dz, sh], i) => { const x = x0 + v * tt, p = gF(x, Z + dz), q = P(w, p, "smile", 0, { march: (((x / 1.6) % 1) + 1 + i * 0.37) % 1, heading: PI / 2 });
      // (Crater review 3: blade-up over the shoulder the shovels read as placards): carried blade down at the side, held in the
      // outer hand halfway along the shaft, the T grip up behind the shoulder and the blade low in front at the knee
      if (sh) { const gA = add(p, r[0] * 0.12 - 0.32, 1.42, r[2] * 0.12), gB = add(p, r[0] * 0.46 + 0.5, 0.3, r[2] * 0.46); q.hw = [L3(gA, gB, 0.45)]; shovels.push({ a: gA, b: gB }); }
      q.lift = 150; return q; });
    const wx = -74.5 + v * tt, wz = Z + 1.15, wp = gF(wx, wz);
    const drv = P("driver", add(wp, 1.7, 1.5, -0.1), "smile", 0, { air: true, onBoard: true, noCast: true, side: { phase: 0, mirror: false, sit: true } });
    return { light: "day", dof: 0, focus: head(ppl[1].p), people: [...ppl, drv], shovels, wagon: { p: wp, yaw: 0, phase: (wx + 5.9) / 1.7 }, cam,
      subjects: ppl.slice(0, 4).map((q, i) => [`seeker ${i + 1}`, head(q.p), 0.25] as [string, V3, number]) }; },
  // Promoters even built a town called Kimberley, named after South Africa's diamond city...: the new town from the road at its
  // east end: the KIMBERLEY sign whole in front, the general store, the hotel and the bank down the street behind it, and three
  // promoters in their summer suits in front, one waving (Crater review 2: one sign hiding one store
  // and one man stood in for a town and its promoters)
  town: (s, f) => { const u = u01(s, f), ty = TSIGN.yaw, nx = -Math.sin(ty), nz = -Math.cos(ty), SG = Fm(TSIGN.x, groundY(TSIGN.x, TSIGN.z), TSIGN.z);
    const cam: Cam = { pos: Fm(TOWN.x + 2.6 + 0.3 * u, 1.75, -47.5), look: Fm(TOWN.x + 2.4 + 0.3 * u, -1.3, 0), fov: 60, roll: 0.015 - 0.02 * u };
    const fx = cam.look[0] - cam.pos[0], fz = cam.look[2] - cam.pos[2], fl = Math.hypot(fx, fz), ux = fx / fl, uz = fz / fl;
    // the promoters: one at the sign's near end, side-on, pointing up at it; one near the lens (screen left), waving the newcomers in
    const A1 = gF(TSIGN.x + 0.9, TSIGN.z - 5.2), A2 = gF(TSIGN.x - 2.9, TSIGN.z - 5.4);
    // (Crater review 3: three promoters idle in a row, the town small behind them, a bare lawn below): from the road east of the
    // town, looking down its street: the KIMBERLEY sign in front, turned to the road, the general store, the three-storey hotel
    // and the bank whole behind it; one promoter pointing up at the sign, another near the lens waving; the camera slides
    return { light: "day", dof: 0, focus: head(A2), cam, goods: ["town", "town2"],
      people: [P("promo", A1, "smile", 0.5, { heading: Math.atan2(-ux, -uz), hw: [add(A1, -0.62, 1.62, 0.05)] }), P("promo2", A2, "relief", 0, { heading: Math.atan2(-ux, -uz), wave: 1 })],
      subjects: [["the town sign", add(SG, 0, TSIGN.y, 0), 0.5], ["promoter 1", head(A1), 0.25], ["promoter 2", head(A2), 0.25], ["the store", Fm(STORE.x, 4.4, STORE.z), 2], ["the hotel", Fm(TOWN.x, 6, TOWN.z), 3]] }; },
  // ...with a three-story hotel.: the hotel whole, its HOTEL sign at the top, and in front of it the promoter showing it off,
  // his hand up toward it, a guest beside him; the camera slides sideways along the street (Crater review 2: a creeping push-in
  // on an empty hotel with bare dirt below)
  hotel: (s, f) => { const u = u01(s, f), HF = Fm(HOTEL.x, 0, HOTEL.z), G1 = gF(HOTEL.x - 14.75, HOTEL.z - 29.3), G2 = gF(HOTEL.x - 15.75, HOTEL.z - 28.8);
    // (Crater review 3: from the street the store in front was cut by the frame edge): from the hotel's west side, across the
    // square, so the store (east of it, nearer the road) is out of shot; the camera slides sideways along the square
    const cam: Cam = { pos: add(HF, -18.1 + 0.35 * u, 1.75, -34), look: add(HF, 0.1 + 0.2 * u, 0.3, 2), fov: 60, roll: 0.015 - 0.025 * u };
    const fx = cam.look[0] - cam.pos[0], fz = cam.look[2] - cam.pos[2], fl = Math.hypot(fx, fz);
    return { light: "day", dof: 0, focus: add(HF, 0, 5, 0), goods: ["hotel"],
      people: [P("promo", G1, "smile", 0, { heading: Math.atan2(-fx / fl, -fz / fl), wave: 1 }), P("promo2", G2, "relief", 0.4, { heading: Math.atan2(-fx / fl, -fz / fl) })],
      cam,
      subjects: [["the hotel", add(HF, 0, 6, -0.5), 2], ["the promoter", head(G1), 0.25], ["the hotel sign", add(HF, 0, 9.45, -0.1), 0.3]] }; },
  // But the diamonds were too rare to pay...: the sorter behind plant 1's table, side-on, both hands down in the washed gravel,
  // picking through it; from higher, so the gravel and his hands sit well above the captions (Crater review 2)
  sorting: (s, f) => { const SR = add(TBL, 1.33, 0, 0.0), u = u01(s, f), w = 0.04 * Math.sin(f * 0.3), hp = add(TBL, 0.6 + w, 0.97, -0.14), hp2 = add(TBL, 0.42 - w, 0.97, 0.1);
    // (Crater review 3: he stood inside the table, drawn with one arm, no hand in the gravel): side-on at the table's end, outside
    // it, both hands down in the gravel heaped at his end; from the front and a little above, the table across the lower frame
    return { light: "day", dof: 0.15, focus: add(TBL, 0.9, 1.1, 0), table: true, people: [P("sorter", SR, "nervous", 0, { side: { phase: 0, mirror: true, stand: true, carry: hp, carry2: hp2 } })],
      // (Crater review 4: from above and in front he read as standing at the table's long side): from the side, lower, the table
      // across the frame and the sorter in profile at its end, the SORTING board on the wall behind
      cam: { pos: add(TBL, 0.3 + 0.1 * u, 2.3, -4.9), look: add(TBL, 0.25 + 0.1 * u, 1.0, 1.5), fov: 54, roll: 0.015 - 0.02 * u },
      subjects: [["the sorter", head(SR), 0.25], ["the gravel", add(TBL, 0.4, 0.96, 0), 0.1]] }; },
  // ...and the companies sank into debt.: the company's office (its sign on the wall): the banker holding up the overdue bill,
  // serious; the manager beside the desk with the ledger, worried; nobody behind the desk (Crater review 2: the desk cut
  // through the manager; the banker's flat mouth read bored)
  debt: (s, f) => { const MG = Rm(1.12, 0, 0.3), BK = Rm(0.12, 0, -0.05);
    const cam = mv(s, f, { pos: Rm(0.55, 1.55, -4.7), look: Rm(0.55, 1.12, 1.6), fov: 50, roll: -0.02 }, { pos: Rm(0.55, 1.55, -4.55), look: Rm(0.55, 1.12, 1.6), fov: 50, roll: 0.02 });
    const B1 = held(cam, BK, "bill", 0.98), B2 = held(cam, MG, "ledger", 0.98);
    return { light: "office", dof: 0.15, focus: head(BK), key: Rm(1.6, 2.6, 0.5), cam,
      roomSign: { text: "DIAMOND MINING CO.", sub: "OFFICE", p: Rm(0.6, 2.55, ROOM.z1 - 0.06), w: 2.4 },
      people: [P("banker", BK, "firm", 0.4, { hw: B1.hw }), P("manager", MG, "nervous", -0.3, { hw: B2.hw })],
      cards: [B1.card, B2.card], grips: [...B1.grips, ...B2.grips],
      subjects: [["the bill", B1.card.p, 0.1], ["the banker", head(BK), 0.25], ["the manager", head(MG), 0.25]] }; },
  // Then, on a single night in January 1919...: plant 1 at night under the stars, quiet, its brown planks and its sign as by day;
  // a first glow in its windows at the end (Crater review 2: a warm lamp washed the walls lilac; the sorting table is put away)
  night: (s, f) => { const u = u01(s, f);
    return { light: "night", dof: 0, focus: add(P1F, 0, 4, 0), glow: smooth((u - 0.65) / 0.35) * 0.7, fireLight: [[add(P1F, 0, 3, 2), 30 * smooth((u - 0.65) / 0.35)]],
      // (Crater review 4: the plant was small, the caption sat on its ground floor and the lower third was a featureless dark
      // plane): closer and lower, the plant big above the captions, a rail fence and barrels across the near yard below it
      cam: mv(s, f, { pos: add(P1F, 1.55, 1.7, -32.5), look: add(P1F, 1.5, 3.8, 5), fov: 60, roll: 0.02 }, { pos: add(P1F, 1.3, 1.7, -32.5), look: add(P1F, 1.3, 3.8, 5), fov: 60, roll: -0.02 }), noEngine: true, goods: ["nightyard"],
      subjects: [["the plant", add(P1F, 0, 4, 0), 3], ["the sign", add(P1F, 0, 6.7, -0.1), 0.5]] }; },
  // ...fires tore through two rival diamond plants.: both plants burning in one high picture, one above the other: plant 1
  // (brown planks, DIAMOND MINING CO.) near and low, filling the width; its rival plant 2 (barn red, green roof, OZARK DIAMOND
  // MINES) across the yard above it;
  // flames out of the windows and along the roofs, soft at their bases, the smoke dark (Crater review 2)
  fire: (s, f) => { const a = firePlant(0, f, 1), b = firePlant(1, f, 1.1);
    // (Crater review 4: the rival plant's sign could not be read): on "rival diamond plants" the picture whips to the rival plant
    // close, burning, its name in a pill over it (OZARK DIAMOND MINES, the rival plant), the tail pointing down at it
    if (f >= FIRE2) { const v = u01({ ...s, a: FIRE2 }, f);
      return { light: "night", dof: 0, focus: add(P2F, 1.4, 4, 0), glow: 1, fire: b.flames, noEngine: true, plants: ["none", "whole"],
        pools: [{ p: add(P2F, 0, 0, -5), r: 11, k: 0.6 }], smoke: smokeFrom([add(P2F, 0, 12, 4), add(P2F, -4, 11, 4)], f, 1.2, 3),
        fireLight: [[add(P2F, -4, 2.2, -5), 300], [add(P2F, 4, 2.2, -5), 300], [add(P2F, 1, 4, -14), 80]],
        cam: { pos: add(P2F, 1.6 - 0.3 * v, 2.2, -50), look: add(P2F, 1.5 - 0.3 * v, 5.0, 0), fov: 56, roll: 0.012 - 0.02 * v },
        subjects: [["plant 2", add(P2F, 0, 4, 3), 4]] }; }
    return { light: "night", dof: 0, focus: add(P1F, 10, 4, 30), glow: 1, fire: [...a.flames, ...b.flames],
      pools: [{ p: add(P1F, 0, 0, -3.5), r: 9, k: 0.3 }, { p: add(P2F, 0, 0, -5), r: 11, k: 0.6 }],
      smoke: [...smokeFrom([add(P1F, 0, 13, 5), add(P1F, -4, 12, 4)], f, 1.2, 3), ...smokeFrom([add(P2F, 0, 12, 4)], f, 1.2, 3)],
      fireLight: [[add(P1F, -5, 2.2, -5), 260], [add(P1F, 5, 2.2, -5), 260], [add(P2F, 0, 6, -7), 520], [add(P1F, 10, 3, -22), 60]],
      cam: mv(s, f, { pos: add(P1F, 0.4, 30, -50), look: add(P1F, 0.3, -5, 24), fov: 46, roll: 0.01 }, { pos: add(P1F, 0.1, 30, -50), look: add(P1F, 0.0, -5, 24), fov: 46, roll: -0.01 }), noEngine: true, goods: ["frontyard"],
      subjects: [["plant 1", add(P1F, 0, 5, 3), 4], ["plant 2", add(P2F, 0, 5, 3), 4]] }; },
  // Buildings and machines burned, and many suspected arson.: the boiler house burning: flames over its roof and around the
  // flywheel and the boiler under it, both machines dark and solid in the fire; the two owners in front on the left, side-on,
  // facing the fire, near the lens on the left (Crater review 2: they faced away, the machines were washed out pink, the roof
  // cut the flames)
  // (Crater review 4: both men faced away from the shed, one pointed at the other's head, they stood one behind the other,
  // flames sat on the boiler with nothing burning there, and the spoked flywheel was see-through): the shed on the left, its
  // roof burning; the two owners side by side on the right, both in profile facing it; no pointing; flames on the roof only
  // (Crater recheck of 0540: both still faced screen-left with the shed behind them, so neither watched it): the shed fills
  // the left of the picture and the two men stand side by side to its right, clear of it, both in profile facing it, watching
  // it burn
  machines: (s, f) => { const EN = gF(ENGINE.x, ENGINE.z), O1 = gF(ENGINE.x - 2.8, ENGINE.z - 13.2), O2 = gF(ENGINE.x - 4.15, ENGINE.z - 11.5), fl = fireEngine(f);
    return { light: "night", dof: 0.05, focus: add(EN, 0, 2, 0), glow: 1, key: add(EN, 0, 3, 0), fire: fl, plants: ["none", "none"],
      pools: [{ p: add(EN, 0, 0, -2.5), r: 6.0, k: 0.4 }], goods: ["engine"],
      people: [P("own1", O1, "shock", 0, { side: { phase: 0, mirror: false, stand: true } }), P("own2", O2, "nervous", 0, { side: { phase: 0, mirror: false, stand: true } })],
      smoke: smokeFrom([add(EN, 0, 7, 1.5)], f, 0.8, 3),
      fireLight: [[add(EN, 0.5, 4.6, -1.5), 90], [add(EN, 0, 5, 1), 90], [add(EN, -2, 2.5, -9), 40]],
      cam: mv(s, f, { pos: add(EN, -1.8, 2.8, -21.2), look: add(EN, -1.85, -2.35, 0), fov: 58, roll: 0.015 }, { pos: add(EN, -2.0, 2.8, -20.9), look: add(EN, -2.0, -2.35, 0), fov: 58, roll: -0.015 }),
      subjects: [["the boiler house", add(EN, 0, 2.5, 0), 3.2], ["the first owner", head(O1), 0.25], ["the second owner", head(O2), 0.25]] }; },
  // In 1924, a worker dug up a 40-carat...: the worker in profile digging: the blade driven into the soil under his boot, then
  // levered and lifted out with a load; a heap of dug soil beside him (Crater review 2: he held the spade like a cane)
  dig: (s, f) => { const u = u01(s, f), cam = mv(s, f, { pos: add(DG, 0.35, 0.45, -8.0), look: add(DG, 0.2, 0.66, 0), fov: 56, roll: -0.02 }, { pos: add(DG, 0.22, 0.45, -7.8), look: add(DG, 0.15, 0.66, 0), fov: 56, roll: 0.02 }), D = digSide(DG, u, cam, true);
    return { light: "day", dof: 0.2, focus: head(DG), cam, people: [P("basham", DG, "smile", 0, { side: { phase: 0, mirror: D.mirror, stand: true, carry: D.h1, carry2: D.h2 } })],
      shovels: [D.sh], holes: [D.hole], heaps: [{ p: add(D.g, -camRight(cam)[0] * 1.3, -0.02, 0.35), r: 0.42 }],
      subjects: [["the worker", head(DG), 0.25], ["the blade", L3(D.sh.a, D.sh.b, 0.68), 0.1]] }; },
  // ...stone, the biggest diamond ever found in the United States.: the worker holding the big stone on his open palm at his
  // chest, grinning; from low, against the sky (Crater review 2: the stone floated at his ear, in the same setup as shot 5)
  // (Crater review 4: the stone floated at the end of one arm with no hand under it, and was the same small sparkle as every
  // other stone): the big stone held up in both hands in front of his chest, a hand on each side of it, big against his shirt
  // and much bigger than the stones in shots 5 and 6; a soft glint, not a sparkle
  bigstone: (s, f) => { const st = add(DG, 0, 1.0, -0.3), hL = add(st, -0.085, -0.01, 0.01), hR = add(st, 0.085, -0.01, 0.01);
    return { light: "day", dof: 0.3, focus: st, closeup: true, people: [P("basham", DG, "smile", 0, { hw: [hL, hR], heading: PI })],
      gems: [{ p: st, s: 0.16, spark: 0.35 }], gemShadow: undefined, grips: [add(hL, 0, 0, -0.02), add(hR, 0, 0, -0.02)],
      cam: mv(s, f, { pos: add(DG, 0.6, 1.2, -4.0), look: add(DG, -0.05, 1.16, 0), fov: 46, roll: 0.02 }, { pos: add(DG, 0.45, 1.2, -3.9), look: add(DG, -0.08, 1.16, 0), fov: 46, roll: -0.01 }),
      subjects: [["the big diamond", st, 0.1], ["the worker", head(DG), 0.25]] }; },
  // Still, the mining never paid.: plant 1 by day, its door boarded up with a CLOSED sign, the company's sign whole above it;
  // the manager standing by the door, worried (Crater review 2: the sign ran off both frame edges)
  // (Crater review 4: a third straight-on front view of the same building, and that building, burnt in 1919, stood whole):
  // the company's plant after the fire, by day from its front corner: burnt-out walls and charred beams; the manager in front
  // of it, worried
  closed: (s, f) => { const MG = gF(PLANT1.x + 5.95, PLANT1.z - 31.2);
    return { light: "day", dof: 0, focus: head(MG), closeup: true, plants: ["burnt", "none"], people: [P("manager", MG, "nervous", 0.3, { heading: PI - 0.3 })], smoke: smokeFrom([add(P1F, -2, -1, 5), add(P1F, 3, -1, 4)], f, 0.45, 3),
      cam: mv(s, f, { pos: add(P1F, 7.4, 1.55, -36), look: add(P1F, 1.3, -6.2, 4), fov: 58, roll: -0.02 }, { pos: add(P1F, 7.2, 1.55, -35.8), look: add(P1F, 1.1, -6.2, 4), fov: 58, roll: 0.02 }), noEngine: true,
      subjects: [["the burnt plant", add(P1F, 0, 1.5, 5), 4], ["the manager", head(MG), 0.25]] }; },
  // Years later, a federal investigation alleged...: the Department of Justice (its name on the wall): the investigator by the
  // window, holding up his report, serious (Crater review 2: he looked frightened; the window was a blank glowing panel)
  probe: (s, f) => { const IV = Rm(1.55, 0, 2.6);
    const cam = mv(s, f, { pos: Rm(0.45, 1.6, -1.3), look: Rm(1.15, 1.08, 2.5), fov: 48, roll: 0.02 }, { pos: Rm(0.6, 1.6, -1.3), look: Rm(1.2, 1.08, 2.5), fov: 48, roll: -0.02 }), H = held(cam, IV, "report", 1.06);
    return { light: "office", dof: 0.2, focus: head(IV), key: Rm(2.4, 2.6, 2.0), cam,
      roomSign: { text: "DEPARTMENT OF JUSTICE", p: Rm(1.3, 2.62, ROOM.z1 - 0.06), w: 1.5, bg: "#1e2a3e", fg: "#f2e6c4" },
      people: [P("inv", IV, "firm", 0, { hw: H.hw })], cards: [H.card], grips: H.grips,
      subjects: [["the investigator", head(IV), 0.25], ["the report", H.card.p, 0.1]] }; },
  // ...that a powerful London diamond syndicate...: the syndicate itself: two London financiers in top hats either side of the
  // board (DIAMOND SYNDICATE, LONDON, the red arrow to the Arkansas mine), one with his hand on the Arkansas card; the whole
  // board in frame (Crater review 2: the board ran off the frame and no syndicate was shown)
  syndicate: (s, f) => { const S1 = Rm(0.52, 0, ROOM.z1 - 1.3), S2 = Rm(-0.52, 0, ROOM.z1 - 1.3), u = u01(s, f);
    // (Crater review 4: the pointing hand ended at the board's frame, the money floated on a chest with both arms down, the
    // board's lettering was too small to read, and an empty desk filled the lower half): a big DIAMOND SYNDICATE / LONDON sign
    // on the wall (standing in for the muted caption words) over the board, the two financiers side by side under it, each
    // holding up a bundle of banknotes in both hands; framed from the knees up, no table
    const cam: Cam = { pos: Rm(0.05 + 0.08 * u, 1.6, -2.5), look: Rm(0.02 + 0.06 * u, 0.98, ROOM.z1), fov: 50, roll: 0.01 - 0.02 * u };
    const H1 = held(cam, S1, "cash", 1.0, 1.75), H2 = held(cam, S2, "cash", 1.0, 1.75);
    return { light: "board", dof: 0, focus: head(S1), key: Rm(0.5, 2.8, 1.5), cam, closeup: true,
      people: [P("synd1", S1, "firm", 0, { hw: H1.hw, heading: PI }), P("synd2", S2, "smile", 0.3, { hw: H2.hw, heading: PI })],
      cards: [H1.card, H2.card], grips: [...H1.grips, ...H2.grips],
      subjects: [["financier 1", head(S1), 0.25], ["financier 2", head(S2), 0.25], ["the money", H1.card.p, 0.05], ["the money 2", H2.card.p, 0.05]] }; },
  // ...had secretly worked to sabotage the mine.: at night outside plant 1, the syndicate's man (the same top hat) slipping a
  // bundle of banknotes to a plant worker, both men's hands on it; the ALLEGED stamp over them (Crater review 2: the same
  // investigator, paper and room as shot 19); in the yard in front of plant 1, seen from the plant's side
  // (Crater review 4: "sabotage the mine" played over a night road with no mine in the picture): from the road, the plant
  // whole behind them at night, the two men in the near yard passing the money
  sabotage: (s, f) => { const th = -0.42, d: V3 = [Math.sin(th), 0, Math.cos(th)], r: V3 = [-Math.cos(th), 0, Math.sin(th)], Pc = add(P1F, 0, 0, 5);
    // (Crater recheck of 0540: the ALLEGED stamp lay across the top third of the mine, its roof and its sign): the lens low
    // (1 m) and tipped a little up, the two men further off, so the whole mine, roof and DIAMOND MINING CO. sign, sits in
    // the band between the stamp's settled bottom edge and the captions, the sign above both men's hats
    const C = add(Pc, -35 * d[0], 0, -35 * d[2]), M0 = add(C, 10.5 * d[0], 0, 10.5 * d[2]), A = add(M0, 0.55 * r[0], 0, 0.55 * r[2]), Bw = add(M0, -0.55 * r[0], 0, -0.55 * r[2]);
    const cam = mv(s, f, { pos: add(C, 0.2 * r[0], 1.0, 0.2 * r[2]), look: add(Pc, 0, 2.6, 0), fov: 70, roll: -0.02 }, { pos: add(C, -0.1 * r[0], 1.0, -0.1 * r[2]), look: add(Pc, -0.3 * r[0], 2.6, -0.3 * r[2]), fov: 70, roll: 0.01 }), C1 = swap(cam, A, Bw, "cash", 0.98, 1.3);
    return { light: "night", dof: 0, focus: head(M0), cam, key: add(M0, 0, 4.5, -4), fireLight: [[add(M0, 1.0, 3.5, -4), 14]], noEngine: true, plants: ["whole", "none"],
      people: [P("synd1", A, "smile", -0.4, { hw: [C1.a], heading: PI }), P("sorter", Bw, "nervous", 0.4, { hw: [C1.b], heading: PI })],
      cards: [C1.card], grips: [C1.a, C1.b],
      subjects: [["the mine", add(P1F, 0, 4, 3), 4], ["the financier", head(A), 0.25], ["the worker", head(Bw), 0.25], ["the money", C1.card.p, 0.05]] }; },
  // In 1972, Arkansas bought...: the state's official on the field holding up the signed deed (DEED, STATE OF ARKANSAS, a red
  // seal) in both hands, the farmhouse behind; deed and seal well above the captions (Crater review 2)
  deed: (s, f) => { const cam = mv(s, f, { pos: add(OFF, 0.05, 1.5, -4.7), look: add(OFF, -0.35, 1.15, 1), fov: 46, roll: 0.02 }, { pos: add(OFF, -0.05, 1.5, -4.5), look: add(OFF, -0.35, 1.15, 1), fov: 46, roll: -0.01 }), H = held(cam, OFF, "deed", 1.02);
    return { light: "today", dof: 0.15, focus: head(OFF), cam, people: [P("official", OFF, "smile", 0, { hw: H.hw, heading: PI })], cards: [H.card], grips: H.grips,
      subjects: [["the official", head(OFF), 0.25], ["the deed", H.card.p, 0.1], ["the seal", add(H.card.p, 0, -0.12, 0), 0.03]] }; },
  // ...the land and turned it into a state park.: the new park sign whole across the top of the frame, the ranger in front of
  // it, close and big, waving visitors in; the camera slides along the road (Crater review 2: a side-on ranger with no arms,
  // under the captions, the lower third empty road)
  park: (s, f) => { const SG = Fm(PSIGN.x, PSIGN.y, PSIGN.z), RG = gF(PSIGN.x + PSIGN.w / 2 + 0.42, PSIGN.z - 0.45), u = u01(s, f);
    // (Crater review 3: the ranger waved beside the sign with no hand on it, the sign ran off the right edge and the farmhouse
    // was half hidden behind it): the ranger at the sign's screen-left end, his hand on its lower corner; the sign whole with a
    // margin; the farmhouse left out
    const hand = add(gF(PSIGN.x + PSIGN.w / 2 - 0.05, PSIGN.z), 0, PSIGN.y - PSIGN.h / 2 + 0.08, -0.16);
    return { light: "today", dof: 0.04, focus: head(RG), noHouse: true, people: [P("ranger", RG, "smile", 0, { heading: PI, hw: [hand] })],
      cam: { pos: add(SG, 4.7 - 0.15 * u, 0.9, -15.2), look: add(SG, 0.1 - 0.06 * u, -1.9, 0), fov: 46, roll: 0.02 - 0.03 * u },
      subjects: [["the sign", SG, 0.5], ["the ranger", head(RG), 0.25], ["the ranger's hand on the sign", hand, 0.05]] }; },
  // Today, anyone can pay a small fee...: at the park's fee booth (PARK ADMISSION over its window): the visitor hands his money
  // over the counter and the ranger hands him his ticket, all four hands above the counter (Crater review 2: the visitor
  // handed over a ticket; no money; the clerk's hands were hidden)
  // (Crater review 3: the visitor held both the money and the ticket, the clerk's hands hidden behind the counter, and a
  // building was cut at the left edge): one thing at a time over the counter, high enough that the clerk's hand shows above
  // it: first the money (both their hands on it), then the ticket (both their hands on it); the farmhouse left out
  fee: (s, f) => { const RG = gF(BOOTH.x + 0.35, BOOTH.z - 0.22), DD = gF(BOOTH.x - 1.0, BOOTH.z - 0.8), u = u01(s, f), first = u < 0.5;
    const cam = mv(s, f, { pos: add(gF(BOOTH.x - 0.05, BOOTH.z - 0.5), -0.13, 1.75, -6.6), look: add(gF(BOOTH.x - 0.05, BOOTH.z - 0.5), -0.13, 1.45, 1), fov: 56, roll: 0.02 }, { pos: add(gF(BOOTH.x - 0.05, BOOTH.z - 0.5), -0.1, 1.75, -6.4), look: add(gF(BOOTH.x - 0.05, BOOTH.z - 0.5), -0.13, 1.45, 1), fov: 56, roll: -0.02 });
    const X = first ? swap(cam, DD, RG, "cash", 1.3, 1.4) : swap(cam, DD, RG, "ticket", 1.3, 1.7);
    return { light: "today", dof: 0.2, focus: head(RG), cam, noHouse: true, people: [P("ranger", RG, "smile", -0.4, { hw: [X.b], heading: PI, noCast: true }), P("dad", DD, "smile", 0.4, { hw: [X.a], noCast: true, heading: PI })],
      cards: [X.card], grips: [X.a, X.b],
      subjects: [["the ranger", head(RG), 0.25], ["the visitor", head(DD), 0.25], [first ? "the money" : "the ticket", X.card.p, 0.05], ["the booth sign", Fm(BOOTH.x, 2.29, BOOTH.z - 0.05), 0.2]] }; },
  // ...dig in the dirt, and keep whatever they find.: a couple in the field, from low: the father behind in profile digging (blade
  // in, a load out) beside his heap; the mother kneeling near the lens with the stone they found in her open palm at her chest;
  // the blade, the hole and the stone all above the captions (Crater review 2)
  dig2: (s, f) => { const u = u01(s, f), cam = mv(s, f, { pos: add(gF(-2.0, 1.0), 0, 1.15, 0), look: add(gF(-2.4, 8.2), 0, 0.36, 0), fov: 48, roll: 0.02 }, { pos: add(gF(-2.05, 1.2), 0, 1.15, 0), look: add(gF(-2.45, 8.2), 0, 0.36, 0), fov: 48, roll: -0.02 });
    const D = digSide(DAD, 0.3 + 0.7 * u, cam, true), kh = add(MOM, -0.42, 1.18, -0.25);
    return { light: "today", dof: 0.15, focus: head(DAD), cam,
      people: [P("dad", DAD, "smile", 0, { side: { phase: 0, mirror: D.mirror, stand: true, carry: D.h1, carry2: D.h2 } }), P("mom", MOM, "smile", 0.5, { hw: [kh], heading: PI })],
      shovels: [D.sh], holes: [D.hole], heaps: [{ p: add(D.g, -camRight(cam)[0] * 1.0, -0.02, 0.3), r: 0.36 }],
      gems: [{ p: add(kh, 0, 0.022, -0.04), s: 0.042, spark: 1.2 }],
      subjects: [["the father", head(DAD), 0.25], ["the mother", head(MOM), 0.25], ["the stone", kh, 0.05], ["the blade", L3(D.sh.a, D.sh.b, 0.68), 0.1]] }; },
  // Visitors have found tens of thousands of diamonds.: four visitors side by side across the field, each big in frame and
  // each with an action: one standing with a found stone on his palm at his chest, one kneeling with hers, a girl shaking a
  // sieve that glints, a man digging; more glints on the soil (Crater review 2: tiny visitors stacked on each other, stones
  // held at the ears like phones, tools that read as rings)
  // (Crater review 3: four across ran off both edges, the digger stood in the Like column and leaned on his spade like a cane,
  // the spade turned edge-on, the sieve read as a plank): three visitors, all inside the frame: one standing left with his
  // stone on his palm, the girl right of centre with her sieve tipped toward the lens so it reads round, and behind them
  // between the two a man in profile digging once (blade in, levered, lifted with a load), his spade in his own card plane
  visitors: (s, f) => { const u = u01(s, f), cam = mv(s, f, { pos: add(gF(-3.2, 3.4), 0, 1.75, 0), look: add(gF(-3.2, 10.2), 0, 0.3, 0), fov: 50, roll: 0.02 }, { pos: add(gF(-3.17, 3.6), 0, 1.72, 0), look: add(gF(-3.17, 10.2), 0, 0.3, 0), fov: 50, roll: -0.01 });
    const A5 = gF(-2.15, 10.0), A4 = gF(-3.75, 9.8), A1 = gF(-2.75, 12.6);
    const d1 = digSide(A1, Math.min(1, 0.42 + 0.7 * u), cam, true), sv = add(A4, 0.0 + 0.03 * Math.sin(f * 0.9), 0.43, -0.32), h5 = add(A5, -0.42, 1.18, -0.25);
    const ppl: Person3[] = [P("vis3", A5, "smile", 0, { hw: [h5], heading: PI }),
      P("kid", A4, "smile", 0.2, { hw: [add(sv, -0.3, 0.0, -0.06), add(sv, 0.3, 0.0, -0.06)], heading: PI }), P("vis2", A1, "smile", 0, { side: { phase: 0, mirror: d1.mirror, stand: true, carry: d1.h1, carry2: d1.h2 } })];
    const glints: V3[] = [[-0.5, 8.4], [0.6, 8.0], [-1.4, 7.8], [1.3, 8.9]].map(([x, z]) => add(gF(x - 2.95, z), 0, 0.012, 0));
    return { light: "today", dof: 0, focus: gF(-3, 10), noHouse: true, people: ppl, shovels: [d1.sh], holes: [d1.hole], sieve: { p: sv, tilt: -0.5 }, grips: [add(sv, -0.3, 0.0, -0.06), add(sv, 0.3, 0.0, -0.06)], cam, bucket: gF(-2.6, 9.7),
      heaps: [{ p: add(d1.g, -camRight(cam)[0] * 0.9, -0.02, 0.4), r: 0.34 }],
      gems: [{ p: add(h5, 0, 0.022, -0.04), s: 0.042, spark: 1.3 }, { p: add(sv, 0.05, 0.05, -0.05), s: 0.03, spark: 1.1 }, { p: add(sv, -0.08, 0.04, 0.0), s: 0.028, spark: 1.1 }, ...glints.map((p) => ({ p, s: 0.03, spark: 1.6 }))],
      subjects: [...ppl.map((q, i) => [`visitor ${i + 1}`, head(q.p, 1.5), 0.25] as [string, V3, number]), ["the sieve", sv, 0.28], ["the blade", L3(d1.sh.a, d1.sh.b, 0.68), 0.1]] }; },
  // So... was it bad luck... or sabotage?: Huddleston on his field again (1906), friendly, right of centre (his brim left of the
  // Like column); the subscribe card over the open ground left of him, held to the last frame
  // (Crater review 2: the mascot's feet at about 57 % on the ground with open sky behind his head and shoulders: the camera is
  // high and nearly level, so the horizon sits at about 44 %, and Huddleston stands further off, right of centre, his head under
  // the card)
  end: (s, f) => { const hold: Cam = { pos: add(HEND, 0.78, 2.1, -6.8), look: add(HEND, 0.78, 1.755, 0), fov: 46, roll: 0 };
    // (Crater review 4: the caption SO sat on his arm): he stands right of the captions (left of the Like column), under the
    // end card's right end
    // while the last captions play he stands high, his feet above them; as the end card pops in the camera tilts up so he
    // stands under it
    const hi: Cam = { ...hold, look: add(HEND, 0.78, 0.62, 0) }, T0 = TOTAL - 100 - 6;
    const cam = f < T0 ? move({ ...hi, pos: add(hi.pos, 0.3, 0.05, -0.3) }, hi, f, s.a, s.a + 30) : move(hi, hold, f, T0, T0 + 14);
    return { light: "day", dof: 0.2, focus: head(HEND), cam, noHouse: true, people: [P("hud", HEND, "smile", 0, { heading: PI, noCast: true })], subjects: [["Huddleston", head(HEND), 0.25]] }; },
};
/** a burning plant: flames bursting out of every front window (their bases at the sill, licking up the wall) and a row of big
 *  flames along the roof, set toward the camera so the roof never cuts their soft bases (Crater review 2: flames cut by the
 *  roof line drew hard straight bases); k = 0 plant 1, 1 plant 2 */
const firePlant = (k: number, f: number, sz: number) => { const P = k === 0 ? PLANT1 : PLANT2, { hw, d, h, yaw } = P, c = Math.cos(yaw), sn = Math.sin(yaw), base = gF(P.x, P.z);
  const at = (x: number, y: number, z: number): V3 => add(base, x * c + z * sn, y, -x * sn + z * c);
  const flames: { p: V3; s: number; toCam?: number }[] = [];
  const wxs = [-5.4, -2.2, 2.2, 5.4].filter((v) => Math.abs(v) < hw - 0.8);
  wxs.forEach((wx, i) => [2.0, 5.2].forEach((wy, j) => { const q = i * 2 + j; flames.push({ p: at(wx, wy - 0.72, -0.4), s: sz * (j ? 1.2 : 2.1) * (0.8 + 0.3 * Math.abs(Math.sin(q * 2.1 + f * 0.07))), toCam: 0.3 }); }));
  // plant 1 (near, low in the picture) burns along its right half only, so its roof fire never hides plant 2 behind it
  const n = k === 0 ? 5 : 9, x0 = -hw + 0.8, x1 = k === 0 ? -0.5 : hw - 0.8;
  for (let q = 0; q < n; q++) { const x = x0 + (q * (x1 - x0)) / (n - 1); flames.push({ p: at(x, h + 0.2 + 0.9 * Math.sin((q / (n - 1)) * PI), d * 0.3), s: sz * (k === 0 ? 4.0 : 5.0) + sz * 1.6 * Math.abs(Math.sin(q * 1.7 + k + f * 0.05)), toCam: 7 }); }
  return { flames }; };
/** the boiler house burning: flames over its roof (in front of the roof's edge, so nothing cuts them) and low round the
 *  flywheel and the boiler under it, their bases soft on the ground; the machines stay dark and solid (Crater review 2) */
const fireEngine = (f: number) => { const ex = ENGINE.x, ez = ENGINE.z;
  // (Crater review 3: an identical row of flames along the roof's front edge): tongues of different sizes at different depths
  // across the roof, each standing on it
  const roof = ([[-2.7, -1.9, 1.7], [-1.1, -0.6, 2.6], [0.2, -1.6, 1.3], [1.5, 0.3, 2.2], [2.8, -1.1, 1.5]] as number[][]).map(([dx, dz, sz], i): { p: V3; s: number; toCam?: number } =>
    ({ p: add(gF(ex + dx, ez + dz), 0, 3.95 - 0.12 * (dz - 0.2), 0), s: sz + 0.35 * Math.abs(Math.sin(i * 1.9 + f * 0.08)), toCam: 0.25 }));
  // low flames at the flywheel's foot and standing on the boiler's top (Crater review 3: set toward the lens they floated in
  // front of the wall): only a little toward the lens, so their feet stay on the iron
  const low = [[-2.6, 0.3, 0, 1.4, 0.2], [-0.7, 0.1, 0, 1.5, 0.2], [0.6, 0.7, 1.95, 1.0, 0.15], [2.1, 0.7, 1.95, 0.8, 0.15]].map(([dx, dz, y, sz, tc], i): { p: V3; s: number; toCam?: number } => ({ p: add(gF(ex + dx, ez + dz), 0, y, 0), s: sz + 0.3 * Math.abs(Math.sin(i * 2.3 + f * 0.09)), toCam: tc }));
  // (Crater review 4: flames on the boiler with nothing burning there): roof flames only
  void low; return roof; };
/** every shot is hand-held: a slow sway on top of its move */
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, loop = s.g === "hook" ? clamp01(f / 20) : s.g === "end" ? clamp01((TOTAL - 3 - f) / 20) : 1, sw = SHAKE.sway * 0.0032 * Math.min(d, 60) * loop;
  return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
/** a sideways blur on the cuts that whip */
const WHIP = new Set(["walk", "deal", "town", "sorting", "night", "dig", "probe", "deed", "fee"]);
export const whipAt = (s: ShotDef, f: number) => Math.max(WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0,
  s.g === "hook" ? Math.max(0, 1 - Math.abs(f - (HOOK2 + 1)) / 3) : 0, s.g === "fire" ? Math.max(0, 1 - Math.abs(f - (FIRE2 + 1)) / 3) : 0);

// ---------------- name tags and stamps (Shorts: nothing important above y = 19.6 %) ----------------
export type Item = { tail?: boolean; /** the tail's length (px), so its tip reaches the head */ tailPx?: number; x?: number; key: string; kind: "stamp" | "pill" | "call"; text: string; sub?: string; f0: number; f1: number; y: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const S = (g: string) => SHOTS.find((x) => x.g === g)!.a;
const DARK = "#2f2a3a", RED = "#e0332e", GREEN = "#2f7a4a";
/** a pill's red second line: big enough to read on a phone */
export const SUB = 58;
export const ITEMS = (): Item[] => ([
  { key: "1906", kind: "stamp", text: "AUGUST 1906", f0: W(1, "august"), f1: B("walk"), y: 21.5, rot: -3, bg: DARK, fg: "#ffffff", size: 120 },
  { key: "hud", kind: "pill", text: "JOHN WESLEY HUDDLESTON", sub: "farmer", f0: S("kneel"), f1: B("kneel"), y: 21, size: 66, tail: true, tailPx: 90 },
  { key: "36000", kind: "stamp", text: "$36,000", f0: W(3, "$36,000"), f1: B("deal"), y: 21.5, rot: 3, bg: GREEN, fg: "#ffffff", size: 140 },
  { key: "1919", kind: "stamp", text: "JANUARY 1919", f0: W(6, "january"), f1: B("night"), y: 21.5, rot: -2, bg: DARK, fg: "#ffffff", size: 100 },
  { key: "ozark", kind: "pill", text: "OZARK DIAMOND MINES", sub: "the rival plant", f0: FIRE2, f1: B("fire"), y: 21, size: 56, tail: true, tailPx: 60 },
  { key: "1924", kind: "stamp", text: "1924", f0: W(8, "1924"), f1: B("dig"), y: 18.8, rot: 3, bg: DARK, fg: "#ffffff", size: 90 },
  // (Crater review 4: the board's DIAMOND SYNDICATE, LONDON was too small to read): a name pill stands in for the muted words
  { key: "synd", kind: "pill", text: "DIAMOND SYNDICATE", sub: "London", f0: S("syndicate"), f1: B("syndicate"), y: 21, size: 60 },
  { key: "40ct", kind: "pill", text: "40 CARATS", sub: "largest in the U.S.", f0: S("bigstone"), f1: B("bigstone"), y: 21, size: 86 },
  { key: "alleged", kind: "stamp", text: "ALLEGED", f0: S("sabotage") + 4, f1: B("sabotage"), y: 19.5, x: 54, rot: -4, bg: RED, fg: "#ffffff", size: 90 },
  { key: "1972", kind: "stamp", text: "1972", f0: W(11, "1972"), f1: W(11, "arkansas"), y: 21.5, rot: 3, bg: DARK, fg: "#ffffff", size: 150 },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, f0: Math.max(i.f0, shotAt(i.f1 - 1).a) })).map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }))
  .map((i) => { const n = i.text.length, fit = i.kind === "stamp" ? Math.min(i.size ?? 160, 700 / (n * 0.75)) : i.kind === "pill" ? Math.min(i.size ?? 66, 840 / (n * 0.68)) : Math.min(i.size ?? 130, 960 / (n * 0.7));
    const halfPx = i.kind === "stamp" ? (fit + 80) / 2 + 24 : i.kind === "pill" ? (fit * 1.05 + (i.sub ? SUB * 1.1 : 0) + 60) / 2 : fit / 2;
    return { ...i, y: Math.max(i.y, 19.6 + (halfPx / 1920) * 100) }; });
/** caption words that something on screen already says are left out of the captions: the town sign says KIMBERLEY while
 *  "Kimberley," is spoken; the park sign says STATE PARK while "a state park." is spoken */
export const CAPTION_MUTE: [number, number][] = [[Wc(10, "london"), Wc(10, "had")], [Wc(4, "kimberley,"), Wc(4, "named")], [Wc(4, "hotel."), B("hotel")], [Wc(11, "a"), B("park")]];
void FIELD; void HOUSE; void DESK; void PLANT1;
