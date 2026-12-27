// The barcode in the sand: every shot's camera, cast and props, frame by frame. Cuts come from the narration (timeline.ts) and
// sit on caption group starts. Sets are in place.ts; cameras sit on the -z side looking toward +z (world +x is screen LEFT).
// Frame 0 follows Woodland's own account: four fingers pushed into the sand and pulled toward him, leaving four lines.
import type { Expr } from "../bridge/toon";
import { V3, FPS, Bc, Rm, Mk, SetKey, GROOVES } from "./place";
import { TOTAL, words, wordAt } from "./timeline";
import { groupWords } from "../shared/capgroup";
import { SHAKE } from "../shared/shake";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
export type Light = "day" | "room" | "shop" | "lab";

export const CAP_TIDY = { size: 55, width: 690, keep: ["first barcode", "beach sand", "four fingers", "toward himself", "the laser", "Morse code", "dots and dashes", "some thin", "some wide", "grocery boss", "a college", "the dean", "Bernard Silver", "Joe Woodland", "graduate school", "Miami Beach", "test machine", "as a desk", "500-watt bulb", "for stores", "$15,000", "ever made", "printed circles", "the ink", "at IBM", "straight lines", "In 1974", "Ohio cashier", "new code", "pack of gum", "Twenty-five years"] };
export const GROUPS = groupWords(words(), [], FPS, CAP_TIDY);
export const GROUP_STARTS = GROUPS.map((g) => Math.ceil(g.s * FPS));
const snap = (f: number) => (f === 0 ? 0 : GROUP_STARTS.reduce((b, g) => (Math.abs(g - f) < Math.abs(b - f) ? g : b), GROUP_STARTS[0]));
const W = (seg: number, w: string) => snap(wordAt(seg, w));

