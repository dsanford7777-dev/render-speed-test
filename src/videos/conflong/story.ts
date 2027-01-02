// The toughest-conference long-form's shots on the shared football set (../seclongfb). One row per shot: [segment, the word it
// starts on (0 = the segment's start), the picture, its labels]. Boards hold the saved answers and the season's scores; coaches,
// players and fans in team colours stand for the teams named. Sources, line by line: claims.md.
import { FPS, SEG_TIMES, SEGMENTS, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, board, desk, host, coach, coaches, screen, hostsInTurn, stadium, aside, Item, Spec, Vid, Expr } from "../seclongfb/kit";
import { asBoard, TOWN, Town } from "../seclongfb/bracket";
import { AI_COL, tally, Board } from "../seclongfb/paint";
import { CONF, ranking } from "./boards";

const VID: Vid = { name: "ConfLong", teams: ["Georgia", "Utah"], plain: true };
const at = (teams?: [string, string]): Vid => (teams ? { ...VID, teams } : VID);
const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
type Cue = 0 | string | [string, number];
const norm = (s: string) => s.toLowerCase().replace(/[^\w.]/g, "").replace(/\.+$/, "");
/** the frame of a cue; a word that is not in the line is a mistake here, not a silent fallback */
const q = (seg: number, c: Cue): number => {
  if (c === 0) return A(seg);
  const w = Array.isArray(c) ? c[0] : c, n = Array.isArray(c) ? c[1] : 1;
  const hits = SEGMENTS[seg].show.split(/\s+/).filter((x) => (Array.isArray(c) ? norm(x) === norm(w) : norm(x).startsWith(norm(w)))).length;
  if (hits < n) throw new Error(`conflong: "${w}" (${n}) is not in line ${seg}: ${SEGMENTS[seg].show}`);
  return Array.isArray(c) ? Wn(seg, w, n) : W(seg, c);
};

