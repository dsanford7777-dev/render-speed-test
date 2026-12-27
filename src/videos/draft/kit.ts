// The football draft's shot kit, shared by the episode (Draft) and its two Shorts (DraftGrok, DraftPunt): the camera
// moves of the house kits (move, snap, kick, the hand-held sway, the travel between shots) and the places on the football
// set (the draft war room, the sideline board, the analyst desk, the far sideline, the field, the stadium). A video's
// story.ts lists its cuts and a spec per cut; makeStory() turns that into the frame-by-frame specs the View3D poses.
// Built on the dream matchup's kit (that thread's branch, src/videos/dream/kit.ts), with the war room and team-by-team
// field shots added.
// Cameras stand on the -z side looking toward +z, so world +x is screen LEFT.
import type { Expr } from "../bridge/toon";
import { FB, onField, V3 } from "../shared/footballSet";
import type { FbSt, Person3 } from "./world";
import { DESK_PLATE } from "./paint";
import type { Board } from "./paint";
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
type X = Partial<St3>;
/** every shot: this video's brand spots, a plain desk plate. The two teams on the set come from the story (teamsFor). */
const base = (video: string): Pick<St3, "light" | "brandsFor" | "desk"> => ({ light: "day", brandsFor: video, desk: DESK_PLATE });

// ---------------- the places ----------------
const BD = FB.board, WB = FB.war.board, T23 = Math.tan((23 * Math.PI) / 180);
type Face = { x: number; z: number; y0: number; w: number; h: number };
/** a camera that holds a band of a board (from height yb to yt) between the YouTube buttons and the captions:
 *  the band sits between about 21 % and 60 % of the frame's height and inside 84 % of its width */
const bandShot = (F: Face, yb: number, yt: number, side: number, back = 1): Shot => {
  const H = yt - yb, d = Math.max(H / (0.39 * 2 * T23), F.w / (0.84 * 2 * T23 * 0.5625)) * 1.02 * back, cy = (yt + yb) / 2;
  const camY = Math.max(1.05, cy - 0.19 * T23 * d), th = Math.atan((cy - camY) / d) - Math.atan(0.19 * T23);
  return { pos: [F.x + 0.45 * side, camY, F.z - d], look: [F.x, camY + d * Math.tan(th), F.z], fov: 46, roll: 0.02 * side };
};
/** the whole sideline board, a slow drift across it */
export const board = (video: string) => (s: ShotDef, f: number, b: Board, side = 1, kAt = -1, x: X = {}): St3 => ({ ...base(video), dof: 0, shadowR: 60, board: b,
  focus: [BD.x, BD.y0 + BD.h / 2, BD.z], cam: kick(mv(s, f, bandShot(BD, BD.y0, BD.y0 + BD.h, side, 1.05), bandShot(BD, BD.y0, BD.y0 + BD.h, -0.3 * side, 1)), f, kAt, 0.8),
  subjects: [["the board", [BD.x, BD.y0 + BD.h / 2, BD.z - 0.12], 0.3]], ...x });

// ---------------- the war room ----------------
const W = FB.war;
/** the four AIs behind the war room's table, in its order (screen right to left: claude, gpt, grok, gemini) */
export const HOSTS = ["ai:claude", "ai:gpt", "ai:grok", "ai:gemini"];
const warPeople = (expr: Partial<Record<string, Expr>> = {}, look: Partial<Record<string, number>> = {}): Person3[] => HOSTS.map((w, i) => P(w, W.spots[i], expr[w] ?? "neutral", look[w] ?? 0, { heading: Math.PI }));
/** the war room: the big board on the wall (between the buttons and the captions), the four AIs small under it */
export const war = (video: string) => (s: ShotDef, f: number, b: Board, side = 1, kAt = -1, expr: Partial<Record<string, Expr>> = {}, x: X = {}): St3 => ({ ...base(video), dof: 0, shadowR: 30, board: b,
  focus: [WB.x, WB.y0 + WB.h / 2, WB.z], people: warPeople(expr).map((q) => ({ ...q, extra: true })),
  cam: kick(mv(s, f, bandShot(WB, WB.y0, WB.y0 + WB.h, side, 1.05), bandShot(WB, WB.y0, WB.y0 + WB.h, -0.3 * side, 1)), f, kAt, 0.8),
  subjects: [["the draft board", [WB.x, WB.y0 + WB.h / 2, WB.z - 0.12], 0.3]], ...x });
