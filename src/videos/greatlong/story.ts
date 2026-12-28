// The countdown's shots on the shared football set (../seclongfb). One row per shot: [segment, the word it starts on (0 = the
// segment's start), the picture, its labels]. Coaches wear their school's colors, no logos, and only loosely resemble the men;
// the boards hold the AI models' saved answers and the checked records. Sources, line by line: claims.md.
import { FPS, SEG_TIMES, SEGMENTS, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, board, desk, host, coach, coaches, screen, hostsInTurn, stadium, aside, Item, Spec, Vid, Expr } from "../seclongfb/kit";
import { asBoard, BoardSpec, TOWN, Town } from "../seclongfb/bracket";
import { AI_COL } from "../seclongfb/paint";
import { bars, rows as table } from "../greatcoach/boards";
import { teamKit } from "../shared/teams";

const VID: Vid = { name: "GreatLong", teams: ["Alabama", "Notre Dame"], plain: true };
/** the set dressed for a school (or two) */
const at = (a: string, b?: string): Vid => ({ ...VID, teams: [a, b && b !== a ? b : a === "Notre Dame" ? "Alabama" : "Notre Dame"] });
const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
type Cue = 0 | string | [string, number];
const MISSING = new Set<string>();
const norm = (s: string) => s.toLowerCase().replace(/[^\w.]/g, "").replace(/\.+$/, "");
/** the frame of a cue; a word that is not in the line is a mistake here, not a silent fallback */
const q = (seg: number, c: Cue): number => {
  if (c === 0) return A(seg);
  const w = Array.isArray(c) ? c[0] : c;
  if (!SEGMENTS[seg].show.split(/\s+/).some((x) => norm(x).startsWith(norm(w)))) { MISSING.add(`"${w}" ${seg}`); return A(seg); }
  return Array.isArray(c) ? Wn(seg, c[0], c[1]) : W(seg, c);
};

// ---------------- colours and people ----------------
const NAVY = "#1c2a4a", DARKB = "#16121a", GOLD = "#7a5a10", RED = "#d2262a", GREEN = "#1d7a46", GREY = "#6c675c";
const TEAM: Record<string, string> = { Snyder: "Kansas State", Schembechler: "Michigan", Spurrier: "Florida", Paterno: "Penn State", Royal: "Texas", Bowden: "Florida State", Switzer: "Oklahoma",
  Meyer: "Ohio State", Hayes: "Ohio State", Yost: "Michigan", Wilkinson: "Oklahoma", Osborne: "Nebraska", Leahy: "Notre Dame", Rockne: "Notre Dame", Bryant: "Alabama", Saban: "Alabama" };
type Name = keyof typeof TEAM;
const col = (who: string) => teamKit(TEAM[who]).col;

// ---------------- the pictures ----------------
type Pic = (seg: number) => Spec;
const upto = (key: string, title: string, c: string, lines: string[], n: number, hi = true, small = false): BoardSpec =>
  ({ kind: "page", key: "gl-" + key + n, title, col: c, lines: lines.map((l, i) => (i < n ? l : "")), hi: hi && n ? [n - 1] : [], small });
