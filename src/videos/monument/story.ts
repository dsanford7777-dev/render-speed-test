// The Washington Monument: every shot's camera, cast and props, frame by frame. Cuts come from the narration (timeline.ts) and sit
// on caption group starts. Sets are in place.ts; cameras sit on the -z side looking toward +z (world +x is screen LEFT).
// The stump of 1854 is all pale marble (the brownish band was laid in 1879): never draw the band on the stump.
import type { Expr } from "../bridge/toon";
import { V3, FPS, Ml, Rm, Rv, Qy, MON, monW, SetKey, groundY } from "./place";
import { TOTAL, words, wordAt } from "./timeline";
import { groupWords } from "../shared/capgroup";
import { SHAKE } from "../shared/shake";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
export type Light = "day" | "today" | "night" | "room" | "shop" | "lab";

export const CAP_TIDY = { size: 55, width: 690, keep: ["washington monument", "changes color", "a third", "brownish stripe", "twenty years", "civil war", "at its foot", "beef depot monument", "mark twain", "factory chimney", "private donors", "in 1854", "money ran out", "know-nothings", "anti-catholic party", "marble block", "the pope", "the potomac", "that party", "in 1876", "took over", "army engineer", "thomas casey", "massachusetts marble", "near baltimore", "never matched", "very tip", "of aluminum", "precious metal", "biggest aluminum casting", "at tiffany's", "young chemist", "aluminum cheap", "crown jewel", "soda-can metal", "started over"] };
export const GROUPS = groupWords(words(), [], FPS, CAP_TIDY);
export const GROUP_STARTS = GROUPS.map((g) => Math.ceil(g.s * FPS));
const snap = (f: number) => (f === 0 ? 0 : GROUP_STARTS.reduce((b, g) => (Math.abs(g - f) < Math.abs(b - f) ? g : b), GROUP_STARTS[0]));
/** the caption group that starts with these words (its first frame; -1 if none, never throws: Root imports every comp) */
const G = (head: string) => { const h = head.toLowerCase(); const g = GROUPS.find((x) => x.ws.map((w) => w.w.toLowerCase().replace(/[^\w'$-]/g, "")).join(" ").startsWith(h)); if (!g) return -1; return Math.ceil(g.s * FPS); };

// every cut on a caption group's start (no shot under 45 frames)
const W = (seg: number, w: string) => snap(wordAt(seg, w));
const CUTS: [string, number][] = [
  ["stump", 0],                    // The Washington Monument
  ["rise", W(0, "about")],         // about a third of the way up.
  ["band", W(1, "One")],           // One marble below, another above, and a brownish stripe of a third in between.
  ["stood", W(2, "That")],         // That stripe marks where it stood, unfinished, for more than twenty years.
  ["pen", W(3, "During")],         // During the Civil War, cattle were penned and slaughtered at its foot.
  ["paper", W(4, "A")],            // A newspaper called it the Beef Depot Monument.
  ["twain", W(5, "A")],            // A novel co-written by Mark Twain
  ["chimney", W(5, "called")],     // called it a factory chimney with the top broken off.
  ["donor", W(6, "You")],          // You see, private donors were paying for it,
  ["empty", W(6, "and")],          // and in 1854, the money ran out.
  ["men", W(7, "That")],           // That year, men said to be Know-Nothings, a secret anti-Catholic party,
  ["carry", W(7, "stole")],        // stole a marble block sent by the Pope,
  ["dump", W(7, "and") - 5],       // and reportedly dumped it in the Potomac. (cut in the pause before "and", so the shot keeps 45 frames)
  ["takeover", W(8, "Men")],       // Men aligned with that party won control of the society running it,
  ["leave", G("running it")],          // and donors walked away.
  ["congress", W(9, "In")],        // In 1876, Congress took over,
  ["casey", W(9, "and")],          // and Army engineer Thomas Casey shored up the foundation.
  ["oldq", W(10, "The")],          // The old quarry's stone was gone,
  ["mass", G("massachusetts marble")],           // so he tried Massachusetts marble. It came late and off-color,
  ["balt", W(11, "so")],           // so he switched to a quarry near Baltimore.
  ["mismatch", W(12, "The")],      // The stones never matched. And the very tip?
  ["tip", W(13, "A")],             // A small pyramid of aluminum, then considered a precious metal.
  ["cast", W(14, "It")],           // It was the biggest aluminum casting yet,
  ["tiffany", W(14, "and")],       // and its maker showed it off at Tiffany's first.
  ["hall", W(15, "Less")],         // Less than two years later, a young chemist found how to make aluminum cheap.
  ["can", W(16, "So")],            // So the monument's crown jewel is soda-can metal.
  ["end", W(17, "Would")],         // Would you have torn it down and started over?
];
export const SHOTS: ShotDef[] = CUTS.map(([g, a]) => [g, g === "dump" ? a : snap(a)] as [string, number]).map(([g, a], i, L) => ({ id: i + 1, g, a, b: i === L.length - 1 ? TOTAL : L[i + 1][1], k: "3d" as const }));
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
/** things held up: the 1862 newspaper, an engineer's plan, a document */
export type CardKind = "beef" | "plan" | "doc";
export type Card = { kind: CardKind; p: V3; spin: number; s: number; flat?: boolean; wall?: boolean };
export type St3 = {
  light: Light;
  set: SetKey;
  /** switch the sun's shadow map off for this picture */
  flatSun?: boolean;
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number; sun?: V3;
  people?: Person3[]; subjects?: [string, V3, number][];
  cards?: Card[];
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
export const CARD_W: Record<CardKind, number> = { beef: 0.45, plan: 0.42, doc: 0.216 };
/** a paper held up in front of a standing figure at p: centred at y, 0.22 m toward the camera; both hands on its side edges */
const held = (c: Cam, p: V3, kind: CardKind, y = 0.95, s = 1): { card: Card; hw: V3[]; grips: V3[] } => {
  const tx = c.pos[0] - p[0], tz = c.pos[2] - p[2], l = Math.hypot(tx, tz) || 1, cp = add(p, (tx / l) * 0.22, y, (tz / l) * 0.22), r = camRight(c), e = (CARD_W[kind] / 2 - 0.002) * s;
  const L = add(cp, -r[0] * e, -0.04, -r[2] * e), Rr = add(cp, r[0] * e, -0.04, r[2] * e);
  return { card: { kind, p: cp, spin: 0, s }, hw: [L, Rr], grips: [L, Rr] }; };
const gnd = (set: SetKey, p: V3): V3 => [p[0], groundY(set, p[0], p[2]), p[2]];
void gnd;
const ph = (f: number, rate = 0.06, o = 0) => (f * rate + o) % 1;
void ph;

// ---- framing helpers ----
/** a camera at pos looking toward (tx, tz) with the horizon at screen height `hz` (0 = top of the frame) and vertical lens fov */
const hz = (pos: V3, tx: number, tz: number, h: number, fov: number): Cam => {
  const d = Math.hypot(tx - pos[0], tz - pos[2]) || 1, k = 2 * Math.tan((fov * PI) / 360);
  return { pos, look: [tx, pos[1] + d * (h - 0.5) * k, tz], fov, roll: 0 };
};
const mon = (w: number): { kind: string; p: V3; w: number } => ({ kind: "mon", p: Ml(0, 0, 0), w });
/** the stump of 1854, its top (where work stopped) */
const STUMP = MON.stop * 10;
type Fg = NonNullable<St3["fg"]>;
const cow = (p: V3, i: number, yaw: number, graze = false): Fg[number] => ({ kind: "cow", p, w: (i % 2) + (graze ? 2 : 0), yaw });
const fence = (p: V3, len: number, yaw = 0): Fg[number] => ({ kind: "fence", p, w: Math.round(len * 10), yaw });
const fwdSide = (mirror: boolean, phase: number) => ({ phase, mirror, stride: 0.7 });

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // The Washington Monument: the half-built stump, huge and pale, cattle penned round its foot
  stump: (s, f) => { const u = u01(s, f), Z = -170, cam = hz([0, 2.2, Z + 2.5 * u], 0, 0, 0.6, 40);
    const cows: [number, number, number, boolean][] = [[-1.0, 14, 0.2, false], [2.4, 22, PI - 0.25, true], [-3.6, 27, 0.1, false], [0.9, 38, 0.1, false], [-7.5, 45, PI + 0.2, false], [8, 52, -0.2, true], [-12, 100, PI, false], [14, 115, 0.4, false]];
    return { light: "day", set: "mall", flatSun: true, dof: 0, focus: Ml(0, 20, 0), cam,
      fg: [mon(STUMP), ...cows.map(([x, r, y, g], i) => cow([x + 0.15 * Math.sin((f + i * 20) * 0.03), 0, Z + r], i, y, g)), fence([0, 0, Z + 17], 15), fence([0, 0, Z + 64], 34), { kind: "derrick", p: Ml(0, MON.stop, 0), w: 0 }],
      subjects: [["the stump", Ml(0, 30, -monW(30) / 2), 0.6]] }; },
  // changes color about a third of the way up: the shaft rises from the stump to its full height, the brown band and the warmer stone above
  rise: (s, f) => { const d = f - s.a, stages = [STUMP, 550, 700, 850, 1000, 1150, 1300, 1450, 1, 0], w = stages[Math.min(9, Math.max(0, Math.floor((d - 4) / 2.4)))];
    const cam = hz(Ml(0, 2.2, -345 + 10 * u01(s, f)), 0, 0, 0.775, 40);
    return { light: "day", set: "mall", flatSun: true, dof: 0, focus: Ml(0, 60, 0), cam, fg: [mon(w)],
      subjects: [["the color line", Ml(0, 51, -monW(51) / 2), 1.0]] }; },
  // One marble below, another above, and a brownish stripe: close on the three marbles, the camera drifting up across the band
  band: (s, f) => { const u = smooth(u01(s, f)), cam = hz(Ml(-18 + 12 * u, 2.2, -150), 0, 0, 0.96 + 0.1 * u, 30);
    return { light: "day", set: "mall", flatSun: true, dof: 0, focus: Ml(0, 51, 0), cam, fg: [mon(0)],
      subjects: [["the stripe", Ml(0, 51, -monW(51) / 2), 1.0]] }; },
  // That stripe marks where it stood, unfinished, for more than twenty years: the finished shaft sinks away to the stump, its old derrick left on top
  stood: (s, f) => { const d = f - s.a, stages = [0, 1, 1100, 800, 550], done = d >= 26, w = done ? STUMP : stages[Math.min(4, Math.floor(d / 5.2))];
    const u = u01(s, f), a = 0.42 - 0.14 * u, R = 142 - 8 * u, cam = hz(Ml(Math.sin(a) * R, 2.2, -Math.cos(a) * R), 0, 0, 0.78, 40);
    return { light: "day", set: "mall", flatSun: true, dof: 0, focus: Ml(0, 30, 0), cam,
      fg: [mon(w), ...(done ? [{ kind: "derrick", p: Ml(0, MON.stop, 0), w: 0 } as Fg[number]] : []), { kind: "block", p: Ml(20, 0, -55), s: 3 }, { kind: "block", p: Ml(15.5, 0, -52), s: 2.4, yaw: 0.5 }, { kind: "block", p: Ml(-13, 0, -40), s: 2.6, yaw: -0.3 }, { kind: "rubble", p: Ml(-6, 0, -64), s: 2 }],
      subjects: [["the stump", Ml(0, 40, -monW(40) / 2), 0.8]] }; },
  // cattle were penned and slaughtered at its foot: a Union soldier at the pen's rail and a butcher at his block, the stump's foot behind them
  pen: (s, f) => { const u = u01(s, f), Z = -62, So: V3 = [0.65, 0, Z + 8], Bu: V3 = [-0.48, 0, Z + 8.3];
    const cam = hz([0, 1.75, Z + 2.2 + 0.4 * u], 0, 0, 0.4, 46);
    return { light: "day", set: "mall", dof: 0.006, focus: head(So), cam,
      people: [P("soldier", So, "set", -0.3, { heading: PI + 0.3 }), P("butcher", Bu, "set", 0.3, { heading: PI - 0.3, hw: [add(Bu, 0.22, 0.95, -0.35), add(Bu, -0.2, 0.95, -0.35)] })],
      grips: [add(Bu, 0.22, 0.95, -0.35), add(Bu, -0.2, 0.95, -0.35)],
      fg: [mon(STUMP), { kind: "beefcuts", p: add(Bu, 0, 0, -0.5), s: 1 }, fence([0, 0, Z + 10.5], 16), cow([3.0, 0, Z + 15], 0, 0.2), cow([-2.6, 0, Z + 17], 1, PI - 0.1, true), cow([0.3, 0, Z + 23], 0, PI + 0.3)],
      crop: ["the stump"],
      subjects: [["the soldier", head(So), 0.25], ["the butcher", head(Bu), 0.25]] }; },
  // A newspaper called it the Beef Depot Monument: a man holds up the 1862 page before the stump and the cattle
  paper: (s, f) => { const Z = -150, Rd: V3 = [0.12, 0, Z + 5.0], cam = hz([0, 1.55, Z + 0.25 * u01(s, f)], 0, 0, 0.43, 46);
    const h = held(cam, Rd, "beef", 0.9, 1.15);
    return { light: "day", set: "mall", dof: 0.004, focus: head(Rd), cam,
      people: [P("reader", Rd, "nervous", -0.2, { heading: PI + 0.1, hw: h.hw })], cards: [h.card], grips: h.grips,
      fg: [mon(STUMP), fence([0, 0, Z + 17], 15), cow([3.6, 0, Z + 24], 0, 0.3), cow([-3.4, 0, Z + 27], 1, PI - 0.2), { kind: "derrick", p: Ml(0, MON.stop, 0), w: 0 }],
      subjects: [["the reader", head(Rd), 0.25], ["the newspaper", h.card.p, 0.05]] }; },
  // A novel co-written by Mark Twain: Twain in his study, his new book open in his hands
  twain: (s, f) => { const Tw = Rm(20 + 0.1, 0, 0.6), cam = move({ pos: Rm(20, 1.5, -3.2), look: Rm(20, 1.22, 0.6) }, { pos: Rm(20, 1.5, -2.95), look: Rm(20, 1.22, 0.6) }, f, s.a, s.b);
    const h = held(cam, Tw, "doc", 0.98, 1.2);
    return { light: "room", set: "room", lampAt: Rm(21.2, 3.2, -1.6), dof: 0.012, focus: head(Tw), cam: { ...cam, fov: 48 },
      people: [P("twain", Tw, "smile", -0.15, { heading: PI - 0.1, hw: h.hw })], cards: [h.card], grips: h.grips,
      fg: [{ kind: "mtable", p: Rm(20 - 1.15, 0, 1.5), w: 12 }, { kind: "lantern2", p: Rm(20 - 1.0, 0.78, 1.5) }],
      crop: ["the lantern"],
      subjects: [["Twain", head(Tw), 0.25]] }; },
  // called it a factory chimney with the top broken off: a broken brick chimney smoking, side by side with the stump
  chimney: (s, f) => { const cam = hz(Ml(0, 2.2, -150 + 8 * u01(s, f)), 0, 0, 0.74, 40), C = Ml(12, 0, -74);
    return { light: "day", set: "mall", flatSun: true, dof: 0, focus: C, cam,
      fg: [mon(STUMP), { kind: "chimney", p: C }, { kind: "smoke", p: add(C, -0.5, 23 + 0.02 * (f - s.a), 0), s: 0.8 + 0.004 * (f - s.a) }],
      subjects: [["the chimney", add(C, 0, 14, -2), 0.6], ["the stump", Ml(0, 30, -monW(30) / 2), 0.6]] }; },
  // You see, private donors were paying for it: a donor drops a coin into the society's box; the clerk smiles
  donor: (s, f) => { const u = u01(s, f), Do = Rm(0.56, 0, 0.45), Cl = Rm(-0.4, 0, 0.75), box = Rm(0, 0.78, 0.15);
    const cam = move({ pos: Rm(0, 1.75, -3.8), look: Rm(0, 1.0, 0.4) }, { pos: Rm(0, 1.72, -3.55), look: Rm(0, 1.0, 0.4) }, f, s.a, s.b);
    const drop = ((f - s.a) % 20) / 20, coin = add(box, 0.03, 0.5 - 0.2 * drop, 0), hd = add(box, 0.14, 0.53, 0);
    return { light: "room", set: "room", lampAt: Rm(-1, 3.0, -1.8), dof: 0.012, focus: box, cam: { ...cam, fov: 48 },
      people: [P("donor", Do, "smile", -0.5, { heading: PI + 0.3, hw: [hd] }), P("clerk", Cl, "smile", 0.4, { heading: PI - 0.3 })], grips: [hd],
      fg: [{ kind: "mtable", p: Rm(0, 0, 0.15), w: 12 }, { kind: "box", p: box, s: 1.25 }, { kind: "coin", p: coin }, { kind: "coins", p: Rm(-0.34, 0.78, 0.0) }],
      subjects: [["the donor", head(Do), 0.25], ["the box", add(box, 0, 0.12, -0.2), 0.25]] }; },
  // and in 1854, the money ran out: the clerk holds the box tipped up toward us, empty
  empty: (s, f) => { const Cl = Rm(0.05, 0, 0.55), box = Rm(0.05, 0.86, 0.18), hw = [add(box, 0.22, 0.14, 0), add(box, -0.22, 0.14, 0)];
    const cam = move({ pos: Rm(0, 1.5, -3.1), look: Rm(0, 1.3, 0.4) }, { pos: Rm(0, 1.5, -2.9), look: Rm(0, 1.3, 0.4) }, f, s.a, s.b);
    return { light: "room", set: "room", lampAt: Rm(-1, 3.0, -1.8), dof: 0.012, focus: head(Cl), cam: { ...cam, fov: 48 },
      people: [P("clerk", Cl, "sad", 0, { heading: PI, hw })], grips: hw,
      fg: [{ kind: "mtable", p: Rm(0, 0, 0.0), w: 14 }, { kind: "box", p: box, w: 1, s: 1.3 }],
      subjects: [["the clerk", head(Cl), 0.25], ["the empty box", add(box, 0, 0.15, 0), 0.1]] }; },
  // That year, men said to be Know-Nothings, a secret anti-Catholic party: at night, three men close in on the block by its lantern
  men: (s, f) => { const u = u01(s, f), Z = -70, A: V3 = [0.8, 0, Z + 7], Bp: V3 = [-0.02, 0, Z + 8.2], C: V3 = [-0.62, 0, Z + 7.1], blk: V3 = [0, 0.705, Z + 6.4];
    const cam = hz([0, 1.75, Z + 0.8 + 0.4 * u], 0, 0, 0.365, 46);
    return { light: "night", set: "mall", flatSun: true, dof: 0.006, focus: head(Bp), cam,
      people: [P("kn1", A, "set", -0.6, { heading: PI + 0.5 }), P("kn2", Bp, "sly", 0, { heading: PI }), P("kn3", C, "set", 0.6, { heading: PI - 0.5 })],
      fg: [mon(STUMP), { kind: "popeBlock", p: blk, yaw: 0.35 }, { kind: "popeBarrow", p: [blk[0], 0.68, blk[2]] }, { kind: "crib", p: [blk[0], 0, blk[2]], w: 66 }, { kind: "lantern2", p: [0.72, 0, Z + 6.2] }], crop: ["the stump"],
      subjects: [["a man", head(Bp), 0.25], ["the block", add(blk, 0, 0.25, 0), 0.3]] }; },
  // stole a marble block sent by the Pope: two of them lug it off between them in the dark
  carry: (s, f) => { const u = u01(s, f), Z = -70, x = 0.18 - 0.24 * u, blk: V3 = [x, 0.745, Z + 6.6], A: V3 = [x + 0.68, 0, Z + 6.7], Bq: V3 = [x - 0.68, 0, Z + 6.7];
    // carried low on a hand-barrow: each man grips the front pole with both hands, one each side of him
    const bar: V3 = [x, 0.72, Z + 6.6], gA = [0.5, 0.86].map((d) => add(bar, d, 0, -0.17)), gB = [0.5, 0.86].map((d) => add(bar, -d, 0, -0.17));
    const cam = hz([0, 1.65, Z + 0.45], 0, 0, 0.405, 46);
    return { light: "night", set: "mall", flatSun: true, dof: 0.006, focus: blk, cam,
      people: [P("kn1", A, "set", -0.5, { heading: PI + 0.7, hw: gA, skinHands: true }), P("kn3", Bq, "set", 0.5, { heading: PI - 0.7, hw: gB, skinHands: true })],
      
      fg: [mon(STUMP), { kind: "popeBlock", p: blk, yaw: 0.35 }, { kind: "popeBarrow", p: bar, w: 94 }], crop: ["the stump"],
      subjects: [["the block", add(blk, 0, 0.25, 0), 0.3]] }; },
  // and reportedly dumped it in the Potomac: two men push the block along the wharf to its end and tip it over, hands on it
  // until it goes; it falls clear of the planks (deck top y 0.5, end z 2) into the river, seen from out over the water
  dump: (s, f) => { const d = f - s.a, push = smooth(d / 14), tip = clamp01((d - 14) / 8), fly = clamp01((d - 22) / 12);
    // pushed to where its middle is over the deck's end, turned about that edge, then thrown clear: no point ever inside the planks
    const th = 1.15 * tip * tip + 0.9 * fly, bz = 1.5 + 0.5 * push + 1.1 * fly, by = 0.5 + 0.1 * fly - 1.6 * fly * fly, blk = Rv(0, by, bz);
    const mz = 1.27 + 0.5 * push, A = Rv(0.64, 0.5, mz), Bq = Rv(-0.92, 0.5, mz);
    // a point of the block (local y up, z forward) after its tip
    const on = (x: number, y: number, z: number): V3 => Rv(x, by + y * Math.cos(th) - z * Math.sin(th), bz + y * Math.sin(th) + z * Math.cos(th));
    const holds = d < 23, gA = on(0.31, 0.47, -0.2), gB = on(-0.31, 0.5, -0.12), walk = d < 14 ? { march: d * 0.07 } : {};
    const cam = move({ pos: Rv(5.55, 3.22, 7.75), look: Rv(0, 0.14, 2.2) }, { pos: Rv(5.4, 3.18, 7.55), look: Rv(0, 0.14, 2.2) }, f, s.a, s.b);
    return { light: "night", set: "river", dof: 0.004, focus: on(0, 0.25, 0), cam: { ...cam, fov: 48 }, sun: [-0.3, 0.6, 0.6],
      people: [P("kn2", A, "sly", -0.6, { heading: 0.2, y0: 0.5, ...walk, ...(holds ? { hw: [gA], skinHands: true } : {}) }),
        P("kn1", Bq, "set", 0.6, { heading: 0.9, y0: 0.5, ...walk, ...(holds ? { hw: [gB], skinHands: true } : {}) })],
      fg: [{ kind: "popeBlock", p: blk, tilt: th }, ...(d >= 32 ? [{ kind: "splash", p: Rv(0, -0.38, 3.12), w: Math.min(10, Math.floor((d - 32) / 1.3)) } as Fg[number]] : [])],
      subjects: [["a man", head(A), 0.25], ["the splash", Rv(0, -0.3, 3.1), 0.5]] }; },
  // Men aligned with that party won control of the society running it: the new man takes the chair's place; his two friends close round
  takeover: (s, f) => { const Bs = Rm(0, 0, 0.6), A = Rm(0.74, 0, 0.95), Bq = Rm(-0.69, 0, 0.95), gv = add(Bs, -0.3, 0.93, -0.35);
    const cam = move({ pos: Rm(0, 1.7, -4.95), look: Rm(0, 1.05, 0.6) }, { pos: Rm(0, 1.68, -4.7), look: Rm(0, 1.05, 0.6) }, f, s.a, s.b);
    return { light: "room", set: "room", lampAt: Rm(1, 3.0, -1.8), dof: 0.01, focus: head(Bs), cam: { ...cam, fov: 50 },
      people: [P("boss", Bs, "sly", 0, { heading: PI, hw: [gv] }), P("kn2", A, "sly", -0.4, { heading: PI + 0.35 }), P("kn3", Bq, "set", 0.4, { heading: PI - 0.35 })], grips: [gv],
      fg: [{ kind: "mtable", p: Rm(0, 0, 0.1), w: 16 }, { kind: "mchair", p: Rm(0, 0, 1.05), s: 1.2 }, { kind: "box", p: Rm(0.45, 0.78, 0.05), w: 1 }],
      subjects: [["the new man", head(Bs), 0.25]] }; },
  // and donors walked away: two donors walk off to the door, their backs to the society
  leave: (s, f) => { const u = u01(s, f), x = 0.2 - 0.7 * u, A = Rm(x, 0, 0.9), Bq = Rm(x + 0.7, 0, 1.3);
    const cam = { pos: Rm(0, 1.65, -4.2), look: Rm(0, 1.1, 1.0), fov: 50, roll: 0 };
    return { light: "room", set: "room", lampAt: Rm(1, 3.0, -1.8), dof: 0.008, focus: head(A), cam,
      people: [P("donor", A, "stern", 0, { side: fwdSide(true, ph(f, 0.05)) }), P("reader", Bq, "stern", 0, { side: fwdSide(true, ph(f, 0.05, 0.4)) })],
      fg: [{ kind: "door", p: Rm(-1.15, 0, 3.55) }, { kind: "mtable", p: Rm(1.6, 0, 2.6), w: 10 }],
      crop: ["the door"],
      subjects: [["a donor", head(A), 0.25]] }; },
  // In 1876, Congress took over: a congressman holds up the act before the Capitol
  congress: (s, f) => { const u = u01(s, f), Cg = Ml(400 + 0.55, 0, -60 + 4.2), cam = hz(Ml(400, 1.6, -60 + 0.3 * u), 400, 0, 0.44, 48);
    const h = held(cam, Cg, "doc", 1.0, 1.15);
    return { light: "day", set: "mall", dof: 0.003, focus: head(Cg), cam,
      people: [P("congress", Cg, "firm", -0.3, { heading: PI + 0.2, hw: h.hw })], cards: [h.card], grips: h.grips,
      fg: [{ kind: "capitol", p: Ml(400 - 6, 0, 80) }], crop: ["the Capitol"],
      subjects: [["the congressman", head(Cg), 0.25], ["the Capitol", Ml(394, 22, 74), 2]] }; },
  // and Army engineer Thomas Casey shored up the foundation: Casey with his drawings by the new footing, a man shovelling
  casey: (s, f) => { const u = u01(s, f), Z = -52, Ca: V3 = [0.55, 0, Z + 5.2], Wk: V3 = [-0.8, 0, Z + 6.6], cam = hz([0, 1.75, Z + 0.4 * u], 0, 0, 0.405, 48);
    const h = held(cam, Ca, "plan", 0.98), sw = 0.08 * Math.sin((f - s.a) * 0.25), g1 = add(Wk, 0.3, 0.95 + sw, -0.25), g2 = add(Wk, 0.02, 0.7 + sw, -0.3);
    return { light: "day", set: "mall", dof: 0.005, focus: head(Ca), cam,
      people: [P("casey", Ca, "set", -0.2, { heading: PI + 0.2, hw: h.hw }), P("work1", Wk, "set", 0.5, { heading: PI - 0.5, hw: [g1, g2] })], cards: [h.card], grips: [...h.grips, g1, g2],
      fg: [mon(STUMP), { kind: "crowbar", p: add(Wk, 0.08, 0.76 + sw, -0.3), roll: 0.73 }, { kind: "pit", p: [-0.2, 0, Z + 9], w: 40 }], crop: ["the stump"],
      subjects: [["Casey", head(Ca), 0.25], ["the workman", head(Wk), 0.25]] }; },
  // The old quarry's stone was gone: Casey in the worked-out quarry, nothing left but rubble
  oldq: (s, f) => { const Ca = Qy(0.45, 0, 5.4), cam = move({ pos: Qy(0, 1.9, 0), look: Qy(0, 1.35, 8) }, { pos: Qy(0, 1.9, 0.5), look: Qy(0, 1.35, 8) }, f, s.a, s.b);
    return { light: "day", set: "quarry", dof: 0.004, focus: head(Ca), cam: { ...cam, fov: 50 },
      people: [P("casey", Ca, "sad", -0.4, { heading: PI + 0.3 })],
      fg: [{ kind: "rubble", p: Qy(-1.1, 0, 6.8) }, { kind: "rubble", p: Qy(1.8, 0, 9), s: 1.4 }, { kind: "rubble", p: Qy(-0.6, 0, 4.6), s: 0.45 }],
      subjects: [["Casey", head(Ca), 0.25]] }; },
  // so he tried Massachusetts marble. It came late and off-color: a cart of brown-streaked blocks rolls in beside the pale stump; Casey checks it
  mass: (s, f) => { const u = u01(s, f), Z = -52, cx = -2.0 + 1.85 * smooth(u / 0.6), Ct: V3 = [cx, 0, Z + 8.4], Ca: V3 = [1.35, 0, Z + 6.6];
    const cam = hz([0, 2.0, Z], 0, 0, 0.405, 50);
    return { light: "day", set: "mall", dof: 0.004, focus: add(Ct, 0, 1.2, 0), cam,
      people: [P("casey", Ca, u > 0.45 ? "stern" : "set", -0.6, { heading: PI + 0.6 })],
      fg: [mon(STUMP), { kind: "cart", p: Ct, w: 1 }], crop: ["the stump", "the cart"],
      subjects: [["the stone", add(Ct, 0.45, 1.3, -0.5), 0.3], ["Casey", head(Ca), 0.25]] }; },
  // so he switched to a quarry near Baltimore: white blocks, two quarrymen with their bars
  balt: (s, f) => { const u = u01(s, f), A = Qy(0.82, 0, 6.2), Bq = Qy(-0.76, 0, 6.4);
    const cam = move({ pos: Qy(0, 2.1, 0.2), look: Qy(0, 1.05, 7) }, { pos: Qy(0, 2.05, 0.6), look: Qy(0, 1.05, 7) }, f, s.a, s.b);
    const h1 = add(A, -0.3, 0.9, -0.2), h2 = add(Bq, 0.3, 0.9, -0.2);
    void u;
    return { light: "day", set: "quarry", flatSun: true, dof: 0.004, focus: Qy(0, 0.8, 6.4), cam: { ...cam, fov: 50 },
      people: [P("work2", A, "smile", -0.5, { heading: PI + 0.5, hw: [h1] }), P("work1", Bq, "set", 0.5, { heading: PI - 0.5, hw: [h2] })], grips: [h1, h2],
      fg: [{ kind: "block", p: Qy(0, 0, 6.3) }, { kind: "block", p: Qy(0.1, 0.7, 6.4), yaw: 0.15 }, { kind: "block", p: Qy(-1.9, 0, 8.6), yaw: 0.4 }, { kind: "block", p: Qy(1.8, 0, 8.8), yaw: -0.3 }, { kind: "crowbar", p: add(h1, -0.175, 0.096, 0), roll: -0.5 }, { kind: "crowbar", p: add(h2, 0.175, 0.096, 0), roll: 0.5 }],
      subjects: [["a quarryman", head(A), 0.25], ["the white block", Qy(0, 1.0, 5.9), 0.3]] }; },
  // The stones never matched. And the very tip?: the two colors against the sky, the camera climbing the finished shaft toward its point
  mismatch: (s, f) => { const u = smooth(clamp01((u01(s, f) - 0.45) / 0.55)), y = 52 + 100 * u, R = 150 - 45 * u;
    const cam = hz(Ml(22 - 6 * u, 2.2 + 60 * u, -R), 0, 0, 0.45 + ((y - 2.2 - 60 * u) / R) / (2 * Math.tan(PI * 15 / 180)), 30);
    return { light: "day", set: "mall", flatSun: true, dof: 0, focus: Ml(0, y, 0), cam, fg: [mon(0)],
      subjects: [["the shaft", Ml(0, y, -monW(Math.min(y, MON.shaft)) / 2), 1.5]] }; },
  // A small pyramid of aluminum, then considered a precious metal: the little pyramid, bright on its blue velvet, held by its maker
  tip: (s, f) => { const u = u01(s, f), Mk = Rm(80.36, 0, 0.6), vel = Rm(79.74, 0.9, 0.1), hw = [add(vel, 0.2, 0.05, 0)];
    const cam = hz(Rm(80, 1.22, -3.25 + 0.25 * u), Rm(80, 0, 0.4)[0], Rm(80, 0, 0.4)[2], 0.555, 46);
    return { light: "shop", set: "room", lampAt: Rm(79.2, 2.6, -1.0), dof: 0.016, focus: add(vel, 0, 0.2, 0), cam: { ...cam, fov: 46 },
      people: [P("maker", Mk, "smile", 0, { heading: PI, hw })], grips: hw,
      fg: [{ kind: "mtable", p: [vel[0], 0, vel[2]], w: 7, s: 1.15 }, { kind: "velvet", p: vel }, { kind: "tip", p: add(vel, 0, 0.09, 0), w: 4, yaw: 0.5 + 0.006 * (f - s.a) }, { kind: "mtable", p: Rm(80, 0, 1.9), w: 20 }, { kind: "mould", p: Rm(80.75, 0.78, 1.9) }],
      crop: ["the mould"],
      subjects: [["the tip", add(vel, 0, 0.22, 0), 0.2], ["the maker", head(Mk), 0.25]] }; },
  // It was the biggest aluminum casting yet: the founder at his bench, the glowing mould beside the finished point
  cast: (s, f) => { const Mk = Rm(80 + 0.12, 0, 0.75), t = Rm(80 - 0.3, 0.95, 0.2), hw = [add(t, 0.2, 0.04, 0)];
    const cam = move({ pos: Rm(79.95, 1.7, -3.0), look: Rm(80.05, 1.17, 0.4) }, { pos: Rm(79.95, 1.68, -2.78), look: Rm(80.05, 1.17, 0.4) }, f, s.a, s.b);
    return { light: "room", set: "room", lampAt: Rm(79, 2.8, -1.4), dof: 0.012, focus: head(Mk), cam: { ...cam, fov: 48 },
      people: [P("maker", Mk, "beam", -0.4, { heading: PI + 0.3, hw })], grips: hw,
      fg: [{ kind: "mtable", p: Rm(80, 0, 0.25), w: 16 }, { kind: "velvet", p: t }, { kind: "tip", p: add(t, 0, 0.09, 0), w: 3, yaw: 0.5 }, { kind: "mould", p: Rm(80 + 0.45, 0.78, 0.15) }],
      subjects: [["the maker", head(Mk), 0.25], ["the tip", add(t, 0, 0.22, 0), 0.2]] }; },
  // and its maker showed it off at Tiffany's first: the point on Tiffany's counter, a lady and a gentleman leaning in
  tiffany: (s, f) => { const L = Rm(40 + 0.57, 0, 0.8), G1 = Rm(40 - 0.44, 0, 0.8), vel = Rm(40, 0.95, 0.15);
    const cam = move({ pos: Rm(40, 1.72, -3.65), look: Rm(40, 1.24, 0.4) }, { pos: Rm(40, 1.7, -3.52), look: Rm(40, 1.24, 0.4) }, f, s.a, s.b);
    return { light: "shop", set: "room", lampAt: Rm(40, 3.0, -1.4), dof: 0.012, focus: add(vel, 0, 0.2, 0), cam: { ...cam, fov: 48 },
      people: [P("lady", L, "beam", -0.6, { heading: PI + 0.4 }), P("donor", G1, "shock", 0.6, { heading: PI - 0.4 })],
      fg: [{ kind: "counter", p: Rm(40, 0, 0.15), w: 24 }, { kind: "velvet", p: vel }, { kind: "tip", p: add(vel, 0, 0.09, 0), w: 3, yaw: 0.6 }], crop: ["the counter"],
      subjects: [["the tip", add(vel, 0, 0.22, 0), 0.2], ["the lady", head(L), 0.25], ["the gentleman", head(G1), 0.25]] }; },
  // a young chemist found how to make aluminum cheap: Hall at his bench with a dish of little aluminum beads
  hall: (s, f) => { const u = u01(s, f), Ch = Rm(60, 0, 0.6), dish = Rm(60 + 0.05, 1.02, 0.12), hw = [add(dish, 0.17, 0.02, 0), add(dish, -0.17, 0.02, 0)];
    const cam = move({ pos: Rm(60, 1.7, -2.8), look: Rm(60, 1.18, 0.4) }, { pos: Rm(60, 1.66, -2.45), look: Rm(60, 1.18, 0.4) }, f, s.a, s.b);
    return { light: "lab", set: "room", lampAt: Rm(59, 2.9, -1.4), dof: 0.012, focus: head(Ch), cam: { ...cam, fov: 48 },
      people: [P("hall", Ch, u > 0.4 ? "beam" : "set", 0, { heading: PI, hw })], grips: hw,
      fg: [{ kind: "balls", p: dish }, { kind: "mtable", p: Rm(60, 0, 0.2), w: 17 }, { kind: "beaker", p: Rm(60.55, 0.78, 0.1) }, { kind: "beaker", p: Rm(59.45, 0.78, 0.25), s: 1.3 }],
      subjects: [["the chemist", head(Ch), 0.25], ["the beads", dish, 0.25]] }; },
  // So the monument's crown jewel is soda-can metal: today, a visitor holds a soda can up beside the monument's point
  can: (s, f) => { const Z = -400, Vi: V3 = [0.42, 0, Z + 4.4], cam = hz([0, 0.9, Z + 0.3 * u01(s, f)], 0, 0, 0.69, 46), c: V3 = [0.0, 1.62, Z + 3.8], hw = [add(c, 0.06, -0.08, 0)];
    return { light: "today", set: "mall", dof: 0.002, focus: c, cam,
      people: [P("today", Vi, "grin", -0.4, { heading: PI + 0.2, hw })], grips: hw,
      fg: [mon(0), { kind: "can", p: c, s: 1.9, yaw: 0.02 * (f - s.a) }], crop: ["the monument"],
      subjects: [["the can", c, 0.08], ["the point", Ml(0, 160, -3), 4]] }; },
  // Would you have torn it down and started over?: the visitor in front of the monument; the mascot walks in and smacks Subscribe
  end: (s, f) => { const C: V3 = [45, 2.2, -190 + 0.3 * smooth(u01(s, f))], l = Math.hypot(C[0], C[2]), fw = [-C[0] / l, -C[2] / l], rt = [-fw[1], fw[0]];
    const Vi: V3 = [C[0] + fw[0] * 6.2 + rt[0] * 0.66, 0, C[2] + fw[1] * 6.2 + rt[1] * 0.66], cam = hz(C, 0, 0, 0.395, 46);
    return { light: "today", set: "mall", dof: 0.002, focus: head(Vi), cam, people: [P("today", Vi, "smile", 0.3, { heading: Math.atan2(-fw[0], -fw[1]) })],
      fg: [mon(0)], crop: ["the monument"],
      subjects: [["the visitor", head(Vi), 0.25]] }; },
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
const WHIP = new Set(["pen", "donor", "men", "takeover", "congress", "cast", "hall", "end"]);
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
  { key: "beef", kind: "pill", text: "BEEF DEPOT MONUMENT", sub: "1862", f0: S("paper"), f1: B("paper"), y: 21, size: 60 },
  { key: "twain", kind: "pill", text: "MARK TWAIN", f0: S("twain"), f1: B("twain"), y: 21, size: 80 },
  { key: "money", kind: "pill", text: "MONEY RUNS OUT", sub: "1854", f0: S("empty"), f1: B("empty"), y: 21, size: 70 },
  { key: "kn", kind: "pill", text: "KNOW-NOTHING PARTY", f0: G("know-nothings") > S("men") ? G("know-nothings") : S("men"), f1: B("men"), y: 21, size: 66 },
  { key: "pope", kind: "pill", text: "POPE'S STONE", sub: "GIFT OF POPE PIUS IX", f0: S("carry"), f1: B("carry"), y: 21, size: 80 },
  { key: "congress", kind: "pill", text: "CONGRESS TAKES OVER", sub: "1876", f0: S("congress"), f1: B("congress"), y: 21, size: 60 },
  { key: "casey", kind: "pill", text: "LT. COL. THOMAS L. CASEY", sub: "ARMY CORPS OF ENGINEERS", f0: S("casey"), f1: B("casey"), y: 21, size: 50 },
  { key: "mass", kind: "pill", text: "MASSACHUSETTS STONE", sub: "BROWN-STREAKED", f0: S("mass") + 30, f1: B("mass"), y: 21, size: 60 },
  { key: "balt", kind: "pill", text: "MARYLAND MARBLE", sub: "UPPER TWO-THIRDS", f0: S("balt"), f1: B("balt"), y: 21, size: 66 },
  { key: "tip", kind: "pill", text: "ALUMINUM TIP", sub: "DEC. 6, 1884", f0: S("tip"), f1: B("tip"), y: 21, size: 80 },
  { key: "oz", kind: "pill", text: "100 OUNCES", sub: "LARGEST ALUMINUM CASTING YET", f0: S("cast"), f1: B("cast"), y: 21, size: 80 },
  { key: "tiffany", kind: "pill", text: "TIFFANY'S", sub: "NEW YORK", f0: S("tiffany"), f1: B("tiffany"), y: 21, size: 80 },
  { key: "hall", kind: "pill", text: "CHARLES MARTIN HALL", sub: "FEB. 23, 1886", f0: S("hall"), f1: B("hall"), y: 21, size: 60 },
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
export const CAPTION_MUTE: [number, number][] = [muteGroups("the beef", "the beef"), muteGroups("the biggest", "the biggest")];
