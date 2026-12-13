// "Four AIs pick the playoff": the shots. Same town, same format as the pandemic episode (camera travel, a dive at the
// start of each AI's part, a skin per AI). New here: the bracket board on the lawn past the streets depot, and the
// team plates the townsfolk carry. The pictures illustrate the four AIs' saved answers (experiments/runs/cfp-bracket-1)
// and the real committee's bracket (experiments/cfp/season-2026/data-pack.md); nothing a townsperson does is a claim
// of its own. The sources, line by line, are in claims.md.
import { Expr } from "../bridge/toon";
import { V3, FPS, FZ, DEPTS, Dept, AGENT, home, BRD } from "./place";
import { Town, TOWN, BoardSpec, COMMITTEE, BH, B_ROW, B_TOP } from "./spaint";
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
  // 0: We gave 4 AIs the entire college football season, and told each one: pick your own playoff. None of them picked Alabama. And one threw out a team the rules say has to be in.
  ["hook", 0], ["hPick", W(0, "pick") - 2], ["hNone", W(0, "none") - 2], ["hOut", Wn(0, "and", 2) - 2],
  // 1: Here's the setup. Every AI got the same file. All 901 games of the 2026 season, the final rankings, and the committee's real bracket.
  ["setup", A(1)], ["file", W(1, "every") - 2], ["games", W(1, "all") - 2], ["ranks", W(1, "final") - 8], ["realb", W(1, "and") - 2],
  // 2: Then, one job. You are the selection committee now. Build your own 12-team bracket. Agree with the committee... or break its rules.
  ["job", A(2)], ["committee", W(2, "you") - 2], ["build", W(2, "build") - 2], ["agree", W(2, "agree") - 2],
  // 3: Same question, 3 times each. You'll see each AI's first complete answer.
  ["tries", A(3)], ["first", W(3, "you'll") - 2],
  // 4: First, the real bracket. Georgia, Utah, Notre Dame and Wake Forest get a week off. Texas, with 3 losses, is the 5 seed.
  ["real", A(4)], ["byes", W(4, "georgia") - 2], ["texas5", W(4, "texas") - 2],
  // 5: Indiana won the Big Ten... and still has to play on the road, at BYU. And the first 2 teams left out: USC, and Alabama.
  ["ind", A(5)], ["indRoad", W(5, "and") - 2], ["out2", Wn(5, "and", 2) - 2],
  // 6: GPT went after the rulebook. One spot is reserved for the highest-ranked team from the 6 smaller conferences. This year, that's Boise State.
  ["gpt", A(6)], ["rule", W(6, "one") - 2], ["rule2", W(6, "highest") - 2], ["boise", W(6, "this") - 2],
  // 7: GPT cut them, and gave the last spot to USC. Its reason: USC beat UCLA, Ohio State and Washington. Boise State lost at home to San Diego State.
  ["pCut", A(7)], ["pUsc", W(7, "and") - 2], ["pWhy", W(7, "its") - 2], ["pLost", W(7, "boise") - 2],
  // 8: It also moved Indiana from ninth, up to fifth. And it made that Boise State swap in 2 of its 3 tries.
  ["pInd", A(8)], ["p2of3", W(8, "and") - 2],
  // 9: Grok kept the committee's 12 teams... and tore up the order. Texas, the committee's 5 seed, fell to twelfth. Dead last.
  ["grok", A(9)], ["kTexas", W(9, "texas") - 2], ["kLast", W(9, "dead") - 2],
  // 10: Its whole explanation: "10-3, solid but lost conference title." Tennessee fell from sixth to eleventh. Texas Tech jumped from tenth to fifth.
  ["kWhy", W(10, "10-3") - 2], ["kTenn", W(10, "tennessee") - 2], ["kTech", W(10, "texas") - 2],
  // 11: So in Grok's bracket, round 1 is Texas... at Texas Tech. And on its next 2 tries, Grok dropped Boise State for USC, too.
  ["kRound", A(11)], ["kNext", W(11, "and") - 2],
  // 12: Gemini called its own bracket "chalky." Same 12 teams. Same top 4. But it dropped Texas from fifth to tenth.
  ["gemini", A(12)], ["mSame", W(12, "same") - 2], ["mTexas", W(12, "but") - 2],
  // 13: Quote: "A 10-3 team that lost its conference title game by 17 should not be seeded ahead of a 11-2 power conference champion."
  ["mQ1", A(13)], ["mQ2", W(13, "should") - 2], ["mQ3", W(13, "11-2") - 2],
  // 14: That champion is Indiana. Gemini moved it up to sixth, with a home game.
  ["mInd", A(14)], ["mHome", W(14, "with") - 2],
  // 15: Claude's first answer hit its length limit and stopped mid-sentence. So this is its second.
  ["claude", A(15)], ["cSecond", W(15, "so") - 2],
  // 16: Same 12 teams. But it put unbeaten Utah at number 1, ahead of Georgia. And it flipped one game: Indiana hosts BYU.
  ["cSame", A(16)], ["cUtah", W(16, "but") - 2], ["cFlip", W(16, "and") - 2], ["cHosts", W(16, "indiana") - 2],
  // 17: In that answer, Claude picked Utah to win it all. The other 3 picked Georgia.
  ["cChamp", A(17)], ["cOthers", W(17, "the") - 2],
  // 18: Now, the part all 4 agreed on. 12 answers. Alabama made the playoff in 0 of them.
  ["tNow", A(18)], ["tTwelve", W(18, "12") - 2], ["tAla", W(18, "alabama") - 2],
  // 19: All 4 gave Indiana a home game. None seeded Texas higher than the committee did. And not one answer matched the committee's order.
  ["tInd", A(19)], ["tTex", W(19, "none") - 2], ["tOrder", W(19, "and") - 2],
  // 20: The real games start December 18. So... who got it right? The committee... or one of these 4?
  ["lDate", A(20)], ["end", W(20, "so") - 2], ["endAI", W(20, "or") - 2],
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
/** each AI's bracket as the video shows it, seeds 1 to 12: the first complete answer (README rule written before the run).
 *  gpt: gpt-6-1-terra/try-1.json; grok: grok-4-7/try-1.json; gemini: gemini-4-hydrogen/try-1.json;
 *  claude: claude-haiku-5-5/try-2.json (its try 1 stopped at the length limit before the answer was complete) */
