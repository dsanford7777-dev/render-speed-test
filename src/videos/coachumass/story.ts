// "0-12 to 6-6, and the AIs ranked him last" (a Short from the coach of the year episode): the shots. Same set and
// format as the episode (../coach/fbkit.ts). The UMass coach (Joe Harasymiak, a real finalist) in the four AIs' saved answers
// (experiments/runs/coach-1); his name is on his plate and on the boards, never spoken. Nothing a character does is a
// claim of its own. A ranking here is an AI's opinion from the records, not a real result. The sources: claims.md.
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
  // 0: This coach went 0 and 12 last year. This year? 6 and 6. And he's a real finalist for coach of the year. So we asked 4 AIs to rank all 11 finalists.
  ["hook", 0], ["hFin", Wn(0, "and", 3) - 2], ["hAsk", W(0, "so") - 2], ["hRank", W(0, "rank") - 2],
  // 1: 3 of them put him dead last. Claude called it a big turnaround, but pointed at his record in his own conference: 3 and 5.
  ["last3", A(1)], ["cwhy", W(1, "claude") - 2],
  // 2: GPT called the jump enormous. And still ranked him ninth.
  ["gwhy", A(2)], ["g9", W(2, "and") - 2],
  // 3: Number 1 on all 4 lists? Morgan Scalley. Utah. 13 and 0 in his first season.
  ["n1", A(3)], ["scal", W(3, "morgan") - 2],
  // 4: We also asked each AI, with no list of finalists, for its own top 5, from all 138 head coaches. 3 tries each. 12 answers. The UMass coach was in none of them.
  ["also", A(4) + 2], ["top5", W(4, "for") - 2], ["tries", W(4, "3") - 2], ["none", W(4, "umass") - 6],
  // 5: But ask again, and it can change. On another try, Claude moved him from last to fourth.
  ["again", A(5)], ["moved", W(5, "on") - 2], ["fourth", W(5, "to") - 2],
  // 6: So what should count more: where you finished, or where you started? The real winner is announced December 17th.
  ["endQ", A(6)], ["end", W(6, "or") - 2], ["end2", W(6, "real") - 6],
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
  video: "CoachUMass", teams: ["Massachusetts", "Utah"],
  // where each coach stands on the far sideline (x); a pair stands at pairX
  spots: { Harasymiak: -6, Scalley: -11.2 }, pairX: -13.75,
  // who holds a plate that is not a coach's own
  carry: { "Dec 17": "ai:grok" },
});
const CL: X = { town: "claude" }, GP: X = { town: "gpt" }, GK: X = { town: "grok" }, GM: X = { town: "gemini" };

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // ---------------- the hook ----------------
  // This coach went 0 and 12 last year. This year? 6 and 6.: his plate
  hook: (s, f) => holder(s, f, "Harasymiak", DOORP("Harasymiak"), "neutral", {}, 1, f >= W(0, "6") ? W(0, "6") : W(0, "0")),
  // And he's a real finalist for coach of the year.: the 11, as the release lists them, his row marked
  hFin: (s, f) => boardAll(s, f, { ...LIST11, hi: f >= W(0, "finalist") ? [7] : [] }, {}, -1, W(0, "finalist")),
  // So we asked 4 AIs: the four AIs at the desk, each with its name
  hAsk: (s, f) => banners(s, f),
  // to rank all 11 finalists.: eleven empty places
  hRank: (s, f) => boardAll(s, f, BLANK11(), {}, 1, W(0, "11")),

  // ---------------- last on three lists ----------------
  // 3 of them put him dead last.: Claude's, Grok's and Gemini's rankings in turn, place 11 marked
  last3: (s, f) => { const [n, f0] = beat(s, f, 3), tw = (["claude", "grok", "gemini"] as Town[])[n]; return boardAll(s, f, rb(tw, [11], [8, 11]), { town: tw }, 1, f0); },
  // Claude called it a big turnaround, but pointed at his record in his own conference: 3 and 5.
  cwhy: (s, f) => boardAll(s, f, CWHY(f >= W(1, "but") ? [1, 2] : f >= W(1, "big") ? [0] : []), CL, -1, f >= W(1, "but") ? W(1, "but") : W(1, "big"), []),
  // GPT called the jump enormous.
  gwhy: (s, f) => boardAll(s, f, GWHY(f >= W(2, "enormous") ? [0, 1] : []), GP, 1, W(2, "enormous"), []),
  // And still ranked him ninth.: GPT's ranking, place 9 marked
  g9: (s, f) => boardAll(s, f, rb("gpt", [9], [8, 11]), GP, -1, W(2, "ninth")),

  // ---------------- number one ----------------
  // Number 1 on all 4 lists?: each AI's ranking in turn, place 1 marked
  n1: (s, f) => { const [n, f0] = beat(s, f, 4), tw = ORDER4[n]; return boardAll(s, f, rb(tw, [1], [1, 4]), { town: tw }, 1, f0); },
  // Morgan Scalley. Utah. 13 and 0 in his first season.: his plate
  scal: (s, f) => holder(s, f, "Scalley", DOORP("Scalley"), "grin", {}, -1, W(3, "13")),

  // ---------------- the blind question ----------------
  // We also asked each AI, with no list of finalists,
  also: (s, f) => boardAll(s, f, Q1(f >= W(4, "no") ? [0, 1] : []), {}, 1, W(4, "no"), []),
  // for its own top 5, from all 138 head coaches.: five empty places
  top5: (s, f) => boardAll(s, f, JOB5, {}, -1, W(4, "138")),
  // 3 tries each. 12 answers.
  tries: (s, f) => boardAll(s, f, NONE12(f >= W(4, "12") ? [0] : []), {}, 1, W(4, "12"), []),
  // The UMass coach was in none of them.: his plate
  none: (s, f) => holder(s, f, "Harasymiak", DOORP("Harasymiak"), "neutral", { board: NONE12([1, 2]) }, -1, W(4, "none")),

  // ---------------- another try ----------------
  // But ask again, and it can change.: Claude's banner
  again: (s, f) => hall(s, f, "claude", { board: rb("claude", [11], [8, 11]) }),
  // On another try, Claude moved him from last: Claude's first ranking, place 11 marked
  moved: (s, f) => boardAll(s, f, rb("claude", [11], [8, 11]), CL, 1, W(5, "last")),
  // to fourth.: Claude's third ranking, place 4 marked
  fourth: (s, f) => boardAll(s, f, CL3([4], [1, 4]), CL, -1, W(5, "fourth")),

  // ---------------- the close ----------------
  // So what should count more: where you finished,: Scalley's plate and the UMass coach's, side by side
  endQ: (s, f) => pair(s, f, ["Scalley", "smile"], ["Harasymiak", "smile"], HALL, {}, 1, W(6, "where")),
  // or where you started?: the UMass coach's plate, to the right of where the subscribe card comes in
  end: (s, f) => aside(holder(s, f, "Harasymiak", DOORP("Harasymiak"), "smile", {}, -1, W(6, "started"), 5.2)),
  // The real winner is announced December 17th.: the date on a plate, beside the subscribe card
  end2: (s, f) => aside(holder(s, f, "Dec 17", DOORP("Dec 17"), "smile", {}, 1, W(6, "december"), 5.2)),
};

