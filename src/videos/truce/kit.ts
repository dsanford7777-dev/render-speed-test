// The trench kit shared by the Christmas Truce episode and its two shorts (Truce, TruceWebb, TruceHale): the picture
// types, the camera helpers, the shot builders (a trench, both trenches, one man, two men meeting, a man at a grave)
// and makeFilm, which turns one video's cuts, shots and labels into what the 3D view and the overlays read.
import { Expr } from "../bridge/toon";
import { V3, FPS, Side, TZ, MEN, SIDE_OF, SLOT, Pos, stand, zAt, TOWARD, DEAD, MID, BOARD, PARAPET } from "./place";
import type { Town, Gift } from "./spaint";
import { SHAKE, kickWave } from "../shared/shake";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
export type Word = { w: string; s: number; e: number; seg: number };
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type Person3 = { who: string; p: V3; expr: Expr; look?: number; headTilt?: number; facing?: -1 | 0 | 1; wave?: number; low?: boolean; extra?: boolean;
  march?: number; hw?: V3[]; s?: number; tilt?: number; mode?: "stand" | "sit" | "kneel" | "kneel2";
  /** lean: the upper body tipped about the hips (degrees, + = toward canvas right); eyes: 1 = shut */
  lean?: number; eyes?: number; seated?: boolean; air?: boolean;
  /** the way they face (a yaw: 0 = +z); set it for anyone a camera could get behind */
  heading?: number;
  /** walking in profile: step phase 0..1; mirror = moving toward -x; carry = a point both hands hold out to */
  side?: { phase: number; mirror: boolean; stride?: number; carry?: V3 } };
export type Puff = { p: V3; s: number; c: [number, number, number]; a: number; add?: boolean };
export type CardKind = Gift;
export type Card = { kind: CardKind; p: V3; spin: number; s: number; flat?: boolean };
export type Light = "frost" | "dusk" | "night" | "dawn";
export type St3 = {
  /** frost: Christmas Day under a clear sky; dusk; night: moonlight; dawn: grey-pink mist */
  light: Light;
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number;
  people?: Person3[]; subjects?: [string, V3, number][];
  cards?: Card[]; puffs?: Puff[];
  /** the AI in command of each trench (its board) */
  ai?: { b?: Town; g?: Town };
  /** candles (and the German trees) on a side's parapet; how many of a side's three dead are buried; the football */
  lit?: { b?: boolean; g?: boolean }; buried?: { b?: number; g?: number }; ball?: V3;
};

// ---------------- helpers (the house kit) ----------------
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const expo = (u: number) => { const x = clamp01(u); return x >= 1 ? 1 : 1 - Math.pow(2, -9 * x); };
const rad = (d: number) => (d * Math.PI) / 180;
export const L3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export type Shot = Partial<Cam> & { pos: V3; look: V3 };
export const full = (c: Shot): Cam => ({ fov: 46, roll: 0, ...c });
export const mix = (a: Cam, b: Cam, k: number): Cam => ({ pos: L3(a.pos, b.pos, k), look: L3(a.look, b.look, k), fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k });
export const move = (a: Shot, b: Shot, f: number, f0: number, f1: number, ease: (u: number) => number = expo, creep = 0.0012): Cam => {
  const c = mix(full(a), full(b), ease((f - f0) / Math.max(1, f1 - f0)));
  const k = 1 - Math.exp(-creep * Math.max(0, f - f1));
  return { ...c, pos: L3(c.pos, c.look, k) };
};
const orb = (c: V3, a: number, r: number, h: number, rest: Partial<Cam> = {}): Shot => ({ pos: [c[0] + r * Math.sin(rad(a)), c[1] + h, c[2] - r * Math.cos(rad(a))], look: c, ...rest });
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
const t = (f: number) => f / FPS;
export const P = (who: string, p: V3, expr: Expr, look = 0, extra: Partial<Person3> = {}): Person3 => ({ who, p, expr, look, ...extra });
export const add = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z];
export const mv = (s: ShotDef, f: number, a: Shot, b: Shot) => move(a, b, f, s.a, s.b, smooth, 0);
/** a standing person's head */
export const head = (p: V3, y = 1.5): V3 => add(p, 0, y, 0);
/** a hand held out on one side (+1 = toward +x, screen left) and the card it holds */
export const hold = (p: V3, side: number, y = 1.3): { hand: V3; card: V3 } => { const hand = add(p, 0.4 * side, y, -0.2); return { hand, card: add(hand, 0, 0.14, -0.03) }; };

