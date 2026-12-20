// R1CardByu: written by experiments/cfp/scorecard_video.py from the real results and run cfp-picks-1 (do not edit by
// hand; run the script again). Results: picks-2026.json.
// The shots are on the shared football set (pickskit); the board pages hold the AIs' official picks and the real results.
// Every sentence and its source: claims.md.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, Item, Spec } from "../pickskit/kit";
import { shotsFor, page, seeds, on, beat, aside, NAVY, DARKB, GREEN, RED, TOWN } from "../pickskit/scorecard";

const VIDEO = "R1CardByu";
const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
const { bd, hc, two, ai, four, wide } = shotsFor(VIDEO);
void W; void on; void beat; void seeds; void aside; void NAVY; void DARKB; void GREEN; void RED; void TOWN; void hc; void two; void ai; void four; void wide; void bd;

const pick = (hi: number[] = []) => page("r1cardbyu_pick", "INDIANA AT BYU", ["GPT: BYU 27-24", "GROK: BYU 27-24", "GEMINI: BYU 27-23", "CLAUDE: INDIANA 27-24"], hi, NAVY);
const why = (hi: number[] = []) => page("r1cardbyu_why", "THE REASONS", ["CLAUDE: +228 MARGIN", "CLAUDE: BIG TEN TITLE", "GPT, GEMINI: BYU AT HOME", "GROK: HIGHER RANK"], hi, DARKB);
const stand = (hi: number[] = []) => page("r1cardbyu_stand", "AFTER ROUND 1", ["GPT: 3 OF 4", "GROK: 3 OF 4", "GEMINI: 3 OF 4", "CLAUDE: 2 OF 4"], hi, NAVY);

