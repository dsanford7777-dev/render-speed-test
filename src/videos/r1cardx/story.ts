// R1CardX: written by experiments/cfp/scorecard_video.py from the real results and run cfp-picks-1 (do not edit by
// hand; run the script again). TEST RESULTS from /tmp/sc/r_ind.json
// The shots are on the shared football set (pickskit); the board pages hold the AIs' official picks and the real results.
// Every sentence and its source: claims.md.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, Item, Spec } from "../pickskit/kit";
import { shotsFor, page, seeds, on, beat, aside, NAVY, DARKB, GREEN, RED, TOWN } from "../pickskit/scorecard";

const VIDEO = "R1CardX";
const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
const { bd, hc, two, ai, four, wide } = shotsFor(VIDEO);
void W; void on; void beat; void seeds; void aside; void NAVY; void DARKB; void GREEN; void RED; void TOWN; void hc; void two; void ai; void four; void wide; void bd;

const res = (hi: number[] = []) => page("r1cardx_res", "ROUND 1 RESULTS", ["INDIANA 27, BYU 24", "TENNESSEE 24, IOWA 10", "BOISE STATE 28, TEXAS 27", "MIAMI 35, TEXAS TECH 30"], hi, NAVY);
const sure = (hi: number[] = []) => page("r1cardx_sure", "HOW SURE ON TEXAS?", ["CLAUDE: 62", "GPT: 83", "GROK: 70", "GEMINI: 82"], hi, NAVY);

const CUTS: [string, number][] = [
  // 0.0: 4 AIs picked every game of the College Football Playoff.
  ["s0p0", 0],
  // 0.1: In round 1, all 4 got the same game wrong.
  ["s0p1", Wn(0, "in", 1) - 2],
  // 1.0: Boise State at Texas.
  ["s1p0", A(1)],
  // 1.1: Texas was the 5 seed, at home. Boise State, the 12.
  ["s1p1", Wn(1, "texas", 2) - 2],
  // 2.0: All 4 took Texas.
  ["s2p0", A(2)],
  // 2.1: How sure, out of 100? Claude 62, GPT 83, Grok 70, Gemini 82.
  ["s2p1", Wn(2, "how", 1) - 2],
  // 3.0: Boise State won, 28-27.
  ["s3p0", A(3)],
  // 3.1: Every bracket loses that point.
  ["s3p1", Wn(3, "every", 1) - 2],
  // 3.2: GPT loses more: it also had Texas winning the Rose Bowl.
  ["s3p2", Wn(3, "loses", 2) - 2],
  // 4.0: Next for Boise State: Wake Forest, in the Rose Bowl, on New Year's Day.
  ["s4p0", A(4)],
  // 4.1: Claude, Grok and Gemini have Wake Forest.
  ["s4p1", Wn(4, "claude", 1) - 2],
  // 4.2: Can Boise State do it again?
  ["s4p2", Wn(4, "can", 1) - 2],
];
const SPECS: Record<string, Spec> = {
  // 4 AIs picked every game of the College Football Playoff.
  s0p0: (s, f) => { const K = Wn(0, "4", 1); void K; return four(s, f, { gpt: "grin" }, 1, K); },
  // In round 1, all 4 got the same game wrong.
  s0p1: (s, f) => { const K = Wn(0, "in", 1); void K; return bd(s, f, res([2]), -1, K); },
  // Boise State at Texas.
  s1p0: (s, f) => { const K = Wn(1, "boise", 1); void K; return two(s, f, ["Texas", "set"], ["Boise State", "set"], 1, K); },
  // Texas was the 5 seed, at home. Boise State, the 12.
  s1p1: (s, f) => { const K = Wn(1, "texas", 2); void K; return bd(s, f, seeds("r1cardx_seeds", [5, 12]), -1, K, ["Texas", "Boise State"]); },
  // All 4 took Texas.
  s2p0: (s, f) => { const K = Wn(2, "took", 1); void K; return hc(s, f, "Texas", "Boise State", "smile", 1, K); },
  // How sure, out of 100? Claude 62, GPT 83, Grok 70, Gemini 82.
  s2p1: (s, f) => { const K = Wn(2, "how", 1); void K; return bd(s, f, sure([0, 1, 2, 3]), -1, K, ["Texas", "Boise State"]); },
  // Boise State won, 28-27.
  s3p0: (s, f) => { const K = Wn(3, "won", 1); void K; return hc(s, f, "Boise State", "Texas", "grin", 1, K); },
  // Every bracket loses that point.
  s3p1: (s, f) => { const K = Wn(3, "every", 1); void K; return four(s, f, { claude: "dazed", gpt: "dazed", grok: "dazed", gemini: "dazed" }, -1, K); },
  // GPT loses more: it also had Texas winning the Rose Bowl.
  s3p2: (s, f) => { const K = Wn(3, "loses", 2); void K; return ai(s, f, "gpt", "dazed", 1, K); },
  // Next for Boise State: Wake Forest, in the Rose Bowl, on New Year's Day.
  s4p0: (s, f) => { const K = Wn(4, "next", 1); void K; return two(s, f, ["Wake Forest", "set"], ["Boise State", "set"], -1, K); },
  // Claude, Grok and Gemini have Wake Forest.
  s4p1: (s, f) => { const K = Wn(4, "claude", 1); void K; return hc(s, f, "Wake Forest", "Boise State", "grin", 1, K); },
  // Can Boise State do it again?
  s4p2: (s, f) => { const K = Wn(4, "can", 1); void K; return aside(four(s, f, { claude: "smile", gpt: "grin", grok: "smile", gemini: "grin" }, -1, K), 0.3); },
};
export const STORY = makeStory(CUTS, TOTAL, SPECS);
const B = (g: string) => STORY.SHOTS.find((x) => x.g === g)!.b;
export const ITEMS = (): Item[] => ([
  { key: "s3p0-i", kind: "pill", text: "28-27", sub: "Final: Boise State", y: 24.5, size: 104, f0: Wn(3, "won", 1), f1: B("s3p0") },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.size }));
/** caption words left out where a label says them: [first frame, end frame) */
export const CAPTION_MUTE: [number, number][] = [];
