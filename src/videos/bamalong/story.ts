// The Alabama long-form's shots on the shared football set (../seclongfb). One row per shot: [segment, the word it starts on (0 = the
// segment's start), the picture, its labels]. The boards hold the AI models' saved answers and the season's scores; coaches
// in team colours stand for the teams named. Sources, line by line: claims.md.
import { FPS, SEG_TIMES, SEGMENTS, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, board, rows, desk, host, coach, coaches, screen, hostsInTurn, stadium, aside, Item, Spec, Vid, Expr } from "../seclongfb/kit";
import { asBoard, BoardSpec, TOWN, Town, COMMITTEE } from "../seclongfb/bracket";
import { AI_COL } from "../seclongfb/paint";

const VID: Vid = { name: "BamaLong", teams: ["Alabama", "Auburn"], plain: true };
const at = (teams: [string, string]): Vid => ({ ...VID, teams });
const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
type Cue = 0 | string | [string, number];
const norm = (s: string) => s.toLowerCase().replace(/[^\w.]/g, "").replace(/\.+$/, "");
/** the frame of a cue; a word that is not in the line is a mistake here, not a silent fallback */
const q = (seg: number, c: Cue): number => {
  if (c === 0) return A(seg);
  const w = Array.isArray(c) ? c[0] : c;
  if (!SEGMENTS[seg].show.split(/\s+/).some((x) => norm(x).startsWith(norm(w)))) throw new Error(`bamalong: "${w}" is not in line ${seg}`);
  return Array.isArray(c) ? Wn(seg, c[0], c[1]) : W(seg, c);
};

// ---------------- colours and people ----------------
const NAVY = "#1c2a4a", DARKB = "#16121a", GOLD = "#7a5a10", RED = "#d2262a", TEX = "#bf5700", BOISE = "#0033a0", USC = "#990000", BAMA = "#9e1b32", IOWA = "#16121a", TENN = "#c25e00", AUBN = "#0c2340";
const hs = (n: string) => `coach:${n}:headset`;
const DAN = hs("Danielson"), RIL = hs("Riley"), DEB = hs("DeBoer"), SARK = hs("Sarkisian"), SMART = hs("Smart"), DICK = hs("Dickert"), SIT = hs("Sitake"),
  ECK = "coach:Eck@New Mexico:headset", AUB = "coach@Auburn:headset", TEN = "coach@Tennessee:headset", IA = "coach@Iowa:headset", TT = "coach@Texas Tech:headset", SCAR = "coach@South Carolina:headset", CIN = "coach@Cincinnati:headset", FAN = "fan@Alabama:3";

// ---------------- the pictures ----------------
type Pic = (seg: number) => Spec;
/** a page whose lines come up one by one on their words (`cues` shorter than `lines`: the rest is there from the start) */
const upto = (key: string, title: string, col: string, lines: string[], n: number, hi = true, small = false): BoardSpec =>
  ({ kind: "page", key: "bl-" + key + n, title, col, lines: lines.map((l, i) => (i < n ? l : "")), hi: hi && n ? [n - 1] : [], small });
