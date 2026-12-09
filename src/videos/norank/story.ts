// "Four AIs pick the playoff with no rankings": the shots. Same town and format as the playoff bracket episode (camera
// travel, a dive at the start of each AI's part, a skin per AI). The board on the lawn past the streets depot holds a
// 12-team bracket, or a page of lines; the townsfolk carry the teams' plates. The pictures illustrate the four AIs' saved
// answers (experiments/runs/cfp-norank-1), the file they were given (experiments/cfp/season-2026-norank/data-pack.md) and
// the real committee's field, which they never saw (experiments/cfp/season-2026/data-pack.md, section 3); nothing a
// townsperson does is a claim of its own. The sources, line by line: claims.md.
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
  // 0: Last time, we gave 4 AIs the whole college football season, and the committee's rankings. Some of you said the rankings gave them the answer. So we deleted every ranking, and ran it again. This time, all 4 put the same team at number 1. And it isn't Georgia.
  ["hook", 0], ["hRank", W(0, "and") - 2], ["hSaid", W(0, "some") - 2], ["hDel", W(0, "so") - 2], ["hAgain", Wn(0, "and", 2) - 2], ["hSame", W(0, "this") - 2], ["hNot", Wn(0, "and", 3) - 2],
  // 1: Here's the setup. Same 4 AIs. Same 901 games. No committee ranking. No polls. No real bracket. In their place: every team's strength of schedule, and how each conference did against the others, counted straight from the scores.
  ["setup", A(1)], ["file", Wn(1, "same", 2) - 2], ["sNo", W(1, "no") - 2], ["sPolls", Wn(1, "no", 2) - 2], ["sBracket", Wn(1, "no", 3) - 2], ["sIn", W(1, "in") - 2], ["sConf", W(1, "and") - 2],
  // 2: Same job: build your own 12-team playoff. 3 tries each. You'll see each AI's first.
  ["job", A(2)], ["pick", W(2, "build") - 2], ["tries", W(2, "3") - 2], ["first", W(2, "you'll") - 2],
  // 3: Start at the top. The committee has Georgia at 1, and unbeaten Utah at 2. All 4 AIs flipped them. In 12 answers out of 12, Utah is the 1 seed, and Georgia is 2.
  ["top", A(3)], ["cGa", W(3, "committee") - 6], ["flip", W(3, "all") - 2], ["utah1", Wn(3, "utah", 2) - 2],
  // 4: Claude's reason: an undefeated record is the tiebreaker. And in the file, Utah's opponents won a little more often than Georgia's did.
  ["cWhy", A(4)], ["cSos", W(4, "and") - 2],
  // 5: Next, Indiana. The Big Ten champion. The committee made it the 9 seed, on the road. Without the rankings, every AI moved it up. All 12 answers give Indiana a home game, or a week off.
  ["ind", A(5)], ["ind9", W(5, "committee") - 6], ["indRoad", W(5, "on") - 2], ["indUp", W(5, "without") - 2], ["indAll", W(5, "all") - 2],
  // 6: And Texas. The committee's 5 seed, with 3 losses. No AI had Texas higher than sixth. Gemini put it tenth, all 3 times.
  ["tex", A(6)], ["tex6", W(6, "no") - 2], ["tex10", W(6, "gemini") - 2],
  // 7: Now the last spots, where they split. One place is saved for the best team from the smaller conferences. The committee gave it to Boise State. Gemini gave it to New Mexico instead. Its reason: a stronger schedule.
  ["last", A(7)], ["rule", W(7, "one") - 2], ["boise", W(7, "committee") - 6], ["gemini", W(7, "gemini") - 2], ["mWhy", W(7, "its") - 2],
  // 8: GPT took both, New Mexico and Boise State, and cut Iowa. It called that its closest decision.
  ["gpt", A(8)], ["pIowa", Wn(8, "and", 2) - 2], ["pClose", W(8, "it") - 2],
  // 9: Claude kept Boise State, added UTSA, and gave its last spot to Oregon. A team that went 8 and 4. Its reason: 5 wins over teams with winning records. That left out BYU, and Iowa.
  ["claude", A(9)], ["cOre", W(9, "and") - 2], ["cOre84", W(9, "team") - 6], ["cWins", Wn(9, "its", 2) - 2], ["cOut", Wn(9, "that", 2) - 2],
  // 10: Then, Grok. Grok put in 5 teams from the smaller conferences. Liberty is its 6 seed. To make room, it left out Texas, Tennessee, Miami, BYU and Texas Tech.
  ["grok", A(10)], ["k5", Wn(10, "grok", 2) - 2], ["kLib", W(10, "liberty") - 2], ["kOut", W(10, "to") - 2],
  // 11: It said Liberty had a good strength of schedule. The file says Liberty's opponents went 60 and 73. And on its next 2 tries, Grok picked 0 teams from the smaller conferences.
  ["kSaid", A(11)], ["kFile", W(11, "the") - 2], ["kNext", Wn(11, "and", 2) - 2], ["kZero", W(11, "grok") - 2],
  // 12: Now, all 12 answers. Not one has the committee's 12 teams. Alabama got in once. And the champion? Last time, 9 of 11 answers picked Georgia. This time, it's a split. Utah 6, Georgia 6.
  ["tNow", A(12)], ["tNot", W(12, "not") - 2], ["tAla", W(12, "alabama") - 2], ["tChamp", W(12, "and") - 2], ["tLast", W(12, "last") - 2], ["tSplit", W(12, "this") - 2], ["tSix", W(12, "utah") - 2],
  // 13: The real playoff starts December 18. So... who built the better bracket? The committee... or 4 AIs that never saw its rankings?
  ["lDate", A(13)], ["end", W(13, "so") - 2], ["endC", Wn(13, "the", 3) - 2], ["endAI", W(13, "or") - 2],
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

