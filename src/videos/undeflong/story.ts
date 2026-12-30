// The undefeated-champions long-form's shots on the shared football set (../seclongfb). One row per shot: [segment, the word it
// starts on (0 = the segment's start), the picture, its labels]. The boards hold the runs' own numbers (experiments/runs/
// undefeated-1a and -1b, the teams' data pack); every coach but Saban and Cignetti is a plain coach in team colours.
// Sources, line by line: claims.md.
import { FPS, SEG_TIMES, SEGMENTS, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, board, desk, host, coach, coaches, screen, hostsInTurn, stadium, aside, Item, Spec, Vid, Expr, Board } from "../seclongfb/kit";
import { asBoard, BoardSpec, TOWN, Town } from "../seclongfb/bracket";
import { AI_COL } from "../seclongfb/paint";
import { score, table, Side, Row as TRow } from "./boards";
import { line, run } from "./field";

const VID: Vid = { name: "UndefLong", teams: ["Clemson", "Miami"], plain: true };
const at = (teams?: [string, string]): Vid => (teams ? { ...VID, teams } : VID);
const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
type Cue = 0 | string | [string, number];
const norm = (s: string) => s.toLowerCase().replace(/[^\w.]/g, "").replace(/\.+$/, "");
/** the frame of a cue; a word that is not in the line is a mistake here, not a silent fallback */
const q = (seg: number, c: Cue): number => {
  if (c === 0) return A(seg);
  const w = Array.isArray(c) ? c[0] : c, n = Array.isArray(c) ? c[1] : 1;
  if (SEGMENTS[seg].show.split(/\s+/).filter((x) => (Array.isArray(c) ? norm(x) === norm(w) : norm(x).startsWith(norm(w)))).length < n) throw new Error(`undeflong: "${w}" (${n}) is not in line ${seg}`);
  return Array.isArray(c) ? Wn(seg, c[0], c[1]) : W(seg, c);
};

// ---------------- teams, coaches, colours ----------------
const NAVY = "#1c2a4a", DARKB = "#16121a", GOLD = "#7a5a10", RED = "#d2262a", ORANGE = "#c24f00", AUBN = "#002b5c", GREEN = "#1f7a3d";
type T2 = [string, string];
const MIA: Side = { team: "2001 Miami", ai: "gemini" }, LSU: Side = { team: "2019 LSU", ai: "grok" }, TEX: Side = { team: "2005 Texas", ai: "gpt" }, AUB: Side = { team: "2010 Auburn", ai: "claude" },
  CLE: Side = { team: "2018 Clemson", ai: "gpt" }, ALA: Side = { team: "2020 Alabama", ai: "claude" }, FSU: Side = { team: "2013 Florida State", ai: "grok" }, IND: Side = { team: "2025 Indiana", ai: "gemini" };
const c = (t: string) => `past:${t}`; // UndefLong.tsx dresses these: a plain coach in the team's colours, not today's coach
const cM = c("Miami"), cL = c("LSU"), cT = c("Texas"), cU = c("Auburn"), cC = c("Clemson"), cF = c("Florida State"), SAB = "coach:Saban:headset", CIG = "coach:Cignetti:headset";
const gML: T2 = ["Miami", "LSU"], gTA: T2 = ["Texas", "Auburn"], gCA: T2 = ["Clemson", "Alabama"], gFI: T2 = ["Florida State", "Indiana"], gMA: T2 = ["Miami", "Auburn"], gCI: T2 = ["Clemson", "Indiana"], gMC: T2 = ["Miami", "Clemson"];

// ---------------- the pictures ----------------
type Pic = (seg: number) => Spec;
const upto = (key: string, title: string, col: string, lines: string[], n: number, hi = true, small = false): BoardSpec =>
  ({ kind: "page", key: "ul-" + key + n, title, col, lines: lines.map((l, i) => (i < n ? l : "")), hi: hi && n ? [n - 1] : [], small });
