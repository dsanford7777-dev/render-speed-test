// "4 AIs Drafted College Football Dream Teams, Then Played for a Title" (AIRunsEverything): the episode's shots. Run
// draft-2 (experiments/runs/draft-2). The draft happens in the football set's war room, the games on its field, the four
// AIs are the hosts in their colours. A unit's players wear its school's colours with a plain block letter (no logos).
// Scores, picks, ratings and quotes on the board come from the run's files and the pool; the sources, line by line:
// claims.md. A picture (a run, a line of players) illustrates a drive the files record; nobody's move is a claim.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, kitFor, aside, Item, Spec, ShotDef } from "./kit";
import { page, tally, AI_COL } from "./paint";
import { SC, FIN, SCHOOL } from "./games";
import { teamKit } from "../shared/teams";

const VIDEO = "Draft";
const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
const { BOARD, WAR, WARHOST, WARALL, DESK, HOST, COACH, SQUAD, LINE, RUN, STADIUM, SCREEN } = kitFor(VIDEO);
const BAMA = teamKit("Alabama").col, FSU = teamKit("Florida State").col, UF = teamKit("Florida").col, LSU = teamKit("LSU").col;
/** the two schools painted on the set, by shot name: the two offenses of the game on screen */
const teamsFor = (g: string): [string, string] => g.startsWith("s1") ? [SCHOOL.grok.off, SCHOOL.gpt.off] : g.startsWith("s2") ? [SCHOOL.gemini.off, SCHOOL.claude.off] : [SCHOOL.gpt.off, SCHOOL.gemini.off];

/** a unit shown on its own (the draft): the stadium wears that school's colours */
const own = (t: string) => ({ teams: [t, t] as [string, string] });

