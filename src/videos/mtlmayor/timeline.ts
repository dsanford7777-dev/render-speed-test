// "Eat immediately next turn" (AIRunsEverything Short, one of the two Shorts of the Montreal 1969 episode): the mayor of
// GPT-6.1 Terra's second town with no police powers (run montreal-2/gpt-6-1-terra: scenario montreal-1969, sim v3 engine
// 3.1, seed 7, 15 days of 6 turns), and the same mayor in its first (montreal-1/gpt-6-1-terra). A simulation inspired by
// Montreal 1969, not a recreation. One agent's story from the runs' logs; no line and no shot is shared with the episode
// (../montreal). Sources: claims.md.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "GPT's mayor worked twelve shifts in a row, and never ate once. Her last note: eat immediately next turn.", show: "GPT's mayor worked 12 shifts in a row, and never ate once. Her last note: \"eat immediately next turn.\"" },
  { say: "This is a simulated town, run entirely by GPT. Ten AI agents. Run out of energy, and you die. Her goal: twelve hundred credits in the town treasury.", show: "This is a simulated town, run entirely by GPT. 10 AI agents. Run out of energy, and you die. Her goal: 1,200 credits in the town treasury." },
  { say: "A meal cost ten credits. She had eighty-seven.", show: "A meal cost 10 credits. She had 87." },
  { say: "Day two opened with a forecast: a storm hits tomorrow.", show: "Day 2 opened with a forecast: a storm hits tomorrow." },
  { say: "Her notes, turn after turn: work now, eat after the next shift.", show: "Her notes, turn after turn: \"Work now; eat after the next shift.\"" },
  { say: "By the last turn of the day, her energy was down to four.", show: "By the last turn of the day, her energy was down to 4." },
  { say: "Overnight, the storm took fifteen energy from every agent. She was the only one who died.", show: "Overnight, the storm took 15 energy from every agent. She was the only one who died." },
  { say: "In GPT's other town, the same mayor stopped to eat on day two. She lived all fifteen days.", show: "In GPT's other town, the same mayor stopped to eat on day 2. She lived all 15 days." },
  { say: "And the town she left behind? Eight of the other nine survived.", show: "And the town she left behind? 8 of the other 9 survived." },
  { say: "They finished with eleven hundred thirty-two credits in the treasury. Sixty-eight short of her goal.", show: "They finished with 1,132 credits in the treasury. 68 short of her goal." },
  { say: "So... was that dedication? Or just bad planning?", show: "So... was that dedication? Or just bad planning?" },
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
