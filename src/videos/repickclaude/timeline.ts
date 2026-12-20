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
export const SEG_TIMES: [number, number][] = [[0.0, 5.0], [5.35, 12.35], [12.7, 22.03], [22.38, 30.38], [30.73, 43.07]];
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
