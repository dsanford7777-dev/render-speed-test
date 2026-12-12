// The coach of the year videos on the football set (Daniel, Dec 10 2026: football episodes get their own place, real
// people get their team's colours and a loose look). What the three videos (the episode and its two Shorts) share: the
// shot types, the cameras, and where people stand. The stories keep their own cuts, boards and words (story.ts).
//   THE BOARD   the sideline board (FB.board; the big screen shows the same face): an AI's top five, an AI's ranking,
//               a page of lines. Three fans watch it from behind, low in the frame.
//   THE DESK    the four AIs as hosts behind the analyst desk, each holding a plate with its own name.
//   THE COACHES each coach on the far sideline in his team's colours (shared/looks.ts), holding a plate with his last
//               name, his team and its record; the stadium (end zones, banners, crowd) wears his team's colours.
// Cameras stand on the -z side looking toward +z, so world +x is screen LEFT.
import type { Expr } from "../bridge/toon";
import { FB, onField, fbGroundY, V3 } from "../shared/footballSet";
import { PEOPLE } from "../shared/people";
import type { Town, BoardSpec } from "./spaint";
import { kickWave } from "../shared/shake";
export type { V3 };
export const FPS = 30;

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type Person3 = { who: string; p: V3; expr: Expr; look?: number; headTilt?: number; facing?: -1 | 0 | 1; wave?: number; low?: boolean; extra?: boolean;
  march?: number; hw?: V3[]; s?: number; tilt?: number; mode?: "stand" | "sit" | "kneel" | "kneel2";
  /** lean: the upper body tipped about the hips (degrees, + = toward canvas right); eyes: 1 = shut */
  lean?: number; eyes?: number; seated?: boolean; air?: boolean;
  /** the way they face (a yaw: 0 = +z); set it for anyone a camera could get behind */
  heading?: number;
  /** walking in profile: step phase 0..1; mirror = moving toward -x; carry = a point both hands hold out to */
  side?: { phase: number; mirror: boolean; stride?: number; carry?: V3 } };
/** what a hand holds: a coach's plate ("p:Scalley"), a team's ("p:Utah"), a line ("p:Dec 17"), an AI's name ("n:gpt"), the file, the cup */
export type CardKind = string;
export type Card = { kind: CardKind; p: V3; spin: number; s: number; flat?: boolean };
/** one frame of the world */
export type St3 = {
  light: "day" | "storm" | "dusk";
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number;
  people?: Person3[]; subjects?: [string, V3, number][];
  cards?: Card[];
  /** whose part this is (decides the board a shot shows when it names none) */
  town?: Town;
  /** what the sideline board and the big screen show */
  board?: BoardSpec;
  /** the two teams the stadium wears: [home, away] */
  teams?: [string, string];
  /** the video's name: decides which brand spots are dressed (shared/brands.ts) */
  brandsFor?: string;
};
export type X = Partial<St3>;

// ---------------- helpers (the house kit) ----------------
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const expo = (u: number) => { const x = clamp01(u); return x >= 1 ? 1 : 1 - Math.pow(2, -9 * x); };
export const L3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export type Shot = Partial<Cam> & { pos: V3; look: V3 };
export const full = (c: Shot): Cam => ({ fov: 46, roll: 0, ...c });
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
export const kick = (c: Cam, f: number, f0: number, k = 1): Cam => {
  if (f < f0 || f >= f0 + 7) return c;
  const e = f - f0, s = kickWave(e, k), d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]);
  const a = 0.012 * Math.max(1.2, Math.min(40, d));
  return { ...c, pos: [c.pos[0], c.pos[1] + a * s, c.pos[2] + 0.6 * a * s], roll: c.roll + 0.014 * s };
};
export const P = (who: string, p: V3, expr: Expr, look = 0, extra: Partial<Person3> = {}): Person3 => ({ who, p, expr, look, ...extra });
export const add = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z];
export const mv = (s: ShotDef, f: number, a: Shot, b: Shot) => move(a, b, f, s.a, s.b, smooth, 0);
/** a standing person's head */
export const head = (p: V3, y = 1.5): V3 => add(p, 0, y, 0);
/** which of n beats of a shot the frame is in, and the frame that beat starts on */
export const beat = (s: ShotDef, f: number, n: number): [number, number] => { const k = Math.min(n - 1, Math.floor(((f - s.a) / Math.max(1, s.b - s.a)) * n)); return [k, s.a + Math.round((k * (s.b - s.a)) / n)]; };
/** a shot moved over so its subject stands to the right of the subscribe card */
export const aside = (st: St3, dx = 0.5): St3 => ({ ...st, cam: { ...st.cam, pos: add(st.cam.pos, dx, 0, 0), look: add(st.cam.look, dx, 0, 0) } });