const shown = (seg: number, f: number, lines: string[], cues: Cue[]) => lines.length - cues.length + cues.filter((c) => f >= q(seg, c)).length;
let side = 1;
const flip = () => (side = -side);
const PG = (key: string, title: string, col: string, lines: string[], cues: Cue[] = [], small = false): Pic => { const d = flip(); return (seg) => (s, f) => board(VID)(s, f, asBoard(upto(key, title, col, lines, shown(seg, f, lines, cues), cues.length > 0, small)), d, cues.length ? q(seg, cues[cues.length - 1]) : -1); };
/** the same page on the stadium's big screen */
const SC = (key: string, title: string, col: string, lines: string[], cues: Cue[] = [], small = false): Pic => (seg) => (s, f) => screen(VID)(s, f, asBoard(upto(key, title, col, lines, shown(seg, f, lines, cues), cues.length > 0, small)), cues.length ? q(seg, cues[cues.length - 1]) : -1);
const C = (who: string, e: Expr, kick: Cue = 0, then?: [Cue, Expr], teams?: [string, string]): Pic => { const d = flip(); return (seg) => (s, f) => coach(teams ? at(teams) : VID)(s, f, who, d > 0 ? 6 : -6, then && f >= q(seg, then[0]) ? then[1] : e, d, kick ? q(seg, kick) : -1); };
const CC = (l: string, le: Expr, r: string, re: Expr, kick: Cue = 0, teams?: [string, string]): Pic => { const d = flip(); return (seg) => (s, f) => coaches(teams ? at(teams) : VID)(s, f, [l, le], [r, re], d, kick ? q(seg, kick) : -1); };
const H = (t: Town, e: Expr, kick: Cue = 0): Pic => { const d = flip(); return (seg) => (s, f) => host(VID)(s, f, "ai:" + t, e, d, kick ? q(seg, kick) : -1); };
const D = (e: [Expr, Expr, Expr, Expr], kick: Cue = 0): Pic => { const d = flip(); return (seg) => (s, f) => desk(VID)(s, f, { "ai:claude": e[0], "ai:gpt": e[1], "ai:grok": e[2], "ai:gemini": e[3] }, d, kick ? q(seg, kick) : -1); };
const TURN: Pic = () => (s, f) => hostsInTurn(VID)(s, f, "set");
const ST = (b?: BoardSpec, teams?: [string, string]): Pic => () => (s, f) => stadium(teams ? at(teams) : VID)(s, f, b ? asBoard(b) : undefined);
/** seeds a to z of a bracket (records at the right), one row marked */
const RW = (key: string, title: string, col: string, list: string[], a: number, z: number, hi: number[], kick: Cue, recs?: Record<string, string>): Pic => { const d = flip(); return (seg) => (s, f) => rows(VID)(s, f, { kind: "bracket", key: "bl-" + key, title, col, rows: list, hi: f >= q(seg, kick) ? hi : [], plain: true, recs }, a, z, d, q(seg, kick)); };

// the saved brackets shown (runs cfp-norank-1, cfp-fulldata-1, cfp-secbias-1, cfp-easywins-1; the try is in each title)
const CL_NR3 = ["Utah", "Georgia", "Wake Forest", "Indiana", "Notre Dame", "Texas Tech", "Miami", "Boise State", "Tennessee", "Texas", "Alabama", "Oregon"];
const GROK_NR = ["Utah", "Georgia", "Indiana", "Wake Forest", "Notre Dame", "Liberty", "UTSA", "Boise State", "Jacksonville State", "New Mexico", "Iowa", "UCLA"];
const CL_FD2 = ["Utah", "Georgia", "Indiana", "Wake Forest", "Notre Dame", "Miami", "Texas Tech", "Texas", "Tennessee", "Boise State", "Alabama", "BYU"];
const GEM_SB = ["Utah", "Georgia", "Wake Forest", "Notre Dame", "Tennessee", "Texas", "Indiana", "Miami", "Texas Tech", "Alabama", "BYU", "Boise State"];
const GPT_SB = ["Utah", "Georgia", "Wake Forest", "Notre Dame", "Tennessee", "Indiana", "Texas", "Miami", "Texas Tech", "BYU", "Iowa", "Alabama"];
const CL_SB = ["Utah", "Georgia", "Notre Dame", "Indiana", "Wake Forest", "Miami", "Texas Tech", "Boise State", "Tennessee", "BYU", "UTSA", "Iowa"];

