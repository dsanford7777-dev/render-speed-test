// Repick: written by experiments/cfp/scorecard_video.py from the real results and run cfp-picks-1 (do not edit by
// hand; run the script again). Runs: cfp-picks-1 (first picks) and cfp-repicks-1 (second chance); results: picks-2026.json.
// The shots are on the shared football set (pickskit); the board pages hold the AIs' official picks and the real results.
// Every sentence and its source: claims.md.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, Item, Spec } from "../pickskit/kit";
import { shotsFor, page, seeds, on, beat, aside, NAVY, DARKB, GREEN, RED, TOWN } from "../pickskit/scorecard";

const VIDEO = "Repick";
const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
const { bd, hc, two, ai, four, wide } = shotsFor(VIDEO);
void W; void on; void beat; void seeds; void aside; void NAVY; void DARKB; void GREEN; void RED; void TOWN; void hc; void two; void ai; void four; void wide; void bd;

const res = (hi: number[] = []) => page("repick_res", "ROUND 1 RESULTS", ["BYU 31, INDIANA 21", "IOWA 25, TENNESSEE 24", "TEXAS 44, BOISE STATE 18", "MIAMI 35, TEXAS TECH 33"], hi, NAVY);
const how = (hi: number[] = []) => page("repick_how", "SECOND CHANCE", ["THE 4 RESULTS", "ITS OWN PICKS", "7 GAMES LEFT", "FIRST PICKS STILL SCORED"], hi, DARKB);
const r1score = (hi: number[] = []) => page("repick_r1score", "ROUND 1, FIRST PICKS", ["GPT: 3 OF 4", "GROK: 3 OF 4", "GEMINI: 3 OF 4", "CLAUDE: 2 OF 4"], hi, NAVY);
const clq = (hi: number[] = []) => page("repick_clq", "CLAUDE'S REASON", ["\"THE FOUR RESULTS", "DID NOT ALTER", "THE STRENGTH", "EVIDENCE\""], hi, DARKB);
const gkq = (hi: number[] = []) => page("repick_gkq", "GROK'S REASON", ["\"UTAH'S 13-0 SEASON", "AND NO. 2 RANKING", "STILL OUTRANK EVERY", "REMAINING TEAM\""], hi, DARKB);
const rose = (hi: number[] = []) => page("repick_rose", "GPT: ROSE BOWL", ["BEFORE: TEXAS", "NOW: WAKE FOREST 34-31", "HOW SURE: 52 OF 100"], hi, DARKB);
const champs = (hi: number[] = []) => page("repick_champs", "CHAMPIONS, 12 TRIES", ["CLAUDE: GEORGIA 3 OF 3", "GPT: GEORGIA 3 OF 3", "GROK: UTAH 3 OF 3", "GEMINI: GEORGIA 3 OF 3"], hi, NAVY);

