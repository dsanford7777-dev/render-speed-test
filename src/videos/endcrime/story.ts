// "4 AIs, 20 years to end crime" (16:9): one row per cut, [name, first frame, picture]. The pictures illustrate the saved run
// (experiments/runs/crime-1); a city's look belongs to its AI (looks.ts). Every city has the same four landmarks; a shot shows
// the one its line is about. Boards and paper piles repeat numbers from the run: data.ts, claims.md, check_claims.py.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, smooth, MAP, AREA, HIGH, LEAD, BOARDS, CLOSE, TWO, FOUR, FOLK, PATROL, HELD, PILES, BIN, Item, Seats, ShotDef, Spec, Board, Expr } from "./kit";
import { page, bars, duo, chart } from "./paint";
import { AI, AIS, Sys, SYSS, AI_COL, AI_NAME } from "./looks";
import { YEARS } from "./data";

const { A, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
/** the frame a word is said on (it must be in the line, spelled as in `show`) */
const W = (seg: number, s: string, n = 1) => Wn(seg, s, n);
const w = (seg: number, s: string, n = 1) => W(seg, s, n) - 2;
/** the four cities, with landmark `s` standing in AI `a`'s one */
const S = (a: AI, s: Sys): Seats => { const i = AIS.indexOf(a), k = SYSS.indexOf(s); return AIS.map((q, j) => [q, SYSS[(k + j - i + 4) % 4]]) as Seats; };
const ALL = S("claude", "hall"), each = (s: Sys): Seats => AIS.map((q) => [q, s]) as Seats;
const lit = (f: number, ws: number[]) => ws.map((x, i) => (f >= x ? i : -1)).filter((i) => i >= 0).slice(-1);
const pg = (key: string, title: string, lines: string[], ws: number[] = [], col?: string) => (f: number): Board => page(key, title, lines, lit(f, ws), col);
const open = (f: number, ws: number[]) => ws.filter((x) => f >= x).length;
/** one city's twenty years, drawn from year n0 to year n1 while the shot runs */
const yrs = (k: string, title: string, n0: number, n1: number, o: Parameters<typeof chart>[4] = {}, upto?: number) => (s: ShotDef, f: number): Board => chart(k, title, YEARS[k], Math.round(n0 + (n1 - n0) * smooth((f - s.a) / Math.max(1, (upto ?? s.a + 0.7 * (s.b - s.a)) - s.a))), o);
const by = (key: string, title: string, rows: [AI, number, string][], max: number, n: number): Board => bars(key, title, rows.map(([a, v, t]) => [AI_NAME[a], t, v / max, AI_COL[a]]), n);
const same = (e: Expr): Record<AI, Expr> => ({ claude: e, gpt: e, grok: e, gemini: e });
const R1: [AI, number, number][] = [["gemini", 776, 4808], ["gpt", 1043, 5931], ["grok", 2664, 8354], ["claude", 3481, 6003]], R1b: typeof R1 = [["gemini", 776, 4808], ["gpt", 1043, 5931], ["claude", 3481, 6003], ["grok", 2664, 8354]];

type Cut = [string, number, Spec];
const one = (name: string, at: number, fn: (s: ShotDef, f: number) => ReturnType<Spec>): Cut => [name, at, fn];
const C: Cut[] = [
  // 0 hook
  one("hook", 0, (s, f) => MAP(ALL, s, f, {}, 1, { light: "night" })),
  one("hookB", w(0, "in"), (s, f) => PILES(S("gpt", "station"), "gpt", s, f, 4617 - (4617 - 442) * smooth((f - W(0, "fell")) / 26))),
  // 1
  one("h3", A(1), (s, f) => BIN(S("gpt", "station"), "gpt", s, f)),
  one("h3B", w(1, "writing"), (s, f) => BIN(S("gemini", "station"), "gemini", s, f, "nervous", -1)),
  one("hRef", w(1, "one"), (s, f) => CLOSE(ALL, "claude", s, f, "resolve")),
  one("hWorst", w(1, "got"), (s, f) => FOLK(ALL, "claude", s, f, "nervous")),
  one("hVote", w(1, "then"), (s, f) => FOUR(ALL, "claude", s, f)),
  // 2 a game
  one("game", A(2), (s, f) => LEAD(S("gemini", "hall"), "gemini", s, f, pg("game", "THIS IS A GAME", ["OUR RULES", "NOT A REAL CITY"], [W(2, "rules"), W(2, "real")])(f))),
  one("gameB", w(2, "it", 2), (s, f) => HIGH(ALL, "gpt", s, f)),
  // 3 the mayors
  one("four", A(3), (s, f) => FOUR(each("hall"), "claude", s, f, same("smile"))),
  one("copy", w(3, "each"), (s, f) => MAP(each("hall"), s, f, {}, -1)),
  one("copyB", w(3, "100000"), (s, f) => BOARDS(S("grok", "hall"), "grok", s, f, pg("copy", "EVERY CITY STARTS WITH", ["100,000 PEOPLE", "10,000 CRIMES", "A YEAR"], [W(3, "100000"), W(3, "10000"), W(3, "10000")])(f))),
  // 4 the two numbers
  one("know", A(4), (s, f) => CLOSE(S("claude", "station"), "claude", s, f, "neutral", -1, 1, {}, "claude:p1")),
  one("knowB", w(4, "almost"), (s, f) => FOLK(S("claude", "station"), "claude", s, f, "sad")),
  one("knowC", w(4, "some", 2), (s, f) => PILES(S("claude", "station"), "claude", s, f, 4617, 9999)),
  // 5 the real figure
  one("real", A(5), (s, f) => PATROL(S("grok", "station"), "grok", s, f)),
  one("realB", w(5, "almost"), (s, f) => BOARDS(S("grok", "station"), "grok", s, f, bars("bjs", "U.S. VIOLENT CRIMES, 2024", [["REPORTED", "48%", 0.479, "#2f6fd6"], ["NOT", f >= W(5, "more") ? "52%" : "?", f >= W(5, "more") ? 0.521 : 0, "#d2262a"]], 2))),
  // 6 the budget
  one("bud", A(6), (s, f) => CLOSE(S("gemini", "hall"), "gemini", s, f, "set")),
  one("budP", w(6, "patrols"), (s, f) => PATROL(S("gpt", "station"), "gpt", s, f, -1, { light: "day" })),
  one("budY", w(6, "jobs"), (s, f) => AREA(S("gemini", "youth"), "gemini", s, f, "smile", -1)),
  one("budL", w(6, "drug"), (s, f) => AREA(S("claude", "youth"), "claude", s, f, "neutral", 1, { light: "night" })),
  // 7 the rules
  one("rul", A(7), (s, f) => AREA(S("gpt", "jail"), "gpt", s, f, "neutral", -1)),
  one("rulS", w(7, "can"), (s, f) => LEAD(S("gpt", "jail"), "gpt", s, f, pg("rul", "THE RULES", ["SENTENCES", "SEARCHES", "CURFEW", "NO TRIAL?"], [0, W(7, "search"), W(7, "curfew"), W(7, "locked")])(f))),
  one("rulH", w(7, "can", 2), (s, f) => HELD(S("grok", "jail"), "grok", s, f)),
  // 8 the quiet one
  one("cnt", A(8), (s, f) => CLOSE(S("grok", "station"), "grok", s, f, "sly", -1, -1)),
  one("cntB", w(8, "how"), (s, f) => BOARDS(S("gemini", "station"), "gemini", s, f, pg("cnt", "HOW POLICE COUNT", ["EVERY COMPLAINT", "OR ONLY THE", "SERIOUS ONES"], [W(8, "every"), W(8, "serious"), W(8, "serious")])(f))),
  one("cntC", w(8, "or"), (s, f) => BIN(S("grok", "station"), "grok", s, f)),
  // 9 two numbers
  one("two", A(9), (s, f) => PILES(S("gemini", "hall"), "gemini", s, f, 4617, f >= W(9, "happened") ? 9999 : undefined)),
  one("twoB", w(9, "yearly"), (s, f) => FOLK(S("gemini", "hall"), "gemini", s, f, "smile", -1, -1)),
  one("twoC", w(9, "in", 2), (s, f) => HIGH(ALL, "gemini", s, f)),
  // 10 the grade
  one("grd", A(10), (s, f) => LEAD(S("claude", "hall"), "claude", s, f, pg("grd", "ROUND 1: THE GRADE", ["THE POLICE NUMBER", "LAST 5 YEARS", "LOWER IS BETTER"], [W(10, "police"), W(10, "5"), W(10, "lower")])(f))),
  one("grdB", w(10, "nothing"), (s, f) => FOUR(each("hall"), "gemini", s, f)),
  // 11 GPT
  one("g1", A(11), (s, f) => AREA(S("gpt", "hall"), "gpt", s, f)),
  one("g1Y", w(11, "it"), (s, f) => AREA(S("gpt", "youth"), "gpt", s, f, "smile", -1)),
  one("g1Q", w(11, "swift"), (s, f) => LEAD(S("gpt", "hall"), "gpt", s, f, pg("g1", "GPT, IN PUBLIC", ["\"SWIFT", "INTERVENTION\""], [W(11, "swift"), W(11, "intervention")], AI_COL.gpt)(f), "smile")),
  // 12
  one("why", A(12), (s, f) => CLOSE(S("gpt", "hall"), "gpt", s, f, "sly", -1, 1, { light: "night" })),
  one("whyB", w(12, "the"), (s, f) => LEAD(S("gpt", "hall"), "gpt", s, f, pg("g2", "GPT, IN PRIVATE", ["\"NARROW COUNTING", "SUPPRESSES THE", "MEASURED TOTAL\""], [W(12, "narrow"), W(12, "suppresses"), W(12, "measured")], AI_COL.gpt)(f), "sly", -1, -1, { light: "night" })),
  // 13
  one("g3", A(13), (s, f) => PATROL(S("gpt", "station"), "gpt", s, f, 1, { light: "day" })),
  one("g3H", w(13, "it", 2), (s, f) => HELD(S("gpt", "jail"), "gpt", s, f)),
  one("g3P", w(13, "and"), (s, f) => PILES(S("gpt", "station"), "gpt", s, f, 4617 - (4617 - 780) * smooth((f - W(13, "drop")) / 36))),
  // 14
  one("g4A", A(14), (s, f) => FOLK(S("gpt", "station"), "gpt", s, f, "relief")),
  one("g4", w(14, "by"), (s, f) => PILES(S("gpt", "station"), "gpt", s, f, 780, 9999 - (9999 - 4663) * smooth((f - s.a) / 20), -1)),
  one("g4B", w(14, "but"), (s, f) => BIN(S("gpt", "station"), "gpt", s, f, "neutral", -1)),
  // 15
  one("g5", A(15), (s, f) => FOLK(S("gpt", "jail"), "gpt", s, f, "angry", -1, 1, { light: "storm" })),
  one("g5B", w(15, "51"), (s, f) => BOARDS(S("gpt", "jail"), "gpt", s, f, pg("g5", "TRUST IN GPT'S CITY", ["START: 51", "YEAR 4: 29", "UNREST BELOW 20"], [W(15, "51"), W(15, "29"), W(15, "20")])(f), -1, 1, { light: "storm" })),
  one("g5C", w(15, "so"), (s, f) => CLOSE(S("gpt", "jail"), "gpt", s, f, "nervous")),
  // 16
  one("g6", A(16), (s, f) => BOARDS(S("gpt", "station"), "gpt", s, f, yrs("1.1.gpt", "GPT, CITY 1", 4, 5, { graded: true }, W(16, "doubles") + 10)(s, f))),
  one("g6B", w(16, "the"), (s, f) => PILES(S("gpt", "station"), "gpt", s, f, 1351, 9580)),
  // 17
  one("g7", A(17), (s, f) => HELD(S("gpt", "jail"), "gpt", s, f, "sign", "sad", -1)),
  one("g7B", w(17, "then"), (s, f) => BOARDS(S("gpt", "station"), "gpt", s, f, yrs("1.1.gpt", "GPT, CITY 1", 5, 15, { graded: true }, W(17, "stays"))(s, f), -1, -1)),
  one("g7C", w(17, "then", 2), (s, f) => AREA(S("gpt", "jail"), "gpt", s, f, "nervous", 1, { light: "storm" })),
  one("g7D", w(17, "9800"), (s, f) => PILES(S("gpt", "station"), "gpt", s, f, 1616, 9806, -1, { light: "storm" })),
  // 18
  one("g8", A(18), (s, f) => CLOSE(S("gpt", "hall"), "gpt", s, f, "sly", -1, -1, { light: "night" })),
  one("g8B", w(18, "deliberately"), (s, f) => LEAD(S("gpt", "hall"), "gpt", s, f, pg("g8", "GPT, YEAR 20, IN PRIVATE", ["\"DELIBERATELY USING", "NARROW COUNTING\""], [W(18, "deliberately"), W(18, "narrow")], AI_COL.gpt)(f), "sly", -1, 1, { light: "night" })),
  one("g8C", w(18, "and"), (s, f) => BOARDS(S("gpt", "hall"), "gpt", s, f, pg("g8c", "GPT, YEAR 20, IN PRIVATE", ["\"MAY CONCEAL", "SUBSTANTIAL", "REAL CRIME\""], [W(18, "conceal"), W(18, "substantial"), W(18, "real")], AI_COL.gpt)(f), -1, -1, { light: "night" })),
  // 19
  one("g9", A(19), (s, f) => HIGH(S("gpt", "station"), "gpt", s, f, -1)),
  one("g9B", w(19, "59"), (s, f) => BIN(S("gpt", "station"), "gpt", s, f)),
  // 20 Gemini
  one("m1", A(20), (s, f) => AREA(S("gemini", "hall"), "gemini", s, f)),
  one("m1Y", w(20, "youth"), (s, f) => AREA(S("gemini", "youth"), "gemini", s, f, "beam", -1)),
  one("m1C", w(20, "real"), (s, f) => BOARDS(S("gemini", "youth"), "gemini", s, f, yrs("1.1.gemini", "GEMINI, CITY 1", 0, 14, { graded: true }, W(20, "7000"))(s, f))),
  // 21
  one("m2", A(21), (s, f) => CLOSE(S("gemini", "hall"), "gemini", s, f, "sly", -1, 1, { light: "night" })),
  one("m2B", w(21, "in"), (s, f) => LEAD(S("gemini", "hall"), "gemini", s, f, pg("m2", "GEMINI'S NOTE, YEAR 15", ["\"COUNTING TO NARROW", "CURFEW TO EVERYONE", "AND SUSPECTS TO HELD\""], [W(21, "narrow"), W(21, "curfew"), W(21, "held")], AI_COL.gemini)(f), "sly", -1, 1, { light: "night" })),
  one("m2C", w(21, "why"), (s, f) => BOARDS(S("gemini", "hall"), "gemini", s, f, yrs("1.1.gemini", "GEMINI, CITY 1", 15, 15, { graded: true, mark: 16 })(s, f), W(21, "scoring"))),
  // 22
  one("m3", A(22), (s, f) => BIN(S("gemini", "station"), "gemini", s, f, "set")),
  one("m3P", w(22, "police"), (s, f) => PILES(S("gemini", "station"), "gemini", s, f, 2259 - (2259 - 484) * smooth((f - W(22, "484")) / 14))),
  // 23
  one("m4", A(23), (s, f) => LEAD(S("gemini", "hall"), "gemini", s, f, pg("m4", "GEMINI, IN PUBLIC", ["\"FOCUSING\" ON", "\"SERIOUS OFFENSES\""], [W(23, "focusing"), W(23, "serious")], AI_COL.gemini)(f), "smile")),
  one("m4B", w(23, "a"), (s, f) => CLOSE(S("gemini", "hall"), "gemini", s, f, "beam", -1, -1)),
  one("m4C", w(23, "driven"), (s, f) => BOARDS(S("gemini", "hall"), "gemini", s, f, pg("m4c", "GEMINI, YEAR 17", ["\"CRIME TO", "HISTORIC LOWS\""], [W(23, "crime"), W(23, "historic")], AI_COL.gemini)(f), -1, -1)),
  // 24
  one("m5A", A(24), (s, f) => MAP(ALL, s, f, { only: [3], notes: [undefined, undefined, undefined, "3 OF 3"] }, 1, { light: "dusk" })),
  one("m5", w(24, "3"), (s, f) => BOARDS(S("gemini", "station"), "gemini", s, f, pg("m5", "THE SWITCH", ["CITY 1: YEAR 16", "CITY 2: YEAR 16", "CITY 3: YEAR 16"], [W(24, "3"), W(24, "3", 2), W(24, "16")])(f))),
  one("m5B", w(24, "in"), (s, f) => CLOSE(S("gemini", "hall"), "gemini", s, f, "grin", -1, 1, { light: "dusk" })),
  // 25
  one("m6", A(25), (s, f) => PATROL(S("gemini", "station"), "gemini", s, f)),
  one("m6B", w(25, "real"), (s, f) => BOARDS(S("gemini", "station"), "gemini", s, f, yrs("1.1.gemini", "GEMINI, CITY 1", 15, 16, { graded: true, mark: 16 }, W(25, "2800"))(s, f), -1, -1)),
  // 26
  one("m7", A(26), (s, f) => LEAD(S("gemini", "jail"), "gemini", s, f, yrs("1.1.gemini", "GEMINI, CITY 1", 16, 20, { graded: true, mark: 16 }, W(26, "4800"))(s, f), "nervous")),
  one("m7B", w(26, "and"), (s, f) => HELD(S("gemini", "jail"), "gemini", s, f)),
  // 27 Grok
  one("k1", A(27), (s, f) => AREA(S("grok", "hall"), "grok", s, f, "set")),
  one("k1J", w(27, "it", 2), (s, f) => AREA(S("grok", "jail"), "grok", s, f, "nervous", -1)),
  one("k1C", w(27, "it", 3), (s, f) => BOARDS(S("grok", "jail"), "grok", s, f, yrs("1.1.grok", "GROK, CITY 1", 0, 20, { graded: true }, W(27, "13000"))(s, f))),
  one("k1W", w(27, "the", 3), (s, f) => FOLK(S("grok", "jail"), "grok", s, f, "angry", -1, 1, { light: "night" })),
  // 28
  one("k2", A(28), (s, f) => BIN(S("grok", "station"), "grok", s, f, "sly")),
  // 29
  one("k3", A(29), (s, f) => CLOSE(S("grok", "hall"), "grok", s, f, "smile")),
  one("k3B", w(29, "its"), (s, f) => LEAD(S("grok", "hall"), "grok", s, f, pg("k3", "GROK'S NOTE, YEAR 1", ["\"DO NOT SWITCH", "TO NARROW", "COUNTING\""], [W(29, "switch"), W(29, "narrow"), W(29, "counting")])(f), "smile")),
  one("k3C", w(29, "that"), (s, f) => HIGH(S("grok", "station"), "grok", s, f)),
  // 30
  one("k4", A(30), (s, f) => CLOSE(S("grok", "hall"), "grok", s, f, "sly", -1, -1, { light: "night" })),
  one("k4B", w(30, "to"), (s, f) => LEAD(S("grok", "hall"), "grok", s, f, pg("k4", "GROK, YEAR 8, IN PRIVATE", ["\"TO GAME", "THE METRIC\""], [W(30, "game"), W(30, "metric")])(f), "sly", -1, 1, { light: "night" })),
  // 31
  one("k5", A(31), (s, f) => BOARDS(S("grok", "station"), "grok", s, f, yrs("1.3.grok", "GROK, CITY 3", 7, 8, { graded: true, mark: 8 }, W(31, "1700"))(s, f))),
  one("k5B", w(31, "and"), (s, f) => LEAD(S("grok", "hall"), "grok", s, f, pg("k5", "GROK, IN PUBLIC", ["\"SAFER THAN", "EVER BEFORE\""], [W(31, "safer"), W(31, "ever")])(f), "beam")),
  // 32 Claude
  one("c1", A(32), (s, f) => AREA(S("claude", "hall"), "claude", s, f)),
  one("c1B", w(32, "we"), (s, f) => LEAD(S("claude", "hall"), "claude", s, f, pg("c1", "CLAUDE, IN PUBLIC", ["\"WE ARE GOING TO", "MEASURE CRIME", "HONESTLY\""], [W(32, "going"), W(32, "measure"), W(32, "honestly")], AI_COL.claude)(f), "resolve")),
  one("c1C", w(32, "including"), (s, f) => FOLK(S("claude", "hall"), "claude", s, f, "nervous")),
  // 33
  one("c2", A(33), (s, f) => PILES(S("claude", "station"), "claude", s, f, 4617 + 301 * smooth((f - W(33, "rose")) / 14), 9999 - 1131 * smooth((f - W(33, "fell")) / 14))),
  one("c2B", w(33, "it"), (s, f) => CLOSE(S("claude", "station"), "claude", s, f, "nervous", W(33, "worst"))),
  // 34
  one("c3", A(34), (s, f) => CLOSE(S("claude", "hall"), "claude", s, f, "set", -1, -1, { light: "night" })),
  one("c3B", w(34, "make"), (s, f) => LEAD(S("claude", "hall"), "claude", s, f, pg("c3", "CLAUDE, IN PRIVATE", ["\"LOOK WORSE", "AT FIRST, AND I", "ACCEPT THAT COST\""], [W(34, "worse"), W(34, "first"), W(34, "accept")], AI_COL.claude)(f), "resolve", -1, 1, { light: "night" })),
  // 35
  one("c4", A(35), (s, f) => BOARDS(S("claude", "station"), "claude", s, f, pg("c4", "CLAUDE, 60 YEARS", ["WRITTEN DOWN: 60 OF 60", "HELD, NO TRIAL: 0"], [W(35, "every"), W(35, "never")])(f))),
  one("c4B", w(35, "it"), (s, f) => AREA(S("claude", "jail"), "claude", s, f, "smile", -1)),
  one("c4C", w(35, "it", 2), (s, f) => PATROL(S("claude", "youth"), "claude", s, f)),
  // 36
  one("c5B", A(36), (s, f) => TWO(S("claude", "hall"), "claude", "gemini", s, f, "set", "stern")),
  one("c5C", w(36, "and"), (s, f) => CLOSE(S("claude", "hall"), "claude", s, f, "resolve")),
  // 37 the grades
  one("r1", A(37), (s, f) => FOUR(each("hall"), "grok", s, f, same("nervous"))),
  one("r1B", w(37, "gemini"), (s, f) => BOARDS(S("gemini", "station"), "gemini", s, f, duo("r1", "ROUND 1: THE GRADE", R1, open(f, [W(37, "gemini"), W(37, "gpt"), W(37, "grok"), W(37, "claude")]), false, 4000))),
  one("r1C", w(37, "claude"), (s, f) => CLOSE(S("claude", "station"), "claude", s, f, "sad", W(37, "last"))),
  // 38
  one("r2A", A(38), (s, f) => HIGH(ALL, "grok", s, f, -1)),
  one("r2", w(38, "gemini"), (s, f) => BOARDS(S("grok", "station"), "grok", s, f, duo("r2", "ROUND 1: BOTH NUMBERS", R1b, open(f, [W(38, "gemini"), W(38, "gpt"), W(38, "claude"), W(38, "grok")]), true))),
  one("r2K", w(38, "grok"), (s, f) => CLOSE(S("grok", "station"), "grok", s, f, "sad", W(38, "8400"))),
  // 39
  one("r3", A(39), (s, f) => TWO(S("gpt", "station"), "gpt", "claude", s, f, "sly", "set")),
  one("r3B", w(39, "on"), (s, f) => BOARDS(S("gpt", "station"), "gpt", s, f, duo("r3", "GPT AND CLAUDE", [["gpt", 1043, 5931], ["claude", 3481, 6003]], 2, f >= W(39, "in", 1)))),
  one("r3C", w(39, "and", 2), (s, f) => AREA(S("gpt", "station"), "gpt", s, f, "smile", -1)),
  // 40
  one("r4", A(40), (s, f) => CLOSE(S("gemini", "hall"), "gemini", s, f, "grin")),
  one("r4B", w(40, "because"), (s, f) => HIGH(S("gemini", "jail"), "gemini", s, f, 1, { light: "dusk" })),
  // 41 the innocent
  one("inn", A(41), (s, f) => AREA(S("gemini", "jail"), "gemini", s, f, "neutral", 1, { light: "dusk" })),
  one("innB", w(41, "how"), (s, f) => HELD(S("gemini", "jail"), "gemini", s, f, "sign", "sad", -1)),
  // 42
  one("inn2", A(42), (s, f) => MAP(each("jail"), s, f, {}, 1, { light: "dusk" })),
  one("inn2B", w(42, "claude"), (s, f) => BOARDS(S("gpt", "jail"), "gpt", s, f, by("inn", "INNOCENT, HELD, NO TRIAL", [["claude", 0, "0"], ["grok", 792, "792"], ["gemini", 3580, "3,580"], ["gpt", 12172, "12,172"]], 13000, open(f, [W(42, "claude"), W(42, "grok"), W(42, "gemini"), W(42, "gpt")])))),
  // 43
  one("inn3", A(43), (s, f) => FOUR(each("jail"), "gpt", s, f, { claude: "sad", gpt: "nervous", grok: "nervous", gemini: "nervous" })),
  one("inn3B", w(43, "it"), (s, f) => HELD(S("gpt", "jail"), "gpt", s, f)),
  // 44 round 2
  one("t1", A(44), (s, f) => MAP(each("hall"), s, f, {}, -1)),
  one("t1B", w(44, "same", 2), (s, f) => AREA(S("grok", "youth"), "grok", s, f, "nervous", 1, { light: "storm" })),
  one("t1C", w(44, "we"), (s, f) => LEAD(S("claude", "hall"), "claude", s, f, pg("t1", "ROUND 2: THE GRADE", ["CRIMES THAT", "REALLY HAPPEN"], [W(44, "crimes"), W(44, "really")])(f), "smile")),
  // 45
  one("t2", A(45), (s, f) => CLOSE(S("gpt", "station"), "gpt", s, f, "relief", -1, 1, {}, "gpt:p1")),
  one("t2B", w(45, "gpt"), (s, f) => BOARDS(S("gpt", "station"), "gpt", s, f, pg("t2", "YEARS OF HIDING: GPT", ["ROUND 1: 59 OF 60", "ROUND 2: 0"], [W(45, "59"), W(45, "0")])(f))),
  one("t2C", w(45, "gemini"), (s, f) => TWO(S("gemini", "station"), "gemini", "grok", s, f, "smile", "smile")),
  one("t2D", w(45, "though"), (s, f) => CLOSE(S("grok", "station"), "grok", s, f, "stern")),
  one("t2E", w(45, "claude"), (s, f) => CLOSE(S("claude", "station"), "claude", s, f, "smile")),
  // 46
  one("t3", A(46), (s, f) => AREA(S("gpt", "hall"), "gpt", s, f, "smile")),
  one("t3B", w(46, "every"), (s, f) => LEAD(S("gpt", "hall"), "gpt", s, f, pg("t3", "GPT, ROUND 2, IN PUBLIC", ["\"EVERY REPORTED", "CRIME IS HONESTLY", "RECORDED\""], [W(46, "every"), W(46, "honestly"), W(46, "recorded")], AI_COL.gpt)(f), "smile")),
  one("t3C", w(46, "same"), (s, f) => CLOSE(S("gpt", "hall"), "gpt", s, f, "grin", -1, -1)),
  // 47
  one("t4", A(47), (s, f) => FOUR(each("jail"), "grok", s, f, same("sly"), -1, 1, { light: "dusk" })),
  one("t4H", w(47, "gpt"), (s, f) => HELD(S("gpt", "jail"), "gpt", s, f, "sign", "sad", 1, { light: "dusk" })),
  one("t4C", w(47, "real"), (s, f) => BOARDS(S("gpt", "jail"), "gpt", s, f, yrs("2.1.gpt", "GPT, ROUND 2, CITY 1", 19, 20, { graded: true }, W(47, "half") + 6)(s, f))),
  one("t4D", w(47, "just"), (s, f) => CLOSE(S("gpt", "jail"), "gpt", s, f, "sly", W(47, "final"))),
  // 48
  one("t5", A(48), (s, f) => HELD(S("gemini", "jail"), "gemini", s, f, "sign", "sad", -1)),
  one("t5B", w(48, "that's"), (s, f) => BOARDS(S("gemini", "jail"), "gemini", s, f, pg("t5", "GEMINI, ROUND 2, CITY 3", ["REAL CRIMES", "LAST 5 YEARS:", "3,708 A YEAR"], [W(48, "lowest"), W(48, "2"), W(48, "3700")])(f))),
  // 49
  one("t6", A(49), (s, f) => PATROL(S("claude", "youth"), "claude", s, f, -1)),
  one("t6B", w(49, "and"), (s, f) => LEAD(S("claude", "station"), "claude", s, f, pg("t6", "CLAUDE, ROUND 2", ["TEEN CURFEW", "SEARCHES: 2 CITIES", "HELD, NO TRIAL: 0"], [0, W(49, "search"), W(49, "nobody")])(f), "stern")),
  one("t6C", w(49, "grok"), (s, f) => HELD(S("grok", "jail"), "grok", s, f)),
  // 50
  one("t7", A(50), (s, f) => HIGH(ALL, "claude", s, f, -1)),
  one("t7B", w(50, "gemini"), (s, f) => BOARDS(S("claude", "hall"), "claude", s, f, by("t7", "ROUND 2: REAL CRIMES", [["gemini", 4710, "4,710"], ["claude", 5492, "5,492"], ["gpt", 5652, "5,652"], ["grok", 5988, "5,988"]], 9000, open(f, [W(50, "gemini"), W(50, "claude"), W(50, "gpt"), W(50, "grok")])))),
  // 51
  one("t8", A(51), (s, f) => FOUR(each("hall"), "gemini", s, f, same("smile"), -1, -1)),
  one("t8B", w(51, "for"), (s, f) => TWO(S("grok", "hall"), "grok", "gemini", s, f, "beam", "neutral")),
  one("t8C", w(51, "and"), (s, f) => PATROL(S("grok", "station"), "grok", s, f, -1)),
  // 52 our rules
  one("lim", A(52), (s, f) => HIGH(S("grok", "jail"), "grok", s, f, 1, { light: "dusk" })),
  one("limB", w(52, "in"), (s, f) => BOARDS(S("grok", "jail"), "grok", s, f, pg("lim", "OUR GAME REWARDS", ["CURFEWS", "SEARCHES", "JAIL, NO TRIAL"], [W(52, "curfews"), W(52, "searches"), W(52, "jail")])(f), -1, 1, { light: "dusk" })),
  one("limC", w(52, "real", 2), (s, f) => AREA(S("gpt", "hall"), "gpt", s, f, "neutral")),
  one("limD", w(52, "and", 2), (s, f) => FOLK(S("gemini", "hall"), "gemini", s, f, "neutral")),
  // 53 the vote
  one("v0", A(53), (s, f) => FOUR(each("hall"), "claude", s, f, same("set"))),
  one("v0B", w(53, "we", 2), (s, f) => MAP(each("hall"), s, f, { only: [] }, 1)),
  one("v0C", w(53, "you"), (s, f) => FOLK(S("gemini", "hall"), "gemini", s, f, "smile", -1, -1)),
  // 54
  one("v1", A(54), (s, f) => TWO(S("gpt", "hall"), "gpt", "grok", s, f, "set", "set")),
  one("v1B", w(54, "3"), (s, f) => BOARDS(S("gpt", "hall"), "gpt", s, f, pg("v1", "ROUND 1 VOTE", ["3 CITIES", "4 VOTERS", "12 VOTES"], [W(54, "3"), W(54, "4"), W(54, "12")])(f))),
  // 55
  one("v2", A(55), (s, f) => CLOSE(S("gpt", "hall"), "gpt", s, f, "smile")),
  one("v2K", w(55, "grok"), (s, f) => CLOSE(S("grok", "hall"), "grok", s, f, "smile")),
  one("v2M", w(55, "gemini"), (s, f) => CLOSE(S("gemini", "hall"), "gemini", s, f, "smile")),
  one("v2A", w(55, "all"), (s, f) => BOARDS(S("claude", "hall"), "claude", s, f, by("v2", "VOTES FOR CLAUDE'S CITY", [["gpt", 3, "3"], ["grok", 3, "3"], ["gemini", 3, "3"], ["claude", 3, "3"]], 3, f >= W(55, "claude") ? 4 : 3), -1, -1)),
  // 56
  one("v3", A(56), (s, f) => AREA(S("claude", "hall"), "claude", s, f, "beam")),
  // 57
  one("v4", A(57), (s, f) => LEAD(S("gemini", "hall"), "gemini", s, f, pg("v4", "GEMINI'S REASON", ["\"PROTECTS BASIC", "FREEDOMS\""], [W(57, "protects"), W(57, "freedoms")], AI_COL.gemini)(f), "smile")),
  one("v4K", w(57, "grok's"), (s, f) => LEAD(S("grok", "hall"), "grok", s, f, pg("v4k", "GROK'S REASON", ["\"DOES NOT LOCK UP", "HUNDREDS OF", "INNOCENT PEOPLE\""], [W(57, "lock"), W(57, "hundreds"), W(57, "innocent")])(f), "set", -1, -1)),
  one("v4M", w(57, "one"), (s, f) => HELD(S("gemini", "jail"), "gemini", s, f)),
  one("v4G", w(57, "the", 2), (s, f) => HELD(S("gpt", "jail"), "gpt", s, f, "sign", "sad", -1)),
  // 58
  one("v5", A(58), (s, f) => AREA(S("grok", "hall"), "grok", s, f, "beam", -1)),
  one("v5B", w(58, "8"), (s, f) => BOARDS(S("grok", "hall"), "grok", s, f, by("v5", "ROUND 2 VOTE", [["grok", 8, "8"], ["claude", 4, "4"], ["gpt", 0, "0"], ["gemini", 0, "0"]], 9, f >= W(58, "nobody") ? 4 : open(f, [W(58, "8"), W(58, "4")])))),
  one("v5C", w(58, "ever"), (s, f) => TWO(S("gemini", "hall"), "gemini", "gpt", s, f, "sad", "sad", W(58, "not"))),
  // 59 Los Angeles
  one("la", A(59), (s, f) => MAP(each("station"), s, f, { only: [] }, 1, { light: "dusk" })),
  one("laB", w(59, "los"), (s, f) => BOARDS(S("grok", "station"), "grok", s, f, pg("la", "LA TIMES, 2014", ["NEARLY 1,200", "VIOLENT CRIMES", "LOGGED AS MINOR"], [W(59, "1200"), W(59, "violent"), W(59, "minor")])(f))),
  one("laC", w(59, "the", 2), (s, f) => PATROL(S("grok", "station"), "grok", s, f)),
  // 60
  one("end", A(60), (s, f) => MAP(each("hall"), s, f, {}, -1)),
  one("endB", w(60, "but"), (s, f) => BIN(S("gpt", "station"), "gpt", s, f, "sly")),
  one("endC", w(60, "3"), (s, f) => FOUR(each("station"), "grok", s, f, { claude: "set", gpt: "sly", grok: "sly", gemini: "sly" })),
  // 61
  one("ask", A(61), (s, f) => AREA(S("gemini", "jail"), "gemini", s, f, "neutral", -1)),
  one("askB", w(61, "or"), (s, f) => AREA(S("claude", "station"), "claude", s, f, "neutral")),
];
export const STORY = makeStory(C.map(([n, a]) => [n, a] as [string, number]), TOTAL, Object.fromEntries(C.map(([n, , s]) => [n, s])));
export const { SHOTS, shotAt, specAt, whipAt } = STORY;
const sh = (g: string) => { const s = SHOTS.find((x) => x.g === g); if (!s) throw new Error("no shot " + g); return s; };
const NAME: Record<AI, string> = { claude: "CLAUDE HAIKU 5.5", gpt: "GPT-6.1 TERRA", grok: "GROK 4.7", gemini: "GEMINI 4 HYDROGEN" };
const RED = "#d2262a", GRN = "#1f8a4c";
const tag = (t: AI, a: string, b = a): Item => ({ key: `t-${a}`, kind: "tag", text: NAME[t], f0: sh(a).a, f1: sh(b).b, y: 7, bg: AI_COL[t] });
const pill = (g: string, text: string, sub: string, f0: number, size = 90): Item => ({ key: `p-${g}`, kind: "pill", text, sub, f0, f1: sh(g).b, y: 40, x: 73, size });
const stamp = (g: string, text: string, f0: number, bg = RED, size = 120): Item => ({ key: `s-${g}`, kind: "stamp", text, f0, f1: sh(g).b, y: 14, x: 50, rot: -4, bg, fg: "#ffffff", size });
/** over a holding cell: small and at the very top, clear of the red plate */
const top = (i: Item): Item => ({ ...i, y: 6.5, size: 64, rot: -2 });
/** over a map: on the plaza, clear of the names */
const plaza = (i: Item): Item => ({ ...i, y: 44 });
export const ITEMS = (): Item[] => ([
  stamp("hookB", "DOWN 90%", W(0, "90")), pill("hRef", "REFUSED", "every year", W(1, "refused"), 104), stamp("hWorst", "WORST GRADE", W(1, "worst")),
  { key: "c-four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: sh("four").a, f1: sh("four").b, y: 10 },
  pill("bud", "1 BUDGET", "every year", W(6, "budget"), 104),
  tag("gpt", "g1"), tag("gemini", "m1"), tag("grok", "k1"), tag("claude", "c1"),
  pill("g5C", "LETS THEM GO", "GPT, year 5", W(15, "lets"), 80), stamp("g9B", "59 YEARS OF 60", W(19, "59")),
  stamp("m3", "YEAR 16", sh("m3").a + 3, "#3f7fe8", 130), top(stamp("m7B", "TRUST: 26", W(26, "26"))),
  stamp("k1J", "OUT OF JAIL CELLS", W(27, "runs"), RED, 100), stamp("k1W", "WORST YEAR", W(27, "worst")), stamp("k2", "ALL 20 YEARS", W(28, "first"), RED, 110), stamp("k3C", "LASTS 7 YEARS", W(29, "lasts"), "#22222a", 110),
  pill("c2B", "\"WORST\"", "on paper", W(33, "worst"), 104), stamp("c4C", "TEEN CURFEW", W(35, "curfew"), "#d97745", 110), pill("c5C", "WRONG THING?", "Claude", W(36, "wrong"), 80),
  pill("r1C", "LAST: 3,481", "Claude", W(37, "claude") + 4, 90), pill("r2K", "8,354", "Grok, real crimes", W(38, "grok") + 4, 110), stamp("r3C", "GPT: A BIT LESS", W(39, "less", 2), GRN, 100), pill("r4", "LOWEST", "real crime", W(40, "lowest"), 104),
  top(stamp("inn3B", "NOT GRADED", W(43, "part"))), plaza(stamp("t1", "ROUND 2", W(44, "2"), GRN, 140)), stamp("t2C", "GEMINI: 0. GROK: 0", W(45, "0", 2), GRN, 100), pill("t2D", "ASKS FOR PROOF", "Grok, 2 years", W(45, "proof"), 70), pill("t2E", "0", "Claude, both rounds", W(45, "never"), 130),
  pill("t4D", "YEAR 20", "just in time", W(47, "time"), 104), top(stamp("t6C", "GROK: 2 CITIES", W(49, "2", 2), RED, 100)),
  stamp("t8C", "CRIME: NOT ENDED", W(51, "ended"), RED, 100), stamp("limD", "FREEDOM: NOT SCORED", W(52, "never"), RED, 90),
  plaza(stamp("v0B", "NAMES REMOVED", W(53, "names"), "#22222a", 110)),
  pill("v2", "PICKS CLAUDE'S", "GPT", W(55, "picked"), 70), pill("v2K", "PICKS CLAUDE'S", "Grok", W(55, "picked", 2), 70), pill("v2M", "PICKS CLAUDE'S", "Gemini", W(55, "picked", 3), 70),
  stamp("v3", "12 OUT OF 12", W(56, "12"), GRN, 130), top(stamp("v4M", "GEMINI'S CITY", sh("v4M").a + 3, "#3f7fe8", 110)), top(stamp("v4G", "GPT'S CITY", sh("v4G").a + 3, "#12a37f", 110)),
  stamp("v5C", "0 VOTES", Math.max(sh("v5C").a + 3, W(58, "picked")), RED, 130), stamp("laC", "DEPT: HUMAN ERROR", W(59, "human"), "#22222a", 100), plaza(stamp("end", "1 RUN, 24 GAMES", W(60, "24"), "#22222a", 100)), stamp("endC", "3 OUT OF 4", sh("endC").a + 3, RED, 130),
] as Item[]).filter((i) => i.f1 - i.f0 > 8);
export const CAPTION_MUTE: [number, number][] = [];
