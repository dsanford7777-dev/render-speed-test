// R1CardX: the narration, written by experiments/cfp/scorecard_video.py (run it again to change it).
// Results: picks-2026.json.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Four AIs picked every game of the College Football Playoff. In round one, all four got the same game wrong.", show: "4 AIs picked every game of the College Football Playoff. In round 1, all 4 got the same game wrong." },
  { say: "Iowa at Tennessee. Tennessee was the six seed, at home. Iowa, the eleven.", show: "Iowa at Tennessee. Tennessee was the 6 seed, at home. Iowa, the 11." },
  { say: "All four took Tennessee. How sure, out of a hundred? Claude fifty-five, GPT sixty-one, Grok sixty-five, Gemini sixty-four.", show: "All 4 took Tennessee. How sure, out of 100? Claude 55, GPT 61, Grok 65, Gemini 64." },
  { say: "Iowa won, twenty-five, twenty-four. Every bracket loses that point.", show: "Iowa won, 25-24. Every bracket loses that point." },
  { say: "Next for Iowa: Notre Dame, in the Cotton Bowl, on New Year's Day. All four AIs have Notre Dame. Can Iowa do it again?", show: "Next for Iowa: Notre Dame, in the Cotton Bowl, on New Year's Day. All 4 AIs have Notre Dame. Can Iowa do it again?" },
];

const WPS = 3.0, PAUSE = 0.35;
const spoken = (s: string) => s.split(/[\s-]+/).filter(Boolean).length;
const est = (): [number, number][] => { let t = 0; return SEGMENTS.map((s) => { const a = t, b = a + spoken(s.say) / WPS; t = b + PAUSE; return [Math.round(a * 100) / 100, Math.round(b * 100) / 100]; }); };
/** [start, end] seconds per segment; replaced by scripts/align.py once the voice exists */
// __SEG_TIMES__
export const SEG_TIMES: [number, number][] = [[0.0, 6.72], [7.5, 12.16], [12.64, 21.46], [21.92, 26.16], [26.16, 33.74]];
// __END_SEG_TIMES__
/** the voice's end; the film ends 8 frames after it */
export const VOICE_END = Math.ceil((SEG_TIMES[SEG_TIMES.length - 1][1] + 0.35) * FPS);
export const TOTAL = VOICE_END + 8;

