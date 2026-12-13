// Hibbing: every shot's camera, cast and props, frame by frame. Cuts come from the narration (timeline.ts) and sit on caption
// group starts, so re-timing the voice re-times the shots. Sets are in place.ts; in each, cameras mostly sit on the -z side
// looking toward +z (world +x is screen LEFT).
import type { Expr } from "../bridge/toon";
import { V3, FPS, Tw, Rd, So, Td, Rm, DESK, BOARD, VIEW, groundY, SetKey } from "./place";
import { TOTAL, words } from "./timeline";
import { groupWords } from "../shared/capgroup";
import { SHAKE } from "../shared/shake";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
export type Light = "town" | "road" | "south" | "today" | "canyon" | "office" | "hall" | "archive";

/** the captions' tidy grouping (shared/capgroup.ts) and the phrases it must never split */
export const CAP_TIDY = { size: 55, width: 690, keep: ["victor power's", "oliver iron mining company's", "north hibbing", "hull-rust mine", "grand canyon | of the north", "steam crawler"] };
export const GROUPS = groupWords(words(), [], FPS, CAP_TIDY);
export const GROUP_STARTS = GROUPS.map((g) => Math.ceil(g.s * FPS));
const snap = (f: number) => (f === 0 ? 0 : GROUP_STARTS.reduce((b, g) => (Math.abs(g - f) < Math.abs(b - f) ? g : b), GROUP_STARTS[0]));
/** the n-th caption group (by its first words) */
const G = (head: string) => { const h = head.toLowerCase(); const g = GROUPS.find((x) => x.ws.map((w) => w.w.toLowerCase().replace(/[^\w'-]/g, "")).join(" ").startsWith(h)); if (!g) throw new Error("no caption group " + head); return Math.ceil(g.s * FPS); };

// every cut on a caption group's start (no shot under 45 frames)
const CUTS: [string, number][] = [
  ["hookA", 0],                       // In Minnesota, a mining company told
  ["hookA2", G("a whole town")],      // a whole town it could stay.
  ["hookB", G("several years later")],// Several years later, that town was rolling down the road.
  ["town", G("hibbing sat")],         // Hibbing sat on iron ore, and by the 1910s
  ["pit", G("the oliver")],           // the Oliver Iron Mining Company's open pit surrounded it on three sides.
  ["y1912", G("in 1912")],            // In 1912, the company said it had no plans to move the town.
  ["y1918", G("in 1918")],            // In 1918, it changed its mind.
  ["north", G("the north")],          // The north end of Hibbing had to go.
  ["mayor", G("mayor victor")],       // Mayor Victor Power's village agreed, and the company
  ["downtown", G("paid for")],        // paid for a new downtown to the south,
  ["hotel", G("with a grand")],       // with a grand new hotel.
  ["crews", G("crews set")],          // Crews set houses on logs and rolled them south
  ["team", G("with horses")],         // with horses, tractors and a steam crawler.
  ["trip", G("about 200")],           // About 200 buildings made the trip.
  ["cut", G("the biggest")],          // The biggest were cut into two or three pieces and moved separately.
  ["families", G("stories say")],     // Stories say families rode along inside,
  ["labor", G("and one mother")],     // and one mother went into labor at the old address
  ["birth", G("and gave birth")],     // and gave birth at the new one.
  ["legend", G("minnesota's historical")], // Minnesota's historical society calls those stories legends.
  ["save", G("but moving")],          // But moving the town didn't save the old one.
  ["bought", G("the company came")],  // The company came back for what was left of North Hibbing, bought it up and cleared it.
  ["hullrust", G("today")],           // Today part of old Hibbing lies inside the Hull-Rust mine,
  ["canyon", G("a pit people")],      // a pit people call the Grand Canyon of the North.
  ["view", G("you can stand")],       // You can stand at the edge and look down at where part of Hibbing
  ["end", G("used to be")],           // used to be. Would you have moved? (the end card)
];
export const SHOTS: ShotDef[] = CUTS.map(([g, a]) => [g, snap(a)] as [string, number]).map(([g, a], i, L) => ({ id: i + 1, g, a, b: i === L.length - 1 ? TOTAL : L[i + 1][1], k: "3d" as const }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type Person3 = { who: string; p: V3; expr: Expr; look?: number; headTilt?: number; facing?: -1 | 0 | 1; wave?: number; low?: boolean; extra?: boolean;
  march?: number; hw?: V3[]; s?: number; tilt?: number; mode?: "stand" | "sit" | "kneel" | "kneel2";
  lean?: number; eyes?: number; seated?: boolean; air?: boolean; noCast?: boolean; onBoard?: boolean; y0?: number;
  /** the way they face (a yaw: 0 = +z); set it for anyone a camera could get behind */
  heading?: number;
  /** in profile: walking (phase) or standing (stand) or seated (sit); mirror = facing -x; carry = hands out to a point */
  side?: { phase: number; mirror: boolean; stride?: number; carry?: V3; carry2?: V3; stand?: boolean; point?: V3; sit?: boolean } };
export type CardKind = "notice" | "deed" | "money" | "book" | "baby" | "ore";
export type Card = { kind: CardKind; p: V3; spin: number; s: number; flat?: boolean; wall?: boolean };
/** a house that moves: one of HOUSES (hsets.ts) on its timbers (logs) at p (the ground under its middle), yaw 0 = front toward
 *  -z (it travels front first); pull = what tows it (standing at pullAt, the wheel pair's middle for horses) */
export type HouseQ = { kind: number; p: V3; yaw?: number; logs?: boolean; name?: string; crop?: boolean; pull?: "crawler" | "tractor" | "horses"; pullAt?: V3; pullCrop?: boolean;
  phase?: number; moving?: boolean; reins?: V3 };
export type St3 = {
  light: Light;
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number; sun?: V3;
  people?: Person3[]; subjects?: [string, V3, number][];
  cards?: Card[];
  /** hands on a held card: ink dots at these points (the holder's hands end there too) */
  grips?: V3[];
  roomSign?: { text: string; sub?: string; p: V3; w: number; bg?: string; fg?: string };
  /** things that must be whole in frame or fully out (name, min corner, max corner) */
  wholes?: [string, V3, V3][];
  houses?: HouseQ[];
  /** the big building sawn in two: each piece on its timbers (side 1: the cut face toward +x); one may be towed by the crawler */
  pieces?: { p: V3; yaw?: number; crop?: boolean; pull?: "crawler"; pullAt?: V3 }[];
  tractor?: { p: V3; yaw?: number; crop?: boolean }; crawler?: { p: V3; yaw?: number; crop?: boolean };
  /** the north end's houses gone (only the movers drawn), the pit's shovel and ore train hidden, the office map marked */
  northGone?: boolean; noPitStuff?: boolean; mapMarked?: boolean;
  fg?: { kind: string; p: V3; yaw?: number; w?: number; s?: number }[];
  likeOk?: string[];
  crop?: string[];
  /** iron bars (pry levers): from a to b */
  bars?: [V3, V3][];
  /** windows with someone inside (hsets winBox): p on the wall's face at the sill's middle, yaw 0 = facing -z */
  wins?: { p: V3; w: number; h: number; apron: number; wall: string; trim: string; yaw?: number }[];
  /** cleared lots: an old foundation, a chimney stump and a stack of boards (ground point of each lot's middle) */
  ruins?: V3[];
};

// ---------------- helpers ----------------
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const L3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
type Shot = Partial<Cam> & { pos: V3; look: V3 };
const full = (c: Shot): Cam => ({ fov: 46, roll: 0, ...c });
const mix = (a: Cam, b: Cam, k: number): Cam => ({ pos: L3(a.pos, b.pos, k), look: L3(a.look, b.look, k), fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k });
const move = (a: Shot, b: Shot, f: number, f0: number, f1: number, ease: (u: number) => number = smooth): Cam => mix(full(a), full(b), ease((f - f0) / Math.max(1, f1 - f0)));
const u01 = (s: { a: number; b: number }, f: number) => clamp01((f - s.a) / Math.max(1, s.b - s.a));
const P = (who: string, p: V3, expr: Expr, look = 0, extra: Partial<Person3> = {}): Person3 => ({ who, p, expr, look, noCast: true, ...extra });
const add = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z];
const head = (p: V3, y = 1.5): V3 => add(p, 0, y, 0);
const PI = Math.PI;
const camRight = (c: Cam): V3 => { const fx = c.look[0] - c.pos[0], fz = c.look[2] - c.pos[2], l = Math.hypot(fx, fz) || 1; return [-fz / l, 0, fx / l]; };
export const CARD_W: Record<CardKind, number> = { notice: 0.216, deed: 0.216, money: 0.2, book: 0.36, baby: 0.46, ore: 0.3 };
/** a paper held up in front of a standing figure at p: centred at y, 0.22 m toward the camera; both hands on its side edges */
const held = (c: Cam, p: V3, kind: CardKind, y = 0.95, s = 1): { card: Card; hw: V3[]; grips: V3[] } => {
  const tx = c.pos[0] - p[0], tz = c.pos[2] - p[2], l = Math.hypot(tx, tz) || 1, cp = add(p, (tx / l) * 0.22, y, (tz / l) * 0.22), r = camRight(c), e = (CARD_W[kind] / 2 - 0.002) * s;
  const L = add(cp, -r[0] * e, -0.04, -r[2] * e), Rr = add(cp, r[0] * e, -0.04, r[2] * e);
  return { card: { kind, p: cp, spin: 0, s }, hw: [L, Rr], grips: [L, Rr] }; };
/** a thing changing hands between two people standing side by side (a and b), at height y: each one's hand on its near edge */
const swap = (c: Cam, a: V3, b: V3, kind: CardKind, y: number, s = 1): { card: Card; a: V3; b: V3 } => {
  const m = L3(a, b, 0.5), tx = c.pos[0] - m[0], tz = c.pos[2] - m[2], l = Math.hypot(tx, tz) || 1, cp = add(m, (tx / l) * 0.22, y, (tz / l) * 0.22), r = camRight(c), e = (CARD_W[kind] * s) / 2;
  const sa = Math.sign((a[0] - m[0]) * r[0] + (a[2] - m[2]) * r[2]) || 1;
  return { card: { kind, p: cp, spin: 0, s }, a: add(cp, r[0] * e * sa, -0.01, r[2] * e * sa), b: add(cp, -r[0] * e * sa, -0.01, -r[2] * e * sa) }; };
/** the camera swings round the point c at distance r from angle a0 to a1 (degrees; 0 = on the -z side looking +z, + = round
 *  toward +x) and from height y0 to y1, always looking at c (lifted by ly) */
const orbit = (s: { a: number; b: number }, f: number, c: V3, r: number, a0: number, a1: number, y0: number, y1: number, fov = 46, ly = 0): Cam => {
  const k = smooth(u01(s, f)), a = ((a0 + (a1 - a0) * k) * PI) / 180;
  return { pos: [c[0] + Math.sin(a) * r, c[1] + y0 + (y1 - y0) * k, c[2] - Math.cos(a) * r], look: add(c, 0, ly, 0), fov, roll: 0 }; };
/** a foreground thing standing on the ground d metres in front of camera c and `side` metres to its right */
const fgAt = (c: Cam, kind: string, d: number, side: number, yaw = 0, w?: number, y0 = 0) => { const fx = c.look[0] - c.pos[0], fz = c.look[2] - c.pos[2], l = Math.hypot(fx, fz) || 1, r = camRight(c);
  return { kind, p: [c.pos[0] + (fx / l) * d + r[0] * side, y0, c.pos[2] + (fz / l) * d + r[2] * side] as V3, yaw: Math.atan2(fx / l, fz / l) + yaw, w }; };
const midOf = (a: number, b: number) => Math.round((a + b) / 2);
const between = (a: V3, b: V3, y: number, c: Cam, toCam = 0.15): V3 => { const m = L3(a, b, 0.5), tx = c.pos[0] - m[0], tz = c.pos[2] - m[2], l = Math.hypot(tx, tz) || 1; return add(m, (tx / l) * toCam, y, (tz / l) * toCam); };
/** a point on the ground of a set (world coordinates in, ground height filled in) */
const gnd = (set: SetKey, p: V3): V3 => [p[0], groundY(set, p[0], p[2]), p[2]];
/** a walk's phase at frame f */
const ph = (f: number, rate = 0.06, o = 0) => (f * rate + o) % 1;

// ---- the movers' geometry (hsets.ts): the timbers are 10.2 m long, their tow ring 5.6 m in front of the middle ----
const RING = 5.6;
/** where a puller stands so its chain reaches the ring of a house at p (yaw 0, travelling toward -z) */
const crawlerFor = (p: V3): V3 => add(p, 0, 0, -(RING + 1.6 + 3.35));
const tractorFor = (p: V3): V3 => add(p, 0, 0, -(RING + 1.6 + 1.65));
const horsesFor = (p: V3): V3 => add(p, 0, 0, -(RING + 2.6));
/** the top of the timbers (the house's floor sits on it) */
const TOP = 0.94;

// ---- the cast's places ----
/** the house at the north end the family lives in (static, main street's east side, porch toward the street) */
const FAM = { x: 12.48, z: 17, front: 8.18, porch: 5.98, door: 18.6 };

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // In Minnesota, a mining company told...: on North Hibbing's main street the company's man (grey suit, fedora) shakes the
  // father's hand in front of the family's house, their hands meeting at chest height between them; the mother stands on the
  // porch off to the left, smiling
  hookA: (s, f) => { const D = Tw(4.3, 0, 17.95), A = Tw(4.25, 0, 18.8), M = Tw(7.2, 0.63, 19.85);
    const cam = orbit(s, f, Tw(4.4, 0, 18.4), 4.9, -96, -89, 1.5, 1.45, 46, 1.42);
    const hs = between(D, A, 1.34, cam, 0.12);
    return { light: "town", dof: 0.08, focus: hs, cam,
      people: [P("dad", D, "beam", -0.45, { heading: -PI / 2, hw: [hs] }), P("agent", A, "smile", 0.45, { heading: -PI / 2, hw: [hs] })],
      subjects: [["the agent", head(A), 0.25], ["the father", head(D), 0.25], ["the handshake", hs, 0.05]] }; },
  // ...a whole town it could stay.: from up high, looking south down the main street: the company's man in the middle of the
  // street, one hand raised as he speaks; the townsfolk round him in profile, turned to him and listening (the mother with a hand
  // on her heart), a workman behind waving his cap
  hookA2: (s, f) => { const A = Tw(-0.5, 0, 19.6), Dd = Tw(0.45, 0, 21.0), Mm = Tw(-1.45, 0, 21.0), W = Tw(0.5, 0, 18.3);
    const cam = move({ pos: Tw(-0.4, 2.5, 25.9), look: Tw(-0.5, 1.05, 19.4), fov: 46 }, { pos: Tw(-0.5, 2.45, 25.6), look: Tw(-0.5, 1.05, 19.4), fov: 46 }, f, s.a, s.b);
    return { light: "town", dof: 0.04, focus: head(A), cam,
      people: [P("agent", A, "talk", 0, { heading: 0, wave: 0.7 }),
        P("dad", Dd, "smile", 0, { side: { phase: 0, mirror: true, stand: true } }),
        P("mom", Mm, "relief", 0, { side: { phase: 0, mirror: false, stand: true, carry: add(Mm, 0.05, 1.22, 0) } }),
        P("crew1", W, "beam", -0.4, { heading: 0, wave: 0.9 })],
      subjects: [["the agent", head(A), 0.25], ["the father", head(Dd), 0.25], ["the mother", head(Mm), 0.25]] }; },
  // Several years later, that town was rolling down the road.: low at the roadside, a house up on its timbers and log rollers
  // comes down the dirt road toward us behind a steam crawler, its engineer at the wheel; the camera backs away in front of them
  hookB: (s, f) => { const u = u01(s, f), zH = 30 - 3.2 * u, hp = Rd(0, 0, zH), cw = crawlerFor(hp), E = add(cw, -0.2, 1.35, 2.1);
    const cam = full({ pos: Rd(-3.4 + 0.3 * u, 2.3, zH - 25.5 + 0.8 * u), look: Rd(0.2, 2.8, zH - 6.5), fov: 46 });
    return { light: "road", dof: 0.03, focus: add(cw, 0, 2, 0), cam, shadowR: 40,
      houses: [{ kind: 3, p: hp, pull: "crawler", pullAt: cw, name: "the rolling house" }],
      people: [P("engineer", E, "firm", 0.3, { onBoard: true, heading: PI })],
      subjects: [["the crawler", add(cw, 0, 2, 0), 0.6], ["the house", add(hp, 0, 4.5, -4), 0.6], ["the logs under the house", add(hp, -5.5, 0.17, -4.5), 0.3]] }; },
  // Hibbing sat on iron ore, and by the 1910s: on North Hibbing's main street a miner holds up a big lump of red iron ore, a
  // heap of ore dumped beside him, the frame houses behind
  town: (s, f) => { const C1 = Tw(-1.3, 0, -27.0);
    const cs = (g: number) => move({ pos: Tw(-2.1, 1.4, -31.4), look: Tw(-1.0, 1.42, -20), fov: 46 }, { pos: Tw(-2.0, 1.45, -31.0), look: Tw(-1.0, 1.45, -20), fov: 46 }, g, s.a, s.b), cam = cs(f);
    const H = held(cam, C1, "ore", 1.16, 1.7);
    return { light: "town", dof: 0.02, focus: H.card.p, cam, sun: [0.35, 0.8, -0.5], cards: [H.card], grips: H.grips,
      people: [P("crew1", C1, "beam", 0, { heading: PI, hw: H.hw })],
      subjects: [["the miner", head(C1), 0.25], ["the ore", H.card.p, 0.05]] }; },
  // the Oliver Iron Mining Company's open pit surrounded it on three sides.: high over the south edge of town, looking north:
  // the town's grid of houses, and round it on east, north and west the pit's rough terraces of red rock stepping down
  pit: (s, f) => { const cam = move({ pos: Tw(0, 250, -300), look: Tw(0, -40, 25), fov: 50 }, { pos: Tw(0, 238, -280), look: Tw(0, -40, 28), fov: 50 }, f, s.a, s.b);
    return { light: "town", dof: 0, cam, shadowR: 400 }; },
  // In 1912, the company said it had no plans to move the town.: the company's office; the agent, smiling, hands a townsman
  // the company's letter across the desk, the map of the town on the wall behind
  y1912: (s, f) => { const A = Rm(-0.3, 0, 2.25), C = Rm(0.6, 0, 0.95);
    const cam = orbit(s, f, Rm(0.15, 0, 1.6), 4.9, 7, -2, 1.55, 1.5, 46, 1.2);
    const S2 = swap(cam, A, C, "notice", 1.12);
    return { light: "office", dof: 0.08, focus: S2.card.p, cam, cards: [S2.card], grips: [S2.a, S2.b],
      people: [P("agent", A, "smile", 0.4, { heading: PI, hw: [S2.a] }), P("coun1", C, "relief", -0.5, { heading: -PI * 0.75, hw: [S2.b] })],
      subjects: [["the agent", head(A), 0.25], ["the townsman", head(C), 0.25], ["the letter", S2.card.p, 0.05]] }; },
  // In 1918, it changed its mind.: close on the agent at the map on the wall, his hand on the north end; on "it changed its mind"
  // it turns red (the map framed past the right edge on purpose: the red north end and his hand are what matter)
  y1918: (s, f) => { const A = Rm(-0.5, 0, 3.3), mk: V3 = Rm(-1.15, 1.8, 3.87);
    const cam = move({ pos: Rm(-0.82, 1.4, -0.4), look: Rm(-0.82, 1.38, 3.9), fov: 44 }, { pos: Rm(-0.84, 1.4, -0.2), look: Rm(-0.84, 1.38, 3.9), fov: 44 }, f, s.a, s.b);
    return { light: "office", dof: 0.06, focus: mk, cam, mapMarked: f >= G("it changed"), crop: ["the map"],
      people: [P("agent", A, "firm", -0.5, { heading: PI, hw: [mk] })],
      subjects: [["the agent", head(A), 0.25], ["the north end on the map", mk, 0.1]] }; },
  // The north end of Hibbing had to go.: on their street at the north end, in front of their own house, the father reads the
  // company's notice, the mother beside him, both worried; the north end's houses run on down the street behind them
  north: (s, f) => { const D = Tw(3.55, 0, 59.35), M = Tw(4.5, 0, 59.7);
    const cam = move({ pos: Tw(2.4, 1.5, 63.9), look: Tw(6.4, 1.5, 53.0), fov: 46 }, { pos: Tw(2.5, 1.5, 63.7), look: Tw(6.4, 1.5, 53.0), fov: 46 }, f, s.a, s.b);
    const H = held(cam, D, "notice", 0.98);
    return { light: "town", dof: 0.05, focus: H.card.p, cam, cards: [H.card], grips: H.grips,
      people: [P("dad", D, "nervous", 0, { hw: H.hw }), P("mom", M, "nervous", 0.5)],
      subjects: [["the father", head(D), 0.25], ["the mother", head(M), 0.25], ["the notice", H.card.p, 0.05]] }; },
  // Mayor Victor Power's village agreed, and the company: the village hall; the mayor (black coat) front and centre under his
  // name, shaking the hand of the company's man, who stands in profile at the side
  mayor: (s, f) => { const Mr = Rm(0.2, 0, 0.6), A = Rm(-0.6, 0, 0.55), hs: V3 = Rm(-0.22, 1.12, 0.45);
    const cam = move({ pos: Rm(-0.2, 1.5, -3.3), look: Rm(-0.22, 1.3, 0.6), fov: 46 }, { pos: Rm(-0.22, 1.5, -3.0), look: Rm(-0.22, 1.3, 0.6), fov: 46 }, f, s.a, s.b);
    return { light: "hall", dof: 0.05, focus: head(Mr), cam,
      people: [P("mayor", Mr, "beam", -0.2, { heading: PI, hw: [hs] }), P("agent", A, "smile", 0, { side: { phase: 0, mirror: false, stand: true, carry: hs } })],
      subjects: [["the mayor", head(Mr), 0.25], ["the agent", head(A), 0.25], ["the handshake", hs, 0.05]] }; },
  // paid for a new downtown to the south,: the new downtown: a row of brick blocks with glass shop windows along the new street;
  // a mother and her girl on the new sidewalk in front of them, pleased
  downtown: (s, f) => { const M = So(-49.4, 0.15, 6.2), Gl = So(-50.3, 0.15, 6.0);
    const cam = move({ pos: So(-46.6, 1.0, 1.0), look: So(-52.2, 2.1, 8.5), fov: 46 }, { pos: So(-46.9, 1.0, 0.9), look: So(-52.4, 2.1, 8.5), fov: 46 }, f, s.a, s.b);
    return { light: "south", dof: 0.03, focus: head(M), cam,
      fg: [{ kind: "lamp", p: So(-47.6, 0.15, 5.4) }],
      people: [P("mom", M, "beam", -0.4, { y0: 0.15 }), P("girl", Gl, "beam", 0.4, { y0: 0.15, wave: 0.5 })],
      subjects: [["the mother", head(M), 0.25], ["the girl", head(Gl, 1.0), 0.2]] }; },
  // with a grand new hotel.: in the street in front of the new hotel, the mayor points up at it, the agent beside him looking up;
  // HOTEL over the canopy
  hotel: (s, f) => { const Mr = So(0.9, 0, 1.2), A = So(-0.4, 0, 1.0);
    const cam = move({ pos: So(0.6, 1.0, -4.6), look: So(0.0, 1.9, 9), fov: 50 }, { pos: So(0.4, 1.05, -4.3), look: So(0.0, 2.0, 9), fov: 50 }, f, s.a, s.b);
    return { light: "south", dof: 0.02, focus: head(Mr), cam,
      people: [P("mayor", Mr, "beam", -0.3, { heading: PI, headTilt: 0.15, hw: [add(Mr, 0.5, 1.72, 0.1)] }), P("agent", A, "smile", 0.4, { heading: PI, headTilt: 0.2 })],
      subjects: [["the mayor", head(Mr), 0.25], ["the agent", head(A), 0.25], ["the HOTEL board", So(0, 5.6, 8.9), 0.3]],
      wholes: [["the HOTEL board", So(-4.5, 5.6 - 0.95, 8.9), So(4.5, 5.6 + 0.95, 8.94)]] }; },
  // Crews set houses on logs and rolled them south: low at the side of a house jacked up on its timbers and log rollers; two
  // workmen heave on long iron pry bars set under the beam, spare logs stacked in front of us
  crews: (s, f) => { const hp = Tw(0, 0, 45), C1 = Tw(6.7, 0, 42.2), C2 = Tw(6.7, 0, 45.4);
    const cs = (g: number) => move({ pos: Tw(7.8, 0.8, 36.6), look: Tw(5.0, 0.4, 45), fov: 46 }, { pos: Tw(7.75, 0.8, 36.9), look: Tw(5.0, 0.4, 45), fov: 46 }, g, s.a, s.b), cam = cs(f);
    const heave = (o: number) => 0.06 * Math.sin(f * 0.18 + o);
    const h1: V3 = Tw(6.15, 1.02 + heave(0), 42.2), h2: V3 = Tw(6.15, 1.02 + heave(1.5), 45.4);
    return { light: "town", dof: 0.03, focus: head(C1), cam, sun: [0.2, 0.9, -0.45],
      houses: [{ kind: 0, p: hp, crop: true }],
      bars: [[add(h1, 0.25, 0.12, 0), Tw(3.6, 0.42, 42.2)], [add(h2, 0.25, 0.12, 0), Tw(3.6, 0.42, 45.4)]],
      people: [P("crew1", C1, "set", 0, { side: { phase: 0, mirror: true, stand: true, carry: h1, carry2: add(h1, 0.2, -0.08, 0) } }),
        P("crew2", C2, "set", 0, { side: { phase: 0, mirror: true, stand: true, carry: h2, carry2: add(h2, 0.2, -0.08, 0) } })],
      subjects: [["a workman", head(C1), 0.25], ["the other workman", head(C2), 0.25], ["the logs under the house", Tw(5.6, 0.17, 43.5), 0.2]] }; },
  // with horses, tractors and a steam crawler.: the camera runs fast up the roadside past the convoy, each puller as it is
  // named: a horse team towing a house, a tractor towing another, then the steam crawler at the head with its engineer
  team: (s, f) => { const hA = Rd(0, 0, 25.5), hB = Rd(0, 0, 48), hC = Rd(0, 0, 71), cw = crawlerFor(hA), E = add(cw, -0.2, 1.35, 2.1), tr = tractorFor(hB), Dv = add(tr, 0, 1.27, 1.05);
    const fT = G("tractors"), fC = G("and a steam");
    const K: [number, Shot][] = [[s.a, { pos: Rd(-8.0, 2.3, 59.5), look: Rd(0, 1.3, 64.0) }], [fT + 2, { pos: Rd(-8.0, 2.3, 31), look: Rd(0, 1.3, 41) }],
      [fC + 8, { pos: Rd(-8.0, 2.7, 3.5), look: Rd(0.2, 1.9, 15.5) }], [s.b, { pos: Rd(-7.6, 2.75, 4.2), look: Rd(0.2, 1.9, 15.5) }]];
    let k = 0; while (k < K.length - 2 && f >= K[k + 1][0]) k++;
    const cam = move(K[k][1], K[k + 1][1], f, K[k][0], K[k + 1][0]);
    const ph2 = f * 0.035;
    return { light: "road", dof: 0.02, sun: [0.15, 0.95, -0.3], focus: f < fT ? add(hC, 0, 1.5, -8) : f < fC ? Dv : E, cam, shadowR: 60,
      houses: [{ kind: 5, p: hA, pull: "crawler", pullAt: cw, crop: true }, { kind: 2, p: hB, pull: "tractor", pullAt: tr, crop: true, pullCrop: true },
        { kind: 4, p: hC, pull: "horses", pullAt: horsesFor(hC), moving: true, phase: ph2, crop: true, pullCrop: true }],
      people: [P("engineer", E, "beam", 0, { onBoard: true, heading: PI, extra: f < fC }), P("crew2", Dv, "smile", 0, { onBoard: true, heading: PI, mode: "sit", seated: true, extra: true })],
      subjects: f >= fC + 8 ? [["the crawler's driver", head(E), 0.25], ["the crawler", add(cw, 0, 2, 0), 0.5]] : [] }; },
  // About 200 buildings made the trip.: from high over the road, a long line of houses on their timbers rolling south between the
  // fields, each behind its crawler, tractor or horse team, the line running away into the distance
  trip: (s, f) => { const u = u01(s, f), dz = -2.4 * u, at = (z: number) => Rd(0, 0, z + dz);
    const H6: [number, number, "crawler" | "tractor" | "horses"][] = [[1, 0, "crawler"], [0, 24, "tractor"], [3, 48, "horses"], [2, 72, "tractor"], [5, 96, "crawler"], [4, 120, "tractor"]];
    const cam = move({ pos: Rd(-15, 34, -44), look: Rd(1, 0, 50), fov: 50 }, { pos: Rd(-14, 35, -40), look: Rd(1, 0, 54), fov: 50 }, f, s.a, s.b);
    return { light: "road", dof: 0, cam, shadowR: 160,
      houses: H6.map(([kind, z, pull], i) => { const p = at(z); return { kind, p, pull, pullAt: pull === "crawler" ? crawlerFor(p) : pull === "tractor" ? tractorFor(p) : horsesFor(p), moving: pull === "horses", phase: f * 0.035, name: `house ${i + 1}`, crop: i > 3, pullCrop: i > 3 }; }) }; },
  // The biggest were cut into two or three pieces and moved separately.: a big three-storey building sawn in two across its
  // width, a clear gap between the halves with their rooms open on the cut faces; the crawler tows the near half away on its
  // timbers while the other waits; the crew boss in front points at the gap
  cut: (s, f) => { const u = u01(s, f), p1 = Rd(-6.6, 0, 20 - 1.2 * u), p2 = Rd(6.6, 0, 27.5), B = Rd(6.4, 0, 4.6);
    const cam = move({ pos: Rd(9.8, 1.45, -0.6), look: Rd(-1.6, 2.5, 22), fov: 50 }, { pos: Rd(9.6, 1.5, -0.2), look: Rd(-1.6, 2.6, 22), fov: 50 }, f, s.a, s.b);
    return { light: "road", dof: 0.02, focus: Rd(0, 4.5, 22), cam, shadowR: 70,
      pieces: [{ p: p1, pull: "crawler", pullAt: crawlerFor(p1) }, { p: p2 }],
      people: [P("boss", B, "talk", -0.4, { hw: [add(B, -0.62, 1.32, 0.35)] })],
      subjects: [["the cut face", Rd(-2.0, 4.5, 20), 0.5], ["the crew boss", head(B), 0.25]] }; },
  // Stories say families rode along inside,: close on a house rolling down the road on its timbers and logs: in its front window a
  // mother and her girl look out, the girl waving; the logs and the road below
  families: (s, f) => { const u = u01(s, f), zH = 26 - 2.6 * u, hp = Rd(0, 0, zH), zf = zH - 4.012, wx = 2.87;
    const wp: V3 = Rd(wx, TOP + 0.95, zf), M = Rd(wx + 0.32, TOP, zf - 0.07), Gl = Rd(wx - 0.42, TOP + 0.42, zf - 0.075);
    const cam = full({ pos: Rd(0.9, 2.2, zf - 5.6 + 0.4 * u), look: Rd(wx - 0.4, 1.75, zf), fov: 46 });
    return { light: "road", dof: 0.03, focus: head(M), cam, shadowR: 40,
      houses: [{ kind: 5, p: hp, moving: true, phase: f * 0.035, name: "the family's house", crop: true }],
      wins: [{ p: wp, w: 1.7, h: 1.42, apron: 0.95, wall: "#f0ece0", trim: "#2e4a6a" }],
      people: [P("mom", M, "smile", -0.3, { onBoard: true, heading: PI }), P("girl", Gl, "laugh", 0.2, { onBoard: true, heading: PI, wave: Math.sin(f * 0.4) })],
      subjects: [["the girl", head(Gl, 1.0), 0.15], ["the mother", head(M), 0.15], ["the logs", Rd(3.5, 0.17, zH - 4.5), 0.3]] }; },
  // and one mother went into labor at the old address: the cream house up on its timbers in front of its old lot; at the porch's
  // open front the mother, eyes shut in pain, a hand on her belly; the father turned to her, holding her arm
  labor: (s, f) => { const hp = Tw(0, 0, 50), M = add(hp, -1.3, TOP + 0.08, -5.7), D = add(hp, -2.12, TOP + 0.08, -5.55);
    const cam = move({ pos: add(hp, -1.65, 2.35, -10.9), look: add(hp, -1.7, 2.15, -5.5), fov: 46 }, { pos: add(hp, -1.7, 2.35, -10.5), look: add(hp, -1.7, 2.15, -5.5), fov: 46 }, f, s.a, s.b);
    return { light: "town", dof: 0.05, focus: head(M), cam,
      houses: [{ kind: 0, p: hp, crop: true }],
      people: [P("mom", M, "nervous", -0.3, { onBoard: true, heading: PI, headTilt: 0.1, hw: [add(M, 0.02, 0.82, -0.2)] }),
        P("dad", D, "nervous", 0, { onBoard: true, side: { phase: 0, mirror: false, stand: true, carry: add(M, -0.2, 1.08, 0) } })],
      subjects: [["the mother", head(M), 0.25], ["the father", head(D), 0.25]] }; },
  // and gave birth at the new one.: the same cream house set down at its new lot on the town's south side, seen from low at its
  // corner; in front of it on the new ground the father holds the baby wrapped in blue, the mother beside him, both beaming
  birth: (s, f) => { const hp = Tw(18, 0, -128), D = add(hp, 3.3, 0, -7.4), M = add(hp, 2.4, 0, -7.2);
    const cam = move({ pos: add(hp, 6.0, 1.45, -10.9), look: add(hp, 2.8, 1.25, -7.0), fov: 46 }, { pos: add(hp, 5.8, 1.45, -10.7), look: add(hp, 2.8, 1.25, -7.0), fov: 46 }, f, s.a, s.b);
    const H = held(cam, D, "baby", 1.02);
    return { light: "town", dof: 0.05, focus: H.card.p, cam, cards: [H.card], grips: H.grips,
      houses: [{ kind: 0, p: hp, crop: true }],
      people: [P("dad", D, "beam", 0, { hw: H.hw }), P("mom", M, "beam", 0.5)],
      subjects: [["the father", head(D), 0.25], ["the mother", head(M), 0.25], ["the baby", H.card.p, 0.05]] }; },
  // Minnesota's historical society calls those stories legends.: the society's reading room, shelves of books; from a little
  // above, a historian behind the reading table holds an open history book up for us
  legend: (s, f) => { const Hs = Rm(0.4, 0, 1.95);
    const cam = orbit(s, f, Rm(0.4, 0, 1.6), 3.3, -14, 4, 2.15, 2.1, 46, 1.2);
    const H = held(cam, Hs, "book", 1.08);
    return { light: "archive", dof: 0.06, focus: H.card.p, cam, cards: [H.card], grips: H.grips,
      people: [P("historian", Hs, "smile", 0, { heading: PI, hw: H.hw })],
      subjects: [["the historian", head(Hs), 0.25], ["the book", H.card.p, 0.05]] }; },
  // But moving the town didn't save the old one.: on the pit's very rim at the north end, the rough rock edge close at our feet
  // and the pit dropping away on the left; the north end's houses left behind stand right along the edge, the rest of the town
  // far off to the south
  save: (s, f) => { const cam = move({ pos: Tw(-48, 3.5, 79), look: Tw(0, -1, 70), fov: 50 }, { pos: Tw(-47.2, 3.5, 79.2), look: Tw(0, -1, 70), fov: 50 }, f, s.a, s.b);
    return { light: "town", dof: 0, cam, shadowR: 120, sun: [0.3, 0.75, 0.6],
      houses: [{ kind: 4, p: Tw(-8, 0, 66.5), yaw: PI + 0.5, logs: false, name: "the last house" }, { kind: 1, p: Tw(4, 0, 67), yaw: PI + 0.45, logs: false, name: "another house" }, { kind: 5, p: Tw(16, 0, 66.5), yaw: PI + 0.4, logs: false, name: "a third house" }] }; },
  // The company came back for what was left of North Hibbing, bought it up and cleared it.: on the main street's edge the agent
  // counts banknotes into an owner's hand; behind them the lots stand cleared to their old stone foundations, chimney stumps and
  // stacked boards; the camera rises and pulls back over the cleared north end, the pit all round it
  bought: (s, f) => { const O = Tw(-6.95, 0, 49.3), A = Tw(-6.0, 0, 50.0), k = smooth(u01(s, f)), k0 = smooth(clamp01(u01(s, f) / 0.35));
    const c0: Cam = { pos: Tw(-2.6, 1.45, 45.6), look: Tw(-10.5, 1.55, 55.5), fov: 46, roll: 0 };
    const k2 = smooth(clamp01((u01(s, f) - 0.55) / 0.45)); void k; void k0;
    const cam: Cam = { pos: L3(c0.pos, Tw(6, 16, 26), k2), look: L3(c0.look, Tw(-8, 0, 52), k2), fov: 46, roll: 0 };
    const S2 = swap(c0, A, O, "money", 1.3);
    const lots: [number, number][] = [[-12.5, 56], [-27.5, 56], [-42.5, 56], [12.5, 56], [27.5, 56], [-12.5, 30], [-27.5, 30], [12.5, 30], [27.5, 30], [-12.5, 17], [12.5, 17], [-27.5, 17]];
    return { light: "town", dof: 0, cam, northGone: true, cards: [S2.card], grips: [S2.a, S2.b], ruins: lots.map(([x, z]) => Tw(x, 0, z)),
      people: [P("agent", A, "smile", -0.4, { hw: [S2.a] }), P("farmer", O, "weary", 0.4, { hw: [S2.b] })],
      subjects: f < s.a + 30 ? [["the agent", head(A), 0.25], ["the owner", head(O), 0.25]] : [] }; },
  // Today part of old Hibbing lies inside the Hull-Rust mine,: today, from high over the rim: the pit's rough red and grey
  // terraces stepping down where the north end stood, the old stone foundations of a few houses still on a bench
  hullrust: (s, f) => { const cam = move({ pos: Td(-92, 52, -180), look: Td(-40, -24, -100), fov: 48 }, { pos: Td(-90, 51, -177), look: Td(-38, -24, -98), fov: 48 }, f, s.a, s.b);
    const R: [number, number][] = [[-66, -125.5], [-55, -124.5], [-44, -127.5], [18, -125.5], [29, -124.5]];
    return { light: "today", dof: 0, cam, shadowR: 300, ruins: R.map(([x, z]) => Td(x, groundY("today", Td(x, 0, z)[0], z) - 0.15, z)) }; },
  // a pit people call the Grand Canyon of the North.: low at the rim, looking out across the canyon's depth through the haze to
  // the far wall, a giant haul truck on the bench just below us for scale
  canyon: (s, f) => { const cam = move({ pos: Td(44, 9, -150), look: Td(200, -60, -40), fov: 52 }, { pos: Td(45.2, 9.1, -149), look: Td(201, -60, -39), fov: 52 }, f, s.a, s.b);
    return { light: "canyon", dof: 0, cam, shadowR: 300 }; },
  // You can stand at the edge and look down at where part of Hibbing: from above and behind a visitor at the Mine View's railing,
  // looking past him and down into the pit; he points out over the rail at the terraces below
  view: (s, f) => { const T = Td(-1.0, 0.08, VIEW.z + 0.75);
    const cam = move({ pos: Td(-2.7, 2.35, VIEW.z - 0.9), look: Td(6.5, -3, VIEW.z + 10), fov: 54 }, { pos: Td(-2.65, 2.3, VIEW.z - 0.75), look: Td(6.5, -3.2, VIEW.z + 10), fov: 54 }, f, s.a, s.b);
    return { light: "today", dof: 0.02, focus: head(T), cam,
      people: [P("tourist", T, "beam", 0, { y0: 0.08, low: true, side: { phase: 0, mirror: true, stand: true, carry: Td(-0.95, 1.05, VIEW.z + 1.3), point: Td(-3.5, 1.5, VIEW.z + 6) } })],
      subjects: [["the visitor", head(T), 0.25]] }; },
  // used to be. Would you have moved?: the visitor turns to us at the railing, smiling, the pit behind him (the end card: the
  // mascot walks in at the left and smacks Subscribe; the visitor framed low so the card clears his hat)
  end: (s, f) => { const T = Td(-1.6, 0.08, VIEW.z - 0.6);
    const cam = move({ pos: Td(-1.05, 1.75, VIEW.z - 6.4), look: Td(-1.0, 1.95, VIEW.z + 2), fov: 46 }, { pos: Td(-1.2, 1.75, VIEW.z - 6.0), look: Td(-1.15, 1.95, VIEW.z + 2), fov: 46 }, f, s.a, s.b);
    return { light: "today", dof: 0.04, focus: head(T), cam,
      people: [P("tourist", T, "beam", 0.3, { y0: 0.08, heading: PI })],
      subjects: [["the visitor", head(T), 0.25]] }; },
};

/** framing trims from the local framing check: dx slides the camera sideways (metres, + = to its right), dy moves only its
 *  aim up or down, z widens the lens */
const TRIM: Record<string, { dx?: number; dy?: number; z?: number; like?: string[] }> = {};
const trim = (st: St3, g: string): St3 => { const t = TRIM[g]; if (!t) return st; const c = st.cam, r = camRight(c), dx = t.dx ?? 0;
  const pos = add(c.pos, r[0] * dx, 0, r[2] * dx), look = add(c.look, r[0] * dx, t.dy ?? 0, r[2] * dx);
  return { ...st, cam: { ...c, pos, look, fov: c.fov * (t.z ?? 1) }, likeOk: [...(st.likeOk ?? []), ...(t.like ?? [])] }; };
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = trim(SPECS[s.g](s, f), s.g), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, sw = SHAKE.sway * 0.0032 * Math.min(d, 60) * (st.closeup ? 0.3 : 1);
  return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
/** a sideways blur on the cuts that whip */
const WHIP = new Set(["hookB", "pit", "y1912", "crews", "legend", "hullrust"]);
export const innerCuts = (g: string): number[] => (({} as Record<string, number[]>)[g] ?? []);
export const whipAt = (s: ShotDef, f: number) => { const inner = innerCuts(s.g);
  return Math.max(WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0, ...inner.map((w) => Math.max(0, 1 - Math.abs(f - (w + 1)) / 3)), 0); };

// ---------------- name tags and stamps (Shorts: nothing important above y = 19.6 %) ----------------
// Every label's words are listed as verified in factcheck.md's "On-screen text" table, exactly.
export type Item = { strike?: boolean; noPop?: boolean; tail?: boolean; tailPx?: number; x?: number; key: string; kind: "stamp" | "pill" | "call"; text: string; sub?: string; f0: number; f1: number; y: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const S = (g: string) => SHOTS.find((x) => x.g === g)!.a;
/** the pill's second line size */
export const SUB = 58;
export const ITEMS = (): Item[] => ([
  { key: "hibbing", kind: "pill", text: "HIBBING", sub: "minnesota", f0: S("town"), f1: B("town"), y: 21, size: 90 },
  { key: "oliver", kind: "pill", text: "OLIVER IRON MINING CO.", sub: "open pit on 3 sides", f0: S("pit") + 6, f1: B("pit"), y: 21, size: 66 },
  { key: "1912", kind: "pill", text: "1912", sub: "no plans to move", f0: S("y1912"), f1: B("y1912"), y: 21, size: 90 },
  { key: "1918", kind: "pill", text: "1918", sub: "north hibbing must move", f0: S("y1918"), f1: B("y1918"), y: 21, size: 90 },
  { key: "power", kind: "pill", text: "VICTOR POWER", sub: "mayor", f0: S("mayor"), f1: B("mayor"), y: 21, size: 80 },
  { key: "downtown", kind: "pill", text: "NEW DOWNTOWN", sub: "to the south", f0: G("downtown"), f1: B("downtown"), y: 21, size: 80 },
  { key: "crawler", kind: "pill", text: "STEAM CRAWLER", f0: G("and a steam"), f1: B("team"), y: 21, size: 80 },
  { key: "200", kind: "pill", text: "ABOUT 200 BUILDINGS", sub: "1919-1921", f0: S("trip"), f1: B("trip"), y: 21, size: 72 },
  { key: "pieces", kind: "pill", text: "CUT IN 2 OR 3 PIECES", f0: G("cut into"), f1: B("cut"), y: 21, size: 72 },
  { key: "legend", kind: "pill", text: "LEGEND", sub: "minnesota historical society", f0: S("legend"), f1: B("legend"), y: 21, size: 90 },
  { key: "north", kind: "pill", text: "NORTH HIBBING", sub: "bought up & cleared", f0: G("of north"), f1: B("bought"), y: 21, size: 80 },
  { key: "hullrust", kind: "pill", text: "HULL-RUST MINE", sub: "\"grand canyon of the north\"", f0: S("canyon"), f1: B("canyon"), y: 21, size: 80 },
  { key: "view", kind: "pill", text: "HULL RUST MINE VIEW", sub: "hibbing, minnesota", f0: S("view"), f1: B("view"), y: 21, size: 72 },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, f0: Math.max(i.f0, shotAt(i.f1 - 1).a) })).map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }))
  .map((i) => { const n = Math.max(i.text.length, (i.sub ?? "").length * 0.85), fit = i.kind === "stamp" ? Math.min(i.size ?? 160, 700 / (n * 0.75)) : i.kind === "pill" ? Math.min(i.size ?? 66, 840 / (i.text.length * 0.68)) : Math.min(i.size ?? 130, 960 / (n * 0.7));
    const halfPx = i.kind === "stamp" ? (fit + 80) / 2 + 24 : i.kind === "pill" ? (fit * 1.05 + (i.sub ? SUB * 1.1 : 0) + 60) / 2 : fit / 2;
    return { ...i, y: Math.max(i.y, 19.6 + (halfPx / 1920) * 100) }; });
/** caption groups whose words a label (or a sign in the picture) already says are left out of the captions */
const grp = (a: number) => { const i = GROUP_STARTS.indexOf(snap(a)); return GROUP_STARTS[i]; };
const grpEnd = (a: number) => { const i = GROUP_STARTS.indexOf(snap(a)); return GROUP_STARTS[i + 1] ?? TOTAL; };
/** one frame early at both ends (a word starting in a frame's first half must not slip past the mute) */
const muteGroups = (g0: string, g1: string): [number, number] => [grp(G(g0)) - 1, grpEnd(G(g1)) - 1];
export const CAPTION_MUTE: [number, number][] = [
  muteGroups("hibbing sat", "hibbing sat"),
  muteGroups("the oliver", "on three"),
  muteGroups("in 1912", "the town"),
  muteGroups("in 1918", "in 1918"),
  muteGroups("mayor victor", "mayor victor"),
  muteGroups("downtown", "to the south"),
  muteGroups("new hotel", "new hotel"),
  muteGroups("and a steam", "and a steam"),
  muteGroups("about 200", "made the trip"),
  muteGroups("cut into", "or three"),
  muteGroups("minnesota's historical", "stories legends"),
  muteGroups("of north", "and cleared"),
  muteGroups("the grand", "the grand"),
];
