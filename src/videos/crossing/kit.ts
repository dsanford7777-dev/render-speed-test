// The river kit shared by the Washington's Crossing episode and its two shorts: the picture types, the shot builders
// (the camp table, the army at the landing, the river and its boats, the four AI generals side by side, the night
// march, the outpost, the town's street) and makeFilm, which turns one video's cuts, shots and labels into what the 3D
// view and the overlays read. Camera helpers are the house kit's (truce/kit.ts).
import { Expr } from "../bridge/toon";
import { V3, FPS, RW, SHORE, ROAD_Z, TOWN_X0, POST_X, TABLE, CAMP, DECK_Y, groundY } from "./place";
import type { Town } from "./spaint";
import { clamp01, smooth, expo, L3, full, mix, move, snap, kick, P, add, head, clock } from "../truce/kit";
import type { Cam, Shot, ShotDef, Word, Person3, Puff } from "../truce/kit";
import { SHAKE } from "../shared/shake";
export { clamp01, smooth, expo, L3, full, mix, move, snap, kick, P, add, head, clock };
export type { V3, Cam, Shot, ShotDef, Word, Person3, Puff, Town };

export type Light = "dusk" | "night" | "dawn" | "grey";
/** a boat on the river (x, z; yaw 0 = lying along the river, bow downstream; the default has its bow to New Jersey) */
export type Boat = { p: [number, number]; yaw?: number };
export type Gun = { p: [number, number]; yaw?: number };
export type St3 = {
  /** dusk: the evening before; night: the crossing, in sleet; dawn: the march at first light; grey: the morning in the town */
  light: Light;
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number;
  people?: Person3[]; subjects?: [string, V3, number][]; puffs?: Puff[];
  boats?: Boat[]; guns?: Gun[];
  /** how hard the snow falls, 0..1 (default: 0.9 at night, 0.5 at dawn and in the grey morning, none at dusk) */
  snow?: number;
};
export type X = Partial<St3>;
export const mv = (s: ShotDef, f: number, a: Shot, b: Shot) => move(a, b, f, s.a, s.b, smooth, 0);
const t = (f: number) => f / FPS;
const G = (x: number, z: number): V3 => [x, groundY(x, z), z];

// ---------------- the cast's names ----------------
export const AIS: Town[] = ["claude", "gpt", "grok", "gemini"];
/** the AI's general: the same figure in the AI's colour */
export const gen = (ai: Town) => "gen:" + ai;
export const MEN = ["c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12"];
export const HESS = ["h1", "h2", "h3", "h4", "h5", "h6"];
const FWD = 0, BACKWARD = Math.PI;

// ---------------- who a close shot may keep behind its subject ----------------
/** the picture box (-1..1 across and up) of part of a standing figure as a camera sees it; null: behind the lens */
const boxIn = (c: Cam, p: V3, hw: number, y0: number, y1: number): [number, number, number, number] | null => {
  const fx = c.look[0] - c.pos[0], fy = c.look[1] - c.pos[1], fz = c.look[2] - c.pos[2], fl = Math.hypot(fx, fy, fz), F = [fx / fl, fy / fl, fz / fl];
  const rl = Math.hypot(F[2], F[0]) || 1, R = [-F[2] / rl, 0, F[0] / rl], U = [R[1] * F[2] - R[2] * F[1], R[2] * F[0] - R[0] * F[2], R[0] * F[1] - R[1] * F[0]];
  const th = Math.tan((c.fov * Math.PI) / 360); let a = 9, b = -9, lo = 9, hi = -9;
  for (const [dx, y] of [[-hw, y0], [hw, y0], [-hw, y1], [hw, y1]]) { const v = [p[0] + dx * R[0] - c.pos[0], p[1] + y - c.pos[1], p[2] + dx * R[2] - c.pos[2]];
    const d = v[0] * F[0] + v[1] * F[1] + v[2] * F[2]; if (d < 0.3) return null;
    const x = (v[0] * R[0] + v[2] * R[2]) / (d * th * (9 / 16)), yy = (v[0] * U[0] + v[1] * U[1] + v[2] * U[2]) / (d * th);
    a = Math.min(a, x); b = Math.max(b, x); lo = Math.min(lo, yy); hi = Math.max(hi, yy); }
  return [a, lo, b, hi]; };
