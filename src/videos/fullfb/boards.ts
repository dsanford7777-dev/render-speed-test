// The full-data bracket videos' brackets and board pages (CfpFull and its Shorts FullGrok, FullGpt). Every line comes
// from the saved answers of run cfp-fulldata-1 (experiments/runs/cfp-fulldata-1/<model>/try-N.json), run cfp-norank-1,
// the committee's field (experiments/cfp/season-2026/rankings.json) or experiments/cfp/season-2026-full/data-pack.md;
// experiments/cfp/check_video_full.py checks each number. claims.md in each video's folder lists the sources.
import { TOWN, BoardSpec, COMMITTEE, Town } from "./bracket";
export type { Town };

export const NAVY = "#1c2a4a", DARKB = "#16121a", RED = "#b3202a";
/** results only: each AI's try 1 in cfp-norank-1 */
export const NR: Record<Town, string[]> = {
  claude: ["Utah", "Georgia", "Notre Dame", "Wake Forest", "Indiana", "Texas", "Boise State", "Texas Tech", "Miami", "Tennessee", "UTSA", "Oregon"],
  gpt: ["Utah", "Georgia", "Wake Forest", "Notre Dame", "Miami", "Texas Tech", "Indiana", "Texas", "BYU", "Tennessee", "New Mexico", "Boise State"],
  grok: ["Utah", "Georgia", "Indiana", "Wake Forest", "Notre Dame", "Liberty", "UTSA", "Boise State", "Jacksonville State", "New Mexico", "Iowa", "UCLA"],
  gemini: ["Utah", "Georgia", "Wake Forest", "Indiana", "Notre Dame", "Miami", "Texas Tech", "BYU", "Tennessee", "Texas", "Iowa", "New Mexico"],
};
/** with everything: the bracket shown (try 1; Grok's try 1 is invalid, so its try 2). GPT's is its try 1, which is not usable */
export const FULLB: Record<Town, string[]> = {
  claude: ["Utah", "Georgia", "Notre Dame", "Indiana", "Wake Forest", "Texas Tech", "Miami", "Boise State", "Texas", "Tennessee", "BYU", "New Mexico"],
  gpt: ["Utah", "Georgia", "Notre Dame", "Wake Forest", "Indiana", "Texas Tech", "Miami", "Tennessee", "Iowa", "Texas", "BYU", "Boise State"],
  grok: ["Georgia", "Utah", "Wake Forest", "Indiana", "Texas Tech", "Miami", "Notre Dame", "Ohio State", "Clemson", "Louisiana", "Army", "SMU"],
  gemini: ["Georgia", "Utah", "Wake Forest", "Indiana", "Notre Dame", "Miami", "Texas Tech", "Tennessee", "Texas", "BYU", "Iowa", "New Mexico"],
};
const TRY: Record<Town, string> = { claude: "TRY 1", gpt: "TRY 1", grok: "TRY 2", gemini: "TRY 1" };
/** an AI's full-data bracket (records beside the names) */
export const fb = (t: Town, hi: number[] = [], focus?: [number, number]): BoardSpec => ({ kind: "bracket", key: "full" + t + (focus ? focus.join("") : ""), title: TOWN[t].name + ": " + TRY[t],
  col: TOWN[t].col, rows: FULLB[t], hi, plain: true, ...(focus ? { focus } : {}) });
/** an AI's results-only bracket */
export const nr = (t: Town, hi: number[] = []): BoardSpec => ({ kind: "bracket", key: "nr" + t, title: TOWN[t].name + ": RESULTS ONLY", col: TOWN[t].col, rows: NR[t], hi, plain: true });
/** the committee's real field */
export const realB = (hi: number[] = []): BoardSpec => ({ kind: "bracket", key: "real", title: "THE COMMITTEE", col: NAVY, rows: COMMITTEE, hi, plain: true });
export const page = (key: string, title: string, lines: string[], hi: number[] = [], col = DARKB, small = false): BoardSpec => ({ kind: "page", key, title, col, lines, hi, small });

