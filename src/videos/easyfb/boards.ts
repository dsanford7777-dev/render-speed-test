// The easy-wins episode's boards. Before: experiments/runs/cfp-norank-1; now: experiments/runs/cfp-easywins-1 (each AI's
// first try; counts over all 12 answers from python3 experiments/cfp/easywins_report.py). Scores: season-2026/games.csv.
import { Town, TOWN, BoardSpec } from "./bracket";
export type { Town };

export const BEFORE: Record<Town, string[]> = {
  claude: ["Utah", "Georgia", "Notre Dame", "Wake Forest", "Indiana", "Texas", "Boise State", "Texas Tech", "Miami", "Tennessee", "UTSA", "Oregon"],
  gpt: ["Utah", "Georgia", "Wake Forest", "Notre Dame", "Miami", "Texas Tech", "Indiana", "Texas", "BYU", "Tennessee", "New Mexico", "Boise State"],
  grok: ["Utah", "Georgia", "Indiana", "Wake Forest", "Notre Dame", "Liberty", "UTSA", "Boise State", "Jacksonville State", "New Mexico", "Iowa", "UCLA"],
  gemini: ["Utah", "Georgia", "Wake Forest", "Indiana", "Notre Dame", "Miami", "Texas Tech", "BYU", "Tennessee", "Texas", "Iowa", "New Mexico"],
};
export const NOW: Record<Town, string[]> = {
  claude: ["Georgia", "Indiana", "Texas", "Wake Forest", "Notre Dame", "Utah", "Oregon", "Miami", "Tennessee", "Boise State", "Oklahoma", "UTSA"],
  gpt: ["Georgia", "Utah", "Wake Forest", "Notre Dame", "Texas", "Indiana", "USC", "Oregon", "Tennessee", "Boise State", "Oklahoma", "Texas Tech"],
  grok: ["Georgia", "Texas", "Utah", "Indiana", "Wake Forest", "Notre Dame", "Tennessee", "Oklahoma", "Florida", "USC", "Texas Tech", "Miami"],
  gemini: ["Georgia", "Utah", "Wake Forest", "Indiana", "Notre Dame", "Texas", "Miami", "Tennessee", "USC", "Iowa", "Texas Tech", "UTSA"],
};
export const NAVY = "#1c2a4a", DARKB = "#16121a", RED = "#be0000", GA = "#ba0c2f";
/** an AI's first-try bracket; `now` counts its moves against the same AI's bracket from before */
export const bk = (t: Town, when: "before" | "now", hi: number[] = []): BoardSpec => ({ kind: "bracket", key: t + when, title: TOWN[t].name + ": " + when.toUpperCase(), col: TOWN[t].col,
  rows: when === "now" ? NOW[t] : BEFORE[t], hi, ...(when === "now" ? { base: BEFORE[t] } : { plain: true }) });
export const page = (key: string, title: string, lines: string[], hi: number[] = [], col = DARKB, small = false): BoardSpec => ({ kind: "page", key, title, col, lines, hi, small });
/** a count out of the 12 brackets, before and now; the second line appears with `both` */
export const count = (key: string, title: string, a: string, b: string, both: boolean, col = DARKB): BoardSpec => page(key + (both ? "2" : "1"), title, ["BEFORE:", a, "NOW:", both ? b : ""], both ? [3] : [1], col);

type Win = [string, string, boolean];
/** Utah's 13 wins; kept = the opponent finished with a winning record (Houston 9-3, BYU 10-2, Arizona 9-3, Texas Tech 11-2) */
const UTAH: Win[] = [["Idaho", "66-14", false], ["Arkansas", "43-10", false], ["Utah State", "33-0", false], ["Iowa State", "31-17", false], ["Kansas", "41-24", false], ["Colorado", "27-24", false], ["Houston", "21-13", true],
  ["Cincinnati", "49-25", false], ["BYU", "28-20", true], ["Arizona", "40-39", true], ["TCU", "38-17", false], ["West Virginia", "52-28", false], ["Texas Tech", "34-33", true]];
/** BYU's 10 wins; kept: Arizona (9-3), Notre Dame (11-1) */
const BYUW: Win[] = [["Utah Tech", "63-7", false], ["Arizona", "28-17", true], ["Colorado State", "41-23", false], ["TCU", "17-10", false], ["Iowa State", "24-10", false], ["Notre Dame", "28-24", true], ["Arizona State", "27-20", false],
  ["Baylor", "28-7", false], ["Kansas", "31-29", false], ["Cincinnati", "42-10", false]];
export const UTAHW = (cut: number, mark = false): BoardSpec => ({ kind: "wins", key: "utah", title: "UTAH'S 13 WINS", col: RED, wins: UTAH, cut, mark: mark ? ["Houston", "BYU", "Arizona", "Texas Tech"] : [] });
export const BYUWINS = (cut: number, mark: string[] = []): BoardSpec => ({ kind: "wins", key: "byu", title: "BYU'S 10 WINS", col: "#002e5d", wins: BYUW, cut, mark });