export const PICKS: Record<Town, string[]> = {
  gpt: ["Georgia", "Utah", "Notre Dame", "Wake Forest", "Indiana", "Miami", "Texas", "Tennessee", "BYU", "Texas Tech", "Iowa", "USC"],
  grok: ["Georgia", "Utah", "Notre Dame", "Wake Forest", "Texas Tech", "Indiana", "Miami", "BYU", "Iowa", "Boise State", "Tennessee", "Texas"],
  gemini: ["Georgia", "Utah", "Notre Dame", "Wake Forest", "Miami", "Indiana", "Tennessee", "BYU", "Texas Tech", "Texas", "Iowa", "Boise State"],
  claude: ["Utah", "Georgia", "Notre Dame", "Wake Forest", "Texas", "Tennessee", "Miami", "Indiana", "BYU", "Texas Tech", "Iowa", "Boise State"],
};
/** Grok's second and third answers gave the same bracket as each other (grok-4-7/try-2.json, try-3.json) */
export const GROK23 = ["Georgia", "Utah", "Notre Dame", "Wake Forest", "Miami", "Indiana", "Texas Tech", "Texas", "Tennessee", "BYU", "Iowa", "USC"];
const NAVY = "#1c2a4a", DARKB = "#16121a";
const bk = (t: Town, hi: number[] = []): BoardSpec => ({ kind: "bracket", key: t, title: TOWN[t].name + "'S BRACKET", col: TOWN[t].col, rows: PICKS[t], hi });
const realB = (hi: number[] = []): BoardSpec => ({ kind: "bracket", key: "real", title: "THE COMMITTEE", col: NAVY, rows: COMMITTEE, hi, plain: true });
const BLANK: BoardSpec = { kind: "bracket", key: "blank", title: "YOUR PLAYOFF", col: DARKB, rows: Array(12).fill(""), plain: true };
const page = (key: string, title: string, lines: string[], hi: number[] = [], col = DARKB, small = false): BoardSpec => ({ kind: "page", key, title, col, lines, hi, small });
/** the file every AI was given (data-pack.md: 901 games, 138 FBS teams, the committee's top 25 and the AP top 25, the committee's field) */
const FILE = (hi: number[] = []) => page("file", "THE FILE", ["901 GAMES", "138 TEAMS", "THE FINAL TOP 25", "THE REAL BRACKET"], hi);
/** the real automatic-bid rules (data-pack.md section 1) and what prompt.md told the AIs about them */
const RULES = (hi: number[] = []) => page("rules", "THE REAL RULES", ["4 POWER CHAMPIONS: IN", "TOP GROUP OF 6 TEAM: IN", "NOTRE DAME IF TOP 12: IN", "AN AI MAY BREAK THEM"], hi, NAVY, true);
/** how the run went (experiments/cfp/README.md) */
const HOW = (hi: number[] = []) => page("how", "HOW IT RAN", ["SAME FILE, SAME QUESTION", "3 TRIES PER AI", "SHOWN: THE FIRST TRY", "IF IT IS CUT OFF: THE NEXT"], hi, DARKB, true);
/** the games GPT's answer names (try 1, biggest_disagreement), with their scores from the data pack */
const GAMES = (hi: number[] = []) => page("games", "THE GAMES GPT NAMED", ["USC 45, UCLA 10", "USC 30, OHIO STATE 18", "USC 25, WASHINGTON 21", "SAN DIEGO ST 22, BOISE ST 20"], hi, TOWN.gpt.col, true);
/** the last lines of Claude's first answer, as saved (claude-haiku-5-5/try-1.json: the reply ends inside champion_why) */
const CUTOFF = page("cutoff", "CLAUDE, TRY 1", ["\"champion\": \"Georgia\",", "\"champion_why\": \"Only", "one-loss-free? No: Georg", ""], [2], TOWN.claude.col, true);
/** counts over all 12 answers (3 per AI; Claude's cut-off answer lists all 12 of its seeds, so it is counted) */
const TALLY = (hi: number[] = []) => page("tally", "ALL 12 ANSWERS", ["ALABAMA IN THE FIELD: 0", "INDIANA SEEDED 1 TO 8: 11", "TEXAS ABOVE 5TH: 0", "SAME ORDER AS COMMITTEE: 0"], hi, DARKB, true);
/** the real first round (data-pack.md section 3) */
const ROUND1 = page("round1", "ROUND 1, FOR REAL", ["DEC 18: INDIANA AT BYU", "DEC 19: IOWA AT TENNESSEE", "DEC 19: BOISE STATE AT TEXAS", "DEC 19: TEXAS TECH AT MIAMI"], [0], NAVY, true);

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
/** who carries which team's plate (the same person every time) */
const CARRY: Record<string, string> = { "Alabama": "ash", "Boise State": "ivo", "USC": "gus", "Texas": "cora", "Texas Tech": "briggs", "Indiana": "hana", "BYU": "dewey", "Utah": "ellis", "Georgia": "faye" };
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
  return { light: "day", dof: 0, focus: [BX, (yt + yb) / 2, BZ], shadowR: 60, board: b.kind === "bracket" ? { ...b, focus: [a, z] } : b, cam: bandCam(s, f, yb, yt, side, kAt), subjects: [["the rows", [BX, (yt + yb) / 2, BZ - 0.12], 0.3]], ...x }; };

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
const ORDER: Town[] = ["gpt", "grok", "gemini", "claude"];
/** which of n beats of a shot the frame is in, and the frame that beat starts on */
const beat = (s: ShotDef, f: number, n: number): [number, number] => { const k = Math.min(n - 1, Math.floor(((f - s.a) / Math.max(1, s.b - s.a)) * n)); return [k, s.a + Math.round((k * (s.b - s.a)) / n)]; };

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // ---------------- the hook ----------------
  // We gave 4 AIs the entire college football season...: the empty board, the town looking up at it
  hook: (s, f) => { const st = boardAll(s, f, BLANK, {}, 1, -1, ["gus", "june", "ellis"]), c0 = bandShot(BRD.y0, TOP, 1, 1.06), c1 = bandShot(BRD.y0, TOP, -0.3, 1);
    return { ...st, cam: move(c0, c1, f, 0, 40, smooth, 0) }; },
  // ...pick your own playoff.: the top of the empty board
  hPick: (s, f) => rows(s, f, BLANK, 1, 4, {}, -1, W(0, "playoff")),
  // None of them picked Alabama.: Alabama's plate, left outside (0 of the 12 answers has Alabama in the field)
  hNone: (s, f) => holder(s, f, "Alabama", AT.fire, "dazed", {}, 1, W(0, "alabama")),
  // And one threw out a team the rules say has to be in.: the automatic bid, taken out of a hand
  hOut: (s, f) => pass(s, f, "ivo", "june", "bid", HALL, {}, -1, true, Math.max(4, W(0, "threw") - s.a - 2), 9),

  // ---------------- the set-up ----------------
  // Here's the setup.: down the main street, everyone on their doorstep
  setup: (s, f) => ({ light: "day", dof: 0, focus: [-20, 2, 12], shadowR: 160, people: atHome(ALL, "smile", true), cam: streetCam(s, f, -1), subjects: [["the street", [-30, 2.5, 12], 3]] }),
  // Every AI got the same file.: the librarian with the season file
  file: (s, f) => { const p = AT.library, y = 0.93, c = snap(add(p, 0.4, 1.35, -4.4), add(p, 0, 1.2, 0), f, s.a, { fov: 44, roll: 0.04 }, 1.5, 6);
    return { light: "day", dof: 0.6, focus: head(p), closeup: true, people: [P("dewey", p, "smile", 0, { hw: [add(p, 0.22, y - 0.1, -0.2), add(p, -0.22, y - 0.1, -0.2)] })], cards: [{ kind: "file", p: add(p, 0, y, -0.26), spin: -0.03, s: 0.9 }],
      cam: kick(c, f, W(1, "file"), 0.8), subjects: [["Dewey", head(p), 0.25], ["the file", add(p, 0, y, -0.26), 0.2]] }; },
  // All 901 games of the 2026 season...: what is in the file, on the board
  games: (s, f) => boardAll(s, f, FILE(f >= W(1, "901") ? [0] : []), {}, 1, W(1, "901"), []),
  // ...the final rankings...
  ranks: (s, f) => boardAll(s, f, FILE([2]), {}, -1, W(1, "final"), []),
  // ...and the committee's real bracket.
  realb: (s, f) => boardAll(s, f, FILE([3]), {}, 1, W(1, "real"), []),
  // Then, one job.: the mayor at the town hall door
  job: (s, f) => ({ light: "day", dof: 0.4, focus: head(AT.hall), people: [P("june", AT.hall, "smile", 0)], cam: deptCam(s, f, "hall", 1, W(2, "one")), subjects: [["June", head(AT.hall), 0.25]] }),
  // You are the selection committee now.: the whole town, from the other end of the street
  committee: (s, f) => ({ light: "day", dof: 0, focus: [20, 2, 12], shadowR: 160, people: atHome(ALL, "set", true), cam: kick(streetCam(s, f, 1, 2.0), f, W(2, "committee"), 0.8), subjects: [["the street", [30, 2.5, 12], 3]] }),
  // Build your own 12-team bracket.: the empty board
  build: (s, f) => boardAll(s, f, BLANK, {}, -1, W(2, "12-team")),
  // Agree with the committee... or break its rules.: the real rules, the last line marked on "or"
  agree: (s, f) => boardAll(s, f, RULES(f >= W(2, "or") ? [3] : []), {}, 1, W(2, "break"), []),
  // Same question, 3 times each.: the same town hall, a new AI's banner on every beat
  tries: (s, f) => { const [n, f0] = beat(s, f, 4), st = hall(s, f, ORDER[n]); return { ...st, cam: kick(st.cam, f, f0, 0.9) }; },
  // You'll see each AI's first complete answer.: how it ran
  first: (s, f) => boardAll(s, f, HOW(f >= W(3, "first") ? [2] : [1]), {}, 1, W(3, "first"), []),

  // ---------------- the real committee's bracket ----------------
  // First, the real bracket.
  real: (s, f) => boardAll(s, f, realB(), {}, 1, W(4, "real")),
  // Georgia, Utah, Notre Dame and Wake Forest get a week off.: seeds 1 to 4, marked as each is named
  byes: (s, f) => { const hi = [1, ...(f >= W(4, "utah") ? [2] : []), ...(f >= W(4, "notre") ? [3] : []), ...(f >= W(4, "wake") ? [4] : [])]; return rows(s, f, realB(hi), 1, 4, {}, -1, W(4, "week")); },
  // Texas, with 3 losses, is the 5 seed.
  texas5: (s, f) => rows(s, f, realB([5]), 5, 8, {}, 1, W(4, "5")),
  // Indiana won the Big Ten...: seed 9
  ind: (s, f) => rows(s, f, realB([9]), 7, 10, {}, -1, W(5, "big")),
  // ...and still has to play on the road, at BYU.: Indiana's plate carried down the street
  indRoad: (s, f) => { const u = (f - s.a) / FPS, x0 = 30 - 1.25 * u, z = 6.4, p: V3 = [x0, 0, z], carry: V3 = add(p, -0.46, 1.1, 0);
    return { light: "day", dof: 0.3, focus: head(p), people: [P("hana", p, "set", 0, { side: { phase: (u * 1.7) % 1, mirror: true, stride: 0.8, carry } })], cards: [{ kind: "p:Indiana", p: add(carry, -0.12, 0.04, -0.06), spin: 0, s: 1 }],
      cam: { pos: [x0 - 0.9, 1.4, z - 5.8], look: [x0 - 0.5, 1.2, z], fov: 46, roll: 0.02 }, subjects: [["Hana", head(p), 0.25]] }; },
  // And the first 2 teams left out: USC, and Alabama.: the two plates in front of the courthouse
  out2: (s, f) => pair(s, f, ["USC", "dazed"], ["Alabama", "dazed"], COURT, {}, 1, W(5, "usc")),

  // ---------------- GPT-6.1 Terra: try 1 ----------------
  // GPT went after the rulebook.: the dive lands on GPT's board
  gpt: (s, f) => boardAll(s, f, bk("gpt"), GP, 1, W(6, "rulebook")),
  // One spot is reserved...: the mayor with the automatic bid
  rule: (s, f) => mayor(s, f, "bid", "smile", GP, 1, W(6, "reserved")),
  // ...for the highest-ranked team from the 6 smaller conferences.: she hands it over
  rule2: (s, f) => pass(s, f, "june", "ivo", "bid", HALL, GP, -1, false, 6, 14),
  // This year, that's Boise State.: Boise State's plate (11-2, Pac-12 champion; the committee's automatic Group of Six team)
  boise: (s, f) => holder(s, f, "Boise State", HALL, "smile", GP, 1, W(6, "boise")),
  // GPT cut them...: the bid is taken back
  pCut: (s, f) => pass(s, f, "ivo", "june", "bid", HALL, GP, 1, true, Math.max(3, W(7, "cut") - s.a - 2), 8),
  // ...and gave the last spot to USC.: seed 12 on GPT's board
  pUsc: (s, f) => rows(s, f, bk("gpt", [12]), 9, 12, GP, -1, W(7, "usc")),
  // Its reason: USC beat UCLA, Ohio State and Washington.: the games, marked as each is named
  pWhy: (s, f) => boardAll(s, f, GAMES([...(f >= W(7, "ucla") ? [0] : []), ...(f >= W(7, "ohio") ? [1] : []), ...(f >= W(7, "washington") ? [2] : [])]), GP, 1, W(7, "ucla"), []),
  // Boise State lost at home to San Diego State.: Boise State's plate (Nov 21: 20-22 at home)
  pLost: (s, f) => holder(s, f, "Boise State", HALL, "dazed", GP, -1, W(7, "lost")),
  // It also moved Indiana from ninth, up to fifth.: seed 5 on GPT's board
  pInd: (s, f) => rows(s, f, bk("gpt", [5]), 5, 8, GP, 1, W(8, "fifth")),
  // And it made that Boise State swap in 2 of its 3 tries.: USC's plate (GPT tries 1 and 2)
  p2of3: (s, f) => holder(s, f, "USC", HALL, "grin", GP, -1, W(8, "2")),

  // ---------------- Grok 4.7: try 1 ----------------
  // Grok kept the committee's 12 teams... and tore up the order.
  grok: (s, f) => boardAll(s, f, bk("grok"), GK, 1, W(9, "tore")),
  // Texas, the committee's 5 seed, fell to twelfth.: seed 12 on Grok's board
  kTexas: (s, f) => rows(s, f, bk("grok", [12]), 9, 12, GK, -1, W(9, "twelfth")),
  // Dead last. Its whole explanation:: Texas's plate
  kLast: (s, f) => holder(s, f, "Texas", HALL, "dazed", GK, 1, W(9, "last")),
  // "10-3, solid but lost conference title.": the same plate, the other side (the "why" of seed 12 in grok-4-7/try-1.json)
  kWhy: (s, f) => holder(s, f, "Texas", HALL, "nervous", GK, -1, W(10, "10-3"), 5.0),
  // Tennessee fell from sixth to eleventh.: seed 11
  kTenn: (s, f) => rows(s, f, bk("grok", [11]), 9, 12, GK, 1, W(10, "eleventh")),
  // Texas Tech jumped from tenth to fifth.: seed 5
  kTech: (s, f) => rows(s, f, bk("grok", [5]), 5, 8, GK, -1, W(10, "fifth")),
  // So in Grok's bracket, round 1 is Texas... at Texas Tech.: the two plates (5 v 12 at the higher seed's home)
  kRound: (s, f) => pair(s, f, ["Texas", "nervous"], ["Texas Tech", "grin"], HALL, GK, 1, W(11, "at")),
  // And on its next 2 tries, Grok dropped Boise State for USC, too.: the bracket of its tries 2 and 3, seed 12
  kNext: (s, f) => rows(s, f, { kind: "bracket", key: "grok23", title: "GROK: TRIES 2 AND 3", col: TOWN.grok.col, rows: GROK23, hi: [12] }, 9, 12, GK, -1, W(11, "usc")),

  // ---------------- Gemini 4 Hydrogen: try 1 ----------------
  // Gemini called its own bracket "chalky."
  gemini: (s, f) => boardAll(s, f, bk("gemini"), GM, 1, W(12, "chalky")),
  // Same 12 teams. Same top 4.: seeds 1 to 4
  mSame: (s, f) => rows(s, f, bk("gemini", f >= W(12, "top") ? [1, 2, 3, 4] : []), 1, 4, GM, -1, W(12, "top")),
  // But it dropped Texas from fifth to tenth.: seed 10
  mTexas: (s, f) => rows(s, f, bk("gemini", [10]), 9, 12, GM, 1, W(12, "tenth")),
  // "A 10-3 team that lost its conference title game by 17...": Texas's plate (SEC title game: Georgia 34, Texas 17)
  mQ1: (s, f) => holder(s, f, "Texas", HALL, "nervous", GM, 1, W(13, "17")),
  // "...should not be seeded ahead of...": Texas and Indiana side by side
  mQ2: (s, f) => pair(s, f, ["Texas", "nervous"], ["Indiana", "smile"], HALL, GM, -1, W(13, "ahead")),
  // "...a 11-2 power conference champion.": Indiana's plate (Big Ten title game: Indiana 31, UCLA 21)
  mQ3: (s, f) => holder(s, f, "Indiana", add(HALL, -0.72, 0, 0), "smile", GM, 1, W(13, "champion")),
  // That champion is Indiana. Gemini moved it up to sixth...: seed 6
  mInd: (s, f) => rows(s, f, bk("gemini", [6]), 5, 8, GM, -1, W(14, "sixth")),
  // ...with a home game.: Indiana's plate at its carrier's own door
  mHome: (s, f) => holder(s, f, "Indiana", AT.hospital, "smile", GM, 1, W(14, "home"), 5.2),

  // ---------------- Claude Haiku 5.5: try 1 cut off, try 2 shown ----------------
  // Claude's first answer hit its length limit and stopped mid-sentence.: the last lines of that answer
  claude: (s, f) => boardAll(s, f, CUTOFF, CL, 1, W(15, "stopped"), []),
  // So this is its second.
  cSecond: (s, f) => boardAll(s, f, bk("claude"), CL, -1, W(15, "second")),
  // Same 12 teams.: the foot of the board, Boise State still in
  cSame: (s, f) => rows(s, f, bk("claude"), 9, 12, CL, 1, W(16, "12")),
  // But it put unbeaten Utah at number 1, ahead of Georgia.
  cUtah: (s, f) => rows(s, f, bk("claude", f >= W(16, "ahead") ? [1, 2] : [1]), 1, 4, CL, -1, W(16, "1")),
  // And it flipped one game...: seeds 8 and 9
  cFlip: (s, f) => rows(s, f, bk("claude", [8, 9]), 7, 10, CL, 1, W(16, "flipped")),
  // ...Indiana hosts BYU.: the two plates
  cHosts: (s, f) => pair(s, f, ["Indiana", "smile"], ["BYU", "set"], HALL, CL, -1, W(16, "hosts")),
  // In that answer, Claude picked Utah to win it all.: the mayor hands Utah's carrier the cup
  cChamp: (s, f) => { const st = holder(s, f, "Utah", add(HALL, -0.7, 0, 0), "grin", CL, 1, W(17, "utah"), 5.0), j = add(HALL, 0.75, 0, 0), y = 0.93;
    return { ...st, people: [...st.people!, P("june", j, "smile", -1, { hw: [add(j, 0.2, y - 0.12, -0.2), add(j, -0.2, y - 0.12, -0.2)] })], cards: [...st.cards!, { kind: "cup", p: add(j, 0, y, -0.26), spin: 0, s: 0.8 }],
      cam: mv(s, f, { pos: add(HALL, 0.4, 1.35, -6.2), look: add(HALL, 0, 1.2, 0), fov: 46, roll: 0.04 }, { pos: add(HALL, -0.1, 1.3, -5.7), look: add(HALL, 0, 1.2, 0), fov: 46, roll: -0.03 }), closeup: false, subjects: [["Ellis", head(add(HALL, -0.7, 0, 0)), 0.25], ["June", head(j), 0.25]] }; },
  // The other 3 picked Georgia.: Georgia's plate and the cup
  cOthers: (s, f) => { const st = holder(s, f, "Georgia", add(HALL, -0.7, 0, 0), "smile", {}, -1, W(17, "georgia"), 5.0), j = add(HALL, 0.75, 0, 0), y = 0.93;
    return { ...st, people: [...st.people!, P("june", j, "smile", -1, { hw: [add(j, 0.2, y - 0.12, -0.2), add(j, -0.2, y - 0.12, -0.2)] })], cards: [...st.cards!, { kind: "cup", p: add(j, 0, y, -0.26), spin: 0, s: 0.8 }],
      cam: kick(mv(s, f, { pos: add(HALL, -0.4, 1.35, -6.2), look: add(HALL, 0, 1.2, 0), fov: 46, roll: -0.04 }, { pos: add(HALL, 0.1, 1.3, -5.7), look: add(HALL, 0, 1.2, 0), fov: 46, roll: 0.03 }), f, W(17, "georgia"), 0.9), closeup: false, subjects: [["Faye", head(add(HALL, -0.7, 0, 0)), 0.25], ["June", head(j), 0.25]] }; },

  // ---------------- what all four agreed on ----------------
  // Now, the part all 4 agreed on.: the whole street
  tNow: (s, f) => ({ light: "day", dof: 0, focus: [-20, 2, 12], shadowR: 160, people: atHome(ALL, "set", true), cam: streetCam(s, f, -1), subjects: [["the street", [-30, 2.5, 12], 3]] }),
  // 12 answers.: the count, on the board
  tTwelve: (s, f) => boardAll(s, f, TALLY([]), {}, 1, W(18, "12"), []),
  // Alabama made the playoff in 0 of them.: Alabama's plate
  tAla: (s, f) => holder(s, f, "Alabama", AT.fire, "dazed", {}, -1, W(18, "0"), 5.2),
  // All 4 gave Indiana a home game.: Indiana's plate at its carrier's own door (seeds 5, 6, 6 and 8 in the four brackets shown)
  tInd: (s, f) => holder(s, f, "Indiana", AT.hospital, "grin", {}, 1, W(19, "home"), 5.2),
  // None seeded Texas higher than the committee did.: Texas's plate (seeds 5, 7, 10 and 12 in the four shown; never above 5 in all 12)
  tTex: (s, f) => holder(s, f, "Texas", AT.streets, "nervous", {}, -1, W(19, "higher"), 5.2),
  // And not one answer matched the committee's order.: the count
  tOrder: (s, f) => boardAll(s, f, TALLY([3]), {}, 1, W(19, "matched"), []),

  // ---------------- the close ----------------
  // The real games start December 18.: the real first round
  lDate: (s, f) => boardAll(s, f, ROUND1, {}, -1, W(20, "18"), []),
  // So... who got it right? The committee...: the committee's bracket
  end: (s, f) => boardAll(s, f, realB(), {}, 1, W(20, "committee")),
  // ...or one of these 4?: the four AIs' brackets, one after the other
  endAI: (s, f) => { const n = Math.floor((f - s.a) / 14) % 4, tw = ORDER[n]; return boardAll(s, f, bk(tw), { town: tw }, -1, s.a + n * 14 + (n ? 0 : 99999)); },
};

