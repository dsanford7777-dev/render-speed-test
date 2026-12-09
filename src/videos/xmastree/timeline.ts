// Short "Does the Bible ban Christmas trees?" (AIRunsEverything): the second exhibit of run christmas-1. Jeremiah 10:3-5
// (evidence sheet item B1, World English Bible British Edition), the first record of a Christmas tree (T1: Strasbourg,
// 1605) and the Strasbourg preacher Dannhauer's objection (T2). All four AIs named Jeremiah 10 as the strongest
// objection and all nine valid answers say the tree is not idol worship.
// Every line: claims.md. Everything is timed from SEGMENTS; scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Does the Bible ban Christmas trees? Jeremiah, chapter ten.", show: "Does the Bible ban Christmas trees? Jeremiah, chapter 10." },
  { say: "One cuts a tree out of the forest. They deck it with silver and with gold. They fasten it with nails and with hammers, so that it can't move.", show: "One cuts a tree out of the forest. They deck it with silver and with gold. They fasten it with nails and with hammers, so that it can't move." },
  { say: "We gave that passage to four AIs, with the history. Nobody was given a side. All four called it the strongest argument against the tree. And all four still said: not idol worship.", show: "We gave that passage to 4 AIs, with the history. Nobody was given a side. All 4 called it the strongest argument against the tree. And all 4 still said: not idol worship." },
  { say: "Here's why. The next verse: they must be carried, because they can't move. Don't be afraid of them. GPT said Jeremiah's tree is made into an idol, not a household decoration.", show: "Here's why. The next verse: they must be carried, because they can't move. Don't be afraid of them. GPT said Jeremiah's tree is made into an idol, not a household decoration." },
  { say: "And the history. Jeremiah lived more than two thousand years before the first Christmas tree on record. That's from sixteen oh five. Fir trees in the parlor, hung with paper roses, apples, and sweets.", show: "And the history. Jeremiah lived more than 2,000 years before the first Christmas tree on record. That's from 1605. Fir trees in the parlor, hung with paper roses, apples, and sweets." },
  { say: "A preacher in that city did object. But he didn't call it idolatry. He called it child's play.", show: "A preacher in that city did object. But he didn't call it idolatry. He called it child's play." },
  { say: "Four AIs. Nine valid answers. All nine: not idol worship. Is that a real difference? Or a loophole?", show: "4 AIs. 9 valid answers. All 9: not idol worship. Is that a real difference? Or a loophole?" },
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
