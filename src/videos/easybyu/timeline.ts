// "BYU beat Notre Dame. The AIs picked Notre Dame." (AIRunsEverything Short): the same two runs as the episode
// (../easywins): cfp-norank-1 (before) and cfp-easywins-1 (every easy win erased). Sources: claims.md.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "BYU beat Notre Dame. Twenty-eight to twenty-four. So why did every A.I. put Notre Dame in the playoff, and leave BYU out?", show: "BYU beat Notre Dame. 28 to 24. So why did every AI put Notre Dame in the playoff, and leave BYU out?" },
  { say: "Here's the rule. We erased every win over a team without a winning record. Every loss stays. Four A.I. models picked the bracket, three tries each.", show: "Here's the rule. We erased every win over a team without a winning record. Every loss stays. 4 AI models picked the bracket, 3 tries each." },
  { say: "BYU went in at ten and two. Eight wins vanish. That leaves two and two.", show: "BYU went in at 10 and 2. 8 wins vanish. That leaves 2 and 2." },
  { say: "Notre Dame went in at eleven and one. Seven wins vanish. That leaves four and one. And the one loss? BYU.", show: "Notre Dame went in at 11 and 1. 7 wins vanish. That leaves 4 and 1. And the one loss? BYU." },
  { say: "With every win counted, BYU made nine of twelve brackets. Grok said it had the field's best signature win: beating Notre Dame.", show: "With every win counted, BYU made 9 of 12 brackets. Grok said it had \"the field's best signature win\": beating Notre Dame." },
  { say: "With the easy wins gone, BYU made none. It wasn't even in the first four out. Notre Dame made all twelve. GPT wrote: the BYU loss is the lone blemish.", show: "With the easy wins gone, BYU made none. It wasn't even in the first four out. Notre Dame made all 12. GPT wrote: \"the BYU loss is the lone blemish.\"" },
  { say: "So what should count more: the head-to-head, or the better record? Who would you put in?", show: "So what should count more: the head-to-head, or the better record? Who would you put in?" },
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
