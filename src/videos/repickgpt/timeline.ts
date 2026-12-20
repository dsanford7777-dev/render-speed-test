// RepickGpt: the narration, written by experiments/cfp/scorecard_video.py (run it again to change it).
// Runs: cfp-picks-1 (first picks) and cfp-repicks-1 (second chance); results: picks-2026.json.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Before the playoff, four A.I.s picked the Rose Bowl. Three took Wake Forest. GPT took Texas. Its reason: Texas won at Tennessee and faced a tougher schedule.", show: "Before the playoff, 4 AIs picked the Rose Bowl. 3 took Wake Forest. GPT took Texas. Its reason: Texas won at Tennessee and faced a tougher schedule." },
  { say: "Then Texas played Boise State in round one. Texas won, forty-four, eighteen. We showed GPT that result and its own picks, and let it pick again.", show: "Then Texas played Boise State in round 1. Texas won, 44-18. We showed GPT that result and its own picks, and let it pick again." },
  { say: "It dropped Texas. Wake Forest, thirty-four, thirty-one. We asked three times. Wake Forest, all three.", show: "It dropped Texas. Wake Forest, 34-31. We asked 3 times. Wake Forest, all 3." },
  { say: "Its reason: Wake Forest's scoring margin and A-C-C title outweigh Texas's strong first round. How sure? Fifty-two out of a hundred. Its least sure pick. And its toughest call.", show: "Its reason: Wake Forest's scoring margin and ACC title outweigh Texas's strong first round. How sure? 52 out of 100. Its least sure pick. And its toughest call." },
  { say: "Wake Forest plays Texas on New Year's Day. Now all four A.I.s have Wake Forest. Was GPT right to switch?", show: "Wake Forest plays Texas on New Year's Day. Now all 4 AIs have Wake Forest. Was GPT right to switch?" },
];

const WPS = 3.0, PAUSE = 0.35;
const spoken = (s: string) => s.split(/[\s-]+/).filter(Boolean).length;
const est = (): [number, number][] => { let t = 0; return SEGMENTS.map((s) => { const a = t, b = a + spoken(s.say) / WPS; t = b + PAUSE; return [Math.round(a * 100) / 100, Math.round(b * 100) / 100]; }); };
/** [start, end] seconds per segment; replaced by scripts/align.py once the voice exists */
// __SEG_TIMES__
export const SEG_TIMES: [number, number][] = [[0.0, 9.98], [10.4, 18.86], [19.24, 26.1], [26.46, 37.74], [38.12, 44.6]];
// __END_SEG_TIMES__
/** the voice's end; the film ends 8 frames after it */
export const VOICE_END = Math.ceil((SEG_TIMES[SEG_TIMES.length - 1][1] + 0.35) * FPS);
export const TOTAL = VOICE_END + 8;

