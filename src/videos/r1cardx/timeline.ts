// R1CardX: the narration, written by experiments/cfp/scorecard_video.py (run it again to change it).
// TEST RESULTS from /tmp/sc/r_ind.json
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Four AIs picked every game of the College Football Playoff. In round one, all four got the same game wrong.", show: "4 AIs picked every game of the College Football Playoff. In round 1, all 4 got the same game wrong." },
  { say: "Boise State at Texas. Texas was the five seed, at home. Boise State, the twelve.", show: "Boise State at Texas. Texas was the 5 seed, at home. Boise State, the 12." },
  { say: "All four took Texas. How sure, out of a hundred? Claude sixty-two, GPT eighty-three, Grok seventy, Gemini eighty-two.", show: "All 4 took Texas. How sure, out of 100? Claude 62, GPT 83, Grok 70, Gemini 82." },
  { say: "Boise State won, twenty-eight, twenty-seven. Every bracket loses that point. GPT loses more: it also had Texas winning the Rose Bowl.", show: "Boise State won, 28-27. Every bracket loses that point. GPT loses more: it also had Texas winning the Rose Bowl." },
  { say: "Next for Boise State: Wake Forest, in the Rose Bowl, on New Year's Day. Claude, Grok and Gemini have Wake Forest. Can Boise State do it again?", show: "Next for Boise State: Wake Forest, in the Rose Bowl, on New Year's Day. Claude, Grok and Gemini have Wake Forest. Can Boise State do it again?" },
];

const WPS = 3.0, PAUSE = 0.35;
const spoken = (s: string) => s.split(/[\s-]+/).filter(Boolean).length;
const est = (): [number, number][] => { let t = 0; return SEGMENTS.map((s) => { const a = t, b = a + spoken(s.say) / WPS; t = b + PAUSE; return [Math.round(a * 100) / 100, Math.round(b * 100) / 100]; }); };
/** [start, end] seconds per segment; replaced by scripts/align.py once the voice exists */
// __SEG_TIMES__
export const SEG_TIMES: [number, number][] = [[0.0, 6.67], [7.02, 12.02], [12.37, 19.37], [19.72, 27.38], [27.73, 36.73]];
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
