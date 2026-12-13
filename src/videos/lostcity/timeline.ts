// The Lost City (Paradox Town Short, backlog #44): archaeologists race the rising Lake Mead, Overton, Nevada, 1924-1930s.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "An ancient city in the Nevada desert was about to go underwater, and a crew was racing the lake.", show: "An ancient city in the Nevada desert was about to go underwater, and a crew was racing the lake." },
  { say: "In nineteen twenty-four, two brothers from Overton, John and Fay Perkins, reported ruins along the Muddy River.", show: "In 1924, two brothers from Overton, John and Fay Perkins, reported ruins along the Muddy River." },
  { say: "The governor sent for archaeologist Mark Harrington, and the ruins held houses of twenty rooms or more, one with over a hundred.", show: "The governor sent for archaeologist Mark Harrington, and the ruins held houses of 20 rooms or more, one with over 100." },
  { say: "He named it Pueblo Grande day Nevada. The newspapers called it the Lost City.", show: "He named it Pueblo Grande de Nevada. The newspapers called it the Lost City." },
  { say: "Ancestral Puebloan people built it, at the far western edge of their world, and lived there until around eleven fifty.", show: "Ancestral Puebloan people built it, at the far western edge of their world, and lived there until around 1150." },
  { say: "Then came Hoover Dam.", show: "Then came Hoover Dam." },
  { say: "On February first, nineteen thirty-five, the dam began holding back the Colorado, and the water started to rise.", show: "On February 1, 1935, the dam began holding back the Colorado, and the water started to rise." },
  { say: "The Park Service had already sent young men of the Civilian Conservation Corps to dig as much as they could.", show: "The Park Service had already sent young men of the Civilian Conservation Corps to dig as much as they could." },
  { say: "By the Park Service's account, its archaeologists kept recording as water began to seep into the site.", show: "By the Park Service's account, its archaeologists kept recording as water began to seep into the site." },
  { say: "What they saved needed a home, so another C C C crew built an adobe museum on a hill in Overton.", show: "What they saved needed a home, so another CCC crew built an adobe museum on a hill in Overton." },
  { say: "Beside it, they rebuilt a pueblo and a pit house.", show: "Beside it, they rebuilt a pueblo and a pit house." },
  { say: "It was first called the Boulder Dam Park Museum.", show: "It was first called the Boulder Dam Park Museum." },
  { say: "Parts of the Lost City went under the lake.", show: "Parts of the Lost City went under the lake." },
  { say: "And the brother who first reported the ruins, Fay Perkins, ended up as the museum's curator.", show: "And the brother who first reported the ruins, Fay Perkins, ended up as the museum's curator." },
  { say: "Would you have kept digging with the water coming in?", show: "Would you have kept digging with the water coming in?" },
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

// Word count (say): 228
