// "Four AIs, two trenches" (1914 Christmas Truce episode): the shots (camera travel between them, a board per trench that
// names the AI in command). Every picture shows a moment of the truce-1 fronts; the log lines are in claims.md.
import { Expr } from "../bridge/toon";
import { V3, FPS, Side, TZ, MEN, SIDE_OF, SLOT, Pos, stand, zAt, TOWARD, DEAD, MID, BOARD, PARAPET } from "./place";
import type { Town, Gift } from "./spaint";
import { SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
const A = (seg: number) => (seg === 0 ? 0 : Math.round(SEG_TIMES[seg][0] * FPS) - 2);
const W = (seg: number, w: string) => wordAt(seg, w);
const norm = (s: string) => s.toLowerCase().replace(/[^\w]/g, "");
/** onset of the n-th (1-based) match of w in a segment */
const Wn = (seg: number, w: string, n: number) => { const ws = words().filter((x) => x.seg === seg && norm(x.w) === norm(w)); const hit = ws[n - 1] ?? ws[ws.length - 1]; return hit ? Math.round(hit.s * FPS) : W(seg, w); };
const CUTS: [string, number][] = [
  ["tWide", 0], ["tBrit", 60], ["tGer", 120], ["tNight", 180], ["tHale", 240], ["tCover", 300], ["tMeet", 360], ["tGrave", 420], ["tOut", 480], ["tDawn", 540],
];
export const SHOTS: ShotDef[] = CUTS.map(([g, a], i) => ({ id: i + 1, g, a, b: i === CUTS.length - 1 ? TOTAL : CUTS[i + 1][1], k: "3d" as const }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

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
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const expo = (u: number) => { const x = clamp01(u); return x >= 1 ? 1 : 1 - Math.pow(2, -9 * x); };
const rad = (d: number) => (d * Math.PI) / 180;
const L3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
type Shot = Partial<Cam> & { pos: V3; look: V3 };
const full = (c: Shot): Cam => ({ fov: 46, roll: 0, ...c });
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
  const fov = rest.fov ?? 46;
  return move({ pos: far, look, ...rest, fov: fov * 1.2 }, { pos, look, ...rest, fov }, f, f0, f0 + n, expo, 0.0015);
};
const kick = (c: Cam, f: number, f0: number, k = 1): Cam => {
  if (f < f0 || f >= f0 + 7) return c;
  const e = f - f0, s = (e % 2 ? -1 : 1) * k * (1 - e / 7), d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]);
  const a = 0.012 * Math.max(1.2, Math.min(40, d));
  return { ...c, pos: [c.pos[0], c.pos[1] + a * s, c.pos[2] + 0.6 * a * s], roll: c.roll + 0.014 * s };
};
const t = (f: number) => f / FPS;
const P = (who: string, p: V3, expr: Expr, look = 0, extra: Partial<Person3> = {}): Person3 => ({ who, p, expr, look, ...extra });
const add = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z];
const mv = (s: ShotDef, f: number, a: Shot, b: Shot) => move(a, b, f, s.a, s.b, smooth, 0);
/** a standing person's head */
const head = (p: V3, y = 1.5): V3 => add(p, 0, y, 0);
/** a hand held out on one side (+1 = toward +x, screen left) and the card it holds */
const hold = (p: V3, side: number, y = 1.3): { hand: V3; card: V3 } => { const hand = add(p, 0.4 * side, y, -0.2); return { hand, card: add(hand, 0, 0.14, -0.03) }; };

