// The shots of "Lamar on 2005 USC v Vick on 2020 Alabama" (AIRunsEverything), on the shared football set. Players wear the team
// they play for in this video, in plain colors with their college numbers, no logos. Picks: experiments/runs/dreamoff-1; claims.md.
import * as tl from "./timeline";
import * as kit from "../mascotfb/kit";
import { asBoard } from "../mascotfb/bracket";
import { makeDsl, Row, NAVY, RED } from "./dsl";

const { PG, SC, Q, TB, V, P, PP, H, D, ST, asideOf, pill, stamp, tag, FOUR, finish } = makeDsl("DreamOff", kit, asBoard, tl, false);
const BAMA = "#9e1b32", UGA = "#2c2a29", Y = "#ffc72c";
const ROWS: Row[] = [
  [0, 0, P("lamarU", "smile", "usc"), pill("LAMAR ON USC", "2005 offense", 0, 84)],
  [0, "michael", P("vickA", "grin", "alabama"), pill("VICK ON BAMA", "2020 offense", 0, 84)],
  [0, "4", D(["set", "smile", "set", "smile"], "took"), FOUR],
  [0, "8", V("lamarU", 8, "vickA", 4)],
  [0, "then", PP("vickU", "set", "lamarA", "set", "swapped"), pill("SWAPPED", "Vick to USC, Lamar to Bama", "swapped", 100)],
  [0, "they", P("lamarA", "grin", ["lamar", 2]), pill("LAMAR AGAIN", "11 of 12", 0, 90)],
  [1, 0, ST("USC", "Alabama")],
  [1, "both", PP("dawg", "stern", "dawg2", "stern", "georgia"), pill("SAME DEFENSE", "2021 Georgia", "same", 84)],
  [1, "it", PG("2021 GEORGIA", UGA, ["10.2 POINTS", "ALLOWED", "A GAME"], [])],
  [1, "this", P("lamarU", "smile", "2016"), pill("2016", "Heisman year, Louisville", 0, 120)],
  [1, "vicks", P("vickA", "smile", "1999"), pill("1999", "freshman, Virginia Tech", 0, 120)],
  [1, "claude", D(["smile", "set", "smile", "set"], "gemini"), FOUR],
  [1, "3", SC("EACH MATCHUP", NAVY, ["4 AI MODELS", "3 TRIES EACH", "12 PICKS"], ["every", "12"])],
  [2, 0, P("lamarU", "smile", "lamar"), pill("LAMAR", "with 2005 USC", 0, 110)],
  [2, "reggie", PP("bush", "smile", "white", "smile", "lendale"), pill("BUSH + WHITE", "40 rushing TDs", 0, 84)],
  [2, "vick", P("vickA", "smile", "vick"), pill("VICK", "with 2020 Alabama", 0, 120)],
  [2, "devonta", PP("smith", "smile", "najee", "smile", "najee"), pill("SMITH + HARRIS", "TDs: 23 caught, 26 run", 0, 76)],
  [2, "usc", V("lamarU", 8, "vickA", 4, "8")],
  [2, "gemini", H("gemini", "smile", "3"), tag("gemini"), stamp("USC, 3 OF 3", "3", RED, 110)],
  [2, "far", Q("gemini", "LAMAR", ["\"A FAR MORE", "PROLIFIC", "PASSER AND", "RUSHER\""])],
  [2, "the", TB("PASS + RUN TDs", [["LAMAR, 2016", "51", "#c9001f"], ["VICK, 1999", "20", "#6a2c3e"]], ["51", "20"])],
  [2, ["vick", 2], P("vickA", "dazed", "20"), pill("20 TDs", "Vick, 1999, before the bowl", 0, 110)],
  [3, 0, H("claude", "set", "leaned"), tag("claude")],
  [3, "2", TB("CLAUDE'S PICKS", [["TRY 1", "VICK", BAMA], ["TRY 2", "LAMAR", Y], ["TRY 3", "VICK", BAMA]])],
  [3, "but", P("smith", "smile", "devonta"), pill("DEVONTA SMITH", "Claude's 1st reason", 0, 80)],
  [3, "who", P("smith", "grin", "23"), pill("23 TDs", "receiving, 2020", 0, 120)],
  [4, 0, P("lamarU", "set", "lamar"), pill("LAMAR OR USC?", "", 0, 80)],
  [4, "we", PG("THE SWAP", NAVY, ["VICK", "TO USC", "LAMAR", "TO BAMA"], [])],
  [4, "now", PP("vickU", "smile", "bush", "smile", "bush"), pill("VICK + BUSH", "2005 USC", 0, 88)],
  [4, ["lamar", 2], PP("lamarA", "smile", "smith", "smile", "smith"), pill("LAMAR + SMITH", "2020 Alabama", 0, 80)],
  [4, "alabama", V("lamarA", 11, "vickU", 1, "11")],
  [4, "count", SC("BOTH ROUNDS", NAVY, ["LAMAR'S TEAM", "19 OF 24"], ["19"])],
  [4, ["in", 1], H("grok", "smile", "grok"), tag("grok"), stamp("1 VOTE FOR VICK", "vote", "#1c2a4a", 80)],
  [5, 0, P("vickA", "nervous", "away"), pill("LOOK AWAY", "", "look", 96)],
  [5, "we", PP("leinart", "smile", "jones", "smile", "mac"), pill("THE REAL QBs", "Leinart and Jones", 0, 84)],
  [5, "alabama", V("jones", 11, "leinart", 1, "11")],
  [5, ["alabama", 2], TB("ALABAMA'S WINS", [["WITH JONES", "11", BAMA], ["WITH VICK", "4", "#6a2c3e"]], ["4"], undefined, [0])],
  [5, "on", P("jones", "grin", "3"), pill("+3 POINTS", "v Vick, on average", "3", 96)],
  [5, "thats", D(["nervous", "set", "nervous", "set"], "small"), pill("A SMALL GAP", "", "small", 84)],
  [6, 0, P("jones", "smile", "clear"), pill("WHY JONES?", "", 0, 92)],
  [6, "jones", PG("MAC JONES, 2020", BAMA, ["77% COMPLETE", "41 TDs", "4 INTs"], ["4"])],
  [6, "claude", H("claude", "smile", "wrote"), tag("claude")],
  [6, "almost", Q("claude", "JONES", ["\"ALMOST", "NEVER TURNS", "IT OVER\""])],
  [7, 0, PP("bush", "nervous", "white", "nervous", "opposite")],
  [7, "with", TB("USC'S WINS", [["LEINART", "1", Y], ["VICK", "1", Y], ["LAMAR", "8", Y]], ["once", "vick", "8"])],
  [7, "hes", P("lamarU", "grin", "favorite"), pill("8 OF 12", "only with Lamar", "only", 110)],
  [8, 0, P("dawg", "smile", "georgia"), pill("50 POINTS?", "on Georgia", "50", 96)],
  [8, "nobody", D(["set", "nervous", "set", "nervous"], "nobody"), stamp("NOBODY", "nobody", RED, 130)],
  [8, "in", SC("36 ANSWERS", NAVY, ["HIGHEST SCORE", "38"], ["38"])],
  [8, "we", ST("USC", "Georgia")],
  [8, "2000", PG("OUR SIMULATOR", UGA, ["2,000 GAMES", "FOR EACH TEAM"], [])],
  [8, "they", SC("50 OR MORE", NAVY, ["USC: 57 OF 2,000", "BAMA: 41 OF 2,000", "UNDER 3%"], ["3"])],
  [9, 0, PP("lamarU", "set", "vickA", "set", "trusting"), pill("LAMAR OR VICK?", "", "who", 80)],
  [9, "and", PP("jones", "smile", "vickA", "stern", "over"), pill("JONES OR VICK?", "at Alabama", 0, 78)],
  [9, "next", asideOf(P("lamarU", "smile", "electrifying"), 0.42), pill("NEXT: 16 RANKED", "", 0, 70)],
];

const built = finish(ROWS);
export const STORY = built.STORY;
/** the last pill goes when the subscribe card comes up over it */
export const ITEMS = () => built.ITEMS().map((i) => (i.text.startsWith("NEXT") ? { ...i, f1: tl.TOTAL - 98 } : i));
export const CAPTION_MUTE: [number, number][] = [];
