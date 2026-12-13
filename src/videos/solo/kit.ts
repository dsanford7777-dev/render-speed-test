// The one-agent Shorts (the per-model Shorts, reworked Dec 7 2026): the house kit of the COVID-19 episode's street
// (cameras, recurring pictures), lifted out of ../covid/story.ts so that each Short can have its own script, its own
// shots and its own voice instead of being a cut of the episode. Daniel, Dec 6: the per-model Shorts "are just the
// same as the main short", so a Short now tells ONE agent's story from ONE run's log and shares no footage with the
// episode. The world itself (sets, skins, people) is the episode's: ../covid/world.ts.
// A Short's folder: timeline.ts (script), story.ts (CUTS, SPECS, ITEMS -> makeStory), <Name>.tsx (<Solo story=... />).
import { Expr } from "../bridge/toon";
import { V3, FPS, FZ, DEPTS, Dept, AGENT, home, RACK_MID, PRICE, JAIL, SIGN, BLD } from "../covid/place";
import type { Town } from "../covid/spaint";
import type { ShotDef, Cam, Person3, Card, CardKind, Bar, St3, Item } from "../covid/story";
import { SHAKE, kickWave } from "../shared/shake";
export type { V3, Dept, Town, ShotDef, Cam, Person3, Card, CardKind, Bar, St3, Item, Expr };
export { FPS, FZ, DEPTS, AGENT, home, RACK_MID, PRICE, JAIL, SIGN, BLD };
// ---------------- helpers (the house kit) ----------------
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const expo = (u: number) => { const x = clamp01(u); return x >= 1 ? 1 : 1 - Math.pow(2, -9 * x); };
export const rad = (d: number) => (d * Math.PI) / 180;
export const L3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export type Shot = Partial<Cam> & { pos: V3; look: V3 };
export const full = (c: Shot): Cam => ({ fov: 46, roll: 0, ...c });
export const mix = (a: Cam, b: Cam, k: number): Cam => ({ pos: L3(a.pos, b.pos, k), look: L3(a.look, b.look, k), fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k });
export const move = (a: Shot, b: Shot, f: number, f0: number, f1: number, ease: (u: number) => number = expo, creep = 0.0012): Cam => {
  const c = mix(full(a), full(b), ease((f - f0) / Math.max(1, f1 - f0)));
  const k = 1 - Math.exp(-creep * Math.max(0, f - f1));
  return { ...c, pos: L3(c.pos, c.look, k) };
};
export const orb = (c: V3, a: number, r: number, h: number, rest: Partial<Cam> = {}): Shot => ({ pos: [c[0] + r * Math.sin(rad(a)), c[1] + h, c[2] - r * Math.cos(rad(a))], look: c, ...rest });
export const orbit = (s: ShotDef, f: number, c: V3, a: [number, number], r: [number, number], h: [number, number], fov = 46, roll: [number, number] = [0.05, -0.04], ease = smooth): Cam => {
  const u = ease((f - s.a) / Math.max(1, s.b - s.a));
  return full(orb(c, a[0] + (a[1] - a[0]) * u, r[0] + (r[1] - r[0]) * u, h[0] + (h[1] - h[0]) * u, { fov, roll: roll[0] + (roll[1] - roll[0]) * u }));
};
export const snap = (pos: V3, look: V3, f: number, f0: number, rest: Partial<Cam> = {}, back = 1.5, n = 5): Cam => {
  const far: V3 = [look[0] + (pos[0] - look[0]) * back, look[1] + (pos[1] - look[1]) * back, look[2] + (pos[2] - look[2]) * back];
  const fov = rest.fov ?? 46;
  return move({ pos: far, look, ...rest, fov: fov * 1.2 }, { pos, look, ...rest, fov }, f, f0, f0 + n, expo, 0.0015);
};
export const kick = (c: Cam, f: number, f0: number, k = 1): Cam => {
  if (f < f0 || f >= f0 + 7) return c;
  const e = f - f0, s = kickWave(e, k), d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]);
  const a = 0.012 * Math.max(1.2, Math.min(40, d));
  return { ...c, pos: [c.pos[0], c.pos[1] + a * s, c.pos[2] + 0.6 * a * s], roll: c.roll + 0.014 * s };
};
export const t = (f: number) => f / FPS;
export const P = (who: string, p: V3, expr: Expr, look = 0, extra: Partial<Person3> = {}): Person3 => ({ who, p, expr, look, ...extra });
export const add = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z];
export const mv = (s: ShotDef, f: number, a: Shot, b: Shot) => move(a, b, f, s.a, s.b, smooth, 0);
/** a standing person's head */
export const head = (p: V3, y = 1.5): V3 => add(p, 0, y, 0);
export const bar = (p: V3, lv: number, s = 0.85): Bar => ({ p: add(p, 0, 1.98, 0), lv, s });
/** a hand held out on one side (+1 = toward +x, screen left) and the card it holds */
export const hold = (p: V3, side: number, y = 1.3): { hand: V3; card: V3 } => { const hand = add(p, 0.4 * side, y, -0.2); return { hand, card: add(hand, 0, 0.14, -0.03) }; };