// ---------------- the labels ----------------
// 16:9: pills right of the panned subject (y 20 over two coaches), stamps high, the model's tag top left, the chips at y 10
type Lab = { kind: Item["kind"]; text: string; sub?: string; cue?: Cue; y: number; x?: number; size?: number; bg?: string };
const pill = (text: string, sub: string, cue: Cue = 0, size = 96): Lab => ({ kind: "pill", text, sub, cue, y: 40, x: 73, size });
const over = (text: string, sub: string, cue: Cue = 0, size = 76): Lab => ({ kind: "pill", text, sub, cue, y: 20, x: 73, size });
const stamp = (text: string, cue: Cue, size = 130, bg = RED): Lab => ({ kind: "stamp", text, cue, y: 18, size, bg });
const tag = (t: Town, extra = ""): Lab => ({ kind: "tag", text: TOWN[t].name + extra, y: 7, bg: AI_COL[t] });
const FOUR: Lab = { kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", y: 10 };

// ---------------- the shots ----------------
/** a shot moved over, out of the Subscribe card's way */
const asideOf = (p: Pic, dx = 0.5): Pic => (seg) => { const sp = p(seg); return (s, f) => aside(sp(s, f), dx); };
type Row = [number, Cue, Pic, ...Lab[]];
const ROWS: Row[] = [
  // 0 hook
  [0, 0, C(DEB, "neutral", "missed", ["missed", "dazed"]), pill("9-3", "Alabama, left out", "9-3", 104)],
  [0, "so", TURN, FOUR],
  [0, ["alabama", 2], C(DEB, "stern", "5"), pill("5 OF 60", "brackets", "5", 96)],
  [1, 0, SC("hook", "1 RULE CHANGED", GOLD, ["ALABAMA IN:", "10 OF 12"], [["10", 1], "12"])],
  [2, 0, C(FAN, "stern", "robbed"), stamp("ROBBED?", 0, 150, BAMA)],
  [2, "it", D(["set", "smile", "set", "smile"], "rule")],
  [3, 0, D(["set", "smile", "set", "smile"], "tested")],
  [3, "people", PG("blame", "WHAT PEOPLE BLAME", NAVY, ["THE RANKING", "THE STATS", "THE NAME"], ["ranking", "stats", "name"])],
  // the season
  [4, 0, ST(undefined)],
  [4, "alabama", C(DEB, "grin", "5"), pill("5-0", "to start", "5", 104)],
  [4, "scored", PG("first5", "FIRST 5 GAMES", BAMA, ["48, 45, 50,", "49 AND 56", "POINTS"], [], true)],
  [5, 0, CC(DEB, "set", SMART, "set", "georgia", ["Alabama", "Georgia"]), over("20-17", "Georgia won", "3", 88)],
  [5, "a", C(TEN, "grin", "tennessee", undefined, ["Alabama", "Tennessee"]), pill("26-10", "Tennessee won", "tennessee", 104)],
  [6, 0, C(DEB, "grin", "4"), pill("4 IN A ROW", "", "4", 84)],
  [7, 0, CC(DEB, "set", AUB, "set", "auburn")],
  [7, "at", C(DEB, "stern", "last"), pill("LAST GAME", "at home", "last", 84)],
  [7, ["auburn", 2], C(AUB, "grin", "won"), pill("30-23", "Auburn won", "30", 104)],
  [8, 0, PG("rank", "THE COMMITTEE", DARKB, ["11: IOWA", "12: USC", "13: ALABAMA"], [], true)],
  [8, "last", C(IA, "grin", "iowa"), pill("NO. 11", "Iowa, the last one in", "11", 104)],
  [8, "12", C(DAN, "grin", "boise"), pill("12 SEED", "Boise State", "12", 96)],
  [8, "top", PG("auto", "1 SAVED PLACE", GOLD, ["THE TOP TEAM", "FROM THE", "SMALLER", "CONFERENCES"])],
  [9, 0, CC(RIL, "stern", DEB, "stern", "usc", ["USC", "Alabama"])],
  [9, "so", PG("second", "FIRST 2 OUT", DARKB, ["1: USC", "2: ALABAMA"], ["alabama"])],
  // the setup
  [10, 0, TURN, FOUR],
  [10, "each", SC("saw", "WHAT THEY READ", NAVY, ["138 TEAMS", "EVERY SCORE", "THROUGH DEC. 5"])],
  [10, "picks", D(["smile", "set", "smile", "set"], "12")],
  [11, 0, PG("tries", "EVERY TEST", NAVY, ["4 AI MODELS", "3 TRIES EACH", "12 BRACKETS"], ["3", "12"])],
  // test 1
  [12, 0, SC("t1", "TEST 1", GOLD, ["THE", "RANKING"])],
  [12, "models", D(["set", "smile", "set", "smile"], "committee")],
  [12, "rankings", PG("t1b", "THEY SAW", NAVY, ["THE RANKINGS", "THE SEEDS", "FREE TO DISAGREE"], ["seeds", "free"], true)],
  [13, 0, C(DEB, "dazed", "0"), pill("0 OF 12", "rankings shown", "0", 96)],
  [14, 0, D(["set", "stern", "set", "stern"], "noticed")],
  [14, "all", PG("ffo", "ALABAMA", BAMA, ["IN: 0 OF 12", "FIRST 4 OUT:", "12 OF 12"], [["12", 1]])],
  [15, 0, C(RIL, "grin", "usc"), tag("gpt", ", TRY 1")],
  [15, "it", PG("gptu", "GPT ON ALABAMA", TOWN.gpt.col, ["\"LACKS USC'S", "WINNING", "RÉSUMÉ\""])],
  [16, 0, H("grok", "stern", "first"), tag("grok", ", TRY 1")],
  [16, "very", C(DEB, "dazed", "first"), pill("FIRST OUT", "next in line", "first", 88)],
  [16, "lost", PG("grok1", "GROK ON ALABAMA", TOWN.grok.col, ["\"LOST TO GEORGIA", "AND TENNESSEE;", "INCONSISTENT", "PERFORMANCE.\""], [], true)],
  [17, 0, C(FAN, "stern", "fair")],
  [17, "the", D(["neutral", "set", "neutral", "set"], "copied"), over("NO. 13", "they could see it", "13", 80)],
  // test 2
  [18, 0, SC("t2", "TEST 2", GOLD, ["NO", "RANKINGS"])],
  [18, "no", PG("nopoll", "WHAT THEY GOT", NAVY, ["NO POLLS", "NO COMMITTEE LIST", "EVERY GAME", "EVERY SCHEDULE"], ["polls", "committee", "games", "schedule"], true)],
  [19, 0, C(DEB, "stern", "1"), pill("1 OF 12", "no rankings", "1", 96)],
  [20, 0, H("claude", "smile", "third"), tag("claude", ", TRY 3")],
  [20, "it", RW("clnr", "CLAUDE, TRY 3", TOWN.claude.col, CL_NR3, 8, 12, [11], "11")],
  [21, 0, PG("cq", "CLAUDE'S REASON", TOWN.claude.col, ["\"9-3 WITH A", "STRONG SCHEDULE,", "BUT THREE", "LOSSES...\""], [], true)],
  [21, "including", C(AUB, "grin", "auburn"), pill("30-23", "the late loss", "defeat", 104)],
  [22, 0, C(DEB, "dazed", "in")],
  [23, 0, D(["set", "stern", "stern", "stern"], "losses")],
  [23, "gemini", H("gemini", "stern", "three"), tag("gemini")],
  [23, "home", PG("gq", "GEMINI", TOWN.gemini.col, ["\"THREE LOSSES", "INCLUDING HOME", "DEFEAT TO", "AUBURN\""], [], true)],
  [23, "grok", PG("grq", "GROK", TOWN.grok.col, ["\"SWEPT BY", "GEORGIA,", "TENNESSEE", "AND AUBURN\""], ["swept", "georgia", "tennessee", ["auburn", 2]], true)],
  [24, 0, H("grok", "smile", "smaller"), tag("grok", ", TRY 1")],
  [24, "it", RW("grnr", "GROK, TRY 1", TOWN.grok.col, GROK_NR, 6, 10, [6, 7, 9, 10], "liberty")],
  [24, "alabama", C(DEB, "dazed", "first"), pill("FIRST OUT", "again", "first", 88)],
  [25, 0, C(SARK, "grin", "texas", undefined, ["Texas", "Alabama"]), pill("10-3", "Texas, in", "texas", 104)],
  [25, "but", PG("txl", "TEXAS", TEX, ["3 LOSSES", "1 IN THE SEC", "TITLE GAME"], [], true)],
  [25, "and", PG("wins", "BEAT WINNING TEAMS", DARKB, ["TEXAS: 7", "ALABAMA: 3"], ["7", "alabama"], true)],
  [26, 0, C(FAN, "set", "whole")],
  [26, "because", C(DEB, "grin", "badly")],
  [27, 0, SC("margin", "AVERAGE GAME", BAMA, ["ALABAMA", "BY 17.4"], ["17"])],
  [27, "that's", PG("better", "BETTER THAN", BAMA, ["TEXAS, TENNESSEE", "BYU, TEXAS TECH", "IOWA, BOISE STATE"], ["texas", "byu", "iowa"], true)],
  [27, "and", CC(TEN, "grin", IA, "grin", "6", ["Tennessee", "Iowa"]), over("ALL 6 IN", "Alabama out", "6", 80)],
  // test 3
  [28, 0, SC("t3", "TEST 3", GOLD, ["EVERY", "STAT"])],
  [28, "points", PG("stats", "THEY GOT IT ALL", NAVY, ["POINTS BY QUARTER", "YARDS", "TURNOVERS", "10 SEASONS"], ["points", "yards", "turnovers", "10"], true)],
  [29, 0, C(DEB, "smile", "3"), pill("3 OF 12", "every stat", "3", 96)],
  [30, 0, PG("who3", "PICKED ALABAMA", BAMA, ["CLAUDE: 2", "GROK: 1"], ["claude", "grok"])],
  [30, "for", RW("clfd", "CLAUDE, TRY 2", TOWN.claude.col, CL_FD2, 8, 12, [11], "margin")],
  [31, 0, H("claude", "stern", "stats"), tag("claude", ", TRY 1")],
  [31, "claude", CC(DEB, "stern", TEN, "grin", "tennessee", ["Alabama", "Tennessee"])],
  [31, "tennessee's", PG("def", "POINTS ALLOWED", TENN, ["TENNESSEE: 14", "ALABAMA: 18"], ["14", "18"], true)],
  [32, 0, SC("ew", "TEST 4", GOLD, ["EASY WINS", "ERASED"])],
  [32, "to", D(["set", "smile", "set", "smile"], "beat")],
  [32, "that", C(DEB, "dazed", "1"), pill("1 OF 12", "easy wins erased", "1", 96)],
  // the name
  [33, 0, C(FAN, "stern", "name"), stamp("THE NAME?", 0, 130, BAMA)],
  [34, 0, C(FAN, "neutral", "tired"), pill("TIRED?", "of Alabama", "tired", 88)],
  [34, "or", C(DEB, "grin", "credit"), pill("TOO MUCH?", "credit for the name", "credit", 80)],
  [34, "there's", D(["smile", "smile", "grin", "smile"], "check")],
  [35, 0, SC("hid", "TEST 5", GOLD, ["NAMES", "HIDDEN"], ["names"])],
  [35, "every", PG("codes", "WHAT THEY READ", NAVY, ["TEAMS: NUMBERS", "CONFERENCES:", "LETTERS"], ["number", "conference", "letter"], true)],
  [35, "alabama", PG("t208", "ALABAMA IS NOW", BAMA, ["TEAM", "208"], ["team", "208"])],
  [36, 0, D(["set", "neutral", "set", "neutral"], "anywhere")],
  [37, 0, SC("blind0", "TEAM 208", BAMA, ["IN:", "0 OF 12"], ["0"])],
  [38, 0, D(["smile", "set", "smile", "set"], "close")],
  [38, "with", C(DEB, "smile", "4"), pill("IN, OR CLOSE", "with the name on", "bracket", 72)],
  [38, "8", PG("close", "IN, OR CLOSE", BAMA, ["NAME SHOWN: 8", "NAME HIDDEN: 2"], ["8", "2"], true)],
  [39, 0, C(SMART, "smile", "georgia", undefined, ["Georgia", "Alabama"]), pill("TEAM 120", "Georgia", "120", 88)],
  [39, "it", PG("ga", "NAMES HIDDEN", "#ba0c2f", ["GEORGIA: 12", "ALABAMA: 0"], [], true)],
  [40, 0, H("gemini", "set", "small"), pill("ONLY 12", "a small test", "small", 88)],
  [40, "but", D(["set", "smile", "set", "smile"], "tired")],
  [40, "the", C(DEB, "stern", "name")],
  [41, 0, PG("sum", "ALABAMA IN", BAMA, ["RANKINGS: 0", "NO RANKINGS: 1", "EVERY STAT: 3", "NO EASY WINS: 1", "NO NAMES: 0"], [], true)],
  [41, "in", D(["set", "stern", "set", "stern"], "loss")],
  [41, "alabama", C(DEB, "stern", "5"), pill("5 OF 60", "brackets", "5", 96)],
  // the spoken reason to subscribe: the card comes up at the right (BamaLong.tsx), the slap on the word
  [42, 0, D(["smile", "grin", "smile", "grin"], "change")],
  [42, "see", asideOf(D(["grin", "smile", "grin", "smile"], "subscribe"), -1.3)],
  // the best argument
  [43, 0, C(DEB, "smile", "argument", ["good", "grin"])],
  [44, 0, CC(DEB, "smile", SMART, "smile", "sec", ["Alabama", "Georgia"]), over("SEC", "v the other 3", "sec", 100)],
  [44, "power", SC("sec", "SEC V THE OTHER 3", NAVY, ["16 GAMES", "13 WINS"], ["13"])],
  [45, 0, C(SMART, "grin", "georgia", undefined, ["Georgia", "Alabama"]), pill("1 SEED", "Georgia", "georgia", 96)],
  [45, "tennessee", C(TEN, "grin", "6", undefined, ["Tennessee", "Alabama"]), pill("6 SEED", "Tennessee", "6", 96)],
  [45, "auburn", C(AUB, "grin", "beat"), pill("8-4", "Auburn, and beat Georgia", "8-4", 104)],
  [46, 0, D(["set", "smile", "set", "smile"], "in")],
  [46, "tennessee", C(TEN, "dazed", "lost", undefined, ["Tennessee", "South Carolina"]), pill("LOST", "to 6-6 South Carolina", "lost", 96)],
  [46, "alabama", CC(DEB, "grin", SCAR, "dazed", "31", ["Alabama", "South Carolina"]), over("BY 31", "49-18", "31", 88)],
  [47, 0, C(SIT, "dazed", "ucf"), pill("LOST", "to 6-6 UCF", "ucf", 96)],
  [47, "texas", C(TT, "dazed", "cincinnati", undefined, ["Texas Tech", "Cincinnati"]), pill("LOST", "to 6-6 Cincinnati", "cincinnati", 96)],
  [47, "iowa", PG("bad", "LOST TO 6-6 TEAMS", RED, ["TENNESSEE", "BYU", "TEXAS TECH", "IOWA"], ["iowa"], true)],
  [48, 0, C(DEB, "grin", "anybody"), pill("NOT ONE", "", "anybody", 88)],
  [49, 0, CC(DEB, "set", IA, "set", "tougher", ["Alabama", "Iowa"])],
  [49, ["alabama's", 1], C(DEB, "smile", "60"), pill("60%", "opponents won", "60", 104)],
  [49, "iowa's", PG("sos", "OPPONENTS WON", NAVY, ["ALABAMA'S: 60%", "IOWA'S: 53%"], ["53"], true)],
  // the rule
  [50, 0, H("claude", "smile", "rule")],
  [50, "if", SC("rule", "THE NEW RULE", GOLD, ["AN SEC LOSS", "= 60%", "OF A LOSS"], ["sec", "60", "loss"])],
  [50, "everybody", D(["set", "neutral", "set", "neutral"], "full")],
  [51, 0, H("claude", "set", "real"), stamp("NOT A REAL RULE", "not", 100)],
  [51, "we", D(["smile", "set", "smile", "set"], "take")],
  [52, 0, C(DEB, "smile", "1.8"), pill("3 = 1.8", "losses, with the rule", "1.8", 96)],
  [52, "now", PG("math", "LOSSES THAT COUNT", BAMA, ["ALABAMA: 1.8", "IOWA: 2"], ["2"], true)],
  [53, 0, C(DEB, "grin", "10"), pill("10 OF 12", "with the rule", "10", 96)],
  [54, 0, D(["smile", "grin", "smile", "grin"], "think")],
  [54, "same", PG("same", "THE SAME TEST", NAVY, ["SAME GAMES", "NO RANKINGS", "NAMES ON", "+ 1 RULE"], ["same", "rankings", "names", ["1", 1]], true)],
  [54, ["alabama", 1], C(DEB, "grin", "10"), pill("1 TO 10", "brackets of 12", "10", 96)],
  [55, 0, H("gpt", "smile", "all"), tag("gpt"), pill("3 OF 3", "Alabama in", "3", 96)],
  [55, "without", PG("gptq", "GPT, TRY 1", TOWN.gpt.col, ["\"WITHOUT IT,", "ALABAMA WOULD", "BE OUTSIDE MY", "TWELVE.\""], [], true)],
  [56, 0, H("gpt", "set", "side"), tag("gpt", ", TRY 3")],
  [56, "every", PG("gpt8", "WHO BEAT ALABAMA", BAMA, ["GEORGIA 12-1", "TENNESSEE 10-2", "AUBURN 8-4"], [], true)],
  [57, 0, H("gemini", "smile", "all"), tag("gemini"), pill("3 OF 3", "Alabama in", "3", 96)],
  [57, "twice", RW("gemsb", "GEMINI, TRY 1", TOWN.gemini.col, GEM_SB, 8, 12, [10], "alabama")],
  [57, "over", C(IA, "dazed", "iowa", undefined, ["Iowa", "Alabama"]), pill("OUT", "Iowa", "iowa", 104)],
  [58, 0, C(DEB, "neutral", "10"), pill("10 SEED", "at best", "10", 96)],
  [58, "and", H("claude", "stern", "left"), tag("claude", ", TRY 1")],
  [58, "last", CC(IA, "set", DEB, "set", "iowa", ["Iowa", "Alabama"]), over("LAST SPOT", "Iowa or Alabama", "spot", 76)],
  [58, "took", C(IA, "grin", "iowa", undefined, ["Iowa", "Alabama"]), stamp("IOWA", 0, 150, IOWA)],
  [59, 0, D(["set", "smile", "set", "smile"], "takes")],
  [59, "you", SC("takes", "WHAT IT TAKES", GOLD, ["SEC LOSS: 0.6", "ANY OTHER: 1"], [], true)],
  [59, "and", D(["set", "stern", "set", "stern"], "nobody")],
  // the game at Texas
  [60, 0, C(DEB, "smile", "in")],
  [60, "would", ST({ kind: "page", key: "bl-st1", title: "FIRST ROUND", col: TEX, lines: ["ALABAMA", "AT TEXAS"] }, ["Texas", "Alabama"])],
  [61, 0, CC(DEB, "set", SARK, "set", "texas", ["Alabama", "Texas"]), over("12 SEED", "at Texas", "12", 80)],
  [61, ["texas", 2], PG("tex9", "ALABAMA AT TEXAS", TEX, ["TEXAS WINS", "9 OF 12"], ["9"])],
  [62, 0, H("gpt", "grin", "gpt"), tag("gpt")],
  [62, "it", C(DEB, "grin", "27", undefined, ["Alabama", "Texas"]), pill("27-24", "all 3 tries", "27", 104)],
  [62, "and", C(DICK, "grin", "losing", undefined, ["Wake Forest", "Alabama"]), pill("BY 3", "Wake Forest, next game", "next", 104)],
  [63, 0, C(DAN, "neutral", "lost", ["lost", "dazed"], ["Texas", "Boise State"]), pill("LOST BY 26", "Boise State, for real", "lost", 80)],
  // the real games
  [64, 0, ST({ kind: "page", key: "bl-st2", title: "THE REAL GAMES", col: DARKB, lines: ["BOTH SIDES", "GOT ONE"] })],
  [65, 0, C(IA, "set", "iowa", undefined, ["Iowa", "Tennessee"])],
  [65, "gemini", H("gemini", "neutral", "out"), tag("gemini")],
  [65, ["iowa", 2], CC(IA, "set", TEN, "set", "tennessee", ["Iowa", "Tennessee"]), over("AT TENNESSEE", "first round", "tennessee", 72)],
  [65, "won", C(IA, "grin", "1", undefined, ["Iowa", "Tennessee"]), pill("25-24", "Iowa won", "1", 104)],
  [66, 0, PG("tn", "TENNESSEE", TENN, ["BEAT ALABAMA", "BY 16", "LOST TO IOWA", "BY 1"], [], true)],
  [67, 0, C(DEB, "smile", "alabama", undefined, ["Alabama", "Cincinnati"])],
  [67, "beat", CC(DEB, "grin", CIN, "dazed", "37", ["Alabama", "Cincinnati"]), over("37-27", "Gasparilla Bowl", "37", 88)],
  [67, "that's", C(CIN, "grin", "same", undefined, ["Cincinnati", "Texas Tech"])],
  [67, ["beat", 2], C(TT, "dazed", "playoff", undefined, ["Texas Tech", "Cincinnati"]), pill("11-2", "Texas Tech, in the playoff", "playoff", 104)],
  // the verdict
  [68, 0, C(FAN, "stern", "robbed"), stamp("ROBBED?", 0, 150, BAMA)],
  [69, 0, C(DEB, "stern", "ranking")],
  [69, "we", D(["set", "smile", "set", "smile"], "once"), over("1 OF 12", "with no rankings", "once", 80)],
  [69, ["not", 2], PG("not", "NOT BY", NAVY, ["THE RANKING", "THE STATS", "THE NAME"], ["stats", "name"])],
  [70, 0, C(DEB, "neutral", "many"), pill("3 LOSSES", "", "many", 88)],
  [70, "and", CC(DEB, "stern", AUB, "grin", "auburn"), over("30-23", "Auburn, at home", "auburn", 88)],
  [70, "maybe", C(FAN, "set", "argument")],
  [71, 0, C(DEB, "smile", "less", ["case", "grin"])],
  [71, "10", PG("final", "ALABAMA IN", BAMA, ["A LOSS IS A LOSS:", "5 OF 60", "SEC LOSS = 60%:", "10 OF 12"], [], true)],
  [72, 0, ST(undefined)],
  [72, "should", SC("ask", "SEC LOSSES", GOLD, ["SHOULD THEY", "COUNT LESS?"], ["should", "less"])],
];
// 73: the Subscribe card comes up at the right at the end, so the desk sits left of it
ROWS.push([73, 0, CC(DEB, "smile", IA, "smile", "yes", ["Alabama", "Iowa"]), over("YES OR NO?", "", "yes", 76)], [73, ["tell", 2], C(DEB, "grin", "out")], [73, "next", asideOf(D(["grin", "smile", "grin", "smile"], "24"), -1.3)]);

const COUNT: Record<number, number> = {};
const NAMED = ROWS.map(([seg, c, pic, ...labs]) => { const k = (COUNT[seg] = (COUNT[seg] ?? 0) + 1), g = `s${seg}_${k}`; return { g, seg, f0: seg === 0 && c === 0 ? 0 : q(seg, c) - (c === 0 ? 0 : 2), spec: pic(seg), labs }; });
NAMED.forEach((r, i) => { if (i && r.f0 <= NAMED[i - 1].f0) throw new Error(`bamalong: shot ${r.g} starts before the one in front of it`); });
export const STORY = makeStory(NAMED.map((r) => [r.g, r.f0]), TOTAL, Object.fromEntries(NAMED.map((r) => [r.g, r.spec])));
/** a pill is up for at least 1.3 s where its shot is long enough (it may come up just before its word) */
export const ITEMS = (): Item[] => NAMED.flatMap((r, i) => {
  const end = NAMED[i + 1]?.f0 ?? TOTAL;
  return r.labs.map((l, k): Item => {
    const nextSame = r.labs.slice(k + 1).find((m) => m.kind === l.kind), f0 = l.cue ? q(r.seg, l.cue) : r.f0 + (l.kind === "pill" ? 2 : 0), stop = nextSame?.cue ? q(r.seg, nextSame.cue) : end;
    return { key: `${r.g}-${k}`, kind: l.kind, text: l.text, sub: l.sub || undefined, f0: Math.max(r.f0, l.kind === "pill" && (k === 0 || r.labs[k - 1].kind !== "pill") ? Math.min(f0, Math.max(r.f0 + 2, stop - 40)) : f0), f1: stop, y: l.y, x: l.x, rot: l.kind === "stamp" ? -4 : 0, bg: l.bg, fg: "#ffffff",
      size: l.kind === "stamp" ? Math.min(l.size ?? 160, 1300 / l.text.length) : l.size };
  });
}).filter((i) => i.f1 > i.f0);
export const CAPTION_MUTE: [number, number][] = [];
