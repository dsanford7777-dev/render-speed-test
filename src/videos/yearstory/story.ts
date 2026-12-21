// "What was the biggest story of 2026? We asked 4 AIs": the shots. Same town and format as the Christmas and conference
// episodes (camera travel, a dive at the start of each place's part, an AI's skin when its own words are on the board).
// The board on the lawn holds a page of lines; the townsfolk carry plates (a story's short name on a plain colour: no
// pictures, no logos). Every pick, point and count is from run story-2026-1 (experiments/runs/story-2026-1, try 1 of
// each AI unless a line counts all three tries); every fact on the board is from the frozen sheet
// (experiments/cfp/story-2026/stories.json, as of 20 December 2026). Words in quotation marks are word for word from
// the answer named in the page's note; "..." marks words left out. The sources, line by line: claims.md.
import { Expr } from "../bridge/toon";
import { V3, FPS, FZ, DEPTS, Dept, AGENT, home, BRD } from "./place";
import { Town, TOWN, BoardSpec } from "./spaint";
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
  // 0: 4 AIs. 32 stories. One question: what was the biggest story of 2026? We asked each AI 3 times. 12 answers. All 12 picked the same number one.
  ["hook", 0], ["hQ", W(0, "one") - 2], ["h12", W(0, "we") - 2], ["hSame", W(0, "all") - 2],
  // 1: Every AI got the same fact sheet. 32 stories, each one named on the year-end lists of at least 2 different publishers. Every fact checked against its source. No favorite given. Each AI ranked its top 5, and named the story it hated to leave out.
  ["sheet", A(1)], ["lists", W(1, "each") - 2], ["lists2", Wn(1, "every", 2) - 2], ["ask", Wn(1, "each", 2) - 2],
  // 2: We added up their first answers. 5 points for a number one, down to 1 point for a number 5. Just off the podium, a 3-way tie. The capture of Venezuela's president. The Democrats taking both houses of Congress. And AI itself. More on that one later.
  ["pts", A(2)], ["tie", W(2, "just") - 2], ["tieM", W(2, "democrats") - 2], ["later", W(2, "and") - 2],
  // (the sponsor's line plays here, in the pause before segment 3)
  // 3: Third place: the Ebola epidemic in central Africa. Over 13,000 confirmed cases and over 6,700 confirmed deaths by mid-December. GPT ranked it second: it spread across borders, and it's a strain with no existing vaccines or treatments.
  ["p3", A(3)], ["ebn", W(3, "over") - 2], ["gq3", W(3, "gpt") - 2], ["gq3b", W(3, "strain") - 2],
  // 4: Second place: Iran crushing its own protests. More than 200 cities. All 31 provinces. Iran's government counted 3,117 deaths. One rights group estimated at least 43,000. Claude and Gemini both ranked it second.
  ["p2", A(4)], ["irn", W(4, "more") - 2], ["toll", W(4, "iran's") - 2], ["toll2", W(4, "one") - 2], ["r2", W(4, "claude") - 2],
  // 5: And number one, for all 4 AIs, in all 12 answers: the war on Iran. February 28th. The United States and Israel strike. Iran's supreme leader is killed. Iran blocks the Strait of Hormuz, which carried a quarter of the world's seaborne oil. Oil hits $126 a barrel. Grok: it disrupted global oil, killed a supreme leader, and reshaped power in the Middle East.
  ["n1", A(5)], ["war", W(5, "the") - 2], ["feb", W(5, "united") - 2], ["hz", W(5, "blocks") - 8], ["hz2", Wn(5, "oil", 2) - 2], ["grq", W(5, "grok") - 2], ["grq2", Wn(5, "killed", 2) - 2],
  // 6: But each AI also had to argue against its own pick. Gemini: the war stayed largely regional, while Ebola or the AI revolution could claim more lives or change daily life more permanently. Claude: the protest crackdown may have killed far more people in a few days.
  ["against", A(6)], ["gmq", W(6, "gemini") - 2], ["gmq2", W(6, "ebola") - 2], ["clq", W(6, "claude") - 2],
  // 7: The story they hated to cut? Claude and Gemini both named the midterms. Democrats won both houses of Congress, the first time both changed hands since 2006. Gemini called it a direct rebuke of the tariffs and the Iran war.
  ["cut", A(7)], ["mid", W(7, "democrats") - 2], ["gmid", Wn(7, "gemini", 2) - 2],
  // 8: Then we asked which story will matter most in 2036. In 10 of 12 answers, the AIs picked AI. Full disclosure: one of the judges is Claude. Its maker, Anthropic, is part of that story. And Claude wrote the fact sheet.
  ["q36", A(8)], ["ai10", W(8, "10") - 2], ["disc", W(8, "full") - 2], ["sheet8", W(8, "its") - 2],
  // 9: So. 4 AIs. 12 answers. One number one. Did they get it right? What was the biggest story of your year?
  ["endAll", A(9)], ["end1", W(9, "12") - 2], ["end", W(9, "did") - 2],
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



