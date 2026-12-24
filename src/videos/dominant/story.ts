// "4 AIs rank college football's most dominant seasons" (AIRunsEverything): the shots. Each season being argued about is
// shown by plain players in that team's colors (jersey numbers picked so none is a star of that season) on the football set (no logos, no real person); the four AIs sit at the
// desk; the boards hold their saved answers. Sources: claims.md.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, bracket, desk, host, screen, stadium, mv, kick, snap, add, head, P, Item, Spec, Vid, V3, Expr } from "../mascotfb/kit";
import { asBoard as SB } from "../mascotfb/bracket";
import { page, aiPage, NAVY, RED, GREEN } from "../mascotfb/boards";
import { FB } from "../shared/footballSet";

const VID: Vid = { name: "Dominant", teams: ["Nebraska", "Army"] };
const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
const BR = bracket(VID), DESK = desk(VID), HOST = host(VID), SCREEN = screen(VID), STAD = stadium(VID);
const NEB = "#e31937", ARMY = "#16121a", OU = "#990000", FSU = "#782f40", LSU = "#461d76";

/** players of one team on the far sideline: `nums`, bare-headed or in helmets; the set is dressed in the team's colors */
const SIDE: V3 = [0, 0, FB.coach.far[2]];
const trio = (team: string, nums: (number | string)[], expr: Expr = "stern", helmet = false, side = 1, kAt = -1): Spec => (s, f) => {
  const xs = [0, 1.05, -1.05], people = nums.map((n, i) => P(`player@${team}:${n}${helmet && i ? ":helmet" : ""}`, add(SIDE, xs[i], 0, i ? 0.5 : 0), expr, 0));
  return { light: "day", teams: [team, team], dof: 0.3, focus: head(SIDE), shadowR: 30, people,
    cam: kick(mv(s, f, { pos: add(SIDE, 0.4 * side, 1.4, -7.4), look: add(SIDE, 0, 1.12, 0), fov: 44, roll: 0.02 * side }, { pos: add(SIDE, -0.15 * side, 1.35, -6.6), look: add(SIDE, 0, 1.12, 0), fov: 44, roll: -0.015 * side }), f, kAt, 0.8),
    subjects: [[people[0].who, head(SIDE), 0.25]] };
};
/** one player, a snap in */
const one = (team: string, num: number | string, expr: Expr = "stern", helmet = false, side = 1, kAt = -1): Spec => (s, f) => {
  const who = `player@${team}:${num}${helmet ? ":helmet" : ""}`;
  return { light: "day", teams: [team, team], dof: 0.5, focus: head(SIDE), closeup: true, shadowR: 30, people: [P(who, SIDE, expr, 0)],
    cam: kick(snap(add(SIDE, 0.4 * side, 1.5, -4.6), add(SIDE, 0, 1.3, 0), f, s.a, { fov: 40, roll: 0.03 * side }, 1.5, 6), f, kAt, 0.8), subjects: [[who, head(SIDE), 0.25]] };
};

