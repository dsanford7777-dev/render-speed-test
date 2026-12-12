// "4 AIs pick the coach of the year": the shots, on the football set (fbkit.ts; camera travel between shots). The
// sideline board holds an AI's top five, an AI's ranking of the 11 finalists, or a page of lines; each coach holds a
// plate (his last name on his team's colour: no photos, no logos); the four AIs are hosts at the analyst desk.
// The pictures illustrate the four AIs' saved answers (experiments/runs/coach-1) and the two packs
// (experiments/cfp/coach-2026/data-pack.md and finalists-pack.md); nothing a character does is a claim of its own.
// A pick here is an AI's opinion from the records, not a real result. The sources, line by line: claims.md.
import { FPS, BX, BZ, clamp01, smooth, mix, aside, beat, makeKit } from "./fbkit";
import type { V3, ShotDef, Cam, Person3, St3, X } from "./fbkit";
import { Town, TOWN, BoardSpec } from "./spaint";
import { SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { SHAKE } from "../shared/shake";
export type { V3, ShotDef, Cam, Person3, St3 };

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

// ---------------- the shot types (fbkit.ts: the football set, the four AIs at the desk, the coaches on the sideline) ----------------
const { boardAll, holder, pair, champ, banners, bannersAt, hall, cupDesk, filer, street, DOORP, HALL } = makeKit({
  video: "Coach", teams: ["Utah", "Wake Forest"],
  // where each coach stands on the far sideline (x); a pair stands at pairX
  spots: { Scalley: 12, Dickert: -6, Chadwell: 24, Morris: -24, Smart: 18, Chesney: -18, Harasymiak: -12, McGuire: 9 }, pairX: 3,
  // who holds a plate that is not a coach's own
  carry: { "Utah": "coach:Scalley", "Texas Tech": "coach:McGuire", "Dec 17": "ai:grok", "Your pick?": "ai:gemini" },
});
const CL: X = { town: "claude" }, GP: X = { town: "gpt" }, GK: X = { town: "grok" }, GM: X = { town: "gemini" };

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // ---------------- the hook ----------------
  // Who is the coach of the year in college football?: the cup on the analyst desk
  hook: (s, f) => cupDesk(s, f, 1, W(0, "coach")),
  // We asked 4 AIs. Twice.: the four AIs at the desk, each with its name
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
  // Every AI got the same file: all 138 head coaches in the top division.: an AI with the file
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
  // This time, GPT picked Scalley too.: Scalley's plate beside the cup on the analyst desk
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
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, sw = SHAKE.sway * 0.0032 * Math.min(d, 60);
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
void pair; void GREEN; void RED; void champ; void filer; void banners; void bannersAt; void street; void hall; void cupDesk; void HALL; void DOORP; void holder; void beat; void aside; void CL; void GP; void GK; void GM; void Wn; void A;
