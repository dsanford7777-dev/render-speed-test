// The Liberty Bell: every shot's camera, cast and props, frame by frame. Cuts come from the narration (timeline.ts) and sit on
// caption group starts, so re-timing the voice re-times the shots. Sets are in place.ts; in each, cameras mostly sit on the -z
// side looking toward +z (world +x is screen LEFT). The bell's front (its crack) faces -z. 2,080 POUNDS is the 1753 bell's
// weight: it is only ever shown with the 1753 bell.
import type { Expr } from "../bridge/toon";
import { V3, FPS, Hl, Tn, Rm, BELL, STAND, FRAME, TOWER, CLOCK, HOUSE, STATE, TEST, SetKey, groundY } from "./place";
import { rAtY, BY } from "./bshape";
import { TOTAL, words, wordAt } from "./timeline";
import { groupWords } from "../shared/capgroup";
import { SHAKE } from "../shared/shake";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
/** hall: today's glass hall; belfry: the 1840s steeple; tower: the 1944 tower hall; town: Philadelphia outdoors */
export type Light = "hall" | "belfry" | "tower" | "town";

/** the captions' tidy grouping (shared/capgroup.ts) and the phrases it must never split */
export const CAP_TIDY = { size: 55, width: 690, keep: ["liberty bell", "the repair", "with a drill", "drill marks", "most people miss", "90 years", "hard ringing", "the bell split", "in 1846", "washington's birthday", "metal workers", "two edges", "loud and clear", "until noon", "brand-new crack", "short spelling", "of philadelphia", "word liberty", "irreparably cracked", "rang freely", "special days", "gently tapped", "on d-day", "first crack", "from london", "test ring", "two local workmen", "cast it again", "save it", "what do you think"] };
export const GROUPS = groupWords(words(), [], FPS, CAP_TIDY);
export const GROUP_STARTS = GROUPS.map((g) => Math.ceil(g.s * FPS));
const snap = (f: number) => (f === 0 ? 0 : GROUP_STARTS.reduce((b, g) => (Math.abs(g - f) < Math.abs(b - f) ? g : b), GROUP_STARTS[0]));
/** the caption group that starts with these words (its first frame; -1 if none, never throws: Root imports every comp) */
const G = (head: string) => { const h = head.toLowerCase(); const g = GROUPS.find((x) => x.ws.map((w) => w.w.toLowerCase().replace(/[^\w'$-]/g, "")).join(" ").startsWith(h)); if (!g) return -1; return Math.ceil(g.s * FPS); };

// every cut on a caption group's start (no shot under 45 frames)
const W = (seg: number, w: string) => snap(wordAt(seg, w));
const CUTS: [string, number][] = [
  ["hookA", 0],                    // The famous crack in the Liberty Bell isn't the crack.
  ["repair", W(1, "It's")],        // It's the repair. Workers made that wide gap
  ["drillA", W(2, "on")],          // on purpose, with a drill.
  ["marks", W(3, "Look")],         // Look closely, and you can still see the drill marks running down it.
  ["hair", W(4, "The")],           // The crack that really silenced the bell is one most people miss.
  ["ring", W(5, "You")],           // You see, nobody wrote down when, but most likely, after about 90 years of hard ringing,
  ["split", W(5, "the")],          // the bell split. A thin crack like that
  ["rattle", W(6, "rattles")],     // rattles every time the bell rings.
  ["city", W(7, "So")],            // So in 1846, the city wanted it ringing again for Washington's birthday.
  ["drillB", W(8, "Metal")],       // Metal workers drilled along the crack,
  ["widen", W(8, "widening")],     // widening it so the two edges couldn't touch.
  ["holiday", W(9, "On")],         // On the holiday, the bell rang out, loud and clear.
  ["noon", W(10, "Until")],        // Until noon. Then a brand-new
  ["zig", W(11, "crack")],         // crack zigzagged up through its side.
  ["runs", W(12, "It")],           // It runs from the bell's short spelling of Philadelphia up through the word Liberty.
  ["paper", W(13, "A")],           // A newspaper said the old bell now hung "irreparably cracked."
  ["silent", W(14, "It")],         // It never rang freely again.
  ["tap", W(14, "On")],            // On special days, it is only gently tapped, like with a mallet on D-Day.
  ["crate", W(15, "It")],          // It wasn't even its first crack: the bell first shipped from London
  ["test", W(15, "cracked")],      // cracked on its very first test ring.
  ["cast", W(16, "Two")],          // Two local workmen melted it down and cast it again.
  ["born", W(17, "So")],           // So this bell was born from a crack, and silenced by one.
  ["photo", W(18, "And")],         // And the crack everyone photographs was supposed to save it.
  ["end", W(19, "Should")],        // Should they have left that first crack alone? What do you think? (the end card)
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
/** things held up: the city's order (a letter), the Public Ledger, a phone */
export type CardKind = "letter" | "ledger" | "phone";
export type Card = { kind: CardKind; p: V3; spin: number; s: number; flat?: boolean; wall?: boolean };
export type Tube = { pts: V3[]; r: number; kind: "rope" | "sally" | "mark" | "skin" | "sleeve" | "wood" | "iron" };
export type St3 = {
  light: Light;
  /** switch the sun's shadow map off for this picture */
  flatSun?: boolean;
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number; sun?: V3;
  people?: Person3[]; subjects?: [string, V3, number][];
  cards?: Card[];
  /** round things drawn point to point with an ink edge (world.ts): bell ropes, rattle marks, a pointing hand */
  tubes?: Tube[];
  /** hands on a held card: ink dots at these points (the holder's hands end there too) */
  grips?: V3[];
  /** things that must be whole in frame or fully out (name, min corner, max corner) */
  wholes?: [string, V3, V3][];
  /** the room's lamp at this point */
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
export const CARD_W: Record<CardKind, number> = { letter: 0.216, ledger: 0.58, phone: 0.075 };
/** a paper held up in front of a standing figure at p: centred at y, 0.22 m toward the camera; both hands on its side edges */
const held = (c: Cam, p: V3, kind: CardKind, y = 0.95, s = 1): { card: Card; hw: V3[]; grips: V3[] } => {
  const tx = c.pos[0] - p[0], tz = c.pos[2] - p[2], l = Math.hypot(tx, tz) || 1, cp = add(p, (tx / l) * 0.22, y, (tz / l) * 0.22), r = camRight(c), e = (CARD_W[kind] / 2 - 0.002) * s;
  const L = add(cp, -r[0] * e, -0.04, -r[2] * e), Rr = add(cp, r[0] * e, -0.04, r[2] * e);
  return { card: { kind, p: cp, spin: 0, s }, hw: [L, Rr], grips: [L, Rr] }; };
/** a phone held up in both hands at p (a point in space), seen from behind it */
const phone = (p: V3): { card: Card; hw: V3[] } => ({ card: { kind: "phone", p, spin: 0, s: 1 }, hw: [add(p, 0.04, -0.06, 0), add(p, -0.04, -0.06, 0)] });
const gnd = (set: SetKey, p: V3): V3 => [p[0], groundY(set, p[0], p[2]), p[2]];
void gnd;
const ph = (f: number, rate = 0.06, o = 0) => (f * rate + o) % 1;

// ---- places ----
/** the bell's axle in each set and the bell's front surface at height y above its lip */
const AX_H: V3 = Hl(STAND.x, STAND.y, STAND.z), AX_B: V3 = Rm(FRAME.x, FRAME.y, FRAME.z), AX_T: V3 = Rm(TOWER.x, TOWER.by, TOWER.bz), AX_X: V3 = Tn(TEST.x, 2.45, TEST.z);
const lipY = (ax: V3) => ax[1] - BELL.axle;
const face = (ax: V3, y: number, dx = 0): V3 => [ax[0] + dx, lipY(ax) + y, ax[2] - rAtY(y)];
/** the bell's whole box (for "whole or out"), its yoke included */
const bellBox = (ax: V3, name = "the bell"): [string, V3, V3] => [name, add(ax, -0.9, -BELL.axle, -0.62), add(ax, 0.9, 0.2, 0.62)];
const BH = 0.62; // the subject point on the bell: its waist
/** the bell's stage at frame f between frames a and b through the given stages */
const stage = (f: number, a: number, b: number, list: number[]) => list[Math.min(list.length - 1, Math.max(0, Math.floor(((f - a) / Math.max(1, b - a)) * list.length)))];
/** the ringing wheel's middle (bprops bellW) in the belfry, and the rope's run over its rim down to its front */
const WHEEL: V3 = add(AX_B, 1.14, 0, 0);
const overRim = (): V3[] => [100, 125, 150, 172].map((d) => add(WHEEL, 0, 0.535 * Math.sin((d * Math.PI) / 180), 0.535 * Math.cos((d * Math.PI) / 180)));
/** a soft bell rope: over the wheel's rim (centre `wh`), down through `via`, its end lying on the ground */
const ropeAt = (wh: V3, via: V3[]): Tube[] => { const last = via[via.length - 1], g = (x: number, z: number): V3 => [last[0] + x, 0.035, last[2] + z];
  return [{ pts: [...[100, 125, 150, 172].map((d) => add(wh, 0, 0.535 * Math.sin((d * Math.PI) / 180), 0.535 * Math.cos((d * Math.PI) / 180))), ...via, g(0, -0.06), g(-0.2, -0.2), g(-0.42, 0), g(-0.24, 0.16)], r: 0.026, kind: "rope" },
    { pts: [add(via[0], 0, 0.3, 0), add(via[0], 0, -0.02, 0)], r: 0.05, kind: "sally" }]; };
/** a hall visitor's barrier in front of the bell */
const barrier = (): { kind: string; p: V3; w: number } => ({ kind: "barrier", p: Hl(0, 0, -0.15), w: 26 });

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // The famous crack in the Liberty Bell isn't the crack.: frame 0 is the strangest moment (PRODUCTION.md "First frame"): a
  // workman boring a drill into the crack of the Liberty Bell, big and close, both hands on the brace (pill LIBERTY BELL)
  hookA: (s, f) => { const tip = face(AX_B, 0.27), dx = 0.93, dz = -0.368, yaw = Math.atan2(-dx, -dz), Wk: V3 = [tip[0] + dx * 0.77, 0, tip[2] + dz * 0.77];
    const turn = 0.035 * Math.sin((f - s.a) * 0.55), kn = add(tip, dx * 0.49, 0, dz * 0.49), gr = add(tip, dx * 0.33 + Math.cos(yaw) * 0.13, turn, dz * 0.33 - Math.sin(yaw) * 0.13);
    const cam = move({ pos: Rm(0.34, 1.5, -2.55), look: Rm(0.34, 1.33, 0.6) }, { pos: Rm(0.33, 1.49, -2.45), look: Rm(0.33, 1.33, 0.6) }, f, s.a, s.b);
    // bronze chips and sparks flying off the bit
    const chip = [[-0.05, 0.09], [-0.11, 0.03], [-0.09, -0.07], [0.02, 0.11]].map(([x, y], i) => { const k = 0.8 + 0.3 * Math.sin(f * 1.3 + i * 2); return { pts: [add(tip, x * 0.5 * k, y * 0.5 * k, -0.03), add(tip, x * 1.3 * k, y * 1.3 * k, -0.04)], r: 0.008, kind: "mark" as const }; });
    return { light: "belfry", lampAt: Rm(0.3, 2.4, -1.4), dof: 0.01, focus: tip, cam: { ...cam, fov: 52 },
      people: [P("smith1", Wk, "set", -0.6, { heading: PI + 0.9, hw: [kn, gr] })], grips: [kn, gr],
      fg: [{ kind: "bell", p: AX_B, w: 11 }, { kind: "frame", p: Rm(FRAME.x, 0, FRAME.z) }, { kind: "brace", p: tip, yaw }], tubes: chip,
      crop: ["the bell"], likeOk: ["the bell"],
      subjects: [["the worker", head(Wk), 0.25], ["the drill in the crack", tip, 0.05]] }; },
  // It's the repair. Workers made that wide gap: close on the wide gap: its dark inside and the round drill marks along its edges,
  // the camera gliding up it
  repair: (s, f) => { const u = u01(s, f), y = 0.12 + 0.2 * u, c = face(AX_H, y);
    const cam = { pos: add(c, 0.08, 0.06, -0.62), look: add(c, 0, -0.06, 0), fov: 40, roll: 0 };
    return { light: "hall", closeup: true, dof: 0.02, focus: c, cam,
      fg: [{ kind: "bell", p: AX_H, w: 0 }, { kind: "stand", p: Hl(STAND.x, 0, STAND.z) }], crop: ["the bell"], likeOk: ["the bell"],
      subjects: [["the gap", c, 0.05]] }; },
  // on purpose, with a drill.: 1846, the belfry: a metal worker beside the bell bores into it with a carpenter's brace, both hands on it
  drillA: (s, f) => { const tip = face(AX_B, 0.3), Wk = Rm(-0.72, 0, 0.32), d = [Wk[0] - tip[0], Wk[2] - tip[2]], l = Math.hypot(d[0], d[1]), dx = d[0] / l, dz = d[1] / l, yaw = Math.atan2(-dx, -dz);
    const turn = 0.03 * Math.sin((f - s.a) * 0.5), kn = add(tip, dx * 0.49, 0, dz * 0.49), gr = add(tip, dx * 0.33 + Math.cos(yaw) * 0.13, turn, dz * 0.33 - Math.sin(yaw) * 0.13);
    const cam = move({ pos: Rm(0.3, 1.6, -3.2), look: Rm(-0.42, 1.12, 0.6) }, { pos: Rm(0.27, 1.6, -3.05), look: Rm(-0.42, 1.12, 0.6) }, f, s.a, s.b);
    return { light: "belfry", lampAt: Rm(0.4, 2.6, -1.4), dof: 0.02, focus: tip, cam: { ...cam, fov: 56 },
      people: [P("smith1", Wk, "set", -0.6, { heading: PI + 0.9, hw: [kn, gr] })], grips: [kn, gr],
      fg: [{ kind: "bell", p: AX_B, w: 6 }, { kind: "frame", p: Rm(FRAME.x, 0, FRAME.z) }, { kind: "brace", p: tip, yaw }],
      wholes: [["the bell", add(AX_B, -0.6, -BELL.axle, -0.6), add(AX_B, 0.6, -0.1, 0.6)]], likeOk: ["the bell"],
      subjects: [["the worker", head(Wk), 0.25], ["the brace", tip, 0.05]] }; },
  // Look closely, and you can still see the drill marks running down it.: today, very close and from the side and a little below:
  // the rows of half-round drill holes down both walls of the gap; a visitor's finger (red sleeve) traces down them
  marks: (s, f) => { const u = smooth(u01(s, f)), y = 0.34 - 0.17 * u, c = face(AX_H, y);
    const cam = { pos: add(c, -0.4, -0.13, -0.57), look: add(c, 0.012, -0.012, 0), fov: 40, roll: -0.12 };
    const tipP = add(c, 0.032, -0.004, -0.016), k1 = add(tipP, 0.052, -0.012, -0.018), palm = add(k1, 0.022, -0.012, -0.008), wr = add(palm, 0.022, -0.016, -0.006);
    return { light: "hall", closeup: true, dof: 0.01, focus: c, cam,
      fg: [{ kind: "bell", p: AX_H, w: 0 }, { kind: "stand", p: Hl(STAND.x, 0, STAND.z) }], crop: ["the bell"], likeOk: ["the bell"],
      tubes: [{ pts: [tipP, k1], r: 0.0095, kind: "skin" }, { pts: [k1, palm], r: 0.027, kind: "skin" },
        { pts: [add(k1, -0.004, -0.017, -0.004), add(k1, -0.02, -0.02, -0.004)], r: 0.0095, kind: "skin" }, { pts: [add(k1, 0.008, -0.034, -0.002), add(k1, -0.006, -0.038, -0.002)], r: 0.009, kind: "skin" },
        { pts: [palm, wr], r: 0.022, kind: "skin" }, { pts: [wr, add(wr, 0.09, -0.075, -0.03), add(wr, 0.32, -0.3, -0.1)], r: 0.032, kind: "sleeve" }],
      subjects: [["the drill marks", c, 0.05]] }; },
  // The crack that really silenced the bell is one most people miss.: the camera rises from the top of the gap up the thin dark
  // line, through PHILADA and LIBERTY, then eases back to show the whole front: the thin line above the wide gap
  hair: (s, f) => { const u = u01(s, f), k = smooth(u / 0.55), back = smooth((u - 0.55) / 0.45), c = face(AX_H, BY.gapTop + (BY.crackTop - BY.gapTop) * k);
    const near: Shot = { pos: add(c, 0.05, 0.02, -0.55), look: c }, far: Shot = { pos: Hl(-0.2, 1.4, -2.7), look: Hl(0.05, 1.15, 1.0) };
    const cam = { ...mix(full(near), full(far), back), fov: 40 + 8 * back };
        return { light: "hall", closeup: back < 0.3, dof: 0.02, focus: back < 0.5 ? c : face(AX_H, 0.3), cam,
      people: [], cards: [], grips: [],
      fg: [{ kind: "bell", p: AX_H, w: 0 }, { kind: "stand", p: Hl(STAND.x, 0, STAND.z) }, barrier()], crop: ["the bell"], likeOk: ["the bell"],
      subjects: [["the thin crack", c, 0.05]] }; },
  // You see, nobody wrote down when, but most likely, after about 90 years of hard ringing,: the belfry, seen from the wheel's
  // side: the rope runs over the big wheel's rim and the ringer hauls on its striped grip, the bell swinging behind
  ring: (s, f) => { const t = (f - s.a) / FPS, sw = 0.55 * Math.sin(t * 2.4), pull = 0.13 * Math.sin(t * 2.4 + 1.6);
    const cam = move({ pos: Rm(3.0, 1.65, -3.0), look: Rm(0.82, 1.45, 0.75) }, { pos: Rm(2.85, 1.63, -2.75), look: Rm(0.82, 1.45, 0.75) }, f, s.a, s.b);
    const H = Rm(1.62, 1.1 + pull, 0.1), r = camRight(cam), Rg = add([H[0], 0, H[2]], -r[0] * 0.27, 0, -r[2] * 0.27);
    return { light: "belfry", lampAt: Rm(1.8, 3.0, -1.4), dof: 0.01, focus: head(Rg), cam: { ...cam, fov: 58 },
      people: [P("ringer", Rg, "set", 0.3, { heading: PI - 0.5, hw: [add(H, 0, 0.12, 0), add(H, 0, -0.14, 0)] })], grips: [add(H, 0.026, 0.12, -0.026), add(H, 0.026, -0.14, -0.026)],
      fg: [{ kind: "bellW", p: AX_B, w: 10, tilt: sw }, { kind: "frame", p: Rm(FRAME.x, 0, FRAME.z) }],
      tubes: [{ pts: [...overRim(), add(H, -0.01, 0.55, 0.03), add(H, 0, 0.15, 0), add(H, 0, -0.15, 0), add(H, 0.04, -0.75, -0.04), Rm(1.62, 0.035, -0.08), Rm(1.42, 0.035, -0.22), Rm(1.2, 0.035, -0.02), Rm(1.38, 0.035, 0.14)], r: 0.026, kind: "rope" },
        { pts: [add(H, -0.006, 0.45, 0.018), add(H, 0, 0.2, 0.001)], r: 0.052, kind: "sally" }],
      crop: ["the frame"],
      subjects: [["the ringer", head(Rg), 0.25], ["the bell", add(AX_B, 0, -0.5, 0), 0.75]] }; },
  // the bell split. A thin crack like that: close on the bell's lip at rest: a thin dark line runs up from the lip
  split: (s, f) => { const u = u01(s, f), c = face(AX_B, 0.2), w = stage(f, s.a, s.a + 24, [10, 9, 1]);
    const cam = move({ pos: add(c, 0.35, 0.18, -1.0), look: add(c, 0, 0.05, 0) }, { pos: add(c, 0.25, 0.15, -0.8), look: add(c, 0, 0.05, 0) }, f, s.a, s.b);
    void u;
    return { light: "belfry", lampAt: Rm(-0.4, 2.2, -0.8), closeup: true, dof: 0.02, focus: c, cam: { ...cam, fov: 40 },
      fg: [{ kind: "bell", p: AX_B, w }, { kind: "frame", p: Rm(FRAME.x, 0, FRAME.z) }], crop: ["the bell"], likeOk: ["the bell"],
      subjects: [["the crack", c, 0.05]] }; },
  // rattles every time the bell rings.: close on the swinging bell, low: the thin crack up from its lip, the lip
  // shaking, buzz marks on both sides
  rattle: (s, f) => { const t = (f - s.a) / FPS, sw = 0.22 * Math.sin(t * 5.2), jit = Math.sin(f * 2.3);
    const cam = move({ pos: Rm(-1.0, 1.2, -1.95), look: Rm(0.0, 1.37, 0.9) }, { pos: Rm(-0.9, 1.2, -1.75), look: Rm(0.0, 1.38, 0.9) }, f, s.a, s.b);
    const r = camRight(cam), mid: V3 = [AX_B[0], lipY(AX_B) + 0.14, AX_B[2] - 0.35];
    const arc = (side: number, d: number, h: number): V3[] => [-1, -0.5, 0, 0.5, 1].map((k) => { const x = side * (d + 0.06 * (1 - k * k) + 0.012 * jit); return add(mid, r[0] * x, k * h, r[2] * x); });
    return { light: "belfry", lampAt: Rm(-1.0, 2.0, -1.2), dof: 0.01, focus: face(AX_B, 0.25), cam: { ...cam, fov: 56 },
      fg: [{ kind: "bellW", p: AX_B, w: 1, tilt: sw, roll: 0.035 * jit }, { kind: "frame", p: Rm(FRAME.x, 0, FRAME.z) }],
      tubes: [{ pts: [...overRim(), add(WHEEL, 0, -0.6, -0.56), add(WHEEL, 0, -2.1, -0.6)], r: 0.026, kind: "rope" },
        ...[-1, 1].flatMap((sd) => [{ pts: arc(sd, 0.59, 0.14), r: 0.014, kind: "mark" as const }, { pts: arc(sd, 0.68, 0.09), r: 0.012, kind: "mark" as const }])],
      crop: ["the bell", "the frame"], likeOk: ["the bell"],
      subjects: [["the crack", face(AX_B, 0.25), 0.05], ["the bell", add(AX_B, 0, -0.5, 0), 0.4]] }; },
  // So in 1846, the city wanted it ringing again for Washington's birthday.: the square, a city official in a top hat holds up the
  // city's order in front of the State House; the camera rises to the steeple where the bell hangs
  city: (s, f) => { const u = u01(s, f), Of = Tn(1.6, 0, 9.5);
    const cam = mix(full({ pos: Tn(2.6, 1.6, 5.4), look: Tn(1.2, 1.55, 14) }), full({ pos: Tn(2.5, 1.6, 5.9), look: Tn(1.2, 1.6, 14) }), smooth(u));
    const h = held(cam, Of, "letter", 1.0);
    return { light: "town", dof: 0.01, focus: head(Of), cam: { ...cam, fov: 56 },
      people: [P("official", Of, "smile", 0.2, { heading: PI + 0.2, hw: h.hw })], cards: [h.card], grips: h.grips, crop: ["the State House"],
      subjects: [["the official", head(Of), 0.25]] }; },
  // Metal workers drilled along the crack,: the belfry, two workers at the bell: one bores with the brace, the other holds the bell
  // steady with both hands (pill STOP DRILLING)
  drillB: (s, f) => { const tip = face(AX_B, 0.38), Wk = Rm(0.75, 0, 0.3), d = [Wk[0] - tip[0], Wk[2] - tip[2]], l = Math.hypot(d[0], d[1]), dx = d[0] / l, dz = d[1] / l, yaw = Math.atan2(-dx, -dz);
    const turn = 0.03 * Math.sin((f - s.a) * 0.5), kn = add(tip, dx * 0.49, 0, dz * 0.49), gr = add(tip, dx * 0.33 + Math.cos(yaw) * 0.13, turn, dz * 0.33 - Math.sin(yaw) * 0.13);
    const W2 = Rm(-0.8, 0, 0.45), hb = [face(AX_B, 0.55, -0.32), face(AX_B, 0.3, -0.42)];
    const cam = move({ pos: Rm(-0.1, 1.75, -4.5), look: Rm(0.0, 1.2, 0.7) }, { pos: Rm(-0.1, 1.75, -4.35), look: Rm(0.0, 1.2, 0.7) }, f, s.a, s.b);
    return { light: "belfry", lampAt: Rm(-0.4, 2.7, -1.6), dof: 0.02, focus: tip, cam: { ...cam, fov: 56 },
      people: [P("smith2", Wk, "set", 0.6, { heading: PI - 0.9, hw: [kn, gr] }), P("smith1", W2, "smile", 0.5, { heading: PI + 0.7, hw: hb })], grips: [kn, gr, ...hb],
      fg: [{ kind: "bell", p: AX_B, w: 6 }, { kind: "frame", p: Rm(FRAME.x, 0, FRAME.z) }, { kind: "brace", p: tip, yaw }],
      crop: ["the bell"], likeOk: ["the bell"],
      subjects: [["the driller", head(Wk), 0.25], ["the other worker", head(W2), 0.25], ["the brace", tip, 0.05]] }; },
  // widening it so the two edges couldn't touch.: close on the crack: the drilled gap grows up it, its edges held apart
  widen: (s, f) => { const u = u01(s, f), c = face(AX_B, 0.28), w = stage(f, s.a, s.b - 10, [1, 6, 2]);
    const cam = { pos: add(c, -0.12, 0.04, -0.85 + 0.15 * u), look: add(c, 0, 0.02, 0), fov: 40, roll: 0 };
    return { light: "belfry", lampAt: Rm(0.3, 2.0, -0.8), closeup: true, dof: 0.02, focus: c, cam,
      fg: [{ kind: "bell", p: AX_B, w }, { kind: "frame", p: Rm(FRAME.x, 0, FRAME.z) }], crop: ["the bell"], likeOk: ["the bell"],
      subjects: [["the gap", c, 0.05]] }; },
  // On the holiday, the bell rang out, loud and clear.: looking up at the State House tower: the bell swings hard in its open bay,
  // ringing strokes either side
  holiday: (s, f) => { const t = (f - s.a) / FPS;
    const cam = move({ pos: Tn(0.1, 2.0, 15.6), look: Tn(0.1, 7.15, 26.2) }, { pos: Tn(0.1, 2.05, 16.2), look: Tn(0.1, 7.15, 26.2) }, f, s.a, s.b);
    const front = STATE.tz - 3, bay = Tn(0, 7.5, front - 0.12), ax = Tn(0, 8.62, front - 1.15), sw = 0.5 * Math.sin(t * 6);
    const ring: Tube[] = [-1, 1].flatMap((sd) => [0, 1, 2].map((i) => { const a = (i - 1) * 0.42, k = 1.02 + 0.08 * Math.sin(t * 12 + i), m = Tn(0, 7.35, front - 2.0);
      return { pts: [add(m, sd * Math.cos(a) * k, Math.sin(a) * k, 0), add(m, sd * Math.cos(a) * (k + 0.32), Math.sin(a) * (k + 0.32), 0)], r: 0.04, kind: "mark" as const }; }));
    return { light: "town", flatSun: true, dof: 0.004, focus: add(ax, 0, -1.2, 0), cam: { ...cam, fov: 48 },
      fg: [{ kind: "bay", p: bay }, { kind: "bellC", p: ax, w: 10, s: 1.35, roll: sw }], tubes: ring,
      crop: ["the State House"],
      subjects: [["the bell in the tower", add(ax, 0, -0.9, -0.6), 0.6]] }; },
  // Until noon. Then a brand-new: the steeple clock close: the minute hand ticks up to twelve
  noon: (s, f) => { const u = u01(s, f), m = Math.max(0, 3 - Math.floor(u * 5)), c = Tn(CLOCK.x, CLOCK.y, CLOCK.z);
    const cam = move({ pos: add(c, 0.6, -1.2, -9.0), look: add(c, 0, -1.1, 0) }, { pos: add(c, 0.5, -1.1, -8.2), look: add(c, 0, -1.0, 0) }, f, s.a, s.b);
    return { light: "town", flatSun: true, dof: 0, focus: c, cam: { ...cam, fov: 40 },
      fg: [{ kind: "hands", p: c, w: m }],
      subjects: [["the clock", c, 0.3]] }; },
  // crack zigzagged up through its side.: the belfry: the bell hanging still after its ringing, a thin new crack zigzagging up from
  // the top of the drilled gap, the ringer staring (pill SECOND CRACK)
  zig: (s, f) => { const c = face(AX_B, 0.62), w = stage(f, s.a, s.a + 36, [2, 3, 4, 5]), Rg = Rm(1.14 + 0.05, 0, -0.95);
    const cam = move({ pos: add(c, 0.34, 0.12, -1.65), look: add(c, 0, -0.04, 0) }, { pos: add(c, 0.3, 0.1, -1.48), look: add(c, 0, -0.04, 0) }, f, s.a, s.b);
    return { light: "belfry", lampAt: Rm(-0.2, 2.4, -1.2), closeup: true, dof: 0.02, focus: c, cam: { ...cam, fov: 42 },
      people: [],
      fg: [{ kind: "bellW", p: AX_B, w }, { kind: "frame", p: Rm(FRAME.x, 0, FRAME.z) }],
      tubes: ropeAt(WHEEL, [add(WHEEL, 0, -0.6, -0.55), add(WHEEL, 0, -1.4, -0.55)]),
      crop: ["the bell"], likeOk: ["the bell"],
      subjects: [["the crack", c, 0.05]] }; void Rg; },
  // It runs from the bell's short spelling of Philadelphia up through the word Liberty.: today, close on the bell's band: the camera
  // rises along the thin crack from PHILADA to LIBERTY
  runs: (s, f) => { const u = u01(s, f), y = BY.line2 - 0.1 + (BY.line1 + 0.05 - (BY.line2 - 0.1)) * smooth(u), c = face(AX_H, y);
    const cam = { pos: add(c, 0.1, -0.04, -0.75), look: c, fov: 40, roll: 0 };
    return { light: "hall", closeup: true, dof: 0.02, focus: c, cam,
      fg: [{ kind: "bell", p: AX_H, w: 0 }, { kind: "stand", p: Hl(STAND.x, 0, STAND.z) }], crop: ["the bell"], likeOk: ["the bell"],
      subjects: [["the band", c, 0.05]] }; },
  // A newspaper said the old bell now hung "irreparably cracked.": a man in the street reads the Public Ledger, frowning, the State
  // House's steeple behind him (pill PUBLIC LEDGER / FEB. 26, 1846)
  paper: (s, f) => { const Rd = Tn(-1.2, 0, 8.0);
    // (a step back and aimed a little up, so the hat sits clear under the pill; the paper stays above the captions)
    const cam = move({ pos: Tn(-1.0, 1.3, 3.85), look: Tn(-1.3, 1.25, 12) }, { pos: Tn(-1.05, 1.3, 4.1), look: Tn(-1.3, 1.25, 12) }, f, s.a, s.b);
    const h = held(cam, Rd, "ledger", 1.08, 0.9);
    return { light: "town", dof: 0.01, focus: head(Rd), cam: { ...cam, fov: 54 },
      people: [P("reader", Rd, "sad", 0, { heading: PI, hw: h.hw })], cards: [h.card], grips: h.grips, crop: ["the State House"],
      fg: [{ kind: "barrel", p: Tn(-1.68, 0, 6.9) }, { kind: "barrel", p: Tn(-0.3, 0, 7.15) }],
      subjects: [["the reader", head(Rd), 0.25], ["the paper", h.card.p, 0.05]] }; },
  // It never rang freely again.: the belfry, still: the rope hangs slack from the wheel and is tied off on a post's iron cleat,
  // its spare end coiled; the cracked bell hangs silent behind
  silent: (s, f) => { const cam = move({ pos: Rm(0.6, 1.55, -2.9), look: Rm(0.48, 1.22, 0.6) }, { pos: Rm(0.6, 1.52, -2.6), look: Rm(0.52, 1.2, 0.6) }, f, s.a, s.b);
    const K = Rm(0.86, 1.2, -0.5), turns: V3[] = [];
    for (let i = 0; i <= 36; i++) { const a = (i / 36) * PI * 6; turns.push(add(K, 0.11 * Math.sin(a), 0.07 * Math.sin(a * 2) - 0.0016 * i, -0.04 - 0.035 * Math.cos(a))); }
    const coil = (k: number): V3[] => Array.from({ length: 17 }, (_, i) => { const a = (i / 16) * PI * 2; return add(K, 0.01 * k + (0.1 + 0.012 * k) * Math.sin(a), -0.27 + 0.2 * Math.cos(a) - 0.015 * k, -0.11 - 0.012 * k); });
    return { light: "belfry", lampAt: Rm(-0.5, 2.6, -1.6), dof: 0.01, focus: K, cam: { ...cam, fov: 56 },
      fg: [{ kind: "bellW", p: AX_B, w: 0 }, { kind: "frame", p: Rm(FRAME.x, 0, FRAME.z) }],
      tubes: [{ pts: [Rm(0.86, 0, -0.45), Rm(0.86, 1.3, -0.45)], r: 0.075, kind: "wood" }, { pts: [add(K, -0.17, 0, -0.04), add(K, 0.17, 0, -0.04)], r: 0.022, kind: "iron" },
        { pts: [...overRim(), add(WHEEL, -0.02, -0.55, -0.56), Rm(1.0, 1.15, 0.25), Rm(0.9, 1.05, -0.2), add(K, 0, 0, -0.06), ...turns], r: 0.026, kind: "rope" },
        { pts: [add(K, 0, -0.04, -0.09), ...coil(0), ...coil(1), ...coil(2), add(K, -0.02, -0.55, -0.14), Rm(0.84, 0.2, -0.64), Rm(0.72, 0.035, -0.75), Rm(0.45, 0.035, -0.72)], r: 0.022, kind: "rope" },
        { pts: [add(WHEEL, -0.008, -0.12, -0.55), add(WHEEL, -0.018, -0.48, -0.562)], r: 0.052, kind: "sally" }],
      crop: ["the frame", "the bell"], likeOk: ["the bell"],
      subjects: [["the tied rope", K, 0.1], ["the bell", add(AX_B, 0, -0.5, 0), 0.4]] }; },
  // On special days, it is only gently tapped, like with a mallet on D-Day.: 1944, the tower hall: the mayor, a wooden mallet in his
  // hand above the caption band, taps the bell's side three times (the mallet swings from his grip; short strokes at each touch)
  tap: (s, f) => { const k = f - s.a, c = (((k - 24) % 30) + 30) % 30, Mr = Rm(TOWER.x + 1.07, 0, 0.55);
    const swing = k >= 90 ? 0.1 + 0.5 * smooth((k - 90) / 8) : c < 6 ? 0.1 * Math.sin((c / 6) * PI) : c < 22 ? 0.8 * smooth((c - 6) / 16) : 0.8 * (1 - ((c - 22) / 8) ** 2);
    const hy = 0.73, r = rAtY(Rm(0, hy + 0.34, 0)[1] - lipY(AX_T)), sx = Math.sqrt(Math.max(0.01, r * r - 0.14 * 0.14));
    const grip = add(Rm(TOWER.x, hy, TOWER.bz - 0.14), sx + 0.1, 0, 0), hit = add(Rm(TOWER.x, hy + 0.34, TOWER.bz - 0.17), sx, 0, 0), on = k >= 24 && k < 91 && c < 8;
    const marks: Tube[] = on ? [[0.01, 0.15], [-0.11, 0.11], [-0.11, -0.1], [0.01, -0.14]].map(([x, y]) => ({ pts: [add(hit, x * 0.75, y * 0.75, -0.08), add(hit, x * (1.4 + c * 0.05), y * (1.4 + c * 0.05), -0.08)], r: 0.011, kind: "mark" as const })) : [];
    const cam = move({ pos: Rm(TOWER.x + 0.3, 1.45, -2.85), look: Rm(TOWER.x + 0.45, 0.95, 0.8) }, { pos: Rm(TOWER.x + 0.34, 1.45, -2.7), look: Rm(TOWER.x + 0.47, 0.95, 0.8) }, f, s.a, s.b);
    return { light: "tower", lampAt: Rm(TOWER.x - 0.5, 3.0, -1.5), dof: 0.01, focus: hit, cam: { ...cam, fov: 56 },
      people: [P("mayor", Mr, "tender", -0.6, { heading: PI - 0.8, hw: [grip], skinHands: true })], tubes: marks,
      fg: [{ kind: "bell", p: AX_T, w: 0 }, { kind: "stand", p: Rm(TOWER.x, 0, TOWER.bz), w: 1 }, { kind: "rmallet", p: grip, roll: -swing }],
      crop: ["the bell"], likeOk: ["the bell"],
      subjects: [["the mayor", head(Mr), 0.25], ["the mallet", hit, 0.1], ["the bell", face(AX_T, BH), 0.3]] }; },
  // It wasn't even its first crack: the bell first shipped from London: 1752, the new bell from London in its open crate on the
  // quay, a carter pulling the straw off it (no label: this is a quay, not the foundry)
  crate: (s, f) => { const C = Tn(-100, 0, 3.5), ax = add(C, 0, 0.08 + BELL.axle, 0), Ct = add(C, -1.0, 0, -0.55), hand = add(C, -0.82, 0.56, -0.5), hand2 = add(C, -0.82, 0.58, -0.1);
    const cam = move({ pos: add(C, 0.3, 1.75, -5.4), look: add(C, -0.25, 1.1, 0) }, { pos: add(C, 0.25, 1.72, -5.1), look: add(C, -0.25, 1.1, 0) }, f, s.a, s.b);
    return { light: "town", dof: 0.01, focus: add(ax, 0, -0.6, 0), cam: { ...cam, fov: 56 },
      people: [P("carter", Ct, "smile", 0.4, { heading: PI + 0.6, hw: [hand, hand2] })], grips: [hand, hand2],
      fg: [{ kind: "dock", p: C }, { kind: "crate", p: C }, { kind: "bellC", p: ax, w: 7 }],
      wholes: [["the crate", add(C, -0.85, 0, -0.85), add(C, 0.85, 0.6, 0.85)], ["the bell", add(ax, -0.6, -BELL.axle, -0.6), add(ax, 0.6, -0.06, 0.6)]],
      subjects: [["the carter", head(Ct), 0.25], ["the bell", add(ax, 0, -0.5, -0.3), 0.4]] }; },
  // cracked on its very first test ring.: the bell hung on a tall timber test frame on open ground; a man hauls the wheel rope, the
  // bell swings and a crack shoots up from its lip (stamp 2,080 POUNDS)
  test: (s, f) => { const k = f - s.a, sw = k < 18 ? 0.45 * Math.sin((k / 18) * PI) : 0.06 * Math.sin((k - 18) * 0.5) * Math.exp(-(k - 18) / 20), w = k < 16 ? 7 : 8, St = add(AX_X, 1.19, -2.45, -0.95), hy = 1.3 + 0.1 * Math.cos((k / 18) * PI);
    const cam = move({ pos: add(AX_X, -0.12, -0.85, -6.2), look: add(AX_X, -0.12, -0.9, 0.3) }, { pos: add(AX_X, -0.12, -0.85, -6.05), look: add(AX_X, -0.12, -0.9, 0.3) }, f, s.a, s.b);
    return { light: "town", dof: 0.01, focus: add(AX_X, 0, -0.6, 0), cam: { ...cam, fov: 58 },
      people: [P("striker", St, k < 16 ? "set" : "shock", 0.3, { heading: PI, hw: [[St[0] - 0.3, hy, St[2] - 0.03], [St[0] - 0.3, hy - 0.26, St[2] - 0.03]], skinHands: true })],
      fg: [{ kind: "bellW", p: AX_X, w, tilt: sw }, { kind: "frame", p: add(AX_X, 0, -2.45, 0), w: 1 }, ],
      tubes: ropeAt(add(AX_X, 1.14, 0, 0), [[St[0] - 0.3, hy + 0.14, St[2] - 0.03], [St[0] - 0.3, hy - 0.4, St[2] - 0.03]]),
      wholes: [["the frame", add(AX_X, -1.15, -2.45, -1.0), add(AX_X, 1.15, 0.2, 1.0)]],
      subjects: [["the man at the rope", head(St), 0.25], ["the bell", add(AX_X, 0, -0.5, 0), 0.4]] }; },
  // Two local workmen melted it down and cast it again.: the foundry yard: one founder tips a long ladle of glowing bronze into the
  // bell mould while the other watches, the furnace glowing behind (pill PASS AND STOW / 1753)
  cast: (s, f) => { const u = u01(s, f), Mo = Tn(HOUSE.x + 0.6, 0, 9.0), L = add(Mo, 0, 1.06, 0.29), tip = 0.3 + 0.4 * smooth(u * 2.5);
    const P1 = add(Mo, 0.88, 0, 0.45), P2 = add(Mo, -0.88, 0, 0.45);
    const h1 = [add(L, 0.89, 0.02, 0), add(L, 0.67, 0.02, 0)], h2 = [add(L, -0.89, 0.02, 0), add(L, -0.67, 0.02, 0)];
    const cam = move({ pos: add(Mo, 0, 1.3, -5.7), look: add(Mo, 0, 1.28, 0) }, { pos: add(Mo, 0, 1.3, -5.45), look: add(Mo, 0, 1.28, 0) }, f, s.a, s.b);
    const glint = Math.sin(f * 1.7);
    return { light: "town", dof: 0.01, focus: L, cam: { ...cam, fov: 56 },
      people: [P("pass", P1, "set", -0.4, { heading: PI - 0.3, hw: h1, skinHands: true }), P("stow", P2, "smile", 0.4, { heading: PI + 0.3, hw: h2, skinHands: true })],
      fg: [{ kind: "mould", p: Mo, s: 0.7 }, { kind: "ladle", p: L, tilt: -tip, w: 10 }, { kind: "pour", p: add(L, 0, -0.04, -0.28), w: 2.2 }, { kind: "furnace", p: add(Mo, 1.7, 0, 2.6) }, { kind: "shards", p: add(Mo, 0, 0, -1.9) }],
      tubes: [-1, 1].map((sd) => ({ pts: [add(Mo, sd * 0.06, 0.82, -0.1), add(Mo, sd * (0.17 + 0.02 * glint), 0.9 + 0.02 * sd * glint, -0.12)], r: 0.01, kind: "mark" as const })),
      wholes: [["the mould", add(Mo, -0.55, 0, -0.55), add(Mo, 0.55, 0.85, 0.55)]],
      subjects: [["the founder", head(P1), 0.25], ["the other founder", head(P2), 0.25], ["the pour", add(L, 0, -0.15, -0.28), 0.05]] }; },
  // So this bell was born from a crack, and silenced by one.: today: the bell whole in the quiet hall, wide, a visitor looking at it
  // from the side, the camera arcing slowly round
  born: (s, f) => { const u = u01(s, f), a = (-1 + 7 * smooth(u)) * PI / 180, r = 4.4, c = Hl(0, 1.05, 1.2), V1 = Hl(0.45, 0, -0.2);
    const cam = { pos: [c[0] + Math.sin(a) * r, 1.3, c[2] - Math.cos(a) * r] as V3, look: add(c, 0, 0.0, 0), fov: 50, roll: 0 };
    return { light: "hall", dof: 0.01, focus: face(AX_H, 0.3), cam,
      people: [P("v2", V1, "tender", -0.4, { heading: PI + 0.6 })],
      fg: [{ kind: "bell", p: AX_H, w: 0 }, { kind: "stand", p: Hl(STAND.x, 0, STAND.z) }, barrier()],
      wholes: [bellBox(AX_H)], likeOk: ["the bell"],
      subjects: [["the bell", face(AX_H, BH), 0.3], ["the visitor", head(V1), 0.25]] }; },
  // And the crack everyone photographs was supposed to save it.: today, two visitors pose for selfies with the bell, phones held
  // up in front of them, the wide gap between them behind
  photo: (s, f) => { const V1 = Hl(-0.45, 0, -0.4), V2 = Hl(0.5, 0, -0.5), p1 = phone(add(V1, -0.25, 1.55, -0.35)), p2 = phone(add(V2, 0.25, 1.58, -0.35));
    const cam = move({ pos: Hl(-0.07, 1.5, -4.7), look: Hl(-0.07, 1.0, 0.5) }, { pos: Hl(-0.07, 1.5, -4.45), look: Hl(-0.07, 1.0, 0.5) }, f, s.a, s.b);
    return { light: "hall", dof: 0.02, focus: face(AX_H, 0.3), cam: { ...cam, fov: 54 },
      people: [P("v1", V1, "beam", 0.3, { heading: PI + 0.25, hw: p1.hw }), P("v2", V2, "smile", -0.3, { heading: PI - 0.25, hw: p2.hw })],
      cards: [p1.card, p2.card], grips: [...p1.hw, ...p2.hw],
      fg: [{ kind: "bell", p: AX_H, w: 0 }, { kind: "stand", p: Hl(STAND.x, 0, STAND.z) }, barrier()], crop: ["the bell"], likeOk: ["the bell"],
      subjects: [["the visitor", head(V1), 0.25], ["the other visitor", head(V2), 0.25], ["the gap", face(AX_H, 0.25), 0.05]] }; },
  // Should they have left that first crack alone? What do you think?: today, the bell right of centre behind its rope barrier, open
  // stone floor at the left where the mascot walks in and smacks Subscribe (the end card)
  end: (s, f) => { const cam = move({ pos: Hl(0.46, 1.9, -3.35), look: Hl(0.46, 1.04, 1.2) }, { pos: Hl(0.46, 1.9, -3.15), look: Hl(0.46, 1.05, 1.2) }, f, s.a, s.b);
    return { light: "hall", dof: 0.01, focus: face(AX_H, 0.4), cam: { ...cam, fov: 50 }, likeOk: ["the bell"], people: [],
      fg: [{ kind: "bell", p: AX_H, w: 0 }, { kind: "stand", p: Hl(STAND.x, 0, STAND.z) }, { kind: "barrier", p: Hl(0.42, 0, -0.85), w: 10 }], crop: ["the bell"],
      subjects: [["the bell", face(AX_H, BH), 0.3]] }; },
};

/** framing trims from the local framing check: dx slides the camera sideways (metres, + = to its right), dy moves only its
 *  aim up or down, z widens the lens */
const TRIM: Record<string, { dx?: number; dy?: number; z?: number; like?: string[] }> = { drillB: { dx: 0.15 }, crate: { dx: 0.22 }, test: { dx: -0.15, like: ["the frame"] } };
const trim = (st: St3, g: string): St3 => { const t = TRIM[g]; if (!t) return st; const c = st.cam, r = camRight(c), dx = t.dx ?? 0;
  const pos = add(c.pos, r[0] * dx, 0, r[2] * dx), look = add(c.look, r[0] * dx, t.dy ?? 0, r[2] * dx);
  return { ...st, cam: { ...c, pos, look, fov: c.fov * (t.z ?? 1) }, likeOk: [...(st.likeOk ?? []), ...(t.like ?? [])] }; };
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = trim(SPECS[s.g](s, f), s.g), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, sw = SHAKE.sway * 0.0032 * Math.min(d, 60) * (st.closeup ? 0.3 : 1);
  return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
/** a sideways blur on the cuts that whip, and on the cuts inside a shot */
const WHIP = new Set(["drillA", "ring", "city", "holiday", "paper", "tap", "crate", "cast", "end"]);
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
  { key: "bell", kind: "pill", text: "LIBERTY BELL", noPop: true, f0: 0, f1: B("hookA"), y: 21, size: 90 },
  { key: "stop", kind: "pill", text: "STOP DRILLING", f0: S("drillB"), f1: B("drillB"), y: 21, size: 80 },
  { key: "feb23", kind: "stamp", text: "FEB. 23, 1846", f0: S("holiday"), f1: B("holiday"), y: 21, rot: -4, bg: "#f4ecd8", fg: "#120c16", size: 90 },
  { key: "second", kind: "pill", text: "SECOND CRACK", f0: S("zig"), f1: B("zig"), y: 21, size: 80 },
  { key: "ledger", kind: "pill", text: "PUBLIC LEDGER", sub: "FEB. 26, 1846", f0: S("paper"), f1: B("paper"), y: 21, size: 80 },
  { key: "2080", kind: "stamp", text: "2,080 POUNDS", f0: S("test"), f1: B("test"), y: 21, rot: -4, bg: "#f4ecd8", fg: "#120c16", size: 90 },
  { key: "pass", kind: "pill", text: "PASS AND STOW", sub: "1753", f0: S("cast"), f1: B("cast"), y: 21, size: 80 },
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
void muteGroups;
export const CAPTION_MUTE: [number, number][] = [];
