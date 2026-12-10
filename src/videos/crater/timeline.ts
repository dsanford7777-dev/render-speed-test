// Crater of Diamonds (Paradox Town Short #42): Arkansas's diamond field, the companies that lost money mining it, the 1919 fires and the alleged syndicate.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Diamonds were lying in this Arkansas field... and every company that tried to mine it lost money.", show: "Diamonds were lying in this Arkansas field... and every company that tried to mine it lost money." },
  { say: "In August, nineteen oh-six, a farmer named John Wesley Huddleston found two glittering stones on his land near Murfreesboro.", show: "In August 1906, a farmer named John Wesley Huddleston found two glittering stones on his land near Murfreesboro." },
  { say: "Experts confirmed it. They were real diamonds.", show: "Experts confirmed it. They were real diamonds." },
  { say: "He agreed to sell the farm to mining men for thirty-six thousand dollars, and fortune seekers poured into Pike County.", show: "He agreed to sell the farm to mining men for $36,000, and fortune seekers poured into Pike County." },
  { say: "Promoters even built a town called Kimberley, named after South Africa's diamond city, with a three-story hotel.", show: "Promoters even built a town called Kimberley, named after South Africa's diamond city, with a three-story hotel." },
  { say: "But the diamonds were too rare to pay, and the companies sank into debt.", show: "But the diamonds were too rare to pay, and the companies sank into debt." },
  { say: "Then, on a single night in January, nineteen nineteen, fires tore through two rival diamond plants.", show: "Then, on a single night in January 1919, fires tore through two rival diamond plants." },
  { say: "Buildings and machines burned, and many suspected arson.", show: "Buildings and machines burned, and many suspected arson." },
  { say: "In nineteen twenty-four, a worker dug up a forty-carat stone, the biggest diamond ever found in the United States.", show: "In 1924, a worker dug up a 40-carat stone, the biggest diamond ever found in the United States." },
  { say: "Still, the mining never paid.", show: "Still, the mining never paid." },
  { say: "Years later, a federal investigation alleged that a powerful London diamond syndicate had secretly worked to sabotage the mine.", show: "Years later, a federal investigation alleged that a powerful London diamond syndicate had secretly worked to sabotage the mine." },
  { say: "In nineteen seventy-two, Arkansas bought the land and turned it into a state park.", show: "In 1972, Arkansas bought the land and turned it into a state park." },
  { say: "Today, anyone can pay a small fee, dig in the dirt, and keep whatever they find. Visitors have found tens of thousands of diamonds.", show: "Today, anyone can pay a small fee, dig in the dirt, and keep whatever they find. Visitors have found tens of thousands of diamonds." },
  { say: "So... was it bad luck... or sabotage?", show: "So... was it bad luck... or sabotage?" },
];

const WPS = 3.4, PAUSE = 0.3;
const spoken = (s: string) => s.split(/[\s-]+/).filter(Boolean).length;
const est = (): [number, number][] => { let t = 0; return SEGMENTS.map((s) => { const a = t, b = a + spoken(s.say) / WPS; t = b + PAUSE; return [Math.round(a * 100) / 100, Math.round(b * 100) / 100]; }); };
/** [start, end] seconds per segment; replaced by scripts/align.py once the voice exists */
// __SEG_TIMES__
export const SEG_TIMES: [number, number][] = est();
// __END_SEG_TIMES__
/** the voice's end; the film runs on 100 frames past it into the loop shot, where the subscribe card plays */
export const VOICE_END = Math.ceil((SEG_TIMES[SEG_TIMES.length - 1][1] + 0.35) * FPS);
export const TOTAL = VOICE_END + 100;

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