// every cut on a caption group's start (no shot under 45 frames)
const CUTS: [string, number][] = [
  ["hook", 0],                  // The first barcode was drawn in beach sand,
  ["man", W(0, "by")],          // by a man dragging four fingers toward himself.
  ["laser", W(1, "The")],       // The light it really needed, the laser, didn't exist yet.
  ["morse", W(2, "He")],        // He had been thinking about the dots and dashes of Morse code.
  ["look", W(3, "Then")],       // Then he looked down,
  ["stretch", W(3, "stretch")], // stretch into stripes, some thin, some wide.
  ["boss", W(4, "You")],        // You see, a grocery boss had asked a college in Philadelphia
  ["queue", W(4, "for")],       // for a faster way through checkout.
  ["no", W(4, "dean")],         // The dean said no. But a student
  ["silver", W(5, "named")],    // named Bernard Silver overheard,
  ["joe", W(5, "told")],        // and told his friend, Joe Woodland.
  ["quit", W(6, "so")],         // got so hooked, he quit graduate school
  ["beach", W(6, "and") - 1],      // and went to Miami Beach.
  ["sweep", W(7, "There")],     // There, with his fingers still in the sand,
  ["circle", W(7, "swept")],    // he swept those lines into a circle.
  ["patent", W(8, "He")],       // He and Silver patented that bull's-eye,
  ["any", W(8, "readable")],    // readable from any direction.
  ["machine", W(9, "Their")],   // Their test machine was as big as a desk,
  ["bulb", W(9, "with")],       // with a blazing 500-watt bulb.
  ["stores", W(10, "It")],      // It was too early for stores,
  ["sale", W(10, "patent")],    // the patent for $15,000, all they ever made.
  ["smear", W(11, "But")],      // But printed circles had a flaw. The ink could smear.
  ["engineer", W(12, "So")],    // So an engineer at IBM,
  ["troy", W(13, "In")],        // In 1974, an Ohio cashier scanned
  ["first", W(13, "first")],    // the first product with that new code:
  ["gum", W(13, "reportedly")], // reportedly, a pack of gum.
  ["back", W(14, "Twenty")],    // Twenty-five years after four fingers in the sand.
  ["end", W(15, "What")],       // What was the last thing you scanned?
];
export const SHOTS: ShotDef[] = CUTS.map(([g, a], i, L) => ({ id: i + 1, g, a, b: i === L.length - 1 ? TOTAL : L[i + 1][1], k: "3d" as const }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type Person3 = { who: string; p: V3; expr: Expr; look?: number; headTilt?: number; facing?: -1 | 0 | 1; wave?: number; low?: boolean; extra?: boolean;
  march?: number; hw?: V3[]; s?: number; tilt?: number; mode?: "stand" | "sit" | "kneel" | "kneel2";
  /** head bowed, eyes lowered (front view, kneel2): looking at the ground in front of them */ bowed?: boolean;
  skinHands?: boolean; lean?: number; eyes?: number; seated?: boolean; air?: boolean; noCast?: boolean; onBoard?: boolean; y0?: number;
  /** the way they face (a yaw: 0 = +z) */ heading?: number;
  side?: { phase: number; mirror: boolean; stride?: number; carry?: V3; carry2?: V3; stand?: boolean; point?: V3; sit?: boolean; kneel?: boolean } };
export type CardKind = "patent" | "cheque";
export type Card = { kind: CardKind; p: V3; spin: number; s: number; flat?: boolean; wall?: boolean };
export type Fg = { kind: string; p: V3; yaw?: number; w?: number; s?: number; tilt?: number; roll?: number; to?: V3 };
export type St3 = {
  light: Light; set: SetKey; flatSun?: boolean; cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number; sun?: V3;
  people?: Person3[]; subjects?: [string, V3, number][]; cards?: Card[]; grips?: V3[]; wholes?: [string, V3, V3][]; lampAt?: V3;
  fg?: Fg[]; likeOk?: string[]; crop?: string[];
};

// ---------------- helpers ----------------
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const L3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const u01 = (s: { a: number; b: number }, f: number) => clamp01((f - s.a) / Math.max(1, s.b - s.a));
const P = (who: string, p: V3, expr: Expr, look = 0, extra: Partial<Person3> = {}): Person3 => ({ who, p, expr, look, noCast: true, ...extra });
const add = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z];
const head = (p: V3, y = 1.5): V3 => add(p, 0, y, 0);
const PI = Math.PI;
const camRight = (c: Cam): V3 => { const fx = c.look[0] - c.pos[0], fz = c.look[2] - c.pos[2], l = Math.hypot(fx, fz) || 1; return [-fz / l, 0, fx / l]; };
const cm = (pos: V3, look: V3, fov: number): Cam => ({ pos, look, fov, roll: 0 });
/** a slow move from one camera to another over the shot */
const mv = (a: Cam, b: Cam, k: number): Cam => ({ pos: L3(a.pos, b.pos, smooth(k)), look: L3(a.look, b.look, smooth(k)), fov: a.fov + (b.fov - a.fov) * smooth(k), roll: 0 });
const beachCam = (pos: V3, look: V3, fov: number): Cam => cm(add(Bc(0, 0, 0), ...pos), add(Bc(0, 0, 0), ...look), fov);
const room = (x: number, st: Omit<St3, "light" | "set">, light: Light = "room"): St3 => ({ light, set: "room", lampAt: Rm(x - 1, 3.0, -1.8), dof: 0.008, ...st });
const rcam = (x: number, y: number, z: number, ly: number, fov: number, lx = 0): Cam => cm(Rm(x + lx, y, z), Rm(x + lx, ly, 0.5), fov);

/** the hand with four fingers in the sand at `h` (wrist toward +z), its grooves trailing L metres toward the camera, sand
 *  heaped before the fingers, and the shirt-sleeved forearm to `sh` (`sk`: the sleeve's thickness) */
const WRIST = (k: number): V3 => [0, 0.17 * k, 0.33 * k];
const dragging = (h: V3, L: number, sh?: V3, k = 1, sk = k): Fg[] => [{ kind: "grooves", p: add(h, 0, 0, -0.005), w: Math.round((L * 100) / k), s: k }, { kind: "hand", p: h, s: k }, { kind: "clumps", p: add(h, 0, 0, 0.045 * k), s: k },
  ...(sh ? [{ kind: "sleeve", p: add(h, ...WRIST(k)), to: sh, s: sk } as Fg, { kind: "ball", p: sh, s: sk } as Fg] : [])];
/** Joe on his knees just behind his hand, facing the camera, the hand in front of one shoulder: his legs are folded on the sand
 *  (the drawn card sunk to the hips, the thighs in 3D), the 3D sleeve is his drawn right arm (an ordinary arm's length from the
 *  shoulder to the sand), his left hand rests on his thigh */
const kneeler = (h: V3, expr: Expr): { q: Person3; sh: V3; knees: Fg } => {
  const sink = -0.14, p: V3 = [h[0] - 0.29, sink, h[2] + 0.54], sh: V3 = [p[0] + 0.17, sink + 0.6, p[2] - 0.02];
  return { q: P("joe", p, expr, 0.1, { heading: PI, mode: "kneel2", y0: sink, hw: [sh, [p[0] - 0.2, 0.12, p[2] - 0.12]] }), sh, knees: { kind: "knees", p: [p[0], 0, p[2]] } }; };

/** captions sit under the grooves while the first picture plays, so they are never on the hand */
export const HOOK_END = W(0, "by");
/** and under the marks he looks down at ("look"), and under the desk-sized machine (lab and store) and the pack of gum */
export const LOW_CAPS: [number, number][] = [[W(3, "Then"), W(3, "stretch")], [W(9, "Their"), W(9, "with")], [W(13, "reportedly"), W(14, "Twenty")], [W(10, "It"), W(10, "patent")]];

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // frame 0: Joe on his knees, four fingers in the sand pulling toward himself, four lines (wide and narrow) behind them
  hook: (s, f) => { const u = u01(s, f), h = Bc(0.02, 0, 0.02 + 0.08 * u), k = kneeler(h, "smile");
    return { light: "day", set: "beach", flatSun: true, dof: 0.001, focus: h, cam: beachCam([-0.17, 2.6 - 0.06 * u, -2.7 + 0.08 * u], [-0.17, 0.57, 0.05], 36),
      people: [k.q], fg: [k.knees, ...dragging(h, 0.74 + 0.08 * u, k.sh, 1.0, 0.72), { kind: "star", p: Bc(-0.5, 0, 0.0) }, { kind: "shells", p: Bc(-0.62, 0, -0.5) }],
      subjects: [["the hand in the lines", add(h, 0, 0.14, 0.17), 0.15], ["the man", head(k.q.p, 0.95), 0.3]] }; },
  // by a man dragging four fingers toward himself: from the side, he pulls the hand back toward his knees
  man: (s, f) => { const u = u01(s, f), hx = -0.5 + 0.3 * smooth(u), h = Bc(hx, 0, 0), J: V3 = Bc(0.24, 0, 0.02);
    return { light: "day", set: "beach", flatSun: true, dof: 0.002, focus: h, cam: beachCam([-0.08, 2.3, -4.0], [-0.08, 0.12, 0], 37),
      people: [P("joe", J, "smile", 0, { side: { phase: 0, mirror: true, kneel: true, carry: add(J, -0.1, 0.62, -0.05), carry2: add(J, 0.02, 0.62, -0.05) } })],
      fg: [{ kind: "grooves", p: h, w: Math.round(10 + 26 * smooth(u)), yaw: PI / 2, s: 1.4 }, { kind: "hand", p: h, yaw: PI / 2, s: 1.4 }, { kind: "sleeve", p: add(h, 0.46, 0.24, 0), to: add(J, -0.1, 0.62, -0.06), s: 1.2 }, { kind: "ball", p: add(J, -0.1, 0.62, -0.06), s: 1.2 }, { kind: "shells", p: Bc(-0.2, 0, -0.9) }, { kind: "star", p: Bc(0.3, 0, -1.6) }],
      subjects: [["the man", head(J, 0.95), 0.3], ["the hand", add(h, 0, 0.1, 0), 0.15]] }; },
  // The light it really needed, the laser, didn't exist yet: the red checkout light that would read them, years later
  laser: (s, f) => { const u = u01(s, f), C = Mk(0, 0, 0.2), sc = add(C, 0, 0.92, -0.08), g = add(C, -0.12 + 0.24 * smooth(u * 1.3), 1.05, -0.08);
    return { light: "shop", set: "market", dof: 0.006, focus: sc, cam: mv(cm(Mk(0, 2.0, -2.5), Mk(0, 1.06, 0.3), 40), cm(Mk(0, 1.97, -2.35), Mk(0, 1.05, 0.3), 40), u),
      people: [P("cashier", Mk(0.02, -0.32, 0.72), "smile", 0, { y0: -0.32, hw: [add(g, 0.16, 0, 0.05), add(g, -0.16, 0, 0.05)] })],
      fg: [{ kind: "counter", p: C, w: 18 }, { kind: "scanner", p: sc, s: 2 }, { kind: "gum", p: g, w: 30 }],
      crop: ["the counter"], subjects: [["the light", add(sc, 0, 0.05, -0.1), 0.15], ["the pack", g, 0.2]] }; },
  // He had been thinking about the dots and dashes of Morse code: four marks in the sand, dash dot dash dot
  morse: (s, f) => { const u = u01(s, f), M0 = Bc(0, 0, 0);
    return { light: "day", set: "beach", dof: 0.001, focus: M0, cam: mv(beachCam([0, 2.6, -1.45], [0, 0, -0.14], 40), beachCam([0, 2.35, -1.3], [0, 0, -0.14], 40), u),
      fg: [{ kind: "morse", p: M0, w: 0, s: 2.4 }, { kind: "star", p: Bc(0.3, 0, -0.75) }, { kind: "shells", p: Bc(-0.28, 0, -0.62) }, { kind: "shells", p: Bc(0.2, 0, 0.55) }],
      subjects: [["the marks", M0, 0.2]] }; },
  // Then he looked down: on his knees behind the marks, head bowed, eyes on them
  look: (s, f) => { const u = u01(s, f), J: V3 = Bc(0, -0.14, 0.62), bowed = f - s.a >= 7, M0 = Bc(0, 0, 0.3);
    return { light: "day", set: "beach", flatSun: true, dof: 0.002, focus: head(J, 0.9), closeup: true, cam: mv(beachCam([0.2, 2.2, -2.35], [0, 0.62, 0.3], 39), beachCam([0.18, 2.14, -2.22], [0, 0.62, 0.3], 39), u),
      people: [P("joe", J, "smile", 0, { heading: PI, mode: "kneel2", y0: -0.14, bowed })],
      fg: [{ kind: "knees", p: Bc(0, 0, 0.62) }, { kind: "morse", p: M0, w: 0, s: 1.7 }, { kind: "shells", p: Bc(-0.2, 0, -0.4) }, { kind: "star", p: Bc(0.36, 0, -0.2) }],
      subjects: [["Joe", head(J, 0.9), 0.3]] }; },   // the marks sit above the lowered captions (LOW_CAPS)
  // and saw that dots could stretch into stripes, some thin, some wide: the marks run toward us into four lines
  stretch: (s, f) => { const u = u01(s, f), M0 = Bc(0, 0, 0.45), w = Math.round(100 * smooth((f - s.a) / 46));
    return { light: "day", set: "beach", dof: 0.001, focus: M0, cam: mv(beachCam([0, 3.4, -1.9], [0, 0, -0.68], 42), beachCam([0, 3.2, -1.75], [0, 0, -0.68], 42), u),
      fg: [{ kind: "morse", p: M0, w, s: 2 }, { kind: "star", p: Bc(-0.52, 0, -0.75) }, { kind: "shells", p: Bc(0.7, 0, 0.5) }, { kind: "shells", p: Bc(0.2, 0, -1.55) }],
      subjects: [["the stripes", add(M0, 0, 0, -0.5), 0.15]] }; },
  // a grocery boss had asked a college in Philadelphia: the boss with a bag of groceries across the dean's desk
  boss: (s, f) => { const u = u01(s, f), D = Rm(-0.5, 0, 0.75), Bo = Rm(0.5, 0, 0.55), bag = add(Bo, -0.1, 0.82, -0.3);
    return room(0, { focus: head(D), cam: mv(rcam(0, 1.75, -3.7, 1.12, 44), rcam(0, 1.72, -3.4, 1.12, 44), u),
      people: [P("dean", D, "set", -0.5, { heading: PI - 0.35 }), P("boss", Bo, "smile", 0.5, { heading: PI + 0.35, hw: [add(bag, 0.13, 0.14, 0), add(bag, -0.13, 0.14, 0)] })],
      grips: [add(bag, 0.13, 0.14, -0.09), add(bag, -0.13, 0.14, -0.09)],
      fg: [{ kind: "bag", p: bag }, { kind: "table", p: Rm(-0.45, 0, 0.3), w: 11 }, { kind: "globe", p: Rm(-0.85, 0.78, 0.25) }, { kind: "diploma", p: Rm(-0.1, 2.25, 3.56), s: 1.3 }],
      subjects: [["the dean", head(D), 0.25], ["the grocery boss", head(Bo), 0.25]] }); },
  // for a faster way through checkout: a line of shoppers with their bags at an old grocery counter
  queue: (s, f) => { const u = u01(s, f), C = Mk(20 + 0.6, 0, 0.9), Ca = Mk(20 + 0.6, 0, 1.55), A = Mk(20 + 0.05, 0, 0.15), B2 = Mk(20 - 0.45, 0, 1.0), E = Mk(20 - 0.6, 0, 1.95);
    const bag = (q: V3) => add(q, 0, 0.8, -0.24);
    return { light: "shop", set: "market", dof: 0.004, focus: head(A), cam: mv(cm(Mk(20 + 0.1, 2.1, -3.9), Mk(20 + 0.05, 1.05, 0.9), 42), cm(Mk(20 - 0.1, 2.05, -3.65), Mk(20 + 0.05, 1.05, 0.9), 42), u),
      people: [P("cashier", Ca, "nervous", -0.4, { heading: PI + 0.4 }), P("shopper", A, "nervous", 0.5, { heading: PI + 0.7, hw: [add(bag(A), 0.13, 0.14, 0), add(bag(A), -0.13, 0.14, 0)] }), P("lady", B2, "set", 0.4, { heading: PI + 0.6 }), P("man", E, "set", 0.3, { heading: PI + 0.5 })],
      fg: [{ kind: "bag", p: bag(A) }, { kind: "counter", p: C, w: 10 }, { kind: "register", p: add(C, 0.1, 0.92, 0) }], crop: ["the counter"],
      subjects: [["the shopper", head(A), 0.25], ["the cashier", head(Ca), 0.25]] }; },
  // The dean said no: close on the dean, his hand up, palm out
  no: (s, f) => { const u = u01(s, f), D = Rm(0, 0, 0.6), hw = [add(D, 0.36, 1.12, -0.25)], sh = Math.sin((f - s.a) * 0.45) * (f - s.a > 10 ? 0.35 : 0);
    return room(0, { focus: head(D), cam: mv(rcam(0, 1.55, -2.3, 1.18, 42), rcam(0, 1.55, -2.1, 1.2, 42), u),
      people: [P("dean", D, "set", sh, { heading: PI, hw, skinHands: true })],
      fg: [{ kind: "table", p: Rm(0, 0, 0.1), w: 14 }, { kind: "globe", p: Rm(-0.52, 0.78, 0.1) }],
      subjects: [["the dean", head(D), 0.25]] }); },
  // named Bernard Silver overheard: the student stops at the doorway with his books, ear turned
  silver: (s, f) => { const u = u01(s, f), Si = Rm(20 + 0.02, 0, 0.7), hw = [add(Si, 0.3, 1.4, -0.12)];
    return room(20, { focus: head(Si), cam: mv(rcam(20, 1.6, -2.7, 1.22, 42), rcam(20, 1.6, -2.4, 1.24, 42), u),
      people: [P("silver", Si, "smile", -0.7, { heading: PI - 0.2, hw, skinHands: true, headTilt: 0.1 })],
      subjects: [["Silver", head(Si), 0.25]] }); },
  // and told his friend, Joe Woodland: Joe at his desk looks up from a book
  joe: (s, f) => { const u = u01(s, f), J = Rm(40 + 0.02, 0, 0.6);
    return room(40, { focus: head(J), cam: mv(rcam(40, 1.62, -2.5, 1.2, 42), rcam(40, 1.62, -2.35, 1.2, 42), u),
      people: [P("joe", J, u < 0.3 ? "set" : "grin", 0.4, { heading: PI + 0.2 })],
      fg: [{ kind: "table", p: Rm(40, 0, 0.15), w: 15 }, { kind: "diploma", p: Rm(40 - 0.45, 0.93, 0.0), s: 0.45 }, { kind: "globe", p: Rm(40 - 0.55, 0.78, 0.15), s: 0.8 }],
      subjects: [["Joe", head(J), 0.25]] }); },
  // so hooked, he quit graduate school: Joe walks out of the hall with his suitcase
  quit: (s, f) => { const d = f - s.a, x = 0.45 - 0.9 * (d / Math.max(1, s.b - s.a)), J = Rm(20 + x, 0, 0.6), c = add(J, -0.08, 0.5, -0.24);
    return room(20, { focus: head(J), cam: rcam(20, 1.65, -3.6, 1.05, 44),
      people: [P("joe", J, "set", 0, { side: { phase: (f * 0.05) % 1, mirror: true, stride: 0.75, carry: add(c, 0, 0.34, 0) } })],
      fg: [{ kind: "suitcase", p: c }],
      subjects: [["Joe", head(J), 0.25], ["the suitcase", add(c, 0, 0.15, 0), 0.2]] }); },
  // and went to Miami Beach: Joe on the sand with his suitcase, the sea, palms and hotels behind
  beach: (s, f) => { const u = u01(s, f), J: V3 = Bc(0.25, 0, 0.3), c = Bc(-0.12, 0.5, 0.26);
    return { light: "day", set: "beach", dof: 0.001, focus: head(J), cam: mv(beachCam([0, 1.6, -4.2], [0, 1.3, 0.3], 44), beachCam([0, 1.55, -3.8], [0, 1.28, 0.3], 44), u),
      people: [P("joe", J, "beam", -0.2, { heading: PI + 0.1, hw: [add(c, 0, 0.37, -0.02)] })],
      fg: [{ kind: "suitcase", p: c }, { kind: "star", p: Bc(-0.3, 0, -1.4) }, { kind: "shells", p: Bc(0.45, 0, -1.2) }],
      subjects: [["Joe", head(J), 0.3]] }; },
  // There, with his fingers still in the sand: his hand, the lines beginning to bend
  sweep: (s, f) => { const u = u01(s, f), h = Bc(0.02, 0, 0.1), k = kneeler(h, "smile");
    const a = 0.5 * Math.sin(smooth(u) * PI) , h2 = add(h, 0.14 * smooth(u), 0, 0);
    return { light: "day", set: "beach", flatSun: true, dof: 0.002, focus: h, cam: mv(beachCam([0.5, 2.4, -3.0], [0, 0.12, 0.1], 45), beachCam([0.45, 2.3, -2.8], [0, 0.12, 0.1], 45), u),
      people: [k.q], fg: [k.knees, { kind: "grooves", p: add(h, 0, 0, -0.005), w: 60, yaw: a * 0.6, s: 1.15 }, { kind: "hand", p: h2, yaw: a, s: 1.15 }, { kind: "sleeve", p: add(h2, 0.38 * Math.sin(a), 0.2, 0.38 * Math.cos(a)), to: k.sh, s: 0.75 }, { kind: "ball", p: k.sh, s: 0.75 }, { kind: "star", p: Bc(-0.5, 0, -0.75) }, { kind: "shells", p: Bc(0.4, 0, -1.0) }],
      subjects: [["the hand", add(h, 0, 0.1, 0), 0.15], ["the man", head(k.q.p, 0.95), 0.3]] }; },
  // he swept those lines into a circle: the four lines go round into a bull's-eye
  circle: (s, f) => { const u = u01(s, f), C = Bc(0, 0, 0), w = Math.max(10, Math.round(100 * smooth((f - s.a) / 40))), J: V3 = Bc(0, -0.2, 0.82);
    return { light: "day", set: "beach", dof: 0.001, focus: C, cam: mv(beachCam([0, 3.3, -2.8], [0, 0.08, 0.05], 43), beachCam([0, 3.1, -2.6], [0, 0.08, 0.05], 43), u),
      people: [P("joe", J, u > 0.5 ? "grin" : "smile", 0, { heading: PI, mode: "kneel", y0: -0.2 })],
      fg: [{ kind: "rings", p: C, w }, { kind: "shells", p: Bc(0.42, 0, -0.9) }, { kind: "star", p: Bc(-0.4, 0, -1.05) }],
      subjects: [["the circle", add(C, 0, 0, -0.2), 0.15], ["Joe", head(J, 0.95), 0.3]] }; },
  // He and Silver patented that bull's-eye: the two hold the patent sheet between them
  patent: (s, f) => { const u = u01(s, f), J = Rm(40 + 0.44, 0, 0.65), Si = Rm(40 - 0.36, 0, 0.65), c = Rm(40, 1.1, 0.36);
    const hj = add(c, 0.2, -0.05, 0), hs = add(c, -0.2, -0.05, 0);
    return room(40, { focus: c, cam: mv(rcam(40, 1.55, -3.05, 1.15, 44), rcam(40, 1.55, -2.85, 1.15, 44), u),
      people: [P("joe", J, "smile", -0.4, { heading: PI + 0.25, hw: [hj] }), P("silver", Si, "smile", 0.4, { heading: PI - 0.25, hw: [hs] })],
      cards: [{ kind: "patent", p: c, spin: 0, s: 1 }], grips: [hj, hs],
      subjects: [["the patent", c, 0.1], ["Joe", head(J), 0.25], ["Silver", head(Si), 0.25]] }); },
  // readable from any direction: the bull's-eye card turns, and looks the same
  any: (s, f) => { const d = f - s.a, c = Rm(60, 1.36, 0.2), r = d * 0.075;
    return room(60, { focus: c, cam: mv(rcam(60, 1.55, -2.1, 1.12, 42), rcam(60, 1.53, -1.95, 1.12, 42), u01(s, f)),
      fg: [{ kind: "disc", p: c, roll: r }, { kind: "arrow", p: add(c, 0, 0, -0.03), roll: r }, { kind: "table", p: Rm(60, 0, 0.2), w: 13 }, { kind: "diploma", p: add(c, 0, -0.34, -0.05), s: 0.01 }],
      subjects: [["the bull's-eye", c, 0.1]] }, "shop"); },
  // Their test machine was as big as a desk: a cabinet that size on the floor, Joe and Silver a hand on each end
  machine: (s, f) => { const u = u01(s, f), Ma = Rm(40, 0, 0.45), J = Rm(40 + 0.845, 0, 0.35), Si = Rm(40 - 0.845, 0, 0.35);
    const hj = add(Ma, 0.57, 0.9, -0.12), hs = add(Ma, -0.57, 0.9, -0.12);
    return room(40, { focus: add(Ma, 0, 0.8, 0), cam: mv(cm(Rm(40 - 0.18, 2.48, -5.8), Rm(40 - 0.18, 1.12, 0.45), 44), cm(Rm(40 - 0.18, 2.42, -5.6), Rm(40 - 0.18, 1.12, 0.45), 44), u),
      people: [P("joe", J, "smile", -0.4, { heading: PI + 0.3, hw: [hj] }), P("silver", Si, "smile", 0.4, { heading: PI - 0.3, hw: [hs] })], grips: [hj, hs],
      fg: [{ kind: "machine", p: Ma }],
      subjects: [["the machine", add(Ma, 0.29, 1.05, -0.14), 0.3], ["Joe", head(J), 0.25], ["Silver", head(Si), 0.25]] }, "lab"); },
  // with a blazing 500-watt bulb: the bulb, lit, and Silver squinting from it
  bulb: (s, f) => { const u = u01(s, f), l = Rm(40 - 0.28, 0.78, 0.15), Si = Rm(40 + 0.36, 0, 0.75);
    return room(40, { focus: add(l, 0, 0.6, 0), cam: mv(rcam(40, 1.55, -2.45, 1.2, 42), rcam(40, 1.55, -2.2, 1.2, 42), u),
      people: [P("silver", Si, "nervous", 0.8, { heading: PI - 0.5, eyes: 0.6 })],
      fg: [{ kind: "lamp500", p: l, w: (f % 8) }, { kind: "table", p: Rm(40, 0, 0.18), w: 15 }],
      subjects: [["the bulb", add(l, 0, 0.62, 0), 0.25], ["Silver", head(Si), 0.25]] }, "lab"); },
  // It was too early for stores: the grocer looks at the big contraption on his shop floor and shakes his head
  stores: (s, f) => { const u = u01(s, f), Ma = Mk(20 - 0.2, 0, 0.6), Bo = Mk(20 + 0.86, 0, 0.6);
    return { light: "shop", set: "market", dof: 0.004, focus: head(Bo), cam: mv(cm(Mk(20 - 0.04, 2.15, -4.55), Mk(20 - 0.04, 1.1, 0.6), 44), cm(Mk(20 - 0.04, 2.1, -4.35), Mk(20 - 0.04, 1.1, 0.6), 44), u),
      people: [P("boss", Bo, "sad", -0.6 + 0.3 * Math.sin((f - s.a) * 0.35), { heading: PI + 0.5 })],
      fg: [{ kind: "machine", p: Ma }],
      subjects: [["the grocer", head(Bo), 0.25], ["the machine", add(Ma, 0.29, 1.05, -0.14), 0.3]] }; },
  // they sold the patent for $15,000, all they ever made: the buyer hands Joe the cheque
  sale: (s, f) => { const u = u01(s, f), J = Rm(60 + 0.48, 0, 0.6), Bu = Rm(60 - 0.39, 0, 0.6), c = Rm(60, 1.05, 0.3);
    const hj = add(c, 0.22, 0, 0), hb = add(c, -0.22, 0, 0), sad = f >= wordAt(10, "all");
    return room(60, { focus: c, cam: mv(rcam(60, 1.6, -3.1, 1.1, 44), rcam(60, 1.58, -2.8, 1.12, 44), u),
      people: [P("joe", J, sad ? "sad" : "smile", -0.3, { heading: PI + 0.3, hw: [hj] }), P("buyer", Bu, "smile", 0.4, { heading: PI - 0.3, hw: [hb] })],
      cards: [{ kind: "cheque", p: c, spin: 0.05, s: 1 }], grips: [hj, hb],
      fg: [{ kind: "table", p: Rm(60, 0, 0.55), w: 8 }],
      subjects: [["the cheque", c, 0.1], ["Joe", head(J), 0.25], ["the buyer", head(Bu), 0.25]] }); },
  // But printed circles had a flaw. The ink could smear: an ink roller drags the fresh bull's-eye into a blot
  smear: (s, f) => { const u = u01(s, f), C = Rm(80, 0.78, 0.0), go = wordAt(11, "ink"), k = f < go ? 0 : Math.min(3, 1 + Math.floor((f - go) / 6)), rx = f < go ? 0.62 : 0.55 - 1.0 * clamp01((f - go) / 24);
    return room(80, { focus: C, cam: mv(cm(Rm(80, 2.5, -1.25), Rm(80, 0.78, 0.0), 40), cm(Rm(80, 2.35, -1.1), Rm(80, 0.78, 0.0), 40), u),
      fg: [{ kind: "table", p: Rm(80, 0, 0.0), w: 18 }, { kind: "label", p: C, w: k }, { kind: "roller", p: add(C, rx, 0.075, 0) }],
      subjects: [["the print", C, 0.1]] }, "shop"); },
  // So an engineer at IBM: George Laurer at his drafting board, pencil in hand
  engineer: (s, f) => { const u = u01(s, f), E = Rm(80 + 0.5, 0, 0.55), Bd = Rm(80 - 0.28, 0, 0.6), go = s.a + 8, n = f < go ? 0 : Math.min(10, 1 + Math.floor((f - go) / 2.5));
    const tip = add(Bd, 0.43 - 0.016 * n, 1.0 + 0.02 * Math.sin(f * 0.6), -0.04), hand = add(tip, 0.07, 0.06, -0.1);
    return room(80, { focus: head(E), cam: mv(rcam(80, 1.7, -3.6, 1.1, 44), rcam(80, 1.66, -3.1, 1.12, 44), u),
      people: [P("engineer", E, f < go ? "set" : "smile", -0.5, { heading: PI + 0.5, hw: [hand] })], grips: [add(hand, 0, 0, -0.02)],
      fg: [{ kind: "board", p: Bd, w: n }, { kind: "pencil", p: tip }],
      subjects: [["the engineer", head(E), 0.25], ["the board", add(Bd, 0, 1.17, 0), 0.2]] }, "lab"); },
  // In 1974, an Ohio cashier scanned: the cashier passes a pack over the scanner, a shopper watching
  troy: (s, f) => { const u = u01(s, f), C = Mk(0, 0, 0.35), Ca = Mk(-0.38, 0, 0.95), Sh = Mk(0.5, 0, 0.55), sc = add(C, -0.3, 0.92, -0.05);
    const g = add(sc, -0.14 + 0.3 * smooth(u * 1.4), 0.22, 0), hw = [add(g, -0.11, 0, 0)];
    return { light: "shop", set: "market", dof: 0.004, focus: head(Ca), cam: mv(cm(Mk(0.05, 2.0, -3.5), Mk(0.03, 1.13, 0.6), 46), cm(Mk(0.0, 1.95, -3.25), Mk(0.0, 1.13, 0.6), 46), u),
      people: [P("cashier", Ca, "smile", 0.3, { heading: PI - 0.2, hw }), P("shopper", Sh, "smile", -0.5, { heading: PI + 0.5 })], grips: hw,
      fg: [{ kind: "counter", p: C, w: 20 }, { kind: "scanner", p: sc }, { kind: "pack", p: g, w: 22 }, { kind: "register", p: add(C, 0.3, 0.92, 0.05) }, { kind: "bag", p: add(C, 0.78, 0.92, 0) }], crop: ["the counter"],
      subjects: [["the cashier", head(Ca), 0.25], ["the pack", g, 0.1]] }; },
  // the first product with that new code: close on the pack crossing the red light
  first: (s, f) => { const u = u01(s, f), C = Mk(0, 0, 0.35), sc = add(C, -0.3, 0.92, -0.05), g = add(sc, -0.047 + 0.047 * smooth(u), 0.092, -0.02);
    return { light: "shop", set: "market", dof: 0.014, focus: g, cam: cm(add(sc, -0.02, 0.62, -1.15), add(sc, -0.02, 0.07, 0), 40),
      fg: [{ kind: "counter", p: C, w: 20 }, { kind: "scanner", p: sc }, { kind: "pack", p: g, w: 22 }, { kind: "pinchArm", p: add(g, -0.11, 0, 0) }, { kind: "beam", p: add(g, -0.005, 0.0, -0.022), roll: PI / 2, s: 0.27 }], crop: ["the counter"],
      subjects: [["the pack", g, 0.1]] }; },
  // reportedly, a pack of gum: the shopper holds it up
  gum: (s, f) => { const u = u01(s, f), Sh = Mk(0.08, 0, 0.6), g = add(Sh, -0.025, 1.085, -0.3), end = add(g, -0.11, 0, 0), wrist = add(end, -0.1, -0.04, 0), sh = add(Sh, -0.165, 1.125, -0.02), el = add(Sh, -0.272, 0.935, -0.15);
    // ONE arm: an outlined sleeve in his shirt's orange, shoulder to elbow to wrist, ending in a hand of his own skin; his drawn
    // arm on that side is folded up behind the pack and hand, its end behind his head
    return { light: "shop", set: "market", dof: 0.01, focus: g, closeup: true, cam: mv(cm(Mk(0.022, 1.39, -1.36), Mk(0.022, 1.23, 0.6), 40), cm(Mk(0.022, 1.38, -1.27), Mk(0.022, 1.23, 0.6), 40), u),
      people: [P("shopper", Sh, "grin", -0.3, { heading: PI, hw: [add(Sh, -0.03, 1.21, 0)] })],
      fg: [{ kind: "pack", p: g, w: 22 }, { kind: "pinchOwn", p: end }, { kind: "redarm", p: sh, to: el }, { kind: "redarm", p: el, to: add(wrist, -0.012, -0.006, 0) }, { kind: "redjoint", p: sh }, { kind: "redjoint", p: el }],
      subjects: [["the shopper", head(Sh), 0.25]] }; },   // the pack sits above the lowered captions (LOW_CAPS)
  // Twenty-five years after four fingers in the sand: the hand and its four lines again, seen from above
  back: (s, f) => { const u = u01(s, f), h = Bc(0, 0, 0.12 * smooth(u)), sh = add(h, 0.1, 0.6, 0.9);
    return { light: "day", set: "beach", flatSun: true, dof: 0.002, focus: h, cam: mv(beachCam([-0.55, 2.0, -1.25], [0, 0.0, -0.08], 40), beachCam([-0.4, 1.85, -1.1], [0, 0.0, -0.08], 40), u),
      fg: [...dragging(h, 0.62 + 0.1 * u, sh, 1, 0.75)],
      subjects: [["the four lines", add(h, 0, 0.02, -0.18), 0.15]] }; },
  // What was the last thing you scanned?: Joe stands by his lines and asks; the mascot walks in and smacks Subscribe
  end: (s, f) => { const u = u01(s, f), J: V3 = Bc(-0.5, 0, 0.3);
    return { light: "day", set: "beach", dof: 0.002, focus: head(J), cam: beachCam([0, 1.25, -5.9 + 0.3 * smooth(u)], [0, 1.6, 0.3], 44),
      people: [P("joe", J, "smile", 0.3, { heading: PI + 0.1 })],
      fg: [{ kind: "grooves", p: Bc(-0.5, 0, -0.1), w: 80 }],
      subjects: [["Joe", head(J), 0.3]] }; },
};
/** framing trims from the local framing check: dx slides the camera sideways (metres, + = to its right), dy moves only its
 *  aim up or down, z widens the lens */
