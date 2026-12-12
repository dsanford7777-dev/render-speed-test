// The Sinks Canyon Short: every shot's camera, cast and props, frame by frame (house moving camera: nothing is still).
// Cuts come from the narration (timeline.ts), so re-timing the voice re-times the shots. Sets are in place.ts; inside
// each, cameras usually sit on the -z side looking toward +z (world +x is screen LEFT); at the Rise the deck is on the
// -z side of the pool, so cameras over the water look back toward -z at the people on it.
import { Expr } from "../bridge/toon";
import { V3, FPS, Cn, Rm, canyonY, riverX, RIVER_HW, CAVE, RIB, RISE, RISE_R, RISE_Y, DECK, OVER, FLOOD_Y, MAP, ROOM } from "./place";
import type { PageKind } from "./spaint";
import { SEG_TIMES, TOTAL, VOICE_END, wordAt, words } from "./timeline";
import { SHAKE, kickWave } from "../shared/shake";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
const A = (seg: number) => (seg === 0 ? 0 : Math.round(SEG_TIMES[seg][0] * FPS) - 2);
const W = (seg: number, w: string) => wordAt(seg, w);
const norm = (s: string) => s.toLowerCase().replace(/[^\w]/g, "");
/** onset of the n-th (1-based) match of w in a segment */
const Wn = (seg: number, w: string, n: number) => { const ws = words().filter((x) => x.seg === seg && norm(x.w) === norm(w)); const hit = ws[n - 1] ?? ws[ws.length - 1]; return hit ? Math.round(hit.s * FPS) : W(seg, w); };
const CUTS: [string, number][] = [
  // the first 3 s are three pictures: the river at the cave, the mouth close (on "cave"), then the canyon from high up
  ["hook", 0], ["gone", 45],
  ["canyon", 90], ["fork", W(1, "the") - 2], ["down", W(1, "runs") - 2], ["wall", W(1, "hits") - 2],
  ["pours", A(2)],
  ["quarter", A(3)], ["pool", Wn(3, "a", 2) - 2], ["rise", W(3, "it's") - 8], ["trout", W(3, "full") - 2],
  ["sci", A(4)], ["dye", W(4, "poured") - 2], ["waited", W(4, "sinks") - 2],
  ["bloom", A(5)], ["hours", W(5, "but") - 2], ["minutes", W(5, "trip") - 6],
  ["strange", A(6)],
  ["more", A(7) - 3], ["arrows", W(7, "than")], ["warmer", W(7, "and") - 6],
  ["extra", A(8)], ["go", Wn(8, "where", 2) - 2],
  ["route", A(9)], ["cracks", W(9, "geologists") - 2], ["deep", W(9, "over") - 2], ["follow", Wn(9, "where", 1) - 10],
  ["flood", A(10)], ["spill", W(10, "and") - 8], ["dry", W(10, "that's") - 2],
  ["name", A(11)], ["local", W(11, "locals") - 2],
  // the end card's shot starts a few frames before the subscribe card does (the card starts 4 frames before VOICE_END)
  ["end", VOICE_END - 8],
];
export const SHOTS: ShotDef[] = CUTS.map(([g, a], i) => ({ id: i + 1, g, a, b: i === CUTS.length - 1 ? TOTAL : CUTS[i + 1][1], k: "3d" as const }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type Ride = { pose: number; mirror: boolean; tilt?: number };
export type Person3 = { who: string; p: V3; expr: Expr; look?: number; headTilt?: number; facing?: -1 | 0 | 1; wave?: number; low?: boolean; extra?: boolean;
  march?: number; hw?: V3[]; s?: number; tilt?: number; mode?: "stand" | "sit" | "kneel" | "kneel2";
  /** lean: the upper body tipped about the hips (degrees, + = toward canvas right); eyes: 1 = shut */
  lean?: number; eyes?: number;
  /** really sitting (on a rock, the ground): only then is mode "sit" right; the framing check fails a "sit" without it */
  seated?: boolean; air?: boolean;
  /** casts no shadow (Sinks review 7: the side-on extra's shadow twin fell on the deck's rail as a grey see-through panel) */
  noCast?: boolean;
  /** the way they face (a yaw: 0 = +z); set it for anyone a camera could get behind */
  heading?: number;
  /** walking in profile: step phase 0..1; mirror = moving toward -x; carry = a point both hands hold out to */
  side?: { phase: number; mirror: boolean; stride?: number; carry?: V3; stand?: boolean; point?: V3 }; ride?: Ride };
export type Puff = { p: V3; s: number; c: [number, number, number]; a: number; add?: boolean };
export type St3 = {
  light: "canyon" | "canyonlate" | "flood" | "board";
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number;
  people?: Person3[]; subjects?: [string, V3, number][]; puffs?: Puff[];
  /** the map board's page */
  page?: PageKind;
  /** red dye in the river (from z0 to its front, strength a); a red bloom in the Rise (radius r, strength a, off its middle) */
  dye?: { z0: number; front: number; a: number; from?: [number, number] }; dyeR?: { r: number; a: number; dx?: number; dz?: number };
  /** a spring flood: the river high and brown, the overflow channel running */
  flood?: boolean;
  /** the dye jug: where it is, its tip (radians about its own z) and turn, and whether it is pouring (to: where the stream lands) */
  jug?: { p: V3; tilt: number; yaw: number; pour: boolean; to?: V3 };
  /** a close look at the trout: three swim through this point (world); the Rise's outlet hidden (shots looking down the canyon) */
  troutAt?: V3; noOutlet?: boolean;
  /** the lamp lamp-lit shadows fall from */
  key?: V3;
};

// ---------------- helpers (the house kit) ----------------
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const expo = (u: number) => { const x = clamp01(u); return x >= 1 ? 1 : 1 - Math.pow(2, -9 * x); };
const rad = (d: number) => (d * Math.PI) / 180;
const L3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
type Shot = Partial<Cam> & { pos: V3; look: V3 };
const full = (c: Shot): Cam => ({ fov: 42, roll: 0, ...c });
const mix = (a: Cam, b: Cam, k: number): Cam => ({ pos: L3(a.pos, b.pos, k), look: L3(a.look, b.look, k), fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k });
const move = (a: Shot, b: Shot, f: number, f0: number, f1: number, ease: (u: number) => number = expo, creep = 0.0012): Cam => {
  const c = mix(full(a), full(b), ease((f - f0) / Math.max(1, f1 - f0)));
  const k = 1 - Math.exp(-creep * Math.max(0, f - f1));
  return { ...c, pos: L3(c.pos, c.look, k) };
};
const orb = (c: V3, a: number, r: number, h: number, rest: Partial<Cam> = {}): Shot => ({ pos: [c[0] + r * Math.sin(rad(a)), c[1] + h, c[2] - r * Math.cos(rad(a))], look: c, ...rest });
const orbit = (s: ShotDef, f: number, c: V3, a: [number, number], r: [number, number], h: [number, number], fov = 46, roll: [number, number] = [0.05, -0.04], ease = smooth): Cam => {
  const u = ease((f - s.a) / Math.max(1, s.b - s.a));
  return full(orb(c, a[0] + (a[1] - a[0]) * u, r[0] + (r[1] - r[0]) * u, h[0] + (h[1] - h[0]) * u, { fov, roll: roll[0] + (roll[1] - roll[0]) * u }));
};
const snap = (pos: V3, look: V3, f: number, f0: number, rest: Partial<Cam> = {}, back = 1.5, n = 5): Cam => {
  const far: V3 = [look[0] + (pos[0] - look[0]) * back, look[1] + (pos[1] - look[1]) * back, look[2] + (pos[2] - look[2]) * back];
  const fov = rest.fov ?? 42;
  return move({ pos: far, look, ...rest, fov: fov * 1.25 }, { pos, look, ...rest, fov }, f, f0, f0 + n, expo, 0.0015);
};
const kick = (c: Cam, f: number, f0: number, k = 1): Cam => {
  if (f < f0 || f >= f0 + 7) return c;
  const e = f - f0, s = kickWave(e, k), d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]);
  const a = 0.012 * Math.max(1.2, Math.min(40, d));
  return { ...c, pos: [c.pos[0], c.pos[1] + a * s, c.pos[2] + 0.6 * a * s], roll: c.roll + 0.014 * s };
};
const t = (f: number) => f / FPS;
const P = (who: string, p: V3, expr: Expr, look = 0, extra: Partial<Person3> = {}): Person3 => ({ who, p, expr, look, ...extra });
/** someone walking in profile along x from x0 (absolute) at v m/s */
const walker = (who: string, x0: number, y: number, z: number, v: number, tt: number, expr: Expr = "neutral", extra: Partial<Person3> = {}): Person3 => {
  const d = Math.abs(v) * tt, p: V3 = [x0 + v * tt, y, z];
  return { who, p, expr, side: { phase: ((d / 1.6) % 1 + 1) % 1, mirror: v < 0, stride: Math.min(1.25, Math.abs(v) / 1.6) }, ...extra };
};
const add = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z];
const mv = (s: ShotDef, f: number, a: Shot, b: Shot) => move(a, b, f, s.a, s.b, smooth, 0);
/** a standing person's head */
const head = (p: V3, y = 1.5): V3 => add(p, 0, y, 0);
/** ground points in the canyon (set-local x, z); points on the deck */
const gC = (x: number, z: number): V3 => Cn(x, canyonY(x, z), z);
const dk = (x: number, z: number): V3 => Cn(x, DECK.y, z);
const W3 = (x: number, y: number, z: number): V3 => Cn(x, y, z);
const SET_CX = Cn(0, 0, 0)[0];

