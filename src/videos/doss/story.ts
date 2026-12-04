// The Desmond Doss Short: every shot's camera, cast and props, frame by frame (house moving camera: nothing is still).
// Cuts come from the narration (timeline.ts), so re-timing the voice re-times the shots. Sets are in place.ts; inside
// each, cameras sit on the -z side looking toward +z (world +x is screen LEFT). On the ridge that means the camera is out
// in the air beyond the rim looking in, or down on the ledge looking up the face.
// Non-graphic throughout: nobody is shown hurt. The wounded lie still or sit; no blood, no fighting, no enemy on screen.
import { Expr } from "../bridge/toon";
import { V3, FPS, Rg, Cp, Rm, Lw, CLIFF, ridgeY, campY, lawnY, STUMP, OVER, NET, DESK } from "./place";
import { SEG_TIMES, TOTAL, VOICE_END, wordAt, words } from "./timeline";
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
  ["believe", A(20)], ["there", Wn(20, "the", 1) - 2], ["end", VOICE_END],
];
export const SHOTS: ShotDef[] = CUTS.map(([g, a], i) => ({ id: i + 1, g, a, b: i === CUTS.length - 1 ? TOTAL : CUTS[i + 1][1], k: "3d" as const }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type Ride = { pose: number; mirror: boolean; tilt?: number };
export type Person3 = { who: string; p: V3; expr: Expr; look?: number; headTilt?: number; facing?: -1 | 0 | 1; wave?: number; low?: boolean; extra?: boolean;
  march?: number; hw?: V3[]; s?: number; tilt?: number; mode?: "stand" | "sit";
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
  rope?: V3[];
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
  const e = f - f0, s = (e % 2 ? -1 : 1) * k * (1 - e / 7), d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]);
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
/** someone lying on the ground at their feet point (the card is turned on its side, so it sits a body's half-width up) */
const lying = (who: string, p: V3, lie: 1 | -1, expr: Expr = "neutral"): Person3 => ({ who, p: add(p, 0, 0.27, 0), expr, lie, look: 0 });

// ---------------- the rope ----------------
const TOP = ridgeY(OVER[0], 0.3);
/** where Doss kneels at the rim, and his hands on the rope */
const D0: V3 = gR(0.45, 1.0), HAND: V3 = add(D0, 0.36, 0.42, -0.16), HAND2: V3 = add(D0, 0.1, 0.46, -0.14);
const STUMP_TIE: V3 = [STUMP[0] + 0.1, ridgeY(STUMP[0], STUMP[2]) + 0.36, STUMP[2] - 0.3];
/** the rope from the stump, through his hands if he holds it, over the rim and down the face to `end` (a height) */
const ropeTo = (hand: V3 | null, end: number): V3[] => [STUMP_TIE, ...(hand ? [hand] : []), Rg(OVER[0], TOP + 0.42, 0.22), Rg(OVER[0], TOP + 0.08, -1.2), Rg(OVER[0], Math.min(end, TOP - 0.1), -1.22)];
/** the man in the sling at the rope's end (a seated card hanging on it) */
const slung = (who: string, end: number, expr: Expr = "nervous"): Person3 => P(who, Rg(OVER[0], end - 0.62, -1.3), expr, 0, { mode: "sit", air: true, extra: true });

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

/** frame 0: Doss kneeling at the rim with the rope in his hands, seen from out in the air: big, three-quarter, the plateau and its smoke behind */
function hookSt(f: number): St3 {
  const c0: Cam = { pos: Rg(1.5, TOP + 0.9, -2.0), look: add(D0, 0.1, 0.76, 0), fov: 42, roll: 0.03 };
  return { light: "battle", dof: 0.5, focus: add(D0, 0, SIT, 0), closeup: true, rope: ropeTo(HAND, -3.2), puffs: haze(t(f)),
    people: [P("doss", D0, "stern", 0, { mode: "sit", hw: [HAND, HAND2] })],
    cam: move(c0, { ...c0, pos: L3(c0.pos, c0.look, 0.05) }, f, 0, 16, smooth, 0), subjects: [["Doss", add(D0, 0, SIT, 0), 0.3]] };
}
/** the ledge under the rope: the two aid men waiting with their arms up */
const AID1 = gR(0.7, -2.3), AID2 = gR(2.4, -2.6);
const aidMen = (up: boolean): Person3[] => [P("aid1", AID1, up ? "nervous" : "relief_open", -1, { extra: true, hw: up ? [add(AID1, 0.35, 1.95, 0.2), add(AID1, -0.05, 1.9, 0.2)] : undefined }), P("aid2", AID2, up ? "nervous" : "relief", 1, { extra: true, hw: up ? [add(AID2, -0.35, 1.95, 0.2), add(AID2, 0.05, 1.9, 0.2)] : undefined })];
/** Doss standing at the very rim, paying the rope out hand over hand (seen from below) */
const RIM: V3 = gR(0.5, 0.42), RIMH: V3 = add(RIM, 0.4, 1.0, -0.2);
const payOut = (expr: Expr = "stern"): Person3 => P("doss", RIM, expr, 1, { hw: [RIMH, add(RIMH, -0.22, 0.12, 0)], extra: true });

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
const WOUNDED = (): Person3[] => [lying("w1", gR(0.9, 4.4), 1), lying("w2", gR(-0.4, 6.2), -1, "nervous"), lying("w3", gR(2.6, 7.6), 1), lying("w4", gR(-2.4, 8.6), -1), lying("w5", gR(1.4, 10.4), 1, "nervous"), P("w6", gR(-1.3, 10.8), "nervous", 1, { mode: "sit", extra: true })];
const DS: V3 = gR(0.3, 2.6);
const GLV: V3 = gR(2.4, 3.4), DGL: V3 = gR(3.6, 3.9);
// the lawn: the President and Doss
const TR: V3 = gL(0.5, 3.0), DD: V3 = gL(-0.5, 3.0), MEDAL: V3 = add(DD, 0, 1.05, -0.07);

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // This soldier refused to touch a gun...: Doss at the rim, the rope in his hands (frame 0 = frames 1..16: a creep)
  hook: (s, f) => hookSt(f),
  // ...and then saved 75 men off a single cliff.: from the ledge, a man in the sling coming down the face; the camera follows him down to the waiting hands
  cliff: (s, f) => { const u = smooth((f - s.a) / Math.max(1, s.b - s.a)), y = -5.7 - 1.7 * u;
    // the rim (and Doss on it) stays above the frame: everyone in shot is whole, from the first frame to the last
    return { light: "battle", dof: 0.3, focus: Rg(OVER[0], y, -1.2), rope: ropeTo(RIMH, y), people: [slung("w1", y), ...aidMen(true)],
      cam: kick(mv(s, f, { pos: Rg(3.2, -8.0, -7.9), look: Rg(1.5, -8.3, -1.0), fov: 50, roll: 0.05 }, { pos: Rg(2.5, -8.5, -7.1), look: Rg(1.5, -8.6, -1.0), fov: 50, roll: -0.03 }), f, W(0, "75"), 0.8),
      subjects: [["the man on the rope", Rg(OVER[0], y, -1.3), 0.5]] }; },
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
    people: [P("dossc", DK, "smile_closed", 0, { mode: "sit", hw: PRAY }), P("bully1", B1, "laugh", 1, { wave: f < s.a + 14 ? 1 : undefined }), P("bully2", B2, "grin", 1, { wave: f >= s.a + 10 ? 1 : undefined })],
    cam: kick(kick(mv(s, f, { pos: Rm(-0.2, 1.75, -4.5), look: Rm(-0.33, 1.05, 2.3), fov: 58, roll: 0.05 }, { pos: Rm(-0.4, 1.5, -3.7), look: Rm(-0.35, 0.98, 2.3), fov: 58, roll: -0.03 }), f, s.a + 19, 0.6), f, s.a + 30, 0.6),
    subjects: [["Doss", add(DK, 0, SIT, 0), 0.25]] }),
  // His officers tried to get him discharged.: the orderly office: the major brings his hand down on the form; Doss stands his ground
  discharge: (s, f) => { const slam = clamp01((f - W(4, "discharged")) / 4), hy = 1.25 - 0.4 * slam;
    return { light: "office", dof: 0.3, focus: add(FORM, 0, 0.3, 0), key: OKEY, cards: [{ kind: "form", p: FORM, spin: 0.1, s: 1, flat: true }],
      people: [P("major", MAJ, "stern", 1, { hw: [add(FORM, 0.05, hy - 0.835, 0.2)] }), P("dossc", DOF, "stern", -1)],
      cam: kick(mv(s, f, { pos: Rm(-0.1, 1.7, -3.0), look: Rm(0.3, 1.3, 2.4), fov: 50, roll: 0.04 }, { pos: Rm(0.2, 1.6, -2.5), look: Rm(0.3, 1.28, 2.4), fov: 50, roll: -0.03 }), f, W(4, "discharged") + 3, 0.9),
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
  height: (s, f) => { const tt = t(f - s.a), men: [string, number, number][] = [["gi1", -30.5, -131], ["gi2", -27.6, -127.5], ["gi3", -32.6, -124], ["gi4", -29.4, -120.5]];
    return { light: "battle", dof: 0, focus: Rg(-6, -8, 0), shadowR: 320, puffs: [...column(gR(-18, 20), t(f), 12, 6), ...column(gR(22, 30), t(f) + 1.2, 13, 6)],
      people: men.map(([w, x, z], i) => P(w, gR(x + 0.25 * tt, z + 1.0 * tt), "stern", 0, { march: (tt * 1.5 + i * 0.3) % 1, heading: 0, extra: true })),
      cam: kick(mv(s, f, { pos: add(gR(-34, -150), 0, 4, 0), look: Rg(-10, -34, 0), fov: 58, roll: -0.05 }, { pos: add(gR(-29, -140), 0, 6.5, 0), look: Rg(-6, -16, 0), fov: 54, roll: 0.03 }), f, W(7, "400-foot"), 0.8),
      subjects: [["the ridge", Rg(-6, -5, -0.6), 30]] }; },
  // ...the soldiers called Hacksaw Ridge.: the saw-tooth rim against the smoke, sliding along it from the ledge
  hacksaw: (s, f) => ({ light: "battle", dof: 0, focus: Rg(22, 0.6, 0.5), puffs: haze(t(f)),
    cam: kick(mv(s, f, { pos: Rg(-2, -CLIFF + 1.6, -8.5), look: Rg(24, 0.2, 0.5), fov: 48, roll: 0.07 }, { pos: Rg(3, -CLIFF + 1.9, -7.8), look: Rg(27, 0.5, 0.5), fov: 46, roll: 0.02 }), f, W(7, "hacksaw"), 0.9),
    subjects: [["the rim", Rg(24, 0.5, -0.8), 3]] }),
  // At the top, the fire was so heavy...: on the plateau, three riflemen flat behind nothing, shells walking toward them
  top: (s, f) => { const a = gR(-0.7, 6.0), b = gR(0.35, 7.2), c = gR(1.4, 6.3);
    return { light: "battle", dof: 0.3, focus: add(b, 0, SIT, 0), puffs: [...haze(t(f)), ...burst(gR(-4, 15), f, s.a + 6), ...burst(gR(5, 17), f, W(8, "fire")), ...burst(gR(0.5, 14), f, W(8, "heavy"))],
      people: [P("gi4", a, "nervous", 1, { mode: "sit" }), P("gi5", b, "shock", 0, { mode: "sit" }), P("gi6", c, "nervous", -1, { mode: "sit" })],
      cam: kick(kick(kick(mv(s, f, { pos: Rg(0.7, TOP + 0.75, 0.75), look: add(b, 0, 0.6, 0), fov: 60, roll: -0.06 }, { pos: Rg(0.25, TOP + 0.7, 1.2), look: add(b, 0, 0.6, 0), fov: 58, roll: 0.05 }), f, s.a + 6, 0.8), f, W(8, "fire"), 1), f, W(8, "heavy"), 1.2),
      subjects: [["the riflemen", add(b, 0, SIT, 0), 0.3]] }; },
  // ...that the order came down: retreat.: a lieutenant up on one knee, shouting, his arm sweeping them back toward the rim
  retreat: (s, f) => { const p = gR(0.2, 4.1);
    return { light: "battle", dof: 0.7, focus: add(p, 0, SIT, 0), closeup: true, puffs: [...haze(t(f)), ...burst(gR(-5, 16), f, s.a + 2), ...burst(gR(4, 14), f, W(8, "retreat") - 2)],
      people: [P("lt", p, "shock", 0, { mode: "sit", hw: [add(p, 0.5, 1.1 + 0.08 * Math.sin(t(f) * 10), -0.1)] })],
      cam: kick(snap(add(p, 0.5, 0.95, -2.9), add(p, 0, 0.7, 0), f, s.a, { fov: 46, roll: 0.06 }, 1.5, 6), f, W(8, "retreat"), 1.1),
      subjects: [["the lieutenant", add(p, 0, SIT, 0), 0.25]] }; },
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
    return { light: "battle", dof: 0.8, focus: head(DS), closeup: true, puffs: [...haze(t(f)), ...burst(gR(6, 18), f, W(10, "stayed") - 3)], people: [P("doss", DS, f < turn ? "nervous" : "stern", 0)],
      cam: kick(f < turn ? snap(add(DS, 0.45, 1.4, -3.7), add(DS, 0, 1.34, 0), f, s.a, { fov: 44, roll: -0.05 }, 1.5, 6) : mix(full({ pos: add(DS, 0.45, 1.4, -3.7), look: add(DS, 0, 1.34, 0), fov: 44, roll: -0.05 }), full({ pos: add(DS, -0.9, 0.75, -3.0), look: add(DS, 0, 1.16, 0), fov: 46, roll: 0.05 }), u), f, W(10, "stayed"), 1),
      subjects: [["Doss", head(DS), 0.25]] }; },
  // With no weapon, under fire...: he is down beside the nearest man, the ground jumping behind them
  fire: (s, f) => { const m = gR(0.9, 5.3), d = gR(0.05, 6.05);
    return { light: "battle", dof: 0.4, focus: add(d, 0, SIT, 0), puffs: [...haze(t(f)), ...burst(gR(4.5, 14), f, W(11, "under") - 2), ...burst(gR(-4, 16), f, W(11, "fire"))],
      people: [lying("w1", m, 1, "nervous"), P("doss", d, "stern", -1, { mode: "sit", hw: [add(m, -0.75, 0.45, 0.1), add(m, -0.45, 0.45, 0.1)] })],
      cam: kick(kick(mv(s, f, { pos: Rg(0.9, TOP + 0.7, 0.9), look: Rg(0.05, 0.62, 5.8), fov: 54, roll: 0.06 }, { pos: Rg(0.4, TOP + 0.75, 1.2), look: Rg(0.05, 0.62, 5.8), fov: 54, roll: -0.04 }), f, W(11, "under") - 2, 1), f, W(11, "fire"), 1.2),
      subjects: [["Doss", add(d, 0, SIT, 0), 0.25]] }; },
  // ...he dragged each man to the edge...: along the rim, Doss hauling a man by the collar, the camera going with them
  drag: (s, f) => { const tt = t(f - s.a), x = -4.6 + 1.25 * tt, z = 1.7, y = ridgeY(x, z);
    return { light: "battle", dof: 0.3, focus: Rg(x - 0.9, y + 0.8, z), puffs: [...haze(t(f)), ...burst(gR(-9, 19), f, s.a + 8)],
      people: [walker("doss", -4.6, y, z, 1.25, tt, "stern", { side: { phase: (tt * 1.1) % 1, mirror: false, stride: 0.7, carry: Rg(x - 0.62, y + 0.42, z) } }), lying("w2", Rg(x - 2.3, ridgeY(x - 1.4, z), z), -1, "nervous")],
      cam: { pos: Rg(x - 0.5, TOP + 1.25, -3.7), look: Rg(x - 1.0, y + 0.8, z), fov: 54, roll: -0.04 + 0.06 * smooth(tt) },
      subjects: [["Doss", Rg(x, y + 1.45, z), 0.3]] }; },
  // ...tied him into a rope sling...: at the rim, the man sitting up, Doss's hands working the rope round his chest
  tie: (s, f) => { const m = gR(1.5, 0.85), chest = add(m, 0, 0.5, -0.12), wig = 0.03 * Math.sin(t(f - s.a) * 14);
    return { light: "battle", dof: 0.7, focus: chest, closeup: true, puffs: haze(t(f)), rope: [STUMP_TIE, add(chest, -0.2, 0.05 + wig, 0), add(chest, 0.22, -0.02, 0)],
      people: [P("w2", m, "nervous", -1, { mode: "sit" }), P("doss", D0, "stern", 1, { mode: "sit", hw: [add(chest, -0.2, 0.05 + wig, 0), add(chest, -0.32, -0.1 - wig, 0)] })],
      cam: mv(s, f, { pos: Rg(1.9, TOP + 1.05, -2.7), look: Rg(1.05, TOP + 0.62, 0.9), fov: 46, roll: 0.05 }, { pos: Rg(1.65, TOP + 1.0, -2.55), look: Rg(1.05, TOP + 0.6, 0.9), fov: 46, roll: -0.02 }),
      subjects: [["the man in the sling", add(m, 0, SIT, 0), 0.25], ["Doss", add(D0, 0, SIT, 0), 0.25]] }; },
  // ...and lowered him down the cliff.: from the ledge on the other side: the man swings down the face to the waiting hands
  lower: (s, f) => { const u = smooth((f - s.a) / Math.max(1, s.b - s.a)), y = -3.0 - 3.4 * u;
    // close on the man going down: the rim above the frame, the ledge below it
    return { light: "battle", dof: 0.3, focus: Rg(OVER[0], y, -1.2), rope: ropeTo(RIMH, y), people: [slung("w2", y)],
      cam: { pos: Rg(-1.3, y + 0.7, -4.7), look: Rg(1.5, y - 0.1, -1.1), fov: 46, roll: -0.05 + 0.08 * u },
      subjects: [["the man on the rope", Rg(OVER[0], y, -1.3), 0.5]] }; },
  // Alone.: pulling up and away: one man on the rim, the smoke, nobody else
  alone: (s, f) => ({ light: "battle", dof: 0, focus: add(D0, 0, 0.6, 0), puffs: haze(t(f)), rope: ropeTo(HAND, -3), people: [P("doss", D0, "stern", 0, { mode: "sit", hw: [HAND, HAND2] })],
    cam: mv(s, f, { pos: Rg(2.6, TOP + 4.2, -5.2), look: add(D0, 0, 0.6, 0.6), fov: 50, roll: 0.05 }, { pos: Rg(3.4, TOP + 6.4, -7.4), look: add(D0, 0, 0.6, 0.8), fov: 50, roll: -0.02 }),
    subjects: [["Doss", add(D0, 0, SIT, 0), 0.3]] }),
  // And every time, he prayed the same thing: close on him at the rim, eyes shut, the rope still in his hands
  pray: (s, f) => ({ light: "battle", dof: 0.9, focus: add(D0, 0, SIT, 0), closeup: true, puffs: haze(t(f)), rope: ropeTo(HAND, -9), people: [P("doss", D0, "smile_closed", 0, { mode: "sit", hw: [HAND, HAND2], headTilt: -0.08 })],
    cam: mv(s, f, { pos: Rg(-0.5, TOP + 0.95, -1.9), look: add(D0, 0, 0.66, 0), fov: 42, roll: -0.05 }, { pos: Rg(-0.3, TOP + 0.92, -1.6), look: add(D0, 0, 0.66, 0), fov: 42, roll: 0.02 }),
    subjects: [["Doss", add(D0, 0, SIT, 0), 0.25]] }),
  // Lord, help me get one more.: he looks up and hauls the rope back in
  onemore: (s, f) => { const haul = 0.08 * Math.sin(t(f - s.a) * 7);
    return { light: "battle", dof: 0.8, focus: add(D0, 0, SIT, 0), closeup: true, puffs: [...haze(t(f)), ...burst(gR(7, 17), f, W(12, "one"))], rope: ropeTo(add(HAND, 0, haul, 0), -9 + 6 * clamp01(t(f - s.a) / 1.6)),
      people: [P("doss", D0, "stern", 0, { mode: "sit", hw: [add(HAND, 0, haul, 0), add(HAND2, 0, -haul, 0)], headTilt: 0.1 })],
      cam: kick(orbit(s, f, add(D0, 0, 0.84, 0), [-16, 12], [3.5, 3.2], [0.0, 0.1], 44, [-0.04, 0.05]), f, W(12, "one"), 0.8),
      subjects: [["Doss", add(D0, 0, SIT, 0), 0.25]] }; },
  // Hours later, they were all down.: dusk at the foot of the face: the men he lowered, the aid men among them, the rope hanging empty
  alldown: (s, f) => ({ light: "battledusk", dof: 0.2, focus: Rg(2.2, -CLIFF + 0.8, -3.6), rope: ropeTo(null, -CLIFF + 1.2),
    people: [lying("w1", gR(2.9, -2.6), 1), lying("w3", gR(1.2, -3.8), -1), lying("w4", gR(2.9, -5.0), 1, "nervous"), P("aid1", gR(3.75, -3.4), "smile", -1, { mode: "sit" }), P("aid2", gR(1.9, -1.9), "smile", 0)],
    cam: kick(mv(s, f, { pos: Rg(3.0, -CLIFF + 3.2, -10.4), look: Rg(2.45, -CLIFF + 0.2, -3.4), fov: 56, roll: 0.05 }, { pos: Rg(2.6, -CLIFF + 2.8, -9.9), look: Rg(2.45, -CLIFF + 0.3, -3.4), fov: 56, roll: -0.03 }), f, W(13, "all"), 0.6),
    subjects: [["the aid man", add(gR(3.75, -3.4), 0, SIT, 0), 0.3]] }),
  // And one of the men he saved on Okinawa...: back on the plateau: Doss kneeling by an officer who is sitting up
  saved: (s, f) => ({ light: "battle", dof: 0.5, focus: add(L3(GLV, DGL, 0.5), 0, SIT, 0), puffs: haze(t(f)),
    people: [P("glover", GLV, "nervous", 1, { mode: "sit" }), P("doss", DGL, "stern", -1, { mode: "sit", hw: [add(GLV, 0.3, 0.55, -0.1), add(GLV, 0.42, 0.42, -0.1)] })],
    cam: mv(s, f, { pos: Rg(3.8, TOP + 1.25, -1.9), look: add(L3(GLV, DGL, 0.5), 0, 0.62, 0), fov: 48, roll: 0.05 }, { pos: Rg(3.3, TOP + 1.1, -1.5), look: add(L3(GLV, DGL, 0.5), 0, 0.62, 0), fov: 48, roll: -0.03 }),
    subjects: [["Doss", add(DGL, 0, SIT, 0), 0.25], ["the officer", add(GLV, 0, SIT, 0), 0.25]] }),
  // ...was Captain Glover.: snap in on the captain's face
  glover2: (s, f) => ({ light: "battle", dof: 0.9, focus: add(GLV, 0, SIT, 0), closeup: true, puffs: haze(t(f)), people: [P("glover", GLV, "smile", 0, { mode: "sit" })],
    cam: kick(snap(add(GLV, 0.35, 1.1, -2.7), add(GLV, 0, 0.86, 0), f, s.a, { fov: 44, roll: -0.05 }, 1.5, 6), f, W(14, "glover"), 0.8), subjects: [["Captain Glover", add(GLV, 0, SIT, 0), 0.25]] }),
  // That October, President Truman...: the White House lawn: the President and Doss, the house behind them
  truman: (s, f) => ({ light: "lawn", dof: 0.3, focus: head(L3(TR, DD, 0.5)), shadowR: 90,
    people: [P("truman", TR, "smile", -1), P("dossd", DD, "smile", 1), P("aide1", gL(2.3, 6.8), "neutral", -1, { extra: true }), P("aide2", gL(-2.5, 7.1), "neutral", 1, { extra: true })],
    cam: mv(s, f, { pos: add(gL(0.5, -3.4), 0, 1.5, 0), look: add(gL(0, 3), 0, 1.72, 0), fov: 56, roll: 0.03 }, { pos: add(gL(0, -2.6), 0, 1.6, 0), look: add(gL(0, 3), 0, 1.62, 0), fov: 54, roll: -0.02 }),
    subjects: [["President Truman", head(TR), 0.25], ["Doss", head(DD), 0.25]] }),
  // ...gave him the Medal of Honor.: close: the President's hands on the ribbon, the star on Doss's chest
  medal: (s, f) => ({ light: "lawn", dof: 0.7, focus: MEDAL, medal: MEDAL,
    people: [P("truman", TR, "smile_closed", -1, { hw: [add(MEDAL, 0.13, 0.12, 0), add(MEDAL, 0.22, 0.02, 0)] }), P("dossd", DD, "smile", 1)],
    cam: kick(mv(s, f, { pos: add(gL(0.15, -0.9), 0, 1.6, 0), look: add(gL(0, 3), 0, 1.28, 0), fov: 50, roll: -0.04 }, { pos: add(gL(-0.05, -0.5), 0, 1.55, 0), look: add(gL(-0.05, 3), 0, 1.28, 0), fov: 50, roll: 0.03 }), f, W(15, "medal"), 0.9),
    subjects: [["the medal", MEDAL, 0.12], ["Doss", head(DD), 0.25], ["President Truman", head(TR), 0.25]] }),
  // The first ever given to a conscientious objector.: Doss, the medal on him, the camera turning round him
  first: (s, f) => ({ light: "lawn", dof: 0.8, focus: head(DD), medal: MEDAL, closeup: true, people: [P("dossd", DD, "smile", 0)],
    cam: orbit(s, f, add(DD, 0, 1.22, 0), [-20, 16], [3.0, 2.6], [0.1, 0.2], 46, [0.05, -0.04]), subjects: [["Doss", head(DD), 0.25], ["the medal", MEDAL, 0.12]] }),
  // But here's the twist.: dusk, the face from the ledge, the rope hanging empty
  twist: (s, f) => ({ light: "battledusk", dof: 0, focus: Rg(OVER[0], -5, -1.2), rope: ropeTo(null, -CLIFF + 1.0),
    cam: kick(mv(s, f, { pos: Rg(5.6, -CLIFF + 1.4, -9.4), look: Rg(1.5, -6.4, -0.6), fov: 56, roll: 0.06 }, { pos: Rg(4.6, -CLIFF + 2.6, -8.6), look: Rg(1.5, -4.2, -0.6), fov: 54, roll: -0.03 }), f, W(17, "twist"), 0.8),
    subjects: [["the rope", Rg(OVER[0], -5, -1.22), 0.4]] }),
  // Nobody knows how many men he really saved.: the empty plateau at dusk, sliding across where they lay
  howmany: (s, f) => ({ light: "battledusk", dof: 0, focus: Rg(0, 0.3, 7), puffs: haze(t(f)).map((p) => ({ ...p, c: [0.3, 0.26, 0.3] as [number, number, number] })), rope: ropeTo(null, -3),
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
    cam: orbit(s, f, Rm(0.3, 1.28, 2.4), [10, -8], [5.3, 5.0], [0.45, 0.35], 50, [0.04, -0.03]), subjects: [["the major", head(MAJ), 0.25], ["Doss", head(DOF), 0.25]] }),
  // ...and wrote down 75.: down on the desk: the major's hand writing on the form
  wrote: (s, f) => { const wr = 0.03 * Math.sin(t(f - s.a) * 16);
    return { light: "office", dof: 0.6, focus: FORM, key: OKEY, cards: [{ kind: "form", p: FORM, spin: 0.1, s: 1, flat: true }],
      people: [P("major", MAJ, "smile_closed", 1, { hw: [add(FORM, 0.06 + wr, 0.06, 0.06)] })],
      cam: kick(mv(s, f, { pos: Rm(DESK[0] - 0.5, 2.05, DESK[2] - 2.9), look: add(FORM, 0.14, 0.72, 0.4), fov: 46, roll: -0.05 }, { pos: Rm(DESK[0] - 0.35, 2.0, DESK[2] - 2.6), look: add(FORM, 0.14, 0.72, 0.4), fov: 46, roll: 0.03 }), f, W(19, "75"), 1.1),
      subjects: [["the major", head(MAJ), 0.25]] }; },
  // So... who do you believe?: dusk on the ridge: Doss on his feet at the rim, the camera coming round him from below
  believe: (s, f) => ({ light: "battledusk", dof: 0.6, focus: head(DS), puffs: haze(t(f)).map((p) => ({ ...p, c: [0.3, 0.26, 0.3] as [number, number, number] })), rope: ropeTo(null, -3), people: [P("doss", DS, "neutral", 0)],
    cam: orbit(s, f, add(DS, 0, 1.2, 0), [-24, 6], [4.6, 3.8], [-0.4, -0.2], 48, [-0.05, 0.03]), subjects: [["Doss", head(DS), 0.25]] }),
  // The Army, or the man who was there?: close on him
  there: (s, f) => ({ light: "battledusk", dof: 0.9, focus: head(DS), closeup: true, puffs: haze(t(f)).map((p) => ({ ...p, c: [0.3, 0.26, 0.3] as [number, number, number] })), people: [P("doss", DS, "smile", 0)],
    cam: kick(snap(add(DS, -0.4, 1.32, -2.9), add(DS, 0, 1.2, 0), f, s.a, { fov: 44, roll: 0.05 }, 1.5, 6), f, W(20, "man"), 0.6), subjects: [["Doss", head(DS), 0.25]] }),
  // loop: back to the opening frame (the subscribe card plays here: Doss is held on the right, the mascot's spot on the left is empty air)
  end: (s, f) => { const st = hookSt(0), c0 = st.cam, hold: Cam = { ...c0, pos: add(c0.pos, 0.45, 0.3, -1.5), look: add(c0.look, 0.42, 0.42, 0) };
    return { ...st, puffs: haze(t(f)), cam: f < s.b - 10 ? move({ ...hold, pos: add(hold.pos, 0.3, 0.1, -0.4) }, hold, f, s.a, s.a + 20, smooth, 0) : move(hold, c0, f, s.b - 10, s.b - 3, smooth, 0) }; },
};