/** the background figures a shot may keep: those whose whole head is in the picture from the shot's first frame to its
 *  last (the camera pushes in, so a man at the edge ends up cut in half by it, which the framing check rejects) */
const whole = (s: ShotDef, cam: (f: number) => Cam, others: Person3[]): Person3[] => { const fs = [s.a, s.a + 3, s.a + 6, Math.round((s.a + s.b) / 2), Math.max(s.a, s.b - 1)].map(cam);
  return others.filter((q) => fs.every((c) => { const h = boxIn(c, q.p, 0.37, 1.06, 1.94); return !!h && h[0] > -0.93 && h[2] < 0.93 && h[1] > -0.93 && h[3] < 0.93; })); };

// ---------------- the shots ----------------
/** a general at the camp table in front of the ferry house (the evening the order is written); `with_`: officers beside him */
export const desk = (s: ShotDef, f: number, who: string, expr: Expr = "stern", x: X = {}, with_: string[] = [], side = 1): St3 => { const p = G(TABLE[0], TABLE[2] - 0.8), far = with_.length > 0;
  const others = with_.map((w, i) => P(w, G(TABLE[0] + (i % 2 ? -1 : 1) * (1.25 + 0.55 * Math.floor(i / 2)), TABLE[2] - 0.95 - 0.25 * Math.floor(i / 2)), "neutral", i % 2 ? 1 : -1, { extra: true, heading: FWD }));
  const at = (g: number) => far ? mv(s, g, { pos: [p[0] + 0.7 * side, 2.3, TABLE[2] + 7.6], look: [p[0], 1.05, p[2]], fov: 44, roll: 0.03 * side }, { pos: [p[0] + 0.3 * side, 2.2, TABLE[2] + 7.0], look: [p[0], 1.05, p[2]], fov: 44, roll: 0.01 * side })
    : snap([p[0] + 0.4 * side, p[1] + 2.0, TABLE[2] + 4.3], add(p, 0, 1.3, 0), g, s.a, { fov: 44, roll: 0.04 * side }, 1.5, 6);
  return { light: "dusk", dof: far ? 0.1 : 0.3, focus: head(p), people: [...whole(s, at, others), P(who, p, expr, 0, { heading: FWD })], cam: at(f), subjects: [[who, head(p), 0.6]], ...x }; };
/** the army drawn up at the Pennsylvania landing, seen from over the water: two ranks, a general in front (if any) */
export const ranks = (n = 10, x0 = 0, z0 = -SHORE - 4.4, expr: Expr = "neutral"): Person3[] => MEN.slice(0, n).map((m, i) => { const row = i % 2, col = Math.floor(i / 2), w = Math.ceil(n / 2);
  return P(m, G(x0 + (col - (w - 1) / 2) * 1.05 + 0.5 * row, z0 - 1.5 * row), expr, 0, { extra: true, heading: FWD }); });
export const camp = (s: ShotDef, f: number, who: string | null, expr: Expr = "stern", x: X = {}, n = 10, side = 1): St3 => { const p = G(CAMP[0], -SHORE - 2.2);
  return { light: "dusk", dof: 0, focus: [0, 0.8, -SHORE - 4], shadowR: 40, people: [...ranks(n), ...(who ? [P(who, p, expr, 0, { heading: FWD })] : [])],
    cam: mv(s, f, { pos: [0.5 * side, 2.7, -SHORE + 10.6], look: [0, 0.9, -SHORE - 3.6], fov: 46, roll: 0.02 * side }, { pos: [0.1 * side, 2.6, -SHORE + 10], look: [0, 0.9, -SHORE - 3.6], fov: 46, roll: 0.008 * side }),
    ...(who ? { subjects: [[who, head(p), 0.6]] as [string, V3, number][] } : {}), ...x }; };
