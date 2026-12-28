// The SEC bias videos' shot kit (copied from the dream matchup's kit, src/videos/dream/kit.ts), shared by the episode
// (SecBias) and its two Shorts (SecBama, SecBlind): the camera
// moves of the house kits (move, snap, kick, the hand-held sway, the travel between shots) and the places on the football
// set (the sideline board, the analyst desk, the far sideline, the field, the stadium). A video's story.ts lists its cuts
// and a spec per cut; makeStory() turns that into the frame-by-frame specs the View3D poses.
// Cameras stand on the -z side looking toward +z, so world +x is screen LEFT.
import type { Expr } from "../bridge/toon";
import { FB, onField, V3 } from "../shared/footballSet";
import type { FbSt, Person3 } from "./world";
import { DESK_PLATE } from "./paint";
import type { Board } from "./paint";
import { asBoard, BoardSpec, B_ROW, B_TOP, BH } from "./bracket";
import { SHAKE, kickWave } from "../shared/shake";
export type { V3, Person3, Expr, Board };

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type St3 = FbSt & { light: "day" | "dusk"; cam: Cam };
export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
export type Spec = (s: ShotDef, f: number) => St3;
/** labels over the picture: stamp / pill / call (big words), chips (the AI names in their colours, split on "|"), tag (a small chip at the top left) */
export type Item = { key: string; kind: "stamp" | "pill" | "call" | "chips" | "tag"; text: string; sub?: string; f0: number; f1: number; y: number; x?: number; rot?: number; bg?: string; fg?: string; size?: number };
export type Story = { SHOTS: ShotDef[]; shotAt: (f: number) => ShotDef; specAt: (s: ShotDef, f: number) => St3; whipAt: (s: ShotDef, f: number) => number; has: (s: ShotDef) => boolean };

// ---------------- the house camera moves ----------------
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const expo = (u: number) => { const x = clamp01(u); return x >= 1 ? 1 : 1 - Math.pow(2, -9 * x); };
export const L3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export const add = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z];
type Shot = Partial<Cam> & { pos: V3; look: V3 };
const full = (c: Shot): Cam => ({ fov: 46, roll: 0, ...c });
export const mix = (a: Cam, b: Cam, k: number): Cam => ({ pos: L3(a.pos, b.pos, k), look: L3(a.look, b.look, k), fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k });
export const move = (a: Shot, b: Shot, f: number, f0: number, f1: number, ease: (u: number) => number = expo, creep = 0.0012): Cam => {
  const c = mix(full(a), full(b), ease((f - f0) / Math.max(1, f1 - f0)));
  const k = 1 - Math.exp(-creep * Math.max(0, f - f1));
  return { ...c, pos: L3(c.pos, c.look, k) };
};
export const snap = (pos: V3, look: V3, f: number, f0: number, rest: Partial<Cam> = {}, back = 1.5, n = 5): Cam => {
  const far: V3 = [look[0] + (pos[0] - look[0]) * back, look[1] + (pos[1] - look[1]) * back, look[2] + (pos[2] - look[2]) * back];
  const fov = rest.fov ?? 46;
  return move({ pos: far, look, ...rest, fov: fov * 1.2 }, { pos, look, ...rest, fov }, f, f0, f0 + n, expo, 0.0015);
};
/** a short shake on a beat (a score landing, a number said) */
export const kick = (c: Cam, f: number, f0: number, k = 1): Cam => {
  if (f0 < 0 || f < f0 || f >= f0 + 7) return c;
  const e = f - f0, s = kickWave(e, k), d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]);
  const a = 0.012 * Math.max(1.2, Math.min(40, d));
  return { ...c, pos: [c.pos[0], c.pos[1] + a * s, c.pos[2] + 0.6 * a * s], roll: c.roll + 0.014 * s };
};
export const mv = (s: ShotDef, f: number, a: Shot, b: Shot) => move(a, b, f, s.a, s.b, smooth, 0);
export const P = (who: string, p: V3, expr: Expr, look = 0, extra: Partial<Person3> = {}): Person3 => ({ who, p, expr, look, ...extra });
export const head = (p: V3, y = 1.5): V3 => add(p, 0, y, 0);
/** the wide frame: people shots keep their subject in the left part of the picture, so the labels on the right stay off
 *  the faces (the long-form's lesson; world +x is screen left, so a shift toward -x moves the subject left) */
export const PAN = -0.24;
const panC = (c: Cam, k = PAN): Cam => { const m = k * Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]);
  return { ...c, pos: add(c.pos, m, 0, 0), look: add(c.look, m, 0, 0) }; };
