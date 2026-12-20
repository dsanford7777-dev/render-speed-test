// R1CardX: the narration, written by experiments/cfp/scorecard_video.py (run it again to change it).
// Results: picks-2026.json.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Four A.I.s picked every game of the College Football Playoff. In round one, all four got the same game wrong.", show: "4 AIs picked every game of the College Football Playoff. In round 1, all 4 got the same game wrong." },
  { say: "Iowa at Tennessee. Tennessee was the six seed, at home. Iowa, the eleven.", show: "Iowa at Tennessee. Tennessee was the 6 seed, at home. Iowa, the 11." },
  { say: "All four took Tennessee. How sure, out of a hundred? Claude fifty-five, GPT sixty-one, Grok sixty-five, Gemini sixty-four.", show: "All 4 took Tennessee. How sure, out of 100? Claude 55, GPT 61, Grok 65, Gemini 64." },
  { say: "Iowa won, twenty-five, twenty-four. Every bracket loses that point.", show: "Iowa won, 25-24. Every bracket loses that point." },
  { say: "Next for Iowa: Notre Dame, in the Cotton Bowl, on New Year's Day. All four A.I.s have Notre Dame. Can Iowa do it again?", show: "Next for Iowa: Notre Dame, in the Cotton Bowl, on New Year's Day. All 4 AIs have Notre Dame. Can Iowa do it again?" },
];

const WPS = 3.0, PAUSE = 0.35;
const spoken = (s: string) => s.split(/[\s-]+/).filter(Boolean).length;
const est = (): [number, number][] => { let t = 0; return SEGMENTS.map((s) => { const a = t, b = a + spoken(s.say) / WPS; t = b + PAUSE; return [Math.round(a * 100) / 100, Math.round(b * 100) / 100]; }); };
/** [start, end] seconds per segment; replaced by scripts/align.py once the voice exists */
// __SEG_TIMES__
export const SEG_TIMES: [number, number][] = [[0.0, 6.66], [7.28, 11.92], [12.38, 21.2], [21.66, 25.9], [25.9, 34.16]];
// __END_SEG_TIMES__
/** the voice's end; the film ends 8 frames after it */
export const VOICE_END = Math.ceil((SEG_TIMES[SEG_TIMES.length - 1][1] + 0.35) * FPS);
export const TOTAL = VOICE_END + 8;