const shown = (seg: number, f: number, lines: unknown[], cues: Cue[]) => lines.length - cues.length + cues.filter((x) => f >= q(seg, x)).length;
let side = 1;
const flip = () => (side = -side);
const lastCue = (seg: number, cues: Cue[]) => (cues.length ? q(seg, cues[cues.length - 1]) : -1);
/** a page whose lines come up one by one on their words (`cues` shorter than `lines`: the rest is there from the start) */
const PG = (key: string, title: string, col: string, lines: string[], cues: Cue[] = [], small = false): Pic => { const d = flip(); return (seg) => (s, f) => board(VID)(s, f, asBoard(upto(key, title, col, lines, shown(seg, f, lines, cues), cues.length > 0, small)), d, lastCue(seg, cues)); };
/** the same page on the stadium's big screen */
const SC = (key: string, title: string, col: string, lines: string[], cues: Cue[] = [], small = false): Pic => (seg) => (s, f) => screen(VID)(s, f, asBoard(upto(key, title, col, lines, shown(seg, f, lines, cues), cues.length > 0, small)), lastCue(seg, cues));
/** a score board; `st`: what it shows from each cue on: [cue, points, the note, the row marked] */
type Sc = [Cue, [number, number] | null, string, number];
const scoreAt = (seg: number, f: number, a: Side, b: Side, title: string, st: Sc[]): Board => { const [, p, n, h] = st.filter((x, i) => !i || f >= q(seg, x[0])).pop()!; return score(a, b, p, n, h, title); };
const SB = (a: Side, b: Side, title: string, ...st: Sc[]): Pic => { const d = flip(); return (seg) => (s, f) => board(VID)(s, f, scoreAt(seg, f, a, b, title, st), d, st.length > 1 || st[0][0] !== 0 ? q(seg, st[st.length - 1][0]) : -1); };
const SBS = (a: Side, b: Side, title: string, ...st: Sc[]): Pic => (seg) => (s, f) => screen(VID)(s, f, scoreAt(seg, f, a, b, title, st), st.length > 1 ? q(seg, st[st.length - 1][0]) : -1);
/** a table of teams; its last rows come up on `cues`; `hi`: teams marked from `kick` on */
const TB = (title: string, col: string, rs: TRow[], cues: Cue[] = [], hi: string[] = [], kick: Cue = 0): Pic => { const d = flip(); return (seg) => (s, f) => { const n = shown(seg, f, rs, cues);
  return board(VID)(s, f, table(title, rs.map((r, i) => (i < n ? r : { team: "" })), cues.length ? (n ? [rs[n - 1].team] : []) : f >= q(seg, kick) ? hi : [], col), d, cues.length ? lastCue(seg, cues) : kick ? q(seg, kick) : -1); }; };
const C = (who: string, e: Expr, teams: T2, kick: Cue = 0, then?: [Cue, Expr]): Pic => { const d = flip(); return (seg) => (s, f) => coach(at(teams))(s, f, who, d > 0 ? 6 : -6, then && f >= q(seg, then[0]) ? then[1] : e, d, kick ? q(seg, kick) : -1); };
const CC = (l: string, le: Expr, r: string, re: Expr, teams: T2, kick: Cue = 0): Pic => { const d = flip(); return (seg) => (s, f) => coaches(at(teams))(s, f, [l, le], [r, re], d, kick ? q(seg, kick) : -1); };
const H = (t: Town, e: Expr, kick: Cue = 0): Pic => { const d = flip(); return (seg) => (s, f) => host(VID)(s, f, "ai:" + t, e, d, kick ? q(seg, kick) : -1); };
const D = (e: [Expr, Expr, Expr, Expr], kick: Cue = 0): Pic => { const d = flip(); return (seg) => (s, f) => desk(VID)(s, f, { "ai:claude": e[0], "ai:gpt": e[1], "ai:grok": e[2], "ai:gemini": e[3] }, d, kick ? q(seg, kick) : -1); };
const TURN: Pic = () => (s, f) => hostsInTurn(VID)(s, f, "set");
const ST = (teams: T2, b?: Board): Pic => () => (s, f) => stadium(at(teams))(s, f, b);
/** players at the line on a yard line; a runner with the ball from a yard line */
const LN = (a: string, b: string, yard: number, ex: [Expr, Expr] = ["stern", "stern"], kick: Cue = 0): Pic => { const d = flip(); return (seg) => (s, f) => line(at([a, b]))(s, f, a, b, yard, ex, d, kick ? q(seg, kick) : -1); };
/** the big screen in the back shows this score */
const SCR = (p: Pic, b: Board): Pic => (seg) => { const sp = p(seg); return (s, f) => ({ ...sp(s, f), board: b }); };
const RN = (a: string, num: number, b: string, y0: number, kick: Cue = 0): Pic => (seg) => (s, f) => run(at([a, b]))(s, f, a, num, b, y0, kick ? q(seg, kick) : -1);

