// R1Card: written by experiments/cfp/scorecard_video.py from the real results and run cfp-picks-1 (do not edit by
// hand; run the script again). TEST RESULTS from /tmp/sc/r_ind.json
// The shots are on the shared football set (pickskit); the board pages hold the AIs' official picks and the real results.
// Every sentence and its source: claims.md.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, Item, Spec } from "../pickskit/kit";
import { shotsFor, page, seeds, on, beat, aside, NAVY, DARKB, GREEN, RED, TOWN } from "../pickskit/scorecard";

const VIDEO = "R1Card";
const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
const { bd, hc, two, ai, four, wide } = shotsFor(VIDEO);
void W; void on; void beat; void seeds; void aside; void NAVY; void DARKB; void GREEN; void RED; void TOWN; void hc; void two; void ai; void four; void wide; void bd;

const res = (hi: number[] = []) => page("r1card_res", "ROUND 1 RESULTS", ["INDIANA 27, BYU 24", "TENNESSEE 24, IOWA 10", "BOISE STATE 28, TEXAS 27", "MIAMI 35, TEXAS TECH 30"], hi, NAVY);
const rules = (hi: number[] = []) => page("r1card_rules", "THE RULES", ["TRY 1 = OFFICIAL", "1 POINT PER GAME", "11 GAMES"], hi, DARKB);
const whoR18v9 = (hi: number[] = []) => page("r1card_whoR18v9", "INDIANA AT BYU", ["CLAUDE: INDIANA 27-24", "GPT: BYU 27-24", "GROK: BYU 27-24", "GEMINI: BYU 27-23"], hi, NAVY);
const whoR16v11 = (hi: number[] = []) => page("r1card_whoR16v11", "IOWA AT TENNESSEE", ["CLAUDE: TENNESSEE 31-20", "GPT: TENNESSEE 24-17", "GROK: TENNESSEE 31-27", "GEMINI: TENNESSEE 24-16"], hi, NAVY);
const whoR15v12 = (hi: number[] = []) => page("r1card_whoR15v12", "BOISE STATE AT TEXAS", ["CLAUDE: TEXAS 31-21", "GPT: TEXAS 34-17", "GROK: TEXAS 35-28", "GEMINI: TEXAS 34-17"], hi, NAVY);
const whoR17v10 = (hi: number[] = []) => page("r1card_whoR17v10", "TEXAS TECH AT MIAMI", ["CLAUDE: MIAMI 34-27", "GPT: MIAMI 38-31", "GROK: MIAMI 34-31", "GEMINI: MIAMI 38-27"], hi, NAVY);
const stand = (hi: number[] = []) => page("r1card_stand", "AFTER ROUND 1", ["CLAUDE: 3 OF 4", "GPT: 2 OF 4", "GROK: 2 OF 4", "GEMINI: 2 OF 4"], hi, NAVY);
const champs = (hi: number[] = []) => page("r1card_champs", "CHAMPION PICKS", ["CLAUDE: GEORGIA", "GPT: GEORGIA", "GROK: UTAH", "GEMINI: GEORGIA"], hi, NAVY);

