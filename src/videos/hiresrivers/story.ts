// "Philip Rivers is NC State's head coach. Four AIs graded the hire.": the shots of the Short. Same town and format as
// the episode (src/videos/hires): the board on the lawn holds a report card or a page of lines; a townsperson carries the
// coach's plate (his last name on a plain colour, his school under it: no photo, no likeness, no logo).
// The pictures illustrate the four AIs' saved answers (experiments/runs/hires-1) and the sheet they were given
// (experiments/cfp/hires-2026/data-pack.md); nothing a townsperson does is a claim of its own. A grade here is an AI's
// opinion on the sheet, not the channel's. Words in quotation marks on the board are word for word from the answer
// named in the page's note; "..." marks words left out. The sources, line by line: claims.md.
import { Expr } from "../bridge/toon";
import { V3, FPS, Dept, BRD, DESK, WAR_SPOT } from "./place";
import { Town, TOWN, BoardSpec, HIRES } from "./spaint";
import { SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { SHAKE, kickWave } from "../shared/shake";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
const A = (seg: number) => (seg === 0 ? 0 : Math.round(SEG_TIMES[seg][0] * FPS) - 2);
const W = (seg: number, w: string) => wordAt(seg, w);
const norm = (s: string) => s.toLowerCase().replace(/[^\w]/g, "");
/** onset of the n-th (1-based) match of w in a segment */
const Wn = (seg: number, w: string, n: number) => { const ws = words().filter((x) => x.seg === seg && norm(x.w) === norm(w)); const hit = ws[n - 1] ?? ws[ws.length - 1]; return hit ? Math.round(hit.s * FPS) : W(seg, w); };
const CUTS: [string, number][] = [
  // 0: Philip Rivers is NC State's new head coach. We had 4 AIs grade the hire. Nobody went higher than a C+.
  ["hook", 0], ["hAIs", W(0, "we") - 2], ["hTop", W(0, "nobody") - 2],
  // 1: The case for him. He was NC State's quarterback. 95 touchdown passes there. Then 8 Pro Bowls in the NFL.
  ["for0", A(1)], ["forQB", W(1, "he") - 2], ["forNFL", W(1, "then") - 2],
  // 2: The case against. His only coaching job was at a high school in Alabama. 6 seasons. 49 and 20. He has never coached in college or the NFL.
  ["ag0", A(2)], ["agHS", W(2, "his") - 2], ["agNever", W(2, "he") - 2],
  // 3: The grades. Claude: C-. GPT: C-. Grok: C+. Gemini: D-. Claude said the hire rests more on name and ties than on a proven record.
  ["gr", A(3)], ["grQ", Wn(3, "claude", 2) - 2],
  // 4: Gemini called it the worst hire of all 14. And 3 of the 4 called it the biggest gamble on the list.
  ["worst", A(4)], ["gam", W(4, "and") - 2],
  // 5: But a gamble can pay off. Gemini again: Rivers could either galvanize the fanbase with star power, or falter badly.
  ["pay", A(5)], ["payQ", W(5, "gemini") - 2],
  // 6: We asked each AI 3 times. 12 report cards. Rivers never got above a C+. Too harsh? What grade would you give him?
  ["all12", A(6)], ["endR", W(6, "rivers") - 2], ["end", W(6, "too") - 2], ["end2", W(6, "what") - 2],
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
/** what a hand holds: a player's plate ("p:Dampier") or a team's ("p:Ohio State"), the season file, the cup */
export type CardKind = string;
export type Card = { kind: CardKind; p: V3; spin: number; s: number; flat?: boolean };
export type Bar = { p: V3; lv: number; s?: number };
export type NoticeKey = "none";
export const NOTICES: Record<NoticeKey, { title: string; lines: string[] }> = { none: { title: "NOTICE", lines: [""] } };
export type St3 = {
  light: "day" | "storm" | "dusk";
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number;
  people?: Person3[]; subjects?: [string, V3, number][];
  cards?: Card[]; puffs?: Puff[]; bars?: Bar[];
  /** whose town this is (the skin, the town-hall banner, the welcome sign) */
  town?: Town; pop?: number; notice?: NoticeKey; hi?: number[];
  pantry?: number; price?: number; closed?: Dept[];
  /** what the board shows */
  board?: BoardSpec;
  /** the two schools the stadium wears: [home, away] (end zones, banners, the crowd) */
  teams?: [string, string];
};



// ---------------- the board's pages ----------------
const NAVY = "#1c2a4a", DARKB = "#16121a";
const page = (key: string, title: string, lines: string[], hi: number[] = [], col = DARKB, small = false, fg?: string): BoardSpec => ({ kind: "page", key, title, col, fg, lines, hi, small });
/** the four AIs in the order the video reads them */
const AIS: Town[] = ["claude", "gpt", "grok", "gemini"];
const AINAME: Record<Town, string> = { claude: "Claude", gpt: "GPT", grok: "Grok", gemini: "Gemini" };
/** the 14 hires in the sheet's order (alphabetical by school: experiments/cfp/hires-2026/data-pack.md), by coach */
const ORDER14 = ["Tyrrell", "Carthel", "Traylor", "Rivera", "Hill", "Williams", "Schumann", "Taylor", "Rivers", "Vigil", "Rossomando", "Eck", "Petrino", "Kittley"];
/** each AI's 14 grades in its FIRST answer, in that order (experiments/runs/hires-1/<model>/try-1.json, the same as
 *  summary.json's picks.grades; experiments/cfp/check_video_hires.py reads this table back and compares) */
// __G1__
const G1: Record<Town, string[]> = {
  claude: ["C-", "B", "A", "C-", "B+", "B-", "B", "B", "C-", "C+", "B-", "B+", "D-", "B"],
  gpt: ["C+", "A-", "A", "C", "A-", "B-", "B+", "B+", "C-", "B+", "B", "A+", "D+", "B"],
  grok: ["C-", "B", "B+", "B-", "B+", "C+", "A-", "B-", "C+", "B", "B+", "B+", "D+", "A-"],
  gemini: ["D+", "B+", "A+", "C+", "A-", "C+", "A-", "B", "D-", "B-", "B", "A", "C-", "B+"],
};
// __END_G1__
const of = (coach: string): string[] => AIS.map((a) => G1[a][ORDER14.indexOf(coach)]);
/** one hire, the four AIs' grades. `shown`: how many are filled in yet; `hi`: rows (from 1) marked in yellow */
const gr4 = (coach: string, title: string, shown = 4, hi: number[] = []): BoardSpec => ({ kind: "grades", key: coach + shown, title, col: HIRES[coach].col, fg: HIRES[coach].fg,
  rows: AIS.map((a, i) => [AINAME[a], of(coach)[i]] as [string, string]), shown, hi, bars: AIS.map((a) => TOWN[a].col) });
/** the report card: the 14 schools in the sheet's order. `who`: whose grades (nobody: the boxes are still empty); `hi`: rows (from 1) */
const CARD = (hi: number[] = [], who?: Town): BoardSpec => ({ kind: "grades", key: "card" + (who ?? ""), title: who ? TOWN[who].name + "'S REPORT CARD" : "14 NEW HEAD COACHES", col: who ? TOWN[who].col : NAVY, fg: who ? TOWN[who].fg : "#ffffff",
  rows: ORDER14.map((c, i) => [HIRES[c].school, who ? G1[who][i] : ""] as [string, string]), hi, bars: ORDER14.map((c) => HIRES[c].col) });
/** how many of the cues have passed (each `lag` frames late: the grade is said just after the AI's name), and the last one's frame */
const reveal = (f: number, cues: number[], lag = 8): [number, number] => { const n = cues.filter((c) => f >= c + lag).length; return [n, n ? cues[n - 1] + lag : -1]; };
const names = (seg: number): number[] => [W(seg, "claude"), W(seg, "gpt"), W(seg, "grok"), W(seg, "gemini")];

/** data-pack.md [nc_state]: "he was NC State's quarterback from 2000 to 2003 (13,484 passing yards, 95 touchdown passes)" */
const QB = (hi: number[] = []) => page("qb", "RIVERS AT NC STATE", ["NC STATE QB", "2000 TO 2003", "95 TD PASSES"], hi, HIRES.Rivers.col, false, HIRES.Rivers.fg);
/** data-pack.md [nc_state]: "63,984 passing yards, 425 touchdown passes, eight Pro Bowls" */
const NFL = (hi: number[] = []) => page("nfl", "RIVERS IN THE NFL", ["8 PRO BOWLS", "63,984", "PASSING YARDS"], hi, HIRES.Rivers.col, false, HIRES.Rivers.fg);
/** data-pack.md [nc_state]: St. Michael Catholic High School, Fairhope, Alabama, 2021 to 2026: "49-20 in six seasons" */
const RHS = (hi: number[] = []) => page("rhs", "RIVERS AS A COACH", ["1 HIGH SCHOOL", "6 SEASONS", "49-20"], hi, HIRES.Rivers.col, false, HIRES.Rivers.fg);
/** data-pack.md [nc_state]: "He has never coached in college or in the NFL: the high school job is his only coaching job before this one." */
const NEVER = (hi: number[] = []) => page("never", "COACHING JOBS", ["COLLEGE: NONE", "NFL: NONE"], hi, HIRES.Rivers.col, false, HIRES.Rivers.fg);
/** claude-haiku-5-5/try-1.json, the nc_state grade's why: "... But he has never coached in college, and the hire rests more on name and ties than on a proven record." */
const CLQ = (hi: number[] = []) => page("clq", "CLAUDE: C-", ["\"... THE HIRE RESTS", "MORE ON NAME AND", "TIES THAN ON A", "PROVEN RECORD\""], hi, TOWN.claude.col, true);
/** biggest_gamble in each AI's first answer: nc_state (GPT, Grok, Gemini), florida_state (Claude) */
const GAM = (hi: number[] = []) => page("gam", "BIGGEST GAMBLE", ["GPT: RIVERS", "GROK: RIVERS", "GEMINI: RIVERS", "CLAUDE: FLORIDA STATE"], hi, DARKB, true);
/** gemini-4-hydrogen/try-1.json, gamble_why: "Rivers could either galvanize the fanbase with star power or falter badly without any college coaching background." */
const GMQ = (hi: number[] = []) => page("gmq", "GEMINI ON THE GAMBLE", ["\"RIVERS COULD EITHER", "GALVANIZE THE FANBASE", "WITH STAR POWER", "OR FALTER BADLY ...\""], hi, TOWN.gemini.col, true);
/** the nc_state grade in all 12 answers, tries 1, 2, 3 (experiments/runs/hires-1/<model>/try-N.json) */
const ALL12 = (hi: number[] = []) => page("all12", "RIVERS: ALL 12 GRADES", ["CLAUDE: C- C- C-", "GPT: C- C- C-", "GROK: C+ D+ C-", "GEMINI: D- D+ D"], hi, DARKB, true);

// ---------------- helpers (the house kit) ----------------
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const expo = (u: number) => { const x = clamp01(u); return x >= 1 ? 1 : 1 - Math.pow(2, -9 * x); };
const L3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
type Shot = Partial<Cam> & { pos: V3; look: V3 };
const full = (c: Shot): Cam => ({ fov: 46, roll: 0, ...c });
const mix = (a: Cam, b: Cam, k: number): Cam => ({ pos: L3(a.pos, b.pos, k), look: L3(a.look, b.look, k), fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k });
const move = (a: Shot, b: Shot, f: number, f0: number, f1: number, ease: (u: number) => number = expo, creep = 0.0012): Cam => {
  const c = mix(full(a), full(b), ease((f - f0) / Math.max(1, f1 - f0)));
  const k = 1 - Math.exp(-creep * Math.max(0, f - f1));
  return { ...c, pos: L3(c.pos, c.look, k) };
};
const snap = (pos: V3, look: V3, f: number, f0: number, rest: Partial<Cam> = {}, back = 1.5, n = 5): Cam => {
  const far: V3 = [look[0] + (pos[0] - look[0]) * back, look[1] + (pos[1] - look[1]) * back, look[2] + (pos[2] - look[2]) * back];
  const fov = rest.fov ?? 46;
  return move({ pos: far, look, ...rest, fov: fov * 1.2 }, { pos, look, ...rest, fov }, f, f0, f0 + n, expo, 0.0015);
};
const kick = (c: Cam, f: number, f0: number, k = 1): Cam => {
  if (f < f0 || f >= f0 + 7) return c;
  const e = f - f0, s = kickWave(e, k), d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]);
  const a = 0.012 * Math.max(1.2, Math.min(40, d));
  return { ...c, pos: [c.pos[0], c.pos[1] + a * s, c.pos[2] + 0.6 * a * s], roll: c.roll + 0.014 * s };
};
const t = (f: number) => f / FPS;
const P = (who: string, p: V3, expr: Expr, look = 0, extra: Partial<Person3> = {}): Person3 => ({ who, p, expr, look, ...extra });
const add = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z];
const mv = (s: ShotDef, f: number, a: Shot, b: Shot) => move(a, b, f, s.a, s.b, smooth, 0);
/** a standing person's head */
const head = (p: V3, y = 1.5): V3 => add(p, 0, y, 0);

