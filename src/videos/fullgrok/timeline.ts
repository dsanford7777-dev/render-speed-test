// "Grok's full-data bracket" (AIRunsEverything short), run cfp-fulldata-1, grok-4-7 try 2 (try 1 invalid).
// Every line is checked by experiments/cfp/check_video_full.py; sources in claims.md.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "We gave Grok ten years of college football history, then asked it for this year's playoff. Its first bracket didn't add up. This is its second.", show: "We gave Grok 10 years of college football history, then asked it for this year's playoff. Its first bracket didn't add up. This is its second." },
  { say: "In went Ohio State and Clemson. Both eight and four. Grok's reason: their historical success.", show: "In went Ohio State and Clemson. Both 8 and 4. Grok's reason: their \"historical success.\"" },
  { say: "Then Army. Six and five.", show: "Then Army. 6 and 5." },
  { say: "It called Texas Tech a Big Twelve champ. Texas Tech lost that title game to Utah, thirty-four to thirty-three.", show: "It called Texas Tech a Big 12 champ. Texas Tech lost that title game to Utah, 34 to 33." },
  { say: "It called Miami an A-C-C champ. Wake Forest beat Miami for that title.", show: "It called Miami an ACC champ. Wake Forest beat Miami for that title." },
  { say: "And it said the awards lifted Texas to a higher seed. Texas isn't in its bracket.", show: "And it said the awards lifted Texas to a higher seed. Texas isn't in its bracket." },
  { say: "Grok's own note: it did not follow the real rules for automatic bids. Who did it leave out that you'd put in?", show: "Grok's own note: it did not follow the real rules for automatic bids. Who did it leave out that you'd put in?" },
];
const WPS = 3.0, PAUSE = 0.35;
const spoken = (s: string) => s.split(/[\s-]+/).filter(Boolean).length;
const est = (): [number, number][] => { let t = 0; return SEGMENTS.map((s) => { const a = t, b = a + spoken(s.say) / WPS; t = b + PAUSE; return [Math.round(a * 100) / 100, Math.round(b * 100) / 100]; }); };
/** [start, end] seconds per segment; replaced by scripts/align.py once the voice exists */
// __SEG_TIMES__
export const SEG_TIMES: [number, number][] = [[0.0, 8.52], [8.92, 14.48], [15.1, 16.66], [17.08, 23.32], [23.7, 28.1], [28.42, 33.24], [33.76, 39.76]];
// __END_SEG_TIMES__
/** the voice's end; the film ends 8 frames after it */
export const VOICE_END = Math.ceil((SEG_TIMES[SEG_TIMES.length - 1][1] + 0.35) * FPS);
export const TOTAL = VOICE_END + 8;

