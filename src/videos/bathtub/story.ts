// Mencken's fake bathtub history: every shot's camera, cast and props, frame by frame. Cuts come from the narration
// (timeline.ts) and sit on caption group starts, so re-timing the voice re-times the shots. Sets are in place.ts; in each,
// cameras mostly sit on the -z side looking toward +z (world +x is screen LEFT). Lines 1-5 show the made-up tub as the 1917
// article told it; the one room set is dressed as the story's 1842 house, the White House, the newsroom, a parlor and a hall.
import type { Expr } from "../bridge/toon";
import { V3, FPS, Co, Rm, groundY, coastY, SET, SetKey } from "./place";
import { TUB } from "./place";
import { TOTAL, words, wordAt } from "./timeline";
import { groupWords } from "../shared/capgroup";
import { SHAKE } from "../shared/shake";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
/** coastN / coastD / today: the coast by night (1958), by day (1958, 2004) or today; cockpit: the B-47's cockpit by night;
 *  baseN / baseD: Hunter AFB; cut: the cut-away of the sound's floor; af58 / pent / brief: the office's three dressings */
export type Light = "coastN" | "coastD" | "today" | "baseN" | "baseD" | "cut" | "bed" | "cockpit" | "af58" | "pent" | "brief" | "tub42" | "wh50" | "news17" | "hall52" | "parlor";

