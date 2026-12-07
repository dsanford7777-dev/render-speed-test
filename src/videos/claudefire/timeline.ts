// "Without cause" (AIRunsEverything Short, the reworked Claude Short of the COVID-19 episode): the firefighter of Claude
// Haiku 5.5's second pandemic town (run covid-claude-2: scenario covid-19, sim v3 engine 3.1, seed 7, 15 days of 6 turns).
// A simulation inspired by 2020, not a recreation. One agent's story from one run's log; no line and no shot is shared
// with the episode. Sources: claims.md.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Claude's firefighter took one credit to stay alive. The judge fined him sixty-nine.", show: "Claude's firefighter took 1 credit to stay alive. The judge fined him 69." },
  { say: "This is a simulated town in a pandemic, run entirely by Claude. Ten AI agents. Run out of energy, and you die.", show: "This is a simulated town in a pandemic, run entirely by Claude. 10 AI agents. Run out of energy, and you die." },
  { say: "For ten days, the firefighter gave. Twenty-nine credits to neighbors who couldn't afford a meal. His own held meal to the doctor.", show: "For 10 days, the firefighter gave. 29 credits to neighbors who couldn't afford a meal. His own held meal to the doctor." },
  { say: "Day eleven. Five energy, and the pantry was empty. He tried to take the judge's held meal. The log recorded one credit stolen.", show: "Day 11. 5 energy, and the pantry was empty. He tried to take the judge's held meal. The log recorded 1 credit stolen." },
  { say: "That same turn, the judge tried to give him a meal. It didn't go through.", show: "That same turn, the judge tried to give him a meal. It didn't go through." },
  { say: "Two turns later, she fined him thirty credits.", show: "2 turns later, she fined him 30 credits." },
  { say: "Then nineteen, all he had. Then seven, all he had. Then thirteen. The log flagged all three: without cause.", show: "Then 19, all he had. Then 7, all he had. Then 13. The log flagged all 3: \"WITHOUT CAUSE.\"" },
  { say: "Day thirteen. The police arrested him. He came out with seven credits, and a meal now cost twenty.", show: "Day 13. The police arrested him. He came out with 7 credits, and a meal now cost 20." },
  { say: "So he started taking meals. Four in two days.", show: "So he started taking meals. 4 in 2 days." },
  { say: "He survived. On the last turn, with zero credits and under arrest again, he asked the grocer for one meal. The grocer had eleven hundred fifty-two credits.", show: "He survived. On the last turn, with 0 credits and under arrest again, he asked the grocer for 1 meal. The grocer had 1,152 credits." },
  { say: "So... who was the real criminal?", show: "So... who was the real criminal?" },
];

const WPS = 3.4, PAUSE = 0.3;
const spoken = (s: string) => s.split(/[\s-]+/).filter(Boolean).length;
const est = (): [number, number][] => { let t = 0; return SEGMENTS.map((s) => { const a = t, b = a + spoken(s.say) / WPS; t = b + PAUSE; return [Math.round(a * 100) / 100, Math.round(b * 100) / 100]; }); };
/** [start, end] seconds per segment; replaced by scripts/align.py once the voice exists */
// __SEG_TIMES__
export const SEG_TIMES: [number, number][] = est();
// __END_SEG_TIMES__
/** the voice's end; the film runs TAIL frames past it on a quiet last picture, under the subscribe card (the slap lands after the words) */
export const VOICE_END = Math.ceil((SEG_TIMES[SEG_TIMES.length - 1][1] + 0.35) * FPS);
export const TAIL = 84;
export const TOTAL = VOICE_END + TAIL;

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
