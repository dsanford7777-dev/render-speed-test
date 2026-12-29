// The 24-team long-form's shots on the shared football set (../seclongfb). One row per shot: [segment, the word it starts on
// (0 = the segment's start), the picture, its labels]. The boards hold the AI models' saved answers and the season's scores;
// coaches in team colours stand for the teams named. Sources, line by line: claims.md.
import { FPS, SEG_TIMES, SEGMENTS, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, board, rows, desk, host, coach, coaches, screen, hostsInTurn, stadium, aside, Item, Spec, Vid, Expr } from "../seclongfb/kit";
import { asBoard, BoardSpec, TOWN, Town, COMMITTEE } from "../seclongfb/bracket";
import { AI_COL } from "../seclongfb/paint";

const VID: Vid = { name: "CfpLong", teams: ["Georgia", "Utah"], plain: true };
const at = (teams: [string, string]): Vid => ({ ...VID, teams });
const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
type Cue = 0 | string | [string, number];
const norm = (s: string) => s.toLowerCase().replace(/[^\w.]/g, "").replace(/\.+$/, "");
/** the frame of a cue; a word that is not in the line is a mistake here, not a silent fallback */
const q = (seg: number, c: Cue): number => {
  if (c === 0) return A(seg);
  const w = Array.isArray(c) ? c[0] : c;
  if (!SEGMENTS[seg].show.split(/\s+/).some((x) => norm(x).startsWith(norm(w)))) throw new Error(`cfplong: "${w}" is not in line ${seg}`);
  return Array.isArray(c) ? Wn(seg, c[0], c[1]) : W(seg, c);
};

// ---------------- colours and people ----------------
const NAVY = "#1c2a4a", DARKB = "#16121a", GOLD = "#7a5a10", RED = "#d2262a", TEX = "#bf5700", BOISE = "#0033a0", BAMA = "#9e1b32", GA = "#ba0c2f", UTAH = "#be0000", AUBC = "#0c2340", WAKEC = "#2c2a29", GREEN = "#1e7a3e";
const hs = (n: string) => `coach:${n}:headset`, at2 = (t: string) => `coach@${t}:headset`;
const DAN = hs("Danielson"), RIL = hs("Riley"), DEB = hs("DeBoer"), SARK = hs("Sarkisian"), SMART = hs("Smart"), DICK = hs("Dickert"), SIT = hs("Sitake"), CIG = hs("Cignetti"), DAY = hs("Day"), SCA = hs("Scalley"), FRE = hs("Freeman"),
  HEU = hs("Heupel"), FER = hs("Ferentz"), CRI = hs("Cristobal"), MCG = hs("McGuire"), ECK = "coach:Eck@New Mexico:headset", KEN = at2("Kentucky"), AUB = at2("Auburn"), ORE = at2("Oregon"), OKL = at2("Oklahoma"), ARI = at2("Arizona"), FLA = at2("Florida"), MISS = at2("Ole Miss");

// ---------------- the pictures ----------------
type Pic = (seg: number) => Spec;
/** a page whose lines come up one by one on their words (`cues` shorter than `lines`: the rest is there from the start) */
const upto = (key: string, title: string, col: string, lines: string[], n: number, hi = true, small = false): BoardSpec =>
  ({ kind: "page", key: "c24-" + key + n, title, col, lines: lines.map((l, i) => (i < n ? l : "")), hi: hi && n ? [n - 1] : [], small });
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
const RW = (key: string, title: string, col: string, list: string[], a: number, z: number, hi: number[], kick: Cue, recs?: Record<string, string>): Pic => { const d = flip(); return (seg) => (s, f) => rows(VID)(s, f, { kind: "bracket", key: "c24-" + key, title, col, rows: list, hi: f >= q(seg, kick) ? hi : [], plain: true, recs }, a, z, d, q(seg, kick)); };

/** a 24-team field: board rows a to z (row r holds seeds r and r + 12), some seeds marked */
const FD = (key: string, title: string, col: string, list: string[], a: number, z: number, hi: number[], kick: Cue = 0, bare = false): Pic => { const d = flip(); return (seg) => (s, f) => rows(VID)(s, f, { kind: "field", key: "c24-" + key, title, col, rows: list, hi: !kick || f >= q(seg, kick) ? hi : [], bare }, a, z, d, kick ? q(seg, kick) : -1); };

