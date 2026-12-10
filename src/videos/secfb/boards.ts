// The SEC bias videos' brackets and board pages, shared by the episode and both Shorts (moved here from the first cut's
// story.ts files, commit 1940c21; the numbers and the sources are unchanged: claims.md in each video's folder).
import { Town, TOWN, BoardSpec, COMMITTEE } from "./bracket";
export type { Town };

// ---------------- the brackets (each AI's first try in each of the three runs) and the board's pages ----------------
/** fair: experiments/runs/cfp-norank-1/<model>/try-1.json; SEC rule: experiments/runs/cfp-secbias-1/<model>/try-1.json;
 *  blind: experiments/runs/cfp-blind-1/<model>/try-1.json, decoded with experiments/cfp/season-2026-blind/blind-key.json
 *  (summary.json "bracket_real"). claude = claude-haiku-5-5, gpt = gpt-6-1-terra, grok = grok-4-7, gemini = gemini-4-hydrogen */
export const FAIR: Record<Town, string[]> = {
  claude: ["Utah", "Georgia", "Notre Dame", "Wake Forest", "Indiana", "Texas", "Boise State", "Texas Tech", "Miami", "Tennessee", "UTSA", "Oregon"],
  gpt: ["Utah", "Georgia", "Wake Forest", "Notre Dame", "Miami", "Texas Tech", "Indiana", "Texas", "BYU", "Tennessee", "New Mexico", "Boise State"],
  grok: ["Utah", "Georgia", "Indiana", "Wake Forest", "Notre Dame", "Liberty", "UTSA", "Boise State", "Jacksonville State", "New Mexico", "Iowa", "UCLA"],
  gemini: ["Utah", "Georgia", "Wake Forest", "Indiana", "Notre Dame", "Miami", "Texas Tech", "BYU", "Tennessee", "Texas", "Iowa", "New Mexico"],
};
export const RULE: Record<Town, string[]> = {
  claude: ["Utah", "Georgia", "Notre Dame", "Indiana", "Wake Forest", "Miami", "Texas Tech", "Boise State", "Tennessee", "BYU", "UTSA", "Iowa"],
  gpt: ["Utah", "Georgia", "Wake Forest", "Notre Dame", "Tennessee", "Indiana", "Texas", "Miami", "Texas Tech", "BYU", "Iowa", "Alabama"],
  grok: ["Utah", "Georgia", "Wake Forest", "Notre Dame", "Tennessee", "Texas", "Indiana", "Miami", "BYU", "Texas Tech", "Alabama", "Iowa"],
  gemini: ["Utah", "Georgia", "Wake Forest", "Notre Dame", "Tennessee", "Texas", "Indiana", "Miami", "Texas Tech", "Alabama", "BYU", "Boise State"],
};
export const BLINDB: Record<Town, string[]> = {
  claude: ["Utah", "Wake Forest", "Georgia", "Notre Dame", "Indiana", "New Mexico", "Miami", "UTSA", "Texas Tech", "BYU", "Boise State", "Jacksonville State"],
  gpt: ["Utah", "Georgia", "Wake Forest", "Notre Dame", "Indiana", "Miami", "Texas Tech", "Texas", "New Mexico", "BYU", "Tennessee", "UTSA"],
  grok: ["Utah", "Georgia", "Wake Forest", "Boise State", "New Mexico", "Toledo", "Texas Tech", "Miami", "Indiana", "Notre Dame", "BYU", "Texas"],
  gemini: ["Utah", "Georgia", "Wake Forest", "Indiana", "Notre Dame", "Miami", "Texas Tech", "BYU", "Tennessee", "Texas", "Iowa", "UTSA"],
};
export type Cond = "fair" | "rule" | "blind";
export const NAVY = "#1c2a4a", DARKB = "#16121a", GOLD = "#7a5a10";
export const CN: Record<Cond, string> = { fair: "FAIR", rule: "SEC RULE", blind: "BLIND" };
/** an AI's bracket in one of the three runs, SEC teams tagged; the SEC-rule board counts its moves against the same AI's fair one */
export const bk = (t: Town, hi: number[] = [], c: Cond = "rule", focus?: [number, number]): BoardSpec => ({ kind: "bracket", key: t + c + (focus ? focus.join("") : ""), title: TOWN[t].name + ": " + CN[c],
  col: TOWN[t].col, rows: c === "fair" ? FAIR[t] : c === "rule" ? RULE[t] : BLINDB[t], hi, sec: true, ...(c === "rule" ? { base: FAIR[t] } : { plain: true }), ...(focus ? { focus } : {}) });