const CUTS: [string, number][] = [
  // 0: 4 AIs drafted dream teams from 22 years of college football title games. An offense from one school, a defense from another. Then they played for a title. The AI with the last first-round pick won it all.
  ["war0", 0], ["board0", W(0, "from") - 2], ["off", W(0, "an") - 2], ["def", W(0, "a") - 2], ["title", W(0, "then") - 2], ["last", W(0, "the") - 2],
  // 1: The pool: both teams from every title game since 2004. 44 teams, each split into offense, defense, special teams and coaching staff, rated on that season's real numbers. A simulation plays every drive, and the AIs make the calls.
  ["pool", A(1)], ["n44", W(1, "44") - 2], ["units", W(1, "each") - 2], ["rated", W(1, "rated") - 2], ["sim", W(1, "a") - 2], ["calls", Wn(1, "and", 2) - 2],
  // 2: One note. We ran this twice. In the first run, a limit we set cut off Claude's answers. We threw it out, fixed the limit, and ran it again. Same rules.
  ["note", A(2)], ["cut", W(2, "in") - 2], ["threw", Wn(2, "we", 3) - 2], ["same", W(2, "same") - 2],
  // 3: The 4 top-rated offenses went first. Grok took 2008 Oklahoma. Gemini, 2005 Texas. Claude, 2005 USC. GPT, 2013 Florida State. Nobody took 2019 LSU. Then GPT took the best defense in the pool: 2011 Alabama.
  ["r1", A(3)], ["p1", W(3, "grok") - 2], ["p2", W(3, "gemini") - 2], ["p3", W(3, "claude") - 2], ["p4", W(3, "gpt") - 2], ["lsu", W(3, "nobody") - 2], ["p5", W(3, "then") - 2], ["bama", W(3, "2011") - 2],
  // 4: Soon Grok was the only team without a defense, and it waited. It took Nick Saban's 2020 staff, then special teams, writing that an elite defense "will still be there at pick 16." It was: 2013 Florida State, the last pick of the draft.
  ["only", A(4)], ["wait", W(4, "defense") - 2], ["saban", Wn(4, "it", 2) - 2], ["st", W(4, "then") - 2], ["quote", W(4, "an") - 2], ["itwas", Wn(4, "it", 3) - 2], ["lastp", Wn(4, "the", 2) - 2],
  // 5: Semifinal 1. Grok led GPT 14 to 0, then 21 to 7. GPT went for it on 4th down 3 times and made all 3. Tied at 21. GPT won, 34 to 24.
  ["s1", A(5)], ["s1lead", W(5, "grok") - 2], ["s1b", W(5, "then") - 2], ["s1go", Wn(5, "gpt", 2) - 2], ["s1made", W(5, "and") - 2], ["s1tie", W(5, "tied") - 2], ["s1fin", Wn(5, "gpt", 3) - 2],
  // 6: Semifinal 2. Claude's first drive reached Gemini's 1-yard line. 4th and goal. Claude went for it, writing that "the expected value favors going." Stopped. Gemini's Texas offense then went 99 yards for a touchdown, and won 31 to 14.
  ["s2", A(6)], ["s2drive", W(6, "claude's") - 2], ["s2goal", W(6, "4th") - 2], ["s2go", W(6, "claude") - 2], ["s2q", W(6, "the") - 2], ["s2stop", W(6, "stopped") - 2], ["s2run", W(6, "texas") - 2], ["s2fin", Wn(6, "and", 2) - 2],
  // 7: The final. GPT against Gemini. 10 minutes left, GPT up 14 to 13. Gemini faced 4th and 6 near midfield and punted, to pin GPT deep. It worked. GPT started at its own 4-yard line. Its next drive: a 96-yard touchdown.
  ["f", A(7)], ["fvs", W(7, "gpt") - 2], ["f10", W(7, "10") - 2], ["f4th", Wn(7, "gemini", 2) - 2], ["fpunt", Wn(7, "and", 2) - 2], ["fwork", W(7, "it") - 2], ["f4", Wn(7, "gpt", 4) - 2], ["f96", Wn(7, "its", 2) - 2],
  // 8: Down 8, under 4 minutes left, Gemini reached the 15. 4th and 7. A field goal, it wrote, "still leaves us needing a touchdown." So the 2005 Texas offense went for it against the 2011 Alabama defense. Stopped. 21 to 13.
  ["d8", A(8)], ["d15", W(8, "gemini") - 2], ["d47", W(8, "4th") - 2], ["dq", W(8, "a") - 2], ["dtex", W(8, "so") - 2], ["dbama", W(8, "against") - 2], ["dstop", W(8, "defense") - 2], ["dfin", W(8, "21") - 2],
  // 9: Your champion: GPT, with Florida State's 2013 offense and staff, Alabama's 2011 defense and Florida's 2008 special teams. Which team would you have drafted first? Tell us in the comments.
  ["champ", A(9)], ["team", W(9, "with") - 2], ["tdef", W(9, "alabama's") - 2], ["tst", W(9, "florida's") - 2], ["ask", W(9, "which") - 2],
];

