// Two more places for the wide football kit (../seclongfb/kit): players at the line, and a runner with the ball; the 16:9
// versions of fiesta/kit.ts's `line` and `run`, for any two teams (plain helmeted players in team colours).
import { onField } from "../shared/footballSet";
import { P, add, mv, kick, St3, ShotDef, Expr, Vid } from "../seclongfb/kit";

const base = (v: Vid): Pick<St3, "light" | "teams"> => ({ light: "day", teams: v.teams });
const SK = ["brown", "dark", "olive", "fair"];
const pl = (team: string, n: number, i: number) => `player@${team}:${n}:helmet:${SK[(n + i) % 4]}`;
const PAN = -0.16;
/** `a` on the left of the picture, `b` facing them on the right */
export const line = (v: Vid) => (s: ShotDef, f: number, a: string, b: string, yard: number, ex: [Expr, Expr], side: number, kAt = -1): St3 => {
  const c = onField(yard, 0.5), A = [73, 55, 88].map((n, i) => P(pl(a, n, i), add(c, 1.0, 0, -1.6 + 1.6 * i), ex[0], -1, { extra: i !== 1 }));
  const B = [92, 54, 97].map((n, i) => P(pl(b, n, i + 1), add(c, -1.0, 0, -1.6 + 1.6 * i), ex[1], 1, { extra: i !== 1 }));
  const m = PAN * 7; // the pair sits left of the labels
  return { ...base(v), dof: 0.25, focus: add(c, 0, 1.3, 0), shadowR: 40, people: [...A, ...B],
    cam: kick(mv(s, f, { pos: add(c, 0.6 * side + m, 1.5, -8.2), look: add(c, m, 1.25, 0), fov: 40, roll: 0.02 * side }, { pos: add(c, -0.4 * side + m, 1.45, -7.4), look: add(c, m, 1.25, 0), fov: 40, roll: -0.01 * side }), f, kAt, 0.8),
    subjects: [["the line", add(c, 0, 1.3, 0), 0.5]] };
};
/** a runner in profile, left to right, from yard `y0`; two chasers behind; room for a label at the right */
export const run = (v: Vid) => (s: ShotDef, f: number, team: string, num: number, other: string, y0: number, kAt = -1): St3 => {
  const u = (f - s.a) / Math.max(1, s.b - s.a), yd = y0 + Math.min(34, (s.b - s.a) * 0.22) * u, p = onField(yd, 0.45), ph = ((f - s.a) / 9) % 1;
  const ch = [24, 31].map((n, i) => P(pl(other, n, i), add(onField(yd - 3.2 - 2 * i, 0.45 + 0.08 * (i ? 1 : -1)), 0, 0, 0), "stern", 0, { side: { phase: (ph + 0.3 * (i + 1)) % 1, mirror: true, stride: 1.0 }, extra: true }));
  return { ...base(v), dof: 0.2, focus: add(p, 0, 1.2, 0), shadowR: 40, people: [P(`player@${team}:${num}:helmet:brown`, p, "grin", 0, { side: { phase: ph, mirror: true, stride: 1.0 } }), ...ch],
    cam: kick({ pos: add(p, -1.0, 1.4, -5.4), look: add(p, -1.0, 1.15, 0), fov: 44, roll: 0 }, f, kAt, 0.8), subjects: [["the runner", add(p, 0, 1.3, 0), 0.4]] };
};
