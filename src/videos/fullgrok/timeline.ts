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
export const SEG_TIMES: [number, number][] = est();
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