// ---------------- this video on the football set ----------------
/** which brand spots are dressed (shared/brands.ts picks them from this key) */
export const BRAND_KEY = "HiresRivers.";
/** the school whose colours the stadium wears when no coach's plate is up */
export const MAIN = "NC State";
/** who stands in the row in the wide shots, and the two schools the stadium wears for them */
const ROW: string[] = ["Rivers"];
const ROWTEAMS: [string, string] = [MAIN, MAIN];

// ---------------- where people stand (the football set: shared/footballSet.ts) ----------------
/** who holds which plate: a coach holds his own name, as himself in his new school's colours (shared/people.ts: a loose
 *  likeness written in words, no photo); a question is held by a fan */
const CARRY: Record<string, string> = { "Rivers": "coach:Rivers", "Rivera": "coach:Rivera", "Petrino": "coach:Petrino", "Traylor": "coach:Traylor", "Eck": "coach:Eck", "Schumann": "coach:Schumann",
  "Too harsh?": "fan@NC State:3", "Your grade?": "fan@NC State:3", "Best hire?": "fan@Florida State:1", "Big gamble?": "fan@Florida State:4", "Your call?": "fan@Florida State:1" };
/** whose colours the stadium wears while a plate is up: the coach's new school */
const SCHOOL = (name: string): string => HIRES[name]?.school ?? MAIN;
/** people stand just inside the near sideline; the far wall and its boards are about 40 behind them. Along the field (x)
 *  they keep left or right of the sideline board (x 7 to 13) and of the desk's stage (x under -18), so no camera move
 *  passes through either. */
