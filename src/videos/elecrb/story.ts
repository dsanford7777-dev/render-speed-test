// The shots of the running backs Short of the "most electrifying" bracket (AIRunsEverything), on the shared football set. Players wear
// their college colors and numbers, no logos. Votes and words: experiments/runs/electric-1; stats: claims.md.
import * as tl from "./timeline";
import * as kit from "../mascotfb/kit";
import { asBoard } from "../mascotfb/bracket";
import { makeDsl, Row, AIC, NAVY, RED, GOLD, GREY, GREEN, GROUPS } from "../electric/dsl";

const { PG, SC, Q, TB, V, P, PP, FAN, H, D, TURN, ST, asideOf, pill, stamp, tag, FOUR, r, finish } = makeDsl("ElecRb", kit, asBoard, tl, false);
void [PG, SC, Q, TB, V, P, PP, FAN, H, D, TURN, ST, asideOf, pill, stamp, tag, FOUR, r, AIC, NAVY, RED, GOLD, GREY, GREEN, GROUPS];
const ROWS: Row[] = [
  [0, 0, P("bush", "stern"), pill("BUSH?", "USC, No. 5", 0, 110)],
  [0, "barry", P("barry", "stern"), pill("BARRY?", "Oklahoma State, No. 21", 0, 110)],
  [0, "who", PP("bush", "smile", "barry", "set", "electrifying")],
  [0, "we", D(["set", "smile", "set", "smile"], "12"), FOUR],
  [0, ["reggie", 2], P("bush", "dazed", "single"), pill("0 OF 12", "Reggie Bush", 0, 120)],
  [1, 0, TB("16 COLLEGE STARS", GROUPS, [], NAVY, [0])],
  [1, "nothing", P("mcf", "set", "nfl"), pill("COLLEGE ONLY", "no NFL", "nothing", 80)],
  [1, "claude", D(["smile", "set", "smile", "set"], "ranked"), FOUR],
  [1, "set", SC("THE SEEDS", NAVY, ["EACH MODEL", "RANKED ALL 16", "3 TIMES"])],
  [1, "then", PP("mcf", "stern", "bo", "stern", "matchup"), pill("HEAD TO HEAD", "", "voted", 84)],
  [1, "3", PG("EACH MATCHUP", NAVY, ["4 MODELS", "3 BALLOTS EACH", "12 VOTES"], ["each"])],
  [1, "today", PP("barry", "smile", "bush", "smile", "running"), pill("RUNNING BACKS", "", 0, 78)],
  [2, 0, FAN("Auburn", "stern", "dazed", "auburn")],
  [2, "bush", PP("bush", "set", "bo", "set", "bo"), pill("BUSH v BO", "", 0, 90)],
  [2, "both", TB("HEISMAN YEARS", [r("bo", "1985"), r("bush", "2005")])],
  [2, ["bo", 2], P("bo", "smile", "4303"), pill("4,303 YARDS", "Bo Jackson, Auburn", "4303", 88)],
  [2, "lost", V("bush", 11, "bo", 1, "11")],
  [2, "gemini", H("gemini", "smile", "said"), tag("gemini")],
  [2, "made", Q("gemini", "BUSH", ["\"...EVERY TOUCH", "A POTENTIAL", "HIGHLIGHT-REEL", "TOUCHDOWN\""])],
  [3, 0, P("bo", "nervous", "1"), pill("1 BALLOT", "from Grok", 0, 104)],
  [3, "it", H("grok", "smile", "speed"), tag("grok")],
  [3, "made", Q("grok", "BO", ["\"...MADE", "EVERY PLAY", "ELECTRIC\""])],
  [3, "then", H("grok", "set", "back"), tag("grok", ", ASKED AGAIN")],
  [3, "back", P("bush", "smile"), pill("BUSH", "", 0, 110)],
  [4, 0, FAN("Arkansas", "nervous", "stern", "worse")],
  [4, "darren", P("mcf", "set", "2nd"), pill("2ND, TWICE", "Heisman, Darren McFadden", "2nd", 88)],
  [4, "4590", TB("McFADDEN, ARKANSAS", [["RUSHING", "4,590", "#a32136"], ["TD PASSES", "7", "#a32136"]], ["7"], "#a32136")],
  [4, "drew", PP("mcf", "nervous", "barry", "stern", "barry")],
  [4, "lost", V("barry", 12, "mcf", 0, "12")],
  [4, "on", P("mcf", "dazed", "last"), stamp("DEAD LAST", "dead")],
  [5, 0, P("barry", "set", "barry"), pill("BARRY SANDERS", "Oklahoma State", 0, 74)],
  [5, "sat", P("barry", "nervous", "thurman"), pill("BACKUP", "behind Thurman Thomas", "sat", 104)],
  [5, "1988", PG("BARRY, 1988", "#fe5c00", ["11 GAMES", "2,628 YARDS"], ["11", "2628"])],
  [5, "yards", P("barry", "smile")],
  [5, "37", P("barry", "grin", "37"), pill("37 TDs", "rushing", 0, 120)],
  [5, "kickoff", PG("AND 2 MORE", "#fe5c00", ["KICKOFF TD", "PUNT TD"], ["kickoff", "punt"])],
  [6, 0, P("bush", "smile", "real"), pill("BUSH", "the case for him", 0, 110)],
  [6, "2005", PG("BUSH, 2005", "#990000", ["8.7 YARDS", "A CARRY"])],
  [6, "barrys", TB("YARDS A CARRY", [r("bush", "8.7"), r("barry", "7.6")], ["7.6"])],
  [6, ["bush", 2], P("bush", "grin", "punts"), pill("CATCHES, PUNTS", "", 0, 70)],
  [6, "2", H("gpt", "grin", "1"), tag("gpt"), stamp("BUSH: NO. 1", "number", GREEN, 100)],
  [6, "not", PG("GPT ON BUSH", AIC.gpt, ["NO. 1 OF 16", "ON 2 LISTS", "OF 3"])],
  [7, 0, H("gpt", "nervous", "choose"), tag("gpt")],
  [7, "it", P("barry", "grin", "3"), pill("3 OF 3", "GPT's ballots", "3", 120)],
  [7, "so", D(["set", "nervous", "set", "smile"], "gemini"), FOUR],
  [7, ["grok", 2], H("grok", "set", "highlights"), tag("grok")],
  [7, "flashier", Q("grok", "BUSH", ["\"FLASHIER", "PER TOUCH\""])],
  [7, "voted", P("barry", "smile", "barry")],
  [8, 0, V("barry", 12, "bush", 0)],
  [8, "barry", P("barry", "grin", "final"), pill("FINAL FOUR", "Barry Sanders", 0, 96)],
  [8, "so", D(["nervous", "set", "nervous", "set"], "right")],
  [8, "or", SC("STAT SHEET?", RED, ["2,628 YARDS", "37 TDs"])],
  [8, "forget", asideOf(P("bush", "stern", "bush"), 0.42)],
  [9, 0, asideOf(P("manziel", "grin", "manziel"), 0.42), pill("NEXT: QBs", "", 0, 96)],
];
export const { STORY, ITEMS } = finish(ROWS);
export const CAPTION_MUTE: [number, number][] = [];
