// The shots of the quarterbacks Short of the "most electrifying" bracket (AIRunsEverything), on the shared football set. Players wear
// their college colors and numbers, no logos. Votes and words: experiments/runs/electric-1; stats: claims.md.
import * as tl from "./timeline";
import * as kit from "../mascotfb/kit";
import { asBoard } from "../mascotfb/bracket";
import { makeDsl, Row, AIC, NAVY, RED, GOLD, GREY, GREEN, GROUPS } from "../electric/dsl";

const { PG, SC, Q, TB, V, P, PP, FAN, H, D, TURN, ST, asideOf, pill, stamp, tag, FOUR, r, finish } = makeDsl("ElecQb", kit, asBoard, tl, false);
void [PG, SC, Q, TB, V, P, PP, FAN, H, D, TURN, ST, asideOf, pill, stamp, tag, FOUR, r, AIC, NAVY, RED, GOLD, GREY, GREEN, GROUPS];
const ROWS: Row[] = [
  [0, 0, P("vick", "dazed", "0"), pill("0 VOTES", "Michael Vick", 0, 120)],
  [0, "4", D(["set", "smile", "set", "smile"], "electrifying"), FOUR],
  [0, ["vick", 2], PP("lamar", "nervous", "young", "nervous", "home"), stamp("OUT", "all", RED, 150)],
  [0, "they", P("manziel", "grin", "manziel"), pill("MANZIEL", "Texas A&M, No. 2", 0, 110)],
  [1, 0, TB("16 COLLEGE STARS", GROUPS, [], NAVY, [1])],
  [1, "nothing", P("young", "set", "nfl"), pill("COLLEGE ONLY", "no NFL", "nothing", 80)],
  [1, "claude", D(["smile", "set", "smile", "set"], "ranked"), FOUR],
  [1, "set", SC("THE SEEDS", NAVY, ["EACH MODEL", "RANKED ALL 16", "3 TIMES"])],
  [1, "then", PP("young", "stern", "lamar", "stern", "matchup"), pill("HEAD TO HEAD", "", "voted", 84)],
  [1, "3", PG("EACH MATCHUP", NAVY, ["4 MODELS", "3 BALLOTS EACH", "12 VOTES"], ["each"])],
  [1, "that", PP("vick", "set", "manziel", "smile", "12"), pill("12 VOTES", "a matchup", "12", 104)],
  [2, 0, P("vick", "smile", "strange")],
  [2, "rankings", TB("THE RANKINGS", [r("vick", "4TH"), r("manziel", "5TH")], [])],
  [2, "manziel", P("manziel", "smile", "5th"), pill("5TH", "Johnny Manziel", "5th", 120)],
  [2, "then", PP("vick", "stern", "manziel", "stern", "side")],
  [2, ["manziel", 2], V("manziel", 12, "vick", 0, "12")],
  [3, 0, P("vick", "smile", "1999"), pill("1999", "Virginia Tech, freshman", 0, 120)],
  [3, "led", PG("VICK, 1999", "#6a2c3e", ["180.4 RATING", "NO. 1 IN", "THE COUNTRY"])],
  [3, "finished", P("vick", "grin", "3rd"), pill("3RD", "Heisman vote, 1999", "3rd", 120)],
  [3, "gemini", H("gemini", "smile", "remembered"), tag("gemini")],
  [3, "outrunning", Q("gemini", "VICK", ["\"OUTRUNNING", "ENTIRE", "DEFENSES\""])],
  [3, "it", H("gemini", "nervous", "manziel"), tag("gemini"), stamp("MANZIEL, 3 OF 3", "manziel", RED, 90)],
  [4, 0, P("manziel", "smile", "manziel"), pill("WHY MANZIEL?", "", 0, 84)],
  [4, "threw", PG("MANZIEL, 2012", "#500000", ["3,706 YARDS", "PASSING"])],
  [4, "ran", P("manziel", "smile", "1410"), pill("1,410 YARDS", "running", 0, 88)],
  [4, "beat", P("manziel", "grin", "alabama"), pill("BEAT NO. 1", "Alabama, 2012", 0, 92)],
  [4, ["he", 2], P("manziel", "smile", "freshman"), pill("1ST FRESHMAN", "to win the Heisman", "first", 80)],
  [4, "gemini", H("gemini", "grin", "said"), tag("gemini")],
  [4, "made", Q("gemini", "MANZIEL", ["\"...MADE", "EVERY SNAP", "PURE CHAOS\""])],
  [5, 0, PP("lamar", "set", "young", "set", "vince"), pill("LAMAR v YOUNG", "", 0, 78)],
  [5, "this", D(["stern", "nervous", "set", "nervous"], "split")],
  [5, ["young", 2], P("young", "grin", "467"), pill("467 YARDS", "Vince Young", "467", 100)],
  [5, "3", SC("YOUNG v USC", "#bf5700", ["467 YARDS", "3 RUSHING TDs", "NATIONAL TITLE"], ["title"])],
  [5, "claude", H("claude", "smile", "3"), tag("claude"), stamp("YOUNG, 3 OF 3", ["3", 2], GREEN, 90)],
  [5, "gpt", TB("VOTES FOR YOUNG", [["CLAUDE", "3", AIC.claude], ["GPT", "0", AIC.gpt], ["GEMINI", "0", AIC.gemini]], ["gpt", "gemini"])],
  [6, 0, P("lamar", "smile", "lamar"), pill("LAMAR", "Louisville, No. 8", 0, 110)],
  [6, "ran", P("lamar", "grin", "50"), pill("50 TDs", "running, as a QB", "50", 120)],
  [6, "gemini", Q("gemini", "LAMAR", ["\"IMPOSSIBLE", "HURDLES...", "ANKLE-BREAKING", "CUTS\""])],
  [6, ["lamar", 2], V("lamar", 8, "young", 4, "8")],
  [7, 0, PP("lamar", "stern", "manziel", "stern", "manziel"), pill("LAMAR v MANZIEL", "", 0, 72)],
  [7, "rankings", TB("THE RANKINGS", [r("lamar", "3RD"), r("manziel", "5TH")], ["liked", "2"])],
  [7, "he", PG("LAMAR HAD MORE", "#c9001f", ["YARDS", "TOUCHDOWNS", "SEASONS"], ["yards", "touchdowns", "season"])],
  [7, "groks", H("grok", "set", "exact"), tag("grok", ", BALLOT 1")],
  [7, "but", V("manziel", 8, "lamar", 4, "8")],
  [7, "claude", Q("claude", "MANZIEL", ["\"PURE", "IMPROVISATION\""])],
  [8, 0, TB("COLLEGE GAMES", [r("manziel", "26"), r("lamar", "38")], ["lamar"])],
  [8, "so", PP("lamar", "set", "manziel", "set", "electrifying")],
  [8, "better", P("lamar", "smile", "career"), pill("BEST CAREER?", "Lamar Jackson", 0, 78)],
  [8, "wildest", P("manziel", "grin", "2"), pill("WILDEST 2 YEARS?", "Johnny Manziel", 0, 64)],
  [8, "and", P("vick", "dazed", "0"), pill("0?", "Michael Vick", "0", 130)],
  [9, 0, asideOf(P("moss", "smile", "moss"), 0.42), pill("NEXT: RECEIVERS", "", 0, 70)],
];
export const { STORY, ITEMS } = finish(ROWS);
export const CAPTION_MUTE: [number, number][] = [];