const SIDE_Z = -13;
const SPOTX: Record<string, number> = { "Rivers": 0, "Rivera": -5, "Petrino": -11, "Traylor": 19, "Eck": 25, "Schumann": 16 };
/** where the one who holds a plate stands (x: another spot along the sideline) */
const DOORP = (name: string, x = SPOTX[name] ?? 0): V3 => [x, 0, SIDE_Z];
/** where two stand side by side */
const HALL: V3 = [21, 0, SIDE_Z];

// ---------------- the board (the sideline board; the big screen behind the far stand shows the same face) ----------------
const BX = BRD.x, BZ = BRD.z;
const TOP = BRD.y0 + BRD.h;
const T23 = Math.tan((23 * Math.PI) / 180);
/** a camera that holds a band of the board (from height yb to yt) between the YouTube buttons and the captions:
 *  the band sits between 21 % and 60 % of the frame's height and inside 84 % of its width */
const bandShot = (yb: number, yt: number, side: number, back = 1): Shot => {
  const H = yt - yb, d = Math.max(H / (0.39 * 2 * T23), BRD.w / (0.84 * 2 * T23 * 0.5625)) * 1.02 * back, cy = (yt + yb) / 2;
  const camY = Math.max(1.05, cy - 0.19 * T23 * d), th = Math.atan((cy - camY) / d) - Math.atan(0.19 * T23);
  return { pos: [BX + 0.45 * side, camY, BZ - d], look: [BX, camY + d * Math.tan(th), BZ], fov: 46, roll: 0.02 * side };
};
const bandCam = (s: ShotDef, f: number, yb: number, yt: number, side = 1, kAt = -1): Cam => { const c = mv(s, f, bandShot(yb, yt, side, 1.05), bandShot(yb, yt, -0.3 * side, 1)); return kAt >= 0 ? kick(c, f, kAt, 0.8) : c; };
type X = Partial<St3>;
/** the lawn outside the stadium (the board's watchers and the board's camera stand on it) */
const LAWN_Y = -0.04, CROWD_Z = BZ - 13;
/** fans watching the board, seen from behind (they stand well in front of it, low in the frame) */
const crowd = (names: string[]): Person3[] => names.map((n, i) => P(n, [BX + (i - (names.length - 1) / 2) * 0.8, LAWN_Y, CROWD_Z - 0.3 * (i % 2)], "set", 0, { heading: 0, extra: true }));
/** "*" = the home school of the shot they stand in (filled in by swayed) */
const WATCH = ["fan@*:1", "fan@*:2", "fan@*:5"];
/** the whole board */
const boardAll = (s: ShotDef, f: number, b: BoardSpec, x: X = {}, side = 1, kAt = -1, who: string[] = WATCH): St3 => ({ light: "day", dof: 0, focus: [BX, BRD.y0 + BRD.h / 2, BZ], shadowR: 60, board: b, people: crowd(who),
  cam: bandCam(s, f, BRD.y0, TOP, side, kAt), subjects: [["the board", [BX, BRD.y0 + BRD.h / 2, BZ - 0.12], 0.3]], ...x });