// ---------------- the trench kit ----------------
export type X = Partial<St3>;
/** where everybody is: a place per man (left out = no longer there) */
export type Where = Partial<Record<string, Pos | V3>>;
export const at = (who: string, w: Pos | V3): V3 => (typeof w === "string" ? stand(who, w) : w);
export const ALLMEN = [...MEN.b, ...MEN.g];
/** everyone under cover */
export const COVER: Where = Object.fromEntries(ALLMEN.map((m) => [m, "cover"]));
/** the men a camera looking at side `only`'s trench can see: that side's, and anyone out in the open */
export const seen = (w: Where, only?: Side): Where => (only ? Object.fromEntries(ALLMEN.filter((m) => w[m] && (SIDE_OF[m] === only || (w[m] !== "cover" && w[m] !== "parapet"))).map((m) => [m, w[m]])) : w);
/** who else is in a close-up of `who`: in a close-up of a man in his trench, the men beside him are left out (at 1.2 m
 *  they would be half heads at the frame edge); a man out in the open keeps his trench behind him */
export const mates = (w: Where, who: string, inTrench: boolean): Where => { const sd = SIDE_OF[who], s = seen({ ...w, [who]: undefined }, sd);
  return inTrench ? Object.fromEntries(Object.entries(s).filter(([m, v]) => SIDE_OF[m] !== sd || (v !== "cover" && v !== "parapet"))) : s; };
export const folk = (w: Where, expr: Expr | Partial<Record<string, Expr>> = "neutral", main: string[] = ALLMEN): Person3[] => ALLMEN.filter((m) => w[m]).map((m) => { const p = at(m, w[m]!), sd = SIDE_OF[m];
  return P(m, p, typeof expr === "string" ? expr : expr[m] ?? "neutral", 0, { extra: !main.includes(m), heading: sd === "b" ? 0 : Math.PI, ...(w[m] === "cover" ? { low: true } : {}) }); });
/** one trench from no man's land: the camera stands in front of the enemy's wire and looks across */
export const trenchCam = (s: ShotDef, f: number, sd: Side, x = 0, side = 1, dist = 13.2, h = 2.0): Cam => mv(s, f, { pos: [x + 0.3 * side, h, zAt(sd, dist)], look: [x, 0.2, zAt(sd, 0.4)], fov: 46, roll: 0.02 * side }, { pos: [x - 0.1 * side, h - 0.1, zAt(sd, dist - 0.6)], look: [x, 0.2, zAt(sd, 0.4)], fov: 46, roll: 0.008 * side });
export const trench = (s: ShotDef, f: number, sd: Side, w: Where, x: X = {}, expr: Expr | Partial<Record<string, Expr>> = "neutral", side = 1, k = -1, cx = 0, dist = 13.2): St3 => ({ light: "frost", dof: 0, focus: [cx, 0.5, zAt(sd, 0.6)], people: folk(seen(w, sd), expr, MEN[sd]),
  cam: k >= 0 ? kick(trenchCam(s, f, sd, cx, side, dist), f, k, 0.9) : trenchCam(s, f, sd, cx, side, dist), ...x });
/** both trenches from high behind the British one: the British men from behind at the bottom, no man's land and its
 *  dead in the middle, the German trench at the top */
