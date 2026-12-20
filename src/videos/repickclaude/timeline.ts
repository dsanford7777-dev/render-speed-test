// RepickClaude: the narration, written by experiments/cfp/scorecard_video.py (run it again to change it).
// Runs: cfp-picks-1 (first picks) and cfp-repicks-1 (second chance); results: picks-2026.json.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Claude picked every game of the playoff. In round one, it missed two of four.", show: "Claude picked every game of the playoff. In round 1, it missed 2 of 4." },
  { say: "It had Indiana. BYU won, thirty-one, twenty-one. It had Tennessee. Iowa won by one. No other A.I. picked Indiana.", show: "It had Indiana. BYU won, 31-21. It had Tennessee. Iowa won by 1. No other AI picked Indiana." },
  { say: "Then we gave it a second chance at the seven games left. It kept every pick. Not one winner changed. We asked three times. Same picks, every time.", show: "Then we gave it a second chance at the 7 games left. It kept every pick. Not one winner changed. We asked 3 times. Same picks, every time." },
  { say: "Its reason: the four results did not alter the strength evidence behind its picks. The games were close, it said. They told it little.", show: "Its reason: the four results did not alter the strength evidence behind its picks. The games were close, it said. They told it little." },
  { say: "Its title game score moved by one point: twenty-eight, twenty-four became twenty-seven, twenty-four. Its champion: still Georgia, over Utah. On the scorecard, it trails the other three by a point. Stubborn, or smart?", show: "Its title game score moved by 1 point: 28-24 became 27-24. Its champion: still Georgia, over Utah. On the scorecard, it trails the other 3 by a point. Stubborn, or smart?" },
];

const WPS = 3.0, PAUSE = 0.35;
const spoken = (s: string) => s.split(/[\s-]+/).filter(Boolean).length;
const est = (): [number, number][] => { let t = 0; return SEGMENTS.map((s) => { const a = t, b = a + spoken(s.say) / WPS; t = b + PAUSE; return [Math.round(a * 100) / 100, Math.round(b * 100) / 100]; }); };
/** [start, end] seconds per segment; replaced by scripts/align.py once the voice exists */
// __SEG_TIMES__
export const SEG_TIMES: [number, number][] = [[0.0, 4.54], [4.84, 12.64], [13.1, 22.52], [22.82, 29.92], [30.3, 42.68]];
// __END_SEG_TIMES__
/** the voice's end; the film ends 8 frames after it */
export const VOICE_END = Math.ceil((SEG_TIMES[SEG_TIMES.length - 1][1] + 0.35) * FPS);
export const TOTAL = VOICE_END + 8;

