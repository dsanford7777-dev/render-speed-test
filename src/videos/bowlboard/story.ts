// BowlBoard: written by experiments/cfp/bowlboard_video.py from the real results and run bowl-picks-1 (do not edit by
// hand; run the script again). Entries: experiments/cfp/bowls-2026/picks.json (run bowl-picks-1, fixed before the first bowl); results: bowls-2026/results.json (two sources per result in bowls-2026/sources/results-sources.md); records: season-2026/teams.csv.
// The shots are on the shared football set (pickskit); the board pages hold the AIs' official picks and the real results.
// Every sentence and its source: claims.md.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, Item, Spec } from "../pickskit/kit";
import { shotsFor, page, seeds, on, beat, aside, NAVY, DARKB, GREEN, RED, TOWN } from "../pickskit/scorecard";

const VIDEO = "BowlBoard";
const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
const { bd, hc, two, ai, four, wide } = shotsFor(VIDEO);
void W; void on; void beat; void seeds; void aside; void NAVY; void DARKB; void GREEN; void RED; void TOWN; void hc; void two; void ai; void four; void wide; void bd;

const stand = (hi: number[] = []) => page("bowlboard_stand", "RIGHT OUT OF 21", ["CLAUDE: 13", "GEMINI: 13", "GPT: 12", "BETTER RECORD: 12", "GROK: 9"], hi, NAVY);
const duel = (hi: number[] = []) => page("bowlboard_duel", "AFTER 21 BOWLS", ["THE RULE: 12", "GROK: 9"], hi, DARKB);
const kept = (hi: number[] = []) => page("bowlboard_kept", "IF GROK KEPT THE RULE", ["THE RULE: 12", "GROK: 12"], hi, DARKB);
const rule = (hi: number[] = []) => page("bowlboard_rule", "THE RULE", ["BETTER RECORD WINS", "TIED? BIGGER MARGIN"], hi, GREEN);
const dev = (hi: number[] = []) => page("bowlboard_dev", "GROK BROKE THE RULE", ["LIBERTY: LOST", "CENTRAL MICHIGAN: LOST", "MINNESOTA: LOST"], hi, RED);
const sure = (hi: number[] = []) => page("bowlboard_sure", "GROK'S 2 SUREST PICKS", ["1. TOLEDO (11-2)", "2. UTSA (11-2)"], hi, DARKB);
const fool = (hi: number[] = []) => page("bowlboard_fool", "NO AI PICKED THESE", ["FRESNO STATE 38-7", "UCONN 42-17", "ILLINOIS 35-14", "STANFORD 50-35", "LOUISIANA 31-25"], hi, RED);

