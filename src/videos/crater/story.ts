// The Crater of Diamonds Short: every shot's camera, cast and props, frame by frame (house moving camera: nothing is still).
// Cuts come from the narration (timeline.ts), so re-timing the voice re-times the shots. Sets are in place.ts; in each,
// cameras mostly sit on the -z side looking toward +z (world +x is screen LEFT).
import { Expr } from "../bridge/toon";
import { V3, FPS, Fm, Rm, groundY, FIELD, HOUSE, ROAD, HOTEL, TSIGN, PLANT1, PLANT2, ENGINE, PSIGN, BOOTH, DESK, BOARD, ROOM, HOOKGEM } from "./place";
import { SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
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
  lean?: number; eyes?: number; seated?: boolean; air?: boolean; noCast?: boolean; onBoard?: boolean;
  /** the way they face (a yaw: 0 = +z); set it for anyone a camera could get behind */
  heading?: number;
  /** in profile: walking (phase) or standing (stand); mirror = facing -x; carry = both hands out to a point; point = the near
   *  arm pointing at a point */
  side?: { phase: number; mirror: boolean; stride?: number; carry?: V3; carry2?: V3; stand?: boolean; point?: V3; sit?: boolean } };
export type CardKind = "ledger" | "report" | "ticket" | "bill" | "deed" | "cash";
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
  /** shovels from grip (a) to blade tip (b); load = a shovelful of soil on the blade */
  shovels?: { a: V3; b: V3; roll?: number; load?: boolean }[];
  /** hands on a held card: ink dots at these points (the holder's hands end there too) */
  grips?: V3[];
  /** heaps of dug soil (the middle of the base, radius) */
  heaps?: { p: V3; r: number }[];
  /** the fire's glow (additive discs): where, size */
  glows?: { p: V3; s: number }[];
  /** a wagon (the box's middle on the ground) and its team walking ahead of it */
  wagon?: { p: V3; yaw: number; phase: number };
  sieve?: { p: V3; tilt?: number; tiltZ?: number }; bucket?: V3;
  /** flames (base point, height), smoke puffs, the fire's lights [where, strength], the windows' glow 0..1 */
  fire?: { p: V3; s: number; toCam?: number }[]; smoke?: { p: V3; s: number; a: number }[]; fireLight?: [V3, number][]; glow?: number;
  /** each plant: whole or burnt; plant 1's door boarded up */
  plants?: ("whole" | "burnt")[]; closed?: boolean;
  /** plant 1's sorting table is there */
  table?: boolean;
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
/** where Huddleston kneels and finds them */
const K = gF(6, 12);
/** the deal: by the field's back fence, the farmhouse behind */
const DH = gF(12.4, 37.2), DB = gF(11.3, 37.0);
/** plant 1's front, the sorting table */
const P1F = gF(PLANT1.x, PLANT1.z), TBL = gF(PLANT1.x + 4.2, PLANT1.z - 3.0);
const P2F = gF(PLANT2.x, PLANT2.z);
/** the manager with the ledger, in front of plant 1 (screen right of the door) */
const MGR = gF(PLANT1.x - 3.2, PLANT1.z - 3.6);
/** the 1924 dig */
const DG = gF(-8, 18);
/** the end card: Huddleston on his field */
const HEND = gF(-1.5, 16);
const DAD = gF(2.75, 7.4), KID = gF(2.0, 8.9), MOM = gF(1.3, 7.6);
/** the state official with the deed, 1972 */
const OFF = gF(-3, 3);
const PI = Math.PI;
/** the camera's right (horizontal) */
const camRight = (c: Cam): V3 => { const fx = c.look[0] - c.pos[0], fz = c.look[2] - c.pos[2], l = Math.hypot(fx, fz) || 1; return [-fz / l, 0, fx / l]; };
/** a paper held up in front of a standing figure at p: centred at HOLD_Y (0.9 m) or `y`, 0.22 m toward the camera; both hands on
 *  its side edges (Eighth Sinks: a held prop sits in two visible hands at chest height; Crater review 1: the hands hung at the
 *  sides, so the hands are drawn as dots on the paper's edges and the arms end there) */
const held = (c: Cam, p: V3, kind: CardKind, y = 0.9, s = 1): { card: Card; hw: V3[]; grips: V3[] } => {
  const tx = c.pos[0] - p[0], tz = c.pos[2] - p[2], l = Math.hypot(tx, tz) || 1, cp = add(p, (tx / l) * 0.22, y, (tz / l) * 0.22), r = camRight(c), e = 0.148 * s;
  const L = add(cp, -r[0] * e, -0.04, -r[2] * e), Rr = add(cp, r[0] * e, -0.04, r[2] * e);
  return { card: { kind, p: cp, spin: 0, s }, hw: [L, Rr], grips: [L, Rr] }; };
/** a digger's shovel over a shot: thrust down into the soil (first 40 %), then lifted out with a load. Blade in front of him,
 *  to his side; returns the shovel and both hands */
