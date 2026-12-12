// The Crater of Diamonds Short: every shot's camera, cast and props, frame by frame (house moving camera: nothing is still).
// Cuts come from the narration (timeline.ts), so re-timing the voice re-times the shots. Sets are in place.ts; in each,
// cameras mostly sit on the -z side looking toward +z (world +x is screen LEFT).
import { Expr } from "../bridge/toon";
import { V3, FPS, Fm, Rm, groundY, FIELD, HOUSE, ROAD, HOTEL, TSIGN, PLANT1, PLANT2, ENGINE, PSIGN, BOOTH, DESK, BOARD, ROOM, plantFire, engineFire } from "./place";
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
  ["hook", 0], ["field", Wc(0, "field...")], ["company", Wc(0, "tried")],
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
  ["park", A(11)],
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
  side?: { phase: number; mirror: boolean; stride?: number; carry?: V3; stand?: boolean; point?: V3 } };
export type CardKind = "ledger" | "report" | "ticket" | "bill";
export type Card = { kind: CardKind; p: V3; spin: number; s: number; flat?: boolean };
export type St3 = {
  light: "day" | "today" | "night" | "office" | "board";
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number; key?: V3;
  people?: Person3[]; subjects?: [string, V3, number][];
  cards?: Card[];
  /** diamonds: where (the stone's middle), its size (m), how much it sparkles (0..1) */
  gems?: { p: V3; s: number; spark?: number }[];
  /** shovels from grip (a) to blade tip (b) */
  shovels?: { a: V3; b: V3; roll?: number }[];
  sieve?: { p: V3; tilt?: number; tiltZ?: number }; bucket?: V3;
  /** flames (base point, height), smoke puffs, the fire's lights [where, strength], the windows' glow 0..1 */
  fire?: { p: V3; s: number }[]; smoke?: { p: V3; s: number; a: number }[]; fireLight?: [V3, number][]; glow?: number;
  /** each plant: whole or burnt; plant 1's door boarded up */
  plants?: ("whole" | "burnt")[]; closed?: boolean;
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
const GEM0: V3 = add(gF(2, 10), 0, 0.04, 0);
const FIELD_GEMS: V3[] = [[3, 8], [-5, 14], [8, 20], [-12, 6], [12, 9]].map(([x, z]) => add(gF(x, z), 0, 0.006, 0));
/** where Huddleston kneels and finds them */
const K = gF(6, 12);
const KGEM: V3 = add(gF(5.72, 11.78), 0, 0.006, 0);
/** the deal: by the field's back fence, the farmhouse behind */
const DH = gF(12.4, 37.2), DB = gF(11.3, 37.0);
/** plant 1's front, the sorting table */
const P1F = gF(PLANT1.x, PLANT1.z), TBL = gF(PLANT1.x + 4.2, PLANT1.z - 3.0);
/** the manager with the ledger, in front of plant 1 (screen right of the door) */
const MGR = gF(PLANT1.x - 3.2, PLANT1.z - 3.6);
/** the 1924 dig */
const DG = gF(-8, 18);
/** the end card: Huddleston on his field */
const HEND = gF(-1.5, 16);
const DAD = gF(2.75, 7.4), KID = gF(2.0, 8.9), MOM = gF(1.3, 7.6);
const PI = Math.PI;

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // Diamonds were lying in this Arkansas field...: one rough diamond lying on the grey soil among the pebbles, close, glinting
  hook: (s, f) => { const u = u01(s, f);
    return { light: "day", dof: 0.6, focus: GEM0, closeup: true, gems: [{ p: add(GEM0, 0, 0.008, 0), s: 0.026, spark: 0.5 }],
      cam: { pos: add(GEM0, 0.04 + 0.04 * u, 0.2 + 0.04 * u, -0.34 - 0.05 * u), look: add(GEM0, 0, -0.005, -0.045), fov: 40, roll: 0.02 - 0.03 * u },
      subjects: [["the diamond", add(GEM0, 0, 0.008, 0), 0.03]] }; },
  // ...field...: the whole field from above its front edge, Huddleston's farmhouse and fence behind, glints on the soil
  field: (s, f) => ({ light: "day", dof: 0, focus: gF(4, 22), gems: FIELD_GEMS.map((p) => ({ p, s: 0.03, spark: 1.8 })),
    cam: mv(s, f, { pos: add(gF(-6, -9), 0, 4.2, 0), look: add(gF(5, 26), 0, 0.5, 0), fov: 50, roll: 0.02 }, { pos: add(gF(-5, -8.4), 0, 4.0, 0), look: add(gF(5, 26), 0, 0.5, 0), fov: 50, roll: -0.01 }),
    subjects: [["the field", gF(4, 18), 2], ["the farmhouse", Fm(HOUSE.x, 3, HOUSE.z), 3]] }),
  // ...every company that tried to mine it lost money.: the mine manager in front of his washing plant, nervous, holding up
  // the company ledger with LOSS ringed in red
  company: (s, f) => { const card = add(MGR, -0.0, 1.0, -0.26);
    return { light: "day", dof: 0.25, focus: head(MGR), people: [P("manager", MGR, "nervous", 0, { hw: [add(card, 0.17, -0.06, 0), add(card, -0.17, -0.06, 0)], heading: PI })],
      cards: [{ kind: "ledger", p: card, spin: 0, s: 1 }],
      cam: mv(s, f, { pos: add(MGR, 0.35, 2.0, -3.4), look: add(MGR, 0.1, 0.72, 0.6), fov: 50, roll: 0.02 }, { pos: add(MGR, 0.3, 1.98, -3.2), look: add(MGR, 0.1, 0.72, 0.6), fov: 50, roll: -0.01 }),
      subjects: [["the ledger", card, 0.1], ["the manager", head(MGR), 0.25], ["the plant", Fm(PLANT1.x - 3, 1.6, PLANT1.z), 1.5]] }; },
  // In August 1906, a farmer named...: Huddleston walking across his field in profile (screen left), the house behind
  walk: (s, f) => { const q = walkOn("hud", -1.2, 12.6, 1.15, t(f - s.a), "smile"), hx = q.p[0];
    return { light: "day", dof: 0.15, focus: head(q.p), people: [q], gems: [{ p: add(KGEM, 0, 0, 0), s: 0.02, spark: 1.4 }],
      cam: { pos: add(q.p, -0.6, 1.25, -4.6), look: add(q.p, 0.45, 1.0, 0.6), fov: 44, roll: 0.02 * Math.sin(hx) },
      subjects: [["Huddleston", head(q.p), 0.25]] }; },
  // ...John Wesley Huddleston found...: kneeling, his hand on a stone glinting on the soil
  kneel: (s, f) => { const u = u01(s, f), hand = add(K, -0.3, 0.2, -0.3);
    return { light: "day", dof: 0.2, focus: add(K, 0, 0.9, 0), people: [P("hud", K, "smile", 0, { mode: "kneel", hw: [hand], heading: PI })], gems: [{ p: add(hand, 0, -0.03, -0.02), s: 0.03, spark: 1.2 }, { p: add(K, -0.5, 0.03, -0.42), s: 0.026, spark: 1.0 }],
      cam: mv(s, f, { pos: add(K, 0.9, 2.1, -3.2), look: add(K, -0.1, 1.0, 0), fov: 44, roll: 0.02 }, { pos: add(K, 0.8, 2.05, -3.05), look: add(K, -0.1, 1.0, 0), fov: 44, roll: -0.02 }),
      subjects: [["Huddleston", add(K, 0, 1.0, 0), 0.25], ["the stone", hand, 0.02]] }; },
  // ...two glittering stones on his land near Murfreesboro.: standing, the two stones in his open hand at his chest, glinting
  stones: (s, f) => { const hd = add(K, -0.32, 1.36, -0.22);
    return { light: "day", dof: 0.35, focus: head(K), closeup: true, people: [P("hud", K, "smile", 0, { hw: [hd], heading: PI })],
      gems: [{ p: add(hd, -0.02, 0.05, -0.03), s: 0.042 }, { p: add(hd, 0.05, 0.04, -0.02), s: 0.036 }],
      cam: mv(s, f, { pos: add(K, 0.0, 1.45, -3.1), look: add(K, 0.0, 1.22, 0), fov: 40, roll: -0.02 }, { pos: add(K, 0.0, 1.45, -2.95), look: add(K, 0.0, 1.22, 0), fov: 40, roll: 0.01 }),
      subjects: [["the stones", add(hd, 0.02, 0.04, -0.03), 0.02], ["Huddleston", head(K), 0.25]] }; },
  // Experts confirmed it. They were real diamonds.: the office: a jeweller holding a stone up to his eye, a geologist pointing
  // at it, Huddleston beside them grinning
  experts: (s, f) => { const E1 = Rm(0.0, 0, 0.3), E2 = Rm(0.85, 0, 0.45), H = Rm(-0.7, 0, 0.9), st = Rm(0.25, 1.45, 0.1);
    return { light: "office", dof: 0.2, focus: head(E1), key: Rm(1.6, 2.6, 0.5),
      people: [P("exp1", E1, "smile", 0, { hw: [st] }), P("exp2", E2, "smile", 0, { side: { phase: 0, mirror: true, stand: true, point: add(st, 0.06, 0, 0) } }), P("hud", H, "smile", 0, { heading: PI })],
      gems: [{ p: add(st, 0, 0.05, -0.04), s: 0.045, spark: 1.2 }],
      cam: mv(s, f, { pos: Rm(-0.02, 1.65, -4.3), look: Rm(-0.02, 1.1, 0.5), fov: 50, roll: 0.02 }, { pos: Rm(-0.02, 1.63, -4.1), look: Rm(-0.02, 1.1, 0.5), fov: 50, roll: -0.02 }),
      subjects: [["the jeweller", head(E1), 0.25], ["the stone", st, 0.02], ["Huddleston", head(H), 0.25]] }; },
  // He agreed to sell the farm to mining men for $36,000...: Huddleston and the mining men's buyer shaking hands by the field's
  // back fence, the farmhouse behind
  deal: (s, f) => { const mid = add(L3(DH, DB, 0.5), 0, 1.0, -0.22);
    return { light: "day", dof: 0.2, focus: head(L3(DH, DB, 0.5)), people: [P("hud", DH, "smile", 0, { hw: [add(mid, 0.03, 0, 0)], heading: PI }), P("buyer", DB, "smile", 0, { hw: [add(mid, -0.03, 0, 0)], heading: PI })],
      cam: mv(s, f, { pos: add(L3(DH, DB, 0.5), -0.15, 1.5, -5.0), look: add(L3(DH, DB, 0.5), -0.15, 1.1, 1), fov: 46, roll: -0.02 }, { pos: add(L3(DH, DB, 0.5), -0.12, 1.5, -4.75), look: add(L3(DH, DB, 0.5), -0.12, 1.1, 1), fov: 46, roll: 0.02 }),
      subjects: [["Huddleston", head(DH), 0.25], ["the buyer", head(DB), 0.25], ["the handshake", mid, 0.1]] }; },
  // ...and fortune seekers poured into Pike County.: three men on the dirt road with shovels on their shoulders, walking in
  // (screen left) toward the field, staged in depth
  seekers: (s, f) => { const tt = t(f - s.a), v = 1.35;
    const ppl = [walkOn("fs1", -24.4, ROAD.z - 0.9, v, tt, "smile"), walkOn("fs2", -25.9, ROAD.z + 0.3, v, tt, "smile"), walkOn("fs3", -27.4, ROAD.z + 1.4, v, tt, "smile")];
    ppl.forEach((q) => { q.side!.carry = add(q.p, 0.3, 1.0, 0); });
    const shovels = ppl.map((q) => ({ a: add(q.p, 0.32, 1.0, -0.08), b: add(q.p, -0.8, 1.28, -0.08) }));
    const c = ppl[1].p;
    return { light: "day", dof: 0, focus: head(c), people: ppl, shovels,
      cam: { pos: add(c, 0.4 - 0.2 * tt, 2.6, -9.6), look: add(c, 0.2, 0.35, 2), fov: 50, roll: 0.02 },
      subjects: ppl.map((q, i) => [`seeker ${i + 1}`, head(q.p), 0.25] as [string, V3, number]) }; },
  // Promoters even built a town called Kimberley, named after South Africa's diamond city...: the promoter beside the town
  // sign, pointing at it; the hotel and the bank behind
  town: (s, f) => { const PR = gF(TSIGN.x - 1.2, TSIGN.z - 6.5), pt = Fm(TSIGN.x - 0.6, TSIGN.y, TSIGN.z - 0.2);
    return { light: "day", dof: 0.1, focus: head(PR), people: [P("promo", PR, "smile", 0, { side: { phase: 0, mirror: false, stand: true, point: pt } })],
      cam: mv(s, f, { pos: Fm(TSIGN.x - 0.5, 2.7, TSIGN.z - 13.4), look: Fm(TSIGN.x - 0.5, 0.45, TSIGN.z), fov: 50, roll: 0.02 }, { pos: Fm(TSIGN.x - 0.5, 2.7, TSIGN.z - 12.8), look: Fm(TSIGN.x - 0.5, 0.45, TSIGN.z), fov: 50, roll: -0.01 }),
      subjects: [["the town sign", Fm(TSIGN.x, TSIGN.y, TSIGN.z), 0.5], ["the promoter", head(PR), 0.25]] }; },
  // ...with a three-story hotel.: the hotel from the street, low and rising
  hotel: (s, f) => { const u = u01(s, f), HF = Fm(HOTEL.x, 0, HOTEL.z);
    return { light: "day", dof: 0, focus: add(HF, 0, 5, 0),
      cam: { pos: add(HF, 3 - 1.5 * u, 1.6 + 2.2 * smooth(u), -35 + 2 * u), look: add(HF, 0.3, 4.6, 0), fov: 50, roll: 0.02 - 0.03 * u },
      subjects: [["the hotel", add(HF, 0, 6, -0.5), 2]] }; },
  // But the diamonds were too rare to pay...: the sorter at plant 1's table, both hands in the washed gravel, finding nothing
  sorting: (s, f) => { const SR = add(TBL, -0.1, 0, 0.85), u = u01(s, f);
    return { light: "day", dof: 0.25, focus: add(TBL, 0, 1.1, 0.3), people: [P("sorter", SR, "nervous", 0, { hw: [add(TBL, 0.12, 0.97, -0.02), add(TBL, -0.4, 0.97, 0.02)], heading: PI })],
      cam: { pos: add(TBL, 0.4 - 0.25 * u, 2.75, -3.1 + 0.2 * u), look: add(TBL, -0.05, 0.7, 0.5), fov: 46, roll: 0.02 - 0.02 * u },
      subjects: [["the sorter", head(SR), 0.25], ["the gravel", add(TBL, -0.2, 0.96, 0), 0.2]] }; },
  // ...and the companies sank into debt.: the office: a banker holding up an overdue bill, the manager behind the desk with
  // the ledger, worried
  debt: (s, f) => { const MG = Rm(0.3, 0, 2.15), BK = Rm(-0.4, 0, 0.45), bill = add(BK, 0, 1.08, -0.24), led = add(MG, 0, 0.98, -0.25);
    return { light: "office", dof: 0.15, focus: head(BK), key: Rm(1.6, 2.6, 0.5),
      people: [P("banker", BK, "set", 0, { hw: [add(bill, 0.17, -0.06, 0), add(bill, -0.17, -0.06, 0)] }), P("manager", MG, "nervous", 0, { hw: [add(led, 0.17, -0.06, 0), add(led, -0.17, -0.06, 0)] })],
      cards: [{ kind: "bill", p: bill, spin: 0, s: 1 }, { kind: "ledger", p: led, spin: 0, s: 1 }],
      cam: mv(s, f, { pos: Rm(-0.25, 1.6, -2.4), look: Rm(-0.25, 1.1, 1.6), fov: 50, roll: -0.02 }, { pos: Rm(-0.25, 1.6, -2.25), look: Rm(-0.25, 1.1, 1.6), fov: 50, roll: 0.02 }),
      subjects: [["the bill", bill, 0.1], ["the banker", head(BK), 0.25], ["the manager", head(MG), 0.25]] }; },
  // Then, on a single night in January 1919...: plant 1 at night under the stars, quiet; a first glow in its windows at the end
  night: (s, f) => { const u = u01(s, f);
    return { light: "night", dof: 0, focus: add(P1F, 0, 4, 0), glow: smooth((u - 0.65) / 0.35) * 0.7, fireLight: u > 0.65 ? [[add(P1F, 0, 3, 2), 30 * smooth((u - 0.65) / 0.35)]] : [],
      cam: mv(s, f, { pos: add(P1F, 14, 3.5, -30), look: add(P1F, -2, 5, 5), fov: 46, roll: 0.02 }, { pos: add(P1F, 13, 3.4, -28), look: add(P1F, -2, 5, 5), fov: 46, roll: -0.02 }),
      subjects: [["the plant", add(P1F, 0, 4, 0), 3]] }; },
  // ...fires tore through two rival diamond plants.: from high and far back, plant 1 burning in front and its rival, plant 2,
  // burning across the field
  fire: (s, f) => { const p1 = PLANT_FIRE(0), p2 = PLANT_FIRE(1);
    return { light: "night", dof: 0, focus: add(P1F, 10, 4, 40), glow: 1,
      fire: [...flames(p1, 4.2, f), ...flames(p2, 6.5, f, 3)],
      smoke: [...smokeFrom([add(P1F, 0, 12, 5), add(P1F, -4, 11, 4)], f, 1.4), ...smokeFrom([add(gF(PLANT2.x, PLANT2.z), 0, 11, 4)], f, 1.3)],
      fireLight: [[add(P1F, 0, 6, -4), 260], [add(gF(PLANT2.x, PLANT2.z), 0, 6, -4), 260]],
      cam: mv(s, f, { pos: add(P1F, -30, 38, -62), look: add(P1F, 11, 0, 23), fov: 42, roll: 0.01 }, { pos: add(P1F, -29, 37.4, -60), look: add(P1F, 11, 0, 23), fov: 42, roll: -0.01 }),
      subjects: [["plant 1", add(P1F, 0, 5, 3), 4], ["plant 2", add(gF(PLANT2.x, PLANT2.z), 0, 5, 3), 4]] }; },
  // Buildings and machines burned, and many suspected arson.: the boiler house burning, its flywheel and boiler in the flames;
  // the two owners in front, side on, watching it, one pointing at it
  machines: (s, f) => { const EN = gF(ENGINE.x, ENGINE.z), O1 = gF(ENGINE.x + 0.8, ENGINE.z - 5.6), O2 = gF(ENGINE.x - 0.8, ENGINE.z - 5.9);
    return { light: "night", dof: 0.1, focus: head(O1), glow: 1, key: add(EN, 0, 3, 0),
      people: [P("own1", O1, "nervous", 0, { noCast: true, side: { phase: 0, mirror: true, stand: true, point: add(EN, -0.8, 2.2, 0) } }), P("own2", O2, "nervous", 0, { noCast: true, heading: PI })],
      fire: flames(ENG_FIRE, 2.6, f, 7), smoke: smokeFrom([add(EN, 0, 4.5, 0.5)], f, 0.7, 6),
      fireLight: [[add(EN, 0, 2.5, -2), 120], [add(P1F, 0, 5, -3), 120]],
      cam: mv(s, f, { pos: add(EN, 0.0, 1.8, -11.6), look: add(EN, 0.0, 1.25, 0), fov: 50, roll: 0.02 }, { pos: add(EN, 0.0, 1.8, -11.2), look: add(EN, 0.0, 1.25, 0), fov: 50, roll: -0.02 }),
      subjects: [["the burning engine", add(EN, -1.6, 1.4, -0.3), 1.2], ["the first owner", head(O1), 0.25], ["the second owner", head(O2), 0.25]] }; },
  // In 1924, a worker dug up a 40-carat...: the worker digging in the field, both hands on his shovel, the blade in the soil
  dig: (s, f) => { const u = u01(s, f), dip = 0.08 * Math.sin(u * PI * 2), bl = add(DG, -0.15, -0.22 + dip, -0.62), gp = add(DG, -0.08, 1.1 + dip, -0.24);
    return { light: "day", dof: 0.2, focus: head(DG), people: [P("basham", DG, "smile", 0, { hw: [add(gp, 0.0, -0.02, 0), L3(gp, bl, 0.38)], heading: PI })],
      shovels: [{ a: gp, b: bl }],
      cam: mv(s, f, { pos: add(DG, -2.6, 1.6, -4.2), look: add(DG, -0.2, 1.3, 0), fov: 46, roll: -0.02 }, { pos: add(DG, -2.45, 1.6, -4.0), look: add(DG, -0.2, 1.3, 0), fov: 46, roll: 0.02 }),
      subjects: [["the worker", head(DG), 0.25], ["the shovel", gp, 0.2]] }; },
  // ...stone, the biggest diamond ever found in the United States.: the worker holding the big stone up beside his face, grinning
  bigstone: (s, f) => { const hd = add(DG, -0.3, 1.38, -0.2);
    return { light: "day", dof: 0.35, focus: head(DG), closeup: true, people: [P("basham", DG, "smile", 0, { hw: [hd], heading: PI })],
      gems: [{ p: add(hd, 0, 0.07, -0.05), s: 0.11, spark: 0.6 }],
      cam: mv(s, f, { pos: add(DG, 0.3, 1.55, -3.9), look: add(DG, -0.15, 1.42, 0), fov: 42, roll: 0.02 }, { pos: add(DG, 0.26, 1.55, -3.75), look: add(DG, -0.15, 1.42, 0), fov: 42, roll: -0.01 }),
      subjects: [["the big diamond", add(hd, 0, 0.05, -0.03), 0.03], ["the worker", head(DG), 0.25]] }; },
  // Still, the mining never paid.: plant 1 by day, idle, its door boarded up with a CLOSED sign, from off its left side
  closed: (s, f) => ({ light: "day", dof: 0, focus: add(P1F, 0, 2, 0), closed: true,
    cam: mv(s, f, { pos: add(P1F, 2.4, 2.2, -13), look: add(P1F, 0, 2.0, 0), fov: 46, roll: -0.02 }, { pos: add(P1F, 2.2, 2.15, -12.3), look: add(P1F, 0, 2.0, 0), fov: 46, roll: 0.02 }),
    subjects: [["the closed sign", add(P1F, 0, 1.75, -0.14), 0.3]] }),
  // Years later, a federal investigation alleged...: the investigator in the office by the window, reading the report
  probe: (s, f) => { const IV = Rm(1.5, 0, 2.5), rp = add(IV, 0, 1.0, -0.25);
    return { light: "office", dof: 0.2, focus: head(IV), key: Rm(2.4, 2.6, 2.0),
      people: [P("inv", IV, "nervous", 0, { hw: [add(rp, 0.17, -0.06, 0), add(rp, -0.17, -0.06, 0)] })], cards: [{ kind: "report", p: rp, spin: 0, s: 1 }],
      cam: mv(s, f, { pos: Rm(0.1, 1.6, -1.4), look: Rm(1.2, 1.05, 2.4), fov: 48, roll: 0.02 }, { pos: Rm(0.2, 1.6, -1.2), look: Rm(1.2, 1.05, 2.4), fov: 48, roll: -0.02 }),
      subjects: [["the investigator", head(IV), 0.25], ["the report", rp, 0.1]] }; },
  // ...that a powerful London diamond syndicate...: at the wall board, the investigator pointing at the card for the London
  // diamond syndicate, the red arrow to the Arkansas mine's card
  syndicate: (s, f) => { const IV = Rm(0.85, 0, 1.5), pt = Rm(0.35, 1.45, 1.5);
    return { light: "board", dof: 0, focus: Rm(BOARD.x, BOARD.y, ROOM.z1), key: Rm(0.5, 2.8, 1.5),
      people: [P("inv", IV, "resolve", 0, { side: { phase: 0, mirror: true, stand: true, point: pt } })],
      cam: mv(s, f, { pos: Rm(0.25, 2.3, -3.5), look: Rm(0.25, 1.3, ROOM.z1), fov: 54, roll: 0.01 }, { pos: Rm(0.25, 2.3, -3.3), look: Rm(0.25, 1.3, ROOM.z1), fov: 54, roll: -0.01 }),
      subjects: [["the board", Rm(BOARD.x, BOARD.y, ROOM.z1 - 0.15), 0.3], ["the investigator", head(IV), 0.25]] }; },
  // ...had secretly worked to sabotage the mine.: closer, from the other side: the investigator with the report, the stamp
  sabotage: (s, f) => { const IV = Rm(1.5, 0, 2.5), rp = add(IV, -0.44, 1.45, -0.25);
    return { light: "office", dof: 0.3, focus: head(IV), closeup: true, key: Rm(2.4, 2.6, 2.0),
      people: [P("inv", IV, "nervous", 0, { hw: [add(rp, 0.08, -0.05, 0)] })], cards: [{ kind: "report", p: rp, spin: 0, s: 1 }],
      cam: mv(s, f, { pos: add(IV, 0.3, 1.5, -3.0), look: add(IV, -0.16, 1.4, 0), fov: 42, roll: -0.02 }, { pos: add(IV, 0.26, 1.5, -2.9), look: add(IV, -0.16, 1.4, 0), fov: 42, roll: 0.01 }),
      subjects: [["the investigator", head(IV), 0.25], ["the report", rp, 0.1]] }; },
  // In 1972, Arkansas bought the land and turned it into a state park.: the ranger beside the new park sign, then the camera
  // rises over it to the field beyond
  park: (s, f) => { const RG = gF(PSIGN.x + 1.3, PSIGN.z - 4.0), u = u01(s, f), SG = Fm(PSIGN.x, PSIGN.y, PSIGN.z);
    return { light: "today", dof: 0, focus: SG, people: [P("ranger", RG, "smile", 0, { heading: PI })],
      cam: move({ pos: add(SG, 0.6, 1.4, -12.0), look: add(SG, 0.6, -1.3, 0), fov: 46, roll: 0.02 }, { pos: add(SG, 0.6, 3.6, -14.0), look: add(SG, 0.6, -1.0, 6), fov: 48, roll: -0.01 }, f, s.a + 30, s.b),
      subjects: [["the sign", SG, 0.5], ["the ranger", head(RG), 0.25]] }; },
  // Today, anyone can pay a small fee...: a visitor at the fee booth handing his fee to the ranger, who gives him a ticket
  fee: (s, f) => { const RG = gF(BOOTH.x + 0.1, BOOTH.z - 0.25), DD = gF(BOOTH.x - 0.85, BOOTH.z - 0.85), mid = add(gF(BOOTH.x - 0.38, BOOTH.z - 0.6), 0, 1.08, 0);
    return { light: "today", dof: 0.2, focus: head(RG), people: [P("ranger", RG, "smile", 0, { hw: [add(mid, 0.04, 0, 0)], heading: PI }), P("dad", DD, "smile", 0, { side: { phase: 0, mirror: false, stand: true, point: add(mid, -0.03, 0, 0) } })],
      cards: [{ kind: "ticket", p: add(mid, 0, 0.03, -0.03), spin: 0.1, s: 1.3 }],
      cam: mv(s, f, { pos: add(mid, -0.25, 0.5, -3.5), look: add(mid, -0.05, -0.05, 1), fov: 58, roll: 0.02 }, { pos: add(mid, -0.22, 0.5, -3.3), look: add(mid, -0.05, -0.05, 1), fov: 58, roll: -0.02 }),
      subjects: [["the ranger", head(RG), 0.25], ["the visitor", head(DD), 0.25], ["the ticket", mid, 0.05]] }; },
  // ...dig in the dirt, and keep whatever they find.: the family in the field: the father digging, the mother with the bucket,
  // the girl kneeling with a sieve, holding up the stone she found
  dig2: (s, f) => { const u = u01(s, f), dip = 0.06 * Math.sin(u * PI * 2), bl = add(DAD, -0.15, -0.2 + dip, -0.6), gp = add(DAD, -0.08, 1.1 + dip, -0.24), kh = add(MOM, -0.3, 1.38, -0.18);
    return { light: "today", dof: 0.15, focus: head(KID, 1.0), people: [P("dad", DAD, "smile", 0, { hw: [add(gp, 0, -0.02, 0), L3(gp, bl, 0.38)], heading: PI }), P("kid", KID, "smile", 0, { mode: "kneel2", hw: [add(KID, 0.3, 0.14, -0.3), add(KID, 0.6, 0.14, -0.3)], heading: PI }), P("mom", MOM, "smile", 0, { hw: [add(MOM, 0.3, 0.72, -0.05), kh], heading: PI })],
      shovels: [{ a: gp, b: bl }], bucket: add(MOM, 0.31, 0.12, -0.05), sieve: { p: add(KID, 0.45, 0.06, -0.25), tilt: 0.05 }, gems: [{ p: add(kh, 0, 0.05, -0.03), s: 0.045, spark: 1.2 }],
      cam: mv(s, f, { pos: add(gF(2.0, 7.1), 0, 2.4, -5.4), look: add(gF(2.0, 7.1), 0, 0.5, 1), fov: 48, roll: 0.02 }, { pos: add(gF(2.0, 7.1), 0, 2.38, -5.15), look: add(gF(2.0, 7.1), 0, 0.5, 1), fov: 48, roll: -0.02 }),
      subjects: [["the girl", add(KID, 0, 0.9, 0), 0.25], ["the father", head(DAD), 0.25], ["the mother", head(MOM), 0.25], ["the stone", kh, 0.02]] }; },
  // Visitors have found tens of thousands of diamonds.: from high over the road, the field today with visitors digging all
  // over it, spread out, each with a shovel
  visitors: (s, f) => { const spots: [string, number, number, number][] = [["vis2", -1.2, 6.5, 0], ["mom", 1.9, 8.5, 1], ["dad", -2.8, 13.5, 2], ["kid", 0.9, 14, 3], ["man", -0.5, 19, 4]];
    const ppl: Person3[] = [], shv: { a: V3; b: V3 }[] = [];
    spots.forEach(([w, x, z, k]) => { const p = gF(x, z), dip = 0.07 * Math.sin(f * 0.18 + k * 1.6); if (w === "kid" || w === "mom") { ppl.push(P(w, p, "smile", 0, { mode: "kneel2", heading: PI, hw: [add(p, -0.25, 0.1, -0.4)] })); return; }
      const bl = add(p, -0.15, -0.2 + dip, -0.62), gp = add(p, -0.08, 1.05 + dip, -0.24); ppl.push(P(w, p, "smile", 0, { hw: [add(gp, 0, -0.02, 0), L3(gp, bl, 0.38)], heading: PI, lean: k % 2 ? 0.12 : -0.12 })); shv.push({ a: gp, b: bl }); });
    return { light: "today", dof: 0, focus: gF(0, 22), people: ppl, shovels: shv, sieve: { p: add(gF(0.9, 14), -0.25, 0.08, -0.4) },
      cam: mv(s, f, { pos: add(gF(0, -1.5), 0, 4.6, 0), look: add(gF(-0.4, 12), 0, -0.2, 0), fov: 48, roll: 0.02 }, { pos: add(gF(-0.2, -1.0), 0, 4.5, 0), look: add(gF(-0.4, 12), 0, -0.2, 0), fov: 48, roll: -0.01 }),
      subjects: ppl.map((q, i) => [`visitor ${i + 1}`, head(q.p, q.mode ? 0.9 : 1.5), 0.25] as [string, V3, number]) }; },
  // So... was it bad luck... or sabotage?: Huddleston on his field again (1906), friendly, right of centre; the subscribe card
  // over the open ground left of him, held to the last frame
  end: (s, f) => { const hold: Cam = { pos: add(HEND, 0.7, 1.85, -4.8), look: add(HEND, 0.45, 1.25, 0), fov: 46, roll: 0.01 };
    const cam = move({ ...hold, pos: add(hold.pos, 0.3, 0.05, -0.3) }, hold, f, s.a, s.a + 30);
    return { light: "day", dof: 0.2, focus: head(HEND), cam, people: [P("hud", HEND, "smile", 0, { heading: PI, noCast: true })], subjects: [["Huddleston", head(HEND), 0.25]] }; },
};
/** the flames' anchors on each plant (world points), from the plants' build (set in csets.ts and mirrored here) */
const PLANT_FIRE = (k: number): V3[] => plantFire(k);
const ENG_FIRE: V3[] = engineFire();