const CUTS: [string, number][] = [
  // 0.0: 4 AI models picked every bowl game outside the playoff, before the first kickoff.
  ["s0p0", 0],
  // 0.1: 21 are done.
  ["s0p1", Wn(0, "21", 1) - 2],
  // 0.2: And Grok is losing to a rule a 10-year-old could use:
  ["s0p2", Wn(0, "grok", 1) - 2],
  // 0.3: take the team with the better record.
  ["s0p3", Wn(0, "take", 1) - 2],
  // 1.0: Claude, GPT, Grok and Gemini all got the same thing: this season's scores, and no betting lines.
  ["s1p0", A(1)],
  // 1.1: 1 point for every winner.
  ["s1p1", Wn(1, "point", 1) - 2],
  // 1.2: Next to them, we scored the rule. Better record wins. Same record? Bigger scoring margin wins.
  ["s1p2", Wn(1, "next", 1) - 2],
  // 2.0: The rule has 12 right. Grok has 9.
  ["s2p0", A(2)],
  // 2.1: Here's the strange part. Grok said it weighed team records most heavily.
  ["s2p1", Wn(2, "heres", 1) - 2],
  // 2.2: In 18 of the 21 games, it made the exact pick the rule made.
  ["s2p2", Wn(2, "in", 1) - 2],
  // 2.3: 3 times, it broke away. Liberty. Central Michigan. Minnesota.
  ["s2p3", Wn(2, "times", 1) - 2],
  // 2.4: All 3 lost.
  ["s2p4", Wn(2, "all", 1) - 2],
  // 2.5: Stick to the rule, and Grok has 12 too.
  ["s2p5", Wn(2, "stick", 1) - 2],
  // 3.0: Each AI also ranked its picks, surest first.
  ["s3p0", A(3)],
  // 3.1: Grok's top 2 were Toledo and UTSA, both 11-2.
  ["s3p1", Wn(3, "groks", 1) - 2],
  // 3.2: Toledo lost to Georgia Southern, 21-13.
  ["s3p2", Wn(3, "toledo", 2) - 2],
  // 3.3: UTSA lost to Air Force, 31-7.
  ["s3p3", Wn(3, "utsa", 2) - 2],
  // 4.0: The others saw those coming.
  ["s4p0", A(4)],
  // 4.1: Georgia Southern was the upset special for GPT and Gemini.
  ["s4p1", Wn(4, "georgia", 1) - 2],
  // 4.2: Gemini's reason: it played a much tougher schedule.
  ["s4p2", Wn(4, "geminis", 1) - 2],
  // 4.3: And only Claude had Air Force. It looked past the records, at the scoring margin.
  ["s4p3", Wn(4, "and", 2) - 2],
  // 5.0: But 5 games fooled all 4 AI models, and the rule too.
  ["s5p0", A(5)],
  // 5.1: North Carolina and Illinois were both 6-6, and they played in Charlotte.
  ["s5p1", Wn(5, "north", 1) - 2],
  // 5.2: Every AI took North Carolina.
  ["s5p2", Wn(5, "every", 1) - 2],
  // 5.3: Illinois won by 21.
  ["s5p3", Wn(5, "illinois", 2) - 2],
  // 5.4: They all had South Alabama, too. Fresno State won by 31.
  ["s5p4", Wn(5, "south", 1) - 2],
  // 6.0: So here's the board. Grok, 9. GPT, 12, tied with the rule.
  ["s6p0", A(6)],
  // 6.1: Claude and Gemini, 13.
  ["s6p1", Wn(6, "claude", 1) - 2],
  // 6.2: 1 game better than the 10-year-old.
  ["s6p2", Wn(6, "1", 1) - 2],
  // 6.3: Claude is first on the tiebreaker,
  ["s6p3", Wn(6, "claude", 2) - 2],
  // 6.4: because on Saturday night it was the only one that had UCF over Minnesota.
  ["s6p4", Wn(6, "saturday", 1) - 2],
  // 7.0: 15 bowls are left, through Jan. 2.
  ["s7p0", A(7)],
  // 7.1: Would you trust an AI, or just take the better record?
  ["s7p1", Wn(7, "would", 1) - 2],
  // 7.2: Next, 4 AI models build the same country.
  ["s7p2", Wn(7, "next", 1) - 2],
];
const SPECS: Record<string, Spec> = {
  // 4 AI models picked every bowl game outside the playoff, before the first kickoff.
  s0p0: (s, f) => { const K = Wn(0, "4", 1); void K; return four(s, f, { grok: "smile", gpt: "grin" }, 1, K); },
  // 21 are done.
  s0p1: (s, f) => { const K = Wn(0, "21", 1); void K; return two(s, f, ["UCF", "grin"], ["Minnesota", "dazed"], -1, K); },
  // And Grok is losing to a rule a 10-year-old could use:
  s0p2: (s, f) => { const K = Wn(0, "grok", 1); void K; return ai(s, f, "grok", "dazed", 1, K); },
  // take the team with the better record.
  s0p3: (s, f) => { const K = Wn(0, "take", 1); void K; return bd(s, f, rule([0]), -1, K, ["Fresno State", "South Alabama"]); },
  // Claude, GPT, Grok and Gemini all got the same thing: this season's scores, and no betting lines.
  s1p0: (s, f) => { const K = Wn(1, "claude", 1); void K; return four(s, f, {}, -1, K); },
  // 1 point for every winner.
  s1p1: (s, f) => { const K = Wn(1, "point", 1); void K; return two(s, f, ["Alabama", "set"], ["Cincinnati", "set"], 1, K); },
  // Next to them, we scored the rule. Better record wins. Same record? Bigger scoring margin wins.
  s1p2: (s, f) => { const K = Wn(1, "next", 1); void K; return bd(s, f, rule(f >= Wn(1, "same", 2) ? [1] : [0]), -1, K, ["Fresno State", "South Alabama"]); },
  // The rule has 12 right. Grok has 9.
  s2p0: (s, f) => { const K = Wn(2, "the", 1); void K; return bd(s, f, duel(f >= Wn(2, "grok", 1) ? [1] : [0]), 1, K, ["Fresno State", "South Alabama"]); },
  // Here's the strange part. Grok said it weighed team records most heavily.
  s2p1: (s, f) => { const K = Wn(2, "heres", 1); void K; return ai(s, f, "grok", "set", -1, K); },
  // In 18 of the 21 games, it made the exact pick the rule made.
  s2p2: (s, f) => { const K = Wn(2, "in", 1); void K; return bd(s, f, rule([0, 1]), 1, K, ["App State", "Middle Tennessee"]); },
  // 3 times, it broke away. Liberty. Central Michigan. Minnesota.
  s2p3: (s, f) => { const K = Wn(2, "times", 1); void K; return bd(s, f, dev(f >= Wn(2, "minnesota", 1) ? [2] : f >= Wn(2, "central", 1) ? [1] : f >= Wn(2, "liberty", 1) ? [0] : []), -1, K, ["Marshall", "Central Michigan"]); },
  // All 3 lost.
  s2p4: (s, f) => { const K = Wn(2, "all", 1); void K; return ai(s, f, "grok", "dazed", 1, K); },
  // Stick to the rule, and Grok has 12 too.
  s2p5: (s, f) => { const K = Wn(2, "stick", 1); void K; return bd(s, f, kept([1]), -1, K, ["Fresno State", "South Alabama"]); },
  // Each AI also ranked its picks, surest first.
  s3p0: (s, f) => { const K = Wn(3, "each", 1); void K; return four(s, f, { grok: "smile" }, -1, K); },
  // Grok's top 2 were Toledo and UTSA, both 11-2.
  s3p1: (s, f) => { const K = Wn(3, "groks", 1); void K; return bd(s, f, sure(f >= Wn(3, "utsa", 1) ? [1] : f >= Wn(3, "toledo", 1) ? [0] : []), 1, K, ["Toledo", "Georgia Southern"]); },
  // Toledo lost to Georgia Southern, 21-13.
  s3p2: (s, f) => { const K = Wn(3, "toledo", 2); void K; return hc(s, f, "Georgia Southern", "Toledo", "grin", -1, K); },
  // UTSA lost to Air Force, 31-7.
  s3p3: (s, f) => { const K = Wn(3, "utsa", 2); void K; return hc(s, f, "Air Force", "UTSA", "grin", 1, K); },
  // The others saw those coming.
  s4p0: (s, f) => { const K = Wn(4, "the", 1); void K; return four(s, f, { claude: "grin", gpt: "grin", gemini: "grin", grok: "dazed" }, 1, K); },
  // Georgia Southern was the upset special for GPT and Gemini.
  s4p1: (s, f) => { const K = Wn(4, "georgia", 1); void K; return two(s, f, ["Georgia Southern", "grin"], ["Toledo", "dazed"], 1, K); },
  // Gemini's reason: it played a much tougher schedule.
  s4p2: (s, f) => { const K = Wn(4, "geminis", 1); void K; return ai(s, f, "gemini", "grin", -1, K, ["Georgia Southern", "Toledo"]); },
  // And only Claude had Air Force. It looked past the records, at the scoring margin.
  s4p3: (s, f) => { const K = Wn(4, "and", 2); void K; return ai(s, f, "claude", "grin", 1, K, ["Air Force", "UTSA"]); },
  // But 5 games fooled all 4 AI models, and the rule too.
  s5p0: (s, f) => { const K = Wn(5, "but", 1); void K; return bd(s, f, fool(), -1, K, ["Illinois", "North Carolina"]); },
  // North Carolina and Illinois were both 6-6, and they played in Charlotte.
  s5p1: (s, f) => { const K = Wn(5, "north", 1); void K; return two(s, f, ["North Carolina", "set"], ["Illinois", "set"], 1, K); },
  // Every AI took North Carolina.
  s5p2: (s, f) => { const K = Wn(5, "every", 1); void K; return four(s, f, { claude: "smile", gpt: "smile", grok: "smile", gemini: "smile" }, -1, K); },
  // Illinois won by 21.
  s5p3: (s, f) => { const K = Wn(5, "illinois", 2); void K; return hc(s, f, "Illinois", "North Carolina", "grin", 1, K); },
  // They all had South Alabama, too. Fresno State won by 31.
  s5p4: (s, f) => { const K = Wn(5, "south", 1); void K; return hc(s, f, "Fresno State", "South Alabama", "grin", -1, K); },
  // So here's the board. Grok, 9. GPT, 12, tied with the rule.
  s6p0: (s, f) => { const K = Wn(6, "so", 1); void K; return bd(s, f, stand(f >= Wn(6, "gpt", 1) ? [2, 3] : f >= Wn(6, "grok", 1) ? [4] : []), 1, K, ["Fresno State", "South Alabama"]); },
  // Claude and Gemini, 13.
  s6p1: (s, f) => { const K = Wn(6, "claude", 1); void K; return bd(s, f, stand([0, 1]), -1, K, ["Fresno State", "South Alabama"]); },
  // 1 game better than the 10-year-old.
  s6p2: (s, f) => { const K = Wn(6, "1", 1); void K; return four(s, f, { claude: "grin", gemini: "grin", grok: "dazed" }, 1, K); },
  // Claude is first on the tiebreaker,
  s6p3: (s, f) => { const K = Wn(6, "claude", 2); void K; return ai(s, f, "claude", "grin", -1, K); },
  // because on Saturday night it was the only one that had UCF over Minnesota.
  s6p4: (s, f) => { const K = Wn(6, "saturday", 1); void K; return hc(s, f, "UCF", "Minnesota", "grin", 1, K); },
  // 15 bowls are left, through Jan. 2.
  s7p0: (s, f) => { const K = Wn(7, "15", 1); void K; return bd(s, f, stand(), 1, K, ["Fresno State", "South Alabama"]); },
  // Would you trust an AI, or just take the better record?
  s7p1: (s, f) => { const K = Wn(7, "would", 1); void K; return four(s, f, { claude: "smile", gpt: "grin", grok: "dazed", gemini: "grin" }, -1, K); },
  // Next, 4 AI models build the same country.
  s7p2: (s, f) => { const K = Wn(7, "next", 1); void K; return aside(four(s, f, { claude: "smile", gpt: "grin", grok: "smile", gemini: "grin" }, 1, K), 0.3); },
};
export const STORY = makeStory(CUTS, TOTAL, SPECS);
const B = (g: string) => STORY.SHOTS.find((x) => x.g === g)!.b;
export const ITEMS = (): Item[] => ([
  { key: "s0p2-i", kind: "tag", text: "GROK 4.7", y: 18.2, bg: "#22222a", f0: Wn(0, "grok", 1), f1: B("s0p2") },
  { key: "s2p1-i", kind: "tag", text: "GROK 4.7", y: 18.2, bg: "#22222a", f0: Wn(2, "heres", 1), f1: B("s2p1") },
  { key: "s3p2-i", kind: "pill", text: "21-13", sub: "Final: Georgia Southern", y: 24.5, size: 104, f0: Wn(3, "toledo", 2), f1: B("s3p2") },
  { key: "s3p3-i", kind: "pill", text: "31-7", sub: "Final: Air Force", y: 24.5, size: 104, f0: Wn(3, "utsa", 2), f1: B("s3p3") },
  { key: "s4p2-i", kind: "tag", text: "GEMINI 4 HYDROGEN", y: 18.2, bg: "#3f7fe8", f0: Wn(4, "geminis", 1), f1: B("s4p2") },
  { key: "s4p3-i", kind: "tag", text: "CLAUDE HAIKU 5.5", y: 18.2, bg: "#d97745", f0: Wn(4, "and", 2), f1: B("s4p3") },
  { key: "s5p3-i", kind: "pill", text: "35-14", sub: "Final: Illinois", y: 24.5, size: 104, f0: Wn(5, "illinois", 2), f1: B("s5p3") },
  { key: "s5p4-i", kind: "pill", text: "38-7", sub: "Final: Fresno State", y: 24.5, size: 104, f0: Wn(5, "south", 1), f1: B("s5p4") },
  { key: "s6p3-i", kind: "tag", text: "CLAUDE HAIKU 5.5", y: 18.2, bg: "#d97745", f0: Wn(6, "claude", 2), f1: B("s6p3") },
  { key: "s6p4-i", kind: "pill", text: "24-3", sub: "Final: UCF", y: 24.5, size: 104, f0: Wn(6, "saturday", 1), f1: B("s6p4") },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.size }));
/** caption words left out where a label says them: [first frame, end frame) */
export const CAPTION_MUTE: [number, number][] = [];