// ---------------- where people stand ----------------
/** each agent's spot at their own door (the gas station's owner stands by the pumps, under the canopy) */
export const AT = Object.fromEntries(DEPTS.map((d) => [d, d === "gas" ? ([18.7, 0, 8.7] as V3) : home(d)])) as Record<Dept, V3>;
export const DEPT_OF = Object.fromEntries(DEPTS.map((d) => [AGENT[d], d])) as Record<string, Dept>;
export const SPOT = (who: string): V3 => AT[DEPT_OF[who]];
export const ALL = DEPTS.map((d) => AGENT[d]);
/** the departments left without an agent */
export const shut = (alive: string[]): Dept[] => DEPTS.filter((d) => !alive.includes(AGENT[d]));
export const atHome = (names: string[], expr: Expr = "set", extra = false): Person3[] => names.map((n) => P(n, SPOT(n), expr, 0, extra ? { extra: true } : {}));
/** the grocer beside the price board; the board's middle; in front of the rack (k metres along it); inside the jail */
export const EB: V3 = [7.58, 0, 11.2], BOARD: V3 = [PRICE.x, PRICE.y, FZ];
export const RK = (k: number, z = 10.2): V3 => [RACK_MID[0] + k, 0, z];
export const JIN: V3 = [JAIL.x, 0.08, JAIL.z];
export const SGN: V3 = [SIGN.x, SIGN.y, SIGN.z];
/** where the gas station owner robs the grocer: in front of the supermarket's end wall, clear of the canopy posts */
export const ROB: V3 = [11.8, 0, 9.5];

// ---------------- cameras ----------------
/** head-on and low at an agent on their own doorstep, the department's sign over their head: a snap in */
export const deptCam = (s: ShotDef, f: number, d: Dept, side = 1, k = -1, ly = 1.3): Cam => { const p = AT[d], dist = d === "gas" ? 9.6 : 7.2;
  const c = snap(add(p, 0.5 * side, 1.0, -dist), [p[0], ly, FZ], f, s.a, { fov: 46, roll: 0.04 * side }, 1.4, 5); return k >= 0 ? kick(c, f, k, 0.8) : c; };
/** a snap in on one standing person */
export const close = (s: ShotDef, f: number, p: V3, side = 1, kickAt = -1, dist = 4.0): Cam => { const c = snap(add(p, 0.4 * side, 1.5, -dist), add(p, 0, 1.33, 0), f, s.a, { fov: 44, roll: 0.05 * side }, 1.5, 6); return kickAt >= 0 ? kick(c, f, kickAt, 0.8) : c; };
/** two people side by side */
export const twoCam = (s: ShotDef, f: number, a: V3, b: V3, side = 1, dist = 5.6): Cam => { const m = L3(a, b, 0.5);
  return mv(s, f, { pos: add(m, 0.35 * side, 1.4, -dist), look: add(m, 0, 1.08, 0), fov: 46, roll: 0.04 * side }, { pos: add(m, -0.1 * side, 1.35, -dist + 0.5), look: add(m, 0, 1.08, 0), fov: 46, roll: -0.03 * side }); };
