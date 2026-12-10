// "Grok Waited Until the Last Pick to Draft a Defense" (AIRunsEverything, a Short from run draft-2). Same set and kit as
// the episode (../draft): the draft in the war room, the semifinal on the field. Picks, ratings and the quote on the board
// come from experiments/runs/draft-2/draft.json and the pool; the scores from semifinal-1.json. Sources, line by line:
// ../draft/claims.md.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, kitFor, aside, Item, Spec } from "../draft/kit";
import { page, tally, AI_COL } from "../draft/paint";
import { SC, FIN, SCHOOL } from "../draft/games";
import { teamKit } from "../shared/teams";

const VIDEO = "DraftGrok";
const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
const { BOARD, WAR, WARHOST, WARALL, HOST, COACH, SQUAD, RUN } = kitFor(VIDEO);
const OU = teamKit("Oklahoma").col, BAMA = teamKit("Alabama").col, FSU = teamKit("Florida State").col, UM = teamKit("Michigan").col;
/** the set wears semifinal 1's two offenses: Grok's 2008 Oklahoma (home) and GPT's 2013 Florida State */
const teamsFor = (): [string, string] => [SCHOOL.grok.off, SCHOOL.gpt.off];

/** a unit shown on its own (the draft): the stadium wears that school's colours */
const own = (t: string) => ({ teams: [t, t] as [string, string] });

const CUTS: [string, number][] = [
  // 0: 4 AIs drafted teams from 22 years of college football title games. Grok got the top-rated offense, the top-rated coaching staff and the top-rated special teams. It lost its first game.
  ["hook", 0], ["grok", W(0, "grok") - 2], ["top", Wn(0, "the", 2) - 2], ["lost", W(0, "it") - 2],
  // 1: Each AI drafted an offense, a defense, special teams and a staff from real title-game teams. Grok picked first and took 2008 Oklahoma's offense.
  ["each", A(1)], ["real", W(1, "from") - 2], ["first", W(1, "grok") - 2], ["okla", W(1, "2008") - 2],
  // 2: By its next pick, the other 3 had defenses. Grok didn't, and it passed on one twice, writing that an elite defense "will still be there at pick 16." It took Nick Saban's 2020 Alabama staff, then 2016 Alabama's special teams.
  ["defs", A(2)], ["didnt", W(2, "grok") - 2], ["quote", W(2, "writing") - 2], ["saban", Wn(2, "it", 2) - 2], ["st", W(2, "then") - 2],
  // 3: It was right. 2013 Florida State's defense, tied for the best one left, was still there at the last pick of the draft.
  ["right", A(3)], ["fsu", W(3, "2013") - 2], ["tied", W(3, "tied") - 2], ["last", Wn(3, "was", 2) - 2],
  // 4: Then the semifinal, against GPT. Grok led 14 to 0, then 21 to 7. GPT went for it on 4th down 3 times and made all 3. Grok turned the ball over 3 times.
  ["semi", A(4)], ["lead", W(4, "grok") - 2], ["b", Wn(4, "then", 2) - 2], ["go", Wn(4, "gpt", 2) - 2], ["made", W(4, "and") - 2], ["to", Wn(4, "grok", 2) - 2],
  // 5: GPT won, 34 to 24, and went on to take the title. Would you have waited on defense? Tell us in the comments.
  ["fin", A(5)], ["title", W(5, "and") - 2], ["ask", W(5, "would") - 2],
];