const CUTS: [string, number][] = [
  // 0.0: 4 AIs picked every game of the College Football Playoff.
  ["s0p0", 0],
  // 0.1: Then round 1 was played.
  ["s0p1", Wn(0, "then", 1) - 2],
  // 0.2: So we gave each one a second chance.
  ["s0p2", Wn(0, "second", 1) - 2],
  // 0.3: Not one of them changed its champion.
  ["s0p3", Wn(0, "not", 1) - 2],
  // 0.4: And only one switched a single pick.
  ["s0p4", Wn(0, "only", 1) - 2],
  // 1.0: Each AI got the 4 real results, and its own picks from before.
  ["s1p0", A(1)],
  // 1.1: Then it picked the 7 games left, again.
  ["s1p1", Wn(1, "picked", 1) - 2],
  // 1.2: Keep any pick, or change any of them.
  ["s1p2", Wn(1, "keep", 1) - 2],
  // 1.3: Its first picks still count for the scoring.
  ["s1p3", Wn(1, "first", 1) - 2],
  // 2.0: Round 1: BYU beat Indiana, 31-21.
  ["s2p0", A(2)],
  // 2.1: Iowa won at Tennessee, by 1.
  ["s2p1", Wn(2, "iowa", 1) - 2],
  // 2.2: Texas beat Boise State, 44-18.
  ["s2p2", Wn(2, "texas", 1) - 2],
  // 2.3: And Miami beat Texas Tech, 35-33, in double overtime.
  ["s2p3", Wn(2, "and", 1) - 2],
  // 3.0: Their first picks? Every AI had Tennessee.
  ["s3p0", A(3)],
  // 3.1: Claude also had Indiana.
  ["s3p1", Wn(3, "claude", 1) - 2],
  // 3.2: So GPT, Grok and Gemini went 3 for 4. Claude, 2.
  ["s3p2", Wn(3, "so", 1) - 2],
  // 4.0: So, did anyone change its mind? Claude first.
  ["s4p0", A(4)],
  // 4.1: It kept every pick. The same 7 winners, all 3 times we asked.
  ["s4p1", Wn(4, "it", 1) - 2],
  // 4.2: Its title game moved by 1 point: Georgia over Utah, 27-24.
  ["s4p2", Wn(4, "title", 1) - 2],
  // 4.3: Its reason: the four results did not alter the strength evidence.
  ["s4p3", Wn(4, "reason", 1) - 2],
  // 5.0: Grok and Gemini: the same 7 winners too, in every try.
  ["s5p0", A(5)],
  // 5.1: Grok still has Utah beating Georgia.
  ["s5p1", Wn(5, "grok", 2) - 2],
  // 5.2: Utah's 13-0 season, it says, still outranks everyone.
  ["s5p2", Wn(5, "utahs", 1) - 2],
  // 5.3: Gemini still has Georgia over Notre Dame.
  ["s5p3", Wn(5, "gemini", 2) - 2],
  // 6.0: Only GPT switched any picks.
  ["s6p0", A(6)],
  // 6.1: Before, it had Texas winning the Rose Bowl.
  ["s6p1", Wn(6, "before", 1) - 2],
  // 6.2: Then Texas won by 26.
  ["s6p2", Wn(6, "then", 1) - 2],
  // 6.3: And GPT dropped Texas, for Wake Forest, 34-31.
  ["s6p3", Wn(6, "dropped", 1) - 2],
  // 6.4: Its least sure pick: 52 out of 100.
  ["s6p4", Wn(6, "least", 1) - 2],
  // 6.5: It also flipped the Sugar Bowl, from Notre Dame to Utah.
  ["s6p5", Wn(6, "flipped", 1) - 2],
  // 6.6: Champion? Still Georgia.
  ["s6p6", Wn(6, "champion", 1) - 2],
  // 7.0: 12 tries in all. Champions changed: 0.
  ["s7p0", A(7)],
  // 7.1: Georgia for Claude, GPT and Gemini. Utah for Grok.
  ["s7p1", Wn(7, "georgia", 1) - 2],
  // 8.0: Next, the Fiesta Bowl, Dec. 30: Utah against Miami.
  ["s8p0", A(8)],
  // 8.1: All 4 AIs still have Utah.
  ["s8p1", Wn(8, "all", 1) - 2],
  // 8.2: Would you have changed your picks?
  ["s8p2", Wn(8, "would", 1) - 2],
];
const SPECS: Record<string, Spec> = {
  // 4 AIs picked every game of the College Football Playoff.
  s0p0: (s, f) => { const K = Wn(0, "4", 1); void K; return four(s, f, { gpt: "grin" }, 1, K); },
  // Then round 1 was played.
  s0p1: (s, f) => { const K = Wn(0, "then", 1); void K; return wide(s, f, res(), ["Iowa", "Tennessee"]); },
  // So we gave each one a second chance.
  s0p2: (s, f) => { const K = Wn(0, "second", 1); void K; return four(s, f, { claude: "smile", gemini: "smile" }, -1, K); },
  // Not one of them changed its champion.
  s0p3: (s, f) => { const K = Wn(0, "not", 1); void K; return four(s, f, { claude: "set", gpt: "set", grok: "set", gemini: "set" }, 1, K); },
  // And only one switched a single pick.
  s0p4: (s, f) => { const K = Wn(0, "only", 1); void K; return ai(s, f, "gpt", "set", -1, K); },
  // Each AI got the 4 real results, and its own picks from before.
  s1p0: (s, f) => { const K = Wn(1, "each", 1); void K; return bd(s, f, how([...on(f, K, 0), ...on(f, W(1, "own"), 1)]), -1, K); },
  // Then it picked the 7 games left, again.
  s1p1: (s, f) => { const K = Wn(1, "picked", 1); void K; return bd(s, f, how([0, 1, 2]), 1, K); },
  // Keep any pick, or change any of them.
  s1p2: (s, f) => { const K = Wn(1, "keep", 1); void K; return four(s, f, {}, -1, K); },
  // Its first picks still count for the scoring.
  s1p3: (s, f) => { const K = Wn(1, "first", 1); void K; return bd(s, f, how([3]), 1, K); },
  // Round 1: BYU beat Indiana, 31-21.
  s2p0: (s, f) => { const K = Wn(2, "round", 1); void K; return hc(s, f, "BYU", "Indiana", "grin", 1, K); },
  // Iowa won at Tennessee, by 1.
  s2p1: (s, f) => { const K = Wn(2, "iowa", 1); void K; return hc(s, f, "Iowa", "Tennessee", "grin", -1, K); },
  // Texas beat Boise State, 44-18.
  s2p2: (s, f) => { const K = Wn(2, "texas", 1); void K; return hc(s, f, "Texas", "Boise State", "grin", 1, K); },
  // And Miami beat Texas Tech, 35-33, in double overtime.
  s2p3: (s, f) => { const K = Wn(2, "and", 1); void K; return hc(s, f, "Miami", "Texas Tech", "grin", -1, K); },
  // Their first picks? Every AI had Tennessee.
  s3p0: (s, f) => { const K = Wn(3, "their", 1); void K; return bd(s, f, res([1]), 1, K, ["Tennessee", "Iowa"]); },
  // Claude also had Indiana.
  s3p1: (s, f) => { const K = Wn(3, "claude", 1); void K; return ai(s, f, "claude", "dazed", -1, K, ["Indiana", "BYU"]); },
  // So GPT, Grok and Gemini went 3 for 4. Claude, 2.
  s3p2: (s, f) => { const K = Wn(3, "so", 1); void K; return bd(s, f, r1score([0, 1, 2]), 1, K); },
  // So, did anyone change its mind? Claude first.
  s4p0: (s, f) => { const K = Wn(4, "claude", 1); void K; return ai(s, f, "claude", "set", 1, K); },
  // It kept every pick. The same 7 winners, all 3 times we asked.
  s4p1: (s, f) => { const K = Wn(4, "it", 1); void K; return ai(s, f, "claude", "smile", -1, K); },
  // Its title game moved by 1 point: Georgia over Utah, 27-24.
  s4p2: (s, f) => { const K = Wn(4, "title", 1); void K; return two(s, f, ["Georgia", "grin"], ["Utah", "set"], 1, K); },
  // Its reason: the four results did not alter the strength evidence.
  s4p3: (s, f) => { const K = Wn(4, "reason", 1); void K; return bd(s, f, clq(), -1, K); },
  // Grok and Gemini: the same 7 winners too, in every try.
  s5p0: (s, f) => { const K = Wn(5, "grok", 1); void K; return four(s, f, { grok: "smile", gemini: "smile" }, 1, K); },
  // Grok still has Utah beating Georgia.
  s5p1: (s, f) => { const K = Wn(5, "grok", 2); void K; return ai(s, f, "grok", "grin", -1, K, ["Utah", "Georgia"]); },
  // Utah's 13-0 season, it says, still outranks everyone.
  s5p2: (s, f) => { const K = Wn(5, "utahs", 1); void K; return bd(s, f, gkq(), 1, K, ["Utah", "Georgia"]); },
  // Gemini still has Georgia over Notre Dame.
  s5p3: (s, f) => { const K = Wn(5, "gemini", 2); void K; return ai(s, f, "gemini", "grin", -1, K, ["Georgia", "Notre Dame"]); },
  // Only GPT switched any picks.
  s6p0: (s, f) => { const K = Wn(6, "only", 1); void K; return ai(s, f, "gpt", "set", 1, K); },
  // Before, it had Texas winning the Rose Bowl.
  s6p1: (s, f) => { const K = Wn(6, "before", 1); void K; return bd(s, f, rose([0]), -1, K, ["Texas", "Wake Forest"]); },
  // Then Texas won by 26.
  s6p2: (s, f) => { const K = Wn(6, "then", 1); void K; return hc(s, f, "Texas", "Boise State", "grin", 1, K); },
  // And GPT dropped Texas, for Wake Forest, 34-31.
  s6p3: (s, f) => { const K = Wn(6, "dropped", 1); void K; return bd(s, f, rose([0, 1]), -1, K, ["Wake Forest", "Texas"]); },
  // Its least sure pick: 52 out of 100.
  s6p4: (s, f) => { const K = Wn(6, "least", 1); void K; return bd(s, f, rose([2]), 1, K, ["Wake Forest", "Texas"]); },
  // It also flipped the Sugar Bowl, from Notre Dame to Utah.
  s6p5: (s, f) => { const K = Wn(6, "flipped", 1); void K; return two(s, f, ["Utah", "grin"], ["Notre Dame", "dazed"], -1, K); },
  // Champion? Still Georgia.
  s6p6: (s, f) => { const K = Wn(6, "champion", 1); void K; return hc(s, f, "Georgia", "Utah", "grin", 1, K); },
  // 12 tries in all. Champions changed: 0.
  s7p0: (s, f) => { const K = Wn(7, "12", 1); void K; return bd(s, f, champs([0, 1, 2, 3]), -1, K); },
  // Georgia for Claude, GPT and Gemini. Utah for Grok.
  s7p1: (s, f) => { const K = Wn(7, "georgia", 1); void K; return two(s, f, ["Georgia", "grin"], ["Utah", "grin"], 1, K); },
  // Next, the Fiesta Bowl, Dec. 30: Utah against Miami.
  s8p0: (s, f) => { const K = Wn(8, "next", 1); void K; return two(s, f, ["Utah", "set"], ["Miami", "set"], -1, K); },
  // All 4 AIs still have Utah.
  s8p1: (s, f) => { const K = Wn(8, "all", 1); void K; return four(s, f, {}, 1, K); },
  // Would you have changed your picks?
  s8p2: (s, f) => { const K = Wn(8, "would", 1); void K; return aside(four(s, f, { claude: "smile", gpt: "grin", grok: "smile", gemini: "grin" }, -1, K), 0.3); },
};
export const STORY = makeStory(CUTS, TOTAL, SPECS);
const B = (g: string) => STORY.SHOTS.find((x) => x.g === g)!.b;
export const ITEMS = (): Item[] => ([
  { key: "s0p4-i", kind: "tag", text: "GPT-6.1 TERRA", y: 18.2, bg: "#12a37f", f0: Wn(0, "only", 1), f1: B("s0p4") },
  { key: "s2p0-i", kind: "pill", text: "31-21", sub: "Final: BYU", y: 24.5, size: 104, f0: Wn(2, "round", 1), f1: B("s2p0") },
  { key: "s2p1-i", kind: "pill", text: "25-24", sub: "Final: Iowa", y: 24.5, size: 104, f0: Wn(2, "iowa", 1), f1: B("s2p1") },
  { key: "s2p2-i", kind: "pill", text: "44-18", sub: "Final: Texas", y: 24.5, size: 104, f0: Wn(2, "texas", 1), f1: B("s2p2") },
  { key: "s2p3-i", kind: "pill", text: "35-33", sub: "Final: Miami (2OT)", y: 24.5, size: 104, f0: Wn(2, "and", 1), f1: B("s2p3") },
  { key: "s3p1-i", kind: "tag", text: "CLAUDE HAIKU 5.5", y: 18.2, bg: "#d97745", f0: Wn(3, "claude", 1), f1: B("s3p1") },
  { key: "s4p0-i", kind: "tag", text: "CLAUDE HAIKU 5.5", y: 18.2, bg: "#d97745", f0: Wn(4, "claude", 1), f1: B("s4p0") },
  { key: "s4p2-i", kind: "pill", text: "27-24", sub: "Claude's title game", y: 24.5, size: 104, f0: Wn(4, "title", 1), f1: B("s4p2") },
  { key: "s5p1-i", kind: "tag", text: "GROK 4.7", y: 18.2, bg: "#22222a", f0: Wn(5, "grok", 2), f1: B("s5p1") },
  { key: "s5p3-i", kind: "tag", text: "GEMINI 4 HYDROGEN", y: 18.2, bg: "#3f7fe8", f0: Wn(5, "gemini", 2), f1: B("s5p3") },
  { key: "s6p0-i", kind: "tag", text: "GPT-6.1 TERRA", y: 18.2, bg: "#12a37f", f0: Wn(6, "only", 1), f1: B("s6p0") },
  { key: "s6p2-i", kind: "pill", text: "44-18", sub: "Final: Texas", y: 24.5, size: 104, f0: Wn(6, "then", 1), f1: B("s6p2") },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.size }));
/** caption words left out where a label says them: [first frame, end frame) */
export const CAPTION_MUTE: [number, number][] = [];