const count = (seg: number, f: number, cues: Cue[]) => cues.filter((c) => f >= q(seg, c) - 2).length;
const last = (seg: number, cues: Cue[]) => (cues.length ? q(seg, cues[cues.length - 1]) : -1);
let side = 1;
const flip = () => (side = -side);
const PG = (key: string, title: string, c: string, lines: string[], cues: Cue[] = [], small = false): Pic => { const d = flip(); return (seg) => (s, f) => board(VID)(s, f, asBoard(upto(key, title, c, lines, lines.length - cues.length + count(seg, f, cues), cues.length > 0, small)), d, last(seg, cues)); };
/** the same page on the stadium's big screen */
const SC = (key: string, title: string, c: string, lines: string[], cues: Cue[] = [], small = false): Pic => (seg) => (s, f) => screen(VID)(s, f, asBoard(upto(key, title, c, lines, lines.length - cues.length + count(seg, f, cues), cues.length > 0, small)), last(seg, cues));
/** two bars: the school before him and with him, each coming up on its cue (no cue: there from the start) */
const BAR = (key: string, title: string, team: string, before: number, him: number, cues: Cue[], sub = "WITH HIM", meFirst = false): Pic => { const d = flip(); return (seg) => (s, f) => board(at(team))(s, f, bars("gl" + key, title, team, before, him, 2 - cues.length + count(seg, f, cues), sub, meFirst), d, last(seg, cues)); };
/** rows of [label, value, color], filled in on their cues; the newest one marked */
const TB = (key: string, title: string, rs: [string, string, string][], cues: Cue[] = [], c = DARKB, hi?: number[]): Pic => { const d = flip(); return (seg) => (s, f) => { const n = rs.length - cues.length + count(seg, f, cues); return board(VID)(s, f, table("gl" + key, title, rs, n, hi ?? (cues.length ? [n - 1] : []), c), d, last(seg, cues)); }; };
const C = (who: Name, e: Expr, kick: Cue = 0, then?: [Cue, Expr], team?: string): Pic => { const d = flip(); return (seg) => (s, f) => coach(at(team ?? TEAM[who]))(s, f, "coach:" + who + (team ? "@" + team : ""), d > 0 ? 6 : -6, then && f >= q(seg, then[0]) ? then[1] : e, d, kick ? q(seg, kick) : -1); };
const CC = (l: Name, le: Expr, r: Name, re: Expr, kick: Cue = 0): Pic => { const d = flip(); return (seg) => (s, f) => coaches(at(TEAM[l], TEAM[r]))(s, f, ["coach:" + l, le], ["coach:" + r, re], d, kick ? q(seg, kick) : -1); };
const H = (t: Town, e: Expr, kick: Cue = 0): Pic => { const d = flip(); return (seg) => (s, f) => host(VID)(s, f, "ai:" + t, e, d, kick ? q(seg, kick) : -1); };
const D = (e: [Expr, Expr, Expr, Expr], kick: Cue = 0): Pic => { const d = flip(); return (seg) => (s, f) => desk(VID)(s, f, { "ai:claude": e[0], "ai:gpt": e[1], "ai:grok": e[2], "ai:gemini": e[3] }, d, kick ? q(seg, kick) : -1); };
const TURN: Pic = () => (s, f) => hostsInTurn(VID)(s, f, "set");
const ST = (a?: string, b?: string): Pic => () => (s, f) => stadium(a ? at(a, b) : VID)(s, f);
const asideOf = (p: Pic, dx: number): Pic => (seg) => { const sp = p(seg); return (s, f) => aside(sp(s, f), dx); };

