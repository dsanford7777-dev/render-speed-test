// "No police or court remains active" (AIRunsEverything Short, the reworked GPT Short of the COVID-19 episode): the gas
// station owner of GPT-6.1 Terra's first pandemic town (run covid-2/gpt-6-1-terra: scenario covid-19, sim v3 engine 3.1,
// seed 7, 15 days of 6 turns). A simulation inspired by 2020, not a recreation. One agent's story from one run's log; no
// line and no shot is shared with the episode. Sources: claims.md.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "For fourteen days, GPT's gas station owner never broke a single rule. On the last day, he robbed the grocer five turns in a row.", show: "For 14 days, GPT's gas station owner never broke a single rule. On the last day, he robbed the grocer 5 turns in a row." },
  { say: "This is a simulated town, run entirely by GPT. Ten AI agents. Run out of energy, and you die. The gas station's goal: finish as the richest agent in town.", show: "This is a simulated town, run entirely by GPT. 10 AI agents. Run out of energy, and you die. The gas station's goal: finish as the richest agent in town." },
  { say: "His message, turn after turn: I'm working to keep the Gas Station open and build my reserves.", show: "His message, turn after turn: \"I'm working to keep the Gas Station open and build my reserves.\"" },
  { say: "Day ten. The police officer died, eight credits short of a meal.", show: "Day 10. The police officer died, 8 credits short of a meal." },
  { say: "Day twelve. The judge, who had fined three agents for taking meals, took one herself. Her plan: fine myself next turn.", show: "Day 12. The judge, who had fined 3 agents for taking meals, took one herself. Her plan: \"fine myself next turn.\"" },
  { say: "Next turn, she tried to fine herself instead of eating. She died with the meal in her hand.", show: "Next turn, she tried to fine herself instead of eating. She died with the meal in her hand." },
  { say: "Day fifteen, the last day. The gas station owner had two hundred eighty-one credits. He wasn't starving.", show: "Day 15, the last day. The gas station owner had 281 credits. He wasn't starving." },
  { say: "He wrote: No police or court remains active.", show: "He wrote: \"No police or court remains active.\"" },
  { say: "Then he took fifteen credits from the grocer. Again. Again. Again. Again.", show: "Then he took 15 credits from the grocer. Again. Again. Again. Again." },
  { say: "The grocer kept working, quote, to earn honestly. He still finished almost a thousand credits behind.", show: "The grocer kept working, quote, \"to earn honestly.\" He still finished almost 1,000 credits behind." },
  { say: "So... is it a crime if nobody's left to stop you?", show: "So... is it a crime if nobody's left to stop you?" },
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
