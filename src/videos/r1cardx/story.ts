// R1CardX: written by experiments/cfp/scorecard_video.py from the real results and run cfp-picks-1 (do not edit by
// hand; run the script again). Results: picks-2026.json.
// The shots are on the shared football set (pickskit); the board pages hold the AIs' official picks and the real results.
// Every sentence and its source: claims.md.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, Item, Spec } from "../pickskit/kit";
import { shotsFor, page, seeds, on, beat, aside, NAVY, DARKB, GREEN, RED, TOWN } from "../pickskit/scorecard";

const VIDEO = "R1CardX";
const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
const { bd, hc, two, ai, four, wide } = shotsFor(VIDEO);
void W; void on; void beat; void seeds; void aside; void NAVY; void DARKB; void GREEN; void RED; void TOWN; void hc; void two; void ai; void four; void wide; void bd;

const res = (hi: number[] = []) => page("r1cardx_res", "ROUND 1 RESULTS", ["BYU 31, INDIANA 21", "IOWA 25, TENNESSEE 24", "TEXAS 44, BOISE STATE 18", "MIAMI 35, TEXAS TECH 33"], hi, NAVY);
const sure = (hi: number[] = []) => page("r1cardx_sure", "HOW SURE ON TENNESSEE?", ["CLAUDE: 55", "GPT: 61", "GROK: 65", "GEMINI: 64"], hi, NAVY);

const CUTS: [string, number][] = [
  // 0.0: 4 AIs picked every game of the College Football Playoff.
  ["s0p0", 0],
  // 0.1: In round 1, all 4 got the same game wrong.
  ["s0p1", Wn(0, "in", 1) - 2],
  // 1.0: Iowa at Tennessee.
  ["s1p0", A(1)],
  // 1.1: Tennessee was the 6 seed, at home. Iowa, the 11.
  ["s1p1", Wn(1, "tennessee", 2) - 2],
  // 2.0: All 4 took Tennessee.
  ["s2p0", A(2)],
  // 2.1: How sure, out of 100? Claude 55, GPT 61, Grok 65, Gemini 64.
  ["s2p1", Wn(2, "how", 1) - 2],
  // 3.0: Iowa won, 25-24.
  ["s3p0", A(3)],
  // 3.1: Every bracket loses that point.
  ["s3p1", Wn(3, "every", 1) - 2],
  // 4.0: Next for Iowa: Notre Dame, in the Cotton Bowl, on New Year's Day.
  ["s4p0", A(4)],
  // 4.1: All 4 AIs have Notre Dame.
  ["s4p1", Wn(4, "all", 1) - 2],
  // 4.2: Can Iowa do it again?
  ["s4p2", Wn(4, "can", 1) - 2],
];
const SPECS: Record<string, Spec> = {
  // 4 AIs picked every game of the College Football Playoff.
  s0p0: (s, f) => { const K = Wn(0, "4", 1); void K; return four(s, f, { gpt: "grin" }, 1, K); },
  // In round 1, all 4 got the same game wrong.
  s0p1: (s, f) => { const K = Wn(0, "in", 1); void K; return bd(s, f, res([1]), -1, K); },
  // Iowa at Tennessee.
  s1p0: (s, f) => { const K = Wn(1, "iowa", 1); void K; return two(s, f, ["Tennessee", "set"], ["Iowa", "set"], 1, K); },
  // Tennessee was the 6 seed, at home. Iowa, the 11.
  s1p1: (s, f) => { const K = Wn(1, "tennessee", 2); void K; return bd(s, f, seeds("r1cardx_seeds", [6, 11]), -1, K, ["Tennessee", "Iowa"]); },
  // All 4 took Tennessee.
  s2p0: (s, f) => { const K = Wn(2, "took", 1); void K; return hc(s, f, "Tennessee", "Iowa", "smile", 1, K); },
  // How sure, out of 100? Claude 55, GPT 61, Grok 65, Gemini 64.
  s2p1: (s, f) => { const K = Wn(2, "how", 1); void K; return bd(s, f, sure([0, 1, 2, 3]), -1, K, ["Tennessee", "Iowa"]); },
  // Iowa won, 25-24.
  s3p0: (s, f) => { const K = Wn(3, "won", 1); void K; return hc(s, f, "Iowa", "Tennessee", "grin", 1, K); },
  // Every bracket loses that point.
  s3p1: (s, f) => { const K = Wn(3, "every", 1); void K; return four(s, f, { claude: "dazed", gpt: "dazed", grok: "dazed", gemini: "dazed" }, -1, K); },
  // Next for Iowa: Notre Dame, in the Cotton Bowl, on New Year's Day.
  s4p0: (s, f) => { const K = Wn(4, "next", 1); void K; return two(s, f, ["Notre Dame", "set"], ["Iowa", "set"], -1, K); },
  // All 4 AIs have Notre Dame.
  s4p1: (s, f) => { const K = Wn(4, "all", 1); void K; return hc(s, f, "Notre Dame", "Iowa", "grin", 1, K); },
  // Can Iowa do it again?
  s4p2: (s, f) => { const K = Wn(4, "can", 1); void K; return aside(four(s, f, { claude: "smile", gpt: "grin", grok: "smile", gemini: "grin" }, -1, K), 0.3); },
};
export const STORY = makeStory(CUTS, TOTAL, SPECS);
const B = (g: string) => STORY.SHOTS.find((x) => x.g === g)!.b;
export const ITEMS = (): Item[] => ([
  { key: "s3p0-i", kind: "pill", text: "25-24", sub: "Final: Iowa", y: 24.5, size: 104, f0: Wn(3, "won", 1), f1: B("s3p0") },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.size }));
/** caption words left out where a label says them: [first frame, end frame) */
export const CAPTION_MUTE: [number, number][] = [];