// ---------------- the board's pages (check_video_draft.py reads the page() and tally() lines back) ----------------
/** pool.json: 2008 Oklahoma's offense, 2020 Alabama's staff and 2016 Alabama's special teams each rate first of the 44 */
const TOP = (hi: number[] = []) => tally("top", "GROK'S TEAM", [["OFFENSE", "1ST OF 44", OU], ["STAFF", "1ST OF 44", BAMA], ["SPECIAL", "1ST OF 44", BAMA]], hi, AI_COL.grok);
const UNITS = (hi: number[] = []) => page("units", "EVERY AI DRAFTS", ["OFFENSE", "DEFENSE", "SPECIAL TEAMS", "COACHING STAFF"], hi);
const POOL = page("pool", "THE POOL", ["TITLE GAMES", "2004 TO 2025", "44 TEAMS"], []);
/** draft.json picks 5-7: the defenses on the board when Grok picks at 8 */
const DEFS = (hi: number[] = []) => tally("defs", "DEFENSES", [["GPT", "2011 ALABAMA", AI_COL.gpt], ["CLAUDE", "2012 ALABAMA", AI_COL.claude], ["GEMINI", "2021 GEORGIA", AI_COL.gemini], ["GROK", "NONE YET", AI_COL.grok]], hi);
/** draft.json pick 9, Grok's reason */
const GQ = (hi: number[] = []) => page("gq", "GROK, PICK 9", ["\"AN ELITE", "DEFENSE WILL", "STILL BE THERE", "AT PICK 16\""], hi, AI_COL.grok);
/** pool.json: the best defenses nobody had drafted before pick 16, both +17.4 */
const LEFT = (hi: number[] = []) => tally("left", "DEFENSES LEFT", [["+17.4", "2013 FLORIDA ST", FSU], ["+17.4", "2023 MICHIGAN", UM]], hi);
const upto = (f: number, cues: number[]) => cues.filter((c) => f >= c).length;