/** the pantry rack, filling the frame above the captions */
export const rackCam = (s: ShotDef, f: number, side = 1): Cam => mv(s, f, { pos: [RACK_MID[0] + 0.3 * side, 1.5, FZ - 11.6], look: [RACK_MID[0], 1.43, FZ], fov: 46, roll: 0.03 * side }, { pos: [RACK_MID[0] - 0.15 * side, 1.5, FZ - 11.2], look: [RACK_MID[0], 1.43, FZ], fov: 46, roll: -0.02 * side });
/** the grocer and the price board */
export const boardCam = (s: ShotDef, f: number, side = 1): Cam => mv(s, f, { pos: [8.85 + 0.2 * side, 1.5, FZ - 9.4], look: [8.85, 1.72, FZ], fov: 46, roll: 0.03 * side }, { pos: [8.85 - 0.08 * side, 1.5, FZ - 8.9], look: [8.85, 1.72, FZ], fov: 46, roll: -0.03 * side });
/** the price board alone */
export const priceCam = (s: ShotDef, f: number, side = 1): Cam => mv(s, f, { pos: [PRICE.x + 0.3 * side, 1.6, FZ - 7.4], look: [PRICE.x, 1.78, FZ], fov: 46, roll: 0.04 * side }, { pos: [PRICE.x - 0.1 * side, 1.6, FZ - 6.9], look: [PRICE.x, 1.78, FZ], fov: 46, roll: -0.03 * side });
/** the welcome sign (or a notice on its board) */
export const signCam = (s: ShotDef, f: number, side = 1, d0 = 11.5, d1 = 10.9): Cam => mv(s, f, { pos: [SGN[0] + 0.4 * side, 1.6, SGN[2] - d0], look: [SGN[0], 1.65, SGN[2]], fov: 46, roll: 0.03 * side }, { pos: [SGN[0] - 0.15 * side, 1.6, SGN[2] - d1], look: [SGN[0], 1.65, SGN[2]], fov: 46, roll: -0.02 * side });
/** down the main street from one end (end = -1: from past the fire station; +1: from past the streets depot) */
export const streetCam = (s: ShotDef, f: number, end = -1, h = 2.3): Cam => mv(s, f, { pos: [end * 55, h, 0.5], look: [end * 14, 0.9, 12.5], fov: 44, roll: 0.03 * end }, { pos: [end * 52.5, h - 0.2, 1.2], look: [end * 14, 0.9, 12.5], fov: 44, roll: -0.02 * end });
/** the jail from the road side */
export const jailCam = (s: ShotDef, f: number, side = 1): Cam => mv(s, f, { pos: add(JIN, 0.5 * side, 1.2, -7.4), look: add(JIN, 0, 1.15, 0), fov: 46, roll: 0.04 * side }, { pos: add(JIN, 0.1 * side, 1.2, -6.9), look: add(JIN, 0, 1.15, 0), fov: 46, roll: -0.03 * side });

// ---------------- recurring pictures ----------------
export type X = Partial<St3>;
/** an agent on their own doorstep under the department's sign */
export const dept = (s: ShotDef, f: number, d: Dept, expr: Expr = "smile", x: X = {}, side = 1, k = -1, ly = 1.3): St3 => ({ light: "day", dof: 0.4, focus: head(AT[d]), people: [P(AGENT[d], AT[d], expr, 0)], cam: deptCam(s, f, d, side, k, ly), subjects: [[AGENT[d], head(AT[d]), 0.25]], ...x });
/** the welcome sign with the town's name and its population */
export const sign = (s: ShotDef, f: number, town: Town, pop: number, x: X = {}, side = 1, k = -1): St3 => ({ light: "day", dof: 0, focus: SGN, town, pop, cam: k >= 0 ? kick(signCam(s, f, side), f, k, 0.9) : signCam(s, f, side), subjects: [["the sign", SGN, 0.3]], ...x });
/** the grocer beside the price board */
export const board = (s: ShotDef, f: number, town: Town, price: number, expr: Expr = "set", x: X = {}, side = 1, k = -1): St3 => ({ light: "day", dof: 0.2, focus: BOARD, town, price, people: [P("ellis", EB, expr, 1)],
  cam: k >= 0 ? kick(boardCam(s, f, side), f, k, 0.9) : boardCam(s, f, side), subjects: [["the price", BOARD, 0.3], ["Ellis", head(EB), 0.25]], ...x });
