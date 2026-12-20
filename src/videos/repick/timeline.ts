// Repick: the narration, written by experiments/cfp/scorecard_video.py (run it again to change it).
// Runs: cfp-picks-1 (first picks) and cfp-repicks-1 (second chance); results: picks-2026.json.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Four A.I.s picked every game of the College Football Playoff. Then round one was played. So we gave each one a second chance. Not one of them changed its champion. And only one switched a single pick.", show: "4 AIs picked every game of the College Football Playoff. Then round 1 was played. So we gave each one a second chance. Not one of them changed its champion. And only one switched a single pick." },
  { say: "Each A.I. got the four real results, and its own picks from before. Then it picked the seven games left, again. Keep any pick, or change any of them. Its first picks still count for the scoring.", show: "Each AI got the 4 real results, and its own picks from before. Then it picked the 7 games left, again. Keep any pick, or change any of them. Its first picks still count for the scoring." },
  { say: "Round one: BYU beat Indiana, thirty-one, twenty-one. Iowa won at Tennessee, by one. Texas beat Boise State, forty-four, eighteen. And Miami beat Texas Tech, thirty-five, thirty-three, in double overtime.", show: "Round 1: BYU beat Indiana, 31-21. Iowa won at Tennessee, by 1. Texas beat Boise State, 44-18. And Miami beat Texas Tech, 35-33, in double overtime." },
  { say: "Their first picks? Every A.I. had Tennessee. Claude also had Indiana. So GPT, Grok and Gemini went three for four. Claude, two.", show: "Their first picks? Every AI had Tennessee. Claude also had Indiana. So GPT, Grok and Gemini went 3 for 4. Claude, 2." },
  { say: "So, did anyone change its mind? Claude first. It kept every pick. The same seven winners, all three times we asked. Its title game moved by one point: Georgia over Utah, twenty-seven, twenty-four. Its reason: the four results did not alter the strength evidence.", show: "So, did anyone change its mind? Claude first. It kept every pick. The same 7 winners, all 3 times we asked. Its title game moved by 1 point: Georgia over Utah, 27-24. Its reason: the four results did not alter the strength evidence." },
  { say: "Grok and Gemini: the same seven winners too, in every try. Grok still has Utah beating Georgia. Utah's thirteen-and-oh season, it says, still outranks everyone. Gemini still has Georgia over Notre Dame.", show: "Grok and Gemini: the same 7 winners too, in every try. Grok still has Utah beating Georgia. Utah's 13-0 season, it says, still outranks everyone. Gemini still has Georgia over Notre Dame." },
  { say: "Only GPT switched any picks. Before, it had Texas winning the Rose Bowl. Then Texas won by twenty-six. And GPT dropped Texas, for Wake Forest, thirty-four, thirty-one. Its least sure pick: fifty-two out of a hundred. It also flipped the Sugar Bowl, from Notre Dame to Utah. Champion? Still Georgia.", show: "Only GPT switched any picks. Before, it had Texas winning the Rose Bowl. Then Texas won by 26. And GPT dropped Texas, for Wake Forest, 34-31. Its least sure pick: 52 out of 100. It also flipped the Sugar Bowl, from Notre Dame to Utah. Champion? Still Georgia." },
  { say: "Twelve tries in all. Champions changed: zero. Georgia for Claude, GPT and Gemini. Utah for Grok.", show: "12 tries in all. Champions changed: 0. Georgia for Claude, GPT and Gemini. Utah for Grok." },
  { say: "Next, the Fiesta Bowl, December thirtieth: Utah against Miami. All four A.I.s still have Utah. Would you have changed your picks?", show: "Next, the Fiesta Bowl, Dec. 30: Utah against Miami. All 4 AIs still have Utah. Would you have changed your picks?" },
];

const WPS = 3.0, PAUSE = 0.35;
const spoken = (s: string) => s.split(/[\s-]+/).filter(Boolean).length;
const est = (): [number, number][] => { let t = 0; return SEGMENTS.map((s) => { const a = t, b = a + spoken(s.say) / WPS; t = b + PAUSE; return [Math.round(a * 100) / 100, Math.round(b * 100) / 100]; }); };
/** [start, end] seconds per segment; replaced by scripts/align.py once the voice exists */
// __SEG_TIMES__
export const SEG_TIMES: [number, number][] = [[0.0, 12.33], [12.68, 25.02], [25.37, 36.7], [37.05, 44.38], [44.73, 60.07], [60.42, 71.75], [72.1, 90.1], [90.45, 95.78], [96.13, 103.13]];
// __END_SEG_TIMES__
/** the voice's end; the film ends 8 frames after it */
export const VOICE_END = Math.ceil((SEG_TIMES[SEG_TIMES.length - 1][1] + 0.35) * FPS);
export const TOTAL = VOICE_END + 8;

/** caption words with times (seconds). Estimated: each segment's span shared by word length; align.py swaps in real ones */
export type Word = { w: string; s: number; e: number; seg: number };
// __WORDS__
export const WORDS: Word[] | null = null;
// __END_WORDS__
export const words = (): Word[] => {
  if (WORDS) return WORDS;
  const out: Word[] = [];
  SEGMENTS.forEach((sg, i) => {
    const [a, b] = SEG_TIMES[i], ws = sg.show.split(/\s+/).filter(Boolean);
    const wt = ws.map((w) => 1.2 + w.replace(/[^\w]/g, "").length * (/^\d/.test(w) ? 0.9 : 0.35) + (/[.,?!:]$/.test(w) ? 0.8 : 0));
    const sum = wt.reduce((x, y) => x + y, 0);
    let t = a;
    ws.forEach((w, k) => { const d = ((b - a) * wt[k]) / sum; out.push({ w, s: t, e: t + d, seg: i }); t += d; });
  });
  return out;
};
/** frame of a word's onset inside a segment (first match of `w`, case-insensitive), for cuts and reaction timing */
const norm = (s: string) => s.toLowerCase().replace(/[^\w.]/g, "").replace(/\.+$/, "");
export const wordAt = (seg: number, w: string, fallbackU = 0.5) => {
  const ws = words().filter((x) => x.seg === seg), k = norm(w);
  const hit = ws.find((x) => norm(x.w) === k) ?? ws.find((x) => norm(x.w).startsWith(k));
  const [a, b] = SEG_TIMES[seg];
  return Math.round((hit ? hit.s : a + (b - a) * fallbackU) * FPS);
};