/** caption words with times (seconds). Estimated: each segment's span shared by word length; align.py swaps in real ones */
export type Word = { w: string; s: number; e: number; seg: number };
// __WORDS__
export const WORDS: Word[] | null = [{"w": "Before", "s": 0.0, "e": 0.34, "seg": 0}, {"w": "the", "s": 0.34, "e": 0.52, "seg": 0}, {"w": "playoff,", "s": 0.52, "e": 0.86, "seg": 0}, {"w": "4", "s": 1.36, "e": 1.44, "seg": 0}, {"w": "AIs", "s": 1.44, "e": 1.84, "seg": 0}, {"w": "picked", "s": 1.84, "e": 2.0, "seg": 0}, {"w": "the", "s": 2.0, "e": 2.16, "seg": 0}, {"w": "Rose", "s": 2.16, "e": 2.42, "seg": 0}, {"w": "Bowl.", "s": 2.42, "e": 2.64, "seg": 0}, {"w": "3", "s": 3.08, "e": 3.28, "seg": 0}, {"w": "took", "s": 3.28, "e": 3.58, "seg": 0}, {"w": "Wake", "s": 3.58, "e": 3.8, "seg": 0}, {"w": "Forest.", "s": 3.8, "e": 4.18, "seg": 0}, {"w": "GPT", "s": 4.76, "e": 5.16, "seg": 0}, {"w": "took", "s": 5.16, "e": 5.54, "seg": 0}, {"w": "Texas.", "s": 5.54, "e": 5.98, "seg": 0}, {"w": "Its", "s": 6.46, "e": 6.58, "seg": 0}, {"w": "reason:", "s": 6.58, "e": 6.88, "seg": 0}, {"w": "Texas", "s": 7.4, "e": 7.54, "seg": 0}, {"w": "won", "s": 7.54, "e": 7.86, "seg": 0}, {"w": "at", "s": 7.86, "e": 8.18, "seg": 0}, {"w": "Tennessee", "s": 8.18, "e": 8.52, "seg": 0}, {"w": "and", "s": 8.52, "e": 8.94, "seg": 0}, {"w": "faced", "s": 8.94, "e": 9.14, "seg": 0}, {"w": "a", "s": 9.14, "e": 9.34, "seg": 0}, {"w": "tougher", "s": 9.34, "e": 9.54, "seg": 0}, {"w": "schedule.", "s": 9.54, "e": 9.98, "seg": 0}, {"w": "Then", "s": 10.4, "e": 10.62, "seg": 1}, {"w": "Texas", "s": 10.62, "e": 11.02, "seg": 1}, {"w": "played", "s": 11.02, "e": 11.28, "seg": 1}, {"w": "Boise", "s": 11.28, "e": 11.64, "seg": 1}, {"w": "State", "s": 11.64, "e": 12.0, "seg": 1}, {"w": "in", "s": 12.0, "e": 12.24, "seg": 1}, {"w": "round", "s": 12.24, "e": 12.4, "seg": 1}, {"w": "1.", "s": 12.4, "e": 12.76, "seg": 1}, {"w": "Texas", "s": 13.1, "e": 13.34, "seg": 1}, {"w": "won,", "s": 13.34, "e": 13.74, "seg": 1}, {"w": "44-18.", "s": 13.88, "e": 14.82, "seg": 1}, {"w": "We", "s": 15.34, "e": 15.46, "seg": 1}, {"w": "showed", "s": 15.46, "e": 15.68, "seg": 1}, {"w": "GPT", "s": 15.68, "e": 16.2, "seg": 1}, {"w": "that", "s": 16.2, "e": 16.48, "seg": 1}, {"w": "result", "s": 16.48, "e": 16.82, "seg": 1}, {"w": "and", "s": 16.82, "e": 17.18, "seg": 1}, {"w": "its", "s": 17.18, "e": 17.36, "seg": 1}, {"w": "own", "s": 17.36, "e": 17.54, "seg": 1}, {"w": "picks,", "s": 17.54, "e": 17.82, "seg": 1}, {"w": "and", "s": 18.0, "e": 18.16, "seg": 1}, {"w": "let", "s": 18.16, "e": 18.3, "seg": 1}, {"w": "it", "s": 18.3, "e": 18.42, "seg": 1}, {"w": "pick", "s": 18.42, "e": 18.58, "seg": 1}, {"w": "again.", "s": 18.58, "e": 18.86, "seg": 1}, {"w": "It", "s": 19.24, "e": 19.4, "seg": 2}, {"w": "dropped", "s": 19.4, "e": 19.74, "seg": 2}, {"w": "Texas.", "s": 19.74, "e": 20.32, "seg": 2}, {"w": "Wake", "s": 20.76, "e": 20.88, "seg": 2}, {"w": "Forest,", "s": 20.88, "e": 21.28, "seg": 2}, {"w": "34-31.", "s": 21.5, "e": 22.68, "seg": 2}, {"w": "We", "s": 23.04, "e": 23.18, "seg": 2}, {"w": "asked", "s": 23.18, "e": 23.54, "seg": 2}, {"w": "3", "s": 23.54, "e": 23.94, "seg": 2}, {"w": "times.", "s": 23.94, "e": 24.4, "seg": 2}, {"w": "Wake", "s": 24.76, "e": 24.92, "seg": 2}, {"w": "Forest,", "s": 24.92, "e": 25.24, "seg": 2}, {"w": "all", "s": 25.56, "e": 25.76, "seg": 2}, {"w": "3.", "s": 25.76, "e": 26.1, "seg": 2}, {"w": "Its", "s": 26.46, "e": 26.62, "seg": 3}, {"w": "reason:", "s": 26.62, "e": 26.94, "seg": 3}, {"w": "Wake", "s": 27.3, "e": 27.54, "seg": 3}, {"w": "Forest's", "s": 27.54, "e": 28.04, "seg": 3}, {"w": "scoring", "s": 28.04, "e": 28.36, "seg": 3}, {"w": "margin", "s": 28.36, "e": 28.68, "seg": 3}, {"w": "and", "s": 28.68, "e": 29.08, "seg": 3}, {"w": "ACC", "s": 29.08, "e": 29.72, "seg": 3}, {"w": "title", "s": 29.72, "e": 30.08, "seg": 3}, {"w": "outweigh", "s": 30.08, "e": 30.6, "seg": 3}, {"w": "Texas's", "s": 30.6, "e": 31.24, "seg": 3}, {"w": "strong", "s": 31.24, "e": 31.52, "seg": 3}, {"w": "first", "s": 31.52, "e": 31.76, "seg": 3}, {"w": "round.", "s": 31.76, "e": 32.2, "seg": 3}, {"w": "How", "s": 32.58, "e": 32.66, "seg": 3}, {"w": "sure?", "s": 32.62, "e": 32.88, "seg": 3}, {"w": "52", "s": 33.34, "e": 33.96, "seg": 3}, {"w": "out", "s": 33.96, "e": 34.14, "seg": 3}, {"w": "of", "s": 34.14, "e": 34.24, "seg": 3}, {"w": "100.", "s": 34.34, "e": 34.64, "seg": 3}, {"w": "Its", "s": 35.06, "e": 35.14, "seg": 3}, {"w": "least", "s": 35.08, "e": 35.38, "seg": 3}, {"w": "sure", "s": 35.38, "e": 35.72, "seg": 3}, {"w": "pick.", "s": 35.72, "e": 36.02, "seg": 3}, {"w": "And", "s": 36.5, "e": 36.62, "seg": 3}, {"w": "its", "s": 36.62, "e": 36.92, "seg": 3}, {"w": "toughest", "s": 36.92, "e": 37.3, "seg": 3}, {"w": "call.", "s": 37.3, "e": 37.74, "seg": 3}, {"w": "Wake", "s": 38.12, "e": 38.2, "seg": 4}, {"w": "Forest", "s": 38.16, "e": 38.52, "seg": 4}, {"w": "plays", "s": 38.52, "e": 38.82, "seg": 4}, {"w": "Texas", "s": 38.82, "e": 39.28, "seg": 4}, {"w": "on", "s": 39.28, "e": 39.54, "seg": 4}, {"w": "New", "s": 39.54, "e": 39.72, "seg": 4}, {"w": "Year's", "s": 39.72, "e": 40.04, "seg": 4}, {"w": "Day.", "s": 40.04, "e": 40.26, "seg": 4}, {"w": "Now", "s": 40.68, "e": 40.84, "seg": 4}, {"w": "all", "s": 40.84, "e": 41.24, "seg": 4}, {"w": "4", "s": 41.24, "e": 41.66, "seg": 4}, {"w": "AIs", "s": 41.66, "e": 42.0, "seg": 4}, {"w": "have", "s": 42.0, "e": 42.16, "seg": 4}, {"w": "Wake", "s": 42.16, "e": 42.36, "seg": 4}, {"w": "Forest.", "s": 42.36, "e": 42.78, "seg": 4}, {"w": "Was", "s": 43.18, "e": 43.3, "seg": 4}, {"w": "GPT", "s": 43.3, "e": 43.76, "seg": 4}, {"w": "right", "s": 43.76, "e": 44.14, "seg": 4}, {"w": "to", "s": 44.14, "e": 44.38, "seg": 4}, {"w": "switch?", "s": 44.38, "e": 44.6, "seg": 4}];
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