/** caption words with times (seconds). Estimated: each segment's span shared by word length; align.py swaps in real ones */
export type Word = { w: string; s: number; e: number; seg: number };
// __WORDS__
export const WORDS: Word[] | null = [{"w": "Claude", "s": 0.0, "e": 0.32, "seg": 0}, {"w": "picked", "s": 0.32, "e": 0.62, "seg": 0}, {"w": "every", "s": 0.62, "e": 1.14, "seg": 0}, {"w": "game", "s": 1.14, "e": 1.44, "seg": 0}, {"w": "of", "s": 1.44, "e": 1.62, "seg": 0}, {"w": "the", "s": 1.62, "e": 1.74, "seg": 0}, {"w": "playoff.", "s": 1.74, "e": 2.08, "seg": 0}, {"w": "In", "s": 2.54, "e": 2.62, "seg": 0}, {"w": "round", "s": 2.62, "e": 2.78, "seg": 0}, {"w": "1,", "s": 2.78, "e": 3.18, "seg": 0}, {"w": "it", "s": 3.48, "e": 3.56, "seg": 0}, {"w": "missed", "s": 3.52, "e": 3.68, "seg": 0}, {"w": "2", "s": 3.68, "e": 4.06, "seg": 0}, {"w": "of", "s": 4.06, "e": 4.24, "seg": 0}, {"w": "4.", "s": 4.24, "e": 4.54, "seg": 0}, {"w": "It", "s": 4.84, "e": 4.94, "seg": 1}, {"w": "had", "s": 4.94, "e": 5.12, "seg": 1}, {"w": "Indiana.", "s": 5.12, "e": 5.62, "seg": 1}, {"w": "BYU", "s": 6.06, "e": 6.3, "seg": 1}, {"w": "won,", "s": 6.3, "e": 6.78, "seg": 1}, {"w": "31-21.", "s": 6.9, "e": 8.1, "seg": 1}, {"w": "It", "s": 8.36, "e": 8.46, "seg": 1}, {"w": "had", "s": 8.46, "e": 8.64, "seg": 1}, {"w": "Tennessee.", "s": 8.64, "e": 8.96, "seg": 1}, {"w": "Iowa", "s": 9.56, "e": 9.8, "seg": 1}, {"w": "won", "s": 9.8, "e": 10.1, "seg": 1}, {"w": "by", "s": 10.1, "e": 10.28, "seg": 1}, {"w": "1.", "s": 10.28, "e": 10.62, "seg": 1}, {"w": "No", "s": 10.94, "e": 11.3, "seg": 1}, {"w": "other", "s": 11.3, "e": 11.58, "seg": 1}, {"w": "AI", "s": 11.58, "e": 12.1, "seg": 1}, {"w": "picked", "s": 12.1, "e": 12.24, "seg": 1}, {"w": "Indiana.", "s": 12.24, "e": 12.64, "seg": 1}, {"w": "Then", "s": 13.1, "e": 13.36, "seg": 2}, {"w": "we", "s": 13.36, "e": 13.58, "seg": 2}, {"w": "gave", "s": 13.58, "e": 13.72, "seg": 2}, {"w": "it", "s": 13.72, "e": 13.82, "seg": 2}, {"w": "a", "s": 13.82, "e": 13.96, "seg": 2}, {"w": "second", "s": 13.96, "e": 14.18, "seg": 2}, {"w": "chance", "s": 14.18, "e": 14.54, "seg": 2}, {"w": "at", "s": 14.54, "e": 14.7, "seg": 2}, {"w": "the", "s": 14.7, "e": 14.84, "seg": 2}, {"w": "7", "s": 14.84, "e": 15.04, "seg": 2}, {"w": "games", "s": 15.04, "e": 15.3, "seg": 2}, {"w": "left.", "s": 15.3, "e": 15.6, "seg": 2}, {"w": "It", "s": 16.0, "e": 16.14, "seg": 2}, {"w": "kept", "s": 16.14, "e": 16.4, "seg": 2}, {"w": "every", "s": 16.4, "e": 16.96, "seg": 2}, {"w": "pick.", "s": 16.96, "e": 17.26, "seg": 2}, {"w": "Not", "s": 17.66, "e": 17.78, "seg": 2}, {"w": "one", "s": 17.78, "e": 18.2, "seg": 2}, {"w": "winner", "s": 18.2, "e": 18.5, "seg": 2}, {"w": "changed.", "s": 18.5, "e": 18.88, "seg": 2}, {"w": "We", "s": 19.32, "e": 19.44, "seg": 2}, {"w": "asked", "s": 19.44, "e": 19.68, "seg": 2}, {"w": "3", "s": 19.68, "e": 20.04, "seg": 2}, {"w": "times.", "s": 20.04, "e": 20.56, "seg": 2}, {"w": "Same", "s": 21.06, "e": 21.16, "seg": 2}, {"w": "picks,", "s": 21.16, "e": 21.52, "seg": 2}, {"w": "every", "s": 21.7, "e": 22.14, "seg": 2}, {"w": "time.", "s": 22.14, "e": 22.52, "seg": 2}, {"w": "Its", "s": 22.82, "e": 22.98, "seg": 3}, {"w": "reason:", "s": 22.98, "e": 23.32, "seg": 3}, {"w": "the", "s": 23.62, "e": 23.78, "seg": 3}, {"w": "four", "s": 23.78, "e": 24.04, "seg": 3}, {"w": "results", "s": 24.04, "e": 24.4, "seg": 3}, {"w": "did", "s": 24.4, "e": 24.66, "seg": 3}, {"w": "not", "s": 24.66, "e": 24.94, "seg": 3}, {"w": "alter", "s": 24.94, "e": 25.28, "seg": 3}, {"w": "the", "s": 25.28, "e": 25.42, "seg": 3}, {"w": "strength", "s": 25.42, "e": 25.74, "seg": 3}, {"w": "evidence", "s": 25.74, "e": 26.14, "seg": 3}, {"w": "behind", "s": 26.14, "e": 26.48, "seg": 3}, {"w": "its", "s": 26.48, "e": 26.72, "seg": 3}, {"w": "picks.", "s": 26.72, "e": 26.96, "seg": 3}, {"w": "The", "s": 27.34, "e": 27.44, "seg": 3}, {"w": "games", "s": 27.44, "e": 27.6, "seg": 3}, {"w": "were", "s": 27.6, "e": 27.82, "seg": 3}, {"w": "close,", "s": 27.82, "e": 28.2, "seg": 3}, {"w": "it", "s": 28.38, "e": 28.48, "seg": 3}, {"w": "said.", "s": 28.48, "e": 28.72, "seg": 3}, {"w": "They", "s": 29.04, "e": 29.22, "seg": 3}, {"w": "told", "s": 29.22, "e": 29.44, "seg": 3}, {"w": "it", "s": 29.44, "e": 29.62, "seg": 3}, {"w": "little.", "s": 29.62, "e": 29.92, "seg": 3}, {"w": "Its", "s": 30.3, "e": 30.46, "seg": 4}, {"w": "title", "s": 30.46, "e": 30.76, "seg": 4}, {"w": "game", "s": 30.76, "e": 31.0, "seg": 4}, {"w": "score", "s": 31.0, "e": 31.28, "seg": 4}, {"w": "moved", "s": 31.28, "e": 31.54, "seg": 4}, {"w": "by", "s": 31.54, "e": 31.8, "seg": 4}, {"w": "1", "s": 31.8, "e": 32.16, "seg": 4}, {"w": "point:", "s": 32.16, "e": 32.48, "seg": 4}, {"w": "28-24", "s": 32.78, "e": 33.78, "seg": 4}, {"w": "became", "s": 33.78, "e": 34.12, "seg": 4}, {"w": "27-24.", "s": 34.12, "e": 35.42, "seg": 4}, {"w": "Its", "s": 35.68, "e": 35.84, "seg": 4}, {"w": "champion:", "s": 35.84, "e": 36.16, "seg": 4}, {"w": "still", "s": 36.7, "e": 36.9, "seg": 4}, {"w": "Georgia,", "s": 36.9, "e": 37.28, "seg": 4}, {"w": "over", "s": 37.52, "e": 37.72, "seg": 4}, {"w": "Utah.", "s": 37.72, "e": 38.04, "seg": 4}, {"w": "On", "s": 38.44, "e": 38.54, "seg": 4}, {"w": "the", "s": 38.54, "e": 38.66, "seg": 4}, {"w": "scorecard,", "s": 38.66, "e": 39.16, "seg": 4}, {"w": "it", "s": 39.36, "e": 39.46, "seg": 4}, {"w": "trails", "s": 39.46, "e": 39.7, "seg": 4}, {"w": "the", "s": 39.7, "e": 39.92, "seg": 4}, {"w": "other", "s": 39.92, "e": 40.08, "seg": 4}, {"w": "3", "s": 40.08, "e": 40.36, "seg": 4}, {"w": "by", "s": 40.36, "e": 40.56, "seg": 4}, {"w": "a", "s": 40.56, "e": 40.76, "seg": 4}, {"w": "point.", "s": 40.76, "e": 41.0, "seg": 4}, {"w": "Stubborn,", "s": 41.62, "e": 41.92, "seg": 4}, {"w": "or", "s": 42.16, "e": 42.32, "seg": 4}, {"w": "smart?", "s": 42.32, "e": 42.68, "seg": 4}];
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