const digging = (p: V3, u: number, side = -1): { sh: { a: V3; b: V3; load: boolean }; hw: V3[] } => {
  const k = u < 0.4 ? smooth(u / 0.4) : 1 - smooth((u - 0.4) / 0.6) * 0.0, lift = u < 0.4 ? 0 : smooth((u - 0.4) / 0.5);
  const bl = add(p, side * 0.32, -0.02 - 0.14 * k + 0.32 * lift, -0.55 + 0.1 * lift), gp = add(p, side * 0.06, 1.12 - 0.12 * k + 0.1 * lift, -0.26 + 0.04 * lift);
  return { sh: { a: gp, b: bl, load: lift > 0.25 }, hw: [add(gp, 0, -0.02, 0), L3(gp, bl, 0.4)] }; };

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // Diamonds were lying in this Arkansas field... : one rough diamond lying on the soil of the field, low and close, its shadow
  // beside it; behind it the rest of the field, the grass beyond its back edge, the rail fence and Huddleston's farmhouse. The
  // camera eases back and a little up
  hook: (s, f) => { const u = smooth(u01(s, f) * 1.1), hx = HOUSE.x - HOOKGEM.x, hz = HOUSE.z - HOOKGEM.z, hl = Math.hypot(hx, hz), dx = hx / hl, dz = hz / hl;
    // (Crater review 2: the stone sits in the soil in a furrow with its shadow beside it, framed at about half height, the plough
    // ridges filling the frame below it and leading to the farmhouse)
    const D = 1.55 + 0.25 * u, h = 0.3 + 0.04 * u, pos = add(GEM0, -dx * D + 0.05, h, -dz * D), a = Math.atan2(h, D) - 0.056, look = add(pos, dx * 10, -10 * Math.tan(a), dz * 10);
    return { light: "day", dof: 0.1, focus: GEM0, closeup: true, gems: [{ p: GEM0, s: 0.07, spark: 0.9 }], gemShadow: { p: gF(HOOKGEM.x, HOOKGEM.z), s: 0.065 },
      cam: { pos, look, fov: 58, roll: 0.01 - 0.02 * u },
      subjects: [["the diamond", GEM0, 0.03], ["the farmhouse", Fm(HOUSE.x, 1.0, HOUSE.z - 0.2), 3]] }; },
  // ...and every company that tried to mine it lost money.: the mine manager in front of his washing plant, nervous, holding up
  // the company ledger with LOSS ringed in red, both hands on it
  company: (s, f) => { const cam = mv(s, f, { pos: add(MGR, 0.35, 1.9, -3.5), look: add(MGR, 0.1, 0.8, 0.6), fov: 50, roll: 0.02 }, { pos: add(MGR, 0.3, 1.88, -3.2), look: add(MGR, 0.1, 0.8, 0.6), fov: 50, roll: -0.01 });
    const H = held(cam, MGR, "ledger");
    return { light: "day", dof: 0.25, focus: head(MGR), cam, people: [P("manager", MGR, "nervous", 0, { hw: H.hw, heading: PI })], cards: [H.card], grips: H.grips,
      subjects: [["the ledger", H.card.p, 0.1], ["the manager", head(MGR), 0.25], ["the plant", Fm(PLANT1.x - 3, 1.6, PLANT1.z), 1.5]] }; },
  // In August 1906, a farmer named...: Huddleston walking across his field in profile (screen left), the house behind
  walk: (s, f) => { const q = walkOn("hud", -1.2, 12.6, 1.15, t(f - s.a), "smile"), hx = q.p[0];
    return { light: "day", dof: 0.15, focus: head(q.p), people: [q],
      cam: { pos: add(q.p, -0.6, 1.25, -4.6), look: add(q.p, 0.45, 1.0, 0.6), fov: 44, roll: 0.02 * Math.sin(hx) },
      subjects: [["Huddleston", head(q.p), 0.25]] }; },
  // ...John Wesley Huddleston found two glittering...: kneeling in his field, the two stones he has just found in his open
  // hand, held out at his chest above the captions
  kneel: (s, f) => { const hand = add(K, -0.24, 0.8, -0.3);
    return { light: "day", dof: 0.2, focus: add(K, 0, 0.9, 0), people: [P("hud", K, "smile", 0, { mode: "kneel", hw: [hand], heading: PI })],
      gems: [{ p: add(hand, -0.03, 0.035, -0.03), s: 0.034, spark: 1.1 }, { p: add(hand, 0.03, 0.03, -0.035), s: 0.03, spark: 1.1 }],
      cam: mv(s, f, { pos: add(K, 1.0, 1.15, -3.55), look: add(K, 0.05, 0.93, 0), fov: 44, roll: 0.02 }, { pos: add(K, 0.92, 1.13, -3.4), look: add(K, 0.05, 0.93, 0), fov: 44, roll: -0.02 }),
      subjects: [["Huddleston", add(K, 0, 1.0, 0), 0.25], ["the stones", add(hand, 0, 0.035, -0.03), 0.02]] }; },
  // ...stones on his land near Murfreesboro.: standing, the two stones in his open hand at his chest, glinting
  stones: (s, f) => { const hd = add(K, -0.32, 1.36, -0.22);
    return { light: "day", dof: 0.35, focus: head(K), closeup: true, people: [P("hud", K, "smile", 0, { hw: [hd], heading: PI })],
      gems: [{ p: add(hd, -0.02, 0.05, -0.03), s: 0.042 }, { p: add(hd, 0.05, 0.04, -0.02), s: 0.036 }],
      cam: mv(s, f, { pos: add(K, 0.0, 1.45, -3.1), look: add(K, 0.0, 1.22, 0), fov: 40, roll: -0.02 }, { pos: add(K, 0.0, 1.45, -2.95), look: add(K, 0.0, 1.22, 0), fov: 40, roll: 0.01 }),
      subjects: [["the stones", add(hd, 0.02, 0.04, -0.03), 0.02], ["Huddleston", head(K), 0.25]] }; },
  // Experts confirmed it. They were real diamonds.: the office: the jeweller (glasses) holds the stone out in front of him at
  // chest height, looking at it; the geologist, side-on a step away, points at it, his hand at the stone
  experts: (s, f) => { const E1 = Rm(0.32, 0, 0.45), E2 = Rm(-0.46, 0, 0.5), st = Rm(0.0, 1.04, 0.25);
    return { light: "office", dof: 0.15, focus: st, key: Rm(1.6, 2.6, 0.5),
      people: [P("exp1", E1, "smile", -0.6, { hw: [add(st, 0.03, -0.04, 0)] }), P("exp2", E2, "smile", 0, { side: { phase: 0, mirror: false, stand: true, point: add(st, -0.05, -0.01, 0) } })],
      gems: [{ p: add(st, 0, 0.03, -0.03), s: 0.05, spark: 1.2 }],
      cam: mv(s, f, { pos: Rm(-0.08, 1.5, -2.75), look: Rm(-0.06, 1.08, 0.5), fov: 46, roll: 0.02 }, { pos: Rm(-0.04, 1.49, -2.6), look: Rm(-0.06, 1.08, 0.5), fov: 46, roll: -0.02 }),
      subjects: [["the jeweller", head(E1), 0.25], ["the stone", st, 0.02], ["the geologist", head(E2), 0.25]] }; },
  // He agreed to sell the farm to mining men for $36,000...: Huddleston and the mining men's buyer shaking hands by the field's
  // back fence, the farmhouse behind
  deal: (s, f) => { const mid = add(L3(DH, DB, 0.5), 0, 1.0, -0.22);
    return { light: "day", dof: 0.2, focus: head(L3(DH, DB, 0.5)), people: [P("hud", DH, "smile", 0, { hw: [add(mid, 0.03, 0, 0)], heading: PI }), P("buyer", DB, "smile", 0, { hw: [add(mid, -0.03, 0, 0)], heading: PI })],
      cam: mv(s, f, { pos: add(L3(DH, DB, 0.5), -0.15, 1.5, -5.0), look: add(L3(DH, DB, 0.5), -0.15, 1.1, 1), fov: 46, roll: -0.02 }, { pos: add(L3(DH, DB, 0.5), -0.12, 1.5, -4.75), look: add(L3(DH, DB, 0.5), -0.12, 1.1, 1), fov: 46, roll: 0.02 }),
      subjects: [["Huddleston", head(DH), 0.25], ["the buyer", head(DB), 0.25], ["the handshake", mid, 0.1]] }; },
  // ...and fortune seekers poured into Pike County.: a stream of people coming up the dirt road toward the field, two files of
  // men with shovels and bundles and a loaded wagon with its team among them, from high on the road's shoulder looking back
  // down it (Crater review 1: three men in single file did not read as pouring in)
  seekers: (s, f) => { const tt = t(f - s.a), v = 1.3, X0 = -50, Z = ROAD.z;
    const lanes: [string, number, number, boolean][] = [["fs1", -60, -1.5, true], ["fs2", -60.5, -0.3, false], ["fs3", -63.5, -1.6, true], ["fs4", -66.5, -0.4, false], ["fs5", -70, -1.5, false], ["fs6", -74, -0.3, true], ["fs7", -78.5, -1.4, false], ["fs8", -83, -0.4, true]];
    const ppl = lanes.map(([w, x0, dz]) => walkOn(w, x0, Z + dz, v, tt, "smile"));
    const shovels: { a: V3; b: V3 }[] = [];
    lanes.forEach(([, , , sh], i) => { if (!sh) return; const q = ppl[i]; q.side!.carry = add(q.p, 0.28, 0.95, 0); shovels.push({ a: add(q.p, 0.28, 0.95, -0.08), b: add(q.p, 0.95, 0.3, -0.08) }); });
    const wx = -74.5 + v * tt, wz = Z + 1.15, wp = gF(wx, wz);
    const drv = P("driver", add(wp, 1.7, 1.5, -0.1), "smile", 0, { air: true, onBoard: true, noCast: true, side: { phase: 0, mirror: false, sit: true } });
    return { light: "day", dof: 0, focus: head(ppl[1].p), people: [...ppl, drv], shovels, wagon: { p: wp, yaw: 0, phase: (wx + 5.9) / 1.7 },
      cam: { pos: Fm(X0 + 0.4 * tt, 3.4, Z - 2.3), look: Fm(X0 - 22 + 0.6 * tt, -0.5, Z + 0.6), fov: 46, roll: 0.02 },
      subjects: ppl.slice(0, 4).map((q, i) => [`seeker ${i + 1}`, head(q.p), 0.25] as [string, V3, number]) }; },
  // Promoters even built a town called Kimberley, named after South Africa's diamond city...: the promoter in his cream suit
  // beside the new town sign, his hand on its post, the general store behind; seen from across the road
  town: (s, f) => { const PR = gF(TSIGN.x - 2.45, TSIGN.z - 0.45), post = Fm(TSIGN.x - (TSIGN.w / 2 - 0.2), 1.05, TSIGN.z - 0.12);
    return { light: "day", dof: 0, focus: head(PR), people: [P("promo", PR, "smile", 0, { hw: [post], heading: PI })],
      cam: mv(s, f, { pos: Fm(TSIGN.x - 0.1, 2.5, TSIGN.z - 10.6), look: Fm(TSIGN.x - 0.75, 1.95, TSIGN.z), fov: 58, roll: 0.02 }, { pos: Fm(TSIGN.x - 0.5, 2.5, TSIGN.z - 10.2), look: Fm(TSIGN.x - 0.8, 1.95, TSIGN.z), fov: 58, roll: -0.01 }),
      subjects: [["the town sign", Fm(TSIGN.x, TSIGN.y, TSIGN.z), 0.5], ["the promoter", head(PR), 0.25]] }; },
  // ...with a three-story hotel.: the hotel from the street, low and rising
  hotel: (s, f) => { const u = u01(s, f), HF = Fm(HOTEL.x, 0, HOTEL.z);
    return { light: "day", dof: 0, focus: add(HF, 0, 5, 0),
      cam: { pos: add(HF, 3 - 1.5 * u, 3.6 + 1.4 * smooth(u), -30.5 + 1.5 * u), look: add(HF, 0.3, 4.4, 0), fov: 55, roll: 0.02 - 0.03 * u },
      subjects: [["the hotel", add(HF, 0, 6, -0.5), 2]] }; },
  // But the diamonds were too rare to pay...: the sorter behind plant 1's table, side-on, both hands in the washed gravel,
  // picking through it
  sorting: (s, f) => { const SR = add(TBL, 0.52, 0, 0.3), u = u01(s, f), hp = add(TBL, 0.02 + 0.05 * Math.sin(f * 0.3), 1.0, 0.1);
    return { light: "day", dof: 0.2, focus: add(TBL, 0.2, 1.1, 0.4), people: [P("sorter", SR, "nervous", 0, { side: { phase: 0, mirror: true, stand: true, carry: hp } })],
      cam: { pos: add(TBL, 0.35 - 0.2 * u, 2.25, -2.95 + 0.15 * u), look: add(TBL, 0.25, 0.98, 0.45), fov: 46, roll: 0.02 - 0.02 * u },
      subjects: [["the sorter", head(SR), 0.25], ["the gravel", add(TBL, -0.2, 0.96, 0), 0.2]] }; },
  // ...and the companies sank into debt.: the office: a banker holding up an overdue bill, the manager behind the desk with
  // the ledger, worried; both papers in both hands
  debt: (s, f) => { const MG = Rm(0.3, 0, 2.15), BK = Rm(-0.4, 0, 0.45);
    const cam = mv(s, f, { pos: Rm(-0.25, 1.6, -2.7), look: Rm(-0.25, 0.74, 1.6), fov: 50, roll: -0.02 }, { pos: Rm(-0.25, 1.6, -2.55), look: Rm(-0.25, 0.74, 1.6), fov: 50, roll: 0.02 });
    const B1 = held(cam, BK, "bill"), B2 = held(cam, MG, "ledger", 1.0);
    return { light: "office", dof: 0.15, focus: head(BK), key: Rm(1.6, 2.6, 0.5), cam,
      people: [P("banker", BK, "set", 0, { hw: B1.hw }), P("manager", MG, "nervous", 0, { hw: B2.hw })],
      cards: [B1.card, B2.card], grips: [...B1.grips, ...B2.grips],
      subjects: [["the bill", B1.card.p, 0.1], ["the banker", head(BK), 0.25], ["the manager", head(MG), 0.25]] }; },
  // Then, on a single night in January 1919...: plant 1 at night under the stars, quiet; a first glow in its windows at the end
  night: (s, f) => { const u = u01(s, f);
    return { light: "night", dof: 0, focus: add(P1F, 0, 4, 0), glow: smooth((u - 0.65) / 0.35) * 0.7, fireLight: [[add(P1F, 1.5, 4.6, -7.5), 70], [add(P1F, 0, 3, 2), 30 * smooth((u - 0.65) / 0.35)]],
      cam: mv(s, f, { pos: add(P1F, 14, 5.2, -30), look: add(P1F, -2, 4.6, 5), fov: 46, roll: 0.02 }, { pos: add(P1F, 13, 5.1, -28), look: add(P1F, -2, 4.6, 5), fov: 46, roll: -0.02 }),
      subjects: [["the plant", add(P1F, 0, 4, 0), 3]] }; },
  // ...fires tore through two rival diamond plants.: both plants burning in one picture, from the road: plant 1 (grey planks,
  // DIAMOND MINING CO.) near on the right, its rival plant 2 (barn red, green roof, OZARK DIAMOND MINES) across the field on
  // the left; flames out of every window and over the roofs, the smoke lit from below
  fire: (s, f) => { const a = firePlant(0, f, 1), b = firePlant(1, f, 1.15), fl = { flames: [...a.flames, ...b.flames], glows: [...a.glows, ...b.glows] };
    return { light: "night", dof: 0, focus: add(P1F, 10, 4, 30), glow: 1, fire: fl.flames, glows: fl.glows,
      smoke: [...smokeFrom([add(P1F, 0, 12, 5), add(P1F, -4, 11, 4)], f, 1.3, 4), ...smokeFrom([add(P2F, 0, 11, 4)], f, 1.3, 4)],
      fireLight: [[add(P1F, 0, 7, -6), 420], [add(P2F, 0, 7, -6), 420], [add(P1F, 10, 4, -20), 120]],
      cam: mv(s, f, { pos: add(P1F, 8, 13, -84), look: add(P1F, 8.5, 4.5, 30), fov: 44, roll: 0.01 }, { pos: add(P1F, 8.3, 12.9, -82), look: add(P1F, 8.5, 4.5, 30), fov: 44, roll: -0.01 }),
      subjects: [["plant 1", add(P1F, 0, 5, 3), 4], ["plant 2", add(P2F, 0, 5, 3), 4]] }; },
  // Buildings and machines burned, and many suspected arson.: plant 1's end and its boiler house burning: flames out of the
  // plant's windows and over the boiler house roof, the boiler and the red flywheel under it lit by the fire; the two
  // owners in front, side-on, turned to it, one with his hand at his mouth
  machines: (s, f) => { const EN = gF(ENGINE.x, ENGINE.z), O1 = gF(ENGINE.x - 2.66, ENGINE.z - 6.38), O2 = gF(ENGINE.x - 3.3, ENGINE.z - 5.2), fl = fireEngine(f);
    return { light: "night", dof: 0.1, focus: add(EN, 0, 2, 0), glow: 1, key: add(EN, 0, 3, 0), fire: fl.flames, glows: fl.glows,
      people: [P("own1", O1, "nervous", 0, { noCast: true, side: { phase: 0, mirror: true, stand: true } }), P("own2", O2, "nervous", 0, { noCast: true, side: { phase: 0, mirror: true, stand: true } })],
      smoke: smokeFrom([add(EN, 0, 5, 0.5), add(EN, 8, 8, 6)], f, 0.8, 4),
      fireLight: [[add(EN, 0.5, 2.5, -3.5), 160], [add(EN, 9, 4, -2), 200], [add(EN, -2, 2.5, -6), 60]],
      cam: mv(s, f, { pos: add(EN, -7.5, 1.75, -11.5), look: add(EN, 4.5, 1.5, 4.5), fov: 48, roll: 0.02 }, { pos: add(EN, -7.2, 1.75, -11.1), look: add(EN, 4.5, 1.5, 4.5), fov: 48, roll: -0.02 }),
      subjects: [["the flywheel", add(EN, -1.6, 1.35, -0.3), 1.2], ["the first owner", head(O1), 0.25], ["the second owner", head(O2), 0.25]] }; },
  // In 1924, a worker dug up a 40-carat...: the worker digging in the field: the blade driven into the soil, then lifted out
  // with a load; a heap of dug soil beside him
  dig: (s, f) => { const u = u01(s, f), D = digging(DG, u);
    return { light: "day", dof: 0.2, focus: head(DG), people: [P("basham", DG, "set", 0, { hw: D.hw, heading: PI })],
      shovels: [D.sh], heaps: [{ p: add(DG, 0.75, -0.02, -0.25), r: 0.42 }, { p: add(DG, 1.05, -0.02, 0.3), r: 0.3 }],
      cam: mv(s, f, { pos: add(DG, -2.3, 1.75, -4.5), look: add(DG, -0.3, 1.22, 0), fov: 46, roll: -0.02 }, { pos: add(DG, -2.2, 1.75, -4.35), look: add(DG, -0.3, 1.22, 0), fov: 46, roll: 0.02 }),
      subjects: [["the worker", head(DG), 0.25], ["the shovel", D.sh.a, 0.2]] }; },
  // ...stone, the biggest diamond ever found in the United States.: the worker holding the big stone up on his palm beside
  // his face, grinning
  bigstone: (s, f) => { const hd = add(DG, -0.3, 1.34, -0.24);
    return { light: "day", dof: 0.35, focus: head(DG), closeup: true, people: [P("basham", DG, "smile", 0, { hw: [hd], heading: PI })],
      gems: [{ p: add(hd, 0.0, 0.085, -0.06), s: 0.1, spark: 0.5 }], heaps: [{ p: add(DG, 0.75, -0.02, -0.25), r: 0.42 }],
      cam: mv(s, f, { pos: add(DG, 0.3, 1.55, -3.6), look: add(DG, -0.15, 1.42, 0), fov: 42, roll: 0.02 }, { pos: add(DG, 0.26, 1.55, -3.45), look: add(DG, -0.15, 1.42, 0), fov: 42, roll: -0.01 }),
      subjects: [["the big diamond", add(hd, 0.0, 0.085, -0.06), 0.08], ["the worker", head(DG), 0.25]] }; },
  // Still, the mining never paid.: plant 1 by day, idle, its door boarded up with a CLOSED sign, from off its left side
  closed: (s, f) => ({ light: "day", dof: 0, focus: add(P1F, 0, 2, 0), closed: true,
    cam: mv(s, f, { pos: add(P1F, 2.4, 2.2, -13), look: add(P1F, 0, 2.3, 0), fov: 46, roll: -0.02 }, { pos: add(P1F, 2.2, 2.15, -12.3), look: add(P1F, 0, 2.3, 0), fov: 46, roll: 0.02 }),
    subjects: [["the closed sign", add(P1F, 0, 1.75, -0.14), 0.3]] }),
  // Years later, a federal investigation alleged...: the investigator in the office by the window, holding the report
  probe: (s, f) => { const IV = Rm(1.5, 0, 2.5);
    const cam = mv(s, f, { pos: Rm(0.1, 1.6, -1.4), look: Rm(1.2, 1.05, 2.4), fov: 48, roll: 0.02 }, { pos: Rm(0.2, 1.6, -1.2), look: Rm(1.2, 1.05, 2.4), fov: 48, roll: -0.02 }), H = held(cam, IV, "report");
    return { light: "office", dof: 0.2, focus: head(IV), key: Rm(2.4, 2.6, 2.0), cam,
      people: [P("inv", IV, "nervous", 0, { hw: H.hw })], cards: [H.card], grips: H.grips,
      subjects: [["the investigator", head(IV), 0.25], ["the report", H.card.p, 0.1]] }; },
  // ...that a powerful London diamond syndicate...: at the wall board, the investigator side-on just beside it, his hand on
  // the corner of the DIAMOND SYNDICATE, LONDON card (the red arrow runs from it to the Arkansas mine's card)
  syndicate: (s, f) => { const IV = Rm(1.6, 0, ROOM.z1 - 0.42), pt = Rm(1.1, 1.24, ROOM.z1 - 0.14);
    return { light: "board", dof: 0, focus: Rm(BOARD.x, BOARD.y, ROOM.z1), key: Rm(0.5, 2.8, 1.5),
      people: [P("inv", IV, "resolve", 0, { side: { phase: 0, mirror: true, stand: true, point: pt } })],
      cam: mv(s, f, { pos: Rm(0.5, 1.6, -2.3), look: Rm(0.45, 1.2, ROOM.z1), fov: 54, roll: 0.01 }, { pos: Rm(0.45, 1.6, -2.05), look: Rm(0.45, 1.2, ROOM.z1), fov: 54, roll: -0.01 }),
      subjects: [["the board", Rm(BOARD.x, BOARD.y, ROOM.z1 - 0.15), 0.3], ["the investigator", head(IV), 0.25], ["the syndicate card", pt, 0.1]] }; },
  // ...had secretly worked to sabotage the mine.: the investigator from the other side, the desk beside him, the report held
  // in both hands at his chest; the ALLEGED stamp over him
  sabotage: (s, f) => { const IV = Rm(1.1, 0, 1.0);
    const cam = mv(s, f, { pos: Rm(0.35, 1.45, -3.6), look: Rm(1.0, 1.18, 1.0), fov: 46, roll: -0.02 }, { pos: Rm(0.4, 1.45, -3.4), look: Rm(1.0, 1.18, 1.0), fov: 46, roll: 0.01 }), H = held(cam, IV, "report", 0.95);
    return { light: "office", dof: 0.2, focus: head(IV), key: Rm(2.4, 2.6, 0.6), cam,
      people: [P("inv", IV, "nervous", 0, { hw: H.hw })], cards: [H.card], grips: H.grips,
      subjects: [["the investigator", head(IV), 0.25], ["the report", H.card.p, 0.1]] }; },
  // In 1972, Arkansas bought...: the state's official on the field holding up the signed deed (DEED, STATE OF ARKANSAS, a red
  // seal) in both hands, the farmhouse behind (Crater review 1: nobody was shown buying)
  deed: (s, f) => { const cam = mv(s, f, { pos: add(OFF, 0.45, 1.65, -5.1), look: add(OFF, 0.3, 1.2, 1), fov: 46, roll: 0.02 }, { pos: add(OFF, 0.25, 1.65, -4.85), look: add(OFF, 0.2, 1.2, 1), fov: 46, roll: -0.01 }), H = held(cam, OFF, "deed", 0.95);
    return { light: "today", dof: 0.15, focus: head(OFF), cam, people: [P("official", OFF, "smile", 0, { hw: H.hw, heading: PI })], cards: [H.card], grips: H.grips,
      subjects: [["the official", head(OFF), 0.25], ["the deed", H.card.p, 0.1]] }; },
  // ...the land and turned it into a state park.: the new park sign, whole, the park's ranger side-on beside it with his hand
  // on its corner; the camera slides along the road
  park: (s, f) => { const SG = Fm(PSIGN.x, PSIGN.y, PSIGN.z), RG = gF(PSIGN.x + PSIGN.w / 2 - 0.55, PSIGN.z - 0.6), pt = Fm(PSIGN.x + PSIGN.w / 2 - 1.05, PSIGN.y - PSIGN.h / 2 + 0.1, PSIGN.z - 0.16);
    return { light: "today", dof: 0, focus: SG, people: [P("ranger", RG, "smile", 0, { side: { phase: 0, mirror: true, stand: true, point: pt } })],
      cam: mv(s, f, { pos: add(SG, 0.6, 2.1, -11.4), look: add(SG, 0.1, -0.55, 0), fov: 46, roll: 0.02 }, { pos: add(SG, -0.2, 2.2, -11.0), look: add(SG, 0.1, -0.52, 0), fov: 46, roll: -0.01 }),
      subjects: [["the sign", SG, 0.5], ["the ranger", head(RG), 0.25]] }; },
  // Today, anyone can pay a small fee...: a visitor at the fee booth handing his fee to the ranger, who gives him a ticket
  fee: (s, f) => { const RG = gF(BOOTH.x + 0.1, BOOTH.z - 0.25), DD = gF(BOOTH.x - 0.85, BOOTH.z - 0.85), mid = add(gF(BOOTH.x - 0.38, BOOTH.z - 0.6), 0, 1.08, 0);
    return { light: "today", dof: 0.2, focus: head(RG), people: [P("ranger", RG, "smile", 0, { hw: [add(mid, 0.04, 0, 0)], heading: PI, noCast: true }), P("dad", DD, "smile", 0, { noCast: true, side: { phase: 0, mirror: false, stand: true, point: add(mid, -0.03, 0, 0) } })],
      cards: [{ kind: "ticket", p: add(mid, 0, 0.03, -0.03), spin: 0.1, s: 1.3 }],
      cam: mv(s, f, { pos: add(mid, -0.25, 0.55, -3.5), look: add(mid, -0.05, -0.05, 1), fov: 58, roll: 0.02 }, { pos: add(mid, -0.22, 0.55, -3.3), look: add(mid, -0.05, -0.05, 1), fov: 58, roll: -0.02 }),
      subjects: [["the ranger", head(RG), 0.25], ["the visitor", head(DD), 0.25], ["the ticket", mid, 0.05]] }; },
  // ...dig in the dirt, and keep whatever they find.: the family in the field: the father digging (blade in, a load out),
  // the girl kneeling, both hands on her sieve, shaking it; the mother kneeling by her, holding up the stone they found and
  // looking at it
  dig2: (s, f) => { const u = u01(s, f), D = digging(DAD, u), sx = 0.03 * Math.sin(f * 0.9), sv = add(KID, 0.45 + sx, 0.16, -0.28), kh = add(MOM, -0.28, 0.98, -0.2);
    return { light: "today", dof: 0.15, focus: head(KID, 1.0),
      people: [P("dad", DAD, "smile", 0, { hw: D.hw, heading: PI }), P("kid", KID, "smile", 0.5, { mode: "kneel2", hw: [add(sv, -0.27, 0.03, 0), add(sv, 0.27, 0.03, 0)], heading: PI }), P("mom", MOM, "smile", -0.6, { mode: "kneel2", hw: [kh], heading: PI })],
      shovels: [D.sh], heaps: [{ p: add(DAD, -0.75, -0.02, -0.2), r: 0.36 }], bucket: add(MOM, 0.42, 0.0, -0.1), sieve: { p: sv, tilt: 0.05 },
      gems: [{ p: add(kh, 0, 0.04, -0.03), s: 0.042, spark: 1.2 }],
      cam: mv(s, f, { pos: add(gF(2.0, 7.1), 0, 2.4, -5.4), look: add(gF(2.0, 7.1), 0, 0.55, 1), fov: 48, roll: 0.02 }, { pos: add(gF(2.0, 7.1), 0, 2.38, -5.15), look: add(gF(2.0, 7.1), 0, 0.55, 1), fov: 48, roll: -0.02 }),
      subjects: [["the girl", add(KID, 0, 0.9, 0), 0.25], ["the father", head(DAD), 0.25], ["the mother", head(MOM, 1.1), 0.25], ["the stone", kh, 0.02]] }; },
  // Visitors have found tens of thousands of diamonds.: the field today, closer and lower: visitors all over it digging and
  // sifting, two holding up stones that glint, more stones glinting in a sieve and on the soil
  visitors: (s, f) => { const u = u01(s, f);
    const A1 = gF(-0.55, 6.3), A2 = gF(1.25, 7.6), A3 = gF(-1.7, 10.6), A4 = gF(0.35, 10.0), A5 = gF(1.9, 11.7);
    const d1 = digging(A1, (u * 1.6) % 1), d3 = digging(A3, (u * 1.6 + 0.5) % 1, 1), sv = add(A4, 0.42 + 0.03 * Math.sin(f * 0.9), 0.16, -0.28), h2 = add(A2, -0.28, 0.98, -0.2), h5 = add(A5, -0.3, 1.36, -0.2);
    const ppl: Person3[] = [P("vis2", A1, "smile", 0, { hw: d1.hw, heading: PI }), P("mom", A2, "smile", -0.6, { mode: "kneel2", hw: [h2], heading: PI }), P("dad", A3, "smile", 0, { hw: d3.hw, heading: PI }),
      P("kid", A4, "smile", 0.5, { mode: "kneel2", hw: [add(sv, -0.27, 0.03, 0), add(sv, 0.27, 0.03, 0)], heading: PI }), P("vis3", A5, "smile", 0, { hw: [h5], heading: PI })];
    const glints: V3[] = [[-0.2, 5.2], [1.8, 5.6], [-1.4, 8.6], [1.0, 9.0], [2.2, 9.8], [-0.6, 12.5]].map(([x, z]) => add(gF(x, z), 0, 0.012, 0));
    return { light: "today", dof: 0, focus: gF(0, 10), people: ppl, shovels: [d1.sh, d3.sh], sieve: { p: sv, tilt: 0.05 },
      heaps: [{ p: add(A1, 0.7, -0.02, -0.2), r: 0.34 }, { p: add(A3, -0.7, -0.02, -0.2), r: 0.3 }],
      gems: [{ p: add(h2, 0, 0.04, -0.03), s: 0.04, spark: 1.3 }, { p: add(h5, 0, 0.04, -0.03), s: 0.04, spark: 1.3 }, { p: add(sv, 0.05, 0.03, 0), s: 0.03, spark: 1.1 }, { p: add(sv, -0.08, 0.03, 0.05), s: 0.028, spark: 1.1 }, ...glints.map((p) => ({ p, s: 0.03, spark: 1.6 }))],
      cam: mv(s, f, { pos: add(gF(0.45, -0.2), 0, 2.5, 0), look: add(gF(-0.3, 10), 0, 0.55, 0), fov: 50, roll: 0.02 }, { pos: add(gF(0.1, 0.3), 0, 2.45, 0), look: add(gF(-0.3, 10), 0, 0.55, 0), fov: 50, roll: -0.01 }),
      subjects: ppl.map((q, i) => [`visitor ${i + 1}`, head(q.p, q.mode ? 0.9 : 1.5), 0.25] as [string, V3, number]) }; },
  // So... was it bad luck... or sabotage?: Huddleston on his field again (1906), friendly, right of centre (his brim left of the
  // Like column); the subscribe card over the open ground left of him, held to the last frame
  // (Crater review 2: the mascot's feet at about 57 % on the ground with open sky behind his head and shoulders: the camera is
  // high and nearly level, so the horizon sits at about 44 %, and Huddleston stands further off, right of centre, his head under
  // the card)
  end: (s, f) => { const hold: Cam = { pos: add(HEND, 0.41, 2.1, -6.8), look: add(HEND, 0.41, 1.755, 0), fov: 46, roll: 0 };
    const cam = move({ ...hold, pos: add(hold.pos, 0.3, 0.05, -0.3) }, hold, f, s.a, s.a + 30);
    return { light: "day", dof: 0.2, focus: head(HEND), cam, people: [P("hud", HEND, "smile", 0, { heading: PI, noCast: true })], subjects: [["Huddleston", head(HEND), 0.25]] }; },
};
/** a burning plant: flames bursting out of every front window (their bases at the sill, licking up the wall), a row of big
 *  flames along the roof, a glow round each; k = 0 plant 1, 1 plant 2 */