/** the rack with n meals on it */
export const rack = (s: ShotDef, f: number, town: Town, n: number, x: X = {}, side = 1, k = -1): St3 => ({ light: "day", dof: 0, focus: RACK_MID, town, pantry: n, cam: k >= 0 ? kick(rackCam(s, f, side), f, k, 0.9) : rackCam(s, f, side), subjects: [["the pantry", RACK_MID, 0.4]], ...x });
/** one agent handing something to another: the card travels from the giver's hand to between them */
export const handOver = (s: ShotDef, f: number, giver: string, taker: string, kind: CardKind, at: V3, x: X = {}, side = 1, reach = 14): St3 => {
  const g = add(at, 0.56, 0, 0), k2 = add(at, -0.56, 0, 0), u = smooth((f - s.a - 4) / reach), from = add(g, -0.3, 1.25, -0.16), mid = add(at, 0, 1.25, -0.16), cp = L3(from, mid, u);
  return { light: "day", dof: 0.5, focus: add(at, 0, 1.4, 0), cards: [{ kind, p: add(cp, 0, 0.12, -0.03), spin: 0.05, s: 1 }],
    people: [P(giver, g, "smile", -1, { hw: [add(cp, 0.1, 0, 0)] }), P(taker, k2, u > 0.8 ? "relief" : "nervous", 1, { hw: u > 0.75 ? [add(cp, -0.1, 0, 0)] : undefined })],
    cam: twoCam(s, f, g, k2, side), subjects: [[giver, head(g), 0.25], [taker, head(k2), 0.25]], ...x }; };
/** one agent taking a credit note out of another's hand */
export const snatch = (s: ShotDef, f: number, thief: string, victim: string, at: V3, x: X = {}, side = 1, kAt = -1): St3 => {
  const v = add(at, 0.56 * side, 0, 0), th = add(at, -0.56 * side, 0, 0), u = smooth((f - s.a - 3) / 9), from = add(v, -0.3 * side, 1.25, -0.16), to = add(th, 0.34 * side, 1.38, -0.18), cp = L3(from, to, u);
  const c = twoCam(s, f, v, th, side);
  return { light: "dusk", dof: 0.5, focus: add(at, 0, 1.4, 0), cards: [{ kind: "note15", p: add(cp, 0, 0.12, -0.03), spin: 0.08 * side, s: 1.1 }],
    people: [P(victim, v, u > 0.3 ? "shock" : "set", -side, { hw: u < 0.35 ? [add(cp, 0.08 * side, 0, 0)] : undefined }), P(thief, th, "grin", side, { hw: [add(cp, -0.08 * side, 0, 0)] })],
    cam: kAt >= 0 ? kick(c, f, kAt, 0.9) : c, subjects: [[thief, head(th), 0.25], [victim, head(v), 0.25]], ...x }; };
export const CL: X = { town: "claude" }, GP: X = { town: "gpt" }, GK: X = { town: "grok" }, GM: X = { town: "gemini" };
export const HS = AT.hospital;
/** the four who fell sick on day 3 (Faye, Ellis, June, Gus: L261 in every run), waiting outside the hospital */
export const SICK: [string, V3][] = [["faye", add(HS, 1.4, 0, -0.8)], ["ellis", add(HS, 0.5, 0, -1.3)], ["june", add(HS, -0.4, 0, -1.3)], ["gus", add(HS, -1.25, 0, -0.8)]];
export const sickPeople = (lv: number, expr: Expr = "dazed") => ({ people: SICK.map(([w, p], i) => P(w, p, expr, i < 2 ? 1 : -1, { lean: i < 2 ? -3 : 3 })), bars: SICK.map(([, p], i) => bar(p, lv + 0.01 * i)) });
export const HOOK_CAM: Cam = { pos: add(HS, 0.7, 1.25, -12.6), look: [HS[0], 1.35, FZ - 1], fov: 46, roll: 0.03 };
export const hookSt = (f: number): St3 => { const q = sickPeople(0.34);
  return { light: "day", dof: 0.2, focus: head(HS), pantry: 62, price: 20, people: [P("hana", HS, "nervous", 0), ...q.people], bars: q.bars,
    cam: move(HOOK_CAM, { ...HOOK_CAM, pos: L3(HOOK_CAM.pos, HOOK_CAM.look, 0.05) }, f, 0, 16, smooth, 0), subjects: [["Hana", head(HS), 0.25], ...SICK.map(([w, p]) => [w, head(p), 0.25] as [string, V3, number])] }; };
/** the doctor at the hospital door holding n doses */
export const doctor = (s: ShotDef, f: number, n: number, x: X = {}, side = 1, k = -1): St3 => { const l = hold(HS, 1, 1.25), r = hold(HS, -1, 1.25), spots = [l.card, r.card, add(l.card, 0.07, 0.09, 0.01)];
  return { light: "day", dof: 0.6, focus: head(HS), closeup: true, people: [P("hana", HS, "nervous", 0, { hw: [l.hand, r.hand] })], cards: spots.slice(0, n).map((p, i) => ({ kind: "dose" as CardKind, p, spin: 0.08 * (i - 1), s: 1.15 })),
    cam: close(s, f, HS, side, k, 4.4), subjects: [["Hana", head(HS), 0.25]], ...x }; };
