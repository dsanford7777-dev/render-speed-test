// Hibbing: every shot's camera, cast and props, frame by frame. Cuts come from the narration (timeline.ts) and sit on caption
// group starts, so re-timing the voice re-times the shots. Sets are in place.ts; in each, cameras mostly sit on the -z side
// looking toward +z (world +x is screen LEFT).
import type { Expr } from "../bridge/toon";
import { V3, FPS, Tw, Rd, So, Td, Rm, DESK, BOARD, VIEW, groundY, SetKey } from "./place";
import { TOTAL, words, wordAt } from "./timeline";
import { groupWords } from "../shared/capgroup";
import { SHAKE } from "../shared/shake";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
export type Light = "town" | "road" | "south" | "today" | "canyon" | "office" | "hall" | "archive";

/** the captions' tidy grouping (shared/capgroup.ts) and the phrases it must never split */
export const CAP_TIDY = { size: 55, width: 690, keep: ["santa claus, indiana", "santa claus", "santa fe", "christmas eve", "james martin", "believe it or not", "walter brown", "postmaster general", "james watson", "senate majority leader"] };
export const GROUPS = groupWords(words(), [], FPS, CAP_TIDY);
export const GROUP_STARTS = GROUPS.map((g) => Math.ceil(g.s * FPS));
const snap = (f: number) => (f === 0 ? 0 : GROUP_STARTS.reduce((b, g) => (Math.abs(g - f) < Math.abs(b - f) ? g : b), GROUP_STARTS[0]));
/** the n-th caption group (by its first words) */
const G = (head: string) => { const h = head.toLowerCase(); const g = GROUPS.find((x) => x.ws.map((w) => w.w.toLowerCase().replace(/[^\w'-]/g, "")).join(" ").startsWith(h)); if (!g) return -1; return Math.ceil(g.s * FPS); };

// every cut on a caption group's start (no shot under 45 frames)
/** a cut at a word (segment index, word), snapped onto the nearest caption-group start; never throws */
const W = (seg: number, w: string) => snap(wordAt(seg, w));
const CUTS: [string, number][] = [
  ["hookA", 0],                 // Santa Claus, Indiana, got its name
  ["hookB", W(0, "because")],   // because the Post Office said no...
  ["hookC", W(0, "and")],       // and then the Post Office tried to take it back.
  ["settle", W(1, "You")],      // You see, in the 1850s, settlers in southern Indiana
  ["ask", W(1, "asked")],       // asked for a post office named Santa Fe.
  ["answer", W(2, "The")],      // The answer came back:
  ["taken", W(2, "Indiana")],   // Indiana already had a Santa Fe. Pick another name.
  ["church", W(3, "Legend")],   // Legend says they chose the new one at a church meeting on Christmas Eve.
  ["knows", W(3, "Nobody")],    // Nobody really knows.
  ["y1856", W(4, "In")],        // In 1856, the Post Office accepted it: Santa Claus.
  ["letters", W(5, "Decades")], // Decades later, children's letters to Santa started arriving.
  ["martin", W(6, "The")],      // The postmaster, James Martin, started writing back.
  ["ripley", W(7, "Then")],     // Then Ripley's Believe It or Not put the little post office in newspapers nationwide.
  ["poured", W(8, "Letters")],  // Letters poured in,
  ["postmark", W(8, "plus")],   // plus cards sent just for the Santa Claus postmark.
  ["y1931", W(9, "In")],        // In 1931, with mail piling up,
  ["brown", W(9, "the")],       // the Postmaster General, Walter Brown, announced the name would change to something more commonplace.
  ["fought", W(10, "Indiana")], // Indiana fought back.
  ["watson", W(11, "Its")],     // Its senator, James Watson, the Senate majority leader, went straight to him.
  ["message", W(12, "His")],    // His message: the name must not be changed.
  ["protest", W(13, "Protest")],// Protest letters piled up, and the Post Office backed down.
  ["kept", W(14, "Santa")],     // Santa Claus kept its name, and the letters never stopped.
  ["elves", W(15, "Today")],    // Today, volunteer elves answer every letter that reaches the town, more than 20,000 a year.
  ["still", W(16, "So")],       // So the Post Office made this town pick a new name, nearly took it away... and still delivers Santa's mail there.
  ["end", W(17, "Did")],        // Did you ever write a letter to Santa? (the end card)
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
  phase?: number; moving?: boolean; reins?: V3;
  /** more pullers hitched to the same timbers (a heavy building: each on its own chain to the drawbar), facing -z */
  also?: { pull: "tractor" | "horses"; at: V3 }[] };
export type St3 = {
  light: Light;
  /** switch the sun's shadow map off for this picture (no shadow-box wedges, no hard shadow slashes) */
  flatSun?: boolean;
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
  /** a steam shovel standing in the pit (its own, beside the set's) */
  shovel?: { p: V3; yaw?: number; sc?: number };
  tractor?: { p: V3; yaw?: number; crop?: boolean }; crawler?: { p: V3; yaw?: number; crop?: boolean };
  /** the crawlers' cab back wall shown (a driver seen from the front then stands against the machine, not what is behind it) */
  cab?: boolean;
  /** a mown lawn (the shared short grass, bridge/grass.ts) on the town's ground in front of z < lawn (world z): no flat bare lawn near the lens */
  lawn?: number;
  /** the north end's houses gone (only the movers drawn), the pit's shovel and ore train hidden, the office map marked */
  northGone?: boolean; noPitStuff?: boolean; mapMarked?: boolean;
  /** town: the south end's houses left out too (save: their far roofs were cut by the frame edges) */
  southGone?: boolean;
  /** today: the Mine View's pad and railing left out (a view that would cut them at its edge) */
  noMineView?: boolean;
  /** today: the loose boulders on the benches left out (seen from high above they read as blobs stuck on the walls or flat discs) */
  noTalus?: boolean;
  /** the office's own desk left out (y1918 puts a desk in the foreground instead) */
  noDesk?: boolean;
  /** the office's map board (frame and map) left out */
  noMap?: boolean;
  fg?: { kind: string; p: V3; yaw?: number; w?: number; s?: number }[];
  likeOk?: string[];
  crop?: string[];
  /** tow chains drawn this many times their normal thickness */
  chainW?: number;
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
const FAM_CHAIN = 6;
const crawlerFor = (p: V3): V3 => add(p, 0, 0, -(RING + 1.6 + 3.35));
const tractorFor = (p: V3): V3 => add(p, 0, 0, -(RING + 1.6 + 1.65));
const horsesFor = (p: V3): V3 => add(p, 0, 0, -(RING + 2.6));
/** the top of the timbers (the house's floor sits on it) */
const TOP = 1.0;

// ---- the cast's places ----
/** the house at the north end the family lives in (static, main street's east side, porch toward the street) */
const FAM = { x: 12.48, z: 17, front: 8.18, porch: 5.98, door: 18.6 };

const NORTH_SWING = 25;
export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // In Minnesota, a mining company told...: on North Hibbing's main street the company's man (grey suit, fedora) shakes the
  // father's hand in front of the family's house, their hands meeting at chest height between them; the mother stands on the
  // porch off to the left, smiling
  // (round 5: the pair and the camera moved 0.67 m along the porch and the arc shortened, so the porch post stands in the gap
  // between their heads all through the shot instead of rising out of the father's cap)
  // (round 8: the grip sat at chin height in front of the white porch post, the father's white sleeve lost on it, so it read as
  // an arm-wrestle or a high five: the pair and the camera move 2.2 m along the porch to the stretch with no post (the posts
  // stand at both frame edges or out of frame), and the grip comes down to chest height, in front of the red siding)
  hookA: (s, f) => { const DZ = -2.2, D = Tw(4.3, 0, 17.28 + DZ), A = Tw(4.25, 0, 18.13 + DZ);
    const cam = orbit(s, f, Tw(4.4, 0, 17.73 + DZ), 4.9, -92.8, -91.2, 1.5, 1.45, 46, 1.42);
    const hs = between(D, A, 1.12, cam, 0.12);
    return { light: "town", dof: 0.08, focus: hs, cam,
      people: [P("dad", D, "beam", -0.45, { heading: -PI / 2, hw: [hs] }), P("agent", A, "smile", 0.45, { heading: -PI / 2, hw: [hs] })],
      subjects: [["the agent", head(A), 0.25], ["the father", head(D), 0.25], ["the handshake", hs, 0.05]] }; },
  // ...a whole town it could stay.: from up high, looking south down the main street: the company's man in the middle of the
  // street, one hand raised as he speaks; the townsfolk round him in profile, turned to him and listening (the mother with a hand
  // on her heart), a workman behind waving his cap; everyone well inside the frame and clear of the button column
  hookA2: (s, f) => { const A = Tw(-0.7, 0, 19.6), Dd = Tw(0.2, 0, 21.0), Mm = Tw(-1.15, 0, 21.0), W = Tw(0.0, 0, 12.5);
    // (round 7: the waving workman was lined up right behind the father, his head on the father's cap (a totem); now he stands
    // further up the street, small, in the gap between the agent's and the father's heads, his head above both and clear of them)
    // (round 6: no waving arm (its hand ended on the father's cap visor): the agent holds his right hand out open, palm up, in the
    // clear air between him and the father, a "you can stay" gesture; agent and mother stepped left, the father right, for the gap)
    const open = add(A, 0.46, 0.99, 0);
    const cam = move({ pos: Tw(-0.4, 2.6, 26.2), look: Tw(-0.45, 1.25, 19.4), fov: 46 }, { pos: Tw(-0.45, 2.58, 26.0), look: Tw(-0.45, 1.25, 19.4), fov: 46 }, f, s.a, s.b);
    return { light: "town", dof: 0.04, focus: head(A), cam,
      people: [P("agent", A, "talk", 0, { heading: 0, hw: [open] }),
        P("dad", Dd, "smile", 0, { side: { phase: 0, mirror: true, stand: true } }),
        P("mom", Mm, "relief", 0, { side: { phase: 0, mirror: false, stand: true, carry: add(Mm, 0.05, 1.22, 0) } }),
        P("crew1", W, "beam", -0.4, { heading: 0, wave: 0.9 })],
      subjects: [["the agent", head(A), 0.25], ["the father", head(Dd), 0.25], ["the mother", head(Mm), 0.25]], likeOk: ["dad's body"] }; },
  // Several years later, that town was rolling down the road.: from high over the road ahead and to one side, looking back up it:
  // the steam crawler (its long boiler from above and the side, the engineer at the wheel) leads, its chain taut back to a whole
  // two-storey house riding on its timbers and log rollers behind it; a flagman walks the road ahead with his arm up, a workman
  // beside the tracks; the road runs on behind them through the fields
  hookB: (s, f) => { const u = u01(s, f), zH = 30 - 2.4 * u, hp = Rd(0, 0, zH), cw = add(crawlerFor(hp), 0, 0, -4.0), E = add(cw, -0.2, 1.35, 2.1);
    // (round 4: lower, so the crew's faces show and the whole house with its chimney is in; the crawler a little further
    // ahead so the thick tow chain from its back to the timbers' drawbar shows in the gap)
    const cam = move({ pos: add(cw, -8.2, 14, -20.2), look: add(cw, 1, 0, 9), fov: 46 }, { pos: add(cw, -8.0, 13.9, -19.8), look: add(cw, 1, 0, 9), fov: 46 }, f, s.a, s.b, (x) => x);
    return { light: "road", dof: 0, cam, shadowR: 50, flatSun: true, chainW: 3,
      fg: [{ kind: "logs", p: add(crawlerFor(Rd(0, 0, 28.8)), -5.0, 0, -4.0 - 3.6), yaw: PI / 2, w: 3.0 }],
      houses: [{ kind: 0, p: hp, pull: "crawler", pullAt: cw, name: "the rolling house" }],
      people: [P("engineer", E, "firm", 0.3, { onBoard: true, heading: PI, extra: true }),
        P("crew1", add(hp, -2.1, 0, -8.9), "beam", -0.3, { heading: PI, wave: 0.8, march: (f * 0.03) % 1, extra: true }), P("crew2", add(hp, -3.4, 0, -8.6), "set", -0.3, { heading: PI - 0.5, march: (f * 0.03 + 0.5) % 1, extra: true })],
      subjects: [["the crawler", add(cw, 0, 2, 0), 0.6], ["the house", add(hp, 0, 4.5, -4), 0.6]], likeOk: ["the rolling house", "the rolling house's timbers"] }; },
  // Hibbing sat on iron ore, and by the 1910s: on North Hibbing's main street a miner holds up a big lump of iron ore on his two
  // palms (hands under its bottom edge), just below his chin, the frame houses behind
  // (round 6: the ore held lower, at the belly, with the hands on its side edges (not just past them), so the arms bend out round
  // it and no sleeve hangs below it; the camera aims lower so rock and head sit between the pill and the captions; a small heap of
  // the same ore on the street in front fills the bottom of the frame)
  town: (s, f) => { const C1 = Tw(-1.3, 0, -27.0);
    const cam = move({ pos: Tw(-2.1, 1.3, -31.4), look: Tw(-1.0, 0.64, -20), fov: 46 }, { pos: Tw(-2.0, 1.33, -31.0), look: Tw(-1.0, 0.67, -20), fov: 46 }, f, s.a, s.b);
    const tx = cam.pos[0] - C1[0], tz = cam.pos[2] - C1[2], l = Math.hypot(tx, tz), cp = add(C1, (tx / l) * 0.3, 0.94, (tz / l) * 0.3), r = camRight(cam), sc = 1.55, hw = CARD_W.ore * sc * 0.37, hy = 0.225 * sc * 0.12;
    const hl = add(cp, -r[0] * hw, -hy, -r[2] * hw), hr = add(cp, r[0] * hw, -hy, r[2] * hw);
    return { light: "town", dof: 0.02, focus: cp, cam, sun: [0.35, 0.8, -0.5], cards: [{ kind: "ore", p: cp, spin: 0, s: sc }], grips: [hl, hr],
      // (round 7: the heap is now several rounded lumps of the held lump's own rock with a soft shadow, built in metres)
      fg: [fgAt(cam, "ore", 3.4, 0.3, 0.4)].map((q) => ({ ...q, s: 0.62 })),
      people: [P("crew1", C1, "beam", 0, { heading: PI, hw: [hl, hr] })],
      subjects: [["the miner", head(C1), 0.25], ["the ore", cp, 0.05]] }; },
  // the Oliver Iron Mining Company's open pit surrounded it on three sides.: from high over the pit's north side, looking south
  // across it at the town: the pit's rough rock benches and loose rock close below us, the town's grid of houses on its
  // plateau, and the pit's east and west arms running down both sides of it
  pit: (s, f) => { const cam = move({ pos: Tw(0, 190, 290), look: Tw(0, -30, -5), fov: 50 }, { pos: Tw(0, 185, 282), look: Tw(0, -30, -7), fov: 50 }, f, s.a, s.b);
    return { light: "town", dof: 0, cam, shadowR: 400, flatSun: true, sun: [0.25, 0.8, 0.55] }; },
  // In 1912, the company said it had no plans to move the town.: the company's office; the agent, smiling, hands a townsman
  // the company's letter across the desk, the map of the town on the wall behind
  y1912: (s, f) => { const A = Rm(-0.3, 0, 2.25), C = Rm(0.6, 0, 0.95);
    const cam = orbit(s, f, Rm(0.15, 0, 1.6), 4.9, 7, -2, 1.55, 1.5, 46, 1.2);
    const S2 = swap(cam, A, C, "notice", 1.12);
    // (round 5: the map board left out: in this view it was cut by the right edge and ran under the 1912 pill; the pill names the year)
    return { light: "office", dof: 0.08, focus: S2.card.p, cam, cards: [S2.card], grips: [S2.a, S2.b], noMap: true,
      people: [P("agent", A, "smile", 0.4, { heading: PI, hw: [S2.a] }), P("coun1", C, "relief", -0.5, { heading: -PI * 0.75, hw: [S2.b] })],
      subjects: [["the agent", head(A), 0.25], ["the townsman", head(C), 0.25], ["the letter", S2.card.p, 0.05]] }; },
  // In 1918, it changed its mind.: the company's map of Hibbing on the office wall, whole between the year pill and the captions
  // (the street grid, the pit drawn round it on three sides); the agent stands at its left edge and lays a pointer on the north
  // end, which turns red-hatched on "it changed its mind"
  y1918: (s, f) => { const A = Rm(-0.62, 0, 3.2), tip: V3 = Rm(-1.25, 1.93, 3.86), hand: V3 = add(A, -0.3, 1.0, 0.15);
    // (round 7: the agent was small, hat to chest behind a desk, with the desk front and bare floor filling the bottom 40 %; now
    // the camera stands 6.4 m from the (smaller) map, level: the agent whole from hat to feet at the map's left edge, his pointer
    // on the red block, the map whole between the year pill and the captions, and an office rug filling the floor to the bottom edge)
    const cam = move({ pos: Rm(-1.57, 1.37, -2.65), look: Rm(-1.57, 1.37, 3.9), fov: 46 }, { pos: Rm(-1.57, 1.37, -2.45), look: Rm(-1.57, 1.37, 3.9), fov: 46 }, f, s.a, s.b);
    return { light: "office", dof: 0.04, focus: tip, cam, mapMarked: f >= G("it changed"), bars: [[hand, tip]], noDesk: true,
      fg: [{ kind: "rug", p: Rm(-1.1, 0, 2.0), yaw: 0, w: 3.0 }],
      people: [P("agent", A, "firm", -0.6, { heading: PI, hw: [hand] })],
      subjects: [["the agent", head(A), 0.25], ["the north end on the map", tip, 0.1]],
      wholes: [["the map", Rm(-2.56, 1.07, 3.9), Rm(-0.64, 2.43, 3.94)]] }; },
  // The north end of Hibbing had to go.: on their street at the north end, in front of their own house, the mother holds up the
  // company's notice (a pale printed sheet in both hands), the father beside her reading it, both worried; the north end's houses behind
  // (round 5: the camera swung NORTH_SWING degrees round the pair, looking more down the street, so the porch posts of the
  // house behind them slide off to the right instead of one rising out of the mother's head; round 6: 25 degrees, so that
  // near porch house (its slanted roof, post and plank skirting were cut by the right edge) is out of frame all shot long and the
  // red house's gable wall fills the right side)
  north: (s, f) => { const D = Tw(3.55, 0, 59.35), M = Tw(4.5, 0, 59.7);
    const sw = (x: number, y: number, z: number) => { const t = (NORTH_SWING * PI) / 180, vx = x - 4.0, vz = z - 59.5; return Tw(4.0 + vx * Math.cos(t) + vz * Math.sin(t), y, 59.5 - vx * Math.sin(t) + vz * Math.cos(t)); };
    // (round 7 g02: the notice ran under the "TO GO" caption: the look point comes down 0.5 m and the sheet is held 0.12 m
    // higher, its top just under her chin, so the whole sheet sits above the captions; her feet stay near the bottom fifth)
    // (round 8: the sheet's top crossed her mouth: it is held lower and a little smaller, its top just under her chin, and the
    // look point comes down again so its foot stays above the captions)
    const cam = move({ pos: sw(2.4, 1.5, 63.9), look: sw(6.65, 0.8, 53.0), fov: 46 }, { pos: sw(2.5, 1.5, 63.7), look: sw(6.65, 0.8, 53.0), fov: 46 }, f, s.a, s.b);
    const H = held(cam, M, "notice", 1.09, 0.88);
    return { light: "town", dof: 0.05, focus: H.card.p, cam, cards: [H.card], grips: H.grips,
      people: [P("dad", D, "firm", 0.5), P("mom", M, "nervous", -0.2, { hw: H.hw })],
      subjects: [["the father", head(D), 0.25], ["the mother", head(M), 0.25], ["the notice", H.card.p, 0.05]] }; },
  // Mayor Victor Power's village agreed, and the company: the village hall; the mayor (black coat) front and centre under his
  // name, shaking the hand of the company's man, who stands in profile at the side
  mayor: (s, f) => { const Mr = Rm(0.2, 0, 0.6), A = Rm(-0.6, 0, 0.55), hs: V3 = Rm(-0.22, 1.12, 0.45);
    const cam = move({ pos: Rm(-0.2, 1.5, -3.3), look: Rm(-0.22, 1.3, 0.6), fov: 46 }, { pos: Rm(-0.22, 1.5, -3.0), look: Rm(-0.22, 1.3, 0.6), fov: 46 }, f, s.a, s.b);
    return { light: "hall", dof: 0.05, focus: head(Mr), cam,
      people: [P("mayor", Mr, "beam", -0.2, { heading: PI, hw: [hs] }), P("agent", A, "smile", 0, { side: { phase: 0, mirror: false, stand: true, carry: hs } })],
      subjects: [["the mayor", head(Mr), 0.25], ["the agent", head(A), 0.25], ["the handshake", hs, 0.05]], likeOk: ["agent's body"] }; },
  // paid for a new downtown to the south,: looking along the new street: a long row of brick blocks with glass shop windows
  // and the grand hotel down the way, street lamps along the kerb; a mother and her girl on the new sidewalk, pleased
  downtown: (s, f) => { const M = So(-34, 0.15, 5.45), Gl = So(-34.9, 0.15, 6.1);
    const cam = move({ pos: So(-42.5, 2.3, 6.2), look: So(-5, -1.2, 5.0), fov: 48 }, { pos: So(-42.2, 2.3, 6.2), look: So(-4.7, -1.2, 5.0), fov: 48 }, f, s.a, s.b);
    return { light: "south", dof: 0.02, focus: head(M), cam,
      fg: [fgAt(cam, "bench", 6.2, 0.85, -PI / 2 + 0.2, 1.6, 0.15), fgAt(cam, "hydrantOld", 4.9, -0.72, 0, undefined, 0.15)],
      people: [P("mom", M, "beam", -0.4, { y0: 0.15 }), P("girl", Gl, "beam", 0.4, { y0: 0.15, wave: 0.5 })],
      subjects: [["the mother", head(M), 0.25], ["the girl", head(Gl, 1.0), 0.2]] }; },
  // with a grand new hotel.: in the street in front of the new hotel, the mayor points up at it, the agent beside him looking up;
  // HOTEL over the canopy; the two close enough that their feet stand near the bottom of the picture
  hotel: (s, f) => { const Mr = So(1.0, 0, -5.2), A = So(-0.1, 0, -5.3);
    const cam = move({ pos: So(0.5, 2.0, -10.2), look: So(0.0, 1.0, 9), fov: 54 }, { pos: So(0.45, 2.0, -10.0), look: So(0.0, 1.02, 9), fov: 54 }, f, s.a, s.b);
    return { light: "south", dof: 0.02, focus: head(Mr), cam, flatSun: true,
      people: [P("mayor", Mr, "beam", -0.3, { heading: PI, headTilt: 0.15, hw: [add(Mr, 0.5, 1.72, 0.1)], extra: true }), P("agent", A, "smile", 0.4, { heading: PI, headTilt: 0.2, extra: true })],
      subjects: [["the mayor", head(Mr), 0.25], ["the agent", head(A), 0.25], ["the HOTEL board", So(0, 5.6, 8.9), 0.3]],
      wholes: [["the HOTEL board", So(-4.5, 5.6 - 0.95, 8.9), So(4.5, 5.6 + 0.95, 8.94)]] }; },
  // Crews set houses on logs and rolled them south: low at the front corner of a house up on its timbers, looking back along
  // its side: the house's sill rests on the timbers, the timbers on the row of log rollers (their ringed ends poking out past
  // the wall), the next roller laid ready in front; two workmen in profile beside the house heave on iron pry bars set under
  // the timbers' crossbeams, their hands high above the captions; spare rollers stacked in the near corner
  crews: (s, f) => { const u = u01(s, f), hp = Tw(0, 0, 45 - 0.35 * u);
    // (round 7 g02: the rollers sat under the "HOUSES ON LOGS" caption: the camera rises and looks down a little, so the
    // rollers and the bar tips sit above the captions; the rollers now wear dark bark, apart from the road)
    const cam = move({ pos: Tw(7.9, 1.9, 34.6), look: Tw(4.2, 0.1, 46), fov: 46 }, { pos: Tw(7.85, 1.9, 34.8), look: Tw(4.2, 0.1, 46), fov: 46 }, f, s.a, s.b);
    const heave = (o: number) => 0.05 * Math.sin(f * 0.18 + o);
    // each bar (round 5): its tip down on the ground under the timbers' edge, running steeply up out past the wall to the
    // workman's two hands at his waist; he leans in over it (a pry bar, never held level like a rifle)
    const bar = (z: number, o: number) => { const T: V3 = add(hp, 4.25, 0.16, z - 45), H: V3 = add(hp, 4.85, 1.12 + heave(o), z - 45), d = [H[0] - T[0], H[1] - T[1], 0], l = Math.hypot(d[0], d[1]), e: V3 = [d[0] / l, d[1] / l, 0];
      return { T, h1: add(T, e[0] * 0.9, e[1] * 0.9, 0), h2: add(T, e[0] * 1.08, e[1] * 1.08, 0), end: add(T, e[0] * 1.2, e[1] * 1.2, 0) }; };
    const b1 = bar(42.6, 0), b2 = bar(47.4, 1.5), C1 = Tw(b1.h1[0] + 0.62, 0, 42.6), C2 = Tw(b2.h1[0] + 0.62, 0, 47.4);
    return { light: "town", dof: 0.03, focus: head(C1), cam, flatSun: true,
      houses: [{ kind: 0, p: hp, crop: true }],
      fg: [fgAt(cam, "logs", 4.0, -0.05, 0.22, 1.5)],
      bars: [[b1.end, b1.T], [b2.end, b2.T]],
      people: [P("crew1", C1, "set", 0, { tilt: CREW_LEAN, side: { phase: 0, mirror: true, stand: true, carry: b1.h1, carry2: b1.h2 } }),
        P("crew2", C2, "set", 0, { tilt: CREW_LEAN, side: { phase: 0, mirror: true, stand: true, carry: b2.h1, carry2: b2.h2 } })],
      subjects: [["a workman", head(C1), 0.25], ["the other workman", head(C2), 0.25], ["the logs under the house", add(hp, 4.4, 0.2, -2.7), 0.5]] }; },
  // with horses, tractors and a steam crawler.: a heavy two-storey house on its timbers and rollers, hitched to all three at once
  // (each on its own chain to the drawbar): the horse team on the left, the steam crawler in the middle (its boiler, stack,
  // red tracks and canopy, the engineer at the wheel facing us), a farm tractor on the right with its driver; seen low from
  // ahead and to the left side of the road, the camera drifting back with them as they come on
  team: (s, f) => { const u = u01(s, f), z0 = 31 - 1.6 * u, hp = Rd(0, 0, z0 + 5.5), cw = crawlerFor(Rd(0, 0, z0)), E = add(cw, 1.12, 1.35, 2.3), tr = Rd(-3.1, 0, z0 - 11.0), Dv = add(tr, 0, 1.27, 1.05), hz: V3 = Rd(3.4, 0, z0 - 10.0);
    const cam = move({ pos: Rd(2.6, 1.7, z0 - 33.5), look: Rd(0.2, 3.75, z0 - 12), fov: 46 }, { pos: Rd(2.6, 1.7, z0 - 33.0), look: Rd(0.2, 3.75, z0 - 12), fov: 46 }, f, s.a, s.b);
    return { light: "road", dof: 0.02, sun: [0.15, 0.95, -0.3], focus: E, cam, shadowR: 60, flatSun: true, chainW: 2.2, cab: true,
      houses: [{ kind: 2, p: hp, pull: "crawler", pullAt: cw, crop: true, moving: true, phase: f * 0.035, also: [{ pull: "horses", at: hz }, { pull: "tractor", at: tr }] }],
      fg: [fgAt(cam, "logs", 6.2, -1.25, PI / 2 + 0.3, 1.4)],
      people: [P("engineer", E, "beam", 0, { onBoard: true, heading: PI, hw: [add(cw, 0.96, 2.52, 1.92)], extra: true }), P("crew2", Dv, "smile", 0, { onBoard: true, heading: PI, mode: "sit", seated: true, extra: true })],
      subjects: [["the crawler's driver", head(E), 0.25], ["the crawler", add(cw, 0, 2, 0), 0.5], ["the tractor's driver", head(Dv, 1.0), 0.2]], likeOk: ["the tractor"] }; },
  // About 200 buildings made the trip.: from high over the road, a long line of houses on their timbers rolling south between the
  // fields, each behind its crawler, tractor or horse team, the line running away into the distance (the nearest whole in frame)
  trip: (s, f) => { const u = u01(s, f), dz = -2.4 * u, at = (z: number) => Rd(0, 0, z + dz);
    const H6: [number, number, "crawler" | "tractor" | "horses"][] = [[1, 0, "crawler"], [0, 24, "tractor"], [3, 48, "horses"], [2, 72, "tractor"], [5, 96, "crawler"], [4, 120, "tractor"]];
    const cam = move({ pos: Rd(-19, 42, -66), look: Rd(1, 0, 46), fov: 50 }, { pos: Rd(-18, 42, -63), look: Rd(1, 0, 49), fov: 50 }, f, s.a, s.b);
    return { light: "road", dof: 0, cam, shadowR: 160, flatSun: true,
      houses: H6.map(([kind, z, pull], i) => { const p = at(z); return { kind, p, pull, pullAt: pull === "crawler" ? crawlerFor(p) : pull === "tractor" ? tractorFor(p) : horsesFor(p), moving: pull === "horses", phase: f * 0.035, name: `house ${i + 1}`, crop: i > 3, pullCrop: i > 3 }; }) }; },
  // The biggest were cut into two or three pieces and moved separately.: a big three-storey building sawn in two across its
  // width: both halves in the same cream siding with blue trim, each on its own timbers and rollers, a gap between them, the two
  // halves turned a little apart so both sawn faces (rooms open floor by floor, the clapboard shell round them) face us; the crew
  // boss in front points at the gap
  // (round 6 g03: the boss stood 10 m from a 3.6 m-high camera, so his head fell in the caption band; the camera now sits
  // lower (2.4 m) and he stands 22 m out, up the road in front of the gap, his head just under the halves' first floor and
  // above the captions; a spare-roller pile on the road's near edge fills the bottom)
  cut: (s, f) => { const u = u01(s, f), p1 = Rd(6.0 + 0.5 * u, 0, 18 - 0.8 * u), p2 = Rd(-6.0, 0, 18.5), B = Rd(1.0, 0, -23);
    const cam = move({ pos: Rd(0.3, 1.7, -32), look: Rd(0, 2.4, 18), fov: 50 }, { pos: Rd(0.35, 1.7, -31.5), look: Rd(0, 2.4, 18), fov: 50 }, f, s.a, s.b);
    return { light: "road", dof: 0.01, focus: Rd(0, 4.5, 18), cam, shadowR: 70, flatSun: true, fg: [fgAt(cam, "logs", 5.3, 0.85, PI / 2 - 0.3, 1.0)],
      pieces: [{ p: p2, yaw: 0.35 }, { p: p1, yaw: -0.35 - 0.05 * u }],
      people: [P("boss", B, "talk", -0.4, { heading: PI, hw: [add(B, -0.62, 1.5, 0.1)] })],
      subjects: [["the cut face", Rd(0, 4.5, 18), 0.5], ["the crew boss", head(B), 0.25]], likeOk: ["piece 1", "piece 1's timbers"], crop: ["piece 2", "piece 2's timbers"] }; },
  // Stories say families rode along inside,: low on the road in front of a house rolling on its timbers and log rollers: in its
  // front window a mother and her girl look out, the girl waving; the timbers and the round logs under the house fill the bottom
  // (round 5 g03: the crawler sits FAM_CHAIN m further up the road on a longer chain, out past the right edge: only the chain
  // runs off the frame, no cut sliver of the machine with its dark wheel)
  families: (s, f) => { const u = u01(s, f), zH = 26 - 2.6 * u, hp = Rd(0, 0, zH), zf = zH - 4.012, wx = 2.87;
    const wp: V3 = Rd(wx, TOP + 0.95, zf), M = Rd(wx + 0.12, TOP, zf - 0.2), Gl = Rd(wx - 0.45, TOP + 0.42, zf - 0.2);
    // (round 4 g03: a front-quarter view from the roadside, so the house reads as travelling: its window with the mother and
    // girl, under it the timbers on the log rollers, the tow chain running off ahead to the crawler, a workman walking
    // alongside; the camera keeps pace with the house, so the road and the fields slide by)
    const cam = full({ pos: Rd(wx + 4.8, 1.75, zf - 9.2), look: Rd(wx - 1.6, 1.8, zf - 0.6), fov: 48 });
    return { light: "road", dof: 0, focus: head(M), cam, shadowR: 40, flatSun: true, chainW: 2.5, fg: [fgAt(cam, "logs", 4.6, -0.7, PI / 2, 2.4)],
      houses: [{ kind: 5, p: hp, moving: true, phase: f * 0.035, name: "the family's house", crop: true, pull: "crawler", pullAt: add(crawlerFor(hp), 0, 0, -FAM_CHAIN), pullCrop: true }],
      wins: [{ p: wp, w: 1.7, h: 1.42, apron: 0.95, wall: "#f0ece0", trim: "#2e4a6a" }],
      people: [P("mom", M, "smile", -0.3, { onBoard: true, heading: PI, s: 1.08 }), P("girl", Gl, "laugh", 0.2, { onBoard: true, heading: PI, wave: Math.sin(f * 0.4), s: 1.08 }),
        P("crew1", Rd(2.3, 0, zf - 2.9), "beam", 0.6, { heading: PI - 0.5, headTilt: -0.15, march: ph(f, 0.05) })],
      subjects: [["the girl", head(Gl, 1.0), 0.15], ["the mother", head(M), 0.15]] }; },
  // and one mother went into labor at the old address: the cream house up on its timbers in front of its old lot; at the porch's
  // open front the mother, eyes shut in pain, a hand on her belly; the father turned to her, holding her arm
  labor: (s, f) => { const hp = Tw(0, 0, 50), M = add(hp, -1.3, TOP + 0.08, -4.75), D = add(hp, -2.12, TOP + 0.08, -4.6);
    // (round 6 g03: the father's hand on her arm ran under the caption. The pair stand a metre further back on the porch and
    // the camera comes in to 3.4 m from them, a little above, looking down a touch: the pair rise (faces ~20-37 %, his hand on
    // her arm ~42 %, her hand on her belly ~50 %, all above the captions) and the porch planks fill the bottom, not the
    // plain timbers under it)
    const c0: Shot = { pos: add(hp, -1.65, 2.3, -8.2), look: add(hp, -1.7, 1.85, -4.5), fov: 52 }, cam = move(c0, { pos: add(hp, -1.7, 2.3, -7.9), look: add(hp, -1.7, 1.85, -4.5), fov: 52 }, f, s.a, s.b);
    // (round 7 g02: the bottom of the picture was bare porch planks. Their packed trunk and a carpet bag stand on the porch
    // near the lens, ready for the move, filling the bottom below the pair's feet)
    const c0f = full(c0), fl = M[1];
    return { light: "town", dof: 0.05, focus: head(M), cam, flatSun: true,
      houses: [{ kind: 0, p: hp, crop: true }],
      fg: [fgAt(c0f, "trunk", 2.15, -0.17, 0.12, 0.62, fl), fgAt(c0f, "bag", 2.0, 0.27, -0.25, 0.4, fl)],
      people: [P("mom", M, "nervous", -0.3, { onBoard: true, heading: PI, headTilt: 0.1, hw: [add(M, 0.02, 0.82, -0.2)] }),
        P("dad", D, "firm", 0, { onBoard: true, side: { phase: 0, mirror: false, stand: true, carry: add(M, -0.2, 1.08, 0) } })],
      subjects: [["the mother", head(M), 0.25], ["the father", head(D), 0.25]], likeOk: ["dad's body"] }; },
  // and gave birth at the new one.: the same cream house set down at its new lot on the town's south side, seen from low at its
  // corner; in front of it on the new ground the father holds the baby wrapped in blue, the mother beside him, both beaming
  birth: (s, f) => { const hp = Tw(18, 0, -128), D = add(hp, 3.3, 0, -7.4), M = add(hp, 2.4, 0, -7.2);
    const cam = move({ pos: add(hp, 6.0, 1.45, -10.9), look: add(hp, 2.8, 1.25, -7.0), fov: 46 }, { pos: add(hp, 5.8, 1.45, -10.7), look: add(hp, 2.8, 1.25, -7.0), fov: 46 }, f, s.a, s.b);
    const H = held(cam, D, "baby", 1.02);
    // (round 7 g03: the near ground under their feet was one flat smooth green gradient: a short mown lawn (the shared grass,
    // 0.38 high) now grows on it from the porch's front edge out past the lens)
    return { light: "town", dof: 0.05, focus: H.card.p, cam, flatSun: true, cards: [H.card], grips: H.grips, lawn: hp[2] - 5.3,
      houses: [{ kind: 0, p: hp, crop: true }],
      people: [P("dad", D, "beam", 0, { hw: H.hw }), P("mom", M, "beam", 0.5)],
      subjects: [["the father", head(D), 0.25], ["the mother", head(M), 0.25], ["the baby", H.card.p, 0.05]] }; },
  // Minnesota's historical society calls those stories legends.: the society's reading room, shelves of books; from a little
  // above and close, the historian behind the reading table holds an open history book up for us; stacks of old books and a
  // green reading lamp on the table in front of her
  legend: (s, f) => { const Hs = Rm(0.4, 0, 1.95);
    const cam = orbit(s, f, Rm(0.4, 0, 1.5), 2.95, -12, 4, 1.8, 1.76, 46, 1.32);
    const H = held(cam, Hs, "book", 1.1);
    return { light: "archive", dof: 0.05, focus: H.card.p, cam, cards: [H.card], grips: H.grips,
      people: [P("historian", Hs, "smile", 0, { heading: PI, hw: H.hw })],
      subjects: [["the historian", head(Hs), 0.25], ["the book", H.card.p, 0.05]] }; },
  // But moving the town didn't save the old one.: from out over the pit, looking back at the north end's rim: a father and mother
  // stand at the very edge in front of their house, left behind, the rest of the north end gone round them; the cut rock wall
  // drops away right under their feet
  // (round 4 g03: no couple up close any more (north and labor are that picture): the old town's last row of houses left
  // standing at the rim, the rock benches dropping away right below them, a steam shovel on the first bench biting into the
  // rim under them; the camera hangs out over the pit and drifts in)
  save: (s, f) => {
    // (round 5 g03: the camera hangs below the rim, out over the pit, and looks across at the cut wall under the houses, so
    // the wall's rounded rock fills the lower half down to the bottom edge, no foreshortened bench floor or boulder there)
    // (round 6 g03: the house and camera moved 14 m west along the rim, to a straight stretch of wall: at x -3 a rock spur
    // under the house ran out toward the camera as a faceted rib on the left; the camera 13 m nearer, so no bench floor (the
    // pale haze in the bottom corners) shows below the wall)
    const cam = move({ pos: Tw(-18.2, -2.2, 93), look: Tw(-17.6, -1.2, 66), fov: 46 }, { pos: Tw(-18.0, -2.3, 92), look: Tw(-17.6, -1.3, 66), fov: 46 }, f, s.a, s.b);
    return { light: "town", dof: 0, cam, shadowR: 90, flatSun: true, sun: [0.3, 0.75, 0.6], northGone: true, southGone: true,
      // (round 5 g04: only the one house at the rim; its neighbours on either side were each cut in half by the frame edges)
      houses: [{ kind: 4, p: Tw(-17, 0, 64), yaw: PI, logs: false, name: "a house left behind" }],
      subjects: [["the house at the rim", Tw(-17, 4, 60), 9]], likeOk: ["a house left behind"], crop: ["a house left behind"] }; },
  // The company came back for what was left of North Hibbing, bought it up and cleared it.: on the main street's edge the agent
  // counts banknotes into an owner's hand; behind them the lots stand cleared to their old stone foundations and stacked boards;
  // the camera rises and pulls back over the cleared north end, the pit all round it
  bought: (s, f) => { const O = Tw(-6.95, 0, 49.3), A = Tw(-6.0, 0, 50.0);
    const c0: Cam = { pos: Tw(-2.9, 1.45, 44.0), look: Tw(-10.2, 2.1, 55.8), fov: 46, roll: 0 };
    const k2 = smooth(clamp01((u01(s, f) - 0.55) / 0.45));
    const cam: Cam = { pos: L3(c0.pos, Tw(6, 16, 26), k2), look: L3(c0.look, Tw(-8, 0, 52), k2), fov: 46, roll: 0 };
    const S2 = swap(c0, A, O, "money", 1.3);
    const lots: [number, number][] = [[-12.5, 56], [-27.5, 56], [-42.5, 56], [12.5, 56], [27.5, 56], [-12.5, 30], [-27.5, 30], [12.5, 30], [27.5, 30], [-12.5, 17], [12.5, 17], [-27.5, 17]];
    return { light: "town", dof: 0, cam, northGone: true, cards: [S2.card], grips: [S2.a, S2.b], ruins: lots.map(([x, z]) => Tw(x, 0, z)), flatSun: true,
      people: [P("agent", A, "smile", -0.4, { hw: [S2.a], extra: true }), P("farmer", O, "weary", 0.4, { hw: [S2.b], extra: true })],
      subjects: f < s.a + 30 ? [["the agent", head(A), 0.25], ["the owner", head(O), 0.25]] : [] }; },
  // Today part of old Hibbing lies inside the Hull-Rust mine,: today, from high over the old town site: two of old North
  // Hibbing's streets, broken paving between kerbs, the stone foundations of its houses in rows on the grass, run north and stop
  // dead at the rim; beyond, the pit's rough rock benches step down where the rest of the town stood
  hullrust: (s, f) => { const cam = move({ pos: Td(-86, 100, -88), look: Td(-28, -10, -170), fov: 50 }, { pos: Td(-80, 95, -95), look: Td(-28, -10, -172), fov: 50 }, f, s.a, s.b);
    // (round 7 g03: no boulders on the benches or against the walls and no rubble down the faces (noTalus; the lip rubble goes with the Mine View);
    // the street ends' broken paving lies in a heap on the bench floor below them; the haul truck stands on a flat bench)
    return { light: "today", dof: 0, cam, shadowR: 300, flatSun: true, sun: [-0.4, 0.75, 0.6], noMineView: true, noTalus: true }; }, // (round 5 g04: the Mine View's pad was cut by the right edge)
  // a pit people call the Grand Canyon of the North.: from over the rim, looking across the canyon's depth, bench under bench
  // through the haze to the far wall and the pines on its rim; a giant haul truck on a bench below us for scale, more far down
  canyon: (s, f) => { const cam = move({ pos: Td(50, 34, -160), look: Td(205, -22, -40), fov: 52 }, { pos: Td(57, 22, -146), look: Td(205, -18, -40), fov: 52 }, f, s.a, s.b);
    return { light: "canyon", dof: 0, cam, shadowR: 300, flatSun: true }; },
  // You can stand at the edge and look down at where part of Hibbing: from above and behind a visitor at the Mine View's railing,
  // looking past his shoulder and DOWN the drop: the rim falls away just beyond the rail, bench under bench to the pit floor, a
  // haul truck far below; he leans on the rail looking down, pointing, a coin viewer on its post beside him and a bench
  // on the paving behind him
  view: (s, f) => { const T = Td(-1.0, 0.08, VIEW.z + 0.7);
    const cam = move({ pos: Td(-1.95, 3.4, VIEW.z - 1.75), look: Td(3, -10.0, VIEW.z + 17), fov: 50 }, { pos: Td(-1.9, 3.35, VIEW.z - 1.65), look: Td(3, -10.2, VIEW.z + 17), fov: 50 }, f, s.a, s.b);
    return { light: "today", dof: 0, cam, flatSun: true,
      fg: [{ kind: "viewer", p: Td(-1.65, 0.08, VIEW.z + 1.0), yaw: 0 }],
      people: [P("tourist", T, "beam", 0, { y0: 0.08, heading: 0.2, headTilt: 0.35, hw: [Td(-0.55, 1.18, VIEW.z + 1.6)], extra: true })],
      subjects: [["the visitor", head(T), 0.25]] }; },
  // used to be. Would you have moved?: the visitor turns to us at the railing, smiling, the pit behind him (the end card: the
  // mascot walks in at the left and smacks Subscribe; the visitor framed low so the card clears his hat)
  // (round 5 g05: the visitor stands 0.17 m further along the rail, toward screen left, so his hat brim stays left of the
  // Like/Share column, x 84 %)
  end: (s, f) => { const T = Td(-1.43, 0.08, VIEW.z - 0.6);
    const cam = move({ pos: Td(-1.05, 1.75, VIEW.z - 6.4), look: Td(-1.0, 1.68, VIEW.z + 2), fov: 46 }, { pos: Td(-1.2, 1.75, VIEW.z - 6.0), look: Td(-1.15, 1.68, VIEW.z + 2), fov: 46 }, f, s.a, s.b);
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
/** crews: how far the two workmen lean in over their pry bars (card roll, radians; negative leans toward screen right) */
const CREW_LEAN = -0.24;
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