const firePlant = (k: number, f: number, sz: number) => { const P = k === 0 ? PLANT1 : PLANT2, { hw, d, h, yaw } = P, c = Math.cos(yaw), sn = Math.sin(yaw), base = gF(P.x, P.z);
  const at = (x: number, y: number, z: number): V3 => add(base, x * c + z * sn, y, -x * sn + z * c);
  const flames: { p: V3; s: number }[] = [], glows: { p: V3; s: number }[] = [];
  const wxs = [-5.4, -2.2, 2.2, 5.4].filter((v) => Math.abs(v) < hw - 0.8);
  wxs.forEach((wx, i) => [2.0, 5.2].forEach((wy, j) => { const q = i * 2 + j; flames.push({ p: at(wx, wy - 0.75, -0.35), s: sz * 2.4 * (0.8 + 0.3 * Math.abs(Math.sin(q * 2.1 + f * 0.07))) }); }));
  for (let q = 0; q < 9; q++) { const x = -hw + 0.6 + (q * (2 * hw - 1.2)) / 8; flames.push({ p: at(x, h + 0.6 + 0.9 * Math.sin((q / 8) * PI), d * 0.22), s: sz * (5.5 + 2.2 * Math.abs(Math.sin(q * 1.7 + k + f * 0.05))) }); }
  glows.push({ p: at(0, h * 0.6, -1.5), s: sz * 26 }, { p: at(0, h + 3, d * 0.3), s: sz * 22 });
  return { flames, glows }; };