type X = Partial<St3>;
/** a video: its name (which brand spots are dressed) and the two teams the set is dressed for ([home, away]) */
export type Vid = { name: string; teams: [string, string]; /** no brand posters (every video since Dec 21 2026) */ plain?: boolean };
/** every shot: the two teams on the set, this video's brand spots */
const base = (video: Vid): Pick<St3, "light" | "teams" | "brandsFor" | "desk"> => ({ light: "day", teams: video.teams, brandsFor: video.plain ? undefined : video.name, desk: DESK_PLATE });

// ---------------- the places ----------------
const BD = FB.board, T23 = Math.tan((23 * Math.PI) / 180);
/** a camera that holds a band of the board (from height yb to yt) between the YouTube buttons and the captions:
 *  the band sits between about 21 % and 60 % of the frame's height and inside 84 % of its width */
const bandShot = (yb: number, yt: number, side: number, back = 1): Shot => {
  const H = yt - yb, d = Math.max(H / (0.62 * 2 * T23), BD.w / (0.62 * 2 * T23 * (16 / 9))) * 1.02 * back, cy = (yt + yb) / 2;
  const camY = Math.max(1.05, cy - 0.2 * T23 * d), th = Math.atan((cy - camY) / d) - Math.atan(0.2 * T23);
  return { pos: [BD.x + 0.45 * side, camY, BD.z - d], look: [BD.x, camY + d * Math.tan(th), BD.z], fov: 46, roll: 0.02 * side };
};
/** the whole sideline board, a slow drift across it */
export const board = (video: Vid) => (s: ShotDef, f: number, b: Board, side = 1, kAt = -1, x: X = {}): St3 => ({ ...base(video), dof: 0, shadowR: 60, board: b,
  focus: [BD.x, BD.y0 + BD.h / 2, BD.z], cam: kick(mv(s, f, bandShot(BD.y0, BD.y0 + BD.h, side, 1.05), bandShot(BD.y0, BD.y0 + BD.h, -0.3 * side, 1)), f, kAt, 0.8),
  subjects: [["the board", [BD.x, BD.y0 + BD.h / 2, BD.z - 0.12], 0.3]], ...x });

/** a bracket (or a page) on the sideline board, the whole of it */
export const bracket = (video: Vid) => (s: ShotDef, f: number, b: BoardSpec, side = 1, kAt = -1, x: X = {}): St3 => board(video)(s, f, asBoard(b), side, kAt, x);
const ROW_H = (BD.h * B_ROW) / BH;
/** a row's middle height on the board (seed 1 at the top) */
const rowY = (seed: number) => BD.y0 + BD.h * (1 - (B_TOP + (seed - 0.5) * B_ROW) / BH);
/** seeds a to z of a bracket on the sideline board (with the title when the band starts at seed 1); the other rows faint */
export const rows = (video: Vid) => (s: ShotDef, f: number, b: BoardSpec, a: number, z: number, side = 1, kAt = -1, x: X = {}): St3 => {
  const yt = a === 1 ? BD.y0 + BD.h : rowY(a) + ROW_H * 0.62, yb = rowY(z) - ROW_H * 0.62;
  return { ...base(video), dof: 0, shadowR: 60, board: asBoard(b.kind !== "page" ? { ...b, focus: [a, z] } : b), focus: [BD.x, (yt + yb) / 2, BD.z],
    cam: kick(mv(s, f, bandShot(yb, yt, side, 1.05), bandShot(yb, yt, -0.3 * side, 1)), f, kAt, 0.8), subjects: [["the rows", [BD.x, (yt + yb) / 2, BD.z - 0.12], 0.3]], ...x };
};

const D = FB.desk;
/** the four AIs behind the analyst desk, in the desk's order (screen right to left: claude, gpt, grok, gemini) */
export const HOSTS = ["ai:claude", "ai:gpt", "ai:grok", "ai:gemini"];
const deskPeople = (expr: Partial<Record<string, Expr>> = {}, look: Partial<Record<string, number>> = {}): Person3[] => HOSTS.map((w, i) => P(w, D.spots[i], expr[w] ?? "neutral", look[w] ?? 0, { heading: Math.PI }));
/** all four at the desk */
export const desk = (video: Vid) => (s: ShotDef, f: number, expr: Partial<Record<string, Expr>> = {}, side = 1, kAt = -1, x: X = {}): St3 => ({ ...base(video), dof: 0.002, shadowR: 40,
  focus: [D.x, 1.9, D.z], people: deskPeople(expr),
  cam: kick(mv(s, f, { pos: [D.x + 0.4 * side, 2.0, D.z - 7.6], look: [D.x, 1.45, D.z], fov: 42, roll: 0.015 * side }, { pos: [D.x - 0.2 * side, 1.95, D.z - 7.2], look: [D.x, 1.45, D.z], fov: 42, roll: -0.01 * side }), f, kAt, 0.8), ...x });
