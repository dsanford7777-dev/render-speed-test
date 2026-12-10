// "Four AIs pick every game of the playoff": the shots. Same town and kit as the playoff bracket episodes (camera travel,
// a skin per AI). The board on the lawn past the streets depot holds the real bracket or a page of lines; the townsfolk
// carry the teams' plates. The pictures illustrate the four AIs' saved answers (experiments/runs/cfp-picks-1), the season
// file they were given (experiments/cfp/season-2026/data-pack.md) and the real bracket (experiments/cfp/picks-2026.json);
// nothing a townsperson does is a claim of its own. Every score is an AI's pick. The sources, line by line: claims.md.
import { Expr } from "../bridge/toon";
import { V3, FPS, FZ, DEPTS, Dept, AGENT, home, BRD } from "./place";
import { Town, TOWN, BoardSpec, BH, B_ROW, B_TOP, COMMITTEE } from "./spaint";
import { SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
const A = (seg: number) => (seg === 0 ? 0 : Math.round(SEG_TIMES[seg][0] * FPS) - 2);
const W = (seg: number, w: string) => wordAt(seg, w);
const norm = (s: string) => s.toLowerCase().replace(/[^\w]/g, "");
/** onset of the n-th (1-based) match of w in a segment */
const Wn = (seg: number, w: string, n: number) => { const ws = words().filter((x) => x.seg === seg && norm(x.w) === norm(w)); const hit = ws[n - 1] ?? ws[ws.length - 1]; return hit ? Math.round(hit.s * FPS) : W(seg, w); };
const CUTS: [string, number][] = [
  // 0: 4 AIs just picked every game of the College Football Playoff, before a single one is played. 3 of them picked the exact same score for the first game. And only 1 of them picked against Georgia.
  ["hook", 0], ["hBefore", W(0, "before") - 2], ["hSame", W(0, "3") - 2], ["hGa", W(0, "and") - 2],
  // 1: Here's the setup. Every AI got the same file as in our first playoff video. All 901 games of the season, the committee's rankings, and the real 12-team bracket.
  ["setup", A(1)], ["file", W(1, "every") - 2], ["sGames", W(1, "all") - 2], ["sBracket", W(1, "and") - 2],
  // 2: The job: pick the winner and the score of all 11 games, and say how sure you are. 3 tries each. The first try is the official pick, and we'll score it, round by round, as the real games are played.
  ["job", A(2)], ["jSure", W(2, "say") - 2], ["jTries", W(2, "3") - 2], ["jOff", W(2, "first") - 6], ["jScore", W(2, "we'll") - 2],
  // 3: Round 1. 3 games, no argument. All 4 AIs take Tennessee over Iowa, Texas over Boise State, and Miami over Texas Tech. The home team, every time.
  ["r1", A(3)], ["r1Ten", W(3, "tennessee") - 2], ["r1Tex", W(3, "texas") - 2], ["r1Mia", W(3, "miami") - 2], ["r1Home", W(3, "home") - 6],
  // 4: The other game opens the playoff: Indiana at BYU. GPT, Grok and Gemini take BYU. Claude takes Indiana, in all 3 of its tries.
  ["byu", A(4)], ["bThree", W(4, "gpt") - 2], ["bClaude", W(4, "claude") - 2], ["b3of3", W(4, "in") - 2],
  // 5: BYU didn't lose a home game all season, and one of those wins was over Notre Dame. Claude's case for Indiana: it outscored its opponents by 228 points. BYU, by 156.
  ["home", A(5)], ["hND", W(5, "one") - 2], ["case", W(5, "claude's") - 2], ["margin", W(5, "it") - 2],
  // 6: And the score? Claude, GPT and Grok all wrote 27-24. Across all 12 tries, that score came up 8 times.
  ["score", A(6)], ["s9", W(6, "across") - 2],
  // 7: Quarterfinals. Utah, Notre Dame and Georgia win, in every bracket and every try. The one split is the Rose Bowl. 3 AIs keep Wake Forest. GPT takes Texas, 30-27.
  ["qf", A(7)], ["qfAll", W(7, "in") - 2], ["rose", W(7, "the") - 2], ["rWake", W(7, "3") - 2], ["rTex", W(7, "gpt") - 2],
  // 8: Semifinals. Georgia wins the Orange Bowl, 12 tries out of 12. The Sugar Bowl splits 2 and 2. Claude and Grok take unbeaten Utah. GPT and Gemini take Notre Dame.
  ["sf", A(8)], ["sfGa", W(8, "georgia") - 2], ["sugar", W(8, "sugar") - 6], ["sUtah", W(8, "claude") - 2], ["sND", W(8, "gpt") - 2],
  // 9: Gemini called that game nearly a coin flip. Then it wrote that it picked no upsets. Notre Dame is the 3 seed. Utah is the 2.
  ["gem", A(9)], ["gNo", W(9, "then") - 2], ["gSeeds", W(9, "notre") - 2],
  // 10: The title game, in Las Vegas. Claude, GPT and Gemini all crown Georgia. Grok is the only one that doesn't. Its champion: Utah, 28-24 over Georgia.
  ["fin", A(10)], ["fGa", W(10, "claude") - 2], ["fGrok", W(10, "grok") - 2], ["fUtah", W(10, "its") - 2],
  // 11: Its whole reason: "Utah best record." And across all 12 tries, that's the only time Utah won it. Georgia won the other 11.
  ["gkWhy", A(11)], ["once", W(11, "and") - 2], ["ga11", W(11, "georgia") - 2],
  // 12: How sure are they? Not very. No official pick goes above 85 out of 100. The title game? 55 to 65.
  ["sure", A(12)], ["s85", W(12, "no") - 2], ["s55", W(12, "the") - 2],
  // 13: The first game is Indiana at BYU, Friday, December 18. After every round, we'll score all 4. So... who's your champion?
  ["lDate", A(13)], ["lScore", W(13, "after") - 2], ["end", W(13, "so") - 2],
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

// ---------------- the boards (each AI's own picks, counts over the twelve tries, the season file) ----------------
const NAVY = "#1c2a4a", DARKB = "#16121a";
/** the real committee's seeds 1 to 12 (experiments/cfp/season-2026/data-pack.md, section 3) */
const realB = (hi: number[] = [], key = "real", title = "THE REAL BRACKET"): BoardSpec => ({ kind: "bracket", key, title, col: NAVY, rows: COMMITTEE, hi, plain: true });
const page = (key: string, title: string, lines: string[], hi: number[] = [], col = DARKB, small = false): BoardSpec => ({ kind: "page", key, title, col, lines, hi, small });
/** each AI's champion in its official picks (try 1: claude-haiku-5-5, gpt-6-1-terra, grok-4-7, gemini-4-hydrogen /try-1.json) */
const CHAMP: Record<Town, string> = { claude: "GEORGIA", gpt: "GEORGIA", grok: "UTAH", gemini: "GEORGIA" };
const bk = (t: Town, hi: number[] = []): BoardSpec => page("champ" + t, TOWN[t].name + "'S CHAMPION", [CHAMP[t]], hi, TOWN[t].col);
const BLANK: BoardSpec = page("blank", "11 GAMES", ["?"]);
/** marks line i from frame w on */
const on = (f: number, w: number, i: number) => (f >= w ? [i] : []);
/** the real first round (picks-2026.json; data-pack.md section 3) */
const ROUND1 = (hi: number[] = []) => page("round1", "ROUND 1: DEC 18-19", ["INDIANA AT BYU", "IOWA AT TENNESSEE", "BOISE STATE AT TEXAS", "TEXAS TECH AT MIAMI"], hi, NAVY, true);
/** the first game in each AI's official picks */
const BYUP = (hi: number[] = []) => page("byup", "INDIANA AT BYU", ["GPT: BYU", "GROK: BYU", "GEMINI: BYU", "CLAUDE: INDIANA"], hi, NAVY, true);
/** the score each AI wrote for the first game (official picks) */
const SCORE = (hi: number[] = []) => page("score", "THE SCORE", ["CLAUDE: 27-24", "GPT: 27-24", "GROK: 27-24", "GEMINI: 27-23"], hi, NAVY, true);
/** the first game in all twelve tries: 27-24 in 8 (claude 1,3; gemini 2,3; gpt 1,2,3; grok 1) */
const NINE = (hi: number[] = []) => page("nine", "ALL 12 TRIES", ["27-24", "8 OF 12"], hi);
/** BYU's home games in the season file: 7 played, 7 won; Oct 17, BYU 28, Notre Dame 24 (Notre Dame's only loss) */
const HOME = (hi: number[] = []) => page("home", "BYU AT HOME", ["7 GAMES", "7 WINS", "BEAT NOTRE DAME"], hi, NAVY);
/** points for minus points against in the season file: Indiana 415-187, BYU 380-224 */
const MARGIN = (hi: number[] = [], col = TOWN.claude.col) => page("margin" + col, "POINTS MARGIN", ["INDIANA: +228", "BYU: +156"], hi, col);
/** Claude's first game in each of its three tries */
const CL3 = (hi: number[] = []) => page("cl3", "CLAUDE'S 3 TRIES", ["TRY 1: INDIANA", "TRY 2: INDIANA", "TRY 3: INDIANA"], hi, TOWN.claude.col, true);
const GK3 = (hi: number[] = []) => page("gk3", "GROK'S 3 TRIES", ["TRY 1: UTAH", "TRY 2: GEORGIA", "TRY 3: GEORGIA"], hi, TOWN.grok.col, true);
/** highest confidence any AI gave the first game (official picks: Claude 55, Gemini 56, GPT 56, Grok 60) */
const SURE1 = (hi: number[] = []) => page("sure1", "HOW SURE? (50-100)", ["CLAUDE: 55", "GPT: 56", "GEMINI: 56", "GROK: 60"], hi, NAVY, true);
/** toughest_call in the official picks */
const TOUGH = (hi: number[] = []) => page("tough", "TOUGHEST PICK", ["CLAUDE: THIS ONE", "GROK: THIS ONE"], hi, NAVY, true);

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
const CARRY: Record<string, string> = { "Georgia": "faye", "Utah": "ellis", "Notre Dame": "dewey", "Wake Forest": "hana", "Texas": "cora", "Tennessee": "ash", "Iowa": "gus",
  "Boise State": "ivo", "Miami": "briggs", "Texas Tech": "gus", "BYU": "hana", "Indiana": "briggs" };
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
const ORDER: Town[] = ["claude", "gpt", "grok", "gemini"];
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

/** the camera a little to one side, so the subscribe card at the foot does not cover the plate */
const shift = (st: St3): St3 => { const c = st.cam; return { ...st, cam: { ...c, pos: add(c.pos, 0.5, 0, 0), look: add(c.look, 0.5, 0, 0) } }; };
/** the librarian with the season file */
const fileShot = (s: ShotDef, f: number): St3 => { const p = AT.library, y = 0.93, c = snap(add(p, 0.4, 1.35, -4.4), add(p, 0, 1.2, 0), f, s.a, { fov: 44, roll: 0.04 }, 1.5, 6);
    return { light: "day", dof: 0.6, focus: head(p), closeup: true, people: [P("dewey", p, "smile", 0, { hw: [add(p, 0.22, y - 0.1, -0.2), add(p, -0.22, y - 0.1, -0.2)] })], cards: [{ kind: "file", p: add(p, 0, y, -0.26), spin: -0.03, s: 0.9 }],
      cam: kick(c, f, W(1, "901"), 0.8), subjects: [["Dewey", head(p), 0.25], ["the file", add(p, 0, y, -0.26), 0.2]] }; };

const FILE = (hi: number[] = []) => page("file", "THE FILE", ["901 GAMES", "THE RANKINGS", "THE REAL BRACKET"], hi);
/** what each AI was asked to do (prompt-picks.md) */
const JOB = (hi: number[] = []) => page("job", "THE JOB", ["11 GAMES", "THE WINNER", "THE SCORE", "HOW SURE: 50-100"], hi, DARKB, true);
/** how the run and the scoring work (README-picks.md) */
const HOW = (hi: number[] = []) => page("how", "THE RULES", ["3 TRIES EACH", "TRY 1 = OFFICIAL", "SCORED EACH ROUND"], hi, DARKB, true);
/** round 1 in the official picks */
const R1 = (hi: number[] = []) => page("r1", "ROUND 1 PICKS", ["TENNESSEE: 4 OF 4", "TEXAS: 4 OF 4", "MIAMI: 4 OF 4"], hi, NAVY, true);
/** the quarterfinals in the official picks (Utah, Notre Dame and Georgia win in all twelve tries) */
const QF = (hi: number[] = []) => page("qf", "QUARTERFINALS", ["FIESTA: UTAH", "COTTON: NOTRE DAME", "PEACH: GEORGIA", "ROSE: SPLIT"], hi, NAVY, true);
const ROSE = (hi: number[] = []) => page("rose", "ROSE BOWL", ["CLAUDE: WAKE FOREST", "GROK: WAKE FOREST", "GEMINI: WAKE FOREST", "GPT: TEXAS"], hi, NAVY, true);
/** the semifinals: Georgia wins the Orange Bowl in all twelve tries; the Sugar Bowl in the official picks */
const SF = (hi: number[] = []) => page("sf", "SEMIFINALS", ["ORANGE: GEORGIA", "SUGAR: SPLIT"], hi, NAVY);
const SUGAR = (hi: number[] = []) => page("sugar", "SUGAR BOWL", ["CLAUDE: UTAH", "GROK: UTAH", "GPT: NOTRE DAME", "GEMINI: NOTRE DAME"], hi, NAVY, true);
/** Gemini's own words (gemini-4-hydrogen/try-1.json): toughest_call.why and biggest_upset */
const GEMQ1 = (hi: number[] = []) => page("gemq1", "GEMINI ON UTAH V ND", ["\"NEARLY A", "COIN FLIP\""], hi, TOWN.gemini.col);
const GEMQ2 = (hi: number[] = []) => page("gemq2", "GEMINI'S UPSETS", ["\"I PICKED", "NO UPSETS\""], hi, TOWN.gemini.col);
/** the title game in the official picks */
const FINAL = (hi: number[] = []) => page("final", "THE TITLE GAME", ["CLAUDE: GEORGIA", "GPT: GEORGIA", "GEMINI: GEORGIA", "GROK: UTAH"], hi, NAVY, true);
/** Grok's reason for its title pick (grok-4-7/try-1.json, FINAL why), word for word */
const GKQ = (hi: number[] = []) => page("gkq", "GROK'S REASON", ["\"UTAH", "BEST RECORD\""], hi, TOWN.grok.col);
/** champions over the twelve tries */
const CHAMPS = (hi: number[] = []) => page("champs", "ALL 12 TRIES", ["UTAH WON: 1", "GEORGIA WON: 11"], hi);
/** confidence in the official picks: highest 85 (Gemini, Peach Bowl; Grok, Fiesta Bowl); title game 55 to 65 */
const SURE = (hi: number[] = []) => page("sure", "HOW SURE? (50-100)", ["SUREST PICK: 85", "TITLE GAME: 55-65"], hi);

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // ---------------- the hook ----------------
  // 4 AIs just picked every game of the College Football Playoff...: the real bracket on the board, the town looking up
  hook: (s, f) => { const st = boardAll(s, f, realB(), {}, 1, -1, ["gus", "june", "ellis"]), c0 = bandShot(BRD.y0, TOP, 1, 1.06), c1 = bandShot(BRD.y0, TOP, -0.3, 1);
    return { ...st, cam: kick(move(c0, c1, f, 0, 40, smooth, 0), f, W(0, "4"), 0.8) }; },
  // ...before a single one is played.: the real first round and its dates
  hBefore: (s, f) => boardAll(s, f, ROUND1(), {}, -1, W(0, "single"), []),
  // 3 of them picked the exact same score for the first game.
  hSame: (s, f) => boardAll(s, f, SCORE(f >= W(0, "same") ? [0, 1, 2] : []), {}, 1, W(0, "same"), []),
  // And only 1 of them picked against Georgia.: Georgia's plate
  hGa: (s, f) => holder(s, f, "Georgia", AT.court, "smile", {}, 1, W(0, "against")),

  // ---------------- the set-up ----------------
  // Here's the setup.: the town hall, each AI's banner in turn
  setup: (s, f) => banners(s, f),
  // Every AI got the same file...: the librarian with the season file
  file: fileShot,
  // All 901 games of the season, the committee's rankings...
  sGames: (s, f) => boardAll(s, f, FILE([...on(f, W(1, "901"), 0), ...on(f, W(1, "committee's"), 1)]), {}, -1, W(1, "901"), []),
  // ...and the real 12-team bracket.
  sBracket: (s, f) => boardAll(s, f, realB(), {}, 1, W(1, "real")),
  // The job: pick the winner and the score of all 11 games...
  job: (s, f) => boardAll(s, f, JOB([...on(f, W(2, "winner"), 1), ...on(f, W(2, "score"), 2), ...on(f, W(2, "11"), 0)]), {}, -1, W(2, "winner"), []),
  // ...and say how sure you are.
  jSure: (s, f) => boardAll(s, f, JOB([3]), {}, 1, W(2, "sure"), []),
  // 3 tries each.
  jTries: (s, f) => boardAll(s, f, HOW([0]), {}, -1, W(2, "3"), []),
  // The first try is the official pick...
  jOff: (s, f) => boardAll(s, f, HOW([1]), {}, 1, W(2, "official"), []),
  // ...and we'll score it, round by round, as the real games are played.: the mayor at the town hall door
  jScore: (s, f) => ({ light: "day", dof: 0.4, focus: head(AT.hall), people: [P("june", AT.hall, "smile", 0)], cam: deptCam(s, f, "hall", -1, W(2, "score")), subjects: [["June", head(AT.hall), 0.25]] }),

  // ---------------- round 1 ----------------
  // Round 1. 3 games, no argument.
  r1: (s, f) => boardAll(s, f, R1(), {}, 1, W(3, "1")),
  // All 4 AIs take Tennessee over Iowa...
  r1Ten: (s, f) => pair(s, f, ["Tennessee", "grin"], ["Iowa", "dazed"], HALL, {}, -1, W(3, "tennessee")),
  // ...Texas over Boise State...
  r1Tex: (s, f) => pair(s, f, ["Texas", "grin"], ["Boise State", "dazed"], HALL, {}, 1, W(3, "texas")),
  // ...and Miami over Texas Tech.
  r1Mia: (s, f) => pair(s, f, ["Miami", "grin"], ["Texas Tech", "dazed"], HALL, {}, -1, W(3, "miami")),
  // The home team, every time.
  r1Home: (s, f) => boardAll(s, f, R1([0, 1, 2]), {}, 1, W(3, "every"), []),
  // The other game opens the playoff: Indiana at BYU.: the two plates
  byu: (s, f) => pair(s, f, ["BYU", "set"], ["Indiana", "set"], HALL, {}, -1, W(4, "indiana")),
  // GPT, Grok and Gemini take BYU.
  bThree: (s, f) => boardAll(s, f, BYUP([...on(f, W(4, "gpt"), 0), ...on(f, W(4, "grok"), 1), ...on(f, W(4, "gemini"), 2)]), {}, 1, W(4, "gpt"), []),
  // Claude takes Indiana...: Indiana's plate in Claude's town
  bClaude: (s, f) => holder(s, f, "Indiana", HALL, "grin", CL, 1, Wn(4, "indiana", 2)),
  // ...in all 3 of its tries.
  b3of3: (s, f) => boardAll(s, f, CL3(f >= W(4, "3") ? [0, 1, 2] : []), CL, -1, W(4, "3"), []),
  // BYU didn't lose a home game all season...
  home: (s, f) => boardAll(s, f, HOME([...on(f, W(5, "home"), 0), ...on(f, W(5, "season"), 1)]), {}, 1, W(5, "home"), []),
  // ...and one of those wins was over Notre Dame.: the two plates
  hND: (s, f) => pair(s, f, ["BYU", "grin"], ["Notre Dame", "dazed"], HALL, {}, -1, W(5, "notre")),
  // Claude's case for Indiana:
  case: (s, f) => holder(s, f, "Indiana", AT.police, "smile", CL, 1, W(5, "indiana")),
  // it outscored its opponents by 228 points. BYU, by 156.
  margin: (s, f) => boardAll(s, f, MARGIN([...on(f, W(5, "228"), 0), ...on(f, W(5, "156"), 1)]), CL, -1, W(5, "228"), []),
  // And the score? Claude, GPT and Grok all wrote 27-24.
  score: (s, f) => boardAll(s, f, SCORE([...on(f, W(6, "claude"), 0), ...on(f, W(6, "gpt"), 1), ...on(f, W(6, "grok"), 2)]), {}, 1, W(6, "score"), []),
  // Across all 12 tries, that score came up 8 times.
  s9: (s, f) => boardAll(s, f, NINE(f >= W(6, "8") ? [1] : [0]), {}, -1, W(6, "8"), []),

  // ---------------- quarterfinals ----------------
  // Quarterfinals. Utah, Notre Dame and Georgia win...
  qf: (s, f) => boardAll(s, f, QF([...on(f, W(7, "utah"), 0), ...on(f, W(7, "notre"), 1), ...on(f, W(7, "georgia"), 2)]), {}, 1, W(7, "quarterfinals."), []),
  // ...in every bracket and every try.: the whole street
  qfAll: (s, f) => street(s, f, 1, "grin"),
  // The one split is the Rose Bowl.: the two plates
  rose: (s, f) => pair(s, f, ["Wake Forest", "set"], ["Texas", "set"], HALL, {}, -1, W(7, "rose")),
  // 3 AIs keep Wake Forest.
  rWake: (s, f) => boardAll(s, f, ROSE(f >= W(7, "keep") ? [0, 1, 2] : []), {}, 1, W(7, "keep"), []),
  // GPT takes Texas, 30-27.: Texas's plate in GPT's town
  rTex: (s, f) => holder(s, f, "Texas", AT.streets, "grin", GP, -1, W(7, "texas")),

  // ---------------- semifinals ----------------
  // Semifinals.
  sf: (s, f) => boardAll(s, f, SF(), {}, 1, W(8, "semifinals.")),
  // Georgia wins the Orange Bowl, 12 tries out of 12.: Georgia's plate
  sfGa: (s, f) => holder(s, f, "Georgia", AT.court, "grin", {}, -1, W(8, "12")),
  // The Sugar Bowl splits 2 and 2.: the two plates
  sugar: (s, f) => pair(s, f, ["Utah", "set"], ["Notre Dame", "set"], HALL, {}, 1, W(8, "splits")),
  // Claude and Grok take unbeaten Utah.
  sUtah: (s, f) => boardAll(s, f, SUGAR([...on(f, W(8, "claude"), 0), ...on(f, W(8, "grok"), 1)]), {}, -1, W(8, "utah"), []),
  // GPT and Gemini take Notre Dame.
  sND: (s, f) => boardAll(s, f, SUGAR([...on(f, Wn(8, "gpt", 1), 2), ...on(f, W(8, "gemini"), 3)]), {}, 1, W(8, "gpt"), []),
  // Gemini called that game nearly a coin flip.: its own words
  gem: (s, f) => boardAll(s, f, GEMQ1(f >= W(9, "coin") ? [0, 1] : []), GM, -1, W(9, "coin"), []),
  // Then it wrote that it picked no upsets.
  gNo: (s, f) => boardAll(s, f, GEMQ2(f >= W(9, "upsets.") ? [0, 1] : []), GM, 1, W(9, "no"), []),
  // Notre Dame is the 3 seed. Utah is the 2.: the top of the real bracket
  gSeeds: (s, f) => rows(s, f, realB([...on(f, W(9, "3"), 3), ...on(f, W(9, "utah"), 2)]), 1, 4, GM, -1, W(9, "3")),

  // ---------------- the title game ----------------
  // The title game, in Las Vegas.: the mayor holds up the cup
  fin: (s, f) => mayor(s, f, "cup", "smile", {}, 1, W(10, "vegas."), 0.93, 0.8),
  // Claude, GPT and Gemini all crown Georgia.
  fGa: (s, f) => boardAll(s, f, FINAL([...on(f, W(10, "claude"), 0), ...on(f, W(10, "gpt"), 1), ...on(f, W(10, "gemini"), 2)]), {}, -1, W(10, "crown"), []),
  // Grok is the only one that doesn't.: the town hall under Grok's banner
  fGrok: (s, f) => { const st = hall(s, f, "grok"); return { ...st, cam: kick(st.cam, f, W(10, "only"), 0.9) }; },
  // Its champion: Utah, 28-24 over Georgia.: Utah's plate beside the cup, in Grok's town
  fUtah: (s, f) => champ(s, f, "Utah", GK, 1, W(10, "utah")),
  // Its whole reason: "Utah best record."
  gkWhy: (s, f) => boardAll(s, f, GKQ(f >= W(11, "best") ? [0, 1] : []), GK, -1, W(11, "reason:"), []),
  // And across all 12 tries, that's the only time Utah won it.
  once: (s, f) => boardAll(s, f, CHAMPS(f >= W(11, "only") ? [0] : []), {}, 1, W(11, "only"), []),
  // Georgia won the other 11.: Georgia's plate beside the cup
  ga11: (s, f) => champ(s, f, "Georgia", {}, -1, W(11, "11")),

  // ---------------- how sure ----------------
  // How sure are they? Not very.: the whole street, from the other end
  sure: (s, f) => street(s, f, -1, "set"),
  // No official pick goes above 85 out of 100.
  s85: (s, f) => boardAll(s, f, SURE(f >= W(12, "85") ? [0] : []), {}, 1, W(12, "85"), []),
  // The title game? 55 to 65.
  s55: (s, f) => boardAll(s, f, SURE([1]), {}, -1, W(12, "55"), []),

  // ---------------- the close ----------------
  // The first game is Indiana at BYU, Friday, December 18.: the real first round
  lDate: (s, f) => boardAll(s, f, ROUND1([0]), {}, 1, W(13, "18."), []),
  // After every round, we'll score all 4.: each AI's banner in turn
  lScore: (s, f) => banners(s, f),
  // So... who's your champion?: the mayor with the cup
  end: (s, f) => shift(mayor(s, f, "cup", "smile", {}, -1, W(13, "champion?"), 0.93, 0.8)),
};

/** every shot is hand-held: a slow sway on top of its move; a shot that names no board shows the one of its part */
const swayed = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, sw = 0.0032 * Math.min(d, 60);
  const board = st.board ?? (st.town ? bk(st.town) : BLANK);
  return { ...st, board, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
// The camera travels from shot to shot instead of cutting. Over a shot's first TRAVEL frames the camera flies from where
// the shot before it ended to this shot's own move. Each AI's part opens with a dive: from high over the lawn, looking
// at the bracket board (whose header names the AI), down into the part's first shot.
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
  { key: "h-same", kind: "stamp", text: "27-24", f0: W(0, "score"), f1: B("hSame"), y: 24, rot: -4, bg: DARK, fg: "#ffffff", size: 140 },
  { key: "s-four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: Af("setup"), f1: B("setup"), y: 18.6 },
  { key: "j-pick", kind: "pill", text: "AI PICKS", sub: "every score is a pick, not a result", f0: Af("jSure"), f1: B("jSure"), y: 24.5, size: 96 },
  { key: "r1-4", kind: "stamp", text: "4 OF 4", f0: W(3, "all"), f1: B("r1"), y: 24, rot: -4, bg: DARK, fg: "#ffffff", size: 140 },
  { key: "b-cl", kind: "tag", text: "CLAUDE HAIKU 5.5", f0: Af("bClaude"), f1: B("b3of3"), y: 18.2, bg: AI_COL.claude },
  { key: "b-3", kind: "stamp", text: "3 OF 3", f0: W(4, "3") + 2, f1: B("b3of3"), y: 28, rot: -4, bg: AI_COL.claude, fg: "#ffffff", size: 140 },
  { key: "h-nd", kind: "pill", text: "28-24", sub: "BYU over Notre Dame, Oct 17", f0: W(5, "notre"), f1: B("hND"), y: 24.5, size: 104 },
  { key: "c-cl", kind: "tag", text: "CLAUDE HAIKU 5.5", f0: Af("case"), f1: B("margin"), y: 18.2, bg: AI_COL.claude },
  { key: "s-9", kind: "stamp", text: "8 OF 12", f0: W(6, "8"), f1: B("s9"), y: 28, rot: -4, bg: DARK, fg: "#ffffff", size: 130 },
  { key: "q-12", kind: "stamp", text: "12 OF 12", f0: W(7, "every"), f1: B("qfAll"), y: 24, rot: -4, bg: DARK, fg: "#ffffff", size: 130 },
  { key: "r-gpt", kind: "tag", text: "GPT-6.1 TERRA", f0: Af("rTex"), f1: B("rTex"), y: 18.2, bg: AI_COL.gpt },
  { key: "r-pill", kind: "pill", text: "30-27", sub: "GPT's pick: Texas", f0: W(7, "30-27."), f1: B("rTex"), y: 24.5, size: 104 },
  { key: "sf-12", kind: "stamp", text: "12 OF 12", f0: W(8, "12"), f1: B("sfGa"), y: 24, rot: -4, bg: DARK, fg: "#ffffff", size: 130 },
  { key: "g-gem", kind: "tag", text: "GEMINI 4 HYDROGEN", f0: Af("gem"), f1: B("gSeeds"), y: 18.2, bg: AI_COL.gemini },
  { key: "f-grok", kind: "tag", text: "GROK 4.7", f0: Af("fGrok"), f1: B("gkWhy"), y: 18.2, bg: AI_COL.grok },
  { key: "f-pill", kind: "pill", text: "28-24", sub: "Grok's final: Utah", f0: W(10, "28-24"), f1: B("fUtah"), y: 24.5, size: 104 },
  { key: "o-1", kind: "stamp", text: "1 OF 12", f0: W(11, "only"), f1: B("once"), y: 28, rot: -4, bg: RED, fg: "#ffffff", size: 130 },
  { key: "g-11", kind: "stamp", text: "11 OF 12", f0: W(11, "11."), f1: B("ga11"), y: 24, rot: -4, bg: DARK, fg: "#ffffff", size: 130 },
] as Item[]).filter((i) => i.f1 > i.f0)
  // every label fits the 1080 px frame with a margin, at its largest pop-in size
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
/** caption words that a label says at the same moment in the same place are left out of the captions: [first frame, end frame) */
export const CAPTION_MUTE: [number, number][] = [];
void expo; void t;