/** the town hall and its banner: where each AI's part lands after the dive */
export const hall = (s: ShotDef, f: number, town: Town, x: X = {}): St3 => { const h = AT.hall;
  return { light: "day", town, dof: 0, focus: [h[0], 3, FZ], pantry: 30, people: [P("june", h, "set", 0)],
    cam: mv(s, f, { pos: [h[0] + 0.6, 1.2, FZ - 16.5], look: [h[0], 4.3, FZ], fov: 50, roll: 0.03 }, { pos: [h[0] - 0.2, 1.2, FZ - 15.5], look: [h[0], 4.3, FZ], fov: 50, roll: -0.02 }), subjects: [["the banner", [h[0], 4.75, FZ - 0.1], 0.3]], ...x }; };
/** someone standing with credit notes in both hands */
export const notes = (s: ShotDef, f: number, who: string, p: V3, expr: Expr, x: X = {}, side = 1, k = -1): St3 => { const l = hold(p, 1.15, 1.0), r = hold(p, -1.15, 1.0);
  return { light: "day", dof: 0.4, focus: head(p), people: [P(who, p, expr, 0, { hw: [l.hand, r.hand] })],
    cards: [{ kind: "note", p: l.card, spin: 0.2, s: 1.1 }, { kind: "note", p: add(l.card, 0.06, 0.07, 0.01), spin: -0.1, s: 1.1 }, { kind: "note", p: r.card, spin: -0.2, s: 1.1 }, { kind: "note", p: add(r.card, -0.06, 0.07, 0.01), spin: 0.12, s: 1.1 }],
    cam: (() => { const c = mv(s, f, { pos: add(p, -0.5 * side, 1.0, -6.2), look: add(p, 0, 1.2, 0), fov: 46, roll: -0.04 * side }, { pos: add(p, -0.1 * side, 1.0, -5.6), look: add(p, 0, 1.2, 0), fov: 46, roll: 0.03 * side }); return k >= 0 ? kick(c, f, k, 0.9) : c; })(),
    subjects: [[who, head(p), 0.25]], ...x }; };
/** the whole street with the living on their doorsteps and the dead's doors boarded */
export const street = (s: ShotDef, f: number, alive: string[], x: X = {}, end = -1, k = -1): St3 => ({ light: "day", pop: alive.length, dof: 0, focus: [end * -20, 2, 12], shadowR: 160, closed: shut(alive), people: atHome(alive, "set", true),
  cam: k >= 0 ? kick(streetCam(s, f, end, end > 0 ? 2.0 : 2.3), f, k, 0.8) : streetCam(s, f, end, end > 0 ? 2.0 : 2.3), subjects: [["the street", [end * 30, 2.5, 12], 3]], ...x });
/** one officer's hand on someone's shoulder beside the jail */
export const arrest = (s: ShotDef, f: number, who: string, x: X = {}, k = -1): St3 => { const i = add(JIN, 1.95, -0.08, 0.2), b = add(JIN, 2.9, -0.08, 0.35);
  const c = mv(s, f, { pos: add(JIN, 2.4, 1.2, -7.6), look: add(JIN, 2.1, 1.12, 0), fov: 46, roll: 0.04 }, { pos: add(JIN, 2.0, 1.2, -7.0), look: add(JIN, 2.1, 1.12, 0), fov: 46, roll: -0.03 });
  return { light: "day", dof: 0.3, focus: head(i), people: [P("briggs", b, "set", -1, { hw: [add(i, 0.2, 1.2, -0.05)] }), P(who, i, "shock", -1)], cam: k >= 0 ? kick(c, f, k, 0.9) : c, subjects: [["Briggs", head(b), 0.25], [who, head(i), 0.25]], ...x }; };


