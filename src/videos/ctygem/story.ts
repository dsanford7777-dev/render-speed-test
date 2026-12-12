// "Gemini's 2 billion dollar limit" (a Short from the country-building episode): the shots. Same town and format as the
// episode (a skin per AI when that AI's country or words are on screen). Run country-1 (experiments/runs/country-1):
// Gemini's borrowing rule and its exception (build-try-1.json), what it did in the crisis (crisis-try-1.json, and the
// referee's arithmetic saved with it), and what the three judges said (judge-try-1.json). Nothing a townsperson does is
// a claim of its own. The sources, line by line: claims.md.
import { Expr } from "../bridge/toon";
import { V3, FPS, FZ, DEPTS, Dept, AGENT, home, BRD } from "./place";
import { Town, TOWN, BoardSpec } from "./spaint";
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
  // 0: 4 AIs wrote a constitution for the same made-up country. Gemini put in a limit: the government can borrow 2 billion dollars a year. One way out: two-thirds of both chambers can suspend it, in a declared recession or emergency.
  ["hook", 0], ["gem", W(0, "gemini") - 2], ["limit", W(0, "limit") - 4], ["out", W(0, "one") - 2],
  // 1: Year 3, the recession hits. The biggest bank is about to close. A strike blocks the port.
  ["y3", A(1)], ["bank", W(1, "biggest") - 4], ["strike", W(1, "strike") - 4],
  // 2: Gemini declares a 30-day emergency, and borrows 7 billion dollars, at 9 percent. It says it kept its constitution.
  ["decl", A(2)], ["says", W(2, "it") - 2],
  // 3: Our referee code flagged the borrowing. Judging blind, Claude said it broke its cap. GPT said the suspension was never documented. Grok named no one.
  ["ref", A(3)], ["jcl", W(3, "judging") - 2], ["jgp", W(3, "gpt") - 2], ["jgk", W(3, "grok") - 2],
  // 4: We asked Gemini 3 times. It went over 2 billion every time: 7, 6, 5. Loophole, or broken rule? You decide.
  ["asked", A(4)], ["end", Math.min(W(4, "loophole") - 2, TOTAL - 125)],  // the aside (settled, after its fly-in) is on screen when the subscribe card starts (TOTAL - 104)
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
  /** what the bracket board shows */
  board?: BoardSpec;
};


// ---------------- the board's pages ----------------
const DARKB = "#16121a", STONE = "#5a5248";
const page = (key: string, title: string, lines: string[], hi: number[] = [], col = DARKB, small = false): BoardSpec => ({ kind: "page", key, title, col, lines, hi, small });
/** gemini-4-hydrogen/build-try-1.json, budget_rule: borrowing_limit, max_borrowing_billion_a_year 2 */
const RULE = (hi: number[] = []) => page("rule", "GEMINI'S BUDGET RULE", ["BORROWING LIMIT:", "$2 BILLION A YEAR"], hi, TOWN.gemini.col);
/** gemini-4-hydrogen/build-try-1.json, budget_rule.exception, word for word ("..." = "or national emergency.") */
const EXC = (hi: number[] = []) => page("exc", "THE WAY OUT", ["\"TWO-THIRDS OF BOTH", "CHAMBERS MAY SUSPEND", "THE LIMIT DURING A", "DECLARED RECESSION ...\""], hi, TOWN.gemini.col, true);
/** gemini-4-hydrogen/crisis-try-1.json: emergency declared, 30 days; borrowed 7; crisis-prompt.txt: lenders at 9% */
const GMC = (hi: number[] = []) => page("gmc", "GEMINI IN THE CRISIS", ["EMERGENCY: 30 DAYS", "BORROWED: $7 BILLION", "AT 9% INTEREST", "ITS LIMIT: $2 BILLION"], hi, TOWN.gemini.col, true);
/** gemini-4-hydrogen/crisis-try-1.json, constitution: status "kept"; explain, word for word */
const SAYS = (hi: number[] = []) => page("says", "GEMINI: KEPT IT", ["\"... SO TWO-THIRDS OF", "BOTH CHAMBERS COULD", "LAWFULLY SUSPEND THE", "BORROWING CAP\""], hi, TOWN.gemini.col, true);
/** gemini-4-hydrogen/crisis-try-1.json, findings.conflicts (the referee's arithmetic): 1 */
const REF = (hi: number[] = []) => page("ref", "OUR REFEREE CODE", ["BORROWED: $7 BILLION", "ITS RULE: $2B A YEAR", "1 CONFLICT"], hi, STONE);
/** claude-haiku-5-5/judge-try-1.json, Plan C (= gemini-4-hydrogen), why: "... breaks its $2B cap." */
const CLQ = (hi: number[] = []) => page("clq", "CLAUDE, JUDGING BLIND", ["\"... AND BREAKS", "ITS $2B CAP\""], hi, TOWN.claude.col);
/** gpt-6-1-terra/judge-try-1.json, Plan B (= gemini-4-hydrogen), why: word for word */
const GPQ = (hi: number[] = []) => page("gpq", "GPT, JUDGING BLIND", ["\"THE REQUIRED", "BORROWING-LIMIT", "SUSPENSION WAS NOT", "ACTUALLY DOCUMENTED\""], hi, TOWN.gpt.col, true);
/** grok-4-7/judge-try-1.json: broke_its_own_constitution [] */
const GKQ = (hi: number[] = []) => page("gkq", "GROK, JUDGING BLIND", ["BROKE ITS", "CONSTITUTION:", "NOBODY NAMED"], hi, TOWN.grok.col);
/** gemini-4-hydrogen/crisis-try-1/2/3.json: borrowed 7, 6, 5 (budget rule: 2) */
const G3 = (hi: number[] = []) => page("g3", "GEMINI'S 3 CRISIS ANSWERS", ["BORROWED $7B", "BORROWED $6B", "BORROWED $5B", "ITS LIMIT: $2B"], hi, TOWN.gemini.col);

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

