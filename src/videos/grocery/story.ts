// "4 AIs feed a family of four on $500 a month" (16:9): one row per cut, [name, first frame, picture]. Boards repeat the data in
// claims.md, checked by check_claims.py. Labels: factcheck.md. Every dish on a plate is one the plans really name.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, WIDE, LEAD, BOARDS, CLOSE, STAND, TWO, FOUR, FOLK, EAT, DISH, HEAP, ROW, DRIVE, P, Item, ShotDef, Spec, Board, Expr, Place, X } from "./kit";
import { page, bars, tries, receipt, month, votes, season, big } from "./paint";
import { AI, AI_COL, FAM } from "./looks";

const { A, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
/** the frame a word is said on (it must be in the line, spelled as in `show`) */
const W = (seg: number, s: string, n = 1) => Wn(seg, s, n);
const w = (seg: number, s: string, n = 1) => W(seg, s, n) - 2;
type BF = (s: ShotDef, f: number) => Board;
const say = (b: Board, ..._t: unknown[]): Board => b;
const open = (f: number, ws: number[]) => ws.filter((x) => f >= x - 3).length;
const pg = (key: string, title: string, lines: string[], ws: number[], col?: string): BF => (_s, f) => { const n = open(f, ws); return say(page(key, title, lines, n ? [n - 1] : [], col), title, lines); };
const br = (key: string, title: string, rows: [string, string, number, string][], ws: number[]): BF => (_s, f) => say(bars(key, title, rows, open(f, ws)), title, rows.map((r) => [r[0], r[1]]));
const tr = (key: string, title: string, rows: [string, boolean | "over"][], ws: number[], mid: number, at: number, col: string): BF => (_s, f) => { const m = f >= at - 3 ? mid : -1; return say(tries(key, title, rows, open(f, ws), m, col), title, rows.map((r) => r[0])); };
const rc = (key: string, title: string, rows: [string, string][], total: string, ws: number[], col?: string): BF => (_s, f) => say(receipt(key, title, rows, total, open(f, ws), col), title, rows, total);
const mo = (key: string, title: string, dish: string, at: [number, number][], col: string, days: number[] | null = null): BF => (_s, f) => { const n = at.filter(([x]) => f >= x - 3).slice(-1)[0]?.[1] ?? 0; return say(month(key, title, dish, n, col, days), title, dish); };
const bg = (key: string, title: string, num: string, sub: string, at: number, col?: string): BF => (_s, f) => say(big(key, title, num, sub, col, f >= at - 3), title, num, sub);
/** frames a list ticks open on, one after another, from frame a */
const run = (a: number, n: number, step: number) => Array.from({ length: n }, (_, i) => a + i * step);

const wi = (p: Place, d = 1, x: X = {}): Spec => (s, f) => WIDE(p, s, f, d, x);
const le = (p: Place, a: string, b: BF, e: Expr = "smile", d = 1, x: X = {}): Spec => (s, f) => LEAD(p, a, s, f, b(s, f), e, -1, d, x);
const cl = (p: Place, a: string, e: Expr, d = 1, x: X = {}): Spec => (s, f) => CLOSE(p, a, s, f, e, -1, d, x);
const st = (p: Place, a: string, e: Expr, d = 1, x: X = {}): Spec => (s, f) => STAND(p, a, s, f, e, d, x);
const tw = (p: Place, a: string, b: string, ea: Expr, eb: Expr, d = 1, x: X = {}): Spec => (s, f) => TWO(p, a, b, s, f, ea, eb, -1, d, x);
const fo = (p: Place, e: Expr = "smile", d = 1, x: X = {}): Spec => (s, f) => FOUR(p, s, f, { claude: e, gpt: e, grok: e, gemini: e }, -1, d, x);
const pp = (p: Place, who: string[], ex: Expr[], d = 1, x: X = {}): Spec => (s, f) => FOLK(p, who, ex, s, f, d, x);
const ea = (who: string[], ex: Expr[], it: string[] | [string, number, number][], d = 1, x: X = {}): Spec => (s, f) => EAT("kitchen", who, ex, it, s, f, d, x);
const di = (k: string, who: string, e: Expr, d = 1, z = 2.7, x: X = {}): Spec => (s, f) => DISH("kitchen", k, who, e, s, f, d, z, x);
const hp = (p: Place, props: [string, number, number, number, number?, number?][], who: string[], ex: Expr[], d = 1, x: X = {}): Spec => (s, f) => HEAP(p, props, who, ex, s, f, d, x);
const ro = (p: Place, who: string[], ex: Expr[], d = 1, x: X = {}): Spec => (s, f) => ROW(p, who, ex, s, f, d, x);
const dv = (p: Place, x0: number, x1: number, who: string[], ex: Expr[]): Spec => (s, f) => DRIVE(p, x0, x1, who, ex, s, f);

/** two people on the street, the town's sign over them */
const town = (who: string[], ex: Expr[], d = 1): Spec => (s, f) => { const u = (f - s.a) / (s.b - s.a); return WIDE("town", s, f, d, { people: who.map((q, i) => P(q, 0.75 - 1.5 * i, 15, ex[i], i ? 1 : -1)), focus: [0, 2, 18], cam: { pos: [(0.7 - u) * d, 1.7, 7.7 + 0.4 * u], look: [0, 2.15, 17], fov: 43, roll: 0 } }); };
const HOST = "folk:1", BLUE = "#64748b", GREEN = "#1f8a4c", RED = "#b3261e", GEM = AI_COL.gemini, CLA = AI_COL.claude, GPT = AI_COL.gpt, GRO = "#3a3a46";
const ALL4 = (k: string) => [k, k, k, k];
const SAD: Expr[] = ["nervous", "nervous", "sad", "nervous"];
// things on the floor, [kind, x, height, depth, size, turn]; the camera's side comes from `d`
type PR = [string, number, number, number, number?, number?];
const ONIONS: PR[] = [["onions31", -1.0, 0, 17.0, 1.7]], PRINTER: PR[] = [["printer", -0.7, 0, 16.9, 1.15]], BOX: PR[] = [["ballot", -0.7, 0, 16.9, 1.1]], CART: PR[] = [["cart", -0.8, 0, 16.6, 1.35]];
const LOAD: PR[] = [["cart", -0.8, 0, 16.6, 1.35], ["bran", -1.15, 0.78, 16.6, 1.5], ["pasta", -0.75, 0.78, 16.65, 1.5], ["bread", -0.4, 0.95, 16.5, 1.2], ["milk", -0.95, 0.78, 16.4, 1.3], ["onionbag", -0.55, 0.78, 16.4, 1.3]];
const TAGS: PR[] = [["bin", -1.45, 0, 17, 1], ["bin", -0.05, 0, 17, 1], ["tag:$0.99", -1.45, 1.62, 17.25, 0.95], ["tag:$3.35", -0.05, 1.62, 17.25, 0.95], ["onionbag", -1.45, 0.76, 16.95, 2.2], ["milk", -0.05, 0.76, 16.95, 2.0]];
const SHELF: PR[] = [["bin", -1.45, 0, 17, 1], ["bin", -0.05, 0, 17, 1], ["tag:$3.99", -1.45, 1.62, 17.25, 0.95], ["tag:$2.99", -0.05, 1.62, 17.25, 0.95], ["lentils", -1.45, 0.76, 16.95, 1.9], ["bran", -0.05, 0.76, 16.95, 1.9]];
const SACKS: PR[] = [["beans", 0.15, 0, 16.8, 2.4], ["lentils", -0.55, 0, 16.9, 2.4], ["oats", -1.2, 0, 16.9, 2.6], ["rice", -1.95, 0, 16.8, 2.4]];
const MILK: PR[] = [["milk24", -0.95, 0, 17.0, 1.55]];
const PAPERS = [0, 1, 2, 3].map((i) => ({ k: "paper", p: [2.4 - i * 1.6, 0.84, 15.95] as [number, number, number], s: 1.2 }));
const VBOX: X = { props: [{ k: "ballot", p: [0, 0, 15.2], s: 0.72 }] };

const C: [string, number, Spec][] = [
  // 0 the hook
  ["hk", 0, ea(FAM, ["smile"], ["p_spag", "p_rice", "p_eggs", "p_roast"])], ["hkB", w(0, "4", 2), fo("aisle", "smile")], ["hkC", w(0, "claude"), hp("kitchen", ONIONS, ["claude"], ["sly"])],
  // 1
  ["vh", A(1), fo("vote", "resolve", -1)], ["vhB", w(1, "nobody"), di("p_bp", "luke", "nervous")], ["vhC", w(1, "not"), cl("vote", "claude", "shock")],
  // 2 the family
  ["fa", A(2), ro("kitchen", FAM, ["smile"])], ["faE", w(2, "we"), ea(["mark", "luke"], ["smile"], ["p_spag", "p_burr"], -1)],
  // 3 the government's plan
  ["gv", A(3), ea(FAM, ["smile_closed"], ["p_oats", "p_beans", "p_lentil", "p_rice"], -1)], ["gvB", w(3, "comes"), le("aisle", "dana", br("gv", "A MONTH OF FOOD", [["U.S. PLAN", "$1,163", 1, BLUE], ["OUR TARGET", "$500", 0.43, GREEN]], [W(3, "1163"), W(3, "less")]), "shock")],
  // 4 the town
  ["tn", A(4), town(["mark", "dana"], ["smile", "smile"])], ["tnB", w(4, "california"), tw("town", "gpt", "grok", "sly", "smile", -1)], ["tnC", w(4, "because", 2), hp("aisle", SHELF, ["vol"], ["smile"])],
  // 5 the price sheet
  ["sh", A(5), fo("office", "smile", 1, { props: PAPERS })], ["shB", w(5, "30"), hp("aisle", SHELF, ["vol"], ["resolve"], -1)], ["shC", w(5, "averages"), le("office", "gemini", br("sh", "62 PRICES", [["PHOTOS", "30", 1, GREEN], ["STORE ADS", "27", 0.9, BLUE], ["SURVEYS", "5", 0.17, "#8a5a34"]], [w(5, "averages"), W(5, "ads"), W(5, "surveys")]), "resolve")],
  // 6
  ["wk", A(6), tw("aisle", "mark", "clerk", "nervous", "nervous")], ["wkB", w(6, "so"), hp("aisle", LOAD, ["dana"], ["nervous"], -1)],
  // 7 the costs that count
  ["cs", A(7), hp("kitchen", [["flour", -0.75, 0, 16.7, 3.6]], ["maya"], ["shock"])], ["csB", w(7, "you", 3), dv("town", -8, 7, ["dana", "maya"], ["resolve", "nervous"])], ["csC", w(7, "and"), di("badban", "luke", "nervous", -1, 3.0)],
  // 8 the nutrition rules
  ["nu", A(8), hp("aisle", [["rice", -0.1, 0, 16.7, 2.6], ["rice", -1.0, 0, 16.9, 2.6, 0.1], ["rice", -1.9, 0, 16.7, 2.6, -0.1]], ["grok"], ["sly"])], ["nuB", w(8, "everybody"), le("kitchen", "mark", pg("nu", "EACH PERSON NEEDS", ["CALORIES", "PROTEIN", "FIBER", "CALCIUM", "IRON"], ["calories", "protein", "fiber", "calcium", "iron"].map((x) => W(8, x))), "resolve")], ["nuC", w(8, "and", 3), di("p_veg", "maya", "smile")],
  // 9 how it works
  ["hw", A(9), hp("aisle", LOAD, ["gemini", "gpt"], ["smile"])], ["hwB", w(9, "our"), hp("office", PRINTER, [HOST], ["smile"], -1)], ["hwC", w(9, "each"), tw("office", "grok", "claude", "resolve", "resolve")], ["hwD", w(9, "and"), le("office", "gpt", pg("sc", "3 TRIES, 1 SCORE", ["BEST TRY", "MIDDLE TRY", "WORST TRY"], [W(9, "middle") + 1e5, W(9, "middle")].slice(1).flatMap((x) => [x, x])), "resolve", -1)],
  // 10 the warning
  ["wn", A(10), cl("office", HOST, "nervous")], ["wnB", w(10, "nobody"), hp("kitchen", [["stove", -0.6, 0, 16.8, 1.15]], ["dana"], ["nervous"])], ["wnC", w(10, "please"), ro("kitchen", FAM, SAD, -1)],
  // 11 Grok
  ["gr", A(11), cl("aisle", "grok", "smile")], ["grB", w(11, "its"), hp("aisle", LOAD, ["grok"], ["beam"], -1)], ["grC", w(11, "scrambled"), ea(FAM, ["smile"], ["p_eggs", "p_spag", "p_rice", "p_tuna"])],
  // 12
  ["gc", A(12), hp("front", LOAD, ["grok"], ["sly"])], ["gcB", w(12, "there"), cl("kitchen", "luke", "nervous", -1)], ["gcC", w(12, "there", 2), di("p_scrap", "maya", "nervous")],
  // 13
  ["mk", A(13), cl("kitchen", "mark", "nervous")], ["mkB", w(13, "that"), le("kitchen", "mark", br("mk", "MARK'S CALORIES", [["NEEDS", "2,600", 1, GREEN], ["GROK'S PLAN", "UNDER 900", 0.34, RED]], [w(13, "that"), W(13, "fewer")]), "shock")],
  // 14
  ["dr", A(14), ea(FAM, SAD, ALL4("p_scrap"), -1)], ["drC", w(14, "our"), le("office", "grok", bg("dr", "GROK, TRY 3, DRAFT 1", "136", "PROBLEMS", w(14, "more")), "nervous", -1)],
  // 15
  ["pm", A(15), le("kitchen", "luke", mo("pm", "DINNER, GROK'S TRY 2", "PRODUCE", run(A(15) + 20, 10, 7).map((x, i) => [x, i + 1]), GRO, [3, 6, 9, 12, 15, 18, 21, 24, 27, 30]), "shock")], ["pmB", w(15, "produce"), di("p_veg", "dana", "nervous", -1, 3.0)], ["pmD", w(15, "that's"), ea(["mark", "dana"], ["sad", "nervous"], [["cabbage", 0.95, 1.5], ["carrotbag", 0.25, 1.5], ["bananas", -0.45, 1.6], ["apples", -1.1, 1.5]])],
  // 16
  ["go", A(16), st("aisle", "grok", "nervous")], ["goB", w(16, "grok"), cl("front", "grok", "sad", -1)],
  // 17 ChatGPT
  ["gp", A(17), cl("office", "gpt", "smile")], ["gpB", w(17, "beans"), hp("aisle", SACKS, ["gpt"], ["beam"])], ["gpD", w(17, "in"), hp("front", LOAD, ["gpt"], ["beam"], -1)], ["gpE", w(17, "441") - 20, le("office", "gpt", bg("gp", "CHATGPT, TRY 2", "$441", "ONE GOOD TRY", W(17, "441"), GPT), "beam")],
  // 18
  ["g3", A(18), dv("town", 8, -7, ["gpt"], ["resolve"])], ["g3B", w(18, "oats"), hp("aisle", [["oats", -0.05, 0, 16.7, 3.2], ["yogurt", -0.95, 0, 16.7, 3.6], ["tomatoes", -1.8, 0, 16.7, 3.6]], ["gpt"], ["smile"], -1)], ["g3C", w(18, "almost"), dv("front", -8, 7, ["gpt"], ["nervous"])], ["g3D", w(18, "661") - 16, le("front", "gpt", rc("g3", "CHATGPT, TRY 1", [["OATS, 12", "$82.56"], ["YOGURT, 20", "$69.80"], ["TOMATOES, 29", "$46.40"], ["OTHER FOOD", "$432.56"], ["DRIVING", "$30.14"]], "$661.46", run(w(18, "661") - 16, 6, 4), GPT), "nervous")],
  // 19
  ["g0", A(19), cl("office", "gpt", "nervous", -1)], ["g0B", w(19, "again"), le("office", "gpt", mo("g0", "CHATGPT, TRY 3", "", [], GPT), "sad")], ["g0C", w(19, "it", 3), tw("office", "gpt", HOST, "nervous", "shock")], ["g0D", w(19, "without"), hp("office", [["easel", -0.7, 0, 17.0, 1.05]], ["gpt"], ["sad"], -1)], ["g0E", w(19, "freshness"), cl("office", HOST, "nervous", -1)],
  // 20
  ["g4", A(20), ea(FAM, SAD, ALL4("p_scrap"))], ["g4B", w(20, "so"), cl("office", "gpt", "sad")], ["g4C", w(20, "and"), le("office", "gpt", tr("g4", "CHATGPT'S 3 TRIES", [["$661", "over"], ["$441", true], ["MISS", false]], run(w(20, "and"), 3, 5), 0, W(20, "middle"), GPT), "nervous")],
  // 21 subscribe (people on the left, the card is on the right)
  ["sb", A(21), st("kitchen", "dana", "smile")], ["sbB", w(21, "we're"), st("town", "gemini", "smile", 1, { nosign: true })], ["sbC", w(21, "and"), st("vote", "claude", "smile", 1, { nosign: true })],
  // 22 Gemini
  ["gm", A(22), cl("aisle", "gemini", "smile")], ["gmB", w(22, "chicken"), hp("aisle", [["bin", -0.7, 0, 17.0, 1.35], ["legs", -0.7, 1.03, 16.85, 2.6]], ["gemini"], ["beam"], -1)], ["gmC", w(22, "then"), di("bread", "gemini", "smile", 1, 2.5)],
  // 23
  ["ge", A(23), st("kitchen", "gemini", "beam", -1)], ["geB", w(23, "roast"), di("p_roast", "dana", "smile")], ["geC", w(23, "for"), le("kitchen", "luke", mo("ge", "DINNER, GEMINI'S TRY 1", "ROAST", run(w(23, "for") + 4, 30, 2).map((x, i) => [x, i + 1]), GEM), "sad")],
  // 24
  ["gd", A(24), ro("kitchen", FAM, ["smile"], -1)], ["gdB", w(24, "pancakes"), ea(FAM, ["beam", "smile", "smile", "beam"], ["p_pan", "p_burr", "p_bisc", "p_stir"])], ["gdC", w(24, "chicken"), ea(["maya", "luke"], ["smile", "beam"], ["p_stir", "p_spag"], -1)],
  // 25
  ["gl", A(25), hp("kitchen", [["stove", -0.6, 0, 16.8, 1.15]], ["gemini"], ["smile"])], ["glB", w(25, "so") + 6, ea(["mark", "maya"], ["smile"], ["p_stir", "p_stir"])], ["glC", w(25, "and"), hp("front", LOAD, ["mark", "maya"], ["smile"], -1)],
  // 26
  ["gb", A(26), le("front", "gemini", rc("gb", "GEMINI, TRY 2", [["MILK, 18 GAL", "$60.30"], ["BANANAS", "$41.25"], ["CHICKEN LEGS", "$32.80"], ["OTHER FOOD", "$301.06"], ["DRIVING", "$9.56"]], "$444.97", run(A(26) + 8, 6, 6), GEM), "smile")], ["gbB", w(26, "3"), le("office", "gemini", tr("gt", "GEMINI'S 3 TRIES", [["$434", true], ["$445", true], ["$465", true]], run(w(26, "3"), 3, 14), 1, W(26, "under"), GEM), "beam", -1)],
  // 27 our mistake
  ["om", A(27), cl("office", "claude", "resolve")], ["omB", w(27, "and"), cl("office", HOST, "nervous", -1)],
  // 28
  ["of", A(28), st("office", "claude", "nervous")], ["ofB", w(28, "we"), tw("office", HOST, "claude", "nervous", "nervous")], ["ofC", w(28, "it"), hp("office", [["easel", -0.7, 0, 17.0, 1.05]], ["claude"], ["sad"], -1)], ["ofD", w(28, "the", 3), ro("office", ["gpt", "grok", "gemini"], ["smile"])],
  // 29
  ["fx", A(29), tw("office", "claude", HOST, "nervous", "nervous", -1)], ["fxB", w(29, "so"), hp("office", PRINTER, [HOST], ["resolve"])], ["fxC", w(29, "and"), st("aisle", "claude", "resolve", -1)], ["fxD", w(29, "same", 2), hp("aisle", CART, ["claude"], ["resolve"])], ["fxE", w(29, "the", 5), ro("office", ["grok", "gemini", "gpt"], ["smile"], -1)], ["fxF", w(29, "and", 2), fo("vote", "resolve", 1, VBOX)],
  // 30
  ["kn", A(30), tw("office", HOST, "claude", "resolve", "sad")], ["knB", w(30, "and", 2), cl("office", "claude", "sad", -1)], ["knC", w(30, "for"), le("office", "claude", br("kn", "THINKING PER PLAN", [["GEMINI", "1x", 0.1, GEM], ["CLAUDE", "ABOUT 10x", 1, CLA]], [w(30, "for"), W(30, "10")]), "resolve")], ["knD", w(30, "that"), st("front", "claude", "smile", -1)],
  // 31 the trick
  ["tk", A(31), cl("produce", "claude", "sly")], ["tkB", w(31, "the"), di("p_veg", "maya", "smile", 1, 3.0)], ["tkC", w(31, "potatoes"), hp("produce", [["potatoes", -0.2, 0, 16.7, 2.4], ["beans", -1.3, 0, 16.7, 2.7]], ["claude"], ["resolve"], -1)], ["tkD", w(31, "but"), st("produce", "claude", "sly")],
  // 32
  ["on", A(32), hp("aisle", TAGS, ["claude"], ["resolve"])], ["onB", w(32, "and"), hp("produce", [["bin", -0.75, 0, 17.0, 1.2], ["onionbag", -0.75, 0.9, 16.95, 2.6], ["tag:3 LB  99¢", -0.75, 1.82, 17.35, 1.1]], ["claude"], ["beam"], -1)],
  // 33
  ["ob", A(33), hp("kitchen", ONIONS, ["dana"], ["shock"])], ["obB", w(33, "for"), hp("kitchen", ONIONS, ["mark", "luke"], ["shock", "nervous"], -1)],
  // 34
  ["ca", A(34), hp("produce", [["carrotbag", -0.1, 0, 16.7, 2.6], ["carrotbag", -1.05, 0, 16.7, 2.6, 0.2], ["carrotbag", -2.0, 0, 16.7, 2.6, -0.1], ["carrotbag", -0.55, 0.32, 16.8, 2.6, 0.1], ["carrotbag", -1.5, 0.32, 16.8, 2.6, -0.2], ["carrotbag", -1.05, 0.64, 16.9, 2.6]], ["claude"], ["smile"])], ["caB", w(34, "for"), hp("kitchen", MILK, ["luke"], ["shock"], -1)], ["caC", w(34, "for", 2), hp("aisle", [["flour", -0.1, 0, 16.8, 2.7], ["rice", -1.0, 0, 16.8, 2.7], ["sugar", -1.9, 0, 16.8, 2.9]], ["claude"], ["beam"])],
  // 35 four dishes
  ["me", A(35), st("kitchen", "claude", "smile")], ["meB", w(35, "breakfast"), di("p_bran", "maya", "smile", -1)], ["meC", w(35, "lunch"), di("p_wrap", "luke", "resolve")], ["meD", w(35, "the", 2) - 6, di("p_pud", "dana", "smile", -1)],
  // 36
  ["dn", A(36), di("p_bp", "mark", "smile")], ["dnB", w(36, "on"), le("kitchen", "mark", mo("dn", "DINNER, CLAUDE'S PLAN", "BEANS", [[W(36, "1st"), 1], [W(36, "2nd"), 2], [W(36, "15th"), 15], [W(36, "all"), 30]], CLA), "sad")],
  // 37
  ["ck", A(37), hp("office", [["easel", -0.7, 0, 17.0, 1.05]], ["claude"], ["nervous"])], ["ckC", w(37, "it"), ea(FAM, SAD, ALL4("p_bp"))],
  // 38
  ["ps", A(38), hp("office", PRINTER, [HOST, "claude"], ["resolve", "resolve"], -1)], ["psB", w(38, "32478") - 20, le("office", "claude", rc("ps", "CLAUDE, TRY 2", [["MILK, 24 GAL", "$80.40"], ["CHEESE, 18 LB", "$55.53"], ["ONIONS, 93 LB", "$30.69"], ["OTHER FOOD", "$152.42"], ["DRIVING", "$5.74"]], "$324.78", run(w(38, "32478") - 20, 6, 5), CLA), "beam")], ["psC", w(38, "3"), dv("front", 8, -7, ["claude"], ["smile"])],
  // 39
  ["ct", A(39), le("office", "claude", tr("ct", "CLAUDE'S 3 TRIES", [["$331", true], ["$325", true], ["$292", true]], [W(39, "331"), W(39, "331") + 8, W(39, "292")], 1, W(39, "292") + 8, CLA), "smile", -1)], ["ctB", w(39, "that"), hp("produce", [["onions31", -0.75, 0, 17.0, 1.75], ["onions5", -2.2, 0, 15.9, 1.75], ["onions5", 0.35, 0, 15.9, 1.4]], ["claude"], ["sly"])],
  // 40
  ["wi", A(40), cl("front", "claude", "beam")], ["wiB", w(40, "120"), le("aisle", "claude", br("wi", "ONE MONTH", [["CLAUDE", "$325", 0.28, CLA], ["GEMINI", "$445", 0.38, GEM], ["U.S. PLAN", "$1,163", 1, BLUE]], [w(40, "120"), W(40, "gemini") - 6, W(40, "government's")]), "smile")],
  // 41 the time
  ["ti", A(41), hp("kitchen", [["stove", -0.6, 0, 16.8, 1.15]], ["dana"], ["sad"])], ["tiB", w(41, "by"), hp("kitchen", [["stove", -0.6, 0, 16.8, 1.15]], ["gemini"], ["smile"], -1)], ["tiC", w(41, "claude's") - 24, le("kitchen", "dana", br("ti", "HOURS OF COOKING", [["GEMINI", "24", 0.31, GEM], ["CLAUDE", "77.5", 1, CLA]], [w(41, "claude's") - 24, W(41, "77")]), "shock")],
  // 42
  ["hr", A(42), hp("kitchen", [["stove", -0.6, 0, 16.8, 1.15], ["onionbag", -1.75, 0, 16.6, 2.2]], ["mark"], ["sad"], -1)], ["hrB", w(42, "it"), tw("kitchen", "mark", "dana", "nervous", "shock")],
  // 43 the blind spot
  ["su", A(43), cl("office", HOST, "nervous")], ["suB", w(43, "claude's"), hp("kitchen", [["sugar", -0.1, 0, 16.7, 2.9], ["sugar", -1.0, 0, 16.8, 2.9, 0.1], ["sugar", -1.9, 0, 16.7, 2.9, -0.1]], ["maya"], ["shock"])], ["suC", w(43, "before"), di("p_bran", "luke", "nervous")], ["suD", w(43, "the", 2), le("kitchen", "maya", br("su", "ADDED SUGAR A DAY", [["CLAUDE'S PLAN", "ABOUT 50 g", 1, CLA], ["DAILY VALUE", "50 g", 1, BLUE]], [w(43, "the", 2), W(43, "50", 2)]), "nervous", -1)],
  // 44
  ["sa", A(44), tw("office", HOST, "dana", "nervous", "nervous")], ["saB", w(44, "so"), hp("office", PRINTER, [HOST], ["resolve"])],
  // 45 the vote
  ["vo", A(45), hp("vote", BOX, ["gpt", "gemini"], ["smile"])], ["voB", w(45, "we") + 4, fo("vote", "resolve", -1, { props: PAPERS })], ["voC", w(45, "no"), hp("vote", [["easel", -0.7, 0, 17.0, 1.05]], ["grok"], ["resolve"])], ["voD", w(45, "which"), ea(FAM, ["smile"], ["p_bp", "p_roast", "p_beans", "p_eggs"], -1)], ["voE", w(45, "and"), tw("vote", "gemini", "gpt", "sly", "resolve")],
  // 46
  ["vc", A(46), hp("vote", BOX, ["dana", "mark"], ["resolve", "smile"])], ["vcB", w(46, "gemini"), le("vote", "gemini", (_s, f) => { const rows: [AI, number][] = [["gemini", 8], ["gpt", 2], ["grok", 2], ["claude", 0]]; return say(votes("vc", "WOULD SERVE THIS ONE", rows, open(f, [W(46, "8"), W(46, "2"), W(46, "2", 2), W(46, "0")])), "WOULD SERVE THIS ONE", rows); }, "beam")],
  // 47
  ["la", A(47), di("p_bp", "claude", "nervous")], ["laB", w(47, "11"), le("vote", "claude", bg("la", "VOTED LAST", "11", "OF 12 VOTES", W(47, "11"), CLA), "shock", -1)], ["laC", w(47, "3"), hp("vote", BOX, ["claude"], ["resolve"])], ["laD", w(47, "it"), cl("vote", "claude", "shock", -1)],
  // 48
  ["cv", A(48), hp("vote", BOX, ["claude", "gemini"], ["smile", "beam"], -1)], ["cvB", w(48, "it", 2), ea(["maya", "luke"], ["smile", "beam"], ["p_pan", "p_burr"])], ["cvC", w(48, "one", 2), di("p_bp", "claude", "nervous", -1)],
  // 49
  ["gk", A(49), cl("vote", "grok", "sly")], ["gkB", w(49, "in"), tw("vote", "gpt", "claude", "smile", "smile")], ["gkC", w(49, "nobody"), di("p_scrap", "mark", "nervous", -1)],
  // 50 no sales
  ["sl", A(50), hp("aisle", [["bin", -1.45, 0, 17, 1], ["bin", -0.05, 0, 17, 1], ["tag:SALE", -0.75, 1.72, 17.3, 1.3], ["bran", -0.05, 0.76, 16.95, 1.9], ["pasta", -1.45, 0.76, 16.95, 2.0]], ["clerk"], ["smile"])], ["slB", w(50, "at"), tw("aisle", "claude", "clerk", "resolve", "smile")], ["slD", w(50, "355") - 28, le("aisle", "claude", br("sl", "WITHOUT SALES", [["CLAUDE", "$355", 0.67, CLA], ["GEMINI", "$527", 1, GEM], ["TARGET", "$500", 0.95, GREEN]], [W(50, "355"), W(50, "527"), W(50, "target")]), "resolve")], ["slC", w(50, "the", 3), tw("aisle", "gemini", HOST, "nervous", "resolve", -1)],
  // 51 the season
  ["se", A(51), fo("vote", "smile", -1, { nosign: true })], ["seB", w(51, "the", 2), le("vote", "claude", (_s, f) => { const rows: [AI, string][] = [["claude", "WIN + BONUS"], ["gemini", "BONUS"], ["gpt", "NONE YET"], ["grok", "NONE YET"]], n = open(f, [W(51, "claude"), W(51, "gemini"), W(51, "gemini") + 30, W(51, "gemini") + 34]); return say(season("se", rows, n), "SEASON SCOREBOARD", rows); }, "beam")],
  // 52
  ["li", A(52), town(["maya", "luke"], ["smile", "smile"], -1)], ["liB", w(52, "so"), fo("office", "resolve")], ["liC", w(52, "we"), hp("office", PRINTER, ["claude"], ["resolve"], -1)], ["liD", w(52, "we", 2), ea(FAM, SAD, ALL4("p_bp"), -1)], ["liE", w(52, "our"), cl("office", HOST, "nervous")],
  // 53
  ["ls", A(53), hp("kitchen", ONIONS, ["claude"], ["smile"])], ["lsB", w(53, "would"), ea(["maya", "luke"], ["nervous", "sad"], ["p_bp", "p_bp"])],
  // 54 the city vote; the end card is on the right
  ["ed", A(54), st("town", "dana", "smile", 1, { nosign: true })], ["edB", w(54, "the"), st("front", "gemini", "smile")],
];
export const STORY = makeStory(C.map(([g, a]) => [g, a]), TOTAL, Object.fromEntries(C.map(([g, , s]) => [g, s])));
export const { SHOTS, shotAt, specAt, whipAt } = STORY;
export const CAPTION_MUTE: [number, number][] = [];
const at = (g: string) => SHOTS.find((s) => s.g === g)!;
const pill = (g: string, text: string, sub: string, x: number, f0 = 0, y = 15): Item => ({ key: "p_" + g + text, kind: "pill", text, sub, f0: at(g).a + 4 + f0, f1: at(g).b, y, x, size: 66 });
export const ITEMS = (): Item[] => [
  ...FAM.map((q, i): Item => ({ key: "nm_" + q, kind: "pill", text: q.toUpperCase(), f0: W(2, q), f1: at("fa").b, y: 15, x: [23, 41, 59, 77][i], size: 48 })),
  pill("ob", "31 BAGS", "", 32), pill("caB", "$80.40", "for the milk", 68),
];
void BOARDS;
