// The USC-in episode's boards. Now: experiments/runs/cfp-swapin-usc-1; before: cfp-picks-1; Alabama: cfp-swapin-alabama-1.
// Sources line by line: claims.md. Board keys start with "us" (the kit caches by key).
import { TOWN, BoardSpec } from "../easyfb/bracket";
import { page as pg, NAVY, GA } from "../easyfb/boards";

export const BAMA = "#9e1b32", TEX = "#bf5700", BOISE = "#0033a0", USC = "#990000";
const page = (key: string, title: string, lines: string[], hi: number[] = [], col = NAVY, small = false): BoardSpec => pg("us" + key, title, lines, hi, col, small);
const upTo = (lines: string[], n: number) => lines.map((l, i) => (i < n ? l : ""));

export const SWAP = (n: number) => page("swap" + n, "THE 12 SEED", upTo(["OUT:", "BOISE STATE", "IN:", "USC"], n), n > 2 ? [3] : [1], n > 2 ? USC : BOISE);
export const ONCE = page("once", "USC WINS", ["12 BRACKETS", "0 WINS"], [1], USC);
export const RANK = (key: string, hi: number) => page("rank" + key, "COMMITTEE RANKING", ["NO. 12: USC", "NO. 13: ALABAMA"], [hi], hi ? BAMA : USC);
export const RULE = page("rule", "THE SAVED PLACE", ["TOP TEAM FROM", "THE SMALLER", "CONFERENCES"], [0]);
export const KEPT = (n: number) => page("kept" + n, "THE TEST", upTo(["1 TEAM CHANGED", "11 TEAMS KEPT"], n), [n - 1]);
export const SAW = page("saw", "WHAT THEY SAW", ["138 TEAMS", "EVERY GAME", "THROUGH DEC. 5"], [1]);
/** each AI's first try, Texas's score first */
export const FIRST = (n: number) => page("first" + n, "TEXAS WINS", upTo(["CLAUDE: 31-24", "GPT: 31-24", "GROK: 31-20", "GEMINI: 31-20"], n), n > 2 ? [2, 3] : [0, 1], TEX);
/** USC's three losses (season-2026/games.csv) */
export const LOSSES = page("loss", "USC'S LOSSES", ["OREGON 41-27", "WISCONSIN 24-7", "INDIANA 27-13"], [], USC);
export const GEMQ = page("gemq", "GEMINI'S REASON", ["\"STRUGGLED ON", "THE ROAD AGAINST", "TOP DEFENSES\""], [2], TOWN.gemini.col);
export const ROAD = (n: number) => page("road" + n, "USC'S POINTS", upTo(["AT WISCONSIN: 7", "AT INDIANA: 13"], n), n ? [n - 1] : [], USC);
export const OSU = (n: number) => page("osu" + n, "BEAT OHIO STATE", upTo(["TEXAS: BY 1", "USC: BY 12"], n), n ? [n - 1] : [], n > 1 ? USC : TEX);
export const MARGIN = (n: number) => page("margin" + n, "TEXAS WINS BY", upTo(["BOISE STATE: 13", "USC: 9", "(AI AVERAGE)"], n === 1 ? 1 : 3), [n - 1], TEX);
export const SURE = (n: number) => page("sure" + n, "GPT: TEXAS WINS", upTo(["V BOISE: 83%", "V USC: 64%"], n), n ? [n - 1] : [], TOWN.gpt.col);
export const BEAT = (n: number) => page("beat" + n, "BEAT TEXAS", upTo(["USC: 0 OF 12", "ALABAMA: 3 OF 12"], n), [n - 1], BAMA);
export const POINTS = (n: number) => page("pts" + n, "POINTS SCORED", upTo(["ALABAMA: 428", "USC: 385"], n), n ? [n - 1] : [], n > 1 ? USC : BAMA);
export const TITLES = page("titles", "WINS IT ALL", ["GEORGIA", "11 OF 12"], [1], GA);
export const SPOT = page("spot", "COMMITTEE RANKING", ["USC: NO. 12", "BOISE STATE:", "NOT RANKED"], [0], USC);
export const NOTHING = page("nothing", "USC", ["GAMES WON:", "0 OF 12"], [1], USC);