/** one AI at the desk, a snap in; the others stay in their places (out of frame or soft) */
export const host = (video: Vid) => (s: ShotDef, f: number, who: string, expr: Expr, side = 1, kAt = -1, look = 0, x: X = {}): St3 => {
  const i = HOSTS.indexOf(who), p = D.spots[i], c = snap(add(p, 0.35 * side, 1.45, -4.2), add(p, 0, 1.3, 0), f, s.a, { fov: 42, roll: 0.03 * side }, 1.5, 6);
  return { ...base(video), dof: 0.5, focus: head(p), closeup: true, shadowR: 30, people: deskPeople({ [who]: expr }, { [who]: look }).filter((q) => q.who === who), // 16:9: the neighbours would sit cut at the frame edges
    cam: panC(kick(c, f, kAt, 0.8)), subjects: [[who, head(p), 0.25]], ...x };
};
/** the four AIs one after the other, each a snap in at the desk (the shot split in four) */
export const hostsInTurn = (video: Vid) => (s: ShotDef, f: number, expr: Expr = "grin"): St3 => {
  const n = Math.min(3, Math.floor(((f - s.a) / Math.max(1, s.b - s.a)) * 4)), f0 = s.a + Math.round((n * (s.b - s.a)) / 4);
  return host(video)({ ...s, a: f0 }, f, HOSTS[n], expr, n % 2 ? -1 : 1, f0);
};
/** a coach on the far sideline (looked at from the field), a snap in */
export const coach = (video: Vid) => (s: ShotDef, f: number, who: string, at: number, expr: Expr, side = 1, kAt = -1, x: X = {}): St3 => {
  const p: V3 = [at, 0, FB.coach.far[2]], c = snap(add(p, 0.4 * side, 1.5, -4.6), add(p, 0, 1.3, 0), f, s.a, { fov: 40, roll: 0.03 * side }, 1.5, 6);
  return { ...base(video), dof: 0.5, focus: head(p), closeup: true, shadowR: 30, people: [P(who, p, expr, 0)], cam: panC(kick(c, f, kAt, 0.8)), subjects: [[who, head(p), 0.25]], ...x };
};
/** the two coaches on the far sideline, a slow push */
export const coaches = (video: Vid) => (s: ShotDef, f: number, l: [string, Expr], r: [string, Expr], side = 1, kAt = -1, x: X = {}): St3 => {
  const m: V3 = [0, 0, FB.coach.far[2]], pa = add(m, 0.8, 0, 0), pb = add(m, -0.8, 0, 0);
  return { ...base(video), dof: 0.4, focus: head(m), shadowR: 30, people: [P(l[0], pa, l[1], -1), P(r[0], pb, r[1], 1)],
    cam: panC(kick(mv(s, f, { pos: add(m, 0.35 * side, 1.45, -6.6), look: add(m, 0, 1.25, 0), fov: 44, roll: 0.03 * side }, { pos: add(m, -0.1 * side, 1.4, -6.0), look: add(m, 0, 1.25, 0), fov: 44, roll: -0.02 * side }), f, kAt, 0.9)),
    subjects: [[l[0], head(pa), 0.25], [r[0], head(pb), 0.25]], ...x };
};
/** the whole stadium from high in the corner: the end zones, the big screen showing the board */
export const stadium = (video: Vid) => (s: ShotDef, f: number, b?: Board, x: X = {}): St3 => ({ ...base(video), dof: 0, shadowR: 120, board: b,
  people: [...[20, 35, 50, 65].map((y, i) => P(`player@${video.teams[0]}:${[2, 9, 15, 34][i]}:helmet`, onField(y, 0.35 + 0.1 * i), "neutral", 0, { extra: true })), ...[30, 45, 60, 75].map((y, i) => P(`player@${video.teams[1]}:${[73, 95, 21, 80][i]}:helmet`, onField(y, 0.5 + 0.1 * i), "neutral", 0, { extra: true }))],
  cam: mv(s, f, { pos: [-74, 27, -12], look: [6, 3, 8], fov: 40, roll: 0 }, { pos: [-70, 25, -10], look: [8, 3, 9], fov: 38, roll: 0 }), ...x });