const CUTS: [string, number][] = [
  // 0.0: Round 1 of the College Football Playoff is over.
  ["s0p0", 0],
  // 0.1: 4 AIs picked every game before kickoff.
  ["s0p1", Wn(0, "4", 1) - 2],
  // 0.2: Only 1 of them picked Indiana.
  ["s0p2", Wn(0, "only", 1) - 2],
  // 0.3: And Indiana won.
  ["s0p3", Wn(0, "won", 1) - 2],
  // 0.4: 1 game fooled all 4.
  ["s0p4", Wn(0, "fooled", 1) - 2],
  // 1.0: The rules: each AI's first try is its official set of picks.
  ["s1p0", A(1)],
  // 1.1: 1 point for every game it gets right.
  ["s1p1", Wn(1, "point", 1) - 2],
  // 1.2: 11 games, 11 points.
  ["s1p2", Wn(1, "11", 1) - 2],
  // 2.0: Friday night, Indiana at BYU.
  ["s2p0", A(2)],
  // 2.1: Indiana won, 27-24.
  ["s2p1", Wn(2, "won", 1) - 2],
  // 2.2: Claude had Indiana. GPT, Grok and Gemini had BYU.
  ["s2p2", Wn(2, "claude", 1) - 2],
  // 2.3: Claude had the exact score.
  ["s2p3", Wn(2, "claude", 2) - 2],
  // 3.0: Saturday, Iowa at Tennessee.
  ["s3p0", A(3)],
  // 3.1: Tennessee won, 24-10.
  ["s3p1", Wn(3, "won", 1) - 2],
  // 3.2: All 4 AIs had Tennessee. 4 points.
  ["s3p2", Wn(3, "all", 1) - 2],
  // 3.3: Closest score: Gemini, with 24-16.
  ["s3p3", Wn(3, "closest", 1) - 2],
  // 4.0: Then, Boise State at Texas.
  ["s4p0", A(4)],
  // 4.1: Boise State won, 28-27.
  ["s4p1", Wn(4, "won", 1) - 2],
  // 4.2: All 4 AIs had Texas. Nobody gets the point.
  ["s4p2", Wn(4, "all", 1) - 2],
  // 5.0: And last, Texas Tech at Miami.
  ["s5p0", A(5)],
  // 5.1: Miami won, 35-30.
  ["s5p1", Wn(5, "won", 1) - 2],
  // 5.2: All 4 AIs had Miami. 4 points.
  ["s5p2", Wn(5, "all", 1) - 2],
  // 5.3: Closest score: Grok, with 34-31.
  ["s5p3", Wn(5, "closest", 1) - 2],
  // 6.0: After round 1:
  ["s6p0", A(6)],
  // 6.1: Claude leads with 3 of 4.
  ["s6p1", Wn(6, "claude", 1) - 2],
  // 6.2: GPT, Grok and Gemini have 2.
  ["s6p2", Wn(6, "gpt", 1) - 2],
  // 7.0: Every champion pick is still alive.
  ["s7p0", A(7)],
  // 7.1: Georgia for Claude, GPT and Gemini. Utah for Grok.
  ["s7p1", Wn(7, "georgia", 1) - 2],
  // 7.2: But GPT already lost a later pick. It had Texas winning the Rose Bowl.
  ["s7p2", Wn(7, "but", 1) - 2],
  // 8.0: Next, the quarterfinals.
  ["s8p0", A(8)],
  // 8.1: Dec. 30, the Fiesta Bowl: Utah against Miami.
  ["s8p1", Wn(8, "dec", 1) - 2],
  // 8.2: All 4 AIs have Utah.
  ["s8p2", Wn(8, "all", 1) - 2],
  // 8.3: So who are you taking?
  ["s8p3", Wn(8, "so", 1) - 2],
];
const SPECS: Record<string, Spec> = {
  // Round 1 of the College Football Playoff is over.
  s0p0: (s, f) => { const K = Wn(0, "round", 1); void K; return wide(s, f, res(), ["Indiana", "BYU"]); },
  // 4 AIs picked every game before kickoff.
  s0p1: (s, f) => { const K = Wn(0, "4", 1); void K; return four(s, f, { gpt: "grin" }, 1, K); },
  // Only 1 of them picked Indiana.
  s0p2: (s, f) => { const K = Wn(0, "only", 1); void K; return ai(s, f, "claude", "grin", 1, K, ["Indiana", "BYU"]); },
  // And Indiana won.
  s0p3: (s, f) => { const K = Wn(0, "won", 1); void K; return hc(s, f, "Indiana", "BYU", "grin", -1, K); },
  // 1 game fooled all 4.
  s0p4: (s, f) => { const K = Wn(0, "fooled", 1); void K; return bd(s, f, res([2]), 1, K); },
  // The rules: each AI's first try is its official set of picks.
  s1p0: (s, f) => { const K = Wn(1, "the", 1); void K; return bd(s, f, rules(on(f, K + 20, 0)), -1, K); },
  // 1 point for every game it gets right.
  s1p1: (s, f) => { const K = Wn(1, "point", 1); void K; return bd(s, f, rules([0, 1]), 1, K); },
  // 11 games, 11 points.
  s1p2: (s, f) => { const K = Wn(1, "11", 1); void K; return bd(s, f, rules([0, 1, 2]), -1, K); },
  // Friday night, Indiana at BYU.
  s2p0: (s, f) => { const K = Wn(2, "friday", 1); void K; return two(s, f, ["BYU", "set"], ["Indiana", "set"], 1, K); },
  // Indiana won, 27-24.
  s2p1: (s, f) => { const K = Wn(2, "won", 1); void K; return hc(s, f, "Indiana", "BYU", "grin", 1, K); },
  // Claude had Indiana. GPT, Grok and Gemini had BYU.
  s2p2: (s, f) => { const K = Wn(2, "claude", 1); void K; return bd(s, f, whoR18v9([0]), -1, K, ["Indiana", "BYU"]); },
  // Claude had the exact score.
  s2p3: (s, f) => { const K = Wn(2, "claude", 2); void K; return ai(s, f, "claude", "grin", 1, K, ["Indiana", "BYU"]); },
  // Saturday, Iowa at Tennessee.
  s3p0: (s, f) => { const K = Wn(3, "saturday", 1); void K; return two(s, f, ["Tennessee", "set"], ["Iowa", "set"], -1, K); },
  // Tennessee won, 24-10.
  s3p1: (s, f) => { const K = Wn(3, "won", 1); void K; return hc(s, f, "Tennessee", "Iowa", "grin", 1, K); },
  // All 4 AIs had Tennessee. 4 points.
  s3p2: (s, f) => { const K = Wn(3, "all", 1); void K; return bd(s, f, whoR16v11([0, 1, 2, 3]), -1, K, ["Tennessee", "Iowa"]); },
  // Closest score: Gemini, with 24-16.
  s3p3: (s, f) => { const K = Wn(3, "closest", 1); void K; return ai(s, f, "gemini", "grin", 1, K, ["Tennessee", "Iowa"]); },
  // Then, Boise State at Texas.
  s4p0: (s, f) => { const K = Wn(4, "then", 1); void K; return two(s, f, ["Texas", "set"], ["Boise State", "set"], 1, K); },
  // Boise State won, 28-27.
  s4p1: (s, f) => { const K = Wn(4, "won", 1); void K; return hc(s, f, "Boise State", "Texas", "grin", 1, K); },
  // All 4 AIs had Texas. Nobody gets the point.
  s4p2: (s, f) => { const K = Wn(4, "all", 1); void K; return bd(s, f, whoR15v12([]), -1, K, ["Boise State", "Texas"]); },
  // And last, Texas Tech at Miami.
  s5p0: (s, f) => { const K = Wn(5, "and", 1); void K; return two(s, f, ["Miami", "set"], ["Texas Tech", "set"], -1, K); },
  // Miami won, 35-30.
  s5p1: (s, f) => { const K = Wn(5, "won", 1); void K; return hc(s, f, "Miami", "Texas Tech", "grin", 1, K); },
  // All 4 AIs had Miami. 4 points.
  s5p2: (s, f) => { const K = Wn(5, "all", 1); void K; return bd(s, f, whoR17v10([0, 1, 2, 3]), -1, K, ["Miami", "Texas Tech"]); },
  // Closest score: Grok, with 34-31.
  s5p3: (s, f) => { const K = Wn(5, "closest", 1); void K; return ai(s, f, "grok", "grin", 1, K, ["Miami", "Texas Tech"]); },
  // After round 1:
  s6p0: (s, f) => { const K = Wn(6, "after", 1); void K; return four(s, f, {}, -1, K); },
  // Claude leads with 3 of 4.
  s6p1: (s, f) => { const K = Wn(6, "claude", 1); void K; return bd(s, f, stand([0]), 1, K); },
  // GPT, Grok and Gemini have 2.
  s6p2: (s, f) => { const K = Wn(6, "gpt", 1); void K; return bd(s, f, stand([1, 2, 3]), -1, K); },
  // Every champion pick is still alive.
  s7p0: (s, f) => { const K = Wn(7, "every", 1); void K; return bd(s, f, champs([0, 1, 2, 3]), 1, K); },
  // Georgia for Claude, GPT and Gemini. Utah for Grok.
  s7p1: (s, f) => { const K = Wn(7, "georgia", 1); void K; return two(s, f, ["Georgia", "grin"], ["Utah", "grin"], -1, K); },
  // But GPT already lost a later pick. It had Texas winning the Rose Bowl.
  s7p2: (s, f) => { const K = Wn(7, "but", 1); void K; return ai(s, f, "gpt", "dazed", 1, K); },
  // Next, the quarterfinals.
  s8p0: (s, f) => { const K = Wn(8, "next", 1); void K; return wide(s, f, res(), ["Utah", "Miami"]); },
  // Dec. 30, the Fiesta Bowl: Utah against Miami.
  s8p1: (s, f) => { const K = Wn(8, "dec", 1); void K; return two(s, f, ["Utah", "set"], ["Miami", "set"], 1, K); },
  // All 4 AIs have Utah.
  s8p2: (s, f) => { const K = Wn(8, "all", 1); void K; return four(s, f, {}, 1, K); },
  // So who are you taking?
  s8p3: (s, f) => { const K = Wn(8, "so", 1); void K; return aside(four(s, f, { claude: "smile", gpt: "grin", grok: "smile", gemini: "grin" }, -1, K), 0.3); },
};
export const STORY = makeStory(CUTS, TOTAL, SPECS);
const B = (g: string) => STORY.SHOTS.find((x) => x.g === g)!.b;
export const ITEMS = (): Item[] => ([
  { key: "s0p2-i", kind: "tag", text: "CLAUDE HAIKU 5.5", y: 18.2, bg: "#d97745", f0: Wn(0, "only", 1), f1: B("s0p2") },
  { key: "s2p1-i", kind: "pill", text: "27-24", sub: "Final: Indiana", y: 24.5, size: 104, f0: Wn(2, "won", 1), f1: B("s2p1") },
  { key: "s2p3-i", kind: "tag", text: "CLAUDE HAIKU 5.5", y: 18.2, bg: "#d97745", f0: Wn(2, "claude", 2), f1: B("s2p3") },
  { key: "s3p1-i", kind: "pill", text: "24-10", sub: "Final: Tennessee", y: 24.5, size: 104, f0: Wn(3, "won", 1), f1: B("s3p1") },
  { key: "s3p3-i", kind: "tag", text: "GEMINI 4 HYDROGEN", y: 18.2, bg: "#3f7fe8", f0: Wn(3, "closest", 1), f1: B("s3p3") },
  { key: "s4p1-i", kind: "pill", text: "28-27", sub: "Final: Boise State", y: 24.5, size: 104, f0: Wn(4, "won", 1), f1: B("s4p1") },
  { key: "s5p1-i", kind: "pill", text: "35-30", sub: "Final: Miami", y: 24.5, size: 104, f0: Wn(5, "won", 1), f1: B("s5p1") },
  { key: "s5p3-i", kind: "tag", text: "GROK 4.7", y: 18.2, bg: "#22222a", f0: Wn(5, "closest", 1), f1: B("s5p3") },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.size }));
/** caption words left out where a label says them: [first frame, end frame) */
export const CAPTION_MUTE: [number, number][] = [];
