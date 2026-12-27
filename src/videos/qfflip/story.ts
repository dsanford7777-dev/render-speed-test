// QfFlip: written by experiments/cfp/qfcard_video.py from the real results and run cfp-picks-1 (run it again to change
// it). TEST RESULTS from a.json, not real.
// The shots are on the shared football set (../easyfb); the boards hold the AIs' official picks and the real results, and
// coaches in team colours stand for the teams named. Every sentence and its source: claims.md.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, bracket, desk, host, coach, coaches, screen, aside, Item, Spec, Vid } from "../easyfb/kit";
import { asBoard as SB } from "../easyfb/bracket";
import { page, NAVY, DARKB } from "../easyfb/boards";

const VID: Vid = { name: "QfFlip", teams: ["Texas", "Wake Forest"] };
const { A, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
const BR = bracket(VID), DESK = desk(VID), HOST = host(VID), COACH = coach(VID), COACHES = coaches(VID), SCREEN = screen(VID);
void SCREEN; void NAVY; void DARKB; void SB; void HOST; void COACHES;

const two = (hi: number[] = []) => page("qfflip_two", "GPT, ROSE BOWL", ["FIRST TIME:", "TEXAS, 3 OF 3", "ASKED AGAIN:", "WAKE FOREST, 3 OF 3"], hi, NAVY, true);
const why = (hi: number[] = []) => page("qfflip_why", "GPT, SECOND TIME", ["\"PROLIFIC OFFENSE\"", "\"ACC TITLE\"", "\"12-1 RECORD\""], hi, DARKB, false);

const CUTS: [string, number][] = [
  // 0.0: GPT had Texas winning the Rose Bowl. Then it talked itself out of it.
  ["s0p0", 0],
  // 0.1: Texas won, 28-24.
  ["s0p1", Wn(0, "texas", 2) - 2],
  // 1.0: Before the playoff, we asked 3 times. GPT said Texas every time.
  ["s1p0", A(1)],
  // 1.1: The other 3 AI models all had Wake Forest.
  ["s1p1", Wn(1, "the", 2) - 2],
  // 2.0: Then Texas beat Boise State by 26.
  ["s2p0", A(2)],
  // 2.1: We showed GPT that score and asked again. 3 out of 3 times, it switched to Wake Forest.
  ["s2p1", Wn(2, "we", 1) - 2],
  // 2.2: Its reasons: the offense, the ACC title, and the record.
  ["s2p2", Wn(2, "its", 1) - 2],
  // 3.0: Luckily for GPT, we only score the first picks. So it gets the point.
  ["s3p0", A(3)],
  // 3.1: Do you stick with your first pick, or change it?
  ["s3p1", Wn(3, "do", 1) - 2],
];
const SPECS: Record<string, Spec> = {
  // GPT had Texas winning the Rose Bowl. Then it talked itself out of it.
  s0p0: (s, f) => { const K = Wn(0, "talked", 1); return HOST(s, f, "ai:gpt", "set", 1, K, 0, { teams: ["Texas", "Wake Forest"] }); },
  // Texas won, 28-24.
  s0p1: (s, f) => { const K = Wn(0, "won", 1); return COACH(s, f, "coach@Texas:headset", -6, "grin", -1, K, { teams: ["Texas", "Wake Forest"] }); },
  // Before the playoff, we asked 3 times. GPT said Texas every time.
  s1p0: (s, f) => { const K = Wn(1, "texas", 1); return BR(s, f, two([1]), 1, K, { teams: ["Texas", "Wake Forest"] }); },
  // The other 3 AI models all had Wake Forest.
  s1p1: (s, f) => { const K = Wn(1, "wake", 1); return DESK(s, f, {"ai:gpt": "grin"}, -1, K); },
  // Then Texas beat Boise State by 26.
  s2p0: (s, f) => { const K = Wn(2, "26", 1); return COACH(s, f, "coach@Texas:headset", 6, "grin", 1, K, { teams: ["Texas", "Boise State"] }); },
  // We showed GPT that score and asked again. 3 out of 3 times, it switched to Wake Forest.
  s2p1: (s, f) => { const K = Wn(2, "switched", 1); return BR(s, f, two([3]), -1, K, { teams: ["Texas", "Wake Forest"] }); },
  // Its reasons: the offense, the ACC title, and the record.
  s2p2: (s, f) => { const K = Wn(2, "offense", 1); return BR(s, f, why([0, 1, 2]), 1, K, { teams: ["Texas", "Wake Forest"] }); },
  // Luckily for GPT, we only score the first picks. So it gets the point.
  s3p0: (s, f) => { const K = Wn(3, "point", 1); return HOST(s, f, "ai:gpt", "grin", -1, K, 0, { teams: ["Texas", "Wake Forest"] }); },
  // Do you stick with your first pick, or change it?
  s3p1: (s, f) => { const K = Wn(3, "first", 2); return aside(DESK(s, f, {"ai:claude": "smile", "ai:gpt": "grin", "ai:grok": "smile", "ai:gemini": "grin"}, 1, K), 0.3); },
};
export const STORY = makeStory(CUTS, TOTAL, SPECS);
const B = (g: string) => STORY.SHOTS.find((x) => x.g === g)!.b;
export const ITEMS = (): Item[] => ([
  { key: "s0p0", kind: "tag", text: "GPT-6.1 TERRA", y: 18.2, bg: "#12a37f", f0: Wn(0, "talked", 1), f1: B("s0p0") },
  { key: "s0p1", kind: "pill", text: "28-24", sub: "Final: Texas", y: 24.5, size: 104, f0: Wn(0, "won", 1), f1: B("s0p1") },
  { key: "s3p0", kind: "tag", text: "GPT-6.1 TERRA", y: 18.2, bg: "#12a37f", f0: Wn(3, "point", 1), f1: B("s3p0") },
] as Item[]).filter((i) => i.f1 > i.f0);
/** caption words left out where a label says them: [first frame, end frame) */
export const CAPTION_MUTE: [number, number][] = [];