/** caption words with times (seconds). Estimated: each segment's span shared by word length; align.py swaps in real ones */
export type Word = { w: string; s: number; e: number; seg: number };
// __WORDS__
export const WORDS: Word[] | null = [{"w": "4", "s": 0.0, "e": 0.26, "seg": 0}, {"w": "AIs", "s": 0.26, "e": 0.72, "seg": 0}, {"w": "picked", "s": 0.72, "e": 0.96, "seg": 0}, {"w": "every", "s": 0.96, "e": 1.46, "seg": 0}, {"w": "game", "s": 1.46, "e": 1.74, "seg": 0}, {"w": "of", "s": 1.74, "e": 1.92, "seg": 0}, {"w": "the", "s": 1.92, "e": 2.02, "seg": 0}, {"w": "College", "s": 2.02, "e": 2.22, "seg": 0}, {"w": "Football", "s": 2.22, "e": 2.6, "seg": 0}, {"w": "Playoff.", "s": 2.6, "e": 2.88, "seg": 0}, {"w": "In", "s": 3.5, "e": 3.6, "seg": 0}, {"w": "round", "s": 3.6, "e": 3.78, "seg": 0}, {"w": "1,", "s": 3.78, "e": 4.22, "seg": 0}, {"w": "all", "s": 4.64, "e": 4.82, "seg": 0}, {"w": "4", "s": 4.82, "e": 5.28, "seg": 0}, {"w": "got", "s": 5.28, "e": 5.52, "seg": 0}, {"w": "the", "s": 5.52, "e": 5.7, "seg": 0}, {"w": "same", "s": 5.7, "e": 6.02, "seg": 0}, {"w": "game", "s": 6.02, "e": 6.34, "seg": 0}, {"w": "wrong.", "s": 6.34, "e": 6.66, "seg": 0}, {"w": "Iowa", "s": 7.28, "e": 7.36, "seg": 1}, {"w": "at", "s": 7.28, "e": 7.6, "seg": 1}, {"w": "Tennessee.", "s": 7.6, "e": 8.08, "seg": 1}, {"w": "Tennessee", "s": 8.88, "e": 8.96, "seg": 1}, {"w": "was", "s": 8.88, "e": 9.14, "seg": 1}, {"w": "the", "s": 9.14, "e": 9.34, "seg": 1}, {"w": "6", "s": 9.34, "e": 9.58, "seg": 1}, {"w": "seed,", "s": 9.58, "e": 9.88, "seg": 1}, {"w": "at", "s": 10.14, "e": 10.24, "seg": 1}, {"w": "home.", "s": 10.24, "e": 10.5, "seg": 1}, {"w": "Iowa,", "s": 11.04, "e": 11.26, "seg": 1}, {"w": "the", "s": 11.56, "e": 11.64, "seg": 1}, {"w": "11.", "s": 11.62, "e": 11.92, "seg": 1}, {"w": "All", "s": 12.38, "e": 12.62, "seg": 2}, {"w": "4", "s": 12.62, "e": 12.98, "seg": 2}, {"w": "took", "s": 12.98, "e": 13.24, "seg": 2}, {"w": "Tennessee.", "s": 13.24, "e": 13.7, "seg": 2}, {"w": "How", "s": 14.28, "e": 14.4, "seg": 2}, {"w": "sure,", "s": 14.4, "e": 14.64, "seg": 2}, {"w": "out", "s": 14.92, "e": 15.06, "seg": 2}, {"w": "of", "s": 15.06, "e": 15.14, "seg": 2}, {"w": "100?", "s": 15.24, "e": 15.42, "seg": 2}, {"w": "Claude", "s": 16.06, "e": 16.16, "seg": 2}, {"w": "55,", "s": 16.16, "e": 16.86, "seg": 2}, {"w": "GPT", "s": 17.24, "e": 17.62, "seg": 2}, {"w": "61,", "s": 17.62, "e": 18.44, "seg": 2}, {"w": "Grok", "s": 18.92, "e": 19.06, "seg": 2}, {"w": "65,", "s": 19.06, "e": 19.8, "seg": 2}, {"w": "Gemini", "s": 20.14, "e": 20.3, "seg": 2}, {"w": "64.", "s": 20.3, "e": 21.2, "seg": 2}, {"w": "Iowa", "s": 21.66, "e": 21.9, "seg": 3}, {"w": "won,", "s": 21.9, "e": 22.3, "seg": 3}, {"w": "25-24.", "s": 22.54, "e": 23.92, "seg": 3}, {"w": "Every", "s": 24.32, "e": 24.64, "seg": 3}, {"w": "bracket", "s": 24.64, "e": 24.98, "seg": 3}, {"w": "loses", "s": 24.98, "e": 25.28, "seg": 3}, {"w": "that", "s": 25.28, "e": 25.66, "seg": 3}, {"w": "point.", "s": 25.66, "e": 25.9, "seg": 3}, {"w": "Next", "s": 25.9, "e": 26.58, "seg": 4}, {"w": "for", "s": 26.58, "e": 26.82, "seg": 4}, {"w": "Iowa:", "s": 26.82, "e": 27.18, "seg": 4}, {"w": "Notre", "s": 27.88, "e": 27.96, "seg": 4}, {"w": "Dame,", "s": 27.88, "e": 28.2, "seg": 4}, {"w": "in", "s": 28.56, "e": 28.66, "seg": 4}, {"w": "the", "s": 28.66, "e": 28.8, "seg": 4}, {"w": "Cotton", "s": 28.8, "e": 29.02, "seg": 4}, {"w": "Bowl,", "s": 29.02, "e": 29.28, "seg": 4}, {"w": "on", "s": 29.58, "e": 29.68, "seg": 4}, {"w": "New", "s": 29.68, "e": 29.92, "seg": 4}, {"w": "Year's", "s": 29.92, "e": 30.26, "seg": 4}, {"w": "Day.", "s": 30.26, "e": 30.5, "seg": 4}, {"w": "All", "s": 31.02, "e": 31.18, "seg": 4}, {"w": "4", "s": 31.18, "e": 31.52, "seg": 4}, {"w": "AIs", "s": 31.52, "e": 32.06, "seg": 4}, {"w": "have", "s": 32.06, "e": 32.2, "seg": 4}, {"w": "Notre", "s": 32.2, "e": 32.42, "seg": 4}, {"w": "Dame.", "s": 32.42, "e": 32.7, "seg": 4}, {"w": "Can", "s": 33.22, "e": 33.3, "seg": 4}, {"w": "Iowa", "s": 33.28, "e": 33.6, "seg": 4}, {"w": "do", "s": 33.6, "e": 33.8, "seg": 4}, {"w": "it", "s": 33.8, "e": 33.94, "seg": 4}, {"w": "again?", "s": 33.94, "e": 34.16, "seg": 4}];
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
