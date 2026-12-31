// "4 AIs plan San Francisco's ambulances" (16:9): one row per cut, [name, first frame, picture]. The map and its ambulances are
// replay clips (trace.json) of the simulation; boards repeat data in claims.md, checked by check_claims.py. Labels: factcheck.md.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, WIDE, LOW, ITEM, LEAD, BOARDS, CLOSE, STAND, TWO, FOUR, FOLK, MAP, TABLE, ALL, MC, MapSt, Rig, Item, ShotDef, Spec, Board, Expr, Place, X, smooth, clamp01 } from "./kit";
import { page, bars, tries, pair, big, day } from "./paint";
import { AI, AI_COL } from "../endcrime/looks";
import { DUTY, MID, POSTS } from "./data";

const { A, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
/** the frame a word is said on (it must be in the line, spelled as in `show`) */
const W = (seg: number, s: string, n = 1) => Wn(seg, s, n);
const w = (seg: number, s: string, n = 1) => W(seg, s, n) - 2;
type BF = (s: ShotDef, f: number) => Board;
const lit = (f: number, ws: number[]) => ws.map((x, i) => (f >= x ? i : -1)).filter((i) => i >= 0).slice(-1);
const open = (f: number, ws: number[]) => ws.filter((x) => f >= x - 3).length;
const pg = (key: string, title: string, lines: string[], ws: number[] = [], col?: string): BF => (_s, f) => page(key, title, lines, lit(f, ws), col);
/** bars: [label, text, share of the full width, colour], one per cue word */
const br = (key: string, title: string, rows: [string, string, number, string][], ws: number[]): BF => (_s, f) => bars(key, title, rows, open(f, ws));
const pr = (key: string, title: string, names: [string, string], cols: [string, string], rows: [string, number, number][], ws: number[]): BF => (_s, f) => pair(key, title, names, cols, rows, open(f, ws));
const bg = (key: string, title: string, num: string, sub: string, at = 0, col?: string): BF => (_s, f) => big(key, title, num, sub, col, f >= at - 3);
const tr = (key: string, title: string, who: AI[], ws: number[]): BF => (_s, f) => tries(key, title, who.map((a) => FIN[a]), open(f, ws));
const FIN: Record<AI, [AI, number[], number]> = { gemini: ["gemini", [88.6, 87.6, 87.4], 87.9], claude: ["claude", [84.5, 85.4, 82.5], 84.1], grok: ["grok", [87.5, 86.3, 76.1], 83.3], gpt: ["gpt", [62.9, 81.4, 78.1], 74.1] };
const wi = (p: Place, d = 1, x: X = {}): Spec => (s, f) => WIDE(p, s, f, d, x);
const lo = (p: Place, d = 1, x: X = {}): Spec => (s, f) => LOW(p, s, f, d, x);
const le = (p: Place, a: string, b: BF, e: Expr = "smile", d = 1, x: X = {}): Spec => (s, f) => LEAD(p, a, s, f, b(s, f), e, -1, d, x);
const cl = (p: Place, a: string, e: Expr, d = 1, x: X = {}): Spec => (s, f) => CLOSE(p, a, s, f, e, -1, d, x);
const st = (p: Place, a: string, e: Expr, d = 1, x: X = {}): Spec => (s, f) => STAND(p, a, s, f, e, d, x);
const tw = (p: Place, a: string, b: string, ea: Expr, eb: Expr, d = 1, x: X = {}): Spec => (s, f) => TWO(p, a, b, s, f, ea, eb, -1, d, x);
const fo = (p: Place, e: Expr = "smile", d = 1, x: X = {}): Spec => (s, f) => FOUR(p, s, f, { claude: e, gpt: e, grok: e, gemini: e }, -1, d, x);
const pp = (p: Place, who: string[], ex: Expr[], d = 1, x: X = {}): Spec => (s, f) => FOLK(p, who, ex, s, f, d, x);
/** the map: camera a to b; a clip runs at 1.3 simulated minutes a second from minute `t` */
const ma = (a: MC, b: MC, m: MapSt & { grow?: [number, number] }, x: X = {}): Spec => (s, f) => { const { grow, ...q } = m; if (q.clip) q.t = (m.t ?? 20) + ((f - s.a) * 1.3) / FPS; if (grow && q.pins) q.pins = { ...q.pins, n: Math.floor(grow[0] + (grow[1] - grow[0]) * Math.min(1, (f - s.a) / Math.max(1, (s.b - s.a) * 0.8))) }; return MAP(s, f, a, b, { amb: 0.42 + Math.max(0, Math.min(a.d, b.d) - 30) * 0.009, ...q }, x); };
const ta = (who: string[], ex: Expr[], m: MapSt & { grow?: [number, number] } = {}, d = 1): Spec => (s, f) => { const { grow, ...q } = m; if (q.clip) q.t = (m.t ?? 30) + ((f - s.a) * 1.3) / FPS; if (grow && q.pins) q.pins = { ...q.pins, n: Math.floor(grow[0] + (grow[1] - grow[0]) * Math.min(1, (f - s.a) / Math.max(1, (s.b - s.a) * 0.8))) }; return TABLE(who, ex, s, f, q, -1, d); };
/** an ambulance drives across a place, lights on; people may stand in front */
const dr = (p: Place, z: number, x0: number, x1: number, who: string[] = [], ex: Expr[] = ["resolve"], x: X = {}): Spec => (s, f) => { const u = (f - s.a) / (s.b - s.a), rigs: Rig[] = [{ p: [x0 + (x1 - x0) * u, z], ry: x1 > x0 ? Math.PI / 2 : -Math.PI / 2, on: true }]; return who.length ? FOLK(p, who, ex, s, f, 1, { rigs, ...x }) : WIDE(p, s, f, 1, { rigs, ...x }); };
const pins = (k: string, a: AI | "ours", n: number) => ({ pins: { l: POSTS[k], col: a === "ours" ? "#8a4fc0" : AI_COL[a], n } });
const lab = (t: string, n: string, o: Partial<{ h: number; up: number; col: string }> = {}) => ({ t, at: MID[n], h: 0.42, ...o });
const TL = "Tenderloin", LS = "Lakeshore";
// cameras on the map
const FAR: MC = { at: [0.2, 1.4], d: 82, pitch: 46, yaw: 14 }, ALL2: MC = { at: [0.4, 0.8], d: 62, pitch: 50, yaw: -5 }, MIDTOWN: MC = { at: [2.2, 2.6], d: 30, pitch: 40 }, DOWN: MC = { at: [2.3, 3.0], d: 19, pitch: 36, yaw: -8 }, SW: MC = { at: [-3.6, -3.4], d: 30, pitch: 42 }, SW2: MC = { at: [-3.9, -3.7], d: 23, pitch: 38, yaw: 8 }, SE: MC = { at: [2.6, -1.4], d: 34, pitch: 44 }, WEST: MC = { at: [-3.2, 1.0], d: 34, pitch: 44, yaw: 6 }, WEST2: MC = { at: [-3.0, 0.8], d: 28, pitch: 42, yaw: -2 };
/** the same cameras aimed lower, so numbered pins stay above the captions */
const MIDLOW: MC = { ...MIDTOWN, at: [2.2, 1.5] }, DOWNLOW: MC = { ...DOWN, d: 21, at: [2.3, 1.9] };
const NIGHT: X = { light: "night" }, EMPTY: X = { rigs: [] }, STORM: X = { light: "storm" };
const M1 = "folk:4", M2 = "folk:5", MAN = "folk:2", WOMAN = "folk:6", HOST = "folk:1";
const FOURQ: Rig[] = [{ p: [7.4, 23.2], ry: Math.PI }, { p: [2.7, 23.4], ry: Math.PI }, { p: [-2.7, 23.4], ry: Math.PI }, { p: [-7.4, 23.2], ry: Math.PI }];
const LINE: Rig[] = [{ p: [10.5, 22.4], ry: Math.PI / 2 }, { p: [3.4, 22.4], ry: Math.PI / 2 }, { p: [-3.7, 22.4], ry: Math.PI / 2 }, { p: [-10.8, 22.4], ry: Math.PI / 2 }];
const HOT: Rig[] = [{ p: [9.5, 21.2], ry: Math.PI / 2, on: true }, { p: [-9.0, 21.4], ry: -Math.PI / 2, on: true }];
const BLUE = "#64748b", RED = "#b3261e", GREY = "#7a7466", GEM = AI_COL.gemini, CLA = AI_COL.claude;
/** six ambulances in front of the station; they go one after another as the line says it */
const sixGone: Spec = (s, f) => { const u = (f - s.a) / (s.b - s.a), gone = Math.floor(clamp01((u - 0.3) / 0.6) * 6.99); return WIDE("station", s, f, 1, { rigs: SIX.slice(gone) }); };
const SIX: Rig[] = [8.6, 5.2, 1.8, -1.6, -5.0, -8.4].map((x) => ({ p: [x, 21.6] as [number, number], ry: Math.PI }));
/** the filing cabinet: the drawer slides open as the line says it */
const cabinet: Spec = (s, f) => { const u = smooth((f - s.a) / (s.b - s.a)); return ITEM("room", [6.1, 2.5, 19.6], 5.2, s, f, -1, { drawer: smooth((f - W(50, "plan") - 4) / 16), nosign: true, cam: { pos: [3.6 + 0.7 * u, 4.3, 14.0 + 0.4 * u], look: [6.0, 2.35, 19.8], fov: 40, roll: 0 } }); };

const C: [string, number, Spec][] = [
  // 0 the goal
  ["goal", 0, ma(FAR, ALL2, { clip: "today", t: 20 })], ["goalB", w(0, "within"), dr("street", 21.8, -9, 9, [M1, M2])], ["goalC", w(0, "it"), le("hospital", M2, bg("met", "CITY'S GOAL LAST MET", "2023", "IN JULY", W(0, "goal")), "nervous")],
  // 1 the test and two results
  ["job", A(1), ta(["claude", "gpt", "grok", "gemini"], ["smile"], { clip: "today", t: 40 })], ["jobB", w(1, "tested"), ma(MIDTOWN, DOWN, { clip: "gemini", t: 45 })], ["jobC", w(1, "gemini"), cl("street", "gemini", "smile")], ["jobD", w(1, "gpt"), ta(["gpt"], ["sly"], { clip: "gpt2", t: 30 }, -1)], ["jobE", w(1, "and", 2), cl("room", "gpt", "smile", -1)],
  // 2 a simulation
  ["sim", A(2), st("street", "claude", "resolve")], ["simB", w(2, "this"), ma(ALL2, MIDTOWN, { clip: "today", t: 60 })], ["simC", w(2, "nobody's"), pp("station", [M1, M2], ["smile", "smile"])], ["simD", w(2, "we"), fo("powell", "resolve", -1)], ["simE", w(2, "and"), tw("street", "grok", "gemini", "resolve", "resolve", -1)],
  // 3 real calls
  ["real", A(3), wi("room", 1)], ["realB", w(3, "when"), le("room", "gemini", pg("rec", "EVERY AMBULANCE CALL", ["CAME IN", "NEAREST CORNER", "ARRIVED", "FREE AGAIN"], [W(3, "when"), W(3, "corner"), W(3, "ambulance"), W(3, "free")]))],
  // 4 the copy
  ["copy", A(4), ma(DOWN, MIDTOWN, {})], ["copyB", w(4, "with"), pp("station", [M2], ["smile"], -1)], ["copyC", w(4, "and", 2), ma(WEST, WEST2, { clip: "today", t: 25 })], ["copyD", w(4, "then"), tw("hospital", "claude", "gemini", "resolve", "smile")],
  // 5 the check
  ["chk", A(5), lo("hospital", 1, { rigs: LINE.slice(1, 3) })], ["chkB", w(5, "84.7"), le("room", "grok", br("chk", "2ND HALF OF 2025", [["REAL LIFE", "84.7%", 0.847, BLUE], ["OUR COPY", "84.2%", 0.842, "#8a4fc0"]], [W(5, "84.7"), W(5, "84.2")]))], ["chkC", w(5, "close") - 6, cl("room", "grok", "smile")],
  // 6 what they got
  ["got", A(6), fo("room", "smile")], ["gotB", w(6, "how"), ma(ALL2, MIDTOWN, { hi: [TL, "South of Market", "Mission"], labels: [lab("TENDERLOIN", TL, { up: 1.2 }), lab("MISSION", "Mission"), lab("SOUTH OF MARKET", "South of Market", { up: 0.5 })] })], ["gotC", w(6, "how", 2), dr("street", 21.8, 9, -9, [M1], ["resolve"])], ["gotD", w(6, "where"), ta(["gemini", "claude"], ["smile", "resolve"], { tint: "facts" })],
  // 7 four questions
  ["qs", A(7), cl("room", "gpt", "resolve", -1)], ["qsA", w(7, "when"), pp("station", [M2, M1], ["smile", "resolve"], -1)], ["qsB", w(7, "where"), ma(ALL, ALL2, { pins: { l: POSTS.gemini, col: "#4a5263", n: 12 }, grow: [1, 12] })], ["qsC", w(7, "how"), pp("station", [M1], ["resolve"], 1, { rigs: FOURQ })], ["qsD", w(7, "and", 2), ma(MIDLOW, DOWNLOW, { clip: "gemini", t: 70, ...pins("gemini", "gemini", 8) })],
  // 8 the limits
  ["lim", A(8), le("room", "claude", pg("lim", "2 LIMITS", ["3,500 HOURS A WEEK", "35 ON DUTY AT ONCE"], [W(8, "3500")]))], ["limB", w(8, "about"), pp("hospital", [M1, M2], ["smile", "resolve"])], ["limC", w(8, "and"), le("station", "grok", pg("lim", "2 LIMITS", ["3,500 HOURS A WEEK", "35 ON DUTY AT ONCE"], [0, W(8, "35")]), "smile", -1)], ["limD", w(8, "so"), tw("station", "gpt", "gemini", "sly", "smile", 1, { rigs: FOURQ })],
  // 9 the test
  ["tst", A(9), ma(FAR, ALL, { clip: "today", t: 80 })], ["tstB", w(9, "about"), le("room", "gemini", bg("n", "CALLS IN THE TEST", "135,000", "JAN 1 TO DEC 29, 2026", W(9, "135000")))], ["tstC", w(9, "the", 2), fo("station", "nervous", -1)],
  // 10 one score
  ["sc", A(10), st("hospital", "gpt", "resolve", -1)], ["scB", w(10, "does"), dr("tender", 21.6, 10, -8, [M2], ["resolve"])], ["scC", w(10, "each"), ta(["claude", "gpt", "grok", "gemini"], ["resolve", "smile", "sly", "smile"], {}, -1)],
  // 11 the number to beat
  ["beat", A(11), le("street", "grok", bg("beat", "THE NUMBER TO BEAT", "84%", "TODAY'S SETUP, REPLAYED", W(11, "84"), BLUE))], ["beatB", w(11, "that's"), ma(ALL2, WEST, { clip: "today", t: 100 })], ["beatC", w(11, "in"), le("hospital", M1, bg("beatR", "REAL LIFE, OUR COUNT", "85.4%", "SAME CALLS, 2026", W(11, "85.4"), BLUE), "smile", -1)],
  // 12 the Tenderloin
  ["tl", A(12), ma(ALL, DOWN, { hi: [TL], hiCol: "#ff8a3a", labels: [lab("TENDERLOIN", TL, { h: 0.4, up: 0.7 })] })], ["tlB", w(12, "it"), le("tender", M2, bg("tl", "THE TENDERLOIN", "194", "WORST CALLS A WEEK, 2025", W(12, "200")), "nervous")], ["tlC", w(12, "more"), dr("tender", 21.6, -9, 9, [WOMAN], ["nervous"])],
  // 13 Claude goes where the calls are
  ["cl", A(13), ta(["claude"], ["smile"], { ...pins("claude", "claude", 6), grow: [1, 6] })], ["clB", w(13, "the"), (s, f) => ma({ ...MIDTOWN, d: 32, at: [2.2, 2.2] }, { ...MIDTOWN, at: [2.2, 2.2], d: 29 }, { ...pins("claude", "claude", 3), hi: [TL, "South of Market", "Mission"], hiCol: CLA, places: false, labels: ([["TENDERLOIN", TL, W(13, "tenderloin"), 1.15], ["SOUTH OF MARKET", "South of Market", W(13, "south"), 0.45]] as [string, string, number, number][]).filter((q) => f >= q[2] - 3).map(([t, n, , up]) => lab(t, n, { up })) })(s, f)], ["clC", w(13, "go") - 6, cl("tender", "claude", "smile")],
  // 14
  ["dt", A(14), ma(DOWN, { ...DOWN, yaw: 6 }, { clip: "claude", t: 30 })], ["dtB", w(14, "in"), le("tender", "claude", pr("tlp", "THE TENDERLOIN", ["TODAY", "CLAUDE"], [BLUE, CLA], [["IN 10 MIN", 88, 96]], [W(14, "88"), W(14, "96")]), "smile", -1)],
  // 15 Lakeshore
  ["ls", A(15), ma({ at: [-1.2, -0.6], d: 56, pitch: 48 }, SW, { hi: [LS], hiCol: "#ff8a3a", labels: [lab("LAKESHORE", LS)] })], ["lsB", w(15, "lakeshore"), st("lake", "claude", "resolve", -1)], ["lsC", w(15, "today's"), pp("lake", [WOMAN, MAN], ["resolve", "resolve"])],
  // 16
  ["lc", A(16), le("lake", "claude", pr("lsp", "LAKESHORE", ["TODAY", "CLAUDE"], [BLUE, CLA], [["IN 10 MIN", 66, 33]], [A(16), W(16, "3")]), "nervous")], ["lcB", w(16, "in"), ma(SW, SW2, { tint: "claude", clip: "claude", t: 50, labels: [lab("LAKESHORE", LS, { h: 0.34 })] })], ["lcC", w(16, "if"), pp("lake", [WOMAN], ["nervous"], -1)], ["lcD", w(16, "the"), wi("lake", -1)],
  // 17 the warning
  ["wn", A(17), ta(["gpt", "grok", "gemini"], ["stern"], pins("claude1", "claude", 18))], ["wnB", w(17, "each"), le("room", "gpt", pg("rev", "EACH AI REVIEWED", ["THE OTHER 3 PLANS", "NAMES REMOVED"], [W(17, "other", 2), W(17, "names")]), "resolve", -1)], ["wnC", w(17, "on"), tw("room", "grok", "gemini", "stern", "stern")], ["wnD", w(17, "it", 2), ma(ALL, ALL2, { ...pins("claude1", "claude", 18), hi: [LS, "Visitacion Valley", "Outer Richmond"], hiCol: "#d8372c", labels: [lab("LAKESHORE", LS), lab("VISITACION VALLEY", "Visitacion Valley", { up: 1.9 }), lab("OUTER RICHMOND", "Outer Richmond")] })],
  // 18
  ["ag", A(18), cl("room", "claude", "smile", -1)], ["agB", w(18, "lakeshore"), ma(SW, SW2, { ...pins("claude", "claude", 20), hi: [LS], hiCol: "#ff8a3a", labels: [{ ...lab("LAKESHORE", LS, { up: 0.25 }), at: [MID[LS][0] - 0.75, MID[LS][1] - 0.3] }] })], ["agC", w(18, "and"), ta(["claude"], ["resolve"], { clip: "claude", t: 60, ...pins("claude", "claude", 20) }, -1)], ["agD", w(18, "lakeshore", 2), le("lake", WOMAN, br("ls2", "LAKESHORE, TRY 1", [["FIRST PLAN", "31%", 0.31, GREY], ["AFTER REVIEW", "34%", 0.34, CLA]], [W(18, "31"), W(18, "34")]), "nervous")],
  // 19
  ["av", A(19), le("room", "claude", tr("cla", "CLAUDE'S SCORES", ["claude"], [W(19, "84.1")]), "resolve", -1)], ["avB", w(19, "faster"), ma(FAR, ALL2, { tint: "claude", places: false })],
  // 20 Grok
  ["gk", A(20), cl("street", "grok", "smile", -1)], ["gkB", w(20, "it"), le("station", "grok", pg("gk", "GROK, TRY 2", ["\"OUTER POSTS,", "PEAK CREWS\""], [W(20, "outer"), W(20, "peak")], AI_COL.grok), "sly", -1)], ["gkC", w(20, "the", 2), ta(["grok"], ["smile"], pins("grok", "grok", 3))], ["gkD", w(20, "but"), ma(ALL2, ALL, { ...pins("grok", "grok", 6), grow: [3, 7], hi: ["Bayview Hunters Point", "Sunset/Parkside", "Outer Richmond"], hiCol: "#ff8a3a", labels: [lab("BAYVIEW", "Bayview Hunters Point", { up: 1.4 }), lab("SUNSET", "Sunset/Parkside", { up: 1.4 }), lab("RICHMOND", "Outer Richmond", { up: 1.4 })] })],
  // 21
  ["g2", A(21), le("street", "grok", br("g2", "GROK'S FIRST 2 TRIES", [["TODAY", "84.0%", 0.84, BLUE], ["TRY 1", "87.5%", 0.875, "#3a3a46"], ["TRY 2", "86.3%", 0.863, "#3a3a46"]], [A(21), W(21, "87.5"), W(21, "86.3")]), "smile")], ["g2B", w(21, "lakeshore"), ma(SW2, SW, { clip: "grok", t: 40, labels: [lab("LAKESHORE", LS, { h: 0.34 })] })],
  // 22
  ["g3", A(22), cl("station", "grok", "sly", -1)], ["g3B", w(22, "grok"), ma(ALL, ALL2, { ...pins("grok3a", "grok", 5), grow: [1, 6] })], ["g3C", w(22, "and"), pp("station", [M1, M2], ["resolve", "nervous"], 1, { rigs: FOURQ })], ["g3D", w(22, "the"), ta(["claude", "gpt", "gemini"], ["stern"], pins("grok3a", "grok", 5), -1)],
  // 23
  ["g4", A(23), ma({ ...ALL, at: [0.2, 0.1] }, { ...ALL, d: 64, at: [0.3, 0] }, { ...pins("grok3b", "grok", 10), grow: [5, 11] })], ["g4B", w(23, "the"), cl("room", "grok", "stern")], ["g4C", w(23, "its"), le("hospital", "grok", bg("g4", "GROK, TRY 3", "76.1%", "TODAY: 84.0%", W(23, "76")), "nervous")],
  // 24 subscribe
  ["sub", A(24), st("street", "gemini", "smile", 1, EMPTY)], ["subB", w(24, "we're"), ma(ALL2, FAR, {})],
  // 25 GPT the reviewer
  ["gp", A(25), st("room", "gpt", "smile")], ["gpB", w(25, "on"), tw("room", "gpt", "claude", "stern", "shock")], ["gpC", w(25, "the", 2), le("room", "gpt", pg("g43", "GPT ON CLAUDE'S PLAN", ["43 ON DUTY", "LIMIT: 35"], [0, W(25, "35")]), "stern", -1)], ["gpD", w(25, "it", 3), tw("station", "gpt", "grok", "stern", "shock", -1)], ["gpE", w(25, "it", 5), tw("street", "gpt", "gemini", "stern", "shock")],
  // 26
  ["ck", A(26), ta(["claude", "grok", "gemini"], ["resolve"])], ["ckC", w(26, "we"), le("room", "grok", pg("cnt", "WHAT WE COUNTED", ["CLAUDE: 29 ON DUTY", "GROK: 3,500 HOURS", "GEMINI: 34 ON DUTY"], []), "smile")], ["ckD", w(26, "gpt"), cl("room", "gpt", "nervous", -1)],
  // 27 GPT's first version
  ["f1", A(27), ta(["gpt"], ["resolve"], pins("gpt1", "gpt", 12))], ["f1B", w(27, "the"), ma(ALL2, MIDTOWN, { clip: "gpt1", t: 40 })], ["f1C", w(27, "it", 2), le("station", "gpt", bg("f1", "GPT'S FIRST VERSION", "84.9%", "3,480 HOURS A WEEK", W(27, "84.9"), AI_COL.gpt), "smile")],
  // 28
  ["wk", A(28), tw("station", "claude", "gemini", "stern", "stern", -1)], ["wkB", w(28, "you"), le("station", "gpt", (_s, f) => day("sat1", "GPT'S CITY CREWS, SATURDAY", DUTY.gpt1Sat, null, ["CREWS PLANNED", ""], 30 + 0 * f), "nervous")],
  // 29 the rewrite
  ["rw", A(29), cl("station", "gpt", "resolve")], ["rwB", w(29, "its") + 5, wi("room", -1)], ["rwC", w(29, "then"), cl("room", "gpt", "smile", -1)], ["rwD", w(29, "added"), le("room", "gpt", pg("rw", "GPT WROTE", ["14 ON WEEKDAYS", "10 ON WEEKDAY EVENINGS", "13 ON WEEKENDS"], [W(29, "14"), W(29, "10"), W(29, "13")], AI_COL.gpt))], ["rwE", w(29, "that", 2), pp("station", [M1, M2], ["smile", "smile"], -1)], ["rwF", w(29, "and", 3), le("street", "gpt", bg("rw2", "GPT SAID", "3,464", "HOURS A WEEK", W(29, "3464"), AI_COL.gpt), "smile", -1)],
  // 30 the count
  ["no", A(30), cl("room", "claude", "stern")], ["noB", w(30, "2456"), le("room", "gemini", br("no", "HOURS A WEEK", [["GPT SAID", "3,464", 0.866, AI_COL.gpt], ["WE COUNTED", "2,456", 0.614, RED]], [0, W(30, "2456")]), "shock")], ["noC", w(30, "that's"), sixGone], ["noD", w(30, "day"), pp("station", [M2], ["nervous"], 1, { ...NIGHT, ...EMPTY })],
  // 31
  ["ex", A(31), cl("hospital", "gpt", "smile")], ["exB", w(31, "it"), le("hospital", "gpt", bg("ex", "GPT, TRY 1", "62.9%", "EXPECTED: 86.5%", W(31, "62.9")), "shock")], ["exC", w(31, "the"), pp("street", [WOMAN, MAN], ["nervous", "nervous"], 1, EMPTY)], ["exD", w(31, "2"), ma(ALL2, WEST, { clip: "gpt2", t: 60 })],
  // 32 the scary part
  ["sy", A(32), cl("tender", "gpt", "nervous")], ["syB", w(32, "everybody"), fo("street", "nervous", -1)], ["syC", w(32, "it's"), st("room", "gpt", "smile")], ["syD", w(32, "if"), pp("room", [HOST], ["smile"])],
  // 33
  ["ot", A(33), le("room", "gpt", tr("gpt", "GPT'S SCORES", ["gpt"], [A(33)]), "nervous")], ["otB", w(33, "but"), cl("hospital", "gpt", "sad", -1)],
  // 34 Gemini
  ["ge", A(34), st("street", "gemini", "smile", -1)], ["geB", w(34, "looks"), ma(ALL2, ALL, { ...pins("gemini", "gemini", 8), grow: [1, 9] })], ["geC", w(34, "but"), ta(["gemini"], ["smile"], { clip: "gemini", t: 20, ...pins("gemini", "gemini", 8) })], ["geD", w(34, "and"), pp("hospital", [M1, M2], ["resolve", "smile"], -1)],
  // 35
  ["hb", A(35), pp("station", [M2, HOST], ["resolve", "resolve"], 1, { rigs: FOURQ })], ["hbB", w(35, "and"), ma({ ...DOWNLOW, d: 27 }, DOWNLOW, { clip: "gemini", t: 90, ...pins("gemini", "gemini", 8) })],
  // 36
  ["wn3", A(36), le("street", "gemini", tr("gem", "GEMINI'S SCORES", ["gemini"], [W(36, "88.6")]))], ["wn3B", w(36, "it"), cl("station", "gemini", "smile")],
  // 37 the price
  ["pc", A(37), ma(ALL2, MIDTOWN, { tint: "gemini", hi: [TL], labels: [lab("TENDERLOIN", TL, { up: 1 })], places: false })], ["pcB", w(37, "lakeshore"), st("lake", "gemini", "smile")], ["pcC", w(37, "but"), ma({ ...WEST, at: [-3.2, 2.0] }, { ...WEST2, d: 30, at: [-3.0, 1.9] }, { tint: "gemini", hi: ["Inner Sunset", "Outer Richmond"], labels: [lab("INNER SUNSET", "Inner Sunset"), lab("OUTER RICHMOND", "Outer Richmond", { up: 0.35, h: 0.6 })], places: false })], ["pcD", w(37, "and"), pp("street", [MAN, WOMAN], ["nervous", "nervous"], -1)],
  // 38 did the reviews help
  ["rh", A(38), ta(["claude", "gpt", "grok", "gemini"], ["resolve", "nervous", "resolve", "smile"])], ["rhB", w(38, "9"), le("room", "claude", br("rh", "AFTER THE REVIEWS", [["BETTER", "9", 0.75, "#1f8a4c"], ["SAME", "1", 0.083, GREY], ["WORSE", "2", 0.167, RED]], [W(38, "9"), W(38, "9") + 8, W(38, "9") + 16]))], ["rhC", w(38, "and"), cl("room", "gpt", "nervous")], ["rhD", w(38, "good"), tw("street", "grok", "claude", "sly", "smile")],
  // 39 bad days
  ["bd", A(39), fo("powell", "resolve", 1, STORM)], ["bdB", w(39, "a"), dr("powell", 21.4, 10, -10, [M1], ["smile"])],
  // 40 slow hospitals
  ["ho", A(40), wi("hospital", 1, { rigs: LINE })], ["hoB", w(40, "crews"), pp("hall", [M1, M2], ["nervous", "nervous"])], ["hoC", w(40, "today's"), le("hospital", "gemini", pr("ho", "SLOW HOSPITALS", ["NORMAL", "SLOW"], ["#8a8474", RED], [["TODAY", 84, 79], ["GEMINI", 88, 83]], [A(40), W(40, "79"), W(40, "79"), W(40, "83")]), "nervous", -1, { rigs: LINE })],
  // 41 missing crews
  ["ms", A(41), pp("station", [M2], ["nervous"], -1, { rigs: [{ p: [-7.6, 23.2], ry: Math.PI }] })], ["msB", w(41, "today"), le("station", "gpt", br("ms", "15% OF CREWS MISSING", [["TODAY", "78%", 0.78, BLUE], ["GEMINI", "82%", 0.82, GEM], ["GPT", "64%", 0.64, AI_COL.gpt]], [W(41, "78"), W(41, "82"), W(41, "64")]), "nervous", 1, EMPTY)],
  // 42 Friday night
  ["fr", A(42), cl("powell", "claude", "nervous", 1, NIGHT)], ["frB", w(42, "it's"), wi("powell", 1, { ...NIGHT, rigs: HOT })], ["frC", w(42, "20"), pp("powell", [M1, M2], ["nervous", "resolve"], 1, { ...NIGHT, rigs: HOT })], ["frD", w(42, "all"), ma(MIDTOWN, DOWN, { clip: "massG", t: 8, labels: [{ t: "MARKET & POWELL", at: [2.79, 2.87], h: 0.26, up: 0.75, col: "#b3261e" }] }, NIGHT)],
  // 43
  ["fq", A(43), st("powell", "gemini", "resolve", -1, { ...NIGHT, rigs: HOT })], ["fqB", w(43, "for"), ma(ALL2, MIDTOWN, { clip: "massT", t: 25 }, NIGHT)], ["fqC", w(43, "today's"), le("powell", "gemini", br("fq", "20 HURT, FRIDAYS 7-11 PM", [["TODAY", "47%", 0.47, BLUE], ["GEMINI", "57%", 0.57, GEM]], [W(43, "half"), W(43, "57")]), "nervous", 1, NIGHT)], ["fqD", w(43, "nobody"), fo("powell", "sad", -1, NIGHT)],
  // 44 the goal again
  ["go", A(44), wi("room", -1)], ["goB", w(44, "with"), le("room", "grok", tr("all", "12 PLANS, NONE AT 90%", ["gemini", "claude", "grok", "gpt"], [0, 0, 0, 0]), "nervous")], ["goC", w(44, "not"), pp("hospital", [M1, M2], ["nervous", "nervous"])],
  // 45
  ["nl", A(45), ta(["claude", "gpt", "grok", "gemini"], ["smile"], {}, -1)], ["nlB", w(45, "just"), pp("station", [M1, M2], ["smile", "smile"], 1, { rigs: FOURQ })],
  // 46
  ["mo", A(46), cl("station", "grok", "sly")], ["moB", w(46, "gpt's"), st("station", "gpt", "resolve", -1)], ["moC", w(46, "and"), le("station", "claude", br("mo", "HOURS A WEEK", [["TODAY", "3,543", 0.886, BLUE], ["CLAUDE", "1,744", 0.436, CLA]], [0, W(46, "1744")]), "smile")],
  // 47
  ["ln", A(47), cl("street", "claude", "smile")], ["lnB", w(47, "it", 2), st("room", "claude", "resolve")], ["lnC", w(47, "the"), ma(ALL2, WEST, { clip: "lean", t: 60 })], ["lnD", w(47, "and"), le("hospital", "claude", bg("ln", "CLAUDE'S LEAN FLEET", "35%", "EXPECTED: 90%", W(47, "35")), "shock", 1, { rigs: LINE })],
  // 48
  ["ad", A(48), cl("room", "claude", "nervous", -1)], ["adB", w(48, "i"), le("room", "claude", pg("ad", "CLAUDE WROTE", ["\"I DID NOT", "SIMULATE THIS\""], [], CLA), "nervous", -1)],
  // 49
  ["p3", A(49), tw("street", "gemini", "grok", "smile", "smile")], ["p3B", w(49, "the"), le("street", "gemini", br("p3", "PAST 90%: HOURS A WEEK", [["GEMINI", "3,940", 0.83, GEM], ["GEMINI", "4,052", 0.854, GEM], ["GROK", "4,180", 0.881, "#3a3a46"]], [w(49, "the"), w(49, "the") + 8, w(49, "the") + 16]))], ["p3C", w(49, "that's"), pp("station", [M1, M2], ["smile", "smile"], -1, { rigs: FOURQ.slice(0, 3) })],
  // 50 our plan
  ["dw", A(50), cl("street", "gemini", "sly", -1)], ["dwB", w(50, "not") - 7, fo("room", "shock")], ["dwC", w(50, "we"), cabinet],
  // 51 the simple rule
  ["ru", A(51), pp("room", [HOST], ["smile"], -1)], ["ruB", w(51, "take"), ma(ALL2, ALL, { clip: "today", t: 50, amb: 0.4 })], ["ruC", w(51, "put") + 8, ta([HOST], ["smile"], pins("ours", "ours", 1))], ["ruD", w(51, "then"), ma(ALL, ALL2, { ...pins("ours", "ours", 20), grow: [2, 8] })], ["ruE", w(51, "and"), ta([HOST], ["smile"], { ...pins("ours", "ours", 20), grow: [8, 20] }, -1)],
  // 52
  ["ks", A(52), pp("hospital", [M2, M1], ["smile", "resolve"])], ["ksB", w(52, "same"), ma(MIDTOWN, ALL2, { clip: "ours", t: 40 })], ["ksC", w(52, "90.6"), le("room", HOST, bg("our", "OUR SIMPLE LIST", "90.6%", "THE GOAL: 90%", W(52, "90.6"), "#1f8a4c"))],
  // 53
  ["bt", A(53), fo("room", "shock", -1)], ["btB", w(53, "in"), ma(ALL2, FAR, { tint: "ours", places: false })],
  // 54 the warning
  ["wr", A(54), cl("street", HOST, "nervous")], ["wrB", w(54, "the"), ma(DOWN, MIDTOWN, { clip: "ours", t: 70, ...pins("ours", "ours", 12) })], ["wrC", w(54, "real"), pp("station", [M1, M2], ["nervous", "nervous"], 1)], ["wrD", w(54, "if"), le("station", "gemini", pr("hf", "IF HALF DON'T GO", ["ALL GO", "HALF GO"], ["#8a8474", RED], [["OUR LIST", 90.6, 87.7], ["GEMINI", 87.9, 85.8]], [w(54, "if"), W(54, "87.7"), W(54, "87.7"), W(54, "85.8")]), "nervous", -1)],
  // 55
  ["gs", A(55), pp("room", [HOST], ["nervous"])], ["gsB", w(55, "we", 2), st("station", "grok", "resolve", -1)], ["gsC", w(55, "for"), ma(ALL2, WEST2, { clip: "today", t: 95 })], ["gsD", w(55, "in"), dr("street", 21.8, 9, -9, [M2], ["resolve"], {})], ["gsE", w(55, "so"), tw("room", "claude", "gemini", "resolve", "resolve")],
  // 56
  ["cu", A(56), fo("street", "smile", -1)], ["cuB", w(56, "we"), ta(["gemini"], ["smile"], pins("gemini", "gemini", 14), -1)], ["cuC", w(56, "all"), le("station", "gemini", br("cu", "AI LISTS, CITY SHIFTS", [["TODAY", "84.0%", 0.84, BLUE], ["LOWEST OF 12", "85.4%", 0.854, GREY], ["GEMINI", "89.5%+", 0.895, GEM]], [0, W(56, "12"), W(56, "89.5")]))],
  // 57
  ["sd", A(57), ta(["claude", "gpt", "grok", "gemini"], ["smile"], pins("gemini", "gemini", 10))], ["sdB", w(57, "the", 3), cl("room", "gpt", "nervous", -1)], ["sdC", w(57, "in"), pp("station", [M1, M2], ["smile", "smile"], -1)], ["sdD", w(57, "to"), tw("room", "claude", "grok", "resolve", "resolve")],
  // 58
  ["nr", A(58), ma(MIDTOWN, FAR, { clip: "ours", t: 100 })], ["nrB", w(58, "it's"), tw("lake", "gemini", "gpt", "smile", "smile")], ["nrC", w(58, "but"), tw("room", HOST, "gpt", "resolve", "nervous")],
  // 59
  ["nx", A(59), fo("street", "smile")], ["nxB", w(59, "the"), tw("powell", "claude", "gpt", "smile", "smile")], ["nxC", Math.round(SEG_TIMES[59][1] * FPS) - 45, ma(ALL2, FAR, {})],
];
export const STORY = makeStory(C.map(([g, a]) => [g, a]), TOTAL, Object.fromEntries(C.map(([g, , s]) => [g, s])));
export const { SHOTS, shotAt, specAt, whipAt } = STORY;
export const CAPTION_MUTE: [number, number][] = [];
/** whose replay is on the map */
const REPLAY: Record<string, string> = { today: "SIMULATION: TODAY", claude: "SIMULATION: CLAUDE", grok: "SIMULATION: GROK", gemini: "SIMULATION: GEMINI", gpt1: "SIMULATION: GPT, FIRST PLAN", gpt2: "SIMULATION: GPT, REWRITE", lean: "SIMULATION: CLAUDE'S LEAN FLEET", ours: "SIMULATION: OUR LIST", massT: "SIMULATION: TODAY", massG: "SIMULATION: GEMINI" };
const TINT: Record<string, string> = { facts: "REAL 2025: GREEN = 90% ON TIME, RED = 60%", claude: "CLAUDE: GREEN = 90% ON TIME, RED = 60%", gemini: "GEMINI: GREEN = 90% ON TIME, RED = 60%", ours: "OUR LIST: GREEN = 90% ON TIME, RED = 60%" };
export const ITEMS = (): Item[] => SHOTS.flatMap((s): Item[] => { const m = specAt(s, s.a + 1).map; if (!m) return []; const t = m.tint && TINT[m.tint] ? TINT[m.tint] : m.clip ? REPLAY[m.clip] : ""; return t ? [{ key: "map_" + s.g, kind: "tag", text: t, bg: "#16324a", f0: s.a, f1: s.b, y: 8, size: 40 }] : []; });
