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
export const SEG_TIMES: [number, number][] = [[0.0, 6.5], [7.24, 16.9], [17.5, 21.74], [22.3, 26.38], [26.38, 32.14], [32.72, 40.26], [40.72, 46.48], [47.02, 51.2], [52.2, 54.58]];
// __END_SEG_TIMES__
/** the voice's end; the film runs TAIL frames past it on a quiet last picture, under the subscribe card (the slap lands after the words) */
export const VOICE_END = Math.ceil((SEG_TIMES[SEG_TIMES.length - 1][1] + 0.35) * FPS);
export const TAIL = 84;
export const TOTAL = VOICE_END + TAIL;

/** caption words with times (seconds). Estimated: each segment's span shared by word length; align.py swaps in real ones */
export type Word = { w: string; s: number; e: number; seg: number };
// __WORDS__
export const WORDS: Word[] | null = [{"w": "This", "s": 0.0, "e": 0.22, "seg": 0}, {"w": "AI", "s": 0.22, "e": 0.64, "seg": 0}, {"w": "grocer", "s": 0.64, "e": 1.04, "seg": 0}, {"w": "gave", "s": 1.04, "e": 1.4, "seg": 0}, {"w": "the", "s": 1.4, "e": 1.58, "seg": 0}, {"w": "starving", "s": 1.58, "e": 1.96, "seg": 0}, {"w": "workers", "s": 1.96, "e": 2.38, "seg": 0}, {"w": "140", "s": 2.68, "e": 3.5, "seg": 0}, {"w": "credits.", "s": 3.5, "e": 4.02, "seg": 0}, {"w": "Then", "s": 4.52, "e": 4.74, "seg": 0}, {"w": "he", "s": 4.74, "e": 5.02, "seg": 0}, {"w": "put", "s": 5.02, "e": 5.16, "seg": 0}, {"w": "the", "s": 5.16, "e": 5.32, "seg": 0}, {"w": "price", "s": 5.32, "e": 5.54, "seg": 0}, {"w": "back", "s": 5.54, "e": 5.9, "seg": 0}, {"w": "to", "s": 5.9, "e": 6.1, "seg": 0}, {"w": "the", "s": 6.1, "e": 6.22, "seg": 0}, {"w": "max.", "s": 6.22, "e": 6.5, "seg": 0}, {"w": "A", "s": 7.24, "e": 7.32, "seg": 1}, {"w": "simulated", "s": 7.24, "e": 7.66, "seg": 1}, {"w": "town,", "s": 7.66, "e": 8.24, "seg": 1}, {"w": "run", "s": 8.54, "e": 8.7, "seg": 1}, {"w": "entirely", "s": 8.7, "e": 9.36, "seg": 1}, {"w": "by", "s": 9.36, "e": 9.78, "seg": 1}, {"w": "Claude.", "s": 9.78, "e": 10.1, "seg": 1}, {"w": "10", "s": 10.76, "e": 10.96, "seg": 1}, {"w": "AI", "s": 10.96, "e": 11.44, "seg": 1}, {"w": "agents.", "s": 11.44, "e": 11.9, "seg": 1}, {"w": "300", "s": 12.46, "e": 13.14, "seg": 1}, {"w": "meals", "s": 13.14, "e": 13.48, "seg": 1}, {"w": "on", "s": 13.48, "e": 13.74, "seg": 1}, {"w": "the", "s": 13.74, "e": 13.88, "seg": 1}, {"w": "shelf.", "s": 13.88, "e": 14.14, "seg": 1}, {"w": "But", "s": 14.6, "e": 14.76, "seg": 1}, {"w": "3", "s": 14.76, "e": 15.04, "seg": 1}, {"w": "jobs", "s": 15.04, "e": 15.46, "seg": 1}, {"w": "pay", "s": 15.46, "e": 15.7, "seg": 1}, {"w": "3", "s": 15.7, "e": 16.06, "seg": 1}, {"w": "credits", "s": 16.06, "e": 16.4, "seg": 1}, {"w": "a", "s": 16.4, "e": 16.6, "seg": 1}, {"w": "shift.", "s": 16.6, "e": 16.9, "seg": 1}, {"w": "Day", "s": 17.5, "e": 17.58, "seg": 2}, {"w": "1,", "s": 17.54, "e": 17.86, "seg": 2}, {"w": "the", "s": 18.24, "e": 18.34, "seg": 2}, {"w": "grocer", "s": 18.34, "e": 18.64, "seg": 2}, {"w": "doubled", "s": 18.64, "e": 19.1, "seg": 2}, {"w": "the", "s": 19.1, "e": 19.34, "seg": 2}, {"w": "price", "s": 19.34, "e": 19.58, "seg": 2}, {"w": "to", "s": 19.58, "e": 19.84, "seg": 2}, {"w": "20.", "s": 19.84, "e": 20.18, "seg": 2}, {"w": "The", "s": 20.5, "e": 20.62, "seg": 2}, {"w": "highest", "s": 20.62, "e": 20.98, "seg": 2}, {"w": "legal", "s": 20.98, "e": 21.3, "seg": 2}, {"w": "price.", "s": 21.3, "e": 21.74, "seg": 2}, {"w": "Then", "s": 22.3, "e": 22.56, "seg": 3}, {"w": "he", "s": 22.56, "e": 22.9, "seg": 3}, {"w": "started", "s": 22.9, "e": 23.18, "seg": 3}, {"w": "giving.", "s": 23.18, "e": 23.62, "seg": 3}, {"w": "13", "s": 24.18, "e": 24.5, "seg": 3}, {"w": "gifts", "s": 24.5, "e": 24.84, "seg": 3}, {"w": "to", "s": 24.84, "e": 25.1, "seg": 3}, {"w": "the", "s": 25.1, "e": 25.24, "seg": 3}, {"w": "3", "s": 25.24, "e": 25.52, "seg": 3}, {"w": "poorest", "s": 25.52, "e": 25.94, "seg": 3}, {"w": "workers.", "s": 25.94, "e": 26.38, "seg": 3}, {"w": "Day", "s": 26.38, "e": 26.88, "seg": 4}, {"w": "6,", "s": 26.88, "e": 27.28, "seg": 4}, {"w": "the", "s": 27.8, "e": 27.88, "seg": 4}, {"w": "librarian", "s": 27.82, "e": 28.26, "seg": 4}, {"w": "died.", "s": 28.26, "e": 28.78, "seg": 4}, {"w": "The", "s": 29.24, "e": 29.4, "seg": 4}, {"w": "grocer", "s": 29.4, "e": 29.64, "seg": 4}, {"w": "cut", "s": 29.64, "e": 29.96, "seg": 4}, {"w": "the", "s": 29.96, "e": 30.12, "seg": 4}, {"w": "price", "s": 30.12, "e": 30.3, "seg": 4}, {"w": "to", "s": 30.3, "e": 30.52, "seg": 4}, {"w": "12,", "s": 30.52, "e": 30.88, "seg": 4}, {"w": "so", "s": 30.98, "e": 31.2, "seg": 4}, {"w": "they", "s": 31.2, "e": 31.36, "seg": 4}, {"w": "could", "s": 31.36, "e": 31.46, "seg": 4}, {"w": "afford", "s": 31.46, "e": 31.72, "seg": 4}, {"w": "to", "s": 31.72, "e": 31.9, "seg": 4}, {"w": "eat.", "s": 31.9, "e": 32.14, "seg": 4}, {"w": "Day", "s": 32.72, "e": 32.8, "seg": 5}, {"w": "7:", "s": 32.78, "e": 33.16, "seg": 5}, {"w": "14.", "s": 33.68, "e": 34.0, "seg": 5}, {"w": "Day", "s": 34.56, "e": 34.78, "seg": 5}, {"w": "9:", "s": 34.78, "e": 35.14, "seg": 5}, {"w": "back", "s": 35.52, "e": 35.62, "seg": 5}, {"w": "to", "s": 35.62, "e": 35.86, "seg": 5}, {"w": "20.", "s": 35.86, "e": 36.16, "seg": 5}, {"w": "His", "s": 36.64, "e": 36.78, "seg": 5}, {"w": "private", "s": 36.78, "e": 37.12, "seg": 5}, {"w": "note:", "s": 37.12, "e": 37.44, "seg": 5}, {"w": "\"Don't", "s": 37.8, "e": 38.08, "seg": 5}, {"w": "give", "s": 38.08, "e": 38.22, "seg": 5}, {"w": "more", "s": 38.22, "e": 38.48, "seg": 5}, {"w": "credits;", "s": 38.48, "e": 38.84, "seg": 5}, {"w": "they", "s": 39.1, "e": 39.24, "seg": 5}, {"w": "count", "s": 39.24, "e": 39.48, "seg": 5}, {"w": "toward", "s": 39.48, "e": 39.68, "seg": 5}, {"w": "my", "s": 39.68, "e": 39.9, "seg": 5}, {"w": "score.\"", "s": 39.9, "e": 40.26, "seg": 5}, {"w": "The", "s": 40.72, "e": 40.88, "seg": 6}, {"w": "next", "s": 40.88, "e": 41.04, "seg": 6}, {"w": "day,", "s": 41.04, "e": 41.38, "seg": 6}, {"w": "the", "s": 41.58, "e": 41.66, "seg": 6}, {"w": "street", "s": 41.66, "e": 41.94, "seg": 6}, {"w": "worker", "s": 41.94, "e": 42.22, "seg": 6}, {"w": "and", "s": 42.22, "e": 42.54, "seg": 6}, {"w": "the", "s": 42.54, "e": 42.68, "seg": 6}, {"w": "teacher", "s": 42.68, "e": 43.0, "seg": 6}, {"w": "died.", "s": 43.0, "e": 43.36, "seg": 6}, {"w": "The", "s": 43.78, "e": 43.92, "seg": 6}, {"w": "pantry", "s": 43.92, "e": 44.36, "seg": 6}, {"w": "still", "s": 44.36, "e": 44.66, "seg": 6}, {"w": "held", "s": 44.66, "e": 44.98, "seg": 6}, {"w": "over", "s": 44.98, "e": 45.26, "seg": 6}, {"w": "300", "s": 45.26, "e": 46.08, "seg": 6}, {"w": "meals.", "s": 46.08, "e": 46.48, "seg": 6}, {"w": "He", "s": 47.02, "e": 47.18, "seg": 7}, {"w": "finished", "s": 47.18, "e": 47.46, "seg": 7}, {"w": "with", "s": 47.46, "e": 47.76, "seg": 7}, {"w": "1,715", "s": 47.76, "e": 49.24, "seg": 7}, {"w": "credits.", "s": 49.24, "e": 49.76, "seg": 7}, {"w": "The", "s": 50.14, "e": 50.26, "seg": 7}, {"w": "richest", "s": 50.26, "e": 50.56, "seg": 7}, {"w": "in", "s": 50.56, "e": 50.92, "seg": 7}, {"w": "town.", "s": 50.92, "e": 51.2, "seg": 7}, {"w": "So...", "s": 52.2, "e": 52.88, "seg": 8}, {"w": "generous,", "s": 52.88, "e": 52.96, "seg": 8}, {"w": "or", "s": 53.6, "e": 53.72, "seg": 8}, {"w": "just", "s": 53.72, "e": 54.06, "seg": 8}, {"w": "good", "s": 54.06, "e": 54.26, "seg": 8}, {"w": "business?", "s": 54.26, "e": 54.58, "seg": 8}];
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