// ---------------- the board's pages ----------------
// ---------------- the four AIs as people ----------------
/** the four AIs, in the order they are always named; each is a person in its own colour (world.ts OUT.claude ...) */
const AIS = ["claude", "gpt", "grok", "gemini"];
/** where each AI stands on the town-hall square when it is on its own */
// (+x is screen left when the camera looks up the square, so Claude, named first, stands at +x)
const AIX: Record<string, number> = { claude: 3.6, gpt: 1.2, grok: -1.2, gemini: -3.6 };
const aiAt = (who: string): V3 => add(HALL, AIX[who], 0, 0);
/** one AI holding a plate (the story its answer is about): the AI the line names */
const aiHold = (s: ShotDef, f: number, who: string, team: string, expr: Expr, x: X = {}, side = 1, kAt = -1, dist = 4.4): St3 => holder(s, f, team, aiAt(who), expr, x, side, kAt, dist, who);
/** the spacing of the four in a row, and the screen x (percent) of each head when the row is framed straight on */
const ROW = 0.9;
/** all four AIs in a row on the town-hall square, each holding a plate (or none); h: the camera's height */
const four = (s: ShotDef, f: number, plates: string[] | null, expr: Expr, side = 1, h = 1.35, kAt = -1, x: X = {}): St3 => {
  const ps = AIS.map((_, i) => add(HALL, (1.5 - i) * ROW, 0, 0)), pl = plates ? ps.map((p, i) => plate(p, plates[i])) : null;
  const c = mv(s, f, { pos: add(HALL, 0.6 * side, h + 0.1, -9.8), look: add(HALL, 0.28 * side, 1.3, 0), fov: 44, roll: 0.03 * side }, { pos: add(HALL, 0.2 * side, h, -9.2), look: add(HALL, 0.1 * side, 1.3, 0), fov: 44, roll: -0.02 * side });
  return { light: "day", dof: 0.3, focus: head(HALL), people: AIS.map((a, i) => P(a, ps[i], expr, 0, pl ? { hw: pl[i].hw } : {})), cards: pl ? pl.map((q) => q.card) : [],
    cam: kAt >= 0 ? kick(c, f, kAt, 0.9) : c, subjects: AIS.map((a, i) => [a, head(ps[i]), 0.25] as [string, V3, number]), ...x };
};
/** two AIs side by side, each with a plate */
const pairAI = (s: ShotDef, f: number, l: [string, string], r: [string, string], expr: Expr, side = 1, kAt = -1, x: X = {}): St3 => {
  const m = add(HALL, side * 3.4, 0, 0), pa = add(m, 0.72, 0, 0), pb = add(m, -0.72, 0, 0), A1 = plate(pa, l[1]), B1 = plate(pb, r[1]);
  const c = mv(s, f, { pos: add(m, 0.35 * side, 1.2, -6.4), look: add(m, 0, 1.0, 0), fov: 38, roll: 0.04 * side }, { pos: add(m, -0.1 * side, 1.15, -6.0), look: add(m, 0, 1.0, 0), fov: 38, roll: -0.03 * side });
  return { light: "day", dof: 0.5, focus: head(m), people: [P(l[0], pa, expr, 1, { hw: A1.hw }), P(r[0], pb, expr, -1, { hw: B1.hw })], cards: [A1.card, B1.card], cam: kAt >= 0 ? kick(c, f, kAt, 0.9) : c,
    subjects: [[l[0], head(pa), 0.25], [r[0], head(pb), 0.25]], ...x };
};
/** one AI holding the fact sheet (the file) in both hands, on the town-hall square */
const aiFile = (s: ShotDef, f: number, who: string, side = 1, kAt = -1, x: X = {}): St3 => { const p = aiAt(who), y = 1.08, c = snap(add(p, 0.4 * side, 1.1, -4.6), add(p, 0, 0.96, 0), f, s.a, { fov: 40, roll: 0.04 * side }, 1.5, 6);
  return { light: "day", dof: 0.6, focus: head(p), closeup: true, people: [P(who, p, "smile", 0, { hw: [add(p, 0.22, y - 0.1, -0.2), add(p, -0.22, y - 0.1, -0.2)] })], cards: [{ kind: "file", p: add(p, 0, y, -0.26), spin: -0.03, s: 0.8 }],
    cam: kAt >= 0 ? kick(c, f, kAt, 0.8) : c, subjects: [[who, head(p), 0.25], ["the fact sheet", add(p, 0, y, -0.26), 0.2]], ...x }; };
/** the same shot from higher up, looking down a little: the floor line rises to where the end card's character stands */
const high = (st: St3, p: V3, side = -1, d = 9.6): St3 => ({ ...st, cam: { pos: add(p, 0.5 * side, 0.34 * d, -d), look: add(p, 0, 0.95, 0), fov: 38, roll: 0.03 * side } });