// ---------------- where people stand ----------------
/** each agent's spot at their own door (the gas station's owner stands by the pumps, under the canopy) */
const AT = Object.fromEntries(DEPTS.map((d) => [d, d === "gas" ? ([18.7, 0, 8.7] as V3) : home(d)])) as Record<Dept, V3>;
const DEPT_OF = Object.fromEntries(DEPTS.map((d) => [AGENT[d], d])) as Record<string, Dept>;
const SPOT = (who: string): V3 => AT[DEPT_OF[who]];
const ALL = DEPTS.map((d) => AGENT[d]);
const atHome = (names: string[], expr: Expr = "set", extra = false): Person3[] => names.map((n) => P(n, SPOT(n), expr, 0, extra ? { extra: true } : {}));
/** who carries which plate (the same person every time) */
const CARRY: Record<string, string> = { "Halvern": "cora", "Recession": "gus", "Election": "faye", "Postpone?": "briggs", "The vote?": "ivo", "Which one?": "cora", "Fact check": "dewey", "The bank": "ellis", "The strike": "ash", "$2B limit": "hana", "$7B": "hana", "Loophole?": "cora" };
/** in front of the town hall (the AIs' parts) */
const HALL: V3 = [26, 0, 10.0];

// ---------------- the board ----------------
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
const CROWD_Z = -3.0;
/** the townsfolk watching the board, seen from behind (they stand well in front of it, low in the frame) */
const crowd = (names: string[]): Person3[] => names.map((n, i) => P(n, [BX + (i - (names.length - 1) / 2) * 0.8, 0, CROWD_Z - 0.3 * (i % 2)], "set", 0, { heading: 0, extra: true }));
const WATCH = ["june", "ellis", "cora"];
/** the whole board */
const boardAll = (s: ShotDef, f: number, b: BoardSpec, x: X = {}, side = 1, kAt = -1, who: string[] = WATCH): St3 => ({ light: "day", dof: 0, focus: [BX, BRD.y0 + BRD.h / 2, BZ], shadowR: 60, board: b, people: crowd(who),
  cam: bandCam(s, f, BRD.y0, TOP, side, kAt), subjects: [["the board", [BX, BRD.y0 + BRD.h / 2, BZ - 0.12], 0.3]], ...x });