/** every shot is hand-held: a slow sway on top of its move (not the loop frames) */
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, loop = s.g === "hook" ? clamp01(f / 20) : s.g === "end" ? clamp01((TOTAL - 3 - f) / 20) : 1, sw = 0.0032 * Math.min(d, 60) * loop;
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
  { key: "nogun", kind: "stamp", text: "NO GUN", f0: W(0, "refused"), f1: B("hook"), y: 21.5, rot: -4, bg: RED, fg: "#ffffff", size: 150 },
  { key: "75", kind: "stamp", text: "75 MEN", f0: W(0, "75"), f1: B("cliff"), y: 52, rot: 4, bg: GREEN, fg: "#ffffff", size: 150 },
  { key: "name", kind: "pill", text: "DESMOND DOSS", sub: "Lynchburg, Virginia", f0: W(1, "desmond"), f1: B("doss"), y: 22, size: 84 },
  { key: "sda", kind: "call", text: "SEVENTH-DAY ADVENTIST", f0: W(1, "seventh-day"), f1: B("sda"), y: 24, fg: GOLD, size: 80 },
  { key: "1942", kind: "stamp", text: "1942", f0: W(2, "1942"), f1: W(2, "medic") - 1, y: 25, rot: -4, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "medic", kind: "stamp", text: "MEDIC", f0: W(2, "medic"), f1: B("army"), y: 25, rot: 4, bg: RED, fg: "#ffffff", size: 150 },
  { key: "noweapon", kind: "stamp", text: "NO WEAPON", f0: W(2, "never"), f1: B("weapon"), y: 25, rot: -4, bg: RED, fg: "#ffffff", size: 130 },
  { key: "shoes", kind: "call", text: "WHILE HE PRAYED", f0: W(3, "while"), f1: B("shoes"), y: 24, fg: GOLD, size: 96 },
  { key: "disch", kind: "stamp", text: "DISCHARGE?", f0: W(4, "discharged"), f1: B("discharge"), y: 25, rot: 4, bg: RED, fg: "#ffffff", size: 120 },
  { key: "glover", kind: "pill", text: "CAPT. JACK GLOVER", sub: "his commanding officer", f0: W(5, "jack"), f1: B("glover"), y: 22, size: 76 },
  { key: "transfer", kind: "stamp", text: "TRANSFER HIM", f0: W(5, "transferred"), f1: B("transfer"), y: 25, rot: -4, bg: DARK, fg: "#ffffff", size: 110 },
  { key: "oki", kind: "pill", text: "OKINAWA", sub: "May 1945", f0: W(6, "okinawa"), f1: B("okinawa2"), y: 47, size: 96 },
  { key: "400", kind: "stamp", text: "400 FEET", f0: W(7, "400-foot"), f1: B("height"), y: 25, rot: 4, bg: DARK, fg: "#ffffff", size: 140 },
  { key: "hack", kind: "stamp", text: "HACKSAW RIDGE", f0: W(7, "hacksaw"), f1: B("hacksaw"), y: 27, rot: -3, bg: DARK, fg: "#ffffff", size: 104 },
  { key: "retreat", kind: "stamp", text: "RETREAT!", f0: W(8, "retreat"), f1: B("retreat"), y: 25, rot: -4, bg: RED, fg: "#ffffff", size: 140 },
  { key: "75w", kind: "stamp", text: "75 WOUNDED", f0: W(10, "75"), f1: B("left"), y: 25, rot: 4, bg: RED, fg: "#ffffff", size: 120 },
  { key: "1medic", kind: "stamp", text: "1 MEDIC", f0: W(10, "one"), f1: W(10, "doss") - 3, y: 21, rot: -4, bg: DARK, fg: "#ffffff", size: 140 },
  { key: "stayed", kind: "stamp", text: "HE STAYED", f0: W(10, "stayed"), f1: B("medic"), y: 56, rot: 3, bg: GREEN, fg: "#ffffff", size: 130 },
  { key: "sling", kind: "call", text: "A ROPE SLING", f0: W(11, "rope"), f1: B("tie"), y: 24, fg: GOLD, size: 100 },
  { key: "alone", kind: "stamp", text: "ALONE", f0: W(11, "alone"), f1: B("alone"), y: 25, rot: -4, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "onemore", kind: "call", text: "“ONE MORE”", f0: W(12, "one"), f1: B("onemore"), y: 20.5, fg: GOLD, size: 120 },
  { key: "alldown", kind: "stamp", text: "ALL DOWN", f0: W(13, "all"), f1: B("alldown"), y: 25, rot: 4, bg: GREEN, fg: "#ffffff", size: 140 },
  { key: "glover2", kind: "pill", text: "CAPT. JACK GLOVER", sub: "who tried to transfer him", f0: W(14, "captain"), f1: B("glover2"), y: 22, size: 76 },
  { key: "wh", kind: "pill", text: "THE WHITE HOUSE", sub: "October 12, 1945", f0: W(15, "october"), f1: B("truman"), y: 21, size: 80 },
  { key: "moh", kind: "stamp", text: "MEDAL OF HONOR", f0: W(15, "medal"), f1: B("medal"), y: 22, rot: -3, bg: "#2a5aa8", fg: "#ffffff", size: 100 },
  { key: "co", kind: "pill", text: "CONSCIENTIOUS OBJECTOR", sub: "the first to receive it", f0: W(16, "first"), f1: B("first"), y: 22, size: 58 },
  { key: "howmany", kind: "call", text: "HOW MANY?", f0: W(17, "how"), f1: B("howmany"), y: 24, fg: GOLD, size: 130 },
  { key: "100", kind: "stamp", text: "ARMY: 100", f0: W(18, "100"), f1: B("hundred"), y: 25, rot: 4, bg: DARK, fg: "#ffffff", size: 130 },
  { key: "50", kind: "stamp", text: "DOSS: 50", f0: W(18, "50"), f1: B("fifty"), y: 56, rot: -3, bg: GREEN, fg: "#ffffff", size: 130 },
  { key: "75f", kind: "stamp", text: "75", f0: W(19, "75"), f1: B("wrote"), y: 23, rot: -4, bg: RED, fg: "#ffffff", size: 180 },
  { key: "q", kind: "call", text: "WHO DO YOU BELIEVE?", f0: W(20, "who"), f1: B("believe"), y: 23, fg: GOLD, size: 84 },
] as Item[]).filter((i) => i.f1 > i.f0)
  // every label fits the 1080 px frame with a margin, at its largest pop-in size
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
void Wn; void expo; void Lw; void Cp;