const NAVY = "#1c2a4a", DARKB = "#16121a", WAR = "#8a1c1c", HEALTH = "#1f7a72", POL = "#1f3a6b", SCI = "#3f7fe8";
/** a closer three-quarter look at the whole board, pushing in on the rows being read: the second shot on one page */
const boardIn = (s: ShotDef, f: number, b: BoardSpec, x: X = {}, side = 1, kAt = -1): St3 => { const c = mv(s, f, angledShot(side, 0.8), angledShot(0.7 * side, 0.72)); return { ...boardAll(s, f, b, x, side, kAt, []), cam: kAt >= 0 ? kick(c, f, kAt, 0.8) : c }; };
const page = (key: string, title: string, lines: string[], hi: number[] = [], col = DARKB, small = false): BoardSpec => ({ kind: "page", key, title, col, lines, hi, small });
/** stories.json: 32 stories; the rule of the sheet (README-story.md) */
const S32 = (hi: number[] = []) => page("s32", "32 STORIES", ["NAMED ON THE", "YEAR-END LISTS OF", "AT LEAST 2", "PUBLISHERS"], hi, NAVY);
/** summary.json: 4 models x 3 tries, 12 valid */
const ANS12 = (hi: number[] = []) => page("ans12", "12 ANSWERS", ["CLAUDE: 3 TRIES", "GPT: 3 TRIES", "GROK: 3 TRIES", "GEMINI: 3 TRIES"], hi, DARKB);
/** the hook: the number one is still to come */
const NUM1Q = (hi: number[] = []) => page("num1q", "NUMBER ONE", ["CLAUDE: ?", "GPT: ?", "GROK: ?", "GEMINI: ?"], hi, DARKB);
/** stories.json "lists": the six publishers */
const LISTS = (hi: number[] = []) => page("lists", "THE YEAR-END LISTS", ["WIKIPEDIA", "CNN", "GOOGLE", "ONCLUSIVE", "TIME", "AFP"], hi, NAVY);
/** stories.json: 90 facts; check_story.py finds each of the 199 source passages word for word in sources/ (README-story.md) */
const CHECK = (hi: number[] = []) => page("check", "EVERY FACT CHECKED", ["90 FACTS", "199 SOURCE", "PASSAGES", "NO FAVORITE GIVEN"], hi, NAVY);
/** prompt-story.md: top_five, hardest_to_leave_out */
const ASK = (hi: number[] = []) => page("ask", "EACH AI'S BALLOT", ["ITS TOP 5", "THE ONE IT HATED", "TO LEAVE OUT"], hi, DARKB);
/** story_read.py tally: 5 points for a number one down to 1 */
const PTS = (hi: number[] = []) => page("pts", "POINTS, FIRST ANSWERS", ["NO. 1: 5 POINTS", "NO. 2: 4", "NO. 3: 3", "NO. 4: 2", "NO. 5: 1"], hi, DARKB, true);
/** tally of the first answers: maduro_capture 5, us_midterms 5, ai_year 5 */
const TIE = (hi: number[] = []) => page("tie", "TIED: 5 POINTS EACH", ["MADURO CAPTURED", "MIDTERMS", "AI"], hi, POL);
/** ebola: confirmed counts to 16 December (sheet, from Wikipedia) */
const EBN = (hi: number[] = []) => page("ebn", "EBOLA, TO 16 DECEMBER", ["13,423 CONFIRMED", "CASES", "6,714 CONFIRMED", "DEATHS"], hi, HEALTH);
/** gpt-6-1-terra/try-1.json, top_five rank 2, why */
const GQ3 = (hi: number[] = []) => page("gq3", "GPT ON EBOLA", ["A STRAIN WITH", "NO EXISTING", "VACCINES OR", "TREATMENTS"], hi, TOWN.gpt.col);
/** iran_protests (sheet) */
const IRN = (hi: number[] = []) => page("irn", "IRAN'S PROTESTS", ["MORE THAN", "200 CITIES", "ALL 31", "PROVINCES"], hi, WAR);
/** iran_protests: the death counts differ (sheet) */
const TOLL = (hi: number[] = []) => page("toll", "DEATHS: COUNTS DIFFER", ["IRAN'S GOVERNMENT:", "3,117", "A RIGHTS GROUP:", "AT LEAST 43,000"], hi, WAR);
/** where each AI's first answer put iran_protests */
const R2 = (hi: number[] = []) => page("r2", "IRAN PROTESTS, RANKED", ["CLAUDE: NO. 2", "GEMINI: NO. 2", "GPT: NO. 3", "GROK: NOT IN TOP 5"], hi, WAR, true);
/** top_five[0] of all 12 answers: iran_war */
const N1 = (hi: number[] = []) => page("n1", "NUMBER ONE", ["CLAUDE: IRAN WAR", "GPT: IRAN WAR", "GROK: IRAN WAR", "GEMINI: IRAN WAR"], hi, WAR);
/** iran_war (sheet): 28 February */
const FEB = (hi: number[] = []) => page("feb", "28 FEBRUARY", ["US AND ISRAELI", "AIR STRIKES ON IRAN", "SUPREME LEADER", "KHAMENEI KILLED"], hi, WAR);
/** iran_war (sheet): Hormuz, IEA, oil price */
const HZ = (hi: number[] = []) => page("hz", "THE STRAIT OF HORMUZ", ["BLOCKED BY IRAN", "ABOUT 25% OF THE", "WORLD'S SEABORNE OIL", "OIL PEAKS AT $126"], hi, WAR, true);
/** grok-4-7/try-1.json, headline */
const GRQ = (hi: number[] = []) => page("grq", "GROK ON THE WAR", ["KILLED A", "SUPREME LEADER,", "RESHAPED POWER IN", "THE MIDDLE EAST"], hi, TOWN.grok.col);
/** gemini-4-hydrogen/try-1.json, case_against_number_one */
const GMQ = (hi: number[] = []) => page("gmq", "GEMINI AGAINST ITS NO. 1", ["EBOLA OR THE", "AI REVOLUTION", "COULD CLAIM MORE", "LIVES OR CHANGE", "DAILY LIFE MORE", "PERMANENTLY"], hi, TOWN.gemini.col, true);
/** claude-haiku-5-5/try-1.json, case_against_number_one */
const CLQ = (hi: number[] = []) => page("clq", "CLAUDE AGAINST ITS NO. 1", ["\"THE PROTEST CRACKDOWN", "MAY HAVE KILLED FAR", "MORE PEOPLE IN", "A FEW DAYS\""], hi, TOWN.claude.col, true);
/** hardest_to_leave_out, first answers */
const CUT = (hi: number[] = []) => page("cut", "HARDEST TO LEAVE OUT", ["CLAUDE: MIDTERMS", "GEMINI: MIDTERMS", "GPT: MADURO", "GROK: EBOLA"], hi, POL);
/** us_midterms (sheet) */
const MID = (hi: number[] = []) => page("mid", "3 NOVEMBER", ["DEMOCRATS WIN THE", "HOUSE AND THE SENATE", "BOTH CHANGE HANDS:", "FIRST TIME SINCE 2006"], hi, POL, true);
/** gemini-4-hydrogen/try-1.json, hardest_to_leave_out, why */
const GMID = (hi: number[] = []) => page("gmid", "GEMINI ON THE MIDTERMS", ["\"DIRECTLY REBUKING", "PRESIDENT TRUMP'S", "TARIFFS AND", "THE IRAN WAR\""], hi, TOWN.gemini.col);
/** matters_most_in_2036 over all 12 answers */
const A36 = (hi: number[] = []) => page("a36", "MATTERS MOST IN 2036", ["CLAUDE: AI, 3 OF 3", "GPT: AI, 3 OF 3", "GEMINI: AI, 3 OF 3", "GROK: AI, 1 OF 3"], hi, SCI, true);
/** the disclosure (README-story.md) */
const DISC = (hi: number[] = []) => page("disc", "FULL DISCLOSURE", ["ONE OF THE", "JUDGES IS", "CLAUDE"], hi, DARKB);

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
const atHome = (names: string[], expr: Expr = "neutral", extra = false): Person3[] => names.map((n) => P(n, SPOT(n), expr, 0, extra ? { extra: true } : {}));
/** who carries which plate (the same person every time) */
const CARRY: Record<string, string> = { "BIGGEST STORY?": "cora", "YOUR PICK?": "cora", "EBOLA": "hana", "IRAN PROTESTS": "briggs", "IRAN WAR": "ash", "AI": "ivo", "2036?": "dewey", "OIL: $126": "gus", "MIDTERMS": "ellis", "MADURO": "gus" };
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
const crowd = (names: string[]): Person3[] => names.map((n, i) => P(n, [BX + (i - (names.length - 1) / 2) * 0.8, 0, CROWD_Z - 0.3 * (i % 2)], "neutral", 0, { heading: 0, extra: true }));
const WATCH = ["ellis", "cora", "faye"];
/** the whole board */
/** every other board shot (even shot numbers) is a three-quarter view from closer in, pushing in, so two board shots in a
 *  row never look the same and the rows read bigger */
