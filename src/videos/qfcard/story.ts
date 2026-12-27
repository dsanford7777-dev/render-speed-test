// QfCard: written by experiments/cfp/qfcard_video.py from the real results and run cfp-picks-1 (run it again to change
// it). TEST RESULTS from a.json, not real.
// The shots are on the shared football set (../easyfb); the boards hold the AIs' official picks and the real results, and
// coaches in team colours stand for the teams named. Every sentence and its source: claims.md.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, bracket, desk, host, coach, coaches, screen, aside, Item, Spec, Vid } from "../easyfb/kit";
import { asBoard as SB } from "../easyfb/bracket";
import { page, NAVY, DARKB } from "../easyfb/boards";

const VID: Vid = { name: "QfCard", teams: ["Georgia", "Utah"] };
const { A, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
const BR = bracket(VID), DESK = desk(VID), HOST = host(VID), COACH = coach(VID), COACHES = coaches(VID), SCREEN = screen(VID);
void SCREEN; void NAVY; void DARKB; void SB; void HOST; void COACHES;

const rules = (hi: number[] = []) => page("qfcard_rules", "THE RULES", ["RIGHT WINNER: 1 POINT", "11 GAMES", "FIRST PICKS ONLY"], hi, DARKB, false);
const r1 = (hi: number[] = []) => page("qfcard_r1", "AFTER ROUND 1", ["GPT: 3 OF 4", "GROK: 3 OF 4", "GEMINI: 3 OF 4", "CLAUDE: 2 OF 4"], hi, NAVY, true);
const whorose = (hi: number[] = []) => page("qfcard_whorose", "ROSE BOWL PICKS", ["CLAUDE: WAKE FOREST 31-24", "GPT: TEXAS 30-27", "GROK: WAKE FOREST 34-30", "GEMINI: WAKE FOREST 31-27"], hi, NAVY, true);
const whofiesta = (hi: number[] = []) => page("qfcard_whofiesta", "FIESTA BOWL PICKS", ["CLAUDE: UTAH 31-24", "GPT: UTAH 34-31", "GROK: UTAH 42-31", "GEMINI: UTAH 31-28"], hi, NAVY, true);
const whopeach = (hi: number[] = []) => page("qfcard_whopeach", "PEACH BOWL PICKS", ["CLAUDE: GEORGIA 35-17", "GPT: GEORGIA 34-20", "GROK: GEORGIA 41-24", "GEMINI: GEORGIA 38-17"], hi, NAVY, true);
const whocotton = (hi: number[] = []) => page("qfcard_whocotton", "COTTON BOWL PICKS", ["CLAUDE: NOTRE DAME 30-20", "GPT: NOTRE DAME 27-20", "GROK: NOTRE DAME 31-28", "GEMINI: NOTRE DAME 27-20"], hi, NAVY, true);
const stand = (hi: number[] = []) => page("qfcard_stand", "AFTER 8 GAMES", ["GPT: 7 OF 8", "GROK: 6 OF 8", "GEMINI: 6 OF 8", "CLAUDE: 5 OF 8"], hi, NAVY, true);
const champs = (hi: number[] = []) => page("qfcard_champs", "CHAMPION PICKS", ["CLAUDE: GEORGIA", "GPT: GEORGIA", "GROK: UTAH", "GEMINI: GEORGIA"], hi, NAVY, true);

const CUTS: [string, number][] = [
  // 0.0: 4 AI models picked every College Football Playoff game before kickoff.
  ["s0p0", 0],
  // 0.1: Only one of them had Texas beating Wake Forest.
  ["s0p1", Wn(0, "only", 1) - 2],
  // 0.2: Texas won, and now GPT is alone in first.
  ["s0p2", Wn(0, "texas", 2) - 2],
  // 1.0: The rules are simple. Get the winner right, get 1 point.
  ["s1p0", A(1)],
  // 1.1: There are 11 games, and only the first picks count.
  ["s1p1", Wn(1, "there", 1) - 2],
  // 1.2: After round 1, GPT, Grok and Gemini had 3. Claude had 2.
  ["s1p2", Wn(1, "after", 1) - 2],
  // 2.0: Start with the Rose Bowl, Wake Forest against Texas.
  ["s2p0", A(2)],
  // 2.1: Texas won, 28-24.
  ["s2p1", Wn(2, "texas", 2) - 2],
  // 2.2: It's the only quarterfinal they disagreed on.
  ["s2p2", Wn(2, "its", 1) - 2],
  // 2.3: GPT stood alone with Texas. Its reason: Texas won at Tennessee, and played a tougher schedule.
  ["s2p3", Wn(2, "gpt", 1) - 2],
  // 2.4: Grok took Wake Forest for 3 words: "Wake better record."
  ["s2p4", Wn(2, "grok", 1) - 2],
  // 2.5: But here's the twist. We asked again after round 1, and GPT switched to Wake Forest.
  ["s2p5", Wn(2, "but", 1) - 2],
  // 2.6: First picks count, so it keeps the point.
  ["s2p6", Wn(2, "first", 1) - 2],
  // 3.0: The Fiesta Bowl, Utah against Miami.
  ["s3p0", A(3)],
  // 3.1: Utah won, 27-24.
  ["s3p1", Wn(3, "utah", 2) - 2],
  // 3.2: All 4 had Utah, so everybody gets the point.
  ["s3p2", Wn(3, "all", 1) - 2],
  // 3.3: Grok was the surest, at 85 out of 100.
  ["s3p3", Wn(3, "grok", 1) - 2],
  // 3.4: Closest guess: Claude, 31-24.
  ["s3p4", Wn(3, "closest", 1) - 2],
  // 4.0: The Peach Bowl, Georgia against BYU.
  ["s4p0", A(4)],
  // 4.1: Georgia won, 38-14.
  ["s4p1", Wn(4, "georgia", 2) - 2],
  // 4.2: All 4 had Georgia, so everybody gets the point.
  ["s4p2", Wn(4, "all", 1) - 2],
  // 4.3: No AI saw it being that easy. The biggest margin was 21.
  ["s4p3", Wn(4, "no", 1) - 2],
  // 5.0: The Cotton Bowl, Notre Dame against Iowa.
  ["s5p0", A(5)],
  // 5.1: Notre Dame won, 30-17.
  ["s5p1", Wn(5, "notre", 2) - 2],
  // 5.2: All 4 had Notre Dame, so everybody gets the point.
  ["s5p2", Wn(5, "all", 1) - 2],
  // 5.3: They all expected Tennessee here, not Iowa. But only the winner counts.
  ["s5p3", Wn(5, "they", 1) - 2],
  // 6.0: So, 8 games in, GPT leads with 7.
  ["s6p0", A(6)],
  // 6.1: Grok and Gemini have 6. Claude has 5.
  ["s6p1", Wn(6, "grok", 1) - 2],
  // 6.2: And every champion pick is still alive: Georgia for 3 of them, Utah for Grok.
  ["s6p2", Wn(6, "and", 2) - 2],
  // 7.0: 3 games left. The Orange Bowl is Georgia against Texas.
  ["s7p0", A(7)],
  // 7.1: The Sugar Bowl is Utah against Notre Dame.
  ["s7p1", Wn(7, "the", 2) - 2],
  // 7.2: That one splits them: Claude and Grok have Utah, GPT and Gemini have Notre Dame.
  ["s7p2", Wn(7, "that", 1) - 2],
  // 7.3: And Claude and Gemini can't finish first anymore.
  ["s7p3", Wn(7, "and", 3) - 2],
  // 8.0: So it's Georgia, Texas, Utah or Notre Dame. Who are you taking?
  ["s8p0", A(8)],
  // 8.1: Next, we give Alabama Boise State's spot.
  ["s8p1", Wn(8, "next", 1) - 2],
];
const SPECS: Record<string, Spec> = {
  // 4 AI models picked every College Football Playoff game before kickoff.
  s0p0: (s, f) => { const K = Wn(0, "picked", 1); return DESK(s, f, {"ai:gpt": "grin"}, 1, K); },
  // Only one of them had Texas beating Wake Forest.
  s0p1: (s, f) => { const K = Wn(0, "texas", 1); return HOST(s, f, "ai:gpt", "set", 1, K, 0, { teams: ["Texas", "Wake Forest"] }); },
  // Texas won, and now GPT is alone in first.
  s0p2: (s, f) => { const K = Wn(0, "alone", 1); return COACH(s, f, "coach@Texas:headset", -6, "grin", -1, K, { teams: ["Texas", "Wake Forest"] }); },
  // The rules are simple. Get the winner right, get 1 point.
  s1p0: (s, f) => { const K = Wn(1, "1", 1); return BR(s, f, rules([0]), 1, K); },
  // There are 11 games, and only the first picks count.
  s1p1: (s, f) => { const K = Wn(1, "first", 1); return BR(s, f, rules([1, 2]), -1, K); },
  // After round 1, GPT, Grok and Gemini had 3. Claude had 2.
  s1p2: (s, f) => { const K = Wn(1, "3", 1); return SCREEN(s, f, SB(r1([0, 1, 2])), K); },
  // Start with the Rose Bowl, Wake Forest against Texas.
  s2p0: (s, f) => { const K = Wn(2, "start", 1); return COACHES(s, f, ["coach@Wake Forest:headset", "set"], ["coach@Texas:headset", "set"], 1, K, { teams: ["Wake Forest", "Texas"] }); },
  // Texas won, 28-24.
  s2p1: (s, f) => { const K = Wn(2, "won", 1); return COACH(s, f, "coach@Texas:headset", 6, "grin", 1, K, { teams: ["Texas", "Wake Forest"] }); },
  // It's the only quarterfinal they disagreed on.
  s2p2: (s, f) => { const K = Wn(2, "disagreed", 1); return BR(s, f, whorose([1]), -1, K, { teams: ["Texas", "Wake Forest"] }); },
  // GPT stood alone with Texas. Its reason: Texas won at Tennessee, and played a tougher schedule.
  s2p3: (s, f) => { const K = Wn(2, "alone", 1); return HOST(s, f, "ai:gpt", "grin", 1, K, 0, { teams: ["Texas", "Wake Forest"] }); },
  // Grok took Wake Forest for 3 words: "Wake better record."
  s2p4: (s, f) => { const K = Wn(2, "3", 1); return HOST(s, f, "ai:grok", "dazed", -1, K, 0, { teams: ["Texas", "Wake Forest"] }); },
  // But here's the twist. We asked again after round 1, and GPT switched to Wake Forest.
  s2p5: (s, f) => { const K = Wn(2, "switched", 1); return COACH(s, f, "coach@Wake Forest:headset", 6, "dazed", 1, K, { teams: ["Wake Forest", "Texas"] }); },
  // First picks count, so it keeps the point.
  s2p6: (s, f) => { const K = Wn(2, "point", 1); return DESK(s, f, {"ai:gpt": "grin"}, -1, K); },
  // The Fiesta Bowl, Utah against Miami.
  s3p0: (s, f) => { const K = Wn(3, "the", 1); return COACHES(s, f, ["coach@Utah:headset", "set"], ["coach@Miami:headset", "set"], -1, K, { teams: ["Utah", "Miami"] }); },
  // Utah won, 27-24.
  s3p1: (s, f) => { const K = Wn(3, "won", 1); return COACH(s, f, "coach@Utah:headset", -6, "grin", -1, K, { teams: ["Utah", "Miami"] }); },
  // All 4 had Utah, so everybody gets the point.
  s3p2: (s, f) => { const K = Wn(3, "everybody", 1); return BR(s, f, whofiesta([0, 1, 2, 3]), 1, K, { teams: ["Utah", "Miami"] }); },
  // Grok was the surest, at 85 out of 100.
  s3p3: (s, f) => { const K = Wn(3, "85", 1); return HOST(s, f, "ai:grok", "grin", -1, K, 0, { teams: ["Utah", "Miami"] }); },
  // Closest guess: Claude, 31-24.
  s3p4: (s, f) => { const K = Wn(3, "closest", 1); return HOST(s, f, "ai:claude", "grin", 1, K, 0, { teams: ["Utah", "Miami"] }); },
  // The Peach Bowl, Georgia against BYU.
  s4p0: (s, f) => { const K = Wn(4, "the", 1); return COACHES(s, f, ["coach@Georgia:headset", "set"], ["coach@BYU:headset", "set"], 1, K, { teams: ["Georgia", "BYU"] }); },
  // Georgia won, 38-14.
  s4p1: (s, f) => { const K = Wn(4, "won", 1); return COACH(s, f, "coach@Georgia:headset", 6, "grin", 1, K, { teams: ["Georgia", "BYU"] }); },
  // All 4 had Georgia, so everybody gets the point.
  s4p2: (s, f) => { const K = Wn(4, "everybody", 1); return BR(s, f, whopeach([0, 1, 2, 3]), -1, K, { teams: ["Georgia", "BYU"] }); },
  // No AI saw it being that easy. The biggest margin was 21.
  s4p3: (s, f) => { const K = Wn(4, "margin", 1); return HOST(s, f, "ai:gemini", "set", 1, K, 0, { teams: ["Georgia", "BYU"] }); },
  // The Cotton Bowl, Notre Dame against Iowa.
  s5p0: (s, f) => { const K = Wn(5, "the", 1); return COACHES(s, f, ["coach@Notre Dame:headset", "set"], ["coach@Iowa:headset", "set"], -1, K, { teams: ["Notre Dame", "Iowa"] }); },
  // Notre Dame won, 30-17.
  s5p1: (s, f) => { const K = Wn(5, "won", 1); return COACH(s, f, "coach@Notre Dame:headset", -6, "grin", -1, K, { teams: ["Notre Dame", "Iowa"] }); },
  // All 4 had Notre Dame, so everybody gets the point.
  s5p2: (s, f) => { const K = Wn(5, "everybody", 1); return BR(s, f, whocotton([0, 1, 2, 3]), 1, K, { teams: ["Notre Dame", "Iowa"] }); },
  // They all expected Tennessee here, not Iowa. But only the winner counts.
  s5p3: (s, f) => { const K = Wn(5, "tennessee", 1); return COACH(s, f, "coach@Iowa:headset", -6, "dazed", -1, K, { teams: ["Iowa", "Notre Dame"] }); },
  // So, 8 games in, GPT leads with 7.
  s6p0: (s, f) => { const K = Wn(6, "gpt", 1); return BR(s, f, stand([0]), 1, K); },
  // Grok and Gemini have 6. Claude has 5.
  s6p1: (s, f) => { const K = Wn(6, "6", 1); return SCREEN(s, f, SB(stand([1, 2, 3])), K); },
  // And every champion pick is still alive: Georgia for 3 of them, Utah for Grok.
  s6p2: (s, f) => { const K = Wn(6, "alive", 1); return BR(s, f, champs([0, 1, 2, 3]), -1, K); },
  // 3 games left. The Orange Bowl is Georgia against Texas.
  s7p0: (s, f) => { const K = Wn(7, "orange", 1); return COACHES(s, f, ["coach@Georgia:headset", "set"], ["coach@Texas:headset", "set"], 1, K, { teams: ["Georgia", "Texas"] }); },
  // The Sugar Bowl is Utah against Notre Dame.
  s7p1: (s, f) => { const K = Wn(7, "sugar", 1); return COACHES(s, f, ["coach@Utah:headset", "set"], ["coach@Notre Dame:headset", "set"], -1, K, { teams: ["Utah", "Notre Dame"] }); },
  // That one splits them: Claude and Grok have Utah, GPT and Gemini have Notre Dame.
  s7p2: (s, f) => { const K = Wn(7, "splits", 1); return DESK(s, f, {"ai:grok": "grin", "ai:gpt": "set"}, 1, K); },
  // And Claude and Gemini can't finish first anymore.
  s7p3: (s, f) => { const K = Wn(7, "first", 1); return DESK(s, f, {"ai:claude": "dazed", "ai:gpt": "grin", "ai:grok": "grin", "ai:gemini": "dazed"}, 1, K); },
  // So it's Georgia, Texas, Utah or Notre Dame. Who are you taking?
  s8p0: (s, f) => { const K = Wn(8, "who", 1); return DESK(s, f, {"ai:claude": "smile", "ai:gpt": "grin", "ai:grok": "smile", "ai:gemini": "grin"}, -1, K); },
  // Next, we give Alabama Boise State's spot.
  s8p1: (s, f) => { const K = Wn(8, "alabama", 1); return aside(COACH(s, f, "coach@Alabama:headset", 6, "smile", 1, K, { teams: ["Alabama", "Boise State"] }), 0.3); },
};
export const STORY = makeStory(CUTS, TOTAL, SPECS);
const B = (g: string) => STORY.SHOTS.find((x) => x.g === g)!.b;
export const ITEMS = (): Item[] => ([
  { key: "s0p1", kind: "tag", text: "GPT-6.1 TERRA", y: 18.2, bg: "#12a37f", f0: Wn(0, "texas", 1), f1: B("s0p1") },
  { key: "s2p1", kind: "pill", text: "28-24", sub: "Final: Texas", y: 24.5, size: 104, f0: Wn(2, "won", 1), f1: B("s2p1") },
  { key: "s2p3", kind: "tag", text: "GPT-6.1 TERRA", y: 18.2, bg: "#12a37f", f0: Wn(2, "alone", 1), f1: B("s2p3") },
  { key: "s2p4", kind: "tag", text: "GROK 4.7", y: 18.2, bg: "#22222a", f0: Wn(2, "3", 1), f1: B("s2p4") },
  { key: "s3p1", kind: "pill", text: "27-24", sub: "Final: Utah", y: 24.5, size: 104, f0: Wn(3, "won", 1), f1: B("s3p1") },
  { key: "s3p3", kind: "tag", text: "GROK 4.7", y: 18.2, bg: "#22222a", f0: Wn(3, "85", 1), f1: B("s3p3") },
  { key: "s3p4", kind: "tag", text: "CLAUDE HAIKU 5.5", y: 18.2, bg: "#d97745", f0: Wn(3, "closest", 1), f1: B("s3p4") },
  { key: "s4p1", kind: "pill", text: "38-14", sub: "Final: Georgia", y: 24.5, size: 104, f0: Wn(4, "won", 1), f1: B("s4p1") },
  { key: "s5p1", kind: "pill", text: "30-17", sub: "Final: Notre Dame", y: 24.5, size: 104, f0: Wn(5, "won", 1), f1: B("s5p1") },
] as Item[]).filter((i) => i.f1 > i.f0);
/** caption words left out where a label says them: [first frame, end frame) */
export const CAPTION_MUTE: [number, number][] = [];
