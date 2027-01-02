// Long-form 3's shots on the shared football set (../seclongfb). One row per shot: [segment, the word it starts on (0 = the
// segment's start), the picture, its labels]. The boards hold the AI models' saved answers and the season's scores; coaches
// in team colours stand for the teams named. Sources, line by line: claims.md.
import { FPS, SEG_TIMES, SEGMENTS, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, board, rows, desk, host, coach, coaches, screen, hostsInTurn, stadium, aside, Item, Spec, Vid, Expr } from "../seclongfb/kit";
import { asBoard, BoardSpec, TOWN, Town, COMMITTEE } from "../seclongfb/bracket";
import { AI_COL } from "../seclongfb/paint";

const VID: Vid = { name: "SpotLong", teams: ["Texas", "Boise State"], plain: true };
const at = (teams: [string, string]): Vid => ({ ...VID, teams });
const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
type Cue = 0 | string | [string, number];
const norm = (s: string) => s.toLowerCase().replace(/[^\w.]/g, "").replace(/\.+$/, "");
/** the frame of a cue; a word that is not in the line is a mistake here, not a silent fallback */
const q = (seg: number, c: Cue): number => {
  if (c === 0) return A(seg);
  const w = Array.isArray(c) ? c[0] : c;
  if (!SEGMENTS[seg].show.split(/\s+/).some((x) => norm(x).startsWith(norm(w)))) throw new Error(`spotlong: "${w}" is not in line ${seg}`);
  return Array.isArray(c) ? Wn(seg, c[0], c[1]) : W(seg, c);
};

// ---------------- colours and people ----------------
const NAVY = "#1c2a4a", DARKB = "#16121a", GOLD = "#7a5a10", RED = "#d2262a", TEX = "#bf5700", BOISE = "#0033a0", USC = "#990000", BAMA = "#9e1b32", GA = "#ba0c2f", ORE = "#154733";
const hs = (n: string) => `coach:${n}:headset`;
const DAN = hs("Danielson"), RIL = hs("Riley"), DEB = hs("DeBoer"), SARK = hs("Sarkisian"), SMART = hs("Smart"), DICK = hs("Dickert"), SIT = hs("Sitake"), CIG = hs("Cignetti"), DAY = hs("Day"),
  ECK = "coach:Eck@New Mexico:headset", OREC = "coach@Oregon:headset", AUB = "coach@Auburn:headset", SDSU = "coach@San Diego State:headset";

// ---------------- the pictures ----------------
type Pic = (seg: number) => Spec;
/** a page whose lines come up one by one on their words (`cues` shorter than `lines`: the rest is there from the start) */
const upto = (key: string, title: string, col: string, lines: string[], n: number, hi = true, small = false): BoardSpec =>
  ({ kind: "page", key: "sl-" + key + n, title, col, lines: lines.map((l, i) => (i < n ? l : "")), hi: hi && n ? [n - 1] : [], small });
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
const RW = (key: string, title: string, col: string, list: string[], a: number, z: number, hi: number[], kick: Cue, recs?: Record<string, string>): Pic => { const d = flip(); return (seg) => (s, f) => rows(VID)(s, f, { kind: "bracket", key: "sl-" + key, title, col, rows: list, hi: f >= q(seg, kick) ? hi : [], plain: true, recs }, a, z, d, q(seg, kick)); };

// the saved brackets shown (first tries: cfp-norank-1 and cfp-easywins-1; Grok's try 2 of the easy-wins run)
const CL_NR = ["Utah", "Georgia", "Notre Dame", "Wake Forest", "Indiana", "Texas", "Boise State", "Texas Tech", "Miami", "Tennessee", "UTSA", "Oregon"];
const GEM_EW = ["Georgia", "Utah", "Wake Forest", "Indiana", "Notre Dame", "Texas", "Miami", "Tennessee", "USC", "Iowa", "Texas Tech", "UTSA"];
const GPT_EW = ["Georgia", "Utah", "Wake Forest", "Notre Dame", "Texas", "Indiana", "USC", "Oregon", "Tennessee", "Boise State", "Oklahoma", "Texas Tech"];
const GEM_NR = ["Utah", "Georgia", "Wake Forest", "Indiana", "Notre Dame", "Miami", "Texas Tech", "BYU", "Tennessee", "Texas", "Iowa", "New Mexico"];
const GROK_EW2 = ["Georgia", "Texas", "Wake Forest", "Indiana", "Utah", "UTSA", "Oregon", "Boise State", "Florida", "New Mexico", "Alabama", "Notre Dame"];