/** one AI at the war room's table, a snap in; the others stay in their places */
export const warHost = (video: string) => (s: ShotDef, f: number, who: string, expr: Expr, side = 1, kAt = -1, look = 0, x: X = {}): St3 => {
  const i = HOSTS.indexOf(who), p = W.spots[i], c = snap(add(p, 0.35 * side, 1.5, -4.4), add(p, 0, 1.32, 0), f, s.a, { fov: 42, roll: 0.03 * side }, 1.5, 6);
  return { ...base(video), dof: 0.5, focus: head(p), closeup: true, shadowR: 30, people: warPeople({ [who]: expr }, { [who]: look }).map((q) => (q.who === who ? q : { ...q, extra: true })),
    cam: kick(c, f, kAt, 0.8), subjects: [[who, head(p), 0.25]], ...x };
};
/** all four at the war room's table, from across it */
export const warAll = (video: string) => (s: ShotDef, f: number, expr: Partial<Record<string, Expr>> = {}, side = 1, kAt = -1, x: X = {}): St3 => { const m: V3 = [W.x, 0, W.spots[0][2]];
  return { ...base(video), dof: 0.002, shadowR: 30, focus: [W.x, 1.5, m[2]], people: warPeople(expr),
    cam: kick(mv(s, f, { pos: add(m, 0.4 * side, 1.9, -12.6), look: add(m, 0, 1.2, 0), fov: 42, roll: 0.015 * side }, { pos: add(m, -0.2 * side, 1.85, -12.0), look: add(m, 0, 1.2, 0), fov: 42, roll: -0.01 * side }), f, kAt, 0.8), ...x }; };

// ---------------- the analyst desk ----------------
const D = FB.desk;
const deskPeople = (expr: Partial<Record<string, Expr>> = {}, look: Partial<Record<string, number>> = {}): Person3[] => HOSTS.map((w, i) => P(w, D.spots[i], expr[w] ?? "neutral", look[w] ?? 0, { heading: Math.PI }));
/** all four at the desk */
export const desk = (video: string) => (s: ShotDef, f: number, expr: Partial<Record<string, Expr>> = {}, side = 1, kAt = -1, x: X = {}): St3 => ({ ...base(video), dof: 0.002, shadowR: 40,
  focus: [D.x, 1.9, D.z], people: deskPeople(expr),
  cam: kick(mv(s, f, { pos: [D.x + 0.4 * side, 2.0, D.z - 12.2], look: [D.x, 1.3, D.z], fov: 42, roll: 0.015 * side }, { pos: [D.x - 0.2 * side, 1.95, D.z - 11.7], look: [D.x, 1.3, D.z], fov: 42, roll: -0.01 * side }), f, kAt, 0.8), ...x });
/** one AI at the desk, a snap in; the others stay in their places (out of frame or soft) */
export const host = (video: string) => (s: ShotDef, f: number, who: string, expr: Expr, side = 1, kAt = -1, look = 0, x: X = {}): St3 => {
  const i = HOSTS.indexOf(who), p = D.spots[i], c = snap(add(p, 0.35 * side, 1.45, -4.2), add(p, 0, 1.3, 0), f, s.a, { fov: 42, roll: 0.03 * side }, 1.5, 6);
  return { ...base(video), dof: 0.5, focus: head(p), closeup: true, shadowR: 30, people: deskPeople({ [who]: expr }, { [who]: look }).map((q) => (q.who === who ? q : { ...q, extra: true })),
    cam: kick(c, f, kAt, 0.8), subjects: [[who, head(p), 0.25]], ...x };
};

