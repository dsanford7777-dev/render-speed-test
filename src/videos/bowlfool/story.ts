// BowlFool: written by experiments/cfp/bowlboard_video.py from the real results and run bowl-picks-1 (do not edit by
// hand; run the script again). TEST RESULTS from /tmp/test-results.json. Entries: experiments/cfp/bowls-2026/picks.json (run bowl-picks-1, fixed before the first bowl); results: bowls-2026/results.json (two sources per result in bowls-2026/sources/results-sources.md); records: season-2026/teams.csv.
// The shots are on the shared football set (pickskit); the board pages hold the AIs' official picks and the real results.
// Every sentence and its source: claims.md.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, Item, Spec } from "../pickskit/kit";
import { shotsFor, page, seeds, on, beat, aside, NAVY, DARKB, GREEN, RED, TOWN } from "../pickskit/scorecard";

const VIDEO = "BowlFool";
const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
const { bd, hc, two, ai, four, wide } = shotsFor(VIDEO);
void W; void on; void beat; void seeds; void aside; void NAVY; void DARKB; void GREEN; void RED; void TOWN; void hc; void two; void ai; void four; void wide; void bd;

const sure = (hi: number[] = []) => page("bowlfool_sure", "HOW SURE ON SOUTH ALABAMA?", ["CLAUDE: NO. 27 OF 36", "GPT: NO. 28 OF 36", "GROK: NO. 10 OF 36", "GEMINI: NO. 26 OF 36"], hi, NAVY);
const scores = (hi: number[] = []) => page("bowlfool_scores", "THEIR SCORES", ["CLAUDE: SOUTH ALABAMA 27-24", "GPT: SOUTH ALABAMA 31-27", "GROK: SOUTH ALABAMA 24-21", "GEMINI: SOUTH ALABAMA 31-24"], hi, NAVY);

const CUTS: [string, number][] = [
  // 0.0: 4 AIs picked every bowl game. 21 are done.
  ["s0p0", 0],
  // 0.1: This is the one that fooled them worst.
  ["s0p1", Wn(0, "fooled", 1) - 2],
  // 1.0: The San Juan Bowl, Dec. 16: South Alabama against Fresno State.
  ["s1p0", A(1)],
  // 1.1: South Alabama was 7-5. Fresno State, 6-6.
  ["s1p1", Wn(1, "south", 2) - 2],
  // 2.0: All 4 took South Alabama.
  ["s2p0", A(2)],
  // 2.1: Each AI ranked its 36 picks, most sure first.
  ["s2p1", Wn(2, "each", 1) - 2],
  // 2.2: Grok had this one at No. 10.
  ["s2p2", Wn(2, "grok", 1) - 2],
  // 3.0: Fresno State won, 38-7.
  ["s3p0", A(3)],
  // 3.1: Their predicted scores, for the record.
  ["s3p1", Wn(3, "predicted", 1) - 2],
  // 4.0: After 21 bowls, Grok leads the board.
  ["s4p0", A(4)],
  // 4.1: Did you have Fresno State?
  ["s4p1", Wn(4, "did", 1) - 2],
];
const SPECS: Record<string, Spec> = {
  // 4 AIs picked every bowl game. 21 are done.
  s0p0: (s, f) => { const K = Wn(0, "4", 1); void K; return four(s, f, { gpt: "grin" }, 1, K); },
  // This is the one that fooled them worst.
  s0p1: (s, f) => { const K = Wn(0, "fooled", 1); void K; return two(s, f, ["Fresno State", "set"], ["South Alabama", "set"], -1, K); },
  // The San Juan Bowl, Dec. 16: South Alabama against Fresno State.
  s1p0: (s, f) => { const K = Wn(1, "the", 1); void K; return two(s, f, ["South Alabama", "set"], ["Fresno State", "set"], 1, K); },
  // South Alabama was 7-5. Fresno State, 6-6.
  s1p1: (s, f) => { const K = Wn(1, "south", 2); void K; return hc(s, f, "South Alabama", "Fresno State", "set", -1, K); },
  // All 4 took South Alabama.
  s2p0: (s, f) => { const K = Wn(2, "took", 1); void K; return hc(s, f, "South Alabama", "Fresno State", "smile", 1, K); },
  // Each AI ranked its 36 picks, most sure first.
  s2p1: (s, f) => { const K = Wn(2, "each", 1); void K; return bd(s, f, sure(), -1, K, ["Fresno State", "South Alabama"]); },
  // Grok had this one at No. 10.
  s2p2: (s, f) => { const K = Wn(2, "grok", 1); void K; return ai(s, f, "grok", "set", 1, K, ["South Alabama", "Fresno State"]); },
  // Fresno State won, 38-7.
  s3p0: (s, f) => { const K = Wn(3, "won", 1); void K; return hc(s, f, "Fresno State", "South Alabama", "grin", -1, K); },
  // Their predicted scores, for the record.
  s3p1: (s, f) => { const K = Wn(3, "predicted", 1); void K; return bd(s, f, scores(), 1, K, ["Fresno State", "South Alabama"]); },
  // After 21 bowls, Grok leads the board.
  s4p0: (s, f) => { const K = Wn(4, "after", 1); void K; return ai(s, f, "grok", "grin", 1, K); },
  // Did you have Fresno State?
  s4p1: (s, f) => { const K = Wn(4, "did", 1); void K; return aside(four(s, f, { claude: "smile", gpt: "grin", grok: "smile", gemini: "grin" }, -1, K), 0.3); },
};
export const STORY = makeStory(CUTS, TOTAL, SPECS);
const B = (g: string) => STORY.SHOTS.find((x) => x.g === g)!.b;
export const ITEMS = (): Item[] => ([
  { key: "s2p2-i", kind: "tag", text: "GROK 4.7", y: 18.2, bg: "#22222a", f0: Wn(2, "grok", 1), f1: B("s2p2") },
  { key: "s3p0-i", kind: "pill", text: "38-7", sub: "Final: Fresno State", y: 24.5, size: 104, f0: Wn(3, "won", 1), f1: B("s3p0") },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.size }));
/** caption words left out where a label says them: [first frame, end frame) */
export const CAPTION_MUTE: [number, number][] = [];