// ---------------- spray and mist ----------------
// none (Sinks review 5): round white sprite puffs over the water at the cave mouth read as blobs and smudges, some hanging in
// the air in front of the rock. Foam is drawn in the water's own shader, in thin lines along the flow, and nowhere else.

// ---------------- where things stand ----------------
// the Sinks: the cave's middle on the water, the mouth's opening (its middle), the -x bank (screen right) above it
const MOUTH: V3 = W3(CAVE.x, 1.8, CAVE.z + 0.5), CAVEIN: V3 = W3(CAVE.x, 1.3, CAVE.z + 4.5);
const BANKX = riverX(16) - RIVER_HW - 0.9;
const S1: V3 = gC(BANKX, 15.6), S2: V3 = gC(BANKX - 1.2, 14.9);
const POUR_TO: V3 = W3(riverX(16) - RIVER_HW + 0.15, 0.03, 15.5), POUR_AT: [number, number] = [riverX(16) - RIVER_HW + 0.15, 15.5];
// the Rise: the pool's middle on the water, the deck's two places at the rail (facing the pool, +z)
const POOL: V3 = W3(RISE[0], RISE_Y, RISE[2]);
const RZ = DECK.z1 - 0.55, R1: V3 = dk(RISE[0] - 0.5, RZ), R2: V3 = dk(RISE[0] + 0.5, RZ - 0.15);
// the tourist and the local, on the -x bank below the Sinks' pool of quiet water
const T1: V3 = gC(riverX(6) - RIVER_HW - 2.0, 6), L1: V3 = gC(riverX(6) - RIVER_HW - 3.2, 7.2);
/** the close shot on the tourist is framed this much lower (m): his hat's crown clear of the "POPO AGGIE" stamp above it */
const TUP = 0.24;
/** ...and from a little further back (3.6 m, not 3.2): with the slow creep in after the snap his chin had sunk onto the
 *  caption's top by the end of the shot (Sinks review 6) */
const TDIST = 3.6;
/** the map board, filling the width of the frame above the captions */
const BOARD: V3 = Rm(MAP.x, MAP.y, ROOM.z1 - 0.13), KEY: V3 = Rm(-1.0, 2.4, 2.0);
const boardCam = (s: ShotDef, f: number, dx = 0, z = 1): Cam => mv(s, f, { pos: add(BOARD, 0.25 + dx, -0.35, -6.6 / z), look: add(BOARD, dx, -0.75 / z, 0), fov: 50, roll: 0.03 }, { pos: add(BOARD, -0.1 + dx, -0.4, -6.0 / z), look: add(BOARD, dx, -0.75 / z, 0), fov: 50, roll: -0.02 });
/** a snap in on one standing person (dz: which side of them the camera stands; -1 = the -z side) */
// (Sinks review 7: the snap in from 1.5x as far, over the shot's first frames, read as a glitch, the person doubling in size
// in three frames. A close shot starts on its framing and only drifts in a few per cent, ending on its framing: no creep after)
const close = (s: ShotDef, f: number, p: V3, side = 1, kickAt = -1, dz = -1, up = 0, dist = 3.2): Cam => { const pos = add(p, 0.4 * side, 1.4 + up, dist * dz), look = add(p, 0, 1.22 + up, 0);
  const c = move({ pos: L3(look, pos, 1.05), look, fov: 44, roll: 0.05 * side }, { pos, look, fov: 44, roll: 0.03 * side }, f, s.a, s.b, smooth, 0); return kickAt >= 0 ? kick(c, f, kickAt, 0.8) : c; };
