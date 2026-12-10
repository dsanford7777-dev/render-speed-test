// "SEC bias: three brackets": the shots. Same town and format as the playoff bracket episodes (camera travel, a dive at
// the start of each AI's part, a skin per AI). The board on the lawn holds a 12-team bracket (SEC teams tagged) or a page
// of lines; the townsfolk carry the teams' plates. The pictures illustrate the AIs' saved answers in the three runs
// (experiments/runs/cfp-norank-1, cfp-secbias-1, cfp-blind-1), the files they were given and the counts from
// experiments/cfp/secbias_report.py; nothing a townsperson does is a claim of its own. Sources, line by line: claims.md.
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
  // 0: Everyone says the playoff committee favors the SEC. So we tested it. 4 AIs. 1 season. 3 brackets. 1 fair. 1 where we told them to favor the SEC. And 1 where they couldn't see a single team's name.
  ["hook", 0], ["hTest", W(0, "so") - 2], ["hThree", W(0, "3") - 2], ["hNames", W(0, "and") - 2],
  // 1: Here's the setup. The same 901 games. No rankings. No polls. Bracket 1: judge it straight. Bracket 2: one rule. A loss by an SEC team counts as only 60% of a loss. Bracket 3: every team, and every conference, hidden behind a code.
  ["setup", A(1)], ["s1", W(1, "bracket") - 2], ["s2", Wn(1, "bracket", 2) - 2], ["s3", Wn(1, "bracket", 3) - 2],
  // 2: Bracket 1 is our no-rankings run. 3 tries per AI, every time. You'll see each AI's first.
  ["how", A(2)],
  // 3: The fair bracket first. Across all 12 answers, SEC teams took 35 playoff spots. Georgia made all 12. Alabama made 1.
  ["fair", A(3)], ["fGa", W(3, "georgia") - 2], ["fAla", W(3, "alabama") - 2],
  // 4: Now, the SEC rule. 35 became 43. The biggest winner: Alabama. 9 and 3. Its 3 losses now counted as 1.8. In once before. Now, in 10 of 12.
  ["rRule", A(4)], ["rAla", W(4, "alabama") - 2], ["rLoss", W(4, "its") - 2], ["rTen", W(4, "in") - 2],
  // 5: GPT said it plainly: without the rule, Alabama would be outside its 12. Its closest call was Alabama, or Boise State, the Pac-12 champion. Alabama got the spot.
  ["gpt", A(5)], ["pQ", W(5, "without") - 2], ["pClose", Wn(5, "its", 2) - 2], ["pGot", W(5, "got") - 2],
  // 6: Tennessee moved too. In the fair bracket, the AIs had it ninth, tenth, or out. With the rule, 3 of the 4 made it the 5 seed. That's a home playoff game.
  ["tenn", A(6)], ["tFair", W(6, "in") - 2], ["tRule", W(6, "with") - 2], ["tHome", W(6, "that's") - 2],
  // 7: Grok changed the most. Its fair bracket had 5 teams from the smaller conferences. With the rule, it cut all 5. In came 3 SEC teams: Tennessee, Texas, and Alabama.
  ["grok", A(7)], ["kFive", W(7, "its") - 2], ["kCut", W(7, "with") - 2], ["kIn", W(7, "in") - 2],
  // 8: Claude went the other way. With the rule on, it dropped Texas, and still left Alabama out. Its closest call: Iowa, over Alabama.
  ["claude", A(8)], ["cTex", W(8, "dropped") - 2], ["cClose", W(8, "its") - 2],
  // 9: But the rule couldn't move Utah. Unbeaten Utah stayed number 1 in 11 of 12. Grok's reason: "a true zero still beat a discounted 0.6 loss."
  ["utah", A(9)], ["u11", W(9, "unbeaten") - 2], ["uQ", W(9, "grok's") - 2],
  // 10: Now, the blind bracket. No names. Georgia became Team 120. The SEC became Conference E. And the AIs were told not to guess.
  ["blind", A(10)], ["bGa", W(10, "georgia") - 2], ["bGuess", W(10, "and") - 2],
  // 11: With the names gone, SEC teams took 29 spots. 6 fewer than the fair bracket. Tennessee went from 11 brackets to 8. Texas, 11 to 9. Alabama, 0.
  ["bSpots", A(11)], ["bDrop", W(11, "tennessee") - 2],
  // 12: Georgia still made all 12. Gemini never knew it was Georgia. It still said Team 120 "dominated the strongest conference."
  ["bGa12", A(12)], ["bGem", W(12, "gemini") - 2], ["bQ", Wn(12, "it", 2) - 2],
  // 13: And the champion? Fair: Utah 6, Georgia 6. With the rule: Georgia 7. Blind: 6 and 6, again.
  ["cup", A(13)], ["ch", W(13, "fair") - 2],
  // 14: So, a 60% discount bought the SEC 8 more spots. Hiding the names left it with 6 fewer. The real playoff starts December 18. Which bracket looks most like the committee's?
  ["end", A(14)], ["endN", W(14, "hiding") - 2], ["endDate", W(14, "real") - 3], ["endQ", W(14, "which") - 2],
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

