// The all-time playoff's boards: pages of up to four big lines. Every number and word is in experiments/runs/alltime-1 or
// the sheet the AIs read (experiments/cfp/alltime-four/data-pack.md); claims.md says which line comes from where.
import { page, aiPage, NAVY, DARKB } from "../mascotfb/boards";
export const NEB = "#e31937", LSU = "#461d76", BAMA = "#9e1b32", MIA = "#005030", GREY = "#5a5a62";
const upTo = (ls: string[], n: number) => ls.map((l, i) => (i < n ? l : ""));
export const FIELD = (n: number) => page("field" + n, "THE FIELD", upTo(["1995 NEBRASKA", "2001 MIAMI", "2019 LSU", "2020 ALABAMA"], n), [], NAVY);
/** average winning margin over the full season */
export const SEEDS = (hi: number[]) => page("seeds", "WON BY, PER GAME", ["1 NEBRASKA 38.7", "2 MIAMI 32.9", "3 ALABAMA 29.1", "4 LSU 26.5"], hi, NAVY);
export const RULES = (hi: number[]) => page("rules", "THE SETUP", ["SAME STATS", "3 TRIES EACH", "TODAY'S RULES", "NEUTRAL FIELD"], hi, NAVY);
/** semifinal 1, names on, try 1 */
export const ROUND1 = (n: number) => page("r1" + n, "NEBRASKA V LSU", upTo(["CLAUDE: LSU", "GPT: LSU", "GROK: LSU", "GEMINI: LSU"], n), [], LSU);
export const GROK42 = aiPage("grok", "42", "ROUND 1", ["LSU: 42", "NEBRASKA: 21"], [0]);
export const GROKQ = aiPage("grok", "q", "WHY LSU", ["\"MODERN", "ATHLETICISM", "AND SEC", "STRENGTH\""], [], true);
export const TITLES = (hi: number[]) => page("titles", "TITLE, NAMES ON", ["GPT: LSU", "GEMINI: MIAMI", "CLAUDE: ALABAMA", "GROK: ALABAMA"], hi, NAVY);
export const HIDDEN = (n: number, hi: number[]) => page("hidden" + n, "TITLE, NAMES OFF", upTo(["GPT: NEBRASKA", "GROK: NEBRASKA", "CLAUDE: MIAMI", "GEMINI: LSU"], n), hi, GREY);
export const CLAUDEQ = aiPage("claude", "q", "WHY ALABAMA", ["\"ALABAMA BEAT", "LSU 55-17", "THAT SEASON\""], [1]);
export const LSU20 = (n: number) => page("lsu20" + n, "WHICH LSU?", upTo(["2019 LSU: 15-0", "NO, THE NEXT ONE", "2020 LSU: 5-5"], n), n > 2 ? [2] : [], LSU);
/** the sheet's own letters: A = LSU, B = Alabama, C = Nebraska, D = Miami */
export const LETTERS = (off: boolean) => page("letters" + (off ? 1 : 0), "THE TEAMS", off ? ["TEAM A", "TEAM B", "TEAM C", "TEAM D"] : ["2019 LSU", "2020 ALABAMA", "1995 NEBRASKA", "2001 MIAMI"], [], off ? GREY : NAVY);
export const H2H = (both: boolean) => page("h2h" + (both ? 1 : 0), "SAME GAME, 12 TRIES", ["NAMES ON:", "LSU WINS 11", "NAMES OFF:", both ? "NEBRASKA WINS 10" : ""], both ? [3] : [1], DARKB);
export const NEBN = (n: number) => page("nebn" + n, "NEBRASKA, PER GAME", upTo(["WON BY: 38.7", "RAN FOR: 410 YDS"], n), [n - 1], NEB);
const count = (key: string, title: string, a: string, b: string, both: boolean, col: string) => page(key + (both ? 1 : 0), title, ["NAMES ON:", a, "NAMES OFF:", both ? b : ""], both ? [3] : [1], col);
export const NEBT = (both: boolean) => count("nebt", "NEBRASKA TITLES", "0 OF 12", "8 OF 12", both, NEB);
export const BAMAT = (both: boolean) => count("bamat", "ALABAMA TITLES", "5 OF 12", "0 OF 12", both, BAMA);
export const WHO = (n: number) => page("who" + n, "WHO ARE THEY?", upTo(["CLAUDE: 4 OF 4", "GPT: 4 OF 4", "GROK: 4 OF 4", "GEMINI: 4 OF 4"], n), [], GREY);
export const PASS = (n: number) => page("pass" + n, "PASSING, PER GAME", upTo(["LSU: 402 YDS", "NEBRASKA: 152 YDS"], n), [n - 1], NAVY);
