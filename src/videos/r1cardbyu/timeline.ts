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
export const SEG_TIMES: [number, number][] = [[0.0, 8.68], [9.08, 19.78], [20.18, 26.68], [27.28, 31.6], [32.04, 43.86]];
// __END_SEG_TIMES__
/** the voice's end; the film ends 8 frames after it */
export const VOICE_END = Math.ceil((SEG_TIMES[SEG_TIMES.length - 1][1] + 0.35) * FPS);
export const TOTAL = VOICE_END + 8;

/** caption words with times (seconds). Estimated: each segment's span shared by word length; align.py swaps in real ones */
export type Word = { w: string; s: number; e: number; seg: number };
// __WORDS__
export const WORDS: Word[] | null = [{"w": "4", "s": 0.0, "e": 0.22, "seg": 0}, {"w": "AIs", "s": 0.22, "e": 0.8, "seg": 0}, {"w": "picked", "s": 0.8, "e": 0.94, "seg": 0}, {"w": "the", "s": 0.94, "e": 1.16, "seg": 0}, {"w": "first", "s": 1.16, "e": 1.36, "seg": 0}, {"w": "game", "s": 1.36, "e": 1.6, "seg": 0}, {"w": "of", "s": 1.6, "e": 1.72, "seg": 0}, {"w": "the", "s": 1.72, "e": 1.82, "seg": 0}, {"w": "playoff,", "s": 1.82, "e": 2.16, "seg": 0}, {"w": "Indiana", "s": 2.9, "e": 2.98, "seg": 0}, {"w": "at", "s": 2.92, "e": 3.3, "seg": 0}, {"w": "BYU.", "s": 3.3, "e": 3.72, "seg": 0}, {"w": "3", "s": 4.34, "e": 4.68, "seg": 0}, {"w": "took", "s": 4.68, "e": 4.96, "seg": 0}, {"w": "BYU.", "s": 4.96, "e": 5.44, "seg": 0}, {"w": "Claude", "s": 6.36, "e": 6.44, "seg": 0}, {"w": "took", "s": 6.36, "e": 6.7, "seg": 0}, {"w": "Indiana,", "s": 6.7, "e": 7.18, "seg": 0}, {"w": "all", "s": 7.56, "e": 7.78, "seg": 0}, {"w": "3", "s": 7.78, "e": 8.02, "seg": 0}, {"w": "times", "s": 8.02, "e": 8.24, "seg": 0}, {"w": "we", "s": 8.24, "e": 8.42, "seg": 0}, {"w": "asked.", "s": 8.42, "e": 8.68, "seg": 0}, {"w": "Claude's", "s": 9.08, "e": 9.32, "seg": 1}, {"w": "reasons:", "s": 9.32, "e": 9.58, "seg": 1}, {"w": "Indiana's", "s": 10.12, "e": 10.58, "seg": 1}, {"w": "bigger", "s": 10.58, "e": 10.88, "seg": 1}, {"w": "scoring", "s": 10.88, "e": 11.3, "seg": 1}, {"w": "margin,", "s": 11.3, "e": 11.66, "seg": 1}, {"w": "and", "s": 12.02, "e": 12.1, "seg": 1}, {"w": "its", "s": 12.06, "e": 12.28, "seg": 1}, {"w": "Big", "s": 12.28, "e": 12.44, "seg": 1}, {"w": "Ten", "s": 12.44, "e": 12.68, "seg": 1}, {"w": "title.", "s": 12.68, "e": 13.02, "seg": 1}, {"w": "GPT", "s": 13.6, "e": 13.96, "seg": 1}, {"w": "and", "s": 13.96, "e": 14.28, "seg": 1}, {"w": "Gemini", "s": 14.28, "e": 14.64, "seg": 1}, {"w": "pointed", "s": 14.64, "e": 15.04, "seg": 1}, {"w": "to", "s": 15.04, "e": 15.28, "seg": 1}, {"w": "BYU's", "s": 15.28, "e": 15.94, "seg": 1}, {"w": "wins", "s": 15.94, "e": 16.14, "seg": 1}, {"w": "at", "s": 16.14, "e": 16.34, "seg": 1}, {"w": "home.", "s": 16.34, "e": 16.64, "seg": 1}, {"w": "Grok's", "s": 17.22, "e": 17.38, "seg": 1}, {"w": "reason:", "s": 17.38, "e": 17.64, "seg": 1}, {"w": "BYU's", "s": 18.2, "e": 18.72, "seg": 1}, {"w": "higher", "s": 18.72, "e": 19.02, "seg": 1}, {"w": "committee", "s": 19.02, "e": 19.4, "seg": 1}, {"w": "rank.", "s": 19.4, "e": 19.78, "seg": 1}, {"w": "Friday", "s": 20.18, "e": 20.32, "seg": 2}, {"w": "night,", "s": 20.32, "e": 20.58, "seg": 2}, {"w": "they", "s": 20.88, "e": 21.0, "seg": 2}, {"w": "played.", "s": 21.0, "e": 21.26, "seg": 2}, {"w": "BYU", "s": 21.72, "e": 22.08, "seg": 2}, {"w": "won,", "s": 22.08, "e": 22.54, "seg": 2}, {"w": "31-21.", "s": 22.72, "e": 23.88, "seg": 2}, {"w": "The", "s": 24.18, "e": 24.32, "seg": 2}, {"w": "other", "s": 24.32, "e": 24.48, "seg": 2}, {"w": "3", "s": 24.48, "e": 24.74, "seg": 2}, {"w": "were", "s": 24.74, "e": 24.92, "seg": 2}, {"w": "right.", "s": 24.92, "e": 25.22, "seg": 2}, {"w": "Claude", "s": 25.7, "e": 25.84, "seg": 2}, {"w": "was", "s": 25.84, "e": 26.06, "seg": 2}, {"w": "the", "s": 26.06, "e": 26.2, "seg": 2}, {"w": "one", "s": 26.2, "e": 26.3, "seg": 2}, {"w": "that", "s": 26.3, "e": 26.44, "seg": 2}, {"w": "missed.", "s": 26.44, "e": 26.68, "seg": 2}, {"w": "Now", "s": 27.28, "e": 27.38, "seg": 3}, {"w": "the", "s": 27.38, "e": 27.56, "seg": 3}, {"w": "scores", "s": 27.56, "e": 27.76, "seg": 3}, {"w": "they", "s": 27.76, "e": 27.98, "seg": 3}, {"w": "wrote.", "s": 27.98, "e": 28.22, "seg": 3}, {"w": "Closest", "s": 28.7, "e": 28.98, "seg": 3}, {"w": "score:", "s": 28.98, "e": 29.24, "seg": 3}, {"w": "Gemini,", "s": 29.7, "e": 29.92, "seg": 3}, {"w": "with", "s": 30.26, "e": 30.34, "seg": 3}, {"w": "27-23.", "s": 30.32, "e": 31.6, "seg": 3}, {"w": "After", "s": 32.04, "e": 32.18, "seg": 4}, {"w": "round", "s": 32.18, "e": 32.42, "seg": 4}, {"w": "1,", "s": 32.42, "e": 32.94, "seg": 4}, {"w": "Claude", "s": 33.34, "e": 33.42, "seg": 4}, {"w": "is", "s": 33.36, "e": 33.6, "seg": 4}, {"w": "1", "s": 33.6, "e": 33.96, "seg": 4}, {"w": "point", "s": 33.96, "e": 34.2, "seg": 4}, {"w": "out", "s": 34.2, "e": 34.4, "seg": 4}, {"w": "of", "s": 34.4, "e": 34.54, "seg": 4}, {"w": "first,", "s": 34.54, "e": 34.82, "seg": 4}, {"w": "with", "s": 35.04, "e": 35.14, "seg": 4}, {"w": "2", "s": 35.14, "e": 35.38, "seg": 4}, {"w": "of", "s": 35.38, "e": 35.5, "seg": 4}, {"w": "4.", "s": 35.5, "e": 35.86, "seg": 4}, {"w": "BYU", "s": 36.26, "e": 36.68, "seg": 4}, {"w": "plays", "s": 36.68, "e": 37.12, "seg": 4}, {"w": "Georgia", "s": 37.12, "e": 37.56, "seg": 4}, {"w": "next,", "s": 37.56, "e": 37.86, "seg": 4}, {"w": "in", "s": 38.06, "e": 38.16, "seg": 4}, {"w": "the", "s": 38.16, "e": 38.26, "seg": 4}, {"w": "Peach", "s": 38.26, "e": 38.52, "seg": 4}, {"w": "Bowl,", "s": 38.52, "e": 38.78, "seg": 4}, {"w": "on", "s": 38.94, "e": 39.06, "seg": 4}, {"w": "New", "s": 39.06, "e": 39.24, "seg": 4}, {"w": "Year's", "s": 39.24, "e": 39.58, "seg": 4}, {"w": "Day.", "s": 39.58, "e": 39.8, "seg": 4}, {"w": "All", "s": 40.3, "e": 40.46, "seg": 4}, {"w": "4", "s": 40.46, "e": 40.76, "seg": 4}, {"w": "AIs", "s": 40.76, "e": 41.26, "seg": 4}, {"w": "have", "s": 41.26, "e": 41.42, "seg": 4}, {"w": "Georgia.", "s": 41.42, "e": 41.8, "seg": 4}, {"w": "Were", "s": 42.3, "e": 42.42, "seg": 4}, {"w": "you", "s": 42.42, "e": 42.52, "seg": 4}, {"w": "with", "s": 42.52, "e": 42.68, "seg": 4}, {"w": "Claude,", "s": 42.68, "e": 43.02, "seg": 4}, {"w": "or", "s": 43.18, "e": 43.34, "seg": 4}, {"w": "the", "s": 43.34, "e": 43.44, "seg": 4}, {"w": "other", "s": 43.44, "e": 43.6, "seg": 4}, {"w": "3?", "s": 43.6, "e": 43.86, "seg": 4}];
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