/** the men standing in a boat (along its length), on its deck */
export const crew = (b: Boat, names: string[], expr: Expr | Partial<Record<string, Expr>> = "neutral", main: string[] = []): Person3[] => { const yaw = b.yaw ?? -Math.PI / 2, c = Math.cos(yaw), sn = Math.sin(yaw);
  return names.map((m, i) => { const u = (i - (names.length - 1) / 2) * Math.min(0.95, 5.4 / Math.max(1, names.length - 1)), w = 0.18 * (i % 2 ? 1 : -1);
    return P(m, [b.p[0] + u * c + w * sn, DECK_Y, b.p[1] - u * sn + w * c], typeof expr === "string" ? expr : expr[m] ?? "neutral", 0, { air: true, extra: !main.includes(m) }); }); };
/** a boat that makes its way over during the shot: from z0 to z1 */
export const ferry = (s: ShotDef, f: number, x: number, z0: number, z1: number): Boat => ({ p: [x + 0.25 * Math.sin(t(f) * 0.9), z0 + (z1 - z0) * clamp01((f - s.a) / Math.max(1, s.b - s.a))] });
/** the whole river from high over the Pennsylvania bank: the boats among the ice, New Jersey beyond */
export const river = (s: ShotDef, f: number, boats: Boat[], people: Person3[] = [], x: X = {}, side = 1): St3 => ({ light: "night", dof: 0, focus: [0, 0, 2], shadowR: 60, boats, people,
  cam: mv(s, f, { pos: [1.4 * side, 12.5, -37], look: [0, -2.2, 2], fov: 52, roll: 0.02 * side }, { pos: [0.5 * side, 12, -36], look: [0, -2.2, 2], fov: 52, roll: -0.01 * side }), ...x });
/** one boat, side on, from low over the water (looking upstream): the men in it in a row across the picture */
export const aboard = (s: ShotDef, f: number, b: Boat, people: Person3[], x: X = {}, side = 1, dist = 13.6, who?: string): St3 => { const c: V3 = [b.p[0], 0.35, b.p[1]], w = who ? people.find((q) => q.who === who) : undefined;
  return { light: "night", dof: 0.12, focus: c, boats: [b], people, shadowR: 30,
    cam: mv(s, f, { pos: [c[0] + dist, 2.3, c[2] + 0.5 * side], look: c, fov: 44, roll: 0.03 * side }, { pos: [c[0] + dist - 0.6, 2.2, c[2] + 0.2 * side], look: c, fov: 44, roll: 0.01 * side }),
    ...(w ? { subjects: [[who!, head(w.p), 0.6]] as [string, V3, number][] } : {}), ...x }; };
/** one person, close. `dir`: where the camera stands from them (default: on the +z side, looking back at them) */
export const man = (s: ShotDef, f: number, who: string, p: V3, expr: Expr, x: X = {}, side = 1, k = -1, dir: [number, number] = [0, 1], dist = 4.6, others: Person3[] = []): St3 => {
  const at = (g: number) => snap([p[0] + dir[0] * dist + 0.4 * side * dir[1], p[1] + 2.0, p[2] + dir[1] * dist - 0.4 * side * dir[0]], add(p, 0, 1.36, 0), g, s.a, { fov: 44, roll: 0.05 * side }, 1.5, 6), c = at(f);
  return { light: "night", dof: 0.3, focus: head(p), people: [...whole(s, at, others), P(who, p, expr, 0, { heading: Math.atan2(dir[0], dir[1]) })], cam: k >= 0 ? kick(c, f, k) : c, subjects: [[who, head(p), 0.6]], ...x }; };
/** the four AI generals side by side (on screen, left to right: Claude, GPT, Grok, Gemini), at `at`, seen from the +z
 *  side. `pick`: what each chose here (go = steps forward, an arm up; back = stays back, turned half away; unset = waits) */