/** plant 1's end and the boiler house on fire: flames out of the plant's end-wall windows and its front windows near that
 *  end, along its roof, and on the boiler house roof's top (their bases behind its front edge) */
const fireEngine = (f: number) => { const P1 = firePlant(0, f, 1), ex = ENGINE.x, ez = ENGINE.z;
  const shed = [-2.6, -1.0, 0.6, 2.2].map((dx, i): { p: V3; s: number } => ({ p: gF(ex + dx, ez - 1.2), s: 2.6 + 0.8 * Math.abs(Math.sin(i * 1.9 + f * 0.08)) })).map((q) => ({ p: add(q.p, 0, 4.0, 0) as V3, s: q.s }));
  return { flames: [...P1.flames, ...shed], glows: [...P1.glows, { p: gF(ex, ez - 1), s: 10 }].map((g, i) => (i < 2 ? g : { ...g, p: add(g.p, 0, 4.3, 0) as V3 })) }; };
/** every shot is hand-held: a slow sway on top of its move */
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, loop = s.g === "hook" ? clamp01(f / 20) : s.g === "end" ? clamp01((TOTAL - 3 - f) / 20) : 1, sw = 0.0032 * Math.min(d, 60) * loop;
  return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
/** a sideways blur on the cuts that whip */
const WHIP = new Set(["walk", "deal", "town", "sorting", "night", "dig", "probe", "deed", "fee"]);
export const whipAt = (s: ShotDef, f: number) => (WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0);