export const wideCam = (s: ShotDef, f: number, side = 1): Cam => mv(s, f, { pos: [1.2 * side, 10.4, -17.6], look: [0, -1.5, 1], fov: 52, roll: 0.02 * side }, { pos: [0.5 * side, 10, -17], look: [0, -1.5, 1], fov: 52, roll: -0.01 * side });
export const wide = (s: ShotDef, f: number, w: Where, x: X = {}, expr: Expr = "neutral", side = 1): St3 => ({ light: "frost", dof: 0, focus: MID, shadowR: 60, people: folk(w, expr, []), cam: wideCam(s, f, side), ...x });
/** one man, close: on the fire step (seen over the sandbags), under cover (the camera looks down into the trench) or out in the open */
export const manCam = (s: ShotDef, f: number, p: V3, sd: Side, side = 1, dist = 4.6, up = 0.5): Cam => snap([p[0] + 0.4 * side, p[1] + 1.5 + up, p[2] + dist * TOWARD[sd]], add(p, 0, 1.36, 0), f, s.a, { fov: 44, roll: 0.05 * side }, 1.5, 6);
export const man = (s: ShotDef, f: number, who: string, pos: Pos | V3, expr: Expr, w: Where = {}, x: X = {}, side = 1, k = -1): St3 => { const p = at(who, pos), sd = SIDE_OF[who], cover = pos === "cover", c = manCam(s, f, p, sd, side, cover ? 3.6 : 4.6, cover ? 2.3 : 0.5);
  return { light: "frost", dof: 0.3, focus: head(p), people: [...folk(mates(w, who, typeof pos === "string" && pos !== "out"), "neutral", []), P(who, p, expr, 0, { heading: sd === "b" ? 0 : Math.PI })], cam: k >= 0 ? kick(c, f, k) : c, subjects: [[who, head(p), 0.6]], ...x }; };
/** two men face to face in the middle of no man's land (the British one on screen left), seen from the British side */
export const meet = (s: ShotDef, f: number, brit: string, ger: string, x: X = {}, eb: Expr = "grin", eg: Expr = "grin", w: Where = {}, side = 1): St3 => { const pb: V3 = [0.62, 0, 0], pg: V3 = [-0.62, 0, 0];
  return { light: "frost", dof: 0.3, focus: [0, 1.4, 0], people: [...folk(seen({ ...w, [brit]: undefined, [ger]: undefined }, "g"), "neutral", []), P(brit, pb, eb, -1), P(ger, pg, eg, 1)],
    cam: mv(s, f, { pos: [0.5 * side, 1.7, -6.2], look: [0, 1.22, 0], fov: 44, roll: 0.04 * side }, { pos: [0.1 * side, 1.65, -5.6], look: [0, 1.22, 0], fov: 44, roll: 0.01 * side }), subjects: [[brit, head(pb), 0.6], [ger, head(pg), 0.6]], ...x }; };
/** a place beside one of the dead (side `of`, number i): at the end of his blanket nearer the middle of the line */
export const graveSpot = (of: Side, i: number): V3 => { const g = DEAD[of][i]; return [g[0] + (of === "b" ? 1.3 : -1.3), 0, g[2] + 0.15]; };
/** a man beside a grave or a blanket of side `of`, number i, seen from the British side */
export const atGrave = (s: ShotDef, f: number, who: string, of: Side, i: number, x: X = {}, expr: Expr = "neutral", w: Where = {}, side = 1): St3 => { const g = DEAD[of][i], p = graveSpot(of, i), cx = (g[0] + p[0]) / 2, c: V3 = [cx, 0.4, g[2]];
  return { light: "frost", dof: 0.2, focus: c, people: [...folk(seen({ ...w, [who]: undefined }, "g"), "neutral", []), P(who, p, expr, of === "b" ? 1 : -1, { headTilt: -8 })],
    cam: mv(s, f, { pos: [cx + 0.6 * side, 2.3, g[2] - 5.9], look: [cx, 0.8, g[2] + 0.3], fov: 46, roll: 0.03 * side }, { pos: [cx + 0.2 * side, 2.2, g[2] - 5.3], look: [cx, 0.8, g[2] + 0.3], fov: 46, roll: 0.01 * side }), subjects: [[who, head(p), 0.6]], ...x }; };
/** everyone up on the fire step */
export const PAR: Where = Object.fromEntries(ALLMEN.map((m) => [m, "parapet"]));
/** no man's land and its six dead from high over the British parapet, the German line beyond (only men out in the
 *  open, and the Germans in their trench, are in the picture) */
