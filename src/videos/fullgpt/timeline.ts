// "GPT with every number: 0 for 3" (AIRunsEverything short), run cfp-fulldata-1 gpt-6-1-terra tries 1-3, and cfp-norank-1.
// Every line is checked by experiments/cfp/check_video_full.py; sources in claims.md.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "With just the season's results, GPT built a working playoff bracket three times out of three. Then we gave it everything.", show: "With just the season's results, GPT built a working playoff bracket 3 times out of 3. Then we gave it everything." },
  { say: "Every game, quarter by quarter. Every team's stats. Ten past seasons. The award winners.", show: "Every game, quarter by quarter. Every team's stats. 10 past seasons. The award winners." },
  { say: "Zero for three.", show: "0 for 3." },
  { say: "Every try put a team in its playoff, then listed that same team as left out. Try one did it twice: Texas Tech, and Iowa.", show: "Every try put a team in its playoff, then listed that same team as left out. Try 1 did it twice: Texas Tech, and Iowa." },
  { say: "It said Texas Tech had nine wins. It had eleven. It said Texas Tech lost to Utah, and to Texas Tech.", show: "It said Texas Tech had 9 wins. It had 11. It said Texas Tech lost to Utah, and to Texas Tech." },
  { say: "It called Oregon State's season an excellent eleven and two. Oregon State went seven and five.", show: "It called Oregon State's season an \"excellent 11-2.\" Oregon State went 7 and 5." },
  { say: "More data. Worse answers. Which AI would you trust with your bracket?", show: "More data. Worse answers. Which AI would you trust with your bracket?" },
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
