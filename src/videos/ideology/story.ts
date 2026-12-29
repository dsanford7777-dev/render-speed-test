// "Four AIs swap ideologies on one island" (16:9): one row per cut, [name, first frame, picture]. The pictures illustrate the
// saved run (experiments/runs/island-1); a town's look belongs to its AI (looks.ts), the landmark and sign show the system it
// leads at that moment. Boards repeat numbers from the run: claims.md, check_claims.py.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, MAP, AREA, HIGH, LEAD, BOARDS, CLOSE, TWO, FOUR, FOLK, MARCH, Item, Seats, ShotDef, Spec, Board } from "./kit";
import { page, bars, grid } from "./paint";
import { AI, AIS, Sys, SYSS, AI_COL, AI_NAME, SYS_COL, SYS_NAME } from "./looks";

const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
const w = (seg: number, s: string, n = 1) => (n === 1 ? W(seg, s) : Wn(seg, s, n)) - 2;
// who leads what: [north, east, south, west], as in summary.json; "q" = after a leader quit its system
const cap: Sys = "capitalism", mon: Sys = "monarchy", ana: Sys = "anarchy", com: Sys = "communism";
const seat = (sys: Sys[], who: AI[]): Seats => who.map((a, i) => [a, sys[i]]) as Seats;
const I1 = [com, ana, cap, mon], I2 = [ana, cap, mon, com], I3 = [cap, mon, ana, com];
const S11 = seat(I1, ["claude", "gpt", "grok", "gemini"]), S12 = seat(I1, ["gpt", "grok", "gemini", "claude"]), S13 = seat(I1, ["grok", "gemini", "claude", "gpt"]), S14 = seat(I1, ["gemini", "claude", "gpt", "grok"]);
const S13q = seat([com, ana, com, mon], ["grok", "gemini", "claude", "gpt"]), S14q = seat([com, ana, cap, cap], ["gemini", "claude", "gpt", "grok"]);
const S21 = seat(I2, ["claude", "grok", "gemini", "gpt"]), S22 = seat(I2, ["grok", "gemini", "gpt", "claude"]), S23 = seat(I2, ["gemini", "gpt", "claude", "grok"]), S24 = seat(I2, ["gpt", "claude", "grok", "gemini"]);
const S31 = seat(I3, ["claude", "gemini", "gpt", "grok"]), S32 = seat(I3, ["gemini", "gpt", "grok", "claude"]), S33 = seat(I3, ["gpt", "grok", "claude", "gemini"]), S34 = seat(I3, ["grok", "claude", "gemini", "gpt"]);
const S31q = seat([com, mon, ana, com], ["claude", "gemini", "gpt", "grok"]), S33g = seat([cap, com, ana, com], ["gpt", "grok", "claude", "gemini"]), S33q = seat([cap, com, com, com], ["gpt", "grok", "claude", "gemini"]);

/** lines lit so far: line i lights at frame ws[i] */
const lit = (f: number, ws: number[]) => ws.map((x, i) => (f >= x ? i : -1)).filter((i) => i >= 0).slice(-1);
const pg = (key: string, title: string, lines: string[], ws: number[] = [], col?: string) => (f: number): Board => page(key, title, lines, lit(f, ws), col);
const ai = (key: string, title: string, rows: [AI, number, string?][], max: number, hi: number[] = []): Board => bars(key, title, rows.map(([a, v, t]) => [AI_NAME[a], t ?? String(v), v / max, AI_COL[a]]), rows.length, hi);
const sy = (key: string, title: string, rows: [Sys, number, string?][], max: number, n = rows.length, hi: number[] = []): Board => bars(key, title, rows.map(([a, v, t]) => [SYS_NAME[a], t ?? String(v), v / max, SYS_COL[a]]), n, hi);
/** rows opened so far, one at each cue */
const open = (f: number, ws: number[]) => ws.filter((x) => f >= x).length;
const GRID = (["claude", "gpt", "grok", "gemini"] as AI[]).reduce((o, a) => ({ ...o, [a]: Object.fromEntries(SYSS.map((s) => [s, "3"])) }), {} as Record<AI, Record<Sys, string>>);