/** every shot is hand-held: a slow sway on top of its move */
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, loop = s.g === "hook" ? clamp01(f / 20) : s.g === "end" ? clamp01((TOTAL - 3 - f) / 20) : 1, sw = SHAKE.sway * 0.0032 * Math.min(d, 60) * loop;
  return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
/** a sideways blur on the cuts that whip */
const WHIP = new Set(["walk", "deal", "town", "sorting", "night", "dig", "probe", "park", "fee"]);
export const whipAt = (s: ShotDef, f: number) => (WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0);

// ---------------- name tags and stamps (Shorts: nothing important above y = 19.6 %) ----------------
export type Item = { tail?: boolean; key: string; kind: "stamp" | "pill" | "call"; text: string; sub?: string; f0: number; f1: number; y: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const S = (g: string) => SHOTS.find((x) => x.g === g)!.a;
const DARK = "#2f2a3a", RED = "#e0332e", GREEN = "#2f7a4a";
/** a pill's red second line: big enough to read on a phone */
export const SUB = 58;
export const ITEMS = (): Item[] => ([
  { key: "ark", kind: "pill", text: "ARKANSAS", sub: "Pike County", f0: S("field"), f1: B("field"), y: 21, size: 86 },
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
export const CAPTION_MUTE: [number, number][] = [[Wc(4, "kimberley,"), Wc(4, "named")], [Wc(11, "a"), B("park")]];
void FIELD; void HOUSE; void DESK; void PLANT1;
