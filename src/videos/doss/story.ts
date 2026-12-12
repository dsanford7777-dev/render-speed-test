// The Desmond Doss Short: every shot's camera, cast and props, frame by frame (house moving camera: nothing is still).
// Cuts come from the narration (timeline.ts), so re-timing the voice re-times the shots. Sets are in place.ts; inside
// each, cameras sit on the -z side looking toward +z (world +x is screen LEFT). On the ridge that means the camera is out
// in the air beyond the rim looking in, or down on the ledge looking up the face.
// Non-graphic throughout: nobody is shown hurt. The wounded lie still or sit; no blood, no fighting, no enemy on screen.
import { Expr, slingKnotUp } from "../bridge/toon";
import { V3, FPS, Rg, Cp, Rm, Lw, CLIFF, ridgeY, campY, lawnY, STUMP, OVER, NET, DESK, LIE_UP } from "./place";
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
  ["hook", 0], ["cliff", W(0, "and") - 2],
  ["doss", A(1)], ["sda", W(1, "seventh-day") - 2],
  ["army", A(2)], ["weapon", W(2, "and") - 2],
  ["hated", A(3)], ["shoes", W(3, "they") - 2],
  ["discharge", A(4)],
  ["glover", A(5)], ["transfer", W(5, "tried") - 2],
  ["okinawa", A(6)], ["okinawa2", W(6, "may") - 2],
  ["height", A(7)], ["hacksaw", W(7, "the") - 2],
  ["top", A(8)], ["retreat", W(8, "that") - 2],
  ["climb", A(9)],
  ["left", A(10)], ["medic", W(10, "and") - 2],
  ["fire", A(11)], ["drag", W(11, "he") - 2], ["tie", W(11, "tied") - 2], ["lower", W(11, "and") - 2], ["alone", W(11, "alone") - 14],
  ["pray", W(12, "he") - 2], ["onemore", W(12, "lord") - 2],
  ["alldown", A(13)],
  ["saved", A(14)], ["glover2", W(14, "was") - 2],
  ["truman", A(15)], ["medal", W(15, "gave") - 2],
  ["first", A(16)],
  ["twist", A(17)], ["howmany", W(17, "nobody") - 2],
  ["hundred", A(18)], ["fifty", W(18, "doss") - 2],
  ["split", A(19)], ["wrote", W(19, "and") - 2],
  ["believe", A(20)], ["there", Wn(20, "the", 1) - 2], ["end", VOICE_END - 6],
];
export const SHOTS: ShotDef[] = CUTS.map(([g, a], i) => ({ id: i + 1, g, a, b: i === CUTS.length - 1 ? TOTAL : CUTS[i + 1][1], k: "3d" as const }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type Ride = { pose: number; mirror: boolean; tilt?: number };
export type Person3 = { who: string; p: V3; expr: Expr; look?: number; headTilt?: number; facing?: -1 | 0 | 1; wave?: number; low?: boolean; extra?: boolean;
  march?: number; hw?: V3[]; s?: number; tilt?: number; mode?: "stand" | "sit" | "kneel" | "kneel2" | "sling";
  /** wears the rope harness; lean: the upper body tipped about the hips (degrees, + = toward canvas right); eyes: 1 = shut */
  harness?: boolean; lean?: number; eyes?: number;
  /** really sitting (on a chair, a bunk, the ground): only then is mode "sit" right; the framing check fails a "sit" without it */
  seated?: boolean;
  /** lying: the head end raised off the ground by this angle (radians): being dragged, or propped up */
  lieUp?: number;
  /** in the air (on the rope): no contact shadow */
  air?: boolean;
  /** lying on the ground: the head toward screen right (1) or screen left (-1) of the feet at p */
  lie?: 1 | -1;
  /** the way they face (a yaw: 0 = +z); set it for anyone a camera could get behind */
  heading?: number;
  /** walking in profile: step phase 0..1; mirror = moving toward -x; carry = a point both hands hold out to */
  side?: { phase: number; mirror: boolean; stride?: number; carry?: V3 }; ride?: Ride };
export type Puff = { p: V3; s: number; c: [number, number, number]; a: number; add?: boolean };
export type CardKind = "paper" | "form";
export type Card = { kind: CardKind; p: V3; spin: number; s: number; flat?: boolean };
export type St3 = {
  light: "battle" | "battledusk" | "camp" | "barracks" | "office" | "lawn";
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number;
  people?: Person3[]; subjects?: [string, V3, number][];
  cards?: Card[]; puffs?: Puff[];
  /** the rope: the points it runs through, in order */
  rope?: V3[]; noTie?: boolean; ropeNoShadow?: boolean; medalS?: number;
  /** a rifle held out (its middle; yaw 0 = muzzle toward +x) */
  rifle?: { p: V3; yaw: number; pitch: number };
  boots?: { p: V3; spin: number }[];
  /** the medal on its ribbon (the ribbon's knot) */
  medal?: V3;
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
/** a standing person's head / a kneeling or sitting one's */
const head = (p: V3, y = 1.5): V3 => add(p, 0, y, 0);
const SIT = 0.72;
/** ground points: on the ridge (the plateau for z >= 0, the ledge and the hill below it), in the camp, on the lawn */
const gR = (x: number, z: number): V3 => Rg(x, ridgeY(x, z), z);
const gC = (x: number, z: number): V3 => Cp(x, campY(x, z), z);
const gL = (x: number, z: number): V3 => Lw(x, lawnY(x, z), z);
/** someone lying on their back at their feet point, seen from the side (a profile figure laid down, face to the sky) */
const lying = (who: string, p: V3, lie: 1 | -1, expr: Expr = "neutral", extra: Partial<Person3> = {}): Person3 => ({ who, p: add(p, 0, LIE_UP, 0), expr, lie, look: 0, ...extra });

// ---------------- the rope ----------------
// One rule for every shot: the rope never crosses a body it is not tied to or held by. Doss stands right over the line of
// the rope: it comes from the stump, round his hip, through both his hands, and drops in front of him over the lip.
const TOP = ridgeY(OVER[0], 0.3);
/** the harness knot above the feet point of a man hanging in the sling (metres; the figure's seed sets his head size) */
const KNOT = (seed: number) => slingKnotUp({ jacket: "", pants: "", boots: "" }, seed) * 0.00216;
/** where the rope leaves its turns round the stump */
const STUMP_TIE: V3 = Rg(STUMP[0] + 0.3, ridgeY(STUMP[0], STUMP[2]) + 0.36, STUMP[2] - 0.12);
/** Doss's spot at the rim */
const DR: V3 = gR(OVER[0], 0.85);
/** his two hands on the rope (h: the upper hand's travel as he hauls or pays out) */
const grip = (h = 0): [V3, V3] => [add(DR, -0.07, 0.95 + h, -0.14), add(DR, 0.06, 0.72 - h, -0.17)];
const LIP: V3[] = [Rg(OVER[0], TOP + 0.1, 0.12), Rg(OVER[0], TOP - 0.05, -1.12)];
const DOWN = (end: number): V3[] => { const e = Math.min(end, TOP - 0.9); return [Rg(OVER[0], (TOP - 0.5 + e) / 2, -1.25), Rg(OVER[0], e, -1.25)]; };
/** held: stump -> round his hip -> his hands -> over the lip -> down the face to the height `end` */
const ropeHeld = (end: number, h = 0): V3[] => { const [a, b] = grip(h); return [STUMP_TIE, Rg(0.35, TOP + 0.5, 1.75), add(DR, -0.3, 0.84, 0.04), a, b, ...LIP, ...DOWN(end)]; };
/** tied off and left: stump -> along the ground -> over the lip -> down the face */
const ropeTied = (end: number): V3[] => [STUMP_TIE, Rg(0.2, TOP + 0.1, 1.5), Rg(1.2, TOP + 0.07, 0.5), ...LIP, ...DOWN(end)];
/** the man in the sling, hanging from the rope's end (the knot, at the height knotY): seated in the harness, his hands on its lines */
const slung = (who: string, seed: number, knotY: number, expr: Expr = "nervous"): Person3 => P(who, Rg(OVER[0], knotY - KNOT(seed), -1.3), expr, 0, { mode: "sling", air: true, harness: true });

// ---------------- smoke and shell bursts ----------------
const GREY: [number, number, number] = [0.36, 0.34, 0.32], DIRT: [number, number, number] = [0.44, 0.36, 0.27];
/** a column of smoke standing at p (drifting toward -x as it rises) */
const column = (p: V3, tt: number, s = 4, n = 6, col = GREY): Puff[] => Array.from({ length: n }, (_, k) => { const u = (k + ((tt * 0.35) % 1)) / n; return { p: add(p, -u * u * s * 2.2, u * s * 4.2 + 0.4, 0.3 * Math.sin(k * 2.1)), s: s * (0.8 + 1.5 * u), c: col, a: 0.62 * (1 - u * 0.85) }; });
/** the standing smoke on the plateau (far enough back that it never covers the cast) */
const haze = (tt: number): Puff[] => [...column(gR(-15, 30), tt, 5), ...column(gR(17, 38), tt + 1.3, 6), ...column(gR(-34, 46), tt + 2.1, 7, 5), ...column(gR(36, 22), tt + 0.6, 4, 5)];
/** a shell burst of earth at p starting at frame f0: a quick flash, then dirt thrown up and falling back */
const burst = (p: V3, f: number, f0: number): Puff[] => { const age = (f - f0) / FPS; if (age < 0 || age > 1.5) return [];
  const out: Puff[] = []; if (age < 0.1) out.push({ p: add(p, 0, 0.8, 0), s: 3.2, c: [1.7, 1.25, 0.6], a: 0.9, add: true });
  for (let k = 0; k < 6; k++) { const a = k * 1.05, vx = Math.cos(a) * (1.2 + 0.4 * (k % 3)), vy = 7 + 2 * (k % 2); out.push({ p: add(p, vx * age, Math.max(0.2, vy * age - 6.5 * age * age), Math.sin(a) * 0.6 * age), s: 1.4 + 2.6 * age, c: k % 2 ? DIRT : GREY, a: 0.85 * (1 - age / 1.5) }); }
  return out; };

/** frame 0: Doss on his feet at the rim, the rope in both hands, seen from out in the air and a little below: big, the sky behind him */
const HOOK_CAM: Cam = { pos: Rg(OVER[0] - 1.0, TOP + 0.5, -3.3), look: add(DR, 0, 1.16, 0), fov: 42, roll: 0.03 };
function hookSt(f: number): St3 {
  const c0 = HOOK_CAM;
  return { light: "battle", dof: 0.5, focus: add(DR, 0, 1.4, 0), closeup: true, rope: ropeHeld(-3.2), puffs: haze(t(f)),
    people: [P("doss", DR, "set", 0, { hw: grip() })],
    cam: move(c0, { ...c0, pos: L3(c0.pos, c0.look, 0.05) }, f, 0, 16, smooth, 0), subjects: [["Doss", add(DR, 0, 1.4, 0), 0.3]] };
}

// the camp: Doss's spot, the squad on the parade ground
const DC: V3 = gC(0, 4);
const SQUAD: [string, number, number, Expr][] = [["rec1", 1.3, 7, "neutral"], ["dossc", 0, 7, "smile"], ["rec3", -1.3, 7, "stern"], ["rec4", 0.65, 8.7, "stern"], ["rec6", -0.65, 8.7, "neutral"]];
// the barracks: Doss kneeling by his bunk, the two men behind him, the lamp
const DK: V3 = Rm(-1.5, 0, 2.25), B1: V3 = Rm(0.1, 0, 2.45), B2: V3 = Rm(0.85, 0, 1.7), BLAMP: V3 = Rm(0.6, 2.15, 1.6);
const PRAY: V3[] = [add(DK, 0.05, 0.6, -0.2), add(DK, -0.05, 0.6, -0.2)];
/** boot k thrown at frame f0: an arc from a thrower's hand to the bunk behind Doss, where it stays */
const boot = (k: number, f: number, f0: number): { p: V3; spin: number } | null => { const u = (f - f0) / 16; if (u < 0) return null; const from = add(k ? B2 : B1, -0.3, 1.5, 0), to = Rm(-0.95 - 0.45 * k, 0.69, 3.3);
  if (u >= 1) return { p: to, spin: 0.2 + k }; const q = L3(from, to, u); return { p: [q[0], q[1] + 0.9 * Math.sin(Math.PI * u), q[2]], spin: u * 9 + k }; };
// the office: the major behind his desk, Doss in front of it, the form on the desk
const MAJ: V3 = Rm(DESK[0], 0, DESK[2] + 0.95), DOF: V3 = Rm(-0.5, 0, 1.6), FORM: V3 = Rm(DESK[0] - 0.25, 0.835, DESK[2] - 0.05), OKEY: V3 = Rm(-1.0, 2.4, 2.4);
// the plateau behind the rim: where the wounded lie
const WOUNDED = (): Person3[] => [lying("w1", gR(1.9, 4.4), 1), lying("w2", gR(-1.6, 6.0), -1, "nervous"), lying("w3", gR(3.4, 7.4), 1), lying("w4", gR(-3.2, 8.4), -1), lying("w5", gR(2.4, 10.2), 1, "nervous"), lying("w6", gR(-2.6, 11.0), -1)];
const DS: V3 = gR(0.3, 2.6);
/** where he kneels to pray: beside the rope (it passes on his right, never across him) */
const DKN: V3 = gR(2.4, 0.95);
// Captain Glover: lying propped up (his feet point, his collar where Doss's arm holds him), then up on one knee
const GLF: V3 = gR(1.5, 3.5), GUP = 0.42, GCOL: V3 = add(GLF, 1.2 * Math.cos(GUP), LIE_UP + 1.2 * Math.sin(GUP), 0), DGL: V3 = gR(3.35, 3.85), GK: V3 = gR(2.4, 3.6);
// the lawn: the President and Doss (the President steps in close to hang the medal)
const TR: V3 = gL(0.45, 3.0), TR2: V3 = gL(0.2, 2.94), DD: V3 = gL(-0.42, 3.0), MEDAL: V3 = add(DD, 0, 1.07, -0.09);

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // This soldier refused to touch a gun...: Doss at the rim, the rope in his hands (frame 0 = frames 1..16: a creep)
  hook: (s, f) => hookSt(f),
  // ...and then saved 75 men off a single cliff.: from the ledge, looking up the face: a man in the sling coming down it,
  // his hands on its lines, the rope running up to the rim (which stays above the frame, so everyone in shot is whole)
  cliff: (s, f) => { const u = smooth((f - s.a) / Math.max(1, s.b - s.a)), ky = -3.9 - 1.5 * u;
    return { light: "battle", dof: 0.25, focus: Rg(OVER[0], ky - 0.6, -1.3), rope: ropeHeld(ky), ropeNoShadow: true, noTie: true, people: [slung("w1", 741, ky)],
      cam: kick({ pos: Rg(2.9, ky - 3.4, -6.4), look: Rg(1.5, ky - 1.05, -1.0), fov: 46, roll: 0.05 - 0.08 * u }, f, W(0, "75"), 0.8),
      subjects: [["the man on the rope", Rg(OVER[0], ky - 0.45, -1.36), 0.5]] }; },
  // You see, Desmond Doss...: the camp, 1942: Doss, snapped in on
  doss: (s, f) => ({ light: "camp", dof: 0.8, focus: head(DC), people: [P("dossc", DC, "smile", 0)],
    cam: snap(add(DC, -0.5, 1.42, -3.3), add(DC, 0, 1.22, 0), f, s.a, { fov: 44, roll: -0.04 }, 1.5, 6), subjects: [["Doss", head(DC), 0.25]] }),
  // ...was a Seventh-day Adventist from Virginia.: orbit round him, the barracks and the flag behind
  sda: (s, f) => ({ light: "camp", dof: 0.5, focus: head(DC), people: [P("dossc", DC, "smile_closed", 0)],
    cam: orbit(s, f, add(DC, 0, 1.2, 0), [26, -22], [5.2, 4.6], [0.25, 0.5], 48), subjects: [["Doss", head(DC), 0.25]] }),
  // He entered the Army in 1942 as a medic: the squad on the parade ground, rifles at the order; Doss in the front rank without one
  army: (s, f) => ({ light: "camp", dof: 0.3, focus: gC(0, 7.6), people: SQUAD.map(([w, x, z, e]) => P(w, gC(x, z), e, 0)),
    cam: mv(s, f, { pos: add(gC(0.4, 0.4), 0, 2.5, 0), look: add(gC(0, 7.5), 0, 1.1, 0), fov: 58, roll: 0.04 }, { pos: add(gC(-0.2, 1.4), 0, 1.7, 0), look: add(gC(0, 7.5), 0, 1.25, 0), fov: 58, roll: -0.03 }),
    subjects: [["Doss", head(gC(0, 7)), 0.25], ["the squad", head(gC(1.3, 7)), 0.25]] }),
  // ...and swore he would never carry a weapon.: the sergeant holds a rifle out; Doss's hands stay up, palms out
  weapon: (s, f) => { const sg = gC(0.95, 4.2), d = gC(-0.9, 4.2), rf: V3 = add(gC(0.42, 4.05), 0, 1.22, 0), no = 0.04 * Math.sin(t(f - s.a) * 9);
    // held out upright at arm's length (offered, never pointed): the muzzle up and a little toward Doss
    return { light: "camp", dof: 0.5, focus: rf, rifle: { p: rf, yaw: Math.PI, pitch: 1.2 },
      people: [P("sarge", sg, "stern", -1, { hw: [add(rf, 0.09, -0.22, 0), add(rf, -0.04, 0.12, 0)] }), P("dossc", d, "stern", 1, { hw: [add(d, 0.3 + no, 1.32, -0.12), add(d, -0.26 + no, 1.32, -0.12)] })],
      cam: kick(mv(s, f, { pos: add(gC(0.4, -2.0), 0, 1.75, 0), look: add(gC(0.02, 4.2), 0, 1.15, 0), fov: 50, roll: -0.04 }, { pos: add(gC(-0.1, -1.6), 0, 1.6, 0), look: add(gC(0.02, 4.2), 0, 1.15, 0), fov: 50, roll: 0.03 }), f, W(2, "never"), 0.8),
      subjects: [["the rifle", rf, 0.15], ["Doss", head(d), 0.25], ["the sergeant", head(sg), 0.25]] }; },
  // The other soldiers hated it.: two of them, low and close, scowling
  hated: (s, f) => { const a = gC(0.55, 3.4), b = gC(-0.6, 3.1);
    return { light: "camp", dof: 0.6, focus: head(L3(a, b, 0.5)), people: [P("rec2", a, "stern", -1), P("rec4", b, "stern", 1, { headTilt: 0.06 })],
      cam: mv(s, f, { pos: add(gC(0.2, -0.8), 0, 0.85, 0), look: add(gC(0, 3.25), 0, 1.42, 0), fov: 52, roll: 0.08 }, { pos: add(gC(-0.1, -0.5), 0, 0.8, 0), look: add(gC(0, 3.25), 0, 1.42, 0), fov: 52, roll: 0.02 }),
      subjects: [["the soldiers", head(a), 0.25]] }; },
  // They threw shoes at him while he prayed.: the barracks at night: Doss on his knees by his bunk, eyes shut, hands together;
  // boots fly past him from the two behind and land on the bunk; the camera pushes in on him
  shoes: (s, f) => ({ light: "barracks", dof: 0.4, focus: add(DK, 0, SIT, 0), key: BLAMP,
    boots: [boot(0, f, s.a + 3), boot(1, f, s.a + 14)].filter((b): b is { p: V3; spin: number } => !!b),
    people: [P("dossc", DK, "pray", 0, { mode: "kneel2", hw: PRAY, eyes: 1 }), P("bully1", B1, "laugh", 1, { wave: f < s.a + 14 ? 1 : undefined }), P("bully2", B2, "grin", 1, { wave: f >= s.a + 10 ? 1 : undefined })],
    cam: kick(kick(mv(s, f, { pos: Rm(-0.2, 1.75, -4.5), look: Rm(-0.33, 1.05, 2.3), fov: 58, roll: 0.05 }, { pos: Rm(-0.4, 1.5, -3.7), look: Rm(-0.35, 0.98, 2.3), fov: 58, roll: -0.03 }), f, s.a + 19, 0.6), f, s.a + 30, 0.6),
    subjects: [["Doss", add(DK, 0, SIT, 0), 0.25]] }),
  // His officers tried to get him discharged.: the orderly office: the major brings his hand down on the form; Doss stands his ground
  discharge: (s, f) => { const slam = clamp01((f - W(4, "discharged")) / 4), hy = 1.25 - 0.4 * slam;
    return { light: "office", dof: 0.3, focus: add(FORM, 0, 0.3, 0), key: OKEY, cards: [{ kind: "form", p: FORM, spin: 0.1, s: 1, flat: true }],
      people: [P("major", MAJ, "stern", 1, { hw: [add(FORM, 0.05, hy - 0.835, 0.2)] }), P("dossc", DOF, "stern", -1)],
      cam: kick(mv(s, f, { pos: Rm(-0.1, 1.7, -3.3), look: Rm(0.12, 1.3, 2.4), fov: 50, roll: 0.04 }, { pos: Rm(0.15, 1.6, -2.9), look: Rm(0.12, 1.28, 2.4), fov: 50, roll: -0.03 }), f, W(4, "discharged") + 3, 0.9),
      subjects: [["the major", head(MAJ), 0.25], ["Doss", head(DOF), 0.25]] }; },
  // His own captain, Jack Glover...: back in camp, the captain, low and close
  glover: (s, f) => { const g = gC(0.7, 3.6);
    return { light: "camp", dof: 0.8, focus: head(g), people: [P("gloverc", g, "stern", 0)],
      cam: snap(add(g, 0.45, 1.1, -3.0), add(g, 0, 1.25, 0), f, s.a, { fov: 44, roll: 0.05 }, 1.5, 6), subjects: [["Captain Glover", head(g), 0.25]] }; },
  // ...tried to have him transferred.: he points Doss off the square; Doss doesn't move
  transfer: (s, f) => { const g = gC(0.95, 4.2), d = gC(-0.95, 4.2);
    return { light: "camp", dof: 0.5, focus: head(L3(g, d, 0.5)), people: [P("gloverc", g, "stern", -1, { hw: [add(g, -0.55, 1.45, -0.15)] }), P("dossc", d, "neutral", 1)],
      cam: kick(mv(s, f, { pos: add(gC(-0.3, -1.6), 0, 1.6, 0), look: add(gC(0, 4.2), 0, 1.18, 0), fov: 50, roll: 0.04 }, { pos: add(gC(0.2, -1.2), 0, 1.5, 0), look: add(gC(0, 4.2), 0, 1.18, 0), fov: 50, roll: -0.03 }), f, W(5, "transferred"), 0.7),
      subjects: [["Captain Glover", head(g), 0.25], ["Doss", head(d), 0.25]] }; },
  // Then came Okinawa. May, 1945.: the escarpment from far down the hill, smoke standing over it
  okinawa: (s, f) => ({ light: "battle", dof: 0, focus: Rg(0, -6, 0), shadowR: 320, puffs: [...column(gR(-18, 20), t(f), 20, 7), ...column(gR(22, 30), t(f) + 1.2, 24, 7), ...column(gR(-52, 40), t(f) + 2, 18, 6), ...column(gR(60, 26), t(f) + 0.5, 16, 6)],
    cam: mv(s, f, { pos: add(gR(46, -215), 0, 7, 0), look: Rg(4, -44, 0), fov: 52, roll: 0.03 }, { pos: add(gR(36, -200), 0, 9, 0), look: Rg(2, -36, 0), fov: 48, roll: -0.02 }),
    subjects: [["the ridge", Rg(0, -5, -0.6), 30]] }),
  // May, 1945.: from the foot of the hill, low, looking steeply up at the rock bands and the face under the smoke
  okinawa2: (s, f) => ({ light: "battle", dof: 0, focus: Rg(0, -8, 0), shadowR: 320, puffs: [...column(gR(-14, 18), t(f), 16, 7), ...column(gR(20, 26), t(f) + 1.2, 18, 7)],
    cam: mv(s, f, { pos: add(gR(14, -128), 0, 5.0, 0), look: Rg(2, -32, 0), fov: 62, roll: -0.06 }, { pos: add(gR(10, -120), 0, 6.5, 0), look: Rg(0, -16, 0), fov: 58, roll: 0.03 }),
    subjects: [["the ridge", Rg(0, -5, -0.6), 30]] }),
  // His battalion attacked a 400-foot escarpment...: from the hill below, craning up toward the face; riflemen climbing ahead of the camera
  // (set dressing: seen from behind, the shot is about the ridge)
  height: (s, f) => { const tt = t(f - s.a), men: [string, number, number][] = [["gi1", -28.6, -121], ["gi2", -25.7, -117.5], ["gi3", -30.7, -114], ["gi4", -27.5, -110.5]];
    return { light: "battle", dof: 0, focus: Rg(-6, -8, 0), shadowR: 320, puffs: [...column(gR(-18, 20), t(f), 12, 6), ...column(gR(22, 30), t(f) + 1.2, 13, 6)],
      people: men.map(([w, x, z], i) => P(w, gR(x + 0.25 * tt, z + 1.0 * tt), "stern", 0, { march: (tt * 1.5 + i * 0.3) % 1, heading: 0, extra: true })),
      cam: kick(mv(s, f, { pos: add(gR(-34, -150), 0, 4, 0), look: Rg(-10, -34, 0), fov: 58, roll: -0.05 }, { pos: add(gR(-29, -140), 0, 6.5, 0), look: Rg(-6, -16, 0), fov: 54, roll: 0.03 }), f, W(7, "400-foot"), 0.8),
      subjects: [["the ridge", Rg(-6, -5, -0.6), 30]] }; },
  // ...the soldiers called Hacksaw Ridge.: the saw-tooth rim against the smoke, sliding along it from the ledge
  hacksaw: (s, f) => ({ light: "battle", dof: 0, focus: Rg(22, 0.6, 0.5), puffs: haze(t(f)),
    cam: kick(mv(s, f, { pos: Rg(-2, -CLIFF + 1.6, -8.5), look: Rg(24, 0.2, 0.5), fov: 48, roll: 0.07 }, { pos: Rg(3, -CLIFF + 1.9, -7.8), look: Rg(27, 0.5, 0.5), fov: 46, roll: 0.02 }), f, W(7, "hacksaw"), 0.9),
    subjects: [["the rim", Rg(24, 0.5, -0.8), 3]] }),
  // At the top, the fire was so heavy...: on the plateau, three men down on one knee, two with their hands over their
  // helmets, shells landing close behind them (seen from above head height, so nothing on the skyline sits on a helmet)
  top: (s, f) => { const a = gR(-0.55, 5.3), b = gR(0.45, 6.7), c = gR(1.4, 4.9), duck = (p: V3): V3[] => [add(p, 0.21, 1.2, -0.05), add(p, -0.21, 1.2, -0.05)];
    return { light: "battle", dof: 0.25, focus: add(b, 0, 0.9, 0), puffs: [...haze(t(f)), ...burst(gR(-2.6, 8.6), f, s.a + 3), ...burst(gR(3.2, 8.4), f, W(8, "fire")), ...burst(gR(0.6, 9.6), f, W(8, "heavy")), ...burst(gR(-0.4, 8.9), f, s.a + 20)],
      people: [P("gi7", a, "nervous", 1, { mode: "kneel", hw: duck(a), headTilt: -7 }), P("gi5", b, "shock", 0, { mode: "kneel" }), P("gi8", c, "nervous", -1, { mode: "kneel", hw: duck(c), headTilt: 7 })],
      cam: kick(kick(kick(mv(s, f, { pos: Rg(0.75, TOP + 2.3, -0.5), look: add(b, 0, 0.3, -1.2), fov: 50, roll: -0.05 }, { pos: Rg(0.5, TOP + 2.2, -0.1), look: add(b, 0, 0.3, -1.2), fov: 48, roll: 0.04 }), f, s.a + 4, 0.8), f, W(8, "fire"), 1), f, W(8, "heavy"), 1.2),
      subjects: [["the riflemen", add(b, 0, 1.0, 0), 0.3]] }; },
  // ...that the order came down: retreat.: a lieutenant up on one knee, shouting, his arm sweeping them back toward the rim
  retreat: (s, f) => { const p = gR(0.2, 4.1);
    return { light: "battle", dof: 0.7, focus: add(p, 0, 1.0, 0), closeup: true, puffs: [...haze(t(f)), ...burst(gR(-5, 16), f, s.a + 2), ...burst(gR(4, 14), f, W(8, "retreat") - 2)],
      people: [P("lt", p, "shock", 0, { mode: "kneel", hw: [add(p, 0.55, 1.2 + 0.08 * Math.sin(t(f) * 10), -0.1)] })],
      cam: kick(snap(add(p, 0.5, 1.35, -3.1), add(p, 0, 1.02, 0), f, s.a, { fov: 46, roll: 0.06 }, 1.5, 6), f, W(8, "retreat"), 1.1),
      subjects: [["the lieutenant", add(p, 0, 1.0, 0), 0.25]] }; },
  // Everyone who could climb down, did.: the foot of the cargo net: men coming off it and away toward the camera
  climb: (s, f) => { const tt = t(f - s.a), row: [string, number, number, Expr][] = [["gi1", 1.2, 0, "nervous"], ["gi2", -0.2, 1.3, "stern"], ["gi3", -1.3, 2.5, "nervous"]];
    return { light: "battle", dof: 0.2, focus: Rg(NET.x, -CLIFF + 1.4, -4), puffs: column(gR(NET.x + 4, 9), t(f), 5, 5),
      people: row.map(([w, dx, lag, e], i) => { const z = -2.3 + lag * 0.9 - 1.5 * tt, x = NET.x + dx; return P(w, gR(x, Math.min(z, -1.6)), e, 0, { march: (tt * 1.9 + i * 0.37) % 1 }); }),
      cam: mv(s, f, { pos: Rg(NET.x + 1.6, -CLIFF + 1.15, -11.2), look: Rg(NET.x - 0.1, -CLIFF + 3.6, -1), fov: 60, roll: 0.06 }, { pos: Rg(NET.x + 1.0, -CLIFF + 1.3, -10.6), look: Rg(NET.x - 0.1, -CLIFF + 3.2, -1), fov: 60, roll: -0.03 }),
      subjects: [["the net", Rg(NET.x, -CLIFF + 5, -1.2), 1.2], ["the men", head(gR(NET.x - 0.2, -3.2 - 1.5 * tt)), 0.4]] }; },
  // About 75 wounded men were left up there.: the plateau from above the rim: men lying where they fell, the smoke behind
  left: (s, f) => ({ light: "battle", dof: 0, focus: Rg(0.2, 0.3, 7.4), puffs: haze(t(f)), people: WOUNDED(),
    cam: kick(mv(s, f, { pos: Rg(0.5, TOP + 2.9, -2.4), look: Rg(0.2, 0.0, 6.6), fov: 58, roll: 0.05 }, { pos: Rg(0.1, TOP + 3.9, -3.0), look: Rg(0.1, 0.0, 6.8), fov: 56, roll: -0.03 }), f, W(10, "75"), 0.8),
    subjects: [["the wounded", Rg(0.1, 0.4, 5.2), 0.8]] }),
  // And one medic. Doss stayed.: Doss, alone, on his feet: snapped in on, then the camera comes round him low as he sets his jaw
  medic: (s, f) => { const turn = W(10, "doss") - 4, u = smooth((f - turn) / Math.max(1, s.b - turn));
    return { light: "battle", dof: 0.8, focus: head(DS), closeup: true, puffs: [...haze(t(f)), ...burst(gR(6, 18), f, W(10, "stayed") - 3)], people: [P("doss", DS, f < turn ? "nervous" : "set", 0)],
      cam: kick(f < turn ? snap(add(DS, 0.45, 1.4, -3.7), add(DS, 0, 1.45, 0), f, s.a, { fov: 44, roll: -0.05 }, 1.5, 6) : mix(full({ pos: add(DS, 0.45, 1.4, -3.7), look: add(DS, 0, 1.45, 0), fov: 44, roll: -0.05 }), full({ pos: add(DS, -0.9, 0.75, -3.0), look: add(DS, 0, 1.16, 0), fov: 46, roll: 0.05 }), u), f, W(10, "stayed"), 1),
      subjects: [["Doss", head(DS), 0.25]] }; },
  // With no weapon, under fire...: he is down on one knee at a man's shoulder, the ground jumping behind them
  fire: (s, f) => { const m = gR(-0.55, 4.6), d = gR(1.3, 5.0), sh: V3 = add(m, 0.86, LIE_UP + 0.16, 0);
    return { light: "battle", dof: 0.35, focus: add(d, 0, 0.9, 0), puffs: [...haze(t(f)), ...burst(gR(3.6, 9.5), f, W(11, "under") - 2), ...burst(gR(-2.8, 10), f, W(11, "fire"))],
      people: [lying("w1", m, -1, "nervous"), P("doss", d, "set", 1, { mode: "kneel", hw: [sh] })],
      cam: kick(kick(mv(s, f, { pos: Rg(1.0, TOP + 1.7, -0.3), look: Rg(0.48, 0.2, 4.8), fov: 48, roll: 0.06 }, { pos: Rg(0.75, TOP + 1.6, 0.0), look: Rg(0.48, 0.2, 4.8), fov: 48, roll: -0.04 }), f, W(11, "under") - 2, 1), f, W(11, "fire"), 1.2),
      subjects: [["Doss", add(d, 0, 1.0, 0), 0.25]] }; },
  // ...he dragged each man to the edge...: along the rim, Doss hauling a man by the collar: the man's shoulders are lifted
  // to Doss's hands, his boots trail on the ground; the camera goes with them
  drag: (s, f) => { const tt = t(f - s.a), x = 3.4 + 1.1 * tt, z = 1.5, y = ridgeY(x, z), up = 0.33, Lc = 1.2;
    const fx = x - 0.52 - Lc * Math.cos(up), fy = ridgeY(fx, z), collar: V3 = Rg(x - 0.52, fy + LIE_UP + Lc * Math.sin(up), z);
    return { light: "battle", dof: 0.3, focus: Rg(x - 0.7, y + 0.8, z), puffs: [...haze(t(f)), ...burst(gR(6.5, 11), f, s.a + 8)],
      people: [walker("doss", 3.4, y, z, 1.1, tt, "set", { side: { phase: (tt * 1.0) % 1, mirror: false, stride: 0.7, carry: collar } }), lying("w2", Rg(fx, fy, z), -1, "nervous", { lieUp: up, eyes: 0 })],
      cam: { pos: Rg(x - 0.6, TOP + 1.5, -4.3), look: Rg(x - 0.72, y + 0.55, z), fov: 50, roll: -0.04 + 0.06 * smooth(tt) },
      subjects: [["Doss", Rg(x, y + 1.4, z), 0.3]] }; },
  // ...tied him into a rope sling...: at the rim, the man up on one knee with the rope round his chest and under his
  // legs, Doss beside him pulling the knot tight
  tie: (s, f) => { const m = gR(1.12, 0.95), d = gR(1.86, 1.0), knot: V3 = add(m, 0, 0.66, -0.07), wig = 0.035 * Math.sin(t(f - s.a) * 14);
    return { light: "battle", dof: 0.6, focus: add(m, 0.3, 0.8, 0), closeup: true, puffs: haze(t(f)), rope: [STUMP_TIE, Rg(-0.1, TOP + 0.1, 1.6), Rg(0.7, TOP + 0.12, 0.95), add(knot, -0.02, -0.02, -0.02)], noTie: true,
      people: [P("w2", m, "nervous", -1, { mode: "kneel", harness: true }), P("doss", d, "set", 1, { mode: "kneel", hw: [add(knot, 0.07, 0.03 + wig, 0), add(knot, 0.15, -0.1 - wig, 0)] })],
      cam: mv(s, f, { pos: Rg(1.95, TOP + 1.35, -2.7), look: Rg(1.5, TOP + 0.6, 0.95), fov: 46, roll: 0.05 }, { pos: Rg(1.75, TOP + 1.3, -2.5), look: Rg(1.5, TOP + 0.58, 0.95), fov: 46, roll: -0.02 }),
      subjects: [["the man in the sling", add(m, 0, 1.0, 0), 0.25], ["Doss", add(d, 0, 1.0, 0), 0.25]] }; },
  // ...and lowered him down the cliff.: from out in the air, along the face: Doss on the rim paying the rope out through
  // his hands, the man in the sling going down the rock below him, the drop falling away under them
  lower: (s, f) => { const u = smooth((f - s.a) / Math.max(1, s.b - s.a)), ky = -0.95 - 0.45 * u, pay = 0.09 * Math.sin(t(f - s.a) * 6);
    return { light: "battle", dof: 0.15, focus: Rg(OVER[0], -0.6, -0.4), rope: ropeHeld(ky, pay), ropeNoShadow: true,
      people: [P("doss", DR, "set", 0, { hw: grip(pay) }), slung("w2", 742, ky)],
      cam: mv(s, f, { pos: Rg(-7.6, -1.0, -7.4), look: Rg(1.35, -1.42, -0.5), fov: 48, roll: -0.04 }, { pos: Rg(-7.2, -1.3, -7.8), look: Rg(1.35, -1.5, -0.5), fov: 48, roll: 0.03 }),
      subjects: [["the man on the rope", Rg(OVER[0], ky - 0.45, -1.36), 0.5], ["Doss", add(DR, 0, 1.4, 0), 0.3]] }; },
  // Alone.: pulling up and back from him: one man on the rim with the rope, the smoke, nobody else (he stays big enough to read)
  alone: (s, f) => ({ light: "battle", dof: 0, focus: add(DR, 0, 1.0, 0), puffs: haze(t(f)), rope: ropeHeld(-4), people: [P("doss", DR, "set", 0, { hw: grip() })],
    cam: mv(s, f, { pos: Rg(2.3, TOP + 2.2, -3.4), look: add(DR, 0, 0.75, 0.3), fov: 50, roll: 0.05 }, { pos: Rg(3.0, TOP + 3.4, -4.9), look: add(DR, 0, 0.62, 0.5), fov: 50, roll: -0.02 }),
    subjects: [["Doss", add(DR, 0, 1.4, 0), 0.3]] }),
  // And every time, he prayed the same thing: he is down on one knee beside the rope, eyes shut, his hands together
  pray: (s, f) => ({ light: "battle", dof: 0.8, focus: add(DKN, 0, 1.0, 0), closeup: true, puffs: haze(t(f)), rope: ropeTied(-9), noTie: true,
    people: [P("doss", DKN, "pray", 0, { mode: "kneel2", hw: [add(DKN, 0.05, 0.56, -0.14), add(DKN, -0.05, 0.56, -0.14)], eyes: 1 })],
    cam: mv(s, f, { pos: Rg(1.75, TOP + 1.3, -2.5), look: add(DKN, -0.28, 0.76, 0), fov: 42, roll: -0.05 }, { pos: Rg(1.9, TOP + 1.25, -2.15), look: add(DKN, -0.28, 0.76, 0), fov: 42, roll: 0.02 }),
    subjects: [["Doss", add(DKN, 0, 1.0, 0), 0.25]] }),
  // Lord, help me get one more.: back on his feet over the rope, hauling it up hand over hand
  onemore: (s, f) => { const tt = t(f - s.a), haul = 0.1 * Math.sin(tt * 7);
    return { light: "battle", dof: 0.7, focus: add(DR, 0, 1.4, 0), closeup: true, puffs: [...haze(t(f)), ...burst(gR(7, 17), f, W(12, "one"))], rope: ropeHeld(-8 + 5 * clamp01(tt / 1.6), haul),
      people: [P("doss", DR, "set", 0, { hw: grip(haul) })],
      cam: kick(orbit(s, f, add(DR, 0, 1.02, 0), [-22, -4], [4.1, 3.8], [-0.3, -0.2], 44, [-0.04, 0.05]), f, W(12, "one"), 0.8),
      subjects: [["Doss", add(DR, 0, 1.4, 0), 0.25]] }; },
  // Hours later, they were all down.: dusk at the foot of the face: the men he lowered lying safe, the aid men with them, the rope hanging empty
  alldown: (s, f) => ({ light: "battledusk", dof: 0.2, focus: Rg(2.2, -CLIFF + 0.8, -3.6), rope: ropeTied(-CLIFF + 1.2), noTie: true,
    people: [lying("w1", gR(3.4, -2.7), 1), lying("w3", gR(0.9, -3.9), -1), lying("w4", gR(3.5, -5.2), 1, "nervous", { eyes: 0 }), P("aid1", gR(3.95, -3.5), "smile", -1, { mode: "kneel" })],
    cam: kick(mv(s, f, { pos: Rg(3.0, -CLIFF + 3.4, -10.6), look: Rg(2.3, -CLIFF + 0.1, -3.4), fov: 56, roll: 0.05 }, { pos: Rg(2.6, -CLIFF + 3.0, -10.1), look: Rg(2.3, -CLIFF + 0.2, -3.4), fov: 56, roll: -0.03 }), f, W(13, "all"), 0.6),
    subjects: [["the aid man", add(gR(3.95, -3.5), 0, 1.0, 0), 0.3]] }),
  // And one of the men he saved on Okinawa...: back on the plateau: an officer lying with his shoulders lifted on Doss's
  // arm, Doss down on one knee at his head
  saved: (s, f) => ({ light: "battle", dof: 0.4, focus: add(DGL, 0, 0.9, 0), puffs: haze(t(f)),
    people: [lying("glover", GLF, -1, "nervous", { lieUp: GUP, eyes: 0 }), P("doss", DGL, "set", 1, { mode: "kneel", hw: [GCOL] })],
    cam: mv(s, f, { pos: Rg(3.0, TOP + 1.75, -1.3), look: Rg(2.5, 0.42, 3.7), fov: 48, roll: 0.05 }, { pos: Rg(2.6, TOP + 1.65, -1.0), look: Rg(2.5, 0.42, 3.7), fov: 48, roll: -0.03 }),
    subjects: [["Doss", add(DGL, 0, 1.0, 0), 0.25]] }),
  // ...was Captain Glover.: snap in on the captain's face (he is up on one knee: the bars on his helmet say officer)
  glover2: (s, f) => ({ light: "battle", dof: 0.9, focus: add(GK, 0, 1.0, 0), closeup: true, puffs: haze(t(f)), people: [P("glover", GK, "smile", 0, { mode: "kneel" })],
    cam: kick(snap(add(GK, 0.3, 1.25, -2.4), add(GK, 0, 1.04, 0), f, s.a, { fov: 44, roll: -0.05 }, 1.5, 6), f, W(14, "glover"), 0.8), subjects: [["Captain Glover", add(GK, 0, 1.0, 0), 0.25]] }),
  // That October, President Truman...: the White House lawn: the President holding the medal up by its ribbon, Doss facing him
  truman: (s, f) => { const mp: V3 = add(TR, -0.26, 1.24, -0.12);
    return { light: "lawn", dof: 0.3, focus: add(L3(TR, DD, 0.5), 0, 1.4, 0), shadowR: 90, medal: mp,
      people: [P("truman", TR, "smile", 1, { hw: [add(mp, 0.0, 0.14, 0.02)] }), P("dossd", DD, "smile", -1)],
      cam: mv(s, f, { pos: add(gL(0.5, -2.5), 0, 1.6, 0), look: add(gL(0, 3), 0, 1.12, 0), fov: 46, roll: 0.03 }, { pos: add(gL(0.1, -2.0), 0, 1.6, 0), look: add(gL(0, 3), 0, 1.12, 0), fov: 46, roll: -0.02 }),
      subjects: [["President Truman", add(TR, 0, 1.4, 0), 0.25], ["Doss", add(DD, 0, 1.4, 0), 0.25]] }; },
  // ...gave him the Medal of Honor.: close: the President hangs the ribbon round Doss's neck with both hands, then lets go
  medal: (s, f) => { const k = smooth((f - s.a) / 12), on = W(15, "medal"), mp = L3(add(TR2, -0.3, 1.26, -0.12), MEDAL, k), go = f >= on + 6;
    return { light: "lawn", dof: 0.6, focus: MEDAL, medal: mp,
      people: [P("truman", TR2, "smile_closed", 1, { hw: go ? undefined : [add(mp, 0.085, 0.13, 0.02), add(mp, -0.06, 0.13, 0.02)] }), P("dossd", DD, "smile", -1)],
      cam: kick(mv(s, f, { pos: add(gL(0.05, -0.7), 0, 1.5, 0), look: add(gL(-0.12, 3), 0, 1.19, 0), fov: 46, roll: -0.04 }, { pos: add(gL(-0.15, -0.4), 0, 1.47, 0), look: add(gL(-0.12, 3), 0, 1.19, 0), fov: 46, roll: 0.03 }), f, on, 0.9),
      subjects: [["the medal", add(MEDAL, 0, -0.1, 0), 0.14], ["Doss", add(DD, 0, 1.4, 0), 0.25], ["President Truman", add(TR2, 0, 1.4, 0), 0.25]] }; },
  // The first ever given to a conscientious objector.: Doss, the medal on his chest above the captions, the camera turning round him
  first: (s, f) => ({ light: "lawn", dof: 0.8, focus: add(DD, 0, 1.4, 0), medal: MEDAL, closeup: true, people: [P("dossd", DD, "smile", 0)],
    cam: orbit(s, f, add(DD, 0, 0.98, 0), [-20, 16], [3.0, 2.7], [0.35, 0.45], 46, [0.05, -0.04]), subjects: [["Doss", add(DD, 0, 1.4, 0), 0.25], ["the medal", add(MEDAL, 0, -0.1, 0), 0.14]] }),
  // But here's the twist.: dusk, the face from the ledge, the rope hanging empty
  twist: (s, f) => ({ light: "battledusk", dof: 0, focus: Rg(OVER[0], -5, -1.2), rope: ropeTied(-CLIFF + 1.0), noTie: true, ropeNoShadow: true,
    cam: kick(mv(s, f, { pos: Rg(5.6, -CLIFF + 1.4, -9.4), look: Rg(1.5, -6.4, -0.6), fov: 56, roll: 0.06 }, { pos: Rg(4.6, -CLIFF + 2.6, -8.6), look: Rg(1.5, -4.2, -0.6), fov: 54, roll: -0.03 }), f, W(17, "twist"), 0.8),
    subjects: [["the rope", Rg(OVER[0], -5, -1.22), 0.4]] }),
  // Nobody knows how many men he really saved.: the empty plateau at dusk, sliding across where they lay
  howmany: (s, f) => ({ light: "battledusk", dof: 0, focus: Rg(0, 0.3, 7), puffs: haze(t(f)).map((p) => ({ ...p, c: [0.3, 0.26, 0.3] as [number, number, number] })), rope: ropeTied(-3),
    cam: mv(s, f, { pos: Rg(3.4, TOP + 2.6, -3.4), look: Rg(0.6, 0.4, 6.5), fov: 56, roll: 0.05 }, { pos: Rg(-1.8, TOP + 3.4, -3.8), look: Rg(-0.4, 0.3, 7.2), fov: 54, roll: -0.03 }),
    subjects: [["the empty plateau", Rg(0, 0.3, 7), 1.5]] }),
  // The Army said 100.: the office again: the major holds the report up
  hundred: (s, f) => { const hand = add(MAJ, -0.42, 1.38, -0.2);
    return { light: "office", dof: 0.4, focus: head(MAJ), key: OKEY, cards: [{ kind: "form", p: add(hand, 0, 0.14, -0.03), spin: 0.06, s: 1 }],
      people: [P("major", MAJ, "grin", 1, { hw: [hand] }), P("dossd", DOF, "smile", -1)],
      cam: kick(mv(s, f, { pos: Rm(0.5, 1.65, -3.1), look: Rm(0.22, 1.3, 2.4), fov: 50, roll: -0.04 }, { pos: Rm(0.3, 1.6, -2.8), look: Rm(0.22, 1.28, 2.4), fov: 50, roll: 0.03 }), f, W(18, "100"), 0.9),
      subjects: [["the major", head(MAJ), 0.25], ["Doss", head(DOF), 0.25]] }; },
  // Doss said 50.: close on Doss, shaking his head
  fifty: (s, f) => ({ light: "office", dof: 0.9, focus: head(DOF), key: OKEY, closeup: true, people: [P("dossd", DOF, "smile_closed", Math.sin(t(f - s.a) * 8) > 0 ? 1 : -1, { headTilt: 0.05 * Math.sin(t(f - s.a) * 8) })],
    cam: kick(snap(add(DOF, 0.4, 1.38, -2.7), add(DOF, 0, 1.2, 0), f, s.a, { fov: 44, roll: 0.05 }, 1.5, 6), f, W(18, "50"), 0.9), subjects: [["Doss", head(DOF), 0.25]] }),
  // So they split the difference...: the two of them across the desk, the form between them
  split: (s, f) => ({ light: "office", dof: 0.4, focus: add(FORM, 0, 0.4, 0), key: OKEY, cards: [{ kind: "form", p: FORM, spin: 0.1, s: 1, flat: true }],
    people: [P("major", MAJ, "smile", 1), P("dossd", DOF, "smile", -1)],
    cam: orbit(s, f, Rm(0.12, 1.28, 2.4), [10, -8], [5.7, 5.4], [0.45, 0.35], 50, [0.04, -0.03]), subjects: [["the major", head(MAJ), 0.25], ["Doss", head(DOF), 0.25]] }),
  // ...and wrote down 75.: down on the desk: the major's hand writing on the form
  wrote: (s, f) => { const wr = 0.03 * Math.sin(t(f - s.a) * 16);
    return { light: "office", dof: 0.6, focus: FORM, key: OKEY, cards: [{ kind: "form", p: FORM, spin: 0.1, s: 1, flat: true }],
      people: [P("major", MAJ, "smile_closed", 1, { hw: [add(FORM, 0.06 + wr, 0.06, 0.06)] })],
      cam: kick(mv(s, f, { pos: Rm(DESK[0] - 0.5, 2.05, DESK[2] - 2.9), look: add(FORM, 0.14, 0.72, 0.4), fov: 46, roll: -0.05 }, { pos: Rm(DESK[0] - 0.35, 2.0, DESK[2] - 2.6), look: add(FORM, 0.14, 0.72, 0.4), fov: 46, roll: 0.03 }), f, W(19, "75"), 1.1),
      subjects: [["the major", head(MAJ), 0.25]] }; },
  // So... who do you believe?: dusk on the ridge: Doss on his feet at the rim, the camera coming round him from below
  believe: (s, f) => ({ light: "battledusk", dof: 0.6, focus: head(DS), puffs: haze(t(f)).map((p) => ({ ...p, c: [0.3, 0.26, 0.3] as [number, number, number] })), people: [P("doss", DS, "set", 0)],
    cam: orbit(s, f, add(DS, 0, 1.2, 0), [-24, 6], [4.6, 3.8], [-0.4, -0.2], 48, [-0.05, 0.03]), subjects: [["Doss", head(DS), 0.25]] }),
  // The Army, or the man who was there?: close on him
  there: (s, f) => ({ light: "battledusk", dof: 0.9, focus: head(DS), closeup: true, puffs: haze(t(f)).map((p) => ({ ...p, c: [0.3, 0.26, 0.3] as [number, number, number] })), people: [P("doss", DS, "smile", 0)],
    cam: kick(snap(add(DS, -0.4, 1.32, -2.9), add(DS, 0, 1.2, 0), f, s.a, { fov: 44, roll: 0.05 }, 1.5, 6), f, W(20, "man"), 0.6), subjects: [["Doss", head(DS), 0.25]] }),
  // loop: back to the opening frame. The subscribe card plays here: Doss is held right of centre (clear of the Shorts
  // buttons) and seen from low down, so the mascot's spot on the left is open sky, not ground he would seem to stand on
  end: (s, f) => { const st = hookSt(0), c0 = st.cam, hold: Cam = { ...c0, pos: add(c0.pos, 0.35, -0.25, -1.3), look: add(c0.look, 0.34, 0.2, 0) }, back = f >= s.b - 10;
    return { ...st, puffs: haze(t(f)), people: [P("doss", DR, back ? "set" : "smile", 0, { hw: grip() })], cam: !back ? move({ ...hold, pos: add(hold.pos, 0.3, 0.05, -0.4) }, hold, f, s.a, s.a + 20, smooth, 0) : move(hold, c0, f, s.b - 10, s.b - 3, smooth, 0) }; },
};

/** every shot is hand-held: a slow sway on top of its move (not the loop frames) */
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, loop = s.g === "hook" ? clamp01(f / 20) : s.g === "end" ? clamp01((TOTAL - 3 - f) / 20) : 1, sw = SHAKE.sway * 0.0032 * Math.min(d, 60) * loop;
  return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
/** a sideways blur on the cuts that whip */
const WHIP = new Set(["cliff", "doss", "army", "hated", "shoes", "discharge", "glover", "okinawa", "okinawa2", "height", "top", "climb", "left", "fire", "lower", "alldown", "truman", "twist", "hundred", "believe"]);
export const whipAt = (s: ShotDef, f: number) => (WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0);

// ---------------- name tags and stamps (Shorts: nothing important above y = 19 %) ----------------
export type Item = { key: string; kind: "stamp" | "pill" | "call"; text: string; sub?: string; f0: number; f1: number; y: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const DARK = "#2f2a3a", RED = "#e0332e", GREEN = "#2f9a57", GOLD = "#ffd166";
export const ITEMS = (): Item[] => ([
  { key: "nogun", kind: "stamp", text: "NO GUN", f0: W(0, "refused"), f1: B("hook"), y: 21, rot: -4, bg: RED, fg: "#ffffff", size: 150 },
  // said by the voice at the same moment: this stamp stands in the caption's place (CAPTION_MUTE), never above it
  { key: "75", kind: "stamp", text: "75 MEN", f0: W(0, "75"), f1: W(0, "off"), y: 65.5, rot: -2, bg: GREEN, fg: "#ffffff", size: 150 },
  { key: "name", kind: "pill", text: "DESMOND DOSS", sub: "Lynchburg, Virginia", f0: W(1, "desmond"), f1: B("doss"), y: 22, size: 84 },
  { key: "1942", kind: "stamp", text: "1942", f0: W(2, "1942"), f1: W(2, "medic") - 1, y: 25, rot: -4, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "medic", kind: "stamp", text: "MEDIC", f0: W(2, "medic"), f1: B("army"), y: 25, rot: 4, bg: RED, fg: "#ffffff", size: 150 },
  { key: "noweapon", kind: "stamp", text: "NO WEAPON", f0: W(2, "never"), f1: B("weapon"), y: 25, rot: -4, bg: RED, fg: "#ffffff", size: 130 },
  { key: "disch", kind: "stamp", text: "DISCHARGE?", f0: W(4, "discharged"), f1: B("discharge"), y: 21.5, rot: 4, bg: RED, fg: "#ffffff", size: 120 },
  { key: "glover", kind: "pill", text: "CAPT. JACK GLOVER", sub: "his commanding officer", f0: W(5, "jack"), f1: B("glover"), y: 22, size: 76 },
  { key: "transfer", kind: "stamp", text: "TRANSFER HIM", f0: W(5, "transferred"), f1: B("transfer"), y: 25, rot: -4, bg: DARK, fg: "#ffffff", size: 110 },
  { key: "oki", kind: "pill", text: "OKINAWA", sub: "May 1945", f0: W(6, "okinawa"), f1: B("okinawa2"), y: 47, size: 96 },
  { key: "400", kind: "stamp", text: "400 FEET", f0: W(7, "400-foot"), f1: B("height"), y: 25, rot: 4, bg: DARK, fg: "#ffffff", size: 140 },
  { key: "hack", kind: "stamp", text: "HACKSAW RIDGE", f0: W(7, "hacksaw"), f1: B("hacksaw"), y: 27, rot: -3, bg: DARK, fg: "#ffffff", size: 104 },
  { key: "retreat", kind: "stamp", text: "RETREAT!", f0: W(8, "retreat"), f1: B("retreat"), y: 25, rot: -4, bg: RED, fg: "#ffffff", size: 140 },
  { key: "75w", kind: "stamp", text: "75 WOUNDED", f0: W(10, "75"), f1: B("left"), y: 25, rot: 4, bg: RED, fg: "#ffffff", size: 120 },
  { key: "1medic", kind: "stamp", text: "1 MEDIC", f0: W(10, "one"), f1: W(10, "doss") - 3, y: 21, rot: -4, bg: DARK, fg: "#ffffff", size: 140 },
  { key: "stayed", kind: "stamp", text: "HE STAYED", f0: W(10, "doss"), f1: B("medic"), y: 65.5, rot: 3, bg: GREEN, fg: "#ffffff", size: 130 },
  { key: "alone", kind: "stamp", text: "ALONE", f0: W(11, "alone"), f1: B("alone"), y: 22, rot: -4, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "alldown", kind: "stamp", text: "ALL DOWN", f0: W(13, "all"), f1: B("alldown"), y: 25, rot: 4, bg: GREEN, fg: "#ffffff", size: 140 },
  { key: "glover2", kind: "pill", text: "CAPT. JACK GLOVER", sub: "who tried to transfer him", f0: W(14, "captain"), f1: B("glover2"), y: 22, size: 76 },
  { key: "wh", kind: "pill", text: "THE WHITE HOUSE", sub: "October 12, 1945", f0: W(15, "october"), f1: B("truman"), y: 21, size: 80 },
  { key: "moh", kind: "stamp", text: "MEDAL OF HONOR", f0: W(15, "medal"), f1: B("medal"), y: 20.5, rot: -3, bg: "#2a5aa8", fg: "#ffffff", size: 100 },
  { key: "100", kind: "stamp", text: "ARMY: 100", f0: W(18, "100"), f1: B("hundred"), y: 25, rot: 4, bg: DARK, fg: "#ffffff", size: 130 },
  { key: "50", kind: "stamp", text: "DOSS: 50", f0: W(18, "50"), f1: B("fifty"), y: 65.5, rot: -3, bg: GREEN, fg: "#ffffff", size: 130 },
  { key: "75f", kind: "stamp", text: "75", f0: W(19, "75"), f1: B("wrote"), y: 23, rot: -4, bg: RED, fg: "#ffffff", size: 180 },
] as Item[]).filter((i) => i.f1 > i.f0)
  // every label fits the 1080 px frame with a margin, at its largest pop-in size
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
/** caption words that a label says at the same moment in the same place are left out of the captions: [first frame, end frame) of the words' onsets.
 *  Rule (Daniel, Dec 4): the same words never appear twice on screen. A gold callout that only repeats the caption is not made at all. */
export const CAPTION_MUTE: [number, number][] = [[W(0, "75"), W(0, "off")], [W(10, "doss"), W(10, "stayed") + 1], [W(11, "alone"), W(11, "alone") + 1], [W(18, "50"), W(18, "50") + 1]];
void Wn; void expo; void Lw; void Cp; void NET; void SIT; void head;