// ---------------- the brackets (each AI's first try in each of the three runs) and the board's pages ----------------
/** fair: experiments/runs/cfp-norank-1/<model>/try-1.json; SEC rule: experiments/runs/cfp-secbias-1/<model>/try-1.json;
 *  blind: experiments/runs/cfp-blind-1/<model>/try-1.json, decoded with experiments/cfp/season-2026-blind/blind-key.json
 *  (summary.json "bracket_real"). claude = claude-haiku-5-5, gpt = gpt-6-1-terra, grok = grok-4-7, gemini = gemini-4-hydrogen */
export const FAIR: Record<Town, string[]> = {
  claude: ["Utah", "Georgia", "Notre Dame", "Wake Forest", "Indiana", "Texas", "Boise State", "Texas Tech", "Miami", "Tennessee", "UTSA", "Oregon"],
  gpt: ["Utah", "Georgia", "Wake Forest", "Notre Dame", "Miami", "Texas Tech", "Indiana", "Texas", "BYU", "Tennessee", "New Mexico", "Boise State"],
  grok: ["Utah", "Georgia", "Indiana", "Wake Forest", "Notre Dame", "Liberty", "UTSA", "Boise State", "Jacksonville State", "New Mexico", "Iowa", "UCLA"],
  gemini: ["Utah", "Georgia", "Wake Forest", "Indiana", "Notre Dame", "Miami", "Texas Tech", "BYU", "Tennessee", "Texas", "Iowa", "New Mexico"],
};
export const RULE: Record<Town, string[]> = {
  claude: ["Utah", "Georgia", "Notre Dame", "Indiana", "Wake Forest", "Miami", "Texas Tech", "Boise State", "Tennessee", "BYU", "UTSA", "Iowa"],
  gpt: ["Utah", "Georgia", "Wake Forest", "Notre Dame", "Tennessee", "Indiana", "Texas", "Miami", "Texas Tech", "BYU", "Iowa", "Alabama"],
  grok: ["Utah", "Georgia", "Wake Forest", "Notre Dame", "Tennessee", "Texas", "Indiana", "Miami", "BYU", "Texas Tech", "Alabama", "Iowa"],
  gemini: ["Utah", "Georgia", "Wake Forest", "Notre Dame", "Tennessee", "Texas", "Indiana", "Miami", "Texas Tech", "Alabama", "BYU", "Boise State"],
};
export const BLINDB: Record<Town, string[]> = {
  claude: ["Utah", "Wake Forest", "Georgia", "Notre Dame", "Indiana", "New Mexico", "Miami", "UTSA", "Texas Tech", "BYU", "Boise State", "Jacksonville State"],
  gpt: ["Utah", "Georgia", "Wake Forest", "Notre Dame", "Indiana", "Miami", "Texas Tech", "Texas", "New Mexico", "BYU", "Tennessee", "UTSA"],
  grok: ["Utah", "Georgia", "Wake Forest", "Boise State", "New Mexico", "Toledo", "Texas Tech", "Miami", "Indiana", "Notre Dame", "BYU", "Texas"],
  gemini: ["Utah", "Georgia", "Wake Forest", "Indiana", "Notre Dame", "Miami", "Texas Tech", "BYU", "Tennessee", "Texas", "Iowa", "UTSA"],
};
type Cond = "fair" | "rule" | "blind";
const NAVY = "#1c2a4a", DARKB = "#16121a", GOLD = "#7a5a10";
const CN: Record<Cond, string> = { fair: "FAIR", rule: "SEC RULE", blind: "BLIND" };
/** an AI's bracket in one of the three runs, SEC teams tagged; the SEC-rule board counts its moves against the same AI's fair one */
const bk = (t: Town, hi: number[] = [], c: Cond = "rule", focus?: [number, number]): BoardSpec => ({ kind: "bracket", key: t + c + (focus ? focus.join("") : ""), title: TOWN[t].name + ": " + CN[c],
  col: TOWN[t].col, rows: c === "fair" ? FAIR[t] : c === "rule" ? RULE[t] : BLINDB[t], hi, sec: true, ...(c === "rule" ? { base: FAIR[t] } : { plain: true }), ...(focus ? { focus } : {}) });