// ---------------- the places ----------------
/** the sideline board */
export const BRD = FB.board, BX = BRD.x, BZ = BRD.z, TOP = BRD.y0 + BRD.h;
const T23 = Math.tan((23 * Math.PI) / 180);
/** the four AIs behind the analyst desk, from screen left to screen right */
export const HOSTS: Town[] = ["claude", "gpt", "grok", "gemini"];
const D = FB.desk;
export const seat = (t: Town): V3 => D.spots[HOSTS.indexOf(t)];
/** the far sideline, where the coaches stand */
const SIDE_Z = FB.coach.far[2];
const ground = (x: number, z: number): V3 => [x, fbGroundY(x, z), z];

export type KitCfg = {
  /** the composition's name (decides the brand spots) */
  video: string;
  /** the two teams the stadium wears when a shot is not about one coach: [home, away] */
  teams: [string, string];
  /** where each coach stands on the far sideline (x); anyone not listed stands at midfield */
  spots: Record<string, number>;
  /** where two coaches stand side by side (x) */
  pairX: number;
  /** who holds a plate that is not a coach's own ("Utah": "coach:Scalley", "Dec 17": "ai:grok") */
  carry: Record<string, string>;
};

/** the shot types, bound to one video's teams and spots */
export const makeKit = (cfg: KitCfg) => {
  const DEF: X = { teams: cfg.teams, brandsFor: cfg.video };
  /** who carries which plate (the same person every time): a coach carries his own */
  const carrier = (key: string) => cfg.carry[key] ?? (PEOPLE[key] ? "coach:" + key : "ai:claude");
  /** the stadium wears the team of the coach a shot is about */
  const teamsOf = (who: string): [string, string] => { const m = /^coach:([^@:]+)(?:@([^:]+))?/.exec(who), tm = m ? m[2] ?? PEOPLE[m[1]]?.team : undefined;
    return tm ? [tm, tm === cfg.teams[0] ? cfg.teams[1] : cfg.teams[0]] : cfg.teams; };
  /** where someone stands: a host at the desk, a coach at his spot on the far sideline */
  const spotOf = (who: string): V3 => { const ai = /^ai:(\w+)/.exec(who); if (ai) return seat(ai[1] as Town); const m = /^coach:([^@:]+)/.exec(who); return [cfg.spots[m ? m[1] : who] ?? 0, 0, SIDE_Z]; };
  /** the spot of the one who carries a plate */
  const DOORP = (name: string): V3 => spotOf(carrier(name));
  /** two coaches side by side */
  const HALL: V3 = [cfg.pairX, 0, SIDE_Z];

  // ---------------- the board ----------------
  /** a camera that holds a band of the board (from height yb to yt) between the YouTube buttons and the captions:
   *  the band sits between 21 % and 60 % of the frame's height and inside 84 % of its width */
  const bandShot = (yb: number, yt: number, side: number, back = 1): Shot => {
    const H = yt - yb, d = Math.max(H / (0.39 * 2 * T23), BRD.w / (0.84 * 2 * T23 * 0.5625)) * 1.02 * back, cy = (yt + yb) / 2;
    const camY = Math.max(1.05, cy - 0.19 * T23 * d), th = Math.atan((cy - camY) / d) - Math.atan(0.19 * T23);
    return { pos: [BX + 0.45 * side, camY, BZ - d], look: [BX, camY + d * Math.tan(th), BZ], fov: 46, roll: 0.02 * side };
  };
  const bandCam = (s: ShotDef, f: number, yb: number, yt: number, side = 1, kAt = -1): Cam => { const c = mv(s, f, bandShot(yb, yt, side, 1.05), bandShot(yb, yt, -0.3 * side, 1)); return kAt >= 0 ? kick(c, f, kAt, 0.8) : c; };
  /** the fans watching the board, seen from behind (they stand well in front of it, low in the frame) */
  const WATCH = [`fan@${cfg.teams[0]}:0`, `fan@${cfg.teams[1]}:1`, `fan@${cfg.teams[0]}:2`];
  const crowd = (names: string[]): Person3[] => names.map((n, i) => P(n, ground(BX + (i - (names.length - 1) / 2) * 0.8, BZ - 13 - 0.3 * (i % 2)), "set", 0, { heading: 0, extra: true }));
  /** the whole board */
  const boardAll = (s: ShotDef, f: number, b: BoardSpec, x: X = {}, side = 1, kAt = -1, who: string[] = WATCH): St3 => ({ light: "day", dof: 0, focus: [BX, BRD.y0 + BRD.h / 2, BZ], shadowR: 60, board: b, people: crowd(who), ...DEF,
    cam: bandCam(s, f, BRD.y0, TOP, side, kAt), subjects: [["the board", [BX, BRD.y0 + BRD.h / 2, BZ - 0.12], 0.3]], ...x });

  // ---------------- people ----------------
  /** a plate held in both hands at the chest: the card and where the two hands go */
  const plate = (p: V3, key: string, y = 1.08, kind = "p:" + key): { card: Card; hw: V3[] } => ({ card: { kind, p: add(p, 0, y, -0.26), spin: 0, s: 1 }, hw: [add(p, 0.4, y - 0.02, -0.2), add(p, -0.4, y - 0.02, -0.2)] });
  /** one person holding a plate: a snap in, the plate above the captions. A coach holds his own; the stadium wears his team. */
  const holder = (s: ShotDef, f: number, key: string, p: V3, expr: Expr, x: X = {}, side = 1, kAt = -1, dist = 4.4, who = carrier(key)): St3 => { const pl = plate(p, key);
    const c = snap(add(p, 0.4 * side, 1.35, -dist), add(p, 0, 1.2, 0), f, s.a, { fov: 44, roll: 0.04 * side }, 1.5, 6);
    return { light: "day", dof: 0.6, focus: head(p), closeup: true, people: [P(who, p, expr, 0, { hw: pl.hw })], cards: [pl.card], cam: kAt >= 0 ? kick(c, f, kAt, 0.8) : c, subjects: [[who, head(p), 0.25], [key + " plate", pl.card.p, 0.2]], ...DEF, teams: teamsOf(who), ...x }; };
  /** two people side by side, each with a plate; the stadium wears the two teams */
  const pair = (s: ShotDef, f: number, l: [string, Expr], r: [string, Expr], m: V3, x: X = {}, side = 1, kAt = -1): St3 => { const pa = add(m, 0.72, 0, 0), pb = add(m, -0.72, 0, 0), A1 = plate(pa, l[0]), B1 = plate(pb, r[0]), wa = carrier(l[0]), wb = carrier(r[0]);
    const c = mv(s, f, { pos: add(m, 0.35 * side, 1.35, -6.3), look: add(m, 0, 1.2, 0), fov: 46, roll: 0.04 * side }, { pos: add(m, -0.1 * side, 1.3, -5.8), look: add(m, 0, 1.2, 0), fov: 46, roll: -0.03 * side });
    return { light: "day", dof: 0.5, focus: head(m), people: [P(wa, pa, l[1], -1, { hw: A1.hw }), P(wb, pb, r[1], 1, { hw: B1.hw })], cards: [A1.card, B1.card], cam: kAt >= 0 ? kick(c, f, kAt, 0.9) : c,
      subjects: [[wa, head(pa), 0.25], [wb, head(pb), 0.25]], ...DEF, teams: [teamsOf(wa)[0], teamsOf(wb)[0]], ...x }; };
  /** a coach with his plate and, beside him, an AI holding the cup: that AI's pick */
  const champ = (s: ShotDef, f: number, key: string, x: X = {}, side = 1, kAt = -1, ai: Town = (x.town ?? "gpt")): St3 => { const m = spotOf(carrier(key)), st = holder(s, f, key, add(m, -0.7, 0, 0), "grin", x, side, -1, 5.0), j = add(m, 0.75, 0, 0), y = 0.93;
    return { ...st, people: [...st.people!, P("ai:" + ai, j, "smile", -1, { hw: [add(j, 0.2, y - 0.12, -0.2), add(j, -0.2, y - 0.12, -0.2)] })], cards: [...st.cards!, { kind: "cup", p: add(j, 0, y, -0.26), spin: 0, s: 0.8 }],
      cam: kick(mv(s, f, { pos: add(m, 0.4 * side, 1.35, -6.2), look: add(m, 0, 1.2, 0), fov: 46, roll: 0.04 * side }, { pos: add(m, -0.1 * side, 1.3, -5.7), look: add(m, 0, 1.2, 0), fov: 46, roll: -0.03 * side }), f, kAt, 0.9), closeup: false,
      subjects: [[carrier(key), head(add(m, -0.7, 0, 0)), 0.25], ["ai:" + ai, head(j), 0.25]] }; };

  // ---------------- the desk ----------------
  /** a host behind the desk holding a plate with its own name */
  const named = (t: Town, expr: Expr, look = 0): { q: Person3; card: Card } => { const p = seat(t), pl = plate(p, t, 1.08, "n:" + t); return { q: P("ai:" + t, p, expr, look, { hw: pl.hw }), card: pl.card }; };
  /** the four AIs at the desk, each with its name; `on` = the ones this beat is about (the others look on) */
  const deskAll = (s: ShotDef, f: number, on: Town[] = HOSTS, x: X = {}, side = 1, kAt = -1): St3 => { const hs = HOSTS.map((t) => named(t, on.includes(t) ? "smile" : "set", on.includes(t) ? 0 : (HOSTS.indexOf(t) < 2 ? 1 : -1)));
    const c = mv(s, f, { pos: [D.x + 0.5 * side, 1.95, D.z - 11.9], look: [D.x, 1.1, D.z], fov: 40, roll: 0.02 * side }, { pos: [D.x - 0.2 * side, 1.9, D.z - 11.3], look: [D.x, 1.1, D.z], fov: 40, roll: -0.015 * side });
    return { light: "day", dof: 0, focus: [D.x, 1.9, D.z], shadowR: 60, people: hs.map((h) => h.q), cards: hs.map((h) => h.card), cam: kAt >= 0 ? kick(c, f, kAt, 0.9) : c,
      subjects: HOSTS.map((t) => ["ai:" + t, head(seat(t)), 0.25] as [string, V3, number]), ...DEF, ...x }; };
  /** the four at the desk, a kick on each of n beats */
  const banners = (s: ShotDef, f: number): St3 => { const [, f0] = beat(s, f, 4); return deskAll(s, f, HOSTS, {}, 1, f0); };
  /** the four at the desk; the AIs named so far smile, a kick on each cue */
  const bannersAt = (s: ShotDef, f: number, at: number[], order: Town[] = HOSTS): St3 => { const n = Math.max(1, at.filter((x) => f >= x).length) - 1; return deskAll(s, f, order.slice(0, n + 1), {}, 1, at[n]); };
  /** one AI at the desk with its name: whose part this is */
  const hall = (s: ShotDef, f: number, town: Town, x: X = {}, side = 1, kAt = -1): St3 => { const h = named(town, "smile"), p = seat(town), c = snap(add(p, 0.4 * side, 1.35, -4.4), add(p, 0, 1.2, 0), f, s.a, { fov: 44, roll: 0.04 * side }, 1.5, 6);
    return { light: "day", town, dof: 0.6, focus: head(p), closeup: true, people: [h.q], cards: [h.card], cam: kAt >= 0 ? kick(c, f, kAt, 0.8) : c, subjects: [["ai:" + town, head(p), 0.25], [town + "'s name", h.card.p, 0.2]], ...DEF, ...x }; };
  /** the cup on the desk between two of the AIs: the prize */
  const cupDesk = (s: ShotDef, f: number, side = 1, kAt = -1, x: X = {}): St3 => { const m: V3 = [D.x, D.y, D.z], cup: V3 = [D.x, D.top + 0.34, D.front + 0.4];
    const c = snap([D.x + 0.4 * side, 1.9, D.z - 6.4], [D.x, 1.72, D.z], f, s.a, { fov: 44, roll: 0.04 * side }, 1.5, 6);
    return { light: "day", dof: 0.4, people: [P("ai:gpt", seat("gpt"), "smile", -1), P("ai:grok", seat("grok"), "smile", 1)], cards: [{ kind: "cup", p: cup, spin: 0, s: 1.2 }], cam: kAt >= 0 ? kick(c, f, kAt, 0.8) : c,
      subjects: [["the cup", cup, 0.2], ["ai:gpt", head(seat("gpt")), 0.25], ["ai:grok", head(seat("grok")), 0.25]], focus: head(m, 1.3), ...DEF, ...x }; };
  /** an AI at the desk with the season file */
  const filer = (s: ShotDef, f: number, side = 1, kAt = -1, ai: Town = "claude"): St3 => { const p = seat(ai), y = 1.0, c = snap(add(p, 0.4 * side, 1.35, -4.4), add(p, 0, 1.2, 0), f, s.a, { fov: 44, roll: 0.04 * side }, 1.5, 6);
    return { light: "day", dof: 0.6, focus: head(p), closeup: true, people: [P("ai:" + ai, p, "smile", 0, { hw: [add(p, 0.22, y - 0.1, -0.2), add(p, -0.22, y - 0.1, -0.2)] })], cards: [{ kind: "file", p: add(p, 0, y, -0.26), spin: -0.03, s: 0.8 }],
      cam: kAt >= 0 ? kick(c, f, kAt, 0.8) : c, subjects: [["ai:" + ai, head(p), 0.25], ["the file", add(p, 0, y, -0.26), 0.2]], ...DEF }; };

  // ---------------- the stadium ----------------
  /** players warming up on the field (nobody in particular) */
  const warmup = (): Person3[] => [...[20, 35, 50, 65].map((y, i) => P(`player@${cfg.teams[0]}:${[4, 7, 22, 81][i]}:helmet`, onField(y, 0.35 + 0.1 * i), "set", 0, { extra: true })),
    ...[30, 45, 60, 75].map((y, i) => P(`player@${cfg.teams[1]}:${[15, 3, 11, 9][i]}:helmet`, onField(y, 0.5 + 0.1 * i), "set", 0, { extra: true }))];
  /** the stadium, wide. end = +1: walking up from the lot by the near corner; end = -1: from high over the near side */
  const street = (s: ShotDef, f: number, end: number, _expr: Expr = "set", x: X = {}): St3 => end > 0
    ? { light: "day", dof: 0, focus: [-49, 5, -20], shadowR: 90, people: [P(`fan@${cfg.teams[0]}:0`, ground(-44.6, -33.5), "smile", 0, { extra: true, heading: 0 }), P(`fan@${cfg.teams[1]}:1`, ground(-43.4, -34.0), "smile", 0, { extra: true, heading: 0 })],
        cam: mv(s, f, { pos: [-46.4, 2.5, -51], look: [-48.4, 5.6, -20], fov: 42, roll: 0.02 }, { pos: [-46.8, 2.4, -49.2], look: [-48.6, 5.6, -20], fov: 42, roll: -0.015 }), subjects: [["the stadium", [-46, 6, -17.4], 3]], ...DEF, ...x }
    : { light: "day", dof: 0, focus: [6, 3, 8], shadowR: 120, people: warmup(),
        cam: mv(s, f, { pos: [-26, 30, -62], look: [2, 2, 8], fov: 40, roll: 0.02 }, { pos: [-23, 28.5, -59], look: [2, 2, 8], fov: 40, roll: -0.015 }), subjects: [["the field", [0, 0.5, 0], 3]], ...DEF, ...x };

  return { DEF, carrier, teamsOf, spotOf, DOORP, HALL, bandShot, bandCam, crowd, WATCH, boardAll, plate, holder, pair, champ, named, deskAll, banners, bannersAt, hall, cupDesk, filer, street };
};