/** the geologist presenting at the visitor centre's board: standing to the board's right (screen right), pointing up at it */
// (Sinks review 6: from beside the board he could only reach the thermometer, and pointed at it over "more water comes out of
// the Rise"; now he stands in front of its right-hand column, his hand on the big OUT OF THE RISE arrow, page (800, 560))
const GEO: V3 = Rm(MAP.x - 0.95, 0, ROOM.z1 - 0.7);
// (the same calm smile in both board shots: "set" read as angry V brows and an O mouth over the beard)
const presenter = (): Person3 => P("sci2", GEO, "smile", 1, { heading: Math.PI + 0.35, hw: [PAGE(800, 560)] });
/** a point on the board's page (texture pixels, 1300 x 880) in the room */
const PAGE = (px: number, py: number): V3 => Rm(MAP.x + MAP.w / 2 - (px / 1300) * MAP.w, MAP.y + MAP.h / 2 - (py / 880) * MAP.h, ROOM.z1 - 0.16);
/** at the map (shot 24): on the board's left (screen left), a step in from its edge, his hand on the dashed route where it
 *  dips just left of the red "?" (page (560, 525)). From the board's right side his arm ended on the hatched band in its
 *  corner, pointing at nothing, and the route was too far for an arm to reach (Sinks review 5); on this side the route runs
 *  low, near his shoulder, and his head stays clear under the river line */
const GEO_MAP: V3 = Rm(MAP.x + 0.88, 0, ROOM.z1 - 0.75), ROUTE: V3 = PAGE(560, 525);
/** the second geologist at the rock page (shot 25: "Geologists think..."): the fair-haired scientist, at the board's right
 *  (where his colleague stood in shot 19), his hand on the cracks in its lower right (page (1110, 670)) */
const GEO_ROCK: V3 = Rm(MAP.x - 1.55, 0, ROOM.z1 - 0.75), CRACKS: V3 = PAGE(1110, 670);
/** wide on the board with the presenter in front of its left half: the whole board centred, a margin either side */
const wideBoardL = (s: ShotDef, f: number): Cam => mv(s, f, { pos: Rm(MAP.x + 0.1 + 0.3, 1.5, ROOM.z1 - 9.5), look: Rm(MAP.x + 0.1, 1.42, ROOM.z1), fov: 50, roll: -0.02 }, { pos: Rm(MAP.x + 0.1 - 0.1, 1.46, ROOM.z1 - 9.0), look: Rm(MAP.x + 0.1, 1.42, ROOM.z1), fov: 50, roll: 0.015 });
/** wide on the board and the geologist beside it (side: which way the camera drifts) */
// (further back and centred nearer the board: the whole VISITOR CENTER plank and the board's frame stay inside the frame with a
// margin on the left, the geologist's head still left of the Like / Share column)
const wideBoard = (s: ShotDef, f: number, side: number): Cam => mv(s, f, { pos: Rm(MAP.x - 0.45 + 0.3 * side, 1.5, ROOM.z1 - 9.5), look: Rm(MAP.x - 0.45, 1.42, ROOM.z1), fov: 50, roll: 0.02 * side }, { pos: Rm(MAP.x - 0.45 - 0.1 * side, 1.46, ROOM.z1 - 9.0), look: Rm(MAP.x - 0.45, 1.42, ROOM.z1), fov: 50, roll: -0.015 * side });
/** facing the camera from the -z side (heading 0 faces +z) */
const FACE_N = Math.PI, FACE_S = 0;

