// "0-12 to 6-6, and the AIs ranked him last" (AIRunsEverything), a Short from the coach of the year episode: the UMass
// coach (Joe Harasymiak, a real finalist) in the four AIs' answers. His name is on screen, never spoken.
// Run coach-1 (experiments/runs/coach-1): Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4 Hydrogen were asked who
// should be the 2026 coach of the year in college football, twice, each in a fresh call: "open" (blind: the records and
// every game of all 138 FBS head coaches, experiments/cfp/coach-2026/data-pack.md; name your own top five) and
// "finalists" (the 11 real finalists for the Eddie Robinson Coach of the Year Award, coach-2026/finalists-pack.md; rank
// all 11, pick a winner, argue against it). No polls, rankings, playoff picks or odds in either file. Three tries per
// question; the video shows each AI's first answer (all eight first answers are valid).
// Every line below comes from the saved answers or from the two packs; the sources, line by line, are in claims.md.
// A pick here is an AI's opinion from the records, not a real result: the real winner is announced Dec 17, 2026.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "This coach went oh and twelve last year. This year? Six and six. And he's a real finalist for coach of the year. So we asked four AIs to rank all eleven finalists.", show: "This coach went 0 and 12 last year. This year? 6 and 6. And he's a real finalist for coach of the year. So we asked 4 AIs to rank all 11 finalists." },
  { say: "Three of them put him dead last. Claude called it a big turnaround, but pointed at his record in his own conference: three and five.", show: "3 of them put him dead last. Claude called it a big turnaround, but pointed at his record in his own conference: 3 and 5." },
  { say: "GPT called the jump enormous. And still ranked him ninth.", show: "GPT called the jump enormous. And still ranked him ninth." },
  { say: "Number one on all four lists? Morgan Scalley. Utah. Thirteen and oh in his first season.", show: "Number 1 on all 4 lists? Morgan Scalley. Utah. 13 and 0 in his first season." },
  { say: "We also asked each AI, with no list of finalists, for its own top five, from all one hundred thirty-eight head coaches. Three tries each. Twelve answers. The U-Mass coach was in none of them.", show: "We also asked each AI, with no list of finalists, for its own top 5, from all 138 head coaches. 3 tries each. 12 answers. The UMass coach was in none of them." },
  { say: "But ask again, and it can change. On another try, Claude moved him from last to fourth.", show: "But ask again, and it can change. On another try, Claude moved him from last to fourth." },
  { say: "So what should count more: where you finished, or where you started? The real winner is announced December seventeenth.", show: "So what should count more: where you finished, or where you started? The real winner is announced December 17th." },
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