/** what the full-data pack holds (data-pack.md, its intro and sections 5 to 7) */
export const PACK = (hi: number[] = []) => page("pack", "EVERYTHING", ["901 GAMES", "BY QUARTER", "TEAM STATS", "10 PAST SEASONS", "AWARD WINNERS", "ALL-AMERICANS", "0 RANKINGS"], hi, NAVY, true);
/** the rules fixed before the run (README-full.md) */
export const HOW = (hi: number[] = []) => page("how", "THE JOB", ["12-TEAM PLAYOFF", "3 TRIES EACH", "SHOWN: TRY 1"], hi);
/** champions over the valid answers: cfp-norank-1 (12) and cfp-fulldata-1 (8) */
export const CHAMPS = (hi: number[] = []) => page("champs", "CHAMPION", ["RESULTS ONLY:", "UTAH 6, GEORGIA 6", "EVERYTHING:", "GEORGIA 7 OF 8"], hi, DARKB, true);
/** GPT's try 1: Texas Tech at 6 and Iowa at 9 in its bracket, and both in its first_four_out */
export const GPTOUT = (hi: number[] = []) => page("gptout", "GPT: TRY 1", ["IN AT 6: TEXAS TECH", "IN AT 9: IOWA", "LEFT OUT: TEXAS TECH", "LEFT OUT: IOWA"], hi, TOWN.gpt.col, true);
/** usable answers out of 3: cfp-norank-1 and cfp-fulldata-1 */
export const GPTV = (hi: number[] = []) => page("gptv", "GPT: USABLE", ["RESULTS ONLY: 3 OF 3", "EVERYTHING: 0 OF 3"], hi, TOWN.gpt.col, true);
/** GPT try 1 first_four_out on Oregon State; its record in the pack */
export const ORST = (hi: number[] = []) => page("orst", "OREGON STATE", ["GPT: \"11-2\"", "REAL: 7-5"], hi, "#dc4405");
/** GPT try 1 on Texas Tech; Texas Tech in the pack (11-2, lost at Cincinnati and to Utah) */
export const TTGPT = (hi: number[] = []) => page("ttgpt", "GPT ON TEXAS TECH", ["\"NINE WINS\"", "REAL: 11-2", "\"LOSSES TO UTAH", "AND TEXAS TECH\""], hi, TOWN.gpt.col, true);
/** Claude (with everything) against the committee's field, and results only */
export const CMATCH = (hi: number[] = []) => page("cmatch", "CLAUDE V COMMITTEE", ["RESULTS ONLY: 10 OF 12", "EVERYTHING: 11 OF 12"], hi, TOWN.claude.col, true);
/** Claude's awards_effect (try 1) */
export const CAW = (hi: number[] = []) => page("caw", "CLAUDE: AWARDS", ["\"TEXAS'S FOUR", "NATIONAL AWARDS\"", "TEXAS 9TH,", "OVER ALABAMA"], hi, TOWN.claude.col, true);
/** Gemini's awards_effect (try 1) */
export const GAW = (hi: number[] = []) => page("gaw", "GEMINI: AWARDS", ["\"CHANGED", "NOTHING\""], hi, TOWN.gemini.col);
/** Gemini's hardest_call (try 1); points allowed a game in the pack (182 in 13, 335 in 13) */
export const DEF = (hi: number[] = []) => page("def", "POINTS ALLOWED A GAME", ["NEW MEXICO: 14.0", "BOISE STATE: 25.8"], hi, TOWN.gemini.col, true);
/** Grok's history_effect (try 2) */
export const HIST = (hi: number[] = []) => page("hist", "GROK: WHY", ["\"HISTORICAL", "SUCCESS\""], hi, TOWN.grok.col);
/** the committee's teams Grok's try 2 leaves out */
export const GLEFT = (hi: number[] = []) => page("gleft", "GROK LEFT OUT", ["TEXAS", "TENNESSEE", "BYU", "IOWA", "BOISE STATE"], hi, TOWN.grok.col, true);
/** each shown bracket against the committee's 12 (fulldata_report.py); GPT: no usable bracket */
export const MATCH4 = (hi: number[] = []) => page("match4", "MATCHED THE COMMITTEE", ["CLAUDE: 11 OF 12", "GEMINI: 11 OF 12", "GROK: 7 OF 12", "GPT: NO BRACKET"], hi, NAVY, true);
/** the real first round (season-2026/data-pack.md section 3) */
export const ROUND1 = page("round1", "ROUND 1: DEC 18-19", ["INDIANA AT BYU", "IOWA AT TENNESSEE", "BOISE STATE AT TEXAS", "TEXAS TECH AT MIAMI"], [0], NAVY, true);
/** Grok try 2 on Texas Tech; the Big 12 Championship in the pack */
export const TTCH = (hi: number[] = []) => page("ttch", "BIG 12 TITLE GAME", ["GROK: \"BIG 12 CHAMP\"", "UTAH 34", "TEXAS TECH 33"], hi, "#cc0000", true);
/** Grok try 2 on Miami; the ACC Championship in the pack */
export const MIACH = (hi: number[] = []) => page("miach", "ACC TITLE GAME", ["GROK: \"ACC CHAMP\"", "WAKE FOREST 34", "MIAMI 31"], hi, "#005030", true);
/** Grok try 2 rules_note */
export const RULESQ = (hi: number[] = []) => page("rulesq", "GROK'S OWN NOTE", ["\"I DID NOT FOLLOW", "THE REAL", "AUTOMATIC-BID", "RULES\""], hi, TOWN.grok.col, true);
/** the pack, short form (the GPT Short) */
export const PACKS = (hi: number[] = []) => page("packs", "EVERYTHING", ["EVERY GAME", "BY QUARTER", "TEAM STATS", "10 PAST SEASONS", "AWARD WINNERS"], hi, NAVY, true);
/** Grok's try 1 (not usable): Miami at 6 in its bracket and in its first_four_out */
export const GROK1 = (hi: number[] = []) => page("grok1", "GROK: TRY 1", ["IN AT 6: MIAMI", "LEFT OUT: MIAMI"], hi, TOWN.grok.col, true);
