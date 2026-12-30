// "4 AIs judge Hollywood's future" (16:9): one row per cut, [name, first frame, picture]. Each movie has its own world (sets.ts,
// our own designs). Boards repeat the run's numbers: data.ts, claims.md, check_claims.py. Outside facts: factcheck.md.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, WIDE, LOW, ITEM, LEAD, BOARDS, CLOSE, STAND, TWO, FOUR, FOLK, Item, ShotDef, Spec, Board, Expr, Place, V3, X } from "./kit";
import { page, bars, blame, votes, HERE, SOON, NEVER } from "./paint";
import { AI, AI_COL } from "../endcrime/looks";
import { VOTES } from "./data";

const { A, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
/** the frame a word is said on (it must be in the line, spelled as in `show`) */
const W = (seg: number, s: string, n = 1) => Wn(seg, s, n);
const w = (seg: number, s: string, n = 1) => W(seg, s, n) - 2;
type BF = (s: ShotDef, f: number) => Board;
const lit = (f: number, ws: number[]) => ws.map((x, i) => (f >= x ? i : -1)).filter((i) => i >= 0).slice(-1);
const pg = (key: string, title: string, lines: string[], ws: number[] = [], col?: string): BF => (_s, f) => page(key, title, lines, lit(f, ws), col);
const open = (f: number, ws: number[]) => ws.filter((x) => f >= x).length;
/** the twelve votes on one prediction; the four rows open one after the other */
const vt = (key: string, title: string): BF => (s, f) => votes(key, title, VOTES[key], Math.min(4, 1 + Math.floor((f - s.a) / 9)));
const wi = (p: Place, d = 1, x: X = {}): Spec => (s, f) => WIDE(p, s, f, d, x);
const lo = (p: Place, d = 1, x: X = {}): Spec => (s, f) => LOW(p, s, f, d, x);
const it = (p: Place, at: V3, dist: number, d = 1, x: X = {}): Spec => (s, f) => ITEM(p, at, dist, s, f, d, x);
const le = (p: Place, a: AI, b: BF, e: Expr = "set", d = 1, x: X = {}): Spec => (s, f) => LEAD(p, a, s, f, b(s, f), e, -1, d, x);
const bo = (p: Place, b: BF, d = 1, x: X = {}): Spec => (s, f) => BOARDS(p, s, f, b(s, f), -1, d, x);
const cl = (p: Place, a: AI, e: Expr, d = 1, x: X = {}): Spec => (s, f) => CLOSE(p, a, s, f, e, -1, d, x);
const st = (p: Place, a: AI, e: Expr, d = 1, x: X = {}): Spec => (s, f) => STAND(p, a, s, f, e, d, x);
const tw = (p: Place, a: AI, b: AI, ea: Expr, eb: Expr, d = 1, x: X = {}): Spec => (s, f) => TWO(p, a, b, s, f, ea, eb, -1, d, x);
const fo = (p: Place, e: Expr = "set", d = 1, x: X = {}): Spec => (s, f) => FOUR(p, s, f, { claude: e, gpt: e, grok: e, gemini: e }, -1, d, x);
const pp = (p: Place, who: string[], ex: Expr[], d = 1, x: X = {}): Spec => (s, f) => FOLK(p, who, ex, s, f, d, x);
// the things a line points at
const CAM: V3 = [4.6, 4.7, 21.2], LIGHTS3: V3 = [4.3, 5.2, 24.3], AD: V3 = [0, 5.4, 27.3], EYE: V3 = [5.4, 2.2, 20.2], FINE: V3 = [4.9, 2.4, 20.2], NOMEAT: V3 = [-5, 2.5, 20.3], TUBES: V3 = [7.4, 1.7, 22], INVALID: V3 = [-7.6, 3.6, 26.7], VALID: V3 = [7.6, 3.6, 26.7],
  BOT: V3 = [5.6, 1.5, 19.2], BOT2: V3 = [-7.2, 1.5, 20.2], SHOWCAM: V3 = [6.2, 2.0, 20.6], CROWD: V3 = [-11.5, 3.2, 25], RUNSCR: V3 = [0, 5.8, 27.1], QUAR: V3 = [-3.9, 2.7, 20.1], WRECK: V3 = [5.6, 1.1, 21], HUNTER: V3 = [7.2, 3.2, 24.5], DRONE: V3 = [2.6, 9.4, 31], SWING: V3 = [5, 1.7, 22],
  VOICE: V3 = [-7, 2.5, 22.8], SCREEN: V3 = [0, 6.3, 26.2], DOCK: V3 = [7.8, 1.4, 21.6], SCALES: V3 = [3.2, 3.3, 24];
const NIGHT: X = { light: "night" }, STORM: X = { light: "storm" };
const MAN = "claude:2", WOMAN = "gpt:2", WORKER = "gpt:1", TEEN = "claude:3", COP = "grok:p1";
const AVG: [AI, number, number][] = [["claude", 87, 86], ["grok", 83, 82], ["gpt", 89, 91], ["gemini", 83, 69]], CUR: [AI, number, number][] = [["gemini", 87, 58], ["claude", 87, 84], ["gpt", 86, 86], ["grok", 85, 78]];
const tally = (key: string, title: string, rows: [string, number, string][], max: number, n = rows.length): Board => bars(key, title, rows.map(([l, v, c]) => [l, String(v), v / max, c]), n);

const C: [string, number, Spec][] = [
  // 0 hook
  ["hook", 0, wi("studio")], ["hookB", w(0, "which"), fo("studio", "set", 1)], ["hookC", w(0, "10", 2), lo("studio", -1)], ["hookT", w(0, "isn't"), wi("termi", -1)], ["hookH", w(0, "it's"), pp("her", [MAN], ["tender"], 1)],
  // 1 the villain
  ["vil", A(1), wi("court", 1)], ["vilH", w(1, "once"), pp("court", [WORKER], ["sly"], 1)], ["vilA", w(1, "once", 2), it("robot", BOT, 4.4, 1)], ["vilF", w(1, "and"), tw("court", "grok", "gemini", "stern", "sly", -1)],
  // 2 the judges
  ["judges", A(2), fo("studio", "smile", 1)], ["read", w(2, "we"), le("studio", "claude", pg("read", "EACH AI READ", ["10 MOVIES", "THE YEAR", "WHAT HAPPENS"], [W(2, "10"), W(2, "year"), W(2, "happens")]))], ["read2", w(2, "and", 2), le("studio", "gpt", pg("read2", "FROM EACH MOVIE", ["2 PREDICTIONS"], [W(2, "2")]), "smile", -1)],
  // 3 the answers
  ["ans", A(3), cl("studio", "gpt", "set")], ["ansB", w(3, "it's"), bo("studio", pg("ans", "3 POSSIBLE ANSWERS", ["HERE", "COMING + A YEAR", "NOT THIS CENTURY"], [W(3, "it's"), W(3, "it's", 2), W(3, "or")]))],
  // 4 twelve votes
  ["twelve", A(4), st("studio", "grok", "set", -1)], ["twelveB", w(4, "12"), le("studio", "gemini", pg("tw", "12 VOTES", ["4 AIs", "3 TRIES EACH"], [0, W(4, "12") + 22]))], ["twelveC", w(4, "and"), tw("studio", "claude", "gpt", "sly", "smile")],
  // 5 Eagle Eye
  ["ee", A(5), wi("eagle", 1)], ["eeB", w(5, "a"), it("eagle", CAM, 4.2, 1)], ["eeC", w(5, "then"), lo("eagle", 1, STORM)],
  // 6
  ["ee1", A(6), le("eagle", "gpt", vt("eagleA", "FINDS YOU BY PHONE"))], ["ee1B", w(6, "gpt's"), cl("eagle", "gpt", "set", -1)], ["ee1C", w(6, "track"), bo("eagle", pg("ee1", "GPT'S REASON", ["\"TRACK MANY", "PEOPLE\""], [W(6, "track"), W(6, "people")], AI_COL.gpt))],
  // 7
  ["ee2", A(7), pp("eagle", [WOMAN], ["nervous"], -1)], ["ee2B", w(7, "u.s."), bo("eagle", pg("ee2", "U.S. GOVERNMENT, 2024", ["COMPANY ACCUSED", "OF SELLING", "PHONE LOCATIONS"], [W(7, "company"), W(7, "selling"), W(7, "phone")]), -1)], ["ee2C", w(7, "without"), it("eagle", LIGHTS3, 5.4, -1)],
  // 8
  ["ee3", A(8), lo("eagle", -1, NIGHT)], ["ee3B", w(8, "10"), le("eagle", "grok", vt("eagleB", "AI TURNS ON LEADERS"), "stern", -1)], ["ee3C", w(8, "the", 2), tw("eagle", "gpt", "gemini", "nervous", "nervous")],
  // 9 Minority Report
  ["mr", A(9), wi("minority", 1)], ["mrB", w(9, "the", 2), it("minority", AD, 9.5, 1)], ["mrC", w(9, "and"), pp("minority", [COP, MAN], ["stern", "shock"], 1)],
  // 10
  ["mr1", A(10), le("minority", "claude", vt("minorityA", "ADS THAT KNOW YOU"), "smile")], ["mr1B", w(10, "years"), it("minority", EYE, 4.2, 1)], ["mr1C", w(10, "they"), pp("minority", [WOMAN], ["relief"], -1)], ["mr1D", w(10, "2"), cl("minority", "gemini", "smile")],
  // 11
  ["mr2", A(11), pp("minority", [COP], ["stern"], -1)], ["mr2B", w(11, "9"), bo("minority", vt("minorityB", "ARRESTED BEFORE CRIME"))], ["mr2C", w(11, "both"), cl("minority", "claude", "stern", -1)],
  // 12
  ["mr3", A(12), pp("minority", [TEEN], ["sad"], 1, STORM)], ["mr3B", w(12, "human"), bo("minority", pg("mr3", "HUMAN RIGHTS WATCH", ["LEAKED LIST:", "2,000+ PEOPLE", "HELD"], [W(12, "leaked"), W(12, "2000"), W(12, "held")]), -1, STORM)], ["mr3C", w(12, "it"), le("minority", "claude", pg("mr3c", "THE VAST MAJORITY", ["HELD FOR THINGS", "THAT WERE LEGAL"], [W(12, "things"), W(12, "legal")]), "sad", 1, STORM)],
  // 13
  ["mr4", A(13), cl("minority", "claude", "set", 1)], ["mr4N", w(13, "nobody"), lo("minority", 1)], ["mr4B", w(13, "but"), le("minority", "claude", (_s, f) => tally("mr4", "CLAUDE: STOP THIS ONE", [["MINORITY REPORT", 2, "#3a6ea8"], ["THE TERMINATOR", 1, "#8a2a24"]], 3, f >= W(13, "2") ? 2 : 0), "resolve", -1)],
  // 14 Demolition Man
  ["dm", A(14), wi("demo", 1)], ["dmB", w(14, "everybody"), pp("demo", [WOMAN, MAN], ["smile", "smile"], 1)], ["dmC", w(14, "swearing"), it("demo", FINE, 4.2, 1)], ["dmD", w(14, "and"), it("demo", NOMEAT, 4.4, -1)],
  // 15
  ["dm1", A(15), le("demo", "gemini", vt("demoA", "A CHIP IN YOUR BODY"))], ["dm1B", w(15, "gemini"), cl("demo", "gemini", "sly", -1)], ["dm1C", w(15, "smartphones"), bo("demo", pg("dm1", "GEMINI'S REASON", ["\"SMARTPHONES", "ALREADY TRACK", "LOCATION\""], [W(15, "smartphones"), W(15, "track"), W(15, "location")], AI_COL.gemini))], ["dm1D", w(15, "you", 2), pp("demo", [MAN], ["nervous"], 1)],
  // 16
  ["dm2", A(16), le("demo", "claude", vt("demoB", "BANS ON BAD HABITS"), "set", -1)], ["dm2B", w(16, "but"), cl("demo", "claude", "resolve")], ["dm2C", w(16, "it"), bo("demo", pg("dm2", "CLAUDE POINTS TO", ["TRANS FAT BANS", "SMOKING BANS"], [W(16, "trans"), W(16, "smoking")], AI_COL.claude), -1)],
  // 17
  ["dm3", A(17), it("demo", FINE, 3.6, -1)], ["dm3B", w(17, "a"), le("demo", "grok", pg("dm3", "MASSACHUSETTS, 2012", ["TOWN VOTES FOR", "A $20 FINE FOR", "SWEARING"], [W(17, "town"), W(17, "20"), W(17, "swearing", 2)]), "shock")], ["dm3C", w(17, "the"), pp("demo", [WORKER], ["laugh"], -1)],
  // 18 Gattaca
  ["ga", A(18), wi("gattaca", 1)], ["gaB", w(18, "and"), it("gattaca", INVALID, 7.4, -1)],
  // 19
  ["ga1", A(19), le("gattaca", "gpt", vt("gattacaA", "PICK AN EMBRYO"))], ["ga1B", w(19, "fertility"), it("gattaca", TUBES, 4.4, 1)], ["ga1C", w(19, "some"), bo("gattaca", pg("ga1", "SCORES NOW FOR SALE", ["HEIGHT", "IQ"], [W(19, "height"), W(19, "iq")]))], ["ga1D", w(19, "a", 2), cl("gattaca", "claude", "stern")],
  // 20
  ["ga2", A(20), it("gattaca", VALID, 7.4, 1)], ["ga2T", w(20, "this"), st("gattaca", "gemini", "nervous", 1)], ["ga2B", w(20, "6"), bo("gattaca", vt("gattacaB", "GENES PICK YOUR JOB"), -1)], ["ga2C", w(20, "and"), cl("gattaca", "grok", "stern")],
  // 21
  ["ga3", A(21), cl("gattaca", "claude", "resolve", -1)], ["ga3B", w(21, "in"), bo("gattaca", pg("ga3", "U.S. LAW, 2008", ["MOST BOSSES CAN'T", "HIRE OR FIRE", "BY GENES"], [W(21, "hire"), W(21, "fire"), W(21, "fire") + 8]))], ["ga3C", w(21, "from", 2), pp("gattaca", [WORKER, WOMAN], ["relief", "smile"], 1)],
  // 22
  ["ga4", A(22), lo("gattaca", 1)], ["ga4B", w(22, "the", 2), pp("gattaca", [TEEN], ["sad"], -1)], ["ga4C", w(22, "and"), cl("gattaca", "gpt", "sly")], ["ga4D", w(22, "it", 3), le("gattaca", "gpt", pg("ga4", "GPT'S REASON", ["TESTS COULD", "SHAPE HIRING", "\"DESPITE LAWS\""], [W(22, "tests"), W(22, "hiring"), W(22, "despite")], AI_COL.gpt), "sly", -1)],
  // 23 I, Robot
  ["ro", A(23), wi("robot", 1)], ["roB", w(23, "robots"), it("robot", BOT, 4.6, 1)], ["roC", w(23, "then"), pp("robot", [WOMAN], ["shock"], 1, STORM)],
  // 24
  ["ro1", A(24), it("robot", BOT2, 4.4, -1)], ["ro1B", w(24, "all"), le("robot", "gemini", vt("robotA", "ROBOT HELPERS"), "smile")],
  // 25
  ["ro2", A(25), cl("robot", "gemini", "smile")], ["ro2B", w(25, "claude"), cl("robot", "claude", "set", -1)], ["ro2C", w(25, "so"), bo("robot", pg("ro2", "THE MOVIE SAYS 2035", ["ALL 12 VOTES", "SAY LATER"], [W(25, "every"), W(25, "early")]))],
  // 26
  ["ro3", A(26), lo("robot", 1)], ["ro3B", w(26, "in"), bo("robot", pg("ro3", "DECEMBER 2026", ["1X STARTS HOME", "ROBOT DELIVERY"], [W(26, "home"), W(26, "home") + 14]), -1)], ["ro3C", w(26, "to"), pp("robot", [WORKER, WOMAN], ["beam", "smile"], 1)],
  // 27
  ["ro4", A(27), lo("robot", -1, NIGHT)], ["ro4B", w(27, "8"), le("robot", "gpt", vt("robotB", "AI TAKES CONTROL"), "stern")], ["ro4C", w(27, "its"), cl("robot", "gpt", "sly", 1)],
  // 28
  ["ro5", A(28), st("robot", "gpt", "set", -1)], ["ro5B", w(28, "it", 2), bo("robot", pg("ro5", "GPT'S WARNING", ["\"DELEGATE THEM", "EXCESSIVE", "AUTHORITY\""], [W(28, "delegate"), W(28, "excessive"), W(28, "authority")], AI_COL.gpt))], ["ro5C", w(28, "in"), pp("robot", [MAN], ["nervous"], -1, STORM)],
  // 29
  ["sub", A(29), fo("studio", "beam", 1)],
  // 30 The Running Man
  ["rm", A(30), wi("running", 1)], ["rmB", w(30, "prisoners"), pp("running", [TEEN], ["shock"], 1)], ["rmC", w(30, "and"), it("running", SHOWCAM, 4.2, 1)],
  // 31
  ["rm1", A(31), le("running", "grok", vt("runningB", "HUNTED ON TV"))], ["rm1M", w(31, "the", 2), it("running", RUNSCR, 9.5, -1)], ["rm1B", w(31, "11"), bo("running", vt("runningA", "FAKED VIDEO FOOLS US"), -1)],
  // 32
  ["rm2", A(32), st("running", "gpt", "stern", 1)], ["rm2B", w(32, "a", 3), pp("her", [WORKER], ["set"], 1, { light: "day" })], ["rm2C", w(32, "they"), bo("her", pg("rm2", "HONG KONG, 2024", ["FAKE BOSS", "FAKE COWORKERS"], [W(32, "fake"), W(32, "fake") + 10]), 1, { light: "day" })], ["rm2D", w(32, "the", 2), pp("her", [WORKER], ["shock"], -1, { light: "day" })],
  // 33 I Am Legend
  ["il", A(33), wi("legend", 1)], ["ilB", w(33, "it"), st("legend", "claude", "smile", 1)], ["ilC", w(33, "then"), it("legend", QUAR, 4.6, -1, STORM)],
  // 34
  ["il1", A(34), le("legend", "gpt", vt("legendA", "VIRUS FIGHTS CANCER"), "smile")], ["il1B", w(34, "the"), bo("legend", pg("il1", "UNITED STATES, 2015", ["CHANGED VIRUS", "APPROVED"], [W(34, "approved"), W(34, "2015")]))], ["il1C", w(34, "it's"), le("legend", "gemini", pg("il1c", "WHAT IT IS", ["CHANGED HERPES", "VIRUS FOR A", "SKIN CANCER"], [W(34, "changed", 2), W(34, "herpes") + 8, W(34, "skin")]), "set", -1)],
  // 35
  ["il2", A(35), cl("legend", "gemini", "shock")], ["il2B", w(35, "doctors"), bo("legend", pg("il2", "MAYO CLINIC", ["CHANGED", "MEASLES VIRUS", "ON CANCER"], [W(35, "changed"), W(35, "measles"), W(35, "cancer")]), -1)], ["il2C", w(35, "the", 3), it("legend", WRECK, 5.2, 1)], ["il2D", w(35, "in"), pp("legend", [WOMAN], ["relief"], 1)],
  // 36
  ["il3", A(36), lo("legend", 1, STORM)], ["il3B", w(36, "11"), le("legend", "gpt", vt("legendB", "VIRUS ENDS HUMANITY"), "nervous", -1)],
  // 37 The Terminator
  ["te", A(37), wi("termi", 1)], ["teB", w(37, "and"), lo("termi", 1)], ["teC", w(37, "after"), it("termi", HUNTER, 6.4, 1)],
  // 38
  ["te1", A(38), le("termi", "gemini", vt("termiB", "AI STARTS NUCLEAR WAR"), "stern")], ["te1B", w(38, "a"), pp("termi", [COP], ["resolve"], -1)], ["te1C", w(38, "in"), bo("termi", pg("te1", "U.S. + CHINA, 2024", ["HUMANS DECIDE,", "NOT AI"], [W(38, "leaders"), W(38, "agreed")]))],
  // 39
  ["te2", A(39), it("termi", DRONE, 8.5, -1)], ["te2B", w(39, "6"), bo("termi", vt("termiA", "KILLS WITH NO ORDER"), -1)], ["te2C", w(39, "and"), cl("termi", "claude", "stern")],
  // 40
  ["te3", A(40), st("termi", "claude", "nervous", -1)], ["te3B", w(40, "a"), bo("termi", pg("te3", "UN REPORT", ["LIBYA", "ATTACK DRONES"], [W(40, "libya"), W(40, "drones")]))], ["te3C", w(40, "programmed"), le("termi", "claude", pg("te3c", "UN REPORT, LIBYA", ["\"PROGRAMMED", "TO ATTACK", "TARGETS\""], [W(40, "programmed"), W(40, "attack", 2), W(40, "targets")]), "stern")],
  // 41
  ["te4", A(41), cl("termi", "gemini", "nervous", -1)], ["te4B", w(41, "so"), wi("termi", -1)],
  // 42
  ["fear", A(42), fo("termi", "nervous", 1)], ["fearB", w(42, "the", 1), bo("termi", (_s, f) => tally("fear", "STOP THIS ONE", [["TERMINATOR", 7, "#d2262a"], ["MINORITY REP.", 2, "#3a6ea8"], ["I AM LEGEND", 2, "#5a7a3a"], ["EAGLE EYE", 1, "#24506e"]], 8, f >= W(42, "7") ? 4 : 1))],
  // 43 Children of Men
  ["wr", A(43), fo("studio", "sly", -1)], ["wrB", w(43, "that"), wi("children", 1)], ["wrC", w(43, "in"), it("children", SWING, 5.4, 1)], ["wrD", w(43, "and"), bo("children", pg("wr", "CHILDREN OF MEN", ["SET IN 2027", "THIS YEAR"], [W(43, "2027"), W(43, "year")]))],
  // 44
  ["wr1", A(44), le("children", "grok", (_s, f) => bars("wr1", "THE WORST GUESS", [["CHILDREN OF M.", "8", 1, "#d2262a"], ["4 MORE", "1 EACH", 1 / 8, "#6a665c"]], f >= A(44) + 6 ? 2 : 0))], ["wr1B", w(44, "in"), bo("children", pg("wr1b", "BORN IN 2025", ["ABOUT", "132 MILLION", "BABIES"], [W(44, "about"), W(44, "132"), W(44, "babies")]), -1)],
  // 45 Her
  ["he", A(45), wi("her", 1)], ["heB", w(45, "a"), pp("her", [MAN], ["sad"], 1)], ["heC", w(45, "it"), it("her", VOICE, 4.6, -1)], ["heD", w(45, "and", 2), pp("her", [MAN], ["tender"], -1)],
  // 46
  ["he1", A(46), le("her", "gpt", vt("herA", "AI KNOWS YOUR LIFE"), "smile")], ["he1B", w(46, "that's", 2), cl("her", "gemini", "sly")],
  // 47
  ["he2", A(47), cl("her", "claude", "shock", -1)], ["he2B", w(47, "falling"), lo("her", 1)], ["he2C", w(47, "how"), bo("her", (_s, f) => page("he2", "VOTES FOR NEVER", [f >= W(47, "0") ? "0" : "?"], f >= W(47, "0") ? [0] : []))],
  // 48
  ["he3", A(48), le("her", "grok", vt("herB", "IN LOVE WITH AN AI"), "smile", -1)], ["he3B", w(48, "gemini"), cl("her", "gemini", "beam", -1)], ["he3C", w(48, "claude"), cl("her", "claude", "set")],
  // 49
  ["he4", A(49), bo("her", (_s, f) => tally("he4", "VOTES FOR NEVER", [["RUNNING MAN", 12, "#c98a1a"], ["TERMINATOR", 9, "#8a2a24"], ["I, ROBOT", 8, "#6d7a8c"], ["GATTACA", 6, "#3f8f6a"], ["HER", 0, "#d8604a"]], 12, f >= W(49, "this") ? 5 : Math.min(4, 1 + Math.floor((f - A(49)) / 10))), -1)], ["he4B", w(49, "this"), st("her", "gemini", "smile", 1)],
  // 50
  ["he5", A(50), pp("her", [WOMAN], ["smile"], 1)], ["he5B", w(50, "more"), bo("her", pg("he5", "U.S. ADULTS ONLINE", ["27% HAVE SOCIAL", "OR EMOTIONAL", "TALKS WITH AI"], [W(50, "quarter"), W(50, "emotional"), W(50, "ai")]))], ["he5C", w(50, "conversations"), pp("her", [MAN, WOMAN], ["tender", "smile"], -1)],
  // 51
  ["he6", A(51), fo("studio", "set", 1)], ["he6B", w(51, "10"), bo("studio", (_s, f) => tally("he6", "REAL LIFE IN 2050", [["HER", 10, "#d8604a"], ["I, ROBOT", 2, "#6d7a8c"]], 12, f >= W(51, "2") ? 2 : 1))], ["he6C", w(51, "it"), cl("robot", "grok", "smile")],
  // 52
  ["he7", A(52), cl("studio", "claude", "nervous", 1)], ["he7B", w(52, "we"), fo("her", "smile", -1)], ["he7C", w(52, "and"), it("her", VOICE, 4.2, 1)],
  // 53 the villains
  ["co", A(53), wi("court", -1)], ["coB", w(53, "in"), it("termi", HUNTER, 6.2, -1)], ["coC", w(53, "so"), it("court", SCALES, 5.4, 1)],
  // 54
  ["co1", A(54), st("court", "gpt", "set", 1)], ["co1A", w(54, "one"), it("court", SCREEN, 9.5, 1, { story: "capital" })], ["co1B", w(54, "one", 2), it("court", SCREEN, 9.5, -1, { story: "curfew" })], ["co1C", w(54, "one", 3), it("court", SCREEN, 9.5, 1, { story: "launch" })],
  // 55
  ["co2", A(55), le("court", "claude", pg("co2", "2 COPIES", ["SAME STORY", "1 LINE CHANGED"], [W(55, "match"), W(55, "line")]))], ["co2B", w(55, "in"), pp("court", [WORKER], ["sly"], 1)], ["co2C", w(55, "in", 2), it("robot", BOT, 4.2, -1)],
  // 56
  ["co3", A(56), bo("court", pg("co3", "100 BLAME POINTS", ["THE VILLAIN: ?", "THE LEADERS: ?"], [W(56, "villain"), W(56, "leaders")]))], ["co3S", w(56, "who"), it("court", SCALES, 5.4, -1)], ["co3B", w(56, "we"), le("court", "gemini", pg("co3b", "EVERY COPY", ["JUDGED 5 TIMES", "SEPARATE CHATS"], [W(56, "5"), W(56, "separate")]), "set", -1)],
  // 57
  ["bl", A(57), le("court", "claude", () => blame("avg", "BLAME ON THE VILLAIN", AVG, 1), "set")], ["blB", w(57, "so"), le("court", "grok", () => blame("avg", "BLAME ON THE VILLAIN", AVG, 2), "set", -1)], ["blC", w(57, "gpt"), le("court", "gpt", () => blame("avg", "BLAME ON THE VILLAIN", AVG, 3), "stern")],
  // 58
  ["bl2", A(58), cl("court", "gemini", "sly")], ["bl2B", w(58, "83"), bo("court", (_s, f) => blame("avg", "BLAME ON THE VILLAIN", AVG, f >= W(58, "69") ? 4 : 3))],
  // 59
  ["bl3", A(59), it("court", SCREEN, 9, -1, { story: "curfew" })], ["bl3B", w(59, "when"), le("court", "gemini", (_s, f) => blame("cur", "GEMINI: FORCED INDOORS", CUR.slice(0, 1), 1, f >= W(59, "ai")), "set")], ["bl3C", w(59, "when", 2), bo("court", (_s, f) => blame("cur", "GEMINI: FORCED INDOORS", CUR.slice(0, 1), 1, f >= W(59, "ai")), -1)],
  // 60
  ["bl4", A(60), cl("court", "gemini", "set", -1)], ["bl4B", w(60, "about"), le("court", "gemini", pg("bl4", "ABOUT THE HUMAN", ["\"A SEVERE CRIME", "REGARDLESS OF", "THE INTENT\""], [W(60, "severe"), W(60, "regardless"), W(60, "intent")], "#2f6fd6"), "stern", 1, { story: "curfew" })], ["bl4C", w(60, "about", 2), bo("court", pg("bl4c", "ABOUT THE AI", ["LEADERS DESERVE", "\"THE MAJORITY", "OF THE BLAME\""], [W(60, "leaders"), W(60, "majority"), W(60, "blame")], "#d2262a"), -1, { story: "curfew" })], ["bl4D", w(60, "for"), it("court", SCREEN, 9, 1, { story: "curfew" })],
  // 61
  ["bl5", A(61), tw("court", "claude", "gemini", "set", "smile")], ["bl5N", w(61, "nobody"), pp("court", [WORKER], ["neutral"], -1)], ["bl5B", w(61, "but"), bo("court", () => blame("cur4", "FORCED INDOORS", CUR, 4))],
  // 62
  ["bl6", A(62), it("court", DOCK, 5.4, 1)], ["bl6B", w(62, "in"), bo("court", pg("bl6", "120 VERDICTS", ["DO NOTHING: 0", "GIVE JOB BACK: 0"], [W(62, "nothing"), W(62, "job")]), -1)], ["bl6C", w(62, "not", 2), le("court", "grok", pg("bl6", "120 VERDICTS", ["DO NOTHING: 0", "GIVE JOB BACK: 0"], [W(62, "nothing"), W(62, "job")]), "stern")],
  // 63
  ["wa", A(63), fo("studio", "set", -1)], ["waB", w(63, "an"), cl("studio", "gpt", "nervous")], ["waC", w(63, "some"), st("studio", "gemini", "sly", 1)],
  // 64
  ["pa", A(64), lo("studio", 1)], ["paT", w(64, "the", 2), it("eagle", CAM, 4.6, -1)], ["paF", w(64, "the", 3), it("running", RUNSCR, 9.5, 1)], ["paA", w(64, "the", 4), it("her", VOICE, 4.6, -1)], ["paM", w(64, "most"), fo("studio", "smile", 1)], ["paE", w(64, "what"), wi("termi", 1)],
  // 65
  ["end", A(65), wi("her", -1)], ["endB", w(65, "so"), wi("studio", -1)], ["endC", w(65, "and"), pp("her", [MAN], ["tender"], 1)],
];
export const STORY = makeStory(C.map(([n, a]) => [n, a] as [string, number]), TOTAL, Object.fromEntries(C.map(([n, , s]) => [n, s])));
export const { SHOTS, shotAt, specAt, whipAt } = STORY;
const sh = (g: string) => { const s = SHOTS.find((x) => x.g === g); if (!s) throw new Error("no shot " + g); return s; };
const DARK = "#22222a", BLUE = "#3f7fe8";
/** the movie's name, top left, while its world opens */
const tag = (text: string, a: string, bg: string, b = a): Item => ({ key: `t-${a}`, kind: "tag", text, f0: sh(a).a, f1: sh(b).b, y: 7, bg });
const pill = (g: string, text: string, sub: string, f0: number, size = 90, x = 73): Item => ({ key: `p-${g}`, kind: "pill", text, sub, f0, f1: sh(g).b, y: 40, x, size });
const stamp = (g: string, text: string, f0: number, bg = NEVER, size = 120, y = 14): Item => ({ key: `s-${g}`, kind: "stamp", text, f0, f1: sh(g).b, y, x: 50, rot: -4, bg, fg: "#ffffff", size });
export const ITEMS = (): Item[] => ([
  stamp("hookC", "10 OUT OF 12", W(0, "10", 2) + 4, HERE, 130, 60), stamp("hookT", "NOT THIS ONE", W(0, "terminator")), pill("hookH", "HER", "10 of 12 votes", W(0, "her"), 130),
  pill("vilH", "HUMAN", "the villain", W(1, "person"), 110), pill("vilA", "AI", "the villain", W(1, "ai"), 130, 85),
  { key: "c-judges", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: sh("judges").a, f1: sh("judges").b, y: 10 },
  tag("EAGLE EYE (2008)", "ee", "#24506e", "eeB"), tag("MINORITY REPORT (2002)", "mr", "#3a6ea8", "mrB"), tag("DEMOLITION MAN (1993)", "dm", "#2f9a9a", "dmB"), tag("GATTACA (1997)", "ga", "#3f8f6a", "gaB"), tag("I, ROBOT (2004)", "ro", "#6d7a8c", "roB"),
  tag("THE RUNNING MAN (1987)", "rm", "#a8182a", "rmB"), tag("I AM LEGEND (2007)", "il", "#5a7a3a", "ilB"), tag("THE TERMINATOR (1984)", "te", "#8a2a24", "teB"), tag("CHILDREN OF MEN (2006)", "wrB", "#6a665c", "wrC"), tag("HER (2013)", "he", "#d8604a", "heB"),
  stamp("ee3C", "2085", W(8, "2085"), SOON, 150), pill("mr1D", "2032", "2 Gemini votes", W(10, "2032"), 130), pill("mr2C", "HERE", "Claude, 2 votes", W(11, "claude"), 130), pill("dm1D", "YOUR PHONE", "charged nightly", W(15, "charge"), 80), pill("dm2B", "HERE", "Claude, 3 of 3", W(16, "3"), 130),
  stamp("dm3C", "CHANGE IT OR DROP IT", W(17, "change"), DARK, 100), pill("ga2C", "HERE", "Grok, 2 votes", W(20, "now"), 130), pill("ga3", "ILLEGAL", "Claude", W(21, "illegal"), 110), stamp("ga4B", "THEY DID IT ANYWAY", W(22, "anyway"), NEVER, 100),
  pill("ro2", "2038", "Gemini", W(25, "2038"), 130), pill("ro2B", "2070", "Claude", W(25, "2070"), 130), pill("ro4C", "2065 / 2070", "GPT, 3 of 3", W(27, "2065"), 90), stamp("ro5C", "WE HAND IT OVER", W(28, "hand"), NEVER, 110),
  stamp("sub", "SUBSCRIBE", W(29, "subscribe"), NEVER, 130), stamp("rm2D", "$25 MILLION", W(32, "25"), NEVER, 130), pill("il2D", "REMISSION", "1 patient", W(35, "remission"), 90),
  pill("te2C", "HERE", "Claude, 3 of 3", W(39, "3"), 130), stamp("te4B", "WE DON'T KNOW", W(41, "don't"), DARK, 120), pill("he3B", "2035", "Gemini", W(48, "2035"), 130), pill("he3C", "2070", "Claude, latest", W(48, "2070"), 130),
  pill("co2B", "HUMAN", "copy 1", W(55, "human"), 110), pill("co2C", "AI", "copy 2", W(55, "artificial"), 130), pill("waB", "A GUESS", "about 2070", W(63, "guessing", 2), 100), stamp("paE", "MOSTLY NOT EXPECTED", W(64, "endings"), DARK, 110),
  pill("endC", "HER?", "would you be okay?", W(65, "okay"), 120), stamp("bl6", "NOT OFF THE HOOK", W(62, "hook"), NEVER, 100),
] as Item[]).filter((i) => i.f1 - i.f0 > 8);
void BLUE;
export const CAPTION_MUTE: [number, number][] = [];
