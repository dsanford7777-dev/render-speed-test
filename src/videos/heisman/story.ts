// "4 AIs pick the Heisman": the shots. Same town and format as the playoff episodes (camera travel, a dive at the start
// of each AI's part, a skin per AI). The board on the lawn past the streets depot holds a ballot (four players, big) or a
// page of lines; the townsfolk carry the players' plates (a last name on the team's colour: no photos, no logos).
// The pictures illustrate the four AIs' saved answers (experiments/runs/heisman-1; validity: recheck.json) and the two
// data packs (experiments/cfp/heisman-2026); nothing a townsperson does is a claim of its own. No pick here is a real
// result: the real winner is announced Dec 12, 2026. The sources, line by line: claims.md.
import { Expr } from "../bridge/toon";
import { V3, FPS, FZ, DEPTS, Dept, AGENT, home, BRD } from "./place";
import { Town, TOWN, BoardSpec, FINALISTS } from "./spaint";
import { SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
const A = (seg: number) => (seg === 0 ? 0 : Math.round(SEG_TIMES[seg][0] * FPS) - 2);
const W = (seg: number, w: string) => wordAt(seg, w);
const norm = (s: string) => s.toLowerCase().replace(/[^\w]/g, "");
/** onset of the n-th (1-based) match of w in a segment */
const Wn = (seg: number, w: string, n: number) => { const ws = words().filter((x) => x.seg === seg && norm(x.w) === norm(w)); const hit = ws[n - 1] ?? ws[ws.length - 1]; return hit ? Math.round(hit.s * FPS) : W(seg, w); };
const CUTS: [string, number][] = [
  // 0: The Heisman Trophy is handed out Saturday night. The betting favorite is Ohio State receiver Jeremiah Smith. So we gave 4 AIs nothing but the stats, and asked who should win. Not one of them picked him.
  ["hook", 0], ["hFav", Wn(0, "the", 2) - 2], ["hAIs", W(0, "so") - 2], ["hStats", W(0, "nothing") - 2], ["hNone", W(0, "not") - 2],
  // 1: Here's the setup. Question 1 is blind. Every AI gets the same file: the season stats of 262 players, and each team's record. No polls. No rankings. No betting odds. And no list of finalists. The job: name your own top 4.
  ["setup", A(1)], ["q1", W(1, "question") - 2], ["file", W(1, "every") - 2], ["stats", W(1, "season") - 5], ["recs", W(1, "and") - 2], ["noA", Wn(1, "no", 1) - 2], ["noB", Wn(1, "no", 3) - 2], ["job", W(1, "job") - 6],
  // 2: Question 2, in a fresh chat: here are the 4 real finalists, and every game they played. Who wins? We asked each question 3 times. You'll see each AI's first answer.
  ["q2", A(2)], ["q2b", W(2, "here") - 2], ["q2c", W(2, "who") - 2], ["q2d", W(2, "we") - 2], ["q2e", W(2, "you'll") - 2],
  // 3: The real finalists: Jeremiah Smith. Utah quarterback Devon Dampier. Miami quarterback Darian Mensah. And Wake Forest quarterback Gio Lopez.
  ["real", A(3)], ["fSmith", W(3, "jeremiah") - 2], ["fDamp", W(3, "utah") - 2], ["fMens", W(3, "miami") - 2], ["fLopez", W(3, "and") - 2],
  // 4: Question 1. GPT was the only AI to put Smith on its ballot. Dampier first. Mensah second. Smith third. Its fourth pick: Duke running back Nate Sheppard, who scored 25 touchdowns.
  ["gpt", A(4)], ["pList", W(4, "dampier") - 2], ["pShep", Wn(4, "its", 2) - 2], ["pShep2", W(4, "who") - 2],
  // 5: Claude also had Dampier first. Its reason: 45 total touchdowns, for a team that went 13 and 0. Mensah second. And third, a player who isn't a finalist at all: Georgia quarterback Gunner Stockton.
  ["claude", A(5)], ["cWhy", W(5, "its") - 2], ["cWhy2", W(5, "for") - 2], ["cMens", W(5, "mensah") - 2], ["cThird", Wn(5, "and", 2) - 2], ["cStock", W(5, "georgia") - 2],
  // 6: Gemini put Mensah first. Its reason: turnovers. Dampier gave the ball away 12 times. Mensah, 4. Stockton made Gemini's ballot too.
  ["gemini", A(6)], ["mWhy", W(6, "its") - 2], ["mTurn", W(6, "dampier") - 2], ["mStock", W(6, "stockton") - 2],
  // 7: Grok picked 4 quarterbacks. Mensah, Arizona's Noah Fifita, Dampier, and Stockton again.
  ["grok", A(7)], ["kList", W(7, "mensah") - 2],
  // 8: Now count every answer. 2 of Grok's were thrown out for naming the same player twice. That leaves 10 ballots. Gunner Stockton, who is not a finalist, is on 7 of them. Jeremiah Smith, the favorite, is on 3. All 3 are GPT's.
  ["tNow", A(8)], ["tGrok", W(8, "2") - 2], ["tTen", W(8, "that") - 2], ["tStock", W(8, "gunner") - 2], ["tSmith", W(8, "jeremiah") - 2], ["tGpt", W(8, "all") + 8],
  // 9: Question 2. Now each AI sees the 4 real finalists, game by game. 3 of the 4 picked Devon Dampier. And all 3 named the same game as his best: the Big 12 title game. 401 yards passing. 4 touchdown passes. And a one-point win over Texas Tech.
  ["two", A(9)], ["twoB", W(9, "now") - 2], ["three", W(9, "3") - 2], ["game", W(9, "and") - 2], ["g401", W(9, "401") - 2], ["gWin", Wn(9, "and", 2) - 2],
  // 10: Claude picked Darian Mensah. Its case: 36 touchdown passes, and only 4 interceptions. But we asked Claude 2 more times. Both times, it said Dampier.
  ["cPick", A(10)], ["cCase", W(10, "its") - 2], ["cAgain", W(10, "but") - 2],
  // 11: So, blind, Gemini and Grok had Mensah first. Once they saw the games, both switched to Dampier. Claude went the other way.
  ["fBlind", A(11)], ["fSeen", W(11, "once") - 2], ["fClaude", W(11, "claude") - 2],
  // 12: And Jeremiah Smith? 94 catches. 1,572 yards. 20 touchdowns. 3 AIs still ranked him last of the 4. All 3 gave the same reason: Ohio State went 8 and 4. Only GPT had him higher. Third.
  ["sSmith", A(12)], ["sNums", W(12, "94") - 2], ["sLast", W(12, "3") - 2], ["sWhy", W(12, "all") - 2], ["sGpt", W(12, "only") - 2],
  // 13: Across all 12 answers to question 2, Dampier won 10. Mensah, 2. Smith, 0. He finished last in 11 of the 12.
  ["aAll", A(13)], ["aMens", W(13, "mensah") - 2], ["aLast", W(13, "he") - 2],
  // 14: The real winner is announced Saturday night. So... are the AIs right about Devon Dampier? Or does Jeremiah Smith win it anyway?
  ["lDate", A(14)], ["end", W(14, "so") - 2], ["endSm", W(14, "or") - 2],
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

// ---------------- the ballots (each AI's own first answer) and the board's pages ----------------
/** question 1, blind: each AI's top four, in its order, as the video shows them: its first answer (all four first answers
 *  are valid in recheck.json). <model>/open-try-1.json, field top_four */
export const OPEN: Record<Town, string[]> = {
  claude: ["Dampier", "Mensah", "Stockton", "Lopez"], gpt: ["Dampier", "Mensah", "Smith", "Sheppard"],
  grok: ["Mensah", "Fifita", "Dampier", "Stockton"], gemini: ["Mensah", "Dampier", "Lopez", "Stockton"],
};
/** question 2, the four real finalists: each AI's ranking in its first answer. <model>/finalists-try-1.json, field ranking */
export const FIN: Record<Town, string[]> = {
  claude: ["Mensah", "Dampier", "Lopez", "Smith"], gpt: ["Dampier", "Mensah", "Smith", "Lopez"],
  grok: ["Dampier", "Lopez", "Mensah", "Smith"], gemini: ["Dampier", "Mensah", "Lopez", "Smith"],
};
const NAVY = "#1c2a4a", DARKB = "#16121a";
/** an AI's blind ballot; every row says whether that player is one of the four real finalists */
const ob = (t: Town, hi: number[] = []): BoardSpec => ({ kind: "ballot", key: t + "-open", title: TOWN[t].name + "'S TOP 4, BLIND", col: TOWN[t].col, rows: OPEN[t], hi, marks: true });
/** an AI's ranking of the four real finalists */
const fb = (t: Town, hi: number[] = []): BoardSpec => ({ kind: "ballot", key: t + "-fin", title: TOWN[t].name + " RANKS THE 4", col: TOWN[t].col, rows: FIN[t], hi });
const BLANK: BoardSpec = { kind: "ballot", key: "blank", title: "YOUR TOP 4", col: DARKB, rows: ["", "", "", ""] };
/** the four real finalists (finalists.json), a list and not a ranking */
const REAL = (hi: number[] = []): BoardSpec => ({ kind: "ballot", key: "real", title: "THE 4 REAL FINALISTS", col: NAVY, rows: FINALISTS, hi, bare: true });
const page = (key: string, title: string, lines: string[], hi: number[] = [], col = DARKB, small = false): BoardSpec => ({ kind: "page", key, title, col, lines, hi, small });
/** question 1 (prompt-heisman-open.md) */
const Q1 = (hi: number[] = []) => page("q1", "QUESTION 1", ["BLIND", "NAME YOUR OWN", "TOP 4"], hi);
/** the file of question 1 (heisman-2026/data-pack.md: 262 players' season statistics, each with his team's conference and record) */
const FILE = (hi: number[] = []) => page("file", "THE FILE", ["262 PLAYERS", "SEASON STATS", "TEAM RECORDS"], hi);
/** what the file leaves out (README-heisman.md; the prompt says so too) */
const NOTIN = (hi: number[] = []) => page("notin", "NOT IN THE FILE", ["POLLS", "RANKINGS", "BETTING ODDS", "THE FINALISTS"], hi);
/** question 2 (prompt-heisman-finalists.md + finalists-pack.md), a fresh call */
const Q2 = (hi: number[] = []) => page("q2", "QUESTION 2", ["A FRESH CHAT", "THE 4 FINALISTS", "EVERY GAME", "WHO WINS?"], hi, NAVY);
/** how the run went (README-heisman.md: three tries per question; the first answer is the one shown) */
const HOW = (hi: number[] = []) => page("how", "HOW IT RAN", ["EACH QUESTION", "ASKED 3 TIMES", "SHOWN: FIRST ANSWER"], hi, DARKB, true);
/** Claude's reason for Dampier first (claude-haiku-5-5/open-try-1.json: "13-0 record ... Forty-five total TDs") */
const CWHY = (hi: number[] = []) => page("cwhy", "CLAUDE'S REASON", ["DAMPIER", "45 TOTAL TDS", "UTAH WENT 13-0"], hi, TOWN.claude.col);
/** Gemini's reason for Mensah first (gemini-4-hydrogen/open-try-1.json, winner_case; the numbers are players.csv's:
 *  Dampier 9 interceptions + 3 fumbles lost, Mensah 4 interceptions + 0 fumbles lost) */
const TURN = (hi: number[] = []) => page("turn", "TURNOVERS", ["DAMPIER: 12", "9 INT + 3 FUMBLES", "MENSAH: 4", "4 INT + 0 FUMBLES"], hi, TOWN.gemini.col, true);
/** the 12 blind answers (recheck.json: 10 valid; grok-4-7 open tries 2 and 3 name a top-four player again as "next two out") */
const VALID = (hi: number[] = []) => page("valid", "12 BLIND BALLOTS", ["COUNTED: 10", "THROWN OUT: 2", "GROK: A NAME TWICE"], hi, DARKB, true);
/** on how many of the 10 valid blind ballots Smith is in the top four, by AI (Grok: one valid ballot) */
const SMITH3 = (hi: number[] = []) => page("smith3", "SMITH IN THE TOP 4", ["GPT: 3 OF 3", "CLAUDE: 0 OF 3", "GEMINI: 0 OF 3", "GROK: 0 OF 1"], hi, DARKB, true);
/** the game three AIs named as Dampier's best (gamelogs.csv, 2026-12-04: Utah 34, Texas Tech 33; 401 passing yards, 4 touchdown passes) */
const GAME = (hi: number[] = []) => page("game", "DAMPIER'S BEST GAME", ["BIG 12 TITLE GAME", "VS TEXAS TECH", "401 PASSING YARDS", "4 TD PASSES"], hi, NAVY, true);
/** Claude's three answers to question 2 (claude-haiku-5-5/finalists-try-1.json to -3.json, field winner) */
const CL3 = (hi: number[] = []) => page("cl3", "CLAUDE, 3 ANSWERS", ["1: MENSAH", "2: DAMPIER", "3: DAMPIER"], hi, TOWN.claude.col);
/** Smith's season (players.csv) */
const SMITH = (hi: number[] = []) => page("smith", "JEREMIAH SMITH", ["94 CATCHES", "1,572 YARDS", "20 TOUCHDOWNS"], hi, "#bb0000");
/** counts over the 12 answers to question 2 (all valid) */
const TALLY2 = (hi: number[] = []) => page("tally2", "QUESTION 2: 12 ANSWERS", ["DAMPIER WON: 10", "MENSAH WON: 2", "SMITH WON: 0", "SMITH LAST: 11"], hi, DARKB, true);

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
/** who carries which plate (the same person every time) */
const CARRY: Record<string, string> = { "Smith": "briggs", "Ohio State": "briggs", "Georgia": "faye", "Dampier": "ellis", "Mensah": "ash", "Lopez": "hana", "Stockton": "faye", "Sheppard": "ivo", "Fifita": "gus" };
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

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // ---------------- the hook ----------------
  // The Heisman Trophy is handed out Saturday night.: the mayor with a plain gold cup
  hook: (s, f) => { const st = mayor(s, f, "cup", "smile", {}, 1, -1, 0.93, 0.8), p = HALL; return { ...st, cam: kick(move({ pos: add(p, 0.6, 1.4, -5.6), look: add(p, 0, 1.2, 0), fov: 46, roll: 0.04 }, { pos: add(p, 0.3, 1.35, -4.4), look: add(p, 0, 1.2, 0), fov: 44, roll: 0.03 }, f, 0, 40, smooth, 0), f, W(0, "saturday"), 0.8) }; },
  // The betting favorite is Ohio State receiver Jeremiah Smith.: Smith's plate
  hFav: (s, f) => holder(s, f, "Smith", DOORP("Smith"), "smile", {}, -1, W(0, "jeremiah")),
  // So we gave 4 AIs...: the town hall, each AI's banner in turn
  hAIs: (s, f) => banners(s, f),
  // ...nothing but the stats, and asked who should win.: the librarian with the season file
  hStats: (s, f) => filer(s, f, 1, W(0, "stats")),
  // Not one of them picked him.: Smith's plate again (no answer of the 24 has him first)
  hNone: (s, f) => holder(s, f, "Smith", DOORP("Smith"), "dazed", {}, 1, W(0, "one"), 5.2),

  // ---------------- the set-up ----------------
  // Here's the setup.: down the main street, everyone on their doorstep
  setup: (s, f) => street(s, f, -1),
  // Question 1 is blind.
  q1: (s, f) => boardAll(s, f, Q1(f >= W(1, "blind") ? [0] : []), {}, 1, W(1, "blind"), []),
  // Every AI gets the same file:
  file: (s, f) => filer(s, f, -1, W(1, "file")),
  // ...the season stats of 262 players...: what is in the file, on the board
  stats: (s, f) => boardAll(s, f, FILE(f >= W(1, "262") ? [0, 1] : [1]), {}, 1, W(1, "262"), []),
  // ...and each team's record.
  recs: (s, f) => boardAll(s, f, FILE([2]), {}, -1, W(1, "record"), []),
  // No polls. No rankings.
  noA: (s, f) => boardAll(s, f, NOTIN(f >= Wn(1, "no", 2) ? [1] : [0]), {}, 1, Wn(1, "no", 2), []),
  // No betting odds. And no list of finalists.
  noB: (s, f) => boardAll(s, f, NOTIN(f >= Wn(1, "no", 4) ? [3] : [2]), {}, -1, Wn(1, "no", 4), []),
  // The job: name your own top 4.: the empty ballot, the town looking up at it
  job: (s, f) => boardAll(s, f, BLANK, {}, 1, W(1, "top")),
  // Question 2, in a fresh chat:
  q2: (s, f) => boardAll(s, f, Q2(f >= W(2, "fresh") ? [0] : []), {}, -1, W(2, "fresh"), []),
  // ...here are the 4 real finalists, and every game they played.
  q2b: (s, f) => boardAll(s, f, Q2(f >= W(2, "every") ? [2] : [1]), {}, 1, W(2, "every"), []),
  // Who wins?: the cup
  q2c: (s, f) => mayor(s, f, "cup", "set", {}, -1, W(2, "wins"), 0.93, 0.8),
  // We asked each question 3 times.: the town hall, each AI's banner in turn
  q2d: (s, f) => banners(s, f),
  // You'll see each AI's first answer.
  q2e: (s, f) => boardAll(s, f, HOW([2]), {}, 1, W(2, "first"), []),

  // ---------------- the real finalists ----------------
  // The real finalists:: the four names
  real: (s, f) => boardAll(s, f, REAL(), {}, 1, W(3, "finalists")),
  // Jeremiah Smith.
  fSmith: (s, f) => holder(s, f, "Smith", DOORP("Smith"), "smile", {}, -1, W(3, "smith")),
  // Utah quarterback Devon Dampier.
  fDamp: (s, f) => holder(s, f, "Dampier", DOORP("Dampier"), "smile", {}, 1, W(3, "dampier")),
  // Miami quarterback Darian Mensah.
  fMens: (s, f) => holder(s, f, "Mensah", DOORP("Mensah"), "smile", {}, -1, W(3, "mensah")),
  // And Wake Forest quarterback Gio Lopez.
  fLopez: (s, f) => holder(s, f, "Lopez", DOORP("Lopez"), "smile", {}, 1, W(3, "lopez")),

  // ---------------- question 1, blind: GPT-6.1 Terra ----------------
  // Question 1. GPT was the only AI to put Smith on its ballot.: the dive lands on GPT's ballot
  gpt: (s, f) => boardAll(s, f, ob("gpt", f >= W(4, "smith") ? [3] : []), GP, 1, W(4, "smith")),
  // Dampier first. Mensah second. Smith third.
  pList: (s, f) => boardAll(s, f, ob("gpt", [f >= Wn(4, "smith", 2) ? 3 : f >= W(4, "mensah") ? 2 : 1]), GP, -1, f >= Wn(4, "smith", 2) ? Wn(4, "smith", 2) : f >= W(4, "mensah") ? W(4, "mensah") : W(4, "dampier")),
  // Its fourth pick: Duke running back Nate Sheppard, who scored 25 touchdowns.
  pShep: (s, f) => holder(s, f, "Sheppard", HALL, "smile", GP, 1, W(4, "nate")),
  pShep2: (s, f) => holder(s, f, "Sheppard", HALL, "grin", GP, -1, W(4, "25"), 5.0),

  // ---------------- Claude Haiku 5.5 ----------------
  // Claude also had Dampier first.
  claude: (s, f) => boardAll(s, f, ob("claude", f >= W(5, "dampier") ? [1] : []), CL, 1, W(5, "dampier")),
  // Its reason: 45 total touchdowns, for a team that went 13 and 0.
  cWhy: (s, f) => boardAll(s, f, CWHY(f >= W(5, "45") ? [1] : [0]), CL, -1, W(5, "45"), []),
  cWhy2: (s, f) => boardAll(s, f, CWHY([2]), CL, 1, W(5, "13"), []),
  // Mensah second.
  cMens: (s, f) => boardAll(s, f, ob("claude", [2]), CL, 1, W(5, "mensah")),
  // And third, a player who isn't a finalist at all: Georgia quarterback Gunner Stockton.
  cThird: (s, f) => boardAll(s, f, ob("claude", [3]), CL, -1, W(5, "isn't")),
  cStock: (s, f) => holder(s, f, "Stockton", HALL, "smile", CL, 1, W(5, "gunner")),

  // ---------------- Gemini 4 Hydrogen ----------------
  // Gemini put Mensah first.
  gemini: (s, f) => boardAll(s, f, ob("gemini", f >= W(6, "mensah") ? [1] : []), GM, 1, W(6, "mensah")),
  // Its reason: turnovers. Dampier gave the ball away 12 times. Mensah, 4.
  mWhy: (s, f) => boardAll(s, f, TURN([]), GM, -1, W(6, "turnovers"), []),
  mTurn: (s, f) => boardAll(s, f, TURN(f >= Wn(6, "mensah", 2) ? [2, 3] : f >= W(6, "12") ? [0, 1] : []), GM, 1, f >= Wn(6, "mensah", 2) ? Wn(6, "mensah", 2) : W(6, "12"), []),
  // Stockton made Gemini's ballot too.
  mStock: (s, f) => boardAll(s, f, ob("gemini", [4]), GM, 1, W(6, "stockton")),

  // ---------------- Grok 4.7 ----------------
  // Grok picked 4 quarterbacks.
  grok: (s, f) => boardAll(s, f, ob("grok"), GK, 1, W(7, "4")),
  // Mensah, Arizona's Noah Fifita, Dampier, and Stockton again.
  kList: (s, f) => { const at = [W(7, "mensah"), W(7, "arizona's"), W(7, "dampier"), W(7, "stockton")], n = at.filter((x) => f >= x).length || 1; return boardAll(s, f, ob("grok", [n]), GK, -1, at[n - 1]); },

  // ---------------- every blind answer ----------------
  // Now count every answer.: the whole street
  tNow: (s, f) => street(s, f, -1, "set"),
  // 2 of Grok's were thrown out for naming the same player twice.
  tGrok: (s, f) => boardAll(s, f, VALID(f >= W(8, "thrown") ? [1, 2] : []), {}, 1, W(8, "thrown"), []),
  // That leaves 10 ballots.
  tTen: (s, f) => boardAll(s, f, VALID([0]), {}, -1, W(8, "10"), []),
  // Gunner Stockton, who is not a finalist, is on 7 of them.: Stockton's plate at its carrier's own door
  tStock: (s, f) => holder(s, f, "Stockton", DOORP("Stockton"), "grin", {}, 1, W(8, "7"), 5.0),
  // Jeremiah Smith, the favorite, is on 3.
  tSmith: (s, f) => holder(s, f, "Smith", DOORP("Smith"), "dazed", {}, -1, W(8, "3"), 5.0),
  // All 3 are GPT's.
  tGpt: (s, f) => boardAll(s, f, SMITH3([0]), {}, 1, W(8, "gpt's"), []),

  // ---------------- question 2: the four real finalists ----------------
  // Question 2. Now each AI sees the 4 real finalists, game by game.
  two: (s, f) => boardAll(s, f, Q2([1, 2]), {}, -1, W(9, "2"), []),
  twoB: (s, f) => boardAll(s, f, REAL(), {}, 1, W(9, "4")),
  // 3 of the 4 picked Devon Dampier.: Dampier's plate and the cup
  three: (s, f) => champ(s, f, "Dampier", {}, -1, W(9, "devon")),
  // And all 3 named the same game as his best: the Big 12 title game.
  game: (s, f) => boardAll(s, f, GAME(f >= W(9, "big") ? [0] : []), {}, 1, W(9, "big"), []),
  // 401 yards passing. 4 touchdown passes.
  g401: (s, f) => boardAll(s, f, GAME(f >= Wn(9, "4", 3) ? [3] : [2]), {}, -1, f >= Wn(9, "4", 3) ? Wn(9, "4", 3) : W(9, "401"), []),
  // And a one-point win over Texas Tech.: Dampier's plate
  gWin: (s, f) => holder(s, f, "Dampier", DOORP("Dampier"), "grin", {}, 1, W(9, "one-point"), 5.0),

  // ---------------- Claude's answer to question 2 ----------------
  // Claude picked Darian Mensah.
  cPick: (s, f) => boardAll(s, f, fb("claude", f >= W(10, "darian") ? [1] : []), CL, 1, W(10, "darian")),
  // Its case: 36 touchdown passes, and only 4 interceptions.: Mensah's plate
  cCase: (s, f) => holder(s, f, "Mensah", HALL, "grin", CL, -1, W(10, "36")),
  // But we asked Claude 2 more times. Both times, it said Dampier.
  cAgain: (s, f) => boardAll(s, f, CL3(f >= W(10, "both") ? [1, 2] : [0]), CL, 1, W(10, "both"), []),

  // ---------------- blind against shown the games ----------------
  // So, blind, Gemini and Grok had Mensah first.: their two blind ballots
  fBlind: (s, f) => { const [n, f0] = beat(s, f, 2), tw = (["gemini", "grok"] as Town[])[n]; return boardAll(s, f, ob(tw, [1]), { town: tw }, 1, n ? f0 : W(11, "mensah")); },
  // Once they saw the games, both switched to Dampier.: their two rankings of the finalists
  fSeen: (s, f) => { const [n, f0] = beat(s, f, 2), tw = (["gemini", "grok"] as Town[])[n]; return boardAll(s, f, fb(tw, [1]), { town: tw }, -1, n ? f0 : W(11, "both")); },
  // Claude went the other way.: its blind ballot (Dampier first), then its ranking (Mensah first)
  fClaude: (s, f) => { const [n, f0] = beat(s, f, 2); return boardAll(s, f, n ? fb("claude", [1]) : ob("claude", [1]), CL, 1, n ? f0 : W(11, "other")); },

  // ---------------- Smith ----------------
  // And Jeremiah Smith?
  sSmith: (s, f) => holder(s, f, "Smith", DOORP("Smith"), "set", {}, 1, W(12, "smith")),
  // 94 catches. 1,572 yards. 20 touchdowns.
  sNums: (s, f) => boardAll(s, f, SMITH([f >= W(12, "20") ? 2 : f >= W(12, "1,572") ? 1 : 0]), {}, -1, f >= W(12, "20") ? W(12, "20") : f >= W(12, "1,572") ? W(12, "1,572") : W(12, "94"), []),
  // 3 AIs still ranked him last of the 4.: Claude's, Grok's and Gemini's rankings, the last place marked
  sLast: (s, f) => { const [n, f0] = beat(s, f, 3), tw = (["claude", "grok", "gemini"] as Town[])[n]; return boardAll(s, f, fb(tw, [4]), { town: tw }, 1, n ? f0 : W(12, "last")); },
  // All 3 gave the same reason: Ohio State went 8 and 4.: Ohio State's plate
  sWhy: (s, f) => holder(s, f, "Ohio State", DOORP("Smith"), "dazed", {}, -1, W(12, "8"), 5.0),
  // Only GPT had him higher. Third.
  sGpt: (s, f) => boardAll(s, f, fb("gpt", [3]), GP, 1, W(12, "third")),

  // ---------------- every answer to question 2 ----------------
  // Across all 12 answers to question 2, Dampier won 10.
  aAll: (s, f) => boardAll(s, f, TALLY2(f >= W(13, "dampier") ? [0] : []), {}, 1, W(13, "10"), []),
  // Mensah, 2. Smith, 0.
  aMens: (s, f) => boardAll(s, f, TALLY2(f >= W(13, "smith") ? [2] : [1]), {}, -1, f >= W(13, "smith") ? W(13, "smith") : W(13, "mensah"), []),
  // He finished last in 11 of the 12.
  aLast: (s, f) => holder(s, f, "Smith", DOORP("Smith"), "dazed", {}, 1, W(13, "11"), 5.2),

  // ---------------- the close ----------------
  // The real winner is announced Saturday night.: the cup
  lDate: (s, f) => mayor(s, f, "cup", "smile", {}, -1, W(14, "saturday"), 0.93, 0.8),
  // So... are the AIs right about Devon Dampier?: Dampier's plate, to the right of where the subscribe card's character walks in
  end: (s, f) => { const st = holder(s, f, "Dampier", DOORP("Dampier"), "grin", {}, 1, W(14, "devon"), 5.2), c = st.cam!; return { ...st, cam: { ...c, pos: add(c.pos, 0.5, 0, 0), look: add(c.look, 0.5, 0, 0) } }; },
  // Or does Jeremiah Smith win it anyway?: Smith's plate at its carrier's own door, to the right of the subscribe card
  endSm: (s, f) => { const st = holder(s, f, "Smith", DOORP("Smith"), "smile", {}, -1, W(14, "jeremiah"), 5.2), c = st.cam!; return { ...st, cam: { ...c, pos: add(c.pos, 0.5, 0, 0), look: add(c.look, 0.5, 0, 0) } }; },
};

/** every shot is hand-held: a slow sway on top of its move; a shot that names no board shows the one of its part */
const swayed = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, sw = 0.0032 * Math.min(d, 60);
  const board = st.board ?? (st.town ? ob(st.town) : BLANK);
  return { ...st, board, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
// The camera travels from shot to shot instead of cutting. Over a shot's first TRAVEL frames the camera flies from where
// the shot before it ended to this shot's own move. Each AI's part opens with a dive: from high over the lawn, looking
// at the board (whose header names the AI), down into the part's first shot.
const TRAVEL = 9, DIVE = 30;
const SECTION = new Set(["gpt", "claude", "gemini", "grok"]);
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
  { key: "h-date", kind: "pill", text: "SATURDAY, DEC 12", sub: "the winner is announced", f0: W(0, "saturday"), f1: B("hook"), y: 24.5, size: 62 },
  { key: "h-fav", kind: "pill", text: "THE BETTING FAVORITE", f0: W(0, "favorite"), f1: B("hFav"), y: 24.5, size: 60 },
  { key: "four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: W(0, "4"), f1: B("hAIs"), y: 18.6 },
  { key: "h-stats", kind: "pill", text: "STATS ONLY", sub: "and team records", f0: W(0, "stats"), f1: B("hStats"), y: 24.5, size: 84 },
  { key: "h-none", kind: "stamp", text: "NOT ONE", f0: W(0, "one"), f1: B("hNone"), y: 24, rot: -4, bg: RED, fg: "#ffffff", size: 130 },
  { key: "f-smith", kind: "pill", text: "JEREMIAH SMITH", sub: "Ohio State receiver", f0: W(3, "jeremiah") + 3, f1: B("fSmith"), y: 24.5, size: 66 },
  { key: "f-damp", kind: "pill", text: "DEVON DAMPIER", sub: "Utah quarterback", f0: W(3, "devon"), f1: B("fDamp"), y: 24.5, size: 66 },
  { key: "f-mens", kind: "pill", text: "DARIAN MENSAH", sub: "Miami quarterback", f0: W(3, "darian"), f1: B("fMens"), y: 24.5, size: 66 },
  { key: "f-lopez", kind: "pill", text: "GIO LOPEZ", sub: "Wake Forest quarterback", f0: W(3, "gio"), f1: B("fLopez"), y: 24.5, size: 66 },
  // whose answer is on screen, all through each AI's part
  { key: "t-gpt", kind: "tag", text: "GPT-6.1 TERRA", f0: Af("gpt"), f1: B("pShep"), y: 18.2, bg: AI_COL.gpt },
  { key: "t-claude", kind: "tag", text: "CLAUDE HAIKU 5.5", f0: Af("claude"), f1: B("cStock"), y: 18.2, bg: AI_COL.claude },
  { key: "t-gemini", kind: "tag", text: "GEMINI 4 HYDROGEN", f0: Af("gemini"), f1: B("mStock"), y: 18.2, bg: AI_COL.gemini },
  { key: "t-grok", kind: "tag", text: "GROK 4.7", f0: Af("grok"), f1: B("kList"), y: 18.2, bg: AI_COL.grok },
  { key: "t-claude2", kind: "tag", text: "CLAUDE HAIKU 5.5", f0: Af("cPick"), f1: B("cAgain"), y: 18.2, bg: AI_COL.claude },
  { key: "t-gpt2", kind: "tag", text: "GPT-6.1 TERRA", f0: Af("sGpt"), f1: B("sGpt"), y: 18.2, bg: AI_COL.gpt },
  // the AIs' own picks and the numbers behind them
  { key: "p-not", kind: "stamp", text: "NOT A FINALIST", f0: W(4, "duke"), f1: B("pShep"), y: 24, rot: -3, bg: RED, fg: "#ffffff", size: 96 },
  { key: "p-shep", kind: "pill", text: "25 TOUCHDOWNS", sub: "GPT's fourth pick", f0: W(4, "25"), f1: B("pShep"), y: 24.5, size: 72 },
  { key: "c-stock", kind: "pill", text: "NOT A FINALIST", sub: "Claude's third pick", f0: Af("cStock") + 6, f1: B("cStock"), y: 24.5, size: 66 },
  { key: "t-stock", kind: "stamp", text: "7 OF 10", f0: W(8, "7"), f1: B("tStock"), y: 24, rot: -3, bg: DARK, fg: "#ffffff", size: 130 },
  { key: "t-stock0", kind: "pill", text: "NOT A FINALIST", f0: W(8, "not"), f1: W(8, "7"), y: 24.5, size: 66 },
  { key: "t-smith0", kind: "pill", text: "THE FAVORITE", f0: W(8, "favorite"), f1: W(8, "3"), y: 24.5, size: 66 },
  { key: "t-smith", kind: "stamp", text: "3 OF 10", f0: W(8, "3"), f1: B("tSmith"), y: 24, rot: -3, bg: RED, fg: "#ffffff", size: 130 },
  { key: "q-three", kind: "chips", text: "GPT|GROK|GEMINI", f0: W(9, "3"), f1: B("three"), y: 27 },
  { key: "q-win", kind: "pill", text: "34-33", sub: "Utah over Texas Tech", f0: W(9, "one-point"), f1: B("gWin"), y: 24.5, size: 104 },
  { key: "c-case", kind: "pill", text: "36 TD PASSES", sub: "4 interceptions", f0: W(10, "36"), f1: B("cCase"), y: 24.5, size: 76 },
  { key: "s-rec", kind: "pill", text: "8-4", sub: "Ohio State's record", f0: W(12, "8"), f1: B("sWhy"), y: 24.5, size: 104 },
  { key: "a-last", kind: "stamp", text: "LAST: 11 OF 12", f0: W(13, "11"), f1: B("aLast"), y: 24, rot: -3, bg: RED, fg: "#ffffff", size: 100 },
  { key: "l-date", kind: "pill", text: "SATURDAY, DEC 12", sub: "the real winner", f0: W(14, "saturday"), f1: B("lDate"), y: 24.5, size: 62 },
] as Item[]).filter((i) => i.f1 > i.f0)
  // every label fits the 1080 px frame with a margin, at its largest pop-in size
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
/** caption words that a label says at the same moment in the same place are left out of the captions: [first frame, end frame) */
export const CAPTION_MUTE: [number, number][] = [];
void expo; void t; void pair; void GREEN; void deptCam;
