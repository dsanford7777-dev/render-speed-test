// "4 AIs pick every bowl game": the shots. Same town and format as the playoff episodes (camera travel, a skin per AI).
// The board on the lawn past the streets depot holds a page of lines; the townsfolk carry plates (a team's name on a plain
// colour: no logos). The pictures illustrate the four AIs' saved answers (experiments/runs/bowl-picks-1, entries in
// experiments/cfp/bowls-2026/picks.json) and the data pack (experiments/cfp/bowls-2026/data-pack.md); nothing a
// townsperson does is a claim of its own. No pick is a result. The sources, line by line: claims.md.
import { Expr } from "../bridge/toon";
import { V3, FPS, FZ, DEPTS, Dept, AGENT, home } from "./place";
import { FB, onField } from "../shared/footballSet";
import { Town, TOWN, BoardSpec } from "./spaint";
import { SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { SHAKE, kickWave } from "../shared/shake";
export type { V3 };

/** the composition (decides which brand spots the set dresses) and the two teams the stadium shows when a shot names none */
export const VIDEO = "Bowls";
/** the key brandPicks deals the brand spots by: the name plus a number picked so the three brands land on the stadium's three wall
 *  boards (the billboard, the van and the war-room poster are never in these shots) */
export const BRAND_KEY = "Bowls#14";
export const TEAMS_DEFAULT: [string, string] = ["Toledo", "Georgia Southern"];

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
const A = (seg: number) => (seg === 0 ? 0 : Math.round(SEG_TIMES[seg][0] * FPS) - 2);
const W = (seg: number, w: string) => wordAt(seg, w);
const norm = (s: string) => s.toLowerCase().replace(/[^\w]/g, "");
/** onset of the n-th (1-based) match of w in a segment */
const Wn = (seg: number, w: string, n: number) => { const ws = words().filter((x) => x.seg === seg && norm(x.w) === norm(w)); const hit = ws[n - 1] ?? ws[ws.length - 1]; return hit ? Math.round(hit.s * FPS) : W(seg, w); };
const CUTS: [string, number][] = [
  // 0: 4 AIs just picked every bowl game. All 36. They agree on exactly half. And one AI's surest pick is the game 2 others called the upset.
  ["hook", 0], ["hAll", W(0, "all") - 2], ["hHalf", W(0, "they") - 2], ["hUpset", W(0, "and") - 2],
  // 1: Here's how it worked. Each AI got both teams' full seasons. Every game, every score. No rankings. No betting lines. The job: pick a winner and a score for all 36, then list them from surest to shakiest. We asked 3 times. Each AI's first answer that followed the rules is its entry.
  ["file", A(1)], ["notin", W(1, "no") - 2], ["job", W(1, "job") - 6], ["asked", W(1, "we") - 2],
  // 2: 2 of them needed more than one try. Claude's first answer had 37 games. The extra one was a copy, with a note: duplicate guard, ignore. Grok's first answer skipped a bowl. Its second picked both teams to win the Armed Forces Bowl.
  ["tries", A(2)], ["c37", W(2, "claude's") - 2], ["cNote", W(2, "the") - 2], ["gSkip", W(2, "grok's") - 2], ["gBoth", W(2, "its") - 2],
  // 3: Now the picks. Claude, GPT and Gemini all named the same sure thing. Alabama over Cincinnati. Alabama outscored its opponents by 209 points. Cincinnati went 0 and 5 on the road.
  ["picks", A(3)], ["lock3", W(3, "claude") - 2], ["alaCin", W(3, "alabama") - 2], ["ala209", Wn(3, "alabama", 2) - 2], ["cin05", Wn(3, "cincinnati", 2) - 2],
  // 4: Grok's sure thing was different. Toledo over Georgia Southern, in the Cure Bowl. Toledo is 11 and 2.
  ["gLock", A(4)], ["tol112", Wn(4, "toledo", 2) - 2],
  // 5: And that's the exact game GPT and Gemini picked as their upset special. Georgia Southern is 9 and 4. But both of them said it played the tougher schedule.
  ["upset", A(5)], ["gaso", W(5, "georgia") - 2], ["sched", W(5, "but") - 2],
  // 6: Both teams won their conference. Both have won 7 straight. And Claude took Toledo. 2 AIs against 2.
  ["both", A(6)], ["cure", W(6, "and") - 2],
  // 7: Then there's how Grok picked. For 34 of its 36 games, it predicted one of 2 scores. 28 to 24. Or 24 to 21.
  ["how", A(7)], ["g2", W(7, "for") - 2],
  // 8: And after its top 8, Grok's list from surest to shakiest is just the bowl schedule. First game to last. So its shakiest pick is the last game of all. LSU over Iowa State. GPT and Gemini had that as their second surest.
  ["gOrd", A(8)], ["lsu", W(8, "lsu") - 2], ["lsu35", W(8, "gpt") - 2],
  // 9: We also added a fifth entry that isn't an AI. It just takes the better record. Ties go to scoring margin. Grok matched it on 33 of 36 games.
  ["fifth", A(9)], ["g33", W(9, "grok") - 2],
  // 10: 18 games split the AIs. Who went it alone the most? Claude. 5 times, the other 3 all took the other team. Grok, 4. GPT, 2. Gemini, just one.
  ["split", A(10)], ["alone", W(10, "who") - 2],
  // 11: Grok's lone picks come with short reasons. Liberty over New Mexico? Its reason: an 11 and 2 record. Over an 11 and 2 New Mexico.
  ["libNm", A(11)], ["why", W(11, "its") - 2],
  // 12: The first game is Tuesday. Kennesaw State against Tulsa. All 4 AIs took Tulsa. We'll score every game, and post the leaderboard after Christmas. So who are you taking in the Cure Bowl?
  ["first", A(12)], ["tulsa", W(12, "all") - 2], ["lead", W(12, "we'll") - 2], ["end", W(12, "so") - 2],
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
  /** the two teams on the set: [home, away] (end zones, banners, the crowd) */
  teams?: [string, string];
};


// ---------------- the board's pages (every line: the run's files or the data pack; see claims.md) ----------------
const NAVY = "#1c2a4a", DARKB = "#16121a";
const page = (key: string, title: string, lines: string[], hi: number[] = [], col = DARKB, small = false): BoardSpec => ({ kind: "page", key, title, col, lines, hi, small });
/** an AI's part when a shot names no page: its surest pick (picks.json, confidence 36) */
const SUREST: Record<Town, string> = { claude: "ALABAMA", gpt: "ALABAMA", grok: "TOLEDO", gemini: "ALABAMA" };
const rb = (t: Town): BoardSpec => page("sure_" + t, TOWN[t].name + "'S SUREST PICK", [SUREST[t]], [], TOWN[t].col);
/** the 36 bowls (bowls.json: B01 Dec 15 ... B36 Jan 2) */
const BLANK = (hi: number[] = []): BoardSpec => page("all36", "THE BOWL GAMES", ["36 GAMES", "DEC 15 TO JAN 2"], hi, NAVY);
/** 18 bowls with one winner in all four entries, 18 without (picks.json) */
const HALF = (hi: number[] = []) => page("half", "ALL 4 AIS AGREE?", ["YES: 18 GAMES", "NO: 18 GAMES"], hi);
/** what the file leaves out (bowls.py BANNED; prompt-bowls.md) */
const NOTIN = (hi: number[] = []) => page("notin", "NOT IN THE FILE", ["RANKINGS", "BETTING LINES"], hi);
/** the question (prompt-bowls.md) */
const JOB = (hi: number[] = []) => page("job", "THE JOB", ["PICK A WINNER", "AND A SCORE", "ALL 36 BOWLS", "SUREST TO SHAKIEST"], hi, NAVY, true);
/** the rules fixed before the run (README-bowls.md): three tries; the entry is the first valid one */
const HOW = (hi: number[] = []) => page("how", "HOW IT RAN", ["ASKED 3 TIMES", "ENTRY = FIRST ANSWER", "BY THE RULES"], hi, DARKB, true);
/** claude-haiku-5-5/try-1.json: 37 picks, one under the made-up id B31X, why "Duplicate guard; ignore." */
const C37 = (hi: number[] = []) => page("c37", "CLAUDE, ANSWER 1", ["37 GAMES", "THERE ARE 36"], hi, TOWN.claude.col);
const CNOTE = (hi: number[] = []) => page("cnote", "THE EXTRA ONE", ["A COPY OF", "USC OVER OLE MISS", "NOTE: DUPLICATE", "GUARD; IGNORE."], hi, TOWN.claude.col, true);
/** grok-4-7/try-1.json: 35 picks, B15 (New Mexico Bowl) missing */
const GSKIP = (hi: number[] = []) => page("gskip", "GROK, ANSWER 1", ["35 GAMES", "MISSING:", "NEW MEXICO BOWL"], hi, TOWN.grok.col);
/** the surest pick (confidence 36) of Claude, GPT and Gemini */
const LOCK3 = (hi: number[] = []) => page("lock3", "SUREST PICK", ["CLAUDE: ALABAMA", "GPT: ALABAMA", "GEMINI: ALABAMA"], hi);
/** grok-4-7/try-3.json, first in its list */
const GLOCK = (hi: number[] = []) => page("glock", "GROK'S SUREST PICK", ["TOLEDO", "OVER GEORGIA SOUTHERN", "THE CURE BOWL"], hi, TOWN.grok.col);
/** upset_special of GPT (try 1) and Gemini (try 1) */
const UPSET = (hi: number[] = []) => page("upset", "UPSET SPECIAL", ["GPT AND GEMINI", "GEORGIA SOUTHERN", "OVER TOLEDO"], hi, DARKB, true);
/** data-pack.md, the two summary lines: opponents' combined record */
const SCHED = (hi: number[] = []) => page("sched", "THEIR OPPONENTS' RECORDS", ["GEORGIA SOUTHERN: 80-53", "TOLEDO: 63-70"], hi, DARKB, true);
/** the Cure Bowl (B09) in the four entries */
const CURE = (hi: number[] = []) => page("cure", "THE CURE BOWL", ["CLAUDE: TOLEDO", "GROK: TOLEDO", "GPT: GEORGIA SOUTHERN", "GEMINI: GEORGIA SOUTHERN"], hi, DARKB, true);
/** Grok's 36 predicted scores (picks.json) */
const G2 = (hi: number[] = []) => page("g2", "GROK'S SCORES", ["28-24: 17 GAMES", "24-21: 17 GAMES", "27-24: 2 GAMES"], hi, TOWN.grok.col);
/** Grok's list from 9th to 36th = the schedule (bowls.json ids are kickoff order) */
const GORD = (hi: number[] = []) => page("gord", "GROK: SUREST TO SHAKIEST", ["9. FRISCO, DEC 15", "10. SAN JUAN, DEC 16", "11. BOCA RATON, DEC 18", "...", "36. LIBERTY BOWL, JAN 2"], hi, TOWN.grok.col, true);
/** B36 LSU over Iowa State: Grok confidence 1, GPT and Gemini 35 */
const LSU35 = (hi: number[] = []) => page("lsu35", "LSU OVER IOWA STATE", ["GROK: SHAKIEST", "GPT: 2ND SUREST", "GEMINI: 2ND SUREST"], hi);
/** the better-record entry (README-bowls.md; picks.json baseline_better_record) */
const FIFTH = (hi: number[] = []) => page("fifth", "THE 5TH ENTRY", ["NOT AN AI", "TAKES THE BETTER RECORD", "TIE: SCORING MARGIN"], hi, NAVY, true);
const G33 = (hi: number[] = []) => page("g33", "GROK V THE 5TH ENTRY", ["SAME PICK: 33 GAMES", "DIFFERENT: 3"], hi, TOWN.grok.col);
/** bowls where one AI took a team the other three did not (picks.json) */
const ALONE = (hi: number[] = []) => page("alone", "ALONE AGAINST 3", ["CLAUDE: 5", "GROK: 4", "GPT: 2", "GEMINI: 1"], hi);
/** grok-4-7/try-3.json, B14 why: "11-2 record over 11-2 New Mexico." */
const WHY = (hi: number[] = []) => page("why", "GROK'S REASON", ["\"11-2 RECORD", "OVER 11-2", "NEW MEXICO.\""], hi, TOWN.grok.col);
/** B01 (bowls.json; picks.json: all four took Tulsa) */
const FIRST = (hi: number[] = []) => page("first", "FIRST GAME", ["TUESDAY, DEC 15", "KENNESAW STATE", "V TULSA"], hi, NAVY);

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
/** who carries which plate (the same player every time): a plain player of that team, in its colours (shared/looks.ts) */
const NUM: Record<string, number> = { "Toledo": 7, "Georgia Southern": 11, "Alabama": 2, "Cincinnati": 9, "UTSA": 4, "Air Force": 3, "LSU": 18, "Liberty": 5, "New Mexico": 12, "Tulsa": 8, "Jacksonville State": 6, "Central Michigan": 10, "Marshall": 1, "Louisiana": 14, "Iowa State": 15, "Kennesaw State": 13 };
const CARRY: Record<string, string> = new Proxy({} as Record<string, string>, { get: (_o, k: string) => (NUM[k] ? `player@${k}:${NUM[k]}` : "man") });
/** each team's bowl opponent (bowls.json), for the stadium behind a plate */
const OPP: Record<string, string> = { "Toledo": "Georgia Southern", "Georgia Southern": "Toledo", "Alabama": "Cincinnati", "Cincinnati": "Alabama", "UTSA": "Air Force", "Air Force": "UTSA", "LSU": "Iowa State", "Iowa State": "LSU", "Liberty": "New Mexico", "New Mexico": "Liberty", "Tulsa": "Kennesaw State", "Kennesaw State": "Tulsa", "Jacksonville State": "Louisiana", "Louisiana": "Jacksonville State", "Central Michigan": "Marshall", "Marshall": "Central Michigan" };
const teamsOf = (team: string): [string, string] => (OPP[team] ? [team, OPP[team]] : TEAMS_DEFAULT);
/** two players side by side: on the field, near the near sideline, at midfield */
const HALL: V3 = onField(50, 0.15);
/** the analyst desk: where one host stands (the middle), and the four hosts' spots (Claude, GPT, Grok, Gemini, screen left to right) */
const DESK: V3 = [FB.desk.x, FB.desk.y, FB.desk.z];
const HOSTS: [string, V3][] = (["claude", "gpt", "grok", "gemini"] as Town[]).map((t, i) => ["ai:" + t, FB.desk.spots[i]]);

// ---------------- the board (the sideline board on two posts) ----------------
const BRD = FB.board;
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
const CROWD_Z = BZ - 13;
/** the townsfolk watching the board, seen from behind (they stand well in front of it, low in the frame) */
const crowd = (names: string[]): Person3[] => names.map((n, i) => P(n, [BX + (i - (names.length - 1) / 2) * 0.8, 0, CROWD_Z - 0.3 * (i % 2)], "set", 0, { heading: 0, extra: true }));
const WATCH = ["fan@H:1", "fan@A:2", "fan@H:4"];
/** the whole board */
const boardAll = (s: ShotDef, f: number, b: BoardSpec, x: X = {}, side = 1, kAt = -1, who: string[] = WATCH): St3 => ({ light: "day", dof: 0, focus: [BX, BRD.y0 + BRD.h / 2, BZ], shadowR: 60, board: b,
  people: crowd(who.map((w) => w.replace("@H", "@" + (x.teams ?? TEAMS_DEFAULT)[0]).replace("@A", "@" + (x.teams ?? TEAMS_DEFAULT)[1]))),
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
  return { light: "day", dof: 0.6, focus: head(p), closeup: true, teams: teamsOf(team), people: [P(who, p, expr, 0, { hw: pl.hw })], cards: [pl.card], cam: kAt >= 0 ? kick(c, f, kAt, 0.8) : c, subjects: [[who, head(p), 0.25], [team + " plate", pl.card.p, 0.2]], ...x }; };
/** two people side by side, each with a plate */
const pair = (s: ShotDef, f: number, l: [string, Expr], r: [string, Expr], m: V3, x: X = {}, side = 1, kAt = -1): St3 => { const pa = add(m, 0.72, 0, 0), pb = add(m, -0.72, 0, 0), A1 = plate(pa, l[0]), B1 = plate(pb, r[0]);
  const c = mv(s, f, { pos: add(m, 0.35 * side, 1.35, -6.3), look: add(m, 0, 1.2, 0), fov: 46, roll: 0.04 * side }, { pos: add(m, -0.1 * side, 1.3, -5.8), look: add(m, 0, 1.2, 0), fov: 46, roll: -0.03 * side });
  return { light: "day", dof: 0.5, focus: head(m), teams: OPP[l[0]] === r[0] ? [l[0], r[0]] : teamsOf(l[0]), people: [P(CARRY[l[0]], pa, l[1], -1, { hw: A1.hw }), P(CARRY[r[0]], pb, r[1], 1, { hw: B1.hw })], cards: [A1.card, B1.card], cam: kAt >= 0 ? kick(c, f, kAt, 0.9) : c,
    subjects: [[CARRY[l[0]], head(pa), 0.25], [CARRY[r[0]], head(pb), 0.25]], ...x }; };
/** the mayor in front of the town hall holding one thing up in both hands (the golden ticket, the cup) */
const mayor = (s: ShotDef, f: number, kind: CardKind, expr: Expr, x: X = {}, side = 1, kAt = -1, y = 0.96, sc = 1.6): St3 => { const p = HALL, c = snap(add(p, 0.4 * side, 1.35, -4.4), add(p, 0, 1.2, 0), f, s.a, { fov: 44, roll: 0.04 * side }, 1.5, 6);
  return { light: "day", dof: 0.6, focus: head(p), closeup: true, people: [P("june", p, expr, 0, { hw: [add(p, 0.24 * sc, y - 0.04, -0.2), add(p, -0.24 * sc, y - 0.04, -0.2)] })], cards: [{ kind, p: add(p, 0, y, -0.26), spin: 0.03, s: sc }],
    cam: kAt >= 0 ? kick(c, f, kAt, 0.8) : c, subjects: [["June", head(p), 0.25], ["what she holds", add(p, 0, y, -0.26), 0.2]], ...x }; };
/** the analyst desk, one AI behind it, its name on the desk's front: whose part this is */
const hall = (s: ShotDef, f: number, town: Town, x: X = {}): St3 => { const h = DESK;
  return { light: "day", town, dof: 0.4, focus: head(h, 1.4), people: [P("ai:" + town, h, "smile", 0)],
    cam: mv(s, f, { pos: add(h, 0.4, 0.5, -4.9), look: add(h, 0, 0.47, 0), fov: 46, roll: 0.03 }, { pos: add(h, -0.15, 0.5, -4.5), look: add(h, 0, 0.45, 0), fov: 46, roll: -0.02 }),
    subjects: [["the host", head(h, 1.4), 0.25], ["the desk's name", [FB.desk.x, FB.desk.y + 0.33, FB.desk.front - 0.05], 0.2]], ...x }; };
const CL: X = { town: "claude" }, GP: X = { town: "gpt" }, GK: X = { town: "grok" }, GM: X = { town: "gemini" };
const ORDER: Town[] = ["grok", "claude", "gpt", "gemini"];
/** which of n beats of a shot the frame is in, and the frame that beat starts on */
const beat = (s: ShotDef, f: number, n: number): [number, number] => { const k = Math.min(n - 1, Math.floor(((f - s.a) / Math.max(1, s.b - s.a)) * n)); return [k, s.a + Math.round((k * (s.b - s.a)) / n)]; };
/** the whole desk: the four AIs behind it, the stadium behind them (end: which side the camera stands) */
const street = (s: ShotDef, f: number, end: number, expr: Expr = "smile", x: X = {}): St3 => ({ light: "day", dof: 0, focus: head(DESK, 1.3), shadowR: 60,
  people: HOSTS.map(([w, p], i) => P(w, p, expr, i < 2 ? -1 : 1)),
  cam: mv(s, f, { pos: add(DESK, 1.0 * end, 0.8, -11.2), look: add(DESK, 0, 0.6, 0), fov: 46, roll: 0.03 * end }, { pos: add(DESK, 0.6 * end, 0.75, -10.6), look: add(DESK, 0, 0.6, 0), fov: 46, roll: -0.02 * end }),
  subjects: HOSTS.map(([w, p]) => [w, head(p, 1.4), 0.25] as [string, V3, number]), ...x });
/** the same town hall, a new AI's banner on every beat */
const banners = (s: ShotDef, f: number): St3 => { const [n, f0] = beat(s, f, 4), st = hall(s, f, ORDER[n]); return { ...st, cam: kick(st.cam, f, f0, 0.9) }; };
/** a team's plate beside the mayor, who holds the cup */
const champ = (s: ShotDef, f: number, team: string, x: X = {}, side = 1, kAt = -1): St3 => { const st = holder(s, f, team, add(HALL, -0.7, 0, 0), "grin", x, side, -1, 5.0), j = add(HALL, 0.75, 0, 0), y = 0.93;
  return { ...st, people: [...st.people!, P("june", j, "smile", -1, { hw: [add(j, 0.2, y - 0.12, -0.2), add(j, -0.2, y - 0.12, -0.2)] })], cards: [...st.cards!, { kind: "cup", p: add(j, 0, y, -0.26), spin: 0, s: 0.8 }],
    cam: kick(mv(s, f, { pos: add(HALL, 0.4 * side, 1.35, -6.2), look: add(HALL, 0, 1.2, 0), fov: 46, roll: 0.04 * side }, { pos: add(HALL, -0.1 * side, 1.3, -5.7), look: add(HALL, 0, 1.2, 0), fov: 46, roll: -0.03 * side }), f, kAt, 0.9), closeup: false,
    subjects: [[CARRY[team], head(add(HALL, -0.7, 0, 0)), 0.25], ["June", head(j), 0.25]] }; };
/** the four AIs at the desk, each holding the season file */
const filer = (s: ShotDef, f: number, side = 1, kAt = -1): St3 => { const st = street(s, f, side, "smile"), y = 1.0;
  return { ...st, dof: 0.3, cam: kAt >= 0 ? kick(st.cam, f, kAt, 0.8) : st.cam,
    people: HOSTS.map(([w, p], i) => P(w, p, "smile", i < 2 ? -1 : 1, { hw: [add(p, 0.22, y - 0.1, -0.2), add(p, -0.22, y - 0.1, -0.2)] })),
    cards: HOSTS.map(([, p]) => ({ kind: "file", p: add(p, 0, y, -0.26), spin: -0.03, s: 1.0 })) }; };
/** the door of the one who carries a player's plate */
const DOORP = (name: string): V3 => { let h = 0; for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 997; return onField(22 + (h % 40), 0.13); };

/** the town hall, a new AI's banner on each cue */
const bannersAt = (s: ShotDef, f: number, at: number[], order: Town[] = ["claude", "gpt", "grok", "gemini"]): St3 => { const n = Math.max(1, at.filter((x) => f >= x).length) - 1, st = hall(s, f, order[n]); return { ...st, cam: kick(st.cam, f, at[n], 0.9) }; };
/** a shot moved over so its subject stands to the right of the subscribe card */
const aside = (st: St3, dx = 0.5): St3 => ({ ...st, cam: { ...st.cam, pos: add(st.cam.pos, dx, 0, 0), look: add(st.cam.look, dx, 0, 0) } });

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // ---------------- the hook ----------------
  // 4 AIs just picked every bowl game.: the town hall, each AI's banner in turn
  hook: (s, f) => banners(s, f),
  // All 36.
  hAll: (s, f) => boardAll(s, f, BLANK(f >= W(0, "36") ? [0] : []), {}, 1, W(0, "36")),
  // They agree on exactly half.
  hHalf: (s, f) => boardAll(s, f, HALF(f >= W(0, "half") ? [0, 1] : []), {}, -1, W(0, "half"), []),
  // And one AI's surest pick is the game 2 others called the upset.: the Cure Bowl's two teams
  hUpset: (s, f) => pair(s, f, ["Toledo", "grin"], ["Georgia Southern", "smile"], HALL, {}, 1, W(0, "upset")),

  // ---------------- the set-up ----------------
  // Here's how it worked. Each AI got both teams' full seasons. Every game, every score.
  file: (s, f) => filer(s, f, 1, W(1, "every")),
  // No rankings. No betting lines.
  notin: (s, f) => boardAll(s, f, NOTIN(f >= W(1, "betting") ? [0, 1] : [0]), {}, -1, W(1, "betting"), []),
  // The job: pick a winner and a score for all 36, then list them from surest to shakiest.
  job: (s, f) => { const k = f >= W(1, "surest") ? 3 : f >= W(1, "36") ? 2 : f >= Wn(1, "score", 2) ? 1 : 0; return boardAll(s, f, JOB([k]), {}, 1, [W(1, "winner"), Wn(1, "score", 2), W(1, "36"), W(1, "surest")][k], []); },
  // We asked 3 times. Each AI's first answer that followed the rules is its entry.
  asked: (s, f) => boardAll(s, f, HOW(f >= W(1, "first") ? [1, 2] : [0]), {}, -1, W(1, "first"), []),

  // ---------------- the answers that did not count ----------------
  // 2 of them needed more than one try.
  tries: (s, f) => street(s, f, 1, "set"),
  // Claude's first answer had 37 games.
  c37: (s, f) => boardAll(s, f, C37(f >= W(2, "37") ? [0] : []), CL, 1, W(2, "37"), []),
  // The extra one was a copy, with a note: duplicate guard, ignore.
  cNote: (s, f) => boardAll(s, f, CNOTE(f >= W(2, "duplicate") ? [2, 3] : [0, 1]), CL, -1, W(2, "duplicate"), []),
  // Grok's first answer skipped a bowl.
  gSkip: (s, f) => boardAll(s, f, GSKIP(f >= W(2, "skipped") ? [1, 2] : []), GK, 1, W(2, "skipped"), []),
  // Its second picked both teams to win the Armed Forces Bowl.: both teams' plates, both cheering
  gBoth: (s, f) => pair(s, f, ["UTSA", "grin"], ["Air Force", "grin"], HALL, GK, -1, W(2, "both")),

  // ---------------- the surest picks ----------------
  // Now the picks.
  picks: (s, f) => street(s, f, -1, "set"),
  // Claude, GPT and Gemini all named the same sure thing.
  lock3: (s, f) => boardAll(s, f, LOCK3(f >= W(3, "same") ? [0, 1, 2] : []), { teams: ["Alabama", "Cincinnati"] }, 1, W(3, "same"), []),
  // Alabama over Cincinnati.
  alaCin: (s, f) => pair(s, f, ["Alabama", "grin"], ["Cincinnati", "set"], HALL, {}, 1, W(3, "over")),
  // Alabama outscored its opponents by 209 points.
  ala209: (s, f) => holder(s, f, "Alabama", DOORP("Alabama"), "grin", {}, -1, W(3, "209")),
  // Cincinnati went 0 and 5 on the road.
  cin05: (s, f) => holder(s, f, "Cincinnati", DOORP("Cincinnati"), "dazed", {}, 1, W(3, "0")),
  // Grok's sure thing was different. Toledo over Georgia Southern, in the Cure Bowl.
  gLock: (s, f) => boardAll(s, f, GLOCK(f >= W(4, "cure") ? [0, 2] : f >= W(4, "toledo") ? [0] : []), GK, 1, W(4, "toledo"), []),
  // Toledo is 11 and 2.
  tol112: (s, f) => holder(s, f, "Toledo", DOORP("Toledo"), "grin", GK, -1, W(4, "11")),

  // ---------------- the Cure Bowl ----------------
  // And that's the exact game GPT and Gemini picked as their upset special.
  upset: (s, f) => boardAll(s, f, UPSET(f >= W(5, "upset") ? [1, 2] : []), {}, 1, W(5, "upset"), []),
  // Georgia Southern is 9 and 4.
  gaso: (s, f) => holder(s, f, "Georgia Southern", DOORP("Georgia Southern"), "smile", {}, -1, W(5, "9")),
  // But both of them said it played the tougher schedule.
  sched: (s, f) => boardAll(s, f, SCHED(f >= W(5, "tougher") ? [0] : []), {}, 1, W(5, "tougher"), []),
  // Both teams won their conference. Both have won 7 straight.
  both: (s, f) => pair(s, f, ["Toledo", "grin"], ["Georgia Southern", "grin"], HALL, {}, 1, W(6, "7")),
  // And Claude took Toledo. 2 AIs against 2.
  cure: (s, f) => boardAll(s, f, CURE(f >= Wn(6, "2", 2) ? [0, 1, 2, 3] : f >= W(6, "claude") ? [0] : []), {}, -1, f >= Wn(6, "2", 2) ? Wn(6, "2", 2) : W(6, "claude"), []),

  // ---------------- how Grok picked ----------------
  // Then there's how Grok picked.
  how: (s, f) => hall(s, f, "grok"),
  // For 34 of its 36 games, it predicted one of 2 scores. 28 to 24. Or 24 to 21.
  g2: (s, f) => boardAll(s, f, G2(f >= W(7, "or") ? [0, 1] : f >= W(7, "28") ? [0] : []), GK, 1, f >= W(7, "or") ? W(7, "or") : W(7, "28"), []),
  // And after its top 8, Grok's list from surest to shakiest is just the bowl schedule. First game to last. So its shakiest pick is the last game of all.
  gOrd: (s, f) => boardAll(s, f, GORD(f >= W(8, "so") ? [4] : f >= W(8, "first") ? [0, 1, 2] : []), GK, -1, f >= W(8, "so") ? W(8, "so") : W(8, "first"), []),
  // LSU over Iowa State.
  lsu: (s, f) => holder(s, f, "LSU", DOORP("LSU"), "smile", GK, 1, W(8, "lsu") + 4),
  // GPT and Gemini had that as their second surest.
  lsu35: (s, f) => boardAll(s, f, LSU35(f >= W(8, "second") ? [0, 1, 2] : [0]), { teams: ["LSU", "Iowa State"] }, -1, W(8, "second"), []),
  // We also added a fifth entry that isn't an AI. It just takes the better record. Ties go to scoring margin.
  fifth: (s, f) => { const k = f >= W(9, "ties") ? 2 : f >= W(9, "it") ? 1 : 0; return boardAll(s, f, FIFTH([k]), {}, 1, [W(9, "isn't"), W(9, "it"), W(9, "ties")][k], []); },
  // Grok matched it on 33 of 36 games.
  g33: (s, f) => boardAll(s, f, G33(f >= W(9, "33") ? [0] : []), GK, -1, W(9, "33"), []),

  // ---------------- going it alone ----------------
  // 18 games split the AIs.
  split: (s, f) => street(s, f, 1, "set"),
  // Who went it alone the most? Claude. 5 times, the other 3 all took the other team. Grok, 4. GPT, 2. Gemini, just one.
  alone: (s, f) => { const at = [W(10, "claude"), W(10, "grok"), W(10, "gpt"), W(10, "gemini")], k = at.filter((x) => f >= x).length - 1;
    return boardAll(s, f, ALONE(k >= 0 ? [k] : []), k === 0 ? CL : k === 1 ? GK : k === 2 ? GP : k === 3 ? GM : {}, 1, k >= 0 ? at[k] : -1, []); },
  // Grok's lone picks come with short reasons. Liberty over New Mexico?
  libNm: (s, f) => pair(s, f, ["Liberty", "smile"], ["New Mexico", "set"], HALL, GK, 1, W(11, "liberty")),
  // Its reason: an 11 and 2 record. Over an 11 and 2 New Mexico.
  why: (s, f) => boardAll(s, f, WHY(f >= Wn(11, "11", 2) ? [0, 1, 2] : f >= W(11, "11") ? [0] : []), { ...GK, teams: ["Liberty", "New Mexico"] }, -1, f >= Wn(11, "11", 2) ? Wn(11, "11", 2) : W(11, "11"), []),

  // ---------------- the close ----------------
  // The first game is Tuesday. Kennesaw State against Tulsa.
  first: (s, f) => boardAll(s, f, FIRST(f >= W(12, "kennesaw") ? [1, 2] : [0]), { teams: ["Tulsa", "Kennesaw State"] }, 1, W(12, "kennesaw")),
  // All 4 AIs took Tulsa.
  tulsa: (s, f) => holder(s, f, "Tulsa", DOORP("Tulsa"), "grin", {}, -1, Wn(12, "tulsa", 2)),
  // We'll score every game, and post the leaderboard after Christmas.
  lead: (s, f) => street(s, f, -1, "smile"),
  // So who are you taking in the Cure Bowl?: the question on a plate, beside the subscribe card
  end: (s, f) => aside(holder(s, f, "Cure Bowl?", DOORP("Cure Bowl?"), "smile", {}, -1, W(12, "cure"), 5.2)),
};

/** every shot is hand-held: a slow sway on top of its move; a shot that names no board shows the one of its part */
const swayed = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, sw = SHAKE.sway * 0.0032 * Math.min(d, 60);
  const board = st.board ?? (st.town ? rb(st.town) : BLANK());
  return { ...st, board, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
// The camera travels from shot to shot instead of cutting. Over a shot's first TRAVEL frames the camera flies from where
// the shot before it ended to this shot's own move. Each AI's part opens with a dive: from high over the lawn, looking
// at the board (whose header names the AI), down into the part's first shot.
const TRAVEL = 9, DIVE = 30;
const SECTION = new Set(["gLock", "how"]);
/** shots that open on a hard cut: the first frame of the video */
const HARD = new Set(["hook", "end"]);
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
  // whose answer is on screen
  { key: "t-c37", kind: "tag", text: "CLAUDE HAIKU 5.5", f0: Af("c37"), f1: B("cNote"), y: 18.2, bg: AI_COL.claude },
  { key: "t-gskip", kind: "tag", text: "GROK 4.7", f0: Af("gSkip"), f1: B("gBoth"), y: 18.2, bg: AI_COL.grok },
  { key: "a-209", kind: "stamp", text: "+209", f0: W(3, "209"), f1: B("ala209"), y: 24, rot: -3, bg: GREEN, fg: "#ffffff", size: 160 },
  { key: "c-05", kind: "stamp", text: "0-5 AWAY", f0: W(3, "0"), f1: B("cin05"), y: 24, rot: -3, bg: RED, fg: "#ffffff", size: 130 },
  { key: "t-glock", kind: "tag", text: "GROK 4.7", f0: Af("gLock"), f1: B("tol112"), y: 18.2, bg: AI_COL.grok },
  { key: "t-112", kind: "stamp", text: "11-2", f0: W(4, "11"), f1: B("tol112"), y: 24, rot: -3, bg: DARK, fg: "#ffffff", size: 160 },
  { key: "u-chips", kind: "chips", text: "GPT|GEMINI", f0: Af("gaso") + 5, f1: B("gaso"), y: 18.6 },
  { key: "u-94", kind: "stamp", text: "9-4", f0: W(5, "9"), f1: B("gaso"), y: 24, rot: -3, bg: DARK, fg: "#ffffff", size: 160 },
  { key: "b-7", kind: "pill", text: "BOTH: 7 STRAIGHT WINS", sub: "both won their conference", f0: W(6, "7"), f1: B("both"), y: 24.5, size: 56 },
  { key: "t-g2", kind: "tag", text: "GROK 4.7", f0: Af("g2"), f1: B("lsu"), y: 18.2, bg: AI_COL.grok },
  { key: "t-g33", kind: "tag", text: "GROK 4.7", f0: Af("g33"), f1: B("g33"), y: 18.2, bg: AI_COL.grok },
  { key: "t-why", kind: "tag", text: "GROK 4.7", f0: Af("libNm"), f1: B("why"), y: 18.2, bg: AI_COL.grok },
  { key: "t-tulsa", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: W(12, "all"), f1: B("tulsa"), y: 18.6 },
] as Item[]).filter((i) => i.f1 > i.f0)
  // every label fits the 1080 px frame with a margin, at its largest pop-in size
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
/** caption words that a label says at the same moment in the same place are left out of the captions: [first frame, end frame) */
export const CAPTION_MUTE: [number, number][] = [];
void expo; void t; void pair; void GREEN; void deptCam;
