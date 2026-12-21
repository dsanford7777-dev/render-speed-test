// The Wright Flyer in London: every shot's camera, cast and props, frame by frame. Cuts come from the narration (timeline.ts)
// and sit on caption group starts, so re-timing the voice re-times the shots. Sets are in place.ts; in each, cameras mostly sit
// on the -z side looking toward +z (world +x is screen LEFT).
import type { Expr } from "../bridge/toon";
import { V3, FPS, Rv, Lk, Hl, Vt, Rm, groundY, SetKey, DECK_Y, TRACK, PLINTH, DESK, KITTY } from "./place";
import { TOTAL, words, wordAt } from "./timeline";
import { groupWords } from "../shared/capgroup";
import { SHAKE } from "../shared/shake";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
/** river / lake: outdoors (1903, 1914); smith / london / wash / today: the hall's four dressings; vault: the war; office: a
 *  Washington office (flag); dayton: Orville's office (a propeller on the wall, no flag) */
export type Light = "river" | "lake" | "smith" | "london" | "wash" | "today" | "vault" | "office" | "dayton";

/** the captions' tidy grouping (shared/capgroup.ts) and the phrases it must never split */
export const CAP_TIDY = { size: 55, width: 690, keep: ["wright brothers'", "orville wright", "kitty hawk", "samuel langley", "glenn curtiss", "science museum", "new york", "national treasures", "united states", "wright estate"] };
export const GROUPS = groupWords(words(), [], FPS, CAP_TIDY);
export const GROUP_STARTS = GROUPS.map((g) => Math.ceil(g.s * FPS));
const snap = (f: number) => (f === 0 ? 0 : GROUP_STARTS.reduce((b, g) => (Math.abs(g - f) < Math.abs(b - f) ? g : b), GROUP_STARTS[0]));
/** the caption group that starts with these words (its first frame; -1 if none, never throws: Root imports every comp) */
const G = (head: string) => { const h = head.toLowerCase(); const g = GROUPS.find((x) => x.ws.map((w) => w.w.toLowerCase().replace(/[^\w'$-]/g, "")).join(" ").startsWith(h)); if (!g) return -1; return Math.ceil(g.s * FPS); };

/** a cut at a word (segment index, word), snapped onto the nearest caption-group start (no shot under 45 frames) */
const W = (seg: number, w: string) => snap(wordAt(seg, w));
const CUTS: [string, number][] = [
  ["hookA", 0],                   // The Wright brothers' first airplane spent 20 years in exile in London...
  ["hookC", W(0, "and")],         // and Orville Wright sent it there.
  ["potomac", W(1, "You")],       // You see, nine days before the Wrights flew at Kitty Hawk,
  ["crash", W(1, "a")],           // a rival machine crashed into the Potomac. It was the Aerodrome,
  ["langley", W(2, "built")],     // built by Samuel Langley, head of the Smithsonian.
  ["y1914", W(3, "In")],          // In 1914, the Smithsonian hired
  ["curtiss", W(3, "Glenn")],     // Glenn Curtiss, the Wrights' patent rival, to rebuild it.
  ["rebuild", W(4, "Curtiss")],   // Curtiss changed the wings and tail, added floats,
  ["hops", G("and made brief")],          // and made brief hops off a New York lake.
  ["label", W(5, "Then")],        // Then the museum labeled it the first man-carrying airplane capable of sustained free flight.
  ["furious", W(6, "Orville")],   // Orville was furious. So in 1928,
  ["ship", W(7, "he")],           // he shipped his Flyer to the Science Museum in London.
  ["vault", W(8, "In")],          // In the war, it hid underground with Britain's national treasures.
  ["y1942", W(9, "Only")],        // Only in 1942 did the Smithsonian publish Curtiss's changes
  ["claims", W(9, "changes")],    // ...changes and take back its claims.
  ["agree", W(10, "Orville")],    // Orville agreed to bring the Flyer home, but died
  ["died", W(10, "in")],          // in January 1948, before it came back.
  ["unveilA", W(11, "On")],       // On December 17, 1948,
  ["unveilB", W(11, "45")],       // 45 years to the day after it flew, it was unveiled in Washington.
  ["twist", W(12, "Here's")],     // Here's the twist. The United States
  ["dollar", W(13, "bought")],    // bought it from Orville's estate for $1.
  ["contract", W(14, "And")],     // And the contract has a catch:
  ["ifsays", G("ever says")],        // if the Smithsonian ever says an earlier machine could carry a man under its own power in controlled flight,
  ["goback", W(14, "Flyer")],     // the Flyer can go back to the Wright estate.
  ["stands", W(15, "That")],      // That deal still stands.
  ["end", G("get to decide")],       // Should a contract get to decide who flew first? (the end card)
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
/** papers: a letter, a newspaper, the 1948 contract, the 1942 report, a dollar bill */
export type CardKind = "letter" | "news" | "contract" | "report" | "dollar" | "board" | "boardX" | "clause";
export type Card = { kind: CardKind; p: V3; spin: number; s: number; flat?: boolean; wall?: boolean; ry?: number };
export type St3 = {
  light: Light;
  /** switch the sun's shadow map off for this picture (no shadow-box wedges, no hard shadow slashes) */
  flatSun?: boolean;
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number; sun?: V3;
  people?: Person3[]; subjects?: [string, V3, number][];
  cards?: Card[];
  /** hands on a held card: ink dots at these points (the holder's hands end there too) */
  grips?: V3[];
  /** things that must be whole in frame or fully out (name, min corner, max corner) */
  wholes?: [string, V3, V3][];
  /** the office without its flag (before 1912) */
  noFlag?: boolean;
  /** the Smithsonian castle window + plaque on the office back wall (the Langley picture) */
  castle?: boolean;
  /** the hall: no label board (1942 on), the opened crate beside the Flyer (London 1928) */
  /** the unveiling's dust sheet still hanging off the Flyer's near wing */
  sheet?: boolean;
  /** London: hide the outer flag and the Big Ben window at the hall's edges (the high view would cut them) */
  noEdge?: boolean;
  noLabel?: boolean; crate?: boolean; /** London 1928: the Flyer is still in its crate (not yet on the plinth) */ noFlyer?: boolean;
  /** Kitty Hawk, Dec 17 1903 (the river set, far off): the Flyer on its rail on the sand */
  kitty?: boolean;
  /** the Aerodrome on the river or the lake: its origin, yaw (0 = nose +z), pitch (+ = nose down), roll */
  aero?: { p: V3; yaw?: number; pitch?: number; roll?: number };
  /** foam rings on the water from p since frame t0; a crown of thrown water at p (radius r, height h) */
  splash?: { p: V3; t0: number; k?: number }; crown?: { p: V3; r: number; h: number };
  /** the Aerodrome's spray and wake at its floats (p: the plane's x and z, yaw as the plane, k: height scale) */
  spray?: { p: V3; yaw: number; k: number };
  fg?: { kind: string; p: V3; yaw?: number; w?: number; s?: number }[];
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
export const CARD_W: Record<CardKind, number> = { letter: 0.216, news: 0.38, contract: 0.216, report: 0.18, dollar: 0.156, board: 0.6, boardX: 0.6, clause: 0.216 };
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


// ---- the sets' places ----
/** a held paper's middle: chin height on a standing figure, so its top sits at the chin and its foot above the captions */
const HOLD = 1.1;
/** the standard framing for a standing figure (or a pair's middle) at p: camera d m in front (-z), `side` m to screen left,
 *  1.5 m up, aimed so the feet land near 87 % (look 1.26 m above the feet at their distance); a push of `push` m in */
const std = (s: { a: number; b: number }, f: number, p: V3, side = 0, d = 4.2, push = 0.3, ly = 1.1): Cam => {
  const a: Shot = { pos: add(p, side, 1.5, -d), look: add(p, side * 0.25, ly, 0) };
  const b: Shot = { pos: add(a.pos, 0, 0, push), look: a.look };
  return move(a, b, f, s.a, s.b); };
/** the hall: the plinth's front rail at z RAIL, where people stand; the Flyer's (or the Aerodrome's) middle */
const RAIL = PLINTH.z - PLINTH.d / 2 - 0.9;
const FLY: V3 = Hl(PLINTH.x, PLINTH.h + 1.6, PLINTH.z);
const AER: V3 = Hl(PLINTH.x, PLINTH.h + 1.7, PLINTH.z);
/** the office: someone behind the desk, someone in front of it */
const BEHIND = (x = 0): V3 => Rm(DESK.x + x, 0, DESK.z + 0.85);
/** the river: the Aerodrome on its catapult (nose toward -x), and where it went in */
const TRACKP: V3 = Rv(-1.5, TRACK.y, 0);
const SPLASH: V3 = Rv(-20.8, 0, 0.5);
const AY = -PI / 2;

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // The Wright brothers' first airplane...: the Science Museum in London, the 1903 Flyer on its plinth from its front quarter,
  // a museum man at the rail looking up at it; then (years in exile) a higher view down the hall with the Flyer whole
  hookA: (s, f) => { const cut = innerCuts("hookA")[0] ?? s.b, Pm = Hl(4.5, 0, RAIL - 0.6);
    if (f < cut) { const cam = move({ pos: Hl(5.4, 1.45, RAIL - 4.6), look: Hl(1.8, 1.0, PLINTH.z) }, { pos: Hl(5.2, 1.45, RAIL - 4.3), look: Hl(1.8, 1.0, PLINTH.z) }, f, s.a, cut);
      return { light: "london", dof: 0.02, focus: FLY, cam, people: [P("porter", Pm, "smile", 0.4, { heading: PI })],
        subjects: [["the Flyer", FLY, 1.8], ["the porter", head(Pm), 0.25]] }; }
    const cam = move({ pos: Hl(9, 5.5, RAIL - 12), look: Hl(0, -0.3, PLINTH.z) }, { pos: Hl(8.4, 5.3, RAIL - 11.4), look: Hl(0, -0.3, PLINTH.z) }, f, cut, s.b);
    const Pm2 = Hl(4.6, 0, RAIL - 1.5); // nearer the camera than the rail, so he fills the lower picture
    return { light: "london", noEdge: true, dof: 0.01, focus: FLY, cam, people: [P("porter", Pm2, "smile", 0.4, { heading: PI, s: 1.5 })], subjects: [["the Flyer", FLY, 1.8]] }; },
  // ...and Orville Wright sent it there.: Orville in his Dayton office (a propeller on the wall behind), holding the letter, firm
  hookC: (s, f) => { const c0 = full({ pos: Rm(-1.8, 1.5, -4.1), look: Rm(1.6, 1.42, -0.6) }), r = camRight(c0), O = Rm(1.95, 0, -0.95), CR: V3 = add(O, r[0] * 0.8, 0, r[2] * 0.8), LID = 0.62 * 1.75;
    const cam = move({ pos: Rm(-1.8, 1.25, -4.1), look: Rm(1.6, 1.2, -0.6) }, { pos: Rm(-1.6, 1.25, -3.8), look: Rm(1.6, 1.2, -0.6) }, f, s.a, s.b);
    return { light: "dayton", dof: 0.04, focus: head(O), cam, fg: [{ kind: "crate", p: CR, yaw: Math.atan2(c0.look[0] - c0.pos[0], c0.look[2] - c0.pos[2]), s: 1.75 }],
      // (Dec 21 quick fix: the crate is closer and taller so its lid is above the caption band, his hand flat on the lid within 0.5 m of his shoulder)
      people: [P("orville", O, "firm", 0, { heading: PI, hw: [add(CR, -r[0] * 0.5, LID + 0.01, -r[2] * 0.5)] })], subjects: [["Orville", head(O), 0.25], ["the crate", add(CR, 0, LID + 0.1, 0), 0.3]] }; },
  // You see, nine days before the Wrights flew at Kitty Hawk,: the Potomac in December, Langley's houseboat with the Aerodrome on
  // its catapult on the roof, seen from the river off its launching end
  potomac: (s, f) => { const cut = innerCuts("potomac")[0] ?? s.b;
    if (f < cut) { const cam = move({ pos: Rv(-36, 2.6, -27), look: Rv(-1.5, 5.6, 0) }, { pos: Rv(-34.5, 2.6, -26), look: Rv(-1.5, 5.6, 0) }, f, s.a, cut);
      return { light: "river", dof: 0, focus: TRACKP, cam, aero: { p: TRACKP, yaw: AY }, fg: [{ kind: "skiff", p: Rv(-24, 0, -15), yaw: 0.5, w: 3.8 }], subjects: [["the Aerodrome", add(TRACKP, 0, 1.6, 0), 1.5]] }; }
    // ...the Wrights flew at Kitty Hawk,: the Wrights' Flyer on its rail on the Kitty Hawk sand, the sea behind (Dec 17, nine days on)
    // (Dec 21 quick fix: the brothers are in the picture: Orville lies at the controls on the lower wing, Wilbur stands at the near wing tip with a hand on it; a low side camera so the Flyer and the two men fill the middle and the sand is a foreground of driftwood and a supply crate)
    const K = KITTY.x, kz = KITTY.z, ky = KITTY.sand + 0.24, Fk: V3 = Rv(K - 8, ky + 1.6, kz), Ow: V3 = Rv(K - 8.6, ky + 0.95, kz - 0.6), Wb: V3 = Rv(K - 8.4, KITTY.sand, kz - 6.9), wtip: V3 = Rv(K - 8.7, 1.4, kz - 6.3);
    const cam = move({ pos: Rv(K - 6, 1.5, kz - 16), look: Rv(K - 8.3, 2.9, kz - 0.5), fov: 54 }, { pos: Rv(K - 6, 1.5, kz - 15.2), look: Rv(K - 8.3, 2.9, kz - 0.5), fov: 54 }, f, cut, s.b);
    return { light: "river", kitty: true, sun: [0.35, 0.7, 0.55], dof: 0, focus: Fk, cam, subjects: [["the Flyer", Fk, 1.5]],
      fg: [fgAt(cam, "logs", 3.4, -0.5, 0.15, 1.7, KITTY.sand), fgAt(cam, "crate", 2.9, 0.75, 0.4, undefined, KITTY.sand)],
      people: [P("orvilleY", Ow, "firm", 0, { tilt: PI / 2, air: true, s: 1.15 }), P("wilbur", Wb, "firm", 0, { heading: PI, y0: KITTY.sand, hw: [wtip] })] }; },
  // a rival machine crashed into the Potomac.: it leaves the track and plunges nose first into the river, a crown of water;
  // then (It was the Aerodrome) the wreck lies broken in the water by the houseboat's end, foam spreading
  crash: (s, f) => { const t0 = s.a + 32, u = clamp01((f - s.a - 2) / 30), e = u * u, v = smooth((f - t0) / 30);
    const p0: V3 = [TRACKP[0] - 4 - 16 * u, TRACKP[1] - (TRACKP[1] - 1.0) * e, 0.3 * u], p1: V3 = [SPLASH[0] + 2.3, -0.9, 0.6];
    const p = L3(p0, p1, v), pitch = 1.0 * e + (0.55 - 1.0) * v, roll = 0.35 * v, yaw = AY + 0.25 * v;
    // (Dec 21 round 3 g02: the houseboat was cut by the left edge once the camera panned right: it now stays whole at the left all the way, the pan is small)
    // the rescue skiff, rowed: stern to the camera, a man seated on the aft thwart facing us, hands on the oar handles (round 3 g02)
    const SK: V3 = Rv(-43.0, 0, -30.1), SKY = 0.8, skl = (x: number, y: number, z: number): V3 => [SK[0] + x * Math.cos(SKY) + z * Math.sin(SKY), SK[1] + y, SK[2] - x * Math.sin(SKY) + z * Math.cos(SKY)], RW = skl(0, 0.46, 0.4);
    // (quick fix: a low camera on the water, so the rower's head sits near the horizon, well above the caption band, and the skiff fills the bottom of the picture)
    const cam = move({ pos: Rv(-46, 1.7, -33), look: Rv(-17.5, -3.0, -5.5), fov: 76 }, { pos: Rv(-45, 1.65, -32), look: Rv(-20.5, -3.4, -4.5), fov: 78 }, f, s.a, s.b);
    const k = clamp01((f - t0) / 18);
    return { light: "river", dof: 0, focus: p, cam, aero: { p, yaw, pitch, roll }, splash: { p: SPLASH, t0 }, fg: [{ kind: "skiffRow", p: SK, yaw: SKY, w: 2.6 }], people: [P("man", RW, "resolve", 0, { mode: "sit", s: 1.0, heading: SKY + PI, air: true, seated: true, hw: [skl(0.13, 0.86, 0.05), skl(-0.13, 0.86, 0.05)] })],
      crown: f >= t0 && f < t0 + 40 ? { p: SPLASH, r: 1.4 + 2.2 * k, h: Math.max(0.05, (0.4 + 2.6 * Math.sin(Math.min(1, k * 1.4) * PI * 0.8)) * (1 - clamp01((f - t0 - 22) / 18))) } : undefined,
      subjects: [["the Aerodrome", add(p, 0, 1.2, 0), 1.5]] }; },
  // built by Samuel Langley, head of the Smithsonian.: Langley (black frock coat) behind his desk with the telegram, weary
  langley: (s, f) => { const L0 = Rm(2.3, 0, 2.1); const cam = std(s, f, L0, -1.7, 5.4, 0.3, 1.62); const h = held(cam, L0, "letter", 1.3);
    // (Dec 21 round 2 g06: no desk here: the desk front filled the bottom 40 % and the seated man's leg showed under it) Langley stands by the wall, the telegram held up
    return { light: "office", noFlag: true, castle: true, dof: 0.04, focus: head(L0), cam, fg: [{ kind: "rug", p: add(L0, 0, 0, -0.9), yaw: 0, w: 2.6 }], people: [P("langley", L0, "firm", 0, { heading: PI, hw: h.hw })], cards: [h.card], grips: h.grips,
      subjects: [["Langley", head(L0), 0.25], ["the telegram", h.card.p, 0.05], ["the castle window", Rm(1.75, 2.1, 3.9), 0.3]] }; },
  // In 1914, the Smithsonian hired: in the Smithsonian office (flag), Walcott hands the contract across to Curtiss, both smiling
  y1914: (s, f) => { const Wa = Rm(0.75, 0, 0.55), Cu = Rm(-0.2, 0, 0.45);
    const cam = move({ pos: Rm(0.2, 1.55, -4.5), look: Rm(0.2, 1.5, 1.2) }, { pos: Rm(0.2, 1.55, -4.1), look: Rm(0.2, 1.5, 1.2) }, f, s.a, s.b); // (Dec 21 round 3 g03: aimed up + closer so the feet sit at 82-86 %, and a rug under them)
    const x = swap(cam, Wa, Cu, "contract", 1.28);
    return { light: "office", dof: 0.03, focus: x.card.p, cam, fg: [{ kind: "rug", p: Rm(0.2, 0, 0.0), yaw: 0, w: 3.6 }], people: [P("walcott", Wa, "smile", -0.3, { heading: PI, hw: [x.a] }), P("curtiss", Cu, "smile", 0.3, { heading: PI, hw: [x.b] })],
      cards: [x.card], grips: [x.a, x.b], subjects: [["Walcott", head(Wa), 0.25], ["Curtiss", head(Cu), 0.25]] }; },
  // Glenn Curtiss, the Wrights' patent rival, to rebuild it.: Curtiss alone by the window with the contract, a sly look
  curtiss: (s, f) => { const Cu = Rm(1.9, 0, -0.6);
    const cam = move({ pos: Rm(-0.3, 1.5, -3.6), look: Rm(2.0, 1.25, -0.6) }, { pos: Rm(-0.1, 1.5, -3.4), look: Rm(2.0, 1.25, -0.6) }, f, s.a, s.b);
    // (Dec 21 round 3 g03: no paper held at the chest any more: Curtiss stands beside an aeroplane propeller on a stand, one hand on its blade)
    const r = camRight(cam), PR: V3 = add(Cu, -r[0] * 0.45 - 0.35 * Math.sin(PI / 2 - 0.3), 0, -r[2] * 0.45 - 0.2), hand = add(PR, 0.1, 1.1, -0.1);
    return { light: "office", dof: 0.04, focus: head(Cu), cam, fg: [{ kind: "propeller", p: PR, yaw: Math.atan2(cam.look[0] - cam.pos[0], cam.look[2] - cam.pos[2]), s: 1.0 }],
      people: [P("curtiss", Cu, "sly", 0, { heading: PI - 0.5, hw: [hand] })],
      subjects: [["Curtiss", head(Cu), 0.25], ["the propeller", add(PR, 0, 1.15, 0), 0.5]] }; },
  // Curtiss changed the wings and tail, added floats,: at Keuka Lake Curtiss on a crate at the Aerodrome's tail, a mallet in his hand
  rebuild: (s, f) => { const A: V3 = Lk(0, -0.1, 14), Cu = Lk(0.0, 0.0, 3.55), bk = 0.16 * (0.5 - 0.5 * Math.cos(((f - s.a) / 18) * Math.PI * 2)), h0: V3 = Lk(0.0, 1.0, 3.98 - bk), h1: V3 = Lk(0.0, 1.04, 4.34 - bk);
    // (Dec 21 round 3 g03: the mallet was held at his eye like a telescope: now at chest height in both hands, the head swinging against the tail fin's front edge)
    const cam = move({ pos: Lk(-7.2, 3.6, -0.6), look: Lk(0.8, 1.5, 5.9) }, { pos: Lk(-6.9, 3.6, -0.3), look: Lk(0.8, 1.5, 5.9) }, f, s.a, s.b);
    return { light: "lake", dof: 0.01, focus: add(Cu, 0, 1.5, 0), cam, fg: [{ kind: "mallet", p: h0, yaw: -PI / 2, s: 1.8 }], aero: { p: A, yaw: 0 },
      people: [P("curtiss", Cu, "smile", 0, { onBoard: true, side: { phase: 0, mirror: true, stand: true, carry: h0, carry2: h1 } })],
      subjects: [["Curtiss", head(Cu), 0.25], ["the tail", add(A, 0, 2.3, -8), 1.3]] }; },
  // and made brief hops off a New York lake.: the Aerodrome skims just over the lake, spray and a wake joined to its floats,
  // Curtiss at the wheel in its pilot's car, green hills
  hops: (s, f) => { const u = u01(s, f), yaw = -PI / 2, py = 0.15 + 0.75 * smooth(Math.min(1, u * 1.3)), p: V3 = Lk(22 - 12 * u, py, 60);
    const cam = move({ pos: Lk(22.2, 2.8, 38), look: Lk(22.2, 4.4, 60), fov: 62 }, { pos: Lk(12.2, 2.8, 38), look: Lk(12.2, 4.4, 60), fov: 62 }, f, s.a, s.b);
    const loc = (lx: number, ly: number, lz: number): V3 => [p[0] + lx * Math.cos(yaw) + lz * Math.sin(yaw), p[1] + ly, p[2] - lx * Math.sin(yaw) + lz * Math.cos(yaw)];
    const Pi = loc(0, 2.2, 0.15);
    return { light: "lake", dof: 0, focus: p, cam, fg: [{ kind: "skiff", p: [cam.pos[0] - 0.3, 0, cam.pos[2] + 8.5], yaw: -PI / 2 + 0.35, w: 3.4 }], aero: { p, yaw, pitch: -0.04 },
      spray: { p, yaw, k: 1.5 - 0.3 * u },
      people: [P("curtiss", Pi, "smile", 0, { mode: "sit", seated: true, s: 2.5, heading: PI, hw: [loc(-0.2, 2.0, 1.08), loc(0.2, 2.0, 1.08)], air: true })],
      subjects: [["the Aerodrome", add(p, 0, 2.3, 0), 1.5], ["Curtiss", add(Pi, 0, 0.6, 0), 0.2]] }; },
  // Then the museum labeled it...: the Smithsonian hall, the Aerodrome on show; an attendant beside the new label board, his
  // hand on its corner, Walcott beside him; then (man-carrying...) a low view up past the board at the machine
  label: (s, f) => { const cut = innerCuts("label")[0] ?? s.b, K = Hl(-2.6, 0, RAIL - 1.3), Wa = Hl(-3.75, 0, RAIL - 1.3), BD = Hl(-3.5, 2.45, RAIL - 0.7);
    if (f < cut) { const cam = move({ pos: Hl(-3.4, 1.5, RAIL - 7.2), look: Hl(-3.4, 1.72, RAIL) }, { pos: Hl(-3.4, 1.5, RAIL - 6.8), look: Hl(-3.4, 1.72, RAIL) }, f, s.a, cut);
      return { light: "smith", dof: 0.02, focus: BD, cam, fg: [{ kind: "pointer", p: Hl(-2.9, 1.55, RAIL - 0.85), yaw: PI }], people: [P("keeper", K, "smile", 0.3, { heading: PI, hw: [Hl(-2.9, 1.55, RAIL - 0.85)] }), P("walcott", Wa, "smile", 0.2, { heading: PI })],
        subjects: [["the attendant", head(K), 0.25], ["the label", BD, 0.5]] }; }
    const cam = move({ pos: Hl(2.4, 1.0, RAIL - 3.6), look: Hl(0.4, 2.8, PLINTH.z - 1) }, { pos: Hl(2.3, 1.0, RAIL - 3.3), look: Hl(0.4, 2.8, PLINTH.z - 1) }, f, cut, s.b);
    return { light: "smith", dof: 0.01, focus: AER, cam, subjects: [["the Aerodrome", AER, 1.2]] }; },
  // Orville was furious. So in 1928,: Orville in Dayton with the newspaper, angry
  furious: (s, f) => { const O = Rm(1.35, 0, 1.15), pp = Rm(0.5, 0.83, 1.55);
    const cam = move({ pos: Rm(3.0, 2.3, -2.6), look: Rm(0.6, 1.3, 1.5) }, { pos: Rm(2.8, 2.3, -2.4), look: Rm(0.6, 1.3, 1.5) }, f, s.a, s.b);
    return { light: "dayton", dof: 0.04, focus: head(O), cam, cards: [{ kind: "news", p: pp, spin: 0.3, s: 1.9, flat: true }],
      people: [P("orvilleMad", O, "angry", 0, { side: { phase: 0, mirror: true, stand: true, point: add(pp, 0, 0.06, 0) } })], subjects: [["Orville", head(O), 0.25]] }; },
  // he shipped his Flyer to the Science Museum in London.: London under the SCIENCE MUSEUM sign: the Flyer's crate opened on the floor,
  // a bay of its wings standing out of the straw, a museum man with his hand on the crate (the plinth still empty)
  ship: (s, f) => { const Cx = -1.5, Cz = RAIL - 0.85, Pm = Hl(0.75, 0, Cz + 0.3), top = Hl(Cx + 1.75, 1.12, Cz + 0.4);
    const cam = move({ pos: Hl(-1.2, 1.7, Cz - 11.4), look: Hl(-1.2, 1.5, Cz + 1.0) }, { pos: Hl(-1.2, 1.7, Cz - 10.8), look: Hl(-1.2, 1.5, Cz + 1.0) }, f, s.a, s.b);
    return { light: "london", crate: true, noFlyer: true, dof: 0.01, focus: head(Pm), cam, people: [P("porter", Pm, "smile", -0.3, { heading: PI + 0.5, hw: [top] })],
      subjects: [["the crate", Hl(Cx, 0.9, Cz), 1.7], ["the porter", head(Pm), 0.25]] }; },
  // In the war, it hid underground with Britain's national treasures.: the stone tunnel, lamps on the wall, crates along it, the
  // Flyer's long crates on bearers; a Home Guard man beside them
  vault: (s, f) => { const Gd = Vt(-1.05, 0, 0.1), c0 = full({ pos: Vt(0.9, 1.6, -6.6), look: Vt(-0.6, 0.8, 3), fov: 54 }), r = camRight(c0);
    const cam = move({ pos: Vt(0.9, 1.6, -6.6), look: Vt(-0.6, 0.8, 3), fov: 54 }, { pos: Vt(0.8, 1.6, -5.9), look: Vt(-0.6, 0.8, 3), fov: 54 }, f, s.a, s.b), hand = add(Gd, -r[0] * 0.4, 0.78, -r[2] * 0.4);
    return { light: "vault", dof: 0.02, focus: head(Gd), cam, fg: [{ kind: "lantern", p: hand, yaw: 0 }], people: [P("guard", Gd, "firm", 0.3, { heading: PI, hw: [hand] })],
      subjects: [["the warden", head(Gd), 0.25], ["the crates", Vt(-1.2, 1.0, 3), 2.6]] }; },
  // Only in 1942 did the Smithsonian publish Curtiss's changes: Abbot in the Smithsonian office holds up the printed report
  // (Dec 21 round 3 g05: the bound bulletin, SMITHSONIAN 1942 on its cover, held up beside his face in one hand, whole above the caption band)
  y1942: (s, f) => { const A0 = Hl(-3.0, 0, RAIL - 1.3), LK = Hl(-2.6, 1.45, RAIL - 1.3); const cam = move({ pos: Hl(-5.0, 1.05, RAIL - 5.6), look: LK }, { pos: Hl(-4.7, 1.05, RAIL - 5.2), look: LK }, f, s.a, s.b);
    const r = camRight(cam), tx = cam.pos[0] - A0[0], tz = cam.pos[2] - A0[2], l = Math.hypot(tx, tz) || 1, cp = add(A0, (tx / l) * 0.22 - r[0] * 0.44, 1.62, (tz / l) * 0.22 - r[2] * 0.44), hand = add(cp, 0, -0.3, 0);
    return { light: "smith", noLabel: true, dof: 0.04, focus: head(A0), cam, people: [P("abbot", A0, "smile", 0, { heading: PI, hw: [hand] })], cards: [{ kind: "report", p: cp, spin: 0, s: 2.4 }], grips: [hand],
      subjects: [["Abbot", head(A0), 0.25], ["the report", cp, 0.05]] }; },
  // ...and take back its claims.: in the hall the attendant has taken the label board down and holds it, the Aerodrome behind
  claims: (s, f) => { const K = Hl(1.6, 0, RAIL - 0.8);
    const cam = move({ pos: Hl(1.6, 1.5, RAIL - 4.8), look: Hl(1.4, 0.7, RAIL + 2) }, { pos: Hl(1.6, 1.5, RAIL - 4.5), look: Hl(1.4, 0.7, RAIL + 2) }, f, s.a, s.b);
    const h = held(cam, K, "boardX", 1.03, 1.35);
    return { light: "smith", noLabel: true, dof: 0.02, focus: head(K), cam, fg: [{ kind: "standEmpty", p: add(K, 0, 0, 0.35), yaw: 0 }], people: [P("keeper", K, "firm", 0, { heading: PI, hw: h.hw, s: 1.12 })], cards: [h.card], grips: h.grips,
      subjects: [["the attendant", head(K, 1.65), 0.25], ["the board", h.card.p, 0.15]] }; },
  // Orville agreed to bring the Flyer home, but died: Orville, older, at his desk with the letter, smiling
  // (Dec 21 round 3 g05: the letter held out in front of him in both hands, turned about 50 degrees to the lens like a page seen from the side, his eyes on it)
  agree: (s, f) => { const O = Rm(2.4, 0, -2.4);
    const cam = move({ pos: Rm(-1.4, 1.5, 0.5), look: Rm(2.2, 1.42, -2.4) }, { pos: Rm(-1.2, 1.5, 0.3), look: Rm(2.2, 1.42, -2.4) }, f, s.a, s.b);
    const r = camRight(cam), LT = add(O, -r[0] * 0.5, 1.47, -r[2] * 0.5), s1 = 2.2, hv = 0.5 * CARD_W.letter * s1 * 0.62, h1 = add(LT, r[0] * hv * 0.8, -0.2, r[2] * hv * 0.8), h2 = add(LT, -r[0] * hv * 0.8, -0.2, -r[2] * hv * 0.8);
    return { light: "dayton", dof: 0.04, focus: head(O), cam, cards: [{ kind: "letter", p: LT, spin: 0, s: s1, ry: 0.9 }],
      people: [P("orville", O, "smile", 0, { headTilt: 0.12, side: { phase: 0, mirror: true, stand: true, carry: h1, carry2: h2 } })], subjects: [["Orville", head(O), 0.25]] }; },
  // in January 1948, before it came back.: London, the Flyer still on its plinth, the museum man alone at the rail, sad
  // (Dec 21 round 3 g05: a high camera looking down onto the desk top, the portrait, the hat and a letter filling the frame, the desk's front edge at about 85 %)
  died: (s, f) => { const Pt: V3 = Rm(-0.12, DESK.y, DESK.z + 0.1), Ht: V3 = Rm(0.36, DESK.y, DESK.z - 0.02), Lt: V3 = Rm(-0.02, DESK.y + 0.012, DESK.z - 0.3);
    const cam = move({ pos: Rm(0.0, 3.0, -0.3), look: Rm(0.0, 1.05, 2.1), fov: 50 }, { pos: Rm(0.0, 2.9, -0.1), look: Rm(0.0, 1.05, 2.1), fov: 50 }, f, s.a, s.b);
    return { light: "dayton", dof: 0.02, focus: add(Pt, 0, 0.4, 0), cam, fg: [{ kind: "rug", p: Rm(0, 0, 0.3), w: 2.8 }, { kind: "portrait", p: Pt, yaw: 0, s: 0.9 }, { kind: "fedora", p: Ht, yaw: 0.5, s: 1.2 }],
      cards: [{ kind: "letter", p: Lt, spin: 0.25, s: 1.9, flat: true }], subjects: [["the portrait", add(Pt, 0, 0.5, 0), 0.4]] }; },
  // On December 17, 1948,: Washington, the Flyer on its plinth with bunting and the flag, two guests at the rail clapping
  unveilA: (s, f) => { const Ga = Hl(1.4, 0, RAIL - 0.7), Gb = Hl(2.4, 0, RAIL - 1.1);
    const cam = move({ pos: Hl(3.0, 1.55, RAIL - 6.4), look: Hl(0.2, 1.05, PLINTH.z) }, { pos: Hl(2.9, 1.55, RAIL - 6.0), look: Hl(0.2, 1.05, PLINTH.z) }, f, s.a, s.b);
    return { light: "wash", dof: 0.01, focus: FLY, cam, people: [P("guestA", Ga, "beam", 0.2, { heading: PI, wave: 1 }), P("executor", Gb, "beam", 0.3, { heading: PI })],
      subjects: [["the Flyer", FLY, 0.6], ["the guests", head(Ga), 0.25]] }; },
  // 45 years to the day after it flew, it was unveiled in Washington.: closer, the official and the executor at the rail under
  // the Flyer's wing, smiling up
  unveilB: (s, f) => { const cut = innerCuts("unveilB")[0] ?? s.b, Of = Hl(2.1, 0, RAIL - 0.3), Ex = Hl(0.2, 0, RAIL - 1.5), Ga = Hl(2.0, 0, RAIL - 2.3), Gb = Hl(3.2, 0, RAIL - 0.9);
        if (f < cut) { // 45 years to the day after it flew,: (Dec 21 round 3 g06) from behind the four guests, who face the Flyer: its near wing still has the dust sheet hanging off it, the rest of the sheet on the floor in front
      const cam = move({ pos: Hl(2.0, 2.1, -12.4), look: Hl(1.9, 1.0, 0), fov: 58 }, { pos: Hl(2.0, 2.1, -11.9), look: Hl(1.9, 1.0, 0), fov: 58 }, f, s.a, cut);
      const Ob = Hl(3.5, 0, -5.5), Eb = Hl(1.9, 0, -5.9), Gc = Hl(2.7, 0, -5.4), Gd = Hl(1.1, 0, -5.9);
      return { light: "wash", sheet: true, dof: 0.01, focus: FLY, cam, fg: [fgAt(cam, "sheet", 4.6, 0.0, 0.3, 1.7)], // (quick fix: no flat backs of heads: all four turned three-quarter, faces visible, the group left of the Like/Share column)
        people: [P("official", Ob, "beam", 0.3, { facing: 1 }), P("executor", Eb, "smile", 0.4, { facing: -1 }), P("guestA", Gc, "beam", 0.2, { facing: 1, wave: 1 }), P("guestB", Gd, "beam", 0.3, { facing: -1 })],
        subjects: [["the Flyer", FLY, 0.6], ["the guests", head(Ob), 0.25]] }; }
    // ...it was unveiled in Washington.: low from the far end of the rail, the guests in a line clapping under the Flyer, the dust sheet dropped on the floor
    const O2 = Hl(1.7, 0, RAIL - 0.2), E2 = Hl(3.0, 0, RAIL - 1.5), G2 = Hl(4.4, 0, RAIL - 2.3), H2 = Hl(5.7, 0, RAIL - 0.9);
    const cam = move({ pos: Hl(8.0, 5.0, RAIL - 12.5), look: Hl(0.4, -2.2, PLINTH.z), fov: 46 }, { pos: Hl(7.5, 4.9, RAIL - 11.8), look: Hl(0.4, -2.2, PLINTH.z), fov: 46 }, f, cut, s.b);
    return { light: "wash", sheet: true, dof: 0.01, focus: head(O2), cam, fg: [fgAt(cam, "sheet", 8.0, 0.1, 0.3, 2.3)], people: [P("official", O2, "beam", 0.3, { facing: 1 }), P("executor", E2, "smile", 0.4, { facing: 1 }), P("guestA", G2, "beam", 0.2, { facing: 1, wave: 1 }), P("guestB", H2, "beam", 0.3, { facing: 1 })],
      subjects: [["the official", head(O2), 0.25], ["the guests", head(G2), 0.25]] }; },
  // Here's the twist. The United States: in an office the estate's executor holds up the contract, sly
  twist: (s, f) => { const E = Rm(-2.1, 0, -1.9); const cam = move({ pos: Rm(0.9, 1.5, -4.9), look: Rm(-2.3, 1.2, -1.6) }, { pos: Rm(0.8, 1.5, -4.6), look: Rm(-2.3, 1.2, -1.6) }, f, s.a, s.b); const h = held(cam, E, "contract", HOLD);
    return { light: "office", noFlag: true, dof: 0.04, focus: head(E), cam, people: [P("executor", E, "sly", 0, { heading: PI, hw: h.hw })], cards: [h.card], grips: h.grips,
      subjects: [["the executor", head(E), 0.25]] }; },
  // bought it from Orville's estate for $1.: in front of the desk the official hands the executor a one-dollar bill
  dollar: (s, f) => { const Of = Rm(-0.6, 0, 0.5), Ex = Rm(0.2, 0, 0.5);
    const cam = move({ pos: Rm(-0.35, 1.5, -3.6), look: Rm(-0.35, 1.25, 1.0) }, { pos: Rm(-0.35, 1.5, -3.3), look: Rm(-0.35, 1.25, 1.0) }, f, s.a, s.b);
    const x = swap(cam, Of, Ex, "dollar", 1.15, 1.6);
    return { light: "office", noFlag: true, dof: 0.03, focus: x.card.p, cam, people: [P("official", Of, "smile", 0.3, { heading: PI, hw: [x.a] }), P("executor", Ex, "smile", -0.3, { heading: PI, hw: [x.b] })],
      cards: [x.card], grips: [x.a, x.b], subjects: [["the dollar", x.card.p, 0.05], ["the official", head(Of), 0.25]] }; },
  // And the contract has a catch:: the executor by the window, the contract held up, firm
  contract: (s, f) => { const nib: V3 = Rm(0.18, 0.86, 1.92), hp: V3 = add(nib, 0.04, 0.07, 0), pg: V3 = Rm(-0.02, 0.85, 1.97), flat: V3 = Rm(-0.2, 0.88, 1.95);
    // (Dec 21 round 3 g03: its own picture, no lone man holding a paper: two men at the desk from above, the executor signing the contract with a pen, the official's hand flat on its corner)
    // (Dec 21 quick fix: the men stand closer to the page (hands within 0.6 m of their shoulders), the pen is about 25 cm long in the executor's hand, the aim is higher so the hat sits well under the pill)
    const cam = move({ pos: Rm(0.0, 3.0, -3.4), look: Rm(0.0, 1.2, 2.1), fov: 56 }, { pos: Rm(0.0, 2.95, -3.1), look: Rm(0.0, 1.2, 2.1), fov: 56 }, f, s.a, s.b);
    return { light: "office", noFlag: true, dof: 0.03, focus: pg, cam, fg: [{ kind: "pen", p: nib, yaw: 0, s: 1.0 }, { kind: "rug", p: Rm(0, 0, 0.55), yaw: 0, w: 3.8 }], cards: [{ kind: "contract", p: pg, spin: 0, s: 2.1, flat: true }], grips: [],
      people: [P("executor", Rm(0.5, 0, 2.12), "firm", 0, { heading: PI, hw: [hp] }), P("official", Rm(-0.5, 0, 2.12), "smile", 0, { heading: PI, hw: [flat] })],
      subjects: [["the executor", head(Rm(0.5, 0, 2.12)), 0.25], ["the contract", pg, 0.2]] }; },
  // if the Smithsonian ever says an earlier machine could carry a man...: the Aerodrome on show, no label; the attendant looks up
  ifsays: (s, f) => { const cut = innerCuts("ifsays")[0] ?? s.b;
    if (f < cut) { const K = Hl(-2.0, 0, RAIL - 0.8);
      const cam = move({ pos: Hl(-1.5, 2.3, RAIL - 6.0), look: Hl(-1.5, 0.2, PLINTH.z) }, { pos: Hl(-1.5, 2.3, RAIL - 5.6), look: Hl(-1.5, 0.2, PLINTH.z) }, f, s.a, cut);
      return { light: "smith", noLabel: true, dof: 0.01, focus: AER, cam, people: [P("keeper", K, "smile", 0.4, { heading: PI })], subjects: [["the Aerodrome", AER, 3.8], ["the attendant", head(K), 0.25]] }; }
    // ...a man under its own power in controlled flight,: the clause on the page, held up by the Smithsonian man
    const O = Hl(0.6, 0, RAIL - 0.8), cam = move({ pos: Hl(1.4, 1.5, RAIL - 3.4), look: Hl(0.55, 1.0, RAIL - 0.8) }, { pos: Hl(1.3, 1.5, RAIL - 3.1), look: Hl(0.55, 1.0, RAIL - 0.8) }, f, cut, s.b), h = held(cam, O, "clause", 1.1, 2.0);
    return { light: "smith", noLabel: true, dof: 0.02, focus: head(O), cam, people: [P("official", O, "smile", 0, { heading: PI, hw: h.hw })], cards: [h.card], grips: h.grips, subjects: [["the official", head(O), 0.25], ["the clause", h.card.p, 0.1]] }; },
  // the Flyer can go back to the Wright estate.: Washington, the executor alone at the rail, his hand on it, the Flyer behind him
  goback: (s, f) => { const Ex = Hl(0.6, 0, RAIL - 0.55);
    const cam = move({ pos: Hl(0.9, 1.3, RAIL - 5.4), look: Hl(0.6, 1.2, PLINTH.z) }, { pos: Hl(0.85, 1.3, RAIL - 5.0), look: Hl(0.6, 1.2, PLINTH.z) }, f, s.a, s.b);
    return { light: "wash", dof: 0.02, focus: head(Ex), cam, people: [P("executor", Ex, "firm", 0, { heading: PI, hw: [Hl(0.25, 0.88, RAIL - 0.02)] })], subjects: [["the executor", head(Ex), 0.25], ["the Flyer", FLY, 0.6]] }; },
  // That deal still stands.: the museum today, the Flyer on its plinth, a father and daughter at the rail, her pointing up
  stands: (s, f) => { const Gi = Hl(0.6, 0, RAIL - 1.5), Da = Hl(1.2, 0, RAIL - 1.85);
    const cam = move({ pos: Hl(0.85, 1.9, RAIL - 6.0), look: Hl(0.65, -0.2, PLINTH.z) }, { pos: Hl(0.8, 1.9, RAIL - 5.6), look: Hl(0.65, -0.2, PLINTH.z) }, f, s.a, s.b);
    // (Dec 21 round 3 g07: both stand with their backs to us, facing the Flyer they watch; the dad's raised arm is a normal 0.5 m arm
    // pointing up at it (his hand at 1.55 m, not 2.0 m far off to the side), the girl waves up at it and stands left of the Like/Share column)
    return { light: "today", dof: 0.01, focus: head(Gi, 1.1), cam, people: [P("girl", Gi, "beam", 0, { facing: 1, wave: 1 }), P("dad", Da, "smile", 0, { facing: 1, hw: [add(Da, -0.42, 1.55, 0)] })],
      subjects: [["the Flyer", FLY, 0.6], ["the girl", head(Gi, 1.1), 0.2]] }; },
  // Should a contract get to decide who flew first?: the father and daughter turn to us, the Flyer above them (the end card: the
  // mascot walks in at the left and smacks Subscribe; the pair right of middle)
  end: (s, f) => { const C: V3 = Hl(-11, 1.22, -9), psi = (-5 * PI) / 180, d = (k: number, ang = psi): V3 => [C[0] + Math.cos(ang) * k, 0, C[2] + Math.sin(ang) * k];
    // the camera looks flat along the hall's floor to the brick side wall 24 m off, so its foot (the floor line) sits at about 57 % under the walking-in mascot
    const at2 = (k: number, lat: number): V3 => { const q = d(k); return [q[0] - Math.sin(psi) * lat, 0, q[2] + Math.cos(psi) * lat]; }, Gi = at2(4.7, 0.25), Da = at2(4.9, -0.3), tgt = (k: number): V3 => [C[0] + Math.cos(psi) * k, C[1], C[2] + Math.sin(psi) * k];
    const cam = move({ pos: C, look: tgt(10) }, { pos: add(C, Math.cos(psi) * 0.3, 0, Math.sin(psi) * 0.3), look: tgt(10) }, f, s.a, s.b);
    return { light: "today", dof: 0.02, focus: head(Da), cam, fg: [{ kind: "rug", p: at2(4.4, 0.1), yaw: PI / 2 - psi, w: 3.6 }], people: [P("girl", Gi, "beam", 0, { heading: -PI / 2 }), P("dad", Da, "smile", 0, { heading: -PI / 2, s: 0.88 })],
      subjects: [["the dad", head(Da, 1.5), 0.25]] }; },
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
/** a sideways blur on the cuts that whip, and on the cuts inside a shot */
const WHIP = new Set(["hookC", "y1914", "hops", "vault", "y1942", "unveilA", "dollar"]);
/** cuts inside a shot (a new angle on the same moment), each on a caption group's start */
const INNER: Record<string, () => number> = { potomac: () => G("the wrights flew"), hookA: () => G("years in exile"), label: () => G("of sustained"), unveilB: () => G("it was unveiled"), ifsays: () => G("a man under") };
export const innerCuts = (g: string): number[] => { const k = INNER[g]; if (!k) return []; const f = k(); return f > 0 ? [f] : []; };
export const whipAt = (s: ShotDef, f: number) => { const inner = innerCuts(s.g);
  return Math.max(WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0, ...inner.map((w) => Math.max(0, 1 - Math.abs(f - (w + (s.g === "potomac" ? -2 : 1))) / 3)), 0); };

// ---------------- name tags and stamps (Shorts: nothing important above y = 19.6 %) ----------------
// Every label's words are listed as verified in factcheck.md's "On-screen text" table, exactly.
export type Item = { strike?: boolean; noPop?: boolean; tail?: boolean; tailPx?: number; x?: number; key: string; kind: "stamp" | "pill" | "call"; text: string; sub?: string; f0: number; f1: number; y: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const S = (g: string) => SHOTS.find((x) => x.g === g)!.a;
/** the pill's second line size */
export const SUB = 58;
export const ITEMS = (): Item[] => ([
  { key: "sm", kind: "pill", text: "SCIENCE MUSEUM", sub: "london", f0: S("hookA"), f1: G("spent 20"), y: 21, size: 80 },
  { key: "20y", kind: "stamp", text: "20 YEARS", f0: G("spent 20"), f1: B("hookA"), y: 29, bg: "#ffd84a", fg: "#120c16" },
  { key: "orv", kind: "pill", text: "ORVILLE WRIGHT", sub: "1871-1948", f0: S("hookC"), f1: B("hookC"), y: 21, size: 80 },
  { key: "aero", kind: "pill", text: "LANGLEY AERODROME", sub: "dec. 8, 1903", f0: S("crash"), f1: B("crash"), y: 21, size: 72 },
  { key: "lang", kind: "pill", text: "SAMUEL LANGLEY", sub: "smithsonian secretary", f0: S("langley"), f1: B("langley"), y: 21, size: 76 },
  { key: "curt", kind: "pill", text: "GLENN CURTISS", f0: S("curtiss"), f1: B("curtiss"), y: 21, size: 80 },
  { key: "ham", kind: "pill", text: "HAMMONDSPORT, N.Y.", sub: "1914", f0: S("hops"), f1: B("hops"), y: 21, size: 72 },
  { key: "1928", kind: "stamp", text: "1928", f0: G("so in 1928"), f1: B("furious"), y: 24, bg: "#ffd84a", fg: "#120c16" },
  { key: "ug", kind: "stamp", text: "UNDERGROUND", f0: G("it hid underground"), f1: B("vault"), y: 24, bg: "#f2eee4", fg: "#120c16" },
  { key: "1942", kind: "stamp", text: "1942", f0: S("y1942"), f1: B("y1942"), y: 24, bg: "#ffd84a", fg: "#120c16" },
  { key: "orv2", kind: "pill", text: "ORVILLE WRIGHT", sub: "1871-1948", f0: S("died"), f1: B("died"), y: 21, size: 80 },
  { key: "dec17", kind: "pill", text: "DEC. 17, 1948", sub: "washington, d.c.", f0: S("unveilA"), f1: B("unveilA"), y: 21, size: 80 },
  { key: "usd", kind: "stamp", text: "$1", f0: G("estate for"), f1: B("dollar"), y: 24, bg: "#8ad88a", fg: "#120c16", size: 170 },
  { key: "nov23", kind: "pill", text: "NOV. 23, 1948", sub: "contract", f0: S("contract"), f1: B("contract"), y: 21, size: 80 },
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
  muteGroups("in london", "in london"),
  muteGroups("it was the", "it was the"),
  muteGroups("built by samuel", "head of the"),
  muteGroups("it the first", "man-carrying airplane"),
  muteGroups("glenn curtiss", "glenn curtiss"),
  muteGroups("so in 1928", "so in 1928"),
  muteGroups("it hid underground", "it hid underground"),
  muteGroups("on december 17", "1948"),
  muteGroups("estate for", "estate for"),
];