// ---------------- name tags and stamps (Shorts: nothing important above y = 19.6 %) ----------------
export type Item = { tail?: boolean; key: string; kind: "stamp" | "pill" | "call"; text: string; sub?: string; f0: number; f1: number; y: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const S = (g: string) => SHOTS.find((x) => x.g === g)!.a;
const DARK = "#2f2a3a", RED = "#e0332e", GREEN = "#2f7a4a";
/** a pill's red second line: big enough to read on a phone */
export const SUB = 58;
export const ITEMS = (): Item[] => ([
  { key: "1906", kind: "stamp", text: "AUGUST 1906", f0: W(1, "august"), f1: B("walk"), y: 21.5, rot: -3, bg: DARK, fg: "#ffffff", size: 120 },
  { key: "hud", kind: "pill", text: "JOHN WESLEY HUDDLESTON", sub: "farmer", f0: S("kneel"), f1: B("kneel"), y: 21, size: 66, tail: true },
  { key: "36000", kind: "stamp", text: "$36,000", f0: W(3, "$36,000"), f1: B("deal"), y: 21.5, rot: 3, bg: GREEN, fg: "#ffffff", size: 140 },
  { key: "1919", kind: "stamp", text: "JANUARY 1919", f0: W(6, "january"), f1: B("night"), y: 21.5, rot: -3, bg: DARK, fg: "#ffffff", size: 120 },
  { key: "1924", kind: "stamp", text: "1924", f0: W(8, "1924"), f1: B("dig"), y: 21.5, rot: 3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "40ct", kind: "pill", text: "40 CARATS", sub: "largest in the U.S.", f0: S("bigstone"), f1: B("bigstone"), y: 21, size: 86 },
  { key: "alleged", kind: "stamp", text: "ALLEGED", f0: S("sabotage") + 4, f1: B("sabotage"), y: 21.5, rot: -4, bg: RED, fg: "#ffffff", size: 130 },
  { key: "1972", kind: "stamp", text: "1972", f0: W(11, "1972"), f1: W(11, "arkansas"), y: 21.5, rot: 3, bg: DARK, fg: "#ffffff", size: 150 },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, f0: Math.max(i.f0, shotAt(i.f1 - 1).a) })).map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }))
  .map((i) => { const n = i.text.length, fit = i.kind === "stamp" ? Math.min(i.size ?? 160, 700 / (n * 0.75)) : i.kind === "pill" ? Math.min(i.size ?? 66, 840 / (n * 0.68)) : Math.min(i.size ?? 130, 960 / (n * 0.7));
    const halfPx = i.kind === "stamp" ? (fit + 80) / 2 + 24 : i.kind === "pill" ? (fit * 1.05 + (i.sub ? SUB * 1.1 : 0) + 60) / 2 : fit / 2;
    return { ...i, y: Math.max(i.y, 19.6 + (halfPx / 1920) * 100) }; });
/** caption words that something on screen already says are left out of the captions: the town sign says KIMBERLEY while
 *  "Kimberley," is spoken; the park sign says STATE PARK while "a state park." is spoken */
export const CAPTION_MUTE: [number, number][] = [[Wc(4, "kimberley,"), Wc(4, "named")], [Wc(4, "hotel."), B("hotel")], [Wc(11, "a"), B("park")]];
void FIELD; void HOUSE; void DESK; void PLANT1;
