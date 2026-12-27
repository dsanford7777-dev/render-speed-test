// Shot helpers for the playoff picks scorecard videos (round by round, run cfp-picks-1 scored against the real results):
// the same football set and places as the picks videos (kit.ts), with board pages written by
// experiments/cfp/scorecard_video.py into each video's story.ts. A coach on screen illustrates the team named; nobody's
// face or move is a claim.
import { board, desk, host, coach, coaches, stadium, aside, ShotDef, St3 } from "./kit";
import type { Board } from "./paint";
import { BoardSpec, boardTex, COMMITTEE, TOWN, Town } from "../picks/spaint";
import type { Expr } from "../bridge/toon";
export type { ShotDef, St3, Expr, Town };
export { TOWN, COMMITTEE, aside };

export const NAVY = "#1c2a4a", DARKB = "#16121a", GREEN = "#1e6b3a", RED = "#a3242a";
/** a page of lines on the board; keys must be unique per video (the texture cache is shared) */
export const page = (key: string, title: string, lines: string[], hi: number[] = [], col = NAVY): BoardSpec => ({ kind: "page", key, title, col, lines, hi, small: lines.length > 3 });
/** the committee's 12 seeds (picks-2026.json), `hi` = seeds marked */
export const seeds = (key: string, hi: number[] = []): BoardSpec => ({ kind: "bracket", key, title: "THE 12 SEEDS", col: NAVY, rows: COMMITTEE, hi, plain: true });
/** line i marked from frame w on */
export const on = (f: number, w: number, i: number) => (f >= w ? [i] : []);
/** which of n beats of a shot the frame is in */
export const beat = (s: ShotDef, f: number, n: number) => Math.min(n - 1, Math.floor(((f - s.a) / Math.max(1, s.b - s.a)) * n));

export const shotsFor = (video: string) => {
  const BOARD = board(video), DESK = desk(video), HOST = host(video), COACH = coach(video), COACHES = coaches(video), STADIUM = stadium(video);
  const BD = (b: BoardSpec): Board => ({ key: "pk" + video + b.kind + b.key + (b.hi ?? []).join("."), tex: () => boardTex(b) });
  /** the sideline board with a page; the stadium dressed for [home, away] */
  const bd = (s: ShotDef, f: number, b: BoardSpec, side = 1, kAt = -1, teams?: [string, string]): St3 => BOARD(s, f, BD(b), side, kAt, teams ? { teams } : {});
  /** a team's head coach (shared/people.ts) in the team's colours, the stadium dressed for the game */
  const hc = (s: ShotDef, f: number, team: string, vs: string, expr: Expr, side = 1, kAt = -1): St3 => COACH(s, f, `coach@${team}:headset`, 6 * side, expr, side, kAt, { teams: [team, vs] });
  /** the two head coaches of a game */
  const two = (s: ShotDef, f: number, l: [string, Expr], r: [string, Expr], side = 1, kAt = -1): St3 => COACHES(s, f, [`coach@${l[0]}:headset`, l[1]], [`coach@${r[0]}:headset`, r[1]], side, kAt, { teams: [l[0], r[0]] });
  /** one AI at the desk */
  const ai = (s: ShotDef, f: number, who: Town, expr: Expr, side = 1, kAt = -1, teams?: [string, string]): St3 => HOST(s, f, "ai:" + who, expr, side, kAt, 0, teams ? { teams } : {});
  /** all four at the desk */
  const four = (s: ShotDef, f: number, expr: Partial<Record<Town, Expr>> = {}, side = 1, kAt = -1): St3 =>
    DESK(s, f, Object.fromEntries(Object.entries(expr).map(([k, v]) => ["ai:" + k, v])), side, kAt);
  /** the whole stadium, a page on the big screen */
  const wide = (s: ShotDef, f: number, b: BoardSpec, teams: [string, string]): St3 => STADIUM(s, f, BD(b), { teams });
  return { bd, hc, two, ai, four, wide };
};
