// The shots of the defenders and return men Short of the "most electrifying" bracket (AIRunsEverything), on the shared football set. Players wear
// their college colors and numbers, no logos. Votes and words: experiments/runs/electric-1; stats: claims.md.
import * as tl from "./timeline";
import * as kit from "../mascotfb/kit";
import { asBoard } from "../mascotfb/bracket";
import { makeDsl, Row, AIC, NAVY, RED, GOLD, GREY, GREEN, GROUPS } from "../electric/dsl";

const { PG, SC, Q, TB, V, P, PP, FAN, H, D, TURN, ST, asideOf, pill, stamp, tag, FOUR, r, finish } = makeDsl("ElecDb", kit, asBoard, tl, false);
void [PG, SC, Q, TB, V, P, PP, FAN, H, D, TURN, ST, asideOf, pill, stamp, tag, FOUR, r, AIC, NAVY, RED, GOLD, GREY, GREEN, GROUPS];
const ROWS: Row[] = [
  [0, 0, PP("deion", "smile", "hunter", "smile", "hunter"), pill("COACH, PLAYER", "Deion Sanders, Travis Hunter", 0, 78)],
  [0, "so", D(["set", "smile", "set", "smile"], "electrifying"), FOUR],
  [0, "it", P("deion", "dazed", "close"), pill("2 OF 12", "Deion Sanders", 0, 120)],
  [0, "the", P("hunter", "grin", "10"), pill("10 OF 12", "Travis Hunter", 0, 116)],
  [1, 0, TB("16 COLLEGE STARS", GROUPS, [], NAVY, [3])],
  [1, "nothing", P("badger", "set", "nfl"), pill("COLLEGE ONLY", "no NFL", "nothing", 80)],
  [1, "claude", D(["smile", "set", "smile", "set"], "ranked"), FOUR],
  [1, "set", SC("THE SEEDS", NAVY, ["EACH MODEL", "RANKED ALL 16", "3 TIMES"])],
  [1, "then", PP("badger", "stern", "hester", "stern", "matchup"), pill("HEAD TO HEAD", "", "voted", 84)],
  [1, "3", PG("EACH MATCHUP", NAVY, ["4 MODELS", "3 BALLOTS EACH", "12 VOTES"], ["each"])],
  [1, "today", PP("hester", "smile", "deion", "smile", "return"), pill("D + RETURNS", "", 0, 84)],
  [2, 0, P("deion", "smile", "florida"), pill("DEION", "Florida State, No. 2", 0, 116)],
  [2, "picked", TB("DEION AT FSU", [["PICKS", "14", "#782f40"], ["PICK SIXES", "3", "#782f40"]], ["14", "3"], "#782f40")],
  [2, "returned", TB("DEION, RETURNS", [["PUNTS", "126", "#782f40"], ["PUNT TDs", "3", "#782f40"]], ["126", "scored"], "#782f40")],
  [2, "1988", P("deion", "grin", "thorpe"), pill("THORPE AWARD", "best defensive back, 1988", "won", 80)],
  [3, 0, P("hunter", "smile", "colorado"), pill("HUNTER", "Colorado, No. 12", 0, 110)],
  [3, "caught", TB("HUNTER, 2024", [["CATCHES", "96", "#111111"], ["YARDS", "1,258", "#111111"], ["TDs", "15", "#111111"]], ["96", "1258", "15"], GOLD)],
  [3, "touchdowns", P("hunter", "smile")],
  [3, "then", P("hunter", "stern", "cornerback"), pill("CORNERBACK TOO", "", "cornerback", 72)],
  [3, "4", P("hunter", "grin", "heisman"), pill("4 PICKS", "and the Heisman", 0, 112)],
  [3, "gemini", Q("gemini", "HUNTER", ["\"RELENTLESS,", "TWO-WAY", "HIGHLIGHT", "PLAYS\""])],
  [4, 0, H("gpt", "smile", "both"), tag("gpt"), stamp("DEION: 2 BALLOTS", "both", GREEN, 90)],
  [4, "a", Q("gpt", "DEION", ["\"...CONSTANT", "THREAT TO FLIP", "FIELD POSITION", "OR SCORE\""])],
  [4, ["gpt", 2], H("gpt", "stern", "hunter"), tag("gpt")],
  [4, "first", P("hunter", "dazed", "last"), stamp("16TH OF 16", "dead")],
  [4, "grok", H("grok", "grin", "1"), tag("grok"), stamp("HUNTER: NO. 1", "number", GREEN, 96)],
  [5, 0, D(["stern", "set", "set", "stern"], "closest")],
  [5, "lsus", PP("badger", "stern", "hester", "stern", "hester"), pill("MATHIEU v HESTER", "", 0, 68)],
  [5, "2011", TB("MATHIEU, 2011", [["FORCED", "6 FUMBLES", "#461d76"], ["FUMBLE TDs", "2", "#461d76"], ["PUNT TDs", "2", "#461d76"]], ["6", "2", ["2", 2]], "#461d76")],
  [5, "as", P("badger", "grin", "5th"), pill("5TH", "Heisman, a cornerback", "5th", 120)],
  [6, 0, P("hester", "smile", "6"), pill("6 RETURN TDs", "Devin Hester, Miami", "6", 84)],
  [6, "he", PG("HESTER ALSO", "#005030", ["TD RUN", "TD CATCH", "BLOCKED KICK TD"], ["run", "catch", "blocked"])],
  [6, "gemini", H("gemini", "stern", "badger"), tag("gemini"), stamp("MATHIEU, 3 OF 3", "all", RED, 92)],
  [6, "claude", H("claude", "grin", "hester"), tag("claude"), stamp("HESTER, 3 OF 3", ["all", 2], GREEN, 92)],
  [6, ["hester", 3], V("hester", 7, "badger", 5, "7")],
  [7, 0, PP("hester", "stern", "hunter", "stern", "hunter"), pill("HESTER v HUNTER", "", 0, 70)],
  [7, "gpt", H("gpt", "smile", "3"), tag("gpt"), stamp("HESTER, 3 OF 3", "3", RED, 96)],
  [7, "grok", TB("HESTER v HUNTER", [["GPT", "3 - 0", AIC.gpt], ["GROK", "0 - 3", AIC.grok], ["GEMINI", "0 - 3", AIC.gemini]], ["grok", "gemini"], NAVY)],
  [7, "claude", H("claude", "set", "2"), tag("claude"), stamp("HUNTER, 2 OF 3", "2", GREEN, 96)],
  [7, ["and", 2], V("hunter", 8, "hester", 4, "8")],
  [8, 0, P("hunter", "grin", "final"), pill("FINAL FOUR", "Travis Hunter", "final", 96)],
  [8, "and", P("deion", "nervous", "home"), pill("GOES HOME", "Deion Sanders", 0, 100)],
  [8, "is", D(["nervous", "set", "nervous", "set"], "right")],
  [8, "or", asideOf(P("hunter", "smile", "heisman"), 0.42), pill("HEISMAN", "", "heisman", 104)],
  [9, 0, asideOf(PP("barry", "stern", "hunter", "stern", "four"), 0.6), pill("NEXT: FINAL 4", "", 0, 78)],
];
export const { STORY, ITEMS } = finish(ROWS);
export const CAPTION_MUTE: [number, number][] = [];