/** every record with the easy wins erased (season-2026-easywins/data-pack.md, section 3) */
const LEFT: Record<string, string> = { "Georgia": "6-1", "Utah": "4-0", "Wake Forest": "6-1", "Indiana": "5-2", "Notre Dame": "4-1", "Texas": "7-3", "Miami": "4-2", "Tennessee": "4-2", "USC": "5-3", "Iowa": "4-2", "Texas Tech": "4-2", "UTSA": "5-2", "Oregon": "5-4", "Boise State": "4-2", "Oklahoma": "5-4", "Florida": "5-4", "New Mexico": "4-2", "Alabama": "3-3" };

/** the real quarterfinals: MADE-UP TEST SCORES until Jan 1 2027 (gen/script.py holds the same) */
const ROSE = { wake: true, score: "31-24" }, PEACH = { georgia: true, score: "31-15" };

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
  [0, 0, C(DAN, "neutral", "lost", ["lost", "dazed"]), pill("LOST BY 26", "Boise State, the 12 seed", "lost", 80)],
  [0, "so", C(RIL, "grin", "usc"), pill("9-3", "USC gets the spot", "gave", 104)],
  [0, "then", C(DEB, "grin", "alabama"), pill("9-3", "then Alabama", "alabama", 104)],
  [0, "had", TURN, FOUR],
  [1, 0, PG("hook", "PICKED TO BEAT TEXAS", DARKB, ["BOISE STATE: 0 OF 12", "USC: 0 OF 12", "ALABAMA: 3 OF 12"], ["alabama"], true)],
  [1, "and", C(DEB, "stern", "leaving"), stamp("LEFT OUT", "leaving", 140, BAMA)],
  [2, 0, CC(DAN, "set", RIL, "set", "deserved")],
  [2, "3", SC("three", "3 TESTS", NAVY, ["THE RANKING", "THE BRACKETS", "THE GAME"], [["3", 2], "every", "different"])],
  [3, 0, H("gpt", "smile", "reasons")],
  [3, "some", PG("never", "THE REASONS", RED, ["WINS THAT", "NEVER", "HAPPENED"])],
  // setup
  [4, 0, D(["smile", "set", "smile", "set"], "claude"), FOUR],
  [4, "each", SC("saw", "WHAT THEY READ", NAVY, ["138 TEAMS", "EVERY SCORE", "THROUGH DEC. 5"])],
  [5, 0, PG("tries", "EVERY QUESTION", NAVY, ["4 AI MODELS", "3 TRIES EACH", "12 ANSWERS"], ["model", "3", "12"])],
  [5, "and", H("claude", "set", "playoff")],
  [6, 0, C(DAN, "smile", "boise")],
  [6, "the", PG("auto", "1 SAVED PLACE", GOLD, ["THE TOP TEAM", "FROM THE", "SMALLER", "CONFERENCES"])],
  [6, "this", C(DAN, "grin", "11-2"), pill("11-2", "Pac-12 champion", "11-2", 104)],
  [7, 0, PG("unr", "BOISE STATE", BOISE, ["COMMITTEE TOP 25:", "NOT IN IT", "PLAYOFF:", "12 SEED"], ["top", "25", "still", "12"], true)],
  [8, 0, C(RIL, "stern", "usc"), pill("NO. 12", "USC, left out", "12th", 104)],
  [8, "alabama", C(DEB, "stern", "alabama"), pill("NO. 13", "Alabama, left out", "13th", 104)],
  [8, "both", PG("firstout", "FIRST 2 OUT", DARKB, ["12: USC 9-3", "13: ALABAMA 9-3"])],
  [9, 0, ST(undefined)],
  [9, "texas", SC("real", "THE REAL GAME", TEX, ["TEXAS 44", "BOISE STATE 18"], ["texas", "18"])],
  [9, "it", C(DAN, "dazed", "24"), pill("24-0", "at halftime", "24", 104)],
  [10, 0, D(["set", "smile", "stern", "set"], "argument")],
  [10, "would", CC(RIL, "set", DEB, "set", "alabama"), over("BETTER?", "USC or Alabama", ["would", 2])],
  // test 1: the ranking
  [11, 0, SC("t1", "TEST 1", GOLD, ["THE", "RANKING"])],
  [12, 0, D(["smile", "set", "smile", "set"], "simple")],
  [12, "give", PG("next", "NEXT IN LINE", USC, ["NEXT ON THE", "LIST:", "12: USC"], ["usc"])],
  [13, 0, C(RIL, "smile", "ohio")],
  [13, "it", PG("uscw", "USC BEAT", USC, ["OHIO STATE 30-18", "PENN STATE 31-23", "UCLA 45-10"], ["ohio", "penn", "ucla"], true)],
  [14, 0, C(RIL, "dazed", "3"), pill("3 LOSSES", "none of them close", "3", 88)],
  [14, "oregon", PG("uscl", "USC LOST TO", USC, ["OREGON BY 14", "WISCONSIN BY 17", "INDIANA BY 14"], ["oregon", "wisconsin", "indiana"], true)],
  [15, 0, C(DEB, "neutral", "georgia")],
  [15, "it", PG("bamal", "ALABAMA LOST TO", BAMA, ["GEORGIA BY 3", "TENNESSEE BY 16", "AUBURN BY 7"], ["georgia", "tennessee", "auburn"], true)],
  [15, "at", C(DEB, "dazed", "last"), pill("23-30", "at home, last game", "home", 104)],
  [16, 0, C(DEB, "grin", "better")],
  [16, "it", PG("pts", "POINTS SCORED", BAMA, ["ALABAMA 428", "USC 385"], ["428", "385"])],
  [16, ["alabama", 2], SC("pag", "POINTS ALLOWED", BAMA, ["ALABAMA 219", "USC 276"], ["219", "276"])],
  [17, 0, C(RIL, "grin", "usc")],
  [17, "so", PG("v1", "TEST 1", USC, ["WINNER:", "USC"], ["usc"]) ],
  // test 2: the brackets
  [18, 0, SC("t2", "TEST 2", GOLD, ["NO", "RANKINGS"])],
  [19, 0, D(["set", "set", "set", "set"], "season")],
  [19, "no", PG("nopoll", "WHAT THEY GOT", NAVY, ["NO POLLS", "NO COMMITTEE LIST", "PICK YOUR OWN 12"], ["polls", "committee", "asked"], true)],
  [19, ["we", 2], PG("nosave", "THE RULE", NAVY, ["NO PLACE HAS", "TO BE SAVED", "FOR ANYBODY"])],
  [20, 0, C(DAN, "grin", "5"), pill("5 OF 12", "brackets", "5")],
  [20, "claude", RW("clnr", "CLAUDE, TRY 1", TOWN.claude.col, CL_NR, 5, 9, [7], "seed")],
  [21, 0, PG("one", "MADE THE BRACKET", DARKB, ["BOISE STATE: 5", "USC: 1", "ALABAMA: 1"], ["usc", "alabama"], true)],
  [22, 0, H("grok", "stern", "left"), tag("grok")],
  [22, "9-3", PG("gq", "GROK ON ALABAMA", TOWN.grok.col, ["\"...YET LOST", "THE THREE", "BIGGEST TESTS.\""])],
  [23, 0, C(DAN, "set", "rival")],
  [23, "mexico", C(ECK, "grin", "mexico"), pill("11-2", "New Mexico", "mexico", 104)],
  [23, "for", RW("gemnr", "GEMINI, TRY 1", TOWN.gemini.col, GEM_NR, 9, 12, [12], ["mexico", 2]), tag("gemini")],
  [24, 0, C("fan@Alabama:3", "stern", "problem")],
  [24, "winning", SC("fans", "VIEWERS SAID", RED, ["WINNING", "DOESN'T COUNT", "V TERRIBLE TEAMS"])],
  [25, 0, D(["smile", "set", "smile", "set"], "erased")],
  [25, "beat", PG("rule", "WIN ERASED IF", RED, ["NO WINNING RECORD", "OR A LOWER", "DIVISION"], ["without", "or", "division"], true)],
  [25, ["every", 2], SC("loss", "BUT", NAVY, ["EVERY LOSS", "STAYS"])],
  [26, 0, C(DAN, "neutral", "4-2", ["4-2", "dazed"]), pill("11-2", "Boise State", "11-2", 104), pill("4-2", "easy wins erased", "to", 104)],
  [26, "usc", C(RIL, "neutral", "5-3", ["5-3", "dazed"]), pill("9-3", "USC", "9-3", 104), pill("5-3", "easy wins erased", ["to", 2], 104)],
  [26, "alabama", C(DEB, "neutral", "3-3", ["3-3", "dazed"]), pill("9-3", "Alabama", ["9-3", 2], 104), pill("3-3", "easy wins erased", "3-3", 104)],
  [27, 0, C(RIL, "grin", "8"), pill("1 TO 8", "brackets of 12", "from", 104)],
  [28, 0, RW("gemew", "GEMINI, TRY 1", TOWN.gemini.col, GEM_EW, 7, 11, [9], "usc", LEFT), tag("gemini")],
  [28, "on", H("gemini", "smile", "credit"), tag("gemini")],
  [28, "no", PG("gemq", "GEMINI ON USC", TOWN.gemini.col, ["\"NO BAD LOSSES", "AND QUALITY", "WINS\""])],
  [28, "over", PG("gemw", "USC'S WINS", USC, ["OHIO STATE", "WASHINGTON", "PENN STATE", "UCLA"], ["ohio", "washington", "penn", "ucla"])],
  [29, 0, C(DEB, "stern", "now"), pill("1 OF 12", "both times", "before")],
  [29, "take", PG("bamaw", "ALABAMA: WINS LEFT", BAMA, ["EAST CAROLINA", "KENTUCKY", "LSU"], ["east", "kentucky", "lsu"], true)],
  [30, 0, C(DAN, "smile", "up", ["up", "grin"]), pill("5 TO 7", "brackets of 12", "from", 104)],
  [31, 0, PG("title", "ERASED", BOISE, ["BOISE STATE 28", "SAN DIEGO ST 17", "PAC-12 TITLE GAME"], [], true)],
  [31, "san", C(SDSU, "dazed", "losing"), pill("6-7", "San Diego State", "losing", 104)],
  [32, 0, D(["set", "smile", "set", "smile"], "24")],
  [32, "boise", PG("both", "24 BRACKETS", NAVY, ["BOISE STATE: 12", "USC: 9", "ALABAMA: 2"], ["boise", "usc", "alabama"], true)],
  [33, 0, SC("v2", "TEST 2", BOISE, ["WINNER:", "BOISE STATE"], ["boise"])],
  [33, "nobody", C(DAN, "grin", "half"), pill("12 OF 24", "half the brackets", "half")],
  // test 3: the game
  [34, 0, SC("t3", "TEST 3", GOLD, ["PLAY", "THE GAME"])],
  [35, 0, D(["grin", "smile", "grin", "smile"], "every")],
  [35, "we", RW("real12", "THE REAL BRACKET", DARKB, COMMITTEE, 8, 12, [12], "12")],
  [35, "whoever", C(SARK, "set", "texas"), pill("AT TEXAS", "the 5 seed", "texas", 88)],
  [36, 0, CC(DAN, "set", SARK, "set", "boise")],
  [36, "12", PG("g1", "TEXAS WINS", TEX, ["V BOISE STATE", "12 OF 12", "BY 13 (AVERAGE)"], ["12", ["12", 2], "13"], true)],
  [37, 0, H("gpt", "smile", "clue"), tag("gpt")],
  [37, "both", PG("txst", "V TEXAS STATE", TEX, ["TEXAS 59-7", "BOISE STATE 46-45"], ["59", "1"], true)],
  [38, 0, D(["set", "neutral", "set", "neutral"], "blowout")],
  [38, "the", PG("worst", "BOISE STATE LOSES BY", BOISE, ["WORST ANSWER: 18", "THE REAL GAME: 26"], ["18", "26"], true)],
  [39, 0, CC(RIL, "set", SARK, "set", "usc", ["Texas", "USC"]), over("USC AT TEXAS", "first round", "usc")],
  [40, 0, SC("g2", "TEXAS WINS", TEX, ["V USC", "12 OF 12"], [["12", 2], "again"])],
  [40, "usc", C(RIL, "dazed", "single"), pill("0 FOR 12", "USC", "single", 88)],
  [41, 0, PG("mar2", "TEXAS WINS BY", TEX, ["BOISE STATE: 13", "USC: 9"], ["9"], true)],
  [41, "the", H("grok", "set", "6"), tag("grok"), pill("30-24", "Texas, try 2", "6", 104)],
  [42, 0, PG("gemr", "GEMINI'S REASON", TOWN.gemini.col, ["\"STRUGGLED ON", "THE ROAD AGAINST", "TOP DEFENSES\""], [], true)],
  [42, "it", PG("road", "USC ON THE ROAD", USC, ["WISCONSIN: 7", "INDIANA: 13"], ["7", "13"])],
  [43, 0, CC(DEB, "set", SARK, "set", "alabama", ["Texas", "Alabama"]), over("ALABAMA AT TEXAS", "first round", "alabama", 66)],
  [44, 0, PG("nine", "ALABAMA AT TEXAS", TEX, ["CLAUDE: TEXAS x3", "GROK: TEXAS x3", "GEMINI: TEXAS x3"], ["claude", "grok", "gemini"], true)],
  [45, 0, H("gpt", "grin", "alabama"), tag("gpt")],
  [45, "27", C(DEB, "grin", "27"), pill("27-24", "Alabama, 3 for 3", "27", 104)],
  [46, 0, PG("sure", "HOW SURE WAS GPT?", TOWN.gpt.col, ["TRY 1: 54%", "TRY 2: 53%", "TRY 3: 52%"], ["54", "53", "52"], true)],
  [47, 0, CC(DEB, "set", DICK, "set", "rose", ["Wake Forest", "Alabama"]), over("ROSE BOWL", "GPT's bracket", "rose")],
  [47, "wake", C(DICK, "grin", "3", undefined, ["Wake Forest", "Alabama"]), pill("BY 3", "Wake Forest, every time", "3", 104)],
  [48, 0, PG("wins", "WINS AT TEXAS", DARKB, ["ALABAMA: 3", "USC: 0", "BOISE STATE: 0"], ["3", "usc", "boise"], true)],
  [48, "and", PG("mar3", "TEXAS WINS BY", TEX, ["BOISE STATE: 13", "USC: 9", "ALABAMA: 7"], ["7"], true)],
  [49, 0, SC("v3", "TEST 3", BAMA, ["WINNER:", "ALABAMA"], ["alabama"])],
  [50, 0, PG("tie", "A TIE", GOLD, ["RANKING: USC", "BRACKETS: BOISE ST"], ["usc", "boise"], true)],
  [50, "alabama", C(DEB, "grin", "game"), pill("TEST 3", "Alabama", "game", 88)],
  // the spoken reason to subscribe: the card comes up at the right (SpotLong.tsx), the slap on the word
  [51, 0, D(["stern", "grin", "stern", "grin"], "quick")],
  [51, "enjoying", asideOf(D(["grin", "smile", "grin", "smile"], "subscribe"), -1.3)],
  [51, "worst", SC("nfl", "COMING SOON", NAVY, ["2 WORST NFL TEAMS", "GET KICKED OUT"], ["worst", "kicked"])],
  // the reasons
  [52, 0, TURN, FOUR],
  [52, "so", SC("check", "WE CHECKED", RED, ["THEIR REASONS", "V", "THE REAL SCORES"])],
  [53, 0, C(DEB, "grin", "3")],
  [53, "on", H("gpt", "smile", "beaten"), tag("gpt", ", TRIES 2 AND 3")],
  [53, "it", C(SMART, "grin", "won"), pill("20-17", "Georgia won", "20", 104)],
  [54, 0, H("grok", "stern", "grok's"), tag("grok", ", TRY 1")],
  [54, "head-to-head", PG("grokh", "GROK'S REASON", TOWN.grok.col, ["\"HEAD-TO-HEAD", "WIN OVER", "ALABAMA\""], [], true)],
  [54, ["texas", 2], CC(DEB, "stern", SARK, "stern", "play", ["Texas", "Alabama"]), stamp("NEVER PLAYED", "play", 110)],
  [55, 0, H("grok", "set", "left"), tag("grok", ", NO RANKINGS")],
  [55, "losses", PG("grokl", "GROK: ALABAMA OUT", TOWN.grok.col, ["LOST TO GEORGIA", "LOST TO TEXAS"], ["georgia", "texas"], true)],
  [55, "same", C(SARK, "stern", "never"), stamp("STILL NO", "never", 120)],
  [56, 0, RW("gptew", "GPT, TRY 1", TOWN.gpt.col, GPT_EW, 5, 9, [7], "put", LEFT), tag("gpt")],
  [56, "and", H("gpt", "smile", "oregon"), tag("gpt", ", 3 OF 3")],
  [56, ["usc", 3], C(OREC, "grin", "lost"), pill("41-27", "Oregon beat USC", "41", 104)],
  [57, 0, H("grok", "smile", "too"), tag("grok")],
  [57, "so", PG("usc4", "USC'S 9 BRACKETS", USC, ["4 OF THE 9", "HAD A WIN THAT", "NEVER HAPPENED"], [], true)],
  [58, 0, H("claude", "smile", "claude"), tag("claude")],
  [58, ["boise", 2], C(DAN, "dazed", "lost"), pill("34-27", "Oregon beat Boise State", "34", 104)],
  [59, 0, C(OREC, "stern", "both", ["handing", "dazed"]), pill("2-0", "Oregon v those two", "both", 104)],
  [60, 0, H("gpt", "set", "twice"), tag("gpt")],
  [60, "they", PG("split", "THEY SPLIT", BOISE, ["SAN DIEGO ST 22-20", "BOISE STATE 28-17"], [], true)],
  [61, 0, H("grok", "grin", "favorite"), tag("grok")],
  [61, "grok", RW("grok2", "GROK, TRY 2", TOWN.grok.col, GROK_EW2, 9, 12, [11], "once", LEFT), tag("grok")],
  [61, "its", PG("grokb", "GROK ON ALABAMA", TOWN.grok.col, ["\"...WINS OVER", "ALABAMA", "AND LSU\""], ["wins", ["alabama", 2], "lsu"])],
  [62, 0, CC(DEB, "stern", DEB, "dazed", "beating", ["Alabama", "Alabama"]), stamp("ALABAMA V ALABAMA", "beating", 90, BAMA)],
  [63, 0, D(["set", "neutral", "dazed", "set"], "never")],
  [63, "boise", PG("fixed", "WITHOUT THOSE", NAVY, ["BOISE STATE: 10", "USC: 5", "ALABAMA: 1"], ["10", "5", ["1", 2]], true)],
  [64, 0, C(DEB, "grin", "win"), pill("1 WIN", "at Texas, still", "1", 104)],
  [64, "usc", CC(RIL, "stern", DAN, "stern", "none"), over("0 WINS", "USC and Boise State", "none", 88)],
  [65, 0, H("claude", "set", "prove")],
  [65, "a", H("gemini", "smile", "good")],
  [65, "but", D(["smile", "set", "smile", "set"], "solid")],
  // the real playoff
  [66, 0, ST(undefined, ["Texas", "Wake Forest"])],
  [67, 0, C(SIT, "dazed", "byu"), pill("0 OF 12", "BYU, easy wins erased", "12")],
  [67, "then", C(SIT, "grin", "10"), pill("31-21", "BYU beat Indiana", "10", 104)],
  [68, 0, CC(SIT, "set", SMART, "set", "georgia", ["Georgia", "BYU"]), over("PEACH BOWL", "BYU v Georgia", "georgia")],
  [68, "won", C(PEACH.georgia ? SMART : SIT, "grin", "won", undefined, ["Georgia", "BYU"]), pill(PEACH.score, PEACH.georgia ? "Georgia won" : "BYU won", "won", 104)],
  [69, 0, CC(SARK, "set", DICK, "set", "rose", ["Wake Forest", "Texas"]), over("ROSE BOWL", "Texas v Wake Forest", "rose")],
  [69, ROSE.wake ? "lost" : "beat", C(ROSE.wake ? DICK : SARK, "grin", ROSE.score, undefined, ["Wake Forest", "Texas"]), pill(ROSE.score, ROSE.wake ? "Wake Forest won" : "Texas won", ROSE.score, 104)],
  [69, "when", PG("rose", "WAKE v TEXAS", "#2c2a29", ["21 ANSWERS", "PICKED WAKE: 21"], ["21", ["21", 2]], true)],
  [69, ROSE.wake ? "winning" : "losing", D(ROSE.wake ? ["grin", "smile", "grin", "smile"] : ["dazed", "dazed", "stern", "dazed"], ROSE.wake ? "winning" : "losing")],
  [70, 0, CC(DAN, ROSE.wake ? "stern" : "smile", SARK, "set", ROSE.wake ? "last" : "maybe")],
  ROSE.wake ? [70, "went", C(SARK, "dazed", "next")] : [70, "texas", C(SARK, "grin", "better")],
  // the verdict
  [71, 0, CC(DAN, "set", DEB, "set", "deserved")],
  [72, 0, C(RIL, "smile", "usc"), pill("USC", "next on the list", "list", 104)],
  [72, ["if", 2], C(DEB, "smile", "alabama"), pill("ALABAMA", "could win the game", "alabama", 96)],
  [73, 0, D(["set", "smile", "set", "smile"], "season")],
  [73, "models", C(DAN, "smile", "boise", ["boise", "grin"]), pill("BOISE STATE", "in the most brackets", "boise", 88)],
  [73, "and", PG("final", "REAL WINS ONLY", NAVY, ["BOISE STATE: 10", "USC: 5", "ALABAMA: 1"], [], true)],
  [74, 0, ST(undefined)],
  [74, ["the", 2], C(DAN, "set", "earned"), pill("EARNED IT?", "", "earned", 88)],
  [74, "or", C(DEB, "set", "better"), pill("BETTER GAME?", "", "better", 80)],
];
// 75: the Subscribe card comes up at the right at the end, so the desk sits left of it
ROWS.push([75, 0, CC(DAN, "smile", RIL, "smile", "usc")], [75, "or", C(DEB, "grin", "alabama")], [75, "coming", asideOf(D(["grin", "smile", "grin", "smile"], "kick"), -1.3)]);

const COUNT: Record<number, number> = {};
const NAMED = ROWS.map(([seg, c, pic, ...labs]) => { const k = (COUNT[seg] = (COUNT[seg] ?? 0) + 1), g = `s${seg}_${k}`; return { g, seg, f0: seg === 0 && c === 0 ? 0 : q(seg, c) - (c === 0 ? 0 : 2), spec: pic(seg), labs }; });
NAMED.forEach((r, i) => { if (i && r.f0 <= NAMED[i - 1].f0) throw new Error(`spotlong: shot ${r.g} starts before the one in front of it`); });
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
