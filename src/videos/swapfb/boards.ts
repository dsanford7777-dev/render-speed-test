// The conference swap videos' brackets and board pages, shared by the episode (Swap) and both Shorts (SwapBama, SwapInd).
// Numbers come from python3 experiments/cfp/swap_report.py over runs conf-swap-1 (GPT, Grok, Gemini) and conf-swap-1c
// (Claude): 10 valid answers. Sources line by line: claims.md in each video's folder.
import { Town, TOWN, BoardSpec } from "./bracket";
export type { Town };

/** each AI's first valid try: claude = conf-swap-1c/claude-haiku-5-5/try-1.json; gpt = conf-swap-1/gpt-6-1-terra/try-1.json;
 *  grok = conf-swap-1/grok-4-7/try-2.json (try 1 not valid); gemini = conf-swap-1/gemini-4-hydrogen/try-1.json */
export const PLAYED: Record<Town, string[]> = {
  claude: ["Utah", "Georgia", "Indiana", "Notre Dame", "Wake Forest", "Miami", "Boise State", "Texas", "Tennessee", "Texas Tech", "BYU", "Iowa"],
  gpt: ["Georgia", "Utah", "Wake Forest", "Notre Dame", "Miami", "Indiana", "Texas", "Tennessee", "BYU", "Texas Tech", "Iowa", "Alabama"],
  grok: ["Utah", "Georgia", "Wake Forest", "Indiana", "Notre Dame", "Miami", "Texas", "Texas Tech", "Tennessee", "BYU", "Iowa", "UCLA"],
  gemini: ["Utah", "Georgia", "Wake Forest", "Indiana", "Notre Dame", "Texas Tech", "Miami", "Tennessee", "BYU", "Texas", "Iowa", "Boise State"],
};
/** bracket_after of trade 1, 2, 3 (index 0, 1, 2) */
export const AFTER: Record<Town, string[][]> = {
  claude: [["Utah", "Georgia", "Indiana", "Notre Dame", "Wake Forest", "Miami", "Boise State", "Texas", "Tennessee", "Texas Tech", "BYU", "Iowa"], ["Utah", "Georgia", "Notre Dame", "Texas", "Wake Forest", "Miami", "Boise State", "Tennessee", "Texas Tech", "BYU", "Iowa", "Indiana"], ["Utah", "Georgia", "Indiana", "Notre Dame", "Wake Forest", "Miami", "Texas", "Tennessee", "Texas Tech", "BYU", "Alabama", "Iowa"]],
  gpt: [["Georgia", "Wake Forest", "Notre Dame", "Miami", "Indiana", "Texas", "Tennessee", "BYU", "Texas Tech", "Utah", "Iowa", "Alabama"], ["Georgia", "Utah", "Texas", "Wake Forest", "Notre Dame", "Miami", "Tennessee", "BYU", "Texas Tech", "Iowa", "Alabama", "USC"], ["Georgia", "Utah", "Alabama", "Wake Forest", "Notre Dame", "Miami", "Indiana", "Texas", "Tennessee", "BYU", "Texas Tech", "Iowa"]],
  grok: [["Georgia", "Utah", "Wake Forest", "Indiana", "Notre Dame", "Miami", "Texas", "Texas Tech", "Tennessee", "BYU", "Iowa", "UCLA"], ["Texas", "Utah", "Georgia", "Wake Forest", "Notre Dame", "Miami", "Texas Tech", "Tennessee", "BYU", "Iowa", "UCLA", "USC"], ["Utah", "Georgia", "Wake Forest", "Indiana", "Notre Dame", "Miami", "Texas", "Alabama", "Texas Tech", "Tennessee", "BYU", "Iowa"]],
  gemini: [["Georgia", "Wake Forest", "Indiana", "Notre Dame", "Texas Tech", "Miami", "Tennessee", "BYU", "Texas", "Utah", "Iowa", "Boise State"], ["Utah", "Georgia", "Wake Forest", "Texas", "Notre Dame", "Texas Tech", "Miami", "Tennessee", "BYU", "Iowa", "Boise State", "Alabama"], ["Utah", "Georgia", "Wake Forest", "Indiana", "Alabama", "Notre Dame", "Texas Tech", "Miami", "Tennessee", "BYU", "Texas", "Iowa"]],
};
export const NAVY = "#1c2a4a", DARKB = "#16121a", GOLD = "#7a5a10";
const BAMA = "#9e1b32", BOISE = "#0033a0", UGA = "#ba0c2f", UTAH = "#be0000", IU = "#990000", TEX = "#bf5700";
const TRADE = ["TRADE 1", "TRADE 2", "TRADE 3"];
/** an AI's bracket as played (plain), or after one trade (moves against its own as-played bracket); no conference tags (a traded team plays in another conference) */
export const bk = (t: Town, trade = -1, hi: number[] = []): BoardSpec => trade < 0
  ? { kind: "bracket", key: t + "played", title: TOWN[t].name + ": AS PLAYED", col: TOWN[t].col, rows: PLAYED[t], hi, plain: true }
  : { kind: "bracket", key: t + "t" + trade, title: TOWN[t].name + ": " + TRADE[trade], col: TOWN[t].col, rows: AFTER[t][trade], hi, base: PLAYED[t] };