/** caption words with times (seconds). Estimated: each segment's span shared by word length; align.py swaps in real ones */
export type Word = { w: string; s: number; e: number; seg: number };
// __WORDS__
export const WORDS: Word[] | null = [{"w": "4", "s": 0.0, "e": 0.32, "seg": 0}, {"w": "AIs", "s": 0.32, "e": 0.8, "seg": 0}, {"w": "picked", "s": 0.8, "e": 1.1, "seg": 0}, {"w": "every", "s": 1.1, "e": 1.64, "seg": 0}, {"w": "game", "s": 1.64, "e": 1.88, "seg": 0}, {"w": "of", "s": 1.88, "e": 2.06, "seg": 0}, {"w": "the", "s": 2.06, "e": 2.18, "seg": 0}, {"w": "College", "s": 2.18, "e": 2.38, "seg": 0}, {"w": "Football", "s": 2.38, "e": 2.76, "seg": 0}, {"w": "Playoff.", "s": 2.76, "e": 3.04, "seg": 0}, {"w": "In", "s": 3.62, "e": 3.72, "seg": 0}, {"w": "round", "s": 3.72, "e": 3.86, "seg": 0}, {"w": "1,", "s": 3.86, "e": 4.24, "seg": 0}, {"w": "all", "s": 4.56, "e": 4.8, "seg": 0}, {"w": "4", "s": 4.8, "e": 5.2, "seg": 0}, {"w": "got", "s": 5.2, "e": 5.44, "seg": 0}, {"w": "the", "s": 5.44, "e": 5.6, "seg": 0}, {"w": "same", "s": 5.6, "e": 5.98, "seg": 0}, {"w": "game", "s": 5.98, "e": 6.34, "seg": 0}, {"w": "wrong.", "s": 6.34, "e": 6.72, "seg": 0}, {"w": "Iowa", "s": 7.5, "e": 7.58, "seg": 1}, {"w": "at", "s": 7.52, "e": 7.86, "seg": 1}, {"w": "Tennessee.", "s": 7.86, "e": 8.3, "seg": 1}, {"w": "Tennessee", "s": 9.14, "e": 9.22, "seg": 1}, {"w": "was", "s": 9.14, "e": 9.4, "seg": 1}, {"w": "the", "s": 9.4, "e": 9.58, "seg": 1}, {"w": "6", "s": 9.58, "e": 9.82, "seg": 1}, {"w": "seed,", "s": 9.82, "e": 10.12, "seg": 1}, {"w": "at", "s": 10.38, "e": 10.5, "seg": 1}, {"w": "home.", "s": 10.5, "e": 10.76, "seg": 1}, {"w": "Iowa,", "s": 11.3, "e": 11.5, "seg": 1}, {"w": "the", "s": 11.82, "e": 11.9, "seg": 1}, {"w": "11.", "s": 11.88, "e": 12.16, "seg": 1}, {"w": "All", "s": 12.64, "e": 12.86, "seg": 2}, {"w": "4", "s": 12.86, "e": 13.22, "seg": 2}, {"w": "took", "s": 13.22, "e": 13.5, "seg": 2}, {"w": "Tennessee.", "s": 13.5, "e": 13.96, "seg": 2}, {"w": "How", "s": 14.56, "e": 14.64, "seg": 2}, {"w": "sure,", "s": 14.64, "e": 14.9, "seg": 2}, {"w": "out", "s": 15.18, "e": 15.32, "seg": 2}, {"w": "of", "s": 15.32, "e": 15.4, "seg": 2}, {"w": "100?", "s": 15.48, "e": 15.66, "seg": 2}, {"w": "Claude", "s": 16.3, "e": 16.4, "seg": 2}, {"w": "55,", "s": 16.4, "e": 17.1, "seg": 2}, {"w": "GPT", "s": 17.5, "e": 17.88, "seg": 2}, {"w": "61,", "s": 17.88, "e": 18.68, "seg": 2}, {"w": "Grok", "s": 19.16, "e": 19.32, "seg": 2}, {"w": "65,", "s": 19.32, "e": 20.06, "seg": 2}, {"w": "Gemini", "s": 20.42, "e": 20.56, "seg": 2}, {"w": "64.", "s": 20.56, "e": 21.46, "seg": 2}, {"w": "Iowa", "s": 21.92, "e": 22.16, "seg": 3}, {"w": "won,", "s": 22.16, "e": 22.54, "seg": 3}, {"w": "25-24.", "s": 22.8, "e": 24.18, "seg": 3}, {"w": "Every", "s": 24.58, "e": 24.9, "seg": 3}, {"w": "bracket", "s": 24.9, "e": 25.24, "seg": 3}, {"w": "loses", "s": 25.24, "e": 25.52, "seg": 3}, {"w": "that", "s": 25.52, "e": 25.88, "seg": 3}, {"w": "point.", "s": 25.88, "e": 26.16, "seg": 3}, {"w": "Next", "s": 26.16, "e": 26.78, "seg": 4}, {"w": "for", "s": 26.78, "e": 27.04, "seg": 4}, {"w": "Iowa:", "s": 27.04, "e": 27.34, "seg": 4}, {"w": "Notre", "s": 27.92, "e": 28.0, "seg": 4}, {"w": "Dame,", "s": 27.92, "e": 28.2, "seg": 4}, {"w": "in", "s": 28.5, "e": 28.58, "seg": 4}, {"w": "the", "s": 28.52, "e": 28.62, "seg": 4}, {"w": "Cotton", "s": 28.62, "e": 28.84, "seg": 4}, {"w": "Bowl,", "s": 28.84, "e": 29.1, "seg": 4}, {"w": "on", "s": 29.3, "e": 29.38, "seg": 4}, {"w": "New", "s": 29.36, "e": 29.56, "seg": 4}, {"w": "Year's", "s": 29.56, "e": 29.86, "seg": 4}, {"w": "Day.", "s": 29.86, "e": 30.1, "seg": 4}, {"w": "All", "s": 30.54, "e": 30.68, "seg": 4}, {"w": "4", "s": 30.68, "e": 31.08, "seg": 4}, {"w": "AIs", "s": 31.08, "e": 31.58, "seg": 4}, {"w": "have", "s": 31.58, "e": 31.84, "seg": 4}, {"w": "Notre", "s": 31.84, "e": 32.1, "seg": 4}, {"w": "Dame.", "s": 32.1, "e": 32.38, "seg": 4}, {"w": "Can", "s": 32.84, "e": 32.92, "seg": 4}, {"w": "Iowa", "s": 32.92, "e": 33.2, "seg": 4}, {"w": "do", "s": 33.2, "e": 33.4, "seg": 4}, {"w": "it", "s": 33.4, "e": 33.5, "seg": 4}, {"w": "again?", "s": 33.5, "e": 33.74, "seg": 4}];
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
