// The shots of the final four Short of the "most electrifying" bracket (AIRunsEverything), on the shared football set. Players wear
// their college colors and numbers, no logos. Votes and words: experiments/runs/electric-1; stats: claims.md.
import * as tl from "./timeline";
import * as kit from "../mascotfb/kit";
import { asBoard } from "../mascotfb/bracket";
import { makeDsl, Row, AIC, NAVY, RED, GOLD, GREY, GREEN, GROUPS } from "../electric/dsl";

const { PG, SC, Q, TB, V, P, PP, FAN, H, D, TURN, ST, asideOf, pill, stamp, tag, FOUR, r, finish } = makeDsl("ElecFour", kit, asBoard, tl, false);
void [PG, SC, Q, TB, V, P, PP, FAN, H, D, TURN, ST, asideOf, pill, stamp, tag, FOUR, r, AIC, NAVY, RED, GOLD, GREY, GREEN, GROUPS];
const ROWS: Row[] = [
  [0, 0, P("barry", "set"), pill("BARRY", "Oklahoma State", 0, 110)],
  [0, "johnny", P("manziel", "set"), pill("MANZIEL", "Texas A&M", 0, 104)],
  [0, "randy", P("moss", "set"), pill("MOSS", "Marshall", 0, 120)],
  [0, "travis", P("hunter", "set"), pill("HUNTER", "Colorado", 0, 110)],
  [0, "4", D(["set", "smile", "set", "smile"], "electrifying"), FOUR],
  [0, "one", PG("ONE MAN GOT", RED, ["EVERY", "SINGLE", "VOTE"], ["every", "single", "vote"])],
  [0, "then", SC("NO NAMES", NAVY, ["PLAYER A", "PLAYER B"])],
  [0, "its", P("barry", "grin", ["barry", 2]), pill("BARRY SANDERS", "", 0, 76)],
  [1, 0, TB("16 COLLEGE STARS", GROUPS, [], NAVY, [])],
  [1, "nothing", P("moss", "smile", "nfl"), pill("COLLEGE ONLY", "no NFL", 0, 80)],
  [1, "claude", D(["smile", "set", "smile", "set"], "vote"), FOUR],
  [1, "3", PG("EACH MATCHUP", NAVY, ["4 MODELS", "3 BALLOTS EACH", "12 VOTES"])],
  [1, "these", TB("GROUP WINNERS", [r("barry", ""), r("manziel", ""), r("moss", ""), r("hunter", "")], [], NAVY)],
  [2, 0, PP("barry", "stern", "hunter", "stern", "travis"), pill("BARRY v HUNTER", "", 0, 72)],
  [2, ["hunter", 2], P("hunter", "smile", "receiver"), pill("BOTH WAYS", "receiver and cornerback", "playing", 98)],
  [2, "on", H("grok", "grin", "1"), tag("grok"), stamp("HUNTER: NO. 1", "number", GREEN, 96)],
  [2, "ahead", PP("hunter", "grin", "barry", "nervous", "ahead")],
  [2, "then", H("grok", "nervous", "pick"), tag("grok")],
  [2, ["barry", 3], P("barry", "smile", "3"), pill("3 OF 3", "Grok's ballots", "all", 120)],
  [2, "it", V("barry", 12, "hunter", 0, "12")],
  [3, 0, PP("manziel", "stern", "moss", "stern", "fight"), pill("MANZIEL v MOSS", "", 0, 72)],
  [3, "claude", H("claude", "grin", "moss"), tag("claude"), stamp("MOSS, 3 OF 3", "3", GREEN, 96)],
  [3, "grok", PP("manziel", "grin", "moss", "nervous", "manziel"), pill("GROK, GEMINI", "Manziel, 3 of 3 each", "manziel", 72)],
  [3, "gpt", TB("MANZIEL v MOSS", [["CLAUDE", "0 - 3", AIC.claude], ["GROK", "3 - 0", AIC.grok], ["GEMINI", "3 - 0", AIC.gemini], ["GPT", "1 - 2", AIC.gpt]], [0, 0, 0, "2"], NAVY)],
  [3, "so", V("manziel", 7, "moss", 5, "7")],
  [4, 0, PP("manziel", "set", "barry", "set", "final"), pill("THE FINAL", "", "final", 100)],
  [4, "gemini", H("gemini", "smile", "said"), tag("gemini")],
  [4, "made", Q("gemini", "MANZIEL", ["\"...MADE", "EVERY SNAP", "UNFORGETTABLE\""])],
  [4, "and", P("barry", "smile", "barry"), pill("BARRY", "Gemini's vote", 0, 110)],
  [4, "so", D(["smile", "smile", "smile", "smile"], "everybody"), FOUR],
  [4, "12", V("barry", 12, "manziel", 0)],
  [5, 0, P("barry", "stern", "season"), pill("ONE SEASON", "", "one", 92)],
  [5, "1988", PG("BARRY, 1988", "#fe5c00", ["11 GAMES", "2,628 YARDS"], ["11", "2628"])],
  [5, "yards", P("barry", "smile")],
  [5, "39", P("barry", "grin", "39"), pill("39 TDs", "11 games", 0, 120)],
  [5, "239", PG("A GAME", "#fe5c00", ["239 YARDS", "ON THE GROUND"], ["ground"])],
  [6, 0, P("barry", "nervous", "name"), pill("FAMOUS NAME?", "", "famous", 82)],
  [6, "so", D(["set", "set", "set", "set"], "again")],
  [6, "no", PG("HIDDEN", NAVY, ["NAMES", "SCHOOLS", "YEARS"], ["names", "schools", "years"])],
  [6, ["just", 2], SC("PLAYER A", NAVY, ["11 GAMES", "2,628 YARDS", "39 TDs"])],
  [6, "and", H("gpt", "set", "guess"), stamp("WHO IS IT?", "guess", GREEN, 110)],
  [7, 0, V("barry", 12, "hunter", 0, 0, "NAMES HIDDEN")],
  [7, "and", V("barry", 12, "manziel", 0, 0, "NAMES HIDDEN")],
  [7, "now", PG("GUESSED HIM", NAVY, ["19 OF 24"])],
  [7, "thats", P("barry", "smile", "famous")],
  [7, "but", D(["nervous", "nervous", "nervous", "nervous"], "idea"), stamp("NO IDEA, 5 TIMES", "5", RED, 88)],
  [7, ["they", 3], P("barry", "grin", "him"), pill("PICKED HIM", "anyway", 0, 92)],
  [8, 0, H("claude", "set", "change"), tag("claude")],
  [8, "with", PP("moss", "grin", "manziel", "dazed", "3"), pill("WITH THE NAMES", "Claude: Moss, 3 of 3", 0, 72)],
  [8, "without", TB("CLAUDE'S BALLOTS", [["NAMES", "MOSS 3", "#007a30"], ["HIDDEN", "MANZIEL 3", "#500000"]], [0, ["manziel", 2]], AIC.claude)],
  [9, 0, D(["set", "smile", "set", "smile"], "bracket")],
  [9, "thats", PG("BARRY SANDERS", "#fe5c00", ["72 BALLOTS", "72 WON"], ["72", "won"])],
  [9, "so", P("barry", "grin", "ever"), pill("THE BEST EVER?", "", "most", 72)],
  [9, "or", D(["smile", "nervous", "smile", "set"], "out"), stamp("WHO'D WE MISS?", "somebody", GREEN, 90)],
  [10, 0, asideOf(P("barry", "grin", "16"), 0.42), pill("16 TO 1", "", "16", 110)],
];
export const { STORY, ITEMS } = finish(ROWS);
export const CAPTION_MUTE: [number, number][] = [];