const angledShot = (side: number, back: number): Shot => { const b = bandShot(BRD.y0, TOP, 0, back), d = BZ - b.pos[2], a = 0.42 * side;
  return { ...b, pos: [BX + Math.sin(a) * d, b.pos[1], BZ - Math.cos(a) * d], roll: 0.015 * side }; };
const boardCam = (s: ShotDef, f: number, side: number, kAt: number): Cam => { if (s.id % 2 === 1) return bandCam(s, f, BRD.y0, TOP, side, kAt);
  const c = mv(s, f, angledShot(side, 0.9), angledShot(0.8 * side, 0.82)); return kAt >= 0 ? kick(c, f, kAt, 0.8) : c; };
const boardAll = (s: ShotDef, f: number, b: BoardSpec, x: X = {}, side = 1, kAt = -1, who: string[] = WATCH): St3 => ({ light: "day", dof: 0, focus: [BX, BRD.y0 + BRD.h / 2, BZ], shadowR: 60, board: b, people: crowd(who),
  cam: boardCam(s, f, side, kAt), subjects: [["the board", [BX, BRD.y0 + BRD.h / 2, BZ - 0.12], 0.3]], ...x });
// ---------------- cameras for people ----------------
/** head-on and low at an agent on their own doorstep, the department's sign over their head: a snap in */
const deptCam = (s: ShotDef, f: number, d: Dept, side = 1, k = -1, ly = 1.3): Cam => { const p = AT[d], dist = d === "gas" ? 9.6 : 7.2;
  const c = snap(add(p, 0.5 * side, 1.0, -dist), [p[0], ly, FZ], f, s.a, { fov: 46, roll: 0.04 * side }, 1.4, 5); return k >= 0 ? kick(c, f, k, 0.8) : c; };