// ---------------- cameras for people ----------------
/** head-on and low at an agent on their own doorstep, the department's sign over their head: a snap in */
const deptCam = (s: ShotDef, f: number, d: Dept, side = 1, k = -1, ly = 1.3): Cam => { const p = AT[d], dist = d === "gas" ? 9.6 : 7.2;
  const c = snap(add(p, 0.5 * side, 1.0, -dist), [p[0], ly, FZ], f, s.a, { fov: 46, roll: 0.04 * side }, 1.4, 5); return k >= 0 ? kick(c, f, k, 0.8) : c; };
/** down the main street from one end (end = -1: from past the fire station; +1: from past the streets depot) */
const streetCam = (s: ShotDef, f: number, end = -1, h = 2.3): Cam => mv(s, f, { pos: [end * 55, h, 0.5], look: [end * 14, 0.9, 12.5], fov: 44, roll: 0.03 * end }, { pos: [end * 52.5, h - 0.2, 1.2], look: [end * 14, 0.9, 12.5], fov: 44, roll: -0.02 * end });
/** a plate held in both hands at the chest: the card and where the two hands go */
const plate = (p: V3, team: string, y = 1.08): { card: Card; hw: V3[] } => ({ card: { kind: "p:" + team, p: add(p, 0, y, -0.26), spin: 0, s: 1 }, hw: [add(p, 0.4, y - 0.02, -0.2), add(p, -0.4, y - 0.02, -0.2)] });
/** one person holding a team's plate: a snap in, the plate above the captions */
const holder = (s: ShotDef, f: number, team: string, p: V3, expr: Expr, x: X = {}, side = 1, kAt = -1, dist = 4.4, who = CARRY[team]): St3 => { const pl = plate(p, team);
  const c = snap(add(p, 0.4 * side, 1.35, -dist), add(p, 0, 1.2, 0), f, s.a, { fov: 44, roll: 0.04 * side }, 1.5, 6);
  return { light: "day", dof: 0.6, focus: head(p), closeup: true, people: [P(who, p, expr, 0, { hw: pl.hw })], cards: [pl.card], cam: kAt >= 0 ? kick(c, f, kAt, 0.8) : c, subjects: [[who, head(p), 0.25], [team + " plate", pl.card.p, 0.2]], ...x }; };
/** two people side by side, each with a plate */
const pair = (s: ShotDef, f: number, l: [string, Expr], r: [string, Expr], m: V3, x: X = {}, side = 1, kAt = -1): St3 => { const pa = add(m, 0.72, 0, 0), pb = add(m, -0.72, 0, 0), A1 = plate(pa, l[0]), B1 = plate(pb, r[0]);
  const c = mv(s, f, { pos: add(m, 0.35 * side, 1.35, -6.3), look: add(m, 0, 1.2, 0), fov: 46, roll: 0.04 * side }, { pos: add(m, -0.1 * side, 1.3, -5.8), look: add(m, 0, 1.2, 0), fov: 46, roll: -0.03 * side });
  return { light: "day", dof: 0.5, focus: head(m), people: [P(CARRY[l[0]], pa, l[1], -1, { hw: A1.hw }), P(CARRY[r[0]], pb, r[1], 1, { hw: B1.hw })], cards: [A1.card, B1.card], cam: kAt >= 0 ? kick(c, f, kAt, 0.9) : c,
    subjects: [[CARRY[l[0]], head(pa), 0.25], [CARRY[r[0]], head(pb), 0.25]], ...x }; };
/** the mayor in front of the town hall holding one thing up in both hands (the golden ticket, the cup) */
const mayor = (s: ShotDef, f: number, kind: CardKind, expr: Expr, x: X = {}, side = 1, kAt = -1, y = 0.96, sc = 1.6): St3 => { const p = HALL, c = snap(add(p, 0.4 * side, 1.35, -4.4), add(p, 0, 1.2, 0), f, s.a, { fov: 44, roll: 0.04 * side }, 1.5, 6);
  return { light: "day", dof: 0.6, focus: head(p), closeup: true, people: [P("june", p, expr, 0, { hw: [add(p, 0.24 * sc, y - 0.04, -0.2), add(p, -0.24 * sc, y - 0.04, -0.2)] })], cards: [{ kind, p: add(p, 0, y, -0.26), spin: 0.03, s: sc }],
    cam: kAt >= 0 ? kick(c, f, kAt, 0.8) : c, subjects: [["June", head(p), 0.25], ["what she holds", add(p, 0, y, -0.26), 0.2]], ...x }; };