const SPECS: Record<string, Spec> = {
  hook: (s, f) => WARALL(s, f, { "ai:grok": "grin" }, 1),
  grok: (s, f) => WARHOST(s, f, "ai:grok", "grin", -1, W(0, "got")),
  top: (s, f) => WAR(s, f, TOP([upto(f, [W(0, "coaching"), W(0, "special")])]), 1),
  lost: (s, f) => BOARD(s, f, FIN("s1"), -1, W(0, "lost")),
  each: (s, f) => { const n = upto(f, [W(1, "offense"), W(1, "defense"), W(1, "special"), W(1, "staff")]); return WAR(s, f, UNITS(n ? [n - 1] : []), -1); },
  real: (s, f) => WAR(s, f, POOL, 1, W(1, "real")),
  first: (s, f) => WARHOST(s, f, "ai:grok", "grin", -1, W(1, "first")),
  okla: (s, f) => SQUAD(s, f, "Oklahoma", 40, "stern", 1, W(1, "2008") + 4, own("Oklahoma")),
  defs: (s, f) => WAR(s, f, DEFS(f >= W(2, "3") ? [0, 1, 2] : []), 1, W(2, "3")),
  didnt: (s, f) => WARHOST(s, f, "ai:grok", "stern", -1, W(2, "twice")),
  quote: (s, f) => WAR(s, f, GQ(f >= W(2, "will") ? [1, 2, 3] : [0]), -1, W(2, "will")),
  saban: (s, f) => COACH(s, f, "coach:Saban:headset", 8, "set", 1, W(2, "2020"), own("Alabama")),
  st: (s, f) => SQUAD(s, f, "Alabama", 70, "firm", -1, W(2, "2016"), own("Alabama")),
  right: (s, f) => WARHOST(s, f, "ai:grok", "grin", 1, W(3, "right")),
  fsu: (s, f) => SQUAD(s, f, "Florida State", 45, "stern", -1, W(3, "2013") + 4, own("Florida State")),
  tied: (s, f) => WAR(s, f, LEFT(f >= W(3, "best") ? [0] : []), 1, W(3, "best")),
  last: (s, f) => WARALL(s, f, { "ai:grok": "grin" }, -1, W(3, "last")),
  semi: (s, f) => BOARD(s, f, SC("s1", null, "GROK v GPT"), 1),
  lead: (s, f) => f >= W(4, "14") ? BOARD(s, f, SC("s1", [14, 0], "1ST QUARTER", 0), -1, W(4, "14")) : RUN(s, f, SCHOOL.grok.off, SCHOOL.gpt.def, 60, 78),
  b: (s, f) => BOARD(s, f, SC("s1", [21, 7], "2ND QUARTER", 0), 1, W(4, "21")),
  go: (s, f) => HOST(s, f, "ai:gpt", "firm", -1, W(4, "3")),
  made: (s, f) => HOST(s, f, "ai:gpt", "grin", 1, Wn(4, "3", 2)),
  to: (s, f) => HOST(s, f, "ai:grok", "nervous", -1, Wn(4, "3", 3)),
  fin: (s, f) => BOARD(s, f, FIN("s1"), 1, W(5, "34")),
  title: (s, f) => HOST(s, f, "ai:gpt", "grin", -1, W(5, "title")),
  // the last shot: Grok on the sideline, to the right of where the subscribe card's character walks in
  ask: (s, f) => aside(COACH(s, f, "ai:grok", 6, "smile", 1, -1), 0.3),
};
export const STORY = makeStory(CUTS, TOTAL, SPECS, teamsFor);
const B = (g: string) => STORY.SHOTS.find((x) => x.g === g)!.b;
const Af = (g: string) => STORY.SHOTS.find((x) => x.g === g)!.a;
const RED = "#d2262a";
export const ITEMS = (): Item[] => ([
  { key: "four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: 0, f1: B("hook"), y: 18.6 },
  { key: "x-grok", kind: "pill", text: "GROK", sub: "the top-rated offense", f0: Af("grok") + 6, f1: B("grok"), y: 24.5, size: 96 },
  { key: "x-first", kind: "pill", text: "PICK 1", sub: "Grok", f0: Af("first") + 6, f1: B("first"), y: 24.5, size: 96 },
  { key: "x-okla", kind: "pill", text: "2008 OKLAHOMA", sub: "offense +24.0, pick 1", f0: Af("okla") + 6, f1: B("okla"), y: 24.5, size: 76 },
  { key: "x-didnt", kind: "pill", text: "NO DEFENSE", sub: "Grok, at pick 8", f0: Af("didnt") + 6, f1: W(2, "twice") - 2, y: 24.5, size: 84 },
  { key: "s-pass", kind: "stamp", text: "PASSED TWICE", f0: W(2, "twice"), f1: B("didnt"), y: 24, rot: -3, bg: "#ffd23a", fg: "#16121a", size: 120 },
  { key: "x-saban", kind: "pill", text: "2020 ALABAMA STAFF", sub: "pick 8", f0: Af("saban") + 6, f1: B("saban"), y: 24.5, size: 64 },
  { key: "x-st", kind: "pill", text: "2016 ALABAMA", sub: "special teams, pick 9", f0: Af("st") + 6, f1: B("st"), y: 24.5, size: 76 },
  { key: "x-fsu", kind: "pill", text: "2013 FLORIDA STATE", sub: "defense +17.4", f0: Af("fsu") + 6, f1: B("fsu"), y: 24.5, size: 64 },
  { key: "s-16", kind: "stamp", text: "PICK 16", f0: W(3, "last"), f1: B("last"), y: 24, rot: -3, bg: "#ffd23a", fg: "#16121a", size: 130 },
  { key: "x-go", kind: "pill", text: "4TH DOWN", sub: "GPT went for it", f0: Af("go") + 6, f1: B("go"), y: 24.5, size: 84 },
  { key: "s-3", kind: "stamp", text: "3 FOR 3", f0: Wn(4, "3", 2), f1: B("made"), y: 24, rot: -3, bg: "#12a37f", fg: "#ffffff", size: 130 },
  { key: "s-to", kind: "stamp", text: "3 TURNOVERS", f0: Wn(4, "3", 3), f1: B("to"), y: 24, rot: -3, bg: RED, fg: "#ffffff", size: 120 },
  { key: "x-title", kind: "pill", text: "GPT", sub: "went on to win the title", f0: Af("title") + 6, f1: B("title"), y: 24.5, size: 96 },
  { key: "t-draft", kind: "tag", text: "THE DRAFT", f0: Af("each"), f1: B("last"), y: 18.2, bg: "#16121a" },
  { key: "t-s1", kind: "tag", text: "SEMIFINAL", f0: Af("semi"), f1: B("title"), y: 18.2, bg: "#16121a" },
] as Item[]).filter((i) => i.f1 - i.f0 >= 18)
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
export const CAPTION_MUTE: [number, number][] = [];
