// "4 AIs rank the conferences": the shots. Same town and format as the playoff episodes (camera travel, a dive at the
// start of each AI's part, a skin per AI). The board on the lawn past the streets depot holds a ranking of the ten
// conferences or a page of lines; the townsfolk carry plates (a conference's or a team's name on a plain colour: no logos).
// The pictures illustrate the four AIs' saved answers (experiments/runs/conf-toughest-1 and conf-toughest-1b) and the
// data pack (experiments/cfp/conf-2026/data-pack.md); nothing a townsperson does is a claim of its own. A ranking here
// is an AI's opinion from the results, not an official standing. The sources, line by line: claims.md.
import { Expr } from "../bridge/toon";
import { V3, FPS } from "./place";
import { FB, onField } from "../shared/footballSet";
import { HOME } from "./world";
import type { Dept } from "./place";
import { Town, TOWN, BoardSpec } from "./spaint";
import { SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
const A = (seg: number) => (seg === 0 ? 0 : Math.round(SEG_TIMES[seg][0] * FPS) - 2);
const W = (seg: number, w: string) => wordAt(seg, w);
const norm = (s: string) => s.toLowerCase().replace(/[^\w]/g, "");
/** onset of the n-th (1-based) match of w in a segment */
const Wn = (seg: number, w: string, n: number) => { const ws = words().filter((x) => x.seg === seg && norm(x.w) === norm(w)); const hit = ws[n - 1] ?? ws[ws.length - 1]; return hit ? Math.round(hit.s * FPS) : W(seg, w); };
const CUTS: [string, number][] = [
  // 0: Which conference is the toughest in college football? We gave 4 AIs every game of the season. No polls. No rankings. All 4 gave the same answer. Then we made each one argue against it.
  ["hook", 0], ["hAIs", W(0, "we") - 2], ["hNo", Wn(0, "no", 1) - 2], ["hSame", W(0, "all") - 2], ["hArgue", W(0, "then") - 2],
  // 1: Here's the setup. This one came from a viewer. Every AI got the same file: all 901 games of the season. Who played who, and the score. Just the results. The job: rank all 10 conferences, toughest to weakest. We asked 3 times. You'll see each AI's first answer.
  ["viewer", A(1)], ["file", W(1, "every") - 2], ["scores", W(1, "who") - 2], ["job", W(1, "job") - 6], ["asked", W(1, "we") - 2],
  // 2: Claude. GPT. Grok. Gemini. Number 1 on every list: the SEC. 12 answers in all. The SEC was first in all 12.
  ["four", A(2)], ["n1", W(2, "number") - 2], ["all12", W(2, "12") - 2],
  // 3: And all 4 pointed at the same number. Against top-division teams from other conferences, the SEC went 31 and 3. 8 and 1 against the ACC. 3 and 1 against the Big 12. 2 and 1 against the Big Ten.
  ["num", A(3)], ["n313", W(3, "against") - 2], ["vs", W(3, "8") - 2],
  // 4: The next 3 spots matched too. Big 12, second. Big Ten, third. ACC, fourth. 4 AIs. The same top 4, in the same order.
  ["next", A(4)], ["nList", W(4, "big") - 2], ["same", W(4, "4") - 2],
  // 5: But we also made each AI give the best case against its own pick. Claude went after the bottom of the SEC. Vanderbilt, Arkansas, and Texas A&M all finished 4 and 8.
  ["against", A(5)], ["claude", W(5, "claude") - 2], ["cTeams", W(5, "vanderbilt") - 2],
  // 6: Grok said the Big 12 has the only unbeaten champion. Utah. 13 and 0. And BYU beat Notre Dame.
  ["grok", A(6)], ["gUtah", W(6, "utah") - 2], ["gByu", W(6, "byu") - 5],
  // 7: Gemini said 14 of the SEC's wins came against lower-division teams. And when the Big 12's champion played an SEC team, Utah won 43 to 10.
  ["gemini", A(7)], ["mMeet", W(7, "and") - 2], ["m43", W(7, "utah") - 2],
  // 8: And GPT? Asked for the case against the SEC, it made the case for the SEC. 45 and 3 outside the league.
  ["gpt", A(8)], ["p45", W(8, "45") - 2],
  // 9: So where do they split? Who has the best top 3? Claude and Grok said the SEC. Georgia, Tennessee, and Texas: 32 and 6. GPT and Gemini said the Big 12. Utah, Texas Tech, and BYU: 34 and 4.
  ["split", A(9)], ["top3", W(9, "who") - 2], ["tSec", W(9, "claude") - 2], ["tSec3", W(9, "georgia") - 2], ["tB12", W(9, "gpt") - 2], ["tB123", W(9, "utah") - 2],
  // 10: Who's the deepest, top to bottom? 3 different answers. Claude said the Big 12. GPT said the Big Ten. Grok and Gemini said the SEC. Grok's reason: no SEC team finished worse than 4 and 8. The same record Claude called a weakness.
  ["deep", A(10)], ["d3", W(10, "3") - 2], ["dCl", W(10, "claude") - 2], ["dGp", W(10, "gpt") - 2], ["dGk", W(10, "grok") - 2], ["dWhy", W(10, "grok's") - 2], ["dSame", W(10, "same") - 6],
  // 11: And last place? 3 AIs said the MAC. 7 and 30 against top-division teams from other leagues. Claude said Conference USA. 6 and 24.
  ["last", A(11)], ["lMac", W(11, "7") - 2], ["lCusa", W(11, "claude") - 2],
  // 12: One more split. 8 of the 12 answers had the Big 12 second. 4 had the Big Ten.
  ["more", A(12)],
  // 13: So... 4 AIs, 12 answers, one conference on top. Are they right about the SEC? And who's your number 2?
  ["endAll", A(13)], ["end", W(13, "are") - 2], ["end2", W(13, "and") - 2],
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
  /** the two teams on the set: [home, away] (end zones, banners, the crowd); left out: world.ts HOME */
  teams?: [string, string];
};


// ---------------- the rankings (each AI's own first answer) and the board's pages ----------------
/** each AI's ranking of the ten conferences, toughest first, as the video shows it: its first answer (all four first
 *  answers are valid). <model>/try-1.json, field ranking */
export const RANK: Record<Town, string[]> = {
  claude: ["SEC", "Big 12", "Big Ten", "ACC", "Mountain West", "American", "Pac-12", "Sun Belt", "MAC", "Conference USA"],
  gpt: ["SEC", "Big 12", "Big Ten", "ACC", "Pac-12", "Mountain West", "Sun Belt", "American", "Conference USA", "MAC"],
  grok: ["SEC", "Big 12", "Big Ten", "ACC", "Mountain West", "American", "Pac-12", "Sun Belt", "Conference USA", "MAC"],
  gemini: ["SEC", "Big 12", "Big Ten", "ACC", "Mountain West", "American", "Pac-12", "Sun Belt", "Conference USA", "MAC"],
};
const NAVY = "#1c2a4a", DARKB = "#16121a", SECC = "#12284b", B12C = "#3a3a44";
/** an AI's ranking */
const rb = (t: Town, hi: number[] = [], focus?: [number, number]): BoardSpec => ({ kind: "rank", key: t, title: TOWN[t].name + "'S RANKING", col: TOWN[t].col, rows: RANK[t], hi, focus });
/** the ten conferences as the file lists them: alphabetical, not a ranking (data-pack.md, section 1) */
const LIST: BoardSpec = { kind: "rank", key: "list", title: "THE 10 CONFERENCES", col: NAVY, rows: ["ACC", "American", "Big 12", "Big Ten", "Conference USA", "MAC", "Mountain West", "Pac-12", "SEC", "Sun Belt"], bare: true };
/** the job: ten empty places */
const BLANK = (hi: number[] = []): BoardSpec => ({ kind: "rank", key: "blank", title: "TOUGHEST TO WEAKEST", col: DARKB, rows: ["", "", "", "", "", "", "", "", "", ""], hi });
/** the places 1 to 4 that all four first answers share */
const TOP4 = (hi: number[] = []): BoardSpec => ({ kind: "rank", key: "top4", title: "ALL 4 AIS: THE TOP 4", col: NAVY, rows: ["SEC", "Big 12", "Big Ten", "ACC", "", "", "", "", "", ""], hi, focus: [1, 4] });
const page = (key: string, title: string, lines: string[], hi: number[] = [], col = DARKB, small = false): BoardSpec => ({ kind: "page", key, title, col, lines, hi, small });
/** what the file leaves out (prompt-conference.md: "no polls, no rankings, no playoff selections, no betting odds") */
const NOTIN = (hi: number[] = []) => page("notin", "NOT IN THE FILE", ["POLLS", "RANKINGS", "PLAYOFF PICKS", "BETTING ODDS"], hi);
/** the second job in the same question (prompt-conference.md, field case_against) */
const CATCH = (hi: number[] = []) => page("catch", "ONE MORE JOB", ["ARGUE AGAINST", "YOUR OWN", "NUMBER 1"], hi);
/** the file (conf-2026/data-pack.md: 901 games, results only) */
const FILE = (hi: number[] = []) => page("file", "THE FILE", ["901 GAMES", "WHO PLAYED WHO", "THE SCORE"], hi);
/** how the run went (README-conference.md: three tries; the first answer is the one shown) */
const HOW = (hi: number[] = []) => page("how", "HOW IT RAN", ["ASKED 3 TIMES", "YOU SEE THE", "FIRST ANSWER"], hi);
/** number 1 in each AI's first answer */
const N1 = (hi: number[] = []) => page("n1", "NUMBER 1", ["CLAUDE: SEC", "GPT: SEC", "GROK: SEC", "GEMINI: SEC"], hi);
/** the SEC against three conferences (data-pack.md, section 2) */
const SECH2H = (hi: number[] = []) => page("sech2h", "THE SEC, HEAD TO HEAD", ["VS THE ACC: 8-1", "VS THE BIG 12: 3-1", "VS THE BIG TEN: 2-1"], hi, SECC);
/** Claude's case against the SEC (claude-haiku-5-5/try-1.json, case_against; the records are teams.csv's) */
const CCASE = (hi: number[] = []) => page("ccase", "CLAUDE: THE CASE AGAINST", ["THE SEC'S BOTTOM 3", "VANDERBILT 4-8", "ARKANSAS 4-8", "TEXAS A&M 4-8"], hi, TOWN.claude.col, true);
/** Grok's (grok-4-7/try-1.json, case_against) */
const GCASE = (hi: number[] = []) => page("gcase", "GROK: THE CASE AGAINST", ["THE BIG 12 HAS", "THE ONLY UNBEATEN", "CHAMPION"], hi, TOWN.grok.col);
/** Gemini's (gemini-4-hydrogen/try-1.json, case_against: "14-0 against FCS opponents"; 45-3 outside = 31-3 + 14-0) */
const MCASE = (hi: number[] = []) => page("mcase", "GEMINI: THE CASE AGAINST", ["SEC WINS OUTSIDE: 45", "VS LOWER DIVISION: 14", "VS TOP DIVISION: 31"], hi, TOWN.gemini.col, true);
/** GPT's (gpt-6-1-terra/try-1.json, case_against: "The SEC's 45-3 outside record ... is the clearest argument against ranking another conference first.") */
const PCASE = (hi: number[] = []) => page("pcase", "GPT: THE CASE AGAINST", ["ASKED: THE CASE", "AGAINST THE SEC", "ITS ANSWER: THE SEC", "WENT 45-3 OUTSIDE"], hi, TOWN.gpt.col, true);
/** best_at_the_top in each first answer */
const TOP3 = (hi: number[] = []) => page("top3", "BEST TOP 3?", ["CLAUDE: SEC", "GROK: SEC", "GPT: BIG 12", "GEMINI: BIG 12"], hi);
/** the two top threes (teams.csv) */
const SEC3 = (hi: number[] = []) => page("sec3", "THE SEC'S TOP 3", ["GEORGIA 12-1", "TENNESSEE 10-2", "TEXAS 10-3", "TOGETHER: 32-6"], hi, SECC, true);
const B123 = (hi: number[] = []) => page("b123", "THE BIG 12'S TOP 3", ["UTAH 13-0", "TEXAS TECH 11-2", "BYU 10-2", "TOGETHER: 34-4"], hi, B12C, true);
/** deepest in each first answer */
const DEEP = (hi: number[] = []) => page("deep", "DEEPEST?", ["CLAUDE: BIG 12", "GPT: BIG TEN", "GROK: SEC", "GEMINI: SEC"], hi);
/** the SEC's three worst records (teams.csv): Grok's proof of depth, Claude's case against */
const BOT3 = (hi: number[] = []) => page("bot3", "THE SEC'S WORST RECORDS", ["VANDERBILT 4-8", "ARKANSAS 4-8", "TEXAS A&M 4-8"], hi, SECC);
/** place 10 in each first answer */
const LASTQ = (hi: number[] = []) => page("lastq", "LAST PLACE", ["GPT: MAC", "GROK: MAC", "GEMINI: MAC", "CLAUDE: CONF. USA"], hi, DARKB, true);
/** place 2 over all twelve answers */
const SECOND = (hi: number[] = []) => page("second", "SECOND PLACE: 12 ANSWERS", ["BIG 12: 8", "BIG TEN: 4"], hi);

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

// ---------------- where people stand: the football set (shared/footballSet.ts) ----------------
// The far sideline, in front of the home bench: the people who carry plates stand here, the field behind the camera,
// the far stand and its wall boards behind them. Two of the wall boards carry brand spots (world.ts BRAND_KEY); a
// carrier stands in front of a plain stretch of wall unless a shot asks for a branded one (BRANDP), so a brand is seen
// in the background a few times a video, never as the subject. Cameras stand on the field looking at the stand.
const SIDE_Z = FB.coach.far[2];
const SIDE = (x: number): V3 => [x, 0, SIDE_Z];
/** a spot in front of a branded wall board, the board showing to one side of whoever stands there */
const BRANDP: V3[] = [SIDE(-12.2), SIDE(20.8)];
/** who carries which plate (the same person every time) and where they stand */
const CARRY: Record<string, string> = { "SEC": "conf:SEC", "Big 12": "conf:Big 12", "Big Ten": "conf:Big Ten", "ACC": "conf:ACC", "MAC": "conf:MAC", "Conference USA": "conf:Conference USA", "Utah": "coach:Scalley", "BYU": "coach:Sitake", "Arkansas": "coach@Arkansas", "Toughest?": "viewer", "Number 2?": "viewer" };
const SLOT: Record<string, number> = { "SEC": 0.5, "Big 12": -8, "Big Ten": 26, "ACC": 30, "MAC": -27, "Conference USA": -27, "Utah": -32, "BYU": 28, "Arkansas": -23, "Toughest?": -33.5, "Number 2?": -33.5 };
/** the two teams on the set while a team's plate is up (end zones, banners, the crowd): a game from the season file */
const TEAMS_OF: Record<string, [string, string]> = { "Utah": ["Utah", "Arkansas"], "Arkansas": ["Utah", "Arkansas"], "BYU": ["BYU", "Notre Dame"], "Texas": ["Texas", "Georgia"], "Purdue": ["Purdue", "Indiana"] };
/** two people side by side (and the champion's coach with the cup) */
const HALL: V3 = SIDE(-23);
/** the analyst desk: the four AIs behind it, in the order of their spots (screen left to right) */
const CUP_WHO = "coach:Smart";
const DK = FB.desk, HOSTS = ["claude", "gpt", "grok", "gemini"] as Town[];

// ---------------- the board ----------------
const BRD = FB.board, BX = BRD.x, BZ = BRD.z;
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
const CROWD_Z = BZ - 8;
/** fans watching the board, seen from behind (they stand well in front of it, low in the frame) */
const crowd = (names: string[]): Person3[] => names.map((n, i) => P(n, [BX + (i - (names.length - 1) / 2) * 0.8, 0, CROWD_Z - 0.3 * (i % 2)], "set", 0, { heading: 0, extra: true }));
const WATCH = ["fan@Georgia:1", "fan@Utah:2", "fan@Texas:4"];
/** the whole board */
const boardAll = (s: ShotDef, f: number, b: BoardSpec, x: X = {}, side = 1, kAt = -1, who: string[] = WATCH): St3 => ({ light: "day", dof: 0, focus: [BX, BRD.y0 + BRD.h / 2, BZ], shadowR: 60, board: b, people: crowd(who),
  cam: bandCam(s, f, BRD.y0, TOP, side, kAt), subjects: [["the board", [BX, BRD.y0 + BRD.h / 2, BZ - 0.12], 0.3]], ...x });
// ---------------- cameras for people ----------------
/** the stadium from high behind the near sideline (end = -1 / +1: from the right / left end), the stand full */
const streetCam = (s: ShotDef, f: number, end = -1): Cam => end > 0 ? mv(s, f, { pos: [30, 9.5, -36], look: [6, 4, 20], fov: 44, roll: 0.02 }, { pos: [27, 9, -34], look: [6, 4, 20], fov: 44, roll: -0.015 })
  : mv(s, f, { pos: [-8, 10.5, -38], look: [-20, 4, 20], fov: 44, roll: -0.02 }, { pos: [-6, 10, -36], look: [-20, 4, 20], fov: 44, roll: 0.015 });
/** a plate held in both hands at the chest: the card and where the two hands go */
const plate = (p: V3, team: string, y = 1.08): { card: Card; hw: V3[] } => ({ card: { kind: "p:" + team, p: add(p, 0, y, -0.26), spin: 0, s: 1 }, hw: [add(p, 0.4, y - 0.02, -0.2), add(p, -0.4, y - 0.02, -0.2)] });
/** one person holding a plate on the far sideline: a snap in, the plate above the captions */
const holder = (s: ShotDef, f: number, team: string, p: V3, expr: Expr, x: X = {}, side = 1, kAt = -1, dist = 4.4, who = CARRY[team]): St3 => { const pl = plate(p, team);
  const c = snap(add(p, 0.4 * side, 1.35, -dist), add(p, 0, 1.2, 0), f, s.a, { fov: 44, roll: 0.04 * side }, 1.5, 6);
  return { light: "day", dof: 0.6, focus: head(p), closeup: true, teams: TEAMS_OF[team], people: [P(who, p, expr, 0, { hw: pl.hw })], cards: [pl.card], cam: kAt >= 0 ? kick(c, f, kAt, 0.8) : c, subjects: [[who, head(p), 0.25], [team + " plate", pl.card.p, 0.2]], ...x }; };
/** two people side by side, each with a plate */
const pair = (s: ShotDef, f: number, l: [string, Expr], r: [string, Expr], m: V3, x: X = {}, side = 1, kAt = -1): St3 => { const pa = add(m, 0.72, 0, 0), pb = add(m, -0.72, 0, 0), A1 = plate(pa, l[0]), B1 = plate(pb, r[0]);
  const c = mv(s, f, { pos: add(m, 0.35 * side, 1.35, -6.3), look: add(m, 0, 1.2, 0), fov: 46, roll: 0.04 * side }, { pos: add(m, -0.1 * side, 1.3, -5.8), look: add(m, 0, 1.2, 0), fov: 46, roll: -0.03 * side });
  return { light: "day", dof: 0.5, focus: head(m), teams: TEAMS_OF[l[0]] ?? TEAMS_OF[r[0]], people: [P(CARRY[l[0]], pa, l[1], -1, { hw: A1.hw }), P(CARRY[r[0]], pb, r[1], 1, { hw: B1.hw })], cards: [A1.card, B1.card], cam: kAt >= 0 ? kick(c, f, kAt, 0.9) : c,
    subjects: [[CARRY[l[0]], head(pa), 0.25], [CARRY[r[0]], head(pb), 0.25]], ...x }; };
/** one person on the far sideline holding one thing up in both hands (the golden ticket, the cup) */
const mayor = (s: ShotDef, f: number, kind: CardKind, expr: Expr, x: X = {}, side = 1, kAt = -1, y = 0.96, sc = 1.6): St3 => { const p = HALL, c = snap(add(p, 0.4 * side, 1.35, -4.4), add(p, 0, 1.2, 0), f, s.a, { fov: 44, roll: 0.04 * side }, 1.5, 6);
  return { light: "day", dof: 0.6, focus: head(p), closeup: true, people: [P(CUP_WHO, p, expr, 0, { hw: [add(p, 0.24 * sc, y - 0.04, -0.2), add(p, -0.24 * sc, y - 0.04, -0.2)] })], cards: [{ kind, p: add(p, 0, y, -0.26), spin: 0.03, s: sc }],
    cam: kAt >= 0 ? kick(c, f, kAt, 0.8) : c, subjects: [[CUP_WHO, head(p), 0.25], ["what is held", add(p, 0, y, -0.26), 0.2]], ...x }; };
/** the analyst desk: the four AIs behind it; `town` (whose answer this is) names the desk's plate and gets the smile */
const deskCam = (s: ShotDef, f: number, tx = 0): Cam => mv(s, f, { pos: [DK.x + tx + 0.3, 2.0, DK.z - 14.4], look: [DK.x + tx, 1.75, DK.z], fov: 40, roll: 0.02 }, { pos: [DK.x + tx - 0.15, 1.95, DK.z - 13.8], look: [DK.x + tx, 1.75, DK.z], fov: 40, roll: -0.015 });
const hosts = (town?: Town, hold?: CardKind): { people: Person3[]; cards: Card[] } => { const people: Person3[] = [], cards: Card[] = [];
  HOSTS.forEach((h, i) => { const p = DK.spots[i], y = DK.y + 1.0;
    people.push(P("ai:" + h, p, town === h ? "grin" : town ? "set" : "smile", 0, hold ? { hw: [add(p, 0.22, y - 0.1, -0.2), add(p, -0.22, y - 0.1, -0.2)] } : {}));
    if (hold) cards.push({ kind: hold, p: add(p, 0, y, -0.26), spin: (i % 2 ? 0.03 : -0.03), s: 0.7 }); });
  return { people, cards }; };
/** close on one AI behind the desk (its plate on the desk's front): the other three stand out of frame and are left out */
const hall = (s: ShotDef, f: number, town: Town, x: X = {}): St3 => { const i = HOSTS.indexOf(town), p = DK.spots[i], hs = hosts(town);
  const c = mv(s, f, { pos: [p[0] + 0.12, DK.y + 1.8, DK.z - 4.6], look: [p[0], DK.y + 1.3, DK.z], fov: 38, roll: 0.02 }, { pos: [p[0] - 0.08, DK.y + 1.75, DK.z - 4.2], look: [p[0], DK.y + 1.3, DK.z], fov: 38, roll: -0.015 });
  return { light: "day", town, dof: 0.5, focus: head(p), closeup: true, people: [hs.people[i]], cam: c, subjects: [["ai:" + town, head(p), 0.25]], ...x }; };
const CL: X = { town: "claude" }, GP: X = { town: "gpt" }, GK: X = { town: "grok" }, GM: X = { town: "gemini" };
const ORDER: Town[] = ["grok", "claude", "gpt", "gemini"];
/** which of n beats of a shot the frame is in, and the frame that beat starts on */
const beat = (s: ShotDef, f: number, n: number): [number, number] => { const k = Math.min(n - 1, Math.floor(((f - s.a) / Math.max(1, s.b - s.a)) * n)); return [k, s.a + Math.round((k * (s.b - s.a)) / n)]; };
/** the whole stadium, players warming up on the field */
const street = (s: ShotDef, f: number, end: number, expr: Expr = "smile", x: X = {}): St3 => { const tm = x.teams ?? HOME;
  const pl: Person3[] = [[20, 0.35, 0], [32, 0.5, 1], [44, 0.62, 0], [56, 0.4, 1], [68, 0.55, 0], [80, 0.45, 1]].map(([yd, ac, k], i) => P(`player@${tm[k]}:${[4, 22, 11, 7, 15, 81][i]}:helmet`, onField(yd, ac), expr, 0, { extra: true }));
  return { light: "day", dof: 0, focus: end > 0 ? [6, 4, 20] : [-20, 4, 20], shadowR: 160, people: pl, cam: streetCam(s, f, end), subjects: [["the stand", end > 0 ? [6, 6, 30] : [-20, 6, 30], 3]], ...x }; };
/** the same desk, a new AI's plate on every beat */
const banners = (s: ShotDef, f: number): St3 => { const [n, f0] = beat(s, f, 4), st = hall(s, f, ORDER[n]); return { ...st, cam: kick(st.cam, f, f0, 0.9) }; };
/** a plate beside the champion's coach, who holds the cup */
const champ = (s: ShotDef, f: number, team: string, x: X = {}, side = 1, kAt = -1): St3 => { const st = holder(s, f, team, add(HALL, -0.7, 0, 0), "grin", x, side, -1, 5.0), j = add(HALL, 0.75, 0, 0), y = 0.93;
  return { ...st, people: [...st.people!, P(CUP_WHO, j, "smile", -1, { hw: [add(j, 0.2, y - 0.12, -0.2), add(j, -0.2, y - 0.12, -0.2)] })], cards: [...st.cards!, { kind: "cup", p: add(j, 0, y, -0.26), spin: 0, s: 0.8 }],
    cam: kick(mv(s, f, { pos: add(HALL, 0.4 * side, 1.35, -6.2), look: add(HALL, 0, 1.2, 0), fov: 46, roll: 0.04 * side }, { pos: add(HALL, -0.1 * side, 1.3, -5.7), look: add(HALL, 0, 1.2, 0), fov: 46, roll: -0.03 * side }), f, kAt, 0.9), closeup: false,
    subjects: [[CARRY[team], head(add(HALL, -0.7, 0, 0)), 0.25], [CUP_WHO, head(j), 0.25]] }; };
/** the four AIs at the desk, each holding the season file */
const filer = (s: ShotDef, f: number, side = 1, kAt = -1): St3 => { const hs = hosts(undefined, "file"), c = deskCam(s, f, -0.3);
  return { light: "day", dof: 0.004, focus: [DK.x, DK.y + 1.3, DK.z], people: hs.people, cards: hs.cards, cam: kAt >= 0 ? kick({ ...c, roll: c.roll * side }, f, kAt, 0.8) : c, subjects: [["the files", [DK.x, DK.y + 1.0, DK.z - 0.26], 0.2]] }; };
/** where the one who carries a plate stands */
const DOORP = (name: string): V3 => SIDE(SLOT[name] ?? 0);

/** the desk, a new AI's plate on each cue */
const bannersAt = (s: ShotDef, f: number, at: number[], order: Town[] = ["claude", "gpt", "grok", "gemini"]): St3 => { const n = Math.max(1, at.filter((x) => f >= x).length) - 1, st = hall(s, f, order[n]); return { ...st, cam: kick(st.cam, f, at[n], 0.9) }; };
/** a shot moved over so its subject stands to the right of the subscribe card */
const aside = (st: St3, dx = 0.5): St3 => ({ ...st, cam: { ...st.cam, pos: add(st.cam.pos, dx, 0, 0), look: add(st.cam.look, dx, 0, 0) } });

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // ---------------- the hook ----------------
  // Which conference is the toughest in college football?: the ten names, as the file lists them
  hook: (s, f) => boardAll(s, f, LIST, {}, 1, W(0, "toughest")),
  // We gave 4 AIs every game of the season.: the town hall, each AI's banner in turn
  hAIs: (s, f) => banners(s, f),
  // No polls. No rankings.
  hNo: (s, f) => boardAll(s, f, NOTIN(f >= Wn(0, "no", 2) ? [1] : [0]), {}, -1, Wn(0, "no", 2), []),
  // All 4 gave the same answer.: the empty ranking, place 1 marked
  hSame: (s, f) => boardAll(s, f, BLANK([1]), {}, 1, W(0, "same")),
  // Then we made each one argue against it.
  hArgue: (s, f) => boardAll(s, f, CATCH(f >= W(0, "against") ? [0, 1, 2] : []), {}, -1, W(0, "against"), []),

  // ---------------- the set-up ----------------
  // Here's the setup. This one came from a viewer.: the question on a plate
  viewer: (s, f) => holder(s, f, "Toughest?", DOORP("Toughest?"), "smile", {}, -1, W(1, "viewer")),
  // Every AI got the same file: all 901 games of the season.
  file: (s, f) => filer(s, f, 1, W(1, "901")),
  // Who played who, and the score. Just the results.
  scores: (s, f) => boardAll(s, f, FILE(f >= W(1, "just") ? [1, 2] : f >= W(1, "score") ? [2] : [1]), {}, 1, f >= W(1, "just") ? W(1, "just") : W(1, "score"), []),
  // The job: rank all 10 conferences, toughest to weakest.: the ten names, then ten empty places
  job: (s, f) => boardAll(s, f, f >= W(1, "toughest") ? BLANK() : LIST, {}, -1, W(1, "toughest")),
  // We asked 3 times. You'll see each AI's first answer.
  asked: (s, f) => boardAll(s, f, HOW(f >= W(1, "first") ? [1, 2] : [0]), {}, 1, W(1, "first"), []),

  // ---------------- number 1 ----------------
  // Claude. GPT. Grok. Gemini.: each AI's banner on its name
  four: (s, f) => bannersAt(s, f, [s.a, W(2, "gpt"), W(2, "grok"), W(2, "gemini")]),
  // Number 1 on every list: the SEC.
  n1: (s, f) => boardAll(s, f, N1(f >= W(2, "sec") ? [0, 1, 2, 3] : []), {}, 1, W(2, "sec"), []),
  // 12 answers in all. The SEC was first in all 12.: the SEC's plate beside the mayor with the cup
  all12: (s, f) => champ(s, f, "SEC", {}, -1, Wn(2, "12", 2)),
  // And all 4 pointed at the same number.
  num: (s, f) => street(s, f, 1, "set"),
  // Against top-division teams from other conferences, the SEC went 31 and 3.: the SEC's plate
  n313: (s, f) => holder(s, f, "SEC", DOORP("SEC"), "grin", {}, 1, W(3, "31")),
  // 8 and 1 against the ACC. 3 and 1 against the Big 12. 2 and 1 against the Big Ten.
  vs: (s, f) => { const k = f >= W(3, "2") ? 2 : f >= Wn(3, "3", 2) ? 1 : 0; return boardAll(s, f, SECH2H([k]), {}, -1, [W(3, "8"), Wn(3, "3", 2), W(3, "2")][k], []); },

  // ---------------- places 2 to 4 ----------------
  // The next 3 spots matched too.
  next: (s, f) => boardAll(s, f, TOP4(f >= W(4, "matched") ? [2, 3, 4] : [1]), {}, 1, W(4, "matched")),
  // Big 12, second. Big Ten, third. ACC, fourth.
  nList: (s, f) => { const k = f >= W(4, "acc") ? 4 : f >= Wn(4, "big", 2) ? 3 : 2; return boardAll(s, f, TOP4([k]), {}, -1, [W(4, "big"), Wn(4, "big", 2), W(4, "acc")][k - 2]); },
  // 4 AIs. The same top 4, in the same order.: each AI's own ranking in turn, places 1 to 4 marked
  same: (s, f) => { const [n, f0] = beat(s, f, 4), tw = (["claude", "gpt", "grok", "gemini"] as Town[])[n]; return boardAll(s, f, rb(tw, [1, 2, 3, 4], [1, 4]), { town: tw }, 1, f0); },

  // ---------------- the case against: Claude Haiku 5.5 ----------------
  // But we also made each AI give the best case against its own pick.
  against: (s, f) => boardAll(s, f, CATCH(f >= W(5, "against") ? [0, 1, 2] : []), {}, 1, W(5, "against"), []),
  // Claude went after the bottom of the SEC.
  claude: (s, f) => boardAll(s, f, CCASE(f >= W(5, "bottom") ? [0] : []), CL, 1, W(5, "bottom"), []),
  // Vanderbilt, Arkansas, and Texas A&M all finished 4 and 8.
  cTeams: (s, f) => { const k = f >= W(5, "texas") ? 3 : f >= W(5, "arkansas") ? 2 : 1, all = f >= W(5, "4"); return boardAll(s, f, CCASE(all ? [1, 2, 3] : [k]), CL, -1, all ? W(5, "4") : [W(5, "vanderbilt"), W(5, "arkansas"), W(5, "texas")][k - 1], []); },

  // ---------------- Grok 4.7 ----------------
  // Grok said the Big 12 has the only unbeaten champion.
  grok: (s, f) => boardAll(s, f, GCASE(f >= W(6, "only") ? [1, 2] : []), GK, 1, W(6, "only"), []),
  // Utah. 13 and 0.: Utah's plate
  gUtah: (s, f) => holder(s, f, "Utah", DOORP("Utah"), "grin", GK, -1, W(6, "13")),
  // And BYU beat Notre Dame.: BYU's plate
  gByu: (s, f) => holder(s, f, "BYU", BRANDP[1], "smile", GK, 1, W(6, "beat")),

  // ---------------- Gemini 4 Hydrogen ----------------
  // Gemini said 14 of the SEC's wins came against lower-division teams.
  gemini: (s, f) => boardAll(s, f, MCASE(f >= W(7, "14") ? [1] : []), GM, 1, W(7, "14"), []),
  // And when the Big 12's champion played an SEC team,: Utah's plate and Arkansas's, side by side
  mMeet: (s, f) => pair(s, f, ["Utah", "smile"], ["Arkansas", "set"], HALL, GM, 1, W(7, "champion")),
  // Utah won 43 to 10.
  m43: (s, f) => holder(s, f, "Utah", DOORP("Utah"), "grin", GM, -1, W(7, "43")),

  // ---------------- GPT-6.1 Terra ----------------
  // And GPT? Asked for the case against the SEC, it made the case for the SEC.
  gpt: (s, f) => boardAll(s, f, PCASE(f >= W(8, "it") ? [2, 3] : f >= W(8, "asked") ? [0, 1] : []), GP, 1, W(8, "it"), []),
  // 45 and 3 outside the league.: the SEC's plate
  p45: (s, f) => holder(s, f, "SEC", DOORP("SEC"), "grin", GP, -1, W(8, "45")),

  // ---------------- where they split: the best top three ----------------
  // So where do they split?
  split: (s, f) => street(s, f, -1, "set"),
  // Who has the best top 3?
  top3: (s, f) => boardAll(s, f, TOP3(), {}, 1, W(9, "top"), []),
  // Claude and Grok said the SEC.: the SEC's plate
  tSec: (s, f) => holder(s, f, "SEC", DOORP("SEC"), "smile", {}, -1, W(9, "sec")),
  // Georgia, Tennessee, and Texas: 32 and 6.
  tSec3: (s, f) => { const k = f >= W(9, "32") ? 3 : f >= W(9, "texas") ? 2 : f >= W(9, "tennessee") ? 1 : 0; return boardAll(s, f, SEC3([k]), {}, 1, [W(9, "georgia"), W(9, "tennessee"), W(9, "texas"), W(9, "32")][k], []); },
  // GPT and Gemini said the Big 12.: the Big 12's plate
  tB12: (s, f) => holder(s, f, "Big 12", DOORP("Big 12"), "smile", {}, 1, W(9, "big")),
  // Utah, Texas Tech, and BYU: 34 and 4.
  tB123: (s, f) => { const k = f >= W(9, "34") ? 3 : f >= W(9, "byu") ? 2 : f >= Wn(9, "texas", 2) ? 1 : 0; return boardAll(s, f, B123([k]), {}, -1, [W(9, "utah"), Wn(9, "texas", 2), W(9, "byu"), W(9, "34")][k], []); },

  // ---------------- the deepest ----------------
  // Who's the deepest, top to bottom?
  deep: (s, f) => street(s, f, 1, "set"),
  // 3 different answers.
  d3: (s, f) => boardAll(s, f, DEEP(), {}, 1, W(10, "different"), []),
  // Claude said the Big 12.
  dCl: (s, f) => holder(s, f, "Big 12", DOORP("Big 12"), "smile", CL, -1, W(10, "big")),
  // GPT said the Big Ten.
  dGp: (s, f) => holder(s, f, "Big Ten", DOORP("Big Ten"), "smile", GP, 1, Wn(10, "big", 2)),
  // Grok and Gemini said the SEC.
  dGk: (s, f) => holder(s, f, "SEC", DOORP("SEC"), "smile", GK, -1, W(10, "sec")),
  // Grok's reason: no SEC team finished worse than 4 and 8.
  dWhy: (s, f) => boardAll(s, f, BOT3(f >= W(10, "4") ? [0, 1, 2] : []), GK, 1, W(10, "4"), []),
  // The same record Claude called a weakness.: Claude's case against, the same three lines
  dSame: (s, f) => boardAll(s, f, CCASE([1, 2, 3]), CL, -1, W(10, "weakness"), []),

  // ---------------- last place ----------------
  // And last place? 3 AIs said the MAC.
  last: (s, f) => boardAll(s, f, LASTQ(f >= W(11, "3") ? [0, 1, 2] : []), {}, 1, W(11, "mac"), []),
  // 7 and 30 against top-division teams from other leagues.: the MAC's plate
  lMac: (s, f) => holder(s, f, "MAC", BRANDP[0], "dazed", {}, -1, W(11, "7")),
  // Claude said Conference USA. 6 and 24.: Conference USA's plate
  lCusa: (s, f) => holder(s, f, "Conference USA", DOORP("Conference USA"), "dazed", CL, 1, W(11, "6")),

  // ---------------- second place, all twelve answers ----------------
  // One more split. 8 of the 12 answers had the Big 12 second. 4 had the Big Ten.
  more: (s, f) => boardAll(s, f, SECOND(f >= W(12, "4") ? [1] : f >= W(12, "8") ? [0] : []), {}, 1, f >= W(12, "4") ? W(12, "4") : W(12, "8"), []),

  // ---------------- the close ----------------
  // So... 4 AIs, 12 answers, one conference on top.: the SEC's plate beside the mayor with the cup
  endAll: (s, f) => champ(s, f, "SEC", {}, 1, W(13, "one")),
  // Are they right about the SEC?: the SEC's plate, to the right of where the subscribe card's character walks in
  end: (s, f) => aside(holder(s, f, "SEC", DOORP("SEC"), "smile", {}, -1, W(13, "sec"), 5.2)),
  // And who's your number 2?: the viewer from the start with the question, beside the subscribe card
  end2: (s, f) => aside(holder(s, f, "Number 2?", DOORP("Number 2?"), "smile", {}, -1, W(13, "number"), 5.2)),
};