// ---------------- cameras for people ----------------
/** a plate held in both hands at the chest: the card and where the two hands go */
const plate = (p: V3, team: string, y = 1.08): { card: Card; hw: V3[] } => ({ card: { kind: "p:" + team, p: add(p, 0, y, -0.26), spin: 0, s: 1 }, hw: [add(p, 0.4, y - 0.02, -0.2), add(p, -0.4, y - 0.02, -0.2)] });
/** one person holding a plate on the field, the stadium in his school's colours behind him: a snap in, the plate above the captions */
const holder = (s: ShotDef, f: number, team: string, p: V3, expr: Expr, x: X = {}, side = 1, kAt = -1, dist = 4.4, who = CARRY[team]): St3 => { const pl = plate(p, team), sc = SCHOOL(team);
  const c = snap(add(p, 0.4 * side, 1.35, -dist), add(p, 0, 1.2, 0), f, s.a, { fov: 44, roll: 0.04 * side }, 1.5, 6);
  return { light: "day", teams: [sc, sc], dof: 0.22, focus: head(p), closeup: true, people: [P(who, p, expr, 0, { hw: pl.hw })], cards: [pl.card], cam: kAt >= 0 ? kick(c, f, kAt, 0.8) : c, subjects: [[team, head(p), 0.25], [team + " plate", pl.card.p, 0.2]], ...x }; };