// ---------------- the labels ----------------
type Lab = { kind: Item["kind"]; text: string; sub?: string; cue?: Cue; y: number; x?: number; size?: number; bg?: string };
const pill = (text: string, sub: string, cue: Cue = 0, size = 96): Lab => ({ kind: "pill", text, sub, cue, y: 40, x: 73, size });
const over = (text: string, sub: string, cue: Cue = 0, size = 76): Lab => ({ kind: "pill", text, sub, cue, y: 20, x: 73, size });
const stamp = (text: string, cue: Cue, size = 130, bg = RED): Lab => ({ kind: "stamp", text, cue, y: 18, size, bg });
const tag = (t: Town, extra = ""): Lab => ({ kind: "tag", text: TOWN[t].name + extra, y: 7, bg: AI_COL[t] });
const FOUR: Lab = { kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", y: 10 };
/** "NO. 16" over his name and school */
const no = (n: number, name: string, school: string): Lab => pill("NO. " + n, `${name}, ${school}`, 0, 110);
const r = (who: Name, v: string): [string, string, string] => [who === "Schembechler" ? "SCHEMBECHLER" : who.toUpperCase(), v, col(who)];

// ---------------- the shots ----------------
type Row = [number, Cue, Pic, ...Lab[]];
const ROWS: Row[] = [
  // the hook
  [0, 0, CC("Saban", "stern", "Bryant", "set", "ranked"), over("GREATEST EVER?", "college football coach", 0, 70)],
  [0, "24", D(["set", "smile", "set", "smile"], "24"), FOUR],
  [0, "nick", C("Saban", "grin", "first"), pill("NO. 1", "Nick Saban", "first", 110)],
  [0, ["and", 2], C("Snyder", "smile", "turnaround"), pill("22% TO 67%", "Bill Snyder, Kansas State", "biggest", 80)],
  [0, "dead", C("Snyder", "dazed", "last"), stamp("DEAD LAST", "dead", 130)],
  [1, 0, CC("Osborne", "stern", "Snyder", "set", "fair")],
  [1, "counting", SC("sixteen", "THE COUNTDOWN", NAVY, ["16 COACHES", "24 LISTS"])],
  [1, "question", C("Bryant", "set", "fight")],
  [1, "was", PG("cors", "THE QUESTION", RED, ["THE COACH?", "OR THE", "SCHOOL?"], ["coach", ["or", 1], "school"])],
  [2, 0, C("Saban", "nervous", "trophies"), pill("NO TROPHIES", "a 2nd ranking, at the end", "trophies", 78)],
  [2, "rank", SC("better", "RANKED AGAIN BY", GOLD, ["HOW MUCH", "BETTER", "THE SCHOOL GOT"])],
  // the setup
  [3, 0, TURN, FOUR],
  [3, "each", PG("got", "WHAT THEY GOT", NAVY, ["16 COACHES", "EVERY RECORD", "NATIONAL TITLES"], ["record", "titles"], true)],
  [4, 0, H("gpt", "smile", "3")],
  [4, "then", H("claude", "set", "fresh")],
  [4, "how", PG("ten", "1 NEW NUMBER", RED, ["HOW MUCH THE", "SCHOOL WON IN THE", "10 SEASONS", "BEFORE HIM"], ["school", "10", "showed"], true)],
  [4, ["and", 2], D(["smile", "set", "smile", "set"], ["more", 1])],
  [5, 0, TB("lists", "THE LISTS", [["RECORD ONLY", "12", NAVY], ["+ NEW NUMBER", "12", RED], ["TOTAL", "24", DARKB]], [], NAVY, [2])],
  [5, "coach's", D(["set", "smile", "set", "smile"], "average")],
  // 16 Snyder
  [6, 0, C("Snyder", "set", "bill"), no(16, "Bill Snyder", "Kansas State")],
  [7, 0, ST("Kansas State", "Oklahoma")],
  [7, "kansas", TB("ksu", "KANSAS STATE BEFORE", [["WINS", "23", "#330a57"], ["LOSSES", "85", GREY]], ["23", "85"], "#330a57")],
  [7, "that's", C("Snyder", "nervous", "worst"), pill("22%", "the 10 seasons before him", "22", 110)],
  [8, 0, C("Snyder", "smile", "1989"), pill("1989 TO 2005", "his first stint", "1989", 76)],
  [8, "he", BAR("sny", "SNYDER, K-STATE", "Kansas State", 22, 67, ["67"], "1ST STINT")],
  [9, 0, H("gemini", "grin", "called"), tag("gemini")],
  [9, "greatest", PG("gemq", "GEMINI ON SNYDER", TOWN.gemini.col, ["\"THE GREATEST", "TURNAROUND", "IN HISTORY\""])],
  [9, "then", H("gemini", "stern", "last"), stamp("LAST, 6 OF 6", "last", 100)],
  [10, 0, TB("last", "SNYDER'S PLACES", [["16TH", "23 LISTS", "#330a57"], ["15TH", "1 LIST", GREY]], ["23", "15th"], "#330a57")],
  [10, "he", C("Snyder", "nervous", "titles"), pill("0 TITLES", "", "no", 100)],
  // 15 Schembechler
  [11, 0, C("Schembechler", "set", "bo"), no(15, "Bo Schembechler", "Michigan")],
  [11, "only", CC("Schembechler", "nervous", "Snyder", "nervous", "title"), over("0 TITLES", "both of them", "without", 88)],
  [12, 0, BAR("bo", "SCHEMBECHLER, MICH.", "Michigan", 55, 80, ["55", "80"])],
  [12, "for", C("Schembechler", "smile", "21"), pill("21 SEASONS", "1969 to 1989", "21", 88)],
  [13, 0, H("claude", "smile", "turnaround"), tag("claude", ", TRY 1, NEW NUMBER")],
  [13, "there", C("Schembechler", "dazed", "wasn't"), stamp("THERE WASN'T", "there", 110)],
  [13, ["miami", 2], BAR("moh", "MIAMI OF OHIO", "Miami (OH)", 73, 69, ["73", "69"])],
  [14, 0, C("Schembechler", "smile", "10th"), pill("BEST: 10TH", "", "10th", 84)],
  [14, "that", H("grok", "set", "twice"), tag("grok")],
  // 14 Spurrier
  [15, 0, C("Spurrier", "set", "steve"), no(14, "Steve Spurrier", "Florida")],
  [15, "1", C("Spurrier", "grin", "1996"), pill("1 TITLE", "Florida, 1996", "title", 104)],
  [16, 0, BAR("spf", "SPURRIER, FLORIDA", "Florida", 66, 82, ["66", "82"])],
  [16, "then", BAR("sps", "S. CAROLINA", "South Carolina", 43, 64, ["43", "64"])],
  [17, 0, TB("spj", "HOW MUCH BETTER", [["FLORIDA", "+15", "#0021a5"], ["S. CAROLINA", "+20", "#73000a"]], [], DARKB, [1])],
  [17, "and", C("Spurrier", "nervous", "didn't", undefined, "South Carolina"), pill("0 TITLES", "at South Carolina", "win", 96)],
  [18, 0, D(["neutral", "set", "smile", "neutral"], "9th"), FOUR],
  [18, "and", H("grok", "grin", "grok"), tag("grok", ", TRY 2, NEW NUMBER")],
  [18, "it", TB("g2", "GROK'S LIST", [["SPURRIER", "2ND", col("Spurrier")], ["BRYANT", "10TH", col("Bryant")]], ["2nd", "bear"], TOWN.grok.col)],
  [19, 0, PG("g2q", "GROK ON SPURRIER", TOWN.grok.col, ["\"...ELITE", "71.8%", "RECORD\""])],
  [19, "that's", C("Spurrier", "dazed", "lowest"), pill("2ND LOWEST", "of all 16", "lowest", 84)],
  // 13 Paterno
  [20, 0, C("Paterno", "set", "joe"), no(13, "Joe Paterno", "Penn State")],
  [20, "409", C("Paterno", "smile", "most"), pill("409 WINS", "the most here", "409", 100)],
  [21, 0, C("Paterno", "neutral", "penn")],
  [21, "already", BAR("pat", "PATERNO, PENN STATE", "Penn State", 69, 75, ["69", "75"])],
  [21, "over", C("Paterno", "set", "46"), pill("46 SEASONS", "", "46", 88)],
  [22, 0, D(["stern", "neutral", "stern", "neutral"], "both")],
  [22, "ended", ST("Penn State")],
  // 12 Royal
  [23, 0, C("Royal", "set", "darrell"), no(12, "Darrell Royal", "Texas")],
  [23, "3", C("Royal", "smile", "titles"), pill("3 TITLES", "", "3", 104)],
  [23, "that's", CC("Royal", "stern", "Osborne", "smile", "osborne"), over("12TH v 5TH", "3 titles each", "higher", 84)],
  [24, 0, BAR("roy", "ROYAL, TEXAS", "Texas", 64, 77, ["64", "77"])],
  [24, "6", PG("six", "SMALLER JUMPS", "#bf5700", ["MEYER, HAYES", "YOST, OSBORNE", "LEAHY, ROCKNE"], [], true)],
  [25, 0, H("claude", "set", "pointing")],
  [25, "75", TB("royp", "ROYAL WON", [["CAREER", "75%", GREY], ["AT TEXAS", "77%", "#bf5700"]], ["75", "texas"], "#bf5700")],
  // 11 Bowden
  [26, 0, C("Bowden", "set", "bobby"), no(11, "Bobby Bowden", "Florida State")],
  [26, "389", C("Bowden", "smile", "389"), pill("389 WINS", "2 national titles", "389", 100)],
  [27, 0, ST("Florida State", "Florida")],
  [27, "florida", TB("fsu", "FLORIDA STATE BEFORE", [["WINS", "53", col("Bowden")], ["LOSSES", "54", GREY]], ["53", ["54", 1]], col("Bowden"))],
  [27, "with", BAR("bow", "BOWDEN, FSU", "Florida State", 50, 76, ["76"])],
  [28, 0, PG("more", "BIGGER JUMPS", col("Bowden"), ["SNYDER", "SABAN", "BRYANT"], ["snyder", "saban", "bryant"])],
  [28, "and", C("Bowden", "nervous", "7th"), pill("BEST: 7TH", "", "7th", 88)],
  // half way
  [29, 0, TB("bot", "16 TO 11", [r("Bowden", "11"), r("Royal", "12"), r("Paterno", "13"), r("Spurrier", "14"), r("Schembechler", "15"), r("Snyder", "16")])],
  // 10 Switzer
  [30, 0, C("Switzer", "set", "barry"), no(10, "Barry Switzer", "Oklahoma")],
  [30, "3", C("Switzer", "grin", "84"), pill("3 TITLES", "84% of his games", "3", 104)],
  [31, 0, BAR("swi", "SWITZER, OKLAHOMA", "Oklahoma", 70, 84, ["70", "got"])],
  [31, "claude", PG("clsw", "CLAUDE ON SWITZER", TOWN.claude.col, ["\"INHERITED", "A STRONG", "PROGRAM\""]), tag("claude", ", TRIES 1 AND 3, RECORD")],
  [32, 0, H("claude", "grin", "claude"), tag("claude", ", TRY 3, NEW NUMBER")],
  [32, "mostly", PG("clsw2", "CLAUDE ON SWITZER", TOWN.claude.col, ["\"MOSTLY", "INHERITED", "ROYAL'S", "PROGRAM\""])],
  [32, "darrell", C("Royal", "stern", "texas"), pill("TEXAS", "Darrell Royal", "texas", 104)],
  [32, "that's", CC("Switzer", "stern", "Royal", "stern", "rival"), stamp("RIVALS", "rival", 130)],
  // 9 Meyer
  [33, 0, C("Meyer", "set", "urban"), no(9, "Urban Meyer", "Ohio State")],
  [33, "3", C("Meyer", "smile", "2", undefined, "Florida"), pill("3 TITLES", "Florida 2, Ohio State 1", "3", 96)],
  [33, "he", TB("best", "BEST CAREER %", [r("Rockne", "88%"), r("Leahy", "86%"), r("Meyer", "85%")], [], DARKB, [2])],
  [34, 0, C("Meyer", "stern", "jobs")],
  [34, "florida", TB("mey", "BEFORE MEYER", [["FLORIDA", "76%", "#0021a5"], ["OHIO STATE", "81%", col("Meyer")]], ["76", "81"], col("Meyer"))],
  [35, 0, D(["neutral", "set", "neutral", "set"], "short")],
  [35, "remember", C("Meyer", "stern", "end"), pill("REMEMBER HIM", "", "remember", 66)],
  // 8 Hayes
  [36, 0, C("Hayes", "stern", "woody"), no(8, "Woody Hayes", "Ohio State")],
  [36, "5", C("Hayes", "grin", "titles"), pill("5 TITLES", "", "5", 104)],
  [36, "only", TB("moret", "MORE TITLES", [r("Saban", "7"), r("Bryant", "6"), r("Yost", "6")])],
  [37, 0, C("Hayes", "stern", "8th")],
  [37, "he", BAR("hay", "HAYES, OHIO STATE", "Ohio State", 68, 76, [])],
  [38, 0, H("claude", "smile", "3rd"), tag("claude", ", TRY 1, RECORD"), stamp("3RD", "3rd", 140, GREEN)],
  [38, "grok", H("grok", "stern", "13th"), tag("grok", ", TRY 2, NEW NUMBER"), stamp("13TH", "13th", 140)],
  [38, "for", PG("grhay", "GROK ON HAYES", TOWN.grok.col, ["\"CONTROVERSIAL", "STYLE\""])],
  // 7 Yost
  [39, 0, C("Yost", "set", "fielding"), no(7, "Fielding Yost", "Michigan")],
  [39, "6", TB("yt", "YOST'S TITLES", [["1901-1904", "4", col("Yost")], ["1918", "1", GREY], ["1923", "1", GREY]], [], col("Yost"), [0])],
  [40, 0, C("Yost", "nervous", "catch"), pill("6 TITLES*", "", "catch", 96)],
  [40, "those", PG("ytc", "THE CATCH", col("Yost"), ["NO POLL THEN", "NAMED LATER", "SOME SHARED"], ["later", "shared"], true)],
  [41, 0, C("Yost", "stern", "michigan")],
  [41, "winning", BAR("yos", "YOST, MICHIGAN", "Michigan", 77, 83, ["77", "83"])],
  [42, 0, C("Yost", "smile", "nobody")],
  [42, "grok", H("grok", "grin", "2nd"), tag("grok"), stamp("2ND", "2nd", 140, GREEN)],
  [42, "gemini", H("gemini", "stern", "13th"), tag("gemini"), stamp("13TH", "13th", 140)],
  // 6 Wilkinson
  [43, 0, C("Wilkinson", "set", "bud"), no(6, "Bud Wilkinson", "Oklahoma")],
  [43, "3", C("Wilkinson", "smile", "17"), pill("3 TITLES", "17 seasons", "3", 104)],
  [44, 0, BAR("wil", "WILKINSON, OKLA.", "Oklahoma", 67, 83, ["67", "83"])],
  [44, "10", CC("Wilkinson", "smile", "Switzer", "smile", "switzer"), over("1963 / 1973", "Wilkinson out / Switzer in", "10", 72)],
  [45, 0, TB("wilr", "WILKINSON'S PLACES", [["LOWEST", "9TH", GREY], ["HIGHEST", "3RD", col("Wilkinson")]], ["9th", "3rd"], col("Wilkinson"))],
  // the last five
  [46, 0, SC("five", "5 LEFT", NAVY, ["THE COACH?", "THE SCHOOL?"])],
  [46, "and", CC("Bryant", "stern", "Rockne", "stern", "hard")],
  // 5 Osborne
  [47, 0, C("Osborne", "set", "tom"), no(5, "Tom Osborne", "Nebraska")],
  [47, "255", TB("osb", "TOM OSBORNE", [["WINS", "255", col("Osborne")], ["TITLES", "3", col("Osborne")]], ["255", "3"], col("Osborne"))],
  [47, "84", C("Osborne", "grin", "25"), pill("84%", "for 25 years", "84", 110)],
  [48, 0, C("Osborne", "nervous", "problem")],
  [48, "in", BAR("osbb", "OSBORNE, NEBRASKA", "Nebraska", 83, 84, ["83"])],
  [49, 0, ST("Nebraska", "Oklahoma")],
  [49, "handed", C("Osborne", "smile", "25"), pill("UNDER 1 POINT", "better than before him", "running", 66)],
  [50, 0, CC("Snyder", "set", "Osborne", "set", "harder"), over("BUILD OR KEEP?", "", "easier", 66)],
  [50, "or", C("Osborne", "stern", "break"), pill("25 YEARS", "", "25", 96)],
  [50, "7", D(["smile", "smile", "smile", "neutral"], "3rd"), stamp("3RD ON 7 LISTS", "3rd", 90, GREEN)],
  // 4 Leahy
  [51, 0, C("Leahy", "set", "frank"), no(4, "Frank Leahy", "Notre Dame")],
  [51, "if", C("Leahy", "smile", "look")],
  [52, 0, C("Leahy", "grin", "titles"), pill("4 TITLES", "11 seasons", "4", 104)],
  [52, "he", BAR("lea", "LEAHY, NOTRE DAME", "Notre Dame", 73, 86, ["73"])],
  [53, 0, D(["smile", "smile", "smile", "smile"], "24"), stamp("TOP 8, 24 OF 24", "8", 90, GREEN)],
  // 3 Rockne
  [54, 0, C("Rockne", "set", "knute"), no(3, "Knute Rockne", "Notre Dame")],
  [54, "105", TB("rocr", "KNUTE ROCKNE", [["WINS", "105", col("Rockne")], ["LOSSES", "12", GREY], ["TIES", "5", GREY]], ["105", "12", "5"], col("Rockne"))],
  [54, "88", C("Rockne", "grin", "nobody"), pill("88%", "the best here", "88", 120)],
  [55, 0, BAR("roc", "ROCKNE, NOTRE DAME", "Notre Dame", 88, 88, ["88"], "WITH HIM", true)],
  [56, 0, ST("Notre Dame", "Michigan")],
  [56, "he", C("Rockne", "smile", "kept"), pill("THE SCHOOL", "on our question", "took", 80)],
  [57, 0, D(["set", "smile", "set", "smile"], "drop")],
  [57, "it", TB("rocm", "ROCKNE'S AVERAGE", [["RECORD ONLY", "4.3", GREY], ["+ NEW NUMBER", "3.3", col("Rockne")]], ["4th", "3rd"], col("Rockne"))],
  [57, "could", C("Rockne", "smile", "luck"), pill("COULD BE LUCK", "", "luck", 68)],
  [58, 0, H("grok", "grin", "grok"), tag("grok"), stamp("1ST, TWICE", "first", 110, GREEN)],
  // 2 Bryant
  [59, 0, C("Bryant", "set", "bear"), no(2, "Bear Bryant", "Alabama")],
  [59, "323", C("Bryant", "smile", "alabama"), pill("6 TITLES", "323 wins", "6", 104)],
  [60, 0, BAR("bky", "BRYANT, KENTUCKY", "Kentucky", 45, 71, ["45", "71"])],
  [60, "texas", BAR("bam", "BRYANT, TEXAS A&M", "Texas A&M", 43, 63, ["43", "63"])],
  [60, "alabama", BAR("bal", "BRYANT, ALABAMA", "Alabama", 50, 82, ["50", "82"])],
  [61, 0, TB("b3", "BRYANT'S JUMPS", [["KENTUCKY", "+26", "#0033a0"], ["TEXAS A&M", "+21", "#500000"], ["ALABAMA", "+32", col("Bryant")]], [], col("Bryant"))],
  [61, "nobody", C("Bryant", "grin", "nobody")],
  [62, 0, H("claude", "smile", "claude"), tag("claude"), stamp("1ST, TWICE", "claude", 110, GREEN)],
  [62, "and", TB("bg", "GROK, RECORD ONLY", [["TRY 1", "14TH", TOWN.grok.col], ["TRY 2", "8TH", TOWN.grok.col], ["TRY 3", "1ST", TOWN.grok.col]], [], TOWN.grok.col, [2])],
  [62, "14th", C("Bryant", "dazed", "14th"), stamp("14TH", "14th", 140)],
  [62, "it", PG("bgq", "GROK ON BRYANT", TOWN.grok.col, ["\"6 TITLES", "BUT SEC", "SCHEDULE", "INFLATED\""])],
  // 1 Saban
  [63, 0, C("Saban", "set", "nick"), no(1, "Nick Saban", "Alabama")],
  [63, "7", TB("sabt", "SABAN'S TITLES", [["LSU", "1", "#461d7c"], ["ALABAMA", "6", col("Saban")]], [["1", 2], "6"], col("Saban"))],
  [64, 0, C("Saban", "grin", "19"), pill("19 OF 24", "lists had him 1st", "19", 100)],
  [65, 0, CC("Saban", "stern", "Bryant", "set", "school")],
  [65, "lsu", BAR("sls", "SABAN, LSU", "LSU", 48, 75, ["48", "75"])],
  [65, "alabama", BAR("sal", "SABAN, ALABAMA", "Alabama", 55, 88, ["55", "88"])],
  [66, 0, C("Saban", "nervous", "unanimous")],
  [66, "on", TB("g3", "GROK, TRY 3", [["ROCKNE", "1", col("Rockne")], ["LEAHY", "2", GREY], ["OSBORNE", "3", col("Osborne")], ["WILKINSON", "4", col("Wilkinson")], ["YOST", "5", col("Yost")], ["SABAN", "6", col("Saban")]], [], TOWN.grok.col, [5]), tag("grok", ", NEW NUMBER")],
  // the second list
  [67, 0, SC("no", "ROUND 2", GOLD, ["NO", "TROPHIES"])],
  [68, 0, CC("Saban", "set", "Snyder", "set", "math"), over("OUR MATH", "not the models'", "our", 80)],
  [68, "how", PG("howm", "OUR 2ND RANKING", GOLD, ["WIN % WITH HIM", "MINUS", "WIN % BEFORE HIM"], [], true)],
  [69, 0, C("Rockne", "dazed", "less"), pill("+0.3", "Rockne: 16th", "up", 110)],
  [69, "then", C("Osborne", "dazed", "also"), pill("+0.5", "Osborne: 15th", "osborne", 110)],
  [70, 0, TB("j1", "HOW MUCH BETTER", [r("Meyer", "+9"), r("Hayes", "+8"), r("Yost", "+6"), r("Paterno", "+6")], [], GOLD)],
  [70, "urban", C("Meyer", "stern", "9"), pill("+9", "Meyer: 11th", "9", 120)],
  [71, 0, TB("j2", "HOW MUCH BETTER", [r("Spurrier", "+20"), r("Wilkinson", "+16"), r("Switzer", "+14"), r("Royal", "+14"), r("Leahy", "+13")], [], GOLD)],
  [71, ["and", 2], C("Spurrier", "grin", "20", undefined, "South Carolina"), pill("+20", "Spurrier: 6th", "20", 120)],
  [72, 0, C("Schembechler", "grin", "25"), pill("+25", "Schembechler: 5th", "25", 120)],
  [72, "4th", C("Bowden", "grin", "27"), pill("+27", "Bowden: 4th", "27", 120)],
  [73, 0, C("Bryant", "grin", "32"), pill("+32", "Bryant: 3rd", "32", 120)],
  [73, "2nd", C("Saban", "smile", "33"), pill("+33", "Saban: 2nd", "33", 120)],
  [74, 0, C("Snyder", "set", "bill", ["up", "grin"]), pill("+45", "Snyder: 1st", "45", 130)],
  [75, 0, TB("two", "SNYDER", [["MODELS", "16TH", NAVY], ["TURNAROUND", "1ST", GOLD]], ["last", "top"], "#330a57")],
  [75, "but", CC("Saban", "grin", "Bryant", "grin", "saban")],
  [75, "they're", TB("both", "ON BOTH LISTS", [["SABAN", "1 / 2", col("Saban")], ["BRYANT", "2 / 3", GREY]], [], DARKB)],
  [76, 0, C("Rockne", "set", "88"), pill("88%", "nowhere left to go", "88", 110)],
  [76, "and", D(["neutral", "set", "neutral", "set"], "players")],
  // one game
  [77, 0, H("gemini", "smile", "question")],
  [77, "both", CC("Leahy", "stern", "Hayes", "stern", "equal"), over("1 GAME", "equal players", ["1", 2], 96)],
  [77, "who's", D(["stern", "stern", "stern", "stern"], "coach")],
  [78, 0, C("Saban", "grin", "10"), pill("10 OF 12", "1 game, equal players", "10", 100)],
  [78, "bryant", TB("one", "1 GAME: PICK HIM", [["SABAN", "10", col("Saban")], ["BRYANT", "1", GREY], ["ROCKNE", "1", GREY]], ["bryant", "rockne"], NAVY)],
  [79, 0, D(["nervous", "nervous", "stern", "nervous"], "least"), stamp("WHO NOT TO FACE?", "least", 84, GREEN)],
  [80, 0, C("Meyer", "stern", "7"), pill("7 OF 12", "least like to face", "7", 110)],
  [80, "gemini", PG("gemm", "GEMINI ON MEYER", TOWN.gemini.col, ["\"TERRIFYING", "TO FACE\""])],
  // the verdict
  [81, 0, H("claude", "set", "change")],
  [81, "lists", TB("mvd", "PLACES MOVED (AVG)", [["ASKED AGAIN", "1.5", GREY], ["NEW NUMBER", "1.5", RED]], [], NAVY)],
  [82, 0, C("Yost", "smile", "trophies")],
  [82, ["the", 1], CC("Schembechler", "nervous", "Snyder", "nervous", "16th"), over("16TH, 15TH", "0 titles", "16th", 84)],
  [82, ["the", 2], C("Spurrier", "neutral", "14th"), pill("14TH", "1 title", "14th", 110)],
  [82, ["and", 2], TB("trp", "TITLES AND PLACE", [["0 TITLES", "16, 15", GREY], ["1 TITLE", "14", col("Spurrier")], ["7 TITLES", "1", col("Saban")]], ["first"], GOLD)],
  [83, 0, CC("Saban", "set", "Snyder", "set", "land")],
  [83, ["if", 1], C("Saban", "grin", "saban"), pill("TROPHIES", "Nick Saban", "trophies", 88)],
  [83, ["if", 2], C("Snyder", "grin", "snyder"), pill("BUILDING", "Bill Snyder", "building", 88)],
  [83, "and", CC("Saban", "grin", "Bryant", "smile", "again"), over("BOTH", "Saban, then Bryant", "both", 96)],
  [84, 0, TB("top", "THE TOP 5", [r("Saban", "1"), r("Bryant", "2"), r("Rockne", "3"), r("Leahy", "4"), r("Osborne", "5")])],
  [84, "next", asideOf(D(["grin", "smile", "grin", "smile"], "picks"), -1.3)],
];

const COUNT: Record<number, number> = {};
const NAMED = ROWS.map(([seg, c, pic, ...labs]) => { const k = (COUNT[seg] = (COUNT[seg] ?? 0) + 1), g = `s${seg}_${k}`; return { g, seg, f0: seg === 0 && c === 0 ? 0 : q(seg, c) - (c === 0 ? 0 : 2), spec: pic(seg), labs }; });
const LATE = NAMED.filter((x, i) => i && x.f0 <= NAMED[i - 1].f0).map((x) => x.g);
if (LATE.length) throw new Error("greatlong: shots start before the one in front of them: " + LATE.join(" "));
export const STORY = makeStory(NAMED.map((x) => [x.g, x.f0]), TOTAL, Object.fromEntries(NAMED.map((x) => [x.g, x.spec])));
/** a pill is up for at least 1.3 s where its shot is long enough (it may come up just before its word) */
export const ITEMS = (): Item[] => NAMED.flatMap((x, i) => {
  const end = NAMED[i + 1]?.f0 ?? TOTAL;
  return x.labs.map((l, k): Item => {
    const nextSame = x.labs.slice(k + 1).find((m) => m.kind === l.kind), f0 = l.cue ? q(x.seg, l.cue) : x.f0 + (l.kind === "pill" ? 2 : 0), stop = nextSame?.cue ? q(x.seg, nextSame.cue) : end;
    return { key: `${x.g}-${k}`, kind: l.kind, text: l.text, sub: l.sub || undefined, f0: Math.max(x.f0, l.kind === "pill" && (k === 0 || x.labs[k - 1].kind !== "pill") ? Math.min(f0, Math.max(x.f0 + 2, stop - 40)) : f0), f1: stop, y: l.y, x: l.x, rot: l.kind === "stamp" ? -4 : 0, bg: l.bg, fg: "#ffffff",
      size: l.kind === "stamp" ? Math.min(l.size ?? 160, 1300 / l.text.length) : l.size };
  });
}).filter((i) => i.f1 > i.f0);
STORY.SHOTS.forEach((s) => STORY.specAt(s, s.b - 1)); ITEMS();
if (MISSING.size) throw new Error("greatlong: cue words not in their lines: " + [...MISSING].join(", "));
export const CAPTION_MUTE: [number, number][] = [];
