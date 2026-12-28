// The shots of the receivers Short of the "most electrifying" bracket (AIRunsEverything), on the shared football set. Players wear
// their college colors and numbers, no logos. Votes and words: experiments/runs/electric-1; stats: claims.md.
import * as tl from "./timeline";
import * as kit from "../mascotfb/kit";
import { asBoard } from "../mascotfb/bracket";
import { makeDsl, Row, AIC, NAVY, RED, GOLD, GREY, GREEN, GROUPS } from "../electric/dsl";

const { PG, SC, Q, TB, V, P, PP, FAN, H, D, TURN, ST, asideOf, pill, stamp, tag, FOUR, r, finish } = makeDsl("ElecWr", kit, asBoard, tl, false);
void [PG, SC, Q, TB, V, P, PP, FAN, H, D, TURN, ST, asideOf, pill, stamp, tag, FOUR, r, AIC, NAVY, RED, GOLD, GREY, GREEN, GROUPS];
const ROWS: Row[] = [
  [0, 0, P("moss", "grin", "every"), pill("28 FOR 28", "games with a TD, Randy Moss", 0, 104)],
  [0, "tavon", P("austin", "grin", "572"), pill("572 YARDS", "one game, Tavon Austin", 0, 96)],
  [0, "4", D(["set", "smile", "set", "smile"], "receiver"), FOUR],
  [0, "they", P("moss", "smile", "moss"), pill("MOSS", "Marshall, No. 88", 0, 120)],
  [0, "alabamas", P("smith", "dazed", "vote"), pill("2 OF 12", "DeVonta Smith", "barely", 120)],
  [1, 0, TB("16 COLLEGE STARS", GROUPS, [], NAVY, [2])],
  [1, "nothing", P("rocket", "set", "nfl"), pill("COLLEGE ONLY", "no NFL", "nothing", 80)],
  [1, "claude", D(["smile", "set", "smile", "set"], "ranked"), FOUR],
  [1, "set", SC("THE SEEDS", NAVY, ["EACH MODEL", "RANKED ALL 16", "3 TIMES"])],
  [1, "then", PP("rocket", "stern", "smith", "stern", "matchup"), pill("HEAD TO HEAD", "", "voted", 84)],
  [1, "3", PG("EACH MATCHUP", NAVY, ["4 MODELS", "3 BALLOTS EACH", "12 VOTES"], ["each"])],
  [1, "that", PP("moss", "set", "austin", "set", "12"), pill("12 VOTES", "a matchup", "12", 104)],
  [2, 0, FAN("Alabama", "grin", "smile", "alabama")],
  [2, "devonta", P("smith", "smile", "heisman"), pill("HEISMAN", "DeVonta Smith, 2020", "heisman", 110)],
  [2, "117", TB("SMITH, 2020", [["CATCHES", "117", "#9e1b32"], ["TD CATCHES", "23", "#9e1b32"]], ["117", "23"], "#9e1b32")],
  [2, ["in", 2], P("smith", "grin", "215"), pill("215 YARDS", "3 TDs, title game", "215", 100)],
  [2, "against", V("moss", 10, "smith", 2, "2")],
  [2, "both", H("gpt", "smile", "gpt"), tag("gpt"), stamp("BOTH FROM GPT", "both", GREEN, 96)],
  [3, 0, P("moss", "set", "marshall"), pill("28 GAMES", "Randy Moss, Marshall", 0, 104)],
  [3, "scored", P("moss", "grin", "all"), stamp("SCORED IN ALL 28", "scored", GREEN, 90)],
  [3, "1997", PG("MOSS, 1997", "#007a30", ["25 TD CATCHES", "BEFORE THE", "BOWL GAME"], ["before", "bowl"])],
  [3, "claude", Q("claude", "MOSS", ["\"PURE", "VERTICAL", "TERROR\""])],
  [4, 0, P("moss", "nervous", "against"), pill("AGAINST WHO?", "", "who", 84)],
  [4, "grok", H("grok", "stern", "brought"), tag("grok")],
  [4, "at", Q("grok", "THE 25 TDs", ["\"AT LOWER", "LEVEL\""])],
  [4, "thats", P("moss", "stern", "wrong"), stamp("WRONG", "wrong", RED, 150)],
  [4, "marshall", FAN("Marshall", "grin", "smile", "top")],
  [4, ["it", 2], TB("MOSS AT MARSHALL", [["1996", "28 TDs", GREY], ["1997", "25 TDs", "#007a30"]], ["28", "down"], "#007a30", [0])],
  [5, 0, P("rocket", "smile", "rocket"), pill("THE ROCKET", "Notre Dame, No. 25", 0, 92)],
  [5, "2", PG("KICKOFF TDs", "#0c2340", ["2 IN", "1 GAME"])],
  [5, "then", P("rocket", "smile", "again"), pill("AND AGAIN", "2 more in 1 game", "again", 92)],
  [5, ["he", 2], P("rocket", "grin", "2nd"), pill("2ND", "Heisman vote, 1990", "2nd", 120)],
  [5, "and", V("austin", 10, "rocket", 2, ["2", 2])],
  [6, 0, ST("West Virginia", "Oklahoma")],
  [6, "austin", P("austin", "smile", "receiver"), pill("A RECEIVER", "Tavon Austin", "wide", 92)],
  [6, "344", P("austin", "grin", "344"), pill("344 YARDS", "running", 0, 100)],
  [6, "add", PG("ALL-PURPOSE", "#002855", ["344 RUSHING", "+ CATCHES", "+ RETURNS", "572 YARDS"], ["catches", "kick", "572"])],
  [6, ["in", 2], P("austin", "grin", "game"), pill("1 GAME", "v Oklahoma, 2012", 0, 110)],
  [6, "gemini", Q("gemini", "AUSTIN", ["\"VIDEO-GAME", "AGILITY\""])],
  [7, 0, PP("moss", "stern", "austin", "stern", "austin"), pill("MOSS v AUSTIN", "", 0, 78)],
  [7, "gemini", H("gemini", "smile", "2"), tag("gemini"), stamp("AUSTIN, 2 OF 3", "2", GREEN, 96)],
  [7, "at", Q("gemini", "AUSTIN", ["\"AT THE", "HIGHEST", "LEVEL\""])],
  [7, "gpt", TB("MOSS v AUSTIN", [["GEMINI", "1 - 2", AIC.gemini], ["GPT", "2 - 1", AIC.gpt], ["GROK", "2 - 1", AIC.grok]], ["gpt", "grok"], NAVY)],
  [7, ["and", 2], H("claude", "grin", "blinked"), tag("claude"), stamp("MOSS, 3 OF 3", "all", GREEN, 96)],
  [7, "final", V("moss", 8, "austin", 4, "8")],
  [8, 0, PP("moss", "grin", "austin", "grin", "electrifying")],
  [8, "a", P("moss", "set", "every"), pill("EVERY WEEK", "Randy Moss", 0, 92)],
  [8, "or", P("austin", "smile", "nobody"), pill("ONE GAME", "Tavon Austin", 0, 104)],
  [8, "west", FAN("West Virginia", "stern", "grin", "ahead")],
  [9, 0, asideOf(P("deion", "grin", "deion"), 0.42), pill("DEION v HUNTER", "", 0, 72)],
];
export const { STORY, ITEMS } = finish(ROWS);
export const CAPTION_MUTE: [number, number][] = [];
