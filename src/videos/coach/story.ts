// "4 AIs pick the coach of the year": the shots. Same town and format as the playoff episodes (camera travel, a skin per
// AI). The board on the lawn past the streets depot holds an AI's top five, an AI's ranking of the 11 finalists, or a
// page of lines; the townsfolk carry plates (a coach's last name on his team's colour: no photos, no logos).
// The pictures illustrate the four AIs' saved answers (experiments/runs/coach-1) and the two packs
// (experiments/cfp/coach-2026/data-pack.md and finalists-pack.md); nothing a townsperson does is a claim of its own.
// A pick here is an AI's opinion from the records, not a real result. The sources, line by line: claims.md.
import { Expr } from "../bridge/toon";
import { V3, FPS, FZ, DEPTS, Dept, AGENT, home, BRD } from "./place";
import { Town, TOWN, BoardSpec } from "./spaint";
import { SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
const A = (seg: number) => (seg === 0 ? 0 : Math.round(SEG_TIMES[seg][0] * FPS) - 2);
const W = (seg: number, w: string) => wordAt(seg, w);
const norm = (s: string) => s.toLowerCase().replace(/[^\w]/g, "");
/** onset of the n-th (1-based) match of w in a segment */
const Wn = (seg: number, w: string, n: number) => { const ws = words().filter((x) => x.seg === seg && norm(x.w) === norm(w)); const hit = ws[n - 1] ?? ws[ws.length - 1]; return hit ? Math.round(hit.s * FPS) : W(seg, w); };
/** the sponsor spot goes in the pause before this segment (the reveal of question two); its length in frames comes from
 *  scripts/sponsor_mix.py Coach healthcareready 6 <tempo> */
export const SPONSOR_SEG = 6, SPONSOR_LEN = 260;
/** the voice's tempo from the Align log (align run of Dec 10, 2026): sponsor_mix.py reads the line at this speed */
export const SPONSOR_TEMPO = 1.1222073909774435;
/** the frame the sponsor spot cuts in at (same formula as sponsorBreak): the next shot starts here, so nothing of the old shot comes back after the spot */
export const SPONSOR_AT = Math.round(((SEG_TIMES[SPONSOR_SEG - 1][1] + SEG_TIMES[SPONSOR_SEG][0]) / 2) * FPS);
const CUTS: [string, number][] = [
  // 0: Who is the coach of the year in college football? We asked 4 AIs. Twice. First, with no names to pick from. Then, with the 11 real finalists. All 4 landed on the same coach. And 3 of them found the same problem with him.
  ["hook", 0], ["hAIs", W(0, "we") - 2], ["hQ1", W(0, "first") - 2], ["hQ2", W(0, "then") - 2], ["hSame", W(0, "all") - 2], ["hProb", W(0, "and") - 2],
  // 1: Here's the setup. Every AI got the same file: all 138 head coaches in the top division. This season's record, the 2 seasons before it, and every game. No polls. No rankings. The job: name your top 5. We asked 3 times. You'll see each AI's first answer.
  ["setup", A(1)], ["file", W(1, "every") - 2], ["recs", W(1, "this") - 2], ["noPolls", W(1, "no") - 2], ["job", W(1, "job") - 6], ["asked", W(1, "we") - 2],
  // 2: Claude, Grok, and Gemini all put the same name first. Morgan Scalley. Utah. His first season in charge. 13 and 0. The only unbeaten team in the file.
  ["three", A(2)], ["scalley", W(2, "morgan") - 2], ["unb", W(2, "only") - 5],
  // 3: GPT went another way. Jake Dickert. Wake Forest. 4 and 8 two years ago. 12 and 1 this year, and champions of the ACC.
  ["gpt", A(3)], ["dickert", W(3, "jake") - 2], ["dAcc", W(3, "champions") - 5],
  // 4: Their top fives also had 5 coaches who are not real finalists. Jamey Chadwell, Liberty: 4 and 8 to 11 and 2. Eric Morris, Oklahoma State: 1 and 11 to 8 and 4. And 6 of the 11 real finalists made no AI's top 5.
  ["nonfin", A(4)], ["chad", W(4, "jamey") - 2], ["morris", W(4, "eric") - 2], ["six", W(4, "6") - 5],
  // 5: Then, question 2. A fresh start, and the real list: the 11 finalists for the Eddie Robinson Coach of the Year award. Rank all 11. Pick a winner. Then argue against your own pick.
  ["q2", A(5)], ["list", W(5, "a") - 2], ["rank11", W(5, "rank") - 2], ["pick", W(5, "pick") - 2],
  // 6: All 4 put Morgan Scalley first. All 4 put Jake Dickert second. This time, GPT picked Scalley too. Its reason: perfection and a conference championship carried the most weight.
  ["first", SPONSOR_AT], ["second", Wn(6, "all", 2) - 2], ["gptToo", W(6, "this") - 2], ["reason", W(6, "its") - 2],
  // 7: Now, the case against. Claude, GPT, and Gemini all said the same thing. Scalley took over a team that had just gone 11 and 2. Grok said that even at 13 and 0, he needed a one-point win in the title game. 34, 33, over Texas Tech.
  ["against", A(7)], ["same3", W(7, "claude") - 2], ["took", W(7, "scalley") - 2], ["grokSaid", W(7, "grok") - 2], ["g3433", W(7, "34") - 2],
  // 8: Third place? 3 AIs said Kirby Smart. Georgia. 12 and 1, and champions of the SEC. GPT said Bob Chesney. UCLA. 3 and 9 last year. 10 and 3 in his first season.
  ["third", A(8)], ["smart", W(8, "kirby") - 2], ["ches", W(8, "gpt") - 2],
  // 9: And last of the 11? 3 AIs said the coach at UMass. 0 and 12 last year. 6 and 6 this year. GPT put Boise State's Spencer Danielson last. Grok had Danielson fourth.
  ["last", A(9)], ["umass", W(9, "coach") - 4], ["dan", W(9, "gpt") - 2], ["dan4", W(9, "grok") - 2],
  // 10: So... 4 AIs, 8 answers, and only 2 names ever came first. The real winner is announced December 17th. Is it Scalley? Or did the AIs miss somebody?
  ["endTwo", A(10)], ["when", W(10, "real") - 6], ["end", W(10, "is") - 2], ["end2", W(10, "or") - 2],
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


// ---------------- the answers (each AI's own first answer) and the board's pages ----------------
/** each AI's top five from the blind question, as the video shows it: its first answer (all four first answers are
 *  valid). experiments/runs/coach-1/<model>/open-try-1.json, field top_five (coach, by last name) */
export const OPEN: Record<Town, string[]> = {
  claude: ["Scalley", "Dickert", "Chadwell", "Jacobs", "Freeman"],
  gpt: ["Dickert", "Scalley", "Chesney", "Morris", "Polasek"],
  grok: ["Scalley", "Dickert", "Smart", "Chesney", "Cignetti"],
  gemini: ["Scalley", "Chesney", "Dickert", "Smart", "Morris"],
};
/** each AI's ranking of the 11 real finalists, as the video shows it: its first answer (all four are valid).
 *  experiments/runs/coach-1/<model>/finalists-try-1.json, field ranking */
export const RANK: Record<Town, string[]> = {
  claude: ["Scalley", "Dickert", "Smart", "Chesney", "Freeman", "Eck", "McGuire", "Danielson", "Heupel", "Ferentz", "Harasymiak"],
  gpt: ["Scalley", "Dickert", "Chesney", "Smart", "Eck", "Freeman", "Heupel", "Ferentz", "Harasymiak", "McGuire", "Danielson"],
  grok: ["Scalley", "Dickert", "Smart", "Danielson", "Eck", "McGuire", "Freeman", "Chesney", "Ferentz", "Heupel", "Harasymiak"],
  gemini: ["Scalley", "Dickert", "Smart", "Chesney", "Eck", "Freeman", "McGuire", "Heupel", "Ferentz", "Danielson", "Harasymiak"],
};
/** Claude's third answer to the finalists question (claude-haiku-5-5/finalists-try-3.json): the one the UMass Short quotes */
export const CLAUDE3 = ["Dickert", "Scalley", "Chesney", "Harasymiak", "Eck", "Danielson", "Freeman", "Ferentz", "Heupel", "McGuire", "Smart"];
const NAVY = "#1c2a4a", DARKB = "#16121a";
/** an AI's ranking of the 11 finalists */
const rb = (t: Town, hi: number[] = [], focus?: [number, number]): BoardSpec => ({ kind: "rank", key: t, title: TOWN[t].name + "'S RANKING", col: TOWN[t].col, rows: RANK[t], hi, focus });
/** an AI's blind top five; every row says whether the coach is one of the 11 real finalists */
const ob = (t: Town, hi: number[] = []): BoardSpec => ({ kind: "ballot", key: "open-" + t, title: TOWN[t].name + "'S TOP 5", col: TOWN[t].col, rows: OPEN[t], hi, marks: true });
/** the 11 real finalists as the release lists them: alphabetical, not a ranking (coach-2026/finalists.json) */
const LIST11: BoardSpec = { kind: "rank", key: "list", title: "THE 11 REAL FINALISTS", col: NAVY, rows: ["Chesney", "Danielson", "Dickert", "Eck", "Ferentz", "Freeman", "Harasymiak", "Heupel", "McGuire", "Scalley", "Smart"], bare: true };
/** the job of question two: eleven empty places */
const BLANK11 = (hi: number[] = []): BoardSpec => ({ kind: "rank", key: "blank", title: "RANK ALL 11", col: DARKB, rows: ["", "", "", "", "", "", "", "", "", "", ""], hi });
/** the job of question one: five empty places */
const JOB5: BoardSpec = { kind: "ballot", key: "blank5", title: "YOUR TOP 5", col: DARKB, rows: ["", "", "", "", ""] };
const page = (key: string, title: string, lines: string[], hi: number[] = [], col = DARKB, small = false): BoardSpec => ({ kind: "page", key, title, col, lines, hi, small });
/** question one (prompt-coach-open.md: all 138 head coaches, no list of candidates) */
const Q1 = (hi: number[] = []) => page("q1", "QUESTION 1", ["NO NAMES", "TO PICK FROM"], hi);
/** question two (prompt-coach-finalists.md: rank the 11, name the winner, give the case against him) */
const Q2 = (hi: number[] = []) => page("q2", "QUESTION 2", ["RANK ALL 11", "PICK A WINNER", "ARGUE AGAINST IT"], hi);
/** the last job in question two (prompt-coach-finalists.md, field case_against) */
const CATCH = (hi: number[] = []) => page("catch", "ONE MORE JOB", ["ARGUE AGAINST", "YOUR OWN", "WINNER"], hi);
/** the file (coach-2026/data-pack.md: 138 head coaches, 2026, 2025 and 2024 records, all 901 games) */
const FILE = (hi: number[] = []) => page("file", "THE FILE", ["138 HEAD COACHES", "3 SEASONS OF RECORDS", "EVERY GAME"], hi, DARKB, true);
/** what the file leaves out (prompt-coach-open.md: "no polls, no rankings, no preseason predictions, no award lists, no betting odds") */
const NOTIN = (hi: number[] = []) => page("notin", "NOT IN THE FILE", ["POLLS", "RANKINGS", "AWARD LISTS", "BETTING ODDS"], hi);
/** how the run went (README-coach.md: three tries; the first answer is the one shown) */
const HOW = (hi: number[] = []) => page("how", "HOW IT RAN", ["ASKED 3 TIMES", "YOU SEE THE", "FIRST ANSWER"], hi);
/** the one team with no loss among the 138 (data-pack.md, section 1) */
const UNB = (hi: number[] = []) => page("unb", "138 TEAMS IN THE FILE", ["UNBEATEN: 1", "UTAH 13-0"], hi);
/** the five coaches in the four blind top fives who are not finalists (open-try-1.json x 4 against finalists.json) */
const NONFIN = (hi: number[] = []) => page("nonfin", "NOT FINALISTS", ["CHADWELL, LIBERTY", "MORRIS, OKLAHOMA STATE", "JACOBS, TOLEDO", "POLASEK, N. DAKOTA STATE", "CIGNETTI, INDIANA"], hi, DARKB, true);
/** the six finalists in none of the four blind top fives */
const SIX: BoardSpec = { kind: "rank", key: "six", title: "IN NO AI'S TOP 5", col: NAVY, rows: ["Danielson", "Eck", "Ferentz", "Harasymiak", "Heupel", "McGuire"], bare: true };
/** GPT's reason for Scalley over Dickert (gpt-6-1-terra/finalists-try-1.json, summary: "... because perfection and a
 *  conference championship carried the most weight.") */
const GQUOTE = (hi: number[] = []) => page("gquote", "GPT: WHY SCALLEY", ["“PERFECTION AND", "A CONFERENCE", "CHAMPIONSHIP", "CARRIED THE", "MOST WEIGHT”"], hi, TOWN.gpt.col, true);
/** the case against Scalley in each first answer (finalists-try-1.json, case_against) */
const AGAINST = (hi: number[] = []) => page("why-not", "AGAINST SCALLEY", ["CLAUDE: TOOK OVER 11-2", "GPT: TOOK OVER 11-2", "GEMINI: TOOK OVER 11-2", "GROK: WON TITLE BY 1"], hi, DARKB, true);
/** place 3 in each first answer */
const THIRD = (hi: number[] = []) => page("third", "THIRD PLACE", ["CLAUDE: SMART", "GROK: SMART", "GEMINI: SMART", "GPT: CHESNEY"], hi);
/** place 11 in each first answer */
const LASTP = (hi: number[] = []) => page("lastp", "LAST OF THE 11", ["CLAUDE: HARASYMIAK", "GROK: HARASYMIAK", "GEMINI: HARASYMIAK", "GPT: DANIELSON"], hi, DARKB, true);
/** where the UMass coach is in each first answer (finalists-try-1.json, ranking) */
const UMASSP = (hi: number[] = []) => page("umassp", "UMASS'S COACH", ["CLAUDE: 11TH", "GROK: 11TH", "GEMINI: 11TH", "GPT: 9TH"], hi);
/** Claude's and GPT's reasons for him (finalists-try-1.json, ranking[].why) */
const CWHY = (hi: number[] = []) => page("cwhy", "CLAUDE: WHY LAST", ["“BIG TURNAROUND”", "BUT 3-5 IN HIS", "OWN CONFERENCE"], hi, TOWN.claude.col, true);
const GWHY = (hi: number[] = []) => page("gwhy", "GPT: WHY NINTH", ["THE JUMP IS", "“ENORMOUS”", "RANKED: 9TH"], hi, TOWN.gpt.col);
/** the blind question over all three tries: 12 answers, none names him (open-try-1..3.json x 4) */
const NONE12 = (hi: number[] = []) => page("none12", "NO LIST GIVEN", ["12 ANSWERS", "UMASS'S COACH:", "IN 0 OF 12"], hi);
/** Claude's third answer */
const CL3 = (hi: number[] = [], focus?: [number, number]): BoardSpec => ({ kind: "rank", key: "claude3", title: "CLAUDE, ANOTHER TRY", col: TOWN.claude.col, rows: CLAUDE3, hi, focus });
/** the three biggest gains in wins from 2025 to 2026 among the 138 teams (data-pack.md, section 1) */
const PLUS7 = (hi: number[] = []) => page("plus7", "7 MORE WINS THAN 2025", ["UCLA: 3-9 TO 10-3", "OKLAHOMA ST: 1-11 TO 8-4", "LIBERTY: 4-8 TO 11-2"], hi, DARKB, true);
/** who had Morris and Chadwell where (open-try-1.json x 4: top_five and next_two_out) */
const MORRISP = (hi: number[] = []) => page("morrisp", "MORRIS, OKLAHOMA STATE", ["GPT: 4TH", "GEMINI: 5TH"], hi, "#ff7300");
const CHADP = (hi: number[] = []) => page("chadp", "CHADWELL, LIBERTY", ["CLAUDE: 3RD", "GPT: JUST OUTSIDE", "GROK: JUST OUTSIDE", "GEMINI: JUST OUTSIDE"], hi, "#0a254e", true);
/** the other three non-finalists and whose top five each is in */
const OTHER3 = (hi: number[] = []) => page("other3", "ALSO NOT FINALISTS", ["JACOBS, TOLEDO", "POLASEK, N. DAKOTA STATE", "CIGNETTI, INDIANA"], hi, DARKB, true);
void [rb, ob, LIST11, BLANK11, JOB5, Q1, Q2, CATCH, FILE, NOTIN, HOW, UNB, NONFIN, SIX, GQUOTE, AGAINST, THIRD, LASTP, UMASSP, CWHY, GWHY, NONE12, CL3, PLUS7, MORRISP, CHADP, OTHER3];

/** the order the four rankings are shown in */
const ORDER4: Town[] = ["claude", "gpt", "grok", "gemini"];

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
const CARRY: Record<string, string> = { "Scalley": "ellis", "Dickert": "hana", "Chadwell": "ivo", "Morris": "gus", "Smart": "briggs", "Chesney": "ash", "Harasymiak": "faye", "Utah": "ellis", "Texas Tech": "cora", "Dec 17": "cora", "Your pick?": "cora", "Snubbed?": "cora" };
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
  // ---------------- the hook ----------------
  // Who is the coach of the year in college football?: the mayor with the cup
  hook: (s, f) => mayor(s, f, "cup", "smile", {}, 1, W(0, "coach"), 0.93, 0.8),
  // We asked 4 AIs. Twice.: the town hall, each AI's banner in turn
  hAIs: (s, f) => banners(s, f),
  // First, with no names to pick from.
  hQ1: (s, f) => boardAll(s, f, Q1(f >= W(0, "no") ? [0, 1] : []), {}, -1, W(0, "no"), []),
  // Then, with the 11 real finalists.: the 11, as the release lists them
  hQ2: (s, f) => boardAll(s, f, LIST11, {}, 1, W(0, "11")),
  // All 4 landed on the same coach.: eleven empty places, place 1 marked
  hSame: (s, f) => boardAll(s, f, BLANK11(f >= W(0, "same") ? [1] : []), {}, -1, W(0, "same")),
  // And 3 of them found the same problem with him.
  hProb: (s, f) => boardAll(s, f, CATCH(f >= W(0, "problem") ? [0, 1, 2] : []), {}, 1, W(0, "problem"), []),

  // ---------------- the set-up ----------------
  // Here's the setup.
  setup: (s, f) => street(s, f, 1, "set"),
  // Every AI got the same file: all 138 head coaches in the top division.: the librarian with the file
  file: (s, f) => filer(s, f, 1, W(1, "138")),
  // This season's record, the 2 seasons before it, and every game.
  recs: (s, f) => { const k = f >= Wn(1, "every", 2) ? 2 : f >= W(1, "2") ? 1 : 0; return boardAll(s, f, FILE(k === 0 ? [0] : k === 1 ? [1] : [2]), {}, -1, [s.a, W(1, "2"), Wn(1, "every", 2)][k], []); },
  // No polls. No rankings.
  noPolls: (s, f) => boardAll(s, f, NOTIN(f >= Wn(1, "no", 2) ? [1] : [0]), {}, 1, Wn(1, "no", 2), []),
  // The job: name your top 5.: five empty places
  job: (s, f) => boardAll(s, f, JOB5, {}, -1, W(1, "top")),
  // We asked 3 times. You'll see each AI's first answer.
  asked: (s, f) => boardAll(s, f, HOW(f >= W(1, "first") ? [1, 2] : [0]), {}, 1, W(1, "first"), []),

  // ---------------- question one: the blind top fives ----------------
  // Claude, Grok, and Gemini all put the same name first.: the town hall, each of the three AIs' banners on its name
  three: (s, f) => bannersAt(s, f, [s.a, W(2, "grok"), W(2, "gemini")], ["claude", "grok", "gemini"]),
  // Morgan Scalley. Utah. His first season in charge. 13 and 0.: his plate
  scalley: (s, f) => holder(s, f, "Scalley", DOORP("Scalley"), "grin", { board: ob("claude", [1]) }, 1, f >= W(2, "13") ? W(2, "13") : W(2, "scalley")),
  // The only unbeaten team in the file.
  unb: (s, f) => boardAll(s, f, UNB(f >= W(2, "unbeaten") ? [0, 1] : []), {}, -1, W(2, "unbeaten"), []),
  // GPT went another way.: GPT's banner (the dive shows GPT's top five)
  gpt: (s, f) => hall(s, f, "gpt", { board: ob("gpt", [1]) }),
  // Jake Dickert. Wake Forest. 4 and 8 two years ago. 12 and 1 this year,: his plate
  dickert: (s, f) => holder(s, f, "Dickert", DOORP("Dickert"), "grin", { ...GP, board: ob("gpt", [1]) }, -1, f >= W(3, "12") ? W(3, "12") : W(3, "dickert")),
  // and champions of the ACC.: GPT's top five, place 1 marked
  dAcc: (s, f) => boardAll(s, f, ob("gpt", [1]), GP, 1, W(3, "champions")),

  // ---------------- the names that are not finalists ----------------
  // Their top fives also had 5 coaches who are not real finalists.
  nonfin: (s, f) => boardAll(s, f, NONFIN(f >= W(4, "not") ? [0, 1, 2, 3, 4] : []), {}, 1, W(4, "not"), []),
  // Jamey Chadwell, Liberty: 4 and 8 to 11 and 2.: his plate
  chad: (s, f) => holder(s, f, "Chadwell", DOORP("Chadwell"), "smile", { board: NONFIN([0]) }, -1, W(4, "4")),
  // Eric Morris, Oklahoma State: 1 and 11 to 8 and 4.: his plate
  morris: (s, f) => holder(s, f, "Morris", DOORP("Morris"), "smile", { board: NONFIN([1]) }, 1, W(4, "1")),
  // And 6 of the 11 real finalists made no AI's top 5.: the six
  six: (s, f) => boardAll(s, f, SIX, {}, -1, W(4, "6")),

  // ---------------- question two ----------------
  // Then, question 2.
  q2: (s, f) => street(s, f, -1, "set"),
  // A fresh start, and the real list: the 11 finalists for the Eddie Robinson Coach of the Year award.
  list: (s, f) => boardAll(s, f, LIST11, {}, 1, W(5, "11")),
  // Rank all 11.: eleven empty places
  rank11: (s, f) => boardAll(s, f, BLANK11(), {}, -1, W(5, "rank")),
  // Pick a winner. Then argue against your own pick.
  pick: (s, f) => boardAll(s, f, Q2(f >= Wn(5, "then", 2) ? [2] : [1]), {}, 1, f >= Wn(5, "then", 2) ? Wn(5, "then", 2) : s.a + 2, []),

  // ---------------- the reveal ----------------
  // All 4 put Morgan Scalley first.: each AI's own ranking in turn, place 1 marked
  first: (s, f) => { const [n, f0] = beat(s, f, 4), tw = ORDER4[n]; return boardAll(s, f, rb(tw, [1]), { town: tw }, 1, f0); },
  // All 4 put Jake Dickert second.: the same four, place 2 marked
  second: (s, f) => { const [n, f0] = beat(s, f, 4), tw = ORDER4[n]; return boardAll(s, f, rb(tw, [1, 2]), { town: tw }, -1, f0); },
  // This time, GPT picked Scalley too.: Scalley's plate beside the mayor with the cup
  gptToo: (s, f) => champ(s, f, "Scalley", GP, 1, W(6, "scalley")),
  // Its reason: perfection and a conference championship carried the most weight.
  reason: (s, f) => boardAll(s, f, GQUOTE(), GP, -1, W(6, "perfection"), []),

  // ---------------- the case against ----------------
  // Now, the case against.
  against: (s, f) => boardAll(s, f, CATCH([0, 1, 2]), {}, 1, W(7, "against"), []),
  // Claude, GPT, and Gemini all said the same thing.
  same3: (s, f) => boardAll(s, f, AGAINST(f >= W(7, "same") ? [0, 1, 2] : []), {}, -1, W(7, "same"), []),
  // Scalley took over a team that had just gone 11 and 2.: Utah's plate
  took: (s, f) => holder(s, f, "Utah", DOORP("Utah"), "neutral", { board: AGAINST([0, 1, 2]) }, 1, W(7, "11")),
  // Grok said that even at 13 and 0, he needed a one-point win in the title game.
  grokSaid: (s, f) => boardAll(s, f, AGAINST([3]), GK, -1, W(7, "one-point"), []),
  // 34, 33, over Texas Tech.: Utah's plate and Texas Tech's, side by side
  g3433: (s, f) => pair(s, f, ["Utah", "grin"], ["Texas Tech", "set"], HALL, { ...GK, board: AGAINST([3]) }, 1, W(7, "34")),

  // ---------------- third place ----------------
  // Third place? 3 AIs said
  third: (s, f) => boardAll(s, f, THIRD(f >= W(8, "3") ? [0, 1, 2] : []), {}, 1, W(8, "3"), []),
  // Kirby Smart. Georgia. 12 and 1, and champions of the SEC.: his plate
  smart: (s, f) => holder(s, f, "Smart", DOORP("Smart"), "smile", { board: THIRD([0, 1, 2]) }, -1, W(8, "12")),
  // GPT said Bob Chesney. UCLA. 3 and 9 last year. 10 and 3 in his first season.: his plate
  ches: (s, f) => holder(s, f, "Chesney", DOORP("Chesney"), "smile", { ...GP, board: THIRD([3]) }, 1, Wn(8, "3", 2)),

  // ---------------- last place ----------------
  // And last of the 11? 3 AIs said
  last: (s, f) => boardAll(s, f, LASTP(f >= W(9, "3") ? [0, 1, 2] : []), {}, 1, W(9, "3"), []),
  // the coach at UMass. 0 and 12 last year. 6 and 6 this year.: his plate
  umass: (s, f) => holder(s, f, "Harasymiak", DOORP("Harasymiak"), "neutral", { board: LASTP([0, 1, 2]) }, -1, W(9, "0")),
  // GPT put Boise State's Spencer Danielson last.: GPT's ranking, place 11 marked
  dan: (s, f) => boardAll(s, f, rb("gpt", [11], [8, 11]), GP, 1, W(9, "danielson")),
  // Grok had Danielson fourth.: Grok's ranking, place 4 marked
  dan4: (s, f) => boardAll(s, f, rb("grok", [4], [1, 4]), GK, -1, W(9, "fourth")),

  // ---------------- the close ----------------
  // So... 4 AIs, 8 answers, and only 2 names ever came first.: Scalley's plate and Dickert's, side by side
  endTwo: (s, f) => pair(s, f, ["Scalley", "grin"], ["Dickert", "smile"], HALL, {}, 1, W(10, "2")),
  // The real winner is announced December 17th.: the date on a plate, to the right of where the subscribe card comes in
  when: (s, f) => aside(holder(s, f, "Dec 17", DOORP("Dec 17"), "smile", {}, -1, W(10, "december"), 5.2)),
  // Is it Scalley?: his plate, beside the subscribe card
  end: (s, f) => aside(holder(s, f, "Scalley", DOORP("Scalley"), "smile", {}, 1, W(10, "scalley"), 5.2)),
  // Or did the AIs miss somebody?: the question on a plate, beside the subscribe card
  end2: (s, f) => aside(holder(s, f, "Your pick?", DOORP("Your pick?"), "smile", {}, -1, W(10, "miss"), 5.2)),
};

/** every shot is hand-held: a slow sway on top of its move; a shot that names no board shows the one of its part */
const swayed = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, sw = 0.0032 * Math.min(d, 60);
  const early = s.a < A(5);
  const board = st.board ?? (st.town ? (early ? ob(st.town) : rb(st.town)) : early ? JOB5 : LIST11);
  return { ...st, board, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
// The camera travels from shot to shot instead of cutting. Over a shot's first TRAVEL frames the camera flies from where
// the shot before it ended to this shot's own move. Each AI's part opens with a dive: from high over the lawn, looking
// at the board (whose header names the AI), down into the part's first shot.
const TRAVEL = 9, DIVE = 30;
const SECTION = new Set<string>(["gpt"]);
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
  { key: "f-138", kind: "pill", text: "138 HEAD COACHES", sub: "their records, and every game", f0: W(1, "138"), f1: B("file"), y: 24.5, size: 72 },
  { key: "three", kind: "chips", text: "CLAUDE|GROK|GEMINI", f0: Af("three") + 5, f1: B("three"), y: 18.6 },
  { key: "s-first", kind: "pill", text: "FIRST SEASON IN CHARGE", f0: W(2, "his"), f1: W(2, "13"), y: 24.5, size: 58 },
  { key: "s-130", kind: "stamp", text: "13-0", f0: W(2, "13"), f1: B("scalley"), y: 24, rot: -3, bg: GREEN, fg: "#ffffff", size: 150 },
  { key: "t-gpt1", kind: "tag", text: "GPT-6.1 TERRA", f0: Af("gpt"), f1: B("dAcc"), y: 18.2, bg: AI_COL.gpt },
  { key: "d-48", kind: "pill", text: "TWO YEARS AGO: 4-8", f0: W(3, "4"), f1: W(3, "12"), y: 24.5, size: 62 },
  { key: "d-121", kind: "stamp", text: "12-1", f0: W(3, "12"), f1: B("dickert"), y: 24, rot: -3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "c-jump", kind: "pill", text: "4-8 LAST YEAR, 11-2 NOW", sub: "not a finalist", f0: W(4, "4"), f1: B("chad"), y: 24.5, size: 54 },
  { key: "m-jump", kind: "pill", text: "1-11 LAST YEAR, 8-4 NOW", sub: "not a finalist", f0: W(4, "1"), f1: B("morris"), y: 24.5, size: 54 },
  { key: "t-gpt2", kind: "tag", text: "GPT-6.1 TERRA", f0: Af("gptToo"), f1: B("reason"), y: 18.2, bg: AI_COL.gpt },
  { key: "u-last", kind: "pill", text: "UTAH, THE SEASON BEFORE", f0: Af("took") + 6, f1: W(7, "11"), y: 24.5, size: 54 },
  { key: "u-112", kind: "stamp", text: "11-2", f0: W(7, "11"), f1: B("took"), y: 24, rot: -3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "t-grok1", kind: "tag", text: "GROK 4.7", f0: Af("grokSaid"), f1: B("g3433"), y: 18.2, bg: AI_COL.grok },
  { key: "g-3433", kind: "pill", text: "UTAH 34, TEXAS TECH 33", sub: "the conference title game", f0: W(7, "34"), f1: B("g3433"), y: 24.5, size: 56 },
  { key: "k-3", kind: "chips", text: "CLAUDE|GROK|GEMINI", f0: Af("smart") + 5, f1: W(8, "12"), y: 24.5 },
  { key: "k-121", kind: "stamp", text: "12-1", f0: W(8, "12"), f1: B("smart"), y: 24, rot: -3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "t-gpt3", kind: "tag", text: "GPT-6.1 TERRA", f0: Af("ches"), f1: B("ches"), y: 18.2, bg: AI_COL.gpt },
  { key: "b-jump", kind: "pill", text: "3-9 LAST YEAR, 10-3 NOW", f0: Wn(8, "3", 2), f1: B("ches"), y: 24.5, size: 54 },
  { key: "h-3", kind: "chips", text: "CLAUDE|GROK|GEMINI", f0: Af("umass") + 5, f1: W(9, "0"), y: 24.5 },
  { key: "h-jump", kind: "pill", text: "0-12 LAST YEAR, 6-6 NOW", f0: W(9, "0"), f1: B("umass"), y: 24.5, size: 54 },
  { key: "t-gpt4", kind: "tag", text: "GPT-6.1 TERRA", f0: Af("dan"), f1: B("dan"), y: 18.2, bg: AI_COL.gpt },
  { key: "t-grok2", kind: "tag", text: "GROK 4.7", f0: Af("dan4"), f1: B("dan4"), y: 18.2, bg: AI_COL.grok },
] as Item[]).filter((i) => i.f1 > i.f0)
  // every label fits the 1080 px frame with a margin, at its largest pop-in size
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
/** caption words that a label says at the same moment in the same place are left out of the captions: [first frame, end frame) */
export const CAPTION_MUTE: [number, number][] = [[SPONSOR_AT, Math.round(SEG_TIMES[SPONSOR_SEG][0] * FPS)]];  // the last caption before the sponsor spot does not come back after it
void expo; void t; void pair; void GREEN; void RED; void deptCam; void mayor; void champ; void filer; void banners; void bannersAt; void street; void beat; void aside; void CL; void GP; void GK; void GM; void ORDER; void Wn; void A;