// ---------------- the pictures ----------------
const NAVY = "#1c2a4a", DARKB = "#16121a", GOLD = "#7a5a10", RED = "#d2262a", SECC = CONF["SEC"].col, B12 = CONF["Big 12"].col, B10 = CONF["Big Ten"].col, ACC = CONF["ACC"].col, MW = CONF["Mountain West"].col, PAC = CONF["Pac-12"].col;
const hs = (n: string) => `coach:${n}:headset`, ct = (t: string) => `coach@${t}:headset`, pl = (t: string, n: number, tone = "brown") => `player@${t}:${n}:${tone}`, fan = (t: string, n: number) => `fan@${t}:${n}`;
const UTAH = hs("Scalley"), SMART = hs("Smart"), SARK = hs("Sarkisian"), HEUP = hs("Heupel"), DAN = hs("Danielson"), CIG = hs("Cignetti"), DEB = hs("DeBoer"), DAY = hs("Day"), DICK = hs("Dickert"), SIT = hs("Sitake"), TECH = hs("McGuire"), FER = hs("Ferentz"), OKST = hs("Morris"), PUR = ct("Purdue");
type Pic = (seg: number) => Spec;
type Two = [string, string];
let side = 1;
const flip = () => (side = -side);
const last = (seg: number, cues: Cue[]) => (cues.length ? q(seg, cues[cues.length - 1]) : -1);
const upN = (seg: number, f: number, total: number, cues: Cue[]) => total - cues.length + cues.filter((c) => f >= q(seg, c)).length;
/** a page whose lines come up one by one on their words (fewer cues than lines: the first ones are there from the start) */
const page = (key: string, title: string, col: string, lines: string[], n: number, hi: boolean, small: boolean): Board => asBoard({ kind: "page", key: "cl-" + key + n, title, col, lines: lines.map((l, i) => (i < n ? l : "")), hi: hi && n ? [n - 1] : [], small });
const PG = (key: string, title: string, col: string, lines: string[], cues: Cue[] = [], small = false): Pic => { const d = flip(); return (seg) => (s, f) => board(VID)(s, f, page(key, title, col, lines, upN(seg, f, lines.length, cues), cues.length > 0, small), d, last(seg, cues)); };
/** the same page on the stadium's big screen */
const SC = (key: string, title: string, col: string, lines: string[], cues: Cue[] = [], small = false): Pic => (seg) => (s, f) => screen(VID)(s, f, page(key, title, col, lines, upN(seg, f, lines.length, cues), cues.length > 0, small), last(seg, cues));
/** the row with the best share of wins ("34-4") or the biggest number ("8 VOTES"); a tie marks nothing */
const topRow = (vs: string[]): number[] => { const x = vs.map((v) => { const m = v.match(/^(\d+)-(\d+)$/); return m ? +m[1] / (+m[1] + +m[2]) : parseInt(v); }), m = Math.max(...x), w = x.flatMap((y, i) => (y === m ? [i] : [])); return w.length === 1 ? w : []; };
/** rows of [label, value, colour]: the value comes up on its word */
const TA = (key: string, title: string, col: string, rows: [string, string, string][], cues: Cue[] = [], big = false, best = false): Pic => { const d = flip(); return (seg) => (s, f) => { const n = upN(seg, f, rows.length, cues), hi = best ? (n === rows.length ? topRow(rows.map((r) => r[1])) : []) : cues.length && n ? [n - 1] : [], b = tally("cl-" + key + n, title, rows.map(([l, v, c], i) => [l, i < n ? v : " ", c]), hi, col); return big ? screen(VID)(s, f, b, last(seg, cues)) : board(VID)(s, f, b, d, last(seg, cues)); }; };
/** a model's ranking of the ten conferences; places marked from their word on */
const RK = (key: string, title: string, col: string, list: string[], marks: [Cue, number[]][] = [], n = 10): Pic => { const d = flip(); return (seg) => (s, f) => board(VID)(s, f, ranking(key, title, col, list, marks.filter(([c]) => f >= q(seg, c)).slice(-1).flatMap(([, m]) => m), n), d, marks.length ? q(seg, marks[marks.length - 1][0]) : -1); };
const C = (who: string, e: Expr, kick: Cue = 0, then?: [Cue, Expr], teams?: Two): Pic => { const d = flip(); return (seg) => (s, f) => coach(at(teams))(s, f, who, d > 0 ? 6 : -6, then && f >= q(seg, then[0]) ? then[1] : e, d, kick ? q(seg, kick) : -1); };
const CC = (l: string, le: Expr, r: string, re: Expr, kick: Cue = 0, teams?: Two): Pic => { const d = flip(); return (seg) => (s, f) => coaches(at(teams))(s, f, [l, le], [r, re], d, kick ? q(seg, kick) : -1); };
const H = (t: Town, e: Expr, kick: Cue = 0): Pic => { const d = flip(); return (seg) => (s, f) => host(VID)(s, f, "ai:" + t, e, d, kick ? q(seg, kick) : -1); };
const D = (e: [Expr, Expr, Expr, Expr], kick: Cue = 0): Pic => { const d = flip(); return (seg) => (s, f) => desk(VID)(s, f, { "ai:claude": e[0], "ai:gpt": e[1], "ai:grok": e[2], "ai:gemini": e[3] }, d, kick ? q(seg, kick) : -1); };
const TURN: Pic = () => (s, f) => hostsInTurn(VID)(s, f, "set");
const ST = (teams?: Two): Pic => () => (s, f) => stadium(at(teams))(s, f);

// the saved rankings shown (first tries: conf-toughest-1 for Claude, conf-toughest-1b for the others; Grok's and Gemini's are the same)
const R_CL = ["SEC", "Big 12", "Big Ten", "ACC", "Mountain West", "American", "Pac-12", "Sun Belt", "MAC", "Conference USA"];
const R_GPT = ["SEC", "Big 12", "Big Ten", "ACC", "Pac-12", "Mountain West", "Sun Belt", "American", "Conference USA", "MAC"];
const R_GG = ["SEC", "Big 12", "Big Ten", "ACC", "Mountain West", "American", "Pac-12", "Sun Belt", "Conference USA", "MAC"];