/** the big screen behind the far stand, from the field */
export const screen = (video: Vid) => (s: ShotDef, f: number, b: Board, kAt = -1, x: X = {}): St3 => { const S = FB.screen, cy = S.y0 + S.h / 2;
  return { ...base(video), dof: 0, shadowR: 120, board: b, cam: kick(mv(s, f, { pos: [S.x + 3, 4, -10], look: [S.x, cy - 3.5, S.z], fov: 29, roll: 0.02 }, { pos: [S.x + 1, 4, -6], look: [S.x, cy - 3.5, S.z], fov: 29, roll: -0.01 }), f, kAt, 0.8),
    subjects: [["the big screen", [S.x, cy, S.z - 0.5], 1.0]], ...x }; };
/** a shot moved over so its subject stands to the right of the subscribe card */
export const aside = (st: St3, dx = 0.5): St3 => ({ ...st, cam: { ...st.cam, pos: add(st.cam.pos, dx, 0, 0), look: add(st.cam.look, dx, 0, 0) } });

// ---------------- the shot list -> frame specs ----------------
/** every shot is hand-held (a slow sway); the camera travels from one shot into the next over its first frames */
export const makeStory = (cuts: [string, number][], total: number, specs: Record<string, Spec>, hard: string[] = []): Story => {
  const SHOTS: ShotDef[] = cuts.map(([g, a], i) => ({ id: i + 1, g, a, b: i === cuts.length - 1 ? total : cuts[i + 1][1], k: "3d" as const }));
  for (const s of SHOTS) if (!specs[s.g]) throw new Error("no spec for shot " + s.g);
  const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
  const swayed = (s: ShotDef, f: number): St3 => { const st = specs[s.g](s, f), c = st.cam, d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, sw = SHAKE.sway * 0.0032 * Math.min(d, 60);
    return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } }; };
  const TRAVEL = 9, HARD = new Set([cuts[0][0], ...hard]);
  // a shot whose camera is far from the last one's (another place on the set) cuts instead of flying across the stadium
  const far = (s: ShotDef) => { if (s.id < 2) return true; const a = swayed(SHOTS[s.id - 2], s.a - 1).cam.pos, b = swayed(s, s.a).cam.pos; return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) > 14; };
  const cutIn = SHOTS.map((s) => HARD.has(s.g) || far(s));
  const travelAt = (s: ShotDef, f: number) => { if (cutIn[s.id - 1]) return 1; const n = Math.min(TRAVEL, s.b - s.a - 2); return n <= 0 ? 1 : clamp01((f - s.a + 1) / (n + 1)); };
  const specAt = (s: ShotDef, f: number): St3 => {
    const st = swayed(s, f), k = travelAt(s, f);
    if (k >= 1) return st;
    const from = swayed(SHOTS[s.id - 2], s.a - 1).cam, u = smooth(k), c = mix(from, st.cam, u);
    const pos: V3 = c.pos, dir = [c.look[0] - pos[0], c.look[1] - pos[1], c.look[2] - pos[2]], dl = Math.hypot(dir[0], dir[1], dir[2]) || 1;
    const clear = (q: Person3) => Math.hypot(q.p[0] - pos[0], q.p[1] + 1.2 - pos[1], q.p[2] - pos[2]) > 2.6 && ((q.p[0] - pos[0]) * dir[0] + (q.p[1] + 1.5 - pos[1]) * dir[1] + (q.p[2] - pos[2]) * dir[2]) / dl > 1.5;
    return { ...st, cam: c, subjects: [], people: st.people?.filter(clear).map((q) => ({ ...q, extra: true })) };
  };
  const whipAt = (s: ShotDef, f: number) => { const k = travelAt(s, f); if (k >= 1 || s.id < 2) return 0;
    const a = swayed(SHOTS[s.id - 2], s.a - 1).cam.pos, b = swayed(s, f).cam.pos, d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); return Math.min(1, d / 30) * Math.sin(Math.PI * k); };
  return { SHOTS, shotAt, specAt, whipAt, has: (s) => !!specs[s.g] };
};
/** a frame-number helper bound to a timeline: segment starts (A) and word onsets (W, Wn) */
export const cuesFor = (SEG_TIMES: [number, number][], FPS: number, wordAt: (seg: number, w: string) => number, words: () => { w: string; s: number; seg: number }[]) => {
  const norm = (s: string) => s.toLowerCase().replace(/[^\w]/g, "");
  const A = (seg: number) => (seg === 0 ? 0 : Math.round(SEG_TIMES[seg][0] * FPS) - 2);
  const W = (seg: number, w: string) => wordAt(seg, w);
  const Wn = (seg: number, w: string, n: number) => { const ws = words().filter((x) => x.seg === seg && norm(x.w) === norm(w)); const hit = ws[n - 1] ?? ws[ws.length - 1]; return hit ? Math.round(hit.s * FPS) : W(seg, w); };
  return { A, W, Wn };
};