/** the opening: low over the river, flying down it toward the cave mouth */
const HOOK_A: Shot = { pos: W3(riverX(-20) + 0.6, 1.4, -20), look: W3(CAVE.x, 2.6, CAVE.z), fov: 50, roll: 0.04 };
const HOOK_B: Shot = { pos: W3(riverX(9) + 0.3, 2.3, 9), look: W3(CAVE.x, 2.0, CAVE.z), fov: 50, roll: -0.03 };
function hookSt(s: ShotDef | null, f: number): St3 {
  const cam = s ? move(HOOK_A, HOOK_B, f, 0, s.b, smooth, 0) : full(HOOK_A);
  return { light: "canyon", dof: 0, focus: MOUTH, shadowR: 90, cam, subjects: [["the cave mouth", MOUTH, 1.2], ["the river", W3(riverX(20), 0.1, 20), 1]] };
}

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // This river runs straight into a cave...: low over the water, flying down it at the cave mouth
  hook: (s, f) => hookSt(s, f),
  // ...and disappears.: close at the mouth, the water dropping into the dark; the camera leans in after it
  // (Sinks review 7: pushed in to 5.5 m the black ran off both edges of the frame, 39 % near-black. Now from the +x bank,
  // three-quarter on and far enough back that the rock frames the opening on both sides to the end)
  gone: (s, f) => ({ light: "canyon", dof: 0.3, focus: MOUTH, cam: kick(mv(s, f, { pos: W3(CAVE.x + 10.5, 2.4, CAVE.z - 15), look: W3(CAVE.x - 0.5, 1.3, CAVE.z + 0.5), fov: 48, roll: -0.04 }, { pos: W3(CAVE.x + 9.3, 2.2, CAVE.z - 13.2), look: W3(CAVE.x - 0.5, 1.2, CAVE.z + 0.5), fov: 48, roll: 0.03 }), f, W(0, "disappears"), 0.8),
    subjects: [["the cave mouth", MOUTH, 1.2]] }),
  // You see, outside Lander, Wyoming...: the canyon from high up, the river running down it to the rib
  canyon: (s, f) => ({ light: "canyon", dof: 0, focus: W3(0, 6, 20), shadowR: 260, cam: mv(s, f, { pos: W3(14, 46, -110), look: W3(0, 4, 30), fov: 50, roll: 0.04 }, { pos: W3(8, 40, -92), look: W3(0, 4, 30), fov: 50, roll: -0.02 }),
    subjects: [["the river", W3(riverX(-20), 0.1, -20), 2], ["the rib", W3(-6, 12, RIB.z - 1), 3]] }),
  // ...the Middle Fork of the Popo Agie River runs down Sinks Canyon...: low beside the river, the camera running with it
  // (looking nearly straight down the river: turned toward -x, the near canyon wall's foot cut across the ridge like a square block end)
  fork: (s, f) => { const tt = t(f - s.a), z = -46 + 1.6 * tt;
    return { light: "canyon", dof: 0.1, focus: W3(riverX(z + 10), 0.2, z + 10), shadowR: 60, cam: { pos: W3(riverX(z) + 1.8, 1.3, z), look: W3(riverX(z + 12) + 1.5, 0.3, z + 12), fov: 50, roll: 0.04 - 0.05 * smooth(tt / 3) },
      subjects: [["the river", W3(riverX(z + 10), 0.1, z + 10), 1]] }; },
  // ...runs down Sinks Canyon...: high on the canyon's side, the river running away below to the cliff across its end
  down: (s, f) => ({ light: "canyon", dof: 0, focus: W3(0, 6, RIB.z), shadowR: 160, cam: mv(s, f, { pos: W3(-16, 15, -52), look: W3(1, 2, RIB.z - 6), fov: 50, roll: -0.05 }, { pos: W3(-13, 13.5, -40), look: W3(1, 2, RIB.z - 6), fov: 50, roll: 0.02 }),
    subjects: [["the river", W3(riverX(-10), 0.1, -10), 2], ["the cliff", W3(0, 10, RIB.z), 3]] }),
  // ...and hits a wall of limestone.: the rib across the canyon, the river running into its foot
  wall: (s, f) => ({ light: "canyon", dof: 0, focus: W3(0, 8, RIB.z), shadowR: 120,
    // (Sinks review 5: from low down and aimed up at the wall the mouth sat 60-72 % down, under the "A WALL OF LIMESTONE"
    // caption: from higher and further back, aimed lower, the river going into the mouth sits above the captions' 61 %)
    // (Sinks review 6: from that side and height it was nearly the picture shot 5 had just held: the cut changed nothing.
    // Now the other bank, nearer and lower, the wall big across the frame)
    cam: kick(mv(s, f, { pos: W3(15, 9, RIB.z - 28), look: W3(CAVE.x - 1, 0.2, RIB.z + 2), fov: 50, roll: -0.04 }, { pos: W3(13.5, 8.5, RIB.z - 25), look: W3(CAVE.x - 1, 0.2, RIB.z + 2), fov: 50, roll: 0.02 }), f, W(1, "limestone"), 0.9),
    subjects: [["the cliff", W3(-6, 10, RIB.z - 1), 3], ["the cave mouth", MOUTH, 1.2]] }),
  // The whole river pours into a cavern called the Sinks.: from the bank beside the mouth, the river going in
  pours: (s, f) => ({ light: "canyon", dof: 0.2, focus: MOUTH, // (Sinks review 6: pushing in, the arch's rim ended up under the THE SINKS stamp when it landed. Now the camera pulls back
    // from the bank, so by the stamp the whole arch sits below it, the river still going in above the captions)
    cam: kick(mv(s, f, { pos: W3(-8.6, 2.8, CAVE.z - 9), look: W3(CAVE.x - 0.5, 1.4, CAVE.z + 1), fov: 46, roll: -0.04 }, { pos: W3(-13.5, 4.6, CAVE.z - 17.5), look: W3(CAVE.x - 0.5, 2.0, CAVE.z + 1), fov: 46, roll: 0.03 }), f, W(2, "sinks"), 0.8),
    subjects: [["the cave mouth", MOUTH, 1.2]] }),
  // And a quarter mile down the canyon...: from over the rib, flying down the canyon to the Rise
  quarter: (s, f) => ({ light: "canyon", dof: 0, focus: POOL, shadowR: 300, noOutlet: true, cam: move({ pos: W3(4, 58, 14), look: W3(2, 0, 150), fov: 52, roll: 0.04 }, { pos: W3(0, 40, 330), look: W3(RISE[0], RISE_Y, RISE[2]), fov: 52, roll: -0.03 }, f, s.a, s.b, smooth, 0),
    subjects: [["the canyon", L3(W3(2, canyonY(2, 160) + 1, 160), POOL, smooth((f - s.a) / Math.max(1, s.b - s.a))), 3]] }),
  // ...a calm pool wells up out of the ground.: the Rise from above its far edge, the water stirring, the deck beyond
  pool: (s, f) => ({ light: "canyon", dof: 0, focus: POOL, shadowR: 70, noOutlet: true, cam: mv(s, f, { pos: W3(RISE[0] + 4, RISE_Y + 9, RISE[2] + 22), look: add(POOL, 0, 0, -3), fov: 48, roll: 0.04 }, { pos: W3(RISE[0] + 2.5, RISE_Y + 7.5, RISE[2] + 19), look: add(POOL, 0, 0, -3), fov: 48, roll: -0.02 }),
    subjects: [["the pool", POOL, 3]] }),
  // It's called the Rise...: low over the water, the deck across the pool
  rise: (s, f) => ({ light: "canyon", dof: 0.1, focus: W3(RISE[0], DECK.y + 0.6, DECK.z1), shadowR: 60, cam: kick(mv(s, f, { pos: W3(RISE[0] + 2.5, RISE_Y + 1.6, RISE[2] + 6), look: W3(RISE[0], DECK.y + 0.3, DECK.z1), fov: 48, roll: -0.04 }, { pos: W3(RISE[0] + 1.6, RISE_Y + 1.5, RISE[2] + 3.5), look: W3(RISE[0], DECK.y + 0.3, DECK.z1), fov: 48, roll: 0.03 }), f, W(3, "rise"), 0.8),
    subjects: [["the deck", W3(RISE[0], DECK.y + 0.5, DECK.z1), 1]] }),
  // ...and it's full of giant trout.: looking down into the clear water, the trout turning below
  // three big trout slide through the middle of the frame, close under the surface
  trout: (s, f) => {
    // (Sinks review 5, the third try: seen from over the water he faced the rail, and with the fish 2.5 m below his shoulder
    // his short arm pointing at them hung down his front. Now the camera stands up behind the deck looking out over the
    // pool, the sun behind it: the visitor at the rail big on the left, side-on, facing the water (screen right), one arm out
    // and down over the rail; the trout beyond him in the clear water lower right, on the line of his arm)
    const C0 = RISE[0] - 1.0, VIS = dk(C0 + 0.6, RZ + 0.25), AT = W3(C0 - 0.55, RISE_Y, DECK.z1 + 2.25);
    return { light: "canyon", dof: 0, focus: AT, shadowR: 30, troutAt: AT, people: [P("visitor", VIS, "smile", 0, { noCast: true, side: { phase: 0, mirror: true, stand: true, point: add(AT, 0.15, 0, -0.62) } })], // (his hand on the line down to the nearest fish)
      // (the fish seen between the rail's bars, a little below his shoulder on screen, so his arm runs out and down to them)
      cam: mv(s, f, { pos: W3(C0 + 0.1, DECK.y + 4.7, DECK.z1 - 4.9), look: W3(C0, DECK.y - 1.2, DECK.z1 + 1.5), fov: 42, roll: 0.03 }, { pos: W3(C0, DECK.y + 4.55, DECK.z1 - 4.5), look: W3(C0, DECK.y - 1.2, DECK.z1 + 1.5), fov: 42, roll: -0.02 }),
      subjects: [["the trout", AT, 0.4], ["the visitor", head(VIS), 0.3]] }; },
  // Same river?: the map: the river going into the Sinks, the Rise a quarter mile on, between them only a dashed "?"
  same: (s, f) => ({ light: "board", dof: 0, focus: BOARD, page: "map", key: KEY, cam: kick(boardCam(s, f), f, W(4, "river"), 0.8), subjects: [["the map", BOARD, 0.3]] }),
  // In 1983, scientists...: two scientists on the bank above the Sinks, the jug of dye at their feet... in his hands
  // (Sinks review 6: his colleague's arm ran out level and ended in the air beside his head, pointing at nothing. Now the jug
  // is held out in front, on the side toward his colleague, who stands a step nearer and has his hand on it: the dye)
  // (Sinks review 8: held up at his shoulder the jug hid his short reaching arm, so his arms seemed to hang empty and the jug
  // to float. Now he holds it low in front of his chest in both hands, one either side of it, his colleague's hand on its neck)
  // (Sinks review 9: his hands sat 0.15 m either side of the jug's middle, inside its silhouette as the camera sees it; drawn on
  // his card behind the jug, both hands and the ends of his arms were hidden and the jug floated. Now each hand grips a side
  // just outside the jug's outline across the camera's view, so both show, fingers on its edge)
  // (and the jug is centred in front of him, so his arms run down beside his coat to its sides, not behind it)
  sci: (s, f) => { const S2n = gC(BANKX - 0.68, 15.38), mid = L3(S1, S2n, 0.5);
    const cx = mid[0] + 1.3 - S1[0], cz = mid[2] - 7.15 - S1[2], cl = Math.hypot(cx, cz), Rx = cz / cl, Rz = -cx / cl, G = 0.185;
    const JUG = add(S1, 0.3 * cx / cl - 0.04 * Rx, 0.86, 0.3 * cz / cl - 0.04 * Rz);
    return { light: "canyon", dof: 0.4, focus: head(mid), jug: { p: JUG, tilt: 0, yaw: 0, pour: false },
      people: [P("sci1", S1, "smile", -1, { hw: [add(JUG, G * Rx, -0.02, G * Rz), add(JUG, -G * Rx, -0.02, -G * Rz)], heading: FACE_N + 0.6 }), P("sci2", S2n, "smile", 1, { hw: [add(JUG, -0.07, 0.2, 0)], heading: FACE_N + 0.6 })],
      // (Sinks review 7: aimed at their heads the jug and the hands on it sat in the caption band; aimed lower, the two men ride
      // up the frame and the jug and both hands sit above 58 %)
      cam: kick(mv(s, f, { pos: add(mid, 1.4, 1.8, -7.4), look: add(mid, -0.2, 1.02, 0), fov: 46, roll: 0.03 }, { pos: add(mid, 1.2, 1.75, -6.9), look: add(mid, -0.2, 1.02, 0), fov: 46, roll: -0.02 }), f, W(4, "1983"), 0.8),
      subjects: [["the scientist", head(S1), 0.25], ["his colleague", head(S2n), 0.25]] }; },
  // ...poured bright red dye into the Sinks...: the jug tipped, the red stream, the red running off toward the cave
  dye: (s, f) => { const k = smooth((f - s.a) / 6), hand = add(S1, 0.42, 1.05, -0.1), front = 16.5 + Math.max(0, f - s.a - 3) * 0.28;
    // (no depth blur: at 0.2 the plume and the river's ripples beyond the pour point were smeared flat, Sinks review 9)
    return { light: "canyon", dof: 0, focus: POUR_TO, jug: { p: add(hand, 0.12, 0.08, 0), tilt: -1.75 * k, yaw: 0, pour: k > 0.8, to: POUR_TO }, dye: { z0: 12, front, a: smooth((f - s.a - 4) / 6), from: POUR_AT },
      // (smiling, as in shot 12: "set" brows read cross)
      people: [P("sci1", S1, "smile", 1, { hw: [hand], heading: FACE_N + 0.6 }), P("sci2", gC(BANKX - 1.7, 14.9), "smile", 1, { heading: FACE_N + 0.6, extra: true })],
      cam: mv(s, f, { pos: add(S1, 1.7, 3.4, -4.9), look: add(L3(add(S1, 0, 1.0, 0), POUR_TO, 0.4), 0, -0.55, 0), fov: 56, roll: -0.04 }, { pos: add(S1, 1.5, 3.2, -4.4), look: add(L3(add(S1, 0, 1.0, 0), POUR_TO, 0.4), 0, -0.55, 0), fov: 56, roll: 0.03 }),
      subjects: [["the scientist", head(S1), 0.25], ["the dye", POUR_TO, 0.4]] }; },
  // ...and waited.: the red water running into the cave mouth and gone
  waited: (s, f) => { const front = 16.5 + (W(4, "and") - 2 - SHOTS.find((x) => x.g === "dye")!.a - 3) * 0.28 + (f - s.a) * 0.28;
    return { light: "canyon", dof: 0.2, focus: MOUTH, // (Sinks review 8: the clear water chasing the dye into the mouth left a thin red ribbon lying on blue water under the
      // arch. The pour has stopped: the plume's tail drifts down from the pour point slowly, well short of the mouth)
      dye: { z0: 12 + Math.max(0, f - s.a - 8) * 0.14, front: Math.max(front, CAVE.z + 14), a: 1, from: POUR_AT },
      // (further back: the carved opening's dark ran off the frame's edge from 12 m, Sinks review 7)
      cam: mv(s, f, { pos: W3(-7, 2.9, CAVE.z - 18.5), look: W3(CAVE.x, 0.9, CAVE.z + 1), fov: 46, roll: 0.04 }, { pos: W3(-6.2, 2.7, CAVE.z - 16.5), look: W3(CAVE.x, 0.9, CAVE.z + 1), fov: 46, roll: -0.03 }),
      subjects: [["the cave mouth", MOUTH, 1.2]] }; },
  // The dye did come up in the Rise.: hours later, the light low: red blooming up through the pool
  bloom: (s, f) => ({ light: "canyonlate", dof: 0, focus: POOL, shadowR: 70, dyeR: { r: 1 + 17 * smooth((f - s.a) / Math.max(1, s.b - s.a)), a: 0.95 }, // (by the end over the whole pool: its near edge half-dyed over the bed went brown, Sinks review 7)
    cam: kick(mv(s, f, { pos: W3(RISE[0] + 5, RISE_Y + 7, RISE[2] + 16), look: add(POOL, 0, 0, -1), fov: 48, roll: -0.04 }, { pos: W3(RISE[0] + 3.5, RISE_Y + 6, RISE[2] + 13.5), look: add(POOL, 0, 0, -1), fov: 48, roll: 0.03 }), f, W(5, "rise"), 0.8),
    subjects: [["the pool", POOL, 3]] }),
  // But it took hours to travel a quarter mile...: the two scientists at the deck's rail, the red pool in front of them
  hours: (s, f) => ({ light: "canyonlate", dof: 0.4, focus: head(L3(R1, R2, 0.5)), dyeR: { r: 18, a: 0.95 },
    people: [P("sci1", R1, "nervous", 1, { heading: FACE_S }), P("sci2", R2, "nervous", -1, { heading: FACE_S, headTilt: -6 })], // (no "shock" O on a beard)
    cam: kick(mv(s, f, { pos: add(L3(R1, R2, 0.5), 0.5, 1.3, 5.3), look: add(L3(R1, R2, 0.5), 0.2, 1.1, 0), fov: 46, roll: 0.03 }, { pos: add(L3(R1, R2, 0.5), 0.3, 1.25, 4.8), look: add(L3(R1, R2, 0.5), 0.2, 1.1, 0), fov: 46, roll: -0.02 }), f, W(5, "hours"), 0.9),
    subjects: [["the scientist", head(R1), 0.25], ["his colleague", head(R2), 0.25]] }),
  // ...a trip that takes minutes above ground.: racing low down the canyon floor, along the dry channel, to the Rise
  minutes: (s, f) => { const u = smooth((f - s.a) / Math.max(1, s.b - s.a)), z = 50 + u * 330, x = 6 + 2 * Math.sin(z * 0.02);
    return { light: "canyonlate", dof: 0, focus: W3(x, 0, z + 40), shadowR: 120, noOutlet: true, cam: { pos: W3(x, canyonY(x, z) + 7, z), look: W3(x - 2, canyonY(x, z + 40) + 2, z + 40), fov: 54, roll: 0.06 * Math.sin(u * 3) },
      subjects: [["the canyon floor", W3(x - 2, canyonY(x, z + 30), z + 30), 3]] }; },
  // And that wasn't the strangest part.: the second scientist, close, puzzled
  strange: (s, f) => ({ light: "canyonlate", dof: 0.9, focus: head(R2), closeup: true, dyeR: { r: 18, a: 0.95 }, people: [P("sci2", R2, "nervous", 0, { heading: FACE_S, headTilt: -6 })], cam: close(s, f, R2, -1, W(6, "strangest"), 1),
    subjects: [["the scientist", head(R2), 0.25]] }),
  // More water comes out of the Rise...: the geologist at the visitor centre's board, pointing up at it
  more: (s, f) => ({ light: "board", dof: 0, focus: BOARD, page: "inout", key: KEY, people: [presenter()], cam: kick(wideBoard(s, f, 1), f, W(7, "more"), 0.8),
    subjects: [["the board", BOARD, 0.3], ["the geologist", head(GEO), 0.25]] }),
  // ...than ever goes into the Sinks.: in on the two arrows, the thin one in and the fat one out
  arrows: (s, f) => ({ light: "board", dof: 0, focus: add(BOARD, 0.25, -0.2, 0), page: "inout", key: KEY, cam: boardCam(s, f, 0, 0.9), // (the whole board and its plaque, a margin on every side)
    subjects: [["the arrows", add(BOARD, 0.25, -0.1, 0), 0.4]] }),
  // And it comes out warmer.: in on the board's thermometer
  // (in on the thermometer alone, in its own clear column of the board: a frame that also took in the words cut them at its edges)
  // (Sinks review 8: two thermometers, IN and OUT, the OUT column far higher: the frame holds both and their labels)
  warmer: (s, f) => ({ light: "board", dof: 0, focus: add(BOARD, -0.98, -0.6, 0), page: "inout", key: KEY,
    cam: kick(mv(s, f, { pos: add(BOARD, -1.1, -0.78, -1.55), look: add(BOARD, -1.1, -0.78, 0), fov: 46, roll: -0.015 }, { pos: add(BOARD, -1.1, -0.78, -1.42), look: add(BOARD, -1.1, -0.78, 0), fov: 46, roll: 0.01 }), f, W(7, "warmer"), 0.9),
    subjects: [["the thermometers", add(BOARD, -0.98, -0.6, 0), 0.2]] }),
  // So where does the extra water come from?: low round the Rise, the water welling up
  extra: (s, f) => ({ light: "canyon", dof: 0, focus: POOL, shadowR: 60, noOutlet: true, cam: orbit(s, f, add(POOL, 0, 0.3, 0), [150, 200], [14, 13], [2.2, 2.6], 48, [0.04, -0.03]), subjects: [["the pool", POOL, 3]] }),
  // Where does the river go for all those hours?: back at the Sinks, leaning in on the dark
  // (Sinks review 7: from 6.5 m the opening and its dark water filled most of the frame; from the -x bank, three-quarter on,
  // far enough back that rock frames the dark on both sides)
  go: (s, f) => ({ light: "canyon", dof: 0.2, focus: MOUTH, cam: mv(s, f, { pos: W3(CAVE.x - 10, 2.2, CAVE.z - 16), look: W3(CAVE.x + 0.5, 1.2, CAVE.z + 0.5), fov: 48, roll: 0.04 }, { pos: W3(CAVE.x - 8.8, 2.0, CAVE.z - 14.2), look: W3(CAVE.x + 0.5, 1.1, CAVE.z + 0.5), fov: 48, roll: -0.03 }),
    subjects: [["the cave mouth", MOUTH, 1.2]] }),
  // Nobody knows the exact route.: the map: the dashed line and the "?"
  route: (s, f) => ({ light: "board", dof: 0, focus: BOARD, page: "map", key: KEY, people: [P("sci2", GEO_MAP, "smile", -1, { heading: Math.PI - 0.35, hw: [ROUTE] })], cam: kick(wideBoardL(s, f), f, W(9, "nobody"), 0.8),
    subjects: [["the map", BOARD, 0.3], ["the geologist", head(GEO_MAP), 0.25]] }),
  // Geologists think it winds through cracks in rock over 300 million years old...: the canyon cut open: beds, cracks, "?"
  // (Sinks review 5: "Geologists think..." over the board alone, nobody in the shot: a second geologist stands at it, pointing at
  // the cracks, on the other side of the board from his colleague at the map one cut earlier, so the cut is not the same picture)
  cracks: (s, f) => ({ light: "board", dof: 0, focus: BOARD, page: "rock", key: KEY, people: [P("sci1", GEO_ROCK, "smile", 1, { heading: Math.PI + 0.35, hw: [CRACKS] })],
    cam: kick(wideBoard(s, f, -1), f, W(9, "cracks"), 0.8),
    subjects: [["the board", BOARD, 0.3], ["the geologist", head(GEO_ROCK), 0.25]] }),
  // ...over 300 million years old,: in close on the cracks and the "?"
  deep: (s, f) => ({ light: "board", dof: 0, focus: add(BOARD, 0, -0.05, 0), page: "rock", key: KEY, // (the "?" sits between the 300 MILLION pill and the captions: the pill covered its top; the title stays out of the frame)
    // (Sinks review 9: from 2.4 m the water-filled crack ran through the caption band, y 1100-1320, under "OVER 300 MILLION".
    // From 2.8-2.95 m, aimed lower, with the "?" drawn a little lower and smaller, the "?" and the whole crack fit between the
    // pill's bottom and the captions' 61 %)
    cam: kick(mv(s, f, { pos: add(BOARD, -0.15, -0.495, -2.95), look: add(BOARD, 0, -0.495, 0), fov: 40, roll: -0.02 }, { pos: add(BOARD, -0.05, -0.495, -2.8), look: add(BOARD, 0, -0.495, 0), fov: 40, roll: 0.015 }), f, W(9, "300"), 0.9),
    subjects: [["the cracks", add(BOARD, 0, -0.05, 0), 0.4]] }),
  // ...where no one can follow.: into the cave mouth until the dark fills the frame
  // (Sinks review 7: pushed in to 3.6 m the frame was 47 % near-black, the cave's sides gone: the push stops while the rock
  // still frames the opening on both sides)
  follow: (s, f) => ({ light: "canyon", dof: 0.2, focus: MOUTH, cam: move({ pos: W3(CAVE.x + 0.8, 2.6, CAVE.z - 22), look: W3(CAVE.x, 1.6, CAVE.z + 1), fov: 48, roll: 0.03 }, { pos: W3(CAVE.x + 0.4, 2.3, CAVE.z - 18.5), look: W3(CAVE.x, 1.5, CAVE.z + 1), fov: 48, roll: -0.03 }, f, s.a, s.b, smooth, 0),
    subjects: [["the cave mouth", MOUTH, 1.2]] }),
  // In spring floods, the cave can't swallow it all...: the river high and brown, piling up white at the mouth
  // (Sinks review 9: aimed at x 4 the frame's top left took in the rib's end at the gap, a flat wedge with a straight edge,
  // against the hazy far wall, a blank grey-brown smear. Aimed at x -2.4 and lower, the face runs out past the frame's left edge and top, rock all
  // across the top, the mouth a little left of centre)
  flood: (s, f) => ({ light: "flood", dof: 0, focus: MOUTH, flood: true, cam: kick(mv(s, f, { pos: W3(-1, 13, CAVE.z - 32), look: W3(-2.4, -2.5, CAVE.z + 1), fov: 55, roll: -0.04 }, { pos: W3(-0.5, 12, CAVE.z - 29), look: W3(-2.4, -2.5, CAVE.z + 1), fov: 55, roll: 0.03 }), f, W(10, "swallow"), 0.9),
    subjects: [["the cave mouth", add(MOUTH, 0, FLOOD_Y, 0), 1.2]] }),
  // ...and the river spills down a channel...: following the overflow running past the end of the rib
  spill: (s, f) => { const u = smooth((f - s.a) / Math.max(1, s.b - s.a)), z = 36 + 15 * u, ci = OVER.findIndex(([, oz]) => oz > z), [ax, az] = OVER[Math.max(0, ci - 1)], [bx, bz] = OVER[Math.max(1, ci)], x = ax + (bx - ax) * ((z - az) / (bz - az));
    return { light: "flood", dof: 0, focus: W3(x, canyonY(x, z + 8), z + 8), flood: true, cam: { pos: W3(x + 4, canyonY(x, z) + 4.5, z - 7), look: W3(x, canyonY(x, z + 10) + 0.3, z + 10), fov: 50, roll: 0.05 - 0.08 * u },
      subjects: [["the channel", W3(x, canyonY(x, z + 8) + 0.8, z + 8), 1]] }; }, // (its surface: the flood water is opaque)
  // ...that's dry the rest of the year.: the same channel on an ordinary day: dry cobbles
  dry: (s, f) => ({ light: "canyon", dof: 0, focus: W3(17, canyonY(17, 56), 56), cam: kick(mv(s, f, { pos: W3(19, canyonY(19, 36) + 3.6, 36), look: W3(16, canyonY(16, 62) + 0.3, 62), fov: 50, roll: -0.04 }, { pos: W3(18.6, canyonY(18.6, 38) + 3.4, 38), look: W3(16, canyonY(16, 62) + 0.3, 62), fov: 50, roll: 0.03 }), f, W(10, "dry"), 0.9),
    subjects: [["the channel", W3(17, canyonY(17, 56) + 0.2, 56), 1]] }),
  // Oh, and the river's name? If you say "Popo Aggie"...: the visitor, close, beaming
  // (Sinks review 7: a cut inside the shot from a smirk to a laugh, then a snap zoom: one framing, one face for the shot)
  name: (s, f) => ({ light: "canyon", dof: 0.8, focus: head(T1), closeup: true, people: [P("tourist", T1, "grin", 0, { heading: FACE_N + 0.5 })], cam: close(s, f, T1, 1, W(11, "popo"), -1, TUP, TDIST), subjects: [["the visitor", head(T1), 0.25]] }),
  // If you say "Popo Aggie"...: the visitor says it, beaming
  aggie: (s, f) => ({ light: "canyon", dof: 0.8, focus: head(T1), closeup: true, people: [P("tourist", T1, "grin", 0, { heading: FACE_N + 0.5 })], cam: close(s, f, T1, 1, W(11, "popo"), -1, TUP, TDIST), subjects: [["the visitor", head(T1), 0.25]] }),
  // ...locals know you're a tourist.: the local beside him, one eyebrow up
  // (Sinks review 8: a cut inside the shot to the local's close-up at "it's" left a 43-frame and a 32-frame shot back to
  // back. One setup for the whole shot: the two-shot, drifting a little toward the local as he gives the right name)
  local: (s, f) => {
    // (framed a little lower: his hat clear of the name label; Sinks review 7: no snap zoom in its first frames, and from above
    // head height looking down a little, so his brim ends against the bank and the river, not on the cave's black mouth)
    // (the camera nearly square on to the pair: from far round to the side their two brims met)
    return { light: "canyon", dof: 0.5, focus: head(L3(T1, L1, 0.5)), people: [P("tourist", T1, "grin", -1, { heading: FACE_N + 0.5 }), P("local", L1, "smile", 1, { heading: FACE_N + 0.5 })],
    // (and from above head height, looking down a little: level with the hats, the tourist's brim ended on the cave's black)
    cam: kick(mv(s, f, { pos: add(L3(T1, L1, 0.42), 0.55, 2.7, -5.5), look: add(L3(T1, L1, 0.42), 0, 1.22, 0), fov: 46, roll: -0.04 }, { pos: add(L3(T1, L1, 0.42), 0.3, 2.62, -5.1), look: add(L3(T1, L1, 0.42), 0, 1.22, 0), fov: 46, roll: 0.03 }), f, W(11, "tourist"), 0.8),
    subjects: [["the visitor", head(T1), 0.25], ["the local", head(L1), 0.25]] }; },
  // the end card: the local and the visitor, the subscribe card over them, held to the last frame
  // (half a step apart: the tourist a little further right and back, the local a little left, so the brims never meet)
  // (Sinks review 5: from 8 m the local stood at the centre, his brim under the mascot's thumbs-up arm, and the tourist's brim
  // reached into the Like / Share column. From 11.2 m both are smaller, the local at ~59 % and the tourist at ~76 %, half a
  // step behind him, every brim clear of the mascot, of each other and of the column right of 84 %)
  end: (s, f) => { const T2 = gC(L1[0] - SET_CX + 0.86, L1[2] - 0.6), LE = gC(L1[0] - SET_CX - 0.14, L1[2]), mid = L3(T2, LE, 0.5), back = false; void hookSt;
    // the two shoulder to shoulder right of centre, open grass on the left for the mascot
    const hold: Cam = { pos: add(LE, -0.45, 1.95, 11.2), look: add(LE, -0.45, 1.4, 0), fov: 46, roll: 0.02 }; // (their hats well below the card)
    // the card shot holds to the last frame (no swing back)
    const cam = move({ ...hold, pos: add(hold.pos, 0.25, 0.05, 0.5) }, hold, f, s.a, s.a + 24, smooth, 0);
    return { light: "canyon", dof: back ? 0 : 0.4, focus: back ? MOUTH : head(mid), cam,
      people: back ? [] : [P("tourist", T2, "grin", 0, { heading: FACE_S + 0.15 }), P("local", LE, "smile", 0, { heading: FACE_S - 0.15 })],
      subjects: back ? [] : [["the visitor", head(T2), 0.25], ["the local", head(LE), 0.25]] }; },
};

