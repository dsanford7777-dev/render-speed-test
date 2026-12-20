// RepickGpt: written by experiments/cfp/scorecard_video.py from the real results and run cfp-picks-1 (do not edit by
// hand; run the script again). Runs: cfp-picks-1 (first picks) and cfp-repicks-1 (second chance); results: picks-2026.json.
// The shots are on the shared football set (pickskit); the board pages hold the AIs' official picks and the real results.
// Every sentence and its source: claims.md.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, Item, Spec } from "../pickskit/kit";
import { shotsFor, page, seeds, on, beat, aside, NAVY, DARKB, GREEN, RED, TOWN } from "../pickskit/scorecard";

const VIDEO = "RepickGpt";
const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
const { bd, hc, two, ai, four, wide } = shotsFor(VIDEO);
void W; void on; void beat; void seeds; void aside; void NAVY; void DARKB; void GREEN; void RED; void TOWN; void hc; void two; void ai; void four; void wide; void bd;

const bef = (hi: number[] = []) => page("repickgpt_bef", "ROSE BOWL, FIRST PICKS", ["CLAUDE: WAKE FOREST", "GROK: WAKE FOREST", "GEMINI: WAKE FOREST", "GPT: TEXAS"], hi, NAVY);
const why0 = (hi: number[] = []) => page("repickgpt_why0", "GPT, BEFORE", ["\"TEXAS WON AT", "TENNESSEE AND", "FACED A", "TOUGHER SLATE\""], hi, DARKB);
const why1 = (hi: number[] = []) => page("repickgpt_why1", "GPT, NOW", ["WAKE: SCORING MARGIN", "WAKE: ACC TITLE", "OUTWEIGH TEXAS'S", "ROUND 1 WIN"], hi, DARKB);