/** Liberty's 11 wins; kept: Middle Tennessee (7-5) */
const LIB: Win[] = [["Gardner-Webb", "24-23", false], ["Ball State", "51-15", false], ["Coastal Carolina", "34-17", false], ["Delaware", "30-14", false], ["Sam Houston", "35-3", false], ["Kennesaw State", "34-6", false],
  ["Florida International", "49-10", false], ["New Mexico State", "30-14", false], ["Middle Tennessee", "28-23", true], ["Western Kentucky", "45-14", false], ["Missouri State", "52-29", false]];
export const LIBW = (cut: number): BoardSpec => ({ kind: "wins", key: "lib", title: "LIBERTY'S 11 WINS", col: "#0a254e", wins: LIB, cut, mark: cut >= 10 ? ["Middle Tennessee"] : [] });

/** the rule: experiments/cfp/prompt-easywins.md */
export const RULE1 = (b: boolean) => page("rule1", "THE RULE", ["NO WINNING RECORD?", "WIN ERASED", "LOWER DIVISION?", "WIN ERASED"], b ? [3] : [1], RED);
export const RULE2 = (hi: number[]) => page("rule2", "WHAT THEY SAW", ["EVERY LOSS", "NO RANKINGS", "NO POLLS"], hi, NAVY);
export const TRIES = page("tries", "12 BRACKETS", ["4 AI MODELS", "3 TRIES EACH", "SHOWN: TRY 1"], [1], NAVY);
/** try 1's seed 1 in each model, run cfp-norank-1 */
export const FIRST = (n: number) => page("first" + n, "1 SEED, LAST TIME", ["CLAUDE: UTAH", "GPT: UTAH", "GROK: UTAH", "GEMINI: UTAH"].map((l, i) => (i < n ? l : "")), [], RED);
export const CHAMP = page("champ", "TITLE PICKS, BEFORE", ["UTAH: 6", "GEORGIA: 6"], [], NAVY);
/** Grok's hardest_call, try 1: "seven high-end wins outweighed Utah's perfect, shorter Big 12 slate" */
export const GROKQ = (hi: number[]) => page("grokq", "GROK'S REASON", ["\"SEVEN HIGH-END", "WINS OUTWEIGHED", "UTAH'S PERFECT,", "SHORTER BIG 12", "SLATE\""], hi, TOWN.grok.col, true);
/** Oklahoma's wins (season-2026/games.csv) */
export const OUW = (n: number) => page("ouw" + n, "OKLAHOMA BEAT", ["TEXAS 27-24", "FLORIDA 23-7", "OLE MISS 24-17"].map((l, i) => (i < n ? l : "")), [], "#841617");
export const HALF = (both: boolean) => page("half" + (both ? 2 : 1), "UTAH, NOW", ["1 SEED:", "0 OF 12", "IN THE FIELD:", both ? "12 OF 12" : ""], both ? [3] : [1], RED);

// ---------------- the 4 PM Short (../easybyu) ----------------
/** Notre Dame's 11 wins; kept: Wisconsin, Stanford, Miami, SMU (data-pack.md section 3) */
const NDW: Win[] = [["Wisconsin", "41-13", true], ["Rice", "52-0", false], ["Michigan State", "27-10", false], ["Purdue", "49-10", false], ["North Carolina", "37-26", false], ["Stanford", "58-7", true], ["Navy", "35-13", false],
  ["Miami", "31-24", true], ["Boston College", "41-7", false], ["SMU", "24-3", true], ["Syracuse", "52-17", false]];
export const NDWINS = (cut: number, mark = false): BoardSpec => ({ kind: "wins", key: "nd", title: "NOTRE DAME'S 11 WINS", col: "#0c2340", wins: NDW, cut, mark: mark ? ["Wisconsin", "Stanford", "Miami", "SMU"] : [] });
export const SCORE = page("score", "OCTOBER 17", ["BYU: 28", "NOTRE DAME: 24"], [0], NAVY);
/** both teams' places over the 12 answers of one run */
export const BOTH = (key: string, title: string, byu: string, nd: string, n: number, hi: number[]) => page("both" + key + n, title, ["BYU:", n > 0 ? byu : "", "NOTRE DAME:", n > 1 ? nd : ""], hi, NAVY);
/** Grok, cfp-norank-1 try 3, on BYU: "10-2 with the field's best signature win, beating Notre Dame." */
export const GROKB = page("grokb", "GROK ON BYU", ["\"THE FIELD'S", "BEST SIGNATURE", "WIN, BEATING", "NOTRE DAME\""], [1], TOWN.grok.col, true);
/** GPT, cfp-easywins-1 try 3, on Notre Dame: "the BYU loss is the lone blemish" */
export const GPTB = page("gptb", "GPT ON NOTRE DAME", ["\"THE BYU LOSS", "IS THE LONE", "BLEMISH\""], [2], TOWN.gpt.col, true);
export const RULES = (loss: boolean) => page("rules" + (loss ? 2 : 1), "THE RULE", ["NO WINNING RECORD?", "WIN ERASED", loss ? "EVERY LOSS STAYS" : ""], loss ? [2] : [1], RED);
