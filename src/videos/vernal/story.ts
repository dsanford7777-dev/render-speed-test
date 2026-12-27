// The Parcel Post Bank (Vernal, Utah, 1916): every shot's camera, cast and props, frame by frame. Cuts come from the narration
// (timeline.ts) and sit on caption group starts, so re-timing the voice re-times the shots. Sets are in place.ts; in each, cameras
// mostly sit on the -z side looking toward +z (world +x is screen LEFT).
import type { Expr } from "../bridge/toon";
import { V3, FPS, Bs, Tn, Rm, groundY, SetKey, BANK, PO, CRATE, BRICK, roadX } from "./place";
import { TOTAL, words, wordAt } from "./timeline";
import { groupWords } from "../shared/capgroup";
import { SHAKE } from "../shared/shake";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
/** basin: the Uinta Basin's sagebrush; town: Main Street in 1916; today: Main Street now; room: the one room, dressed per shot */
export type Light = "basin" | "town" | "today" | "room";

/** the captions' tidy grouping (shared/capgroup.ts) and the phrases it must never split */
export const CAP_TIDY = { size: 55, width: 690, keep: ["15,000 bricks", "1,500 crates", "37 tons", "400 miles", "vernal, utah", "salt lake city", "freight haulers", "william coltharp", "parcel post", "3 years", "50 pounds", "narrow-gauge railroad", "2 tons", "200 pounds", "one sender", "one person", "main street", "parcel post bank", "two-story building", "pressed bricks"] };
export const GROUPS = groupWords(words(), [], FPS, CAP_TIDY);
export const GROUP_STARTS = GROUPS.map((g) => Math.ceil(g.s * FPS));
const snap = (f: number) => (f === 0 ? 0 : GROUP_STARTS.reduce((b, g) => (Math.abs(g - f) < Math.abs(b - f) ? g : b), GROUP_STARTS[0]));
/** the caption group that starts with these words (its first frame; -1 if none, never throws: Root imports every comp) */
const G = (head: string) => { const h = head.toLowerCase(); const g = GROUPS.find((x) => x.ws.map((w) => w.w.toLowerCase().replace(/[^\w'$-]/g, "")).join(" ").startsWith(h)); if (!g) return -1; return Math.ceil(g.s * FPS); };

// every cut on a caption group's start (no shot under 45 frames)
const W = (seg: number, w: string) => snap(wordAt(seg, w));
const CUTS: [string, number][] = [
  ["hook", 0],                     // This bank's brick front came through the mail.
  ["wrap", W(1, "About")],         // About 15,000 bricks, each one wrapped in paper,
  ["crate10", W(1, "packed")],     // packed 10 to a wooden crate.
  ["crates", W(2, "About")],       // About 1,500 crates.
  ["tons", G("about 37")],         // About 37 tons of bricks, sent as parcels.
  ["road", W(3, "And")],           // And they went the long way around: nearly 400 miles.
  ["vernal", W(4, "You")],         // You see, in 1916, Vernal, Utah,
  ["far", W(4, "sat")],            // sat far from any railroad.
  ["director", W(5, "A")],         // A bank director wanted fancy pressed bricks for its new two-story building.
  ["yard", W(6, "The")],           // The nearest were made in Salt Lake City, and freight haulers charged a fortune.
  ["coltharp", W(7, "So")],        // So the director, William Coltharp, turned to the mail.
  ["parcel", W(8, "Parcel")],      // Parcel post was only 3 years old,
  ["cheaper", W(8, "and")],        // and mailing cost less than half the freight price.
  ["limit", W(9, "The")],          // The catch: no parcel over 50 pounds.
  ["ten", W(9, "So")],             // So, 10 bricks to a crate.
  ["mapA", W(10, "The")],          // The crates rode a train into Colorado,
  ["mapB", W(10, "then")],         // then a little narrow-gauge railroad, then trucks.
  ["po", W(11, "Vernal's")],       // Vernal's post office was already taking in about 2 tons of mail a day.
  ["arrive", W(12, "Now")],        // Now a bank's front was arriving, 50 pounds at a time.
  ["noticed", W(13, "Then")],      // Then Washington noticed. The Post Office ruled:
  ["rule", W(14, "over")],         // over 200 pounds a day, from one sender to one person,
  ["sayso", W(14, "needed")],      // needed Washington's say-so first.
  ["late", W(15, "Too")],          // Too late. The bricks had already made it to Vernal.
  ["stands", W(16, "That")],       // That bank still stands on Vernal's Main Street,
  ["known", W(16, "known")],       // known as the Parcel Post Bank.
  ["museum", W(17, "And")],        // And one of its mailed bricks now sits in the Smithsonian.
  ["end", W(18, "What's")],        // What's the strangest thing you'd ever send through the mail? (the end card)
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
/** papers: a letter (the order, the ruling notice), the open book, a sheet (the freight bill) */
export type CardKind = "letter" | "book" | "plan";
export type Card = { kind: CardKind; p: V3; spin: number; s: number; flat?: boolean; wall?: boolean };
export type St3 = {
  light: Light;
  /** switch the sun's shadow map off for this picture (no shadow-box wedges, no hard shadow slashes) */
  flatSun?: boolean;
  /** the room's walls for this picture: plaster above, the wainscot below */
  walls?: [string, string];
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number; sun?: V3;
  people?: Person3[]; subjects?: [string, V3, number][];
  cards?: Card[];
  /** hands on a held card: ink dots at these points (the holder's hands end there too) */
  grips?: V3[];
  /** things that must be whole in frame or fully out (name, min corner, max corner) */
  wholes?: [string, V3, V3][];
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
/** the sidewalk's top (the bank's side of Main Street) */
const SW = 0.14;
const TW = (x: number, z: number): V3 => Tn(x, z > BANK.z - 2.6 && z < BANK.z ? SW : 0, z);
const BG = (x: number, z: number): V3 => gnd("basin", Bs(x, 0, z));
/** the standard framing for a standing figure at p: camera d m in front (-z), `side` m to screen left, `up` m up; a push in */
const std = (s: { a: number; b: number }, f: number, p: V3, side = 0, d = 4, push = 0.35, ly = 1.26, up = 1.5): Cam => {
  const a: Shot = { pos: add(p, side, up, -d), look: add(p, side * 0.25, ly, 0) };
  const b: Shot = { pos: add(a.pos, 0, 0, push), look: a.look };
  return move(a, b, f, s.a, s.b); };
/** the room's walls per place: plaster above, wainscot below */
const SHED: [string, string] = ["#cbb89a", "#5a4a3a"], OFFICE: [string, string] = ["#d8c8a0", "#5a3a28"], POST: [string, string] = ["#e2d6b6", "#3e5a46"],
  WASH: [string, string] = ["#c4cabc", "#3a3a40"], MUSEUM: [string, string] = ["#e8e4dc", "#3a3e48"];
const bankBox: [string, V3, V3] = ["the bank", Tn(BANK.x - BANK.w / 2 - 0.2, 0, BANK.z - 0.4), Tn(BANK.x + BANK.w / 2 + 0.2, BANK.h + 0.5, BANK.z + 0.5)];
/** a crate carried in front of a walker in profile at p (facing -x when mirror): the crate and the two hands under its ends */
const carried = (p: V3, mirror: boolean, kind = "crateC") => { const d = mirror ? -1 : 1, c = add(p, d * 0.4, 0.8, 0);
  return { fg: { kind, p: c, yaw: 0 }, h1: add(c, -d * 0.24, 0.05, 0), h2: add(c, d * 0.24, 0.05, 0), top: add(c, 0, CRATE.h, 0) }; };
/** a wrapped brick's middle when it lies flat on a surface at height y */
const onTop = (p: V3) => add(p, 0, BRICK.h / 2 + 0.006, 0);
void PO; void midOf; void between; void swap; void orbit; void fgAt; void L3;

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // This bank's brick front came through the mail.: Main Street, 1916: a mail carrier walks along the plank sidewalk past the bank's
  // red pressed-brick front with a nailed crate in his arms (its parcel label toward us); crates already stacked at the kerb
  hook: (s, f) => { const u = u01(s, f), Pm = Tn(1.0 - 0.9 * u, 0, 3.4), c = carried(Pm, true);
    const cam = move({ pos: Tn(0.1, 1.45, -1.0), look: Tn(0.1, 3.0, 9) }, { pos: Tn(0.1, 1.45, -0.6), look: Tn(0.1, 3.0, 9) }, f, s.a, s.b);
    return { light: "town", dof: 0.01, focus: head(Pm), cam: { ...cam, fov: 52 },
      people: [P("postman", Pm, "smile", 0, { side: { phase: ph(f, 0.05), mirror: true, stride: 0.6, carry: c.h1, carry2: c.h2 } })],
      fg: [c.fg, { kind: "crateC", p: Tn(-1.1, 0, 4.6), yaw: 0.1 }, { kind: "crateC", p: Tn(-1.15, CRATE.h + 0.016, 4.6), yaw: -0.05 }, { kind: "crateC", p: Tn(-1.7, 0, 4.4), yaw: 0.25 }],
      grips: [c.h1, c.h2], likeOk: ["the bank"], wholes: [bankBox],
      subjects: [["the mail carrier", head(Pm), 0.25], ["the crate", c.top, 0.15]] }; },
  // About 15,000 bricks, each one wrapped in paper,: the Salt Lake brickyard's packing shed: a packer at the work table folds paper
  // round a pressed brick; bare bricks stacked beside him, an open crate on the table (pill ABOUT 15,000 BRICKS)
  wrap: (s, f) => { const Pk = Rm(0.15, 0, 2.15), Bc = onTop(Rm(0.05, 0.86, 1.6)), wr = 0.015 * Math.sin((f - s.a) * 0.5);
    const hl = add(Bc, 0.13, 0.02 + wr, 0), hr = add(Bc, -0.13, 0.02 - wr, 0);
    const cam = move({ pos: Rm(0.15, 2.2, -1.0), look: Rm(0.05, 1.05, 1.8) }, { pos: Rm(0.15, 2.15, -0.7), look: Rm(0.05, 1.05, 1.8) }, f, s.a, s.b);
    return { light: "room", walls: SHED, lampAt: Rm(-0.8, 2.6, 0.4), dof: 0.03, focus: head(Pk), cam,
      people: [P("packer", Pk, "smile", 0, { heading: PI, hw: [hl, hr] })], grips: [hl, hr],
      fg: [{ kind: "wtable", p: Rm(0, 0, 1.55) }, { kind: "wbrick", p: Bc }, { kind: "crate", p: Rm(-0.5, 0.86, 1.5), w: 6 }, { kind: "brickpile", p: Rm(1.5, 0, 2.5), w: 14 }, { kind: "brickpile", p: Rm(-1.6, 0, 2.9), w: 9 }],
      subjects: [["the packer", head(Pk), 0.25], ["the brick", add(Bc, 0, 0.045, 0), 0.05]] }; },
  // ...packed 10 to a wooden crate.: from above the table: the tenth wrapped brick goes into the crate's top layer (pill 10 PER CRATE)
  crate10: (s, f) => { const C = Rm(0, 0.86, 1.55), k = smooth(clamp01(u01(s, f) * 1.7)), x = -0.19 + 4 * 0.096, land = add(C, x, 0.017 + BRICK.h + 0.008 + BRICK.h / 2, 0), Bc = add(land, 0, 0.22 * (1 - k), 0), Pk = Rm(0.0, 0, 2.15);
    const done = k >= 1, hl = add(Bc, 0, 0.03, -0.1), hr = add(Bc, 0, 0.03, 0.1);
    const cam = move({ pos: Rm(0.05, 2.8, 0.1), look: Rm(0.0, 1.05, 1.8) }, { pos: Rm(0.05, 2.75, 0.25), look: Rm(0.0, 1.05, 1.8) }, f, s.a, s.b);
    return { light: "room", walls: SHED, lampAt: Rm(-0.6, 2.6, 0.8), dof: 0.03, focus: C, cam: { ...cam, fov: 52 },
      people: [P("packer", Pk, "smile", 0, { heading: PI, hw: done ? undefined : [hl, hr] })], grips: done ? undefined : [hl, hr],
      fg: [{ kind: "wtable", p: Rm(0, 0, 1.55) }, { kind: "crate", p: C, w: done ? 10 : 9 }, ...(done ? [] : [{ kind: "wbrick", p: Bc, yaw: PI / 2 }])],
      subjects: [["the crate", add(C, 0, CRATE.h, 0), 0.15], ["the packer", head(Pk), 0.25]] }; },
  // About 1,500 crates.: the shed's floor stacked high with nailed crates; a packer carries one more across (pill ABOUT 1,500 CRATES)
  crates: (s, f) => { const u = u01(s, f), Pk = Rm(-0.3 + 1.1 * u, 0, 1.3), c = carried(Pk, false);
    const cam = move({ pos: Rm(0, 1.45, -2.4), look: Rm(0, 1.0, 2.2) }, { pos: Rm(0, 1.45, -2.0), look: Rm(0, 1.0, 2.2) }, f, s.a, s.b);
    return { light: "room", walls: SHED, lampAt: Rm(0, 2.8, -0.5), dof: 0.02, focus: head(Pk), cam: { ...cam, fov: 54 },
      people: [P("packer2", Pk, "smile", 0, { side: { phase: ph(f, 0.05), mirror: false, stride: 0.55, carry: c.h1, carry2: c.h2 } })], grips: [c.h1, c.h2],
      fg: [c.fg, { kind: "crates", p: Rm(1.55, 0, 3.2), w: 5 }, { kind: "crates", p: Rm(-1.6, 0, 3.2), w: 5 }, { kind: "crates", p: Rm(2.6, 0, 0.9), yaw: -0.4, w: 2 }, { kind: "crates", p: Rm(-2.5, 0, 0.6), yaw: 0.4, w: 2 }],
      subjects: [["the packer", head(Pk), 0.25], ["the stacks", Rm(0.6, 0.8, 2.9), 0.4]] }; },
  // About 37 tons of bricks, sent as parcels.: a 1916 truck stacked with crates on the basin road; the mail carrier beside it with one
  // more crate (pill ABOUT 37 TONS)
  tons: (s, f) => { const z = 12, T = BG(roadX(z), z), Pm = BG(roadX(7.4) + 0.75, 7.4);
    const cam = move({ pos: add(BG(roadX(2.5) - 0.4, 2.5), 0, 1.7, 0), look: add(T, 0.3, 1.0, 0) }, { pos: add(BG(roadX(3.0) - 0.4, 3.0), 0, 1.7, 0), look: add(T, 0.3, 1.0, 0) }, f, s.a, s.b);
    const c = { p: add(Pm, -0.05, 0.75, -0.25) }, h1 = add(c.p, 0.24, 0.05, 0), h2 = add(c.p, -0.24, 0.05, 0);
    return { light: "basin", dof: 0.01, focus: head(Pm), cam: { ...cam, fov: 56 },
      people: [P("postman", Pm, "grin", 0.3, { heading: PI + 0.4, hw: [h1, h2] })], grips: [h1, h2],
      fg: [{ kind: "truck", p: T, yaw: -PI / 2, w: 1 }, { kind: "crateC", p: c.p, yaw: 0 }],
      wholes: [["the truck", add(T, -1.2, 0, -2.8), add(T, 1.2, 2.4, 2.8)]],
      subjects: [["the truck", add(T, 0, 1.6, -2.85), 0.6], ["the mail carrier", head(Pm), 0.25]] }; },
  // And they went the long way around: nearly 400 miles.: high over the basin: the loaded truck, small, crawls along the long dirt
  // road through the sagebrush toward the far bluffs (pill ABOUT 400 MILES)
  road: (s, f) => { const u = u01(s, f), z = 22 + 6 * u, T = BG(roadX(z), z);
    const cam = move({ pos: Bs(roadX(0) - 5, 9, 0), look: Bs(roadX(40), 0, 40) }, { pos: Bs(roadX(2) - 5, 9.4, 2), look: Bs(roadX(42), 0, 42) }, f, s.a, s.b);
    return { light: "basin", dof: 0, focus: T, cam: { ...cam, fov: 50 },
      fg: [{ kind: "truck", p: T, yaw: -PI / 2 - 0.05, w: 1 }], likeOk: ["the truck"],
      subjects: [["the truck", add(T, 0, 1.4, -2.85), 0.8]] }; },
  // You see, in 1916, Vernal, Utah,: Main Street, 1916, wide: the dirt street, the bank between the frame stores, a townsman crossing
  // (pill VERNAL, UTAH / 1916)
  vernal: (s, f) => { const u = u01(s, f), Tm = Tn(-2.0 + 1.6 * u, 0, 1.0);
    const cam = move({ pos: Tn(-7, 1.9, -9.5), look: Tn(-1, 3.2, 9) }, { pos: Tn(-6.4, 1.9, -9.0), look: Tn(-1, 3.2, 9) }, f, s.a, s.b);
    return { light: "town", dof: 0.01, focus: head(Tm), cam: { ...cam, fov: 54 },
      people: [P("townsman", Tm, "smile", 0, { side: { phase: ph(f, 0.05), mirror: false, stride: 0.6 } })],
      fg: [{ kind: "crateC", p: Tn(-3.4, 0, -5.2), yaw: 0.3 }],
      wholes: [bankBox], likeOk: ["the bank"],
      subjects: [["the bank", Tn(BANK.x, 5.0, BANK.z), 1.5], ["the townsman", head(Tm), 0.25]] }; },
  // ...sat far from any railroad.: the empty basin: no rails, only the dirt road running off through the sagebrush to the bluffs;
  // a freight hauler stands at the roadside looking down it
  far: (s, f) => { const H = BG(roadX(7) + 1.3, 7);
    const cam = move({ pos: Bs(roadX(0) + 1.0, 1.4, 0), look: Bs(roadX(60), 1.8, 60) }, { pos: Bs(roadX(0.5) + 1.0, 1.4, 0.5), look: Bs(roadX(60), 1.8, 60) }, f, s.a, s.b);
    return { light: "basin", dof: 0.01, focus: head(H), cam: { ...cam, fov: 52 },
      people: [P("hauler", H, "weary", 0.5, { heading: PI + 0.7 })],
      subjects: [["the hauler", head(H), 0.25]] }; },
  // A bank director wanted fancy pressed bricks for its new two-story building.: the director in his office holds up a red pressed
  // brick, admiring it
  director: (s, f) => { const Cp = Rm(0.4, 0, 1.6), Bc = add(Cp, -0.02, 1.22, -0.3), hl = add(Bc, 0.11, -0.01, 0), hr = add(Bc, -0.11, -0.01, 0);
    const cam = std(s, f, Cp, 0.2, 2.6, 0.3, 1.2, 1.5);
    return { light: "room", walls: OFFICE, lampAt: Rm(-0.6, 2.6, 0.3), dof: 0.03, focus: head(Cp), cam,
      people: [P("coltharp", Cp, "beam", 0, { heading: PI, hw: [hl, hr] })], grips: [hl, hr],
      fg: [{ kind: "brick", p: Bc }, { kind: "odesk", p: Rm(-1.2, 0, 2.6) }, { kind: "chairO", p: Rm(-1.2, 0, 3.2), yaw: PI }],
      subjects: [["the director", head(Cp), 0.25], ["the brick", Bc, 0.06]] }; },
  // The nearest were made in Salt Lake City, and freight haulers charged a fortune.: the Salt Lake brickyard: brick stacks and crates;
  // a freight hauler holds up his long bill, grinning (pill SALT LAKE CITY)
  yard: (s, f) => { const H = Rm(0.3, 0, 1.4), cam0 = std(s, f, H, 0.3, 3.1, 0.3, 1.2, 1.45), h = held(cam0, H, "letter", 1.05, 1.4);
    return { light: "room", walls: SHED, lampAt: Rm(0.5, 2.6, -0.5), dof: 0.03, focus: head(H), cam: cam0,
      people: [P("hauler", H, f >= G("and freight") ? "grin" : "smile", 0, { heading: PI, hw: h.hw })], cards: [h.card], grips: h.grips,
      fg: [{ kind: "brickpile", p: Rm(1.6, 0, 2.6), w: 14 }, { kind: "brickpile", p: Rm(-1.3, 0, 2.9), w: 12 }, { kind: "crates", p: Rm(-2.3, 0, 2.2), w: 2, yaw: 0.5 }],
      subjects: [["the hauler", head(H), 0.25], ["the bill", h.card.p, 0.08]] }; },
  // So the director, William Coltharp, turned to the mail.: Coltharp at his desk holds up his written order, ready for the post
  // (pill W.H. COLTHARP / BANK DIRECTOR)
  coltharp: (s, f) => { const Cp = Rm(-0.2, 0, 1.8), cam = std(s, f, Cp, -0.25, 2.7, 0.3, 1.2, 1.5), h = held(cam, Cp, "letter", 1.11);
    return { light: "room", walls: OFFICE, lampAt: Rm(0.3, 2.6, 0.2), dof: 0.03, focus: head(Cp), cam,
      people: [P("coltharp", Cp, "smile", 0, { heading: PI, hw: h.hw })], cards: [h.card], grips: h.grips,
      fg: [{ kind: "odesk", p: Rm(0.9, 0, 2.7) }, { kind: "chairO", p: Rm(0.9, 0, 3.25), yaw: PI }],
      subjects: [["Coltharp", head(Cp), 0.25], ["the order", h.card.p, 0.06]] }; },
  // Parcel post was only 3 years old,: Vernal's post office: the clerk behind the counter's brass grille takes in a labelled crate
  // (pill PARCEL POST / SINCE 1913)
  parcel: (s, f) => { const Ck = Rm(-0.95, 0, 2.1), Cr = Rm(-0.95, 1.05, 1.45), h1 = add(Cr, 0.2, 0.12, 0.12), h2 = add(Cr, -0.2, 0.12, 0.12);
    const cam = move({ pos: Rm(-0.6, 1.6, -1.3), look: Rm(-0.7, 1.3, 2.0) }, { pos: Rm(-0.6, 1.58, -1.0), look: Rm(-0.7, 1.3, 2.0) }, f, s.a, s.b);
    return { light: "room", walls: POST, lampAt: Rm(-0.5, 2.8, 0.4), dof: 0.03, focus: head(Ck), cam,
      people: [P("clerk", Ck, "smile", -0.3, { heading: PI, hw: [h1, h2] })], grips: [h1, h2],
      fg: [{ kind: "counter", p: Rm(0, 0, 1.5), w: 3.2 }, { kind: "crateC", p: Cr, yaw: 0 }, { kind: "pigeon", p: Rm(0.4, 0, 3.95), w: 3.2 }],
      subjects: [["the clerk", head(Ck), 0.25], ["the crate", add(Cr, 0, 0.1, 0), 0.15]] }; },
  // ...and mailing cost less than half the freight price.: at the counter, Coltharp pays the clerk, both pleased (pill LESS THAN
  // HALF / THE FREIGHT PRICE)
  cheaper: (s, f) => { const Ck = Rm(-0.75, 0, 2.1), Cp = Rm(0.15, 0, 0.9);
    const cam = move({ pos: Rm(-0.3, 1.6, -3.6), look: Rm(-0.3, 1.3, 1.6) }, { pos: Rm(-0.3, 1.6, -3.3), look: Rm(-0.3, 1.3, 1.6) }, f, s.a, s.b);
    return { light: "room", walls: POST, lampAt: Rm(0, 2.8, 0), dof: 0.03, focus: head(Cp), cam,
      people: [P("clerk", Ck, "smile", 0.5, { heading: PI }), P("coltharp", Cp, "grin", -0.5, { heading: PI + 0.9 })],
      fg: [{ kind: "counter", p: Rm(0, 0, 1.5), w: 3.2 }, { kind: "crateC", p: Rm(-0.5, 1.05, 1.45), yaw: 0 }, { kind: "pigeon", p: Rm(0.4, 0, 3.95), w: 3.2 }],
      subjects: [["Coltharp", head(Cp), 0.25], ["the clerk", head(Ck), 0.25]] }; },
  // The catch: no parcel over 50 pounds.: a crate on the post office's platform scale; the needle swings up near the top as the clerk
  // watches (pill 50 LB LIMIT)
  limit: (s, f) => { const Sc = Rm(0.2, 0, 1.6), Ck = Rm(-0.55, 0, 2.6), k = smooth(clamp01(u01(s, f) * 1.6));
    const cam = move({ pos: Rm(-0.1, 1.45, -1.4), look: Rm(-0.15, 1.05, 1.8) }, { pos: Rm(-0.1, 1.45, -1.15), look: Rm(-0.15, 1.05, 1.8) }, f, s.a, s.b);
    return { light: "room", walls: POST, lampAt: Rm(0.6, 2.4, 0.2), dof: 0.03, focus: add(Sc, 0, 1.2, 0), cam: { ...cam, fov: 50 },
      people: [P("clerk", Ck, k > 0.8 ? "nervous" : "smile", 0.6, { heading: PI + 0.5 })],
      fg: [{ kind: "scale", p: Sc, w: 0.92 * k }, { kind: "crateC", p: add(Sc, 0, 0.14, -0.05), yaw: 0 }],
      subjects: [["the scale's dial", add(Sc, 0, 1.2, 0.16), 0.2], ["the clerk", head(Ck), 0.25]] }; },
  // So, 10 bricks to a crate.: straight down into a crate of ten wrapped bricks as its lid is set on
  ten: (s, f) => { const C = Rm(0, 0.86, 1.55), k = smooth(clamp01((u01(s, f) - 0.45) * 2.2)), lid = add(C, 0, CRATE.h + 0.25 * (1 - k), 0), Pk = Rm(0, 0, 2.2);
    const hl = add(lid, 0.27, 0.01, 0), hr = add(lid, -0.27, 0.01, 0);
    const cam = move({ pos: Rm(0.0, 2.8, 0.1), look: Rm(0.0, 1.05, 1.8) }, { pos: Rm(0.0, 2.75, 0.25), look: Rm(0.0, 1.05, 1.8) }, f, s.a, s.b);
    return { light: "room", walls: SHED, lampAt: Rm(-0.5, 2.6, 0.9), dof: 0.03, focus: C, cam: { ...cam, fov: 52 },
      people: [P("packer", Pk, "smile", 0, { heading: PI, hw: [hl, hr] })], grips: [hl, hr],
      fg: [{ kind: "wtable", p: Rm(0, 0, 1.55) }, { kind: "crate", p: C, w: 10 }, { kind: "lid", p: lid }],
      subjects: [["the crate", add(C, 0, CRATE.h, 0), 0.15], ["the packer", head(Pk), 0.25]] }; },
  // The crates rode a train into Colorado,: the route map on its easel in Coltharp's office; he points along the first leg, the rail
  // line from Salt Lake City into Colorado (pill VIA COLORADO)
  mapA: (s, f) => { const Mp = Rm(-0.3, 0, 2.6), Cp = Rm(0.62, 0, 2.4), pt = add(Mp, 0.3 - 0.35 * u01(s, f), 1.6, -0.1);
    const cam = move({ pos: Rm(0.15, 1.55, -2.6), look: Rm(0.15, 1.3, 2.5) }, { pos: Rm(0.15, 1.55, -2.3), look: Rm(0.15, 1.3, 2.5) }, f, s.a, s.b);
    return { light: "room", walls: OFFICE, lampAt: Rm(0.2, 2.6, 0.5), dof: 0.03, focus: add(Mp, 0, 1.5, 0), cam: { ...cam, fov: 54 },
      people: [P("coltharp", Cp, "talk", -0.6, { side: { phase: 0, mirror: true, stand: true, point: pt } })],
      fg: [{ kind: "mapb", p: Mp, w: 1 }],
      wholes: [["the map", add(Mp, -0.85, 0.85, -0.1), add(Mp, 0.85, 2.1, 0.1)]],
      subjects: [["the map", add(Mp, 0, 1.5, 0), 0.4], ["Coltharp", head(Cp), 0.25]] }; },
  // ...then a little narrow-gauge railroad, then trucks.: closer on the map as the second leg (the dashed narrow-gauge line) and then
  // the red truck road to Vernal are drawn in
  mapB: (s, f) => { const Mp = Rm(-0.4, 0, 2.6), leg = f >= G("then trucks") ? 3 : 2;
    const cam = move({ pos: Rm(-0.45, 1.5, -0.55), look: Rm(-0.4, 1.5, 2.6) }, { pos: Rm(-0.45, 1.5, -0.35), look: Rm(-0.4, 1.5, 2.6) }, f, s.a, s.b);
    return { light: "room", walls: OFFICE, lampAt: Rm(-0.4, 2.4, 1.2), dof: 0.02, focus: add(Mp, 0, 1.5, 0), cam: { ...cam, fov: 54 },
      fg: [{ kind: "mapb", p: Mp, w: leg }], likeOk: ["the map"],
      subjects: [["the map", add(Mp, 0, 1.5, 0), 0.4]] }; },
  // Vernal's post office was already taking in about 2 tons of mail a day.: the post office's back room heaped with mail sacks; the
  // clerk drags one more in (pill 2 TONS OF MAIL A DAY)
  po: (s, f) => { const u = u01(s, f), Ck = Rm(-0.4 + 0.7 * u, 0, 1.4), sk = add(Ck, 0.45, 0, 0), hs = add(Ck, 0.32, 0.75, 0);
    const sacks: NonNullable<St3["fg"]> = [[1.3, 2.4, 0.2], [1.9, 2.6, -0.4], [1.6, 3.2, 0.6], [2.4, 3.0, 1.1], [0.8, 3.1, -0.3], [-1.6, 2.9, 0.4], [-2.2, 2.5, -0.6], [-1.1, 3.3, 0.9], [-2.5, 3.3, 0.2], [2.7, 1.9, 0.3]].map(([x, z, y]) => ({ kind: "sack", p: Rm(x, 0, z), yaw: y, w: 0.62 }));
    const cam = move({ pos: Rm(0.0, 1.6, -2.2), look: Rm(0.0, 1.0, 2.4) }, { pos: Rm(0.0, 1.6, -1.8), look: Rm(0.0, 1.0, 2.4) }, f, s.a, s.b);
    return { light: "room", walls: POST, lampAt: Rm(0, 2.8, 0.0), dof: 0.02, focus: head(Ck), cam: { ...cam, fov: 54 },
      people: [P("clerk", Ck, "nervous", 0, { side: { phase: ph(f, 0.04), mirror: true, stride: 0.45, carry: hs, carry2: add(hs, 0, -0.04, 0) } })], grips: [hs],
      fg: [...sacks, { kind: "sack", p: sk, yaw: 0.2, w: 0.62 }, { kind: "pigeon", p: Rm(0, 0, 3.95), w: 2.4 }],
      subjects: [["the clerk", head(Ck), 0.25], ["the sacks", Rm(0.9, 0.62, 2.6), 0.4]] }; },
  // Now a bank's front was arriving, 50 pounds at a time.: on Main Street the mail carrier sets another crate on the stack growing by
  // the bank's door
  arrive: (s, f) => { const u = u01(s, f), Pm = Tn(0.0 + 0.8 * u, 0, 4.6), c = carried(Pm, false);
    const cam = move({ pos: Tn(0.2, 1.45, 0.3), look: Tn(0.4, 2.2, 9) }, { pos: Tn(0.2, 1.45, 0.7), look: Tn(0.4, 2.2, 9) }, f, s.a, s.b);
    return { light: "town", dof: 0.01, focus: head(Pm), cam: { ...cam, fov: 54 },
      people: [P("postman", Pm, "smile", 0, { side: { phase: ph(f, 0.05), mirror: false, stride: 0.55, carry: c.h1, carry2: c.h2 } })], grips: [c.h1, c.h2],
      fg: [c.fg, { kind: "crates", p: Tn(1.6, SW, BANK.z - 0.6), w: 2 }, { kind: "crates", p: Tn(-1.6, SW, BANK.z - 0.6), w: 2 }],
      likeOk: ["the bank"],
      subjects: [["the mail carrier", head(Pm), 0.25], ["the stack", Tn(1.6, 1.5, BANK.z - 0.6), 0.4]] }; },
  // Then Washington noticed. The Post Office ruled:: an office in Washington: an official reads a report at his desk and looks up,
  // shocked
  noticed: (s, f) => { const Of = Rm(0.0, 0, 2.3), sh = f >= G("noticed") + 6, cam0 = std(s, f, Of, 0.1, 2.5, 0.3, 1.2, 1.45), h = held(cam0, Of, "letter", 1.0);
    return { light: "room", walls: WASH, lampAt: Rm(-0.4, 2.6, 0.8), dof: 0.03, focus: head(Of), cam: cam0,
      people: [P("official", Of, sh ? "shock" : "neutral", 0, { heading: PI, hw: h.hw })], cards: [h.card], grips: h.grips,
      fg: [{ kind: "odesk", p: Rm(0.0, 0, 1.6), yaw: PI }, { kind: "pigeon", p: Rm(-1.6, 0, 3.95), w: 1.6 }],
      subjects: [["the official", head(Of), 0.25]] }; },
  // ...over 200 pounds a day, from one sender to one person,: the official holds up the new rule (pill 200 LB A DAY / ONE SENDER,
  // ONE RECIPIENT)
  rule: (s, f) => { const Of = Rm(0.5, 0, 1.2), cam = std(s, f, Of, 0.3, 2.6, 0.3, 1.2, 1.5), h = held(cam, Of, "letter", 1.15, 1.3);
    return { light: "room", walls: WASH, lampAt: Rm(0.3, 2.6, -0.2), dof: 0.03, focus: head(Of), cam,
      people: [P("official", Of, "stern", 0, { heading: PI, hw: h.hw })], cards: [h.card], grips: h.grips,
      fg: [{ kind: "odesk", p: Rm(-1.3, 0, 2.4), yaw: 0.3 }],
      subjects: [["the official", head(Of), 0.25], ["the rule", h.card.p, 0.08]] }; },
  // ...needed Washington's say-so first.: back in Vernal, the clerk at his counter reads the notice, worried
  sayso: (s, f) => { const Ck = Rm(-0.95, 0, 2.1), cam = move({ pos: Rm(-0.85, 1.65, -0.7), look: Rm(-0.9, 1.4, 2.1) }, { pos: Rm(-0.85, 1.65, -0.45), look: Rm(-0.9, 1.4, 2.1) }, f, s.a, s.b), h = held(cam, Ck, "letter", 1.15);
    return { light: "room", walls: POST, lampAt: Rm(-0.5, 2.8, 0.4), dof: 0.03, focus: head(Ck), cam,
      people: [P("clerk", Ck, "nervous", 0, { heading: PI, hw: h.hw })], cards: [h.card], grips: h.grips,
      fg: [{ kind: "counter", p: Rm(0, 0, 1.5), w: 3.2 }, { kind: "crateC", p: Rm(-1.35, 1.05, 1.4), yaw: 0.1 }, { kind: "pigeon", p: Rm(0.4, 0, 3.95), w: 3.2 }],
      subjects: [["the clerk", head(Ck), 0.25]] }; },
  // Too late. The bricks had already made it to Vernal.: the bank's red front finished on Main Street; the bricklayer, trowel in
  // hand, stands proudly by a pile of empty crates
  late: (s, f) => { const Ms = Tn(0.9, 0, 2.0), hd = add(Ms, -0.3, 0.95, -0.1);
    const cam = move({ pos: Tn(0.0, 1.15, -3.2), look: Tn(0.0, 2.2, 9) }, { pos: Tn(0.0, 1.15, -2.9), look: Tn(0.0, 2.2, 9) }, f, s.a, s.b);
    return { light: "town", dof: 0.01, focus: head(Ms), cam: { ...cam, fov: 54 },
      people: [P("mason", Ms, "beam", 0, { heading: PI - 0.3, hw: [hd] })], grips: [hd],
      fg: [{ kind: "trowel", p: hd, yaw: 0.5 }, { kind: "crate", p: Tn(-0.6, 0, 2.3), yaw: 0.3 }, { kind: "crate", p: Tn(-0.65, CRATE.h + 0.02, 2.35), yaw: -0.2 }, { kind: "crate", p: Tn(-1.2, 0, 2.7), yaw: 0.8 }, { kind: "crate", p: Tn(-0.3, 0, 1.6), yaw: 1.4 }],
      wholes: [bankBox], likeOk: ["the bank"],
      subjects: [["the bank", Tn(BANK.x, 5.0, BANK.z), 1.5], ["the bricklayer", head(Ms), 0.25]] }; },
  // That bank still stands on Vernal's Main Street,: today: the same red front in today's light; two visitors walk past on the
  // sidewalk
  stands: (s, f) => { const u = u01(s, f), V1 = Tn(0.4 + 0.8 * u, 0, 2.0), V2 = Tn(-0.4 + 0.8 * u, 0, 2.6);
    const cam = move({ pos: Tn(0.3, 1.15, -3.2), look: Tn(0.0, 2.2, 9) }, { pos: Tn(0.2, 1.15, -2.9), look: Tn(0.0, 2.2, 9) }, f, s.a, s.b);
    return { light: "today", dof: 0.01, focus: head(V1), cam: { ...cam, fov: 54 },
      people: [P("visitor", V1, "smile", 0, { side: { phase: ph(f, 0.05), mirror: false, stride: 0.55 } }), P("tourist", V2, "smile", 0, { side: { phase: ph(f, 0.05, 0.5), mirror: false, stride: 0.55 } })],
      wholes: [bankBox], likeOk: ["the bank"],
      subjects: [["the bank", Tn(BANK.x, 5.0, BANK.z), 1.5], ["the visitor", head(V1), 0.25]] }; },
  // ...known as the Parcel Post Bank.: closer on the bank's front today, the tourist looking up at it (pill PARCEL POST BANK)
  known: (s, f) => { const Vt = Tn(0.4, 0, 3.0);
    const cam = move({ pos: Tn(-0.2, 1.0, -0.6), look: Tn(0.2, 2.2, 9) }, { pos: Tn(-0.2, 1.0, -0.3), look: Tn(0.2, 2.3, 9) }, f, s.a, s.b);
    return { light: "today", dof: 0.01, focus: head(Vt), cam: { ...cam, fov: 58 },
      people: [P("tourist", Vt, "beam", 0, { heading: PI - 0.6, headTilt: 0.1 })],
      likeOk: ["the bank"],
      subjects: [["the bank's front", Tn(BANK.x, 4.3, BANK.z), 1.5], ["the tourist", head(Vt), 0.25]] }; },
  // And one of its mailed bricks now sits in the Smithsonian.: a museum gallery: one pressed brick in a glass case; a visitor leans
  // to look (pill SMITHSONIAN / NATIONAL POSTAL MUSEUM)
  museum: (s, f) => { const Cs = Rm(0.0, 0, 1.9), Bc = add(Cs, -0.05, 1.02 + BRICK.h / 2, 0.02), Vt = Rm(0.45, 0, 1.5);
    const cam = move({ pos: Rm(0.3, 1.5, -2.0), look: Rm(0.3, 1.2, 1.6) }, { pos: Rm(0.3, 1.5, -1.7), look: Rm(0.3, 1.2, 1.6) }, f, s.a, s.b);
    return { light: "room", walls: MUSEUM, lampAt: Rm(-0.3, 2.7, 1.0), dof: 0.03, focus: Bc, cam,
      people: [P("visitor", Vt, "beam", -0.6, { heading: PI - 0.6 })],
      fg: [{ kind: "case", p: Cs }, { kind: "brick", p: Bc, yaw: 0.2 }],
      wholes: [["the case", add(Cs, -0.35, 0, -0.3), add(Cs, 0.35, 1.45, 0.3)]],
      subjects: [["the brick", Bc, 0.06], ["the visitor", head(Vt), 0.25]] }; },
  // What's the strangest thing you'd ever send through the mail?: back to 1916: Coltharp, right of centre, in front of his finished
  // bank, pleased; the mascot walks in on the sidewalk at the left and smacks Subscribe (the end card)
  end: (s, f) => { const Cp = Tn(-0.25, 0, 4.5);
    const cam = move({ pos: Tn(0.3, 1.6, -0.5), look: Tn(0.2, 1.8, 9) }, { pos: Tn(0.3, 1.6, -0.1), look: Tn(0.2, 1.8, 9) }, f, s.a, s.b);
    return { light: "town", dof: 0.01, focus: head(Cp), cam: { ...cam, fov: 54 }, likeOk: ["the bank"],
      people: [P("coltharp", Cp, "smile", 0.3, { heading: PI })],
      fg: [{ kind: "crate", p: Tn(-0.75, 0, 6.2), yaw: 0.2 }],
      subjects: [["Coltharp", head(Cp), 0.25]] }; },
};

/** framing trims from the local framing check: dx slides the camera sideways (metres, + = to its right), dy moves only its
 *  aim up or down, z widens the lens */
const TRIM: Record<string, { dx?: number; dy?: number; z?: number; like?: string[] }> = {
  hook: { dy: -1.6, z: 1.1 }, wrap: { dy: 0.1, z: 1.3 }, crate10: { dy: 0.1, z: 1.3 }, ten: { dy: 0.1, z: 1.3 }, parcel: { dx: 0.2 }, noticed: { z: 1.15 }, rule: { dy: 0.12, z: 1.2 }, sayso: { z: 1.25 }, road: { dy: -4 }, coltharp: { dy: 0.05, z: 1.35 }, mapA: { z: 1.2, dx: 0.3 }, late: { z: 1.1 }, stands: { z: 1.1 }, museum: { dx: 0.2 },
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
const WHIP = new Set(["wrap", "tons", "vernal", "director", "coltharp", "limit", "mapA", "po", "noticed", "late", "museum", "end"]);
/** cuts inside a shot (a new angle on the same moment), each on a caption group's start */
const INNER: Record<string, () => number> = {};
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
  { key: "15000", kind: "pill", text: "ABOUT 15,000 BRICKS", f0: S("wrap"), f1: B("wrap"), y: 21, size: 70 },
  { key: "ten", kind: "pill", text: "10 PER CRATE", f0: S("crate10"), f1: B("crate10"), y: 21, size: 80 },
  { key: "1500", kind: "pill", text: "ABOUT 1,500 CRATES", f0: S("crates"), f1: B("crates"), y: 21, size: 70 },
  { key: "37", kind: "pill", text: "ABOUT 37 TONS", f0: S("tons"), f1: B("tons"), y: 21, size: 80 },
  { key: "400", kind: "pill", text: "ABOUT 400 MILES", f0: G("nearly 400"), f1: B("road"), y: 21, size: 80 },
  { key: "vernal", kind: "pill", text: "VERNAL, UTAH", sub: "1916", f0: S("vernal"), f1: B("vernal"), y: 21, size: 80 },
  { key: "slc", kind: "pill", text: "SALT LAKE CITY", f0: S("yard"), f1: B("yard"), y: 21, size: 80 },
  { key: "coltharp", kind: "pill", text: "W.H. COLTHARP", sub: "BANK DIRECTOR", f0: G("william coltharp"), f1: B("coltharp"), y: 21, size: 80 },
  { key: "pp", kind: "pill", text: "PARCEL POST", sub: "SINCE 1913", f0: S("parcel"), f1: B("parcel"), y: 21, size: 80 },
  { key: "half", kind: "pill", text: "LESS THAN HALF", sub: "THE FREIGHT PRICE", f0: S("cheaper"), f1: B("cheaper"), y: 21, size: 80 },
  { key: "50", kind: "pill", text: "50 LB LIMIT", f0: S("limit"), f1: B("limit"), y: 21, size: 80 },
  { key: "colo", kind: "pill", text: "VIA COLORADO", f0: S("mapA"), f1: B("mapA"), y: 21, size: 80 },
  { key: "2tons", kind: "pill", text: "2 TONS OF MAIL A DAY", f0: G("in about 2"), f1: B("po"), y: 21, size: 66 },
  { key: "200", kind: "pill", text: "200 LB A DAY", sub: "ONE SENDER, ONE RECIPIENT", f0: S("rule"), f1: B("rule"), y: 21, size: 80 },
  { key: "ppb", kind: "pill", text: "PARCEL POST BANK", f0: S("known"), f1: B("known"), y: 21, size: 80 },
  { key: "smith", kind: "pill", text: "SMITHSONIAN", sub: "NATIONAL POSTAL MUSEUM", f0: G("in the smithsonian"), f1: B("museum"), y: 21, size: 80 },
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
  muteGroups("about", "15,000 bricks"),
  muteGroups("about 1,500", "about 1,500"),
  muteGroups("about 37", "about 37"),
  muteGroups("nearly 400", "nearly 400"),
  muteGroups("in 1916", "utah"),
  muteGroups("in salt lake", "in salt lake"),
  muteGroups("william coltharp", "william coltharp"),
  muteGroups("less than half", "the freight price"),
  muteGroups("over 50 pounds", "over 50 pounds"),
  muteGroups("in about 2", "of mail a day"),
  muteGroups("over 200", "to one person"),
  muteGroups("as the parcel", "as the parcel"),
  muteGroups("in the smithsonian", "in the smithsonian"),
];