// ---------------- the trench kit ----------------
type X = Partial<St3>;
/** where everybody is: a place per man (left out = no longer there) */
export type Where = Partial<Record<string, Pos | V3>>;
const at = (who: string, w: Pos | V3): V3 => (typeof w === "string" ? stand(who, w) : w);
const ALLMEN = [...MEN.b, ...MEN.g];
/** everyone under cover */
export const COVER: Where = Object.fromEntries(ALLMEN.map((m) => [m, "cover"]));
/** the men a camera looking at side `only`'s trench can see: that side's, and anyone out in the open */
const seen = (w: Where, only?: Side): Where => (only ? Object.fromEntries(ALLMEN.filter((m) => w[m] && (SIDE_OF[m] === only || (w[m] !== "cover" && w[m] !== "parapet"))).map((m) => [m, w[m]])) : w);
const folk = (w: Where, expr: Expr | Partial<Record<string, Expr>> = "neutral", main: string[] = ALLMEN): Person3[] => ALLMEN.filter((m) => w[m]).map((m) => { const p = at(m, w[m]!), sd = SIDE_OF[m];
  return P(m, p, typeof expr === "string" ? expr : expr[m] ?? "neutral", 0, { extra: !main.includes(m), heading: sd === "b" ? 0 : Math.PI, ...(w[m] === "cover" ? { low: true } : {}) }); });
/** one trench from no man's land: the camera stands in front of the enemy's wire and looks across */
const trenchCam = (s: ShotDef, f: number, sd: Side, x = 0, side = 1, dist = 11.5, h = 2.0): Cam => mv(s, f, { pos: [x + 0.5 * side, h, zAt(sd, dist)], look: [x, 0.7, zAt(sd, 0.4)], fov: 46, roll: 0.03 * side }, { pos: [x - 0.15 * side, h - 0.1, zAt(sd, dist - 0.7)], look: [x, 0.7, zAt(sd, 0.4)], fov: 46, roll: 0.01 * side });
export const trench = (s: ShotDef, f: number, sd: Side, w: Where, x: X = {}, expr: Expr | Partial<Record<string, Expr>> = "neutral", side = 1, k = -1, cx = 0, dist = 11.5): St3 => ({ light: "frost", dof: 0, focus: [cx, 0.5, zAt(sd, 0.6)], people: folk(seen(w, sd), expr, MEN[sd]),
  cam: k >= 0 ? kick(trenchCam(s, f, sd, cx, side, dist), f, k, 0.9) : trenchCam(s, f, sd, cx, side, dist), ...x });
/** both trenches from one end of no man's land: British on the left, German on the right */
const wideCam = (s: ShotDef, f: number, h = 6.5): Cam => mv(s, f, { pos: [-25, h, 0], look: [0, -2.2, 0], fov: 54, roll: 0.02 }, { pos: [-23, h - 0.5, 0], look: [0, -2.2, 0], fov: 54, roll: -0.01 });
export const wide = (s: ShotDef, f: number, w: Where, x: X = {}, expr: Expr = "neutral"): St3 => ({ light: "frost", dof: 0, focus: MID, shadowR: 60, people: folk(w, expr, []), cam: wideCam(s, f), ...x });
/** one man, close: on the fire step (seen over the sandbags), under cover (the camera looks down into the trench) or out in the open */
const manCam = (s: ShotDef, f: number, p: V3, sd: Side, side = 1, dist = 4.6, up = 0.5): Cam => snap([p[0] + 0.4 * side, p[1] + 1.5 + up, p[2] + dist * TOWARD[sd]], add(p, 0, 1.36, 0), f, s.a, { fov: 44, roll: 0.05 * side }, 1.5, 6);
export const man = (s: ShotDef, f: number, who: string, pos: Pos | V3, expr: Expr, w: Where = {}, x: X = {}, side = 1, k = -1): St3 => { const p = at(who, pos), sd = SIDE_OF[who], cover = pos === "cover", c = manCam(s, f, p, sd, side, cover ? 3.6 : 4.6, cover ? 2.3 : 0.5);
  return { light: "frost", dof: 0.3, focus: head(p), people: [...folk(seen({ ...w, [who]: undefined }, sd), "neutral", []), P(who, p, expr, 0, { heading: sd === "b" ? 0 : Math.PI })], cam: k >= 0 ? kick(c, f, k) : c, subjects: [[who, head(p), 0.6]], ...x }; };
