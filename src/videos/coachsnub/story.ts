// "The coaches the AIs picked that the finalist list left off" (a Short from the coach of the year episode): the shots.
// Same set and format as the episode (../coach/fbkit.ts). The five coaches in the four AIs' blind top fives (experiments/runs/coach-1,
// open-try-1.json) who are not among the 11 real finalists. Nothing a character does is a claim of its own. A top five
// here is an AI's opinion from the records, not a real result. The sources, line by line: claims.md.
import { FPS, BX, BZ, clamp01, smooth, mix, aside, beat, makeKit } from "../coach/fbkit";
import type { V3, ShotDef, Cam, Person3, St3, X } from "../coach/fbkit";
import { Town, TOWN, BoardSpec } from "./spaint";
import { SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { SHAKE } from "../shared/shake";
export type { V3, ShotDef, Cam, Person3, St3 };

const A = (seg: number) => (seg === 0 ? 0 : Math.round(SEG_TIMES[seg][0] * FPS) - 2);
const W = (seg: number, w: string) => wordAt(seg, w);
const norm = (s: string) => s.toLowerCase().replace(/[^\w]/g, "");
/** onset of the n-th (1-based) match of w in a segment */
const Wn = (seg: number, w: string, n: number) => { const ws = words().filter((x) => x.seg === seg && norm(x.w) === norm(w)); const hit = ws[n - 1] ?? ws[ws.length - 1]; return hit ? Math.round(hit.s * FPS) : W(seg, w); };
const CUTS: [string, number][] = [
  // 0: 4 AIs picked the coach of the year with no list to choose from. Just the records of all 138 head coaches, and every game. They named 5 coaches who are not even finalists.
  ["hook", 0], ["hNo", W(0, "with") - 2], ["hFile", W(0, "just") - 2], ["hFive", W(0, "they") - 2],
  // 1: Start here. 3 coaches added 7 wins this season. No one added more. Bob Chesney, UCLA: 3 and 9 to 10 and 3. He's a finalist.
  ["plus7", A(1)], ["ches", W(1, "bob") - 2],
  // 2: Eric Morris, Oklahoma State: 1 and 11 to 8 and 4. Not a finalist. GPT and Gemini both had him in their top 5.
  ["morris", A(2)], ["mWho", W(2, "gpt") - 2],
  // 3: Jamey Chadwell, Liberty: 4 and 8 to 11 and 2. Not a finalist. Claude had him third. The other 3 had him just outside their top 5.
  ["chad", A(3)], ["cWho", W(3, "claude") - 2], ["cOut", W(3, "other") - 5],
  // 4: The other 3 names: the coaches at Toledo, North Dakota State, and Indiana.
  ["other3", A(4)],
  // 5: And 6 of the 11 real finalists? Not in any AI's top 5.
  ["six", A(5)], ["sixB", W(5, "not") - 2],
  // 6: So who got snubbed? Tell us in the comments.
  ["end", A(6)],
];
export const SHOTS: ShotDef[] = CUTS.map(([g, a], i) => ({ id: i + 1, g, a, b: i === CUTS.length - 1 ? TOTAL : CUTS[i + 1][1], k: "3d" as const }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];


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
void ORDER4;

// ---------------- the shot types (fbkit.ts: the football set, the four AIs at the desk, the coaches on the sideline) ----------------
const { boardAll, holder, pair, champ, banners, bannersAt, hall, cupDesk, filer, street, DOORP, HALL } = makeKit({
  video: "CoachSnub", teams: ["Oklahoma State", "Liberty"],
  // where each coach stands on the far sideline (x); a pair stands at pairX
  spots: { Chesney: 18, Morris: -12.2, Chadwell: 4.3 }, pairX: 3,
  // who holds a plate that is not a coach's own
  carry: { "Snubbed?": "ai:gemini", "6 of 11": "ai:gpt" },
});
const CL: X = { town: "claude" }, GP: X = { town: "gpt" }, GK: X = { town: "grok" }, GM: X = { town: "gemini" };

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // ---------------- the hook ----------------
  // 4 AIs picked the coach of the year: the cup on the analyst desk
  hook: (s, f) => cupDesk(s, f, 1, W(0, "coach")),
  // with no list to choose from.
  hNo: (s, f) => boardAll(s, f, Q1(f >= W(0, "no") ? [0, 1] : []), {}, -1, W(0, "no"), []),
  // Just the records of all 138 head coaches, and every game.: an AI with the file
  hFile: (s, f) => filer(s, f, 1, W(0, "138")),
  // They named 5 coaches who are not even finalists.
  hFive: (s, f) => boardAll(s, f, NONFIN(f >= W(0, "not") ? [0, 1, 2, 3, 4] : []), {}, 1, W(0, "not"), []),

  // ---------------- seven more wins ----------------
  // Start here. 3 coaches added 7 wins this season. No one added more.
  plus7: (s, f) => boardAll(s, f, PLUS7(f >= W(1, "7") ? [0, 1, 2] : []), {}, -1, W(1, "7"), []),
  // Bob Chesney, UCLA: 3 and 9 to 10 and 3. He's a finalist.: his plate
  ches: (s, f) => holder(s, f, "Chesney", DOORP("Chesney"), "grin", { board: PLUS7([0]) }, 1, f >= W(1, "he's") ? W(1, "he's") : Wn(1, "3", 2)),
  // Eric Morris, Oklahoma State: 1 and 11 to 8 and 4. Not a finalist.: his plate
  morris: (s, f) => holder(s, f, "Morris", DOORP("Morris"), "neutral", { board: PLUS7([1]) }, -1, f >= W(2, "not") ? W(2, "not") : W(2, "1")),
  // GPT and Gemini both had him in their top 5.: GPT's top five (place 4 marked), then Gemini's (place 5)
  mWho: (s, f) => { const [n, f0] = beat(s, f, 2); return boardAll(s, f, n ? ob("gemini", [5]) : ob("gpt", [4]), n ? GM : GP, 1, f0); },
  // Jamey Chadwell, Liberty: 4 and 8 to 11 and 2. Not a finalist.: his plate
  chad: (s, f) => holder(s, f, "Chadwell", DOORP("Chadwell"), "neutral", { board: PLUS7([2]) }, 1, f >= W(3, "not") ? W(3, "not") : W(3, "4")),
  // Claude had him third.: Claude's top five, place 3 marked
  cWho: (s, f) => boardAll(s, f, ob("claude", [3]), CL, -1, W(3, "third")),
  // The other 3 had him just outside their top 5.
  cOut: (s, f) => boardAll(s, f, CHADP(f >= W(3, "just") ? [1, 2, 3] : [0]), {}, 1, W(3, "just"), []),

  // ---------------- the other three ----------------
  // The other 3 names: the coaches at Toledo, North Dakota State, and Indiana.
  other3: (s, f) => { const k = f >= W(4, "indiana") ? 2 : f >= W(4, "north") ? 1 : f >= W(4, "toledo") ? 0 : -1; return boardAll(s, f, OTHER3(k < 0 ? [] : [k]), {}, -1, k < 0 ? -1 : [W(4, "toledo"), W(4, "north"), W(4, "indiana")][k], []); },

  // ---------------- the six ----------------
  // And 6 of the 11 real finalists?: the six
  six: (s, f) => boardAll(s, f, SIX, {}, 1, W(5, "6")),
  // Not in any AI's top 5.: the count on a plate, to the right of where the subscribe card comes in
  sixB: (s, f) => aside(holder(s, f, "6 of 11", DOORP("Snubbed?"), "neutral", { board: SIX }, -1, W(5, "any"), 5.2)),
  // So who got snubbed? Tell us in the comments.: the question on a plate, beside the subscribe card
  end: (s, f) => aside(holder(s, f, "Snubbed?", DOORP("Snubbed?"), "smile", { board: SIX }, 1, W(6, "snubbed"), 5.2)),
};

/** every shot is hand-held: a slow sway on top of its move; a shot that names no board shows the one of its part */
const swayed = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, sw = SHAKE.sway * 0.0032 * Math.min(d, 60);
  const early = true;
  const board = st.board ?? (st.town ? (early ? ob(st.town) : rb(st.town)) : early ? JOB5 : LIST11);
  return { ...st, board, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
// The camera travels from shot to shot instead of cutting. Over a shot's first TRAVEL frames the camera flies from where
// the shot before it ended to this shot's own move. Each AI's part opens with a dive: from high over the lawn, looking
// at the board (whose header names the AI), down into the part's first shot.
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
  const c = mix(from, st.cam, u), far = Math.hypot(from.pos[0] - st.cam.pos[0], from.pos[2] - st.cam.pos[2]), cross = Math.abs(from.pos[2] - st.cam.pos[2]) > 15,
    // a travel between the near side (the board, the desk) and the far sideline climbs over the board and the desk's header
    lift = SECTION.has(s.g) ? 0 : cross ? 12 * Math.sqrt(Math.sin(Math.PI * u)) : Math.min(3, far * 0.25) * Math.sin(Math.PI * u);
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
  { key: "four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: W(0, "ais"), f1: B("hook"), y: 18.6 },
  { key: "f-138", kind: "pill", text: "138 HEAD COACHES", sub: "their records, and every game", f0: W(0, "138"), f1: B("hFile"), y: 24.5, size: 72 },
  { key: "b-jump", kind: "pill", text: "3-9 LAST YEAR, 10-3 NOW", f0: Wn(1, "3", 2), f1: W(1, "he's"), y: 24.5, size: 54 },
  { key: "b-fin", kind: "stamp", text: "FINALIST", f0: W(1, "he's"), f1: B("ches"), y: 24, rot: -3, bg: GREEN, fg: "#ffffff", size: 110 },
  { key: "m-jump", kind: "pill", text: "1-11 LAST YEAR, 8-4 NOW", f0: W(2, "1"), f1: W(2, "not"), y: 24.5, size: 54 },
  { key: "m-not", kind: "stamp", text: "NOT A FINALIST", f0: W(2, "not"), f1: B("morris"), y: 24, rot: -3, bg: RED, fg: "#ffffff", size: 110 },
  { key: "c-jump", kind: "pill", text: "4-8 LAST YEAR, 11-2 NOW", f0: W(3, "4"), f1: W(3, "not"), y: 24.5, size: 54 },
  { key: "c-not", kind: "stamp", text: "NOT A FINALIST", f0: W(3, "not"), f1: B("chad"), y: 24, rot: -3, bg: RED, fg: "#ffffff", size: 110 },
] as Item[]).filter((i) => i.f1 > i.f0)
  // every label fits the 1080 px frame with a margin, at its largest pop-in size
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
/** caption words that a label says at the same moment in the same place are left out of the captions: [first frame, end frame) */
export const CAPTION_MUTE: [number, number][] = [];
void pair; void GREEN; void RED; void champ; void filer; void banners; void bannersAt; void street; void hall; void cupDesk; void HALL; void DOORP; void holder; void beat; void aside; void CL; void GP; void GK; void GM; void Wn; void A;