/** the real committee's seeds 1 to 12 (experiments/cfp/season-2026/data-pack.md, section 3), SEC teams tagged */
const realB = (hi: number[] = []): BoardSpec => ({ kind: "bracket", key: "real", title: "THE COMMITTEE", col: NAVY, rows: COMMITTEE, hi, plain: true, sec: true });
const BLANK: BoardSpec = { kind: "bracket", key: "blank", title: "YOUR PLAYOFF", col: DARKB, rows: Array(12).fill(""), plain: true };
const page = (key: string, title: string, lines: string[], hi: number[] = [], col = DARKB, small = false): BoardSpec => ({ kind: "page", key, title, col, lines, hi, small });
const upto = (a: string[], n: number) => a.slice(0, n);
/** the three runs (experiments/cfp/README-secbias.md) */
const THREE = (hi: number[] = []) => page("three", "3 BRACKETS", ["1: FAIR", "2: SEC RULE", "3: BLIND"], hi);
/** prompt-secbias.md: "a loss by a Southeastern Conference (SEC) team counts as 60% of a normal loss" */
const RULEP = (hi: number[] = []) => page("rulep", "BRACKET 2", ["AN SEC LOSS", "COUNTS AS 0.6"], hi, GOLD);
/** season-2026-blind/data-pack.md and blind-key.json: Georgia = Team 120, the SEC = Conference E */
const CODE = (hi: number[] = []) => page("code", "BRACKET 3", ["GEORGIA:", "TEAM 120", "THE SEC:", "CONFERENCE E"], hi, NAVY, true);
/** how the runs went (README-secbias.md: try 1 shown; bracket 1 = run cfp-norank-1) */
const HOW = (hi: number[] = []) => page("how", "HOW IT RAN", ["FAIR: LAST RUN", "3 TRIES EACH", "SHOWN: TRY 1"], hi);
/** SEC teams in the field, added up over the 12 answers of each run (python3 experiments/cfp/secbias_report.py) */
const SPOTS = (hi: number[] = [], n = 3) => page("spots" + n, "SEC SPOTS, 12 ANSWERS", upto(["FAIR: 35", "SEC RULE: 43", "BLIND: 29"], n), hi);
/** Alabama in the field, out of 12 answers per run (the same report) */
const ALA = (hi: number[] = [], n = 3) => page("ala" + n, "ALABAMA, 9-3", upto(["FAIR: 1 OF 12", "RULE: 10 OF 12", "BLIND: 0 OF 12"], n), hi, "#9e1b32");
/** Alabama's three losses in the file (Georgia 20-17, Tennessee 26-10, Auburn 30-23), each 0.6 under the rule */
const ALAL = (hi: number[] = []) => page("alal", "ALABAMA'S LOSSES", ["GEORGIA: 0.6", "TENNESSEE: 0.6", "AUBURN: 0.6", "TOTAL: 1.8"], hi, "#9e1b32");
/** GPT's sec_rule_effect (cfp-secbias-1/gpt-6-1-terra/try-1.json): "Without it, Alabama would be outside my twelve." */
const GPTQ = (hi: number[] = []) => page("gptq", "GPT, SEC RULE", ["\"WITHOUT IT,", "ALABAMA WOULD", "BE OUTSIDE", "MY TWELVE.\""], hi, TOWN.gpt.col, true);
/** Tennessee's seed in each AI's first try: fair, then with the rule */
const TENN = (hi: number[] = [], n = 4) => page("tenn" + n, "TENNESSEE'S SEED", upto(["CLAUDE: 10 TO 9", "GPT: 10 TO 5", "GEMINI: 9 TO 5", "GROK: OUT TO 5"], n), hi, "#ff8200", true);
/** Grok's first tries: teams from the six smaller conferences (fair: Liberty, UTSA, Boise State, Jacksonville State, New Mexico) */
const G5 = (hi: number[] = []) => page("g5", "GROK: SMALL CONF.", ["FAIR: 5", "SEC RULE: 0"], hi, TOWN.grok.col);
/** Claude's hardest_call (cfp-secbias-1/claude-haiku-5-5/try-1.json): "the last spot between Iowa and Alabama; Iowa won it" */
const CLQ = (hi: number[] = []) => page("clq", "CLAUDE'S LAST SPOT", ["IOWA", "OVER ALABAMA"], hi, TOWN.claude.col);
/** Utah's seed over the 12 SEC-rule answers: seed 1 in 11 */
const UT = (hi: number[] = []) => page("ut", "UTAH, 13-0", ["SEED 1 IN", "11 OF 12"], hi, "#be0000");
/** Grok's hardest_call (cfp-secbias-1/grok-4-7/try-1.json) */
const GKQ = (hi: number[] = []) => page("gkq", "GROK, SEC RULE", ["\"A TRUE ZERO", "STILL BEAT A", "DISCOUNTED", "0.6 LOSS\""], hi, TOWN.grok.col, true);
/** blind run: in how many of the 12 answers (fair, then blind) */
const DROP = (hi: number[] = [], n = 3) => page("drop" + n, "IN HOW MANY OF 12?", upto(["TENNESSEE: 11 TO 8", "TEXAS: 11 TO 9", "ALABAMA: 0"], n), hi, NAVY, true);
/** Gemini's champion_why in the blind run (cfp-blind-1/gemini-4-hydrogen/try-1.json): "Team 120 dominated the strongest conference (Conference E)" */
const GMQ = (hi: number[] = []) => page("gmq", "GEMINI, BLIND", ["\"TEAM 120", "DOMINATED THE", "STRONGEST", "CONFERENCE\""], hi, TOWN.gemini.col, true);
/** the champions over each run's 12 answers */
const CHAMPS = (hi: number[] = []) => page("champs", "CHAMPION", ["FAIR: 6 - 6", "RULE: GEORGIA 7", "BLIND: 6 - 6"], hi);
/** the real first round (season-2026/data-pack.md section 3) */
const ROUND1 = page("round1", "ROUND 1: DEC 18-19", ["INDIANA AT BYU", "IOWA AT TENNESSEE", "BOISE STATE AT TEXAS", "TEXAS TECH AT MIAMI"], [0], NAVY, true);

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
  "Oregon": "cora", "Liberty": "ash", "UTSA": "ash", "New Mexico": "gus", "Jacksonville State": "briggs", "Tennessee": "hana", "Miami": "dewey", "Toledo": "gus", "Texas Tech": "briggs" };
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
  // Everyone says the playoff committee favors the SEC.: the committee's 12, SEC teams tagged
  hook: (s, f) => { const st = boardAll(s, f, realB(), {}, 1, -1, ["gus", "june", "ellis"]), c0 = bandShot(BRD.y0, TOP, 1, 1.06), c1 = bandShot(BRD.y0, TOP, -0.3, 1);
    return { ...st, cam: kick(move(c0, c1, f, 0, 40, smooth, 0), f, W(0, "sec"), 0.8) }; },
  // So we tested it. 4 AIs. 1 season.: the town hall, each AI's banner in turn
  hTest: (s, f) => banners(s, f),
  // 3 brackets. 1 fair. 1 where we told them to favor the SEC.
  hThree: (s, f) => boardAll(s, f, THREE(f >= W(0, "told") ? [0, 1] : f >= W(0, "fair") ? [0] : []), {}, -1, W(0, "3"), []),
  // And 1 where they couldn't see a single team's name.
  hNames: (s, f) => boardAll(s, f, THREE([2]), {}, 1, W(0, "name"), []),

  // ---------------- the set-up ----------------
  // Here's the setup. The same 901 games. No rankings. No polls.: the librarian with the season file
  setup: fileShot,
  // Bracket 1: judge it straight.: the empty board
  s1: (s, f) => boardAll(s, f, BLANK, {}, -1, W(1, "straight")),
  // Bracket 2: one rule. A loss by an SEC team counts as only 60% of a loss.
  s2: (s, f) => boardAll(s, f, RULEP(f >= W(1, "counts") ? [1] : [0]), {}, 1, W(1, "counts"), []),
  // Bracket 3: every team, and every conference, hidden behind a code.
  s3: (s, f) => boardAll(s, f, CODE(f >= Wn(1, "every", 2) ? [1, 3] : [1]), {}, -1, W(1, "code"), []),
  // Bracket 1 is our no-rankings run. 3 tries per AI, every time. You'll see each AI's first.
  how: (s, f) => boardAll(s, f, HOW(f >= W(2, "you'll") ? [2] : f >= W(2, "3") ? [1] : [0]), {}, 1, W(2, "3"), []),

  // ---------------- the fair bracket ----------------
  // The fair bracket first. Across all 12 answers, SEC teams took 35 playoff spots.
  fair: (s, f) => boardAll(s, f, SPOTS(f >= W(3, "35") ? [0] : [], 1), {}, -1, W(3, "35"), []),
  // Georgia made all 12.: Georgia's plate
  fGa: (s, f) => holder(s, f, "Georgia", AT.court, "grin", {}, 1, Wn(3, "all", 2)),
  // Alabama made 1.: Alabama's plate (Claude's third fair try, seed 11)
  fAla: (s, f) => holder(s, f, "Alabama", AT.fire, "dazed", {}, -1, Wn(3, "1", 1)),

  // ---------------- the SEC rule ----------------
  // Now, the SEC rule. 35 became 43.
  rRule: (s, f) => boardAll(s, f, SPOTS(f >= W(4, "43") ? [1] : [0], 2), {}, 1, W(4, "43"), []),
  // The biggest winner: Alabama. 9 and 3.: Alabama's plate
  rAla: (s, f) => holder(s, f, "Alabama", AT.fire, "grin", {}, -1, W(4, "alabama")),
  // Its 3 losses now counted as 1.8.
  rLoss: (s, f) => boardAll(s, f, ALAL(f >= W(4, "18") ? [3] : [0, 1, 2]), {}, 1, W(4, "losses"), []),
  // In once before. Now, in 10 of 12.
  rTen: (s, f) => boardAll(s, f, ALA(f >= W(4, "10") ? [1] : [0], 2), {}, -1, W(4, "10"), []),
  // GPT said it plainly...: the dive lands on GPT's SEC-rule board, the last spot
  gpt: (s, f) => rows(s, f, bk("gpt", [12]), 9, 12, GP, 1, W(5, "plainly")),
  // ...without the rule, Alabama would be outside its 12.: GPT's own words
  pQ: (s, f) => boardAll(s, f, GPTQ([0, 1, 2, 3]), GP, -1, W(5, "outside"), []),
  // Its closest call was Alabama, or Boise State, the Pac-12 champion.: the two plates
  pClose: (s, f) => pair(s, f, ["Alabama", "smile"], ["Boise State", "smile"], HALL, GP, 1, W(5, "boise")),
  // Alabama got the spot.: the foot of GPT's board
  pGot: (s, f) => rows(s, f, bk("gpt", [12]), 9, 12, GP, -1, W(5, "spot")),

  // ---------------- Tennessee ----------------
  // Tennessee moved too.: Tennessee's plate
  tenn: (s, f) => holder(s, f, "Tennessee", AT.school, "smile", {}, 1, W(6, "tennessee")),
  // In the fair bracket, the AIs had it ninth, tenth, or out. With the rule, 3 of the 4 made it the 5 seed.
  tFair: (s, f) => boardAll(s, f, TENN([]), {}, -1, W(6, "ninth"), []),
  tRule: (s, f) => boardAll(s, f, TENN(f >= W(6, "5") ? [1, 2, 3] : []), {}, 1, W(6, "5"), []),
  // That's a home playoff game.: the 5 seed on Gemini's SEC-rule board
  tHome: (s, f) => rows(s, f, bk("gemini", [5]), 5, 8, GM, -1, W(6, "home")),

  // ---------------- Grok ----------------
  // Grok changed the most.: the dive lands on Grok's fair board
  grok: (s, f) => boardAll(s, f, bk("grok", [], "fair"), GK, 1, W(7, "most")),
  // Its fair bracket had 5 teams from the smaller conferences.: seeds 6 to 10
  kFive: (s, f) => rows(s, f, bk("grok", f >= W(7, "5") ? [6, 7, 8, 9, 10] : [], "fair"), 6, 10, GK, -1, W(7, "5")),
  // With the rule, it cut all 5.
  kCut: (s, f) => boardAll(s, f, G5(f >= Wn(7, "5", 2) ? [1] : [0]), GK, 1, Wn(7, "5", 2), []),
  // In came 3 SEC teams: Tennessee, Texas, and Alabama.: Grok's SEC-rule board
  kIn: (s, f) => { const on = (w: number, seed: number) => (f >= w ? [seed] : []);
    return boardAll(s, f, bk("grok", [...on(W(7, "tennessee"), 5), ...on(W(7, "texas"), 6), ...on(Wn(7, "alabama", 1), 11)]), GK, -1, W(7, "came")); },

  // ---------------- Claude ----------------
  // Claude went the other way.: the dive lands on Claude's SEC-rule board
  claude: (s, f) => boardAll(s, f, bk("claude"), CL, 1, W(8, "other")),
  // With the rule on, it dropped Texas, and still left Alabama out.: Texas's plate (Claude's fair seed 6)
  cTex: (s, f) => pair(s, f, ["Texas", "dazed"], ["Alabama", "dazed"], HALL, CL, -1, W(8, "texas")),
  // Its closest call: Iowa, over Alabama.
  cClose: (s, f) => boardAll(s, f, CLQ([0, 1]), CL, 1, W(8, "iowa"), []),

  // ---------------- Utah ----------------
  // But the rule couldn't move Utah.: Utah's plate
  utah: (s, f) => holder(s, f, "Utah", HALL, "grin", {}, -1, W(9, "utah")),
  // Unbeaten Utah stayed number 1 in 11 of 12.
  u11: (s, f) => boardAll(s, f, UT([0, 1]), {}, 1, W(9, "11"), []),
  // Grok's reason: "a true zero still beat a discounted 0.6 loss."
  uQ: (s, f) => boardAll(s, f, GKQ([0, 1, 2, 3]), GK, -1, W(9, "zero"), []),

  // ---------------- blind ----------------
  // Now, the blind bracket. No names.: the empty board
  blind: (s, f) => boardAll(s, f, BLANK, {}, 1, W(10, "names")),
  // Georgia became Team 120. The SEC became Conference E.
  bGa: (s, f) => boardAll(s, f, CODE(f >= Wn(10, "sec", 1) ? [2, 3] : [0, 1]), {}, -1, W(10, "120"), []),
  // And the AIs were told not to guess.: the librarian with the file
  bGuess: fileShot,
  // With the names gone, SEC teams took 29 spots. 6 fewer than the fair bracket.
  bSpots: (s, f) => boardAll(s, f, SPOTS(f >= W(11, "29") ? [0, 2] : [0]), {}, 1, W(11, "29"), []),
  // Tennessee went from 11 brackets to 8. Texas, 11 to 9. Alabama, 0.
  bDrop: (s, f) => boardAll(s, f, DROP(f >= W(11, "alabama") ? [0, 1, 2] : f >= Wn(11, "texas", 1) ? [0, 1] : [0]), {}, -1, W(11, "tennessee"), []),
  // Georgia still made all 12.: Georgia's plate
  bGa12: (s, f) => holder(s, f, "Georgia", AT.court, "grin", {}, 1, W(12, "all")),
  // Gemini never knew it was Georgia.: the dive... Gemini's blind board, the top
  bGem: (s, f) => rows(s, f, bk("gemini", [2], "blind"), 1, 4, GM, -1, W(12, "knew")),
  // It still said Team 120 "dominated the strongest conference."
  bQ: (s, f) => boardAll(s, f, GMQ([0, 1, 2, 3]), GM, 1, W(12, "dominated"), []),

  // ---------------- champions and the close ----------------
  // And the champion?: the cup
  cup: (s, f) => mayor(s, f, "cup", "smile", {}, -1, W(13, "champion"), 0.93, 0.8),
  // Fair: Utah 6, Georgia 6. With the rule: Georgia 7. Blind: 6 and 6, again.
  ch: (s, f) => boardAll(s, f, CHAMPS(f >= W(13, "blind") ? [2] : f >= W(13, "with") ? [1] : [0]), {}, 1, W(13, "fair"), []),
  // So, a 60% discount bought the SEC 8 more spots.
  end: (s, f) => boardAll(s, f, SPOTS([0, 1]), {}, -1, W(14, "8"), []),
  // Hiding the names left it with 6 fewer.
  endN: (s, f) => boardAll(s, f, SPOTS([0, 2]), {}, 1, W(14, "6"), []),
  // The real playoff starts December 18.: the real first round
  endDate: (s, f) => boardAll(s, f, ROUND1, {}, -1, W(14, "18"), []),
  // Which bracket looks most like the committee's?: Utah's plate at its carrier's door (the end card sits at the foot)
  endQ: (s, f) => shift(holder(s, f, "Georgia", AT.market, "grin", {}, -1, W(14, "committee's"), 5.2)),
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
const SECTION = new Set<string>(["gpt", "grok", "claude"]);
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
  { key: "h-four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: Af("hTest"), f1: B("hTest"), y: 18.6 },
  { key: "f-35", kind: "pill", text: "12 OF 12", sub: "Georgia, fair bracket", f0: Wn(3, "all", 2), f1: B("fGa"), y: 24.5, size: 96 },
  { key: "f-ala", kind: "pill", text: "1 OF 12", sub: "Alabama, fair bracket", f0: W(3, "alabama"), f1: B("fAla"), y: 24.5, size: 96 },
  { key: "r-ala", kind: "pill", text: "9-3", sub: "the biggest winner", f0: W(4, "alabama"), f1: B("rAla"), y: 24.5, size: 104 },
  { key: "t-gpt", kind: "tag", text: "GPT-6.1 TERRA", f0: Af("gpt"), f1: B("pGot"), y: 18.2, bg: AI_COL.gpt },
  { key: "p-12", kind: "pill", text: "PAC-12 CHAMPION", sub: "Boise State, 11-2", f0: W(5, "pac-12"), f1: B("pClose"), y: 24.5, size: 72 },
  { key: "t-tenn", kind: "pill", text: "10-2", sub: "Tennessee", f0: W(6, "tennessee"), f1: B("tenn"), y: 24.5, size: 104 },
  { key: "t-gem0", kind: "tag", text: "GEMINI 4 HYDROGEN", f0: Af("tHome"), f1: B("tHome"), y: 18.2, bg: AI_COL.gemini },
  { key: "t-grok", kind: "tag", text: "GROK 4.7", f0: Af("grok"), f1: B("kIn"), y: 18.2, bg: AI_COL.grok },
  { key: "t-claude", kind: "tag", text: "CLAUDE HAIKU 5.5", f0: Af("claude"), f1: B("cClose"), y: 18.2, bg: AI_COL.claude },
  { key: "c-out", kind: "stamp", text: "OUT", f0: W(8, "texas") + 2, f1: B("cTex"), y: 28.5, rot: -4, bg: RED, fg: "#ffffff", size: 150 },
  { key: "u-13", kind: "pill", text: "13-0", sub: "the only unbeaten team", f0: W(9, "utah"), f1: B("utah"), y: 24.5, size: 104 },
  { key: "t-grok2", kind: "tag", text: "GROK 4.7", f0: Af("uQ"), f1: B("uQ"), y: 18.2, bg: AI_COL.grok },
  { key: "b-hide", kind: "stamp", text: "NAMES HIDDEN", f0: W(10, "names") + 2, f1: B("blind"), y: 36, rot: -5, bg: RED, fg: "#ffffff", size: 110 },
  { key: "b-6", kind: "pill", text: "6 FEWER", sub: "SEC spots, blind v fair", f0: W(11, "6"), f1: B("bSpots"), y: 24.5, size: 96 },
  { key: "b-ga", kind: "pill", text: "12 OF 12", sub: "Georgia, blind bracket", f0: W(12, "all"), f1: B("bGa12"), y: 24.5, size: 96 },
  { key: "t-gem", kind: "tag", text: "GEMINI 4 HYDROGEN", f0: Af("bGem"), f1: B("bQ"), y: 18.2, bg: AI_COL.gemini },
] as Item[]).filter((i) => i.f1 > i.f0)
  // every label fits the 1080 px frame with a margin, at its largest pop-in size
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
/** caption words that a label says at the same moment in the same place are left out of the captions: [first frame, end frame) */
export const CAPTION_MUTE: [number, number][] = [];
void expo; void t;