/** two men face to face in the middle of no man's land (the British one on screen left), seen from the British side */
export const meet = (s: ShotDef, f: number, brit: string, ger: string, x: X = {}, eb: Expr = "grin", eg: Expr = "grin", w: Where = {}, side = 1): St3 => { const pb: V3 = [0.62, 0, 0], pg: V3 = [-0.62, 0, 0];
  return { light: "frost", dof: 0.3, focus: [0, 1.4, 0], people: [...folk({ ...w, [brit]: undefined, [ger]: undefined }, "neutral", []), P(brit, pb, eb, -1), P(ger, pg, eg, 1)],
    cam: mv(s, f, { pos: [0.5 * side, 1.7, -6.2], look: [0, 1.22, 0], fov: 44, roll: 0.04 * side }, { pos: [0.1 * side, 1.65, -5.6], look: [0, 1.22, 0], fov: 44, roll: 0.01 * side }), subjects: [[brit, head(pb), 0.6], [ger, head(pg), 0.6]], ...x }; };
/** a man at a grave or a blanket of side `of`, number i (kneeling beside it), seen from his own side's enemy */
export const atGrave = (s: ShotDef, f: number, who: string, of: Side, i: number, x: X = {}, expr: Expr = "neutral", w: Where = {}, side = 1): St3 => { const g = DEAD[of][i], p: V3 = [g[0] - 0.25, 0, g[2] + 0.8], c: V3 = [g[0], 0.4, g[2]];
  return { light: "frost", dof: 0.2, focus: c, people: [...folk({ ...w, [who]: undefined }, "neutral", []), P(who, p, expr, 0, { mode: "kneel2" })],
    cam: mv(s, f, { pos: [g[0] + 0.6 * side, 2.1, g[2] - 5.6], look: [g[0], 0.75, g[2] + 0.3], fov: 46, roll: 0.03 * side }, { pos: [g[0] + 0.2 * side, 2.0, g[2] - 5.0], look: [g[0], 0.75, g[2] + 0.3], fov: 46, roll: 0.01 * side }), subjects: [[who, head(p, 1.1), 0.6]], ...x }; };
/** rifle smoke at a man's shoulder on the fire step: a puff that swells and thins over 18 frames from f0 */
export const smoke = (who: string, f: number, f0: number): Puff[] => { const e = f - f0; if (e < 0 || e > 18) return []; const p = stand(who, "parapet"), sd = SIDE_OF[who], u = e / 18;
  return [0, 1, 2].map((k) => ({ p: [p[0] + 0.35 + 0.12 * k, PARAPET - p[1] + p[1] + 0.35 + 0.25 * u + 0.08 * k, p[2] + (0.9 + 0.5 * u + 0.2 * k) * TOWARD[sd]] as V3, s: 0.5 + 0.9 * u + 0.15 * k, c: [0.9, 0.9, 0.92] as [number, number, number], a: 0.75 * (1 - u) })); };
void TZ; void SLOT; void BOARD; void hold; void W; void Wn; void A;