/** every shot is hand-held: a slow sway on top of its move; a shot that names no board shows the one of its part */
const swayed = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, sw = SHAKE.sway * 0.0032 * Math.min(d, 60);
  const board = st.board ?? (st.town ? bk(st.town) : s.a < A(4) ? BLANK : realB());
  return { ...st, board, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
// The camera travels from shot to shot instead of cutting. Over a shot's first TRAVEL frames the camera flies from where
// the shot before it ended to this shot's own move. Each AI's part opens with a dive: from high over the lawn, looking
// at the bracket board (whose header names the AI), down into the part's first shot.
const TRAVEL = 9, DIVE = 30;
const SECTION = new Set(["claude", "gpt", "grok", "gemini"]);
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
const RED = "#d2262a", DARK = "#1c1a24";
export const AI_COL: Record<Town, string> = { claude: "#d97745", gpt: "#12a37f", grok: "#22222a", gemini: "#3f7fe8" };
export const ITEMS = (): Item[] => ([
  { key: "four", kind: "chips", text: "GPT|GROK|GEMINI|CLAUDE", f0: 0, f1: B("hook"), y: 18.6 },
  { key: "h-out", kind: "stamp", text: "OUT", f0: W(0, "alabama") + 2, f1: B("hNone"), y: 23, rot: -4, bg: RED, fg: "#ffffff", size: 150 },
  { key: "r-93", kind: "pill", text: "BOTH 9-3", f0: W(5, "usc"), f1: B("out2"), y: 23, size: 84 },
  // whose bracket is on screen, all through each AI's part
  { key: "t-gpt", kind: "tag", text: "GPT-6.1 TERRA", f0: Af("gpt"), f1: B("p2of3"), y: 18.2, bg: AI_COL.gpt },
  { key: "t-grok", kind: "tag", text: "GROK 4.7", f0: Af("grok"), f1: B("kNext"), y: 18.2, bg: AI_COL.grok },
  { key: "t-gemini", kind: "tag", text: "GEMINI 4 HYDROGEN", f0: Af("gemini"), f1: B("mHome"), y: 18.2, bg: AI_COL.gemini },
  { key: "t-claude", kind: "tag", text: "CLAUDE HAIKU 5.5", f0: Af("claude"), f1: B("cChamp"), y: 18.2, bg: AI_COL.claude },
  { key: "p-boise", kind: "pill", text: "11-2, PAC-12 CHAMPION", f0: W(6, "boise"), f1: B("boise"), y: 24.5, size: 62 },
  { key: "p-lost", kind: "stamp", text: "20-22", f0: W(7, "lost"), f1: B("pLost"), y: 25, rot: -3, bg: RED, fg: "#ffffff", size: 130 },
  { key: "p-12", kind: "stamp", text: "TRIES 1 AND 2", f0: W(8, "2"), f1: B("p2of3"), y: 25, rot: 3, bg: DARK, fg: "#ffffff", size: 84 },
  { key: "k-last", kind: "stamp", text: "12 OF 12", f0: W(9, "last"), f1: B("kLast"), y: 25, rot: -3, bg: RED, fg: "#ffffff", size: 120 },
  { key: "k-words", kind: "pill", text: "GROK'S OWN WORDS", f0: W(10, "10-3"), f1: B("kWhy"), y: 24.5, size: 62 },
  { key: "k-r1", kind: "pill", text: "SEED 12 AT SEED 5", f0: W(11, "at"), f1: B("kRound"), y: 24.5, size: 66 },
  { key: "m-sec", kind: "stamp", text: "GEORGIA 34, TEXAS 17", f0: W(13, "lost"), f1: B("mQ1"), y: 25, rot: -2, bg: RED, fg: "#ffffff", size: 78 },
  { key: "m-b10", kind: "stamp", text: "INDIANA 31, UCLA 21", f0: W(13, "champion") - 4, f1: B("mQ3"), y: 25, rot: 2, bg: DARK, fg: "#ffffff", size: 78 },
  { key: "c-cut", kind: "stamp", text: "CUT OFF", f0: W(15, "stopped"), f1: B("claude"), y: 55, rot: -4, bg: RED, fg: "#ffffff", size: 120 },
  { key: "c-host", kind: "pill", text: "REAL BRACKET: BYU HOSTS", f0: W(16, "hosts"), f1: B("cHosts"), y: 24.5, size: 58 },
  { key: "c-three", kind: "chips", text: "GPT|GROK|GEMINI", f0: W(17, "other"), f1: B("cOthers"), y: 23.5 },
  { key: "t-ala", kind: "stamp", text: "0 OF 12", f0: W(18, "0"), f1: B("tAla"), y: 25, rot: -3, bg: RED, fg: "#ffffff", size: 130 },
  { key: "t-ind", kind: "pill", text: "SEEDS 5, 6, 6 AND 8", f0: W(19, "home"), f1: B("tInd"), y: 24.5, size: 66 },
  { key: "t-tex", kind: "pill", text: "SEEDS 5, 7, 10 AND 12", f0: W(19, "higher"), f1: B("tTex"), y: 24.5, size: 62 },
  { key: "four2", kind: "chips", text: "GPT|GROK|GEMINI|CLAUDE", f0: W(20, "or"), f1: TOTAL, y: 18.6 },
] as Item[]).filter((i) => i.f1 > i.f0)
  // every label fits the 1080 px frame with a margin, at its largest pop-in size
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
/** caption words that a label says at the same moment in the same place are left out of the captions: [first frame, end frame) */
export const CAPTION_MUTE: [number, number][] = [];
void expo; void t;