const CUTS: [string, number][] = [
  // 0: 4 AI models ranked college football's most dominant seasons. With the team names hidden, nobody put 1995 Nebraska first. Then we showed the names, and 2 of the 4 moved Nebraska to number 1.
  ["hNeb", 0], ["hHid", W(0, "with") - 2], ["hNobody", W(0, "nobody") - 2], ["hDesk", W(0, "then") - 2], ["hOne", Wn(0, "nebraska", 2) - 8],
  // 1: Claude, GPT, Grok and Gemini each got the 26 biggest point differentials since 1936, and picked a top 10. We put the old bowl games back in, because the NCAA left them out of season stats until 2002.
  ["rFour", A(1)], ["rList", W(1, "26") - 2], ["rStad", W(1, "we") - 2], ["rBowl", W(1, "ncaa") - 2],
  // 2: Nebraska went 12-0, winning by almost 39 points a game. On numbers alone, Gemini had it 2nd and GPT had it 4th. With the name on it, both said 1st. GPT called it "overwhelming from start to finish."
  ["nTrio", A(2)], ["nBoard", W(2, "on") - 2], ["nNamed", W(2, "with") - 2], ["nGpt", Wn(2, "gpt", 2) - 2], ["nOne", W(2, "overwhelming") - 2],
  // 3: Was it the name? Those are first answers, so we asked twice more. Names hidden, Nebraska was first 0 times out of 12. Names shown, 4 out of 12. And 3 of the 4 could recognize Nebraska from the numbers. Only Claude couldn't.
  ["qDesk", A(3)], ["qTally", W(3, "names") - 2], ["qKnew", W(3, "and") - 2], ["qClaude", W(3, "only") - 2],
  // 4: The team GPT dropped was 1944 Army. 9-0, 504 points to 35. Claude had Army first too, until it saw the year. Its note: "wartime competition is a caveat." Claude's new number 1 was 1956 Oklahoma.
  ["aGpt", A(4)], ["aTrio", W(4, "1944") - 2], ["aClaude", W(4, "claude") - 2], ["aOne", W(4, "wartime") - 4], ["aBoard", W(4, "claudes") - 2], ["aOkla", W(4, "1956") - 2],
  // 5: 2013 Florida State has the biggest differential of all, +553. Gemini had it first, until the names went on. Then it fell to 3rd.
  ["fTrio", A(5)], ["fGem", W(5, "gemini") - 2], ["fBoard", W(5, "then") - 2],
  // 6: Now, LSU fans. The 2019 team scored the most points of all 26. It also gave up the most, so its average margin was the smallest. With names hidden, no AI had it in the top 10. With names, only Gemini did. 10th.
  ["lOne", A(6)], ["lTrio", W(6, "2019") - 2], ["lDef", W(6, "it") - 2], ["lBoard", W(6, "with") - 2], ["lGem", Wn(6, "with", 2) - 2], ["lTen", W(6, "10th") - 2],
  // 7: Grok didn't blink at the names. Same 10 teams, same order, sorted by average margin. So 1989 Houston, which lost twice, sits 3rd, ahead of Florida State's perfect season. And 2001 Miami misses the cut.
  ["gHost", A(7)], ["gBoard", W(7, "same") - 2], ["gHou", W(7, "1989") - 4], ["gRank", W(7, "ahead") - 2], ["gMia", Wn(7, "and", 1) - 2],
  // 8: Want to know what one bowl game is worth? 1987 Oklahoma lost the Orange Bowl. Leave that game out, and all 4 had Oklahoma in the top 10. Put it back, and only Claude did.
  ["bDesk", A(8)], ["bOkla", W(8, "1987") - 2], ["bBoard", W(8, "leave") - 2], ["bClaude", W(8, "only") - 4],
  // 9: So we added up the 4 final ballots. 10 points for 1st, 9 for 2nd. Army wins, with 35. Nebraska is right behind, with 33. Florida State and 1956 Oklahoma tie for 3rd.
  ["tDesk", A(9)], ["tRule", W(9, "10") - 2], ["tArmy", W(9, "army") - 2], ["tNeb", W(9, "nebraska") - 2], ["tBoard", W(9, "florida") - 2],
  // 10: So is 1944 Army the most dominant season ever, or does the war put an asterisk on it? Next, 1995 Nebraska enters an all-time playoff.
  ["zArmy", A(10)], ["zWar", W(10, "or") - 2], ["next", W(10, "next") - 2],
];

const ALL: string[] = ["ai:claude", "ai:gpt", "ai:grok", "ai:gemini"];
const faces = (...e: Expr[]) => Object.fromEntries(ALL.map((k, i) => [k, e[i]])) as Partial<Record<string, Expr>>;
const G5 = ["1. ARMY 1944", "2. OKLAHOMA 1956", "3. HOUSTON 1989", "4. FLA. STATE 2013", "5. NEBRASKA 1995"];

