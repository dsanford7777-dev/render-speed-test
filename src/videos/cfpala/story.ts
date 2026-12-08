// "No AI put Alabama in the playoff. Then it grew to 24 teams.": the shots. Alabama's path through all 11 valid answers of
// the 24-team run (experiments/runs/cfp-24team-1), and its absence from the 12 answers of the 12-team run
// (experiments/runs/cfp-bracket-1). Its own story, not a cut of the episode (src/videos/cfpbig): the same town and kit
// (camera travel, a dive when Gemini's part opens, a skin per AI), new shots, new boards. Every score is an AI's pick.
// The sources, line by line: claims.md.
import { Expr } from "../bridge/toon";
import { V3, FPS, FZ, DEPTS, Dept, AGENT, home, BRD } from "./place";
import { Town, TOWN, BoardSpec, BH, B_ROW, B_TOP } from "./spaint";
import { SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
const A = (seg: number) => (seg === 0 ? 0 : Math.round(SEG_TIMES[seg][0] * FPS) - 2);
const W = (seg: number, w: string) => wordAt(seg, w);
const norm = (s: string) => s.toLowerCase().replace(/[^\w]/g, "");
/** onset of the n-th (1-based) match of w in a segment */
const Wn = (seg: number, w: string, n: number) => { const ws = words().filter((x) => x.seg === seg && norm(x.w) === norm(w)); const hit = ws[n - 1] ?? ws[ws.length - 1]; return hit ? Math.round(hit.s * FPS) : W(seg, w); };
const CUTS: [string, number][] = [
  // 0: Alabama went 9 and 3 this year. The committee left it out of the playoff. So did every AI in our last video. 12 brackets. Zero with Alabama.
  ["hook", 0], ["aOut", W(0, "the") - 2], ["aAis", W(0, "so") - 2], ["aZero", W(0, "12") - 2],
  // 1: Then we gave the same 4 AIs next season's format: 24 teams. Each one played it out 3 times. One answer was thrown out, so that's 11 playoffs.
  ["bThen", A(1)], ["bBoard", W(1, "next") - 2], ["bTries", W(1, "each") - 2], ["bOut", Wn(1, "one", 2) - 2],
  // 2: Alabama made all 11. Always as the 13 or 14 seed, which means a home game in round 1. And Alabama won that game every single time. 8 times, over Ohio State.
  ["cMade", A(2)], ["cSeed", W(2, "always") - 2], ["cHome", W(2, "which") - 2], ["cWon", W(2, "and") - 2], ["cOhio", W(2, "8") - 2],
  // 3: Round 2 is on the road. 9 trips to Wake Forest, 2 to Notre Dame. With Claude, GPT and Grok, Alabama lost that game every time. 0 for 8.
  ["dRoad", A(3)], ["dTrips", W(3, "9") - 2], ["dLost", W(3, "with") - 2], ["dZero", W(3, "0") - 2],
  // 4: Gemini didn't see it that way. In all 3 of its tries, Alabama wins at Wake Forest. And in all 3, Texas knocks them out one game later.
  ["gemini", A(4)], ["eWins", W(4, "in") - 2], ["eTex", W(4, "and") - 2],
  // 5: So in 11 playoffs, Alabama never got past the quarterfinals. Every score here is an AI's pick, not a real result. So... is a 9 and 3 Alabama a playoff team?
  ["fTally", A(5)], ["fPick", W(5, "every") - 2], ["end", Wn(5, "so", 2) - 2],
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
/** what a hand holds: a team's plate ("p:Texas"), the golden ticket of the automatic bid, the season file, the cup */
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

// ---------------- the fields (each AI's own answer) and the board's pages ----------------
/** each AI's 24 teams as the video shows them, seeds 1 to 24: its first try (README rule written before the run; all four
 *  first tries were valid). claude: claude-haiku-5-5/try-1.json; gpt: gpt-6-1-terra/try-1.json; grok: grok-4-7/try-1.json;
 *  gemini: gemini-4-hydrogen/try-1.json */
export const FIELD: Record<Town, string[]> = {
  claude: ["Georgia", "Utah", "Notre Dame", "Wake Forest", "Indiana", "Texas", "Tennessee", "Miami", "BYU", "Texas Tech", "Iowa", "USC", "Alabama", "Oklahoma", "UCLA", "Arizona", "Oregon", "Houston", "Ohio State", "Ole Miss", "Florida", "Washington", "Boise State", "Auburn"],
  gpt: ["Georgia", "Utah", "Notre Dame", "Wake Forest", "Texas", "Tennessee", "Miami", "Indiana", "BYU", "Texas Tech", "Iowa", "USC", "Alabama", "Oklahoma", "UCLA", "Arizona", "Oregon", "Houston", "Florida", "Ohio State", "Boise State", "Ole Miss", "Washington", "Auburn"],
  grok: ["Georgia", "Utah", "Notre Dame", "Wake Forest", "Texas", "Tennessee", "Miami", "BYU", "Indiana", "Texas Tech", "Iowa", "USC", "Alabama", "Oklahoma", "UCLA", "Arizona", "Oregon", "Houston", "Florida", "Ohio State", "Ole Miss", "Washington", "Auburn", "Kentucky"],
  gemini: ["Georgia", "Utah", "Notre Dame", "Wake Forest", "Texas", "Tennessee", "Miami", "BYU", "Indiana", "Texas Tech", "Iowa", "USC", "Alabama", "UCLA", "Arizona", "Oklahoma", "Oregon", "Houston", "Florida", "Ohio State", "Ole Miss", "Washington", "Auburn", "Boise State"],
};
/** the 23 teams in all four fields: the committee's No. 1 to No. 23, in the committee's order (data-pack.md, section 3) */
export const TOP23 = ["Georgia", "Utah", "Notre Dame", "Wake Forest", "Texas", "Tennessee", "Miami", "BYU", "Indiana", "Texas Tech", "Iowa", "USC", "Alabama", "Oklahoma", "UCLA", "Arizona", "Oregon", "Houston", "Florida", "Ohio State", "Ole Miss", "Washington", "Auburn"];
const NAVY = "#1c2a4a", DARKB = "#16121a";
const fld = (t: Town, hi: number[] = []): BoardSpec => ({ kind: "field", key: t, title: TOWN[t].name + "'S 24 TEAMS", col: TOWN[t].col, rows: FIELD[t], hi });
const blank = (hi: number[] = []): BoardSpec => ({ kind: "field", key: "blank", title: "THE 24-TEAM PLAYOFF", col: DARKB, rows: Array(24).fill(""), hi });
const BLANK = blank();
/** the 23 teams every AI put in, and the open last place */
const SAME = (hi: number[] = []): BoardSpec => ({ kind: "field", key: "same", title: "IN ALL 4 FIELDS", col: NAVY, rows: [...TOP23, "?"], hi, bare: true });
const page = (key: string, title: string, lines: string[], hi: number[] = [], col = DARKB, small = false): BoardSpec => ({ kind: "page", key, title, col, lines, hi, small });
/** the committee's final ranking and the real 12-team bracket (data-pack.md section 3: "Left out: No. 12 USC and No. 13 Alabama") */
const RANK = (hi: number[] = []) => page("rank", "FIRST TWO OUT", ["NO. 12 USC", "NO. 13 ALABAMA"], hi, NAVY);
/** how the 24-team run went (experiments/cfp/README.md: four models, three tries each) */
const RUN = (hi: number[] = []) => page("run", "HOW IT RAN", ["4 AI MODELS", "3 TRIES EACH", "12 ANSWERS"], hi);
/** Alabama's seed in the 11 valid answers (13 in nine, 14 in two: claude try 3, grok try 2) */
const SEEDS = (hi: number[] = []) => page("seeds", "ALABAMA'S SEED", ["13 SEED: 9 TIMES", "14 SEED: 2 TIMES"], hi, "#9e1b32");
/** the real 24-team format (README.md, "The 24-team question") */
const HOME = (hi: number[] = []) => page("home", "ROUND 1", ["SEEDS 9 TO 16", "PLAY AT HOME"], hi, NAVY);
/** who Alabama beat at home in round 1, over the 11 valid answers */
const BEAT = (hi: number[] = []) => page("beat", "ALABAMA'S ROUND 1 WINS", ["OHIO STATE: 8", "OREGON: 2", "OLE MISS: 1"], hi, "#9e1b32");
/** Alabama's second-round game with the three AIs that had it lose (claude 3 tries, gpt 3 tries, grok 2 valid tries) */
const ROAD = (hi: number[] = []) => page("road", "ALABAMA IN ROUND 2", ["CLAUDE: 0-3", "GPT: 0-3", "GROK: 0-2"], hi);
/** Alabama's wins and losses by round over the 11 valid answers */
const TALLY = (hi: number[] = []) => page("tally", "ALABAMA, 11 PLAYOFFS", ["ROUND 1: 11-0", "ROUND 2: 3-8", "QUARTERFINAL: 0-3"], hi, "#9e1b32");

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

// ---------------- where people stand ----------------
/** each agent's spot at their own door (the gas station's owner stands by the pumps, under the canopy) */
const AT = Object.fromEntries(DEPTS.map((d) => [d, d === "gas" ? ([18.7, 0, 8.7] as V3) : home(d)])) as Record<Dept, V3>;
const DEPT_OF = Object.fromEntries(DEPTS.map((d) => [AGENT[d], d])) as Record<string, Dept>;
const SPOT = (who: string): V3 => AT[DEPT_OF[who]];
const ALL = DEPTS.map((d) => AGENT[d]);
const atHome = (names: string[], expr: Expr = "set", extra = false): Person3[] => names.map((n) => P(n, SPOT(n), expr, 0, extra ? { extra: true } : {}));
/** who carries which team's plate (the same person every time) */
const CARRY: Record<string, string> = { "Alabama": "ash", "Boise State": "ivo", "Texas": "cora", "Utah": "ellis", "Georgia": "faye", "Notre Dame": "dewey", "Wake Forest": "hana", "Ohio State": "briggs", "Oklahoma": "gus", "Kentucky": "gus" };
/** in front of the town hall (the AIs' parts) and in front of the courthouse columns (the real committee's part) */
const HALL: V3 = [26, 0, 10.0], COURT: V3 = [35, 0, 9.6];

// ---------------- the bracket board ----------------
const BX = BRD.x, BZ = BRD.z, ROW_H = (BRD.h * B_ROW) / BH;
/** a row's middle height on the board (seed 1 at the top) */
const rowY = (seed: number) => BRD.y0 + BRD.h * (1 - (B_TOP + (seed - 0.5) * B_ROW) / BH);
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
/** rows a to b of the board (with the header when the band starts at seed 1) */
const rows = (s: ShotDef, f: number, b: BoardSpec, a: number, z: number, x: X = {}, side = 1, kAt = -1): St3 => { const yt = a === 1 ? TOP : rowY(a) + ROW_H * 0.62, yb = rowY(z) - ROW_H * 0.62;
  return { light: "day", dof: 0, focus: [BX, (yt + yb) / 2, BZ], shadowR: 60, board: b.kind !== "page" ? { ...b, focus: [a, z] } : b, cam: bandCam(s, f, yb, yt, side, kAt), subjects: [["the rows", [BX, (yt + yb) / 2, BZ - 0.12], 0.3]], ...x }; };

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
/** one hands a thing to the other: it travels from the giver's hand to between them (take = true: the other way, snatched) */
const pass = (s: ShotDef, f: number, giver: string, taker: string, kind: CardKind, at: V3, x: X = {}, side = 1, take = false, go = 4, reach = 12): St3 => {
  const g = add(at, 0.62, 0, 0), k2 = add(at, -0.62, 0, 0), u = smooth((f - s.a - go) / reach), from = add(g, -0.34, 1.0, -0.18), to = take ? add(k2, 0.3, 1.02, -0.2) : add(at, 0, 1.0, -0.18), cp = L3(from, to, u);
  const c = mv(s, f, { pos: add(at, 0.35 * side, 1.4, -5.8), look: add(at, 0, 1.15, 0), fov: 46, roll: 0.04 * side }, { pos: add(at, -0.1 * side, 1.35, -5.3), look: add(at, 0, 1.15, 0), fov: 46, roll: -0.03 * side });
  return { light: "day", dof: 0.5, focus: add(at, 0, 1.4, 0), cards: [{ kind, p: add(cp, 0, 0, -0.04), spin: take ? 0.1 * u : 0.04, s: 1.5 }],
    people: [P(giver, g, take ? (u > 0.3 ? "shock" : "set") : "smile", -1, { hw: take ? (u < 0.4 ? [add(cp, 0.1, 0, 0)] : undefined) : [add(cp, 0.1, 0, 0)] }),
      P(taker, k2, take ? "grin" : u > 0.8 ? "smile" : "set", 1, { hw: take || u > 0.7 ? [add(cp, -0.1, 0, 0)] : undefined })],
    cam: c, subjects: [[giver, head(g), 0.25], [taker, head(k2), 0.25]], ...x }; };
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
/** a team's plate carried down the street (a road game) */
const walk = (s: ShotDef, f: number, team: string, x: X = {}): St3 => { const u = (f - s.a) / FPS, x0 = 30 - 1.25 * u, z = 6.4, p: V3 = [x0, 0, z], carry: V3 = add(p, -0.46, 1.1, 0), who = CARRY[team];
  return { light: "day", dof: 0.3, focus: head(p), people: [P(who, p, "set", 0, { side: { phase: (u * 1.7) % 1, mirror: true, stride: 0.8, carry } })], cards: [{ kind: "p:" + team, p: add(carry, -0.12, 0.04, -0.06), spin: 0, s: 1 }],
    cam: { pos: [x0 - 0.9, 1.4, z - 5.8], look: [x0 - 0.5, 1.2, z], fov: 46, roll: 0.02 }, subjects: [[who, head(p), 0.25]], ...x }; };
/** a team's plate beside the mayor, who holds the cup */
const champ = (s: ShotDef, f: number, team: string, x: X = {}, side = 1, kAt = -1): St3 => { const st = holder(s, f, team, add(HALL, -0.7, 0, 0), "grin", x, side, -1, 5.0), j = add(HALL, 0.75, 0, 0), y = 0.93;
  return { ...st, people: [...st.people!, P("june", j, "smile", -1, { hw: [add(j, 0.2, y - 0.12, -0.2), add(j, -0.2, y - 0.12, -0.2)] })], cards: [...st.cards!, { kind: "cup", p: add(j, 0, y, -0.26), spin: 0, s: 0.8 }],
    cam: kick(mv(s, f, { pos: add(HALL, 0.4 * side, 1.35, -6.2), look: add(HALL, 0, 1.2, 0), fov: 46, roll: 0.04 * side }, { pos: add(HALL, -0.1 * side, 1.3, -5.7), look: add(HALL, 0, 1.2, 0), fov: 46, roll: -0.03 * side }), f, kAt, 0.9), closeup: false,
    subjects: [[CARRY[team], head(add(HALL, -0.7, 0, 0)), 0.25], ["June", head(j), 0.25]] }; };
/** every score is an AI's pick (prompt-24.md: each AI decides every game itself) */
const SCORE = (hi: number[] = []) => page("score", "EVERY SCORE", ["IS AN AI'S PICK", "NOT A REAL RESULT"], hi);
/** the 12 answers (summary.json: 11 valid; grok-4-7 try 3 is not: its games do not match its own field) */
const VALID = (hi: number[] = []) => page("valid", "12 ANSWERS", ["COUNTED: 11", "THROWN OUT: 1", "(GROK, TRY 3)"], hi);
/** the end shot: the camera a little to the side, so the plate stands to the right of the subscribe card's character */
const right = (st: St3): St3 => { const c = st.cam; return { ...st, cam: { ...c, pos: add(c.pos, 0.5, 0, 0), look: add(c.look, 0.5, 0, 0) } }; };
/** the town hall with one AI's banner per beat */
const halls = (s: ShotDef, f: number, towns: Town[]): St3 => { const [n, f0] = beat(s, f, towns.length), st = hall(s, f, towns[n]); return { ...st, cam: kick(st.cam, f, f0, 0.9) }; };

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // ---------------- left out ----------------
  // Alabama went 9 and 3 this year.: Alabama's plate at the fire station door (its carrier's own door)
  hook: (s, f) => holder(s, f, "Alabama", AT.fire, "smile", {}, 1, W(0, "9")),
  // The committee left it out of the playoff.: the real 12-team playoff's cut line
  aOut: (s, f) => boardAll(s, f, RANK(f >= W(0, "left") ? [1] : []), {}, -1, W(0, "left"), []),
  // So did every AI in our last video.: the town hall, each AI's banner in turn
  aAis: (s, f) => banners(s, f),
  // 12 brackets. Zero with Alabama.: the same plate (cfp-bracket-1: Alabama in 0 of the 12 answers)
  aZero: (s, f) => holder(s, f, "Alabama", AT.fire, "dazed", {}, -1, W(0, "zero"), 5.0),

  // ---------------- the 24-team run ----------------
  // Then we gave the same 4 AIs...: the whole street, everyone on their doorstep
  bThen: (s, f) => street(s, f, -1),
  // ...next season's format: 24 teams.: the empty 24-team board
  bBoard: (s, f) => boardAll(s, f, BLANK, {}, 1, W(1, "24")),
  // Each one played it out 3 times.
  bTries: (s, f) => boardAll(s, f, RUN(f >= W(1, "3") ? [1] : []), {}, -1, W(1, "3"), []),
  // One answer was thrown out, so that's 11 playoffs.
  bOut: (s, f) => boardAll(s, f, VALID(f >= W(1, "11") ? [0] : f >= W(1, "thrown") ? [1, 2] : []), {}, 1, W(1, "thrown"), []),

  // ---------------- in, and at home ----------------
  // Alabama made all 11.
  cMade: (s, f) => holder(s, f, "Alabama", AT.fire, "grin", {}, 1, W(2, "all")),
  // Always as the 13 or 14 seed...
  cSeed: (s, f) => boardAll(s, f, SEEDS(f >= W(2, "14") ? [0, 1] : f >= W(2, "13") ? [0] : []), {}, -1, W(2, "13"), []),
  // ...which means a home game in round 1.
  cHome: (s, f) => boardAll(s, f, HOME(f >= W(2, "home") ? [1] : []), {}, 1, W(2, "home"), []),
  // And Alabama won that game every single time.: the two plates, in front of Alabama's door
  cWon: (s, f) => pair(s, f, ["Alabama", "grin"], ["Ohio State", "dazed"], AT.fire, {}, -1, W(2, "every")),
  // 8 times, over Ohio State.: who it beat
  cOhio: (s, f) => boardAll(s, f, BEAT([0]), {}, 1, W(2, "8"), []),

  // ---------------- round 2, on the road ----------------
  // Round 2 is on the road.: Alabama's plate carried down the street
  dRoad: (s, f) => walk(s, f, "Alabama"),
  // 9 trips to Wake Forest, 2 to Notre Dame.: the two hosts (seeds 4 and 3 in those answers)
  dTrips: (s, f) => pair(s, f, ["Wake Forest", "smile"], ["Notre Dame", "smile"], HALL, {}, 1, W(3, "2")),
  // With Claude, GPT and Grok, Alabama lost that game every time.
  dLost: (s, f) => pair(s, f, ["Wake Forest", "grin"], ["Alabama", "dazed"], HALL, {}, -1, W(3, "lost")),
  // 0 for 8.: by AI
  dZero: (s, f) => boardAll(s, f, ROAD([0, 1, 2]), {}, 1, W(3, "0"), []),

  // ---------------- Gemini 4 Hydrogen: all three tries ----------------
  // Gemini didn't see it that way.: the dive lands on Gemini's board (its first try; Alabama 13, Wake Forest 4)
  gemini: (s, f) => boardAll(s, f, fld("gemini", [4, 13]), GM, 1, W(4, "way")),
  // In all 3 of its tries, Alabama wins at Wake Forest.
  eWins: (s, f) => pair(s, f, ["Alabama", "grin"], ["Wake Forest", "shock"], HALL, GM, 1, W(4, "wins")),
  // And in all 3, Texas knocks them out one game later.
  eTex: (s, f) => pair(s, f, ["Texas", "grin"], ["Alabama", "dazed"], HALL, GM, -1, W(4, "texas")),

  // ---------------- the close ----------------
  // So in 11 playoffs, Alabama never got past the quarterfinals.
  fTally: (s, f) => boardAll(s, f, TALLY(f >= W(5, "never") ? [2] : []), {}, 1, W(5, "never"), []),
  // Every score here is an AI's pick, not a real result.
  fPick: (s, f) => boardAll(s, f, SCORE(f >= W(5, "not") ? [1] : [0]), {}, -1, W(5, "not"), []),
  // So... is a 9 and 3 Alabama a playoff team?: Alabama's plate at its carrier's own door
  end: (s, f) => right(holder(s, f, "Alabama", AT.fire, "set", {}, -1, W(5, "9"), 5.2)),
};

/** every shot is hand-held: a slow sway on top of its move; a shot that names no board shows the one of its part */
const swayed = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, sw = 0.0032 * Math.min(d, 60);
  const board = st.board ?? (st.town ? fld(st.town) : BLANK);
  return { ...st, board, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
// The camera travels from shot to shot instead of cutting. Over a shot's first TRAVEL frames the camera flies from where
// the shot before it ended to this shot's own move. Each AI's part opens with a dive: from high over the lawn, looking
// at the bracket board (whose header names the AI), down into the part's first shot.
const TRAVEL = 9, DIVE = 30;
const SECTION = new Set(["gemini"]);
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
  { key: "h-loss", kind: "pill", text: "3 LOSSES", sub: "Georgia, Tennessee, Auburn", f0: W(0, "3"), f1: B("hook"), y: 24.5, size: 96 },
  { key: "h-out", kind: "stamp", text: "OUT", f0: W(0, "zero"), f1: B("aZero"), y: 24, rot: -4, bg: RED, fg: "#ffffff", size: 150 },
  { key: "four", kind: "chips", text: "GROK|CLAUDE|GPT|GEMINI", f0: W(1, "4"), f1: B("bBoard"), y: 18.6 },
  { key: "c-in", kind: "stamp", text: "IN", f0: W(2, "all"), f1: B("cMade"), y: 23, rot: -4, bg: GREEN, fg: "#ffffff", size: 150 },
  { key: "c-won", kind: "pill", text: "11-0", sub: "round 1, at home", f0: W(2, "every"), f1: B("cWon"), y: 24.5, size: 104 },
  { key: "d-host", kind: "pill", text: "SEEDS 4 AND 3", sub: "a week off, then at home", f0: W(3, "wake"), f1: B("dTrips"), y: 24.5, size: 76 },
  { key: "d-three", kind: "chips", text: "CLAUDE|GPT|GROK", f0: W(3, "claude"), f1: B("dLost"), y: 18.6 },
  { key: "t-gemini", kind: "tag", text: "GEMINI 4 HYDROGEN", f0: Af("gemini"), f1: B("eTex"), y: 18.2, bg: AI_COL.gemini },
  { key: "e-wins", kind: "pill", text: "31-27, 31-27, 31-28", sub: "Gemini's picks: Alabama", f0: W(4, "alabama"), f1: B("eWins"), y: 24.5, size: 70 },
  { key: "e-tex", kind: "pill", text: "27-20, 27-20, 27-21", sub: "Gemini's picks: Texas", f0: W(4, "texas"), f1: B("eTex"), y: 24.5, size: 70 },
] as Item[]).filter((i) => i.f1 > i.f0)
  // every label fits the 1080 px frame with a margin, at its largest pop-in size
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
/** caption words that a label says at the same moment in the same place are left out of the captions: [first frame, end frame) */
export const CAPTION_MUTE: [number, number][] = [];
void expo; void t;
void TOP23; void SAME; void mayor; void pass; void street; void banners; void rows; void champ; void walk; void blank; void halls; void VALID; void GP; void GK; void CL; void GM; void Wn; void RED; void GREEN; void DARK; void Af;