// ---------------- the brackets (each AI's own answer) and the board's pages ----------------
/** each AI's 12 teams as the video shows them, seeds 1 to 12: its first try (README rule written before the run; all four
 *  first tries were valid). claude: claude-haiku-5-5/try-1.json; gpt: gpt-6-1-terra/try-1.json; grok: grok-4-7/try-1.json;
 *  gemini: gemini-4-hydrogen/try-1.json (experiments/runs/cfp-norank-1) */
export const PICKS: Record<Town, string[]> = {
  claude: ["Utah", "Georgia", "Notre Dame", "Wake Forest", "Indiana", "Texas", "Boise State", "Texas Tech", "Miami", "Tennessee", "UTSA", "Oregon"],
  gpt: ["Utah", "Georgia", "Wake Forest", "Notre Dame", "Miami", "Texas Tech", "Indiana", "Texas", "BYU", "Tennessee", "New Mexico", "Boise State"],
  grok: ["Utah", "Georgia", "Indiana", "Wake Forest", "Notre Dame", "Liberty", "UTSA", "Boise State", "Jacksonville State", "New Mexico", "Iowa", "UCLA"],
  gemini: ["Utah", "Georgia", "Wake Forest", "Indiana", "Notre Dame", "Miami", "Texas Tech", "BYU", "Tennessee", "Texas", "Iowa", "New Mexico"],
};
/** Grok's second and third tries (grok-4-7/try-2.json, try-3.json) */
export const GROK2 = ["Utah", "Georgia", "Wake Forest", "Notre Dame", "Indiana", "Texas Tech", "Miami", "Texas", "Tennessee", "BYU", "UCLA", "Iowa"];
export const GROK3 = ["Utah", "Georgia", "Wake Forest", "Notre Dame", "Indiana", "Miami", "Texas Tech", "Texas", "Tennessee", "BYU", "USC", "Iowa"];
const NAVY = "#1c2a4a", DARKB = "#16121a";
/** an AI's bracket; the right-hand column compares each seed with the real committee's (which the AIs never saw) */
const bk = (t: Town, hi: number[] = []): BoardSpec => ({ kind: "bracket", key: t, title: TOWN[t].name + "'S BRACKET", col: TOWN[t].col, rows: PICKS[t], hi });
/** the real committee's seeds 1 to 12 (experiments/cfp/season-2026/data-pack.md, section 3) */
const realB = (hi: number[] = [], key = "real", title = "THE COMMITTEE"): BoardSpec => ({ kind: "bracket", key, title, col: NAVY, rows: COMMITTEE, hi, plain: true });
const BLANK: BoardSpec = { kind: "bracket", key: "blank", title: "YOUR PLAYOFF", col: DARKB, rows: Array(12).fill(""), plain: true };
/** the committee's ranking taken out of the file */
const GONE: BoardSpec = { kind: "bracket", key: "gone", title: "THE COMMITTEE", col: NAVY, rows: Array(12).fill(""), plain: true };
const tryB = (n: 1 | 2 | 3, hi: number[] = []): BoardSpec => ({ kind: "bracket", key: "grok" + n, title: "GROK: TRY " + n, col: TOWN.grok.col, rows: n === 1 ? PICKS.grok : n === 2 ? GROK2 : GROK3, hi });
const page = (key: string, title: string, lines: string[], hi: number[] = [], col = DARKB, small = false): BoardSpec => ({ kind: "page", key, title, col, lines, hi, small });
/** the file every AI was given (season-2026-norank/data-pack.md: 901 games, 138 FBS teams, no ranking, poll or real field) */
const FILE = (hi: number[] = []) => page("file", "THE FILE", ["901 GAMES", "NO COMMITTEE RANKING", "NO POLLS", "NO REAL BRACKET"], hi, DARKB, true);
/** what stands on every team's "schedule:" line in the file */
const SCHED = (hi: number[] = []) => page("sched", "EVERY TEAM'S SCHEDULE", ["OPPONENTS' RECORD", "THEIR OPPONENTS' RECORD", "RECORD V WINNING TEAMS"], hi, NAVY, true);
/** the file's section 3: each conference against all FBS teams outside it */
const CONF = (hi: number[] = []) => page("conf", "V EVERY OTHER CONFERENCE", ["SEC: 31-3", "BIG 12: 24-8", "BIG TEN: 31-11", "ACC: 20-19"], hi, NAVY);
/** how the run went (experiments/cfp/README.md, "The no-rankings question") */
const HOW = (hi: number[] = []) => page("how", "HOW IT RAN", ["SAME FILE", "3 TRIES PER AI", "SHOWN: FIRST TRY"], hi, DARKB, true);
const ONE = (hi: number[] = []) => page("one", "THE 1 SEED", ["CLAUDE: ?", "GPT: ?", "GROK: ?", "GEMINI: ?"], hi);
/** seed 1 in the 12 answers */
const SEED1 = (hi: number[] = []) => page("seed1", "THE 1 SEED, 12 ANSWERS", ["UTAH: 12", "GEORGIA: 0"], hi);
/** the file's schedule lines: Utah's opponents 79-54 (.594), Georgia's 78-55 (.586) */
const SOS = (hi: number[] = [], col = DARKB) => page("sos" + col, "OPPONENTS' RECORD", ["UTAH: 79-54", "GEORGIA: 78-55"], hi, col);
/** Indiana's seed: the committee's, then each AI's first try */
const INDS = (hi: number[] = []) => page("inds", "INDIANA'S SEED", ["COMMITTEE: 9", "CLAUDE: 5", "GPT: 7", "GROK: 3", "GEMINI: 4"], hi, NAVY, true);
/** Texas's seed: the committee's, then each AI's first try (Grok's first try leaves Texas out) */
const TEX = (hi: number[] = []) => page("tex", "TEXAS'S SEED", ["COMMITTEE: 5", "CLAUDE: 6", "GPT: 8", "GEMINI: 10", "GROK: OUT"], hi, NAVY, true);
/** the file's schedule lines: New Mexico's opponents 74-59 (.556), Boise State's 67-63 (.515) */
const NMBS = (hi: number[] = []) => page("nmbs", "OPPONENTS' RECORD", ["NEW MEXICO: 74-59", "BOISE STATE: 67-63"], hi, TOWN.gemini.col);
/** GPT's hardest_call (gpt-6-1-terra/try-1.json), its first sentence */
const CLOSE = (hi: number[] = []) => page("close", "GPT'S CLOSEST CALL", ["\"IOWA VERSUS", "BOISE STATE", "WAS CLOSEST.\""], hi, TOWN.gpt.col, true);
/** the file's schedule line for Oregon: 8-4, against winning FBS teams 5-3 */
const ORE = (hi: number[] = []) => page("ore", "OREGON, 8-4", ["V WINNING TEAMS", "5 WINS, 3 LOSSES"], hi, TOWN.claude.col);
/** Grok's line for Liberty (grok-4-7/try-1.json, seed 6) */
const LIBQ = (hi: number[] = []) => page("libq", "GROK ON LIBERTY", ["\"11-2 RECORD", "WITH GOOD SOS", "AS TOP G6\""], hi, TOWN.grok.col, true);
/** the file's schedule line for Liberty: opponents 60-73 (.451) */
const LIBF = (hi: number[] = [], n = 3) => page("libf" + n, "THE FILE ON LIBERTY", ["OPPONENTS' RECORD", "60-73", "A LOSING RECORD"].slice(0, n), hi, TOWN.grok.col);
/** teams from the Group of Six conferences in each of Grok's three answers */
const G6N = (hi: number[] = [], n = 3) => page("g6n" + n, "SMALL-CONFERENCE TEAMS", ["GROK, TRY 1: 5", "GROK, TRY 2: 0", "GROK, TRY 3: 0"].slice(0, n), hi, TOWN.grok.col);
/** counts over the 12 answers */
const ALL12 = (hi: number[] = []) => page("all12", "ALL 12 ANSWERS", ["THE COMMITTEE'S", "EXACT 12 TEAMS: 0"], hi);
const CHAMPS = (hi: number[] = []) => page("champs", "THE CHAMPION, 12 ANSWERS", ["UTAH: 6", "GEORGIA: 6"], hi);
/** the committee's seeds 5, 6 and 7, none of them in Grok's first try (records: the file) */
const NOT1 = (hi: number[] = []) => page("not1", "NOT IN GROK'S TRY 1", ["TEXAS, 10-3", "TENNESSEE, 10-2", "MIAMI, 11-2"], hi, TOWN.grok.col);
const FILEG = (hi: number[] = []) => page("fileg", "THE FILE", ["901 GAMES", "NO RANKINGS OF ANY KIND", "EVERY RESULT", "STRENGTH OF SCHEDULE"], hi, DARKB, true);
const FILEU = (hi: number[] = []) => page("fileu", "THE FILE", ["901 GAMES, EVERY SCORE", "NO POLLS", "NO COMMITTEE RANKING", "STRENGTH OF SCHEDULE"], hi, DARKB, true);
/** Grok's rules_note in its second try (grok-4-7/try-2.json), the part that gives the reason */
const Q2 = (hi: number[] = []) => page("q2", "GROK, TRY 2", ["\"THEIR LEAGUES", "RARELY BEAT", "POWER OPPONENTS.\""], hi, TOWN.grok.col, true);
/** the file's section 3: the six Group of Six conferences against power-four teams, added up (1-10, 0-10, 1-17, 1-9, 0-12, 0-15) */
const G6P = (hi: number[] = []) => page("g6p", "SMALL V POWER CONFERENCES", ["WINS: 3", "LOSSES: 73"], hi, TOWN.grok.col);
const ONE12 = (hi: number[] = []) => page("one12", "THE 1 SEED, 12 ANSWERS", ["CLAUDE: ? ? ?", "GPT: ? ? ?", "GROK: ? ? ?", "GEMINI: ? ? ?"], hi);
const SEED12 = (hi: number[] = []) => page("seed12", "ALL 12 ANSWERS", ["1 SEED: UTAH", "2 SEED: GEORGIA"], hi);
/** the file: Georgia's points for and against (549-170) */
const PTS = (hi: number[] = []) => page("pts", "GEORGIA'S POINTS", ["SCORED: 549", "ALLOWED: 170"], hi, TOWN.gemini.col);
/** the real first round (season-2026/data-pack.md section 3) */
const ROUND1 = page("round1", "REAL ROUND 1: DEC 18-19", ["INDIANA AT BYU", "IOWA AT TENNESSEE", "BOISE STATE AT TEXAS", "TEXAS TECH AT MIAMI"], [0], NAVY, true);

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
const CARRY: Record<string, string> = { "Alabama": "ash", "Boise State": "ivo", "Texas": "cora", "Utah": "ellis", "Georgia": "faye", "Notre Dame": "dewey", "Wake Forest": "hana", "Indiana": "briggs", "Iowa": "hana", "BYU": "dewey",
  "Oregon": "cora", "Liberty": "ash", "UTSA": "ash", "New Mexico": "gus", "Jacksonville State": "briggs", "Tennessee": "hana", "Miami": "dewey" };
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

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // ---------------- the hook ----------------
  // Last time, we gave 4 AIs the whole college football season...: the committee's 12 on the board, the town looking up
  hook: (s, f) => { const st = boardAll(s, f, realB(), {}, 1, -1, ["gus", "june", "ellis"]), c0 = bandShot(BRD.y0, TOP, 1, 1.06), c1 = bandShot(BRD.y0, TOP, -0.3, 1);
    return { ...st, cam: kick(move(c0, c1, f, 0, 40, smooth, 0), f, W(0, "4"), 0.8) }; },
  // ...and the committee's rankings.: the top of the committee's board
  hRank: (s, f) => rows(s, f, realB([1, 2, 3, 4]), 1, 4, {}, -1, W(0, "rankings")),
  // Some of you said the rankings gave them the answer.: the whole street
  hSaid: (s, f) => street(s, f, -1, "set"),
  // So we deleted every ranking...: the same board, empty
  hDel: (s, f) => boardAll(s, f, GONE, {}, 1, W(0, "deleted"), []),
  // ...and ran it again.: the town hall, each AI's banner in turn
  hAgain: (s, f) => banners(s, f),
  // This time, all 4 put the same team at number 1.: the four first seeds, not yet named
  hSame: (s, f) => boardAll(s, f, ONE(f >= W(0, "same") ? [0, 1, 2, 3] : []), {}, -1, W(0, "same"), []),
  // And it isn't Georgia.: Georgia's plate (seed 2 in all 12 answers)
  hNot: (s, f) => holder(s, f, "Georgia", AT.court, "dazed", {}, 1, W(0, "isn't"), 5.0),

  // ---------------- the set-up ----------------
  // Here's the setup. Same 4 AIs.: down the main street, everyone on their doorstep
  setup: (s, f) => street(s, f, -1),
  // Same 901 games.: the librarian with the season file
  file: fileShot,
  // No committee ranking.: what the file holds, and what it does not
  sNo: (s, f) => boardAll(s, f, FILE([1]), {}, 1, W(1, "committee"), []),
  // No polls.
  sPolls: (s, f) => boardAll(s, f, FILE([2]), {}, -1, W(1, "polls"), []),
  // No real bracket.
  sBracket: (s, f) => boardAll(s, f, FILE([3]), {}, 1, W(1, "real"), []),
  // In their place: every team's strength of schedule...: the three counts on a team's schedule line
  sIn: (s, f) => boardAll(s, f, SCHED(f >= W(1, "strength") ? [0, 1, 2] : []), {}, -1, W(1, "strength"), []),
  // ...and how each conference did against the others, counted straight from the scores.
  sConf: (s, f) => boardAll(s, f, CONF(f >= W(1, "counted") ? [0, 1, 2, 3] : []), {}, 1, W(1, "conference"), []),
  // Same job:: the mayor at the town hall door
  job: (s, f) => ({ light: "day", dof: 0.4, focus: head(AT.hall), people: [P("june", AT.hall, "smile", 0)], cam: deptCam(s, f, "hall", 1, W(2, "job")), subjects: [["June", head(AT.hall), 0.25]] }),
  // ...build your own 12-team playoff.: the empty board
  pick: (s, f) => boardAll(s, f, BLANK, {}, -1, W(2, "12-team")),
  // 3 tries each.
  tries: (s, f) => boardAll(s, f, HOW([1]), {}, 1, W(2, "3"), []),
  // You'll see each AI's first.
  first: (s, f) => boardAll(s, f, HOW([2]), {}, -1, W(2, "first"), []),

  // ---------------- the top two ----------------
  // Start at the top.: the committee's 12
  top: (s, f) => boardAll(s, f, realB(), {}, 1, W(3, "top")),
  // The committee has Georgia at 1, and unbeaten Utah at 2.
  cGa: (s, f) => rows(s, f, realB(f >= W(3, "unbeaten") ? [1, 2] : [1]), 1, 4, {}, -1, W(3, "georgia")),
  // All 4 AIs flipped them. In 12 answers out of 12...: the top of each AI's board in turn
  flip: (s, f) => { const [n, f0] = beat(s, f, 4), tw = ORDER[n]; return rows(s, f, bk(tw, [1, 2]), 1, 4, { town: tw }, 1, n ? f0 : W(3, "flipped")); },
  // ...Utah is the 1 seed, and Georgia is 2.: the two plates
  utah1: (s, f) => pair(s, f, ["Utah", "grin"], ["Georgia", "dazed"], HALL, {}, -1, Wn(3, "1", 2)),
  // Claude's reason: an undefeated record is the tiebreaker.: Utah's plate in Claude's town (13-0)
  cWhy: (s, f) => holder(s, f, "Utah", HALL, "smile", CL, 1, W(4, "undefeated")),
  // And in the file, Utah's opponents won a little more often than Georgia's did.
  cSos: (s, f) => boardAll(s, f, SOS(f >= W(4, "georgia's") ? [0, 1] : f >= W(4, "utah's") ? [0] : [], TOWN.claude.col), CL, -1, W(4, "utah's"), []),

  // ---------------- Indiana and Texas ----------------
  // Next, Indiana. The Big Ten champion.: Indiana's plate
  ind: (s, f) => holder(s, f, "Indiana", AT.police, "smile", {}, 1, W(5, "indiana")),
  // The committee made it the 9 seed...: the foot of the committee's board
  ind9: (s, f) => rows(s, f, realB([9]), 9, 12, {}, -1, W(5, "9")),
  // ...on the road.: the plate carried down the street
  indRoad: (s, f) => walk(s, f, "Indiana"),
  // Without the rankings, every AI moved it up.: Indiana's seed in each first try
  indUp: (s, f) => boardAll(s, f, INDS(f >= W(5, "every") ? [1, 2, 3, 4] : [0]), {}, 1, W(5, "every"), []),
  // All 12 answers give Indiana a home game, or a week off.: the plate again
  indAll: (s, f) => holder(s, f, "Indiana", AT.police, "grin", {}, -1, W(5, "home"), 5.0),
  // And Texas. The committee's 5 seed, with 3 losses.: Texas's plate
  tex: (s, f) => holder(s, f, "Texas", AT.streets, "smile", {}, 1, W(6, "texas")),
  // No AI had Texas higher than sixth.: Texas's seed in each first try
  tex6: (s, f) => boardAll(s, f, TEX(f >= W(6, "sixth") ? [1] : []), {}, -1, W(6, "sixth"), []),
  // Gemini put it tenth, all 3 times.: the foot of Gemini's board
  tex10: (s, f) => rows(s, f, bk("gemini", [10]), 9, 12, GM, 1, W(6, "tenth")),

  // ---------------- the last places ----------------
  // Now the last spots, where they split.: the foot of the committee's board
  last: (s, f) => rows(s, f, realB(), 9, 12, {}, 1, W(7, "split")),
  // One place is saved for the best team from the smaller conferences.: the mayor with the automatic place
  rule: (s, f) => mayor(s, f, "bid", "smile", {}, -1, W(7, "saved")),
  // The committee gave it to Boise State.: Boise State's plate (11-2, Pac-12 champion; the committee's seed 12)
  boise: (s, f) => holder(s, f, "Boise State", AT.school, "smile", {}, 1, W(7, "boise")),
  // Gemini gave it to New Mexico instead.: the dive lands on the foot of Gemini's board
  gemini: (s, f) => rows(s, f, bk("gemini", [12]), 9, 12, GM, 1, W(7, "new")),
  // Its reason: a stronger schedule.: the two schedule lines from the file
  mWhy: (s, f) => boardAll(s, f, NMBS(f >= W(7, "stronger") ? [0] : []), GM, -1, W(7, "stronger"), []),
  // GPT took both, New Mexico and Boise State...: the foot of GPT's board
  gpt: (s, f) => rows(s, f, bk("gpt", [11, 12]), 9, 12, GP, 1, W(8, "both")),
  // ...and cut Iowa.: Iowa's plate (the committee's seed 11)
  pIowa: (s, f) => holder(s, f, "Iowa", HALL, "dazed", GP, -1, W(8, "iowa")),
  // It called that its closest decision.: GPT's own words
  pClose: (s, f) => boardAll(s, f, CLOSE([0, 1, 2]), GP, 1, W(8, "closest"), []),
  // Claude kept Boise State, added UTSA...: Claude's board
  claude: (s, f) => boardAll(s, f, bk("claude", f >= W(9, "added") ? [7, 11] : [7]), CL, 1, W(9, "kept")),
  // ...and gave its last spot to Oregon.: the foot of the board
  cOre: (s, f) => rows(s, f, bk("claude", [12]), 9, 12, CL, -1, W(9, "oregon")),
  // A team that went 8 and 4.: Oregon's plate
  cOre84: (s, f) => holder(s, f, "Oregon", HALL, "smile", CL, 1, W(9, "8")),
  // Its reason: 5 wins over teams with winning records.: Oregon's schedule line from the file
  cWins: (s, f) => boardAll(s, f, ORE(f >= W(9, "5") ? [1] : []), CL, -1, W(9, "5"), []),
  // That left out BYU, and Iowa.: the two plates
  cOut: (s, f) => pair(s, f, ["BYU", "dazed"], ["Iowa", "dazed"], HALL, CL, 1, W(9, "byu")),

  // ---------------- Grok 4.7 ----------------
  // Then, Grok.: the dive lands on Grok's board
  grok: (s, f) => boardAll(s, f, bk("grok"), GK, 1, W(10, "grok")),
  // Grok put in 5 teams from the smaller conferences.: seeds 6 to 10
  k5: (s, f) => rows(s, f, bk("grok", f >= W(10, "5") ? [6, 7, 8, 9, 10] : []), 6, 10, GK, -1, W(10, "5")),
  // Liberty is its 6 seed.: Liberty's plate
  kLib: (s, f) => holder(s, f, "Liberty", HALL, "grin", GK, 1, W(10, "6")),
  // To make room, it left out Texas, Tennessee, Miami, BYU and Texas Tech.: the committee's 12, each one marked as it is named
  kOut: (s, f) => { const on = (w: number, seed: number) => (f >= w ? [seed] : []);
    return boardAll(s, f, realB([...on(W(10, "texas"), 5), ...on(W(10, "tennessee"), 6), ...on(W(10, "miami"), 7), ...on(W(10, "byu"), 8), ...on(Wn(10, "texas", 2), 10)], "out", "LEFT OUT BY GROK"), GK, -1, W(10, "texas")); },
  // It said Liberty had a good strength of schedule.: Grok's own words
  kSaid: (s, f) => boardAll(s, f, LIBQ([1]), GK, 1, W(11, "good"), []),
  // The file says Liberty's opponents went 60 and 73.
  kFile: (s, f) => boardAll(s, f, LIBF(f >= W(11, "60") ? [1] : [], 2), GK, -1, W(11, "60"), []),
  // And on its next 2 tries...: Grok's second board, then its third
  kNext: (s, f) => { const [n, f0] = beat(s, f, 2); return boardAll(s, f, tryB(n ? 3 : 2), GK, 1, n ? f0 : W(11, "next"), []); },
  // ...Grok picked 0 teams from the smaller conferences.
  kZero: (s, f) => boardAll(s, f, G6N(f >= W(11, "0") ? [1, 2] : []), GK, -1, W(11, "0"), []),

  // ---------------- all twelve answers ----------------
  // Now, all 12 answers.: the whole street, from the other end
  tNow: (s, f) => street(s, f, 1, "set"),
  // Not one has the committee's 12 teams.
  tNot: (s, f) => boardAll(s, f, ALL12(f >= W(12, "committee's") ? [0, 1] : []), {}, 1, W(12, "not"), []),
  // Alabama got in once.: Alabama's plate (Claude's third try, seed 11)
  tAla: (s, f) => holder(s, f, "Alabama", AT.fire, "smile", {}, -1, W(12, "once")),
  // And the champion?: the cup
  tChamp: (s, f) => mayor(s, f, "cup", "smile", {}, 1, W(12, "champion"), 0.93, 0.8),
  // Last time, 9 of 11 answers picked Georgia.: Georgia's plate beside the cup
  tLast: (s, f) => champ(s, f, "Georgia", {}, -1, W(12, "9")),
  // This time, it's a split.
  tSplit: (s, f) => boardAll(s, f, CHAMPS(f >= W(12, "split") ? [0, 1] : []), {}, 1, W(12, "split"), []),
  // Utah 6, Georgia 6.: the two plates
  tSix: (s, f) => pair(s, f, ["Utah", "grin"], ["Georgia", "grin"], HALL, {}, -1, W(12, "6")),

  // ---------------- the close ----------------
  // The real playoff starts December 18.: the real first round
  lDate: (s, f) => boardAll(s, f, ROUND1, {}, -1, W(13, "18"), []),
  // So... who built the better bracket?: the empty board
  end: (s, f) => boardAll(s, f, BLANK, {}, 1, W(13, "better")),
  // The committee...: the top of its board
  endC: (s, f) => rows(s, f, realB(), 1, 4, {}, -1, W(13, "committee")),
  // ...or 4 AIs that never saw its rankings?: Utah's plate at its carrier's own door (seed 1 in all 12 answers)
  endAI: (s, f) => shift(holder(s, f, "Utah", AT.market, "grin", {}, -1, W(13, "4"), 5.2)),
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
const SECTION = new Set<string>(["gemini", "gpt", "claude", "grok"]);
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
  { key: "h-del", kind: "stamp", text: "DELETED", f0: W(0, "deleted") + 2, f1: B("hDel"), y: 36, rot: -5, bg: RED, fg: "#ffffff", size: 130 },
  { key: "four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: Af("hAgain"), f1: B("hAgain"), y: 18.6 },
  { key: "h-not", kind: "stamp", text: "NOT NO. 1", f0: W(0, "isn't"), f1: B("hNot"), y: 24, rot: -4, bg: RED, fg: "#ffffff", size: 120 },
  { key: "s-four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: W(1, "4"), f1: B("setup"), y: 18.6 },
  { key: "u-12", kind: "pill", text: "12 OF 12", sub: "Utah 1, Georgia 2", f0: Wn(3, "1", 2), f1: B("utah1"), y: 24.5, size: 96 },
  { key: "c-utah", kind: "pill", text: "13-0", sub: "the only unbeaten team", f0: W(4, "undefeated"), f1: B("cWhy"), y: 24.5, size: 96 },
  { key: "i-big", kind: "pill", text: "11-2, BIG TEN CHAMPION", f0: W(5, "big"), f1: B("ind"), y: 24.5, size: 62 },
  { key: "i-all", kind: "pill", text: "SEEDS 3 TO 7", sub: "in all 12 answers", f0: W(5, "home"), f1: B("indAll"), y: 24.5, size: 90 },
  { key: "x-tex", kind: "pill", text: "10-3", sub: "the committee's 5 seed", f0: W(6, "5"), f1: B("tex"), y: 24.5, size: 96 },
  { key: "b-boise", kind: "pill", text: "11-2, PAC-12 CHAMPION", f0: W(7, "boise"), f1: B("boise"), y: 24.5, size: 62 },
  // whose answer is on screen
  { key: "t-claude0", kind: "tag", text: "CLAUDE HAIKU 5.5", f0: Af("cWhy"), f1: B("cSos"), y: 18.2, bg: AI_COL.claude },
  { key: "t-gemini0", kind: "tag", text: "GEMINI 4 HYDROGEN", f0: Af("tex10"), f1: B("tex10"), y: 18.2, bg: AI_COL.gemini },
  { key: "t-gemini", kind: "tag", text: "GEMINI 4 HYDROGEN", f0: Af("gemini"), f1: B("mWhy"), y: 18.2, bg: AI_COL.gemini },
  { key: "t-gpt", kind: "tag", text: "GPT-6.1 TERRA", f0: Af("gpt"), f1: B("pClose"), y: 18.2, bg: AI_COL.gpt },
  { key: "t-claude", kind: "tag", text: "CLAUDE HAIKU 5.5", f0: Af("claude"), f1: B("cOut"), y: 18.2, bg: AI_COL.claude },
  { key: "t-grok", kind: "tag", text: "GROK 4.7", f0: Af("grok"), f1: B("kZero"), y: 18.2, bg: AI_COL.grok },
  { key: "p-out", kind: "stamp", text: "OUT", f0: W(8, "iowa") + 2, f1: B("pIowa"), y: 23, rot: -4, bg: RED, fg: "#ffffff", size: 150 },
  { key: "c-ore", kind: "pill", text: "8-4", sub: "Claude's 12 seed", f0: W(9, "8"), f1: B("cOre84"), y: 24.5, size: 96 },
  { key: "c-out", kind: "stamp", text: "OUT", f0: W(9, "byu") + 2, f1: B("cOut"), y: 23, rot: -4, bg: RED, fg: "#ffffff", size: 150 },
  { key: "k-lib", kind: "pill", text: "11-2", sub: "Grok's 6 seed", f0: W(10, "6"), f1: B("kLib"), y: 24.5, size: 96 },
  { key: "a-once", kind: "pill", text: "1 OF 12", sub: "Claude's third try", f0: W(12, "once"), f1: B("tAla"), y: 24.5, size: 90 },
  { key: "g-last", kind: "pill", text: "9 OF 11", sub: "last time: Georgia", f0: W(12, "9"), f1: B("tLast"), y: 24.5, size: 96 },
  { key: "g-six", kind: "pill", text: "6 - 6", sub: "the AIs' champion: Utah or Georgia", f0: W(12, "6"), f1: B("tSix"), y: 24.5, size: 104 },
  { key: "e-four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: W(13, "4"), f1: TOTAL, y: 18.6 },
] as Item[]).filter((i) => i.f1 > i.f0)
  // every label fits the 1080 px frame with a margin, at its largest pop-in size
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
/** caption words that a label says at the same moment in the same place are left out of the captions: [first frame, end frame) */
export const CAPTION_MUTE: [number, number][] = [];
void expo; void t;
