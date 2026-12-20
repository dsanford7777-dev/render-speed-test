// R1CardByu: the narration, written by experiments/cfp/scorecard_video.py (run it again to change it).
// Results: picks-2026.json.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Four A.I.s picked the first game of the playoff, Indiana at BYU. Three took BYU. Claude took Indiana, all three times we asked.", show: "4 AIs picked the first game of the playoff, Indiana at BYU. 3 took BYU. Claude took Indiana, all 3 times we asked." },
  { say: "Claude's reasons: Indiana's bigger scoring margin, and its Big Ten title. GPT and Gemini pointed to BYU's wins at home. Grok's reason: BYU's higher committee rank.", show: "Claude's reasons: Indiana's bigger scoring margin, and its Big Ten title. GPT and Gemini pointed to BYU's wins at home. Grok's reason: BYU's higher committee rank." },
  { say: "Friday night, they played. BYU won, thirty-one, twenty-one. The other three were right. Claude was the one that missed.", show: "Friday night, they played. BYU won, 31-21. The other 3 were right. Claude was the one that missed." },
  { say: "Now the scores they wrote. Closest score: Gemini, with twenty-seven, twenty-three.", show: "Now the scores they wrote. Closest score: Gemini, with 27-23." },
  { say: "After round one, Claude is one point out of first, with two of four. BYU plays Georgia next, in the Peach Bowl, on New Year's Day. All four A.I.s have Georgia. Were you with Claude, or the other three?", show: "After round 1, Claude is 1 point out of first, with 2 of 4. BYU plays Georgia next, in the Peach Bowl, on New Year's Day. All 4 AIs have Georgia. Were you with Claude, or the other 3?" },
];

const WPS = 3.0, PAUSE = 0.35;
const spoken = (s: string) => s.split(/[\s-]+/).filter(Boolean).length;
const est = (): [number, number][] => { let t = 0; return SEGMENTS.map((s) => { const a = t, b = a + spoken(s.say) / WPS; t = b + PAUSE; return [Math.round(a * 100) / 100, Math.round(b * 100) / 100]; }); };
/** [start, end] seconds per segment; replaced by scripts/align.py once the voice exists */
// __SEG_TIMES__
export const SEG_TIMES: [number, number][] = [[0.0, 7.67], [8.02, 16.68], [17.03, 24.03], [24.38, 28.72], [29.07, 42.07]];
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