export const page = (key: string, title: string, lines: string[], hi: number[] = [], col = DARKB, small = false): BoardSpec => ({ kind: "page", key, title, col, lines, hi, small });
export const upto = (a: string[], n: number) => a.slice(0, n);
/** experiments/cfp/swap-2026/swap.json */
export const TRADES = (hi: number[] = []) => page("trades", "3 TRADES", ["UTAH - GEORGIA", "INDIANA - TEXAS", "BOISE ST - ALABAMA"], hi, NAVY, true);
/** prompt-swap.md and swap.py: each plays the other's 12 regular-season games (same opponents, dates, sites); no rankings */
export const SETUP = (hi: number[] = []) => page("setup", "THE SWAP", ["SAME 12 GAMES", "SAME DATES", "HOME AND AWAY", "NO RANKINGS"], hi);
/** 72 calls: 3 trades x 2 teams x 12 games */
export const CALLS = (hi: number[] = []) => page("calls", "EACH AI CALLED", ["72 GAMES", "+ A NEW PLAYOFF"], hi, GOLD);
/** README-swap.md; summary.json of both runs */
export const RAN = (hi: number[] = []) => page("ran", "HOW IT RAN", ["3 TRIES EACH", "GROK: TRY 2", "CLAUDE: RERUN"], hi);
/** Georgia on Utah's Big 12 schedule, each AI's first valid try */
export const UGA12 = (hi: number[] = [], n = 4) => page("uga12" + n, "GEORGIA, BIG 12", upto(["GPT: 12-0", "GROK: 12-0", "GEMINI: 12-0", "CLAUDE: 10-2"], n), hi, UGA);
/** Claude, all 3 tries: Georgia loses at Arizona; Utah's real game: W 40-39 away at Arizona */
export const AZ = (hi: number[] = []) => page("az", "CLAUDE: GEORGIA", ["LOST AT ARIZONA", "3 OF 3 TRIES", "REAL UTAH: 40-39"], hi, TOWN.claude.col, true);
/** Utah on Georgia's SEC schedule, 10 answers; Georgia's real game at Alabama: W 20-17 */
export const UTSEC = (hi: number[] = []) => page("utsec", "UTAH IN THE SEC", ["LOST: 10 OF 10", "AT BAMA: 8", "REAL UGA: 20-17"], hi, UTAH);
/** Texas on Indiana's Big Ten schedule, 10 answers */
export const TEXB10 = (hi: number[] = [], n = 2) => page("texb10" + n, "TEXAS, BIG TEN", upto(["TITLE: 10 OF 10", "12-0: 5 OF 10"], n), hi, TEX);
/** Indiana on Texas's SEC schedule, 10 answers; the real game: Ohio State won 19-15 at Indiana */
export const IUSEC = (hi: number[] = [], n = 3) => page("iusec" + n, "INDIANA IN THE SEC", upto(["SEC TITLES: 0", "LOST TO OSU: 7", "OUT: 6 OF 10"], n), hi, IU);
export const IULOSS = (hi: number[] = []) => page("iuloss", "INDIANA IN THE SEC", ["AT TENNESSEE: 9", "OHIO STATE: 7"], hi, IU);
export const OSU = (hi: number[] = []) => page("osu", "THE REAL GAME", ["OHIO STATE 19", "INDIANA 15"], hi, NAVY);
/** GPT try 1, trade 2: Indiana 8-4; hurt_most "A demanding SEC schedule turns a conference champion into a four-loss team outside the playoff." */
export const GPTIU = (hi: number[] = []) => page("gptiu", "GPT: INDIANA 8-4", ["\"A DEMANDING SEC", "SCHEDULE TURNS A", "CONFERENCE CHAMP", "INTO A 4-LOSS TEAM\""], hi, TOWN.gpt.col, true);
/** Alabama on Boise State's Pac-12 schedule, 10 answers */
export const BAMA12 = (hi: number[] = []) => page("bama12", "ALABAMA, PAC-12", ["TITLE: 10 OF 10", "PLAYOFF: 10 OF 10"], hi, BAMA);
export const BAMA12S = (hi: number[] = []) => page("bama12s", "ALABAMA, PAC-12", ["TITLE: 10 OF 10", "12-0: 4 OF 10", "PLAYOFF: 10 OF 10"], hi, BAMA);
/** Boise State on Alabama's SEC schedule, 10 answers */
export const BOISEC = (hi: number[] = [], n = 2) => page("boisec" + n, "BOISE ST IN THE SEC", upto(["TITLE GAME: 0", "7-5: 6 OF 10"], n), hi, BOISE);
/** Boise State lost to these three in all 10 answers; Alabama's three real losses (data-pack.md section 4) */
export const THREEL = (hi: number[] = []) => page("threel", "BOISE ST LOST TO", ["GEORGIA", "TENNESSEE", "AUBURN", "10 OF 10"], hi, BOISE);
export const BAMAL = (hi: number[] = []) => page("bamal", "REAL ALABAMA LOST TO", ["GEORGIA", "TENNESSEE", "AUBURN"], hi, BAMA);
/** Claude, all 3 tries: Boise State 9-3, not in the SEC title game */
export const CLBOISE = (hi: number[] = []) => page("clboise", "CLAUDE: BOISE ST", ["9-3 IN 3 OF 3", "NO TITLE GAME"], hi, TOWN.claude.col);
/** helped_most / hurt_most over the 10 answers */
export const MOST = (hi: number[] = [], n = 2) => page("most" + n, "WHO GAINED MOST?", upto(["ALABAMA: 9 OF 10", "LOST MOST: BOISE, 6"], n), hi, GOLD, true);
/** own_trade, each AI's first valid try */
export const OWN = (hi: number[] = [], n = 4) => page("own" + n, "THEIR OWN TRADE", upto(["GPT: UGA - SAM HOU.", "GROK: UGA - TOLEDO", "GEMINI: BAMA - LIBERTY", "CLAUDE: UTAH - IND."], n), hi, NAVY, true);
/** README-swap.md: the trades did not happen; the AIs saw only the real results */
export const NOTREAL = (hi: number[] = []) => page("notreal", "A WHAT-IF", ["NONE OF IT", "HAPPENED"], hi);
export const NEXT = (hi: number[] = []) => page("next", "YOUR TRADE?", ["TEAM A - TEAM B", "IN THE COMMENTS"], hi, NAVY, true);