// ---------------- the labels ----------------
// 16:9: pills right of the panned subject (y 20 over two coaches), stamps high, the model's tag top left, the chips at y 10
type Lab = { kind: Item["kind"]; text: string; sub?: string; cue?: Cue; y: number; x?: number; size?: number; bg?: string };
const pill = (text: string, sub: string, cue: Cue = 0, size = 96): Lab => ({ kind: "pill", text, sub, cue, y: 40, x: 73, size });
const over = (text: string, sub: string, cue: Cue = 0, size = 76): Lab => ({ kind: "pill", text, sub, cue, y: 20, x: 73, size });
const stamp = (text: string, cue: Cue, size = 130, bg = RED): Lab => ({ kind: "stamp", text, cue, y: 18, size, bg });
const tag = (t: Town, extra = ""): Lab => ({ kind: "tag", text: TOWN[t].name + extra, y: 7, bg: AI_COL[t] });
const FOUR: Lab = { kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", y: 10 };

// ---------------- the shots ----------------
type Row = [number, Cue, Pic, ...Lab[]];
/** the numbers a bowl line says, so its board always shows what the line says: REC = its records in order, NUMS = its plain numbers */
const REC = (seg: number, i: number) => { const m = SEGMENTS[seg].show.match(/\d+-\d+/g) ?? []; if (!m[i]) throw new Error(`conflong: no record ${i} in line ${seg}`); return m[i]; };
const NUMS = (seg: number) => (SEGMENTS[seg].show.replace(/Big 12|Pac-12/g, "").match(/\d+/g) ?? []);
const TAIL = (seg: number, i: number) => NUMS(seg).slice(-1 - i)[0];
const ROWS: Row[] = [
  // hook
  [0, 0, CC(SMART, "stern", UTAH, "stern", "toughest"), over("TOUGHEST?", "", "toughest", 84)],
  [0, "we", TURN, FOUR],
  [0, ["all", 1], C(SMART, "grin", "sec"), pill("12 OF 12", "said the SEC", "sec", 104)],
  [1, 0, C(PUR, "neutral", "3-9", ["3-9", "stern"]), pill("3-9", "the hardest schedule", "3-9", 104)],
  [1, "and", C(PUR, "stern", "purdue"), pill("PURDUE", "not in the SEC", "purdue", 104)],
  [2, 0, D(["set", "stern", "set", "stern"], "argue")],
  [2, "then", ST(["Texas", "Iowa"])],
  [2, "sec", CC(HEUP, "stern", FER, "set", "prove", ["Tennessee", "Iowa"]), stamp("PROVE IT", "prove", 130, SECC)],
  // setup
  [3, 0, D(["smile", "set", "smile", "set"], "claude"), FOUR],
  [3, "each", SC("saw", "WHAT THEY READ", NAVY, ["901 GAMES", "138 TEAMS", "10 CONFERENCES"], ["901", "games", "conference"])],
  [3, "so", PG("before", "FOR NOW", NAVY, ["EVERY RECORD IS", "BEFORE BOWLS"], ["every", "before"])],
  [4, 0, PG("nopoll", "WHAT THEY GOT", NAVY, ["NO POLLS", "NO RANKINGS", "NO PLAYOFF", "JUST THE SCORES"], ["polls", "rankings", "playoff", "scores"], true)],
  [5, 0, PG("job", "THE JOB", NAVY, ["1 = TOUGHEST", "10 = LEAST TOUGH"], ["toughest", "least"])],
  [5, "and", H("claude", "set", "tough")],
  [5, "what", H("grok", "smile", "tough")],
  [6, 0, PG("tries", "12 RANKINGS", NAVY, ["4 AI MODELS", "3 TIMES EACH"], ["3"])],
  // the ranking
  [7, 0, RK("cl", "CLAUDE", TOWN.claude.col, R_CL, [["sec", [1]]])],
  [7, "times", RK("gg", "GROK AND GEMINI", TOWN.grok.col, R_GG, [["12", [1]], ["and", [1, 4]]])],
  [7, ["12", 3], RK("gpt", "GPT", TOWN.gpt.col, R_GPT, [[["12", 3], [1, 4]]])],
  [7, "fight", RK("fight", "THE FIGHT", RED, R_GG, [["everything", [2, 3, 5, 6, 7, 8, 9, 10]]])],
  [8, 0, H("gemini", "set", "number")],
  [8, "against", C(SMART, "smile", "31-3", ["31-3", "grin"]), pill("31-3", "SEC, outside (FBS)", "31-3", 104)],
  [9, 0, D(["set", "neutral", "set", "neutral"], "close")],
  [9, "went", TA("out", "V OUTSIDE FBS TEAMS", DARKB, [["SEC", "31-3", SECC], ["BIG 12", "24-8", B12], ["BIG TEN", "31-11", B10], ["ACC", "20-19", ACC]], ["24-8", "31-11", "acc"], false, true)],
  [10, 0, CC(SMART, "smile", HEUP, "smile", "9", ["Georgia", "Tennessee"])],
  [10, "it", PG("nine", "THE SEC", SECC, ["9 CONFERENCES", "9 WINNING", "RECORDS"], ["winning", "every"])],
  [11, 0, D(["set", "smile", "set", "smile"], "one")],
  [11, "take", PG("p4", "ONLY THESE GAMES", NAVY, ["POWER TEAMS", "V EACH OTHER"], ["power", "against"])],
  [12, 0, C(fan("Clemson", 3), "dazed", "7-12"), pill("7-12", "ACC", "7-12", 104)],
  [12, "ten", C(fan("Indiana", 4), "stern", "4-7"), pill("4-7", "Big Ten", "4-7", 104)],
  [12, ["12", 1], TA("p4rec", "POWER V POWER", DARKB, [["ACC", "7-12", ACC], ["BIG TEN", "4-7", B10], ["BIG 12", "5-7", B12], ["SEC", "13-3", SECC]], ["5-7", "sec"], false, true)],
  [13, 0, C(SARK, "grin", "winning"), pill("13-3", "the only winning record", "winning", 104)],
  [13, "case", SC("case1", "THE CASE FOR", SECC, ["THE SEC", "IS REAL"], ["real"])],
  // the case against
  [14, 0, D(["set", "stern", "set", "stern"], "against")],
  [14, "and", PG("vs", "NOW ARGUE", RED, ["AGAINST", "YOUR OWN", "NUMBER 1"])],
  [15, 0, H("gpt", "smile", "wouldn't"), tag("gpt", ", TRY 1")],
  [15, "we", PG("gptno", "GPT: CASE AGAINST", TOWN.gpt.col, ["\"THE SEC'S 45-3", "OUTSIDE RECORD...", "IS THE CLEAREST", "ARGUMENT...\""], [], true), tag("gpt", ", TRY 1")],
  [16, 0, D(["smile", "neutral", "smile", "smile"], "holes")],
  [16, "8", C(UTAH, "smile", "utah", ["utah", "grin"]), pill("8 OF 12", "named Utah", "8", 104)],
  [17, 0, C(pl("Utah", 1), "grin", "13-0"), pill("13-0", "the only unbeaten team", "13-0", 104)],
  [17, "and", CC(UTAH, "set", ct("Arkansas"), "set", "arkansas", ["Utah", "Arkansas"]), over("1 SEC GAME", "Utah v Arkansas", "arkansas")],
  [17, ["utah", 2], C(UTAH, "grin", "43", undefined, ["Utah", "Arkansas"]), pill("43-10", "Utah", "43", 104)],
  [18, 0, C(ct("Arkansas"), "dazed", "worst", undefined, ["Utah", "Arkansas"]), pill("BY 33", "worst outside loss", "worst", 100)],
  [19, 0, SC("h2", "HOLE NO. 2", RED, ["THE EASY", "WINS"])],
  [19, "sec's", C(SMART, "smile", "45-3"), pill("45-3", "SEC, every outside game", "45-3", 104)],
  [19, "gemini", H("gemini", "smile", "pointed"), tag("gemini", ", TRY 1")],
  [19, "14", TA("fcs", "SEC OUTSIDE", SECC, [["ALL", "45-3", DARKB], ["V FCS", "14-0", RED], ["V FBS", "31-3", SECC]], ["14", "fcs"])],
  [20, 0, D(["set", "smile", "set", "smile"], "everybody")],
  [20, "the", TA("fcs4", "V FCS TEAMS", DARKB, [["ACC", "17-0", ACC], ["BIG 12", "16-0", B12], ["SEC", "14-0", SECC], ["BIG TEN", "12-0", B10]])],
  [20, "all", SC("fcs59", "V FCS TEAMS", DARKB, ["59-0"], ["59"])],
  [21, 0, SC("h3", "HOLE NO. 3", RED, ["THE CLOSE", "ONES"])],
  [21, "go", C(SMART, "neutral", "5", ["5", "dazed"]), pill("5 OF 13", "won by 4 or less", "5", 104)],
  [22, 0, CC(SARK, "smile", DAY, "dazed", "ohio", ["Texas", "Ohio State"]), over("24-23", "Texas", "ohio", 96)],
  [22, "auburn", CC(ct("Auburn"), "grin", ct("Baylor"), "dazed", "baylor", ["Auburn", "Baylor"]), over("17-16", "Auburn", "baylor", 96)],
  [22, "kentucky", PG("close", "CLOSE CALLS", SECC, ["TEXAS BY 1", "AUBURN BY 1", "KENTUCKY BY 3", "OLE MISS BY 3", "VANDERBILT BY 4"], ["kentucky", "ole", "vanderbilt"], true)],
  [23, 0, TA("flip", "FLIP THOSE 5", RED, [["REAL", "13-3", SECC], ["FLIPPED", "8-8", RED]], ["13-3", "turns"])],
  [23, "to", C(ct("South Carolina"), "dazed", "close", undefined, ["South Carolina", "Clemson"]), pill("21-17", "Clemson", "lost", 104)],
  [24, 0, SC("h4", "HOLE NO. 4", RED, ["THE", "BOTTOM"])],
  [24, "arkansas", PG("bot", "ALL 4-8", SECC, ["ARKANSAS", "TEXAS A&M", "VANDERBILT"], ["arkansas", "texas", "vanderbilt"])],
  [24, "claude", H("claude", "smile", "against"), tag("claude", ", TRY 1")],
  [25, 0, C(ct("Vanderbilt"), "neutral", "losing"), pill("4 TEAMS", "with losing records", "losing", 96)],
  [25, "against", C(ct("Vanderbilt"), "smile", "7-1", ["7-1", "grin"]), pill("7-1", "SEC losers, outside", "7-1", 104)],
  [26, 0, C(ct("Rutgers"), "neutral", "3-6", ["3-6", "dazed"]), pill("3-6", "Big Ten losers, outside", "3-6", 104)],
  [27, 0, CC(ct("Texas A&M"), "grin", ct("Arizona State"), "dazed", "28", ["Texas A&M", "Arizona State"]), over("48-20", "4-8 Texas A&M", "28", 96)],
  [27, "so", SC("botok", "THE SEC'S BOTTOM", SECC, ["NOT THE", "PROBLEM"], ["problem"])],
  // number 2
  [28, 0, RK("two", "WHO'S NUMBER 2?", RED, R_GG, [["2", [2, 3]]])],
  [29, 0, TA("two12", "NUMBER 2", DARKB, [["BIG 12", "8 VOTES", B12], ["BIG TEN", "4 VOTES", B10]], ["8", "4"], false, true)],
  [30, 0, C(UTAH, "smile", "13-0"), pill("13-0", "Utah", "13-0", 104)],
  [30, "tech", C(TECH, "smile", "11-2"), pill("11-2", "Texas Tech", "11-2", 104)],
  [30, "byu", C(SIT, "smile", "10-2"), pill("10-2", "BYU", "10-2", 104)],
  [30, "together", TA("top3", "THE TOP 3", DARKB, [["BIG 12", "34-4", B12], ["SEC", "32-6", SECC]], ["34-4", ["texas", 2]], false, true)],
  [31, 0, D(["set", "smile", "set", "smile"], "everybody")],
  [31, "14", C(FER, "smile", "half"), pill("14 OF 18", "won half or more", "14", 104)],
  [32, 0, TA("b10b12", "HEAD TO HEAD", DARKB, [["BIG TEN", "2", B10], ["BIG 12", "1", B12]], ["2"], false, true)],
  [32, "iowa", C(FER, "grin", "iowa", undefined, ["Iowa", "Iowa State"]), pill("16-13", "Iowa beat Iowa State", "beat", 104)],
  [32, "northwestern", C(ct("Northwestern"), "grin", "34", undefined, ["Northwestern", "Colorado"]), pill("41-7", "Northwestern beat Colorado", "colorado", 104)],
  [32, "oklahoma", CC(OKST, "grin", ct("Oregon"), "dazed", "oregon", ["Oklahoma State", "Oregon"]), over("39-31", "Oklahoma State", "oregon", 96)],
  [33, 0, D(["stern", "set", "stern", "set"], "help")],
  [33, "11", TA("mac", "BIG TEN WINS (FBS)", B10, [["V MAC", "11", CONF["MAC"].col], ["ALL", "31", B10]], ["11", "31"])],
  [34, 0, C(DAY, "grin", "59", undefined, ["Ohio State", "Kent State"]), pill("59-3", "Ohio State beat Kent State", "59", 104)],
  [34, "michigan", C(pl("Michigan", 16, "tan"), "stern", "13", undefined, ["Michigan", "Western Michigan"]), pill("13-12", "Michigan, just", "13", 104)],
  [34, "rutgers", C(ct("Rutgers"), "dazed", "umass", undefined, ["Rutgers", "Massachusetts"]), pill("37-21", "UMass beat Rutgers", "lost", 104)],
  [35, 0, H("claude", "smile", "word"), tag("claude", ", TRY 1")],
  [35, "11-1", PG("pads", "CLAUDE ON THE MAC", TOWN.claude.col, ["\"...11-1 VS MAC", "PADS IT\""], ["pads"]), tag("claude", ", TRY 1")],
  [36, 0, C(CIG, "stern", "ten"), pill("20-10", "Big Ten without the MAC", "20-10", 104)],
  [36, "12", TA("nomac", "WITHOUT THE MAC", DARKB, [["BIG TEN", "20-10", B10], ["BIG 12", "22-8", B12]], ["is"], false, true)],
  // the ACC
  [37, 0, C(fan("Clemson", 3), "grin", "acc")],
  [37, "played", TA("accb10", "ACC V BIG TEN", ACC, [["ACC", "4", ACC], ["BIG TEN", "1", B10]], ["4", "of"], false, true)],
  [38, 0, C(fan("Miami", 4), "stern", "behind"), stamp("STILL 4TH", "behind", 120, ACC)],
  [39, 0, C(ct("Clemson"), "dazed", "1-8"), pill("1-8", "ACC v SEC", "1-8", 104)],
  [40, 0, PG("accw", "WHO THE ACC BEAT", ACC, ["RUTGERS 3-9", "PURDUE 3-9", "MARYLAND 4-8", "ILLINOIS 6-6"], ["rutgers", "purdue", "maryland", "illinois"], true)],
  [40, "that's", C(ct("Maryland"), "dazed", "afraid")],
  // what tough means
  [41, 0, D(["set", "set", "set", "set"], "wrong")],
  [41, "tough", SC("three", "TOUGH MEANS...", GOLD, ["BEST TEAMS?", "DEEPEST?", "SCHEDULE?"], ["mean", "3", "all"])],
  [42, 0, CC(SMART, "stern", UTAH, "stern", "best"), over("BEST TEAMS?", "", "teams")],
  [42, "7", TA("top", "BEST AT THE TOP", DARKB, [["SEC", "7 VOTES", SECC], ["BIG 12", "5 VOTES", B12]], ["7", "5"], false, true)],
  [42, "gemini", H("gemini", "smile", "every"), tag("gemini", ", 3 OF 3")],
  [43, 0, C(CIG, "set", "bottom"), pill("DEEPEST?", "top to bottom", "top", 96)],
  [43, "this", C(SMART, "dazed", "lose")],
  [43, "got", TA("deep", "DEEPEST", DARKB, [["BIG TEN", "6 VOTES", B10], ["BIG 12", "3 VOTES", B12], ["SEC", "3 VOTES", SECC]], ["6", "3", ["sec", 2]], false, true)],
  [44, 0, C(CIG, "grin", "deepest"), pill("6 OF 12", "Big Ten is deepest", "half", 104)],
  [44, "same", C(ct("Rutgers"), "dazed", "number"), pill("3-6", "Big Ten losers, outside", "3-6", 104)],
  [44, ["and", 1], C(SMART, "smile", "number"), pill("0 OF 12", "Big Ten at number 1", "not", 104)],
  [44, "hey", H("claude", "smile", "subscribe"), pill("SUBSCRIBE", "if you're enjoying this", "subscribe", 96)],
  [44, "our", CC(ct("Alabama"), "stern", ct("Michigan"), "stern", "greatest", ["Alabama", "Michigan"]), over("16 COACHES", "the coach or the school?", "16", 84)],
  [45, 0, SC("sched", "WHICH TEAM?", GOLD, ["HARDEST", "SCHEDULE"], ["hardest", "schedule"])],
  [45, "half", C(SARK, "grin", "texas"), pill("6 OF 12", "said Texas", "half", 104)],
  [46, 0, C(SARK, "smile", "10"), pill("10", "winning opponents", "10", 120)],
  [46, "nobody", PG("txopp", "TEXAS PLAYED", "#bf5700", ["GEORGIA 12-1", "UTSA 11-2", "TENNESSEE 10-2", "OHIO STATE 8-4", "+ 6 MORE"], [], true)],
  [47, 0, H("gemini", "set", "3-9"), tag("gemini", ", 3 OF 3")],
  [47, "all", C(PUR, "stern", "purdue"), pill("PURDUE", "3-9", "purdue", 104)],
  [48, 0, C(DICK, "grin", "12-1", undefined, ["Purdue", "Wake Forest"]), pill("12-1", "Wake Forest", "12-1", 104)],
  [48, "notre", PG("puropp", "PURDUE PLAYED", GOLD, ["WAKE FOREST 12-1", "NOTRE DAME 11-1", "INDIANA 11-2", "IOWA 10-2", "UCLA 10-3"], ["notre", "indiana", "iowa", "ucla"], true)],
  [48, "no", C(PUR, "dazed", "5"), pill("5", "opponents with 10 wins", "5", 120)],
  [49, 0, SC("all138", "WE CHECKED", RED, ["ALL 138", "TEAMS"], ["138"])],
  [49, "add", C(PUR, "stern", "69%"), pill("69%", "won by Purdue's opponents", "69%", 104)],
  [49, "that's", PG("sos", "OPPONENTS WON", GOLD, ["PURDUE 69%", "ARKANSAS 65%", "GEORGIA TECH 64%", "TEXAS (7TH) 63%"], ["most", "country", "7th"], true)],
  [50, 0, D(["set", "neutral", "set", "neutral"], "own")],
  [50, "leave", C(PUR, "neutral", "still", ["still", "smile"]), pill("STILL 1ST", "without its own games", "still", 100)],
  [50, "texas", C(SARK, "smile", "3rd"), pill("3RD", "Texas, without its own games", "3rd", 104)],
  [51, 0, CC(DICK, "stern", PUR, "stern", "double", ["Purdue", "Wake Forest"]), over("38-36", "Wake Forest, 2 overtimes", "double", 96)],
  // the swap
  [52, 0, ST(["Boise State", "Georgia"])],
  [52, "make", SC("sw", "THE SWAP", NAVY, ["MAKE", "SOMEBODY ELSE", "PLAY IN IT"], ["make", "else", "play"])],
  [53, 0, D(["smile", "set", "smile", "set"], "traded"), FOUR],
  [53, "utah", PG("into", "INTO THE SEC", SECC, ["UTAH", "INDIANA", "BOISE STATE"], ["utah", "indiana", "boise"])],
  [53, "georgia", PG("outof", "OUT OF THE SEC", DARKB, ["GEORGIA: BIG 12", "TEXAS: BIG TEN", "ALABAMA: PAC-12"], ["georgia", "texas", "alabama"])],
  [54, 0, SC("ten", "WE GOT", NAVY, ["10 ANSWERS", "WE CAN USE"])],
  [54, "3", CC(CIG, "smile", DAN, "smile", "32-4", ["Boise State", "Indiana"]), over("32-4", "for real", "32-4", 96)],
  [54, "in", CC(CIG, "dazed", DAN, "dazed", "27-9", ["Boise State", "Indiana"]), over("27-9", "in the SEC, on average", "27-9", 96)],
  [55, 0, CC(SARK, "smile", DEB, "grin", "34-2", ["Texas", "Alabama"]), over("30-6", "for real", "30-6", 96), over("34-2", "out of the SEC", "34-2", 96)],
  [56, 0, C(DEB, "grin", "29"), pill("29 OF 30", "titles after leaving the SEC", "29", 104)],
  [56, "joined", TA("titles", "TITLES WON", GOLD, [["LEFT SEC", "29 OF 30", DARKB], ["JOINED SEC", "5 OF 30", SECC]], ["5"])],
  [56, ["all", 1], C(UTAH, "smile", "utah"), pill("ALL 5", "were Utah", "utah", 104)],
  [57, 0, D(["set", "neutral", "set", "neutral"], "guess")],
  [57, "but", C(SMART, "smile", "hardest"), pill("SEC", "the hardest place to win", "sec", 110)],
  // the smaller conferences
  [58, 0, CC(ct("New Mexico"), "stern", DAN, "stern", "best", ["Boise State", "New Mexico"]), over("5TH PLACE", "best of the rest", "best")],
  [59, 0, TA("fifth", "BEST OF THE REST", DARKB, [["MT. WEST", "9 VOTES", MW], ["PAC-12", "3 VOTES", PAC]], ["9", "pac-12"], false, true)],
  [60, 0, H("gpt", "grin", "something"), tag("gpt", ", 3 OF 3")],
  [60, "the", C(ct("Oregon State"), "grin", "all"), pill("3-0", "Pac-12 v Mountain West", "won", 104)],
  [61, 0, C(ct("Oregon State"), "dazed", "0-12"), pill("0-12", "Pac-12 v power conferences", "0-12", 104)],
  [61, "mountain", C(ct("UNLV"), "grin", "unlv"), pill("39-31", "UNLV beat California", "unlv", 104)],
  [62, 0, TA("last", "LAST PLACE", DARKB, [["MAC", "10 VOTES", CONF["MAC"].col], ["CONF. USA", "2 VOTES", CONF["Conference USA"].col]], ["10", "2"])],
  // the real bowls (the numbers come from the lines themselves)
  [63, 0, D(["set", "smile", "set", "smile"], "said")],
  [63, "then", ST(["Texas", "Iowa"])],
  [64, 0, C(ct("Liberty"), "dazed", ["5", 2]), pill("0-5", "Conference USA", "lost", 104)],
  [64, "mac", C(ct("Toledo"), "dazed", REC(64, 0)), pill(REC(64, 0), "the MAC", REC(64, 0), 104)],
  [65, 0, CC(ct("New Mexico"), "stern", ct("Oregon State"), "stern", "rest", ["Oregon State", "New Mexico"])],
  [65, "mountain", TA("bowl5", "REAL BOWLS", DARKB, [["MT. WEST", REC(65, 0), MW], ["PAC-12", REC(65, 1), PAC]], [REC(65, 0), "pac-12"], false, true)],
  [65, "and", C(ct("UNLV"), "grin", "47", undefined, ["UNLV", "San Diego State"]), pill("47-25", "UNLV beat San Diego State", "47", 104)],
  [66, 0, C(fan("Clemson", 3), "smile", "owned")],
  [66, "in", TA("bowlacc", "REAL BOWLS", ACC, [["BIG TEN", TAIL(66, 0), B10], ["ACC", String(3 - +TAIL(66, 0)), ACC]], [["won", 1], ["won", 1]], false, true)],
  [67, 0, CC(FER, "set", UTAH, "set", "2"), over("NUMBER 2?", "", "2")],
  [67, ["big", 3], TA("bowl2", "REAL BOWLS", DARKB, [["BIG TEN", NUMS(67)[2], B10], ["BIG 12", NUMS(67)[3], B12]], [["won", 1], ["won", 2]], false, true)],
  [68, 0, C(SMART, "stern", "sec")],
  [68, "played", PG("secb10", "SEC V BIG TEN", SECC, ["KENTUCKY", "FLORIDA", "OLE MISS", "OKLAHOMA", "TENNESSEE"], [], true)],
  [68, "won", TA("secb10r", "SEC V BIG TEN", SECC, [["SEC", NUMS(68)[1], SECC], ["BIG TEN", String(5 - +NUMS(68)[1]), B10]], [["won", 1], ["of", 1]], false, true)],
  [69, 0, CC(HEUP, "set", FER, "set", "iowa", ["Tennessee", "Iowa"]), over("TENNESSEE", "v Iowa, at home", "tennessee", 66)],
  [69, ["iowa", 2], C(FER, "grin", "1", undefined, ["Tennessee", "Iowa"]), pill("25-24", "Iowa", "won", 104)],
  [70, 0, C(SARK, "smile", REC(70, 0), undefined, ["Texas", "Boise State"]), pill(REC(70, 0), "SEC, bowls and playoff", REC(70, 0), 104)],
  [70, "ten", TA("post", "REAL POSTSEASON", DARKB, [["SEC", REC(70, 0), SECC], ["BIG TEN", REC(70, 1), B10], ["BIG 12", REC(70, 2), B12], ["ACC", REC(70, 3), ACC]], [REC(70, 1), REC(70, 2), "acc"], true, true)],
  [71, 0, D(["set", "smile", "set", "smile"], "season")],
  [71, "power", TA("both", "SEC, POWER V POWER", SECC, [["SEASON", REC(71, 0), SECC], ["+ BOWLS", REC(71, 1), GOLD]], [REC(71, 0), "to"])],
  // the verdict
  [72, 0, CC(SMART, "set", CIG, "set", "toughest", ["Georgia", "Indiana"])],
  [73, 0, C(SMART, "smile", "sec", ["sec", "grin"]), pill("SEC", "best outside record", "sec", 110)],
  [73, ["12", 1], RK("v", "12 OF 12", SECC, R_GG, [["12", [1]]])],
  [74, 0, C(UTAH, "smile", "12"), pill("BIG 12", "best 3 teams", "12", 104)],
  [74, ["if", 2], C(CIG, "smile", "half"), pill("BIG TEN", "week after week", "week", 104)],
  [75, 0, C(SARK, "stern", "texas")],
  [75, ["ask", 2], C(PUR, "dazed", "purdue"), pill("PURDUE", "hardest schedule", "purdue", 100)],
];
// the last line: the Subscribe card comes up at the right at the end, so the desk sits left of it
const asideOf = (p: Pic, dx = 0.5): Pic => (seg) => { const sp = p(seg); return (s, f) => aside(sp(s, f), dx); };
ROWS.push([76, 0, D(["smile", "set", "smile", "set"], "tough")], [76, "and", CC(UTAH, "smile", CIG, "smile", "2"), over("NUMBER 2?", "", "2")], [76, "next", asideOf(D(["grin", "smile", "grin", "smile"], "coaches"), -1.3)]);
const COUNT: Record<number, number> = {};
const NAMED = ROWS.map(([seg, c, pic, ...labs]) => { const k = (COUNT[seg] = (COUNT[seg] ?? 0) + 1), g = `s${seg}_${k}`; return { g, seg, f0: seg === 0 && c === 0 ? 0 : q(seg, c) - (c === 0 ? 0 : 2), spec: pic(seg), labs }; });
NAMED.forEach((r, i) => { if (i && r.f0 <= NAMED[i - 1].f0) throw new Error(`conflong: shot ${r.g} starts before the one in front of it`); });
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