export const field = (s: ShotDef, f: number, w: Where = {}, x: X = {}, side = 1, cx = 0): St3 => ({ light: "frost", dof: 0, focus: [cx, 0, 0.5], shadowR: 40,
  people: folk(Object.fromEntries(ALLMEN.filter((m) => w[m] && (SIDE_OF[m] === "g" || (w[m] !== "cover" && w[m] !== "parapet"))).map((m) => [m, w[m]])), "neutral", []),
  cam: mv(s, f, { pos: [cx + 1.1 * side, 10.3, -14.4], look: [cx, -1, -0.5], fov: 52, roll: 0.025 * side }, { pos: [cx + 0.4 * side, 10, -14], look: [cx, -1, -0.5], fov: 52, roll: 0.008 * side }), ...x });
/** rifle smoke at a man's shoulder on the fire step: a puff that swells and thins over 18 frames from f0 */
export const smoke = (who: string, f: number, f0: number): Puff[] => { const e = f - f0; if (e < 0 || e > 18) return []; const p = stand(who, "parapet"), sd = SIDE_OF[who], u = e / 18;
  return [0, 1, 2].map((k) => ({ p: [p[0] + 0.35 + 0.12 * k, PARAPET - p[1] + p[1] + 0.35 + 0.25 * u + 0.08 * k, p[2] + (0.9 + 0.5 * u + 0.2 * k) * TOWARD[sd]] as V3, s: 0.5 + 0.9 * u + 0.15 * k, c: [0.9, 0.9, 0.92] as [number, number, number], a: 0.75 * (1 - u) })); };
void TZ; void SLOT; void BOARD; void t;

// ---------------- name tags and stamps (Shorts: nothing important above y = 17 %) ----------------
/** stamp / pill / call as in every Short; chips: the four AIs' names in their colours, side by side (text split on "|");
 *  tag: a small chip at the top that says which AI commands a trench (x: 4.5 = left, British; right-aligned when x > 50);
 *  paper: an order from HQ, typed on a sheet (text lines split on "|") */
export type Item = { key: string; kind: "stamp" | "pill" | "call" | "chips" | "tag" | "paper"; text: string; sub?: string; f0: number; f1: number; y: number; x?: number; rot?: number; bg?: string; fg?: string; size?: number };
export const RED = "#d2262a", DARK = "#1c1a24";
export const AI_COL: Record<Town, string> = { claude: "#d97745", gpt: "#12a37f", grok: "#22222a", gemini: "#3f7fe8" };

// ---------------- one video ----------------
export type Spec = (s: ShotDef, f: number) => St3;
export type Film = { total: number; SHOTS: ShotDef[]; shotAt: (f: number) => ShotDef; has: (g: string) => boolean; specAt: (s: ShotDef, f: number) => St3;
  whipAt: (s: ShotDef, f: number) => number; items: Item[]; mute: [number, number][]; words: Word[] };
/** frame helpers for a video's timeline: A(seg) = a segment's first frame (2 early), W(seg, word) = a word's onset,
 *  Wn(seg, word, n) = the n-th such word */
