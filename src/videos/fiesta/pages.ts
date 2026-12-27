// Board pages the Fiesta Bowl Shorts share with the episode (sources: claims.md).
import { page, tally, AI_COL } from "./paint";
/** ESPN scoreboard 20261230: kickoff 00:30 UTC Dec 31 = 6:30 PM CT Dec 30 */
export const TONIGHT = page("tonight", "THE REAL GAME", ["UTAH VS MIAMI", "TONIGHT", "6:30 PM CT"], [1], "#16121a");
/** each AI's two games in run fiesta-1 */
export const REC = (hi: number[] = []) => tally("rec", "WINS AND LOSSES", [["GROK", "2-0", AI_COL.grok], ["GPT", "1-1", AI_COL.gpt], ["CLAUDE", "1-1", AI_COL.claude], ["GEMINI", "0-2", AI_COL.gemini]], hi);
/** a quote page: an AI's words from a game file, split over a few lines */
export const QUOTE = (key: string, title: string, lines: string[], ai: keyof typeof AI_COL, hi: number[] = []) => page(key, title, lines, hi, AI_COL[ai]);
export const UTAH_RED = "#be0000", MIAMI_GREEN = "#005030";
export const UTC = "coach:Scalley:headset", MIC = "coach:Cristobal:headset";