/** caption words with times (seconds). Estimated: each segment's span shared by word length; align.py swaps in real ones */
export type Word = { w: string; s: number; e: number; seg: number };
// __WORDS__
export const WORDS: Word[] | null = [{"w": "We", "s": 0.0, "e": 0.14, "seg": 0}, {"w": "gave", "s": 0.14, "e": 0.4, "seg": 0}, {"w": "Grok", "s": 0.4, "e": 0.72, "seg": 0}, {"w": "10", "s": 0.72, "e": 1.14, "seg": 0}, {"w": "years", "s": 1.14, "e": 1.52, "seg": 0}, {"w": "of", "s": 1.52, "e": 1.76, "seg": 0}, {"w": "college", "s": 1.76, "e": 2.04, "seg": 0}, {"w": "football", "s": 2.04, "e": 2.36, "seg": 0}, {"w": "history,", "s": 2.36, "e": 2.8, "seg": 0}, {"w": "then", "s": 3.06, "e": 3.26, "seg": 0}, {"w": "asked", "s": 3.26, "e": 3.56, "seg": 0}, {"w": "it", "s": 3.56, "e": 3.74, "seg": 0}, {"w": "for", "s": 3.74, "e": 3.92, "seg": 0}, {"w": "this", "s": 3.92, "e": 4.2, "seg": 0}, {"w": "year's", "s": 4.2, "e": 4.56, "seg": 0}, {"w": "playoff.", "s": 4.56, "e": 4.82, "seg": 0}, {"w": "Its", "s": 5.34, "e": 5.44, "seg": 0}, {"w": "first", "s": 5.44, "e": 5.68, "seg": 0}, {"w": "bracket", "s": 5.68, "e": 6.1, "seg": 0}, {"w": "didn't", "s": 6.1, "e": 6.62, "seg": 0}, {"w": "add", "s": 6.62, "e": 6.76, "seg": 0}, {"w": "up.", "s": 6.76, "e": 7.06, "seg": 0}, {"w": "This", "s": 7.44, "e": 7.66, "seg": 0}, {"w": "is", "s": 7.66, "e": 8.0, "seg": 0}, {"w": "its", "s": 8.0, "e": 8.18, "seg": 0}, {"w": "second.", "s": 8.18, "e": 8.52, "seg": 0}, {"w": "In", "s": 8.92, "e": 9.06, "seg": 1}, {"w": "went", "s": 9.06, "e": 9.26, "seg": 1}, {"w": "Ohio", "s": 9.26, "e": 9.64, "seg": 1}, {"w": "State", "s": 9.64, "e": 9.96, "seg": 1}, {"w": "and", "s": 9.96, "e": 10.26, "seg": 1}, {"w": "Clemson.", "s": 10.26, "e": 10.56, "seg": 1}, {"w": "Both", "s": 10.98, "e": 11.14, "seg": 1}, {"w": "8", "s": 11.14, "e": 11.44, "seg": 1}, {"w": "and", "s": 11.44, "e": 11.6, "seg": 1}, {"w": "4.", "s": 11.6, "e": 11.86, "seg": 1}, {"w": "Grok's", "s": 12.42, "e": 12.6, "seg": 1}, {"w": "reason:", "s": 12.6, "e": 12.88, "seg": 1}, {"w": "their", "s": 13.28, "e": 13.36, "seg": 1}, {"w": "\"historical", "s": 13.34, "e": 13.92, "seg": 1}, {"w": "success.\"", "s": 13.92, "e": 14.48, "seg": 1}, {"w": "Then", "s": 15.1, "e": 15.28, "seg": 2}, {"w": "Army.", "s": 15.28, "e": 15.72, "seg": 2}, {"w": "6", "s": 16.12, "e": 16.2, "seg": 2}, {"w": "and", "s": 16.2, "e": 16.38, "seg": 2}, {"w": "5.", "s": 16.38, "e": 16.66, "seg": 2}, {"w": "It", "s": 17.08, "e": 17.2, "seg": 3}, {"w": "called", "s": 17.2, "e": 17.4, "seg": 3}, {"w": "Texas", "s": 17.4, "e": 17.78, "seg": 3}, {"w": "Tech", "s": 17.78, "e": 18.12, "seg": 3}, {"w": "a", "s": 18.12, "e": 18.38, "seg": 3}, {"w": "Big", "s": 18.38, "e": 18.6, "seg": 3}, {"w": "12", "s": 18.6, "e": 18.98, "seg": 3}, {"w": "champ.", "s": 18.98, "e": 19.34, "seg": 3}, {"w": "Texas", "s": 19.82, "e": 20.06, "seg": 3}, {"w": "Tech", "s": 20.06, "e": 20.28, "seg": 3}, {"w": "lost", "s": 20.28, "e": 20.6, "seg": 3}, {"w": "that", "s": 20.6, "e": 20.86, "seg": 3}, {"w": "title", "s": 20.86, "e": 21.1, "seg": 3}, {"w": "game", "s": 21.1, "e": 21.3, "seg": 3}, {"w": "to", "s": 21.3, "e": 21.48, "seg": 3}, {"w": "Utah,", "s": 21.48, "e": 21.88, "seg": 3}, {"w": "34", "s": 22.16, "e": 22.58, "seg": 3}, {"w": "to", "s": 22.58, "e": 22.72, "seg": 3}, {"w": "33.", "s": 22.72, "e": 23.32, "seg": 3}, {"w": "It", "s": 23.7, "e": 23.8, "seg": 4}, {"w": "called", "s": 23.8, "e": 24.0, "seg": 4}, {"w": "Miami", "s": 24.0, "e": 24.42, "seg": 4}, {"w": "an", "s": 24.42, "e": 24.72, "seg": 4}, {"w": "ACC", "s": 24.72, "e": 25.44, "seg": 4}, {"w": "champ.", "s": 25.44, "e": 25.72, "seg": 4}, {"w": "Wake", "s": 26.22, "e": 26.3, "seg": 4}, {"w": "Forest", "s": 26.28, "e": 26.64, "seg": 4}, {"w": "beat", "s": 26.64, "e": 27.02, "seg": 4}, {"w": "Miami", "s": 27.02, "e": 27.42, "seg": 4}, {"w": "for", "s": 27.42, "e": 27.64, "seg": 4}, {"w": "that", "s": 27.64, "e": 27.82, "seg": 4}, {"w": "title.", "s": 27.82, "e": 28.1, "seg": 4}, {"w": "And", "s": 28.42, "e": 28.7, "seg": 5}, {"w": "it", "s": 28.7, "e": 28.88, "seg": 5}, {"w": "said", "s": 28.88, "e": 29.06, "seg": 5}, {"w": "the", "s": 29.06, "e": 29.24, "seg": 5}, {"w": "awards", "s": 29.24, "e": 29.62, "seg": 5}, {"w": "lifted", "s": 29.62, "e": 30.04, "seg": 5}, {"w": "Texas", "s": 30.04, "e": 30.4, "seg": 5}, {"w": "to", "s": 30.4, "e": 30.68, "seg": 5}, {"w": "a", "s": 30.68, "e": 30.82, "seg": 5}, {"w": "higher", "s": 30.82, "e": 31.0, "seg": 5}, {"w": "seed.", "s": 31.0, "e": 31.38, "seg": 5}, {"w": "Texas", "s": 31.92, "e": 32.1, "seg": 5}, {"w": "isn't", "s": 32.1, "e": 32.56, "seg": 5}, {"w": "in", "s": 32.56, "e": 32.74, "seg": 5}, {"w": "its", "s": 32.74, "e": 32.9, "seg": 5}, {"w": "bracket.", "s": 32.9, "e": 33.24, "seg": 5}, {"w": "Grok's", "s": 33.76, "e": 33.98, "seg": 6}, {"w": "own", "s": 33.98, "e": 34.18, "seg": 6}, {"w": "note:", "s": 34.18, "e": 34.5, "seg": 6}, {"w": "it", "s": 34.84, "e": 34.96, "seg": 6}, {"w": "did", "s": 34.96, "e": 35.1, "seg": 6}, {"w": "not", "s": 35.1, "e": 35.4, "seg": 6}, {"w": "follow", "s": 35.4, "e": 35.74, "seg": 6}, {"w": "the", "s": 35.74, "e": 35.96, "seg": 6}, {"w": "real", "s": 35.96, "e": 36.2, "seg": 6}, {"w": "rules", "s": 36.2, "e": 36.56, "seg": 6}, {"w": "for", "s": 36.56, "e": 36.8, "seg": 6}, {"w": "automatic", "s": 36.8, "e": 37.18, "seg": 6}, {"w": "bids.", "s": 37.18, "e": 37.48, "seg": 6}, {"w": "Who", "s": 38.06, "e": 38.16, "seg": 6}, {"w": "did", "s": 38.16, "e": 38.28, "seg": 6}, {"w": "it", "s": 38.28, "e": 38.46, "seg": 6}, {"w": "leave", "s": 38.46, "e": 38.6, "seg": 6}, {"w": "out", "s": 38.6, "e": 38.88, "seg": 6}, {"w": "that", "s": 38.88, "e": 39.06, "seg": 6}, {"w": "you'd", "s": 39.06, "e": 39.4, "seg": 6}, {"w": "put", "s": 39.4, "e": 39.54, "seg": 6}, {"w": "in?", "s": 39.54, "e": 39.76, "seg": 6}];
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