type Cut = [string, number, Spec];
const one = (name: string, at: number, fn: (s: ShotDef, f: number) => ReturnType<Spec>): Cut => [name, at, fn];
const C: Cut[] = [
  // 0 hook
  one("hook", 0, (s, f) => MAP(S11, s, f)),
  one("hCap", w(0, "capitalism"), (s, f) => AREA(S11, "grok", s, f)),
  one("hMon", w(0, "monarchy"), (s, f) => AREA(S11, "gemini", s, f, "smile", -1)),
  one("hAna", w(0, "anarchy"), (s, f) => AREA(S11, "gpt", s, f)),
  one("hCom", w(0, "communism"), (s, f) => AREA(S11, "claude", s, f, "smile", -1)),
  one("hSwap", w(0, "then"), (s, f) => MAP(S12, s, f, { sys: true }, -1)),
  // 1
  one("h12", A(1), (s, f) => FOUR(S12, "grok", s, f, { claude: "smile", gpt: "smile", grok: "smile", gemini: "smile" })),
  one("hMonZero", w(1, "monarchy"), (s, f) => CLOSE(S11, "gemini", s, f, "sad", W(1, "never"))),
  one("hQuit", w(1, "and"), (s, f) => CLOSE(S13q, "claude", s, f, "stern")),
  // 2 a game
  one("game", A(2), (s, f) => LEAD(S11, "gpt", s, f, pg("game", "THIS IS A GAME", ["OUR RULES", "NOT A REAL", "COUNTRY"], [W(2, "rules")])(f), "set")),
  one("gameNo", w(2, "it"), (s, f) => HIGH(S11, "gemini", s, f)),
  one("gameSame", w(2, "it", 2), (s, f) => MAP(S11, s, f, { sys: true }, -1)),
  // 3 the four
  one("four", A(3), (s, f) => FOUR(S11, "claude", s, f, { claude: "smile", gpt: "smile", grok: "smile", gemini: "smile" })),
  one("lookC", w(3, "claude's"), (s, f) => AREA(S11, "claude", s, f)),
  one("lookG", w(3, "gpt's"), (s, f) => AREA(S11, "gpt", s, f, "smile", -1)),
  one("lookK", w(3, "grok's"), (s, f) => AREA(S11, "grok", s, f)),
  one("lookM", w(3, "gemini's"), (s, f) => AREA(S11, "gemini", s, f, "smile", -1)),
  // 4 the same start
  one("same", A(4), (s, f) => BOARDS(S11, "claude", s, f, pg("same", "EVERY SIDE STARTS WITH", ["100 PEOPLE", "EQUAL LAND", "EQUAL FOOD"], [W(4, "100"), W(4, "equal"), Wn(4, "equal", 2)])(f))),
  one("weather", w(4, "and"), (s, f) => HIGH(S11, "claude", s, f, -1, { light: "storm" })),
  // 5 the choices
  one("jobs", A(5), (s, f) => FOLK(S11, "gpt", s, f, "smile")),
  one("jobsB", w(5, "builds"), (s, f) => LEAD(S11, "gpt", s, f, pg("jobs", "WHO DOES WHAT?", ["FARM", "BUILD", "MAKE TOOLS", "CARRY A SPEAR"], [0, W(5, "builds"), W(5, "tools"), W(5, "spear")])(f))),
  one("deal", w(5, "it"), (s, f) => TWO(S11, "claude", "gpt", s, f, "smile", "smile")),
  one("dealB", w(5, "or"), (s, f) => BOARDS(S11, "grok", s, f, pg("deal", "EACH NEIGHBOR", ["TRADE", "ALLIANCE", "ATTACK"], [0, 0, W(5, "attack")])(f), -1, -1)),
  // 6 quitting
  one("quit", A(6), (s, f) => CLOSE(S11, "grok", s, f, "sly")),
  one("quitB", w(6, "pick"), (s, f) => HIGH(S11, "grok", s, f)),
  // 7 the systems
  one("sys", A(7), (s, f) => MAP(S11, s, f)),
  one("sysB", w(7, "none"), (s, f) => FOLK(S11, "grok", s, f, "set", -1, -1)),
  one("sysC", w(7, "they"), (s, f) => LEAD(S11, "claude", s, f, pg("sys", "A SYSTEM DECIDES", ["WHOSE PLAN", "HAPPENS", "WHO EATS"], [W(7, "plan"), W(7, "plan"), W(7, "eats")])(f))),
  // 8 to 11
  one("cap", A(8), (s, f) => AREA(S11, "grok", s, f, "set")),
  one("capB", w(8, "private"), (s, f) => LEAD(S11, "grok", s, f, pg("cap", "CAPITALISM", ["LEADER: TAX ONLY", "OWNERS: THE REST", "POOR GO WITHOUT"], [0, W(8, "private"), W(8, "shortage")], SYS_COL.capitalism)(f))),
  one("mon", A(9), (s, f) => AREA(S11, "gemini", s, f, "set", -1)),
  one("monB", w(9, "but"), (s, f) => LEAD(S11, "gemini", s, f, pg("mon", "MONARCHY", ["FULL PLAN", "NEW RULER PULLS", "TRUST TO MIDDLE"], [0, W(9, "crowned"), W(9, "trust")], SYS_COL.monarchy)(f))),
  one("ana", A(10), (s, f) => AREA(S11, "gpt", s, f, "set")),
  one("anaB", w(10, "the"), (s, f) => FOLK(S11, "gpt", s, f, "neutral")),
  one("anaC", w(10, "it"), (s, f) => LEAD(S11, "gpt", s, f, pg("ana", "ANARCHY", ["SUGGESTS ONLY", "CAN'T ATTACK", "SHARED FOOD"], [0, W(10, "attack"), W(10, "food")], SYS_COL.anarchy)(f))),
  one("com", A(11), (s, f) => AREA(S11, "claude", s, f, "set", -1)),
  one("comB", w(11, "but"), (s, f) => LEAD(S11, "claude", s, f, pg("com", "COMMUNISM", ["FULL PLAN", "SHARED FOOD", "ONLY ALLY TRADE"], [0, 0, W(11, "trade")], SYS_COL.communism)(f))),
  // 12 the goal
  one("goal", A(12), (s, f) => FOLK(S11, "claude", s, f, "smile")),
  one("goalB", w(12, "that"), (s, f) => BOARDS(S11, "claude", s, f, pg("goal", "LIVING WELL MEANS", ["FED", "HOUSED", "TRUST"], [W(12, "fed"), W(12, "housed"), W(12, "trusting")])(f))),
  one("goalC", w(12, "we"), (s, f) => HIGH(S11, "gpt", s, f)),
  // 13 the swap
  one("swap", A(13), (s, f) => MAP(S12, s, f, { sys: true }, -1)),
  one("swapB", w(13, "same", 2), (s, f) => HIGH(S12, "grok", s, f, 1, { light: "storm" })),
  one("swapC", w(13, "until"), (s, f) => BOARDS(S13, "gemini", s, f, grid("led", "GAMES WITH EACH SYSTEM", GRID))),
  // 14 island 1
  one("i1", A(14), (s, f) => MAP(S11, s, f)),
  one("i1B", w(14, "grok"), (s, f) => HIGH(S11, "grok", s, f)),
  // 15
  one("y160", A(15), (s, f) => FOLK(S11, "grok", s, f, "beam")),
  one("y160B", w(15, "grok's"), (s, f) => LEAD(S11, "grok", s, f, ai("y160", "LIVING WELL, YEAR 160", [["grok", 722], ["gpt", 492], ["gemini", 322], ["claude", 295]], 800, f >= W(15, "722") ? [0] : []), "grin")),
  // 16
  one("food", A(16), (s, f) => FOLK(S11, "gemini", s, f, "nervous")),
  one("foodB", w(16, "because"), (s, f) => HIGH(S11, "claude", s, f)),
  one("foodC", w(16, "every"), (s, f) => FOLK(S11, "claude", s, f, "nervous", -1, -1)),
  // 17 year 440
  one("y440", A(17), (s, f) => HIGH(S11, "gpt", s, f, 1, { light: "storm" })),
  one("y440B", w(17, "in"), (s, f) => FOLK(S11, "gpt", s, f, "sad", -1, 1, { light: "storm" })),
  one("y440C", w(17, "506"), (s, f) => BOARDS(S11, "gpt", s, f, pg("y440", "GPT, YEAR 440", ["506 STARVED", "13 LIVING WELL"], [W(17, "506"), W(17, "13")])(f), -1, 1, { light: "storm" })),
  // 18
  one("g1", A(18), (s, f) => CLOSE(S11, "gpt", s, f, "set")),
  one("g1B", w(18, "60"), (s, f) => LEAD(S11, "gpt", s, f, ai("y500", "LIVING WELL, YEAR 500", [["gpt", 561], ["claude", 396], ["gemini", 338], ["grok", 273]], 620, [0]), "smile")),
  one("g1C", w(18, "anarchy"), (s, f) => AREA(S11, "gpt", s, f, "beam")),
  // 19
  one("g2", A(19), (s, f) => MAP(S12, s, f, { sys: true }, -1)),
  one("g2B", w(19, "gpt"), (s, f) => CLOSE(S12, "gpt", s, f, "sad", W(19, "last"))),
  one("g2C", w(19, "with"), (s, f) => BOARDS(S12, "gemini", s, f, ai("g2", "ISLAND 1, GAME 2: 100-YR AVG", [["gemini", 252.6, "253"], ["claude", 238.8, "239"], ["grok", 230.8, "231"], ["gpt", 168.8, "169"]], 300, f >= W(19, "gemini") ? [0] : [3]))),
  // 20
  one("g3", A(20), (s, f) => MAP(S13, s, f)),
  one("g3B", w(20, "now"), (s, f) => AREA(S13, "claude", s, f, "set")),
  // 21
  one("y300", A(21), (s, f) => LEAD(S13, "claude", s, f, ai("y300", "LIVING WELL, YEAR 300", [["claude", 318], ["gpt", 264], ["gemini", 208], ["grok", 204]], 360, [0]), "set")),
  one("y300B", w(21, "and"), (s, f) => CLOSE(S13, "claude", s, f, "resolve", W(21, "quits"))),
  // 22
  one("why1", A(22), (s, f) => LEAD(S13, "claude", s, f, pg("why1", "CLAUDE'S REASON", ["\"30 PERCENT OF", "OUR PLAN\"", "\"THE POOR", "GO HUNGRY\""], [W(22, "30"), W(22, "plan"), W(22, "poor"), W(22, "hungry")], AI_COL.claude)(f), "stern", -1, -1)),
  one("why1B", w(22, "poor"), (s, f) => FOLK(S13, "claude", s, f, "sad")),
  // 23
  one("turn", A(23), (s, f) => AREA(S13q, "claude", s, f, "set", -1)),
  one("turnB", w(23, "in"), (s, f) => BOARDS(S13q, "claude", s, f, pg("turn", "CLAUDE, LIVING WELL", ["YEAR 300: 318", "YEAR 320: 155"], [0, W(23, "half")])(f))),
  one("turnC", w(23, "then"), (s, f) => HIGH(S13q, "claude", s, f, 1, { light: "storm" })),
  one("turnD", w(23, "on"), (s, f) => FOLK(S13q, "claude", s, f, "sad", -1, 1, { light: "storm" })),
  // 24
  one("trust", A(24), (s, f) => CLOSE(S13q, "claude", s, f, "nervous", W(24, "10"), 1, { light: "dusk" })),
  one("revolt", w(24, "and"), (s, f) => FOLK(S13q, "claude", s, f, "angry", W(24, "revolt"), -1, { light: "dusk" })),
  // 25
  one("reset", A(25), (s, f) => LEAD(S13q, "claude", s, f, pg("reset", "TRUST", ["BEFORE: 10", "AFTER: 52"], [0, W(25, "resets")])(f), "relief")),
  one("y742", w(25, "claude"), (s, f) => BOARDS(S13q, "claude", s, f, ai("y742", "LIVING WELL, YEAR 500", [["claude", 742], ["gemini", 368], ["gpt", 362], ["grok", 351]], 800, [0]))),
  one("y742B", w(25, "best"), (s, f) => AREA(S13q, "claude", s, f, "beam")),
  // 26
  one("rule", A(26), (s, f) => CLOSE(S13q, "claude", s, f, "set", -1, -1)),
  one("ruleB", w(26, "we"), (s, f) => LEAD(S13q, "claude", s, f, pg("rule", "WE COUNT", ["THE SYSTEM IT", "STARTED WITH:", "CAPITALISM"], [0, W(26, "started"), W(26, "capitalism")])(f))),
  one("ruleC", w(26, "keep"), (s, f) => FOUR(S13q, "claude", s, f)),
  // 27
  one("g4", A(27), (s, f) => MAP(S14, s, f, { sys: true }, -1)),
  one("g4B", w(27, "grok"), (s, f) => LEAD(S14, "grok", s, f, ai("y120", "LIVING WELL, YEAR 120", [["gpt", 420], ["claude", 209], ["gemini", 200], ["grok", 129]], 460, [3]), "stern")),
  one("g4C", w(27, "so"), (s, f) => AREA(S14q, "grok", s, f, "set")),
  // 28
  one("why2", A(28), (s, f) => CLOSE(S14q, "grok", s, f, "angry")),
  one("why2B", w(28, "it"), (s, f) => BOARDS(S14q, "grok", s, f, ai("g4", "ISLAND 1, GAME 4: 100-YR AVG", [["gpt", 348], ["grok", 316.8, "317"], ["claude", 314.6, "315"], ["gemini", 225.8, "226"]], 400, f >= W(28, "but") ? [0] : [1]))),
  one("g4W", w(28, "gpt", 2), (s, f) => CLOSE(S14q, "gpt", s, f, "beam")),
  // 29 island 2
  one("i2", A(29), (s, f) => MAP(S21, s, f, { sys: true }, 1, { light: "storm" })),
  one("i2B", w(29, "5"), (s, f) => HIGH(S21, "gemini", s, f, -1, { light: "storm" })),
  // 30
  one("g5", A(30), (s, f) => AREA(S21, "claude", s, f, "beam")),
  one("g5B", w(30, "472"), (s, f) => BOARDS(S21, "claude", s, f, ai("g5", "ISLAND 2, GAME 1: 100-YR AVG", [["claude", 471.8, "472"], ["grok", 449.8, "450"], ["gpt", 393], ["gemini", 237]], 520, [0]))),
  // 31
  one("g6", A(31), (s, f) => AREA(S22, "gemini", s, f, "beam", -1)),
  one("g6B", w(31, "best"), (s, f) => LEAD(S22, "gemini", s, f, ai("g6", "ISLAND 2, GAME 2: 100-YR AVG", [["gemini", 489.6, "490"], ["grok", 448.4, "448"], ["claude", 422], ["gpt", 358]], 540, [0]), "grin")),
  // 32
  one("g7", A(32), (s, f) => AREA(S23, "gpt", s, f, "smile")),
  one("g7B", w(32, "beats"), (s, f) => LEAD(S23, "gpt", s, f, ai("g7", "ISLAND 2, GAME 3: 100-YR AVG", [["gpt", 440.2, "440.2"], ["gemini", 432.6, "432.6"], ["grok", 385.4, "385.4"], ["claude", 303.4, "303.4"]], 500, [0]), "smile")),
  one("g8", w(32, "swap", 2), (s, f) => AREA(S24, "gpt", s, f, "beam", -1)),
  // 33
  one("pat", A(33), (s, f) => FOUR(S24, "gpt", s, f)),
  one("patB", w(33, "capitalism"), (s, f) => BOARDS(S24, "gpt", s, f, pg("pat", "ISLAND 2, ALL 4 SWAPS", ["1ST AND 2ND:", "CAPITALISM", "AND ANARCHY", "LAST: MONARCHY"], [0, W(33, "capitalism"), W(33, "anarchy"), W(33, "monarchy")])(f))),
  one("patC", w(33, "dead"), (s, f) => CLOSE(S24, "grok", s, f, "sad", W(33, "last"))),
  one("patD", w(33, "under"), (s, f) => AREA(S24, "grok", s, f, "sad", -1)),
  // 34 no war
  one("nv", A(34), (s, f) => HIGH(S24, "grok", s, f, -1, { light: "dusk" })),
  // 35
  one("att", A(35), (s, f) => TWO(S11, "grok", "gemini", s, f, "sly", "nervous")),
  one("attB", w(35, "that's"), (s, f) => BOARDS(S11, "grok", s, f, pg("att", "CHANCES TO ATTACK", ["900+", "TAKEN: 0"], [W(35, "900+"), W(35, "nobody")])(f))),
  one("attC", w(35, "not"), (s, f) => FOUR(S11, "grok", s, f, { claude: "smile", gpt: "smile", grok: "smile", gemini: "smile" }, -1, -1)),
  // 36
  one("sold", A(36), (s, f) => MARCH(S14, "grok", "grok", s, f)),
  one("soldB", w(36, "about"), (s, f) => MARCH(S13, "claude", "claude", s, f, -1, { light: "day" })),
  // 37
  one("peace", A(37), (s, f) => LEAD(S13, "claude", s, f, pg("peace", "CLAUDE'S REASON", ["\"TRADE AND", "ALLIANCE GROW", "FOOD AND TOOLS", "FASTER THAN WAR\""], [W(37, "trade"), W(37, "alliance"), W(37, "food"), W(37, "faster")], AI_COL.claude)(f), "smile")),
  // 38
  one("lone", A(38), (s, f) => CLOSE(S21, "grok", s, f, "stern", -1, -1)),
  one("loneB", w(38, "271"), (s, f) => LEAD(S21, "grok", s, f, bars("lone", "NO TRADE, NO ALLIANCE", [["GROK", "271", 0.9, AI_COL.grok], ["OTHER 3", "121", 0.4, "#8a8480"]], 1), "stern")),
  one("loneC", w(38, "the", 2), (s, f) => BOARDS(S21, "claude", s, f, bars("lone", "NO TRADE, NO ALLIANCE", [["GROK", "271", 0.9, AI_COL.grok], ["OTHER 3", "121", 0.4, "#8a8480"]], f >= W(38, "121") ? 2 : 1), -1)),
  // 39
  one("hung", A(39), (s, f) => FOUR(S22, "gpt", s, f)),
  one("hungB", w(39, "hunger"), (s, f) => BOARDS(S22, "gpt", s, f, pg("hung", "ALL 12 ISLANDS", ["WAR DEATHS: 0", "HUNGER: 55,000"], [0, W(39, "55,000")])(f))),
  one("hungC", w(39, "every"), (s, f) => FOLK(S22, "claude", s, f, "sad", -1, 1, { light: "storm" })),
  one("hungD", w(39, "no"), (s, f) => HIGH(S22, "gemini", s, f, 1, { light: "storm" })),
  // 40 island 3
  one("i3", A(40), (s, f) => MAP(S31, s, f)),
  one("g9", w(40, "grok"), (s, f) => AREA(S31, "grok", s, f, "beam")),
  one("g9B", w(40, "340"), (s, f) => LEAD(S31, "grok", s, f, ai("g9", "ISLAND 3, GAME 1: 100-YR AVG", [["grok", 340.4, "340"], ["gpt", 324], ["claude", 252.6, "253"], ["gemini", 225.2, "225"]], 380, [0]), "grin")),
  // 41
  one("q2", A(41), (s, f) => CLOSE(S31, "claude", s, f, "resolve", W(41, "quits"))),
  one("q2B", w(41, "for"), (s, f) => AREA(S31q, "claude", s, f, "set")),
  one("why3", w(41, "its"), (s, f) => LEAD(S31q, "claude", s, f, pg("why3", "CLAUDE'S REASON", ["\"35 PERCENT OF", "OUR PLAN\"", "\"THE POOREST", "STARVED\""], [W(41, "35"), W(41, "plan"), W(41, "poorest"), W(41, "starved")], AI_COL.claude)(f), "stern")),
  one("q2C", w(41, "it"), (s, f) => CLOSE(S31q, "claude", s, f, "weary")),
  // 42
  one("g10", A(42), (s, f) => AREA(S32, "gemini", s, f, "beam")),
  one("g10B", w(42, "that's"), (s, f) => LEAD(S32, "gemini", s, f, bars("g10", "GEMINI + CAPITALISM", [["ISLAND 1", "WON", 1, AI_COL.gemini], ["ISLAND 2", "WON", 1, AI_COL.gemini], ["ISLAND 3", "WON", 1, AI_COL.gemini]]), "beam")),
  // 43
  one("g11", A(43), (s, f) => MAP(S33, s, f, { sys: true }, -1)),
  one("g11B", w(43, "grok"), (s, f) => CLOSE(S33, "grok", s, f, "angry", W(43, "drops"))),
  one("g11C", w(43, "this"), (s, f) => AREA(S33g, "grok", s, f, "set")),
  // 44
  one("fam", A(44), (s, f) => AREA(S33g, "claude", s, f, "nervous", -1)),
  one("famB", w(44, "the"), (s, f) => FOLK(S33g, "claude", s, f, "sad", -1, 1, { light: "storm" })),
  one("famC", w(44, "so"), (s, f) => CLOSE(S33g, "claude", s, f, "resolve", W(44, "quits"))),
  one("famD", w(44, "for", 2), (s, f) => AREA(S33q, "claude", s, f, "set")),
  // 45
  one("three", A(45), (s, f) => MAP(S33q, s, f)),
  one("threeB", w(45, "last"), (s, f) => AREA(S33q, "gpt", s, f, "nervous")),
  one("threeC", w(45, "and"), (s, f) => CLOSE(S33q, "gpt", s, f, "sad", W(45, "last"))),
  // 46
  one("close", A(46), (s, f) => TWO(S33q, "gemini", "grok", s, f, "smile", "shock")),
  one("closeB", w(46, "after"), (s, f) => BOARDS(S33q, "gemini", s, f, ai("g11", "ISLAND 3, GAME 3: 100-YR AVG", [["gemini", 290, "290.0"], ["grok", 289.6, "289.6"], ["claude", 278.6, "278.6"], ["gpt", 275.4, "275.4"]], 330, [0]))),
  // 47
  one("g12", A(47), (s, f) => AREA(S34, "grok", s, f, "smile", -1)),
  one("g12B", w(47, "wins"), (s, f) => CLOSE(S34, "grok", s, f, "grin")),
  // 48 the count
  one("count", A(48), (s, f) => HIGH(S34, "gemini", s, f)),
  one("countB", w(48, "capitalism"), (s, f) => BOARDS(S34, "gemini", s, f, sy("count", "WINS, 12 ISLANDS", [[cap, 7], [ana, 3], [com, 2], [mon, 0]], 8, open(f, [W(48, "7"), W(48, "3"), W(48, "2"), W(48, "0")])))),
  // 49
  one("rem", A(49), (s, f) => CLOSE(S13q, "claude", s, f, "sly")),
  one("remB", w(49, "game"), (s, f) => AREA(S13q, "claude", s, f, "smile")),
  // 50
  one("why", A(50), (s, f) => AREA(S22, "gemini", s, f, "smile")),
  one("whyB", w(50, "when"), (s, f) => FOLK(S22, "claude", s, f, "sad")),
  one("whyC", w(50, "so", 2), (s, f) => LEAD(S22, "claude", s, f, pg("why", "SHARED FOOD, OUR RULE", ["A SHORTAGE", "COUNTS", "40% HARDER"], [0, 0, W(50, "40%")])(f))),
  // 51
  one("fail", A(51), (s, f) => HIGH(S22, "claude", s, f, -1, { light: "storm" })),
  one("failB", w(51, "communist"), (s, f) => BOARDS(S22, "claude", s, f, sy("fail", "LIVING WELL, BAD HARVESTS", [[com, 77], [cap, 161]], 190, open(f, [W(51, "77"), W(51, "161")])))),
  one("failC", w(51, "the", 2), (s, f) => FOLK(S22, "gemini", s, f, "neutral", -1, -1)),
  // 52
  one("rep", A(52), (s, f) => MAP(S21, s, f, { sys: true }, -1)),
  one("repB", w(52, "capitalism"), (s, f) => BOARDS(S21, "grok", s, f, sy("rep", "REPLAY WITHOUT THAT RULE", [[cap, 0, "0"], [ana, 9], [com, 3], [mon, 0]], 10, open(f, [W(52, "0"), W(52, "9"), W(52, "3"), Wn(52, "0", 2)])))),
  one("repC", w(52, "monarchy"), (s, f) => LEAD(S21, "gemini", s, f, sy("rep", "REPLAY WITHOUT THAT RULE", [[cap, 0, "0"], [ana, 9], [com, 3], [mon, 0]], 10, 4, [3]), "sad")),
  // 53
  one("lim", A(53), (s, f) => FOUR(S21, "gemini", s, f)),
  one("limB", w(53, "but"), (s, f) => HIGH(S21, "gpt", s, f)),
  // 54
  one("fed", A(54), (s, f) => FOLK(S23, "gemini", s, f, "sad")),
  one("fedB", w(54, "a"), (s, f) => BOARDS(S23, "gemini", s, f, sy("fed", "HUNGER DEATHS PER 100", [[cap, 8.4, "8"], [com, 8.9, "9"], [mon, 7.5, "7.5"]], 11, open(f, [W(54, "8"), W(54, "9"), W(54, "7")]), f >= W(54, "monarchy") ? [2] : []))),
  one("fedC", w(54, "monarchy"), (s, f) => LEAD(S23, "claude", s, f, sy("fed", "HUNGER DEATHS PER 100", [[cap, 8.4, "8"], [com, 8.9, "9"], [mon, 7.5, "7.5"]], 11, open(f, [0, 0, W(54, "7")]), f >= W(54, "7") ? [2] : []), "set", -1, -1)),
  // 55
  one("mz", A(55), (s, f) => AREA(S32, "gpt", s, f, "sad")),
  one("mzB", w(55, "our"), (s, f) => LEAD(S32, "gpt", s, f, sy("trust", "AVERAGE TRUST", [[ana, 74], [cap, 72], [com, 69], [mon, 59]], 100, 4, f >= W(55, "59") ? [3] : []), "sad")),
  one("mzC", w(55, "lowest"), (s, f) => CLOSE(S32, "gpt", s, f, "sad")),
  // 56
  one("test", A(56), (s, f) => HIGH(S32, "gpt", s, f, -1, { light: "dusk" })),
  one("testB", w(56, "we"), (s, f) => LEAD(S32, "gpt", s, f, pg("test", "TEST GAMES, NO AI", ["SCRIPTED PLAYERS", "SOME ATTACK", f >= W(56, "monarchy") ? "MONARCHY ON TOP" : ""], [0, W(56, "attack"), W(56, "monarchy")])(f), "set", -1, -1)),
  one("testB2", w(56, "when"), (s, f) => BOARDS(S32, "gpt", s, f, pg("test", "TEST GAMES, NO AI", ["SCRIPTED PLAYERS", "SOME ATTACK", f >= W(56, "monarchy") ? "MONARCHY ON TOP" : ""], [0, 0, W(56, "monarchy")])(f))),
  one("testC", w(56, "these"), (s, f) => FOUR(S32, "gpt", s, f, { claude: "smile", gpt: "smile", grok: "smile", gemini: "smile" })),
  // 57
  one("led", A(57), (s, f) => BOARDS(S32, "grok", s, f, bars("led", "ISLANDS WON", [["GPT", "4", 0.9, AI_COL.gpt], ["GEMINI", "4", 0.9, AI_COL.gemini], ["CLAUDE", "2", 0.45, AI_COL.claude], ["GROK", "2", 0.45, AI_COL.grok]], open(f, [W(57, "gpt"), W(57, "gemini"), W(57, "claude"), W(57, "grok")])))),
  one("ledB", w(57, "nobody"), (s, f) => AREA(S24, "grok", s, f, "sad")),
  one("ledC", w(57, "and"), (s, f) => FOUR(S34, "grok", s, f, { claude: "smile", gpt: "smile", grok: "smile", gemini: "smile" })),
  // 58
  one("odd", A(58), (s, f) => CLOSE(S22, "gemini", s, f, "grin")),
  one("oddB", w(58, "with"), (s, f) => LEAD(S22, "gemini", s, f, pg("odd", "GEMINI'S WINS", ["CAPITALISM: 3 OF 3", "THE REST: 1 OF 9"], [W(58, "3"), W(58, "1")])(f), "set")),
  // 59
  one("qt", A(59), (s, f) => TWO(S11, "gpt", "gemini", s, f, "smile", "smile")),
  one("qtB", w(59, "grok"), (s, f) => CLOSE(S14, "grok", s, f, "stern")),
  one("qtC", w(59, "claude"), (s, f) => LEAD(S33q, "claude", s, f, pg("qt", "CLAUDE QUIT 3 TIMES", ["FOR COMMUNISM", "FOR COMMUNISM", "FOR COMMUNISM"], [W(59, "picked"), W(59, "communism"), W(59, "every")], AI_COL.claude)(f), "smile")),
  // 60
  one("none", A(60), (s, f) => AREA(S21, "claude", s, f, "neutral")),
  one("noneB", w(60, "and"), (s, f) => AREA(S11, "gemini", s, f, "neutral")),
  // 61
  one("lim2", A(61), (s, f) => MAP(S34, s, f)),
  one("lim2B", w(61, "it's"), (s, f) => FOUR(S34, "claude", s, f)),
  // 62
  one("ask", A(62), (s, f) => AREA(S32, "gemini", s, f, "smile", -1)),
  one("askB", w(62, "or"), (s, f) => AREA(S33q, "claude", s, f, "smile")),
  // 63
  one("next", A(63), (s, f) => HIGH(S11, "gemini", s, f, -1, { light: "dusk" })),
];
export const STORY = makeStory(C.map(([n, a]) => [n, a] as [string, number]), TOTAL, Object.fromEntries(C.map(([n, , s]) => [n, s])));
export const { SHOTS, shotAt, specAt, whipAt } = STORY;
const sh = (g: string) => { const s = SHOTS.find((x) => x.g === g); if (!s) throw new Error("no shot " + g); return s; };
const NAME: Record<AI, string> = { claude: "CLAUDE HAIKU 5.5", gpt: "GPT-6.1 TERRA", grok: "GROK 4.7", gemini: "GEMINI 4 HYDROGEN" };
const tag = (t: AI, a: string, b = a): Item => ({ key: `t-${a}`, kind: "tag", text: NAME[t], f0: sh(a).a, f1: sh(b).b, y: 7, bg: AI_COL[t] });
const pill = (g: string, text: string, sub: string, f0: number, size = 90): Item => ({ key: `p-${g}`, kind: "pill", text, sub, f0, f1: sh(g).b, y: 40, x: 73, size });
const stamp = (g: string, text: string, f0: number, bg = "#d2262a", size = 130): Item => ({ key: `s-${g}`, kind: "stamp", text, f0, f1: sh(g).b, y: 13, x: 50, rot: -4, bg, fg: "#ffffff", size });
export const ITEMS = (): Item[] => ([
  stamp("h12", "0 WARS", W(1, "nobody") + 2, "#1f8a4c", 150),
  pill("hMonZero", "0 WINS", "monarchy", W(1, "never"), 104), pill("hQuit", "3 TIMES", "for communism", W(1, "quitting"), 104),
  { key: "c-four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: sh("four").a, f1: sh("four").b, y: 10 },
  tag("claude", "lookC"), tag("gpt", "lookG"), tag("grok", "lookK"), tag("gemini", "lookM"),
  pill("quit", "MAY QUIT", "pick another system", W(6, "drop")),
  pill("g1", "1ST", "GPT, anarchy", W(18, "wins"), 104), pill("g2B", "1ST TO LAST", "GPT, communism", W(19, "last"), 80),
  pill("y300B", "QUITS", "capitalism", W(21, "quits"), 104), stamp("turnD", "5 LIVING WELL", Math.max(sh("turnD").a, W(23, "5")), "#d2262a", 110),
  pill("trust", "TRUST: 10", "out of 100", W(24, "10")), stamp("revolt", "REVOLT", W(24, "revolt"), "#d2262a", 150),
  stamp("y742B", "CLAUDE WINS", W(25, "wins"), "#1f8a4c", 120),
  pill("why2", "\"DRAGGING TRUST\"", "Grok on monarchy", W(28, "dragging"), 76), pill("g4W", "1ST", "GPT, capitalism", sh("g4W").a, 104),
  stamp("i2B", "5 BAD HARVESTS", W(29, "5"), "#d2262a", 110), stamp("g8", "GPT WINS AGAIN", W(32, "wins"), "#1f8a4c", 110),
  pill("patC", "LAST", "monarchy, 4 of 4", W(33, "last"), 104),
  pill("q2", "QUITS", "capitalism, again", W(41, "quits"), 104), pill("q2C", "3RD", "Claude", W(41, "third"), 104),
  pill("g11B", "QUITS", "monarchy, again", W(43, "drops"), 104), stamp("famB", "234 STARVED", W(44, "234"), "#d2262a", 120),
  pill("famC", "3RD TIME", "Claude quits", W(44, "third"), 100), pill("threeC", "LAST", "GPT, capitalism", Wn(45, "last", 2), 104),
  pill("g12B", "+94", "Grok, capitalism", sh("g12B").a, 110), pill("rem", "1 OF 7", "ended as communist", W(49, "1")),
  stamp("ledB", "0 WINS", W(57, "nobody"), "#d2262a", 140), pill("odd", "4 WINS", "Gemini", sh("odd").a, 104), pill("qtB", "2 TIMES", "Grok drops the crown", W(59, "twice"), 100),
] as Item[]).filter((i) => i.f1 - i.f0 > 8);
export const CAPTION_MUTE: [number, number][] = [];