// the saved first tries (run cfp-24team-1; CL2 = Claude's second try); Grok's is the committee's own top 24
const CL = ["Georgia", "Utah", "Notre Dame", "Wake Forest", "Indiana", "Texas", "Tennessee", "Miami", "BYU", "Texas Tech", "Iowa", "USC", "Alabama", "Oklahoma", "UCLA", "Arizona", "Oregon", "Houston", "Ohio State", "Ole Miss", "Florida", "Washington", "Boise State", "Auburn"];
const CL2 = ["Utah", "Georgia", "Notre Dame", "Wake Forest", "Indiana", "Texas", "Miami", "Tennessee", "BYU", "Texas Tech", "Iowa", "Boise State", "Alabama", "USC", "UCLA", "Arizona", "Houston", "Oklahoma", "Ohio State", "Oregon", "Ole Miss", "Washington", "Auburn", "New Mexico"];
const GP = ["Georgia", "Utah", "Notre Dame", "Wake Forest", "Texas", "Tennessee", "Miami", "Indiana", "BYU", "Texas Tech", "Iowa", "USC", "Alabama", "Oklahoma", "UCLA", "Arizona", "Oregon", "Houston", "Florida", "Ohio State", "Boise State", "Ole Miss", "Washington", "Auburn"];
const GE = ["Georgia", "Utah", "Notre Dame", "Wake Forest", "Texas", "Tennessee", "Miami", "BYU", "Indiana", "Texas Tech", "Iowa", "USC", "Alabama", "UCLA", "Arizona", "Oklahoma", "Oregon", "Houston", "Florida", "Ohio State", "Ole Miss", "Washington", "Auburn", "Boise State"];
const GK = ["Georgia", "Utah", "Notre Dame", "Wake Forest", "Texas", "Tennessee", "Miami", "BYU", "Indiana", "Texas Tech", "Iowa", "USC", "Alabama", "Oklahoma", "UCLA", "Arizona", "Oregon", "Houston", "Florida", "Ohio State", "Ole Miss", "Washington", "Auburn", "Kentucky"];
const NUMS = Array.from({ length: 24 }, () => "");

/** the real quarterfinals: MADE-UP TEST SCORES until Jan 1 2027 (gen/script.py holds the same) */
const FIESTA = { utah: true, score: "31-27" }, PEACH = { georgia: true, score: "34-20" }, ROSE = { texas: true, score: "28-24" };

