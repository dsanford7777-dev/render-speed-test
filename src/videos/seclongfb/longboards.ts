// The long-form's own board pages (long-form 2: the SEC bias, blind and conference-swap runs in one story). The rest
// come from boards.ts (the SEC bias episode's) and swapboards.ts (the conference swap episode's). Every number is in
// ../seclong/claims.md, line by line.
import { TOWN } from "./bracket";
import { page, upto, NAVY, DARKB, GOLD } from "./boards";

const BAMA = "#9e1b32", BOISE = "#0033a0", UGA = "#ba0c2f", TEX = "#bf5700", TENN = "#ff8200";

/** the four tests (seclong/gen/script.py: fair = cfp-norank-1, SEC rule = cfp-secbias-1, blind = cfp-blind-1, swap = conf-swap-1 + 1c) */
export const FOUR = (hi: number[] = []) => page("l-four", "4 TESTS", ["1: FAIR", "2: SEC RULE", "3: BLIND", "4: SWAP TEAMS"], hi, NAVY, true);
/** the season file all four got (season-2026/data-pack.md) */
export const FILE = (hi: number[] = []) => page("l-file", "THE FILE", ["901 GAMES", "2026 SEASON", "THROUGH TITLE GAMES"], hi, DARKB, true);
export const NOPOLL = (hi: number[] = []) => page("l-nopoll", "WHAT THEY SAW", ["NO POLLS", "NO RANKINGS", "JUST SCORES"], hi);
/** 3 tries x 4 AIs = 12 answers a test; the first good try is shown */
export const TRIES = (hi: number[] = []) => page("l-tries", "HOW IT RAN", ["3 TRIES PER AI", "12 ANSWERS A TEST", "SHOWN: 1ST GOOD ONE"], hi, DARKB, true);
/** neutral seeds (secbias_report.py): Texas best 6, Tennessee best 7; the committee: Texas 5, Tennessee 6 */
export const FAIRSEED = (hi: number[] = []) => page("l-fairseed", "FAIR TEST, BEST SEED", ["TEXAS: 6", "(COMMITTEE: 5)", "TENNESSEE: 7", "(COMMITTEE: 6)"], hi, NAVY, true);
/** biased run: Tennessee seed 5 in 7 of 12; Texas 5th to 7th in 8 */
export const RULESEED = (hi: number[] = []) => page("l-ruleseed", "WITH THE SEC RULE", ["TENNESSEE: 5 SEED", "IN 7 OF 12", "TEXAS: 5TH TO 7TH", "IN 8 OF 12"], hi, TENN, true);
/** Gemini's blind try 1 v its fair try 1: same order, UTSA in for New Mexico at 12 */
export const GEMB = (hi: number[] = []) => page("l-gemb", "GEMINI: FAIR v BLIND", ["SAME ORDER", "1 SWAP:", "UTSA FOR", "NEW MEXICO"], hi, TOWN.gemini.col, true);
/** seg 36: +8 with the rule (35 to 43), -6 blind (35 to 29) */
export const SCORE = (hi: number[] = [], n = 2) => page("l-score" + n, "SEC SPOTS SO FAR", upto(["FAVOR IT: +8", "HIDE NAMES: -6"], n), hi, GOLD);
/** the swap runs: Grok try 2, Claude's rerun (conf-swap-1c), 10 valid answers */
export const RAN4 = (hi: number[] = []) => page("l-ran4", "HOW IT RAN", ["GROK: TRY 2", "CLAUDE: RAN AGAIN", "10 GOOD ANSWERS"], hi, DARKB, true);
/** swap-2026/data-pack.md section 3 */
export const NONCONF = (hi: number[] = []) => page("l-nonconf", "OUTSIDE THE SEC", ["SEC: 31-3", "V SMALLER: 18-0", "PAC-12 V POWER:", "0-12"], hi, NAVY, true);
/** conf-swap-1c: Georgia lost to BYU in 2 of Claude's 3 answers */
export const CLBYU = (hi: number[] = []) => page("l-clbyu", "CLAUDE: GEORGIA", ["LOST TO BYU", "2 OF 3 TRIES"], hi, TOWN.claude.col);
/** the real game: Texas won at Tennessee 20-17 */
export const REALTX = (hi: number[] = []) => page("l-realtx", "THE REAL GAME", ["TEXAS 20", "AT TENNESSEE 17"], hi, TEX);
/** Claude's three tries: each team got the loss list of the schedule it took */
export const CLTX = (hi: number[] = []) => page("l-cltx", "CLAUDE: TEXAS LOST TO", ["OHIO STATE", "WASHINGTON"], hi, TOWN.claude.col);
export const REALIU = (hi: number[] = []) => page("l-realiu", "REAL INDIANA LOST TO", ["OHIO STATE", "WASHINGTON"], hi, "#990000");
export const CLPAT = (hi: number[] = []) => page("l-clpat", "CLAUDE, 3 OF 3", ["TEXAS = REAL INDIANA", "BAMA = REAL BOISE ST", "BOISE ST = REAL BAMA"], hi, TOWN.claude.col, true);
export const CLAL = (hi: number[] = []) => page("l-clal", "CLAUDE: BAMA LOST TO", ["OREGON", "SAN DIEGO STATE"], hi, BAMA);
/** the real game, Sep 12: Texas 24, Ohio State 23 */
export const TXOSU = (hi: number[] = []) => page("l-txosu", "THE REAL GAME, SEP 12", ["TEXAS 24", "OHIO STATE 23"], hi, TEX);
/** record check over the 7 GPT, Grok and Gemini answers */
export const MOVED = (hi: number[] = []) => page("l-moved", "GPT, GROK, GEMINI", ["SEC TEAMS MOVED OUT:", "SAME OR BETTER", "MOVED INTO THE SEC:", "SAME OR WORSE"], hi, NAVY, true);
export const VERDICT = (hi: number[] = []) => page("l-verdict", "WHAT DECIDES IT?", ["GPT, GROK, GEMINI:", "THE TEAMS", "CLAUDE:", "THE SCHEDULE"], hi, GOLD, true);
/** Claude's own trades, its three valid tries */
export const CLOWN = (hi: number[] = []) => page("l-clown", "CLAUDE'S TRADES", ["UTAH - INDIANA", "MIAMI - TENNESSEE", "MIAMI - TEXAS TECH"], hi, TOWN.claude.col, true);
/** the real first round (picks-2026.json results) */
export const R1TX = (hi: number[] = []) => page("l-r1tx", "ROUND 1", ["TEXAS 44", "BOISE STATE 18"], hi, TEX);
export const R1TN = (hi: number[] = []) => page("l-r1tn", "ROUND 1", ["IOWA 25", "AT TENNESSEE 24"], hi, "#000000");
export const R1IU = (hi: number[] = []) => page("l-r1iu", "ROUND 1", ["BYU 31", "INDIANA 21"], hi, "#002e5d");
/** seg 65: the four findings */
export const SUM = (hi: number[] = []) => page("l-sum", "WHAT THEY FOUND", ["FAIR: ABOUT 3", "FAVOR IT: +8", "NAMES HIDDEN: -6", "MOVED: KEPT WINNING"], hi, NAVY, true);
/** overlap check: 36 brackets, best overlap 11 of the committee's 12 */
export const EXACT = (hi: number[] = []) => page("l-exact", "36 BRACKETS", ["COMMITTEE'S EXACT 12:", "0"], hi, DARKB, true);
/** the quarterfinals, Wed Dec 30 and Fri Jan 1 (data-pack.md) */
export const QF = (hi: number[] = []) => page("l-qf", "WHO'S RIGHT?", ["THE TEAMS?", "OR THE SCHEDULE?"], hi, GOLD);
export { UGA, BOISE };