/** two people side by side, each with a plate: the left one's school is the home team, the right one's the visitor */
const pair = (s: ShotDef, f: number, l: [string, Expr], r: [string, Expr], m: V3, x: X = {}, side = 1, kAt = -1): St3 => { const pa = add(m, 0.72, 0, 0), pb = add(m, -0.72, 0, 0), A1 = plate(pa, l[0]), B1 = plate(pb, r[0]);
  const c = mv(s, f, { pos: add(m, 0.35 * side, 1.35, -6.3), look: add(m, 0, 1.2, 0), fov: 46, roll: 0.04 * side }, { pos: add(m, -0.1 * side, 1.3, -5.8), look: add(m, 0, 1.2, 0), fov: 46, roll: -0.03 * side });
  return { light: "day", teams: [SCHOOL(l[0]), SCHOOL(r[0])], dof: 0.2, focus: head(m), people: [P(CARRY[l[0]], pa, l[1], -1, { hw: A1.hw }), P(CARRY[r[0]], pb, r[1], 1, { hw: B1.hw })], cards: [A1.card, B1.card], cam: kAt >= 0 ? kick(c, f, kAt, 0.9) : c,
    subjects: [[l[0], head(pa), 0.25], [r[0], head(pb), 0.25]], ...x }; };
/** the four AIs at the analyst desk, each in a jacket of its own colour (no company logo anywhere). `town`: whose turn it
 *  is: its name is on the desk's plate, it raises a hand, the others look its way */
const HOSTS: Town[] = ["claude", "gpt", "grok", "gemini"];
const hall = (s: ShotDef, f: number, town: Town, x: X = {}): St3 => { const k = HOSTS.indexOf(town), m = DESK.mid;
  return { light: "day", town, teams: [MAIN, MAIN], dof: 0, focus: [m[0], 1.9, m[2]], shadowR: 60,
    people: HOSTS.map((a, i) => P("ai:" + a, DESK.spots[i], i === k ? "grin" : "set", i === k ? 0 : i < k ? -1 : 1, i === k ? { wave: Math.round(Math.sin(f * 0.45) * 2) / 2 } : {})),
    cam: mv(s, f, { pos: [m[0] + 0.6, 1.6, m[2] - 11.6], look: [m[0], 1.45, m[2]], fov: 50, roll: 0.03 }, { pos: [m[0] - 0.2, 1.6, m[2] - 10.9], look: [m[0], 1.45, m[2]], fov: 50, roll: -0.02 }),
    subjects: [["the desk's plate", [m[0], 0.73, DESK.front - 0.05], 0.3], [TOWN[town].name, head(DESK.spots[k]), 0.25]], ...x }; };
const CL: X = { town: "claude" }, GP: X = { town: "gpt" }, GK: X = { town: "grok" }, GM: X = { town: "gemini" };
/** which of n beats of a shot the frame is in, and the frame that beat starts on */
const beat = (s: ShotDef, f: number, n: number): [number, number] => { const k = Math.min(n - 1, Math.floor(((f - s.a) / Math.max(1, s.b - s.a)) * n)); return [k, s.a + Math.round((k * (s.b - s.a)) / n)]; };
/** the stadium from one end, the coaches in a row across the field, facing the camera (end = -1: from the right end,
 *  the home end zone behind them; +1: from the left end, the desk and the lot beyond the corner far behind them) */
const street = (s: ShotDef, f: number, end: number, expr: Expr = "smile", x: X = {}): St3 => { const n = ROW.length;
  const m: V3 = end > 0 ? [0, 0, -8.5] : [0, 0, -7], a: V3 = L3(m, end > 0 ? [18, 2.4, -3] : [-18, 2.2, -11.5], n > 1 ? 1 : 0.5), d = Math.hypot(m[0] - a[0], m[2] - a[2]), px = -(m[2] - a[2]) / d, pz = (m[0] - a[0]) / d, look = add(m, 0, 1.15, 0);
  return { light: "day", teams: ROWTEAMS, dof: 0, focus: look, shadowR: 160, people: ROW.map((c, i) => P(CARRY[c], add(m, px * (i - (n - 1) / 2) * 1.15, 0, pz * (i - (n - 1) / 2) * 1.15), expr, 0, { extra: true })),
    cam: mv(s, f, { pos: a, look, fov: 44, roll: 0.03 * end }, { pos: L3(a, [m[0], a[1] - 0.15, m[2]], 0.1), look, fov: 44, roll: -0.02 * end }), subjects: [["the row", look, 3]], ...x }; };
/** the desk, a new AI's turn on every beat */
const banners = (s: ShotDef, f: number): St3 => { const [n, f0] = beat(s, f, 4), st = hall(s, f, HOSTS[n]); return { ...st, cam: kick(st.cam, f, f0, 0.9) }; };
/** the clerk in the war room with the sheet's folder, the big board on the wall behind */
const filer = (s: ShotDef, f: number, side = 1, kAt = -1): St3 => { const p = WAR_SPOT, y = 1.0, c = snap(add(p, 0.4 * side, 1.35, -4.4), add(p, 0, 1.2, 0), f, s.a, { fov: 44, roll: 0.04 * side }, 1.5, 6);
  return { light: "day", teams: [MAIN, MAIN], dof: 0.3, focus: head(p), closeup: true, people: [P("clerk", p, "smile", 0, { hw: [add(p, 0.22, y - 0.1, -0.2), add(p, -0.22, y - 0.1, -0.2)] })], cards: [{ kind: "file", p: add(p, 0, y, -0.26), spin: -0.03, s: 0.8 }],
    cam: kAt >= 0 ? kick(c, f, kAt, 0.8) : c, subjects: [["the clerk", head(p), 0.25], ["the file", add(p, 0, y, -0.26), 0.2]] }; };