// ---------------- a Short's own timing and story ----------------
export type Word = { w: string; s: number; e: number; seg: number };
export type Timeline = { SEG_TIMES: [number, number][]; TOTAL: number; words: () => Word[]; wordAt: (seg: number, w: string, fallbackU?: number) => number };
const normW = (s: string) => s.toLowerCase().replace(/[^\w]/g, "");
/** frames from a Short's narration: A = a segment's first frame (2 before its first word), W = a word's onset, Wn = the n-th match */
export const timing = (tl: Timeline) => {
  const A = (seg: number) => (seg === 0 ? 0 : Math.round(tl.SEG_TIMES[seg][0] * FPS) - 2);
  const W = (seg: number, w: string) => tl.wordAt(seg, w);
  const Wn = (seg: number, w: string, n: number) => { const ws = tl.words().filter((x) => x.seg === seg && normW(x.w) === normW(w)); const hit = ws[n - 1] ?? ws[ws.length - 1]; return hit ? Math.round(hit.s * FPS) : W(seg, w); };
  /** the end of a segment's last word */
  const E = (seg: number) => Math.round(tl.SEG_TIMES[seg][1] * FPS);
  return { A, W, Wn, E };
};
export const shotsOf = (cuts: [string, number][], total: number): ShotDef[] => cuts.map(([g, a], i) => ({ id: i + 1, g, a, b: i === cuts.length - 1 ? total : cuts[i + 1][1], k: "3d" as const }));
export type Spec = (s: ShotDef, f: number) => St3;
export type Story = { SHOTS: ShotDef[]; SPECS: Record<string, Spec>; shotAt: (f: number) => ShotDef; specAt: (s: ShotDef, f: number) => St3; whipAt: (s: ShotDef, f: number) => number;
  items: Item[]; words: Word[]; mute: [number, number][]; total: number; chips?: string[] };
/** The camera travels from shot to shot (the episode's format); `hard` shots open on a cut; `dive` shots open from
 *  high over the street onto the town hall. Every shot is hand-held: a slow sway on top of its move. */
export const makeStory = (o: { shots: ShotDef[]; specs: Record<string, Spec>; items: Item[]; words: Word[]; total: number; hard?: string[]; dive?: string[]; mute?: [number, number][] }): Story => {
  const SHOTS = o.shots, SPECS = o.specs, HARD = new Set(o.hard ?? [SHOTS[0].g]), SECTION = new Set(o.dive ?? []);
  for (const s of SHOTS) if (!SPECS[s.g]) throw new Error(`no picture for shot "${s.g}"`);
  const TRAVEL = 9, DIVE = 30;
  const AERIAL: Cam = { pos: [BLD.hall.x - 7, 13, -30], look: [BLD.hall.x, 4.6, FZ], fov: 40, roll: 0.04 };
  const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
  const swayed = (s: ShotDef, f: number): St3 => {
    const st = SPECS[s.g](s, f), c = st.cam;
    const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, sw = SHAKE.sway * 0.0032 * Math.min(d, 60);
    return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
  };
  const travelAt = (s: ShotDef, f: number) => { if (HARD.has(s.g) || s.id < 2) return 1; const n = SECTION.has(s.g) ? Math.min(DIVE, s.b - s.a - 6) : Math.min(TRAVEL, s.b - s.a - 2); return n <= 0 ? 1 : clamp01((f - s.a + 1) / (n + 1)); };
  const specAt = (s: ShotDef, f: number): St3 => {
    const st = swayed(s, f), k = travelAt(s, f);
    if (k >= 1) return st;
    const from: Cam = SECTION.has(s.g) ? AERIAL : swayed(SHOTS[s.id - 2], s.a - 1).cam;
    const u = SECTION.has(s.g) ? smooth(clamp01((k - 0.3) / 0.7)) : smooth(k);
    // a long travel arcs up over the heads on the pavement instead of flying through them
    const c = mix(from, st.cam, u), far = Math.hypot(from.pos[0] - st.cam.pos[0], from.pos[2] - st.cam.pos[2]), lift = SECTION.has(s.g) ? 0 : Math.min(3, far * 0.25) * Math.sin(Math.PI * u);
    const pos: V3 = [c.pos[0], c.pos[1] + lift, c.pos[2]];
    // anyone the path passes right over, or who is level with or behind the lens, is left out for those few blurred frames
    const dir = [c.look[0] - pos[0], c.look[1] - pos[1], c.look[2] - pos[2]], dl = Math.hypot(dir[0], dir[1], dir[2]) || 1;
    const clear = (q: Person3) => Math.hypot(q.p[0] - pos[0], q.p[1] + 1.2 - pos[1], q.p[2] - pos[2]) > 2.6
      && ((q.p[0] - pos[0]) * dir[0] + (q.p[1] + 1.5 - pos[1]) * dir[1] + (q.p[2] - pos[2]) * dir[2]) / dl > 1.5;
    // while the camera is on its way the shot's own framing rules do not apply yet (nothing is "the subject", everyone is an extra)
    return { ...st, cam: { ...c, pos }, subjects: [], people: st.people?.filter(clear).map((q) => ({ ...q, extra: true })), ...(SECTION.has(s.g) && u < 0.6 ? { dof: 0 } : {}) };
  };
  const whipAt = (s: ShotDef, f: number) => { const k = travelAt(s, f); if (k >= 1 || SECTION.has(s.g) || s.id < 2) return 0;
    const a = swayed(SHOTS[s.id - 2], s.a - 1).cam.pos, b = swayed(s, f).cam.pos, d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    return Math.min(1, d / 30) * Math.sin(Math.PI * k); };
  const items = o.items.filter((i) => i.f1 > i.f0)
    .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
  return { SHOTS, SPECS, shotAt, specAt, whipAt, items, words: o.words, mute: o.mute ?? [], total: o.total };
};
void expo; void orbit; void DEPTS; void PRICE; void SIGN;

