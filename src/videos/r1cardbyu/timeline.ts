// R1CardByu: the narration, written by experiments/cfp/scorecard_video.py (run it again to change it).
// Results: picks-2026.json.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Four AIs picked the first game of the playoff, Indiana at BYU. Three took BYU. Claude took Indiana, all three times we asked.", show: "4 AIs picked the first game of the playoff, Indiana at BYU. 3 took BYU. Claude took Indiana, all 3 times we asked." },
  { say: "Claude's reasons: Indiana's bigger scoring margin, and its Big Ten title. GPT and Gemini pointed to BYU's wins at home. Grok's reason: BYU's higher committee rank.", show: "Claude's reasons: Indiana's bigger scoring margin, and its Big Ten title. GPT and Gemini pointed to BYU's wins at home. Grok's reason: BYU's higher committee rank." },
  { say: "Friday night, they played. BYU won, thirty-one, twenty-one. The other three were right. Claude was the one that missed.", show: "Friday night, they played. BYU won, 31-21. The other 3 were right. Claude was the one that missed." },
  { say: "Now the scores they wrote. Closest score: Gemini, with twenty-seven, twenty-three.", show: "Now the scores they wrote. Closest score: Gemini, with 27-23." },
  { say: "After round one, Claude is one point out of first, with two of four. BYU plays Georgia next, in the Peach Bowl, on New Year's Day. All four AIs have Georgia. Were you with Claude, or the other three?", show: "After round 1, Claude is 1 point out of first, with 2 of 4. BYU plays Georgia next, in the Peach Bowl, on New Year's Day. All 4 AIs have Georgia. Were you with Claude, or the other 3?" },
];

const WPS = 3.0, PAUSE = 0.35;
const spoken = (s: string) => s.split(/[\s-]+/).filter(Boolean).length;
const est = (): [number, number][] => { let t = 0; return SEGMENTS.map((s) => { const a = t, b = a + spoken(s.say) / WPS; t = b + PAUSE; return [Math.round(a * 100) / 100, Math.round(b * 100) / 100]; }); };
/** [start, end] seconds per segment; replaced by scripts/align.py once the voice exists */
// __SEG_TIMES__
export const SEG_TIMES: [number, number][] = [[0.0, 8.82], [9.3, 20.0], [20.38, 26.92], [27.48, 31.82], [32.38, 43.72]];
// __END_SEG_TIMES__
/** the voice's end; the film ends 8 frames after it */
export const VOICE_END = Math.ceil((SEG_TIMES[SEG_TIMES.length - 1][1] + 0.35) * FPS);
export const TOTAL = VOICE_END + 8;

