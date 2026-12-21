// BowlUpset: written by experiments/cfp/bowlboard_video.py from the real results and run bowl-picks-1 (do not edit by
// hand; run the script again). TEST RESULTS from /tmp/test-results.json. Entries: experiments/cfp/bowls-2026/picks.json (run bowl-picks-1, fixed before the first bowl); results: bowls-2026/results.json (two sources per result in bowls-2026/sources/results-sources.md); records: season-2026/teams.csv.
// The shots are on the shared football set (pickskit); the board pages hold the AIs' official picks and the real results.
// Every sentence and its source: claims.md.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, Item, Spec } from "../pickskit/kit";
import { shotsFor, page, seeds, on, beat, aside, NAVY, DARKB, GREEN, RED, TOWN } from "../pickskit/scorecard";

const VIDEO = "BowlUpset";
const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
const { bd, hc, two, ai, four, wide } = shotsFor(VIDEO);
void W; void on; void beat; void seeds; void aside; void NAVY; void DARKB; void GREEN; void RED; void TOWN; void hc; void two; void ai; void four; void wide; void bd;

const ups = (hi: number[] = []) => page("bowlupset_ups", "UPSET SPECIALS", ["CLAUDE: CENTRAL MICHIGAN", "GPT: GEORGIA SOUTHERN", "GROK: JACKSONVILLE STATE", "GEMINI: GEORGIA SOUTHERN"], hi, DARKB);

const CUTS: [string, number][] = [
  // 0.0: 4 AIs each got to call one bowl upset.
  ["s0p0", 0],
  // 0.1: All 4 games have now been played.
  ["s0p1", Wn(0, "all", 1) - 2],
  // 1.0: Claude took Central Michigan over Marshall.
  ["s1p0", A(1)],
  // 1.1: Central Michigan was 6-6. Marshall, 7-5.
  ["s1p1", Wn(1, "central", 2) - 2],
  // 1.2: Marshall won, 27-10.
  ["s1p2", Wn(1, "won", 1) - 2],
  // 2.0: GPT and Gemini both took Georgia Southern over Toledo.
  ["s2p0", A(2)],
  // 2.1: Georgia Southern was 9-4. Toledo, 11-2.
  ["s2p1", Wn(2, "georgia", 2) - 2],
  // 2.2: Toledo won, 41-13.
  ["s2p2", Wn(2, "won", 1) - 2],
  // 3.0: Grok took Jacksonville State over Louisiana.
  ["s3p0", A(3)],
  // 3.1: Jacksonville State was 10-3. Louisiana, 9-3. The better record, so not much of an upset.
  ["s3p1", Wn(3, "jacksonville", 2) - 2],
  // 3.2: Jacksonville State won, 39-16.
  ["s3p2", Wn(3, "won", 1) - 2],
  // 4.0: So Grok called it.
  ["s4p0", A(4)],
  // 4.1: What's your upset special?
  ["s4p1", Wn(4, "whats", 1) - 2],
];
const SPECS: Record<string, Spec> = {
  // 4 AIs each got to call one bowl upset.
  s0p0: (s, f) => { const K = Wn(0, "4", 1); void K; return four(s, f, { grok: "grin" }, 1, K); },
  // All 4 games have now been played.
  s0p1: (s, f) => { const K = Wn(0, "all", 1); void K; return bd(s, f, ups(), -1, K, ["Fresno State", "South Alabama"]); },
  // Claude took Central Michigan over Marshall.
  s1p0: (s, f) => { const K = Wn(1, "claude", 1); void K; return two(s, f, ["Central Michigan", "set"], ["Marshall", "set"], 1, K); },
  // Central Michigan was 6-6. Marshall, 7-5.
  s1p1: (s, f) => { const K = Wn(1, "central", 2); void K; return hc(s, f, "Central Michigan", "Marshall", "set", -1, K); },
  // Marshall won, 27-10.
  s1p2: (s, f) => { const K = Wn(1, "won", 1); void K; return hc(s, f, "Marshall", "Central Michigan", "grin", 1, K); },
  // GPT and Gemini both took Georgia Southern over Toledo.
  s2p0: (s, f) => { const K = Wn(2, "gpt", 1); void K; return two(s, f, ["Georgia Southern", "set"], ["Toledo", "set"], -1, K); },
  // Georgia Southern was 9-4. Toledo, 11-2.
  s2p1: (s, f) => { const K = Wn(2, "georgia", 2); void K; return hc(s, f, "Georgia Southern", "Toledo", "set", 1, K); },
  // Toledo won, 41-13.
  s2p2: (s, f) => { const K = Wn(2, "won", 1); void K; return hc(s, f, "Toledo", "Georgia Southern", "grin", 1, K); },
  // Grok took Jacksonville State over Louisiana.
  s3p0: (s, f) => { const K = Wn(3, "grok", 1); void K; return two(s, f, ["Jacksonville State", "set"], ["Louisiana", "set"], 1, K); },
  // Jacksonville State was 10-3. Louisiana, 9-3. The better record, so not much of an upset.
  s3p1: (s, f) => { const K = Wn(3, "jacksonville", 2); void K; return hc(s, f, "Jacksonville State", "Louisiana", "set", -1, K); },
  // Jacksonville State won, 39-16.
  s3p2: (s, f) => { const K = Wn(3, "won", 1); void K; return hc(s, f, "Jacksonville State", "Louisiana", "grin", 1, K); },
  // So Grok called it.
  s4p0: (s, f) => { const K = Wn(4, "so", 1); void K; return bd(s, f, ups([2]), 1, K, ["Fresno State", "South Alabama"]); },
  // What's your upset special?
  s4p1: (s, f) => { const K = Wn(4, "whats", 1); void K; return aside(four(s, f, { claude: "smile", gpt: "grin", grok: "smile", gemini: "grin" }, -1, K), 0.3); },
};
export const STORY = makeStory(CUTS, TOTAL, SPECS);
const B = (g: string) => STORY.SHOTS.find((x) => x.g === g)!.b;
export const ITEMS = (): Item[] => ([
  { key: "s1p2-i", kind: "pill", text: "27-10", sub: "Final: Marshall", y: 24.5, size: 104, f0: Wn(1, "won", 1), f1: B("s1p2") },
  { key: "s2p2-i", kind: "pill", text: "41-13", sub: "Final: Toledo", y: 24.5, size: 104, f0: Wn(2, "won", 1), f1: B("s2p2") },
  { key: "s3p2-i", kind: "pill", text: "39-16", sub: "Final: Jacksonville State", y: 24.5, size: 104, f0: Wn(3, "won", 1), f1: B("s3p2") },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.size }));
/** caption words left out where a label says them: [first frame, end frame) */
export const CAPTION_MUTE: [number, number][] = [];