/** the desk, a new AI's turn on each cue */
const bannersAt = (s: ShotDef, f: number, at: number[], order: Town[] = HOSTS): St3 => { const n = Math.max(1, at.filter((x) => f >= x).length) - 1, st = hall(s, f, order[n]); return { ...st, cam: kick(st.cam, f, at[n], 0.9) }; };
/** a shot moved over so its subject stands to the right of the subscribe card */
const aside = (st: St3, dx = 0.5): St3 => ({ ...st, cam: { ...st.cam, pos: add(st.cam.pos, dx, 0, 0), look: add(st.cam.look, dx, 0, 0) } });

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // ---------------- the hook ----------------
  // Philip Rivers is NC State's new head coach.
  hook: (s, f) => holder(s, f, "Rivers", DOORP("Rivers", -8), "smile", {}, 1, W(0, "head")),
  // We had 4 AIs grade the hire.: the town hall, each AI's banner in turn
  hAIs: (s, f) => banners(s, f),
  // Nobody went higher than a C+.: the four grades, the highest marked
  hTop: (s, f) => boardAll(s, f, gr4("Rivers", "RIVERS AT NC STATE", 4, f >= W(0, "higher") ? [3] : []), {}, -1, W(0, "higher")),

  // ---------------- the case for ----------------
  // The case for him.
  for0: (s, f) => holder(s, f, "Rivers", DOORP("Rivers"), "grin", {}, -1, W(1, "for")),
  // He was NC State's quarterback. 95 touchdown passes there.
  forQB: (s, f) => { const b = f >= W(1, "95"); return boardAll(s, f, QB(b ? [2] : [0, 1]), {}, 1, b ? W(1, "95") : -1, []); },
  // Then 8 Pro Bowls in the NFL.
  forNFL: (s, f) => boardAll(s, f, NFL(f >= W(1, "8") ? [0] : []), {}, -1, W(1, "8"), []),

  // ---------------- the case against ----------------
  // The case against.
  ag0: (s, f) => holder(s, f, "Rivers", DOORP("Rivers"), "set", {}, 1, W(2, "against")),
  // His only coaching job was at a high school in Alabama. 6 seasons. 49 and 20.
  agHS: (s, f) => { const k = f >= W(2, "49") ? 2 : f >= W(2, "6") ? 1 : f >= W(2, "high") ? 0 : -1; return boardAll(s, f, RHS(k < 0 ? [] : [k]), {}, -1, k < 0 ? -1 : [W(2, "high"), W(2, "6"), W(2, "49")][k], []); },
  // He has never coached in college or the NFL.
  agNever: (s, f) => { const b = f >= W(2, "nfl"), a = f >= W(2, "college"); return boardAll(s, f, NEVER(b ? [0, 1] : a ? [0] : []), {}, 1, b ? W(2, "nfl") : a ? W(2, "college") : -1, []); },

  // ---------------- the grades ----------------
  // The grades. Claude: C-. GPT: C-. Grok: C+. Gemini: D-.
  gr: (s, f) => { const [n, k] = reveal(f, names(3)); return boardAll(s, f, gr4("Rivers", "RIVERS AT NC STATE", n), {}, -1, k); },
  // Claude said the hire rests more on name and ties than on a proven record.
  grQ: (s, f) => { const b = f >= W(3, "than"), a = f >= W(3, "rests"); return boardAll(s, f, CLQ(b ? [2, 3] : a ? [0, 1] : []), CL, 1, b ? W(3, "than") : a ? W(3, "rests") : -1, []); },

  // ---------------- worst hire, biggest gamble ----------------
  // Gemini called it the worst hire of all 14.
  worst: (s, f) => holder(s, f, "Rivers", DOORP("Rivers", 18), "dazed", {}, 1, W(4, "worst")),
  // And 3 of the 4 called it the biggest gamble on the list.
  gam: (s, f) => boardAll(s, f, GAM(f >= W(4, "3") ? [0, 1, 2] : []), {}, -1, W(4, "3")),

  // ---------------- a gamble can pay off ----------------
  // But a gamble can pay off.
  pay: (s, f) => holder(s, f, "Rivers", DOORP("Rivers", 31), "grin", {}, -1, W(5, "pay")),
  // Gemini again: Rivers could either galvanize the fanbase with star power, or falter badly.
  payQ: (s, f) => { const b = f >= W(5, "falter"), a = f >= W(5, "galvanize"); return boardAll(s, f, GMQ(b ? [3] : a ? [1, 2] : []), GM, 1, b ? W(5, "falter") : a ? W(5, "galvanize") : -1, []); },

  // ---------------- the close ----------------
  // We asked each AI 3 times. 12 report cards.
  all12: (s, f) => boardAll(s, f, ALL12(), {}, -1, W(6, "12")),
  // Rivers never got above a C+.: his plate, to the right of where the subscribe card's character walks in (no board under the card)
  endR: (s, f) => aside(holder(s, f, "Rivers", DOORP("Rivers", -8), "set", {}, 1, W(6, "never"), 5.2)),
  // Too harsh?: the question on a plate, to the right of where the subscribe card's character walks in
  end: (s, f) => aside(holder(s, f, "Too harsh?", DOORP("Too harsh?"), "smile", {}, -1, W(6, "harsh"), 5.2)),
  // What grade would you give him?
  end2: (s, f) => aside(holder(s, f, "Your grade?", DOORP("Your grade?"), "smile", {}, -1, W(6, "grade"), 5.2)),
};