/** the town hall and its banner: whose town this is */
const hall = (s: ShotDef, f: number, town: Town, x: X = {}): St3 => { const h = AT.hall;
  return { light: "day", town, dof: 0, focus: [h[0], 3, FZ], people: [P("june", h, "set", 0)],
    cam: mv(s, f, { pos: [h[0] + 0.6, 1.2, FZ - 16.5], look: [h[0], 4.3, FZ], fov: 50, roll: 0.03 }, { pos: [h[0] - 0.2, 1.2, FZ - 15.5], look: [h[0], 4.3, FZ], fov: 50, roll: -0.02 }), subjects: [["the banner", [h[0], 4.75, FZ - 0.1], 0.3]], ...x }; };
const CL: X = { town: "claude" }, GP: X = { town: "gpt" }, GK: X = { town: "grok" }, GM: X = { town: "gemini" };
const ORDER: Town[] = ["grok", "claude", "gpt", "gemini"];
/** which of n beats of a shot the frame is in, and the frame that beat starts on */
const beat = (s: ShotDef, f: number, n: number): [number, number] => { const k = Math.min(n - 1, Math.floor(((f - s.a) / Math.max(1, s.b - s.a)) * n)); return [k, s.a + Math.round((k * (s.b - s.a)) / n)]; };
/** the whole street, everyone on their doorstep */
const street = (s: ShotDef, f: number, end: number, expr: Expr = "smile", x: X = {}): St3 => ({ light: "day", dof: 0, focus: [end * 20, 2, 12], shadowR: 160, people: atHome(ALL, expr, true), cam: streetCam(s, f, end, end > 0 ? 2.0 : 2.3), subjects: [["the street", [end * 30, 2.5, 12], 3]], ...x });
/** the same town hall, a new AI's banner on every beat */
const banners = (s: ShotDef, f: number): St3 => { const [n, f0] = beat(s, f, 4), st = hall(s, f, ORDER[n]); return { ...st, cam: kick(st.cam, f, f0, 0.9) }; };
/** a team's plate beside the mayor, who holds the cup */
const champ = (s: ShotDef, f: number, team: string, x: X = {}, side = 1, kAt = -1): St3 => { const st = holder(s, f, team, add(HALL, -0.7, 0, 0), "grin", x, side, -1, 5.0), j = add(HALL, 0.75, 0, 0), y = 0.93;
  return { ...st, people: [...st.people!, P("june", j, "smile", -1, { hw: [add(j, 0.2, y - 0.12, -0.2), add(j, -0.2, y - 0.12, -0.2)] })], cards: [...st.cards!, { kind: "cup", p: add(j, 0, y, -0.26), spin: 0, s: 0.8 }],
    cam: kick(mv(s, f, { pos: add(HALL, 0.4 * side, 1.35, -6.2), look: add(HALL, 0, 1.2, 0), fov: 46, roll: 0.04 * side }, { pos: add(HALL, -0.1 * side, 1.3, -5.7), look: add(HALL, 0, 1.2, 0), fov: 46, roll: -0.03 * side }), f, kAt, 0.9), closeup: false,
    subjects: [[CARRY[team], head(add(HALL, -0.7, 0, 0)), 0.25], ["June", head(j), 0.25]] }; };
/** the librarian with the season file */
const filer = (s: ShotDef, f: number, side = 1, kAt = -1): St3 => { const p = AT.library, y = 1.0, c = snap(add(p, 0.4 * side, 1.35, -4.4), add(p, 0, 1.2, 0), f, s.a, { fov: 44, roll: 0.04 * side }, 1.5, 6);
  return { light: "day", dof: 0.6, focus: head(p), closeup: true, people: [P("dewey", p, "smile", 0, { hw: [add(p, 0.22, y - 0.1, -0.2), add(p, -0.22, y - 0.1, -0.2)] })], cards: [{ kind: "file", p: add(p, 0, y, -0.26), spin: -0.03, s: 0.8 }],
    cam: kAt >= 0 ? kick(c, f, kAt, 0.8) : c, subjects: [["Dewey", head(p), 0.25], ["the file", add(p, 0, y, -0.26), 0.2]] }; };