const TRIM: Record<string, { dx?: number; dy?: number; z?: number; like?: string[] }> = {
  sweep: { dx: 0.14, z: 1.14 }, circle: { z: 1.16, dy: 0.11 }, boss: { dx: 0.12, z: 1.06 }, queue: { dx: 0.24, z: 1.09 }, patent: { z: 1.1, dx: 0.07 },
  stores: { z: 1.1 }, sale: { z: 1.13, dx: 0.08 }, quit: { dy: -0.14 }, bulb: { dy: 0.09, z: 1.04 },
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
const WHIP = new Set(["laser", "boss", "quit", "beach", "machine", "troy", "back"]);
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
  { key: "laser", kind: "pill", text: "NO LASERS YET", f0: W(1, "laser"), f1: B("laser"), y: 21, size: 76 },
  { key: "morse", kind: "pill", text: "MORSE CODE", f0: S("morse"), f1: B("morse"), y: 21, size: 80 },
  { key: "silver", kind: "pill", text: "BERNARD SILVER", f0: S("silver"), f1: B("silver"), y: 21, size: 70 },
  { key: "joe", kind: "pill", text: "JOE WOODLAND", f0: S("joe"), f1: B("joe"), y: 21, size: 70 },
  { key: "miami", kind: "pill", text: "MIAMI BEACH", sub: "1949", f0: S("beach"), f1: B("beach"), y: 21, size: 76 },
  { key: "patent", kind: "pill", text: "BULL'S-EYE", sub: "PATENT FILED 1949", f0: S("patent"), f1: B("patent"), y: 21, size: 80 },
  { key: "watts", kind: "pill", text: "500 WATTS", f0: S("bulb"), f1: B("bulb"), y: 21, size: 80 },
  { key: "money", kind: "pill", text: "$15,000", f0: S("sale"), f1: B("sale"), y: 21, size: 110 },
  { key: "lines", kind: "pill", text: "STRAIGHT LINES", f0: W(12, "chose"), f1: B("engineer"), y: 21, size: 70 },
  { key: "troy", kind: "pill", text: "TROY, OHIO", sub: "JUNE 26, 1974", f0: S("troy"), f1: B("troy"), y: 21, size: 80 },
] as Item[])
  .map((i) => ({ ...i, f0: Math.max(i.f0, shotAt(i.f1 - 1).a) })).map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }))
  .map((i) => { const n = Math.max(i.text.length, (i.sub ?? "").length * 0.85), fit = i.kind === "stamp" ? Math.min(i.size ?? 160, 700 / (n * 0.75)) : i.kind === "pill" ? Math.min(i.size ?? 66, 840 / (i.text.length * 0.68)) : Math.min(i.size ?? 130, 960 / (n * 0.7));
    const halfPx = i.kind === "stamp" ? (fit + 80) / 2 + 24 : i.kind === "pill" ? (fit * 1.05 + (i.sub ? SUB * 1.1 : 0) + 60) / 2 : fit / 2;
    return { ...i, y: Math.max(i.y, 19.6 + (halfPx / 1920) * 100) }; });
/** caption groups whose words a label already says are left out of the captions */
/** caption groups whose words a label already says are left out of the captions */
export const CAPTION_MUTE: [number, number][] = [];