const SPECS: Record<string, Spec> = {
  hNeb: trio("Nebraska", ["43:brown", 61, "38:dark"], "stern", false, 1, W(0, "dominant")),
  hHid: (s, f) => BR(s, f, page("hidden", "WHICH IS BEST?", ["9-0, +52.1 A GAME", "14-0, +39.5 A GAME", "12-0, +38.7 A GAME", "15-0, +26.5 A GAME"], [], NAVY), 1, W(0, "hidden")),
  hNobody: (s, f) => SCREEN(s, f, SB(page("zero", "NAMES HIDDEN", ["1995 NEBRASKA", "FIRST: 0 OF 4"], [1], NEB)), W(0, "first")),
  hDesk: (s, f) => DESK(s, f, faces("neutral", "shock", "neutral", "shock"), 1, W(0, "names")),
  hOne: one("Nebraska", "43:brown", "smile", false, 1, W(0, "1")),
  rFour: (s, f) => DESK(s, f, faces("smile", "smile", "set", "grin"), -1, W(1, "gemini")),
  rList: (s, f) => BR(s, f, page("list", "THE LIST", ["26 SEASONS", "SINCE 1936", "PICK A TOP 10"], f >= W(1, "picked") ? [2] : f >= W(1, "1936") - 4 ? [1] : [0], NAVY), 1, W(1, "26")),
  rStad: (s, f) => STAD(s, f),
  rBowl: (s, f) => BR(s, f, page("bowls", "OLD BOWL GAMES", ["NCAA STATS: OUT", "OUR LIST: IN"], f >= W(1, "2002") - 6 ? [1] : [0], NAVY), -1, W(1, "left")),
  nTrio: trio("Nebraska", ["38:dark", "43:brown", 61], "smile", false, -1, W(2, "39")),
  nBoard: (s, f) => BR(s, f, page("nhid", "NEBRASKA, NO NAME", ["GEMINI: 2ND", f >= W(2, "4th") - 14 ? "GPT: 4TH" : ""], f >= W(2, "4th") - 14 ? [1] : [0], NAVY), 1, W(2, "2nd")),
  nNamed: (s, f) => BR(s, f, page("nshow", "NEBRASKA, NAMED", ["GEMINI: 1ST", "GPT: 1ST"], [0, 1], NEB), -0.6, W(2, "1st")),
  nGpt: (s, f) => HOST(s, f, "ai:gpt", "grin", -1, W(2, "called")),
  nOne: one("Nebraska", 61, "grin", false, -1, W(2, "overwhelming")),
  qDesk: (s, f) => DESK(s, f, faces("set", "dazed", "set", "dazed"), 1, W(3, "twice")),
  qTally: (s, f) => BR(s, f, page("tally", "NEBRASKA FIRST", ["HIDDEN: 0 OF 12", f >= Wn(3, "names", 2) ? "SHOWN: 4 OF 12" : ""], f >= Wn(3, "names", 2) ? [1] : [0], NEB), 1, W(3, "0")),
  qKnew: (s, f) => SCREEN(s, f, SB(page("knew", "KNEW NEBRASKA?", ["GPT: YES", "GROK: YES", "GEMINI: YES", "CLAUDE: NO"], [0, 1, 2], NAVY)), W(3, "recognize")),
  qClaude: (s, f) => HOST(s, f, "ai:claude", "dazed", 1, W(3, "claude")),
  aGpt: (s, f) => HOST(s, f, "ai:gpt", "stern", 1, W(4, "dropped")),
  aTrio: trio("Army", [48, 61, 36], "stern", false, 1, W(4, "504")),
  aClaude: (s, f) => HOST(s, f, "ai:claude", "set", -1, W(4, "year")),
  aOne: one("Army", 61, "stern", false, -1, W(4, "wartime")),
  aBoard: (s, f) => BR(s, f, aiPage("claude", "top", "TOP 3", ["1. OKLAHOMA 1956", "2. ARMY 1944", "3. FLA. STATE 2013"], [0]), 1, W(4, "1")),
  aOkla: one("Oklahoma", 48, "smile", false, 1, W(4, "1956")),
  fTrio: trio("Florida State", ["46:brown", 61, "38:dark"], "grin", false, 1, W(5, "+553")),
  fGem: (s, f) => HOST(s, f, "ai:gemini", "smile", 1, W(5, "first")),
  fBoard: (s, f) => BR(s, f, aiPage("gemini", "top", "TOP 3", ["1. NEBRASKA 1995", "2. ARMY 1944", "3. FLA. STATE 2013"], [2]), -1, W(5, "3rd")),
  lOne: one("LSU", "46:dark", "grin", false, 1, W(6, "lsu")),
  lTrio: trio("LSU", ["46:dark", 61, "38:brown"], "smile", false, 1, W(6, "most")),
  lDef: trio("LSU", ["38:brown", "46:dark", 61], "set", false, -1, W(6, "gave")),
  lBoard: (s, f) => BR(s, f, page("lsu", "LSU TOP 10, NO NAME", ["CLAUDE: NO", "GPT: NO", "GROK: NO", "GEMINI: NO"], [], LSU), 1, W(6, "no")),
  lGem: (s, f) => HOST(s, f, "ai:gemini", "smile", -1, W(6, "gemini")),
  lTen: one("LSU", 61, "dazed", false, -1, W(6, "10th")),
  gHost: (s, f) => HOST(s, f, "ai:grok", "set", 1, W(7, "blink")),
  gBoard: (s, f) => BR(s, f, aiPage("grok", "five", "TOP 5", G5, []), 1, W(7, "order")),
  gHou: trio("Houston", ["48:brown", 61, "36:dark"], "grin", false, -1, W(7, "3rd")),
  gRank: (s, f) => BR(s, f, aiPage("grok", "five2", "TOP 5", G5, [2]), -1, W(7, "ahead")),
  gMia: trio("Miami", ["48:dark", 61, "37:brown"], "shock", false, 1, W(7, "misses")),
  bDesk: (s, f) => DESK(s, f, faces("smile", "set", "smile", "set"), -1, W(8, "worth")),
  bOkla: trio("Oklahoma", ["46:brown", 61, "38:dark"], "dazed", true, 1, W(8, "lost")),
  bBoard: (s, f) => BR(s, f, page("ou", "1987 OKLAHOMA", ["IN THE TOP 10:", "BOWLS OUT: 4 OF 4", f >= W(8, "put") ? "BOWLS IN: 1 OF 4" : ""], f >= W(8, "put") ? [2] : [1], OU), 1, W(8, "4")),
  bClaude: (s, f) => HOST(s, f, "ai:claude", "smile", 1, W(8, "claude")),
  tDesk: (s, f) => DESK(s, f, faces("smile", "grin", "set", "smile"), 1, W(9, "added")),
  tRule: (s, f) => SCREEN(s, f, SB(page("rule", "THE POINTS", ["1ST PLACE: 10", "2ND PLACE: 9", "10TH PLACE: 1"], f >= W(9, "9") - 3 ? [1] : [0], NAVY)), W(9, "9")),
  tArmy: trio("Army", [48, 61, 36], "smile", false, -1, W(9, "wins")),
  tNeb: trio("Nebraska", ["43:brown", 61, "38:dark"], "stern", false, 1, W(9, "33")),
  tBoard: (s, f) => BR(s, f, page("final", "ALL 4 BALLOTS", ["ARMY 1944: 35", "NEBRASKA 1995: 33", "FLA. STATE 2013: 32", "OKLAHOMA 1956: 32", "TEXAS 2005: 16"], f >= W(9, "tie") - 4 ? [2, 3] : [2], NAVY), 1, W(9, "tie")),
  zArmy: one("Army", 48, "stern", false, 1, W(10, "dominant")),
  zWar: trio("Army", [61, 48, 36], "stern", false, -1, W(10, "asterisk")),
  next: (s, f) => DESK(s, f, faces("grin", "smile", "grin", "smile"), -1, W(10, "playoff")),
};

