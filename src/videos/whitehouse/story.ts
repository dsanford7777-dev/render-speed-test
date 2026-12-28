// The White House gutted: every shot's camera, cast and props, frame by frame. Cuts come from the narration (timeline.ts) and
// sit on caption group starts. Sets are in place.ts; cameras sit on the -z side looking toward +z (world +x is screen LEFT).
// Frame 0 (Daniel's first-frame rule): the White House front cut open, the baby grand's leg sunk through the splintered floor
// upstairs, plaster falling onto the set dining table below. The leg never comes out of the ceiling.
import type { Expr } from "../bridge/toon";
import { V3, FPS, Hs, Rm, Sh, Sx, SetKey, F1, SLAB0, F2, HOLE_X } from "./place";
import { TOTAL, words, wordAt } from "./timeline";
import { groupWords } from "../shared/capgroup";
import { SHAKE } from "../shared/shake";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
export type Light = "day" | "room" | "night";

export const CAP_TIDY = { size: 55, width: 690, keep: ["piano leg", "White House", "dining room", "piano wasn't", "giant chandelier", "in a bathtub", "out of habit", "old beams", "third floor", "President Truman", "the street", "gutted it", "stone walls", "most famous", "empty box", "A bulldozer", "bigger door", "new basements", "of steel", "as souvenirs", "charred wood", "British troops", "on fire", "moved back", "old shell", "newer house"] };
export const GROUPS = groupWords(words(), [], FPS, CAP_TIDY);
export const GROUP_STARTS = GROUPS.map((g) => Math.ceil(g.s * FPS));
const snap = (f: number) => (f === 0 ? 0 : GROUP_STARTS.reduce((b, g) => (Math.abs(g - f) < Math.abs(b - f) ? g : b), GROUP_STARTS[0]));
const W = (seg: number, w: string) => snap(wordAt(seg, w));