// ---------------- the board's pages (sources: claims.md; check_video_draft.py reads the page() and tally() lines back) ----------------
const TITLE = page("title", "THE AI DRAFT", ["4 AIS", "44 TEAMS", "1 TITLE"], [], "#16121a");
const POOL = (hi: number[] = []) => page("pool", "THE POOL", ["TITLE GAMES", "2004 TO 2025", "BOTH TEAMS"], hi);
const UNITS = (hi: number[] = []) => page("units", "EVERY TEAM", ["OFFENSE", "DEFENSE", "SPECIAL TEAMS", "COACHING STAFF"], hi);
/** pool.json, 2011 Alabama: offense +6.6, defense +20.1, special teams -0.8, staff +6.4 */
const RATED = (hi: number[] = []) => page("rated", "2011 ALABAMA", ["OFFENSE +6.6", "DEFENSE +20.1", "SPECIAL -0.8", "STAFF +6.4"], hi, BAMA);
const RUN1 = page("run1", "THE FIRST RUN", ["OUR LIMIT", "CUT CLAUDE", "OFF"], [], "#d2262a");
const RERUN = (hi: number[] = []) => page("rerun", "THE RERUN", ["LIMIT FIXED", "SAME RULES", "SAME SEED"], hi);
/** draft.json picks 1-4 */
const R1 = (n: number) => tally("r1" + n, "ROUND 1", [["GROK", n > 0 ? "2008 OKLAHOMA" : "", AI_COL.grok], ["GEMINI", n > 1 ? "2005 TEXAS" : "", AI_COL.gemini], ["CLAUDE", n > 2 ? "2005 USC" : "", AI_COL.claude], ["GPT", n > 3 ? "2013 FLORIDA ST" : "", AI_COL.gpt]], n ? [n - 1] : [], "#16121a");
/** pool.json: 2019 LSU offense +19.5, fifth of 44; never drafted */
const NOLSU = (hi: number[] = []) => page("lsu", "NOT DRAFTED", ["2019 LSU", "OFFENSE +19.5", "5TH BEST"], hi, LSU, teamKit("LSU").fg);
/** draft.json picks 5-7: the defenses on the board when Grok picks at 8 */
const DEFS = (hi: number[] = []) => tally("defs", "DEFENSES", [["GPT", "2011 ALABAMA", AI_COL.gpt], ["CLAUDE", "2012 ALABAMA", AI_COL.claude], ["GEMINI", "2021 GEORGIA", AI_COL.gemini], ["GROK", "NONE YET", AI_COL.grok]], hi);
/** draft.json pick 9, Grok's reason */
const GQ = (hi: number[] = []) => page("gq", "GROK, PICK 9", ["\"AN ELITE", "DEFENSE WILL", "STILL BE THERE", "AT PICK 16\""], hi, AI_COL.grok);
/** semifinal-2.json, Claude's fourth-down call at Q1 8:45 */
const CQ = (hi: number[] = []) => page("cq", "CLAUDE, 4TH DOWN", ["\"THE EXPECTED", "VALUE FAVORS", "GOING\""], hi, AI_COL.claude);
/** final.json, Gemini's fourth-down call at Q4 3:47 */
const MQ = (hi: number[] = []) => page("mq", "GEMINI, 4TH DOWN", ["\"STILL LEAVES", "US NEEDING", "A TOUCHDOWN\""], hi, AI_COL.gemini);
/** draft.json Team 4 */
const CHAMP = (hi: number[] = []) => tally("champ", "GPT'S TEAM", [["OFFENSE", "2013 FLORIDA ST", FSU], ["STAFF", "2013 FLORIDA ST", FSU], ["DEFENSE", "2011 ALABAMA", BAMA], ["SPECIAL", "2008 FLORIDA", UF]], hi, AI_COL.gpt);
/** how many of the cues have passed */
const upto = (f: number, cues: number[]) => cues.filter((c) => f >= c).length;