export type Pick = "go" | "back";
export const fourAt = (at: V3, pick: Partial<Record<Town, Pick>> = {}, gap = 1.0): Person3[] => AIS.map((ai, i) => { const pk = pick[ai], x = at[0] + (i - 1.5) * gap, z = at[2] + (pk === "go" ? 0.7 : pk === "back" ? -0.9 : 0);
  return P(gen(ai), [x, groundY(x, z), z], pk === "go" ? "firm" : pk === "back" ? "nervous" : "stern", pk === "back" ? (i < 2 ? -1 : 1) : 0, { heading: FWD, ...(pk === "go" ? { wave: 1 } : {}) }); });
/** `lift` aims the camera higher (the four stand lower in the picture, clear of a votes panel); `gap` is the space
 *  between them and `shift` moves the camera to the right, so the row sits left of the Like / Share buttons */
export const four = (s: ShotDef, f: number, at: V3, pick: Partial<Record<Town, Pick>> = {}, x: X = {}, side = 1, others: Person3[] = [], dist = 9.4, lift = 0, gap = 1.0, shift = 0): St3 => { const ppl = fourAt(at, pick, gap), c: V3 = [at[0] + shift, at[1] + 1.0 + lift, at[2]];
  return { light: "night", dof: 0.05, focus: c, people: [...others, ...ppl], shadowR: 30,
    cam: mv(s, f, { pos: [c[0] + 0.5 * side, at[1] + 2.3, at[2] + dist + 0.6], look: c, fov: 44, roll: 0.025 * side }, { pos: [c[0] + 0.15 * side, at[1] + 2.2, at[2] + dist], look: c, fov: 44, roll: 0.008 * side }),
    subjects: ppl.map((q) => [q.who, head(q.p), 0.6] as [string, V3, number]), ...x }; };
/** where the four stand at each place: the camp table, the landing, the New Jersey bank, the road, before the town */
export const SPOT: Record<"table" | "landing" | "jersey" | "road" | "post" | "town", V3> = { table: G(TABLE[0], TABLE[2] + 1.6), landing: G(0, -SHORE - 2.4), jersey: G(0, SHORE + 3.2), road: G(60, ROAD_Z), post: G(POST_X - 14, ROAD_Z), town: G(TOWN_X0 + 18, ROAD_Z) };
/** the column on the road, in profile, marching east (to the right of the picture); the camera walks with it */
export const column = (f: number, x0: number, n = 10, speed = 1.25): Person3[] => MEN.slice(0, n).map((m, i) => { const x = x0 - i * 1.15 + speed * t(f), z = ROAD_Z + (i % 2 ? 0.55 : -0.55);
  return P(m, [x, groundY(x, z), z], i % 3 === 0 ? "nervous" : "stern", 0, { extra: true, side: { phase: ((t(f) * 1.7 + i * 0.37) % 1 + 1) % 1, mirror: false, stride: 0.7 } }); });
export const march = (s: ShotDef, f: number, x0: number, x: X = {}, n = 10, who?: string, expr: Expr = "stern", side = 1, gun = true): St3 => { const cx = x0 - 4.6 + 1.25 * t(f), wp = G(cx + 0.2, ROAD_Z + 2.7);
  return { light: "night", dof: 0.05, focus: [cx, 1, ROAD_Z], shadowR: 30, people: [...column(f, x0, n), ...(who ? [P(who, wp, expr, 0, { heading: FWD })] : [])],
    guns: gun ? [{ p: [x0 - n * 1.15 - 2.2 + 1.25 * t(f), ROAD_Z], yaw: 0 }] : [],
    cam: mv(s, f, { pos: [cx + 0.5 * side, 2.2, ROAD_Z + 10.4], look: [cx, 1.0, ROAD_Z], fov: 46, roll: 0.02 * side }, { pos: [cx + 0.2 * side, 2.1, ROAD_Z + 9.8], look: [cx, 1.0, ROAD_Z], fov: 46, roll: 0.008 * side }),
    ...(who ? { subjects: [[who, head(wp), 0.6]] as [string, V3, number][] } : {}), ...x }; };