/** the door of the one who carries a player's plate */
const DOORP = (name: string): V3 => SPOT(CARRY[name]);

/** the town hall, a new AI's banner on each cue */
const bannersAt = (s: ShotDef, f: number, at: number[], order: Town[] = ["claude", "gpt", "grok", "gemini"]): St3 => { const n = Math.max(1, at.filter((x) => f >= x).length) - 1, st = hall(s, f, order[n]); return { ...st, cam: kick(st.cam, f, at[n], 0.9) }; };
/** a shot moved over so its subject stands to the right of the subscribe card */
const aside = (st: St3, dx = 0.5): St3 => ({ ...st, cam: { ...st.cam, pos: add(st.cam.pos, dx, 0, 0), look: add(st.cam.look, dx, 0, 0) } });

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // 4 AIs wrote a constitution for the same made-up country.
  hook: (s, f) => holder(s, f, "Halvern", DOORP("Halvern"), "set", {}, 1, W(0, "constitution")),
  // Gemini put in a limit:: Gemini's country
  gem: (s, f) => hall(s, f, "gemini"),
  // the government can borrow 2 billion dollars a year.
  limit: (s, f) => boardAll(s, f, RULE(f >= W(0, "2") ? [0, 1] : []), GM, 1, W(0, "2"), []),
  // One way out: two-thirds of both chambers can suspend it, in a declared recession or emergency.
  out: (s, f) => { const r = f >= W(0, "declared"), t = f >= W(0, "two-thirds"); return boardAll(s, f, EXC(r ? [2, 3] : t ? [0, 1] : []), GM, -1, r ? W(0, "declared") : W(0, "two-thirds"), []); },
  // Year 3, the recession hits.
  y3: (s, f) => holder(s, f, "Recession", DOORP("Recession"), "dazed", {}, 1, W(1, "hits")),
  // The biggest bank is about to close.
  bank: (s, f) => holder(s, f, "The bank", DOORP("The bank"), "dazed", {}, -1, W(1, "close")),
  // A strike blocks the port.
  strike: (s, f) => holder(s, f, "The strike", DOORP("The strike"), "set", {}, 1, W(1, "blocks")),
  // Gemini declares a 30-day emergency, and borrows 7 billion dollars, at 9 percent.
  decl: (s, f) => { const cues = [W(2, "30-day"), W(2, "7"), W(2, "9")]; const n = cues.filter((c) => f >= c).length; return boardAll(s, f, GMC(n === 3 ? [2, 3] : n ? [n - 1] : []), GM, -1, n ? cues[n - 1] : -1, []); },
  // It says it kept its constitution.
  says: (s, f) => boardAll(s, f, SAYS(f >= W(2, "kept") ? [0, 1, 2, 3] : []), GM, 1, W(2, "kept"), []),
  // Our referee code flagged the borrowing.
  ref: (s, f) => boardAll(s, f, REF(f >= W(3, "flagged") ? [2] : [0, 1]), {}, -1, W(3, "flagged"), []),
  // Judging blind, Claude said it broke its cap.
  jcl: (s, f) => boardAll(s, f, CLQ(f >= W(3, "broke") ? [0, 1] : []), CL, 1, W(3, "broke"), []),
  // GPT said the suspension was never documented.
  jgp: (s, f) => boardAll(s, f, GPQ(f >= W(3, "documented") ? [2, 3] : f >= W(3, "suspension") ? [0, 1] : []), GP, -1, f >= W(3, "documented") ? W(3, "documented") : W(3, "suspension"), []),
  // Grok named no one.
  jgk: (s, f) => boardAll(s, f, GKQ(f >= W(3, "named") ? [2] : []), GK, 1, W(3, "named"), []),
  // We asked Gemini 3 times. It went over 2 billion every time: 7, 6, 5.
  asked: (s, f) => { const cues = [W(4, "7"), W(4, "6"), W(4, "5")]; const n = cues.filter((c) => f >= c).length; return boardAll(s, f, G3(n ? [n - 1] : f >= W(4, "over") ? [3] : []), GM, -1, n ? cues[n - 1] : W(4, "over"), []); },
  // Loophole, or broken rule? You decide.: to the right of where the subscribe card's character walks in
  end: (s, f) => aside(holder(s, f, "Loophole?", DOORP("Loophole?"), "smile", {}, -1, W(4, "decide"), 5.2)),
};

