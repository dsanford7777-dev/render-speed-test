// Plymouth Rock: every shot's camera, cast and props, frame by frame. Cuts come from the narration (timeline.ts) and sit on
// caption group starts, so re-timing the voice re-times the shots. Sets are in place.ts; in each, cameras mostly sit on the -z
// side looking toward +z (world +x is screen LEFT). The 400-pound doorstep piece was cut off by the 1867 canopy's builders: no
// souvenir hunter is ever shown taking it.
import type { Expr } from "../bridge/toon";
import { V3, FPS, Sh, Tn, Rm, groundY, SetKey, ROCK, CANOPY, POLE, HALL, HOUSE, DESK, rockY } from "./place";
import { TOTAL, words, wordAt } from "./timeline";
import { groupWords } from "../shared/capgroup";
import { SHAKE } from "../shared/shake";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
/** shore / shoreG: the beach in sun or under a grey sky; town: the square, the road and Pilgrim Hall; study: the room */
export type Light = "shore" | "shoreG" | "town" | "study";

/** the captions' tidy grouping (shared/capgroup.ts) and the phrases it must never split */
export const CAP_TIDY = { size: 55, width: 690, keep: ["plymouth rock", "william bradford", "edward winslow", "121 years", "thomas faunce", "church elder", "liberty pole", "pilgrim hall", "400-pound chunk", "town square", "60 years later", "260 years", "teams of oxen", "split in two"] };
export const GROUPS = groupWords(words(), [], FPS, CAP_TIDY);
export const GROUP_STARTS = GROUPS.map((g) => Math.ceil(g.s * FPS));
const snap = (f: number) => (f === 0 ? 0 : GROUP_STARTS.reduce((b, g) => (Math.abs(g - f) < Math.abs(b - f) ? g : b), GROUP_STARTS[0]));
/** the caption group that starts with these words (its first frame; -1 if none, never throws: Root imports every comp) */
const G = (head: string) => { const h = head.toLowerCase(); const g = GROUPS.find((x) => x.ws.map((w) => w.w.toLowerCase().replace(/[^\w'$-]/g, "")).join(" ").startsWith(h)); if (!g) return -1; return Math.ceil(g.s * FPS); };

// every cut on a caption group's start (no shot under 45 frames)
const W = (seg: number, w: string) => snap(wordAt(seg, w));
const CUTS: [string, number][] = [
  ["hookA", 0],                   // Plymouth Rock, where the Pilgrims supposedly stepped ashore...
  ["hookB", W(0, "except")],      // except not one Pilgrim ever wrote it down.
  ["twomen", W(1, "You")],        // You see, the two men who wrote about the landing,
  ["names", W(1, "William")],     // William Bradford and Edward Winslow, never mention a rock.
  ["stone", W(2, "For")],         // For 121 years, it was just a stone.
  ["wharf", W(3, "Then")],        // Then, in 1741, a wharf was planned right on top of it.
  ["elder", W(4, "So")],          // So a church elder in his nineties, Thomas Faunce,
  ["carried", W(4, "was")],       // was carried down in a chair.
  ["said", W(5, "He")],           // He said his father had told him this was the Pilgrims' landing rock. Then he wept over it.
  ["oxen", W(7, "In")],           // In 1774, patriots brought teams of oxen to haul it to the town square.
  ["lift", W(8, "But")],          // But as they lifted it, the rock split in two.
  ["sign", W(9, "Some")],         // Some took it as a sign: the colonies would split from Britain too.
  ["bottom", W(10, "The")],       // The bottom half stayed on the shore; the top
  ["pole", G("half went")],    // half went to the square, under a liberty pole.
  ["parade", W(11, "60")],        // 60 years later, the top half was paraded to Pilgrim Hall,
  ["fell", W(11, "and")],         // and the story goes it fell off the cart.
  ["chip", W(12, "Souvenir")],    // Souvenir hunters chipped at both halves with hammers.
  ["doorstep", W(13, "One")],     // One 400-pound chunk became a doorstep.
  ["back", W(14, "In")],          // In 1880, the top half was hauled back
  ["reunite", W(14, "and")],      // and reunited with the bottom on the shore.
  ["carve", W(15, "And")],        // And they carved a date into it: 1620.
  ["after", W(16, "260")],        // 260 years after the landing.
  ["end", W(17, "So")],           // So did a Pilgrim ever really step on it? What do you think? (the end card)
];
export const SHOTS: ShotDef[] = CUTS.map(([g, a]) => [g, snap(a)] as [string, number]).map(([g, a], i, L) => ({ id: i + 1, g, a, b: i === L.length - 1 ? TOTAL : L[i + 1][1], k: "3d" as const }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type Person3 = { who: string; p: V3; expr: Expr; look?: number; headTilt?: number; facing?: -1 | 0 | 1; wave?: number; low?: boolean; extra?: boolean;
  march?: number; hw?: V3[]; s?: number; tilt?: number; mode?: "stand" | "sit" | "kneel" | "kneel2";
  /** draw a skin-coloured hand (ink ring) on the card at each `hw` point */
  skinHands?: boolean;
  lean?: number; eyes?: number; seated?: boolean; air?: boolean; noCast?: boolean; onBoard?: boolean; y0?: number;
  /** the way they face (a yaw: 0 = +z); set it for anyone a camera could get behind */
  heading?: number;
  /** in profile: walking (phase) or standing (stand) or seated (sit); mirror = facing -x; carry = hands out to a point */
  side?: { phase: number; mirror: boolean; stride?: number; carry?: V3; carry2?: V3; stand?: boolean; point?: V3; sit?: boolean; kneel?: boolean } };
/** papers: a letter, the open book (Bradford's history), the wharf plan */
export type CardKind = "letter" | "book" | "plan";
export type Card = { kind: CardKind; p: V3; spin: number; s: number; flat?: boolean; wall?: boolean };
export type St3 = {
  light: Light;
  /** switch the sun's shadow map off for this picture (no shadow-box wedges, no hard shadow slashes) */
  flatSun?: boolean;
  /** raise the harbour by this many metres for this picture (the shallows lap the Rock) */
  waterUp?: number;
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number; sun?: V3;
  people?: Person3[]; subjects?: [string, V3, number][];
  cards?: Card[];
  /** hands on a held card: ink dots at these points (the holder's hands end there too) */
  grips?: V3[];
  /** things that must be whole in frame or fully out (name, min corner, max corner) */
  wholes?: [string, V3, V3][];
  /** the 1867 canopy round the Rock is standing (1880 on) */
  canopy?: boolean;
  /** the room's lamp (the candle's light) at this point */
  lampAt?: V3;
  fg?: { kind: string; p: V3; yaw?: number; w?: number; s?: number; tilt?: number; roll?: number }[];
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
export const CARD_W: Record<CardKind, number> = { letter: 0.216, book: 0.4, plan: 0.43 };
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
const SG = (x: number, z: number): V3 => gnd("shore", Sh(x, 0, z));
/** the standard framing for a standing figure (or a pair's middle) at p: camera d m in front (-z), `side` m to screen left,
 *  `up` m up, aimed so the feet land near 87 %; a push of `push` m in */
const std = (s: { a: number; b: number }, f: number, p: V3, side = 0, d = 4, push = 0.35, ly = 1.26, up = 1.5): Cam => {
  const a: Shot = { pos: add(p, side, up, -d), look: add(p, side * 0.25, ly, 0) };
  const b: Shot = { pos: add(a.pos, 0, 0, push), look: a.look };
  return move(a, b, f, s.a, s.b); };
const yawTo = (p: V3, c: Cam) => Math.atan2(c.pos[0] - p[0], c.pos[2] - p[2]);
void yawTo; void HOLD;
/** the Rock in its bed on the shore (the point under its middle) and its top */
const R0: V3 = Sh(ROCK.x, rockY(), ROCK.z);
const RTOP = R0[1] + 1.12; // the Rock's flat top (pprops.ts)
/** the Rock's whole box (for "whole or out") */
const rockBox = (p: V3 = R0, h = ROCK.h): [string, V3, V3] => ["the Rock", add(p, -ROCK.l / 2 - 0.1, 0, -ROCK.d / 2 - 0.1), add(p, ROCK.l / 2 + 0.1, h, ROCK.d / 2 + 0.1)];
const TOPH = ROCK.h - ROCK.cut;
const canopyBox: [string, V3, V3] = ["the canopy", Sh(CANOPY.x - CANOPY.w / 2 - 0.3, -0.6, CANOPY.z - CANOPY.w / 2 - 0.3), Sh(CANOPY.x + CANOPY.w / 2 + 0.3, CANOPY.h + 2.95, CANOPY.z + CANOPY.w / 2 + 0.3)];
const hallBox: [string, V3, V3] = ["Pilgrim Hall", Tn(HALL.x - HALL.w / 2 - 0.3, 0, HALL.z - 0.6), Tn(HALL.x + HALL.w / 2 + 0.3, HALL.h + 0.3, HALL.z + HALL.d)];
void canopyBox; void hallBox; void POLE; void HOUSE; void DESK; void TOPH;

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // Plymouth Rock, where the Pilgrims supposedly stepped ashore...: the Rock at the waterline with the shallows lapping it; a
  // Pilgrim (capotain hat, white falling collar) steps up onto it, walking toward us; low camera so the rock's foot, the wet sand
  // and the shallows fill the bottom fifth (pill PLYMOUTH ROCK)
  hookA: (s, f) => { const u = u01(s, f), Pg: V3 = [R0[0] + 0.2, RTOP - 0.02, R0[2] + 0.25 - 0.35 * u];
    const cam = move({ pos: Sh(2.4, 2.4, 1.4), look: Sh(0.1, 1.05, 8.4) }, { pos: Sh(2.3, 2.4, 1.8), look: Sh(0.1, 1.05, 8.4) }, f, s.a, s.b);
    return { light: "shore", dof: 0.01, focus: R0, cam, waterUp: 0.2,
      people: [P("pilgrim", Pg, "smile", 0.2, { heading: PI, march: ph(f, 0.04), y0: Pg[1] - groundY("shore", Pg[0], Pg[2]) })],
      fg: [{ kind: "rock", p: R0 }, { kind: "pebbles", p: SG(-0.3, 3.5), w: 3, s: 1.1 }, { kind: "pebbles", p: SG(1.0, 4.5), w: 4, s: 1.1 }, { kind: "pebbles", p: SG(-1.2, 5.3), w: 5, s: 1.1 }],
      wholes: [rockBox()], crop: ["the Rock"], likeOk: ["the Rock"],
      subjects: [["the Rock", add(R0, 0.7, 1.14, -0.5), 0.3], ["the Pilgrim", head(Pg), 0.25]] }; },
  // ...except not one Pilgrim ever wrote it down.: by candlelight William Bradford, side-on at the oak table, writing in his book
  hookB: (s, f) => { const Bd = Rm(0, 0.48, 2.7), wr = 0.03 * Math.sin((f - s.a) * 0.6);
    // a low, close camera over the table's front so the desk fills the bottom of the picture (no bare floor); both hands are in Bradford's own plane (z 2.69), so each
    // drawn sleeve ends exactly at its dot: the right hand holds the quill up at his chest, the left rests on the table's far edge
    const cam = move({ pos: Rm(0.3, 1.3, -0.3), look: Rm(0.0, 1.0, 2.5) }, { pos: Rm(0.28, 1.28, -0.15), look: Rm(0.0, 1.0, 2.5) }, f, s.a, s.b);
    const qh = Rm(-0.24, 1.0 + wr, 2.69), lh = Rm(0.3, 0.8, 2.69);
    return { light: "study", lampAt: Rm(-0.6, 1.4, 1.6), dof: 0.03, focus: head(Bd, 1.1), cam,
      people: [P("bradford", Bd, "nervous", 0, { heading: PI, mode: "sit", seated: true, headTilt: 0.12, hw: [lh, qh], y0: 0.48 })], grips: [lh, qh],
      fg: [{ kind: "rug", p: Rm(0, 0, 1.2), w: 2.6 }, { kind: "chair", p: Rm(0, 0, 2.8), yaw: 0 }, { kind: "desktop", p: Rm(DESK.x, DESK.y, DESK.z), w: 1 }, { kind: "quill", p: add(qh, 0, 0.0, 0.0), roll: 0.45 }],
      subjects: [["Bradford", head(Bd, 1.1), 0.25], ["the book", Rm(-0.1, DESK.y + 0.03, DESK.z + 0.05), 0.05]] }; },
  // You see, the two men who wrote about the landing,: Bradford and Winslow stand side by side in the study, Bradford with his
  // open book held up, Winslow with a written sheet
  twomen: (s, f) => { const Bd = Rm(1.0, 0.44, 1.85), Ws = Rm(1.1, 0, 2.7), wr = 0.03 * Math.sin((f - s.a) * 0.5);
    // both in profile facing the table, from the room's corner: Bradford seated at the oak table's end, writing; Winslow standing close behind him with a quill over the page
    // (hands at the page); two different depths, a high camera, the rug under the table filling the bottom
    const cam = move({ pos: Rm(-1.3, 1.65, -1.7), look: Rm(0.55, 0.95, 2.2) }, { pos: Rm(-1.2, 1.65, -1.4), look: Rm(0.55, 0.95, 2.2) }, f, s.a, s.b);
    const b1 = Rm(0.5, 0.9 + wr, 1.85), b2 = Rm(0.38, 0.88, 1.9), w1 = Rm(0.62, 1.08 - wr, 2.7), w2 = Rm(0.56, 1.04, 2.7);
    return { light: "study", lampAt: Rm(0, 2.4, -0.5), dof: 0.03, focus: head(Bd, 1.1), cam,
      people: [P("bradford", Bd, "smile", 0, { side: { phase: 0, mirror: true, sit: true, carry: b1, carry2: b2 } }), P("winslow", Ws, "smile", 0, { side: { phase: 0, mirror: true, stand: true, carry: w1, carry2: w2 } })],
      fg: [{ kind: "rug", p: Rm(0.2, 0, 0.3), w: 2.8 }, { kind: "chair", p: Rm(1.03, 0, 1.85), yaw: PI / 2 }, { kind: "desktop", p: Rm(DESK.x, DESK.y, DESK.z), w: 1 }, { kind: "quill", p: add(b1, 0, 0, 0), roll: 0.3 }, { kind: "quill", p: add(w1, 0, 0, 0), roll: 0.3 }],
      subjects: [["Bradford", head(Bd, 1.1), 0.25], ["Winslow", head(Ws, 1.58), 0.25]] }; },
  // William Bradford and Edward Winslow, never mention a rock.: a different picture from the two-shot before it: the camera on the
  // far side of the room looking at the leaded window, the two men standing in front of its bright panes at different depths
  // (Bradford near on the left, Winslow farther on the right), each searching his own paper and shaking his head (pills
  // WILLIAM BRADFORD, EDWARD WINSLOW)
  names: (s, f) => { const Bd = Rm(1.3, 0, 0.0), Ws = Rm(2.25, 0, 0.72);
    const cam = move({ pos: Rm(-2.1, 0.95, 0.3), look: Rm(1.8, 1.2, 0.3) }, { pos: Rm(-1.9, 0.95, 0.3), look: Rm(1.8, 1.2, 0.3) }, f, s.a, s.b);
    const hb = held(cam, Bd, "book", 1.0), hw = held(cam, Ws, "letter", 1.0);
    const shake = Math.sin((f - s.a) * 0.35) * 0.08;
    return { light: "study", lampAt: Rm(-1.4, 2.4, 0.5), dof: 0.03, focus: head(Bd), cam,
      people: [P("bradford", Bd, "nervous", -0.3 + shake, { heading: -PI / 2 + 0.3, hw: hb.hw }), P("winslow", Ws, "nervous", 0.3 - shake, { heading: -PI / 2 - 0.3, hw: hw.hw })], cards: [hb.card, hw.card], grips: [...hb.grips, ...hw.grips],
      subjects: [["Bradford", head(Bd), 0.25], ["Winslow", head(Ws), 0.25]] }; },
  // For 121 years, it was just a stone.: the Rock on the sand, ignored: a fisherman strolls past with his rod, gulls on the sand, stones
  // at our feet (pill 121 YEARS)
  stone: (s, f) => { const u = u01(s, f), fx = -0.4 - 0.9 * u, Fi = SG(fx, 5.3), pf = ph(f, 0.05);
    const cam = move({ pos: Sh(-2.4, 1.15, 1.6), look: Sh(0.1, 0.55, 8.3) }, { pos: Sh(-2.1, 1.15, 1.9), look: Sh(0.1, 0.55, 8.3) }, f, s.a, s.b);
    // a fisherman strolls past the Rock with his fish bucket, not giving it a glance; gulls on the sand, stones at our feet
    const bk = add(Fi, 0.12, 0.82, 0);
    return { light: "shoreG", dof: 0.01, focus: R0, cam: { ...cam, fov: 60 },
      people: [P("fisher", Fi, "smile", 0, { side: { phase: pf, mirror: true, stride: 0.6, carry: bk, carry2: bk } })],
      fg: [{ kind: "rock", p: R0 }, { kind: "bucket", p: add(bk, 0, 0, 0) }, { kind: "pebbles", p: SG(-0.9, 2.7), w: 1 }, { kind: "pebbles", p: SG(1.2, 2.9), w: 2 },
        { kind: "gull", p: SG(-1.65, 3.7), yaw: 1.2 }, { kind: "gull", p: SG(-1.0, 4.6), yaw: -0.8 }, { kind: "gull", p: add(R0, -0.9, 1.02, 0.1), yaw: 0.3 }],
      wholes: [rockBox()], crop: ["the Rock"], likeOk: ["the Rock"],
      subjects: [["the Rock", add(R0, -0.8, 0.75, -0.6), 0.3], ["the fisherman", head(Fi, 1.55), 0.25]] }; },
  // Then, in 1741, a wharf was planned right on top of it.: two townsmen beside the Rock, one holding up the wharf plan, the other
  // pointing at the Rock; survey stakes in the sand in front of it, squared timbers stacked near us (pill 1741 / wharf planned)
  wharf: (s, f) => { const T1 = SG(-1.25, 5.3), T2 = SG(0.6, 5.3);
    const cam = move({ pos: Sh(-0.75, 1.3, 0.1), look: Sh(-0.75, 0.35, 8.2) }, { pos: Sh(-0.75, 1.3, 0.4), look: Sh(-0.75, 0.35, 8.2) }, f, s.a, s.b);
    const h = held(cam, T2, "plan", 0.85);
    return { light: "shore", flatSun: true, dof: 0.01, focus: head(T1), cam: { ...cam, fov: 60 },
      people: [P("town1", T1, "smile", 0.4, { heading: PI + 0.4, side: { phase: 0, mirror: false, stand: true, point: add(R0, 0.6, 0.9, -0.9) } }), P("town2", T2, "smile", -0.3, { heading: PI - 0.3, hw: h.hw })], cards: [h.card], grips: h.grips,
      fg: [{ kind: "rock", p: R0 }, { kind: "stakes", p: SG(0.0, 6.6), yaw: 0 }, { kind: "stakes", p: SG(-0.2, 3.3), yaw: 0.2, s: 0.8 }, { kind: "timbers", p: SG(0.35, 2.7), yaw: 0.45, w: 1.9, s: 0.7 }, { kind: "pebbles", p: SG(-1.2, 2.2), w: 3 }, { kind: "pebbles", p: SG(-0.3, 1.6), w: 6, s: 1.2 }, { kind: "pebbles", p: SG(1.1, 2.0), w: 9, s: 1.1 }],
      wholes: [rockBox()], crop: ["the Rock"],
      subjects: [["the townsman", head(T1), 0.25], ["the plan", h.card.p, 0.05], ["the Rock", add(R0, -0.5, 0.7, -0.9), 0.3]] }; },
  // So a church elder in his nineties, Thomas Faunce,: close on old Elder Faunce in his carrying chair, held up on its poles
  // (pill THOMAS FAUNCE / church elder)
  elder: (s, f) => { const C = SG(6.0, 3.0), up = 0.22, Fc: V3 = add(C, 0, up + 0.56, -0.02);
    const cam = std(s, f, add(C, 0, up, 0), 0.15, 3.0, 0.2, 1.05, 1.45);
    return { light: "shore", flatSun: true, dof: 0, focus: head(Fc, 1.1), cam,
      people: [P("faunce", Fc, "tender", 0, { heading: PI, mode: "sit", seated: true, hw: [add(C, 0.25, up + 0.8, -0.22), add(C, -0.25, up + 0.8, -0.22)], y0: up + 0.56 })],
      fg: [{ kind: "sedan", p: add(C, 0, up, 0) }],
      subjects: [["Faunce", head(Fc, 1.1), 0.25]] }; },
  // ...was carried down in a chair.: side-on down the beach, two men carry him in the chair by its poles toward the water
  carried: (s, f) => { const u = u01(s, f), x = 6.6 - 1.4 * u, z = 4.4, C = SG(x, z), up = 0.6, Fc: V3 = add(C, 0.05, up + 0.5, 0), p2 = ph(f, 0.05), hy = up + 0.32; // hy: the poles' height
    const F0 = SG(x - 1.58, z), B0 = SG(x + 1.58, z); // each bearer stands between the poles beyond its end, a hand on each (poles at z +-0.38, ends at x -+1.3)
    const cam = { ...move({ pos: Sh(x - 0.75, 1.0, z - 10.6), look: Sh(x - 0.45, 1.0, z) }, { pos: Sh(x - 0.65, 1.0, z - 10.0), look: Sh(x - 0.45, 1.0, z) }, f, s.a, s.b) };
    return { light: "shore", flatSun: true, dof: 0.01, focus: head(Fc), cam,
      people: [P("faunce", Fc, "tender", 0, { side: { phase: 0, mirror: true, sit: true } }),
        P("bearer1", F0, "set", 0, { side: { phase: p2, mirror: true, stride: 0.6, carry: add(F0, 0.3, hy, -0.38), carry2: add(F0, 0.3, hy, 0.38) } }),
        P("bearer2", B0, "set", 0, { side: { phase: (p2 + 0.5) % 1, mirror: true, stride: 0.6, carry: add(B0, -0.3, hy, -0.38), carry2: add(B0, -0.3, hy, 0.38) } })],
      fg: [{ kind: "sedan", p: add(C, 0, up, 0), yaw: PI / 2 }, { kind: "pebbles", p: SG(x - 0.5, z - 5.2), w: 4 }, { kind: "pebbles", p: SG(x + 1.0, z - 6.4), w: 7 }, { kind: "pebbles", p: SG(x - 0.4, z - 7.7), w: 13, s: 1.2 }],
      subjects: [["Faunce", head(Fc), 0.25], ["the front bearer", head(F0), 0.25], ["the back bearer", head(B0), 0.25]] }; },
  // He said his father had told him this was the Pilgrims' landing rock. Then he wept over it.: the chair set down at the Rock's
  // end; Faunce points at it as he tells them, a townsman and a woman listening; the camera arcs in to him as he weeps, a hand
  // on the stone
  said: (s, f) => { const C = SG(0.7, 3.9), Fc: V3 = add(C, 0, 0.56, -0.24), wept = f >= G("then he"); // the card sits 0.22 m in front of the chair so the chair's back stays behind his arm
    // Faunce's chair set down in the foreground, the Rock whole behind him across the shore; he turns to it and points at it as he
    // tells them, then, weeping, lays his hand on his heart
    const cam = { ...move({ pos: Sh(0.4, 1.15, 0.3), look: Sh(-0.3, 0.95, 8) }, { pos: Sh(0.7, 1.1, 0.75), look: Sh(-0.3, 0.95, 8) }, f, s.a, s.b), fov: 60 };
    const hand: V3 = wept ? add(Fc, -0.07, 0.4, -0.22) : add(Fc, -0.58, 0.42, 0);
    return { light: "shore", flatSun: true, dof: 0.01, focus: head(Fc, 1.1), cam, crop: ["the Rock"], likeOk: ["the Rock"],
      people: [P("faunce", Fc, wept ? "weep" : "talk", -0.9, { heading: PI + 0.5, mode: "sit", seated: true, hw: [hand], skinHands: true, y0: 0.56, headTilt: wept ? 0.12 : 0 })],
      fg: [{ kind: "rock", p: R0 }, { kind: "sedan", p: C, yaw: -0.5, w: 1 }, { kind: "pebbles", p: SG(0.8, 1.9), w: 3 }, { kind: "pebbles", p: SG(-1.8, 2.5), w: 6 }, { kind: "pebbles", p: SG(2.3, 3.1), w: 5 }, { kind: "pebbles", p: SG(-0.6, 4.6), w: 7 }],
      wholes: [rockBox()],
      subjects: [["Faunce", head(Fc, 1.1), 0.25], ["the Rock", add(R0, -0.7, 0.8, -0.85), 0.3]] }; },
  // In 1774, patriots brought teams of oxen to haul it to the town square.: patriots set screw jacks and a lever under the Rock
  // (pill 1774); then a whip to the yoked oxen, two pairs in a line, chained to the timber carriage waiting beside the Rock
  oxen: (s, f) => { const cut = innerCuts("oxen")[0], late = f >= cut;
    if (!late) { const u = u01({ a: s.a, b: cut }, f), X = 2.5 - 0.3 * u, Z = 4.4, p2 = ph(f, 0.05), D = SG(X - 0.8, Z - 1.75), hand = add(D, -0.45, 1.0, 0);
      // 1774: a patriot driver walks beside a yoked pair (its chain running back out of the picture to the carriage), side-on from a middle height, the Rock behind them
      const cam = move({ pos: Sh(1.9, 1.2, -5.4), look: Sh(1.5, 0.95, 6.0) }, { pos: Sh(1.85, 1.2, -5.1), look: Sh(1.45, 0.95, 6.0) }, f, s.a, cut);
      return { light: "shore", flatSun: true, dof: 0.01, focus: SG(X, Z), cam: { ...cam, fov: 60 }, crop: ["the Rock"], likeOk: ["the Rock"],
        people: [P("pat1", D, "smile", 0, { side: { phase: p2, mirror: true, stride: 0.6, carry: hand, carry2: add(hand, 0, -0.04, 0) } })],
        fg: [{ kind: "rock", p: R0 }, { kind: "oxen", p: SG(X, Z), yaw: PI, w: 9 }, { kind: "goad", p: add(hand, 0, -1.02, 0) },
          { kind: "pebbles", p: SG(2.4, -1.2), w: 3, s: 1.3 }, { kind: "pebbles", p: SG(-0.2, -0.9), w: 5, s: 1.3 }, { kind: "pebbles", p: SG(3.6, -0.6), w: 8, s: 1.2 }, { kind: "pebbles", p: SG(0.9, 0.3), w: 11, s: 1.1 }, { kind: "pebbles", p: SG(1.6, -1.8), w: 14, s: 1.4 }, { kind: "pebbles", p: SG(-1.2, 0.0), w: 17, s: 1.0 }, { kind: "pebbles", p: SG(2.9, 1.2), w: 20, s: 1.0 }],
        grips: [hand],
        wholes: [rockBox(), ["the team", SG(X - 2.1, Z - 1.1), add(SG(X + 1.5, Z + 1.1), 0, 2.0, 0)]],
        subjects: [["the driver", head(D, 1.55), 0.25], ["the team", add(SG(X - 0.4, Z), 0, 1.0, -0.8), 0.3], ["the Rock", add(R0, 0.4, 0.8, -0.7), 0.3]] }; }
    // late ("teams of oxen"): two yoked pairs in a line seen from in front and above (camera 2.8 m up), the lead pair near and large, the rear pair behind
    // it to the left, a heavy trace chain down each flank from yoke to yoke and on back out of the picture toward the load; pebbles and gulls on the sand
    // fill the foreground under them
    const X = -9, Z = 5.5;
    const cam = { ...move({ pos: Sh(-16.6, 2.8, 0.9), look: Sh(-7.4, 0.7, 6.5) }, { pos: Sh(-16.2, 2.7, 1.2), look: Sh(-7.5, 0.7, 6.5) }, f, cut, s.b), fov: 58 };
    return { light: "shore", dof: 0.01, focus: SG(X - 1.1, Z), cam,
      fg: [{ kind: "team", p: SG(X, Z), yaw: PI },
        { kind: "pebbles", p: SG(-12.6, 3.0), w: 4, s: 1.1 }, { kind: "pebbles", p: SG(-13.4, 3.6), w: 5, s: 1.1 }, { kind: "pebbles", p: SG(-12.0, 2.4), w: 7, s: 1.1 }, { kind: "pebbles", p: SG(-14.2, 3.2), w: 9, s: 1.1 }, { kind: "pebbles", p: SG(-11.4, 3.7), w: 11 },
        { kind: "gull", p: SG(-13.0, 3.3), yaw: 2.4 }, { kind: "gull", p: SG(-12.1, 3.0), yaw: 3.6 }],
      subjects: [["the lead ox", SG(X - 1.5, Z).map((v, i) => i === 1 ? v + 1.2 : v) as V3, 0.4], ["the lead yoke", SG(X - 1.1, Z).map((v, i) => i === 1 ? v + 1.45 : v) as V3, 0.3],
        ["the near chain", SG(X + 0.8, Z - 0.98).map((v, i) => i === 1 ? v + 0.95 : v) as V3, 0.2], ["the rear pair", SG(X + 2.45, Z - 0.65).map((v, i) => i === 1 ? v + 1.15 : v) as V3, 0.3]] }; },
  // But as they lifted it, the rock split in two.: the jacks raise the Rock off its bed; on "split" it breaks: the bottom drops
  // back into its bed, the top hangs on the jacks, tipped, a pale fresh break between; the patriots start back
  lift: (s, f) => { const SPL = G("split in"), sp = f >= SPL, k = smooth(clamp01((f - s.a) / Math.max(1, SPL - s.a))), th = 0.42 + 0.06 * k, Y = 0.43 + 0.2 * th, e = 0.043 + 0.135 * k, JS = 0.52;
    // the Rock is pried up out of its bed on its back edge, its front lip tipped up 0.5 m: two short screw jacks stand under that lip with their timber pads
    // pressed up against it (a jack's pad top = (0.88 + wind-out) x scale above the sand; the Rock's underside at the pad is 0.5 m up); a man kneels by the end of
    // each crank bar with both hands on it. On "split" the break opens: the top half tips further on its back edge, a pale wedge showing at the front
    const g = sp ? 0.1 * smooth(clamp01((f - SPL) / 8)) : 0, dl = sp ? 0.17 * smooth(clamp01((f - SPL) / 8)) : 0, cu = Math.cos(th), si = Math.sin(th);
    const J1 = gnd("shore", [R0[0] + 0.38, 0, R0[2] - 0.5]), J2 = gnd("shore", [R0[0] - 0.38, 0, R0[2] - 0.5]), by = (0.59 + e) * JS, M1 = gnd("shore", [J1[0] + 0.62, 0, J1[2] - 0.15]), M2 = gnd("shore", [J2[0] - 0.62, 0, J2[2] - 0.15]);
    const cam = { ...move({ pos: Sh(-0.2, 1.3, 1.0), look: Sh(0.0, 0.4, 8) }, { pos: Sh(-0.1, 1.25, 1.6), look: Sh(0.0, 0.4, 8) }, f, s.a, s.b), fov: 60 };
    const fg: St3["fg"] = sp ? [{ kind: "rockBot", p: add(R0, 0, Y, 0), tilt: th }, { kind: "rockTop", p: add(R0, 0, Y + (ROCK.cut + g) * cu, (ROCK.cut + g) * si), tilt: th + dl }] : [{ kind: "rock", p: add(R0, 0, Y, 0), tilt: th }];
    fg.push({ kind: "jack", p: J1, w: e, s: JS }, { kind: "jack", p: J2, yaw: Math.PI, w: e, s: JS }, { kind: "pebbles", p: SG(-0.3, 4.6), w: 3 }, { kind: "pebbles", p: SG(1.9, 3.8), w: 6 }, { kind: "pebbles", p: SG(-2.2, 4.0), w: 9 }, { kind: "pebbles", p: SG(0.2, 5.6), w: 12 });
    const h1: V3[] = [add(J1, 0.66 * JS, by, 0), add(J1, 0.9 * JS, by, 0)], h2: V3[] = [add(J2, -0.66 * JS, by, 0), add(J2, -0.9 * JS, by, 0)];
    return { light: "shore", dof: 0.01, focus: R0, cam, crop: ["the Rock"], likeOk: ["the Rock"],
      people: [P("pat1", M1, sp ? "shock" : "angry", 0.3, { mode: "kneel", hw: sp ? undefined : h1 }), P("pat3", M2, sp ? "shock" : "pained", -0.3, { mode: "kneel", hw: sp ? undefined : h2 })],
      grips: sp ? undefined : [...h1, ...h2],
      fg, wholes: [rockBox(R0, 2.3)],
      subjects: [["the Rock", add(R0, 0, 0.6, -0.85), 0.3], ["the first patriot", head(M1, 0.9), 0.25], ["the second patriot", head(M2, 0.9), 0.25]] }; },
  // Some took it as a sign: the colonies would split from Britain too.: eye level, a patriot at each side in front with a gap between them,
  // both pointing at the Rock behind: split open, its top half jacked up and tilted off the bottom half with a dark wedge between
  sign: (s, f) => { const P1 = SG(0.8, 4.4), P2 = SG(-0.8, 4.4);
    const cam = move({ pos: Sh(0.0, 2.4, -1.4), look: Sh(0.0, 0.9, 7.0) }, { pos: Sh(0.0, 2.35, -1.3), look: Sh(0.0, 0.95, 7.0) }, f, s.a, s.b);
    const br = add(R0, 0, ROCK.cut + 0.3, -0.9);
    return { light: "shore", flatSun: true, dof: 0.01, focus: R0, cam: { ...cam, fov: 55 },
      people: [P("pat1", P1, "grin", 0, { side: { phase: 0, mirror: true, stand: true, point: add(br, 0.35, 0, 0) } }), P("pat2", P2, "beam", 0, { side: { phase: 0, mirror: false, stand: true, point: add(br, -0.35, 0, 0) } })],
      fg: [{ kind: "rockBot", p: R0 }, { kind: "rockTop", p: add(R0, -0.35, ROCK.cut + 0.5, 0.05), roll: 0.3, tilt: -0.08 }, { kind: "jack", p: SG(1.1, 7.25), yaw: PI / 2, w: 0.28 }, { kind: "jack", p: SG(-1.45, 7.25), yaw: PI / 2, w: 0.28 },
        { kind: "pebbles", p: SG(0.0, 2.2), w: 5 }, { kind: "pebbles", p: SG(-1.8, 3.0), w: 2 }, { kind: "pebbles", p: SG(1.9, 2.7), w: 10 }],
      wholes: [rockBox(R0, ROCK.h + 0.8)], crop: ["the Rock"],
      subjects: [["the left patriot", head(P1), 0.25], ["the right patriot", head(P2), 0.25], ["the break", add(R0, 0, ROCK.cut + 0.3, -0.8), 0.3]] }; },
  // The bottom half stayed on the shore;: under a grey sky, low from the beach's east end looking west: the bottom half in its bed at the left, its pale
  // broken top toward us (left of 84 % and above 58 %), the carriage with the top half and the team in profile pulling away up the beach
  bottom: (s, f) => { const u = u01(s, f), sc = 0.7, pb = (x: number, z: number, w: number, k = 1.0): { kind: string; p: V3; w: number; s: number } => ({ kind: "pebbles", p: SG(x, z), w, s: k });
    // close from the beach's east end, looking along the Rock's length: the bottom half in its bed fills the middle (its pale broken top toward us), and far beyond it,
    // small, the carriage with the top half and the team in profile leaving along the shore toward the west
    const cam = move({ pos: Sh(5.1, 1.95, 7.4), look: Sh(0.0, 0.1, 8.25), fov: 62 }, { pos: Sh(5.0, 1.95, 7.5), look: Sh(0.0, 0.1, 8.25), fov: 62 }, f, s.a, s.b);
    const C = SG(-9.0 - 1.0 * u, 7.2), O = SG(-9.0 - 1.0 * u - 4.2 * sc, 7.2);
    return { light: "shoreG", flatSun: true, dof: 0.01, focus: R0, cam,
      fg: [{ kind: "rockBot", p: R0 }, { kind: "cart", p: C, yaw: PI, s: sc }, { kind: "rockChunk", p: add(C, 0, 0.77 * sc, 0), s: 0.9 * sc, yaw: PI }, { kind: "oxen", p: O, yaw: PI, s: sc },
        pb(3.6, 5.8, 4), pb(2.4, 6.6, 5), pb(3.0, 7.3, 7), pb(4.2, 6.8, 9), pb(1.9, 5.6, 11), pb(3.4, 9.0, 13), pb(2.0, 7.4, 15), pb(4.0, 5.2, 17)],
      wholes: [rockBox(R0, ROCK.cut + 0.1)], crop: ["the bottom half"], likeOk: ["the bottom half"],
      subjects: [["the bottom half", add(R0, 0.3, ROCK.cut, -0.2), 0.3], ["the carriage", add(C, 0, 1.2, 0), 0.3]] }; },
  // ...half went to the square, under a liberty pole.: the town square: the whole pole with its crosstree, striped flag and red liberty
  // cap in frame, the top half at its foot; a townsman points at the Rock, a woman sets her hands on it (pill LIBERTY POLE)
  pole: (s, f) => { const Rt = Tn(POLE.x - 0.3, 0, POLE.z - 0.55), A = Tn(2.15, 0, 9.4), Wm = Tn(-1.25, 0, 10.5), u = u01(s, f);
    const cam = move({ pos: Tn(0.1, 1.7, 1.0), look: Tn(0.0, 1.25, 10) }, { pos: Tn(0.0, 1.7, 1.5), look: Tn(0.0, 1.25, 10) }, f, s.a, s.b);
    const hw: V3[] = [add(Rt, -0.5, 0.6, 0.62), add(Rt, -0.8, 0.55, 0.55)];
    return { light: "town", flatSun: true, dof: 0.01, focus: Rt, cam: { ...cam, fov: 62 },
      people: [P("pat2", A, "smile", 0, { side: { phase: 0, mirror: true, stand: true, point: add(Rt, 1.0, 0.92, -0.45) } }), P("woman", Wm, "smile", 0, { heading: PI, hw })],
      fg: [{ kind: "rockChunk", p: Rt }, { kind: "cap", p: Tn(POLE.x, POLE.h + 0.22, POLE.z), s: 1.9 },
        { kind: "pebbles", p: Tn(0.6, 0, 4.0), w: 3 }, { kind: "pebbles", p: Tn(-1.4, 0, 5.2), w: 8 }],
      grips: hw,
      wholes: [["the Rock's top half", add(Rt, -1.8, 0, -1.0), add(Rt, 1.8, TOPH + 0.5, 1.0)], ["the pole", Tn(POLE.x - 0.4, 0, POLE.z - 0.3), Tn(POLE.x + 2.1, POLE.h + 0.9, POLE.z + 0.3)]], crop: ["the Rock's top half"],
      subjects: [["the top half", add(Rt, 0, TOPH, -0.3), 0.3], ["the townsman", head(A), 0.25], ["the woman", head(Wm), 0.25]] }; },
  // 60 years later, the top half was paraded to Pilgrim Hall,: July 4, 1834: from the road's side, an ox team draws the carriage with the
  // top half on it toward Pilgrim Hall (whole, far ahead); a drummer and a flag-bearer in top hats march behind it (pill PILGRIM HALL / 1834)
  parade: (s, f) => { const u = u01(s, f), cx = -34.8 - 1.2 * u, Z = 1.2, p2 = ph(f, 0.05), D = Tn(cx + 2.6, 0, Z - 0.9), F = Tn(cx + 2.9, 0, Z + 0.9);
    const cam = move({ pos: Tn(-26, 1.4, -7), look: Tn(-48.34, 0.3, 13.0) }, { pos: Tn(-26.8, 1.4, -6.6), look: Tn(-49.53, 0.3, 12.97) }, f, s.a, s.b);
    const drum: V3 = add(D, -0.3, 0.86, -0.1), dh: V3[] = [add(drum, -0.12, 0.3, 0.0), add(drum, 0.04, 0.3, 0.0)], fp: V3 = add(F, -0.36, 0, -0.1);
    return { light: "town", dof: 0.01, focus: head(D), cam: { ...cam, fov: 64 },
      people: [P("march1", D, "smile", 0, { side: { phase: p2, mirror: true, stride: 0.6, carry: dh[0], carry2: dh[1] } }), P("march2", F, "smile", 0, { side: { phase: (p2 + 0.5) % 1, mirror: true, stride: 0.6, carry: add(fp, 0, 1.02, 0), carry2: add(fp, 0, 1.42, 0) } })],
      fg: [{ kind: "cart", p: Tn(cx, 0, Z), yaw: PI }, { kind: "rockChunk", p: Tn(cx, 0.77, Z), s: 1.08 }, { kind: "oxen", p: Tn(cx - 3.9, 0, Z), yaw: PI },
        { kind: "drum", p: drum }, { kind: "flagp", p: fp }, { kind: "pebbles", p: Tn(cx + 2.4, 0, -2.6), w: 4 }, { kind: "pebbles", p: Tn(cx - 1.6, 0, -2.4), w: 9 }, { kind: "pebbles", p: Tn(cx - 5.2, 0, -2.5), w: 6 }, { kind: "pebbles", p: Tn(-28.6, 0, -4.4), w: 7 }, { kind: "pebbles", p: Tn(-30.2, 0, -3.5), w: 12 }, { kind: "pebbles", p: Tn(-27.0, 0, -5.4), w: 14 }],
      grips: [...dh, add(fp, 0, 1.02, 0), add(fp, 0, 1.42, 0)],
      wholes: [hallBox, ["the carriage", Tn(cx - 5.8, 0, Z - 1.3), Tn(cx + 1.6, 2.3, Z + 1.3)]], crop: ["Pilgrim Hall"],
      subjects: [["the carriage", Tn(cx, 1.2, Z - 0.8), 0.3], ["the drummer", head(D), 0.25], ["the flag-bearer", head(F), 0.25], ["Pilgrim Hall", Tn(HALL.x + HALL.w / 2 - 2, 4.5, HALL.z - HALL.d / 2), 1.0]] }; },
  // ...and the story goes it fell off the cart.: out on the open road (no building in view): the carriage stands stopped and tipped
  // (seen from behind, tongue away from us), the top half lying on the road beside it, one marcher pointing at it, the other with his
  // hands up; nobody stands in the chunk or in line with the tongue
  fell: (s, f) => { const cx = -96, Cz = 1.0, Rk = Tn(cx + 0.1, 0, Cz - 0.8), M1 = Tn(cx + 1.15, 0, Cz - 1.1), M2 = Tn(cx - 1.0, 0, Cz - 0.6);
    const cam = move({ pos: Tn(cx + 0.5, 1.0, Cz - 6.0), look: Tn(cx + 0.35, 0.2, Cz) }, { pos: Tn(cx + 0.45, 1.0, Cz - 5.7), look: Tn(cx + 0.35, 0.2, Cz) }, f, s.a, s.b);
    const hs: V3[] = [add(M2, 0.26, 1.28 + 0.04 * Math.sin((f - s.a) * 0.5), -0.05), add(M2, -0.26, 1.3 - 0.04 * Math.sin((f - s.a) * 0.5), -0.05)];
    return { light: "town", dof: 0.01, focus: head(M1), cam: { ...cam, fov: 56 },
      people: [P("march1", M1, "shock", 0.4, { side: { phase: 0, mirror: false, stand: true, point: add(Rk, 0.3, 0.5, -0.2) } }), P("march2", M2, "shock", -0.3, { heading: PI + 0.2, hw: hs })],
      fg: [{ kind: "cart", p: Tn(cx + 0.5, 0, Cz + 1.5), yaw: -1.3, w: 0.1 }, { kind: "rockChunk", p: Rk, s: 0.7, yaw: 1.0, roll: 0.22, tilt: 0.06 },
        { kind: "chips", p: add(Rk, 0.9, 0, -0.5) }, { kind: "pebbles", p: Tn(cx + 0.4, 0, Cz - 4.2), w: 3, s: 0.45 }, { kind: "pebbles", p: Tn(cx - 1.2, 0, Cz - 3.3), w: 6, s: 0.45 }, { kind: "pebbles", p: Tn(cx + 1.4, 0, Cz - 3.0), w: 9, s: 0.45 }, { kind: "pebbles", p: Tn(cx - 0.3, 0, Cz - 2.2), w: 12, s: 0.45 }, { kind: "chips", p: Tn(cx + 0.4, 0, Cz - 3.3) },
        { kind: "pebbles", p: Tn(cx - 1.0, 0, Cz - 4.9), w: 15, s: 0.8 }, { kind: "pebbles", p: Tn(cx + 0.9, 0, Cz - 5.0), w: 18, s: 0.8 }, { kind: "pebbles", p: Tn(cx - 0.1, 0, Cz - 4.2), w: 21, s: 0.7 }],
      grips: hs,
      wholes: [["the top half", add(Rk, -1.4, 0, -1.0), add(Rk, 1.4, 0.8, 1.0)], ["the carriage", Tn(cx - 0.6, 0, Cz + 0.2), Tn(cx + 1.6, 1.2, Cz + 3.1)]], crop: ["the top half", "the carriage"], likeOk: ["the top half", "the carriage"],
      subjects: [["the top half", add(Rk, 0, 0.5, -0.2), 0.7], ["the marcher", head(M1), 0.25], ["the marcher", head(M2), 0.25], ["the carriage", Tn(cx + 0.5, 1.0, Cz + 1.5), 0.3]] }; },
  // Souvenir hunters chipped at both halves with hammers.: first the top half on Pilgrim Hall's lawn (two hunters kneel at its ends,
  // hammer heads on its top, chips flying), then, on the inner cut ("chipped at both halves"), the bottom half in its bed on the shore, the same two
  chip: (s, f) => { const cut = innerCuts("chip")[0] ?? s.b, late = f >= cut, k = f - (late ? cut : s.a), SC = late ? 0.55 : 0.5;
    const hit = (ph: number) => Math.abs(Math.sin(k * 0.2756 + ph)), lift = (ph: number) => 0.34 * Math.pow(hit(ph), 2.2);
    const O = late ? SG(0, 8.2) : Tn(HALL.x, 0, HALL.z - 4.5), topY = late ? SC * ROCK.cut + 0.03 : 0.82 * SC * 0.8, gp = (p: V3): V3 => (late ? gnd("shore", p) : p);
    const cam: Cam = late ? move({ pos: add(O, 4.3, 2.2, -4.2), look: add(O, -0.3, 0.3, -0.5) }, { pos: add(O, 4.1, 2.2, -4.0), look: add(O, -0.3, 0.3, -0.5) }, f, cut, s.b)
      : move({ pos: add(O, -0.12, 0.9, -7.2), look: add(O, -0.12, 0.25, 0) }, { pos: add(O, -0.12, 0.9, -6.9), look: add(O, -0.12, 0.25, 0) }, f, s.a, cut);
    const Ps: { who: string; x: number; face: Expr; ph: number; sg: number }[] = late ? [{ who: "hunter", x: -0.72, face: "beam", ph: 0, sg: -1 }, { who: "lady", x: 0.72, face: "grin", ph: 0.5, sg: 1 }] : [{ who: "hunter", x: 0.72, face: "beam", ph: 0, sg: 1 }, { who: "lady", x: -0.72, face: "grin", ph: 0.5, sg: -1 }];
    const people: Person3[] = [], fg: NonNullable<St3["fg"]> = [], gr: V3[] = [];
    for (const q of Ps) { const Kp = gp(add(O, q.x, 0, -0.35)), C = add(O, q.x * 0.42, topY, -0.35), h = lift(q.ph), G = add(C, 0, 0.3 + h, -0.12);
      people.push(P(q.who, Kp, q.face, 0, { mode: "kneel", hw: [G] }));
      fg.push({ kind: "hammer", p: G, roll: q.sg > 0 ? -1.79 : -1.35 }); gr.push(G);
      if (hit(q.ph) < 0.4) fg.push({ kind: "chips", p: add(C, 0, 0.05, -0.1), w: 1 }); }
    fg.push(late ? { kind: "rockBot", p: O, s: SC } : { kind: "rockChunk", p: O, s: SC });
    if (late) for (const [dx, dz, w, k] of [[2.3, -1.9, 3, 1.3], [3.2, -2.7, 6, 1.4], [1.5, -3.0, 9, 1.2], [3.6, -1.1, 12, 1.1], [2.4, -3.6, 15, 1.5], [0.8, -2.2, 18, 0.9]]) fg.push({ kind: "pebbles", p: gp(add(O, dx, 0, dz)), w, s: k });
    fg.push({ kind: "chips", p: gp(add(O, 0.5, 0, -1.1)) }, { kind: "chips", p: gp(add(O, -0.7, 0, -0.9)) }, { kind: "chips", p: gp(add(O, 0.1, 0, -2.6)) },
      { kind: "pebbles", p: gp(add(O, 0.2, 0, -4.0)), w: 4, s: 0.5 }, { kind: "pebbles", p: gp(add(O, -1.4, 0, -3.1)), w: 7, s: 0.5 }, { kind: "pebbles", p: gp(add(O, 1.6, 0, -2.9)), w: 10, s: 0.5 }, { kind: "pebbles", p: gp(add(O, -0.6, 0, -2.0)), w: 13, s: 0.45 }, { kind: "pebbles", p: gp(add(O, 1.2, 0, -4.2)), w: 16, s: 0.5 },
      { kind: "pebbles", p: gp(add(O, -0.9, 0, -5.4)), w: 19, s: 0.8 }, { kind: "pebbles", p: gp(add(O, 0.7, 0, -5.6)), w: 22, s: 0.8 }, { kind: "pebbles", p: gp(add(O, -0.1, 0, -6.2)), w: 25, s: 0.8 }, { kind: "pebbles", p: gp(add(O, 1.5, 0, -6.0)), w: 28, s: 0.7 });
    return { light: late ? "shoreG" : "town", flatSun: true, dof: 0.01, focus: add(O, 0, 0.4, -0.3), cam: { ...cam, fov: 42 }, people, fg, grips: gr,
      wholes: [["the rock", add(O, -0.9, 0, -0.8), add(O, 0.9, 0.8, 0.8)]], crop: ["the rock"], likeOk: ["the rock"],
      subjects: [["the hunter", head(people[0].p, 1.0), 0.25], ["the lady", head(people[1].p, 1.0), 0.25], ["the rock", add(O, 0, topY, -0.35), 0.5]] }; },
  // One 400-pound chunk became a doorstep.: close and low on the Harlow house's front door: the doorstep is a rough block of the Rock's
  // own granite; the woman of the house stands on it in the doorway (pill 400 POUNDS); a worn path and a few chips lead to it
  doorstep: (s, f) => { const D = Tn(HOUSE.x, 0, HOUSE.z - 0.5), Hw: V3 = add(D, 0.0, 0.46, -0.08);
    // closer on the front door: the granite step is a broad block (1.6 x wide) at the foot of the door with the woman standing on it; plain dirt path, no loose stones
    const cam = move({ pos: Tn(HOUSE.x - 0.5, 0.85, HOUSE.z - 5.6), look: Tn(HOUSE.x, 0.92, HOUSE.z) }, { pos: Tn(HOUSE.x - 0.45, 0.85, HOUSE.z - 5.3), look: Tn(HOUSE.x, 0.92, HOUSE.z) }, f, s.a, s.b);
    return { light: "town", flatSun: true, dof: 0.02, focus: D, cam: { ...cam, fov: 59 },
      people: [P("harlow", Hw, "smile", 0, { heading: PI, y0: 0.46, s: 0.88 })],
      fg: [{ kind: "rockStep", p: D, w: 1.7 }, { kind: "chips", p: Tn(HOUSE.x - 1.0, 0, HOUSE.z - 1.6) }, { kind: "chips", p: Tn(HOUSE.x + 1.0, 0, HOUSE.z - 2.2) },
        { kind: "pebbles", p: Tn(HOUSE.x - 1.3, 0, HOUSE.z - 4.4), w: 17, s: 0.9 }, { kind: "pebbles", p: Tn(HOUSE.x + 1.1, 0, HOUSE.z - 4.7), w: 20, s: 1.0 }, { kind: "pebbles", p: Tn(HOUSE.x - 0.2, 0, HOUSE.z - 3.4), w: 23, s: 0.7 }, { kind: "pebbles", p: Tn(HOUSE.x + 1.7, 0, HOUSE.z - 3.0), w: 26, s: 0.8 }],
      subjects: [["the doorstep", add(D, 0, 0.43, -0.12), 0.3], ["the woman", head(Hw), 0.25]] }; },
  // In 1880, the top half was hauled back: a team of oxen draws the heavy carriage (the top half on it) along the beach toward us; a
  // workman leads them with a hand on the yoke, a second pushes at the tail; the water behind (pill 1880). The canopy is out of frame
  back: (s, f) => { const u = u01(s, f), p2 = ph(f, 0.06), hd: V3 = [-0.552, 0, -0.834], O: V3 = add(SG(-5.0, 5.0), hd[0] * 0.8 * u, 0, hd[2] * 0.8 * u);
    // a front quarter, low: the team (one pair) plods toward us and a little toward the right with the heavy carriage and the top half behind it; the driver walks beside the near ox,
    // outside the trace chain, goad planted in his hand; big stones fill the sand in front
    const ca = Math.atan2(hd[2], hd[0]) + 0.45, cam0: Cam = { pos: [O[0] + Math.cos(ca) * 8.6, 1.1, O[2] + Math.sin(ca) * 8.6], look: add(O, -hd[0] * 0.4, 0.85, -hd[2] * 0.4), fov: 68, roll: 0 };
    const yw = Math.atan2(-hd[2], hd[0]), lat: V3 = [-hd[2], 0, hd[0]], cr0 = camRight(cam0), sg = lat[0] * cr0[0] + lat[2] * cr0[2] > 0 ? 1 : -1;
    const cam: Cam = { ...cam0, look: add(cam0.look, lat[0] * sg * 0.6, 0, lat[2] * sg * 0.6) }, cr = camRight(cam);
    const C = add(O, -hd[0] * 3.9, 0, -hd[2] * 3.9), D = gnd("shore", add(O, hd[0] * 0.8 + lat[0] * sg * 2.0, 0, hd[2] * 0.8 + lat[2] * sg * 2.0)), hand: V3 = add(D, cr[0] * 0.38, 0.95, cr[2] * 0.38);
    const pb = (x: number, z: number, w: number, sc = 0.7): { kind: string; p: V3; w: number; s: number } => ({ kind: "pebbles", p: SG(x, z), w, s: sc });
    return { light: "shore", flatSun: true, dof: 0.01, focus: O, cam,
      people: [P("worker", D, "set", 0, { march: p2, hw: [hand] })],
      fg: [{ kind: "cart", p: gnd("shore", C), yaw: yw }, { kind: "rockChunk", p: add(gnd("shore", C), 0, 0.77, 0), s: 0.9, yaw: yw }, { kind: "oxen", p: gnd("shore", O), yaw: yw }, { kind: "goad", p: add(hand, 0, -0.95 - 0.06, 0) },
        pb(-5.2, -2.0, 3, 0.9), pb(-3.6, -1.2, 6, 0.8), pb(-6.4, -1.4, 9, 0.9), pb(-4.4, -3.2, 12, 0.8), pb(-2.8, -2.4, 15, 0.7), pb(-6.8, -3.0, 18, 0.8), pb(-5.0, -0.2, 21, 0.9), pb(-3.0, -0.8, 24, 0.8)],
      grips: [hand], likeOk: ["the carriage"],
      wholes: [["the team", add(O, -1.8, 0, -1.8), add(O, 1.8, 2.0, 1.8)]],
      subjects: [["the team", add(O, hd[0] * 1.4, 1.25, hd[2] * 1.4), 0.3], ["the workman", head(D, 1.5), 0.25]] }; },
  // ...and reunited with the bottom on the shore.: from the east side, low, through the arch: the top half is eased down onto the
  // bottom half with two levers, one from each side, whose iron tips are under its lip; the gap closes and a cement joint shows
  reunite: (s, f) => { const k = smooth(u01(s, f)), g = 0.08 * (1 - k), yT = R0[1] + ROCK.cut + 0.02 + g * 0.5, WS = SG(0.45, R0[2] - 1.2), WN = SG(-0.45, R0[2] + 1.2);
    const cam = move({ pos: Sh(7.6, 2.0, R0[2] + 0.9), look: Sh(0.0, 0.45, R0[2] - 0.3) }, { pos: Sh(7.1, 2.0, R0[2] + 0.8), look: Sh(0.0, 0.45, R0[2] - 0.3) }, f, s.a, s.b);
    const RY = 0.7, out = 0, TS: V3 = [WS[0] + 0.1, yT, R0[2] - 0.62 - out], TN: V3 = [WN[0] + 0.1, yT, R0[2] + 0.62 + out];
    // each man stands a step out from his lever's end with both hands on it: the upper hand (hb) is 0.45 m in front of him toward the Rock, the lower hand (ha) 0.3 m
    // down the lever from it; the lever runs from its iron tip under the Rock's lip to just past the upper hand, so it never crosses his body
    const hb = (T: V3, W: V3): V3 => [W[0] + 0.1, W[1] + 0.96, W[2] - Math.sign(W[2] - T[2]) * 0.5];
    const ha = (T: V3, B: V3): V3 => { const d = [T[0] - B[0], T[1] - B[1], T[2] - B[2]], l = Math.hypot(d[0], d[1], d[2]); return [B[0] + d[0] / l * 0.3, B[1] + d[1] / l * 0.3, B[2] + d[2] / l * 0.3]; };
    const lv = (T: V3, B: V3) => { const d = [T[0] - B[0], T[1] - B[1], T[2] - B[2]], l = Math.hypot(d[0], d[1], d[2]), n = d.map((x) => x / l), len = Math.ceil((l + 0.08) * 20) / 20, c: V3 = [T[0] - n[0] * len / 2, T[1] - n[1] * len / 2, T[2] - n[2] * len / 2];
      return { kind: "lever", p: c, yaw: Math.atan2(-n[2], n[0]), roll: Math.asin(n[1]), w: len }; }; // w = the lever length (steps of 5 cm) about its middle, iron tip at +x (toward T)
    const H1b = hb(TS, WS), H1 = ha(TS, H1b), H2b = hb(TN, WN), H2 = ha(TN, H2b);
    return { light: "shore", canopy: true, flatSun: true, dof: 0.01, focus: R0, cam: { ...cam, fov: 58 },
      people: [P("worker", WS, "angry", 0, { side: { phase: 0, mirror: true, stand: true, carry: H1, carry2: H1b } }), P("carver", WN, "pained", 0, { side: { phase: 0, mirror: false, stand: true, carry: H2, carry2: H2b } })],
      fg: [{ kind: "rockBot", p: R0, yaw: RY }, { kind: "rockTop", p: add(R0, 0, ROCK.cut + 0.005 + g, 0), yaw: RY }, ...(k > 0.96 ? [{ kind: "seam", p: R0, yaw: RY }] : []), lv(TS, H1b), lv(TN, H2b),
        ...[[3.6, 1.0, 3], [4.6, -1.1, 6], [5.6, 0.2, 9], [6.6, 1.4, 12], [7.4, -0.9, 15], [4.0, 2.6, 18], [6.0, -2.4, 21], [3.4, -2.2, 24], [7.2, 2.2, 27]].map(([dx, dz, w]) => ({ kind: "pebbles", p: SG(dx, R0[2] + dz), w, s: dx > 5 ? 1.3 : 0.8 })),
        ...[[3.4, 0.2], [4.4, -0.6], [5.2, 1.2], [3.0, -1.4]].map(([dx, dz]) => ({ kind: "chips", p: SG(dx, R0[2] + dz) }))],
      grips: [H1, H1b, H2, H2b],
      wholes: [rockBox(R0, ROCK.h + 0.3)], crop: ["the canopy"], likeOk: ["the canopy"],
      subjects: [["the Rock", add(R0, 1.2, 0.7, 0), 0.3], ["the workman", head(WS), 0.25], ["the stonecutter", head(WN), 0.25]] }; },
  // And they carved a date into it: 1620.: close and low, just outside the front arch: the stonecutter kneels at the Rock's face, a
  // chisel on the stone in one hand and a mallet in the other; the digits are cut one by one (pill CARVED IN 1880)
  carve: (s, f) => { const n = 1 + Math.min(3, Math.floor(3 * clamp01((f - s.a) / Math.max(1, G("1620") - s.a)))), tap = Math.abs(Math.sin((f - s.a) * 0.5));
    // the digits sit on the bottom half's flat front, one pitch (0.12 m) apart, the first at world +x (screen left); the chisel's blade is on the digit being
    // cut, its butt up and back toward the carver (kneeling just right of it on screen), the mallet raised over the butt
    const pp = 3 * clamp01((f - s.a) / Math.max(1, G("1620") - s.a)), fl = Math.floor(Math.min(pp, 2.999)), dxs = 0.18 - 0.12 * (fl + smooth(clamp01((pp - fl - 0.75) / 0.25)) * (pp >= 3 ? 0 : 1)), dx = pp >= 3 ? 0.18 - 0.36 : dxs, dir: V3 = [0.85, -0.25, 0.45], dl = Math.hypot(...dir), dn: V3 = [dir[0] / dl, dir[1] / dl, dir[2] / dl];
    const T: V3 = [R0[0] + dx, R0[1] + 0.4, R0[2] - 0.82], B: V3 = [T[0] - dn[0] * 0.43, T[1] - dn[1] * 0.43, T[2] - dn[2] * 0.43], C1 = SG(B[0] - 0.42, B[2] - 0.35);
    const hd: V3 = add(B, 0.0, 0.1 + 0.12 * tap, -0.06), ml: V3 = add(hd, -0.36 * Math.cos(0.8), -0.36 * Math.sin(0.8), 0), hg: V3 = add(B, -dn[0] * -0.1, -dn[1] * -0.1, -dn[2] * -0.1);
    const cx = (dx - 0.18) * 0.55 - 0.3, cam = move({ pos: Sh(-0.9 + cx, 0.45, R0[2] - 5.3), look: Sh(0.0 + cx, 0.32, R0[2] - 0.4) }, { pos: Sh(-0.8 + cx, 0.45, R0[2] - 4.9), look: Sh(0.0 + cx, 0.32, R0[2] - 0.4) }, f, s.a, s.b);
    const px = (x: number, z: number, w: number): { kind: string; p: V3; w: number; s: number } => ({ kind: "pebbles", p: SG(x, z), w, s: 0.5 }), ck = (x: number, z: number): { kind: string; p: V3 } => ({ kind: "chips", p: SG(x, z) });
    return { light: "shore", canopy: true, flatSun: true, dof: 0.02, focus: R0, cam: { ...cam, fov: 54 },
      people: [P("carver", C1, "set", 0, { side: { phase: 0, mirror: false, kneel: true, carry: hg, carry2: ml } })],
      fg: [{ kind: "rock1620", p: R0, w: n }, { kind: "chisel", p: B, yaw: Math.atan2(-dn[2], dn[0]), roll: Math.asin(dn[1]) }, { kind: "mallet", p: ml, yaw: 0, roll: 0.8 }, { kind: "chips", p: add(T, 0.02, 0.05, -0.16), w: 1 },
        ck(0.1, R0[2] - 1.2), ck(0.7, R0[2] - 1.7), ck(-0.5, R0[2] - 2.0), ck(0.3, R0[2] - 2.6), ck(-0.8, R0[2] - 3.1), ck(1.0, R0[2] - 3.4),
        px(0.4, R0[2] - 1.5, 3), px(-1.4, R0[2] - 2.2, 6), px(1.5, R0[2] - 2.4, 9), px(-0.2, R0[2] - 3.2, 12), px(0.9, R0[2] - 4.0, 15), px(-1.6, R0[2] - 3.9, 18)],
      grips: [hg, ml],
      wholes: [rockBox()], crop: ["the Rock", "the canopy"], likeOk: ["the Rock"],
      subjects: [["the date", add(R0, 0, 0.4, -0.95), 0.2], ["the stonecutter", head(C1, 1.0), 0.25]] }; },
  // 260 years after the landing.: the whole 1867 canopy from the road, a little off the front axis and above the visitors: the Rock with its
  // date under the front arch, a couple of 1880 visitors in front of it, turned toward it, smiling (the canopy is whole: no edge cuts it)
  after: (s, f) => { const px = (x: number, z: number, w: number): { kind: string; p: V3; w: number; s: number } => ({ kind: "pebbles", p: SG(x, z), w, s: 0.5 });
    const Vm = SG(1.2, R0[2] - 6.4), Vw = SG(-1.05, R0[2] - 6.4);
    const cam = move({ pos: Sh(0.1, 1.4, R0[2] - 14.4), look: Sh(0.1, 1.45, R0[2]) }, { pos: Sh(0.1, 1.4, R0[2] - 13.6), look: Sh(0.1, 1.45, R0[2]) }, f, s.a, s.b);
    return { light: "shore", canopy: true, flatSun: true, dof: 0.01, focus: R0, cam: { ...cam, fov: 62 },
      people: [P("vman", Vm, "smile", 0.4, { heading: PI + 0.45 }), P("vwoman", Vw, "smile", 0.4, { heading: PI - 0.45 })],
      fg: [{ kind: "rock1620", p: R0, w: 4 }, px(0.6, -2.6, 3), px(-0.6, -1.4, 6), px(1.0, -0.2, 9), px(-1.2, 0.8, 12), px(0.4, 1.8, 15), px(1.6, -3.4, 18), px(-1.8, -2.8, 21), px(-0.2, 3.2, 24)],
      wholes: [canopyBox], crop: [], likeOk: ["the canopy", "the Rock"],
      subjects: [["the dated Rock", add(R0, 0, 0.4, -0.95), 0.3], ["the visitor", head(Vm), 0.25]] }; },
  // So did a Pilgrim ever really step on it? What do you think?: back to the Pilgrim beside the Rock on the open shore, friendly,
  // right of centre; the mascot walks in on the sand at the left and smacks Subscribe (the end card)
  end: (s, f) => { const Pg = SG(-0.4, 5.9), px = (x: number, z: number, w: number): { kind: string; p: V3; w: number; s: number } => ({ kind: "pebbles", p: SG(x, z), w, s: 0.5 });
    const cam = move({ pos: Sh(-0.8, 4.0, 0.7), look: Sh(-0.2, 0.13, 8.2) }, { pos: Sh(-0.8, 4.0, 1.4), look: Sh(-0.2, 0.13, 8.2) }, f, s.a, s.b);
    return { light: "shore", flatSun: true, dof: 0.01, focus: head(Pg), cam, likeOk: ["the Rock"],
      people: [P("pilgrim", Pg, "smile", 0.3, { heading: PI })],
      fg: [{ kind: "rock", p: R0 }, px(0.3, 4.8, 3), px(2.4, 4.6, 6), px(-1.8, 4.9, 9), px(1.4, 5.5, 12), px(-0.6, 5.6, 15), px(3.0, 5.2, 18)],
      wholes: [["the Rock", add(R0, -1.45, 0, -0.5), add(R0, 1.45, ROCK.h, 0.5)]],
      subjects: [["the Pilgrim", head(Pg), 0.25], ["the Rock", add(R0, -0.4, 0.95, -0.3), 0.3]] }; },
};

/** framing trims from the local framing check: dx slides the camera sideways (metres, + = to its right), dy moves only its
 *  aim up or down, z widens the lens */
const TRIM: Record<string, { dx?: number; dy?: number; z?: number; like?: string[] }> = {
  hookA: { dy: 0.12, z: 1.2 }, hookB: { dy: -0.05 }, twomen: { z: 1.15 }, wharf: { dx: -0.3, like: ["the Rock"] }, elder: { dy: 0.3 },
  bottom: { dy: 0.1 }, fell: { z: 1.25, dx: 0.4 }, parade: { like: ["Pilgrim Hall", "the carriage"] }, chip: { like: ["the top half"] }, sign: { like: ["the Rock"] },
  names: { z: 1.2 }, lift: { like: ["the Rock"] }, reunite: { like: ["the Rock"] }, pole: { like: ["the Rock's top half"] }, end: { dy: 0.12, z: 1.1 },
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
const WHIP = new Set(["hookB", "stone", "wharf", "oxen", "pole", "parade", "doorstep", "back", "end"]);
/** cuts inside a shot (a new angle on the same moment), each on a caption group's start */
const INNER: Record<string, () => number> = { oxen: () => G("teams of"), chip: () => G("chipped at") };
export const innerCuts = (g: string): number[] => { const k = INNER[g]; if (!k) return []; const f = k(); return f > 0 ? [f] : []; };
export const whipAt = (s: ShotDef, f: number) => { const inner = innerCuts(s.g);
  return Math.max(WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0, ...inner.map((w) => Math.max(0, 1 - Math.abs(f - (w + 1)) / 3)), 0); };


// ---------------- labels: every text is listed as verified in factcheck.md ("On-screen text") ----------------
export type Item = { strike?: boolean; noPop?: boolean; tail?: boolean; tailPx?: number; x?: number; key: string; kind: "stamp" | "pill" | "call"; text: string; sub?: string; f0: number; f1: number; y: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const S = (g: string) => SHOTS.find((x) => x.g === g)!.a;
/** the sub line's size */
export const SUB = 58;
export const ITEMS = (): Item[] => ([
  { key: "rock", kind: "pill", text: "PLYMOUTH ROCK", f0: 0, f1: B("hookA"), y: 21, size: 90 },
  { key: "bradford", kind: "pill", text: "WILLIAM BRADFORD", x: 37, f0: G("william bradford"), f1: B("names"), y: 21, size: 50 },
  { key: "winslow", kind: "pill", text: "EDWARD WINSLOW", x: 63, f0: G("and edward"), f1: B("names"), y: 29.5, size: 50 },
  { key: "121", kind: "pill", text: "121 YEARS", f0: G("for 121"), f1: B("stone"), y: 21, size: 90 },
  { key: "1741", kind: "pill", text: "1741", f0: G("in 1741"), f1: B("wharf"), y: 21, size: 90 },
  { key: "faunce", kind: "pill", text: "THOMAS FAUNCE", sub: "CHURCH ELDER", f0: S("elder"), f1: B("elder"), y: 21, size: 80 },
  { key: "1774", kind: "pill", text: "1774", f0: G("in 1774"), f1: G("teams of"), y: 21, size: 90 },
  { key: "pole", kind: "pill", text: "LIBERTY POLE", x: 77, f0: G("under a liberty"), f1: B("pole"), y: 21, size: 44 },
  { key: "hall", kind: "pill", text: "PILGRIM HALL", sub: "1834", f0: S("parade"), f1: B("parade"), y: 12, size: 80 },
  { key: "400", kind: "pill", text: "400 POUNDS", f0: G("one 400-pound"), f1: B("doorstep"), y: 21, size: 90 },
  { key: "1880", kind: "pill", text: "1880", f0: S("back"), f1: B("back"), y: 21, size: 90 },
  { key: "carved", kind: "pill", text: "CARVED IN 1880", f0: S("carve"), f1: B("carve"), y: 21, size: 80 },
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
  muteGroups("plymouth rock", "plymouth rock"),
  muteGroups("william bradford", "and edward"),
  muteGroups("for 121", "for 121"),
  muteGroups("in 1741", "in 1741"),
  muteGroups("so a church", "so a church"),
  muteGroups("thomas faunce", "thomas faunce"),
  muteGroups("in 1774", "in 1774"),
  muteGroups("under a liberty", "under a liberty"),
  muteGroups("to pilgrim", "to pilgrim"),
  muteGroups("one 400-pound", "one 400-pound"),
  muteGroups("in 1880", "in 1880"),
  muteGroups("and they carved", "and they carved"),
  muteGroups("1620", "1620"),
];