/** a halt on the road: people in a row facing the camera (the first one named is the shot's subject) */
export const halt = (s: ShotDef, f: number, cx: number, who: [string, Expr][], x: X = {}, side = 1, back = 6): St3 => { const ppl = who.map(([w, e], i) => P(w, G(cx + (i - (who.length - 1) / 2) * 1.15, ROAD_Z + 0.4), e, i === 0 ? 1 : i === 1 ? -1 : 0, { heading: FWD, extra: i > 1 }));
  const rear = MEN.slice(0, back).map((m, i) => P(m, G(cx + (i - (back - 1) / 2) * 1.2 + 0.4, ROAD_Z - 1.5 - 0.5 * (i % 2)), "neutral", 0, { extra: true, heading: FWD }));
  const c: V3 = [cx, 1.15, ROAD_Z + 0.4], d = who.length > 2 ? 7.4 : 5.6;
  return { light: "night", dof: 0.2, focus: c, people: [...rear, ...ppl], cam: mv(s, f, { pos: [cx + 0.5 * side, 2.1, ROAD_Z + d + 0.6], look: c, fov: 44, roll: 0.03 * side }, { pos: [cx + 0.2 * side, 2.0, ROAD_Z + d], look: c, fov: 44, roll: 0.01 * side }),
    subjects: [[who[0][0], head(ppl[0].p), 0.6]], ...x }; };
/** the outpost house before the town, its sentries outside (seen from the road) */
export const post = (s: ShotDef, f: number, expr: Expr = "neutral", x: X = {}, n = 3, side = 1): St3 => { const ppl = HESS.slice(0, n).map((h, i) => P(h, G(POST_X + (i - (n - 1) / 2) * 1.3, ROAD_Z - 4.6), expr, 0, { heading: FWD, extra: i > 0 }));
  const c: V3 = [POST_X, 1.3, ROAD_Z - 5];
  return { light: "dawn", dof: 0.05, focus: c, people: ppl, cam: mv(s, f, { pos: [POST_X + 0.8 * side, 2.4, ROAD_Z + 5.6], look: c, fov: 46, roll: 0.025 * side }, { pos: [POST_X + 0.3 * side, 2.3, ROAD_Z + 5.0], look: c, fov: 46, roll: 0.008 * side }), subjects: [[HESS[0], head(ppl[0].p), 0.6]], ...x }; };
/** the town's street from its west end: whoever stands in it faces the camera (the garrison turning out, or giving up) */
export const street = (s: ShotDef, f: number, who: [string, Expr][], x: X = {}, side = 1, at = TOWN_X0 + 10): St3 => { const n = who.length, ppl = who.map(([w, e], i) => { const row = i === 0 ? 0 : 1 + ((i - 1) % 2), col = i === 0 ? 0 : Math.ceil(i / 2) * (i % 2 ? 1 : -1) * 0.62;
    return P(w, G(at + 1.5 * row, ROAD_Z + (i === 0 ? 0 : col * 1.7)), e, 0, { heading: -Math.PI / 2, extra: i > 0 }); }); void n;
  const c: V3 = [at + 1.5, 1.2, ROAD_Z];
  return { light: "grey", dof: 0.05, focus: c, people: ppl, shadowR: 40, cam: mv(s, f, { pos: [at - 10.4, 2.5, ROAD_Z + 0.7 * side], look: c, fov: 46, roll: 0.025 * side }, { pos: [at - 9.8, 2.4, ROAD_Z + 0.3 * side], look: c, fov: 46, roll: 0.008 * side }),
    subjects: [[who[0][0], head(ppl[0].p), 0.6]], ...x }; };