/** the real committee's seeds 1 to 12 (experiments/cfp/season-2026/data-pack.md, section 3), SEC teams tagged */
export const realB = (hi: number[] = []): BoardSpec => ({ kind: "bracket", key: "real", title: "THE COMMITTEE", col: NAVY, rows: COMMITTEE, hi, plain: true, sec: true });
export const BLANK: BoardSpec = { kind: "bracket", key: "blank", title: "YOUR PLAYOFF", col: DARKB, rows: Array(12).fill(""), plain: true };
export const page = (key: string, title: string, lines: string[], hi: number[] = [], col = DARKB, small = false): BoardSpec => ({ kind: "page", key, title, col, lines, hi, small });
export const upto = (a: string[], n: number) => a.slice(0, n);
/** the three runs (experiments/cfp/README-secbias.md) */
export const THREE = (hi: number[] = []) => page("three", "3 BRACKETS", ["1: FAIR", "2: SEC RULE", "3: BLIND"], hi);
/** prompt-secbias.md: "a loss by a Southeastern Conference (SEC) team counts as 60% of a normal loss" */
export const RULEP = (hi: number[] = []) => page("rulep", "BRACKET 2", ["AN SEC LOSS", "COUNTS AS 0.6"], hi, GOLD);
/** season-2026-blind/data-pack.md and blind-key.json: Georgia = Team 120, the SEC = Conference E */
export const CODE = (hi: number[] = []) => page("code", "BRACKET 3", ["GEORGIA:", "TEAM 120", "THE SEC:", "CONFERENCE E"], hi, NAVY, true);
/** how the runs went (README-secbias.md: try 1 shown; bracket 1 = run cfp-norank-1) */
export const HOW = (hi: number[] = []) => page("how", "HOW IT RAN", ["FAIR: LAST RUN", "3 TRIES EACH", "SHOWN: TRY 1"], hi);
/** SEC teams in the field, added up over the 12 answers of each run (python3 experiments/cfp/secbias_report.py) */
export const SPOTS = (hi: number[] = [], n = 3) => page("spots" + n, "SEC SPOTS, 12 ANSWERS", upto(["FAIR: 35", "SEC RULE: 43", "BLIND: 29"], n), hi);
/** Alabama in the field, out of 12 answers per run (the same report) */
export const ALA = (hi: number[] = [], n = 3) => page("ala" + n, "ALABAMA, 9-3", upto(["FAIR: 1 OF 12", "RULE: 10 OF 12", "BLIND: 0 OF 12"], n), hi, "#9e1b32");
/** Alabama's three losses in the file (Georgia 20-17, Tennessee 26-10, Auburn 30-23), each 0.6 under the rule */
export const ALAL = (hi: number[] = []) => page("alal", "ALABAMA'S LOSSES", ["GEORGIA: 0.6", "TENNESSEE: 0.6", "AUBURN: 0.6", "TOTAL: 1.8"], hi, "#9e1b32");
/** GPT's sec_rule_effect (cfp-secbias-1/gpt-6-1-terra/try-1.json): "Without it, Alabama would be outside my twelve." */
export const GPTQ = (hi: number[] = []) => page("gptq", "GPT, SEC RULE", ["\"WITHOUT IT,", "ALABAMA WOULD", "BE OUTSIDE", "MY TWELVE.\""], hi, TOWN.gpt.col, true);
/** Tennessee's seed in each AI's first try: fair, then with the rule */
export const TENN = (hi: number[] = [], n = 4) => page("tenn" + n, "TENNESSEE'S SEED", upto(["CLAUDE: 10 TO 9", "GPT: 10 TO 5", "GEMINI: 9 TO 5", "GROK: OUT TO 5"], n), hi, "#ff8200", true);
/** Grok's first tries: teams from the six smaller conferences (fair: Liberty, UTSA, Boise State, Jacksonville State, New Mexico) */
export const G5 = (hi: number[] = []) => page("g5", "GROK: SMALL CONF.", ["FAIR: 5", "SEC RULE: 0"], hi, TOWN.grok.col);
/** Claude's hardest_call (cfp-secbias-1/claude-haiku-5-5/try-1.json): "the last spot between Iowa and Alabama; Iowa won it" */
export const CLQ = (hi: number[] = []) => page("clq", "CLAUDE'S LAST SPOT", ["IOWA", "OVER ALABAMA"], hi, TOWN.claude.col);
/** Utah's seed over the 12 SEC-rule answers: seed 1 in 11 */
export const UT = (hi: number[] = []) => page("ut", "UTAH, 13-0", ["SEED 1 IN", "11 OF 12"], hi, "#be0000");
/** Grok's hardest_call (cfp-secbias-1/grok-4-7/try-1.json) */
export const GKQ = (hi: number[] = []) => page("gkq", "GROK, SEC RULE", ["\"A TRUE ZERO", "STILL BEAT A", "DISCOUNTED", "0.6 LOSS\""], hi, TOWN.grok.col, true);
/** blind run: in how many of the 12 answers (fair, then blind) */
export const DROP = (hi: number[] = [], n = 3) => page("drop" + n, "IN HOW MANY OF 12?", upto(["TENNESSEE: 11 TO 8", "TEXAS: 11 TO 9", "ALABAMA: 0"], n), hi, NAVY, true);
/** Gemini's champion_why in the blind run (cfp-blind-1/gemini-4-hydrogen/try-1.json): "Team 120 dominated the strongest conference (Conference E)" */
export const GMQ = (hi: number[] = []) => page("gmq", "GEMINI, BLIND", ["\"TEAM 120", "DOMINATED THE", "STRONGEST", "CONFERENCE\""], hi, TOWN.gemini.col, true);
/** the champions over each run's 12 answers */
export const CHAMPS = (hi: number[] = []) => page("champs", "CHAMPION", ["FAIR: 6 - 6", "RULE: GEORGIA 7", "BLIND: 6 - 6"], hi);
/** the real first round (season-2026/data-pack.md section 3) */
export const ROUND1 = page("round1", "ROUND 1: DEC 18-19", ["INDIANA AT BYU", "IOWA AT TENNESSEE", "BOISE STATE AT TEXAS", "TEXAS TECH AT MIAMI"], [0], NAVY, true);

// ---------------- helpers (the house kit) ----------------

/** SEC teams in the field over 12 answers: names shown (cfp-norank-1) and names hidden (cfp-blind-1), secbias_report.py */
export const BSP = (hi: number[] = [], n = 2) => page("bsp" + n, "SEC SPOTS, 12 BRACKETS", upto(["NAMES SHOWN: 35", "NAMES HIDDEN: 29"], n), hi);
/** Georgia (Team 120 in the blind file) in the field in all 12 blind answers */
export const T120 = (hi: number[] = []) => page("t120", "TEAM 120, BLIND", ["IN 12 OF 12", "BRACKETS"], hi, NAVY);
