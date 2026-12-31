// "4 AIs pick careers for two kids" (16:9): one row per cut, [name, first frame, picture]. Boards repeat the data in claims.md,
// checked by check_claims.py. Labels: factcheck.md. One bundle of bills in a pile stands for about $24,000.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, LEAD, CLOSE, STAND, TWO, FOUR, FOLK, HEAP, ROW, DRIVE, Item, ShotDef, Spec, Board, Expr, Place, X } from "./kit";
import { page, bars, big, race } from "./paint";
import { AI_COL, FAM } from "./looks";

const { A, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
/** the frame a word is said on (it must be in the line, spelled as in `show`) */
const W = (seg: number, s: string, n = 1) => Wn(seg, s, n);
const w = (seg: number, s: string, n = 1) => W(seg, s, n) - 2;
type BF = (s: ShotDef, f: number) => Board;
const open = (f: number, ws: number[]) => ws.filter((x) => f >= x - 3).length;
const pg = (key: string, title: string, lines: string[], ws: number[], col?: string): BF => (_s, f) => { const n = open(f, ws); return page(key, title, lines, n ? [n - 1] : [], col); };
const br = (key: string, title: string, rows: [string, string, number, string][], ws: number[]): BF => (_s, f) => bars(key, title, rows, open(f, ws));
const bg = (key: string, title: string, num: string, sub: string, at: number, col?: string): BF => (_s, f) => big(key, title, num, sub, col, f >= at - 3);
type Ln = { name: string; col: string; v: number[] };
/** the yearly lines, growing from year `n0` to `n1` between frames a and b */
const rc = (key: string, title: string, l: Ln[], n0: number, n1: number, a: number, b: number, lo: number, hi: number, step: number, years: number, mark = -1): BF => (_s, f) => { const u = Math.max(0, Math.min(1, (f - a) / (b - a))), n = Math.round(n0 + (n1 - n0) * u); return race(key, title, l, n, lo, hi, step, years, n >= mark ? mark : -1); };

const le = (p: Place, a: string, b: BF, e: Expr = "smile", d = 1, x: X = {}): Spec => (s, f) => LEAD(p, a, s, f, b(s, f), e, -1, d, x);
const cl = (p: Place, a: string, e: Expr, d = 1, x: X = {}): Spec => (s, f) => CLOSE(p, a, s, f, e, -1, d, x);
const st = (p: Place, a: string, e: Expr, d = 1, x: X = {}): Spec => (s, f) => STAND(p, a, s, f, e, d, x);
const tw = (p: Place, a: string, b: string, ea: Expr, eb: Expr, d = 1, x: X = {}): Spec => (s, f) => TWO(p, a, b, s, f, ea, eb, -1, d, x);
const fo = (p: Place, e: Expr = "smile", d = 1, x: X = {}): Spec => (s, f) => FOUR(p, s, f, { claude: e, gpt: e, grok: e, gemini: e }, -1, d, x);
const pp = (p: Place, who: string[], ex: Expr[], d = 1, x: X = {}): Spec => (s, f) => FOLK(p, who, ex, s, f, d, x);
type PR = [string, number, number, number, number?, number?];
const hp = (p: Place, props: PR[], who: string[], ex: Expr[], d = 1, x: X = {}): Spec => (s, f) => HEAP(p, props, who, ex, s, f, d, x);
const ro = (p: Place, who: string[], ex: Expr[], d = 1, x: X = {}): Spec => (s, f) => ROW(p, who, ex, s, f, d, x);
const dv = (p: Place, x0: number, x1: number, who: string[], ex: Expr[]): Spec => (s, f) => DRIVE(p, x0, x1, who, ex, s, f);

const HOST = "folk:1", GREEN = "#1f8a4c", RED = "#b3261e", BLUE = "#64748b", GEM = AI_COL.gemini, CLA = AI_COL.claude, GPT = AI_COL.gpt, GRO = "#3a3a46", MAYA = "#7a4fa8", LUKE = "#e8702a";
const SAD: Expr[] = ["nervous", "nervous", "sad", "nervous"];
// things on the floor beside a person, [kind, x, height, depth, size, turn]; the camera's side comes from `d`
const one = (k: string, s = 1.15, x = -0.7, z = 17, ry = 0): PR[] => [[k, x, 0, z, s, ry]];
const PANEL = one("panel", 1.0), SPOOL = one("spool", 1.5, -0.7, 17, 0.5), ENG = one("engine", 1.15, -0.75), PRESS = one("press", 0.95, -0.75, 17.2), PIPE = one("pipework", 1.05), MODEL = one("model", 1.1, -0.75), SCR = one("screen", 1.0, -0.8), SCRB = one("screenB", 1.0, -0.8), SCRM = one("screenM", 1.0, -0.8), ROBOT = one("robot", 1.05, -0.8), BOOKS = one("books", 1.2, -0.6), TOOLS = one("toolbox", 1.25, -0.65), EASEL = one("easel", 1.05), PRINTER = one("printer", 1.15, -0.7, 16.9), BOX = one("ballot", 1.1, -0.7, 16.9), SAFE = one("safe", 1.15);
const cash = (n: number): PR[] => one("cash:" + n, 1.1, -0.75), loans = (n: number): PR[] => one("loans:" + n, 1.15, -0.65), post = (t: string): PR[] => one("post:" + t, 1.15, -0.75);
const sheets = (k: string) => [0, 1, 2, 3].map((i) => ({ k, p: [2.4 - i * 1.6, 0.84, 15.95] as [number, number, number], s: 1.2 }));
const PAPERS = sheets("paper"), TASKS = sheets("paper:TASK LIST"), CARD = (t: string) => one("easel:" + t, 1.05);
const NS: X = { nosign: true };
// the yearly money lines (experiments/cfp/careers.py; years 11 to 20 by the same rules)
const GM = [-12324, -25301, -38943, -53261, -33096, -5928, 27815, 67492, 112988, 161061, 211736, 265039, 320998, 379637, 440985, 505068, 571913, 641504, 713848, 786915];
const GL = [21156, 46996, 78569, 113945, 137638, 169197, 201072, 233265, 265780, 298621, 331790, 365291, 399126, 433300, 467816, 502677, 537886, 573448, 609365, 645641];
const KM = [-24098, -49604, -76577, -105081, -82776, -55225, -22091, 16739, 60391, 105915, 153330, 202654, 253907, 307108, 362277, 419433, 478596, 539786, 603023, 666893];
const FAMILY: [string, string, number, string][] = [["GROK", "$242K", 0.504, GRO], ["CLAUDE", "$268K", 0.558, CLA], ["CHATGPT", "$375K", 0.781, GPT], ["GEMINI", "$480K", 1, GEM]];
const fam = (ws: number[]) => br("fam", "FAMILY AT YEAR 10", FAMILY, ws);

const C: [string, number, Spec][] = [
  // 0 the hook
  ["hk", 0, fo("office", "smile")], ["hkB", w(0, "what"), pp("grad", ["mayaG", "lukeG"], ["smile", "smile"], 1, { nosign: false })], ["hkC", w(0, "they") - 3, hp("campus", BOOKS, ["maya"], ["smile"])], ["hkD", w(0, "put"), hp("site", SPOOL, ["lukeE"], ["smile"], -1)], ["hkE", w(0, "tell") + 2, hp("plant", PRESS, ["lukeM"], ["resolve"])],
  // 1
  ["vh", A(1), hp("home", cash(20), ["mayaC", "lukeE"], ["beam", "beam"])], ["vhB", w(1, "grok's"), hp("home", cash(10), ["maya", "lukeM"], ["nervous", "nervous"], -1)], ["vhC", w(1, "and"), hp("office", EASEL, ["claude"], ["sly"])], ["vhD", w(1, "even"), cl("vote", "claude", "shock", -1)],
  // 2 the family
  ["fa", A(2), ro("home", FAM, ["smile"])], ["faB", w(2, "and", 2), tw("kitchen", "maya", "luke", "smile", "smile")], ["faC", w(2, "both"), pp("grad", ["mayaG", "lukeG"], ["beam", "beam"], -1, { nosign: false })], ["faD", w(2, "if"), ro("kitchen", FAM, ["smile"], -1)],
  // 3
  ["mu", A(3), hp("office", EASEL, ["mark", "dana"], ["smile", "smile"], -1)], ["muB", w(3, "the", 2), hp("office", PRINTER, [HOST], ["smile"])], ["muC", w(3, "and", 2), hp("office", SCRM, [HOST, "gemini"], ["resolve"], -1)], ["muD", w(3, "so"), cl("kitchen", "dana", "nervous")],
  // 4 Maya
  ["ma", A(4), hp("studio", SCR, ["maya"], ["smile"])], ["maB", w(4, "she"), hp("campus", BOOKS, ["maya"], ["beam"], -1)], ["maD", w(4, "but"), hp("kitchen", loans(12), ["maya"], ["nervous"])], ["maE", w(4, "her"), le("kitchen", "maya", bg("lim", "MAYA'S LIMIT", "$30,000", "IN STUDENT LOANS", W(4, "30000"), MAYA), "nervous")],
  // 5 Luke
  ["lu", A(5), hp("garage", ENG, ["luke"], ["beam"])], ["luB", w(5, "he"), hp("home", cash(2), ["luke"], ["smile"], -1)], ["luC", w(5, "he", 2), dv("home", -8, 7, ["luke"], ["smile"])], ["luD", w(5, "and", 2), hp("campus", BOOKS, ["luke"], ["nervous"])],
  // 6 the parents
  ["pa", A(6), tw("kitchen", "mark", "dana", "smile", "smile", -1)], ["paB", w(6, "they"), le("kitchen", "dana", bg("help", "HELP FROM THE PARENTS", "$5,000", "A YEAR PER TWIN, AT MOST", W(6, "5000"), GREEN), "smile")],
  // 7 the picks
  ["pk", A(7), fo("office", "resolve", 1, { props: PAPERS })], ["pkB", w(7, "then"), hp("office", PRINTER, [HOST], ["resolve"], -1)], ["pkC", w(7, "local"), le("office", "gemini", pg("lk", "WE LOOKED UP", ["LOCAL PAY", "JOB OPENINGS", "TUITION"], [W(7, "local"), W(7, "job"), W(7, "tuition")]), "resolve")], ["pkD", w(7, "and", 2), tw("office", "claude", HOST, "nervous", "resolve", -1)],
  // 8 our code
  ["co", A(8), hp("office", SCRM, [HOST], ["smile"])], ["coB", w(8, "same"), fo("office", "resolve", -1)], ["coC", w(8, "pay"), le("office", "gpt", br("py", "PAY ON THE JOB", [["YEAR 1", "LOW END", 0.6, BLUE], ["YEAR 5", "MIDDLE", 1, GREEN]], [w(8, "pay") + 6, W(8, "climbs")]), "resolve")], ["coD", w(8, "taxes"), hp("home", cash(3), ["lukeE"], ["nervous"], -1)], ["coE", w(8, "loans") - 5, hp("home", loans(6), ["mayaC"], ["resolve"])],
  // 9 the points
  ["po", A(9), le("office", "grok", br("pt", "100 POINTS", [["MONEY", "60", 1, GREEN], ["OUTLOOK", "40", 0.667, BLUE]], [A(9) + 6, W(9, "40")]), "resolve", -1)], ["poB", w(9, "are"), hp("site", post("JOB/OPENINGS?"), ["luke"], ["resolve"])], ["poC", w(9, "what"), hp("plant", post("NOT/HIRING|#a3261e"), ["maya", "luke"], ["nervous", "nervous"], -1)], ["poD", w(9, "and"), hp("studio", ROBOT, ["mayaD"], ["nervous"])],
  // 10 engineering
  ["en", A(10), fo("office", "smile", -1, { props: PAPERS })], ["enB", w(10, "engineering"), st("campus", "maya", "smile")], ["enC", w(10, "we"), le("office", "gpt", bg("m12", "MAYA: ENGINEERING", "12", "OUT OF 12 TRIES", W(10, "12"), MAYA), "smile")],
  // 11 a trade
  ["tr", A(11), le("site", "lukeE", bg("l12", "LUKE: A TRADE", "12", "OUT OF 12 TRIES", W(11, "12"), LUKE), "beam")], ["trB", w(11, "nobody"), hp("campus", BOOKS, ["luke"], ["sly"], -1)], ["trC", w(11, "nobody's"), hp("plant", post("HELP/WANTED"), ["luke"], ["resolve"])],
  // 12 Claude
  ["cu", A(12), cl("office", "claude", "smile")], ["cuB", w(12, "for") + 4, hp("studio", SCRB, ["claude", "maya"], ["smile", "smile"], -1)], ["cuC", w(12, "roads"), st("bridge", "mayaC", "beam")], ["cuD", w(12, "she'd"), pp("campus", ["maya", "claude"], ["smile", "smile"])],
  // 13 the wrong local
  ["wl", A(13), hp("site", PANEL, ["claude", "lukeE"], ["smile", "smile"])], ["wlB", w(13, "one"), hp("site", post("TULSA"), ["claude"], ["shock"], -1)], ["wlC", w(13, "the", 2), ro("home", ["maya", "luke"], ["nervous", "nervous"])],
  // 14 plumbing
  ["pb", A(14), tw("office", "claude", HOST, "nervous", "resolve")], ["pbB", w(14, "switched"), hp("pipes", PIPE, ["lukeP", "claude"], ["smile", "smile"])], ["pbC", w(14, "it", 2), hp("pipes", cash(1), ["lukeP"], ["beam"], -1)], ["pbD", w(14, "but"), le("pipes", "lukeP", br("ap", "PLUMBING PROGRAM", [["APPLY", "300-400", 1, BLUE], ["GET IN", "10-25", 0.05, RED]], [W(14, "300"), W(14, "10")]), "nervous")],
  // 15 Grok
  ["gk", A(15), cl("office", "grok", "smile", -1)], ["gkB", w(15, "it") + 3, pp("campus", ["grok", "maya"], ["smile", "smile"], -1)], ["gkC", w(15, "to", 2), hp("studio", SCR, ["mayaD"], ["resolve"])], ["gkD", w(15, "those"), cl("studio", "grok", "sly")],
  // 16
  ["ar", A(16), hp("garage", TOOLS, ["grok", "luke"], ["smile", "smile"])], ["arB", w(16, "that's"), hp("home", post("TULSA AREA/115 MILES"), ["luke"], ["shock"])], ["arC", w(16, "remember"), cl("kitchen", "luke", "resolve", -1)],
  // 17
  ["mp", A(17), tw("plant", "grok", "luke", "nervous", "nervous")], ["mpB", w(17, "skip"), hp("plant", PRESS, ["lukeM"], ["resolve"], -1)], ["mpC", w(17, "here's"), st("plant", "grok", "resolve")], ["mpD", w(17, "the"), hp("garage", ENG, ["grok"], ["resolve"], -1)], ["mpE", w(17, "but"), dv("home", 8, -7, ["grok", "luke"], ["nervous", "nervous"])], ["mpF", w(17, "so", 2), cl("plant", "lukeM", "nervous", -1)],
  // 18 ChatGPT
  ["cg", A(18), hp("studio", SCR, ["gpt", "maya"], ["smile", "smile"])], ["cgB", w(18, "then"), hp("office", loans(14), ["gpt"], ["shock"], -1)], ["cgC", w(18, "and"), cl("studio", "gpt", "resolve")], ["cgD", w(18, "it", 3), pp("campus", ["gpt", "maya"], ["resolve", "shock"])],
  // 19
  ["dr", A(19), hp("campus", post("COMMUNITY/COLLEGE"), ["maya"], ["smile"], -1)], ["drB", w(19, "living"), tw("kitchen", "maya", "dana", "smile", "smile")], ["drC", w(19, "that's"), hp("studio", SCRB, ["mayaD"], ["smile"])], ["drD", w(19, "into"), hp("site", one("easelP", 1.05), ["mayaD"], ["beam"], -1)],
  // 20
  ["dm", A(20), hp("garage", ENG, ["lukeD"], ["beam"])], ["dmB", w(20, "for"), le("garage", "lukeD", bg("dt", "DIESEL TRAINING", "$3,000", "ABOUT 9 MONTHS", W(20, "3000"), GPT), "smile")], ["dmC", w(20, "chatgpt"), hp("garage", TOOLS, ["gpt", "lukeD"], ["resolve", "smile"], -1)],
  // 21 Gemini
  ["ge", A(21), hp("bridge", MODEL, ["gemini", "mayaC"], ["smile", "smile"])], ["geB", w(21, "but"), pp("campus", ["maya"], ["smile"], -1)], ["geC", w(21, "living"), (s, f) => DRIVE("home", 8, -7, ["maya"], ["smile"], s, f, { props: [{ k: "car", p: [-1.7, 0.05, 20.2], ry: Math.PI, s: 1.25 }] })], ["geD", w(21, "for", 2), hp("site", PANEL, ["lukeE"], ["beam"], -1)], ["geE", w(21, "and", 3), cl("site", "gemini", "beam")],
  // 22 the twins choose
  ["ch", A(22), hp("kitchen", SAFE, ["maya", "luke"], ["resolve", "resolve"])], ["chB", w(22, "we"), fo("vote", "resolve", 1, { props: PAPERS })], ["chC", w(22, "as"), hp("vote", EASEL, ["gpt", "gemini"], ["resolve", "resolve"], -1)], ["chD", w(22, "no"), hp("vote", BOX, ["claude"], ["resolve"])],
  // 23
  ["mv", A(23), le("vote", "maya", br("mv", "MAYA'S PICK", [["GEMINI", "5 OF 7", 0.714, GEM], ["CHATGPT", "1", 0.143, GPT], ["GROK", "1", 0.143, GRO]], [W(23, "5"), W(23, "out"), W(23, "7")]), "smile")], ["mvB", w(23, "and"), fo("vote", "smile", -1, NS)], ["mvC", w(23, "she"), hp("kitchen", loans(3), ["maya", "mark"], ["smile", "smile"], -1)],
  // 24
  ["lv", A(24), le("vote", "luke", br("lv", "LUKE'S PICK", [["GEMINI", "5 OF 8", 0.625, GEM], ["CHATGPT", "3", 0.375, GPT]], [W(24, "5"), W(24, "8")]), "smile", -1)], ["lvB", w(24, "a"), hp("site", cash(2), ["lukeE"], ["beam"])], ["lvC", w(24, "the"), hp("garage", ENG, ["lukeD", "gpt"], ["smile", "beam"], -1)],
  // 25 its own plan
  ["nv", A(25), hp("vote", EASEL, ["grok", "gpt"], ["resolve", "resolve"])], ["nvB", w(25, "and"), cl("office", HOST, "smile")], ["nvC", w(25, "claude"), hp("vote", EASEL, ["claude"], ["resolve"], -1)], ["nvD", w(25, "and", 2), pp("campus", ["claude"], ["shock"])], ["nvE", w(25, "3"), le("vote", "claude", bg("nv", "CLAUDE SAID NEVER", "3 OF 3", "TO THE STILLWATER PLAN", W(25, "3"), CLA), "resolve")], ["nvF", w(25, "too"), hp("office", loans(14), ["claude"], ["shock"])],
  // 26
  ["gn", A(26), hp("plant", PRESS, ["grok"], ["nervous"])], ["gnB", w(26, "in"), le("plant", "grok", bg("gn", "GROK SAID NEVER", "2 OF 3", "TO THE FACTORY JOB", W(26, "2"), GRO), "nervous", -1)],
  // 27 subscribe (people on the left, the card is on the right)
  ["sb", A(27), st("kitchen", "dana", "smile")], ["sbB", w(27, "okay"), hp("office", SAFE, ["gemini"], ["smile"], 1)],
  // 28 year 1
  ["y1", A(28), pp("grad", ["mayaG", "lukeG"], ["smile", "smile"], 1, { nosign: false })], ["y1B", w(28, "in"), hp("site", SPOOL, ["lukeE"], ["beam"])], ["y1C", w(28, "and"), tw("kitchen", "luke", "mark", "smile", "smile", -1)], ["y1D", w(28, "maya"), hp("campus", BOOKS, ["maya"], ["resolve"], -1)], ["y1E", w(28, "and", 2), hp("kitchen", loans(3), ["maya", "dana"], ["nervous", "nervous"])],
  // 29 year 4
  ["y4", A(29), le("home", "gemini", rc("y4", "GEMINI'S TWINS", [{ name: "LUKE", col: LUKE, v: GL }, { name: "MAYA", col: MAYA, v: GM }], 0, 4, A(29) + 6, W(29, "114000"), -80, 130, 40, 4), "resolve")], ["y4B", w(29, "they're"), hp("home", [["cash:5", -2.0, 0, 17, 0.95], ["loans:6", -0.3, 0, 17, 1.1]], ["maya", "lukeE"], ["nervous", "resolve"])],
  // 30
  ["cd", A(30), pp("campus", ["maya", "gemini"], ["nervous", "resolve"], -1)], ["cdB", w(30, "grok's"), le("campus", "maya", br("cd", "MAYA OWES, YEAR 4", [["GEMINI", "$53K", 0.507, GEM], ["GROK", "$105K", 1, GRO], ["CLAUDE", "$85K", 0.812, CLA]], [w(30, "grok's"), W(30, "105000"), W(30, "85000")]), "nervous")],
  // 31
  ["pl", A(31), hp("kitchen", loans(4), ["maya"], ["nervous"])], ["plB", w(31, "that's"), fo("office", "nervous")], ["plC", w(31, "the", 2), hp("kitchen", loans(12), ["mark", "dana"], ["sad", "nervous"], -1)], ["plD", w(31, "it's"), ro("kitchen", FAM, SAD)],
  // 32 college starts to pay
  ["cp", A(32), hp("bridge", MODEL, ["mayaC"], ["beam"])], ["cpB", w(32, "in"), le("bridge", "mayaC", br("cp", "MAYA'S PAY", [["YEAR 5", "$66K", 0.647, MAYA], ["YEAR 10", "$102K", 1, MAYA]], [W(32, "66000"), W(32, "102000")]), "beam")], ["cpC", w(32, "luke"), hp("site", PANEL, ["lukeE"], ["smile"])],
  // 33 year 10
  ["tn", A(33), fo("vote", "resolve", 1, NS)], ["tnB", w(33, "everything"), hp("home", [["cash:12", -2.0, 0, 17, 0.95], ["loans:8", -0.3, 0, 17, 1.1]], ["mayaC", "lukeE"], ["resolve", "resolve"])], ["tnD", w(33, "plus"), hp("kitchen", SAFE, ["dana", "mark"], ["smile", "smile"])],
  // 34 Grok
  ["fg", A(34), le("plant", "grok", fam([W(34, "242000")]), "nervous")], ["fgB", w(34, "mayas"), hp("studio", SCR, ["mayaD"], ["smile"], -1)], ["fgC", w(34, "but"), hp("home", cash(4), ["mayaD"], ["sad"])], ["fgD", w(34, "and"), hp("plant", PRESS, ["lukeM"], ["sad"], -1)],
  // 35 Claude
  ["fc", A(35), le("pipes", "claude", fam([A(35), W(35, "268000")]), "resolve")], ["fcB", w(35, "and"), hp("office", EASEL, [HOST], ["nervous"])], ["fcC", w(35, "so"), hp("pipes", PIPE, ["lukeP"], ["resolve"], -1)], ["fcD", w(35, "if"), hp("site", PANEL, ["claude", "lukeE"], ["resolve", "smile"])], ["fcE", w(35, "claude", 2), cl("vote", "claude", "beam", -1)], ["fcF", w(35, "gemini"), cl("vote", "gemini", "beam")],
  // 36 ChatGPT
  ["fp", A(36), hp("garage", cash(16), ["gpt"], ["beam"])],
  // 37 Gemini
  ["fe", A(37), le("site", "gemini", fam([A(37), A(37), A(37), W(37, "480000")]), "beam")], ["feB", w(37, "most"), hp("site", cash(12), ["lukeE"], ["beam"], -1)],
  // 38
  ["un", A(38), cl("office", HOST, "shock")], ["unB", w(38, "chatgpt's"), hp("studio", SCRB, ["mayaD", "gpt"], ["beam", "smile"])], ["unC", w(38, "every"), le("studio", "mayaD", br("un", "MAYA AT YEAR 10", [["CHATGPT", "$174K", 1, GPT], ["GEMINI", "$161K", 0.925, GEM], ["CLAUDE", "$122K", 0.698, CLA], ["GROK", "$106K", 0.608, GRO]], [W(38, "174000"), W(38, "161000"), W(38, "best"), W(38, "engineer")]), "beam", -1)],
  // 39 the outlook
  ["ou", A(39), hp("site", post("JOB/OPENINGS"), ["lukeE"], ["smile"])], ["ouB", w(39, "about"), le("office", "gemini", br("ou", "OPENINGS A YEAR", [["ELECTRICIAN", "920", 1, LUKE], ["CIVIL ENG.", "170", 0.185, MAYA], ["DRAFTER", "140", 0.152, GPT]], [W(39, "920"), W(39, "170"), W(39, "140")]), "resolve")],
  // 40 what about AI
  ["ai", A(40), hp("studio", ROBOT, ["gemini"], ["resolve"], -1)], ["aiB", w(40, "we"), fo("office", "resolve", 1, { props: TASKS })], ["aiC", w(40, "and", 2), hp("site", ROBOT, ["grok", "claude"], ["resolve", "resolve"])], ["aiD", w(40, "that's"), cl("office", HOST, "resolve", -1)],
  // 41
  ["sh", A(41), hp("site", PANEL, ["lukeE"], ["beam"])], ["shB", w(41, "diesel"), hp("garage", ENG, ["lukeD"], ["smile"], -1)], ["shC", w(41, "engineering"), hp("bridge", MODEL, ["mayaC"], ["nervous"])], ["shD", w(41, "and"), le("studio", "gpt", br("sh", "TASKS AI COULD DO", [["ELECTRICIAN", "25%", 0.253, LUKE], ["DIESEL", "34%", 0.343, BLUE], ["CIVIL ENG.", "53%", 0.531, MAYA], ["DRAFTER", "65%", 0.654, GPT]], [w(41, "and"), w(41, "and"), w(41, "and"), W(41, "worst")]), "nervous")],
  // 42
  ["gs", A(42), cl("studio", "gemini", "nervous")], ["gsB", w(42, "it", 2), hp("studio", ROBOT, ["mayaC", "gemini"], ["nervous", "resolve"])], ["gsC", w(42, "so"), hp("studio", SCRB, ["mayaD"], ["resolve"], -1)],
  // 43 the totals
  ["to", A(43), le("vote", "gemini", br("to", "TOTAL POINTS", [["GROK", "25", 0.251, GRO], ["CLAUDE", "39", 0.391, CLA], ["CHATGPT", "56", 0.561, GPT], ["GEMINI", "80", 0.796, GEM]], [W(43, "25"), W(43, "39"), W(43, "56"), W(43, "80")]), "beam")], ["toB", w(43, "and"), hp("home", cash(20), ["gemini"], ["beam"], -1)],
  // 44 it all goes wrong
  ["wr", A(44), pp("home", ["mayaC", "lukeE"], ["smile", "smile"])], ["wrB", w(44, "so"), hp("office", SCRM, [HOST], ["nervous"], -1)], ["wrC", w(44, "school"), hp("campus", BOOKS, ["maya"], ["sad"])], ["wrD", w(44, "the"), hp("site", post("NOT/HIRING|#a3261e"), ["luke"], ["sad"], -1)], ["wrE", w(44, "and", 2), hp("garage", cash(1), ["lukeD"], ["sad"])],
  // 45
  ["bd", A(45), le("home", "gemini", br("bd", "GEMINI'S FAMILY", [["ON PLAN", "$480K", 1, GEM], ["BAD LUCK", "$70K", 0.147, RED]], [W(45, "480000"), W(45, "70000")]), "nervous")], ["bdB", w(45, "maya"), hp("kitchen", loans(4), ["mayaC"], ["sad"], -1)], ["bdC", w(45, "grok's"), hp("plant", loans(3), ["grok", "lukeM"], ["shock", "sad"])],
  // 46
  ["nw", A(46), cl("vote", "gemini", "shock")], ["nwB", w(46, "chatgpt"), le("vote", "gpt", br("nw", "BAD LUCK POINTS", [["CHATGPT", "77", 0.771, GPT], ["GEMINI", "76", 0.757, GEM], ["CLAUDE", "71", 0.708, CLA], ["GROK", "52", 0.516, GRO]], [W(46, "chatgpt"), W(46, "about"), W(46, "about") + 5, W(46, "about") + 10]), "beam", -1)], ["nwC", w(46, "2"), hp("garage", TOOLS, ["mayaD", "lukeD"], ["smile", "smile"])], ["nwD", w(46, "nobody"), tw("kitchen", "mark", "dana", "resolve", "smile")],
  // 47
  ["gr", A(47), pp("campus", ["maya"], ["nervous"], -1)], ["grB", w(47, "at"), le("campus", "maya", br("gr", "OU: WHO GRADUATES", [["IN 6 YEARS", "75%", 0.75, GREEN], ["IN 4 YEARS", "56%", 0.56, BLUE]], [W(47, "3"), W(47, "half")]), "nervous")],
  // 48
  ["ac", A(48), hp("site", SPOOL, ["lukeE"], ["nervous"])], ["acB", w(48, "335000"), le("site", "lukeE", br("ac", "335,000 APPRENTICES", [["QUIT OR CUT", "40%", 0.401, RED], ["FINISHED", "25%", 0.248, GREEN]], [W(48, "40"), W(48, "quarter")]), "nervous")], ["acC", w(48, "the"), hp("site", PANEL, ["lukeE", HOST], ["resolve", "resolve"], -1)],
  // 49
  ["up", A(49), cl("site", "gemini", "nervous", -1)], ["upB", w(49, "the"), hp("site", CARD("UNION PAY"), ["lukeE", HOST], ["smile", "resolve"])], ["upC", w(49, "without"), tw("vote", "gemini", "gpt", "smile", "nervous")], ["upD", w(49, "but"), le("vote", "gpt", br("up", "RESCORED, NO UNION PAY", [["GEMINI", "81", 0.806, GEM], ["CHATGPT", "77", 0.768, GPT]], [w(49, "but"), w(49, "but") + 8]), "resolve")],
  // 50 does college catch up
  ["cc", A(50), pp("campus", ["mayaC", "lukeE"], ["resolve", "resolve"])], ["ccB", w(50, "in"), le("bridge", "mayaC", rc("cc", "GEMINI'S TWINS", [{ name: "LUKE", col: LUKE, v: GL }, { name: "MAYA", col: MAYA, v: GM }], 4, 17, w(50, "in"), W(50, "16"), -100, 600, 200, 20, 16), "beam")], ["ccC", w(50, "they're") - 3, tw("home", "mayaC", "lukeE", "beam", "resolve", -1)],
  // 51
  ["c2", A(51), hp("garage", ENG, ["lukeD", "mayaC"], ["resolve", "smile"])], ["c2B", w(51, "grok's"), hp("campus", loans(14), ["maya"], ["sad"], -1)], ["c2C", w(51, "she"), le("studio", "mayaD", rc("c2", "GROK'S MAYA CATCHES UP", [{ name: "ELECTRICIAN", col: LUKE, v: GL }, { name: "GROK'S MAYA", col: GRO, v: KM }], 8, 20, w(51, "she"), W(51, "20"), -150, 700, 200, 20, 20), "resolve")],
  // 52
  ["sr", A(52), cl("office", HOST, "shock", -1)], ["srB", w(52, "we"), tw("kitchen", "dana", "mark", "nervous", "nervous")], ["srC", w(52, "what"), le("kitchen", "mark", br("sr", "WHAT IF THEY MADE", [["FOR REAL", "$105K", 1, BLUE], ["WHAT IF", "$70K", 0.667, GREEN]].map((r, i) => (i ? r : ["OUR FAMILY", ...r.slice(1)])) as [string, string, number, string][], [w(52, "what"), W(52, "70000")]), "nervous")],
  // 53
  ["on", A(53), ro("campus", ["dana", "maya", "mark"], ["smile"], 1, NS)], ["onB", w(53, "starting"), hp("campus", post("TUITION/AND FEES/HELP"), ["maya"], ["beam"], -1)], ["onC", w(53, "in", 2), hp("home", cash(8), ["mayaC"], ["beam"])], ["onD", w(53, "because"), tw("kitchen", "mark", "dana", "shock", "shock", -1)],
  // 54
  ["gu", A(54), fo("office", "nervous", -1)], ["guB", w(54, "we"), hp("office", CARD("YEAR 10: $?"), ["gemini"], ["resolve"])], ["guC", w(54, "gemini"), le("site", "gemini", br("gu", "LUKE AT YEAR 10", [["GUESS", "$125K", 0.418, BLUE], ["OUR CODE", "$299K", 1, GEM]], [W(54, "125000"), W(54, "300000")]), "shock")],
  // 55
  ["ng", A(55), cl("office", "gpt", "resolve")], ["ngB", w(55, "it"), le("office", "gpt", bg("ng", "CHATGPT'S GUESS", "$0", "FOR BOTH TWINS", W(55, "0"), GPT), "resolve")], ["ngC", w(55, "honestly"), tw("office", "gpt", HOST, "smile", "smile", -1)],
  // 56
  ["en1", A(56), hp("campus", BOOKS, ["maya", "luke"], ["smile", "resolve"])], ["en1B", w(56, "or"), hp("site", TOOLS, ["lukeE"], ["resolve"], -1)], ["en1C", w(56, "what"), hp("kitchen", loans(8), ["maya"], ["resolve"])], ["en1D", w(56, "and"), hp("site", cash(4), ["lukeE"], ["smile"])],
  // 57
  ["wp", A(57), ro("home", ["mayaC", "gemini", "lukeE"], ["smile", "beam", "smile"], -1, NS)], ["wpB", w(57, "1"), tw("kitchen", "maya", "dana", "smile", "smile", -1)], ["wpC", w(57, "1", 2), hp("site", PANEL, ["lukeE"], ["beam"])],
  // 58
  ["qu", A(58), tw("kitchen", "mark", "dana", "resolve", "resolve")], ["quB", w(58, "college"), hp("home", [["post:COLLEGE", 0.75, 0, 17.6, 0.8], ["post:A TRADE|#b8521a", -0.68, 0, 17.6, 0.8], ["post:MONDAY|#3f8a5a", -2.1, 0, 17.6, 0.8]], ["luke"], ["resolve"], 1, { people: [{ who: "maya", p: [2.9, 0.05, 17.1], expr: "resolve", look: -1, heading: Math.PI }, { who: "luke", p: [1.9, 0.05, 17.1], expr: "resolve", look: -1, heading: Math.PI }] })], ["quC", w(58, "tell", 2) - 3, st("home", "dana", "smile", 1, NS)],
  // 59 the next test; the end card is on the right
  ["nx", A(59), st("vote", "gemini", "resolve", 1, { nosign: true, people: ["gemini", "gpt", "grok"].map((who, i) => ({ who, p: [2.9 - i * 1.05, 0.05, 16.6] as [number, number, number], expr: "resolve" as Expr, look: -1, heading: Math.PI })) })],
];
export const STORY = makeStory(C.map(([g, a]) => [g, a]), TOTAL, Object.fromEntries(C.map(([g, , s]) => [g, s])));
export const { SHOTS, shotAt, specAt, whipAt } = STORY;
export const CAPTION_MUTE: [number, number][] = [];
const at = (g: string) => SHOTS.find((s) => s.g === g)!;
const pill = (g: string, text: string, sub: string, x: number, f0 = 0, y = 15): Item => ({ key: "p_" + g + text, kind: "pill", text, sub, f0: at(g).a + 4 + f0, f1: at(g).b, y, x, size: 66 });
const name = (g: string, seg: number, q: string, x: number): Item => ({ key: "nm_" + g + q, kind: "pill", text: q.toUpperCase(), f0: Math.max(at(g).a, W(seg, q)), f1: at(g).b, y: 14, x, size: 48 });
export const ITEMS = (): Item[] => [
  name("fa", 2, "Mark", 23), name("fa", 2, "Dana", 41), name("faB", 2, "Maya", 35), name("faB", 2, "Luke", 65),
  pill("cuD", "STILLWATER", "", 68), pill("nvD", "STILLWATER", "", 68), pill("fp", "$375,000", "ChatGPT's family", 32), pill("toB", "80 POINTS", "Gemini", 32), pill("bdC", "-$16,000", "Grok's family", 32),
];