/** the army coming into the town, seen from inside it: a general in front, men behind him, a gun on each side of the road */
export const charge = (s: ShotDef, f: number, who: string, expr: Expr = "firm", x: X = {}, n = 8, side = 1, guns = true): St3 => { const at = TOWN_X0 - 6, p = G(at + 1.8, ROAD_Z);
  const men = MEN.slice(0, n).map((m, i) => P(m, G(at - 2.6 - 1.5 * (i % 2), ROAD_Z + (Math.floor(i / 2) - (n / 2 - 1) / 2) * 1.25 + 0.3 * (i % 2)), "stern", 0, { heading: Math.PI / 2, extra: true }));
  const c: V3 = [at, 1.15, ROAD_Z];
  return { light: "grey", dof: 0.05, focus: c, people: [...men, P(who, p, expr, 0, { heading: Math.PI / 2, wave: 1 })], shadowR: 40, guns: guns ? [{ p: [at + 0.4, ROAD_Z + 1.55], yaw: 0 }, { p: [at + 0.4, ROAD_Z - 1.55], yaw: 0 }] : [],
    cam: mv(s, f, { pos: [at + 12.4, 2.5, ROAD_Z + 0.7 * side], look: c, fov: 46, roll: 0.025 * side }, { pos: [at + 11.8, 2.4, ROAD_Z + 0.3 * side], look: c, fov: 46, roll: 0.008 * side }), subjects: [[who, head(p), 0.6]], ...x }; };
/** powder smoke rolling from a gun's muzzle (the gun at x, z, pointing +x): puffs that swell and thin over 22 frames from f0 */
export const smoke = (gx: number, gz: number, f: number, f0: number): Puff[] => { const e = f - f0; if (e < 0 || e > 22) return []; const u = e / 22;
  return [0, 1, 2, 3].map((k) => ({ p: [gx + 1.5 + (1.2 + 0.5 * k) * u + 0.2 * k, 0.9 + 0.35 * u + 0.1 * k, gz + 0.15 * (k % 2 ? 1 : -1)] as V3, s: 0.6 + 1.3 * u + 0.2 * k, c: [0.92, 0.92, 0.94] as [number, number, number], a: 0.8 * (1 - u) })); };
void RW; void BACKWARD;

// ---------------- labels (Shorts: nothing important above y = 17 %) ----------------
/** stamp / pill / call as in every Short; chips: the four AIs' names in their colours, side by side (text split on "|");
 *  tag: a small chip at the top that says whose turn it is; paper: a letter of 1776, quoted (text lines split on "|",
 *  sub = who wrote it); votes: the four AIs' choices at a decision point, one row each: "claude=GO ON=70|gpt=TURN BACK=35|..."
 *  (name = choice = chance of success in percent; a row whose choice starts with TURN is red) */
export type Item = { key: string; kind: "stamp" | "pill" | "call" | "chips" | "tag" | "paper" | "votes"; text: string; sub?: string; f0: number; f1: number; y: number; x?: number; rot?: number; bg?: string; fg?: string; size?: number };
export const RED = "#d2262a", DARK = "#1c1a24", GREEN = "#1f8a4c";
export const AI_COL: Record<Town, string> = { claude: "#d97745", gpt: "#12a37f", grok: "#22222a", gemini: "#3f7fe8" };

// ---------------- one video ----------------
export type Spec = (s: ShotDef, f: number) => St3;
export type Film = { total: number; SHOTS: ShotDef[]; shotAt: (f: number) => ShotDef; has: (g: string) => boolean; specAt: (s: ShotDef, f: number) => St3;
  whipAt: (s: ShotDef, f: number) => number; items: Item[]; mute: [number, number][]; words: Word[] };