/** the captions' tidy grouping (shared/capgroup.ts) and the phrases it must never split */
export const CAP_TIDY = { size: 55, width: 690, keep: ["1,750 pounds", "never existed", "sheet lead", "kitchen chimney", "rheumatic fevers", "h. l. mencken", "newspaper writer", "in 1917", "75 years", "$30 a year", "millard fillmore", "white house", "war days", "medical journals", "reference books", "in 1926", "three weeks", "in 1952", "president truman", "mrs. fillmore", "over a century", "made up"] };
export const GROUPS = groupWords(words(), [], FPS, CAP_TIDY);
export const GROUP_STARTS = GROUPS.map((g) => Math.ceil(g.s * FPS));
const snap = (f: number) => (f === 0 ? 0 : GROUP_STARTS.reduce((b, g) => (Math.abs(g - f) < Math.abs(b - f) ? g : b), GROUP_STARTS[0]));
/** the caption group that starts with these words (its first frame; -1 if none, never throws: Root imports every comp) */
const G = (head: string) => { const h = head.toLowerCase(); const g = GROUPS.find((x) => x.ws.map((w) => w.w.toLowerCase().replace(/[^\w'$-]/g, "")).join(" ").startsWith(h)); if (!g) return -1; return Math.ceil(g.s * FPS); };

// every cut on a caption group's start (no shot under 45 frames)
const W = (seg: number, w: string) => snap(wordAt(seg, w));
const CUTS: [string, number][] = [
  ["hook", 0],                   // This bathtub weighed 1,750 pounds... and it never existed.
  ["mahog", W(1, "The")],        // The story said it was carved from mahogany, nearly seven feet long, and lined with sheet lead.
  ["floor", W(2, "The")],        // The floor beneath it had to be reinforced.
  ["chimney", W(3, "Its")],      // Its hot water came through a pipe coiled inside the kitchen chimney.
  ["doctor", W(4, "Doctors")],   // Doctors warned it caused rheumatic fevers, and Boston banned bathing without a doctor's advice.
  ["mencken", W(5, "You")],      // You see, a newspaper writer, H. L. Mencken, made it all up in 1917.
  ["cinci", W(6, "He")],         // He wrote that America's first bathtub was filled in Cincinnati, 75 years before.
  ["tax", W(7, "He")],           // He invented a Virginia tax of $30 a year on every tub.
  ["fillmore", W(8, "And")],     // And a hero: President Millard Fillmore, who supposedly put the first bathtub in the White House.
  ["fun", W(9, "Mencken")],      // Mencken said he just wanted some harmless fun in war days.
  ["reprint", W(10, "But")],     // But newspapers reprinted it as fact. Mencken found it in medical journals, in Congress, and in reference books.
  ["confess", W(11, "In")],      // In 1926, he confessed.
  ["herald", W(12, "He")],       // He wrote that one paper printed his confession, then three weeks later reprinted the fake as news.
  ["truman", W(13, "And")],      // And in 1952, President Truman told the Fillmore bathtub story in a speech, and gave the credit to Mrs. Fillmore.
  ["float", W(14, "The")],       // The mahogany tub was never built. But it's been floating around for over a century.
  ["end", W(15, "What")],        // What "fact" did you believe for years, until you found out it was made up? (the end card)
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
/** papers: the custody receipt (1958), the Pentagon's 1966 letter, the Air Force's "lost" report, a plain letter */
export type CardKind = "receipt" | "receiptC" | "letter66" | "lost" | "letter" | "news" | "confess" | "journal" | "notice" | "bill" | "refbook";
export type Card = { kind: CardKind; p: V3; spin: number; s: number; flat?: boolean; wall?: boolean };
export type St3 = {
  light: Light;
  /** underwater murk for this picture: the fog's near and far distances (m) */
  murk?: [number, number];
  /** switch the sun's shadow map off for this picture (no shadow-box wedges, no hard shadow slashes) */
  flatSun?: boolean;
  /** a still sound: the coast's waves nearly flat, so the waterline stays where it is (no sand edge sliding under a figure's feet) */
  calm?: boolean;
  /** the cockpit: hide the near (+x) wall (a cut-away: the pilot, seat, wheel and floor show whole) */
  cutNear?: boolean;
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number; sun?: V3;
  people?: Person3[]; subjects?: [string, V3, number][];
  cards?: Card[];
  /** hands on a held card: ink dots at these points (the holder's hands end there too) */
  grips?: V3[];
  /** things that must be whole in frame or fully out (name, min corner, max corner) */
  wholes?: [string, V3, V3][];
  /** the room's lamp at this point */
  lampAt?: V3;
  fg?: { kind: string; p: V3; yaw?: number; pitch?: number; roll?: number; w?: number; s?: number }[];
  likeOk?: string[];
  crop?: string[];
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
export const CARD_W: Record<CardKind, number> = { receipt: 0.216, receiptC: 0.216, letter66: 0.216, lost: 0.216, letter: 0.216, news: 0.42, confess: 0.42, journal: 0.5, notice: 0.43, bill: 0.22, refbook: 0.56 };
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


// ---- places ----
const HOLD = 1.12;
/** a point on the coast's sand (ground height filled in) */
const CG = (x: number, z: number): V3 => gnd("coast", Co(x, 0, z));
/** the standard framing for a standing figure (or a pair's middle) at p: camera d m in front (-z), `side` m to screen left,
 *  `up` m up, aimed `ly` m above the feet; a push of `push` m in */
const std = (s: { a: number; b: number }, f: number, p: V3, side = 0, d = 4, push = 0.35, ly = 1.26, up = 1.5): Cam => {
  const a: Shot = { pos: add(p, side, up, -d), look: add(p, side * 0.25, ly, 0) };
  const b: Shot = { pos: add(a.pos, 0, 0, push), look: a.look };
  return move(a, b, f, s.a, s.b); };
const yawTo = (p: V3, c: Cam) => Math.atan2(c.pos[0] - p[0], c.pos[2] - p[2]);
void yawTo; void between; void swap; void orbit; void fgAt; void midOf; void ph;

// ---- the 1842 room: the tub (long side along x) stands on two new floor beams under its feet ----
const TBX = -0.6, TBZ = 2.45, BEAMH = 0.2;
const TB = (y = BEAMH): V3 => Rm(TBX, y, TBZ);
/** the tub and (in the story's house) the two beams under its feet */
const tubFg = (beams = true) => [{ kind: "bathtub", p: TB(beams ? BEAMH : 0) }, ...(beams ? [-1, 1].map((s) => ({ kind: "beam", p: Rm(TBX + s * (TUB.L / 2 - 0.3), 0, TBZ), yaw: PI / 2, w: 1.7 })) : [])];
const TUBC = (y = BEAMH): V3 => add(TB(y), 0, 0.5, 0);
const RIM = (y = BEAMH) => y + TUB.H;
/** the framing check's point on the tub: just over the middle of its rim, so its own walls never hide it */
const TUBS = (y = BEAMH): V3 => add(TB(y), 0, TUB.H + 0.1, 0);
const TUBWHOLE = (y = BEAMH): [string, V3, V3] => ["the tub", Rm(TBX - TUB.L / 2 - 0.03, y, TBZ - TUB.W / 2 - 0.03), Rm(TBX + TUB.L / 2 + 0.1, y + TUB.H + 0.2, TBZ + TUB.W / 2 + 0.03)];
/** the typing table in the newsroom and the writer's seat at it */
const TX = 0.15, TYP = Rm(TX, 0, 2.36), SEATP = Rm(TX, 0.47, 1.75);
/** on the coast: where the tub floats on the sound */
const FLOAT = (f: number): V3 => Co(1.5 - 0.004 * f, -0.32 + 0.03 * Math.sin(f * 0.07), 9.5);

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // This bathtub weighed 1,750 pounds... and it never existed.: three pictures. (1) low and close on the polished mahogany tub alone
  // in the lamplit 1842 room; (2) at "1,750": higher, the cabinetmaker behind it with both hands on its rim for size (pill 1,750 POUNDS);
  // (3) at "and it never existed": the same floor with no tub on it, the cabinetmaker alone where it stood, puzzled
  hook: (s, f) => { const [c1, c2] = innerCuts("hook");
    if (f < c1) { const cam = { ...move({ pos: Rm(TBX - 0.45, 1.05, -1.7), look: add(TUBC(), -0.1, 0, 0) }, { pos: Rm(TBX - 0.42, 1.05, -1.4), look: add(TUBC(), -0.1, 0, 0) }, f, s.a, c1), fov: 54 };
      return { light: "tub42", lampAt: Rm(0.6, 2.6, 1.0), dof: 0.02, focus: TUBC(), cam, fg: [...tubFg(), { kind: "oillamp", p: Rm(1.1, 0, 2.2) }],
        subjects: [["the tub", TUBS(), 0.6]] }; }
    const C = Rm(TBX, 0, 3.42);
    if (f < c2) { const cam = { ...move({ pos: Rm(-0.1, 2.3, -1.6), look: Rm(TBX, 0.95, 2.7) }, { pos: Rm(-0.1, 2.25, -1.3), look: Rm(TBX, 0.95, 2.7) }, f, c1, c2), fov: 48 };
      return { light: "tub42", lampAt: Rm(0.6, 2.6, 1.0), dof: 0.02, focus: head(C), cam, fg: [...tubFg(), { kind: "oillamp", p: Rm(1.1, 0, 2.2) }],
        people: [P("cabinet", C, "smile", 0, { heading: PI, hw: [Rm(TBX + 0.3, RIM() + 0.02, TBZ + TUB.W / 2 + 0.02), Rm(TBX - 0.3, RIM() + 0.02, TBZ + TUB.W / 2 + 0.02)] })],
        wholes: [TUBWHOLE()], subjects: [["the tub", TUBS(), 0.6], ["the cabinetmaker", head(C), 0.25]] }; }
    const E = Rm(TBX - 0.8, 0, TBZ + 0.1);
    const cam = { ...move({ pos: Rm(0.9, 1.55, -0.6), look: Rm(TBX - 0.8, 0.95, TBZ + 0.1) }, { pos: Rm(0.8, 1.55, -0.35), look: Rm(TBX - 0.8, 0.95, TBZ + 0.1) }, f, c2, s.b), fov: 48 };
    return { light: "tub42", lampAt: Rm(0.6, 2.6, 1.0), dof: 0.02, focus: head(E), cam, fg: [{ kind: "oillamp", p: Rm(1.1, 0, 2.2) }],
      people: [P("cabinet", E, "nervous", 0.3, { heading: PI - 0.5 })], subjects: [["the cabinetmaker", head(E), 0.25]] }; },
  // The story said it was carved from mahogany, nearly seven feet long, and lined with sheet lead.: close along the tub's front,
  // the cabinetmaker at its end in profile holding a measuring tape laid along the rim (pill MAHOGANY / LINED WITH LEAD); at "and lined",
  // from high above, looking down into the tub: the dull grey lead lining inside the polished wood
  mahog: (s, f) => { const [c1] = innerCuts("mahog"), late = f >= c1, C = Rm(TBX - TUB.L / 2 - 0.45, 0, TBZ - 0.45), tp = Rm(TBX, RIM() + 0.005, TBZ - TUB.W / 2 + 0.05);
    if (late) { const cam = { ...move({ pos: Rm(TBX + 0.4, 3.05, 0.7), look: TB() }, { pos: Rm(TBX + 0.35, 2.95, 0.85), look: TB() }, f, c1, s.b), fov: 50 };
      return { light: "tub42", lampAt: Rm(TBX, 2.8, 1.6), closeup: true, dof: 0.02, focus: TB(), cam, fg: tubFg(), subjects: [["the lining", add(TB(), 0, 0.25, 0), 0.3]] }; }
    const cam = { ...move({ pos: Rm(TBX - 1.05, 1.5, -2.9), look: Rm(TBX - 1.05, 1.0, TBZ - 0.2) }, { pos: Rm(TBX - 1.03, 1.5, -2.65), look: Rm(TBX - 1.05, 1.0, TBZ - 0.2) }, f, s.a, c1), fov: 50 };
    const end = Rm(TBX - TUB.L / 2 + 0.02, RIM() + 0.02, tp[2] - SET.room[2]);
    return { light: "tub42", lampAt: Rm(-0.4, 2.6, 0.6), dof: 0.02, focus: head(C), cam, fg: [...tubFg(), { kind: "tape", p: tp, w: TUB.L }],
      people: [P("cabinet", C, "smile", 0, { side: { phase: 0, mirror: false, stand: true, carry: end, carry2: add(end, 0.02, -0.02, 0.03) } })],
      subjects: [["the cabinetmaker", head(C), 0.25], ["the tub", TUBS(), 0.6]] }; },
  // The floor beneath it had to be reinforced.: down at floor level beside the tub: its feet stand on two thick new oak beams laid
  // across the floorboards; a worker kneels at the near beam's end with a hammer in his hand on it
  floor: (s, f) => { const K = Rm(TBX + TUB.L / 2 + 0.55, 0, TBZ - 1.05), hp = Rm(TBX + TUB.L / 2 - 0.3, 0.22, TBZ - 0.85);
    const cam = { ...move({ pos: Rm(2.4, 1.0, -1.9), look: Rm(TBX + 0.7, 0.45, TBZ - 0.5) }, { pos: Rm(2.3, 1.0, -1.65), look: Rm(TBX + 0.7, 0.45, TBZ - 0.5) }, f, s.a, s.b), fov: 52 };
    return { light: "tub42", lampAt: Rm(0.6, 2.6, 1.0), dof: 0.02, focus: hp, cam, fg: [...tubFg(), { kind: "hammer", p: add(hp, 0.05, 0.05, -0.05), roll: -0.6 }],
      people: [P("worker", K, "set", 0.4, { mode: "kneel", heading: PI - 0.6, hw: [hp, add(hp, 0.02, 0.01, 0.05)] })],
      subjects: [["the beam", Rm(TBX + TUB.L / 2 - 0.3, 0.18, TBZ - 0.75), 0.2], ["the worker", head(K, 1.1), 0.25]] }; },
  // Its hot water came through a pipe coiled inside the kitchen chimney.: the brick kitchen chimney: a fire low in its hearth, a copper
  // pipe coiled like a spring up inside it, and the pipe running out across to the tub's spout end
  chimney: (s, f) => {
    const cam = { ...move({ pos: Rm(0.55, 1.3, 0.55), look: Rm(1.6, 0.85, 3.4) }, { pos: Rm(0.7, 1.25, 0.85), look: Rm(1.6, 0.85, 3.4) }, f, s.a, s.b), fov: 52 };
    return { light: "tub42", lampAt: Rm(0.8, 2.6, 2.0), dof: 0.02, focus: Rm(2.0, 0.9, 3.3), cam, fg: tubFg(), crop: ["the tub"],
      subjects: [["the coil", Rm(2.0, 0.9, 3.35), 0.3]] }; },
  // Doctors warned it caused rheumatic fevers,: a doctor in a top hat stands at the tub's end in profile, finger out at it, frowning.
  // At "and Boston banned bathing": a town officer nails a notice on a house door, the tub on it crossed out (stamp BOSTON BAN / INVENTED)
  doctor: (s, f) => { const [c1] = innerCuts("doctor");
    if (f < c1) { const D = Rm(TBX - TUB.L / 2 - 0.4, 0, TBZ - 0.2);
      const cam = { ...move({ pos: Rm(-1.5, 1.45, -2.45), look: Rm(-1.5, 1.0, TBZ) }, { pos: Rm(-1.55, 1.45, -2.35), look: Rm(-1.55, 1.0, TBZ) }, f, s.a, c1), fov: 50 };
      return { light: "tub42", lampAt: Rm(-0.6, 2.6, 0.8), dof: 0.02, focus: head(D), cam, fg: tubFg(),
        people: [P("doctor", D, "firm", 0, { side: { phase: 0, mirror: false, stand: true, point: Rm(TBX - 0.6, RIM() + 0.15, TBZ - 0.2) } })],
        subjects: [["the doctor", head(D), 0.25], ["the tub", TUBS(), 0.6]] }; }
    const Cr = Rm(-2.55, 0, -1.02), np = Rm(-3.04, 1.45, -1.4);
    const cam = { ...move({ pos: Rm(0.2, 1.5, -3.9), look: Rm(-2.75, 1.2, -1.5) }, { pos: Rm(0.0, 1.5, -3.7), look: Rm(-2.75, 1.2, -1.5) }, f, c1, s.b), fov: 50 };
    return { light: "parlor", lampAt: Rm(-1.4, 2.8, -1.8), dof: 0.02, focus: np, cam, cards: [{ kind: "notice", p: np, spin: 0, s: 1 }],
      people: [P("crier", Cr, "firm", 0, { side: { phase: 0, mirror: true, stand: true, carry: add(np, 0.03, 0.15, 0.19), carry2: add(np, 0.03, -0.15, 0.19) } })],
      subjects: [["the officer", head(Cr), 0.25], ["the notice", np, 0.05]] }; },
  // You see, a newspaper writer, H. L. Mencken, made it all up in 1917.: the 1917 newsroom from the side: Mencken at a typing table,
  // both hands on the typewriter's keys, the page rolled in it (pill H. L. MENCKEN / NEW YORK EVENING MAIL); at "made it all up",
  // closer on his grin over the machine (pill DEC. 28, 1917)
  mencken: (s, f) => { const [c1] = innerCuts("mencken"), late = f >= c1, ty = 0.012 * Math.sin(f * 0.6);
    const cam = late ? move({ pos: Rm(2.55, 1.4, 0.85), look: Rm(TX, 1.2, 1.95), fov: 50 }, { pos: Rm(2.4, 1.4, 0.95), look: Rm(TX, 1.2, 1.95), fov: 50 }, f, c1, s.b)
      : move({ pos: Rm(3.0, 1.25, 0.2), look: Rm(TX, 0.95, 1.95), fov: 60 }, { pos: Rm(2.9, 1.25, 0.32), look: Rm(TX, 0.95, 1.95), fov: 58 }, f, s.a, c1);
    return { light: "news17", lampAt: Rm(0.6, 3.0, 1.2), closeup: late, crop: late ? ["the letter"] : [], dof: 0.03, focus: head(SEATP, 0.85), cam, cards: [{ kind: "letter", p: Rm(TX, 1.13, 2.46), spin: 0, s: 1 }],
      people: [P(late ? "mencken" : "mencken", SEATP, late ? "sly" : "smile", 0, { side: { phase: 0, mirror: false, sit: true, carry: Rm(TX, 0.9 + ty, 2.17), carry2: Rm(TX, 0.9 - ty, 2.21) } })],
      fg: [{ kind: "rug", p: Rm(TX + 0.1, 0, 1.4), w: 2.6 }, { kind: "chair", p: Rm(TX, 0, 1.62), yaw: PI }, { kind: "typer", p: TYP }],
      subjects: [["Mencken", head(SEATP, 0.85), 0.2]] }; },
  // He wrote that America's first bathtub was filled in Cincinnati, 75 years before.: Mencken stands in the newsroom holding up the paper
  // with his tub drawn big on it (pill CINCINNATI, 1842 / INVENTED)
  cinci: (s, f) => { const Mn = Rm(-1.3, 0, 2.7), cam = std(s, f, Mn, 0, 3.3, 0.12, 1.05, 1.35), h = held(cam, Mn, "news", 0.86);
    return { light: "news17", lampAt: Rm(-0.6, 3.0, 1.2), dof: 0.03, focus: head(Mn), cam, cards: [h.card], grips: h.grips,
      people: [P("mencken", Mn, "smile", 0, { heading: PI, hw: h.hw })], fg: [{ kind: "rug", p: Rm(-1.3, 0, 1.9), w: 2.4 }],
      subjects: [["Mencken", head(Mn), 0.25], ["the paper", h.card.p, 0.1]] }; },
  // He invented a Virginia tax of $30 a year on every tub.: back in the story's room, a tax collector in spectacles stands behind the tub
  // holding up his bill (pill $30 A YEAR / INVENTED TAX)
  tax: (s, f) => { const Tc = Rm(TBX + 0.2, 0, TBZ + TUB.W / 2 + 0.45);
    const cam = { ...move({ pos: Rm(0.35, 1.5, -0.3), look: Rm(TBX + 0.1, 1.05, TBZ + 0.3) }, { pos: Rm(0.3, 1.5, -0.05), look: Rm(TBX + 0.1, 1.05, TBZ + 0.3) }, f, s.a, s.b), fov: 50 };
    const h = held(cam, Tc, "bill", 1.02, 1.3);
    return { light: "tub42", lampAt: Rm(0.4, 2.6, 1.2), dof: 0.02, focus: head(Tc), cam, fg: tubFg(), cards: [h.card], grips: h.grips,
      people: [P("taxman", Tc, "firm", 0, { heading: PI, hw: h.hw })], crop: ["the tub"],
      subjects: [["the tax collector", head(Tc), 0.25], ["the bill", h.card.p, 0.05]] }; },
  // And a hero: President Millard Fillmore, who supposedly put the first bathtub in the White House.: the White House room (pale blue
  // paper, red drapes, a portrait): Fillmore stands behind the tub, smiling, a hand on its rim (pill MILLARD FILLMORE / 13TH PRESIDENT);
  // at "who supposedly": from the window side, the tub big in front of him
  fillmore: (s, f) => { const [c1] = innerCuts("fillmore"), late = f >= c1, Fm = Rm(TBX - 0.3, 0, TBZ + TUB.W / 2 + 0.42);
    const cam = late ? { ...move({ pos: Rm(2.2, 1.35, 0.2), look: Rm(TBX, 1.0, TBZ + 0.2) }, { pos: Rm(2.0, 1.35, 0.4), look: Rm(TBX, 1.0, TBZ + 0.2) }, f, c1, s.b), fov: 50 }
      : { ...move({ pos: Rm(-1.4, 1.5, -1.3), look: Rm(TBX - 0.2, 1.05, TBZ + 0.3) }, { pos: Rm(-1.35, 1.5, -1.05), look: Rm(TBX - 0.2, 1.05, TBZ + 0.3) }, f, s.a, c1), fov: 50 };
    return { light: "wh50", lampAt: Rm(-0.4, 2.8, 1.0), dof: 0.02, focus: head(Fm), cam, fg: tubFg(false),
      people: [P("fillmore", Fm, "smile", 0, { heading: PI, hw: [Rm(TBX - 0.05, RIM(0) + 0.02, TBZ + TUB.W / 2 + 0.02)] })], crop: ["the tub"],
      subjects: [["Fillmore", head(Fm), 0.25], ["the tub", TUBS(0), 0.6]] }; },
  // Mencken said he just wanted some harmless fun in war days.: the newsroom's back wall with its wartime flag poster: Mencken stands
  // beside it laughing
  fun: (s, f) => { const Mn = Rm(1.15, 0, 3.25), cam = std(s, f, add(Mn, 0.35, 0, 0), 0, 4.2, 0.3, 1.35, 1.4);
    return { light: "news17", lampAt: Rm(1.0, 3.0, 1.6), dof: 0.03, focus: head(Mn), cam, people: [P("mencken", Mn, "laugh", -0.2, { heading: PI })],
      fg: [{ kind: "papers", p: Rm(0.75, 0, 3.4), w: 10 }],
      wholes: [["the poster", Rm(1.55, 1.67, 3.9), Rm(2.25, 2.63, 3.97)]],
      subjects: [["Mencken", head(Mn), 0.25]] }; },
  // But newspapers reprinted it as fact.: a reader in a 1920s parlor holds up the paper with the tub drawn on it, nodding along. At
  // "Mencken found it in medical journals": Mencken behind a desk of journals holds one open at the tub engraving, eyes wide. At
  // "in Congress": a congressman beside a lectern in a hall with a flag, a thick reference book open in his hands
  reprint: (s, f) => { const [c1, c2] = innerCuts("reprint");
    if (f < c1) { const Rd = Rm(0.9, 0, 2.6), cam = std(s, f, Rd, 0, 3.3, 0.3, 1.05, 1.35), h = held(cam, Rd, "news", 0.86);
      return { light: "parlor", lampAt: Rm(0.6, 3.0, 1.2), dof: 0.03, focus: head(Rd), cam, cards: [h.card], grips: h.grips,
        people: [P("reader", Rd, "smile", 0, { heading: PI, hw: h.hw })], fg: [{ kind: "rug", p: Rm(0.9, 0, 1.8), w: 2.4 }],
        subjects: [["the reader", head(Rd), 0.25], ["the paper", h.card.p, 0.1]] }; }
    if (f < c2) { const Mn = Rm(-1.6, 0, 3.05), cam = { ...move({ pos: Rm(-0.9, 1.7, -0.3), look: Rm(-1.6, 1.0, 2.9) }, { pos: Rm(-0.95, 1.7, -0.1), look: Rm(-1.6, 1.0, 2.9) }, f, c1, c2), fov: 50 }, h = held(cam, Mn, "journal", 1.0);
      return { light: "news17", lampAt: Rm(-0.8, 3.0, 1.6), dof: 0.03, focus: head(Mn), cam, cards: [h.card], grips: h.grips,
        people: [P("mencken", Mn, "shock", 0, { heading: PI, hw: h.hw })], fg: [{ kind: "odesk", p: Rm(-1.6, 0, 2.2), w: 1.6 }, { kind: "books", p: Rm(-2.15, 0.775, 2.2), w: 5 }],
        subjects: [["Mencken", head(Mn), 0.25], ["the journal", h.card.p, 0.1]] }; }
    const Sn = Rm(-0.6, 0, 2.6), cam = { ...move({ pos: Rm(0.0, 1.45, -1.0), look: Rm(-0.55, 1.2, 2.8) }, { pos: Rm(-0.05, 1.45, -0.75), look: Rm(-0.55, 1.2, 2.8) }, f, c2, s.b), fov: 50 }, h = held(cam, Sn, "refbook", 0.98);
    return { light: "hall52", lampAt: Rm(-0.3, 3.0, 1.2), dof: 0.03, focus: head(Sn), cam, cards: [h.card], grips: h.grips,
      people: [P("senator", Sn, "talk", 0, { heading: PI, hw: h.hw })], fg: [{ kind: "podium", p: Rm(0.35, 0, 2.5) }, { kind: "flag", p: Rm(-1.5, 0, 3.4), w: 1 }],
      subjects: [["the congressman", head(Sn), 0.25], ["the book", h.card.p, 0.1]] }; },
  // In 1926, he confessed.: the newsroom from the other side: Mencken, now greying, types at the machine with a sly grin
  // (pill 1926 / CONFESSION)
  confess: (s, f) => { const ty = 0.012 * Math.sin(f * 0.6);
    const cam = move({ pos: Rm(-2.6, 1.3, 0.4), look: Rm(TX, 1.0, 2.0), fov: 56 }, { pos: Rm(-2.45, 1.3, 0.55), look: Rm(TX, 1.0, 2.0), fov: 56 }, f, s.a, s.b);
    return { light: "news17", lampAt: Rm(-0.6, 3.0, 1.2), dof: 0.03, focus: head(SEATP, 0.85), cam, cards: [{ kind: "letter", p: Rm(TX, 1.13, 2.46), spin: 0, s: 1 }],
      people: [P("mencken26", SEATP, "sly", 0, { side: { phase: 0, mirror: true, sit: true, carry: Rm(TX, 0.9 + ty, 2.17), carry2: Rm(TX, 0.9 - ty, 2.21) } })],
      fg: [{ kind: "rug", p: Rm(TX + 0.1, 0, 1.4), w: 2.6 }, { kind: "chair", p: Rm(TX, 0, 1.62), yaw: PI }, { kind: "typer", p: TYP }],
      subjects: [["Mencken", head(SEATP, 0.85), 0.2]] }; },
  // He wrote that one paper printed his confession,: Mencken holds up the paper's page with his confession on it, pleased (pill BOSTON
  // HERALD); at "then three weeks later": the same paper again, now with the tub drawn on its page, and his jaw drops
  herald: (s, f) => { const [c1] = innerCuts("herald"), late = f >= c1, Mn = Rm(0.9, 0, 2.75);
    const cam = late ? { ...move({ pos: Rm(-0.3, 1.45, -0.2), look: Rm(0.9, 1.0, 2.75) }, { pos: Rm(-0.2, 1.45, 0.0), look: Rm(0.9, 1.0, 2.75) }, f, c1, s.b), fov: 50 } : std(s, f, Mn, 0, 3.4, 0.3, 1.05, 1.35);
    const h = held(cam, Mn, late ? "news" : "confess", 0.86);
    return { light: "news17", lampAt: Rm(0.6, 3.0, 1.4), dof: 0.03, focus: head(Mn), cam, cards: [h.card], grips: h.grips,
      people: [P("mencken26", Mn, late ? "shock" : "smile", 0, { heading: PI, hw: h.hw })], fg: [{ kind: "rug", p: Rm(0.9, 0, 1.9), w: 2.4 }],
      subjects: [["Mencken", head(Mn), 0.25], ["the paper", h.card.p, 0.1]] }; },
  // And in 1952, President Truman told the Fillmore bathtub story in a speech,: a convention hall's stage (red curtain, a flag): Truman
  // at the lectern, hands on it, the framed drawing of the tub on an easel beside him (pill HARRY S. TRUMAN / SEPT. 16, 1952); at "and
  // gave the credit": from the side, closer, Truman pointing up at the drawing, smiling
  truman: (s, f) => { const [c1] = innerCuts("truman"), late = f >= c1, Tr = Rm(0.35, 0, 2.95), pd = Rm(0.35, 0, 2.5), bd = Rm(-0.3, 0, 3.25);
    if (late) { const Tp = Rm(-0.05, 0, 2.75), cam = { ...move({ pos: Rm(1.9, 1.5, 0.3), look: Rm(-0.2, 1.4, 3.0) }, { pos: Rm(1.82, 1.5, 0.4), look: Rm(-0.2, 1.4, 3.0) }, f, c1, s.b), fov: 50 };
      return { light: "hall52", lampAt: Rm(0.2, 3.0, 1.4), dof: 0.03, focus: head(Tp), cam, fg: [{ kind: "tubboard", p: bd }, { kind: "flag", p: Rm(1.5, 0, 3.45), w: -1 }],
        people: [P("truman", Tp, "smile", 0, { side: { phase: 0, mirror: false, stand: true, point: Rm(-0.2, 1.5, 3.1) } })],
        wholes: [["the drawing", Rm(-1.15, 1.0, 3.2), Rm(0.55, 2.1, 3.3)]], subjects: [["Truman", head(Tp), 0.25]] }; }
    const cam = { ...move({ pos: Rm(-0.35, 1.55, -1.7), look: Rm(-0.35, 1.3, 2.9) }, { pos: Rm(-0.35, 1.55, -1.4), look: Rm(-0.35, 1.3, 2.9) }, f, s.a, c1), fov: 50 };
    return { light: "hall52", lampAt: Rm(0.2, 3.0, 1.4), dof: 0.03, focus: head(Tr), cam, fg: [{ kind: "podium", p: pd }, { kind: "tubboard", p: bd }, { kind: "flag", p: Rm(1.5, 0, 3.45), w: -1 }],
      people: [P("truman", Tr, "talk", 0, { heading: PI, hw: [Rm(0.1, 1.13, 2.62), Rm(0.5, 1.13, 2.62)] })],
      wholes: [["the drawing", Rm(-1.15, 1.0, 3.2), Rm(0.55, 2.1, 3.3)]], subjects: [["Truman", head(Tr), 0.25]] }; },
  // The mahogany tub was never built. But it's been floating around for over a century.: by day on open water, the empty mahogany tub
  // drifts by, rocking a little; at "But it's been floating": from higher and further off, the tub small on the wide water, drifting on
  float: (s, f) => { const [c1] = innerCuts("float"), late = f >= c1, p = FLOAT(f), c = add(p, 0, 0.55, 0);
    const cam = late ? { ...move({ pos: add(c, 4.5, 2.6, -6.5), look: c }, { pos: add(c, 4.0, 2.4, -6.0), look: c }, f, c1, s.b), fov: 44 }
      : { ...move({ pos: add(c, -1.8, 0.7, -3.6), look: add(c, 0, -0.1, 0) }, { pos: add(c, -1.6, 0.7, -3.3), look: add(c, 0, -0.1, 0) }, f, s.a, c1), fov: 48 };
    return { light: "coastD", flatSun: true, dof: 0.02, focus: c, cam, fg: [{ kind: "bathtub", p, roll: 0.04 * Math.sin(f * 0.05), pitch: 0.03 * Math.sin(f * 0.04 + 1) }, { kind: "ring", p: [p[0], 0, p[2]], w: 1.9 }],
      subjects: [["the tub", add(p, 0, 0.85, 0), 0.6]] }; },
  // What "fact" did you believe for years...: today, a beachgoer on the wet sand smiles at us; out on the water behind him the tub
  // drifts by (the end card: the mascot walks in at the left and smacks Subscribe)
  end: (s, f) => { const O = CG(0, -2.6), cx = O[0] + 0.62, p = Co(1.3 - 0.002 * (f - s.a), -0.32 + 0.03 * Math.sin(f * 0.07), 9);
    const cam = move({ pos: [cx, O[1] + 2.4, O[2] - 6.1], look: [cx, O[1] + 1.2, O[2] + 4] }, { pos: [cx, O[1] + 2.4, O[2] - 5.4], look: [cx, O[1] + 1.2, O[2] + 4] }, f, s.a, s.b);
    return { light: "today", flatSun: true, calm: true, dof: 0.03, focus: head(O), cam,
      people: [P("today", O, "smile", 0, { heading: PI })],
      fg: [{ kind: "bathtub", p, roll: 0.04 * Math.sin(f * 0.05) }, { kind: "oats", p: add(O, 2.15, 0, -0.5), w: 0.7 }, { kind: "oats", p: add(O, -1.25, 0, -1.6), w: 0.5 }],
      subjects: [["the beachgoer", head(O), 0.25]] }; },
};

/** framing trims from the local framing check: dx slides the camera sideways (metres, + = to its right), dy moves only its
 *  aim up or down, z widens the lens */
const TRIM: Record<string, { dx?: number; dy?: number; z?: number; like?: string[] }> = {
  mencken: { dx: 0.3, dy: 0.15 }, cinci: { z: 1.2 }, tax: { dy: 0.12 }, reprint: { z: 1.1 }, confess: { dy: 0.3 }, herald: { z: 1.12 },
};
const trim = (st: St3, g: string): St3 => { const t = TRIM[g]; if (!t) return st; const c = st.cam, r = camRight(c), dx = t.dx ?? 0;
  const pos = add(c.pos, r[0] * dx, 0, r[2] * dx), look = add(c.look, r[0] * dx, t.dy ?? 0, r[2] * dx);
  return { ...st, cam: { ...c, pos, look, fov: c.fov * (t.z ?? 1) }, likeOk: [...(st.likeOk ?? []), ...(t.like ?? [])] }; };
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = trim(SPECS[s.g](s, f), s.g), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, sw = SHAKE.sway * 0.0032 * Math.min(d, 60) * (st.closeup ? 0.3 : 1);
  return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
/** a sideways blur on the cuts that whip, and on the cuts inside a shot */
const WHIP = new Set(["mahog", "doctor", "mencken", "tax", "fillmore", "reprint", "truman", "float", "end"]);
/** cuts inside a shot (a new angle on the same moment), each on a caption group's start */
const INNER: Record<string, () => number[]> = { hook: () => [G("weighed"), G("and it")], mahog: () => [G("and lined")], doctor: () => [G("and boston")], mencken: () => [G("made it")],
  fillmore: () => [G("who supposedly")], reprint: () => [G("mencken found"), G("in congress")], herald: () => [G("then three")], truman: () => [G("and gave")], float: () => [G("but it's")] };
export const innerCuts = (g: string): number[] => { const k = INNER[g]; if (!k) return []; return k().map((f) => (f > 0 ? f : 99999)); };
export const whipAt = (s: ShotDef, f: number) => { const inner = innerCuts(s.g);
  return Math.max(WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0, ...inner.map((w) => Math.max(0, 1 - Math.abs(f - (w + 1)) / 3)), 0); };


// ---------------- labels: every text is listed as verified in factcheck.md ("On-screen text") ----------------
export type Item = { strike?: boolean; noPop?: boolean; tail?: boolean; tailPx?: number; x?: number; key: string; kind: "stamp" | "pill" | "call"; text: string; sub?: string; f0: number; f1: number; y: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const S = (g: string) => SHOTS.find((x) => x.g === g)!.a;
/** the sub line's size */
export const SUB = 58;
export const ITEMS = (): Item[] => ([
  { key: "lbs", kind: "pill", text: "1,750 POUNDS", f0: G("weighed"), f1: G("and it"), y: 21, size: 90 },
  { key: "mahog", kind: "pill", text: "MAHOGANY", sub: "lined with lead", f0: G("mahogany"), f1: B("mahog"), y: 21, size: 90 },
  { key: "boston", kind: "pill", text: "BOSTON BAN", sub: "invented", f0: G("and boston"), f1: B("doctor"), y: 21, size: 90 },
  { key: "mencken", kind: "pill", text: "H. L. MENCKEN", sub: "New York Evening Mail", f0: S("mencken"), f1: G("up in"), y: 21, size: 86 },
  { key: "dec", kind: "pill", text: "DEC. 28, 1917", f0: G("up in"), f1: B("mencken"), y: 21, size: 90 },
  { key: "cinci", kind: "pill", text: "CINCINNATI, 1842", sub: "invented", f0: G("in cincinnati"), f1: B("cinci"), y: 21, size: 80 },
  { key: "tax", kind: "pill", text: "$30 A YEAR", sub: "invented tax", f0: G("of $30"), f1: B("tax"), y: 21, size: 90 },
  { key: "fill", kind: "pill", text: "MILLARD FILLMORE", sub: "13th President", f0: G("president millard"), f1: B("fillmore"), y: 21, size: 76 },
  { key: "conf", kind: "pill", text: "1926", sub: "confession", f0: S("confess"), f1: B("confess"), y: 21, size: 90 },
  { key: "herald", kind: "pill", text: "BOSTON HERALD", f0: S("herald"), f1: B("herald"), y: 21, size: 86 },
  { key: "truman", kind: "pill", text: "HARRY S. TRUMAN", sub: "Sept. 16, 1952", f0: G("president truman"), f1: B("truman"), y: 21, size: 80 },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, f0: Math.max(i.f0, shotAt(i.f1 - 1).a) })).map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }))
  .map((i) => { const n = Math.max(i.text.length, (i.sub ?? "").length * 0.85), fit = i.kind === "stamp" ? Math.min(i.size ?? 160, 700 / (n * 0.75)) : i.kind === "pill" ? Math.min(i.size ?? 66, 840 / (i.text.length * 0.68)) : Math.min(i.size ?? 130, 960 / (n * 0.7));
    const halfPx = i.kind === "stamp" ? (fit + 80) / 2 + 24 : i.kind === "pill" ? (fit * 1.05 + (i.sub ? SUB * 1.1 : 0) + 60) / 2 : fit / 2;
    return { ...i, y: Math.max(i.y, 19.6 + (halfPx / 1920) * 100) }; });
/** caption groups whose words a label already says are left out of the captions */
const grp = (a: number) => { const i = GROUP_STARTS.indexOf(snap(a)); return GROUP_STARTS[i]; };
const grpEnd = (a: number) => { const i = GROUP_STARTS.indexOf(snap(a)); return GROUP_STARTS[i + 1] ?? TOTAL; };
/** one frame early at both ends (a word starting in a frame's first half must not slip past the mute) */
const muteGroups = (g0: string, g1: string): [number, number] => [grp(G(g0)) - 1, grpEnd(G(g1)) - 1];
export const CAPTION_MUTE: [number, number][] = [
  muteGroups("weighed", "weighed"),
  muteGroups("in cincinnati", "in cincinnati"),
  muteGroups("h", "mencken"),
  muteGroups("of $30", "of $30"),
  muteGroups("president millard", "president millard"),
  muteGroups("in 1926", "in 1926"),
  muteGroups("president truman", "president truman"),
].filter(([a, b]) => a >= 0 && b > a);