/** down the main street from one end (end = -1: from past the fire station; +1: from past the streets depot) */
const streetCam = (s: ShotDef, f: number, end = -1, h = 2.3): Cam => mv(s, f, { pos: [end * 55, h, 0.5], look: [end * 14, 0.9, 12.5], fov: 44, roll: 0.03 * end }, { pos: [end * 52.5, h - 0.2, 1.2], look: [end * 14, 0.9, 12.5], fov: 44, roll: -0.02 * end });
/** a plate held in both hands at the chest: the card and where the two hands go */
const plate = (p: V3, team: string, y = 1.0): { card: Card; hw: V3[] } => ({ card: { kind: "p:" + team, p: add(p, 0, y, -0.26), spin: 0, s: 1 }, hw: [add(p, 0.4, y - 0.02, -0.2), add(p, -0.4, y - 0.02, -0.2)] });
/** one person holding a team's plate: a snap in, the plate above the captions */
const holder = (s: ShotDef, f: number, team: string, p: V3, expr: Expr, x: X = {}, side = 1, kAt = -1, dist = 4.4, who = CARRY[team]): St3 => { const pl = plate(p, team);
  // a longer lens from further back: the same size of person, and the department sign above the door stays out of frame
  const c = snap(add(p, 0.5 * side, 1.1, -dist * 1.3), add(p, 0, 1.0, 0), f, s.a, { fov: 31, roll: 0.04 * side }, 1.5, 6);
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
  // 4 AIs.: the town hall, each AI's banner in turn
  hook: (s, f) => { const st = four(s, f, null, "smile", 1, 0.75); return f >= W(0, "32") ? { ...st, cam: kick(st.cam, f, W(0, "32"), 0.9) } : st; },
  // One question: what was the biggest story of 2026?
  hQ: (s, f) => holder(s, f, "BIGGEST STORY?", DOORP("BIGGEST STORY?"), "smile", {}, -1, W(0, "biggest")),
  // We asked each AI 3 times. 12 answers.
  h12: (s, f) => boardAll(s, f, ANS12(f >= W(0, "12") ? [0, 1, 2, 3] : []), {}, 1, W(0, "12"), []),
  // All 12 picked the same number one.
  hSame: (s, f) => four(s, f, ["?", "?", "?", "?"], "smile", -1, 0.8, W(0, "same")),

  // ---------------- the set-up ----------------
  // Every AI got the same fact sheet.: the librarian with the folder
  sheet: (s, f) => filer(s, f, 1, W(1, "sheet")),
  // 32 stories, each one named on the year-end lists of at least 2 different publishers.
  lists: (s, f) => boardAll(s, f, LISTS(f >= W(1, "publishers") ? [0, 1, 2, 3, 4, 5] : []), {}, -1, W(1, "publishers"), []),
  // Every fact checked against its source. No favorite given.
  lists2: (s, f) => { const b = f >= W(1, "no"), a = f >= W(1, "fact"); return boardIn(s, f, CHECK(b ? [3] : a ? [0, 1, 2] : []), {}, -1, b ? W(1, "favorite") : W(1, "source")); },
  // Each AI ranked its top 5, and named the story it hated to leave out.
  ask: (s, f) => { const b = f >= W(1, "hated"), a = f >= W(1, "top"); return boardAll(s, f, ASK(b ? [1, 2] : a ? [0] : []), {}, 1, b ? W(1, "hated") : W(1, "top"), []); },

  // ---------------- the points and the tie ----------------
  // We added up their first answers. 5 points for a number one, down to 1 point for a number 5.
  pts: (s, f) => { const b = f >= W(2, "down"), a = f >= W(2, "5"); return boardAll(s, f, PTS(b ? [0, 1, 2, 3, 4] : a ? [0] : []), {}, -1, b ? W(2, "down") : W(2, "5"), []); },
  // Just off the podium, a 3-way tie. The capture of Venezuela's president.
  tie: (s, f) => boardAll(s, f, TIE(f >= W(2, "capture") ? [0] : []), {}, 1, W(2, "capture"), []),
  // The Democrats taking both houses of Congress.
  tieM: (s, f) => holder(s, f, "MIDTERMS", DOORP("MIDTERMS"), "firm", { board: TIE([0, 1]) }, -1, W(2, "democrats")),
  // And AI itself. More on that one later.
  later: (s, f) => f >= W(2, "more") - 2 ? boardAll(s, f, TIE([0, 1, 2]), {}, -1, W(2, "more") - 2, []) : holder(s, f, "AI", DOORP("AI"), "smile", { board: TIE([0, 1, 2]) }, 1, W(2, "itself")),

  // ---------------- third place: Ebola ----------------
  // Third place: the Ebola epidemic in central Africa.
  p3: (s, f) => holder(s, f, "EBOLA", DOORP("EBOLA"), "firm", { board: EBN() }, 1, W(3, "ebola")),
  // Over 13,000 confirmed cases and over 6,700 confirmed deaths by mid-December.
  ebn: (s, f) => { const b = f >= W(3, "6700"), a = f >= W(3, "13000"); return boardAll(s, f, EBN(b ? [2, 3] : a ? [0, 1] : []), {}, -1, b ? W(3, "6700") : W(3, "13000"), []); },
  // GPT ranked it second: it spread across borders,
  gq3: (s, f) => aiHold(s, f, "gpt", "EBOLA", "talk", GP, 1, W(3, "second")),
  // and it's a strain with no existing vaccines or treatments.
  gq3b: (s, f) => boardAll(s, f, GQ3([0, 1, 2, 3]), GP, -1, W(3, "strain"), []),

  // ---------------- second place: Iran's protests ----------------
  // Second place: Iran crushing its own protests.
  p2: (s, f) => holder(s, f, "IRAN PROTESTS", DOORP("IRAN PROTESTS"), "firm", { board: IRN() }, -1, W(4, "protests")),
  // More than 200 cities. All 31 provinces.
  irn: (s, f) => { const b = f >= W(4, "31"), a = f >= W(4, "200"); return boardAll(s, f, IRN(b ? [2, 3] : a ? [0, 1] : []), {}, 1, b ? W(4, "31") : W(4, "200"), []); },
  // Iran's government counted 3,117 deaths.
  toll: (s, f) => boardAll(s, f, TOLL(f >= W(4, "3117") ? [0, 1] : []), {}, -1, W(4, "3117"), []),
  // One rights group estimated at least 43,000.
  toll2: (s, f) => boardIn(s, f, TOLL([2, 3]), {}, 1, W(4, "43000")),
  // Claude and Gemini both ranked it second.
  r2: (s, f) => pairAI(s, f, ["claude", "NO. 2"], ["gemini", "NO. 2"], "smile", 1, W(4, "second")),

  // ---------------- number one: the Iran war ----------------
  // And number one, for all 4 AIs, in all 12 answers:
  n1: (s, f) => four(s, f, ["?", "?", "?", "?"], "firm", 1, 1.0, W(5, "12")),
  // the war on Iran.
  war: (s, f) => holder(s, f, "IRAN WAR", DOORP("IRAN WAR"), "firm", {}, -1, W(5, "war")),
  // February 28th. The United States and Israel strike. Iran's supreme leader is killed.
  feb: (s, f) => { const b = f >= W(5, "supreme"), a = f >= W(5, "united"); return boardAll(s, f, FEB(b ? [2, 3] : a ? [0, 1] : []), {}, -1, b ? W(5, "supreme") : W(5, "united"), []); },
  // Iran blocks the Strait of Hormuz, which carried a quarter of the world's seaborne oil.
  hz: (s, f) => { const k = f >= W(5, "quarter") ? [1, 2] : f >= W(5, "blocks") ? [0] : []; return boardAll(s, f, HZ(k), {}, 1, f >= W(5, "quarter") ? W(5, "quarter") : W(5, "blocks"), []); },
  // Oil hits $126 a barrel.
  hz2: (s, f) => holder(s, f, "OIL: $126", DOORP("OIL: $126"), "firm", {}, 1, W(5, "126")),
  // Grok: it disrupted global oil, killed a supreme leader, and reshaped power in the Middle East.
  grq: (s, f) => aiHold(s, f, "grok", "IRAN WAR", "talk", GK, -1, W(5, "disrupted")),
  grq2: (s, f) => boardAll(s, f, GRQ(f >= W(5, "reshaped") ? [2, 3] : [0, 1]), GK, 1, W(5, "reshaped"), []),

  // ---------------- the case against ----------------
  // But each AI also had to argue against its own pick.
  against: (s, f) => four(s, f, ["IRAN WAR", "IRAN WAR", "IRAN WAR", "IRAN WAR"], "nervous", -1, 1.6, W(6, "against")),
  // Gemini: the war stayed largely regional, while
  gmq: (s, f) => aiHold(s, f, "gemini", "IRAN WAR", "talk", GM, 1, W(6, "regional")),
  // Ebola or the AI revolution could claim more lives or change daily life more permanently.
  gmq2: (s, f) => boardIn(s, f, GMQ(f >= W(6, "change") ? [3, 4, 5] : [0, 1, 2]), GM, -1, W(6, "change")),
  // Claude: the protest crackdown may have killed far more people in a few days.
  clq: (s, f) => aiHold(s, f, "claude", "IRAN PROTESTS", "talk", CL, -1, W(6, "crackdown")),

  // ---------------- hardest to leave out ----------------
  // The story they hated to cut? Claude and Gemini both named the midterms.
  cut: (s, f) => pairAI(s, f, ["claude", "MIDTERMS"], ["gemini", "MIDTERMS"], "smile", -1, W(7, "midterms")),
  // Democrats won both houses of Congress, the first time both changed hands since 2006.
  mid: (s, f) => { const b = f >= W(7, "first"), a = f >= W(7, "democrats"); return boardAll(s, f, MID(b ? [2, 3] : a ? [0, 1] : []), {}, -1, b ? W(7, "2006") : W(7, "won"), []); },
  // Gemini called it a direct rebuke of the tariffs and the Iran war.
  gmid: (s, f) => aiHold(s, f, "gemini", "MIDTERMS", "talk", GM, -1, W(7, "rebuke"), 3.9),

  // ---------------- 2036 ----------------
  // Then we asked which story will matter most in 2036.
  q36: (s, f) => holder(s, f, "2036?", DOORP("2036?"), "smile", {}, 1, W(8, "2036")),
  // In 10 of 12 answers, the AIs picked AI.
  ai10: (s, f) => four(s, f, ["AI", "AI", "AI", "AI"], "smile", 1, 1.0, W(8, "picked")),
  // Full disclosure: one of the judges is Claude. Its maker, Anthropic, is part of that story.
  disc: (s, f) => boardAll(s, f, DISC(f >= W(8, "claude") ? [2] : f >= W(8, "judges") ? [0, 1] : []), CL, -1, W(8, "claude"), []),
  // And Claude wrote the fact sheet.: the librarian with the folder
  sheet8: (s, f) => aiFile(s, f, "claude", 1, W(8, "sheet")),

  // ---------------- the close ----------------
  // So. 4 AIs.: each AI's banner in turn
  endAll: (s, f) => four(s, f, ["IRAN WAR", "IRAN WAR", "IRAN WAR", "IRAN WAR"], "smile", 1, 0.8, W(9, "4")),
  // 12 answers. One number one.
  end1: (s, f) => holder(s, f, "IRAN WAR", DOORP("IRAN WAR"), "firm", {}, 1, Wn(9, "one", 2), 3.6),
  // Did they get it right? What was the biggest story of your year?: to the right of where the subscribe card's character walks in
  end: (s, f) => { const p = add(HALL, -5.2, 0, 0); return aside(high(holder(s, f, "YOUR PICK?", p, "smile", {}, -1, W(9, "your"), 5.2, "cora"), p, -1, 7.4), 0.8); },
};