/** every shot is hand-held: a slow sway on top of its move; a shot that names no board shows the one of its part */
const swayed = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, sw = SHAKE.sway * 0.0032 * Math.min(d, 60);
  const early = false;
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
  { key: "h-012", kind: "pill", text: "LAST YEAR: 0-12", f0: W(0, "0"), f1: W(0, "6"), y: 24.5, size: 72 },
  { key: "h-66", kind: "stamp", text: "6-6", f0: W(0, "6"), f1: B("hook"), y: 24, rot: -3, bg: DARK, fg: "#ffffff", size: 160 },
  { key: "four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: Af("hAsk") + 4, f1: B("hAsk"), y: 18.6 },
  { key: "t-cl1", kind: "tag", text: "CLAUDE HAIKU 5.5", f0: Af("cwhy"), f1: B("cwhy"), y: 18.2, bg: AI_COL.claude },
  { key: "t-gpt1", kind: "tag", text: "GPT-6.1 TERRA", f0: Af("gwhy"), f1: B("g9"), y: 18.2, bg: AI_COL.gpt },
  { key: "s-130", kind: "stamp", text: "13-0", f0: W(3, "13"), f1: B("scal"), y: 24, rot: -3, bg: GREEN, fg: "#ffffff", size: 150 },
  { key: "n-012", kind: "stamp", text: "0 OF 12", f0: W(4, "none"), f1: B("none"), y: 24, rot: -3, bg: RED, fg: "#ffffff", size: 124 },
  { key: "t-cl2", kind: "tag", text: "CLAUDE HAIKU 5.5", f0: Af("again"), f1: B("fourth"), y: 18.2, bg: AI_COL.claude },
] as Item[]).filter((i) => i.f1 > i.f0)
  // every label fits the 1080 px frame with a margin, at its largest pop-in size
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
/** caption words that a label says at the same moment in the same place are left out of the captions: [first frame, end frame) */
export const CAPTION_MUTE: [number, number][] = [];
void pair; void GREEN; void RED; void champ; void filer; void banners; void bannersAt; void street; void hall; void cupDesk; void HALL; void DOORP; void holder; void beat; void aside; void CL; void GP; void GK; void GM; void Wn; void A;