// ---------------- the labels ----------------
// 16:9: pills right of the panned subject (y 20 over two coaches), stamps high, the model's tag top left, the chips at y 10
type Lab = { kind: Item["kind"]; text: string; sub?: string; cue?: Cue; y: number; x?: number; size?: number; bg?: string };
const asideOf = (p: Pic, dx = 0.5): Pic => (seg) => { const sp = p(seg); return (s, f) => aside(sp(s, f), dx); };
const pill = (text: string, sub: string, cue: Cue = 0, size = 96): Lab => ({ kind: "pill", text, sub, cue, y: 40, x: 73, size });
const over = (text: string, sub: string, cue: Cue = 0, size = 76): Lab => ({ kind: "pill", text, sub, cue, y: 20, x: 73, size });
const stamp = (text: string, cue: Cue, size = 130, bg = RED): Lab => ({ kind: "stamp", text, cue, y: 18, size, bg });
const tag = (t: Town, extra = ""): Lab => ({ kind: "tag", text: TOWN[t].name + extra, y: 7, bg: AI_COL[t] });
const FOUR: Lab = { kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", y: 10 };

// ---------------- the shots ----------------
type Row = [number, Cue, Pic, ...Lab[]];
const ROWS: Row[] = [
  // 0 hook
  [0, 0, CC(SMART, "set", DEB, "set", "24", ["Georgia", "Alabama"]), over("12 TO 24", "teams, starting next season", "12", 88)],
  [0, "so", TURN, FOUR],
  [0, "them", ST()],
  [0, "whole", PG("hook", "THE WHOLE THING", NAVY, ["24 TEAMS", "23 GAMES", "1 CHAMPION"])],
  [1, 0, D(["smile", "grin", "smile", "grin"], "11"), over("11 PLAYOFFS", "4 AI models", "11", 76)],
  [1, "georgia", C(SMART, "grin", ["11", 2]), pill("11 OF 11", "Georgia wins it all", ["11", 2], 88)],
  ...(PEACH.georgia ? [] : [[1, "real", C(SMART, "dazed", "went"), pill("OUT", "the real Georgia", "went", 104)] as Row]),
  [2, 0, SC("extra", "THE 12 EXTRA TEAMS", DARKB, ["SEMIFINALS:", "0"], ["one"])],
  [2, "but", C(DEB, "grin", "knocked", undefined, ["Georgia", "Alabama"]), pill("3 TIMES", "Alabama beat a top 4 seed", "3", 88)],
  [3, 0, D(["set", "stern", "set", "stern"], "change")],
  [3, "who", CC(SCA, "stern", AUB, "stern", "robbed", ["Utah", "Auburn"]), stamp("ROBBED?", "robbed", 130)],
  // the format
  [4, 0, SC("fmt", "NEXT SEASON", NAVY, ["24 TEAMS"])],
  [4, "champions", PG("auto", "AUTOMATIC PLACES", GOLD, ["SEC CHAMPION", "BIG TEN CHAMPION", "BIG 12 CHAMPION", "ACC CHAMPION"], ["sec", "ten", "12", "acc"], true)],
  [4, "so", C(DAN, "smile", "smaller"), pill("+1", "top team, smaller conferences", "top", 104)],
  [4, "other", PG("rest", "THE OTHER 19", NAVY, ["THE HIGHEST", "RANKED TEAMS", "LEFT"])],
  [5, 0, FD("byes", "1 TO 8: WEEK OFF", NAVY, NUMS, 1, 8, [1, 2, 3, 4, 5, 6, 7, 8], "week")],
  [5, ["seeds", 2], FD("homes", "9 TO 16: HOME GAME", NAVY, NUMS, 1, 12, [9, 10, 11, 12, 13, 14, 15, 16], "home")],
  [5, ["seeds", 3], FD("roads", "THE 24 SEEDS", NAVY, NUMS, 5, 12, [17, 18, 19, 20, 21, 22, 23, 24], "road"), pill("ON THE ROAD", "seeds 17 to 24", "road", 66)],
  [6, 0, D(["smile", "set", "smile", "set"], "claude"), FOUR],
  [6, "each", PG("saw", "WHAT THEY READ", NAVY, ["EVERY SCORE", "THIS SEASON", "THE COMMITTEE'S", "FINAL RANKINGS"], ["score", "season", "committee's", "final"])],
  [6, "then", PG("job", "THE JOB", NAVY, ["PICK 24 TEAMS", "SEED THEM", "CALL ALL 23 GAMES"], ["picked", "teams", "called"], true)],
  [7, 0, TURN],
  [7, ["one", 2], H("grok", "dazed", "add"), tag("grok", ", TRY 3"), pill("THROWN OUT", "the bracket didn't add up", "threw", 66)],
  [7, ["that", 2], SC("eleven", "WHAT'S LEFT", NAVY, ["11", "PLAYOFFS"], ["11"])],
  [8, 0, ST()],
  [8, "every", SC("pred", "REMEMBER", RED, ["EVERY SCORE IS", "A MODEL'S PICK,", "UNLESS WE SAY", "IT'S REAL"], ["score", "a", "model's", "unless"])],
  // who gets in
  [9, 0, SC("f1", "FIGHT 1", GOLD, ["WHO", "GETS IN?"])],
  [10, 0, RW("r12", "THE COMMITTEE", DARKB, GK.slice(0, 12), 1, 11, [], 0)],
  [10, "now", D(["set", "smile", "set", "smile"], "keep")],
  [10, "usc", PG("next1", "NEXT ON THE LIST", DARKB, ["12: USC", "13: ALABAMA", "14: OKLAHOMA"], ["usc", "alabama", "oklahoma"])],
  [10, "ucla", PG("next2", "NEXT ON THE LIST", DARKB, ["15: UCLA", "16: ARIZONA", "17: OREGON"], ["ucla", "arizona", "oregon"])],
  [11, 0, CC(DAY, "neutral", FLA, "neutral", "8", ["Ohio State", "Florida"]), over("8-4", "8 teams in the top 24", "8", 104)],
  [11, "oklahoma", PG("four1", "4 LOSSES", RED, ["OKLAHOMA", "OREGON", "FLORIDA", "OHIO STATE"], ["oklahoma", "oregon", "florida", "ohio"])],
  [11, "ole", PG("four2", "4 LOSSES", RED, ["OLE MISS", "WASHINGTON", "AUBURN", "KENTUCKY"], ["ole", "washington", "auburn", "kentucky"])],
  [12, 0, CC(SMART, "grin", SARK, "grin", "sec", ["Georgia", "Texas"]), over("9 OF 24", "from the SEC", "9", 88)],
  [13, 0, D(["smile", "smile", "smile", "smile"], "20"), over("20 TEAMS", "made all 11 playoffs", "20", 88)],
  [14, 0, D(["smile", "set", "smile", "set"], "asked")],
  [14, "12", C(DEB, "dazed", "0"), pill("0 OF 11", "12-team brackets", "0", 88)],
  [14, "with", C(DEB, "grin", ["11", 2]), pill("11 OF 11", "24-team playoffs", ["11", 2], 88)],
  // the last spot
  [15, 0, SC("last", "THE LAST SPOT", GOLD, ["BOISE STATE", "OR", "KENTUCKY?"], ["boise", "or", "kentucky"])],
  [16, 0, C(KEN, "set", "24th"), pill("8-4", "Kentucky, ranked 24th", "24th", 104)],
  [16, "boise", C(DAN, "smile", "11-2"), pill("11-2", "Pac-12 champion", "11-2", 104)],
  [16, "it", PG("nolist", "BOISE STATE", BOISE, ["COMMITTEE'S", "TOP 25:", "NOT IN IT"], [], true)],
  [17, 0, PG("save", "THE RULE", GOLD, ["1 PLACE IS SAVED", "FOR THE TOP TEAM", "FROM THE SMALLER", "CONFERENCES"])],
  [17, "so", CC(DAN, "grin", KEN, "dazed", "home", ["Boise State", "Kentucky"]), over("BOISE STATE IN", "Kentucky stays home", "in", 66)],
  [18, 0, C(DAN, "grin", "10"), pill("10 OF 11", "Boise State gets in", "10", 88)],
  [18, "grok's", H("grok", "smile", "first"), tag("grok", ", TRY 1")],
  [18, "following", PG("gkrule", "GROK'S NOTE", TOWN.grok.col, ["\"FOLLOWED THE", "REAL 24-TEAM", "RULES...", "(BOISE STATE)\""], [], true)],
  [18, "then", FD("gklast", "GROK, TRY 1", TOWN.grok.col, GK, 9, 12, [24], "kentucky"), tag("grok", ", TRY 1")],
  // grok
  [19, 0, D(["smile", "smile", "smile", "smile"], "model's")],
  [19, "starting", H("grok", "grin", "no"), tag("grok"), stamp("NO CHANCES", "no", 110)],
  [20, 0, FD("gk1", "COPIED, 1 TO 24", TOWN.grok.col, GK, 1, 6, [1, 2, 3, 4, 5, 6, 13, 14, 15, 16, 17, 18], "order"), tag("grok")],
  [20, "then", PG("chalk", "BETTER SEED WINS", TOWN.grok.col, ["23 OF 23", "GAMES"], ["23"])],
  [21, 0, H("grok", "smile", "zero"), tag("grok"), pill("0", "upsets", "zero", 130)],
  [21, "georgia", CC(SMART, "grin", SIT, "dazed", "beats", ["Georgia", "BYU"]), over("31-17", "Georgia over BYU", "beats", 104)],
  [21, "why", PG("topseed", "GROK'S REASON", TOWN.grok.col, ["\"TOP SEED", "PREVAILS.\""], [], true)],
  [22, 0, H("grok", "grin", "upset"), tag("grok")],
  [22, "arizona", CC(ARI, "grin", ORE, "dazed", "over", ["Arizona", "Oregon"]), over("\"UPSET\"", "Arizona over Oregon", "over", 88)],
  [22, ["arizona", 2], PG("notup", "NOT AN UPSET", RED, ["ARIZONA: 16 SEED", "OREGON: 17 SEED", "AT ARIZONA"], ["higher", "seed", "home"], true)],
  [23, 0, C(CRI, "grin", "miami"), tag("grok")],
  [23, "acc", PG("accq", "GROK ON MIAMI", TOWN.grok.col, ["\"ACC TITLE", "GAME WINNER\""], [], true)],
  [23, "wake", CC(DICK, "grin", CRI, "dazed", "34-31", ["Wake Forest", "Miami"]), over("34-31", "Wake Forest won, for real", "34-31", 104)],
  [24, 0, CC(SMART, "set", SCA, "set", "georgia", ["Georgia", "Utah"]), over("27-24", "Grok's final: Georgia", "27", 104), tag("grok", "'S FINAL")],
  // claude
  [25, 0, H("claude", "smile", "chance"), tag("claude", ", TRY 1")],
  [25, "ohio", C(DAY, "grin", "28-24", undefined, ["Oklahoma", "Ohio State"]), pill("28-24", "19 seed Ohio State", "28-24", 104), tag("claude")],
  [26, 0, PG("clq", "CLAUDE'S REASON", TOWN.claude.col, ["\"OHIO STATE BEAT", "TEXAS AND IOWA\""], [], true), tag("claude")],
  [26, "well", CC(DAY, "grin", FER, "dazed", "iowa", ["Ohio State", "Iowa"]), over("31-14", "Ohio State v Iowa, for real", ["iowa", 2], 104)],
  [26, "but", C(SARK, "grin", "24-23", undefined, ["Ohio State", "Texas"]), pill("24-23", "Texas won, for real", "24-23", 104)],
  [27, 0, H("claude", "dazed", "3"), tag("claude"), pill("3 FOR 3", "the same mistake", "3", 88)],
  [28, 0, C(DAY, "dazed", "17"), tag("claude", ", ROUND 2"), pill("34-17", "Notre Dame wins", "17", 104)],
  [28, "claude's", CC(SMART, "grin", SCA, "dazed", "30-24", ["Georgia", "Utah"]), tag("claude", "'S FINAL"), over("30-24", "Georgia over Utah", "30-24", 104)],
  [29, 0, H("claude", "grin", "wild"), tag("claude", ", TRY 2")],
  [29, "utah", FD("cl2a", "CLAUDE, TRY 2", TOWN.claude.col, CL2, 1, 4, [1], "1"), tag("claude", ", TRY 2")],
  [29, "new", C(ECK, "grin", "in"), pill("IN", "New Mexico, the 24 seed", "in", 104)],
  [29, "boise", CC(CIG, "dazed", DAN, "grin", "won", ["Indiana", "Boise State"]), over("27-24", "Boise State at Indiana", "won", 104)],
  [30, 0, C(DAN, "dazed", "26"), pill("44-18", "Texas won the real one", "26", 104)],
  [30, "but", C(DAN, "grin", "quarterfinals"), pill("FINAL 8", "Boise State, Claude's try 2", "quarterfinals", 88)],
  [30, "furthest", PG("small", "SMALLER CONFERENCES", BOISE, ["BEST FINISH,", "ALL 11 PLAYOFFS:", "THE FINAL 8"], [], true)],
  [31, 0, C(SMART, "grin", "georgia"), stamp("GEORGIA", "georgia", 130, GA)],
  // gpt
  [32, 0, H("gpt", "smile", "3"), tag("gpt")],
  [32, "same", PG("gp3", "GPT'S 3 UPSETS", TOWN.gpt.col, ["TRY 1: SAME 3", "TRY 2: SAME 3", "TRY 3: SAME 3"], [], true)],
  [33, 0, CC(ARI, "dazed", ORE, "grin", "wins", ["Arizona", "Oregon"]), tag("gpt"), over("34-31", "Oregon at Arizona", "wins", 104)],
  [33, "texas", CC(DICK, "dazed", SARK, "grin", "knocks", ["Wake Forest", "Texas"]), tag("gpt"), over("31-28", "Texas over Wake Forest", "knocks", 104)],
  [33, "notre", CC(FRE, "grin", SCA, "dazed", "beats", ["Notre Dame", "Utah"]), tag("gpt"), over("31-28", "Notre Dame over Utah", "beats", 104)],
  [34, 0, H("gpt", "smile", "big"), tag("gpt")],
  [34, "utah", C(SCA, "stern", "13-0"), pill("13-0", "Utah, the only unbeaten", "13-0", 104)],
  [34, "gpt", PG("utl", "UTAH'S SEMIFINAL", TOWN.gpt.col, ["TRY 1: LOST BY 3", "TRY 2: LOST BY 3", "TRY 3: LOST BY 3"], ["losing", "3", "every"], true), tag("gpt")],
  [35, 0, H("gpt", "smile", "scoring"), tag("gpt")],
  [35, "stronger", PG("gpq", "GPT'S REASON", TOWN.gpt.col, ["\"STRONGER", "SCORING MARGIN\""], [], true)],
  [35, ["notre", 2], C(FRE, "grin", "313"), pill("+313", "Notre Dame's margin", "313", 104)],
  [35, "utah", C(SCA, "neutral", "239"), pill("+239", "Utah's margin", "239", 104)],
  [36, 0, CC(SMART, "grin", FRE, "dazed", "31-24", ["Georgia", "Notre Dame"]), tag("gpt", "'S FINAL"), over("31-24", "Georgia over Notre Dame", "31-24", 104)],
  [36, "gpt", H("gpt", "grin", "3"), tag("gpt"), pill("3 TIMES", "the exact same final", "3", 88)],
  // gemini
  [37, 0, H("gemini", "grin", "gemini"), tag("gemini")],
  [37, "alabama", C("fan@Alabama:3", "grin", "like")],
  [37, "wake", C(DICK, "stern", "won't")],
  [38, 0, FD("ge1", "GEMINI, TRY 1", TOWN.gemini.col, GE, 1, 4, [13], "13"), tag("gemini")],
  [38, "it", CC(DEB, "grin", DAY, "dazed", "beats", ["Alabama", "Ohio State"]), tag("gemini"), over("28-24", "Alabama over Ohio State", "beats", 104)],
  [38, "then", CC(DICK, "dazed", DEB, "grin", "31-27", ["Wake Forest", "Alabama"]), tag("gemini"), over("31-27", "Alabama at Wake Forest", "31-27", 104)],
  [39, 0, PG("tal", "GEMINI'S REASON", TOWN.gemini.col, ["\"TALENT AND", "PHYSICALITY\""], ["talent", "physicality"], true)],
  [40, 0, H("gemini", "neutral", "talent"), tag("gemini")],
  [40, "scores", PG("gave", "WHAT WE GAVE IT", NAVY, ["SCORES", "RECORDS", "RANKINGS"], ["scores", "records", "rankings"], true)],
  [40, "word", SC("notal", "THE WORD \"TALENT\"", RED, ["IN OUR DATA:", "0 TIMES"], ["once"])],
  [41, 0, C(DEB, "grin", "3", undefined, ["Wake Forest", "Alabama"]), tag("gemini"), pill("3 FOR 3", "Alabama at Wake Forest", "3", 88)],
  [41, "other", PG("same6", "THE OTHER 3 MODELS", WAKEC, ["ALABAMA AT WAKE", "WAKE FOREST WINS", "6 OF 6"], ["game", "won", ["6", 2]], true)],
  [42, 0, C(DEB, "set", "far", undefined, ["Georgia", "Alabama"])],
  [42, "texas", CC(SARK, "grin", DEB, "dazed", "beat", ["Texas", "Alabama"]), tag("gemini", ", QUARTERFINAL"), over("27-20", "Texas over Alabama", "27-20", 104)],
  [43, 0, CC(SMART, "grin", FRE, "dazed", "georgia", ["Georgia", "Notre Dame"]), tag("gemini", "'S FINAL"), over("34-24", "Georgia over Notre Dame", "10", 104)],
  [43, "we", D(["smile", "set", "smile", "set"], "argument")],
  [43, "subscribe", asideOf(D(["grin", "smile", "grin", "smile"], "tell"), -1.3), over("SUBSCRIBE", "tell us the next argument", "subscribe", 72)],
  // all 11
  [44, 0, TURN, FOUR],
  [44, "what", SC("chg", "12 MORE TEAMS", GOLD, ["WHAT", "CHANGED?"], ["change"])],
  [45, 0, SC("top", "AT THE TOP", NAVY, ["NOTHING"], ["nothing"])],
  [45, "all", PG("sf5", "44 SEMIFINAL SPOTS", NAVY, ["GEORGIA", "UTAH", "NOTRE DAME", "WAKE FOREST", "TEXAS"], ["georgia", "utah", "notre", "wake", "texas"])],
  [45, ["the", 3], RW("top5", "THE COMMITTEE", DARKB, COMMITTEE, 1, 5, [1, 2, 3, 4, 5], "top")],
  [46, 0, C(SMART, "grin", "won"), pill("44-0", "Georgia, all 11 playoffs", "won", 104)],
  [47, 0, FD("bye2", "THE WEEK OFF", GOLD, GK, 1, 8, [1, 2, 3, 4, 5, 6, 7, 8], 0)],
  [47, "teams", PG("bye3", "1ST GAME AFTER IT", GOLD, ["81 WINS", "7 LOSSES"], ["81", "7"], true)],
  [47, "course", CC(SMART, "smile", SCA, "smile", "best", ["Georgia", "Utah"]), over("AT HOME", "and the best teams", "home", 80)],
  [48, 0, FD("low0", "SEEDS 17 TO 24", RED, GK, 5, 12, [17, 18, 19, 20, 21, 22, 23, 24], "seeds")],
  [48, "88", PG("low", "ROUND 1", RED, ["88 GAMES", "9 WINS"], ["games", "won"], true)],
  [48, "every", C(ORE, "dazed", "lost"), pill("0-9", "in round 2", "lost", 104)],
  [49, 0, C(AUB, "neutral", "bad"), pill("IN 10 OF 11", "Auburn", "10", 72)],
  [49, "lost", C(AUB, "dazed", ["10", 2]), pill("0-10", "Auburn's first game", ["10", 2], 104)],
  [50, 0, CC(DEB, "dazed", AUB, "grin", "alabama", ["Alabama", "Auburn"]), over("30-23", "Auburn at Alabama, for real", "alabama", 104)],
  [50, "it", CC(SMART, "dazed", AUB, "grin", "georgia", ["Georgia", "Auburn"]), over("27-24", "Auburn at Georgia, for real", "georgia", 104)],
  [50, "no", PG("onlyl", "GEORGIA: 12-1", GA, ["THE 1 LOSS:", "AUBURN"], ["other", "georgia"], true)],
  [51, 0, D(["smile", "smile", "set", "smile"], "knew")],
  [51, "reason", PG("aubq", "GEMINI ON AUBURN", TOWN.gemini.col, ["\"SIGNATURE ROAD", "UPSETS AT GEORGIA", "AND ALABAMA\""], [], true)],
  [51, "then", C(AUB, "dazed", "against"), stamp("0 WINS", "against", 130, AUBC)],
  [52, 0, C(FLA, "dazed", "0-10"), pill("0-10", "Florida", "0-10", 104)],
  [52, "so", C(MISS, "dazed", "ole"), pill("0-10", "Ole Miss", "ole", 104)],
  [52, "that's", PG("sec3", "IN 10 PLAYOFFS EACH", RED, ["AUBURN 0-10", "FLORIDA 0-10", "OLE MISS 0-10"], [], true)],
  // utah
  [53, 0, C(SCA, "stern", "utah"), pill("UTAH", "13-0", "utah", 104)],
  [54, 0, D(["set", "smile", "set", "smile"], "before")],
  [54, "with", PG("t12", "12 TEAMS, RANKED", UTAH, ["GEORGIA: 9 TITLES", "UTAH: 2"], ["georgia", "9"], true)],
  [54, "then", PG("tnr", "12 TEAMS, NO RANKINGS", UTAH, ["GEORGIA: 6 TITLES", "UTAH: 6"], ["6", ["6", 2]], true)],
  [55, 0, C(SCA, "dazed", "0"), pill("0", "titles for Utah, 24 teams", "0", 130)],
  [56, 0, CC(SMART, "grin", SCA, "dazed", "lost", ["Georgia", "Utah"]), over("LOST 5 FINALS", "all to Georgia", "lost", 66)],
  [56, "other", CC(FRE, "grin", SCA, "dazed", ["lost", 2], ["Notre Dame", "Utah"]), over("LOST 6 SEMIFINALS", "all to Notre Dame, all by 3", ["lost", 2], 58)],
  [56, "by", PG("by3", "UTAH'S SEMIFINALS", UTAH, ["GPT: 28-31 x3", "GEMINI: 24-27 x3"], [], true)],
  [57, 0, H("claude", "set", "perfect")],
  [57, "those", PG("cmp", "12 TEAMS", NAVY, ["JUST NAME", "THE CHAMPION"], [], true)],
  [57, "here", PG("cmp2", "24 TEAMS", NAVY, ["CALL EVERY GAME", "ON THE WAY"], [], true)],
  [57, "nobody", C(SCA, "stern", "4"), pill("4 WINS", "to take the title", "4", 88)],
  // too safe
  [58, 0, C(SMART, "smile", "good")],
  [58, "or", D(["dazed", "dazed", "dazed", "dazed"], "afraid"), over("AFRAID?", "to pick an upset", "afraid", 88)],
  [59, 0, H("gemini", "set", "checked")],
  [59, "in", SC("g253", "11 PLAYOFFS", NAVY, ["253", "GAMES"], ["253"])],
  [59, "lower", PG("ups", "LOWER SEED WINS", NAVY, ["26 OF 253", "ABOUT 1 IN 10"], ["26", "1"], true)],
  [60, 0, ST()],
  [60, "took", FD("ct24", "COMMITTEE TOP 24", DARKB, GK, 1, 12, [], 0)],
  [60, "47", SC("g47", "REAL GAMES", GREEN, ["47", "TOP 24 V TOP 24"], ["47"])],
  [61, 0, PG("real47", "THE REAL SEASON", GREEN, ["47 GAMES", "12 UPSETS", "ABOUT 1 IN 4"], ["ranked", "12", "1"], true)],
  [62, 0, C("fan@Auburn:3", "grin", "home")],
  [62, "better", PG("home27", "BETTER TEAM AT HOME", GREEN, ["27 GAMES", "LOST 9"], ["team", "lost"], true)],
  // the real playoff
  [63, 0, ST(undefined, ["Tennessee", "Iowa"])],
  [64, 0, CC(HEU, "set", FER, "set", "tennessee", ["Tennessee", "Iowa"])],
  [64, "our", PG("iate", "IOWA AT TENNESSEE", TEX, ["THE MODELS:", "TENNESSEE", "7 OF 7"], ["took", ["7", 2]], true)],
  [64, ["iowa", 2], C(FER, "grin", "25-24", undefined, ["Tennessee", "Iowa"]), pill("25-24", "Iowa won", "25-24", 104)],
  [65, 0, CC(SIT, "set", CIG, "set", "byu", ["BYU", "Indiana"]), over("4 OF 6", "models took Indiana", "4", 104)],
  [65, ["byu", 2], C(SIT, "grin", "10", undefined, ["BYU", "Indiana"]), pill("31-21", "BYU won", "10", 104)],
  [66, 0, C(CRI, "grin", "right", undefined, ["Miami", "Texas Tech"])],
  [66, "7", PG("mitt", "MIAMI V TEXAS TECH", "#005030", ["THE MODELS:", "MIAMI", "7 OF 7"], ["beating", "touchdown"], true)],
  [66, "real", CC(CRI, "grin", MCG, "dazed", "double", ["Miami", "Texas Tech"]), over("35-33", "Miami, double overtime", "double", 104)],
  [67, 0, ST(undefined, ["Utah", "Miami"])],
  [67, ["the", 2], CC(SCA, "set", CRI, "set", "utah", ["Utah", "Miami"]), over("7 OF 7", "models took Utah", "every", 104)],
  [67, "won", C(FIESTA.utah ? SCA : CRI, "grin", FIESTA.score, undefined, ["Utah", "Miami"]), pill(FIESTA.score, FIESTA.utah ? "Utah won" : "Miami won", "won", 104)],
  [68, 0, CC(DICK, "set", SARK, "set", "texas", ["Wake Forest", "Texas"])],
  [68, "gpt", H("gpt", "smile", "3"), tag("gpt"), pill("TEXAS", "3 of 3", ["texas", 2], 104)],
  [68, "grok", H("grok", "smile", "wake"), tag("grok"), pill("WAKE FOREST", "try 1", ["wake", 2], 72)],
  [68, "won", C(ROSE.texas ? SARK : DICK, "grin", ROSE.score, undefined, ["Wake Forest", "Texas"]), pill(ROSE.score, ROSE.texas ? "Texas won" : "Wake Forest won", "won", 104)],
  [69, 0, CC(SMART, "set", SIT, "set", "georgia", ["Georgia", "BYU"]), over(PEACH.score, PEACH.georgia ? "Georgia won" : "BYU won", PEACH.score, 104)],
  PEACH.georgia ? [69, "so", C(SMART, "grin", "alive"), pill("STILL ALIVE", "Georgia", "alive", 72)] : [69, "team", C(SMART, "dazed", "gone"), pill("GONE", "Georgia", "gone", 104)],
  // the verdict
  [70, 0, D(["set", "smile", "set", "smile"], "fix")],
  [71, 0, C(SMART, "grin", "champion"), pill("11 OF 11", "same champion", "11", 88)],
  [71, ["if", 2], C(DEB, "grin", "shot"), pill("11 SHOTS", "Alabama", ["11", 2], 80)],
  [72, 0, ST()],
  [72, "this", CC(DAN, "stern", DEB, "stern", "12", ["Boise State", "Alabama"]), over("NO. 12", "this year's fight", "12", 104)],
  [72, "next", CC(KEN, "stern", AUB, "stern", "24", ["Kentucky", "Auburn"]), over("NO. 24", "next year's fight", "24", 104)],
];
// 73: the Subscribe card comes up at the right at the end, so the desk sits left of it
ROWS.push([73, 0, SC("vote", "24 TEAMS", NAVY, ["BETTER", "OR WORSE?"], ["better", "worse"])], [73, "next", asideOf(D(["grin", "smile", "grin", "smile"], "spot"), -1.3)]);

const COUNT: Record<number, number> = {};
const NAMED = ROWS.map(([seg, c, pic, ...labs]) => { const k = (COUNT[seg] = (COUNT[seg] ?? 0) + 1), g = `s${seg}_${k}`; return { g, seg, f0: seg === 0 && c === 0 ? 0 : q(seg, c) - (c === 0 ? 0 : 2), spec: pic(seg), labs }; });
NAMED.forEach((r, i) => { if (i && r.f0 <= NAMED[i - 1].f0) throw new Error(`cfplong: shot ${r.g} starts before the one in front of it`); });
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
