// "Four AIs play a 24-team playoff": the shots. Same town and format as the playoff bracket episode (camera travel, a
// dive at the start of each AI's part, a skin per AI). The board on the lawn past the streets depot now holds a 24-team
// field in two columns, or a page of lines; the townsfolk carry the teams' plates. The pictures illustrate the four AIs'
// saved answers (experiments/runs/cfp-24team-1) and the season file (experiments/cfp/season-2026/data-pack.md);
// nothing a townsperson does is a claim of its own. Every score is an AI's pick. The sources, line by line: claims.md.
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
  // 0: Next season, the college football playoff doubles, to 24 teams. So we had 4 AIs play it out right now, with this season's teams. All 4 crowned the same champion. And the only unbeaten team in the country never won it.
  ["hook", 0], ["hPlay", W(0, "so") - 2], ["hChamp", W(0, "all") - 2], ["hUtah", W(0, "and") - 2],
  // 1: Here's the setup. Every AI got the same file. All 901 games of the 2026 season, the committee's final ranking, and the real rules of the 24-team format.
  ["setup", A(1)], ["file", W(1, "every") - 2], ["games", W(1, "all") - 2], ["ranks", W(1, "committee's") - 6], ["rules", W(1, "and") - 2],
  // 2: The job: pick your 24 teams. Seed them. Then decide all 23 games yourself, down to one champion. So every score you're about to hear is an AI's pick. Not a real result.
  ["job", A(2)], ["pick", W(2, "pick") - 2], ["decide", W(2, "then") - 2], ["score", W(2, "so") - 2], ["notReal", W(2, "not") - 2],
  // 3: The format: seeds 1 through 8 get a week off. Seeds 9 through 16 host the first round. Lose once, and you're out. You'll see each AI's first try.
  ["format", A(3)], ["fByes", W(3, "seeds") - 2], ["fHost", Wn(3, "seeds", 2) - 2], ["fOut", W(3, "lose") - 2], ["fFirst", W(3, "you'll") - 2],
  // 4: First, who got in. All 4 AIs picked the same 23 teams. And Alabama is one of them. In our 12-team video, not one AI let Alabama in. Here, it's the 13 seed in all 4 brackets.
  ["who", A(4)], ["same23", W(4, "all") - 2], ["ala", W(4, "and") - 2], ["ala12", W(4, "our") - 6], ["ala13", W(4, "here") - 2],
  // 5: The last spot is where they split. The rules save one place for the highest-ranked team from the smaller conferences. This year, that's Boise State. 3 AIs put Boise State in.
  ["last", A(5)], ["rule", Wn(5, "the", 2) - 2], ["boise", W(5, "this") - 2], ["three", W(5, "3") - 2],
  // 6: Grok took Kentucky instead... while its own notes say Boise State made it.
  ["kKy", A(6)], ["kNote", W(6, "while") - 2],
  // 7: Grok's 24 teams are the committee's top 24, in the committee's exact order. And in every one of its 23 games, the higher seed won. Zero upsets. Its final: Georgia 27, Utah 24.
  ["grok", A(7)], ["kOrder", W(7, "in") - 2], ["kChalk", W(7, "and") - 2], ["kZero", W(7, "zero") - 2], ["kFinal", Wn(7, "its", 2) - 2],
  // 8: Claude allowed exactly one upset. In round 1, 19 seed Ohio State wins at Oklahoma, 28 to 24. After that, the higher seed won every game. Same two teams in the final: Georgia 30, Utah 24.
  ["claude", A(8)], ["cUpset", W(8, "in") - 2], ["cAfter", W(8, "after") - 2], ["cFinal", W(8, "same") - 2],
  // 9: GPT is where Utah's perfect season ends. Utah went 13 and 0 this year. In GPT's semifinal, Notre Dame beats them, 31 to 28.
  ["gpt", A(9)], ["pUtah", W(9, "utah") - 2], ["pSemi", W(9, "in") - 2],
  // 10: Its reason: Notre Dame's stronger scoring margin, and its win over Miami. Then Georgia beats Notre Dame for the title, 31 to 24.
  ["pWhy", A(10)], ["pMiami", W(10, "and") - 2], ["pFinal", W(10, "then") - 2],
  // 11: Gemini picked the biggest upset of all. 13 seed Alabama goes on the road and knocks out the ACC champion, Wake Forest, 31 to 27. Gemini made that pick in all 3 of its tries.
  ["gemini", A(11)], ["mAla", W(11, "13") - 2], ["mWake", W(11, "and") - 2], ["m3of3", Wn(11, "gemini", 2) - 2],
  // 12: Alabama's run ends one round later, against Texas. Gemini also has Notre Dame beating Utah in the semifinal. And in the final: Georgia 34, Notre Dame 24.
  ["mTexas", A(12)], ["mSemi", W(12, "gemini") - 2], ["mFinal", W(12, "and") - 2],
  // 13: Now, every try. We asked each AI 3 times. One Grok answer was thrown out: its games didn't match its own bracket. That leaves 11 playoffs. Georgia won all 11.
  ["tNow", A(13)], ["tAsk", W(13, "we") - 2], ["tGrok", W(13, "one") - 2], ["tEleven", W(13, "that") - 2], ["tGa", W(13, "georgia") - 2],
  // 14: Utah, 13 and 0, never won. It lost the final to Georgia 5 times, and a semifinal to Notre Dame 6 times. And with 24 teams in, every single semifinal spot went to a top 5 seed.
  ["tUtah", A(14)], ["tLost", W(14, "it") - 2], ["tTop5", Wn(14, "and", 3) - 2],
  // 15: The real playoff, with 12 teams, starts December 18. So... would 24 teams change anything? Or does Georgia win it anyway?
  ["lDate", A(15)], ["end", W(15, "so") - 2], ["endGa", W(15, "or") - 2],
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
/** the file every AI was given (data-pack.md: 901 games, 138 FBS teams, the committee's top 25; prompt-24.md: the 24-team rules) */
const FILE = (hi: number[] = []) => page("file", "THE FILE", ["901 GAMES", "138 TEAMS", "THE FINAL TOP 25", "THE 24-TEAM RULES"], hi);
/** what each AI was asked to do (prompt-24.md) */
const JOB = (hi: number[] = []) => page("job", "THE JOB", ["PICK 24 TEAMS", "SEED THEM", "DECIDE 23 GAMES", "ONE CHAMPION"], hi);
const SCORE = (hi: number[] = []) => page("score", "EVERY SCORE", ["IS AN AI'S PICK", "NOT A REAL RESULT"], hi);
/** the real 24-team format (README.md, "The 24-team question") */
const FORMAT = (hi: number[] = []) => page("format", "THE FORMAT, BY SEED", ["1 TO 8: WEEK OFF", "9 TO 16: HOME GAME", "17 TO 24: ROAD GAME", "LOSE ONCE: OUT"], hi, NAVY, true);
/** how the run went (experiments/cfp/README.md) */
const HOW = (hi: number[] = []) => page("how", "HOW IT RAN", ["SAME FILE", "3 TRIES PER AI", "SHOWN: FIRST TRY"], hi, DARKB, true);
/** Grok's rules_note (grok-4-7/try-1.json), the part that names Boise State; the last line is what its field holds */
const NOTE = (hi: number[] = []) => page("note", "GROK'S OWN NOTE", ["\"...HIGHEST-RANKED", "GROUP OF SIX TEAM", "(BOISE STATE)...\"", "NOT IN ITS FIELD"], hi, TOWN.grok.col, true);
/** counts over the 23 games of the first try (a win by the team with the larger seed number is an upset) */
const GKGAMES = (hi: number[] = []) => page("gkgames", "GROK'S 23 GAMES", ["HIGHER SEED WON", "23 OF 23", "UPSETS: 0"], hi, TOWN.grok.col);
const CLGAMES = (hi: number[] = []) => page("clgames", "CLAUDE'S 23 GAMES", ["HIGHER SEED WON", "22 OF 23", "UPSETS: 1"], hi, TOWN.claude.col);
/** the real season numbers behind GPT's reason (data-pack.md: points for and against; Nov 7, Notre Dame 31, Miami 24) */
const WHY = (hi: number[] = []) => page("why", "THE REAL SEASON", ["POINTS FOR-AGAINST", "NOTRE DAME 471-158", "UTAH 503-264", "ND 31, MIAMI 24"], hi, TOWN.gpt.col, true);
/** Gemini's second-round pick in each of its three tries (gemini-4-hydrogen/try-1.json, try-2.json, try-3.json) */
const TRIES3 = (hi: number[] = []) => page("tries3", "ALABAMA AT WAKE FOREST", ["TRY 1: ALABAMA 31-27", "TRY 2: ALABAMA 31-27", "TRY 3: ALABAMA 31-28"], hi, TOWN.gemini.col, true);
/** the 12 answers (summary.json: 11 valid; grok-4-7 try 3 is not: its games do not match its own field) */
const VALID = (hi: number[] = []) => page("valid", "12 ANSWERS", ["COUNTED: 11", "THROWN OUT: 1", "(GROK, TRY 3)"], hi);
/** counts over the 11 valid answers */
const TALLY = (hi: number[] = []) => page("tally", "ALL 11 PLAYOFFS", ["GEORGIA WON: 11", "UTAH WON: 0", "UTAH LOST FINAL: 5", "UTAH LOST SEMI: 6"], hi, DARKB, true);
const SEMIS = (hi: number[] = []) => page("semis", "44 SEMIFINAL SPOTS", ["SEEDS 1 TO 5: 44", "SEEDS 6 TO 24: 0"], hi);
/** the real first round (data-pack.md section 3) */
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

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // ---------------- the hook ----------------
  // Next season, the college football playoff doubles, to 24 teams.: the empty 24-team board, the town looking up at it
  hook: (s, f) => { const st = boardAll(s, f, BLANK, {}, 1, -1, ["gus", "june", "ellis"]), c0 = bandShot(BRD.y0, TOP, 1, 1.06), c1 = bandShot(BRD.y0, TOP, -0.3, 1);
    return { ...st, cam: kick(move(c0, c1, f, 0, 40, smooth, 0), f, W(0, "24"), 0.8) }; },
  // So we had 4 AIs play it out right now, with this season's teams.: the town hall, each AI's banner in turn
  hPlay: (s, f) => banners(s, f),
  // All 4 crowned the same champion.: the cup (champion Georgia in all four first tries)
  hChamp: (s, f) => mayor(s, f, "cup", "smile", {}, 1, W(0, "same"), 0.93, 0.8),
  // And the only unbeaten team in the country never won it.: Utah's plate (13-0; champion in none of the 11 valid answers)
  hUtah: (s, f) => holder(s, f, "Utah", AT.market, "dazed", {}, -1, W(0, "never"), 5.2),

  // ---------------- the set-up ----------------
  // Here's the setup.: down the main street, everyone on their doorstep
  setup: (s, f) => street(s, f, -1),
  // Every AI got the same file.: the librarian with the season file
  file: (s, f) => { const p = AT.library, y = 0.93, c = snap(add(p, 0.4, 1.35, -4.4), add(p, 0, 1.2, 0), f, s.a, { fov: 44, roll: 0.04 }, 1.5, 6);
    return { light: "day", dof: 0.6, focus: head(p), closeup: true, people: [P("dewey", p, "smile", 0, { hw: [add(p, 0.22, y - 0.1, -0.2), add(p, -0.22, y - 0.1, -0.2)] })], cards: [{ kind: "file", p: add(p, 0, y, -0.26), spin: -0.03, s: 0.9 }],
      cam: kick(c, f, W(1, "file"), 0.8), subjects: [["Dewey", head(p), 0.25], ["the file", add(p, 0, y, -0.26), 0.2]] }; },
  // All 901 games of the 2026 season...: what is in the file, on the board
  games: (s, f) => boardAll(s, f, FILE(f >= W(1, "901") ? [0] : []), {}, 1, W(1, "901"), []),
  // ...the committee's final ranking...
  ranks: (s, f) => boardAll(s, f, FILE([2]), {}, -1, W(1, "final"), []),
  // ...and the real rules of the 24-team format.
  rules: (s, f) => boardAll(s, f, FILE([3]), {}, 1, W(1, "real"), []),
  // The job:: the mayor at the town hall door
  job: (s, f) => ({ light: "day", dof: 0.4, focus: head(AT.hall), people: [P("june", AT.hall, "smile", 0)], cam: deptCam(s, f, "hall", 1, W(2, "job")), subjects: [["June", head(AT.hall), 0.25]] }),
  // ...pick your 24 teams. Seed them.: the empty board
  pick: (s, f) => boardAll(s, f, BLANK, {}, -1, W(2, "24")),
  // Then decide all 23 games yourself, down to one champion.
  decide: (s, f) => boardAll(s, f, JOB(f >= W(2, "one") ? [3] : [2]), {}, 1, W(2, "23"), []),
  // So every score you're about to hear is an AI's pick.
  score: (s, f) => boardAll(s, f, SCORE([0]), {}, -1, W(2, "score"), []),
  // Not a real result.
  notReal: (s, f) => boardAll(s, f, SCORE([1]), {}, 1, W(2, "real"), []),
  // The format:: the real 24-team format
  format: (s, f) => boardAll(s, f, FORMAT([]), {}, 1, W(3, "format"), []),
  // ...seeds 1 through 8 get a week off.: the left column down to the line
  fByes: (s, f) => rows(s, f, blank([1, 2, 3, 4, 5, 6, 7, 8]), 1, 8, {}, -1, W(3, "week")),
  // Seeds 9 through 16 host the first round.
  fHost: (s, f) => boardAll(s, f, blank([9, 10, 11, 12, 13, 14, 15, 16]), {}, 1, W(3, "host")),
  // Lose once, and you're out.
  fOut: (s, f) => boardAll(s, f, FORMAT([3]), {}, -1, W(3, "out"), []),
  // You'll see each AI's first try.
  fFirst: (s, f) => boardAll(s, f, HOW([2]), {}, 1, W(3, "first"), []),

  // ---------------- who got in ----------------
  // First, who got in.: the whole town, from the other end of the street
  who: (s, f) => street(s, f, 1, "set"),
  // All 4 AIs picked the same 23 teams.: the committee's No. 1 to No. 23, the last place open
  same23: (s, f) => boardAll(s, f, SAME([]), {}, 1, W(4, "23")),
  // And Alabama is one of them.: Alabama's plate
  ala: (s, f) => holder(s, f, "Alabama", AT.fire, "smile", {}, 1, W(4, "alabama")),
  // In our 12-team video, not one AI let Alabama in.: the same plate (cfp-bracket-1: Alabama in 0 of the 12 answers)
  ala12: (s, f) => holder(s, f, "Alabama", AT.fire, "dazed", {}, -1, W(4, "not"), 5.0),
  // Here, it's the 13 seed in all 4 brackets.: the top of each AI's board in turn, seed 13 marked
  ala13: (s, f) => { const [n, f0] = beat(s, f, 4), tw = ORDER[n]; return rows(s, f, fld(tw, [13]), 1, 4, { town: tw }, 1, n ? f0 : W(4, "13")); },

  // ---------------- the last place ----------------
  // The last spot is where they split.: the open place
  last: (s, f) => rows(s, f, SAME([24]), 9, 12, {}, 1, W(5, "split")),
  // The rules save one place for the highest-ranked team from the smaller conferences.: the mayor with the automatic place
  rule: (s, f) => mayor(s, f, "bid", "smile", {}, 1, W(5, "one")),
  // This year, that's Boise State.: Boise State's plate (11-2, Pac-12 champion; the committee's automatic Group of Six team)
  boise: (s, f) => holder(s, f, "Boise State", HALL, "smile", {}, -1, W(5, "boise")),
  // 3 AIs put Boise State in.: the foot of Claude's, GPT's and Gemini's boards (seeds 23, 21 and 24)
  three: (s, f) => { const tw = (["claude", "gpt", "gemini"] as Town[])[beat(s, f, 3)[0]], f0 = beat(s, f, 3)[1]; return rows(s, f, fld(tw, [FIELD[tw].indexOf("Boise State") + 1]), 9, 12, { town: tw }, -1, f0); },
  // Grok took Kentucky instead...: seed 24 on Grok's board
  kKy: (s, f) => rows(s, f, fld("grok", [24]), 9, 12, GK, 1, W(6, "kentucky")),
  // ...while its own notes say Boise State made it.: the note, then what the field holds
  kNote: (s, f) => boardAll(s, f, NOTE(f >= W(6, "made") ? [3] : f >= W(6, "boise") ? [2] : []), GK, -1, W(6, "boise"), []),

  // ---------------- Grok 4.7: try 1 ----------------
  // Grok's 24 teams are the committee's top 24...: the dive lands on Grok's board
  grok: (s, f) => boardAll(s, f, fld("grok"), GK, 1, W(7, "top")),
  // ...in the committee's exact order.: the top of the board
  kOrder: (s, f) => rows(s, f, fld("grok"), 1, 6, GK, -1, W(7, "exact")),
  // And in every one of its 23 games, the higher seed won.
  kChalk: (s, f) => boardAll(s, f, GKGAMES(f >= W(7, "higher") ? [0, 1] : []), GK, 1, W(7, "higher"), []),
  // Zero upsets.
  kZero: (s, f) => boardAll(s, f, GKGAMES([2]), GK, -1, W(7, "zero"), []),
  // Its final: Georgia 27, Utah 24.: the two plates
  kFinal: (s, f) => pair(s, f, ["Georgia", "grin"], ["Utah", "dazed"], HALL, GK, 1, W(7, "27")),

  // ---------------- Claude Haiku 5.5: try 1 ----------------
  // Claude allowed exactly one upset.
  claude: (s, f) => boardAll(s, f, fld("claude"), CL, 1, W(8, "one")),
  // In round 1, 19 seed Ohio State wins at Oklahoma, 28 to 24.: the two plates
  cUpset: (s, f) => pair(s, f, ["Ohio State", "grin"], ["Oklahoma", "shock"], HALL, CL, -1, W(8, "28")),
  // After that, the higher seed won every game.
  cAfter: (s, f) => boardAll(s, f, CLGAMES([0, 1]), CL, 1, W(8, "higher"), []),
  // Same two teams in the final: Georgia 30, Utah 24.
  cFinal: (s, f) => pair(s, f, ["Georgia", "grin"], ["Utah", "dazed"], HALL, CL, -1, W(8, "30")),

  // ---------------- GPT-6.1 Terra: try 1 ----------------
  // GPT is where Utah's perfect season ends.
  gpt: (s, f) => boardAll(s, f, fld("gpt", [2]), GP, 1, W(9, "ends")),
  // Utah went 13 and 0 this year.: Utah's plate
  pUtah: (s, f) => holder(s, f, "Utah", HALL, "smile", GP, 1, W(9, "13")),
  // In GPT's semifinal, Notre Dame beats them, 31 to 28.
  pSemi: (s, f) => pair(s, f, ["Notre Dame", "grin"], ["Utah", "shock"], HALL, GP, -1, W(9, "31")),
  // Its reason: Notre Dame's stronger scoring margin...: the real season's points, for and against
  pWhy: (s, f) => boardAll(s, f, WHY(f >= W(10, "stronger") ? [1, 2] : []), GP, 1, W(10, "stronger"), []),
  // ...and its win over Miami.
  pMiami: (s, f) => boardAll(s, f, WHY([3]), GP, -1, W(10, "miami"), []),
  // Then Georgia beats Notre Dame for the title, 31 to 24.
  pFinal: (s, f) => pair(s, f, ["Georgia", "grin"], ["Notre Dame", "dazed"], HALL, GP, 1, W(10, "31")),

  // ---------------- Gemini 4 Hydrogen: try 1 ----------------
  // Gemini picked the biggest upset of all.
  gemini: (s, f) => boardAll(s, f, fld("gemini", [4, 13]), GM, 1, W(11, "biggest")),
  // 13 seed Alabama goes on the road...: Alabama's plate carried down the street
  mAla: (s, f) => walk(s, f, "Alabama", GM),
  // ...and knocks out the ACC champion, Wake Forest, 31 to 27.
  mWake: (s, f) => pair(s, f, ["Alabama", "grin"], ["Wake Forest", "shock"], HALL, GM, 1, W(11, "31")),
  // Gemini made that pick in all 3 of its tries.
  m3of3: (s, f) => boardAll(s, f, TRIES3([0, 1, 2]), GM, -1, W(11, "3"), []),
  // Alabama's run ends one round later, against Texas.
  mTexas: (s, f) => pair(s, f, ["Texas", "grin"], ["Alabama", "dazed"], HALL, GM, 1, W(12, "texas")),
  // Gemini also has Notre Dame beating Utah in the semifinal.
  mSemi: (s, f) => pair(s, f, ["Notre Dame", "grin"], ["Utah", "dazed"], HALL, GM, -1, W(12, "utah")),
  // And in the final: Georgia 34, Notre Dame 24.
  mFinal: (s, f) => pair(s, f, ["Georgia", "grin"], ["Notre Dame", "dazed"], HALL, GM, 1, W(12, "34")),

  // ---------------- every try ----------------
  // Now, every try.: the whole street
  tNow: (s, f) => street(s, f, -1, "set"),
  // We asked each AI 3 times.: the town hall, each AI's banner in turn
  tAsk: (s, f) => banners(s, f),
  // One Grok answer was thrown out: its games didn't match its own bracket.
  tGrok: (s, f) => boardAll(s, f, VALID(f >= W(13, "thrown") ? [1, 2] : []), {}, 1, W(13, "thrown"), []),
  // That leaves 11 playoffs.
  tEleven: (s, f) => boardAll(s, f, TALLY([]), {}, -1, W(13, "11"), []),
  // Georgia won all 11.: Georgia's plate and the cup
  tGa: (s, f) => champ(s, f, "Georgia", {}, 1, W(13, "all")),
  // Utah, 13 and 0, never won.: Utah's plate
  tUtah: (s, f) => holder(s, f, "Utah", AT.market, "dazed", {}, -1, W(14, "never"), 5.2),
  // It lost the final to Georgia 5 times, and a semifinal to Notre Dame 6 times.
  tLost: (s, f) => boardAll(s, f, TALLY(f >= W(14, "semifinal") ? [2, 3] : [2]), {}, 1, W(14, "5"), []),
  // And with 24 teams in, every single semifinal spot went to a top 5 seed.
  tTop5: (s, f) => boardAll(s, f, SEMIS(f >= W(14, "top") ? [0] : []), {}, -1, W(14, "top"), []),

  // ---------------- the close ----------------
  // The real playoff, with 12 teams, starts December 18.: the real first round
  lDate: (s, f) => boardAll(s, f, ROUND1, {}, -1, W(15, "18"), []),
  // So... would 24 teams change anything?: the empty 24-team board
  end: (s, f) => boardAll(s, f, BLANK, {}, 1, W(15, "24")),
  // Or does Georgia win it anyway?: Georgia's plate at its carrier's own door
  endGa: (s, f) => { const st = holder(s, f, "Georgia", AT.court, "grin", {}, -1, W(15, "georgia"), 5.2), c = st.cam!; return { ...st, cam: { ...c, pos: add(c.pos, 0.5, 0, 0), look: add(c.look, 0.5, 0, 0) } }; },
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
const SECTION = new Set(["grok", "claude", "gpt", "gemini"]);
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
  { key: "four", kind: "chips", text: "GROK|CLAUDE|GPT|GEMINI", f0: W(0, "4"), f1: B("hPlay"), y: 18.6 },
  { key: "h-same", kind: "stamp", text: "ALL 4", f0: W(0, "same"), f1: B("hChamp"), y: 24, rot: -4, bg: DARK, fg: "#ffffff", size: 130 },
  { key: "h-utah", kind: "pill", text: "13-0", sub: "the only unbeaten team", f0: W(0, "unbeaten"), f1: B("hUtah"), y: 24.5, size: 96 },
  { key: "a-in", kind: "stamp", text: "IN", f0: W(4, "alabama") + 2, f1: B("ala"), y: 23, rot: -4, bg: GREEN, fg: "#ffffff", size: 150 },
  { key: "a-12", kind: "pill", text: "0 OF 12", sub: "our 12-team video", f0: W(4, "not"), f1: B("ala12"), y: 24.5, size: 90 },
  { key: "p-boise", kind: "pill", text: "11-2, PAC-12 CHAMPION", f0: W(5, "boise"), f1: B("boise"), y: 24.5, size: 62 },
  { key: "c-three", kind: "chips", text: "CLAUDE|GPT|GEMINI", f0: W(5, "3"), f1: B("three"), y: 18.6 },
  // whose answer is on screen, all through each AI's part
  { key: "t-grok", kind: "tag", text: "GROK 4.7", f0: Af("kKy"), f1: B("kFinal"), y: 18.2, bg: AI_COL.grok },
  { key: "t-claude", kind: "tag", text: "CLAUDE HAIKU 5.5", f0: Af("claude"), f1: B("cFinal"), y: 18.2, bg: AI_COL.claude },
  { key: "t-gpt", kind: "tag", text: "GPT-6.1 TERRA", f0: Af("gpt"), f1: B("pFinal"), y: 18.2, bg: AI_COL.gpt },
  { key: "t-gemini", kind: "tag", text: "GEMINI 4 HYDROGEN", f0: Af("gemini"), f1: B("mFinal"), y: 18.2, bg: AI_COL.gemini },
  // the AIs' own picks (each score is from that AI's first try)
  { key: "k-fin", kind: "pill", text: "27-24", sub: "Grok's final: Georgia", f0: W(7, "27"), f1: B("kFinal"), y: 24.5, size: 104 },
  { key: "c-seed", kind: "pill", text: "19 SEED AT 14 SEED", f0: Af("cUpset") + 6, f1: W(8, "28"), y: 24.5, size: 62 },
  { key: "c-ups", kind: "pill", text: "28-24", sub: "Claude's pick: Ohio State", f0: W(8, "28"), f1: B("cUpset"), y: 24.5, size: 104 },
  { key: "c-fin", kind: "pill", text: "30-24", sub: "Claude's final: Georgia", f0: W(8, "30"), f1: B("cFinal"), y: 24.5, size: 104 },
  { key: "p-utah", kind: "pill", text: "13-0", sub: "Big 12 champion", f0: W(9, "13"), f1: B("pUtah"), y: 24.5, size: 96 },
  { key: "p-semi", kind: "pill", text: "31-28", sub: "GPT's pick: Notre Dame", f0: W(9, "31"), f1: B("pSemi"), y: 24.5, size: 104 },
  { key: "p-fin", kind: "pill", text: "31-24", sub: "GPT's final: Georgia", f0: W(10, "31"), f1: B("pFinal"), y: 24.5, size: 104 },
  { key: "m-seed", kind: "pill", text: "13 SEED AT 4 SEED", f0: Af("mWake") + 6, f1: W(11, "31"), y: 24.5, size: 62 },
  { key: "m-ups", kind: "pill", text: "31-27", sub: "Gemini's pick: Alabama", f0: W(11, "31"), f1: B("mWake"), y: 24.5, size: 104 },
  { key: "m-tex", kind: "pill", text: "27-20", sub: "Gemini's pick: Texas", f0: W(12, "texas"), f1: B("mTexas"), y: 24.5, size: 104 },
  { key: "m-semi", kind: "pill", text: "27-24", sub: "Gemini's pick: Notre Dame", f0: W(12, "utah"), f1: B("mSemi"), y: 24.5, size: 104 },
  { key: "m-fin", kind: "pill", text: "34-24", sub: "Gemini's final: Georgia", f0: W(12, "34"), f1: B("mFinal"), y: 24.5, size: 104 },
  { key: "t-ga", kind: "stamp", text: "11 OF 11", f0: W(13, "all"), f1: B("tGa"), y: 24, rot: -3, bg: DARK, fg: "#ffffff", size: 120 },
  { key: "t-ut", kind: "stamp", text: "0 OF 11", f0: W(14, "never"), f1: B("tUtah"), y: 25, rot: -3, bg: RED, fg: "#ffffff", size: 130 },
] as Item[]).filter((i) => i.f1 > i.f0)
  // every label fits the 1080 px frame with a margin, at its largest pop-in size
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
/** caption words that a label says at the same moment in the same place are left out of the captions: [first frame, end frame) */
export const CAPTION_MUTE: [number, number][] = [];
void expo; void t;