// ---------------- the sideline and the field ----------------
/** someone on the far sideline (looked at from the field), a snap in */
export const coach = (video: string) => (s: ShotDef, f: number, who: string, at: number, expr: Expr, side = 1, kAt = -1, x: X = {}): St3 => {
  const p: V3 = [at, 0, FB.coach.far[2]], c = snap(add(p, 0.4 * side, 1.5, -4.6), add(p, 0, 1.3, 0), f, s.a, { fov: 40, roll: 0.03 * side }, 1.5, 6);
  return { ...base(video), dof: 0.5, focus: head(p), closeup: true, shadowR: 30, people: [P(who, p, expr, 0)], cam: kick(c, f, kAt, 0.8), subjects: [[who, head(p), 0.25]], ...x };
};
const NUMS = [[7, 22, 54], [4, 31, 90]];
/** three players of one school standing on the field, a snap in on the middle one (a unit that was drafted) */
export const squad = (video: string) => (s: ShotDef, f: number, team: string, yard: number, expr: Expr = "stern", side = 1, kAt = -1, x: X = {}): St3 => {
  const c = onField(yard, 0.55), ps = [1.0, 0, -1.0].map((dx, i) => P(`player@${team}:${NUMS[side > 0 ? 0 : 1][i]}:helmet`, add(c, dx, 0, i === 1 ? 0 : 0.5), expr, 0, { extra: i !== 1 }));
  return { ...base(video), dof: 0.3, focus: head(c), shadowR: 30, people: ps,
    cam: kick(snap(add(c, 0.4 * side, 1.5, -8.2), add(c, 0, 1.2, 0), f, s.a, { fov: 40, roll: 0.03 * side }, 1.4, 6), f, kAt, 0.8), subjects: [[`${team} players`, head(c), 0.3]], ...x };
};
/** players at the line on `yard` (from the home goal line): the offense's school on the home side (+x, screen left)
 *  attacking the away end zone, the defense's school facing them; `flip`: the away team has the ball (offense on the
 *  -x side, attacking the home end zone); a low camera from the near side */