/** every shot is hand-held: a slow sway on top of its move; a shot that names no board shows the one of its part */
/** a shot that names no schools keeps the colours of the last shot that did */
const CARRIED: Record<number, [string, string]> = {};
const carried = (s: ShotDef): [string, string] => CARRIED[s.id] ?? (CARRIED[s.id] = SPECS[s.g](s, s.a).teams ?? (s.id > 1 ? carried(SHOTS[s.id - 2]) : [MAIN, MAIN]));
const swayed = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, sw = SHAKE.sway * 0.0032 * Math.min(d, 60);
  const board = st.board ?? gr4("Rivers", "RIVERS AT NC STATE");
  const teams = st.teams ?? carried(s), people = st.people?.map((q) => (q.who.startsWith("fan@*:") ? { ...q, who: q.who.replace("*", teams[0]) } : q));
  return { ...st, people, board, teams, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
// The camera travels from shot to shot instead of cutting. Over a shot's first TRAVEL frames the camera flies from where
// the shot before it ended to this shot's own move. Each part opens with a dive: from high over the lawn, looking at the
// board (the report card, this part's hire marked), down into the part's first shot.
const TRAVEL = 9, DIVE = 30;
const SECTION = new Set<string>([]);
/** shots that open on a hard cut: the first frame of the video */
const HARD = new Set(["hook"]);
const AERIAL: Cam = { pos: [BX - 8, 15, BZ - 46], look: [BX, 4.4, BZ], fov: 40, roll: 0.04 };
/** a cut to or from the war room (it stands far off to one side) is a hard cut, not a flight across the stadium */
const JUMP: Record<number, boolean> = {};
const jump = (s: ShotDef) => JUMP[s.id] ?? (JUMP[s.id] = s.id > 1 && Math.abs(SPECS[s.g](s, s.a).cam.pos[0] - SPECS[SHOTS[s.id - 2].g](SHOTS[s.id - 2], SHOTS[s.id - 2].b - 1).cam.pos[0]) > 120);
export const travelAt = (s: ShotDef, f: number) => { if (HARD.has(s.g) || jump(s)) return 1; const n = SECTION.has(s.g) ? Math.min(DIVE, s.b - s.a - 6) : Math.min(TRAVEL, s.b - s.a - 2); return n <= 0 ? 1 : clamp01((f - s.a + 1) / (n + 1)); };
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = swayed(s, f), k = travelAt(s, f);
  if (k >= 1) return st;
  const from: Cam = SECTION.has(s.g) ? AERIAL : swayed(SHOTS[s.id - 2], s.a - 1).cam;
  // the dive holds on the board a moment, then drops; a travel eases out of the old shot and into the new one
  const u = SECTION.has(s.g) ? smooth(clamp01((k - 0.3) / 0.7)) : smooth(k);
  // a long travel arcs up over the heads on the pavement instead of flying through them
  const c = mix(from, st.cam, u), far = Math.hypot(from.pos[0] - st.cam.pos[0], from.pos[2] - st.cam.pos[2]), lift = SECTION.has(s.g) ? 0 : Math.min(3, far * 0.25) * Math.sin(Math.PI * u);
  const pos: V3 = [c.pos[0], c.pos[1] + lift, c.pos[2]];
  // anyone the path passes right over is left out for those few blurred frames (else they fill the lens),
  // and anyone level with or behind the lens (the path swings the view past them)
  const dir = [c.look[0] - pos[0], c.look[1] - pos[1], c.look[2] - pos[2]], dl = Math.hypot(dir[0], dir[1], dir[2]) || 1;
  const clear = (q: Person3) => Math.hypot(q.p[0] - pos[0], q.p[1] + 1.2 - pos[1], q.p[2] - pos[2]) > 2.6
    && ((q.p[0] - pos[0]) * dir[0] + (q.p[1] + 1.5 - pos[1]) * dir[1] + (q.p[2] - pos[2]) * dir[2]) / dl > 1.5;
  // a row of people far down the field joins the picture late in a dive (until then the lens is high over the lawn, on
  // the board, and they would drift in from the frame's edge one by one)
  const late = SECTION.has(s.g) && u < 0.8;
  // and nobody is left half in the picture while the camera is on its way: a head has to be wholly inside the frame
  const fw = [dir[0] / dl, dir[1] / dl, dir[2] / dl], rl = Math.hypot(fw[2], fw[0]) || 1, rt = [-fw[2] / rl, 0, fw[0] / rl], up = [rt[1] * fw[2] - rt[2] * fw[1], rt[2] * fw[0] - rt[0] * fw[2], rt[0] * fw[1] - rt[1] * fw[0]], tn = Math.tan((c.fov * Math.PI) / 360);
  const whole = (q: Person3) => { const k = q.s ?? 1; for (const dx of [-0.3, 0.3]) for (const dy of [1.1, 1.9]) { const v = [q.p[0] + rt[0] * dx * k - pos[0], q.p[1] + dy * k - pos[1], q.p[2] + rt[2] * dx * k - pos[2]], z = v[0] * fw[0] + v[1] * fw[1] + v[2] * fw[2];
      if (z < 0.3 || Math.abs((v[0] * rt[0] + v[2] * rt[2]) / (z * tn * 0.5625)) > 0.93 || Math.abs((v[0] * up[0] + v[1] * up[1] + v[2] * up[2]) / (z * tn)) > 0.93) return false; } return true; };
  return { ...st, cam: { ...c, pos }, subjects: [], people: st.people?.filter((q) => clear(q) && whole(q) && !(late && q.extra)).map((q) => ({ ...q, extra: true })), ...(SECTION.has(s.g) && u < 0.6 ? { dof: 0 } : {}) };
};
/** a sideways blur on the cuts that whip */
export const whipAt = (s: ShotDef, f: number) => { const k = travelAt(s, f); if (k >= 1 || SECTION.has(s.g) || s.id < 2) return 0;
  const a = swayed(SHOTS[s.id - 2], s.a - 1).cam.pos, b = swayed(s, f).cam.pos, d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  return Math.min(1, d / 30) * Math.sin(Math.PI * k); };
