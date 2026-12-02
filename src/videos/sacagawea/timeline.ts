// The graves of Sacagawea (Paradox Town Short #27): a headstone in Wyoming says 1884, a clerk's journal says 1812, the Hidatsa say 1869.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Sacagawea has a headstone in Wyoming. It says she died in eighteen eighty-four.", show: "Sacagawea has a headstone in Wyoming. It says she died in 1884." },
  { say: "But a clerk wrote down her death... seventy-two years earlier, more than four hundred miles away.", show: "But a clerk wrote down her death... 72 years earlier, more than 400 miles away." },
  { say: "You see, after Lewis and Clark, she and her husband, Toussaint Charbonneau, went to work at Fort Manuel, a fur trading post on the Missouri River.", show: "You see, after Lewis and Clark, she and her husband, Toussaint Charbonneau, went to work at Fort Manuel, a fur trading post on the Missouri River." },
  { say: "On December twentieth, eighteen twelve, the fort's clerk wrote that Charbonneau's wife, a Shoshone woman of about twenty-five, had died of a fever. He called her the best woman in the fort.", show: "On December 20th, 1812, the fort's clerk wrote that Charbonneau's wife, a Shoshone woman of about 25, had died of a fever. He called her the best woman in the fort." },
  { say: "Years later, William Clark listed her in his own notebook with one word. Dead.", show: "Years later, William Clark listed her in his own notebook with one word. Dead." },
  { say: "But the clerk never wrote her name. And Charbonneau had two Shoshone wives.", show: "But the clerk never wrote her name. And Charbonneau had two Shoshone wives." },
  { say: "On the Wind River Reservation in Wyoming, the Eastern Shoshone remembered a very old woman called Po-ree-vo, who told of a long journey with white men to the great water.", show: "On the Wind River Reservation in Wyoming, the Eastern Shoshone remembered a very old woman called Porivo, who told of a long journey with white men to the great water." },
  { say: "She died in eighteen eighty-four. The priest who buried her wrote: Bazil's mother. Age, one hundred.", show: "She died in 1884. The priest who buried her wrote: Bazil's mother. Age, 100." },
  { say: "Twenty-three years later, he said that grave was hers... and a headstone went up.", show: "23 years later, he said that grave was hers... and a headstone went up." },
  { say: "But here's the twist. The Hidatsa, the people she lived among, say both stories are wrong.", show: "But here's the twist. The Hidatsa, the people she lived among, say both stories are wrong." },
  { say: "Their elders say she lived until eighteen sixty-nine, and died in Montana.", show: "Their elders say she lived until 1869, and died in Montana." },
  { say: "Three peoples. Three endings. One woman. So... which one do you believe?", show: "Three peoples. Three endings. One woman. So... which one do you believe?" },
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