const CUTS: [string, number][] = [
  // 0.0: 4 AIs picked the first game of the playoff, Indiana at BYU.
  ["s0p0", 0],
  // 0.1: 3 took BYU.
  ["s0p1", Wn(0, "took", 1) - 2],
  // 0.2: Claude took Indiana, all 3 times we asked.
  ["s0p2", Wn(0, "claude", 1) - 2],
  // 1.0: Claude's reasons: Indiana's bigger scoring margin, and its Big Ten title.
  ["s1p0", A(1)],
  // 1.1: GPT and Gemini pointed to BYU's wins at home.
  ["s1p1", Wn(1, "gpt", 1) - 2],
  // 1.2: Grok's reason: BYU's higher committee rank.
  ["s1p2", Wn(1, "groks", 1) - 2],
  // 2.0: Friday night, they played.
  ["s2p0", A(2)],
  // 2.1: BYU won, 31-21.
  ["s2p1", Wn(2, "won", 1) - 2],
  // 2.2: The other 3 were right. Claude was the one that missed.
  ["s2p2", Wn(2, "the", 1) - 2],
  // 3.0: Now the scores they wrote.
  ["s3p0", A(3)],
  // 3.1: Closest score: Gemini, with 27-23.
  ["s3p1", Wn(3, "closest", 1) - 2],
  // 4.0: After round 1, Claude is 1 point out of first, with 2 of 4.
  ["s4p0", A(4)],
  // 4.1: BYU plays Georgia next, in the Peach Bowl, on New Year's Day.
  ["s4p1", Wn(4, "byu", 1) - 2],
  // 4.2: All 4 AIs have Georgia.
  ["s4p2", Wn(4, "all", 1) - 2],
  // 4.3: Were you with Claude, or the other 3?
  ["s4p3", Wn(4, "were", 1) - 2],
];
const SPECS: Record<string, Spec> = {
  // 4 AIs picked the first game of the playoff, Indiana at BYU.
  s0p0: (s, f) => { const K = Wn(0, "4", 1); void K; return two(s, f, ["BYU", "set"], ["Indiana", "set"], 1, K); },
  // 3 took BYU.
  s0p1: (s, f) => { const K = Wn(0, "took", 1); void K; return bd(s, f, pick([0, 1, 2]), -1, K, ["BYU", "Indiana"]); },
  // Claude took Indiana, all 3 times we asked.
  s0p2: (s, f) => { const K = Wn(0, "claude", 1); void K; return ai(s, f, "claude", "grin", 1, K, ["Indiana", "BYU"]); },
  // Claude's reasons: Indiana's bigger scoring margin, and its Big Ten title.
  s1p0: (s, f) => { const K = Wn(1, "claudes", 1); void K; return bd(s, f, why([0, 1]), -1, K, ["Indiana", "BYU"]); },
  // GPT and Gemini pointed to BYU's wins at home.
  s1p1: (s, f) => { const K = Wn(1, "gpt", 1); void K; return bd(s, f, why([2]), 1, K, ["BYU", "Indiana"]); },
  // Grok's reason: BYU's higher committee rank.
  s1p2: (s, f) => { const K = Wn(1, "groks", 1); void K; return ai(s, f, "grok", "set", 1, K, ["BYU", "Indiana"]); },
  // Friday night, they played.
  s2p0: (s, f) => { const K = Wn(2, "friday", 1); void K; return two(s, f, ["BYU", "set"], ["Indiana", "set"], -1, K); },
  // BYU won, 31-21.
  s2p1: (s, f) => { const K = Wn(2, "won", 1); void K; return hc(s, f, "BYU", "Indiana", "grin", 1, K); },
  // The other 3 were right. Claude was the one that missed.
  s2p2: (s, f) => { const K = Wn(2, "the", 1); void K; return ai(s, f, "claude", "dazed", -1, K, ["BYU", "Indiana"]); },
  // Now the scores they wrote.
  s3p0: (s, f) => { const K = Wn(3, "now", 1); void K; return bd(s, f, pick(), 1, K, ["BYU", "Indiana"]); },
  // Closest score: Gemini, with 27-23.
  s3p1: (s, f) => { const K = Wn(3, "closest", 1); void K; return bd(s, f, pick([2]), -1, K, ["BYU", "Indiana"]); },
  // After round 1, Claude is 1 point out of first, with 2 of 4.
  s4p0: (s, f) => { const K = Wn(4, "after", 1); void K; return bd(s, f, stand([3]), 1, K); },
  // BYU plays Georgia next, in the Peach Bowl, on New Year's Day.
  s4p1: (s, f) => { const K = Wn(4, "byu", 1); void K; return two(s, f, ["Georgia", "set"], ["BYU", "set"], -1, K); },
  // All 4 AIs have Georgia.
  s4p2: (s, f) => { const K = Wn(4, "all", 1); void K; return hc(s, f, "Georgia", "BYU", "grin", 1, K); },
  // Were you with Claude, or the other 3?
  s4p3: (s, f) => { const K = Wn(4, "were", 1); void K; return aside(four(s, f, { claude: "smile", gpt: "grin", grok: "smile", gemini: "grin" }, -1, K), 0.3); },
};
export const STORY = makeStory(CUTS, TOTAL, SPECS);
const B = (g: string) => STORY.SHOTS.find((x) => x.g === g)!.b;
export const ITEMS = (): Item[] => ([
  { key: "s0p2-i", kind: "tag", text: "CLAUDE HAIKU 5.5", y: 18.2, bg: "#d97745", f0: Wn(0, "claude", 1), f1: B("s0p2") },
  { key: "s1p2-i", kind: "tag", text: "GROK 4.7", y: 18.2, bg: "#22222a", f0: Wn(1, "groks", 1), f1: B("s1p2") },
  { key: "s2p1-i", kind: "pill", text: "31-21", sub: "Final: BYU", y: 24.5, size: 104, f0: Wn(2, "won", 1), f1: B("s2p1") },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.size }));
/** caption words left out where a label says them: [first frame, end frame) */
export const CAPTION_MUTE: [number, number][] = [];