/** caption words with times (seconds). Estimated: each segment's span shared by word length; align.py swaps in real ones */
export type Word = { w: string; s: number; e: number; seg: number };
// __WORDS__
export const WORDS: Word[] | null = [{"w": "4", "s": 0.0, "e": 0.28, "seg": 0}, {"w": "AIs", "s": 0.28, "e": 0.78, "seg": 0}, {"w": "picked", "s": 0.78, "e": 1.04, "seg": 0}, {"w": "the", "s": 1.04, "e": 1.24, "seg": 0}, {"w": "first", "s": 1.24, "e": 1.46, "seg": 0}, {"w": "game", "s": 1.46, "e": 1.68, "seg": 0}, {"w": "of", "s": 1.68, "e": 1.82, "seg": 0}, {"w": "the", "s": 1.82, "e": 1.92, "seg": 0}, {"w": "playoff,", "s": 1.92, "e": 2.26, "seg": 0}, {"w": "Indiana", "s": 2.94, "e": 3.02, "seg": 0}, {"w": "at", "s": 2.98, "e": 3.36, "seg": 0}, {"w": "BYU.", "s": 3.36, "e": 3.84, "seg": 0}, {"w": "3", "s": 4.42, "e": 4.76, "seg": 0}, {"w": "took", "s": 4.76, "e": 5.04, "seg": 0}, {"w": "BYU.", "s": 5.04, "e": 5.54, "seg": 0}, {"w": "Claude", "s": 6.48, "e": 6.56, "seg": 0}, {"w": "took", "s": 6.48, "e": 6.76, "seg": 0}, {"w": "Indiana,", "s": 6.76, "e": 7.32, "seg": 0}, {"w": "all", "s": 7.68, "e": 7.82, "seg": 0}, {"w": "3", "s": 7.82, "e": 8.06, "seg": 0}, {"w": "times", "s": 8.06, "e": 8.3, "seg": 0}, {"w": "we", "s": 8.3, "e": 8.5, "seg": 0}, {"w": "asked.", "s": 8.5, "e": 8.82, "seg": 0}, {"w": "Claude's", "s": 9.3, "e": 9.54, "seg": 1}, {"w": "reasons:", "s": 9.54, "e": 9.8, "seg": 1}, {"w": "Indiana's", "s": 10.34, "e": 10.8, "seg": 1}, {"w": "bigger", "s": 10.8, "e": 11.1, "seg": 1}, {"w": "scoring", "s": 11.1, "e": 11.52, "seg": 1}, {"w": "margin,", "s": 11.52, "e": 11.9, "seg": 1}, {"w": "and", "s": 12.26, "e": 12.34, "seg": 1}, {"w": "its", "s": 12.3, "e": 12.5, "seg": 1}, {"w": "Big", "s": 12.5, "e": 12.68, "seg": 1}, {"w": "Ten", "s": 12.68, "e": 12.9, "seg": 1}, {"w": "title.", "s": 12.9, "e": 13.24, "seg": 1}, {"w": "GPT", "s": 13.82, "e": 14.22, "seg": 1}, {"w": "and", "s": 14.22, "e": 14.5, "seg": 1}, {"w": "Gemini", "s": 14.5, "e": 14.88, "seg": 1}, {"w": "pointed", "s": 14.88, "e": 15.28, "seg": 1}, {"w": "to", "s": 15.28, "e": 15.52, "seg": 1}, {"w": "BYU's", "s": 15.52, "e": 16.16, "seg": 1}, {"w": "wins", "s": 16.16, "e": 16.36, "seg": 1}, {"w": "at", "s": 16.36, "e": 16.56, "seg": 1}, {"w": "home.", "s": 16.56, "e": 16.88, "seg": 1}, {"w": "Grok's", "s": 17.44, "e": 17.62, "seg": 1}, {"w": "reason:", "s": 17.62, "e": 17.88, "seg": 1}, {"w": "BYU's", "s": 18.4, "e": 18.96, "seg": 1}, {"w": "higher", "s": 18.96, "e": 19.26, "seg": 1}, {"w": "committee", "s": 19.26, "e": 19.64, "seg": 1}, {"w": "rank.", "s": 19.64, "e": 20.0, "seg": 1}, {"w": "Friday", "s": 20.38, "e": 20.56, "seg": 2}, {"w": "night,", "s": 20.56, "e": 20.8, "seg": 2}, {"w": "they", "s": 21.12, "e": 21.22, "seg": 2}, {"w": "played.", "s": 21.22, "e": 21.5, "seg": 2}, {"w": "BYU", "s": 21.98, "e": 22.3, "seg": 2}, {"w": "won,", "s": 22.3, "e": 22.76, "seg": 2}, {"w": "31-21.", "s": 22.94, "e": 24.12, "seg": 2}, {"w": "The", "s": 24.4, "e": 24.56, "seg": 2}, {"w": "other", "s": 24.56, "e": 24.72, "seg": 2}, {"w": "3", "s": 24.72, "e": 24.96, "seg": 2}, {"w": "were", "s": 24.96, "e": 25.14, "seg": 2}, {"w": "right.", "s": 25.14, "e": 25.44, "seg": 2}, {"w": "Claude", "s": 25.94, "e": 26.08, "seg": 2}, {"w": "was", "s": 26.08, "e": 26.3, "seg": 2}, {"w": "the", "s": 26.3, "e": 26.42, "seg": 2}, {"w": "one", "s": 26.42, "e": 26.54, "seg": 2}, {"w": "that", "s": 26.54, "e": 26.66, "seg": 2}, {"w": "missed.", "s": 26.66, "e": 26.92, "seg": 2}, {"w": "Now", "s": 27.48, "e": 27.6, "seg": 3}, {"w": "the", "s": 27.6, "e": 27.78, "seg": 3}, {"w": "scores", "s": 27.78, "e": 28.0, "seg": 3}, {"w": "they", "s": 28.0, "e": 28.22, "seg": 3}, {"w": "wrote.", "s": 28.22, "e": 28.44, "seg": 3}, {"w": "Closest", "s": 28.92, "e": 29.2, "seg": 3}, {"w": "score:", "s": 29.2, "e": 29.46, "seg": 3}, {"w": "Gemini,", "s": 29.88, "e": 30.16, "seg": 3}, {"w": "with", "s": 30.48, "e": 30.56, "seg": 3}, {"w": "27-23.", "s": 30.54, "e": 31.82, "seg": 3}, {"w": "After", "s": 32.38, "e": 32.52, "seg": 4}, {"w": "round", "s": 32.52, "e": 32.72, "seg": 4}, {"w": "1,", "s": 32.72, "e": 33.1, "seg": 4}, {"w": "Claude", "s": 33.46, "e": 33.54, "seg": 4}, {"w": "is", "s": 33.5, "e": 33.78, "seg": 4}, {"w": "1", "s": 33.78, "e": 34.1, "seg": 4}, {"w": "point", "s": 34.1, "e": 34.36, "seg": 4}, {"w": "out", "s": 34.36, "e": 34.54, "seg": 4}, {"w": "of", "s": 34.54, "e": 34.68, "seg": 4}, {"w": "first,", "s": 34.68, "e": 34.9, "seg": 4}, {"w": "with", "s": 35.1, "e": 35.18, "seg": 4}, {"w": "2", "s": 35.18, "e": 35.48, "seg": 4}, {"w": "of", "s": 35.48, "e": 35.64, "seg": 4}, {"w": "4.", "s": 35.64, "e": 35.96, "seg": 4}, {"w": "BYU", "s": 36.36, "e": 36.76, "seg": 4}, {"w": "plays", "s": 36.76, "e": 37.16, "seg": 4}, {"w": "Georgia", "s": 37.16, "e": 37.6, "seg": 4}, {"w": "next,", "s": 37.6, "e": 37.86, "seg": 4}, {"w": "in", "s": 38.04, "e": 38.14, "seg": 4}, {"w": "the", "s": 38.14, "e": 38.24, "seg": 4}, {"w": "Peach", "s": 38.24, "e": 38.48, "seg": 4}, {"w": "Bowl,", "s": 38.48, "e": 38.74, "seg": 4}, {"w": "on", "s": 38.9, "e": 39.0, "seg": 4}, {"w": "New", "s": 39.0, "e": 39.16, "seg": 4}, {"w": "Year's", "s": 39.16, "e": 39.46, "seg": 4}, {"w": "Day.", "s": 39.46, "e": 39.68, "seg": 4}, {"w": "All", "s": 40.16, "e": 40.34, "seg": 4}, {"w": "4", "s": 40.34, "e": 40.64, "seg": 4}, {"w": "AIs", "s": 40.64, "e": 41.02, "seg": 4}, {"w": "have", "s": 41.02, "e": 41.28, "seg": 4}, {"w": "Georgia.", "s": 41.28, "e": 41.64, "seg": 4}, {"w": "Were", "s": 42.12, "e": 42.24, "seg": 4}, {"w": "you", "s": 42.24, "e": 42.34, "seg": 4}, {"w": "with", "s": 42.34, "e": 42.48, "seg": 4}, {"w": "Claude,", "s": 42.48, "e": 42.82, "seg": 4}, {"w": "or", "s": 42.96, "e": 43.16, "seg": 4}, {"w": "the", "s": 43.16, "e": 43.28, "seg": 4}, {"w": "other", "s": 43.28, "e": 43.42, "seg": 4}, {"w": "3?", "s": 43.42, "e": 43.72, "seg": 4}];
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