/** every shot is hand-held: a slow sway on top of its move (not the loop frames) */
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, loop = s.g === "hook" ? clamp01(f / 20) : s.g === "end" ? clamp01((TOTAL - 3 - f) / 20) : 1, sw = SHAKE.sway * 0.0032 * Math.min(d, 60) * loop;
  return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
/** a sideways blur on the cuts that whip */
const WHIP = new Set(["canyon", "wall", "quarter", "sci", "bloom", "minutes", "more", "extra", "route", "flood", "dry", "name"]);
export const whipAt = (s: ShotDef, f: number) => (WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0);

// ---------------- name tags and stamps (Shorts: nothing important above y = 19 %) ----------------
export type Item = { key: string; kind: "stamp" | "pill" | "call"; text: string; sub?: string; f0: number; f1: number; y: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const DARK = "#2f2a3a", RED = "#e0332e", BLUE = "#2f6fb0";
export const ITEMS = (): Item[] => ([
  { key: "lander", kind: "pill", text: "LANDER, WYOMING", sub: "Sinks Canyon", f0: W(1, "lander"), f1: B("canyon"), y: 21, size: 80 },
  { key: "popo", kind: "pill", text: "POPO AGIE RIVER", sub: "Middle Fork", f0: W(1, "middle"), f1: B("fork"), y: 21, size: 80 },
  { key: "sinks", kind: "stamp", text: "THE SINKS", f0: W(2, "sinks"), f1: B("pours"), y: 21, rot: 3, bg: DARK, fg: "#ffffff", size: 140 },
  { key: "quarter", kind: "stamp", text: "1/4 MILE", f0: W(3, "quarter"), f1: B("quarter"), y: 21.5, rot: -3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "rise", kind: "stamp", text: "THE RISE", f0: W(3, "rise"), f1: B("rise"), y: 21, rot: 3, bg: BLUE, fg: "#ffffff", size: 140 },
  { key: "300", kind: "pill", text: "300 MILLION", sub: "years old", f0: W(9, "300"), f1: B("follow"), y: 21, size: 90 },
  { key: "1983", kind: "stamp", text: "1983", f0: W(4, "1983"), f1: B("sci"), y: 21.5, rot: -4, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "aggie", kind: "stamp", text: "“POPO AGGIE”", f0: W(11, "popo"), f1: W(11, "locals") - 2, y: 21, rot: -3, bg: RED, fg: "#ffffff", size: 120 },
  { key: "say", kind: "pill", text: "POPO AGIE", sub: "say: puh-POE-zha", f0: Wn(11, "it's", 2) + 2, f1: B("local"), y: 21, size: 90 },
] as Item[]).filter((i) => i.f1 > i.f0)
  // every label fits the 1080 px frame with a margin, at its largest pop-in size
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }))
  // every label's top edge at rest sits at or below 19.6 % of the frame (YouTube's top buttons): y is the label's middle
  .map((i) => { const n = i.text.length, fit = i.kind === "stamp" ? Math.min(i.size ?? 160, 700 / (n * 0.75)) : i.kind === "pill" ? Math.min(i.size ?? 66, 840 / (n * 0.68)) : Math.min(i.size ?? 130, 960 / (n * 0.7));
    const halfPx = i.kind === "stamp" ? (fit + 80) / 2 + 24 : i.kind === "pill" ? (fit * 1.05 + (i.sub ? SUB * 1.1 : 0) + 60) / 2 : fit / 2;
    return { ...i, y: Math.max(i.y, 19.6 + (halfPx / 1920) * 100) }; });
/** a pill's red second line: big enough to read on a phone */
export const SUB = 58;
/** caption words that a label says at the same moment in the same place are left out of the captions (none here: every label sits at the top) */
export const CAPTION_MUTE: [number, number][] = [];
void expo; void RISE_R; void ROOM;