const CUTS: [string, number][] = [
  // 0.0: Before the playoff, 4 AIs picked the Rose Bowl.
  ["s0p0", 0],
  // 0.1: 3 took Wake Forest. GPT took Texas.
  ["s0p1", Wn(0, "3", 1) - 2],
  // 0.2: Its reason: Texas won at Tennessee and faced a tougher schedule.
  ["s0p2", Wn(0, "reason", 1) - 2],
  // 1.0: Then Texas played Boise State in round 1.
  ["s1p0", A(1)],
  // 1.1: Texas won, 44-18.
  ["s1p1", Wn(1, "won", 1) - 2],
  // 1.2: We showed GPT that result and its own picks, and let it pick again.
  ["s1p2", Wn(1, "showed", 1) - 2],
  // 2.0: It dropped Texas.
  ["s2p0", A(2)],
  // 2.1: Wake Forest, 34-31.
  ["s2p1", Wn(2, "wake", 1) - 2],
  // 2.2: We asked 3 times. Wake Forest, all 3.
  ["s2p2", Wn(2, "asked", 1) - 2],
  // 3.0: Its reason: Wake Forest's scoring margin and ACC title outweigh Texas's strong first round.
  ["s3p0", A(3)],
  // 3.1: How sure? 52 out of 100. Its least sure pick.
  ["s3p1", Wn(3, "how", 1) - 2],
  // 3.2: And its toughest call.
  ["s3p2", Wn(3, "toughest", 1) - 2],
  // 4.0: Wake Forest plays Texas on New Year's Day.
  ["s4p0", A(4)],
  // 4.1: Now all 4 AIs have Wake Forest.
  ["s4p1", Wn(4, "now", 1) - 2],
  // 4.2: Was GPT right to switch?
  ["s4p2", Wn(4, "was", 1) - 2],
];
const SPECS: Record<string, Spec> = {
  // Before the playoff, 4 AIs picked the Rose Bowl.
  s0p0: (s, f) => { const K = Wn(0, "before", 1); void K; return bd(s, f, bef(), 1, K, ["Wake Forest", "Texas"]); },
  // 3 took Wake Forest. GPT took Texas.
  s0p1: (s, f) => { const K = Wn(0, "3", 1); void K; return bd(s, f, bef([3]), -1, K, ["Texas", "Wake Forest"]); },
  // Its reason: Texas won at Tennessee and faced a tougher schedule.
  s0p2: (s, f) => { const K = Wn(0, "reason", 1); void K; return bd(s, f, why0(), 1, K, ["Texas", "Wake Forest"]); },
  // Then Texas played Boise State in round 1.
  s1p0: (s, f) => { const K = Wn(1, "then", 1); void K; return two(s, f, ["Texas", "set"], ["Boise State", "set"], -1, K); },
  // Texas won, 44-18.
  s1p1: (s, f) => { const K = Wn(1, "won", 1); void K; return hc(s, f, "Texas", "Boise State", "grin", 1, K); },
  // We showed GPT that result and its own picks, and let it pick again.
  s1p2: (s, f) => { const K = Wn(1, "showed", 1); void K; return ai(s, f, "gpt", "set", -1, K); },
  // It dropped Texas.
  s2p0: (s, f) => { const K = Wn(2, "dropped", 1); void K; return hc(s, f, "Texas", "Wake Forest", "dazed", 1, K); },
  // Wake Forest, 34-31.
  s2p1: (s, f) => { const K = Wn(2, "wake", 1); void K; return hc(s, f, "Wake Forest", "Texas", "grin", -1, K); },
  // We asked 3 times. Wake Forest, all 3.
  s2p2: (s, f) => { const K = Wn(2, "asked", 1); void K; return ai(s, f, "gpt", "smile", 1, K, ["Wake Forest", "Texas"]); },
  // Its reason: Wake Forest's scoring margin and ACC title outweigh Texas's strong first round.
  s3p0: (s, f) => { const K = Wn(3, "reason", 1); void K; return bd(s, f, why1([0, 1, 2, 3]), -1, K, ["Wake Forest", "Texas"]); },
  // How sure? 52 out of 100. Its least sure pick.
  s3p1: (s, f) => { const K = Wn(3, "how", 1); void K; return ai(s, f, "gpt", "set", 1, K); },
  // And its toughest call.
  s3p2: (s, f) => { const K = Wn(3, "toughest", 1); void K; return bd(s, f, why1([2, 3]), -1, K, ["Wake Forest", "Texas"]); },
  // Wake Forest plays Texas on New Year's Day.
  s4p0: (s, f) => { const K = Wn(4, "wake", 1); void K; return two(s, f, ["Wake Forest", "set"], ["Texas", "set"], -1, K); },
  // Now all 4 AIs have Wake Forest.
  s4p1: (s, f) => { const K = Wn(4, "now", 1); void K; return four(s, f, {}, 1, K); },
  // Was GPT right to switch?
  s4p2: (s, f) => { const K = Wn(4, "was", 1); void K; return aside(four(s, f, { claude: "smile", gpt: "grin", grok: "smile", gemini: "grin" }, -1, K), 0.3); },
};
export const STORY = makeStory(CUTS, TOTAL, SPECS);
const B = (g: string) => STORY.SHOTS.find((x) => x.g === g)!.b;
export const ITEMS = (): Item[] => ([
  { key: "s1p1-i", kind: "pill", text: "44-18", sub: "Final: Texas", y: 24.5, size: 104, f0: Wn(1, "won", 1), f1: B("s1p1") },
  { key: "s1p2-i", kind: "tag", text: "GPT-6.1 TERRA", y: 18.2, bg: "#12a37f", f0: Wn(1, "showed", 1), f1: B("s1p2") },
  { key: "s2p1-i", kind: "pill", text: "34-31", sub: "GPT's new pick", y: 24.5, size: 104, f0: Wn(2, "wake", 1), f1: B("s2p1") },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.size }));
/** caption words left out where a label says them: [first frame, end frame) */
export const CAPTION_MUTE: [number, number][] = [];
