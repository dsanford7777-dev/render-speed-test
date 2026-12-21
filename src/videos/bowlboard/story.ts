// BowlBoard: written by experiments/cfp/bowlboard_video.py from the real results and run bowl-picks-1 (do not edit by
// hand; run the script again). TEST RESULTS from /tmp/test-results.json. Entries: experiments/cfp/bowls-2026/picks.json (run bowl-picks-1, fixed before the first bowl); results: bowls-2026/results.json (two sources per result in bowls-2026/sources/results-sources.md); records: season-2026/teams.csv.
// The shots are on the shared football set (pickskit); the board pages hold the AIs' official picks and the real results.
// Every sentence and its source: claims.md.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, Item, Spec } from "../pickskit/kit";
import { shotsFor, page, seeds, on, beat, aside, NAVY, DARKB, GREEN, RED, TOWN } from "../pickskit/scorecard";

const VIDEO = "BowlBoard";
const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
const { bd, hc, two, ai, four, wide } = shotsFor(VIDEO);
void W; void on; void beat; void seeds; void aside; void NAVY; void DARKB; void GREEN; void RED; void TOWN; void hc; void two; void ai; void four; void wide; void bd;

const stand = (hi: number[] = []) => page("bowlboard_stand", "AFTER 21 BOWLS", ["GROK: 14-7", "GEMINI: 14-7", "GPT: 13-8", "CLAUDE: 12-9", "BETTER RECORD: 15-6"], hi, NAVY);
const fool = (hi: number[] = []) => page("bowlboard_fool", "NO A.I. HAD THESE", ["FRESNO STATE 38-7 SOUTH ALABAMA", "MIDDLE TENNESSEE 41-12 APP STATE", "UCONN 42-17 FLORIDA ATLANTIC", "ARIZONA STATE 39-18 WASHINGTON"], hi, RED);
const rules = (hi: number[] = []) => page("bowlboard_rules", "THE RULES", ["1 POINT PER WINNER", "TIE: CONFIDENCE POINTS", "VS. THE BETTER RECORD"], hi, DARKB);
const ups = (hi: number[] = []) => page("bowlboard_ups", "UPSET SPECIALS", ["CLAUDE: CENTRAL MICHIGAN \u2717", "GPT: GEORGIA SOUTHERN \u2717", "GROK: JACKSONVILLE STATE \u2713", "GEMINI: GEORGIA SOUTHERN \u2717"], hi, DARKB);