/** every shot is hand-held: a slow sway on top of its move; a shot that names no board shows the one of its part */
const swayed = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, sw = SHAKE.sway * 0.0032 * Math.min(d, 60);
  const board = st.board ?? S32();
  return { ...st, board, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
// The camera travels from shot to shot instead of cutting. Over a shot's first TRAVEL frames the camera flies from where
// the shot before it ended to this shot's own move. Each exhibit's part opens with a dive: from high over the lawn, looking
// at the board (the list of exhibits, this one marked), down into the part's first shot.
const TRAVEL = 9, DIVE = 30;
const SECTION = new Set<string>(["p3", "p2", "n1", "cut", "q36"]);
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
  { key: "n-hook0", kind: "tag", text: "CLAUDE", f0: W(0, "4"), f1: B("hook"), y: 38, x: 19.3, bg: AI_COL.claude },
  { key: "n-hook1", kind: "tag", text: "GPT", f0: W(0, "4"), f1: B("hook"), y: 38, x: 39.8, bg: AI_COL.gpt },
  { key: "n-hook2", kind: "tag", text: "GROK", f0: W(0, "4"), f1: B("hook"), y: 38, x: 60.3, bg: AI_COL.grok },
  { key: "n-hook3", kind: "tag", text: "GEMINI", f0: W(0, "4"), f1: B("hook"), y: 38, x: 80.8, bg: AI_COL.gemini },
  { key: "f-32", kind: "stamp", text: "32 STORIES", f0: W(0, "32"), f1: B("hook"), y: 76, rot: -3, bg: "#1c2a4a", fg: "#ffffff", size: 120 },
  { key: "n-same0", kind: "tag", text: "CLAUDE", f0: Af("hSame"), f1: B("hSame"), y: 38, x: 19.3, bg: AI_COL.claude },
  { key: "n-same1", kind: "tag", text: "GPT", f0: Af("hSame"), f1: B("hSame"), y: 38, x: 39.8, bg: AI_COL.gpt },
  { key: "n-same2", kind: "tag", text: "GROK", f0: Af("hSame"), f1: B("hSame"), y: 38, x: 60.3, bg: AI_COL.grok },
  { key: "n-same3", kind: "tag", text: "GEMINI", f0: Af("hSame"), f1: B("hSame"), y: 38, x: 80.8, bg: AI_COL.gemini },
  { key: "f-32b", kind: "pill", text: "32 STORIES", sub: "one fact sheet for all 4", f0: W(1, "32"), f1: B("sheet"), y: 24.5, size: 92 },
  { key: "x3", kind: "pill", text: "3RD PLACE", sub: "9 points", f0: Af("p3") + 26, f1: B("p3"), y: 24.5, size: 84 },
  { key: "t-gq", kind: "tag", text: "GPT-6.1 TERRA", f0: Af("gq3"), f1: B("gq3"), y: 22, bg: AI_COL.gpt },
  { key: "x2", kind: "pill", text: "2ND PLACE", sub: "11 points", f0: Af("p2") + 26, f1: B("p2"), y: 24.5, size: 84 },
  { key: "t-r2a", kind: "tag", text: "CLAUDE", f0: Af("r2"), f1: B("r2"), y: 24, x: 20, bg: AI_COL.claude },
  { key: "t-r2b", kind: "tag", text: "GEMINI", f0: Af("r2"), f1: B("r2"), y: 24, x: 80, bg: AI_COL.gemini },
  { key: "n-n10", kind: "tag", text: "CLAUDE", f0: Af("n1"), f1: B("n1"), y: 38, x: 19.3, bg: AI_COL.claude },
  { key: "n-n11", kind: "tag", text: "GPT", f0: Af("n1"), f1: B("n1"), y: 38, x: 39.8, bg: AI_COL.gpt },
  { key: "n-n12", kind: "tag", text: "GROK", f0: Af("n1"), f1: B("n1"), y: 38, x: 60.3, bg: AI_COL.grok },
  { key: "n-n13", kind: "tag", text: "GEMINI", f0: Af("n1"), f1: B("n1"), y: 38, x: 80.8, bg: AI_COL.gemini },
  { key: "s-12", kind: "stamp", text: "12 OF 12", f0: W(5, "12"), f1: B("n1"), y: 76, rot: -3, bg: RED, fg: "#ffffff", size: 150 },
  { key: "x1", kind: "pill", text: "NUMBER 1", sub: "20 points", f0: Af("war"), f1: B("war"), y: 24.5, size: 84 },
  { key: "t-gr", kind: "tag", text: "GROK 4.7", f0: Af("grq"), f1: B("grq"), y: 22, bg: AI_COL.grok },
  { key: "n-ag0", kind: "tag", text: "CLAUDE", f0: Af("against"), f1: B("against"), y: 38, x: 19.3, bg: AI_COL.claude },
  { key: "n-ag1", kind: "tag", text: "GPT", f0: Af("against"), f1: B("against"), y: 38, x: 39.8, bg: AI_COL.gpt },
  { key: "n-ag2", kind: "tag", text: "GROK", f0: Af("against"), f1: B("against"), y: 38, x: 60.3, bg: AI_COL.grok },
  { key: "n-ag3", kind: "tag", text: "GEMINI", f0: Af("against"), f1: B("against"), y: 38, x: 80.8, bg: AI_COL.gemini },
  { key: "t-gm", kind: "tag", text: "GEMINI 4 HYDROGEN", f0: Af("gmq"), f1: B("gmq"), y: 22, bg: AI_COL.gemini },
  { key: "t-cl", kind: "tag", text: "CLAUDE HAIKU 5.5", f0: Af("clq"), f1: B("clq"), y: 22, bg: AI_COL.claude },
  { key: "t-cua", kind: "tag", text: "CLAUDE", f0: Af("cut"), f1: B("cut"), y: 24, x: 20, bg: AI_COL.claude },
  { key: "t-cub", kind: "tag", text: "GEMINI", f0: Af("cut"), f1: B("cut"), y: 24, x: 80, bg: AI_COL.gemini },
  { key: "t-gm2", kind: "tag", text: "GEMINI 4 HYDROGEN", f0: Af("gmid"), f1: B("gmid"), y: 22, bg: AI_COL.gemini },
  { key: "n-a100", kind: "tag", text: "CLAUDE", f0: Af("ai10"), f1: B("ai10"), y: 38, x: 19.3, bg: AI_COL.claude },
  { key: "n-a101", kind: "tag", text: "GPT", f0: Af("ai10"), f1: B("ai10"), y: 38, x: 39.8, bg: AI_COL.gpt },
  { key: "n-a102", kind: "tag", text: "GROK", f0: Af("ai10"), f1: B("ai10"), y: 38, x: 60.3, bg: AI_COL.grok },
  { key: "n-a103", kind: "tag", text: "GEMINI", f0: Af("ai10"), f1: B("ai10"), y: 38, x: 80.8, bg: AI_COL.gemini },
  { key: "s-10", kind: "stamp", text: "10 OF 12", f0: W(8, "picked"), f1: B("ai10"), y: 76, rot: -3, bg: RED, fg: "#ffffff", size: 150 },
  { key: "t-cl8", kind: "tag", text: "CLAUDE HAIKU 5.5", f0: Af("sheet8"), f1: B("sheet8"), y: 22, bg: AI_COL.claude },
  { key: "n-end0", kind: "tag", text: "CLAUDE", f0: Af("endAll"), f1: B("endAll"), y: 38, x: 19.3, bg: AI_COL.claude },
  { key: "n-end1", kind: "tag", text: "GPT", f0: Af("endAll"), f1: B("endAll"), y: 38, x: 39.8, bg: AI_COL.gpt },
  { key: "n-end2", kind: "tag", text: "GROK", f0: Af("endAll"), f1: B("endAll"), y: 38, x: 60.3, bg: AI_COL.grok },
  { key: "n-end3", kind: "tag", text: "GEMINI", f0: Af("endAll"), f1: B("endAll"), y: 38, x: 80.8, bg: AI_COL.gemini },
] as Item[]).filter((i) => i.f1 > i.f0)
  // every label fits the 1080 px frame with a margin, at its largest pop-in size
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
/** caption words that a label says at the same moment in the same place are left out of the captions: [first frame, end frame) */
export const CAPTION_MUTE: [number, number][] = [[W(0, "biggest"), W(0, "of")], [W(2, "ai"), W(2, "itself")], [W(3, "ebola"), W(3, "epidemic")], [W(5, "war"), W(5, "february")], [W(8, "2036"), Wn(8, "in", 2)], [W(3, "strain"), B("gq3b")], [Wn(5, "killed", 2), B("grq2")], [W(6, "ebola"), B("gmq2")], [W(5, "126"), B("hz2")]];
void expo; void t; void pair; void deptCam; void mayor; void champ; void banners; void bannersAt; void street; void aside; void DARK; void GREEN; void beat; void CL; void GP; void GK; void GM; void Wn; void NAVY; void HEALTH; void POL; void SCI; void boardIn; void N1; void S32; void filer; void aiFile; void pairAI; void aiHold; void four; void ROW; void high;