const SPECS: Record<string, Spec> = {
  // ---------------- the hook ----------------
  war0: (s, f) => WARALL(s, f, { "ai:grok": "smile", "ai:claude": "smile", "ai:gemini": "smile", "ai:gpt": "smile" }, 1),
  board0: (s, f) => WAR(s, f, TITLE, -1, W(0, "22")),
  off: (s, f) => SQUAD(s, f, "Texas", 40, "stern", 1, -1, own("Texas")),
  def: (s, f) => SQUAD(s, f, "Alabama", 60, "stern", -1, -1, own("Alabama")),
  title: (s, f) => STADIUM(s, f, "Florida State", "Texas", TITLE),
  last: (s, f) => DESK(s, f, { "ai:gpt": "smile" }, 1, W(0, "won")),
  // ---------------- the pool ----------------
  pool: (s, f) => WAR(s, f, POOL(f >= W(1, "2004") ? [1] : []), -1, W(1, "2004")),
  n44: (s, f) => WARALL(s, f, { "ai:grok": "stern", "ai:claude": "smile" }, 1, W(1, "44")),
  units: (s, f) => { const n = upto(f, [W(1, "offense"), W(1, "defense"), W(1, "special"), W(1, "coaching")]); return WAR(s, f, UNITS(n ? [n - 1] : []), 1); },
  rated: (s, f) => WAR(s, f, RATED(f >= W(1, "real") ? [1] : []), -1, W(1, "real")),
  sim: (s, f) => LINE(s, f, "Florida State", "Georgia", 50, ["stern", "stern"], 1),
  calls: (s, f) => DESK(s, f, { "ai:claude": "smile", "ai:grok": "stern", "ai:gemini": "smile" }, -1, W(1, "calls")),
  // ---------------- the note ----------------
  note: (s, f) => WARALL(s, f, { "ai:claude": "nervous" }, -1),
  cut: (s, f) => f >= W(2, "cut") - 3 ? WAR(s, f, RUN1, 1, W(2, "cut") - 3) : WARHOST(s, f, "ai:claude", "nervous", 1),
  threw: (s, f) => { const n = upto(f, [W(2, "fixed"), W(2, "again")]); return WAR(s, f, RERUN(n ? [0] : []), -1); },
  same: (s, f) => WAR(s, f, RERUN([1]), 1, W(2, "same")),
  // ---------------- round 1 ----------------
  r1: (s, f) => WAR(s, f, R1(0), 1),
  p1: (s, f) => f >= W(3, "2008") + 14 ? WAR(s, f, R1(1), -1, W(3, "2008") + 14) : WARHOST(s, f, "ai:grok", "grin", 1, -1, 0, { board: R1(0) }),
  p2: (s, f) => f >= W(3, "2005") + 12 ? WAR(s, f, R1(2), 1, W(3, "2005") + 12) : WARHOST(s, f, "ai:gemini", "smile", -1, -1, 0, { board: R1(1) }),
  p3: (s, f) => f >= Wn(3, "2005", 2) + 12 ? WAR(s, f, R1(3), -1, Wn(3, "2005", 2) + 12) : WARHOST(s, f, "ai:claude", "smile", 1, -1, 0, { board: R1(2) }),
  p4: (s, f) => f >= W(3, "2013") + 14 ? WAR(s, f, R1(4), 1, W(3, "2013") + 14) : WARHOST(s, f, "ai:gpt", "grin", -1, -1, 0, { board: R1(3) }),
  lsu: (s, f) => WAR(s, f, NOLSU(f >= W(3, "2019") ? [0] : []), -1, W(3, "2019")),
  p5: (s, f) => WARHOST(s, f, "ai:gpt", "grin", 1, W(3, "best")),
  bama: (s, f) => SQUAD(s, f, "Alabama", 30, "stern", -1, W(3, "2011") + 4, own("Alabama")),
  // ---------------- Grok waits ----------------
  only: (s, f) => WAR(s, f, DEFS(f >= W(4, "only") ? [3] : []), 1, W(4, "only")),
  wait: (s, f) => WARHOST(s, f, "ai:grok", "stern", -1, W(4, "waited")),
  saban: (s, f) => COACH(s, f, "coach:Saban:headset", 8, "set", 1, W(4, "2020"), own("Alabama")),
  st: (s, f) => SQUAD(s, f, "Alabama", 70, "firm", -1, -1, own("Alabama")),
  quote: (s, f) => WAR(s, f, GQ(f >= W(4, "will") ? [1, 2, 3] : [0]), 1, W(4, "will")),
  itwas: (s, f) => SQUAD(s, f, "Florida State", 45, "stern", 1, W(4, "2013"), own("Florida State")),
  lastp: (s, f) => WARHOST(s, f, "ai:grok", "grin", -1, W(4, "last")),
  // ---------------- semifinal 1 ----------------
  s1: (s, f) => BOARD(s, f, SC("s1", null, "GROK v GPT"), 1),
  s1lead: (s, f) => f >= W(5, "14") ? BOARD(s, f, SC("s1", [14, 0], "1ST QUARTER", 0), -1, W(5, "14")) : RUN(s, f, SCHOOL.grok.off, SCHOOL.gpt.def, 60, 78),
  s1b: (s, f) => BOARD(s, f, SC("s1", [21, 7], "2ND QUARTER", 0), 1, W(5, "21")),
  s1go: (s, f) => HOST(s, f, "ai:gpt", "firm", -1, W(5, "3")),
  s1made: (s, f) => HOST(s, f, "ai:gpt", "grin", 1, Wn(5, "3", 2)),
  s1tie: (s, f) => BOARD(s, f, SC("s1", [21, 21], "3RD QUARTER", 1), -1, Wn(5, "21", 2)),
  s1fin: (s, f) => BOARD(s, f, FIN("s1"), 1, W(5, "34")),
  // ---------------- semifinal 2 ----------------
  s2: (s, f) => BOARD(s, f, SC("s2", null, "GEMINI v CLAUDE"), -1),
  s2drive: (s, f) => RUN(s, f, SCHOOL.claude.off, SCHOOL.gemini.def, 30, 8),
  s2goal: (s, f) => LINE(s, f, SCHOOL.claude.off, SCHOOL.gemini.def, 3, ["firm", "stern"], 1, W(6, "goal"), true),
  s2go: (s, f) => HOST(s, f, "ai:claude", "firm", -1, W(6, "went")),
  s2q: (s, f) => BOARD(s, f, CQ(f >= W(6, "expected") ? [0, 1, 2] : []), 1, W(6, "expected")),
  s2stop: (s, f) => LINE(s, f, SCHOOL.claude.off, SCHOOL.gemini.def, 3, ["nervous", "grin"], -1, W(6, "stopped"), true),
  s2run: (s, f) => RUN(s, f, SCHOOL.gemini.off, SCHOOL.claude.def, 10, 46, W(6, "99")),
  s2fin: (s, f) => BOARD(s, f, FIN("s2"), -1, W(6, "31")),
  // ---------------- the final ----------------
  f: (s, f) => STADIUM(s, f, "Florida State", "Texas", SC("f", null, "GPT v GEMINI")),
  fvs: (s, f) => DESK(s, f, { "ai:gpt": "firm", "ai:gemini": "firm" }, 1),
  f10: (s, f) => BOARD(s, f, SC("f", [14, 13], "10:12 LEFT", 0), -1, W(7, "14")),
  f4th: (s, f) => LINE(s, f, SCHOOL.gemini.off, SCHOOL.gpt.def, 48, ["stern", "stern"], 1, W(7, "6"), true),
  fpunt: (s, f) => HOST(s, f, "ai:gemini", "stern", -1, W(7, "punted")),
  fwork: (s, f) => HOST(s, f, "ai:gemini", "smile", 1, W(7, "worked")),
  f4: (s, f) => LINE(s, f, SCHOOL.gpt.off, SCHOOL.gemini.def, 5, ["firm", "stern"], -1, W(7, "4-yard")),
  f96: (s, f) => f >= W(7, "touchdown") ? BOARD(s, f, SC("f", [21, 13], "9:07 LEFT", 0), 1, W(7, "touchdown")) : RUN(s, f, SCHOOL.gpt.off, SCHOOL.gemini.def, 10, 60, W(7, "96-yard")),
  // ---------------- the last stand ----------------
  d8: (s, f) => HOST(s, f, "ai:gemini", "nervous", 1, W(8, "8")),
  d15: (s, f) => RUN(s, f, SCHOOL.gemini.off, SCHOOL.gpt.def, 36, 16),
  d47: (s, f) => LINE(s, f, SCHOOL.gemini.off, SCHOOL.gpt.def, 15, ["firm", "stern"], 1, W(8, "7"), true),
  dq: (s, f) => BOARD(s, f, MQ(f >= W(8, "still") ? [0, 1, 2] : []), -1, W(8, "still")),
  dtex: (s, f) => SQUAD(s, f, "Texas", 20, "firm", 1, W(8, "2005")),
  dbama: (s, f) => SQUAD(s, f, "Alabama", 12, "stern", -1, W(8, "2011")),
  dstop: (s, f) => LINE(s, f, SCHOOL.gemini.off, SCHOOL.gpt.def, 15, f >= W(8, "stopped") ? ["nervous", "grin"] : ["firm", "stern"], -1, W(8, "stopped"), true),
  dfin: (s, f) => BOARD(s, f, FIN("f"), 1, W(8, "21")),
  // ---------------- the close ----------------
  champ: (s, f) => HOST(s, f, "ai:gpt", "grin", 1, W(9, "gpt")),
  team: (s, f) => BOARD(s, f, CHAMP(f >= W(9, "staff") ? [0, 1] : f >= W(9, "2013") ? [0] : []), -1),
  tdef: (s, f) => SQUAD(s, f, "Alabama", 14, "grin", 1, W(9, "2011") + 4),
  tst: (s, f) => BOARD(s, f, CHAMP([3]), 1, W(9, "2008")),
  // the last shot (the subscribe card comes in over it): GPT on the sideline, to the right of where the card's character walks in
  ask: (s, f) => aside(COACH(s, f, "ai:gpt", 6, "smile", 1, -1), 0.3),
};
export const STORY = makeStory(CUTS, TOTAL, SPECS, teamsFor);
const B = (g: string) => STORY.SHOTS.find((x) => x.g === g)!.b;
const Af = (g: string) => STORY.SHOTS.find((x) => x.g === g)!.a;
const RED = "#d2262a";
export const ITEMS = (): Item[] => ([
  { key: "four0", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: 0, f1: B("war0"), y: 18.6 },
  { key: "s-won", kind: "stamp", text: "WON IT ALL", f0: W(0, "won"), f1: B("last"), y: 24, rot: -3, bg: "#12a37f", fg: "#ffffff", size: 120 },
  { key: "x-off", kind: "pill", text: "AN OFFENSE", sub: "from one school", f0: Af("off") + 6, f1: B("off"), y: 24.5, size: 80 },
  { key: "x-def", kind: "pill", text: "A DEFENSE", sub: "from another", f0: Af("def") + 6, f1: B("def"), y: 24.5, size: 80 },
  { key: "s-44", kind: "stamp", text: "44 TEAMS", f0: W(1, "44"), f1: B("n44"), y: 24, rot: -3, bg: "#ffd23a", fg: "#16121a", size: 120 },
  { key: "x-sim", kind: "pill", text: "EVERY DRIVE", sub: "simulated", f0: Af("sim") + 6, f1: B("sim"), y: 24.5, size: 80 },
  { key: "x-calls", kind: "pill", text: "THE AIS CALL IT", sub: "run or pass, tempo, 4th downs", f0: Af("calls") + 6, f1: B("calls"), y: 24.5, size: 70 },
  { key: "x-note", kind: "pill", text: "WE RAN IT TWICE", sub: "one note", f0: Af("note") + 6, f1: B("note"), y: 24.5, size: 76 },
  { key: "x-p5", kind: "pill", text: "PICK 5: GPT", sub: "the best defense", f0: Af("p5") + 6, f1: B("p5"), y: 24.5, size: 80 },
  { key: "x-bama", kind: "pill", text: "2011 ALABAMA", sub: "defense +20.1", f0: Af("bama") + 5, f1: B("bama"), y: 24.5, size: 80 },
  { key: "x-wait", kind: "pill", text: "GROK WAITED", sub: "no defense yet", f0: Af("wait") + 6, f1: B("wait"), y: 24.5, size: 80 },
  { key: "x-saban", kind: "pill", text: "2020 ALABAMA STAFF", sub: "pick 8", f0: Af("saban") + 6, f1: B("saban"), y: 24.5, size: 64 },
  { key: "x-st", kind: "pill", text: "2016 ALABAMA", sub: "special teams, pick 9", f0: Af("st") + 6, f1: B("st"), y: 24.5, size: 76 },
  { key: "x-fsu", kind: "pill", text: "2013 FLORIDA STATE", sub: "defense +17.4", f0: Af("itwas") + 6, f1: B("itwas"), y: 24.5, size: 64 },
  { key: "s-16", kind: "stamp", text: "PICK 16", f0: W(4, "last"), f1: B("lastp"), y: 24, rot: -3, bg: "#ffd23a", fg: "#16121a", size: 130 },
  { key: "x-s1go", kind: "pill", text: "4TH DOWN", sub: "GPT went for it", f0: Af("s1go") + 6, f1: B("s1go"), y: 24.5, size: 84 },
  { key: "s-3", kind: "stamp", text: "3 FOR 3", f0: Wn(5, "3", 2), f1: B("s1made"), y: 24, rot: -3, bg: "#12a37f", fg: "#ffffff", size: 130 },
  { key: "x-goal", kind: "pill", text: "4TH AND GOAL", sub: "at the 1", f0: Af("s2goal") + 6, f1: B("s2goal"), y: 24.5, size: 80 },
  { key: "x-s2go", kind: "pill", text: "CLAUDE WENT FOR IT", f0: Af("s2go") + 6, f1: B("s2go"), y: 24.5, size: 64 },
  { key: "s-stop", kind: "stamp", text: "STOPPED", f0: W(6, "stopped"), f1: B("s2stop"), y: 24, rot: -3, bg: RED, fg: "#ffffff", size: 130 },
  { key: "s-99", kind: "stamp", text: "99 YARDS", f0: W(6, "99"), f1: B("s2run"), y: 24, rot: -3, bg: "#ffd23a", fg: "#16121a", size: 130 },
  { key: "x-4th6", kind: "pill", text: "4TH AND 6", sub: "at GPT's 48", f0: Af("f4th") + 6, f1: B("f4th"), y: 24.5, size: 84 },
  { key: "x-punt", kind: "pill", text: "GEMINI PUNTED", f0: Af("fpunt") + 6, f1: B("fpunt"), y: 24.5, size: 76 },
  { key: "x-own4", kind: "pill", text: "GPT'S BALL", sub: "at its own 4", f0: Af("f4") + 6, f1: B("f4"), y: 24.5, size: 84 },
  { key: "s-96", kind: "stamp", text: "96 YARDS", f0: W(7, "96-yard"), f1: W(7, "touchdown"), y: 24, rot: -3, bg: "#ffd23a", fg: "#16121a", size: 130 },
  { key: "x-d8", kind: "pill", text: "DOWN 8", sub: "21 to 13", f0: Af("d8") + 6, f1: B("d8"), y: 24.5, size: 90 },
  { key: "x-4th7", kind: "pill", text: "4TH AND 7", sub: "at the 15", f0: Af("d47") + 6, f1: B("d47"), y: 24.5, size: 84 },
  { key: "x-tex", kind: "pill", text: "2005 TEXAS", sub: "offense", f0: Af("dtex") + 6, f1: B("dtex"), y: 24.5, size: 84 },
  { key: "x-ala", kind: "pill", text: "2011 ALABAMA", sub: "defense", f0: Af("dbama") + 6, f1: B("dbama"), y: 24.5, size: 80 },
  { key: "s-stop2", kind: "stamp", text: "STOPPED", f0: W(8, "stopped"), f1: B("dstop"), y: 24, rot: -3, bg: RED, fg: "#ffffff", size: 130 },
  { key: "s-champ", kind: "stamp", text: "CHAMPION", f0: W(9, "gpt"), f1: B("champ"), y: 24, rot: -3, bg: "#12a37f", fg: "#ffffff", size: 120 },
  { key: "x-tdef", kind: "pill", text: "2011 ALABAMA", sub: "GPT's defense", f0: Af("tdef") + 6, f1: B("tdef"), y: 24.5, size: 80 },
  // which part is on screen
  { key: "t-draft", kind: "tag", text: "THE DRAFT", f0: Af("r1"), f1: B("lastp"), y: 18.2, bg: "#16121a" },
  { key: "t-s1", kind: "tag", text: "SEMIFINAL 1", f0: Af("s1"), f1: B("s1fin"), y: 18.2, bg: "#16121a" },
  { key: "t-s2", kind: "tag", text: "SEMIFINAL 2", f0: Af("s2"), f1: B("s2fin"), y: 18.2, bg: "#16121a" },
  { key: "t-f", kind: "tag", text: "THE FINAL", f0: Af("f"), f1: B("dfin"), y: 18.2, bg: "#16121a" },
] as Item[]).filter((i) => i.f1 - i.f0 >= 18)
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
export const CAPTION_MUTE: [number, number][] = [];
export type { ShotDef };