export const line = (video: string) => (s: ShotDef, f: number, off: string, def: string, yard: number, ex: [Expr, Expr] = ["stern", "stern"], side = 1, kAt = -1, flip = false, x: X = {}): St3 => {
  const k = flip ? -1 : 1, c = onField(yard, 0.5), o = NUMS[0].map((n, i) => P(`player@${off}:${n}:helmet`, add(c, 1.0 * k, 0, -2.0 + 2.0 * i), ex[0], -k, { extra: i !== 1 }));
  const d = NUMS[1].map((n, i) => P(`player@${def}:${n}:helmet:white`, add(c, -1.0 * k, 0, -2.0 + 2.0 * i), ex[1], k, { extra: i !== 1 }));
  return { ...base(video), dof: 0.25, focus: add(c, 0, 1.3, 0), shadowR: 40, people: [...o, ...d],
    cam: kick(mv(s, f, { pos: add(c, 3.6 * side, 3.3, -11.0), look: add(c, 0, 0.9, 0), fov: 44, roll: 0.03 * side }, { pos: add(c, 2.6 * side, 3.1, -10.2), look: add(c, 0, 0.9, 0), fov: 44, roll: -0.02 * side }), f, kAt, 0.9),
    subjects: [["the line", add(c, 0, 1.3, 0), 0.5]], ...x };
};
/** one player running in profile from yard0 to yard1 (yards from the home goal line) with the other school's players chasing */
export const run = (video: string) => (s: ShotDef, f: number, off: string, def: string, yard0: number, yard1: number, kAt = -1, x: X = {}): St3 => {
  const dir = yard1 < yard0 ? 1 : -1, u = (f - s.a) / Math.max(1, s.b - s.a), yd = yard0 + (yard1 - yard0) * u, p = onField(yd, 0.45), ph = ((f - s.a) / 9) % 1, who = `player@${off}:22:helmet`;
  const ch = [31, 90].map((n, i) => P(`player@${def}:${n}:helmet:white`, onField(yd + (1.7 + 1.1 * i) * dir, 0.45 + 0.03 * (i + 1)), "stern", 0, { side: { phase: (ph + 0.3 * (i + 1)) % 1, mirror: dir < 0, stride: 1.0 }, extra: true }));
  return { ...base(video), dof: 0.2, focus: add(p, 0, 1.2, 0), shadowR: 40, people: [P(who, p, "grin", 0, { side: { phase: ph, mirror: dir < 0, stride: 1.0 } }), ...ch],
    cam: kick({ pos: add(p, 0.3 * dir, 1.4, -6.6), look: add(p, -0.4 * dir, 1.1, 0), fov: 44, roll: 0 }, f, kAt, 0.9), subjects: [[who, add(p, 0, 1.3, 0), 0.4]], ...x };
};
/** the stadium from high over the near side: the field, the far stand, the big screen showing the board */
export const stadium = (video: string) => (s: ShotDef, f: number, home: string, away: string, b?: Board, x: X = {}): St3 => ({ ...base(video), dof: 0, shadowR: 120, board: b,
  people: [...[20, 35, 50, 65].map((y, i) => P(`player@${home}:${[7, 22, 54, 12][i]}:helmet`, onField(y, 0.35 + 0.1 * i), "neutral", 0, { extra: true })), ...[30, 45, 60, 75].map((y, i) => P(`player@${away}:${[4, 31, 90, 9][i]}:helmet`, onField(y, 0.5 + 0.1 * i), "neutral", 0, { extra: true }))],
  cam: mv(s, f, { pos: [-10, 27, -66], look: [16, 7, 20], fov: 40, roll: 0 }, { pos: [-6, 25, -62], look: [18, 7, 20], fov: 38, roll: 0 }), ...x });
/** the big screen behind the far stand, from the field */
export const screen = (video: string) => (s: ShotDef, f: number, b: Board, kAt = -1, x: X = {}): St3 => { const S = FB.screen, cy = S.y0 + S.h / 2;
  return { ...base(video), dof: 0, shadowR: 120, board: b, cam: kick(mv(s, f, { pos: [S.x + 3, 4, -10], look: [S.x, cy - 5, S.z], fov: 40, roll: 0.02 }, { pos: [S.x + 1, 4, -6], look: [S.x, cy - 5, S.z], fov: 40, roll: -0.01 }), f, kAt, 0.8),
    subjects: [["the big screen", [S.x, cy, S.z - 0.5], 1.0]], ...x }; };
/** a shot moved over so its subject stands to the right of the subscribe card */
export const aside = (st: St3, dx = 0.5): St3 => ({ ...st, cam: { ...st.cam, pos: add(st.cam.pos, dx, 0, 0), look: add(st.cam.look, dx, 0, 0) } });
/** every builder bound to a video's name */
export const kitFor = (video: string) => ({ BOARD: board(video), WAR: war(video), WARHOST: warHost(video), WARALL: warAll(video), DESK: desk(video), HOST: host(video), COACH: coach(video), SQUAD: squad(video), LINE: line(video), RUN: run(video), STADIUM: stadium(video), SCREEN: screen(video) });

// ---------------- the shot list -> frame specs ----------------
/** every shot is hand-held (a slow sway); the camera travels from one shot into the next over its first frames */
export const makeStory = (cuts: [string, number][], total: number, specs0: Record<string, Spec>, teamsFor: (g: string) => [string, string], hard: string[] = []): Story => {
  // the two teams painted on the set (end zones, banners, crowd) come from the shot's name
  const specs: Record<string, Spec> = Object.fromEntries(Object.entries(specs0).map(([g, sp]) => [g, (s: ShotDef, f: number) => { const st = sp(s, f); return st.teams ? st : { ...st, teams: teamsFor(g) }; }]));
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