// ---------------- the numbers shown (data-pack.md; the 2,000 brackets without models: check_video_undeflong.py) ----------------
const REC: TRow[] = [["Miami", "12-0"], ["LSU", "15-0"], ["Texas", "13-0"], ["Auburn", "14-0"], ["Clemson", "15-0"], ["Alabama", "13-0"], ["Florida State", "14-0"], ["Indiana", "16-0"]].map(([team, v]) => ({ team, v }));
const OFF: TRow[] = [["Texas", "+27.1"], ["Florida State", "+25.5"], ["LSU", "+24.9"], ["Alabama", "+22.4"], ["Miami", "+20.7"], ["Indiana", "+19.5"], ["Clemson", "+18.2"], ["Auburn", "+17.6"]].map(([team, v]) => ({ team, v }));
const DEF: TRow[] = [["Clemson", "+19.5"], ["Miami", "+16.9"], ["Indiana", "+16.5"], ["Florida State", "+15.9"], ["Texas", "+13.3"], ["Alabama", "+12.0"], ["LSU", "+10.1"], ["Auburn", "+8.1"]].map(([team, v]) => ({ team, v }));
const LAST: TRow[] = [["Auburn", "1,071"], ["Alabama", "216"], ["LSU", "181"], ["Clemson", "165"], ["Indiana", "163"], ["Miami", "104"], ["Texas", "71"], ["Florida State", "29"]].map(([team, v]) => ({ team, v }));
const COACH: TRow[] = [["Auburn", "claude"], ["Alabama", "claude"], ["Texas", "gpt"], ["Clemson", "gpt"], ["LSU", "grok"], ["Florida State", "grok"], ["Miami", "gemini"], ["Indiana", "gemini"]].map(([team, ai]) => ({ team, ai }));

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
const R1 = "ROUND 1", R2 = "ROUND 2", R3 = "LAST GAME";
const ROWS: Row[] = [
  // the hook
  [0, 0, TB("8 CHAMPIONS", GOLD, REC)],
  [0, "112", SC("112", "8 CHAMPIONS", GOLD, ["112 WINS", "0 LOSSES"], ["0"])],
  [0, "so", LN("Miami", "Clemson", 50, ["stern", "stern"], "play")],
  [0, "losers", C(cC, "dazed", gMC, "losers"), pill("LOSERS", "keep playing", "losers", 88)],
  [1, 0, TURN, FOUR],
  [1, "which", D(["set", "smile", "set", "smile"], "3")],
  [1, "every", C(cU, "dazed", gTA, "auburn"), pill("12 OF 12", "picked Auburn", "auburn", 96)],
  [2, 0, C(cU, "grin", gMA, "wasn't"), stamp("NOT AUBURN", 0, 120, AUBN)],
  // the four games and the rule
  [3, 0, ST(gML)],
  [3, "2001", SB(MIA, LSU, "GAME 1", [0, null, "MIAMI V LSU", -1])],
  [3, "2005", SB(TEX, AUB, "GAME 2", [0, null, "TEXAS V AUBURN", -1])],
  [4, 0, SB(CLE, ALA, "GAME 3", [0, null, "CLEMSON V ALABAMA", -1])],
  [4, "2013", SB(FSU, IND, "GAME 4", [0, null, "FSU V INDIANA", -1])],
  [5, 0, D(["smile", "grin", "smile", "grin"], "best")],
  [5, "we", C(cM, "set", gMC, "other", ["1", "stern"])],
  [5, ["weakest", 1], SC("weak", "WE WANT", RED, ["THE WEAKEST", "UNDEFEATED", "CHAMPION"], [])],
  [6, 0, PG("rule", "THE RULES", NAVY, ["WIN: GO HOME", "LOSE: PLAY", "ANOTHER LOSER"], ["win", "lose", "another"], true)],
  [6, "and", C(cC, "dazed", gMC, "3"), pill("0-3", "the weakest", "3", 120)],
  // how it works
  [7, 0, LN("Texas", "Auburn", 40, ["stern", "stern"], "simulation")],
  [7, "field", PG("sim", "THE SIMULATION", NAVY, ["REAL SEASON STATS", "NEUTRAL FIELD", "TODAY'S RULES"], ["neutral", "today's"], true)],
  [8, 0, C(SAB, "set", gCA, "own")],
  [8, "how", PG("o", "OFFENSE", GREEN, ["POINTS YOU SCORED", "V. WHAT THEY", "USUALLY ALLOW"], [], true)],
  [8, ["how", 2], PG("d", "DEFENSE", RED, ["POINTS YOU ALLOWED", "V. WHAT THEY", "USUALLY SCORE"], [], true)],
  [9, 0, TB("OFFENSE", GREEN, OFF, [], ["Texas"], "texas")],
  [9, "27", C(cT, "grin", gTA, "27"), pill("+27", "points a game", "27", 120)],
  [9, "and", TB("DEFENSE", RED, DEF, [], ["Clemson"], "clemson")],
  [9, "more", LN("Clemson", "Alabama", 45, ["stern", "stern"], "19"), pill("+19", "points a game", "19", 120)],
  [10, 0, C(cC, "grin", gCA, "remember"), pill("REMEMBER", "2018 Clemson", 0, 84)],
  [11, 0, D(["smile", "set", "smile", "set"], "coaches")],
  [11, "claude", TB("THE COACHES", DARKB, COACH, ["claude", ["claude", 1], "gpt", ["gpt", 1], "grok", ["grok", 1], "gemini", ["gemini", 1]])],
  [12, 0, H("claude", "set", "drives"), pill("DRIVES", "run, pass or both", "drives", 88)],
  [12, ["they", 2], H("gemini", "smile", "tempo"), pill("TEMPO", "fast or slow", "tempo", 88)],
  [12, ["they", 3], LN("LSU", "Miami", 55, ["stern", "stern"], "defense"), pill("DEFENSE", "what to look for", "defense", 80)],
  [12, "and", PG("dec", "THEY DECIDE", NAVY, ["EVERY 4TH DOWN", "EVERY 2-POINT TRY"], ["fourth", "two"], true)],
  // the picks
  [13, 0, D(["set", "neutral", "set", "neutral"], "picks")],
  [13, "and", PG("tries", "THE PICKS", NAVY, ["4 AI MODELS", "3 TRIES EACH", "12 ANSWERS"], ["3", "12"])],
  [14, 0, D(["stern", "set", "stern", "set"], "couldn't")],
  [14, "lsu", C(cL, "grin", gML, "6"), pill("6 VOTES", "LSU, best team", "6", 96)],
  [14, "florida", TB("BEST TEAM", GOLD, [{ team: "LSU", v: "6" }, { team: "Florida State", v: "3" }, { team: "Texas", v: "1" }, { team: "Miami", v: "1" }, { team: "Clemson", v: "1" }], ["texas", "miami", "clemson"])],
  [15, 0, TURN, FOUR],
  [15, "auburn", C(cU, "dazed", gTA, "12"), pill("12 OF 12", "weakest: Auburn", "12", 96)],
  [16, 0, C("fan@Auburn:3", "stern", gTA)],
  [16, "of", TB("OFFENSE", GREEN, OFF, [], ["Auburn"], "auburn")],
  [16, ["and", 2], TB("DEFENSE", RED, DEF, [], ["Auburn"])],
  [17, 0, C(cU, "smile", ["Auburn", "Alabama"], "7"), pill("7 OF 14", "wins by 8 or less", "7", 96)],
  [17, "beat", TB("AUBURN BEAT", AUBN, [{ team: "Clemson", v: "BY 3" }, { team: "Kentucky", v: "BY 3" }, { team: "Alabama", v: "BY 1" }], ["kentucky", "alabama"])],
  [18, 0, H("gpt", "set"), tag("gpt", ", TRY 3")],
  [18, "relied", PG("gptq", "GPT ON AUBURN", TOWN.gpt.col, ["\"EXTRAORDINARY", "QUARTERBACK", "HEROICS AND", "SEVERAL CLOSE", "GAMES\""], [], true)],
  [18, "that", C("player@Auburn:2:helmet:brown", "grin", gTA, "cam"), pill("NO. 2", "Cam Newton", "cam", 104)],
  [19, 0, H("gpt", "smile", "path"), tag("gpt", ", TRY 1")],
  [19, "auburn", TB("AUBURN LOSES TO", TOWN.gpt.col, [{ team: "Texas", v: "ROUND 1" }, { team: "Miami", v: "ROUND 2" }, { team: "Indiana", v: "ROUND 3" }], ["texas", "miami", "indiana"])],
  // round 1: Texas and Auburn
  [20, 0, ST(gTA, score(TEX, AUB, null, "TEXAS V AUBURN", -1, R1))],
  [20, "and", CC(cT, "set", cU, "set", gTA)],
  [20, ["and", 2], LN("Texas", "Auburn", 50, ["stern", "stern"], "exactly")],
  [21, 0, C(cT, "set", gTA), tag("gpt")],
  [21, "it", RN("Texas", 10, "Auburn", 40, "7"), pill("7 TOUCHDOWNS", "on 8 drives", "7", 72)],
  [21, "only", PG("tex", "TEXAS", "#bf5700", ["DRIVES: 8", "TOUCHDOWNS: 7", "TURNOVERS: 1"], ["1"], true)],
  [22, 0, C(cU, "stern", gTA, "swinging"), tag("claude")],
  [22, "fourth", LN("Auburn", "Texas", 60, ["stern", "stern"], "5"), pill("4 OF 5", "on fourth down", "made", 104)],
  [22, "just", C(cU, "dazed", gTA)],
  [22, "texas", SB(TEX, AUB, R1, [0, [49, 30], "FINAL", 0])],
  [23, 0, C(cU, "neutral", gTA, "1"), pill("1 LOSS", "2 to go", "1", 104)],
  // Miami and LSU
  [24, 0, SB(MIA, LSU, R1, [0, null, "MIAMI V LSU", -1])],
  [24, "gemini", PG("gemq", "GEMINI ON MIAMI", TOWN.gemini.col, ["\"ARGUABLY THE", "GREATEST COLLEGE", "DEFENSE EVER\""], [], true)],
  [24, "then", C(cM, "stern", gML, "coach"), tag("gemini")],
  [24, "joe", C("player@LSU:9:helmet:fair", "grin", gML, "burrow"), pill("NO. 9", "Joe Burrow", "burrow", 104)],
  [25, 0, RN("LSU", 22, "Miami", 45, "3"), pill("3 FOR 3", "first 3 drives", "3", 96)],
  [25, "before", C(cM, "dazed", gML, "single")],
  [25, "22", SB(MIA, LSU, R1, [0, [0, 22], "SECOND QUARTER", 1])],
  [26, 0, RN("Miami", 28, "LSU", 40, "came")],
  [26, "late", SB(MIA, LSU, R1, [0, [24, 28], "LATE 3RD QUARTER", 0])],
  [27, 0, SCR(LN("Miami", "LSU", 94, ["stern", "stern"], "goal"), score(MIA, LSU, [24, 28], "4TH QUARTER", 1, "ROUND 1")), pill("4TH AND GOAL", "1 yard out", "goal", 72)],
  [27, "gemini", H("gemini", "stern", "went"), stamp("GO FOR IT", "went", 120, AI_COL.gemini)],
  [28, 0, C(cL, "grin", gML, "stopped"), stamp("STOPPED", 0, 140)],
  [29, 0, SCR(LN("LSU", "Miami", 6, ["stern", "stern"], "1"), score(MIA, LSU, [24, 28], "4TH QUARTER", 1, "ROUND 1"))],
  [29, "grok", SCR(RN("LSU", 22, "Miami", 30, "99"), score(MIA, LSU, [24, 28], "4TH QUARTER", 1, "ROUND 1")), pill("99 YARDS", "touchdown, LSU", "99", 88)],
  [29, "it", C(cL, "stern", gML, "twice"), tag("grok"), pill("2 FOR 2", "on fourth down", "twice", 96)],
  [29, ["lsu", 3], SB(MIA, LSU, R1, [0, [24, 35], "FINAL", 1])],
  // Florida State and Indiana
  [30, 0, CC(cF, "grin", CIG, "dazed", gFI, "over"), over("FSU V INDIANA", "round 1", 0, 60)],
  [30, "grok", SB(FSU, IND, R1, [0, null, "2ND QUARTER", -1], ["29-0", [29, 0], "2ND QUARTER", 0])],
  [30, "it", RN("Florida State", 26, "Indiana", 40, "8"), pill("8 TOUCHDOWNS", "", "8", 72)],
  [30, "won", SB(FSU, IND, R1, [0, [57, 30], "FINAL", 0])],
  // Clemson and Alabama
  [31, 0, CC(cC, "set", SAB, "set", gCA), over("CLEMSON V ALABAMA", "round 1", 0, 52)],
  [31, "this", D(["stern", "set", "stern", "neutral"], "couldn't")],
  [31, "12", TB("WHO WINS?", NAVY, [{ team: "Clemson", v: "6" }, { team: "Alabama", v: "6" }], ["6", ["6", 2]])],
  [32, 0, H("claude", "smile", "clemson"), tag("claude", ", TRY 1"), pill("CLEMSON", "Claude's pick", "clemson", 88)],
  [32, ["clemson's", 1], C(cC, "grin", gCA, "best"), pill("\"THE BEST", "in this group\"", "best", 88)],
  [33, 0, C(SAB, "stern", gCA, "alabama"), tag("claude"), pill("ALABAMA", "Claude's team", "alabama", 88)],
  [34, 0, RN("Alabama", 22, "Clemson", 45, "40")],
  [34, "alabama", SB(CLE, ALA, R1, [0, [9, 40], "4TH QUARTER", 1], ["won", [15, 40], "FINAL", 1])],
  [35, 0, PG("real", "THE REAL ONE", ORANGE, ["CLEMSON 44", "ALABAMA 16"], ["28"])],
  [35, "that", C(SAB, "neutral", gCA, "different"), pill("2018", "a different team", "2018", 104)],
  [35, "but", C(cC, "dazed", gCA, "guessed")],
  // the scorecard after round 1
  [36, 0, H("gpt", "grin", "4"), tag("gpt", ", TRY 1"), pill("4 OF 4", "all the winners", "4", 104)],
  [36, "even", TB("GPT'S WINNERS", TOWN.gpt.col, [{ team: "LSU" }, { team: "Texas" }, { team: "Florida State" }, { team: "Alabama" }], [], ["Alabama"], "alabama")],
  [36, "and", C(cC, "dazed", gCA, "clemson"), tag("gpt"), pill("CLEMSON", "GPT's team", ["clemson", 2], 88)],
  [37, 0, D(["dazed", "set", "dazed", "set"], "scores")],
  [37, "on", PG("max", "FIRST TRIES", NAVY, ["BIGGEST WIN", "ANYONE CALLED:", "BY 14"], ["14"], true)],
  [37, "margins", TB("WON BY", DARKB, [{ team: "LSU", v: "11" }, { team: "Texas", v: "19" }, { team: "Alabama", v: "25" }, { team: "Florida State", v: "27" }], ["11", "19", "25", "27"])],
  [38, 0, TB("GO HOME", GREEN, [{ team: "LSU" }, { team: "Texas" }, { team: "Florida State" }, { team: "Alabama" }], ["lsu", "texas", "florida", "alabama"])],
  [38, "miami", TB("PLAY AGAIN", RED, [{ team: "Miami", x: 1 }, { team: "Auburn", x: 1 }, { team: "Indiana", x: 1 }, { team: "Clemson", x: 1 }], ["auburn", "indiana", "clemson"])],
  // round 2: Auburn and Miami
  [39, 0, SB(MIA, AUB, R2, [0, null, "MIAMI V AUBURN", -1])],
  [39, "if", C(cU, "stern", gMA, "loss"), pill("LOSS NO. 2?", "", "loss", 76)],
  [40, 0, H("claude", "set", "simple"), tag("claude")],
  [40, "auburn", LN("Auburn", "Miami", 35, ["stern", "stern"], "10")],
  [40, ["claude", 2], PG("run", "AUBURN'S PLAN", AUBN, ["RUN THE BALL", "10 DRIVES", "OUT OF 10"], [["10", 2]], true)],
  [41, 0, H("gemini", "grin", "knew"), tag("gemini")],
  [41, "told", C(cM, "stern", gMA, "look"), pill("WATCH THE RUN", "Miami's defense", "look", 68)],
  [41, "guessed", PG("key", "GEMINI GUESSED", TOWN.gemini.col, ["'RUN'", "10 TIMES,", "RIGHT 10 TIMES"], [["10", 1], ["10", 2]], true)],
  [42, 0, RN("Auburn", 28, "Miami", 45, "5"), pill("5 TOUCHDOWNS", "", "5", 72)],
  [42, "went", C(cU, "grin", gMA, "4"), pill("4 FOR 4", "on fourth down", "made", 104)],
  [43, 0, SB(MIA, AUB, R2, [0, [20, 39], "FINAL", 1])],
  [44, 0, D(["smile", "dazed", "dazed", "dazed"], "weakest")],
  [44, "just", C(cM, "dazed", gMA, "19"), pill("BY 19", "Auburn won", "19", 104)],
  [44, "with", C(cU, "grin", gMA, "home"), stamp("SAFE", "goes", 150, GREEN)],
  // the spoken reason to subscribe: the card comes up at the right (UndefLong.tsx), the slap on the word
  [45, 0, D(["smile", "set", "smile", "set"], "quick")],
  [45, "we", TURN],
  [45, "if", asideOf(D(["grin", "smile", "grin", "smile"], "subscribe"), -1.3)],
  // Clemson and Indiana
  [46, 0, SB(CLE, IND, R2, [0, null, "CLEMSON V INDIANA", -1])],
  [46, "best", C(cC, "smile", gCI, "defense"), pill("NO. 1", "defense of the 8", "defense", 104)],
  [46, "against", C(CIG, "neutral", gCI, "57"), pill("GAVE UP 57", "its last game", "57", 76)],
  [47, 0, H("gpt", "stern", "hurry"), tag("gpt")],
  [47, "fast", LN("Clemson", "Indiana", 45, ["stern", "stern"], "8"), pill("8 OF 10", "drives in a hurry", "8", 96)],
  [47, "simulation", PG("tempo", "FAST TEMPO", NAVY, ["SAVES CLOCK", "COSTS THE OFFENSE", "A LITTLE"], ["saves", "costs", "little"], true)],
  [48, 0, H("gemini", "smile", "opposite"), tag("gemini")],
  [48, "indiana", C(CIG, "smile", gCI, "slow"), pill("SLOW", "every drive", "slow", 112)],
  [49, 0, SB(CLE, IND, R2, [0, [14, 18], "LATE 2ND QUARTER", 1])],
  [49, "but", RN("Indiana", 8, "Clemson", 40, "5"), pill("5 TOUCHDOWNS", "on 10 drives", "5", 72)],
  [50, 0, C(cC, "dazed", gCI, "21"), pill("DOWN 21", "and punting", "21", 96)],
  [50, "and", RN("Indiana", 3, "Clemson", 30, "touchdown"), pill("PUNT RETURN", "touchdown", "ran", 76)],
  [50, "final", SB(CLE, IND, R2, [0, [17, 45], "FINAL", 1])],
  [51, 0, C(CIG, "grin", gCI, "home"), stamp("SAFE", "goes", 150, GREEN)],
  [51, "and", CC(cM, "stern", cC, "stern", gMC, "2")],
  [51, "2001", TB("2 TEAMS LEFT", RED, [{ team: "Miami", x: 2 }, { team: "Clemson", x: 2 }], ["2018"])],
  [52, 0, D(["dazed", "neutral", "dazed", "neutral"], "12"), over("0 OF 12", "picked either one", "12", 80)],
  [52, ["1", 2], CC(cM, "neutral", cC, "neutral", gMC, "about")],
  // the last game
  [53, 0, H("gemini", "set", "miami"), pill("MIAMI", "Gemini coaches", "miami", 104)],
  [53, "gpt", H("gpt", "set", "clemson"), pill("CLEMSON", "GPT coaches", "clemson", 88)],
  [53, "and", RN("Clemson", 9, "Miami", 40, "remember")],
  [54, 0, SBS(MIA, CLE, R3, [0, [0, 14], "FIRST HALF", 1], ["21", [7, 21], "FIRST HALF", 1], ["24", [7, 24], "FIRST HALF", 1])],
  [55, 0, RN("Miami", 28, "Clemson", 25, "75"), pill("75 YARDS", "touchdown, Miami", "75", 88)],
  [55, "clemson's", C(cC, "stern", gMC, "punted")],
  [55, ["miami", 2], RN("Miami", 5, "Clemson", 30, "all"), pill("PUNT RETURN", "touchdown, Miami", "ran", 76)],
  [56, 0, SB(MIA, CLE, R3, [0, [21, 24], "LATE 2ND QUARTER", 0])],
  [56, "and", C(cC, "dazed", gMC, "2"), pill("2 IN A ROW", "punts run back", "row", 80)],
  [57, 0, C(cC, "neutral", gMC, "half", ["scored", "grin"]), pill("UP 3", "at the half", "3", 104)],
  [57, "third", SB(MIA, CLE, R3, [0, [21, 31], "3RD QUARTER", 1])],
  [58, 0, C(cC, "stern", gMC, "last"), stamp("NO MORE POINTS", "last", 100)],
  [59, 0, SB(MIA, CLE, R3, [0, [28, 31], "3RD QUARTER", 0])],
  [59, "then", LN("Clemson", "Miami", 63, ["stern", "stern"], "drove")],
  [59, "turned", C(cC, "dazed", gMC, "over"), stamp("TURNOVER", 0, 130)],
  [59, ["miami", 3], SB(MIA, CLE, R3, [0, [28, 31], "4TH QUARTER", 0], ["tied", [31, 31], "4TH QUARTER", 0])],
  [60, 0, LN("Clemson", "Miami", 60, ["stern", "stern"], "again")],
  [60, "turned", C(cC, "dazed", gMC, "over"), stamp("TURNOVER 2", 0, 120)],
  [61, 0, SBS(MIA, CLE, R3, [0, [31, 31], "TIED", -1], ["5", [31, 31], "5 MINUTES LEFT", -1])],
  [61, "miami", C(cM, "set", gMC, "slows"), tag("gemini")],
  [62, 0, SCR(LN("Miami", "Clemson", 68, ["stern", "stern"], "fourth"), score(MIA, CLE, [31, 31], "4TH AND 4", -1, "LAST GAME")), pill("4TH AND 4", "at the 32", "fourth", 84)],
  [62, "miami", PG("fg", "KICK IT?", NAVY, ["49 YARDS", "FOR THE LEAD"], ["49", "lead"])],
  [63, 0, H("gemini", "stern", "no"), stamp("NO", "no", 160, AI_COL.gemini)],
  [63, "figured", PG("54", "GEMINI", TOWN.gemini.col, ["THE KICK: \"ONLY", "AROUND 54%\""], ["around"], true)],
  [63, "and", C(cC, "smile", gMC, "answer")],
  [63, "so", SCR(LN("Miami", "Clemson", 68, ["stern", "stern"], "went"), score(MIA, CLE, [31, 31], "4TH AND 4", -1, "LAST GAME")), stamp("GO FOR IT", "went", 120, AI_COL.gemini)],
  [64, 0, C(cM, "grin", gMC, "first"), pill("FIRST DOWN", "Miami", "first", 80)],
  [64, "and", SCR(RN("Miami", 28, "Clemson", 80, "end"), score(MIA, CLE, [31, 31], "4TH QUARTER", -1, "LAST GAME")), pill("4 SECONDS", "left", "4", 84)],
  [65, 0, SB(MIA, CLE, R3, [0, [38, 31], "FINAL", 0])],
  // the verdict
  [66, 0, TB("LOSSES", RED, [{ team: "Clemson", x: 3 }])],
  [66, "in", C(cC, "dazed", gMC, "weakest"), stamp("THE WEAKEST", "weakest", 120, ORANGE)],
  [67, 0, TB("CLEMSON GAVE UP", ORANGE, [{ team: "Alabama", v: "40" }, { team: "Indiana", v: "45" }, { team: "Miami", v: "38" }], ["40", "45", "38"])],
  [67, "even", RN("Indiana", 3, "Clemson", 40), over("2 PUNT RETURNS", "take them out", "punt", 60)],
  [67, "that's", C(cC, "neutral", gMC, "109"), pill("109 POINTS", "without the punt returns", "109", 76)],
  [68, 0, C("fan@Clemson:3", "stern", gMC, "fair")],
  [68, "or", C(cC, "neutral", gCI, "bad"), pill("3 BAD DAYS?", "", "3", 72)],
  // the check
  [69, 0, D(["smile", "set", "smile", "set"], "check")],
  [69, "we", SC("2k", "SAME BRACKET", GOLD, ["2,000", "MORE TIMES"], ["2,000"])],
  [69, "just", PG("noai", "NO AI COACHING", NAVY, ["THE RATINGS", "A BASIC PLAYBOOK"], ["ratings", "basic"], true)],
  [70, 0, TB("FINISHED LAST", DARKB, LAST, [], ["Auburn"])],
  [70, "that's", C(cU, "dazed", gMA, "half"), pill("OVER HALF", "Auburn last", "half", 84)],
  [71, 0, TB("FINISHED LAST", DARKB, LAST, [], ["Clemson"])],
  [71, "that's", C(cC, "smile", gMC, "8"), pill("8%", "Clemson last", "8", 120)],
  [72, 0, D(["smile", "smile", "smile", "smile"], "smart")],
  [72, "if", C(cU, "neutral", gMA, "auburn")],
  [72, "just", C(cC, "dazed", gMC, "happened")],
  [73, 0, SB(MIA, AUB, R2, [0, [20, 39], "FINAL", 1])],
  [73, "we", LN("Auburn", "Miami", 50, ["stern", "stern"], "2,000")],
  [73, ["auburn", 2], PG("by19", "AUBURN BY 19+", AUBN, ["20 TIMES", "OUT OF 2,000", "1 IN 100"], ["20", "times", "1"], true)],
  [74, 0, D(["set", "neutral", "set", "neutral"], "luck")],
  [74, "from", H("claude", "neutral", "can't"), stamp("CAN'T TELL", "can't", 110)],
  [74, "gpt", C(cC, "dazed", gMC, "3"), tag("gpt"), pill("0-3", "GPT's Clemson", "3", 120)],
  [74, "but", C(cT, "grin", gTA, "49"), tag("gpt"), pill("49 POINTS", "GPT's Texas", "49", 84)],
  [75, 0, C(cL, "smile", gML, "most"), pill("6 OF 12", "best team: LSU", "most", 96)],
  [75, "but", TB("FINISHED LAST", DARKB, LAST, [], ["LSU"], "181")],
  [75, "that's", TB("FINISHED LAST", DARKB, [{ team: "LSU", v: "181" }, { team: "Clemson", v: "165" }], [], ["LSU"])],
  [76, 0, CC(cL, "stern", cM, "stern", gML, "miami"), over("LSU V MIAMI", "round 1", "open", 64)],
  [76, "but", D(["smile", "set", "smile", "set"], "close")],
  [77, 0, C(cF, "grin", gFI, "florida"), pill("THE SAFEST", "Florida State", "florida", 80)],
  [77, "it", TB("FINISHED LAST", DARKB, LAST, [], ["Florida State"], "29")],
  [77, "nobody", C("fan@Florida State:3", "grin", gFI, "less")],
  // the question
  [78, 0, TB("8 CHAMPIONS", GOLD, REC)],
  [78, "which", SC("ask", "THE WEAKEST?", RED, ["WHICH", "CHAMPION?"], [])],
  [79, 0, C(cC, "neutral", gMC, "clemson"), pill("CLEMSON?", "", "clemson", 84)],
  [79, ["is", 2], C(cU, "neutral", gMA, "auburn"), pill("AUBURN?", "", "auburn", 88)],
  [79, "tell", D(["smile", "grin", "smile", "grin"], "comments")],
  [79, "and", PG("left", "NO. 9?", GOLD, ["WHICH", "UNDEFEATED", "CHAMPION DID", "WE LEAVE OUT?"], [], true)],
  // the Subscribe card comes up at the right at the end, so the desk sits left of it
  [80, 0, asideOf(D(["grin", "smile", "grin", "smile"], "heisman"), -1.3)],
];

const COUNT: Record<number, number> = {};
const NAMED = ROWS.map(([seg, c, pic, ...labs]) => { const k = (COUNT[seg] = (COUNT[seg] ?? 0) + 1), g = `s${seg}_${k}`; return { g, seg, f0: seg === 0 && c === 0 ? 0 : q(seg, c) - (c === 0 ? 0 : 2), spec: pic(seg), labs }; });
NAMED.forEach((r, i) => { if (i && r.f0 <= NAMED[i - 1].f0) throw new Error(`undeflong: shot ${r.g} starts before the one in front of it`); });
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
