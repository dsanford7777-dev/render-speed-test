// The Alabama-in episode's boards. Now: experiments/runs/cfp-swapin-alabama-1; before: experiments/runs/cfp-picks-1.
// Every count is over all 12 answers of a run; sources line by line: claims.md. Board keys start with "ba" (the kit caches by key).
import { TOWN, BoardSpec } from "../easyfb/bracket";
import { page as pg, NAVY, GA } from "../easyfb/boards";

export const BAMA = "#9e1b32", TEX = "#bf5700", BOISE = "#0033a0", WAKE = "#2c2a29", USC = "#990000";
const page = (key: string, title: string, lines: string[], hi: number[] = [], col = NAVY, small = false): BoardSpec => pg("ba" + key, title, lines, hi, col, small);
const upTo = (lines: string[], n: number) => lines.map((l, i) => (i < n ? l : ""));

export const SWAP = (n: number) => page("swap" + n, "THE 12 SEED", upTo(["OUT:", "BOISE STATE", "IN:", "ALABAMA"], n), n > 2 ? [3] : [1], n > 2 ? BAMA : BOISE);
export const HOOKR = (n: number) => page("hookr" + n, "ALABAMA AT TEXAS", upTo(["CLAUDE: LOSES", "GROK: LOSES", "GEMINI: LOSES", "GPT: WINS"], n), n > 3 ? [3] : [], BAMA);
export const TRIES = page("tries", "THE TEST", ["4 AI MODELS", "11 GAMES", "3 TRIES EACH"], [2]);
export const SAW = page("saw", "WHAT THEY SAW", ["138 TEAMS", "EVERY GAME", "THROUGH DEC. 5"], [1]);
export const R1 = (n: number) => page("r1" + n, "TEXAS WINS", upTo(["VS BOISE STATE:", "12 OF 12", "VS ALABAMA:", "9 OF 12"], n), n > 2 ? [3] : [1], TEX);
/** Alabama's three losses (season-2026/games.csv) */
export const LOSSES = (n: number) => page("loss" + n, "ALABAMA'S LOSSES", upTo(["GEORGIA 20-17", "TENNESSEE 26-10", "AUBURN 30-23"], n), n ? [n - 1] : [], BAMA);
/** Gemini, try 1, on the Texas game: "...at home against an Alabama team that stumbled late." */
export const GEMQ = page("gemq", "GEMINI'S REASON", ["\"...AN ALABAMA", "TEAM THAT", "STUMBLED LATE.\""], [2], TOWN.gemini.col);
/** Grok, try 1: "Texas's 10-3 record and head-to-head win over Alabama" */
export const GROKQ = page("grokq", "GROK'S REASON", ["\"...HEAD-TO-HEAD", "WIN OVER", "ALABAMA\""], [0], TOWN.grok.col);
export const GPTW = (n: number) => page("gptw" + n, "GPT: ALABAMA WINS", upTo(["TRY 1: 27-24", "TRY 2: 27-24", "TRY 3: 27-24"], n), n ? [n - 1] : [], TOWN.gpt.col);
/** GPT, try 1, biggest_upset: "...Alabama's stronger scoring profile and Texas's three losses make the road win plausible." */
export const GPTQ = page("gptq", "GPT'S REASON", ["\"ALABAMA'S STRONGER", "SCORING PROFILE", "AND TEXAS'S", "THREE LOSSES\""], [3], TOWN.gpt.col, true);
export const RECS = page("recs", "THE RECORDS", ["TEXAS: 10-3", "ALABAMA: 9-3"], [0, 1]);
export const SURE = (n: number) => page("sure" + n, "HOW SURE IS GPT?", upTo(["TRY 1: 54%", "TRY 2: 53%", "TRY 3: 52%"], n), n ? [n - 1] : [], TOWN.gpt.col);
export const ROSE = (n: number) => page("rose" + n, "WAKE FOREST WINS", upTo(["TRY 1: 27-24", "TRY 2: 31-28", "TRY 3: 27-24"], n), n ? [n - 1] : [], WAKE);
export const SEMIS = page("semis", "ALABAMA", ["IN A SEMIFINAL:", "0 OF 12"], [1], BAMA);
export const MARGIN = (n: number) => page("margin" + n, "TEXAS WINS BY", upTo(["BOISE STATE: 13", "ALABAMA: 7", "(AI AVERAGE)"], n === 1 ? 1 : 3), [n - 1], TEX);
export const REAL = page("real", "THE REAL GAME", ["TEXAS: 44", "BOISE STATE: 18"], [0], TEX);
export const CHAMP = page("champ", "CHAMPION", ["GEORGIA:", "12 OF 12"], [1], GA);
export const OCT = page("oct", "OCTOBER 10", ["GEORGIA: 20", "ALABAMA: 17"], [0], GA);
export const RANK = (hi: number) => page("rank", "FINAL RANKING", ["NO. 12: USC", "NO. 13: ALABAMA"], [hi], USC);