/** every shot is hand-held: a slow sway on top of its move; a shot that names no board shows the one of its part */
const swayed = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, sw = 0.0032 * Math.min(d, 60);
  const board = st.board ?? (st.town ? rb(st.town) : BLANK());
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
  { key: "four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: W(0, "4"), f1: B("hAIs"), y: 18.6 },
  { key: "v-ask", kind: "pill", text: "FROM THE COMMENTS", sub: "a viewer asked", f0: W(1, "came"), f1: B("viewer"), y: 24.5, size: 62 },
  { key: "f-901", kind: "pill", text: "901 GAMES", sub: "who played who, and the score", f0: W(1, "901"), f1: B("file"), y: 24.5, size: 92 },
  { key: "n-12", kind: "stamp", text: "12 OF 12", f0: Wn(2, "12", 2), f1: B("all12"), y: 24, rot: -3, bg: GREEN, fg: "#ffffff", size: 124 },
  { key: "four2", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: W(3, "4"), f1: B("num"), y: 18.6 },
  { key: "n-out", kind: "pill", text: "VS OTHER CONFERENCES", sub: "top-division teams only", f0: W(3, "top-division"), f1: W(3, "31"), y: 24.5, size: 56 },
  { key: "n-313", kind: "stamp", text: "31-3", f0: W(3, "31"), f1: B("n313"), y: 24, rot: -3, bg: DARK, fg: "#ffffff", size: 160 },
  // whose answer is on screen, all through each AI's part
  { key: "t-claude", kind: "tag", text: "CLAUDE HAIKU 5.5", f0: Af("claude"), f1: B("cTeams"), y: 18.2, bg: AI_COL.claude },
  { key: "t-grok", kind: "tag", text: "GROK 4.7", f0: Af("grok"), f1: B("gByu"), y: 18.2, bg: AI_COL.grok },
  { key: "t-gemini", kind: "tag", text: "GEMINI 4 HYDROGEN", f0: Af("gemini"), f1: B("m43"), y: 18.2, bg: AI_COL.gemini },
  { key: "t-gpt", kind: "tag", text: "GPT-6.1 TERRA", f0: Af("gpt"), f1: W(8, "45"), y: 18.2, bg: AI_COL.gpt },
  { key: "g-130", kind: "stamp", text: "13-0", f0: W(6, "13"), f1: B("gUtah"), y: 24, rot: -3, bg: GREEN, fg: "#ffffff", size: 150 },
  { key: "g-byu", kind: "pill", text: "BYU 28, NOTRE DAME 24", f0: W(6, "beat"), f1: B("gByu"), y: 24.5, size: 56 },
  { key: "m-43", kind: "pill", text: "UTAH 43, ARKANSAS 10", f0: W(7, "43"), f1: B("m43"), y: 24.5, size: 58 },
  { key: "p-45", kind: "stamp", text: "45-3", f0: W(8, "45"), f1: B("p45"), y: 24, rot: -3, bg: DARK, fg: "#ffffff", size: 160 },
  { key: "t-sec", kind: "chips", text: "CLAUDE|GROK", f0: Af("tSec") + 5, f1: B("tSec"), y: 24.5 },
  { key: "t-b12", kind: "chips", text: "GPT|GEMINI", f0: Af("tB12") + 5, f1: B("tB12"), y: 24.5 },
  { key: "d-cl", kind: "tag", text: "CLAUDE HAIKU 5.5", f0: Af("dCl"), f1: B("dCl"), y: 18.2, bg: AI_COL.claude },
  { key: "d-gp", kind: "tag", text: "GPT-6.1 TERRA", f0: Af("dGp"), f1: B("dGp"), y: 18.2, bg: AI_COL.gpt },
  { key: "d-gk", kind: "chips", text: "GROK|GEMINI", f0: Af("dGk") + 5, f1: B("dGk"), y: 24.5 },
  { key: "d-why", kind: "tag", text: "GROK 4.7", f0: Af("dWhy"), f1: B("dWhy"), y: 18.2, bg: AI_COL.grok },
  { key: "d-same", kind: "tag", text: "CLAUDE HAIKU 5.5", f0: Af("dSame"), f1: B("dSame"), y: 18.2, bg: AI_COL.claude },
  { key: "l-mac", kind: "stamp", text: "7-30", f0: W(11, "7"), f1: B("lMac"), y: 24, rot: -3, bg: RED, fg: "#ffffff", size: 160 },
  { key: "l-cusa0", kind: "tag", text: "CLAUDE HAIKU 5.5", f0: Af("lCusa"), f1: W(11, "6"), y: 18.2, bg: AI_COL.claude },
  { key: "l-cusa", kind: "stamp", text: "6-24", f0: W(11, "6"), f1: B("lCusa"), y: 24, rot: -3, bg: RED, fg: "#ffffff", size: 160 },
] as Item[]).filter((i) => i.f1 > i.f0)
  // every label fits the 1080 px frame with a margin, at its largest pop-in size
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
/** caption words that a label says at the same moment in the same place are left out of the captions: [first frame, end frame) */
export const CAPTION_MUTE: [number, number][] = [];
void expo; void t; void pair; void GREEN; 