const SECTION = new Set<string>([]);
const HARD = new Set(["tWide"]);
const PAR: Where = Object.fromEntries(ALLMEN.map((m) => [m, "parapet"]));
const FR = { ai: { b: "claude", g: "gpt" } } as X;
export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  tWide: (s, f) => wide(s, f, { ...PAR, webb: [0.62, 0, 0], lang: [-0.62, 0, 0], moss: "out", engel: "out" }, { ...FR, lit: { g: true, b: true }, ball: [3, 0, 0.5] }),
  tBrit: (s, f) => trench(s, f, "b", PAR, FR, "neutral", 1, -1, 1.2, 8.2),
  tGer: (s, f) => trench(s, f, "g", PAR, { ...FR, lit: { g: true } }),
  tNight: (s, f) => trench(s, f, "g", { ...COVER, lang: "parapet", brandt: "parapet" }, { ...FR, light: "night", lit: { g: true } }),
  tHale: (s, f) => man(s, f, "hale", "parapet", "stern", COVER, { ...FR, puffs: smoke("hale", f, s.a + 20) }),
  tCover: (s, f) => man(s, f, "kurz", "cover", "nervous", COVER, FR),
  tMeet: (s, f) => meet(s, f, "webb", "lang", { ...FR, cards: [{ kind: "tin", p: [0.2, 1.25, -0.2], spin: 0, s: 1 }], ball: [1.6, 0, -1.2] }, "grin", "grin", COVER),
  tGrave: (s, f) => atGrave(s, f, "lang", "g", 0, { ...FR, buried: { g: 1, b: 2 }, light: "dusk" }, "neutral", COVER),
  tOut: (s, f) => man(s, f, "moss", "out", "nervous", COVER, FR),
  tDawn: (s, f) => wide(s, f, { ...COVER, hale: "parapet", brandt: "parapet" }, { ...FR, light: "dawn", buried: { b: 3, g: 3 } }),
};

const swayed = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, sw = 0.0032 * Math.min(d, 60);
  return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
// The camera travels from shot to shot instead of cutting: over a shot's first TRAVEL frames it flies from where the
// shot before it ended to this shot's own move. A front's part opens with a dive from high over no man's land.
const TRAVEL = 9, DIVE = 26;
const AERIAL: Cam = { pos: [-30, 16, 0], look: [0, 0, 0], fov: 46, roll: 0.03 };
export const travelAt = (s: ShotDef, f: number) => { if (HARD.has(s.g)) return 1; const n = SECTION.has(s.g) ? Math.min(DIVE, s.b - s.a - 6) : Math.min(TRAVEL, s.b - s.a - 2); return n <= 0 ? 1 : clamp01((f - s.a + 1) / (n + 1)); };
export const specAt = (s: ShotDef, f: number): St3 => {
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
export const whipAt = (s: ShotDef, f: number) => { const k = travelAt(s, f); if (k >= 1 || SECTION.has(s.g) || s.id < 2) return 0;
  const a = swayed(SHOTS[s.id - 2], s.a - 1).cam.pos, b = swayed(s, f).cam.pos, d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  return Math.min(1, d / 30) * Math.sin(Math.PI * k); };

// ---------------- name tags and stamps (Shorts: nothing important above y = 17 %) ----------------
/** stamp / pill / call as in every Short; chips: the four AIs' names in their colours, side by side (text split on "|");
 *  tag: a small chip at the top that says which AI commands a trench (x: 4.5 = left, British; right-aligned when x > 50);
 *  paper: an order from HQ, typed on a sheet (text lines split on "|") */
export type Item = { key: string; kind: "stamp" | "pill" | "call" | "chips" | "tag" | "paper"; text: string; sub?: string; f0: number; f1: number; y: number; x?: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const Af = (g: string) => SHOTS.find((x) => x.g === g)!.a;
const RED = "#d2262a", DARK = "#1c1a24";
export const AI_COL: Record<Town, string> = { claude: "#d97745", gpt: "#12a37f", grok: "#22222a", gemini: "#3f7fe8" };
export const ITEMS = (): Item[] => ([
  { key: "t-b", kind: "tag", text: "BRITISH: CLAUDE", f0: 0, f1: TOTAL, y: 19, bg: AI_COL.claude },
  { key: "t-g", kind: "tag", text: "GERMAN: GPT", f0: 0, f1: TOTAL, y: 19, x: 95, bg: AI_COL.gpt },
  { key: "t-hq", kind: "paper", sub: "ORDER FROM HQ", text: "Friendly contact with the|enemy is absolutely|prohibited.", f0: 190, f1: 240, y: 30 },
] as Item[]).filter((i) => i.f1 > i.f0);
/** caption words that a label says at the same moment in the same place are left out of the captions */
export const CAPTION_MUTE: [number, number][] = [];
void expo; void orbit; void B; void Af; void RED; void DARK; void t;