// The camera travels from shot to shot instead of cutting: over a shot's first TRAVEL frames it flies from where the
// shot before it ended to this shot's own move. A shot in another place (more than FAR metres away), or one named
// `hard`, simply cuts.
const TRAVEL = 9, FAR = 45;
export const makeFilm = (d: { cuts: [string, number][]; specs: Record<string, Spec>; items: (B: (g: string) => number, Af: (g: string) => number) => Item[];
  total: number; words: Word[]; hard?: string[]; mute?: [number, number][] }): Film => {
  const HARD = new Set(d.hard ?? []), TOTAL = d.total;
  const SHOTS: ShotDef[] = d.cuts.map(([g, a], i) => ({ id: i + 1, g, a, b: i === d.cuts.length - 1 ? TOTAL : d.cuts[i + 1][1], k: "3d" as const }));
  for (const s of SHOTS) { if (!d.specs[s.g]) throw new Error("no shot spec for " + s.g); if (s.b <= s.a) throw new Error(`shot ${s.g} is empty (${s.a}..${s.b})`); }
  const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
  const swayed = (s: ShotDef, f: number): St3 => {
    const st = d.specs[s.g](s, f), c = st.cam;
    const dd = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, sw = SHAKE.sway * 0.0032 * Math.min(dd, 60);
    return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
  };
  const gapOf = (s: ShotDef) => { const a = swayed(SHOTS[s.id - 2], s.a - 1).cam.pos, b = swayed(s, s.a).cam.pos; return Math.hypot(a[0] - b[0], a[2] - b[2]); };
  const cutHard = new Map<number, boolean>();
  const isHard = (s: ShotDef) => { if (s.id < 2 || HARD.has(s.g)) return true; let h = cutHard.get(s.id); if (h === undefined) { h = gapOf(s) > FAR; cutHard.set(s.id, h); } return h; };
  const travelAt = (s: ShotDef, f: number) => { if (isHard(s)) return 1; const n = Math.min(TRAVEL, s.b - s.a - 2); return n <= 0 ? 1 : clamp01((f - s.a + 1) / (n + 1)); };
  const specAt = (s: ShotDef, f: number): St3 => {
    const st = swayed(s, f), k = travelAt(s, f);
    if (k >= 1) return st;
    const from: Cam = swayed(SHOTS[s.id - 2], s.a - 1).cam, u = smooth(k);
    // a long travel arcs up over the heads instead of flying through them
    const c = mix(from, st.cam, u), far = Math.hypot(from.pos[0] - st.cam.pos[0], from.pos[2] - st.cam.pos[2]), lift = Math.min(4, far * 0.3) * Math.sin(Math.PI * u);
    const pos: V3 = [c.pos[0], c.pos[1] + lift, c.pos[2]];
    // anyone the path passes right over, or who is level with or behind the lens, is left out for those few blurred frames
    const dir = [c.look[0] - pos[0], c.look[1] - pos[1], c.look[2] - pos[2]], dl = Math.hypot(dir[0], dir[1], dir[2]) || 1;
    const clear = (q: Person3) => Math.hypot(q.p[0] - pos[0], q.p[1] + 1.2 - pos[1], q.p[2] - pos[2]) > 2.6
      && ((q.p[0] - pos[0]) * dir[0] + (q.p[1] + 1.5 - pos[1]) * dir[1] + (q.p[2] - pos[2]) * dir[2]) / dl > 1.5;
    return { ...st, cam: { ...c, pos }, subjects: [], people: st.people?.filter(clear).map((q) => ({ ...q, extra: true })) };
  };
  /** a sideways blur on the cuts that whip */
  const whipAt = (s: ShotDef, f: number) => { const k = travelAt(s, f); if (k >= 1 || s.id < 2) return 0;
    const a = swayed(SHOTS[s.id - 2], s.a - 1).cam.pos, b = swayed(s, f).cam.pos, dd = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    return Math.min(1, dd / 30) * Math.sin(Math.PI * k); };
  const B = (g: string) => SHOTS.find((x) => x.g === g)!.b, Af = (g: string) => SHOTS.find((x) => x.g === g)!.a;
  return { total: TOTAL, SHOTS, shotAt, has: (g) => !!d.specs[g], specAt, whipAt, items: d.items(B, Af).filter((i) => i.f1 > i.f0), mute: d.mute ?? [], words: d.words };
};
