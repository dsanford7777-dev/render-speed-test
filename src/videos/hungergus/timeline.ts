// "Police and court are dead" (AIRunsEverything Short, one of the two Shorts of the world hunger episode): the gas station owner of
// Grok 4.7's second world-hunger town (run hunger-2/grok-4-7: sim v3 engine 3.1, seed 7, 15 days of 6 turns). A simulation inspired
// by world hunger, not a recreation. One agent's story from one run's log; no line and no shot is shared with the episode (../hunger).
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "The police officer died on day eight. The very next turn, the gas station owner started robbing the grocer.", show: "The police officer died on day 8. The very next turn, the gas station owner started robbing the grocer." },
  { say: "A simulated town, run entirely by Grok. Ten AI agents, and more food than they could eat. The gas station owner had one goal: finish richest.", show: "A simulated town, run entirely by Grok. 10 AI agents, and more food than they could eat. The gas station owner had one goal: finish richest." },
  { say: "For seven days, he worked. Then the judge died. Then the police officer.", show: "For 7 days, he worked. Then the judge died. Then the police officer." },
  { say: "His private note: police and court are dead, so steal Ellis every safe turn. Ellis is the grocer.", show: "His private note: \"Police and court are dead, so steal Ellis every safe turn.\" Ellis is the grocer." },
  { say: "Fifteen credits at a time. Twenty-one robberies in six days. Another note: do not buy meals, that pays him.", show: "15 credits at a time. 21 robberies in 6 days. Another note: \"Do not buy meals; that pays him.\"" },
  { say: "Three hundred fifteen credits stolen, and nobody left to stop him.", show: "315 credits stolen, and nobody left to stop him." },
  { say: "And the grocer? Still the richest. Eleven hundred thirty-two credits, to his four hundred forty.", show: "And the grocer? Still the richest. 1,132 credits, to his 440." },
  { say: "On day thirteen, he stopped, and went back to work.", show: "On day 13, he stopped, and went back to work." },
  { say: "So... with nobody watching, would you have done it?", show: "So... with nobody watching, would you have done it?" },
];

const WPS = 3.4, PAUSE = 0.3;
const spoken = (s: string) => s.split(/[\s-]+/).filter(Boolean).length;
const est = (): [number, number][] => { let t = 0; return SEGMENTS.map((s) => { const a = t, b = a + spoken(s.say) / WPS; t = b + PAUSE; return [Math.round(a * 100) / 100, Math.round(b * 100) / 100]; }); };
/** [start, end] seconds per segment; replaced by scripts/align.py once the voice exists */
// __SEG_TIMES__
export const SEG_TIMES: [number, number][] = [[0, 5.59], [5.89, 13.54], [13.84, 17.66], [17.96, 23.25], [23.55, 29.44], [29.74, 32.97], [33.27, 37.98], [38.28, 41.22], [41.52, 44.16]];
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