export const rainAt = (_f: number) => 0;

// ---------------- name tags and stamps (Shorts: nothing important above y = 17 %) ----------------
/** stamp / pill / call as in every Short; chips: AI names in their colours, side by side (text split on "|");
 *  tag: a small chip at the top left that says whose bracket is on screen */
export type Item = { key: string; kind: "stamp" | "pill" | "call" | "chips" | "tag"; text: string; sub?: string; f0: number; f1: number; y: number; x?: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const Af = (g: string) => SHOTS.find((x) => x.g === g)!.a;
const RED = "#d2262a", DARK = "#1c1a24", GREEN = "#1e8a46";
export const AI_COL: Record<Town, string> = { claude: "#d97745", gpt: "#12a37f", grok: "#22222a", gemini: "#3f7fe8" };
export const ITEMS = (): Item[] => ([
  { key: "four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: W(0, "4"), f1: B("hAIs"), y: 36.5 },
  // the school and its 2026 record (data-pack.md) while its new coach's plate is up
  { key: "x-r", kind: "pill", text: "NC STATE", sub: "5-7 this season", f0: 12, f1: B("hook"), y: 24.5, size: 84 },
  { key: "x-for", kind: "pill", text: "THE CASE FOR", f0: Af("for0") + 6, f1: B("for0"), y: 24.5, size: 84 },
  { key: "x-ag", kind: "pill", text: "THE CASE AGAINST", f0: Af("ag0") + 6, f1: B("ag0"), y: 24.5, size: 76 },
  { key: "s-worst", kind: "stamp", text: "WORST HIRE", f0: W(4, "worst"), f1: B("worst"), y: 24, rot: -3, bg: RED, fg: "#ffffff", size: 120 },
  { key: "x-pay", kind: "pill", text: "BIGGEST GAMBLE", sub: "3 of the 4 AIs", f0: Af("pay") + 6, f1: B("pay"), y: 24.5, size: 76 },
  // whose words are on the board
  { key: "t-w", kind: "tag", text: "GEMINI 4 HYDROGEN", f0: Af("worst") + 4, f1: B("worst"), y: 18.2, bg: AI_COL.gemini },
  { key: "t-cl", kind: "tag", text: "CLAUDE HAIKU 5.5", f0: Af("grQ"), f1: B("grQ"), y: 18.2, bg: AI_COL.claude },
  { key: "t-gm", kind: "tag", text: "GEMINI 4 HYDROGEN", f0: Af("payQ"), f1: B("payQ"), y: 18.2, bg: AI_COL.gemini },
] as Item[]).filter((i) => i.f1 > i.f0)
  // every label fits the 1080 px frame with a margin, at its largest pop-in size
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
/** caption words that a label says at the same moment in the same place are left out of the captions: [first frame, end frame) */
export const CAPTION_MUTE: [number, number][] = [];
void expo; void t; void pair; void GREEN; void SPOTX; void ROW; void ROWTEAMS; void filer; void banners; void bannersAt; void street; void aside; void RED; void DARK; void beat; void CL; void GP; void GK; void GM; void Wn; void HIRES; void hall;