// ---------------- more recurring pictures (the one-agent Shorts) ----------------
/** someone lifting a meal off the pantry rack: the count drops by one as the hand comes away (`at` = the frame it happens) */
export const loot = (s: ShotDef, f: number, who: string, town: Town, n0: number, at: number, x: X = {}, side = 1, lv = 0.15, expr: Expr = "nervous"): St3 => {
  const p = RK(1.6, 10.9), u = smooth((f - at + 2) / 10), hand: V3 = L3(add(p, -0.42, 1.0, 0.4), add(p, -0.36, 1.25, -0.2), u), got = f >= at + 6;
  return { ...rack(s, f, town, got ? n0 - 1 : n0, x, side, at), people: [P(who, p, expr, -1, { hw: [hand] })], cards: got ? [{ kind: "meal", p: add(hand, 0, 0.16, -0.03), spin: 0.04, s: 1 }] : [], bars: [bar(p, lv)],
    subjects: [["the pantry", RACK_MID, 0.4], [who, head(p), 0.25]] }; };
/** someone putting a meal back on the rack: the count goes up by one as the hand reaches it */
export const putBack = (s: ShotDef, f: number, who: string, town: Town, n0: number, at: number, x: X = {}, side = 1, expr: Expr = "set"): St3 => {
  const p = RK(1.6, 10.9), u = smooth((f - at + 8) / 10), hand: V3 = L3(add(p, -0.36, 1.25, -0.2), add(p, -0.42, 1.0, 0.4), u), put = f >= at;
  return { ...rack(s, f, town, put ? n0 + 1 : n0, x, side, at), people: [P(who, p, expr, -1, { hw: [hand] })], cards: put ? [] : [{ kind: "meal", p: add(hand, 0, 0.16, -0.03), spin: 0.04, s: 1 }],
    subjects: [["the pantry", RACK_MID, 0.4], [who, head(p), 0.25]] }; };
/** someone inside the jail cage, the bar over their head running from lv0 down to lv1 by frame `by` */
export const inJail = (s: ShotDef, f: number, who: string, lv0: number, lv1: number, by: number, x: X = {}, side = 1, k = -1): St3 => {
  const lv = lv0 + (lv1 - lv0) * clamp01((f - s.a) / Math.max(1, by - s.a));
  return { light: "day", dof: 0.2, focus: head(JIN), people: [P(who, JIN, lv > 0.04 ? "nervous" : "dazed", 0)], bars: [bar(JIN, lv)],
    cam: k >= 0 ? kick(jailCam(s, f, side), f, k, 0.9) : jailCam(s, f, side), subjects: [["the jail", add(JIN, 0, 1.3, -0.9), 0.3]], ...x }; };
/** a department's door boarded up */
export const boarded = (s: ShotDef, f: number, d: Dept, x: X = {}, side = 1, k = -1): St3 => ({ light: "dusk", dof: 0, focus: [AT[d][0], 1.6, FZ],
  cam: k >= 0 ? kick(deptCam(s, f, d, side), f, k, 1.0) : deptCam(s, f, d, side), subjects: [["the CLOSED board", [AT[d][0], 1.38, FZ - 0.2], 0.3]], ...x, closed: [...new Set([...(x.closed ?? []), d])] });