export const clock = (tl: { SEG_TIMES: [number, number][]; words: () => Word[] }) => {
  const nrm = (s: string) => s.toLowerCase().replace(/[^\w]/g, "");
  const A = (seg: number) => (seg === 0 ? 0 : Math.round(tl.SEG_TIMES[seg][0] * FPS) - 2);
  const E = (seg: number) => Math.round(tl.SEG_TIMES[seg][1] * FPS);
  /** the n-th (1-based) caption word of a segment that reads `w` (as shown: "4", not "four"); a word that is not there is a mistake */
  const Wn = (seg: number, w: string, n: number) => { const hit = tl.words().filter((x) => x.seg === seg && nrm(x.w) === nrm(w))[n - 1]; if (!hit) throw new Error(`segment ${seg} has no word "${w}" (number ${n})`); return Math.round(hit.s * FPS); };
  const W = (seg: number, w: string) => Wn(seg, w, 1);
  return { A, E, W, Wn };
};
// The camera travels from shot to shot instead of cutting: over a shot's first TRAVEL frames it flies from where the
// shot before it ended to this shot's own move. A section's first shot opens with a dive from high over no man's land;
// a hard shot simply cuts.
const TRAVEL = 9, DIVE = 26;
const AERIAL: Cam = { pos: [0, 24, -30], look: [0, -1, 2], fov: 50, roll: 0.03 };
export const makeFilm = (d: { cuts: [string, number][]; specs: Record<string, Spec>; items: (B: (g: string) => number, Af: (g: string) => number) => Item[];
  total: number; words: Word[]; hard?: string[]; section?: string[]; mute?: [number, number][] }): Film => {
  const SECTION = new Set(d.section ?? []), HARD = new Set(d.hard ?? []), TOTAL = d.total;
  const SHOTS: ShotDef[] = d.cuts.map(([g, a], i) => ({ id: i + 1, g, a, b: i === d.cuts.length - 1 ? TOTAL : d.cuts[i + 1][1], k: "3d" as const }));
  for (const s of SHOTS) { if (!d.specs[s.g]) throw new Error("no shot spec for " + s.g); if (s.b <= s.a) throw new Error(`shot ${s.g} is empty (${s.a}..${s.b})`); }
  const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
  const swayed = (s: ShotDef, f: number): St3 => {
    const st = d.specs[s.g](s, f), c = st.cam;
    const dd = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, sw = SHAKE.sway * 0.0032 * Math.min(dd, 60);
    return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
  };
  const travelAt = (s: ShotDef, f: number) => { if (HARD.has(s.g) || s.id < 2) return 1; const n = SECTION.has(s.g) ? Math.min(DIVE, s.b - s.a - 6) : Math.min(TRAVEL, s.b - s.a - 2); return n <= 0 ? 1 : clamp01((f - s.a + 1) / (n + 1)); };
  const specAt = (s: ShotDef, f: number): St3 => {
    const st = swayed(s, f), k = travelAt(s, f);
    if (k >= 1) return st;
    const from: Cam = SECTION.has(s.g) ? AERIAL : swayed(SHOTS[s.id - 2], s.a - 1).cam;
    const u = SECTION.has(s.g) ? smooth(clamp01((k - 0.3) / 0.7)) : smooth(k);
    // a long travel arcs up over the heads and the parapets instead of flying through them
    const c = mix(from, st.cam, u), far = Math.hypot(from.pos[0] - st.cam.pos[0], from.pos[2] - st.cam.pos[2]), lift = SECTION.has(s.g) ? 0 : Math.min(4, far * 0.3) * Math.sin(Math.PI * u);
    const pos: V3 = [c.pos[0], c.pos[1] + lift, c.pos[2]];
    // anyone the path passes right over, or who is level with or behind the lens, is left out for those few blurred frames
    const dir = [c.look[0] - pos[0], c.look[1] - pos[1], c.look[2] - pos[2]], dl = Math.hypot(dir[0], dir[1], dir[2]) || 1;
    const clear = (q: Person3) => Math.hypot(q.p[0] - pos[0], q.p[1] + 1.2 - pos[1], q.p[2] - pos[2]) > 2.6
      && ((q.p[0] - pos[0]) * dir[0] + (q.p[1] + 1.5 - pos[1]) * dir[1] + (q.p[2] - pos[2]) * dir[2]) / dl > 1.5;
    return { ...st, cam: { ...c, pos }, subjects: [], people: st.people?.filter(clear).map((q) => ({ ...q, extra: true })), ...(SECTION.has(s.g) && u < 0.6 ? { dof: 0 } : {}) };
  };
  /** a sideways blur on the cuts that whip */
  const whipAt = (s: ShotDef, f: number) => { const k = travelAt(s, f); if (k >= 1 || SECTION.has(s.g) || s.id < 2) return 0;
    const a = swayed(SHOTS[s.id - 2], s.a - 1).cam.pos, b = swayed(s, f).cam.pos, dd = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    return Math.min(1, dd / 30) * Math.sin(Math.PI * k); };
  const B = (g: string) => SHOTS.find((x) => x.g === g)!.b, Af = (g: string) => SHOTS.find((x) => x.g === g)!.a;
  return { total: TOTAL, SHOTS, shotAt, has: (g) => !!d.specs[g], specAt, whipAt, items: d.items(B, Af).filter((i) => i.f1 > i.f0), mute: d.mute ?? [], words: d.words };
};
