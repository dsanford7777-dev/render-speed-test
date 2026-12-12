// The Wind River Short: every shot's camera, cast and props, frame by frame (house moving camera: nothing is still).
// Cuts come from the narration (timeline.ts), so re-timing the voice re-times the shots. Sets are in place.ts; inside
// each, cameras sit on the -z side looking toward +z (world +x is screen LEFT): the Shoshone camp is screen right, the
// Arapaho camp screen left.
// Respectful throughout: no fighting, nobody hurt, no playful beat over hunger; both nations in the dress of their day.
import { Expr } from "../bridge/toon";
import type { Gait } from "../hayes/horse";
import { V3, FPS, Vl, Rm, valleyY, SHO, ARA, SHO_TIPIS, ARA_TIPIS, MEET, SIGN, PLAIN, RISE, DESK, BENCH, MAP, ROOM } from "./place";
import type { PageKind } from "./dpaint";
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
  ["hook", 0], ["one", W(0, "on") - 2], ["temp", W(0, "temporarily") - 2], ["years", W(0, "148") - 2],
  ["treaty", A(1)], ["valley1", W(1, "wyoming's") - 2], ["shoshone", W(1, "for") - 2],
  ["arap", A(2)], ["promise", W(2, "promised") - 2],
  ["where", A(3)],
  ["nohome", A(4)], ["buffalo", W(4, "the") - 2], ["hungry", W(4, "and") - 2],
  ["chiefs", A(5)], ["chiefs2", W(5, "and") - 2], ["washington", W(5, "went") - 2],
  ["approved", A(6)],
  ["march", A(7)], ["onto", W(7, "onto") - 2], ["people950", W(7, "about") - 2],
  ["war", A(8)], ["war2", W(8, "these") - 2],
  ["told", A(9)], ["washakie", W(9, "and") - 2], ["pressing", W(9, "kept") - 2],
  ["never", A(10)],
  ["owners", A(11)], ["owners2", W(11, "both") - 2],
  ["sued", A(12)], ["court", W(12, "and") - 2], ["half", Wn(12, "the", 3) - 2],
  ["award", A(13)],
  ["twist", A(14)], ["nobody", W(14, "nobody") - 2],
  ["stay", A(15)], ["rename", W(15, "and") - 2],
  ["today", A(16)],
  ["which", A(17)], ["tosho", Wn(17, "the", 2) - 2], ["toara", Wn(17, "the", 4) - 2], ["end", W(17, "or") - 2],
];
export const SHOTS: ShotDef[] = CUTS.map(([g, a], i) => ({ id: i + 1, g, a, b: i === CUTS.length - 1 ? TOTAL : CUTS[i + 1][1], k: "3d" as const }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type Ride = { pose: number; mirror: boolean; tilt?: number };
export type Person3 = { who: string; p: V3; expr: Expr; look?: number; headTilt?: number; facing?: -1 | 0 | 1; wave?: number; low?: boolean; extra?: boolean;
  march?: number; hw?: V3[]; s?: number; tilt?: number; mode?: "stand" | "sit" | "kneel" | "kneel2";
  /** lean: the upper body tipped about the hips (degrees, + = toward canvas right); eyes: 1 = shut */
  lean?: number; eyes?: number;
  /** really sitting (on a chair, a bench, the ground): only then is mode "sit" right; the framing check fails a "sit" without it */
  seated?: boolean; air?: boolean;
  /** the way they face (a yaw: 0 = +z); set it for anyone a camera could get behind */
  heading?: number;
  /** walking in profile: step phase 0..1; mirror = moving toward -x; carry = a point both hands hold out to */
  side?: { phase: number; mirror: boolean; stride?: number; carry?: V3 }; ride?: Ride };
/** a horse at p (its hooves on the ground), heading yaw (0: toward +x); gait and stride phase; an optional rider */
export type HorseSt = { k: number; p: V3; yaw: number; gait: Gait; phase: number; head?: number; rider?: { who: string; expr: Expr; pose?: number } };
export type Puff = { p: V3; s: number; c: [number, number, number]; a: number; add?: boolean };
export type CardKind = "paper" | "form";
export type Card = { kind: CardKind; p: V3; spin: number; s: number; flat?: boolean };
export type St3 = {
  light: "valley" | "valleydusk" | "today" | "washington" | "agency" | "court" | "board";
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number;
  people?: Person3[]; subjects?: [string, V3, number][];
  cards?: Card[]; puffs?: Puff[]; horses?: HorseSt[];
  /** the Arapaho camp is up (from March 1878); the reservation sign and which board it carries; the map board's page */
  araCamp?: boolean; sign?: "old" | "new"; page?: PageKind;
  /** the buffalo on the rise: where each stands, the way it faces, how solid it still is (1..0) */
  bison?: { p: V3; yaw: number; a: number }[];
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
/** ground points: in the valley (set-local x, z), out on the plain (x measured from the plain's middle) */
const gV = (x: number, z: number): V3 => Vl(x, valleyY(x, z), z);
const gP = (x: number, z: number): V3 => gV(PLAIN + x, z);
/** someone walking in profile along x at v m/s, kept on the ground as they go (x0: set-local) */
const walkOn = (who: string, x0: number, z: number, v: number, tt: number, expr: Expr = "neutral", extra: Partial<Person3> = {}): Person3 => { const x = x0 + v * tt; return walker(who, x0, valleyY(x, z), z, v, tt, expr, extra); };
const STRIDE: Record<Gait, number> = { gallop: 6.8, canter: 3.6, trot: 2.9, walk: 1.7, stand: 1 };
/** a horse heading along x (v > 0: toward +x, screen left) from x0 (set-local), on the ground; an optional rider */
const horse = (k: number, x0: number, z: number, v: number, tt: number, gait: Gait, who: string | null, expr: Expr = "neutral"): HorseSt => { const x = x0 + v * tt;
  return { k, p: gV(x, z), yaw: v >= 0 ? 0 : Math.PI, gait, phase: Math.abs(x) / STRIDE[gait] + k * 0.31, rider: who ? { who, expr, pose: 0 } : undefined }; };

// ---------------- smoke from the lodges ----------------
const GREY: [number, number, number] = [0.62, 0.6, 0.58];
/** a thin thread of smoke from a lodge's top, drifting toward -x as it rises */
const thread = (x: number, z: number, r: number, tt: number, k: number): Puff[] => Array.from({ length: 4 }, (_, q) => { const u = (q + ((tt * 0.3 + k * 0.37) % 1)) / 4; return { p: Vl(x - u * u * 3.2, valleyY(x, z) + r * 2.15 + 0.6 + u * 5.5, z), s: 0.7 + 2.2 * u, c: GREY, a: 0.42 * (1 - u) }; });
const smoke = (tt: number, ara: boolean): Puff[] => [...SHO_TIPIS.filter((_, k) => k % 3 === 0).flatMap(([x, z, r], k) => thread(x, z, r, tt, k)), ...(ara ? ARA_TIPIS.filter((_, k) => k % 3 === 1).flatMap(([x, z, r], k) => thread(x, z, r, tt, k + 5)) : [])];

// ---------------- where people stand ----------------
// the meeting ground in front of both camps: Washakie on the Shoshone side (screen right), Black Coal on the Arapaho side
const MG: V3 = gV(MEET[0], MEET[2]);
const WK: V3 = gV(-0.52, MEET[2]), BC: V3 = gV(0.52, MEET[2] + 0.05), AGT: V3 = gV(0, MEET[2] - 0.6);
/** the opening two-shot: both leaders big, the range behind them */
const HOOK_CAM: Cam = { pos: add(MG, 0.2, 1.4, -4.5), look: add(MG, 0, 1.3, 0), fov: 44, roll: 0.03 };
function hookSt(f: number): St3 {
  const c0 = HOOK_CAM;
  return { light: "valley", dof: 0.5, focus: add(MG, 0, 1.4, 0), closeup: true, people: [P("washakie", WK, "set", 1), P("blackcoal", BC, "set", -1)],
    cam: move(c0, { ...c0, pos: L3(c0.pos, c0.look, 0.05) }, f, 0, 16, smooth, 0), subjects: [["Washakie", head(WK), 0.25], ["Black Coal", head(BC), 0.25]] };
}
// in front of the Shoshone lodges; in front of the Arapaho lodges
const SC: V3 = gV(SHO[0], SHO[2] - 5.5), AC: V3 = gV(ARA[0], ARA[2] - 5.5);
/** both camps in one picture: from beside the Shoshone lodges, looking across to the Arapaho ones */
const CAMPS = (s: ShotDef, f: number): Cam => mv(s, f, { pos: Vl(-76, 7, 35), look: Vl(40, 3, 33), fov: 50, roll: 0.04 }, { pos: Vl(-73, 8, 34), look: Vl(40, 3, 33), fov: 50, roll: -0.02 });
// out on the plain: the Arapaho chiefs, the commissioner
const BP: V3 = gP(0.6, 5), SP: V3 = gP(-0.6, 5.3), CP: V3 = gP(-0.56, 5), BP2: V3 = gP(0.56, 5);
// the room: whoever is behind the desk, whoever stands in front of it, the paper on the desk, the key light
const DSK: V3 = Rm(DESK[0], 0, DESK[2] + 0.95), FRT: V3 = Rm(DESK[0] - 0.85, 0, 1.75), FRT2: V3 = Rm(DESK[0] - 1.5, 0, 1.3), FORM: V3 = Rm(DESK[0] - 0.25, 0.835, DESK[2] - 0.05), KEY: V3 = Rm(-1.0, 2.4, 2.0);
const DESK_LOOK: V3 = Rm(DESK[0] - 0.5, 1.3, 2.3);
/** the wide of the desk: the one behind it on screen left, the visitors on screen right */
const deskCam = (s: ShotDef, f: number, flip = 1): Cam => mv(s, f, { pos: add(DESK_LOOK, 0.1 * flip, 0.35, -5.0), look: DESK_LOOK, fov: 48, roll: 0.04 * flip }, { pos: add(DESK_LOOK, -0.15 * flip, 0.3, -4.7), look: add(DESK_LOOK, 0, -0.02, 0), fov: 48, roll: -0.03 * flip });
/** the map board, filling the width of the frame above the captions */
const BOARD: V3 = Rm(MAP.x, MAP.y, ROOM.z1 - 0.13);
const boardCam = (s: ShotDef, f: number): Cam => mv(s, f, { pos: add(BOARD, 0.25, -0.35, -6.6), look: add(BOARD, 0, -0.75, 0), fov: 50, roll: 0.03 }, { pos: add(BOARD, -0.1, -0.4, -6.0), look: add(BOARD, 0, -0.75, 0), fov: 50, roll: -0.02 });
/** a snap in on one standing person */
const close = (s: ShotDef, f: number, p: V3, side = 1, kickAt = -1): Cam => { const c = snap(add(p, 0.4 * side, 1.4, -3.2), add(p, 0, 1.22, 0), f, s.a, { fov: 44, roll: 0.05 * side }, 1.5, 6); return kickAt >= 0 ? kick(c, f, kickAt, 0.8) : c; };

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // The government put two enemy nations...: Washakie and Black Coal face to face, the range behind (frame 0 = frames 1..16: a creep)
  hook: (s, f) => hookSt(f),
  // ...on one reservation...: both camps in one picture, the Shoshone lodges near, the Arapaho lodges across the flat
  one: (s, f) => ({ light: "valley", dof: 0, focus: Vl(-20, 2, 30), shadowR: 160, araCamp: true, puffs: smoke(t(f), true), cam: kick(CAMPS(s, f), f, W(0, "one"), 0.7), subjects: [["the Arapaho camp", Vl(ARA[0], 3, ARA[2]), 8]] }),
  // ..."temporarily.": the government's man, a paper held up in one hand
  temp: (s, f) => { const hand = add(AGT, -0.42, 1.36, -0.2);
    return { light: "valley", dof: 0.8, focus: head(AGT), closeup: true, cards: [{ kind: "form", p: add(hand, 0, 0.14, -0.03), spin: 0.06, s: 1 }], people: [P("agent", AGT, "smile", 0, { hw: [hand] })],
      cam: close(s, f, AGT, -1, W(0, "temporarily")), subjects: [["the agent", head(AGT), 0.25]] }; },
  // That was 148 years ago.: the two leaders again, the camera coming round them low
  years: (s, f) => ({ light: "valley", dof: 0.5, focus: add(MG, 0, 1.4, 0), people: [P("washakie", WK, "set", 1), P("blackcoal", BC, "set", -1)],
    cam: kick(orbit(s, f, add(MG, 0, 1.15, 0), [-16, 12], [5.4, 5.0], [-0.1, 0.1], 46, [-0.04, 0.04]), f, W(0, "148"), 0.8), subjects: [["Washakie", head(WK), 0.25], ["Black Coal", head(BC), 0.25]] }),
  // You see, in 1868, a treaty...: a log room at Fort Bridger: the commissioner signs, Washakie stands across the desk
  treaty: (s, f) => { const wr = 0.03 * Math.sin(t(f - s.a) * 16);
    return { light: "agency", dof: 0.3, focus: add(FORM, 0, 0.3, 0), key: KEY, cards: [{ kind: "form", p: FORM, spin: 0.1, s: 1, flat: true }],
      people: [P("commissioner", DSK, "set", 1, { hw: [add(FORM, 0.06 + wr, 0.06, 0.06)] }), P("washakie", FRT, "set", -1)],
      cam: kick(deskCam(s, f), f, W(1, "1868"), 0.8), subjects: [["the commissioner", head(DSK), 0.25], ["Washakie", head(FRT), 0.25]] }; },
  // ...set apart Wyoming's Wind River valley...: the valley: the Shoshone lodges under the range
  valley1: (s, f) => ({ light: "valley", dof: 0, focus: Vl(SHO[0], 2, SHO[2]), shadowR: 140, puffs: smoke(t(f), false),
    cam: mv(s, f, { pos: Vl(SHO[0] + 5, 5.5, -2), look: Vl(SHO[0], 3.2, SHO[2] + 4), fov: 56, roll: 0.04 }, { pos: Vl(SHO[0] + 2, 7.5, 2), look: Vl(SHO[0], 3.4, SHO[2] + 4), fov: 54, roll: -0.02 }),
    subjects: [["the Shoshone camp", Vl(SHO[0], 3, SHO[2] + 4), 6]] }),
  // ...for the Eastern Shoshone.: Washakie in front of the lodges, a woman and a boy of the camp behind him (her hand on
  // the boy's shoulder); from above head height, so no lodge pole sits on a head
  shoshone: (s, f) => { const w2 = add(SC, -1.5, 0, 2.2), kid = add(SC, -1.08, 0, 1.95);
    const kp = gV(kid[0], kid[2]), wp = gV(w2[0], w2[2]);
    return { light: "valley", dof: 0.4, focus: head(SC), puffs: smoke(t(f), false), people: [P("washakie", SC, "smile", 0), P("sh2", wp, "smile", 1, { hw: [add(kp, -0.12, 1.02, -0.05)] }), P("shkid", kp, "smile", 0)],
      cam: mv(s, f, { pos: add(SC, 0.9, 2.5, -5.6), look: add(SC, -0.45, 1.1, 0.8), fov: 46, roll: 0.04 }, { pos: add(SC, 0.5, 2.4, -5.1), look: add(SC, -0.45, 1.1, 0.8), fov: 46, roll: -0.03 }),
      subjects: [["Washakie", head(SC), 0.25]] }; },
  // That same year, another treaty...: out on the plain: Black Coal and Sharp Nose
  arap: (s, f) => { const m = L3(BP, SP, 0.5);
    return { light: "valley", dof: 0.6, focus: head(m), people: [P("blackcoal", BP, "set", 0), P("sharpnose", SP, "set", 0)],
      cam: snap(add(m, 0.35, 1.5, -4.7), add(m, 0, 1.28, 0), f, s.a, { fov: 44, roll: -0.04 }, 1.5, 6), subjects: [["Black Coal", head(BP), 0.25], ["Sharp Nose", head(SP), 0.25]] }; },
  // ...promised the Northern Arapaho a reservation of their own.: the commissioner hands Black Coal the paper: both hands on it
  promise: (s, f) => { const k = smooth((f - s.a) / 14), pp: V3 = L3(add(CP, 0.36, 1.2, -0.12), add(L3(CP, BP2, 0.5), 0, 1.2, -0.12), k);
    return { light: "valley", dof: 0.5, focus: pp, cards: [{ kind: "form", p: add(pp, 0, 0.1, -0.02), spin: 0.05, s: 1 }],
      people: [P("commissioner", CP, "smile", 1, { hw: [add(pp, -0.12, 0, 0)] }), P("blackcoal", BP2, "set", -1, { hw: k > 0.8 ? [add(pp, 0.12, 0, 0)] : undefined })],
      cam: kick(mv(s, f, { pos: add(gP(0.25, 0.2), 0, 1.6, 0), look: add(gP(0, 5), 0, 1.2, 0), fov: 46, roll: 0.04 }, { pos: add(gP(-0.2, 0.6), 0, 1.5, 0), look: add(gP(0, 5), 0, 1.2, 0), fov: 46, roll: -0.03 }), f, W(2, "promised"), 0.8),
      subjects: [["the paper", pp, 0.2], ["Black Coal", head(BP2), 0.25], ["the commissioner", head(CP), 0.25]] }; },
  // Nobody ever said where.: the map board: rivers, a range, no reservation drawn: a question mark
  where: (s, f) => ({ light: "board", dof: 0, focus: BOARD, page: "where", key: KEY, cam: kick(boardCam(s, f), f, W(3, "where"), 0.8), subjects: [["the map", BOARD, 0.3]] }),
  // Ten years later, they still had no home.: a family on the move across the open plain, a pack horse led behind; the camera goes with them
  nohome: (s, f) => { const tt = t(f - s.a), v = -1.15, x = PLAIN + 1.45 + v * tt;
    return { light: "valley", dof: 0.2, focus: Vl(x, 1.1, 6),
      people: [walkOn("ar2", PLAIN + 0.6, 6, v, tt, "set"), walkOn("ar1", PLAIN + 1.5, 6.3, v, tt, "set"), walkOn("arkid", PLAIN + 2.3, 5.8, v, tt, "set")],
      cam: { pos: Vl(x + 0.4, 1.6, 1.4), look: Vl(x, 1.0, 6), fov: 54, roll: 0.03 - 0.05 * smooth(tt / 2) },
      subjects: [["the family", Vl(x - 0.85, 1.5, 6), 0.4]] }; },
  // The buffalo were vanishing...: three buffalo on a rise; two fade away, one is left
  buffalo: (s, f) => { const go = W(4, "vanishing"), a = 1 - smooth((f - go) / 16), r = (dx: number, dz: number): V3 => gV(RISE[0] + dx, RISE[2] + dz);
    return { light: "valley", dof: 0, focus: add(r(0, 0), 0, 1.2, 0), shadowR: 60, bison: [{ p: r(2.3, 1.2), yaw: 0.25, a }, { p: r(-0.2, 0), yaw: Math.PI - 0.2, a: 1 }, { p: r(-2.6, 1.8), yaw: 0.1, a }],
      cam: mv(s, f, { pos: add(r(0.6, -22), 0, 1.7, 0), look: add(r(-0.1, 0.6), 0, 1.5, 0), fov: 40, roll: 0.04 }, { pos: add(r(0.2, -20.5), 0, 1.8, 0), look: add(r(-0.1, 0.6), 0, 1.5, 0), fov: 40, roll: -0.03 }),
      subjects: [["the buffalo", add(r(-0.2, 0), 0, 1.3, 0), 1.2]] }; },
  // ...and their people were going hungry.: a mother, her hand on her boy's shoulder, an older man behind them: worried, quiet
  hungry: (s, f) => { const m = gP(0.3, 5.4), k = gP(-0.22, 5.1), o = gP(0.95, 6.3);
    return { light: "valley", dof: 0.6, focus: head(m, 1.3), people: [P("ar3", o, "nervous", -1), P("ar1", m, "nervous", 0, { hw: [add(k, 0.1, 1.0, -0.05)] }), P("arkid", k, "set", 0)],
      cam: mv(s, f, { pos: add(gP(0.5, 0.8), 0, 1.7, 0), look: add(gP(0.25, 5.4), 0, 1.12, 0), fov: 46, roll: -0.04 }, { pos: add(gP(0.3, 1.3), 0, 1.6, 0), look: add(gP(0.25, 5.4), 0, 1.12, 0), fov: 46, roll: 0.02 }),
      subjects: [["the mother", head(m), 0.25]] }; },
  // So their chiefs, Black Coal...: Black Coal, snapped in on
  chiefs: (s, f) => ({ light: "valley", dof: 0.8, focus: head(BP), closeup: true, people: [P("blackcoal", BP, "set", 0)], cam: close(s, f, BP, 1), subjects: [["Black Coal", head(BP), 0.25]] }),
  // ...and Sharp Nose...: Sharp Nose, from the other side
  chiefs2: (s, f) => ({ light: "valley", dof: 0.8, focus: head(SP), closeup: true, people: [P("sharpnose", SP, "set", 0)], cam: close(s, f, SP, -1), subjects: [["Sharp Nose", head(SP), 0.25]] }),
  // ...went to Washington...: the President's office: Hayes behind his desk, the two chiefs standing before it
  washington: (s, f) => { const ask = W(5, "asked"), k = smooth((f - ask) / 8), hand = add(FRT, 0.5 * k, 1.12 * k + 0.03 * Math.sin(t(f - s.a) * 6), -0.14);
    return { light: "washington", dof: 0.3, focus: head(L3(DSK, FRT, 0.5)), key: KEY,
      people: [P("hayes", DSK, f < ask ? "set" : "set", 1), P("sharpnose", FRT2, "set", -1), P("blackcoal", FRT, "set", -1, { hw: f >= ask + 4 ? [hand] : undefined })],
      cam: kick(mv(s, f, { pos: add(DESK_LOOK, -0.3, 0.4, -6.5), look: add(DESK_LOOK, -0.3, -0.3, 0), fov: 48, roll: -0.04 }, { pos: add(DESK_LOOK, -0.1, 0.25, -5.9), look: add(DESK_LOOK, -0.3, -0.3, 0), fov: 48, roll: 0.03 }), f, W(5, "land"), 0.8),
      subjects: [["President Hayes", head(DSK), 0.25], ["Black Coal", head(FRT), 0.25], ["Sharp Nose", head(FRT2), 0.25]] }; },
  // ...and asked the President for land.: Black Coal's open hand held out across the desk
  asked: (s, f) => { const hand = add(FRT, 0.5, 1.12 + 0.03 * Math.sin(t(f - s.a) * 6), -0.14);
    return { light: "washington", dof: 0.4, focus: head(L3(DSK, FRT, 0.5)), key: KEY,
      people: [P("hayes", DSK, "set", 1), P("sharpnose", FRT2, "set", -1), P("blackcoal", FRT, "set", -1, { hw: [hand] })],
      cam: kick(mv(s, f, { pos: add(DESK_LOOK, 0, 0.25, -6.1), look: add(DESK_LOOK, -0.3, -0.3, 0), fov: 48, roll: 0.04 }, { pos: add(DESK_LOOK, -0.2, 0.2, -5.8), look: add(DESK_LOOK, -0.3, -0.3, 0), fov: 48, roll: -0.03 }), f, W(5, "land"), 0.8),
      subjects: [["President Hayes", head(DSK), 0.25], ["Black Coal", head(FRT), 0.25]] }; },
  // All he approved was a temporary place.: down on the desk: the President's hand writing on the paper
  approved: (s, f) => { const hy: V3 = Rm(DESK[0], 0, DESK[2] + 0.78), up = smooth((f - s.a) / 10), hand: V3 = add(hy, -0.42, 1.0 + 0.32 * up, -0.2);
    // he lifts the signed paper in his hand (a hand cannot be drawn reaching forward onto a desk in front of him)
    return { light: "washington", dof: 0.6, focus: head(hy), key: KEY, cards: [{ kind: "form", p: add(hand, 0, 0.14, -0.03), spin: 0.06, s: 1 }], people: [P("hayes", hy, "set", 1, { hw: [hand] })],
      cam: kick(mv(s, f, { pos: Rm(DESK[0] - 0.45, 1.7, DESK[2] - 3.3), look: add(FORM, 0.2, 0.05, 0.6), fov: 46, roll: -0.05 }, { pos: Rm(DESK[0] - 0.3, 1.65, DESK[2] - 3.0), look: add(FORM, 0.2, 0.05, 0.6), fov: 46, roll: 0.03 }), f, W(6, "temporary"), 1.0),
      subjects: [["President Hayes", head(hy), 0.25], ["the paper", add(hand, 0, 0.14, 0), 0.15]] }; },
  // So in March, 1878...: the road into the valley: a trooper riding at the head, a family walking behind him
  march: (s, f) => { const tt = t(f - s.a), v = -1.3, x = 9 + v * tt, z = -10;
    return { light: "valley", dof: 0.15, focus: Vl(x, 1.2, z), horses: [horse(0, 7.4, z, v, tt, "walk", "trooper1", "set")],
      people: [walkOn("ar2", 9.2, z + 0.2, v, tt, "set"), walkOn("ar1", 9.65, z - 0.25, v, tt, "set")],
      cam: { pos: Vl(x - 0.8, 1.8, z - 8.5), look: Vl(x - 1.2, 1.3, z), fov: 54, roll: -0.03 + 0.05 * smooth(tt / 2) },
      subjects: [["the trooper", Vl(x - 1.6, 2.2, z), 0.6], ["the family", Vl(x + 0.4, 1.5, z), 0.4]] }; },
  // ...the Army escorted them...: the rear of the column: an older man and a woman walking, a trooper riding behind them
  escort: (s, f) => { const tt = t(f - s.a), v = -1.3, x = 20 + v * tt, z = -10;
    return { light: "valley", dof: 0.15, focus: Vl(x, 1.2, z), horses: [horse(1, 22.0, z, v, tt, "walk", "trooper2", "set")],
      people: [walkOn("ar3", 18.6, z + 0.2, v, tt, "set"), walkOn("ar4", 19.65, z - 0.2, v, tt, "set")],
      cam: { pos: Vl(x - 0.4, 1.7, z - 10.2), look: Vl(x + 0.1, 1.25, z), fov: 54, roll: 0.04 - 0.05 * smooth(tt / 2) },
      subjects: [["the trooper", Vl(x + 2.0, 2.2, z), 0.6], ["the walkers", Vl(x - 0.9, 1.5, z), 0.4]] }; },
  // ...onto the Shoshone reservation.: Washakie in front of his camp, watching them come (he looks toward the road)
  onto: (s, f) => ({ light: "valley", dof: 0.5, focus: head(SC), puffs: smoke(t(f), false), people: [P("washakie", SC, "set", 1), P("sh1", gV(SC[0] - 1.5, SC[2] + 1.8), "set", 1)],
    cam: mv(s, f, { pos: add(SC, -0.3, 2.4, -5.3), look: add(SC, -0.5, 1.15, 0.7), fov: 46, roll: -0.04 }, { pos: add(SC, 0.1, 2.3, -4.9), look: add(SC, -0.5, 1.15, 0.7), fov: 46, roll: 0.03 }),
    subjects: [["Washakie", head(SC), 0.25]] }),
  // About 950 people.: the Arapaho camp going up across the flat: families in front of their lodges
  people950: (s, f) => { const q = (dx: number, dz: number) => gV(AC[0] + dx, AC[2] + dz), kid = q(1.05, 1.4);
    return { light: "valley", dof: 0.3, focus: head(AC), araCamp: true, puffs: smoke(t(f), true),
      people: [P("blackcoal", AC, "set", 0), P("ar1", q(1.5, 1.6), "set", -1, { hw: [add(kid, 0.14, 1.02, -0.05)] }), P("arkid", kid, "set", 0), P("ar2", q(-1.5, 2.3), "set", 1), P("ar4", q(-0.6, 3.6), "set", 0)],
      cam: kick(mv(s, f, { pos: add(AC, -0.6, 2.9, -6.6), look: add(AC, 0, 1.1, 1.4), fov: 48, roll: 0.04 }, { pos: add(AC, -0.2, 2.7, -6.0), look: add(AC, 0, 1.1, 1.4), fov: 48, roll: -0.03 }), f, W(7, "950"), 0.8),
      subjects: [["Black Coal", head(AC), 0.25]] }; },
  // Just 4 years earlier...: Washakie, close
  war: (s, f) => ({ light: "valley", dof: 0.8, focus: head(WK), closeup: true, people: [P("washakie", WK, "set", 0)], cam: close(s, f, WK, -1, W(8, "4")), subjects: [["Washakie", head(WK), 0.25]] }),
  // ...these two nations had been at war.: Black Coal, close, from the other side
  war2: (s, f) => ({ light: "valley", dof: 0.8, focus: head(BC), closeup: true, people: [P("blackcoal", BC, "set", 0)], cam: close(s, f, BC, 1, W(8, "war")), subjects: [["Black Coal", head(BC), 0.25]] }),
  // The Shoshone were told it was temporary.: the agency office: the agent, one palm up, Washakie across the desk
  told: (s, f) => { const palm = add(DSK, -0.5, 1.32 + 0.03 * Math.sin(t(f - s.a) * 7), -0.16);
    return { light: "agency", dof: 0.3, focus: head(L3(DSK, FRT, 0.5)), key: KEY, people: [P("agent", DSK, "set", 1, { hw: [palm] }), P("washakie", FRT, "set", -1)],
      cam: kick(deskCam(s, f), f, W(9, "temporary"), 0.8), subjects: [["the agent", head(DSK), 0.25], ["Washakie", head(FRT), 0.25]] }; },
  // And their chief, Washakie...: Washakie, snapped in on
  washakie: (s, f) => ({ light: "agency", dof: 0.9, focus: head(FRT), key: KEY, closeup: true, people: [P("washakie", FRT, "set", 0)], cam: close(s, f, FRT, 1), subjects: [["Washakie", head(FRT), 0.25]] }),
  // ...kept pressing officials to move the Arapaho on.: his hand comes down on the desk; the agent leans back from it
  pressing: (s, f) => { const tap = clamp01((f - W(9, "move")) / 4), hand = add(FRT, 0.48, 1.25 - 0.4 * tap, 0.25);
    return { light: "agency", dof: 0.3, focus: head(L3(DSK, FRT, 0.5)), key: KEY, people: [P("agent", DSK, "nervous", 1, { lean: 4 }), P("washakie", FRT, "set", -1, { hw: [hand] })],
      cam: kick(deskCam(s, f, -1), f, W(9, "move") + 3, 0.9), subjects: [["the agent", head(DSK), 0.25], ["Washakie", head(FRT), 0.25]] }; },
  // The government never did.: the agent alone at his desk, looking away, the years going by over him
  never: (s, f) => ({ light: "agency", dof: 0.7, focus: head(DSK), key: KEY, people: [P("agent", DSK, "set", -1)],
    cam: mv(s, f, { pos: add(DSK, -0.5, 1.5, -4.4), look: add(DSK, 0, 1.25, 0), fov: 44, roll: 0.04 }, { pos: add(DSK, -0.2, 1.45, -4.0), look: add(DSK, 0, 1.25, 0), fov: 44, roll: -0.02 }), subjects: [["the agent", head(DSK), 0.25]] }),
  // Instead, it started treating...: on the meeting ground: the agent between the two leaders, a paper held out to each
  owners: (s, f) => { const a = gV(0, MEET[2] + 0.5), wk = gV(-0.95, MEET[2]), bc = gV(0.95, MEET[2]), pl: V3 = add(a, 0.48, 1.2, -0.14), pr: V3 = add(a, -0.48, 1.2, -0.14);
    return { light: "valley", dof: 0.4, focus: head(a), araCamp: true, cards: [{ kind: "form", p: add(pl, 0, 0.1, -0.02), spin: 0.05, s: 1 }, { kind: "form", p: add(pr, 0, 0.1, -0.02), spin: -0.05, s: 1 }],
      people: [P("agent", a, "smile", 0, { hw: [pl, pr] }), P("washakie", wk, "set", 1), P("blackcoal", bc, "set", -1)],
      cam: mv(s, f, { pos: add(a, 0.2, 1.6, -7.2), look: add(a, 0, 1.2, 0), fov: 46, roll: 0.04 }, { pos: add(a, -0.1, 1.5, -6.9), look: add(a, 0, 1.2, 0), fov: 46, roll: -0.03 }),
      subjects: [["the agent", head(a), 0.25], ["Washakie", head(wk), 0.25], ["Black Coal", head(bc), 0.25]] }; },
  // ...both nations as owners of the same land.: the map board: the reservation striped in both nations' colours
  owners2: (s, f) => ({ light: "board", dof: 0, focus: BOARD, page: "both", key: KEY, cam: kick(boardCam(s, f), f, W(11, "owners"), 0.7), subjects: [["the map", BOARD, 0.3]] }),
  // So the Shoshone sued.: the 1930s: the tribe's lawyer with the papers, two men of the Shoshone council with him
  sued: (s, f) => { const l = gV(0.2, MEET[2]), d1 = gV(-1.05, MEET[2] + 0.9), d2 = gV(1.15, MEET[2] + 1.4), hand = add(l, -0.36, 1.3, -0.2);
    return { light: "valley", dof: 0.5, focus: head(l), cards: [{ kind: "form", p: add(hand, 0, 0.14, -0.03), spin: 0.06, s: 1 }],
      people: [P("shd2", d2, "set", -1), P("shd1", d1, "set", 1), P("lawyer", l, "set", 0, { hw: [hand] })],
      cam: kick(mv(s, f, { pos: add(l, 0.2, 1.55, -6.5), look: add(l, -0.15, 1.25, 0.4), fov: 46, roll: -0.04 }, { pos: add(l, -0.1, 1.5, -6.1), look: add(l, -0.15, 1.25, 0.4), fov: 46, roll: 0.03 }), f, W(12, "sued"), 0.9),
      subjects: [["the lawyer", head(l), 0.25], ["the councilman", head(d1), 0.25]] }; },
  // And the Supreme Court agreed:: three justices behind the bench (they stand on its dais: chest and head show)
  court: (s, f) => { const J = (x: number): V3 => Rm(x, BENCH.dais, BENCH.z1 + 0.5), gav = clamp01((f - W(12, "agreed")) / 4), hand: V3 = add(J(0), -0.3, BENCH.y - BENCH.dais + 0.45 - 0.35 * gav, -0.35);
    return { light: "court", dof: 0.2, focus: head(J(0)), key: KEY, people: [P("j2", J(1.05), "set", -1), P("j1", J(0), "set", 0, { hw: [hand] }), P("j3", J(-1.05), "set", 1)],
      cam: kick(mv(s, f, { pos: Rm(0.3, 2.0, -2.3), look: Rm(0, 1.7, BENCH.z1), fov: 54, roll: 0.03 }, { pos: Rm(0.1, 1.95, -2.0), look: Rm(0, 1.7, BENCH.z1), fov: 54, roll: -0.02 }), f, W(12, "agreed") + 3, 0.9),
      subjects: [["the justices", head(J(0)), 0.25]] }; },
  // ...the United States had taken half their reservation.: the map board: a one-half interest, taken 1878
  half: (s, f) => ({ light: "board", dof: 0, focus: BOARD, page: "half", key: KEY, cam: kick(boardCam(s, f), f, W(12, "half"), 0.9), subjects: [["the map", BOARD, 0.3]] }),
  // The award: 4.4 million dollars.: the lawyer hands the judgment to the councilman: both hands on it
  award: (s, f) => { const l = gV(0.56, MEET[2]), d = gV(-0.56, MEET[2]), k = smooth((f - s.a) / 12), pp: V3 = L3(add(l, -0.36, 1.2, -0.12), add(L3(l, d, 0.5), 0, 1.2, -0.12), k);
    return { light: "valley", dof: 0.5, focus: pp, cards: [{ kind: "form", p: add(pp, 0, 0.1, -0.02), spin: 0.05, s: 1 }],
      people: [P("lawyer", l, "smile", -1, { hw: [add(pp, 0.12, 0, 0)] }), P("shd1", d, "smile", 1, { hw: k > 0.8 ? [add(pp, -0.12, 0, 0)] : undefined })],
      cam: kick(mv(s, f, { pos: add(gV(0.25, MEET[2] - 4.8), 0, 1.6, 0), look: add(gV(0, MEET[2]), 0, 1.2, 0), fov: 46, roll: -0.04 }, { pos: add(gV(-0.2, MEET[2] - 4.4), 0, 1.5, 0), look: add(gV(0, MEET[2]), 0, 1.2, 0), fov: 46, roll: 0.03 }), f, W(13, "4.4"), 0.9),
      subjects: [["the judgment", pp, 0.2], ["the lawyer", head(l), 0.25], ["the councilman", head(d), 0.25]] }; },
  // But here's the twist.: the sign on the flats, from low down: SHOSHONE RESERVATION, the range behind it
  twist: (s, f) => ({ light: "valleydusk", dof: 0, focus: Vl(SIGN.x, SIGN.y, SIGN.z), sign: "old",
    cam: kick(mv(s, f, { pos: Vl(SIGN.x + 2.4, 1.0, SIGN.z - 10.2), look: Vl(SIGN.x, SIGN.y - 1.0, SIGN.z), fov: 46, roll: 0.06 }, { pos: Vl(SIGN.x + 1.2, 1.2, SIGN.z - 9.6), look: Vl(SIGN.x, SIGN.y - 1.0, SIGN.z), fov: 46, roll: -0.02 }), f, W(14, "twist"), 0.8),
    subjects: [["the sign", Vl(SIGN.x, valleyY(SIGN.x, SIGN.z) + SIGN.y, SIGN.z - 0.2), 0.4]] }),
  // Nobody moved.: an Arapaho couple of the 1930s, standing where they stand
  nobody: (s, f) => { const m = gV(0.5, MEET[2]), w = gV(-0.5, MEET[2] + 0.1);
    return { light: "valleydusk", dof: 0.6, focus: head(L3(m, w, 0.5)), people: [P("ar30", m, "set", 0), P("ar30w", w, "set", 0)],
      cam: kick(orbit(s, f, add(L3(m, w, 0.5), 0, 1.15, 0), [14, -8], [5.0, 4.6], [0.0, 0.15], 46, [0.04, -0.03]), f, W(14, "moved"), 0.9), subjects: [["the man", head(m), 0.25], ["the woman", head(w), 0.25]] }; },
  // The Arapaho's right to stay was recognized...: the same two, close, easier now
  stay: (s, f) => { const m = gV(0.5, MEET[2]), w = gV(-0.5, MEET[2] + 0.1), c = L3(m, w, 0.5);
    return { light: "valley", dof: 0.7, focus: head(c), people: [P("ar30", m, "smile", 0), P("ar30w", w, "smile", 0)],
      cam: mv(s, f, { pos: add(c, -0.4, 1.5, -4.6), look: add(c, 0, 1.28, 0), fov: 44, roll: -0.04 }, { pos: add(c, 0, 1.45, -4.3), look: add(c, 0, 1.28, 0), fov: 44, roll: 0.03 }), subjects: [["the man", head(m), 0.25], ["the woman", head(w), 0.25]] }; },
  // ...and the Shoshone Reservation got a new name: Wind River.: the sign: the old board, then the new one
  rename: (s, f) => { const sw = W(15, "wind");
    return { light: "valley", dof: 0, focus: Vl(SIGN.x, SIGN.y, SIGN.z), sign: f < sw ? "old" : "new",
      cam: kick(mv(s, f, { pos: Vl(SIGN.x - 0.9, 1.6, SIGN.z - 10.0), look: Vl(SIGN.x, SIGN.y - 1.0, SIGN.z), fov: 46, roll: -0.04 }, { pos: Vl(SIGN.x - 0.3, 1.5, SIGN.z - 9.4), look: Vl(SIGN.x, SIGN.y - 1.0, SIGN.z), fov: 46, roll: 0.03 }), f, sw, 1.1),
      subjects: [["the sign", Vl(SIGN.x, valleyY(SIGN.x, SIGN.z) + SIGN.y, SIGN.z - 0.2), 0.4]] }; },
  // Both nations still share it today.: today: one from each nation, side by side, the range behind them
  today: (s, f) => { const a = gV(0.5, MEET[2]), b = gV(-0.5, MEET[2] + 0.05), c = L3(a, b, 0.5);
    return { light: "today", dof: 0.6, focus: head(c), people: [P("now2", a, "smile", 0), P("now1", b, "smile", 0)],
      cam: orbit(s, f, add(c, 0, 1.15, 0), [-14, 10], [5.0, 4.6], [0.1, 0.2], 46, [-0.04, 0.03]), subjects: [["the two neighbours", head(a), 0.25]] }; },
  // So... which promise did the government break?: the government's man, a paper in each hand
  which: (s, f) => { const pl: V3 = add(AGT, 0.46, 1.22, -0.14), pr: V3 = add(AGT, -0.46, 1.22, -0.14), bob = 0.03 * Math.sin(t(f - s.a) * 6);
    return { light: "valley", dof: 0.7, focus: head(AGT), cards: [{ kind: "form", p: add(pl, 0, 0.1 + bob, -0.02), spin: 0.06, s: 1 }, { kind: "form", p: add(pr, 0, 0.1 - bob, -0.02), spin: -0.06, s: 1 }],
      people: [P("agent", AGT, "nervous", 0, { hw: [add(pl, 0, bob, 0), add(pr, 0, -bob, 0)] })],
      cam: mv(s, f, { pos: add(AGT, 0.4, 1.45, -4.0), look: add(AGT, 0, 1.2, 0), fov: 44, roll: 0.04 }, { pos: add(AGT, 0, 1.4, -3.7), look: add(AGT, 0, 1.2, 0), fov: 44, roll: -0.03 }), subjects: [["the agent", head(AGT), 0.25]] }; },
  // The one to the Shoshone...: Washakie
  tosho: (s, f) => ({ light: "valley", dof: 0.8, focus: head(WK), closeup: true, people: [P("washakie", WK, "set", 0)], cam: close(s, f, WK, -1), subjects: [["Washakie", head(WK), 0.25]] }),
  // ...the one to the Arapaho...: Black Coal
  toara: (s, f) => ({ light: "valley", dof: 0.8, focus: head(BC), closeup: true, people: [P("blackcoal", BC, "set", 0)], cam: close(s, f, BC, 1), subjects: [["Black Coal", head(BC), 0.25]] }),
  // ...or both?: the two of them, the opening picture
  both: (s, f) => ({ ...hookSt(0), cam: kick(orbit(s, f, add(MG, 0, 1.2, 0), [10, -4], [5.2, 4.8], [0.1, 0.2], 46, [0.04, -0.03]), f, W(17, "both"), 0.8) }),
  // loop: back to the opening frame. The subscribe card plays here: both leaders are held right of centre (their heads
  // above the Shorts buttons) and seen from low down, so the mascot's spot on the left is open sky
  end: (s, f) => { const st = hookSt(0), c0 = st.cam, hold: Cam = { ...c0, pos: add(c0.pos, 0.5, -0.8, -2.0), look: add(c0.look, 0.56, 0.2, 0), fov: 44 }, back = f >= s.b - 10, k = back ? smooth((f - (s.b - 10)) / 7) : 0;
    // for the card they stand closer together, Black Coal half a step behind; they step back to the opening places as it loops
    const wk = L3(gV(-0.25, MEET[2]), WK, k), bc = L3(gV(0.25, MEET[2] + 0.5), BC, k);
    return { ...st, people: [P("blackcoal", bc, back ? "set" : "smile", -1), P("washakie", wk, back ? "set" : "smile", 1)], cam: !back ? move({ ...hold, pos: add(hold.pos, 0.3, 0.05, -0.4) }, hold, f, s.a, s.a + 20, smooth, 0) : move(hold, c0, f, s.b - 10, s.b - 3, smooth, 0) }; },
};

/** every shot is hand-held: a slow sway on top of its move (not the loop frames) */
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, loop = s.g === "hook" ? clamp01(f / 20) : s.g === "end" ? clamp01((TOTAL - 3 - f) / 20) : 1, sw = SHAKE.sway * 0.0032 * Math.min(d, 60) * loop;
  return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
/** a sideways blur on the cuts that whip */
const WHIP = new Set(["one", "treaty", "valley1", "arap", "where", "nohome", "buffalo", "washington", "march", "onto", "told", "owners", "sued", "court", "twist", "rename", "today", "which"]);
export const whipAt = (s: ShotDef, f: number) => (WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0);

// ---------------- name tags and stamps (Shorts: nothing important above y = 19 %) ----------------
export type Item = { key: string; kind: "stamp" | "pill" | "call"; text: string; sub?: string; f0: number; f1: number; y: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const DARK = "#2f2a3a", RED = "#e0332e", GREEN = "#2f9a57";
export const ITEMS = (): Item[] => ([
  { key: "enemies", kind: "stamp", text: "2 ENEMY NATIONS", f0: W(0, "two"), f1: B("hook"), y: 21, rot: -3, bg: RED, fg: "#ffffff", size: 110 },
  { key: "oneres", kind: "stamp", text: "1 RESERVATION", f0: W(0, "one"), f1: B("one"), y: 22, rot: 3, bg: DARK, fg: "#ffffff", size: 120 },
  // said by the voice at the same moment: this stamp stands in the caption's place (CAPTION_MUTE), never above it
  { key: "temp", kind: "stamp", text: "\u201CTEMPORARILY\u201D", f0: W(0, "temporarily"), f1: B("temp"), y: 65.5, rot: -2, bg: RED, fg: "#ffffff", size: 110 },
  { key: "148", kind: "stamp", text: "148 YEARS AGO", f0: W(0, "148") + 2, f1: B("years"), y: 21, rot: -3, bg: DARK, fg: "#ffffff", size: 120 },
  { key: "1868", kind: "stamp", text: "1868", f0: W(1, "1868"), f1: B("treaty"), y: 21.5, rot: -4, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "valley", kind: "pill", text: "WIND RIVER VALLEY", sub: "Wyoming", f0: W(1, "wind"), f1: B("valley1"), y: 22, size: 80 },
  { key: "shoshone", kind: "pill", text: "EASTERN SHOSHONE", sub: "Chief Washakie", f0: W(1, "eastern"), f1: B("shoshone"), y: 21, size: 80 },
  { key: "arapaho", kind: "pill", text: "NORTHERN ARAPAHO", f0: W(2, "another"), f1: B("arap"), y: 21, size: 80 },
  { key: "promised", kind: "stamp", text: "PROMISED", f0: W(2, "promised"), f1: B("promise"), y: 22, rot: -4, bg: GREEN, fg: "#ffffff", size: 130 },
  { key: "10y", kind: "stamp", text: "10 YEARS LATER", f0: W(4, "ten"), f1: W(4, "no") - 1, y: 21, rot: -3, bg: DARK, fg: "#ffffff", size: 120 },
  { key: "nohome", kind: "stamp", text: "NO HOME", f0: W(4, "no"), f1: B("nohome"), y: 21, rot: 3, bg: RED, fg: "#ffffff", size: 140 },
  { key: "bc", kind: "pill", text: "BLACK COAL", sub: "Northern Arapaho chief", f0: W(5, "black"), f1: B("chiefs"), y: 21, size: 84 },
  { key: "sn", kind: "pill", text: "SHARP NOSE", sub: "Northern Arapaho chief", f0: W(5, "sharp") - 4, f1: B("chiefs2"), y: 21, size: 84 },
  { key: "dc", kind: "pill", text: "WASHINGTON", sub: "1877", f0: W(5, "washington"), f1: W(5, "president") - 1, y: 20.5, size: 84 },
  { key: "hayes", kind: "pill", text: "PRESIDENT HAYES", f0: W(5, "president"), f1: B("washington"), y: 20.5, size: 80 },
  { key: "temporary", kind: "stamp", text: "A TEMPORARY PLACE", f0: W(6, "was"), f1: B("approved"), y: 65.5, rot: -2, bg: RED, fg: "#ffffff", size: 96 },
  { key: "march", kind: "pill", text: "MARCH 1878", f0: W(7, "march"), f1: W(7, "army") - 1, y: 21, size: 90 },
  { key: "escort", kind: "stamp", text: "ARMY ESCORT", f0: W(7, "army"), f1: B("march"), y: 21, rot: 3, bg: DARK, fg: "#ffffff", size: 120 },
  { key: "950", kind: "stamp", text: "950 PEOPLE", f0: W(7, "950"), f1: B("people950"), y: 21, rot: -3, bg: DARK, fg: "#ffffff", size: 130 },
  { key: "4y", kind: "stamp", text: "4 YEARS EARLIER", f0: W(8, "4"), f1: B("war"), y: 21, rot: -3, bg: DARK, fg: "#ffffff", size: 110 },
  { key: "war", kind: "stamp", text: "AT WAR", f0: W(8, "war"), f1: B("war2"), y: 21, rot: 3, bg: RED, fg: "#ffffff", size: 150 },
  { key: "temp2", kind: "stamp", text: "\u201CTEMPORARY\u201D", f0: W(9, "temporary"), f1: B("told"), y: 21.5, rot: -3, bg: RED, fg: "#ffffff", size: 120 },
  { key: "wk", kind: "pill", text: "CHIEF WASHAKIE", sub: "Eastern Shoshone", f0: W(9, "washakie"), f1: B("washakie"), y: 21, size: 84 },
  { key: "move", kind: "stamp", text: "MOVE THEM", f0: W(9, "move"), f1: B("pressing"), y: 21.5, rot: 3, bg: DARK, fg: "#ffffff", size: 130 },
  ...[1888, 1898, 1908, 1918].map((y, k) => ({ key: "y" + y, kind: "stamp" as const, text: String(y), f0: A(10) + 2 + k * 9, f1: k === 3 ? B("never") : A(10) + 2 + (k + 1) * 9, y: 21.5, rot: k % 2 ? 3 : -3, bg: DARK, fg: "#ffffff", size: 150 })),
  { key: "sue", kind: "stamp", text: "THE SHOSHONE SUE", f0: W(12, "sued"), f1: B("sued"), y: 21, rot: -3, bg: DARK, fg: "#ffffff", size: 104 },
  { key: "scotus", kind: "pill", text: "U.S. SUPREME COURT", sub: "1937 and 1938", f0: W(12, "supreme"), f1: B("court"), y: 20.5, size: 76 },
  { key: "award", kind: "stamp", text: "$4.4 MILLION", f0: W(13, "4.4"), f1: B("award"), y: 65.5, rot: -2, bg: GREEN, fg: "#ffffff", size: 130 },
  { key: "nobody", kind: "stamp", text: "NOBODY MOVED", f0: W(14, "nobody"), f1: B("nobody"), y: 65.5, rot: 2, bg: DARK, fg: "#ffffff", size: 116 },
  { key: "stay", kind: "stamp", text: "RIGHT TO STAY", f0: W(15, "right"), f1: B("stay"), y: 21, rot: -3, bg: GREEN, fg: "#ffffff", size: 120 },
  { key: "now", kind: "pill", text: "WIND RIVER", sub: "today", f0: W(16, "still"), f1: B("today"), y: 21, size: 90 },
] as Item[]).filter((i) => i.f1 > i.f0)
  // every label fits the 1080 px frame with a margin, at its largest pop-in size
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
/** caption words that a label says at the same moment in the same place are left out of the captions: [first frame, end frame) of the words' onsets.
 *  Rule (Daniel, Dec 4): the same words never appear twice on screen. A gold callout that only repeats the caption is not made at all. */
export const CAPTION_MUTE: [number, number][] = [[W(0, "temporarily"), W(0, "temporarily") + 1], [W(6, "was"), W(6, "place") + 1], [W(13, "4.4"), W(13, "dollars") + 1], [W(14, "nobody"), W(14, "moved") + 1]];
void Wn; void expo; void head; void ARA; void BENCH; void gP;