// every cut on a caption group's start
const CUTS: [string, number][] = [
  ["hook", 0],                  // A piano leg just broke through a floor in the White House.
  ["dining", W(1, "In")],       // In the dining room below, plaster came raining down from the ceiling.
  ["house", W(2, "And")],       // And the piano wasn't the real problem.
  ["chand", W(3, "A")],         // A giant chandelier had already threatened
  ["guests", W(3, "to")],       // to fall on a party of guests...
  ["bath", W(4, "while")],      // while the president sat in a bathtub upstairs.
  ["joke", W(5, "He")],         // He joked that he could have dropped through the ceiling, naked.
  ["habit", W(6, "Some")],      // Some said the house was standing only out of habit.
  ["beams", W(7, "You")],       // You see, for generations, workers had cut its old beams for pipes and wires...
  ["third", W(8, "and")],       // and then piled a heavy new third floor on top.
  ["blair", W(9, "So")],        // So President Truman moved his family across the street.
  ["gutted", W(10, "Workers")], // Workers didn't patch it. They gutted it.
  ["walls", W(11, "Everything")], // Everything inside the outer stone walls came out.
  ["box", W(12, "The")],        // The most famous house in America became a giant empty box.
  ["dozer", W(13, "A")],        // A bulldozer drove around inside.
  ["door", W(14, "To")],        // To avoid cutting a bigger door, they took it apart
  ["build", W(14, "and")],      // and rebuilt it indoors.
  ["dig", W(15, "They")],       // They dug new basements and raised a skeleton of steel.
  ["souvenir", W(16, "Old")],   // Old scraps of the house were offered to the public as souvenirs.
  ["char", W(17, "Workers")],   // Workers also found charred wood,
  ["fire", W(17, "likely")],    // likely from the night British troops set the place on fire.
  ["back", W(18, "In")],        // In 1952, the Trumans finally moved back in.
  ["shell", W(19, "So")],       // So the White House you picture is really an old shell...
  ["inside", W(19, "with")],    // with a much newer house inside.
  ["end", W(20, "Would")],      // Would you have saved those walls, or started over?
];
export const SHOTS: ShotDef[] = CUTS.map(([g, a], i, L) => ({ id: i + 1, g, a, b: i === L.length - 1 ? TOTAL : L[i + 1][1], k: "3d" as const }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type Person3 = { who: string; p: V3; expr: Expr; look?: number; headTilt?: number; facing?: -1 | 0 | 1; wave?: number; low?: boolean; extra?: boolean;
  march?: number; hw?: V3[]; s?: number; tilt?: number; mode?: "stand" | "sit" | "kneel" | "kneel2";
  skinHands?: boolean; lean?: number; eyes?: number; seated?: boolean; air?: boolean; noCast?: boolean; onBoard?: boolean; y0?: number;
  /** the way they face (a yaw: 0 = +z) */ heading?: number;
  /** draw nothing below this height over their feet (metres): a bather's legs would poke out under the tub */ cutY?: number;
  side?: { phase: number; mirror: boolean; stride?: number; carry?: V3; carry2?: V3; stand?: boolean; point?: V3; sit?: boolean; kneel?: boolean } };
export type House = { cut?: "broke" | "fresh"; noPortico?: boolean; cracks?: boolean; fire?: boolean };
export type Fg = { kind: string; p: V3; yaw?: number; w?: number; s?: number; tilt?: number; roll?: number; to?: V3 };
export type St3 = {
  light: Light; set: SetKey; flatSun?: boolean; cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number; sun?: V3;
  people?: Person3[]; subjects?: [string, V3, number][]; house?: House; grips?: V3[]; wholes?: [string, V3, V3][]; lampAt?: V3;
  fg?: Fg[]; likeOk?: string[]; crop?: string[];
  /** the shell without its front wall and portico (the camera stands back there) */ noFront?: boolean;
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
const house = (st: Omit<St3, "light" | "set">, light: Light = "day"): St3 => ({ light, set: "house", dof: 0.001, ...st });
const room = (x: number, st: Omit<St3, "light" | "set">): St3 => ({ light: "room", set: "room", lampAt: Rm(x - 1, 3.4, -1.8), dof: 0.006, ...st });
const shell = (st: Omit<St3, "light" | "set">): St3 => ({ light: "day", set: "shell", dof: 0.001, ...st });
const hc = (pos: V3, look: V3, fov: number): Cam => cm(Hs(...pos), Hs(...look), fov);
const rc = (x: number, pos: V3, look: V3, fov: number): Cam => cm(Rm(x + pos[0], pos[1], pos[2]), Rm(x + look[0], look[1], look[2]), fov);
const sc = (pos: V3, look: V3, fov: number): Cam => cm(Sh(...pos), Sh(...look), fov);
const rr = (k: number) => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
/** plaster falling from the cracked ceiling onto the table, and what has already landed */
const falling = (f: number, n = 12): Fg[] => Array.from({ length: n }, (_, k) => { const u = (rr(k + 1) + f * (0.022 + 0.008 * rr(k + 4))) % 1, y = SLAB0 - 0.08 - (SLAB0 - 0.08 - (F1 + 0.86)) * u * u;
  return { kind: "plaster", w: k % 4, p: Hs(HOLE_X + (rr(k + 7) - 0.5) * 1.0, y, 0.35 + 0.5 * rr(k + 9)), roll: u * 3 + k, tilt: u * 2, s: 0.8 + 0.6 * rr(k + 2) } as Fg; });
/** the piano, its -x leg sunk into the upstairs floor (tip = how far it has dropped, radians) */
const PIANO = (tip: number): Fg => ({ kind: "piano", p: Hs(HOLE_X + 1.62, F2, 0.55), roll: tip });
const TABLE: Fg = { kind: "dining", w: 18, p: Hs(-0.55, F1, 0.75) };
const walk = (who: string, p: V3, f: number, k: number, hand?: V3): Person3 => P(who, p, "smile", 0, { side: { phase: (f * 0.045 + k * 0.33) % 1, mirror: true, stride: 0.6, carry: hand } });

export const HOOK_END = W(2, "And");

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // frame 0: the front cut open: piano tipped, its leg through the splintered floor; plaster falling on the table below
  hook: (s, f) => { const u = u01(s, f), tip = 0.2 + 0.035 * smooth((f - s.a) / 14), M1 = Hs(1.55, F2, 1.0);
    return house({ focus: Hs(0, 3, 0.5), house: { cut: "broke" }, cam: mv(hc([0, 4.25, -16], [0, 3.25, 0], 37.5), hc([0, 4.1, -15.4], [0, 3.18, 0], 37.5), u),
      people: [P("margaret", M1, "shock", -0.6, { heading: PI + 0.3, hw: [add(M1, 0.22, 1.2, -0.2), add(M1, -0.22, 1.2, -0.2)], skinHands: true })],
      fg: [PIANO(tip), TABLE, ...falling(f + 30)], likeOk: ["margaret's body"],
      subjects: [["the leg in the floor", Hs(HOLE_X, F2 - 0.1, 0), 0.6], ["the piano", Hs(-0.2, F2 + 0.7, 0.5), 0.9]] }); },
  // In the dining room below, plaster came raining down from the ceiling
  dining: (s, f) => { const u = u01(s, f), Bu = Hs(0.85, F1, 1.35);
    return house({ focus: Hs(-0.4, 1.4, 0.7), house: { cut: "broke" }, cam: mv(hc([-0.3, 2.4, -8.8], [-0.35, 2.3, 0.6], 36), hc([-0.45, 2.3, -8.2], [-0.45, 2.22, 0.6], 36), u),
      people: [P("butler", Bu, "shock", -0.7, { heading: PI + 0.3, hw: [add(Bu, 0.3, 1.25, -0.2), add(Bu, -0.3, 1.25, -0.2)], skinHands: true })],
      fg: [PIANO(0.235), TABLE, ...falling(f, 18), { kind: "rubble", w: 1, p: Hs(HOLE_X, F1 + 0.77, 0.55), s: 0.45 }], crop: [],
      subjects: [["the falling plaster", Hs(HOLE_X, 1.9, 0.6), 0.9]] }); },
  // And the piano wasn't the real problem: the whole front, cracks all over it
  house: (s, f) => { const u = u01(s, f);
    return house({ focus: Hs(0, 3, 0), house: { cracks: true }, cam: mv(hc([0.6, 3.2, -19], [0, 3.0, 0], 40), hc([0.3, 3.2, -15.5], [-0.3, 3.2, 0], 40), u),
      subjects: [["the cracked front", Hs(-0.9, 4.4, 0), 0.6]] }); },
  // A giant chandelier had already threatened: it swings from a cracked ceiling
  chand: (s, f) => { const d = f - s.a, sw = 0.13 * Math.sin(d * 0.14) * Math.max(0.4, 1 - d / 120), c = Rm(0, 4.5, 0.9);
    return room(0, { focus: add(c, 0, -1.2, 0), cam: mv(rc(0, [0, 2.3, -5.6], [0, 3.35, 0.9], 44), rc(0, [0, 2.3, -5.2], [0, 3.35, 0.9], 44), u01(s, f)),
      fg: [{ kind: "chandelier", p: c, roll: sw }, { kind: "ceil", p: Rm(0, 4.5, 0.9) }],
      subjects: [["the chandelier", add(c, 0, -1.25, 0), 0.9]] }); },
  // to fall on a party of guests: Bess and two guests look up, teacups in their laps forgotten
  guests: (s, f) => { const u = u01(s, f), A = Rm(0.72, 0, 1.0), Be = Rm(0, 0, 0.6), C = Rm(-0.72, 0, 1.1), c = Rm(0, 4.2, 1.3), sw = 0.11 * Math.sin((f - s.a) * 0.16 + 2);
    return room(0, { focus: head(Be), cam: mv(rc(0, [0, 1.9, -5.6], [0, 1.6, 0.8], 46), rc(0, [0, 1.85, -5.3], [0, 1.6, 0.8], 46), u),
      people: [P("guest", A, "shock", -0.5, { heading: PI + 0.2, headTilt: -0.12 }), P("bess", Be, "nervous", 0, { heading: PI, headTilt: -0.14 }), P("guest2", C, "shock", 0.5, { heading: PI - 0.2, headTilt: -0.12 })],
      fg: [{ kind: "chandelier", p: c, roll: sw, s: 0.8 }, { kind: "ceil", p: c }],
      subjects: [["Bess", head(Be), 0.3], ["the chandelier", add(c, 0, -1.0, 0), 0.9]] }); },
  // while the president sat in a bathtub upstairs: only his head above a mountain of suds
  bath: (s, f) => { const u = u01(s, f), T = Rm(20 + 0.0, -0.2, 0.75);
    return room(20, { focus: head(T), cam: mv(rc(20, [0, 1.9, -3.7], [0, 1.15, 0.6], 46), rc(20, [0, 1.85, -3.4], [0, 1.17, 0.6], 46), u),
      people: [P("truman", T, (f - s.a) % 50 < 30 ? "smile" : "relief", 0.15 * Math.sin(f * 0.09), { heading: PI, air: true, cutY: 0.9 })],
      fg: [{ kind: "tub", p: Rm(20, 0, 0.7) }, { kind: "suds", p: Rm(20, 0, 0.48) }],
      subjects: [["the president", head(T), 0.4]] }); },
  // He joked that he could have dropped through the ceiling: dressed again, laughing, pointing up, then down
  joke: (s, f) => { const u = u01(s, f), T = Rm(80 + 0.42, 0, 0.6), Be = Rm(80 - 0.45, 0, 0.75), hand = add(T, 0.4, 1.88 + 0.04 * Math.sin(f * 0.3), -0.2);
    return room(80, { focus: head(T), cam: mv(rc(80, [0, 1.75, -4.5], [0, 1.6, 0.6], 46), rc(80, [0, 1.72, -4.1], [0, 1.57, 0.6], 46), u),
      people: [P("truman", T, "laugh", -0.4, { heading: PI + 0.15, hw: [hand], skinHands: true }), P("bess", Be, "smile", 0.6, { heading: PI - 0.3 })],
      fg: [{ kind: "chandelier", p: Rm(80, 4.22, 1.4), s: 0.6 }, { kind: "ceilbeam", w: 20, p: Rm(80, 4.22, 1.4) }],
      subjects: [["Truman", head(T), 0.3], ["Bess", head(Be), 0.3]] }); },
  // Some said the house was standing only out of habit: timber shores hold the sagging beam; Truman looks up at it
  habit: (s, f) => { const u = u01(s, f), T = Rm(40 + 0.0, 0, 0.5), sag = 0.05 * smooth((f - s.a) / 40);
    return room(40, { focus: head(T), cam: mv(rc(40, [0, 1.7, -5.0], [0, 1.6, 0.8], 46), rc(40, [0.25, 1.7, -4.6], [0, 1.58, 0.8], 46), u),
      people: [P("truman", T, "nervous", 0.4, { heading: PI - 0.1, headTilt: -0.12 })],
      fg: [{ kind: "ceilbeam", w: 36, p: Rm(40, 2.88 - sag, 0.9), roll: -0.03 }, { kind: "post", w: 29, p: Rm(40 + 0.95, 0, 0.9) }, { kind: "post", w: 29, p: Rm(40 - 0.95, 0, 0.9) }, ...falling(f, 3).map((q, k) => ({ ...q, p: Rm(40 - 0.5 + 0.2 * k, 2.9 - ((f * 0.03 + rr(k)) % 1) * 2.6, 0.9) }))],
      subjects: [["Truman", head(T), 0.3], ["the propped beam", Rm(40, 2.86, 0.9), 0.6]] }); },
  // for generations, workers had cut its old beams for pipes and wires: a workman, side on, saws one more notch in a big joist;
  // a pipe already runs up through a hole cut in it, wires through holes bored in it
  beams: (s, f) => { const u = u01(s, f), Wk = Rm(60 - 0.5, 0, -0.3), sw = 0.05 * Math.sin((f - s.a) * 0.5), a = 0.4;
    const saw = Rm(60 + 0.04 + sw * Math.cos(a), 0.99 - sw * Math.sin(a), -0.2), grip = add(saw, -0.27 * Math.cos(a), 0.27 * Math.sin(a), -0.06);
    return room(60, { focus: Rm(60, 1.0, 0), cam: mv(rc(60, [0.02, 1.9, -4.55], [-0.08, 0.85, 0], 50), rc(60, [-0.18, 1.85, -4.35], [-0.12, 0.85, 0], 50), u),
      people: [P("worker", Wk, "set", 0, { side: { phase: 0, mirror: false, stand: true, carry: add(grip, 0, 0.03, 0), carry2: add(grip, 0.02, -0.04, 0) } })],
      fg: [{ kind: "joist", p: Rm(60, 0.75, 0) }, { kind: "saw", p: saw, yaw: PI, roll: a }, { kind: "offcut", p: Rm(60 + 0.55, 0, -0.75), yaw: 0.35 }],
      subjects: [["the cut beam", Rm(60 + 0.3, 0.8, -0.2), 0.6], ["the workman", head(Wk), 0.3]] }); },
  // and then piled a heavy new third floor on top: it drops onto the house and the walls crack
  third: (s, f) => { const d = f - s.a, k = clamp01(d / 22), y = 6.15 + 2.0 * (1 - k * k), hit = d >= 22 ? Math.max(0, 1 - (d - 22) / 14) : 0;
    return house({ focus: Hs(0, 4, 0), house: { cracks: d >= 22 }, cam: hc([0.1 * hit * Math.sin(d * 2.4), 3.6 + 0.18 * hit * Math.sin(d * 3.1), -20], [0, 4.4, 0], 40),
      fg: [{ kind: "heavy", p: Hs(0, y, -0.22) }, ...(d < 22 ? [{ kind: "arrow", p: Hs(2.5, y + 2.0, -0.6) }, { kind: "arrow", p: Hs(-2.5, y + 2.0, -0.6) }] : [])],
      subjects: [["the third floor", Hs(0, y + 0.55, -0.5), 1.2]] }); },
  // So President Truman moved his family across the street: suitcases to the Blair House door
  blair: (s, f) => { const d = f - s.a, mx = 1.0 - 0.9 * d / Math.max(1, s.b - s.a), at = [-0.72, 0.06, 0.84].map((x) => Sx(x + mx - 0.1, 0, 1.6));
    const bag = (p: V3): V3 => add(p, -0.14, 0.44, -0.22);
    return { light: "day", set: "street", dof: 0.001, focus: head(at[1]), cam: cm(Sx(0, 2.3, -7.4), Sx(0, 1.2, 3), 45),
      people: [walk("truman", at[0], f, 0), walk("bess", at[1], f, 1), walk("margaret", at[2], f, 2)],
      fg: [{ kind: "suitcase", p: bag(at[0]) }, { kind: "suitcase", p: bag(at[2]) }, { kind: "fence", p: Sx(0, 0, -3.5) }],
      subjects: [["Truman", head(at[0]), 0.4], ["the door", Sx(0, 2.0, 3.3), 0.8]] }; },
  // They gutted it: crowbars rip out the walls, planks and plaster fly
  gutted: (s, f) => { const d = f - s.a, A = Rm(80 + 0.62, 0, 1.6), C = Rm(80 - 0.62, 0, 1.6), j = Math.sin(d * 0.55), ha = add(A, -0.35, 0.98 + 0.11 * j, -0.2), hb = add(C, 0.35, 0.95 - 0.11 * j, -0.2);
    return room(80, { focus: Rm(80, 1.4, 1.6), cam: rc(80, [0.3 * (1 - u01(s, f)), 2.0, -3.9], [0, 1.6, 1.6], 47),
      people: [P("worker2", A, "set", -0.6, { heading: PI + 0.4, hw: [ha], skinHands: true }), P("worker3", C, "set", 0.6, { heading: PI - 0.4, hw: [hb], skinHands: true })],
      fg: [{ kind: "crowbar", p: add(ha, -0.02, 0.05, -0.05), roll: 0.7 + 0.25 * j }, { kind: "crowbar", p: add(hb, 0.02, 0.05, -0.05), roll: -0.7 - 0.25 * j }, { kind: "rubble", w: 1, p: Rm(80, 0, 1.0) }, { kind: "rubble", w: 2, p: Rm(80 + 0.7, 0, 2.6) }, { kind: "rubble", w: 3, p: Rm(80 - 0.7, 0, 2.7) },
        ...Array.from({ length: 16 }, (_, k) => { const q = ((d * 0.03 + rr(k + 30)) % 1); return { kind: "plaster", w: k % 4, p: Rm(80 + (k % 8 < 2 ? (rr(k) - 0.5) * 0.12 : (k % 2 ? 1 : -1) * (1.45 + 0.3 * rr(k))), 3.4 - 3.0 * q * q, 2.3 + 0.5 * rr(k + 2)), roll: q * 4 } as Fg; }),
        { kind: "plank", p: Rm(80 + 0.05, 2.5 - 0.2 * smooth(u01(s, f)), 2.2), roll: -0.2 - 0.3 * u01(s, f) }],
      subjects: [["the wreckers", head(A), 0.4], ["the other wrecker", head(C), 0.4]] }); },
  // Everything inside the outer stone walls came out: two men carry a beam out, bare walls all round
  walls: (s, f) => { const mx = 0.28 - 0.55 * u01(s, f), A = Sh(mx + 0.72, 0, 6.6), C = Sh(mx - 0.05, 0, 6.6), plank = add(A, -0.14, 0.82, 0.04), bar = Sh(mx - 0.65, 0.16, 6.45), grip = add(bar, 0.27, 0.71, 0);
    return shell({ focus: plank, cam: sc([0, 2.4, 0.9], [0, 1.0, 8], 55),
      people: [{ ...walk("worker", A, f, 0), side: { phase: (f * 0.045) % 1, mirror: true, stride: 0.6, carry: add(plank, -0.24, 0.045, 0), carry2: add(plank, 0.28, 0.045, 0) } }, walk("worker2", C, f, 1, add(grip, 0, 0, -0.06))],
      fg: [{ kind: "plank", p: plank, s: 0.6 }, { kind: "rubble", w: 1, p: Sh(1.7, 0, 8.2) }, { kind: "rubble", w: 2, p: Sh(-1.8, 0, 8.6) }, { kind: "rubble", w: 4, p: Sh(0.5, 0, 4.6) }, { kind: "barrow", p: bar, roll: 0.45 }],
      subjects: [["the men", head(A), 0.4], ["the stone wall", Sh(0, 3.0, 10), 1]] }); },
  // The most famous house in America became a giant empty box: from above, only the four walls
  box: (s, f) => { const u = u01(s, f), A = Sh(3.5, 0, 8.4), C = Sh(-3.5, 0, 8.1);
    return shell({ focus: Sh(0, 2, 5), cam: mv(sc([0, 21.5, -19], [0, 2.2, 4], 40), sc([0, 25, -15], [0, 1.6, 4.2], 44), u),
      people: [P("worker", A, "set", 0.3, { heading: PI, extra: true }), P("worker3", C, "set", -0.3, { heading: PI, extra: true })],
      fg: [{ kind: "rubble", w: 1, p: Sh(-0.4, 0, 7), s: 1.4 }, { kind: "rubble", w: 3, p: Sh(2.8, 0, 3.6), s: 1.3 }],
      subjects: [["the empty inside", Sh(0, 1, 6.5), 3]] }); },
  // A bulldozer drove around inside
  dozer: (s, f) => { const u = u01(s, f), D = Sh(0.55 - 0.85 * u, 0, 6.6), Dr = add(D, 0.56, 0.28, 0.02);
    return shell({ focus: add(D, 0, 1, 0), cam: sc([0.6 - 1.2 * u, 2.6, 0.7], [0, 0.95, 6.6], 52),
      people: [P("worker3", Dr, "grin", 0, { side: { phase: 0, mirror: true, stand: true }, air: true })],
      fg: [{ kind: "dozer", p: add(D, 0, 0.01 * Math.sin(f * 1.7), 0) }, { kind: "rubble", w: 1, p: add(D, -1.75, 0, -0.1), s: 0.8 }, ...[0, 1, 2].map((k) => ({ kind: "smoke", p: add(D, -0.45 + 0.1 * k + 0.02 * ((f + k * 9) % 27), 1.65 + 0.022 * ((f + k * 9) % 27), -0.2), s: 0.09 + 0.004 * ((f + k * 9) % 27) }) as Fg)],
      subjects: [["the bulldozer", add(D, 0, 0.8, -0.6), 1.2], ["the driver", head(Dr), 0.4]] }); },
  // To avoid cutting a bigger door, they took it apart: the dozer lies in pieces (body, tracks) by an ordinary doorway, far
  // wider than it; a workman backs the blade through the opening
  door: (s, f) => { const u = u01(s, f), z = 5.5 + 0.55 * smooth(u), dx = -0.62, A = Sh(dx, 0, z), bl = Sh(dx, 0.93, z - 0.24);
    return shell({ noFront: true, focus: bl, cam: mv(sc([0, 3.2, -1.5], [0, 0.95, 5.3], 54), sc([0, 3.1, -1.2], [0, 0.95, 5.35], 54), u),
      people: [P("worker", A, "set", 0, { heading: PI, hw: [add(bl, 0.42, 0.3, 0.02), add(bl, -0.42, 0.3, 0.02)] })],
      fg: [{ kind: "doorwall", p: Sh(dx, 0, 6.2) }, { kind: "dzblade", p: bl }, { kind: "dzbody", p: Sh(0.78, 0, 5.2), yaw: 0.14 },
        { kind: "dztrack", p: Sh(0.45, 0, 3.8), yaw: -0.12, s: 0.82 }, { kind: "dztrack", p: Sh(-0.55, 0, 3.0), yaw: 0.3, s: 0.72 },
        { kind: "wrench", p: Sh(0.3, 0.05, 2.35), tilt: -1.57, roll: 1.1, s: 1.5 }, { kind: "wrench", p: Sh(-0.05, 0.05, 2.15), tilt: -1.57, roll: -0.7, s: 1.2 }],
      subjects: [["the blade", bl, 0.5], ["the doorway", Sh(dx, 1.8, 6.2), 0.6], ["the dozer's body", Sh(0.78, 0.6, 5.2), 0.9]] }); },
  // and rebuilt it indoors: the blade is bolted back on, inside
  build: (s, f) => { const u = u01(s, f), D = Sh(0.25, 0, 6.6), off = 0.5 * (1 - smooth(u * 1.6)), bl = add(D, -1.3 - off, 0.42, 0), A = Sh(0.25 - 0.55, 0, 7.45), C = Sh(0.25 + 1.35, 0, 6.3), wr = add(C, -0.42, 0.95 + 0.05 * Math.sin(f * 0.6), -0.2);
    return shell({ focus: add(D, -0.3, 0.9, 0), cam: mv(sc([-3.0, 3.9, 0.7], [0.2, 0.8, 6.8], 54), sc([-2.8, 3.7, 1.1], [0.2, 0.8, 6.8], 54), u),
      people: [P("worker", A, "set", 0.4, { heading: PI }), P("worker2", C, "smile", -0.6, { heading: PI + 0.4, hw: [wr], skinHands: true })],
      fg: [{ kind: "dozerpart", p: D }, { kind: "blade", p: bl, yaw: PI / 2, s: 1.4 }, { kind: "wrench", p: wr, roll: 1.3 + 0.3 * Math.sin(f * 0.6) }],
      subjects: [["the half-built bulldozer", add(D, -0.4, 0.8, -0.6), 1.2], ["the fitter", head(C), 0.4]] }); },
  // They dug new basements and raised a skeleton of steel: men down in the pit; three storeys of red-oxide I-beams climb
  // behind them, above the old walls (seen from where the front wall was, so the whole frame fits under the label)
  dig: (s, f) => { const u = u01(s, f), A = Sh(0.7, 0, 1.7), C = Sh(-0.7, 0, 1.9), j = Math.sin((f - s.a) * 0.4), ha = add(A, -0.2, 1.05 + 0.18 * j, -0.3), hb = add(C, 0.2, 1.05 - 0.18 * j, -0.3);
    const go = wordAt(15, "raised") - 14, w = f < go ? 0 : 10 * Math.round(clamp01((f - go) / 24) * 10);
    return shell({ noFront: true, focus: head(A), cam: mv(sc([0, 1.0, -5.6], [0, 2.1, 7], 66), sc([0.3, 1.0, -5.3], [0, 2.1, 7], 66), u),
      people: [P("worker", A, "set", -0.5, { heading: PI + 0.3, hw: [ha], skinHands: true }), P("worker2", C, "set", 0.5, { heading: PI - 0.3, hw: [hb], skinHands: true })],
      fg: [{ kind: "pit", p: Sh(0, 0, 1.4) }, { kind: "shovel", p: add(ha, 0, -0.04, -0.05), roll: 0.45 + 0.2 * j }, { kind: "shovel", p: add(hb, 0, -0.04, -0.05), roll: -0.45 + 0.2 * j },
        { kind: "heap", w: 1, p: Sh(-0.95, 0, -0.5), s: 0.8 }, { kind: "heap", w: 2, p: Sh(0.8, 0, -1.3), s: 0.7 },
        ...(w ? [{ kind: "frame", w, p: Sh(0, 0, 6.9), s: 1.0 }] : [])],
      subjects: [["the diggers", head(A), 0.4], ["the other digger", head(C), 0.4]] }); },
  // Old scraps of the house were offered to the public: a worker hands a woman a brick
  souvenir: (s, f) => { const u = u01(s, f), A = Rm(100 + 0.47, 0, 0.75), C = Rm(100 - 0.45, 0, 0.75), br = Rm(100 + 0.2 - 0.38 * smooth(u * 1.5), 1.14, 0.4);
    return room(100, { focus: br, cam: mv(rc(100, [0, 1.85, -3.9], [0, 1.35, 0.6], 49), rc(100, [0, 1.8, -3.6], [0, 1.35, 0.6], 49), u),
      people: [P("worker", A, "smile", -0.5, { heading: PI + 0.35, hw: [add(br, 0.17, 0, 0)], skinHands: true }), P("guest", C, "beam", 0.5, { heading: PI - 0.35, hw: [add(br, -0.17, 0, 0)], skinHands: true })],
      fg: [{ kind: "table", w: 19, p: Rm(100, 0, 0.45) }, { kind: "brick", p: br }, { kind: "crate", p: Rm(100 + 0.55, 0.84, 0.3) }, { kind: "crate", p: Rm(100 - 0.55, 0.84, 0.3) }],
      subjects: [["the brick", br, 0.2], ["the worker", head(A), 0.3], ["the buyer", head(C), 0.3]] }); },
  // Workers also found charred wood: a blackened old timber, held up to see
  char: (s, f) => { const u = u01(s, f), Wk = Sh(0, 0, 5.0), c = add(Wk, 0, 0.86 + 0.05 * smooth(u * 2), -0.3);
    return shell({ focus: c, cam: mv(sc([0.25, 1.8, 1.9], [0, 1.02, 5], 47), sc([0.1, 1.75, 2.25], [0, 1.02, 5], 47), u),
      people: [P("worker2", Wk, "shock", 0, { heading: PI, hw: [add(c, 0.4, -0.02, 0), add(c, -0.4, -0.02, 0)], skinHands: true })],
      fg: [{ kind: "charred", p: c, s: 0.9 }, { kind: "rubble", w: 2, p: Sh(-1.1, 0, 7.5) }, { kind: "rubble", w: 1, p: Sh(1.2, 0, 7.8) }],
      subjects: [["the charred wood", c, 0.3], ["the worker", head(Wk), 0.3]] }); },
  // likely from the night British troops set the place on fire: 1814, redcoats with torches, the house burning
  fire: (s, f) => { const u = u01(s, f), A = Hs(1.35, 0, -6.2), C = Hs(-1.35, 0, -6.0), ta = add(A, -0.4, 1.45, -0.2), tc = add(C, 0.4, 1.45, -0.2), fk = Math.floor(f / 3) % 3;
    return house({ focus: Hs(0, 4, 0), house: { fire: true, noPortico: true }, cam: mv(hc([0, 1.9, -18.6], [0, 2.2, 0], 53), hc([0, 1.9, -17.6], [0, 2.2, 0], 53), u),
      people: [P("redcoat", A, "set", -0.5, { heading: PI + 0.3, hw: [ta], skinHands: true }), P("redcoat2", C, "set", 0.5, { heading: PI - 0.3, hw: [tc], skinHands: true })],
      fg: [{ kind: "torch", w: fk, p: add(ta, 0, 0.06, -0.06) }, { kind: "torch", w: (fk + 1) % 3, p: add(tc, 0, 0.06, -0.06) },
        ...[0, 1, 2, 3].map((k) => ({ kind: "smoke", p: Hs(-4.2 + k * 2.7, 7.8 + ((f * 0.015 + k * 0.4) % 1.2), 0.8), s: 0.8 + 0.2 * (k % 2) }) as Fg)],
      subjects: [["the burning house", Hs(0, 4.2, 0), 1.5]] }, "night"); },
  // In 1952, the Trumans finally moved back in: the three of them at the front door
  back: (s, f) => { const u = u01(s, f), T = Hs(0.1, 0, -3.3), Be = Hs(0.88, 0, -3.1), Ma = Hs(-0.68, 0, -3.1), w = Math.sin((f - s.a) * 0.35), hand = add(T, -0.42 + 0.08 * w, 1.75, -0.15);
    return house({ focus: head(T), house: {}, cam: mv(hc([0, 1.8, -10.4], [0, 1.65, 0], 44), hc([0, 1.75, -9.6], [0, 1.62, 0], 44), u),
      people: [P("bess", Be, "smile", -0.2, { heading: PI + 0.15 }), P("truman", T, "beam", 0, { heading: PI, hw: [hand], skinHands: true }), P("margaret", Ma, "beam", 0.2, { heading: PI - 0.15 })],
      subjects: [["Truman", head(T), 0.3], ["the door", Hs(0, 2.0, 0), 1]] }); },
  // So the White House you picture is really an old shell
  shell: (s, f) => { const u = u01(s, f);
    return house({ focus: Hs(0, 3, 0), house: {}, cam: mv(hc([-7.5, 4.6, -18], [0, 2.9, 0], 41), hc([-3.5, 4.4, -18], [0, 2.95, 0], 41), u),
      fg: [{ kind: "fence", p: Hs(-2, 0, -8) }],
      subjects: [["the old walls", Hs(0, 3, 0), 1]] }); },
  // with a much newer house inside: the front opens on new rooms in a steel frame
  inside: (s, f) => { const u = u01(s, f), T = Hs(0.9, F2, 1.1), Ma = Hs(-1.05, F2, 1.1), Be = Hs(1.2, F1, 1.2);
    return house({ focus: Hs(0, 3, 0.5), house: { cut: "fresh" }, cam: mv(hc([0, 3.9, -16], [0, 2.85, 0], 41), hc([0, 3.75, -14.8], [0, 2.8, 0], 41), u),
      people: [P("truman", T, "beam", -0.2, { heading: PI + 0.1 }), P("margaret", Ma, "smile", 0.3, { heading: PI - 0.1 }), P("bess", Be, "smile", -0.3, { heading: PI + 0.2 })],
      fg: [{ kind: "dining", w: 18, p: Hs(-0.8, F1, 0.9) }],
      subjects: [["the new rooms", Hs(0, 3.6, 0.2), 1.5]] }); },
  // Would you have saved those walls, or started over?: Truman before the house asks; the mascot walks in and smacks Subscribe
  end: (s, f) => { const u = u01(s, f), T = Hs(-0.56, 0, -8.6);
    return house({ focus: head(T), house: {}, cam: hc([0, 1.3, -14.6 + 0.3 * smooth(u)], [0, 1.6, 0], 44),
      people: [P("truman", T, "smile", 0.4, { heading: PI + 0.1 })],
      subjects: [["Truman", head(T), 0.3]] }); },
};
/** framing trims from the local framing check: dx slides the camera sideways (metres, + = to its right), dy moves only its
 *  aim up or down, z widens the lens */
const TRIM: Record<string, { dx?: number; dy?: number; z?: number; like?: string[] }> = {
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
const WHIP = new Set(["chand", "beams", "blair", "walls", "fire", "back"]);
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
  { key: "y1948", kind: "pill", text: "1948", f0: 0, f1: B("hook"), y: 20.5, size: 100, noPop: true },
  { key: "chand", kind: "pill", text: "BLUE ROOM CHANDELIER", f0: S("chand"), f1: B("chand"), y: 21, size: 56 },
  { key: "blair", kind: "pill", text: "BLAIR HOUSE", f0: S("blair"), f1: B("blair"), y: 21, size: 80 },
  { key: "gutted", kind: "pill", text: "GUTTED", f0: W(10, "They"), f1: B("gutted"), y: 21, size: 100 },
  { key: "steel", kind: "pill", text: "STEEL FRAME", f0: W(15, "raised"), f1: B("dig"), y: 15, size: 80 },
  { key: "souvenirs", kind: "pill", text: "SOUVENIRS", f0: S("souvenir"), f1: B("souvenir"), y: 21, size: 90 },
  { key: "y1814", kind: "pill", text: "1814", f0: S("fire"), f1: B("fire"), y: 21, size: 100 },
  { key: "y1952", kind: "pill", text: "MARCH 1952", f0: S("back"), f1: B("back"), y: 21, size: 80 },
] as Item[])
  .map((i) => ({ ...i, f0: Math.max(i.f0, shotAt(i.f1 - 1).a) })).map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }))
  .map((i) => { const n = Math.max(i.text.length, (i.sub ?? "").length * 0.85), fit = i.kind === "stamp" ? Math.min(i.size ?? 160, 700 / (n * 0.75)) : i.kind === "pill" ? Math.min(i.size ?? 66, 840 / (i.text.length * 0.68)) : Math.min(i.size ?? 130, 960 / (n * 0.7));
    const halfPx = i.kind === "stamp" ? (fit + 80) / 2 + 24 : i.kind === "pill" ? (fit * 1.05 + (i.sub ? SUB * 1.1 : 0) + 60) / 2 : fit / 2;
    return { ...i, y: Math.max(i.y, 19.6 + (halfPx / 1920) * 100) }; });
/** caption groups whose words a label already says are left out of the captions */
/** caption groups whose words a label already says are left out of the captions */
export const CAPTION_MUTE: [number, number][] = [];