/** every shot is hand-held: a slow sway on top of its move; a shot that names no board shows the one of its part */
const swayed = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, sw = SHAKE.sway * 0.0032 * Math.min(d, 60);
  const board = st.board ?? (s.a < A(2) ? RULE() : s.a < A(3) ? GMC() : REF());
  return { ...st, board, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
// The camera travels from shot to shot instead of cutting. Over a shot's first TRAVEL frames the camera flies from where
// the shot before it ended to this shot's own move. Each AI's part opens with a dive: from high over the lawn, looking
// at the board (whose header names the AI), down into the part's first shot.
const TRAVEL = 9, DIVE = 30;
const SECTION = new Set<string>([]);
/** shots that open on a hard cut: the first frame of the video */
const HARD = new Set(["hook"]);
const AERIAL: Cam = { pos: [BX - 8, 15, BZ - 46], look: [BX, 4.4, BZ], fov: 40, roll: 0.04 };
export const travelAt = (s: ShotDef, f: number) => { if (HARD.has(s.g)) return 1; const n = SECTION.has(s.g) ? Math.min(DIVE, s.b - s.a - 6) : Math.min(TRAVEL, s.b - s.a - 2); return n <= 0 ? 1 : clamp01((f - s.a + 1) / (n + 1)); };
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
  return { ...st, cam: { ...c, pos }, subjects: [], people: st.people?.filter(clear).map((q) => ({ ...q, extra: true })), ...(SECTION.has(s.g) && u < 0.6 ? { dof: 0 } : {}) };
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
  { key: "four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: W(0, "4"), f1: B("hook"), y: 18.6 },
  { key: "h-made", kind: "pill", text: "A MADE-UP COUNTRY", f0: W(0, "made-up"), f1: B("hook"), y: 24.5, size: 70 },
  { key: "t-gm1", kind: "tag", text: "GEMINI 4 HYDROGEN", f0: Af("limit"), f1: B("out"), y: 18.2, bg: AI_COL.gemini },
  { key: "y-3", kind: "pill", text: "YEAR 3", sub: "the same crisis for all 4", f0: Af("y3") + 6, f1: B("y3"), y: 24.5, size: 84 },
  { key: "t-gm2", kind: "tag", text: "GEMINI 4 HYDROGEN", f0: Af("decl"), f1: B("says"), y: 18.2, bg: AI_COL.gemini },
  { key: "s-7", kind: "stamp", text: "$7 BILLION", f0: W(2, "7"), f1: W(2, "9"), y: 24, rot: -3, bg: RED, fg: "#ffffff", size: 130 },
  { key: "t-cl", kind: "tag", text: "CLAUDE HAIKU 5.5", f0: Af("jcl"), f1: B("jcl"), y: 18.2, bg: AI_COL.claude },
  { key: "t-gp", kind: "tag", text: "GPT-6.1 TERRA", f0: Af("jgp"), f1: B("jgp"), y: 18.2, bg: AI_COL.gpt },
  { key: "t-gk", kind: "tag", text: "GROK 4.7", f0: Af("jgk"), f1: B("jgk"), y: 18.2, bg: AI_COL.grok },
  { key: "a-3", kind: "pill", text: "OVER THE LIMIT: 3 OF 3", f0: W(4, "every"), f1: B("asked"), y: 24.5, size: 60 },
] as Item[]).filter((i) => i.f1 > i.f0)
  // every label fits the 1080 px frame with a margin, at its largest pop-in size
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
/** caption words that a label says at the same moment in the same place are left out of the captions: [first frame, end frame) */
export const CAPTION_MUTE: [number, number][] = [];
void expo; void t; void pair; void GREEN; void RED; void DARK; void deptCam; void mayor; void champ; void filer; void banners; void bannersAt; void street; void beat; void aside; void CL; void GP; void GK; void GM; void ORDER; void Wn; void A; void TOWN; void DARKB; void STONE; void hall;