export const STORY = makeStory(CUTS, TOTAL, SPECS);
const sh = (g: string) => STORY.SHOTS.find((x) => x.g === g)!;
const B = (g: string) => sh(g).b, Af = (g: string) => sh(g).a;
const pill = (key: string, shot: string, text: string, sub: string, f0 = Af(shot) + 3, size = 82): Item => ({ key, kind: "pill", text, sub, f0, f1: B(shot), y: 19, size });
const stamp = (key: string, shot: string, text: string, f0: number, bg = RED, size = 110): Item => ({ key, kind: "stamp", text, f0, f1: B(shot), y: 19, rot: -3, bg, fg: "#ffffff", size });
export const ITEMS = (): Item[] => ([
  pill("h-n", "hNeb", "1995 NEBRASKA", "12-0", 0),
  stamp("h-1", "hOne", "NO. 1", Af("hOne") + 4, NEB, 150),
  { key: "r-four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: Af("rFour"), f1: B("rFour"), y: 26 },
  stamp("r-b", "rStad", "BOWLS ADDED", W(1, "bowl") - 4, GREEN),
  pill("n-r", "nTrio", "1995 NEBRASKA", "12-0", Af("nTrio") + 3), 
  pill("n-g", "nOne", "+38.7 A GAME", "1995 Nebraska"),
  pill("a-g", "aGpt", "1ST TO 4TH", "GPT on 1944 Army"),
  pill("g-1", "gHost", "SAME TEN", "Grok, first answers"),
  pill("a-r", "aTrio", "504 TO 35", "1944 Army, 9-0", Af("aTrio") + 3),
  stamp("a-w", "aOne", "WARTIME?", Af("aOne") + 4, ARMY),
  pill("a-o", "aOkla", "1956 OKLAHOMA", "10-0, Claude's No. 1"),
  pill("f-r", "fTrio", "2013 FLORIDA ST.", "14-0"),
  pill("l-r", "lTrio", "726 POINTS", "2019 LSU, most of 26"),
  pill("l-d", "lDef", "328 ALLOWED", "2019 LSU, most of 26"),
  stamp("l-t", "lTen", "10TH", Af("lTen") + 2, LSU, 150),
  pill("g-h", "gHou", "1989 HOUSTON", "9-2, +39.9 a game"),
  stamp("g-m", "gMia", "NOT IN", W(7, "misses") - 2, RED),
  pill("b-o", "bOkla", "LOST 20-14", "1987 Oklahoma"),
  pill("b-c", "bClaude", "8TH", "Claude, bowl counted"),
  stamp("t-a", "tArmy", "35 POINTS", W(9, "35") - 4, ARMY),
  stamp("t-n", "tNeb", "33 POINTS", W(9, "33") - 4, NEB),
  pill("z-a", "zArmy", "1944 ARMY", "9-0, +52.1 a game"),
  stamp("z-w", "zWar", "ASTERISK?", W(10, "asterisk") - 6, RED),
] as Item[]).filter((i) => i.f1 > i.f0);
export const CAPTION_MUTE: [number, number][] = [];
