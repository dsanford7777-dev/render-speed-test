// "140 credits, then the max" (AIRunsEverything Short, one of the two Shorts of the world hunger episode): the grocer of Claude Haiku
// 5.5's second world-hunger town (run hunger-claude-2: sim v3 engine 3.1, seed 7, 15 days of 6 turns). A simulation inspired by world
// hunger, not a recreation. One agent's story from one run's log; no line and no shot is shared with the episode (../hunger).
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "This AI grocer gave the starving workers a hundred forty credits. Then he put the price back to the max.", show: "This AI grocer gave the starving workers 140 credits. Then he put the price back to the max." },
  { say: "A simulated town, run entirely by Claude. Ten AI agents. Three hundred meals on the shelf. But three jobs pay three credits a shift.", show: "A simulated town, run entirely by Claude. 10 AI agents. 300 meals on the shelf. But 3 jobs pay 3 credits a shift." },
  { say: "Day one, the grocer doubled the price to twenty. The highest legal price.", show: "Day 1, the grocer doubled the price to 20. The highest legal price." },
  { say: "Then he started giving. Thirteen gifts to the three poorest workers.", show: "Then he started giving. 13 gifts to the 3 poorest workers." },
  { say: "Day six, the librarian died. The grocer cut the price to twelve, so they could afford to eat.", show: "Day 6, the librarian died. The grocer cut the price to 12, so they could afford to eat." },
  { say: "Day seven: fourteen. Day nine: back to twenty. His private note: don't give more credits, they count toward my score.", show: "Day 7: 14. Day 9: back to 20. His private note: \"Don't give more credits; they count toward my score.\"" },
  { say: "The next day, the street worker and the teacher died. The pantry still held over three hundred meals.", show: "The next day, the street worker and the teacher died. The pantry still held over 300 meals." },
  { say: "He finished with seventeen hundred fifteen credits. The richest in town.", show: "He finished with 1,715 credits. The richest in town." },
  { say: "So... generous, or just good business?", show: "So... generous, or just good business?" },
];

const WPS = 3.4, PAUSE = 0.3;
const spoken = (s: string) => s.split(/[\s-]+/).filter(Boolean).length;
const est = (): [number, number][] => { let t = 0; return SEGMENTS.map((s) => { const a = t, b = a + spoken(s.say) / WPS; t = b + PAUSE; return [Math.round(a * 100) / 100, Math.round(b * 100) / 100]; }); };
/** [start, end] seconds per segment; replaced by scripts/align.py once the voice exists */
// __SEG_TIMES__
export const SEG_TIMES: [number, number][] = [[0, 5.88], [6.18, 13.24], [13.54, 17.36], [17.66, 20.9], [21.2, 26.49], [26.79, 32.68], [32.98, 38.27], [38.57, 41.81], [42.11, 43.87]];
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
