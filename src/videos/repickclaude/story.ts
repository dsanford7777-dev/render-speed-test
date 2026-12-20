// RepickClaude: written by experiments/cfp/scorecard_video.py from the real results and run cfp-picks-1 (do not edit by
// hand; run the script again). Runs: cfp-picks-1 (first picks) and cfp-repicks-1 (second chance); results: picks-2026.json.
// The shots are on the shared football set (pickskit); the board pages hold the AIs' official picks and the real results.
// Every sentence and its source: claims.md.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, Item, Spec } from "../pickskit/kit";
import { shotsFor, page, seeds, on, beat, aside, NAVY, DARKB, GREEN, RED, TOWN } from "../pickskit/scorecard";

const VIDEO = "RepickClaude";
const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
const { bd, hc, two, ai, four, wide } = shotsFor(VIDEO);
void W; void on; void beat; void seeds; void aside; void NAVY; void DARKB; void GREEN; void RED; void TOWN; void hc; void two; void ai; void four; void wide; void bd;

const r1 = (hi: number[] = []) => page("repickclaude_r1", "CLAUDE'S ROUND 1", ["INDIANA: WRONG", "TENNESSEE: WRONG", "TEXAS: RIGHT", "MIAMI: RIGHT"], hi, NAVY);
const q = (hi: number[] = []) => page("repickclaude_q", "CLAUDE'S REASON", ["\"THE FOUR RESULTS", "DID NOT ALTER", "THE STRENGTH", "EVIDENCE\""], hi, DARKB);

const CUTS: [string, number][] = [
  // 0.0: Claude picked every game of the playoff.
  ["s0p0", 0],
  // 0.1: In round 1, it missed 2 of 4.
  ["s0p1", Wn(0, "missed", 1) - 2],
  // 1.0: It had Indiana. BYU won, 31-21.
  ["s1p0", A(1)],
  // 1.1: It had Tennessee. Iowa won by 1.
  ["s1p1", Wn(1, "tennessee", 1) - 2],
  // 1.2: No other AI picked Indiana.
  ["s1p2", Wn(1, "no", 1) - 2],
  // 2.0: Then we gave it a second chance at the 7 games left.
  ["s2p0", A(2)],
  // 2.1: It kept every pick. Not one winner changed.
  ["s2p1", Wn(2, "kept", 1) - 2],
  // 2.2: We asked 3 times. Same picks, every time.
  ["s2p2", Wn(2, "asked", 1) - 2],
  // 3.0: Its reason: the four results did not alter the strength evidence behind its picks.
  ["s3p0", A(3)],
  // 3.1: The games were close, it said. They told it little.
  ["s3p1", Wn(3, "games", 1) - 2],
  // 4.0: Its title game score moved by 1 point: 28-24 became 27-24.
  ["s4p0", A(4)],
  // 4.1: Its champion: still Georgia, over Utah.
  ["s4p1", Wn(4, "champion", 1) - 2],
  // 4.2: On the scorecard, it trails the other 3 by a point.
  ["s4p2", Wn(4, "scorecard", 1) - 2],
  // 4.3: Stubborn, or smart?
  ["s4p3", Wn(4, "stubborn", 1) - 2],
];
const SPECS: Record<string, Spec> = {
  // Claude picked every game of the playoff.
  s0p0: (s, f) => { const K = Wn(0, "claude", 1); void K; return ai(s, f, "claude", "grin", 1, K); },
  // In round 1, it missed 2 of 4.
  s0p1: (s, f) => { const K = Wn(0, "missed", 1); void K; return bd(s, f, r1([0, 1]), -1, K); },
  // It had Indiana. BYU won, 31-21.
  s1p0: (s, f) => { const K = Wn(1, "it", 1); void K; return hc(s, f, "BYU", "Indiana", "grin", 1, K); },
  // It had Tennessee. Iowa won by 1.
  s1p1: (s, f) => { const K = Wn(1, "tennessee", 1); void K; return hc(s, f, "Iowa", "Tennessee", "grin", -1, K); },
  // No other AI picked Indiana.
  s1p2: (s, f) => { const K = Wn(1, "no", 1); void K; return four(s, f, { claude: "dazed" }, 1, K); },
  // Then we gave it a second chance at the 7 games left.
  s2p0: (s, f) => { const K = Wn(2, "second", 1); void K; return ai(s, f, "claude", "set", -1, K); },
  // It kept every pick. Not one winner changed.
  s2p1: (s, f) => { const K = Wn(2, "kept", 1); void K; return ai(s, f, "claude", "smile", 1, K); },
  // We asked 3 times. Same picks, every time.
  s2p2: (s, f) => { const K = Wn(2, "asked", 1); void K; return ai(s, f, "claude", "smile", -1, K); },
  // Its reason: the four results did not alter the strength evidence behind its picks.
  s3p0: (s, f) => { const K = Wn(3, "reason", 1); void K; return bd(s, f, q(), 1, K); },
  // The games were close, it said. They told it little.
  s3p1: (s, f) => { const K = Wn(3, "games", 1); void K; return ai(s, f, "claude", "set", -1, K); },
  // Its title game score moved by 1 point: 28-24 became 27-24.
  s4p0: (s, f) => { const K = Wn(4, "title", 1); void K; return two(s, f, ["Georgia", "grin"], ["Utah", "set"], -1, K); },
  // Its champion: still Georgia, over Utah.
  s4p1: (s, f) => { const K = Wn(4, "champion", 1); void K; return hc(s, f, "Georgia", "Utah", "grin", 1, K); },
  // On the scorecard, it trails the other 3 by a point.
  s4p2: (s, f) => { const K = Wn(4, "scorecard", 1); void K; return four(s, f, { claude: "dazed" }, -1, K); },
  // Stubborn, or smart?
  s4p3: (s, f) => { const K = Wn(4, "stubborn", 1); void K; return aside(four(s, f, { claude: "smile", gpt: "grin", grok: "smile", gemini: "grin" }, -1, K), 0.3); },
};
export const STORY = makeStory(CUTS, TOTAL, SPECS);
const B = (g: string) => STORY.SHOTS.find((x) => x.g === g)!.b;
export const ITEMS = (): Item[] => ([
  { key: "s0p0-i", kind: "tag", text: "CLAUDE HAIKU 5.5", y: 18.2, bg: "#d97745", f0: Wn(0, "claude", 1), f1: B("s0p0") },
  { key: "s1p0-i", kind: "pill", text: "31-21", sub: "Final: BYU", y: 24.5, size: 104, f0: Wn(1, "it", 1), f1: B("s1p0") },
  { key: "s1p1-i", kind: "pill", text: "25-24", sub: "Final: Iowa", y: 24.5, size: 104, f0: Wn(1, "tennessee", 1), f1: B("s1p1") },
  { key: "s4p0-i", kind: "pill", text: "27-24", sub: "Claude's title game", y: 24.5, size: 104, f0: Wn(4, "title", 1), f1: B("s4p0") },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.size }));
/** caption words left out where a label says them: [first frame, end frame) */
export const CAPTION_MUTE: [number, number][] = [];