const CUTS: [string, number][] = [
  // 0.0: 21 bowl games are done.
  ["s0p0", 0],
  // 0.1: 4 AIs picked all 36 before the first kickoff.
  ["s0p1", Wn(0, "4", 1) - 2],
  // 0.2: 4 games fooled all 4.
  ["s0p2", Wn(0, "fooled", 1) - 2],
  // 0.3: And Grok is on top.
  ["s0p3", Wn(0, "on", 1) - 2],
  // 1.0: The rules: 1 point for every winner it got right.
  ["s1p0", A(1)],
  // 1.1: Each AI also ranked its picks from most sure to least. That breaks ties.
  ["s1p1", Wn(1, "also", 1) - 2],
  // 1.2: And we score one more player: just take the team with the better record.
  ["s1p2", Wn(1, "and", 1) - 2],
  // 2.0: First, the games nobody saw coming.
  ["s2p0", A(2)],
  // 2.1: Fresno State beat South Alabama, 38-7.
  ["s2p1", Wn(2, "beat", 1) - 2],
  // 2.2: Then Middle Tennessee beat App State, 41-12.
  ["s2p2", Wn(2, "beat", 2) - 2],
  // 2.3: And UConn beat Florida Atlantic, 42-17.
  ["s2p3", Wn(2, "beat", 3) - 2],
  // 2.4: All 4 AIs had the other team, every time.
  ["s2p4", Wn(2, "all", 1) - 2],
  // 2.5: Plus 1 more on the board.
  ["s2p5", Wn(2, "plus", 1) - 2],
  // 3.0: Each AI also called one upset special.
  ["s3p0", A(3)],
  // 3.1: Claude: Central Michigan over Marshall. Marshall won.
  ["s3p1", Wn(3, "claude", 1) - 2],
  // 3.2: GPT: Georgia Southern over Toledo. Toledo won.
  ["s3p2", Wn(3, "gpt", 1) - 2],
  // 3.3: Grok: Jacksonville State over Louisiana. It happened, 39-16.
  ["s3p3", Wn(3, "grok", 1) - 2],
  // 3.4: Gemini: Georgia Southern over Toledo. Toledo won.
  ["s3p4", Wn(3, "gemini", 1) - 2],
  // 4.0: So, after 21 bowls:
  ["s4p0", A(4)],
  // 4.1: Grok and Gemini are tied at 14 right out of 21.
  ["s4p1", Wn(4, "grok", 1) - 2],
  // 4.2: The tiebreaker is confidence points, and Grok has more, so it's in first.
  ["s4p2", Wn(4, "the", 1) - 2],
  // 4.3: GPT has 13.
  ["s4p3", Wn(4, "gpt", 1) - 2],
  // 4.4: Claude has 12.
  ["s4p4", Wn(4, "claude", 1) - 2],
  // 4.5: And just picking the team with the better record? 15.
  ["s4p5", Wn(4, "and", 3) - 2],
  // 4.6: That beats all 4 AIs.
  ["s4p6", Wn(4, "that", 1) - 2],
  // 5.0: 15 bowls to go, starting with the Military Bowl, Dec. 28.
  ["s5p0", A(5)],
  // 5.1: We'll post the final leaderboard after the last one, Jan. 2.
  ["s5p1", Wn(5, "well", 1) - 2],
  // 5.2: Who do you think finishes first?
  ["s5p2", Wn(5, "who", 1) - 2],
];
const SPECS: Record<string, Spec> = {
  // 21 bowl games are done.
  s0p0: (s, f) => { const K = Wn(0, "21", 1); void K; return wide(s, f, stand(), ["Tulsa", "Kennesaw State"]); },
  // 4 AIs picked all 36 before the first kickoff.
  s0p1: (s, f) => { const K = Wn(0, "4", 1); void K; return four(s, f, { gpt: "grin" }, 1, K); },
  // 4 games fooled all 4.
  s0p2: (s, f) => { const K = Wn(0, "fooled", 1); void K; return bd(s, f, fool(), -1, K, ["Fresno State", "South Alabama"]); },
  // And Grok is on top.
  s0p3: (s, f) => { const K = Wn(0, "on", 1); void K; return ai(s, f, "grok", "grin", 1, K); },
  // The rules: 1 point for every winner it got right.
  s1p0: (s, f) => { const K = Wn(1, "the", 1); void K; return bd(s, f, rules([0]), -1, K, ["Fresno State", "South Alabama"]); },
  // Each AI also ranked its picks from most sure to least. That breaks ties.
  s1p1: (s, f) => { const K = Wn(1, "also", 1); void K; return bd(s, f, rules([0, 1]), 1, K, ["Fresno State", "South Alabama"]); },
  // And we score one more player: just take the team with the better record.
  s1p2: (s, f) => { const K = Wn(1, "and", 1); void K; return bd(s, f, rules([0, 1, 2]), -1, K, ["Fresno State", "South Alabama"]); },
  // First, the games nobody saw coming.
  s2p0: (s, f) => { const K = Wn(2, "nobody", 1); void K; return bd(s, f, fool(), 1, K, ["Fresno State", "South Alabama"]); },
  // Fresno State beat South Alabama, 38-7.
  s2p1: (s, f) => { const K = Wn(2, "beat", 1); void K; return hc(s, f, "Fresno State", "South Alabama", "grin", -1, K); },
  // Then Middle Tennessee beat App State, 41-12.
  s2p2: (s, f) => { const K = Wn(2, "beat", 2); void K; return hc(s, f, "Middle Tennessee", "App State", "grin", 1, K); },
  // And UConn beat Florida Atlantic, 42-17.
  s2p3: (s, f) => { const K = Wn(2, "beat", 3); void K; return hc(s, f, "UConn", "Florida Atlantic", "grin", -1, K); },
  // All 4 AIs had the other team, every time.
  s2p4: (s, f) => { const K = Wn(2, "all", 1); void K; return four(s, f, { claude: "dazed", gpt: "dazed", grok: "dazed", gemini: "dazed" }, 1, K); },
  // Plus 1 more on the board.
  s2p5: (s, f) => { const K = Wn(2, "plus", 1); void K; return bd(s, f, fool([3]), -1, K, ["Fresno State", "South Alabama"]); },
  // Each AI also called one upset special.
  s3p0: (s, f) => { const K = Wn(3, "upset", 1); void K; return bd(s, f, ups(), 1, K, ["Fresno State", "South Alabama"]); },
  // Claude: Central Michigan over Marshall. Marshall won.
  s3p1: (s, f) => { const K = Wn(3, "claude", 1); void K; return ai(s, f, "claude", "dazed", 1, K, ["Central Michigan", "Marshall"]); },
  // GPT: Georgia Southern over Toledo. Toledo won.
  s3p2: (s, f) => { const K = Wn(3, "gpt", 1); void K; return ai(s, f, "gpt", "dazed", -1, K, ["Georgia Southern", "Toledo"]); },
  // Grok: Jacksonville State over Louisiana. It happened, 39-16.
  s3p3: (s, f) => { const K = Wn(3, "grok", 1); void K; return ai(s, f, "grok", "grin", 1, K, ["Jacksonville State", "Louisiana"]); },
  // Gemini: Georgia Southern over Toledo. Toledo won.
  s3p4: (s, f) => { const K = Wn(3, "gemini", 1); void K; return ai(s, f, "gemini", "dazed", -1, K, ["Georgia Southern", "Toledo"]); },
  // So, after 21 bowls:
  s4p0: (s, f) => { const K = Wn(4, "so", 1); void K; return four(s, f, {}, -1, K); },
  // Grok and Gemini are tied at 14 right out of 21.
  s4p1: (s, f) => { const K = Wn(4, "grok", 1); void K; return bd(s, f, stand([0, 1]), 1, K, ["Fresno State", "South Alabama"]); },
  // The tiebreaker is confidence points, and Grok has more, so it's in first.
  s4p2: (s, f) => { const K = Wn(4, "the", 1); void K; return bd(s, f, stand([0]), -1, K, ["Fresno State", "South Alabama"]); },
  // GPT has 13.
  s4p3: (s, f) => { const K = Wn(4, "gpt", 1); void K; return bd(s, f, stand([2]), 1, K, ["Fresno State", "South Alabama"]); },
  // Claude has 12.
  s4p4: (s, f) => { const K = Wn(4, "claude", 1); void K; return bd(s, f, stand([3]), -1, K, ["Fresno State", "South Alabama"]); },
  // And just picking the team with the better record? 15.
  s4p5: (s, f) => { const K = Wn(4, "and", 3); void K; return bd(s, f, stand([4]), 1, K, ["Fresno State", "South Alabama"]); },
  // That beats all 4 AIs.
  s4p6: (s, f) => { const K = Wn(4, "that", 1); void K; return bd(s, f, stand([0, 1, 2, 3, 4]), -1, K, ["Fresno State", "South Alabama"]); },
  // 15 bowls to go, starting with the Military Bowl, Dec. 28.
  s5p0: (s, f) => { const K = Wn(5, "15", 1); void K; return two(s, f, ["Army", "set"], ["Virginia Tech", "set"], 1, K); },
  // We'll post the final leaderboard after the last one, Jan. 2.
  s5p1: (s, f) => { const K = Wn(5, "well", 1); void K; return four(s, f, { claude: "smile", gpt: "grin" }, -1, K); },
  // Who do you think finishes first?
  s5p2: (s, f) => { const K = Wn(5, "who", 1); void K; return aside(four(s, f, { claude: "smile", gpt: "grin", grok: "smile", gemini: "grin" }, 1, K), 0.3); },
};
export const STORY = makeStory(CUTS, TOTAL, SPECS);
const B = (g: string) => STORY.SHOTS.find((x) => x.g === g)!.b;
export const ITEMS = (): Item[] => ([
  { key: "s0p3-i", kind: "tag", text: "GROK 4.7", y: 18.2, bg: "#22222a", f0: Wn(0, "on", 1), f1: B("s0p3") },
  { key: "s2p1-i", kind: "pill", text: "38-7", sub: "Final: Fresno State", y: 24.5, size: 104, f0: Wn(2, "beat", 1), f1: B("s2p1") },
  { key: "s2p2-i", kind: "pill", text: "41-12", sub: "Final: Middle Tennessee", y: 24.5, size: 104, f0: Wn(2, "beat", 2), f1: B("s2p2") },
  { key: "s2p3-i", kind: "pill", text: "42-17", sub: "Final: UConn", y: 24.5, size: 104, f0: Wn(2, "beat", 3), f1: B("s2p3") },
  { key: "s3p1-i", kind: "tag", text: "CLAUDE HAIKU 5.5", y: 18.2, bg: "#d97745", f0: Wn(3, "claude", 1), f1: B("s3p1") },
  { key: "s3p2-i", kind: "tag", text: "GPT-6.1 TERRA", y: 18.2, bg: "#12a37f", f0: Wn(3, "gpt", 1), f1: B("s3p2") },
  { key: "s3p3-i", kind: "tag", text: "GROK 4.7", y: 18.2, bg: "#22222a", f0: Wn(3, "grok", 1), f1: B("s3p3") },
  { key: "s3p4-i", kind: "tag", text: "GEMINI 4 HYDROGEN", y: 18.2, bg: "#3f7fe8", f0: Wn(3, "gemini", 1), f1: B("s3p4") },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.size }));
/** caption words left out where a label says them: [first frame, end frame) */
export const CAPTION_MUTE: [number, number][] = [];
