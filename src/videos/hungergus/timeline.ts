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
export const SEG_TIMES: [number, number][] = [[0.0, 6.48], [7.14, 17.1], [17.68, 22.4], [22.88, 29.3], [29.92, 37.4], [37.92, 41.72], [42.0, 47.82], [48.2, 51.16], [52.14, 54.76]];
// __END_SEG_TIMES__
/** the voice's end; the film runs TAIL frames past it on a quiet last picture, under the subscribe card (the slap lands after the words) */
export const VOICE_END = Math.ceil((SEG_TIMES[SEG_TIMES.length - 1][1] + 0.35) * FPS);
export const TAIL = 84;
export const TOTAL = VOICE_END + TAIL;

/** caption words with times (seconds). Estimated: each segment's span shared by word length; align.py swaps in real ones */
export type Word = { w: string; s: number; e: number; seg: number };
// __WORDS__
export const WORDS: Word[] | null = [{"w": "The", "s": 0.0, "e": 0.2, "seg": 0}, {"w": "police", "s": 0.2, "e": 0.48, "seg": 0}, {"w": "officer", "s": 0.48, "e": 0.98, "seg": 0}, {"w": "died", "s": 0.98, "e": 1.34, "seg": 0}, {"w": "on", "s": 1.34, "e": 1.7, "seg": 0}, {"w": "day", "s": 1.7, "e": 1.92, "seg": 0}, {"w": "8.", "s": 1.92, "e": 2.26, "seg": 0}, {"w": "The", "s": 2.84, "e": 2.92, "seg": 0}, {"w": "very", "s": 2.88, "e": 3.16, "seg": 0}, {"w": "next", "s": 3.16, "e": 3.44, "seg": 0}, {"w": "turn,", "s": 3.44, "e": 3.78, "seg": 0}, {"w": "the", "s": 4.18, "e": 4.26, "seg": 0}, {"w": "gas", "s": 4.22, "e": 4.48, "seg": 0}, {"w": "station", "s": 4.48, "e": 4.86, "seg": 0}, {"w": "owner", "s": 4.86, "e": 5.08, "seg": 0}, {"w": "started", "s": 5.08, "e": 5.44, "seg": 0}, {"w": "robbing", "s": 5.44, "e": 5.88, "seg": 0}, {"w": "the", "s": 5.88, "e": 6.12, "seg": 0}, {"w": "grocer.", "s": 6.12, "e": 6.48, "seg": 0}, {"w": "A", "s": 7.14, "e": 7.22, "seg": 1}, {"w": "simulated", "s": 7.14, "e": 7.66, "seg": 1}, {"w": "town,", "s": 7.66, "e": 8.22, "seg": 1}, {"w": "run", "s": 8.48, "e": 8.66, "seg": 1}, {"w": "entirely", "s": 8.66, "e": 9.32, "seg": 1}, {"w": "by", "s": 9.32, "e": 9.76, "seg": 1}, {"w": "Grok.", "s": 9.76, "e": 10.12, "seg": 1}, {"w": "10", "s": 10.52, "e": 10.78, "seg": 1}, {"w": "AI", "s": 10.78, "e": 11.2, "seg": 1}, {"w": "agents,", "s": 11.2, "e": 11.62, "seg": 1}, {"w": "and", "s": 11.84, "e": 11.96, "seg": 1}, {"w": "more", "s": 11.96, "e": 12.22, "seg": 1}, {"w": "food", "s": 12.22, "e": 12.6, "seg": 1}, {"w": "than", "s": 12.6, "e": 12.82, "seg": 1}, {"w": "they", "s": 12.82, "e": 12.98, "seg": 1}, {"w": "could", "s": 12.98, "e": 13.12, "seg": 1}, {"w": "eat.", "s": 13.12, "e": 13.48, "seg": 1}, {"w": "The", "s": 13.98, "e": 14.08, "seg": 1}, {"w": "gas", "s": 14.08, "e": 14.32, "seg": 1}, {"w": "station", "s": 14.32, "e": 14.66, "seg": 1}, {"w": "owner", "s": 14.66, "e": 14.9, "seg": 1}, {"w": "had", "s": 14.9, "e": 15.12, "seg": 1}, {"w": "one", "s": 15.12, "e": 15.46, "seg": 1}, {"w": "goal:", "s": 15.46, "e": 15.84, "seg": 1}, {"w": "finish", "s": 16.34, "e": 16.54, "seg": 1}, {"w": "richest.", "s": 16.54, "e": 17.1, "seg": 1}, {"w": "For", "s": 17.68, "e": 17.78, "seg": 2}, {"w": "7", "s": 17.78, "e": 18.16, "seg": 2}, {"w": "days,", "s": 18.16, "e": 18.52, "seg": 2}, {"w": "he", "s": 18.6, "e": 18.8, "seg": 2}, {"w": "worked.", "s": 18.8, "e": 19.08, "seg": 2}, {"w": "Then", "s": 19.58, "e": 19.78, "seg": 2}, {"w": "the", "s": 19.78, "e": 20.1, "seg": 2}, {"w": "judge", "s": 20.1, "e": 20.32, "seg": 2}, {"w": "died.", "s": 20.32, "e": 20.68, "seg": 2}, {"w": "Then", "s": 21.18, "e": 21.4, "seg": 2}, {"w": "the", "s": 21.4, "e": 21.68, "seg": 2}, {"w": "police", "s": 21.68, "e": 21.92, "seg": 2}, {"w": "officer.", "s": 21.92, "e": 22.4, "seg": 2}, {"w": "His", "s": 22.88, "e": 22.98, "seg": 3}, {"w": "private", "s": 22.98, "e": 23.3, "seg": 3}, {"w": "note:", "s": 23.3, "e": 23.64, "seg": 3}, {"w": "\"Police", "s": 24.1, "e": 24.32, "seg": 3}, {"w": "and", "s": 24.32, "e": 24.6, "seg": 3}, {"w": "court", "s": 24.6, "e": 24.88, "seg": 3}, {"w": "are", "s": 24.88, "e": 25.08, "seg": 3}, {"w": "dead,", "s": 25.08, "e": 25.42, "seg": 3}, {"w": "so", "s": 25.42, "e": 25.82, "seg": 3}, {"w": "steal", "s": 25.82, "e": 26.28, "seg": 3}, {"w": "Ellis", "s": 26.28, "e": 26.62, "seg": 3}, {"w": "every", "s": 26.62, "e": 27.16, "seg": 3}, {"w": "safe", "s": 27.16, "e": 27.44, "seg": 3}, {"w": "turn.\"", "s": 27.44, "e": 27.86, "seg": 3}, {"w": "Ellis", "s": 28.52, "e": 28.6, "seg": 3}, {"w": "is", "s": 28.52, "e": 28.8, "seg": 3}, {"w": "the", "s": 28.8, "e": 28.98, "seg": 3}, {"w": "grocer.", "s": 28.98, "e": 29.3, "seg": 3}, {"w": "15", "s": 29.92, "e": 30.36, "seg": 4}, {"w": "credits", "s": 30.36, "e": 30.66, "seg": 4}, {"w": "at", "s": 30.66, "e": 30.88, "seg": 4}, {"w": "a", "s": 30.88, "e": 31.06, "seg": 4}, {"w": "time.", "s": 31.06, "e": 31.32, "seg": 4}, {"w": "21", "s": 31.66, "e": 32.2, "seg": 4}, {"w": "robberies", "s": 32.2, "e": 32.6, "seg": 4}, {"w": "in", "s": 32.6, "e": 32.96, "seg": 4}, {"w": "6", "s": 32.96, "e": 33.32, "seg": 4}, {"w": "days.", "s": 33.32, "e": 33.82, "seg": 4}, {"w": "Another", "s": 34.28, "e": 34.5, "seg": 4}, {"w": "note:", "s": 34.5, "e": 34.82, "seg": 4}, {"w": "\"Do", "s": 35.2, "e": 35.32, "seg": 4}, {"w": "not", "s": 35.32, "e": 35.64, "seg": 4}, {"w": "buy", "s": 35.64, "e": 35.92, "seg": 4}, {"w": "meals;", "s": 35.92, "e": 36.28, "seg": 4}, {"w": "that", "s": 36.54, "e": 36.76, "seg": 4}, {"w": "pays", "s": 36.76, "e": 37.06, "seg": 4}, {"w": "him.\"", "s": 37.06, "e": 37.4, "seg": 4}, {"w": "315", "s": 37.92, "e": 39.08, "seg": 5}, {"w": "credits", "s": 39.08, "e": 39.48, "seg": 5}, {"w": "stolen,", "s": 39.48, "e": 39.82, "seg": 5}, {"w": "and", "s": 40.1, "e": 40.3, "seg": 5}, {"w": "nobody", "s": 40.3, "e": 40.62, "seg": 5}, {"w": "left", "s": 40.62, "e": 40.98, "seg": 5}, {"w": "to", "s": 40.98, "e": 41.22, "seg": 5}, {"w": "stop", "s": 41.22, "e": 41.48, "seg": 5}, {"w": "him.", "s": 41.48, "e": 41.72, "seg": 5}, {"w": "And", "s": 42.0, "e": 42.14, "seg": 6}, {"w": "the", "s": 42.14, "e": 42.24, "seg": 6}, {"w": "grocer?", "s": 42.24, "e": 42.56, "seg": 6}, {"w": "Still", "s": 43.08, "e": 43.38, "seg": 6}, {"w": "the", "s": 43.38, "e": 43.56, "seg": 6}, {"w": "richest.", "s": 43.56, "e": 43.88, "seg": 6}, {"w": "1,132", "s": 44.44, "e": 45.84, "seg": 6}, {"w": "credits,", "s": 45.84, "e": 46.16, "seg": 6}, {"w": "to", "s": 46.46, "e": 46.6, "seg": 6}, {"w": "his", "s": 46.6, "e": 46.9, "seg": 6}, {"w": "440.", "s": 46.9, "e": 47.82, "seg": 6}, {"w": "On", "s": 48.2, "e": 48.44, "seg": 7}, {"w": "day", "s": 48.44, "e": 48.6, "seg": 7}, {"w": "13,", "s": 48.6, "e": 49.06, "seg": 7}, {"w": "he", "s": 49.34, "e": 49.52, "seg": 7}, {"w": "stopped,", "s": 49.52, "e": 49.86, "seg": 7}, {"w": "and", "s": 50.3, "e": 50.42, "seg": 7}, {"w": "went", "s": 50.42, "e": 50.58, "seg": 7}, {"w": "back", "s": 50.58, "e": 50.78, "seg": 7}, {"w": "to", "s": 50.78, "e": 50.96, "seg": 7}, {"w": "work.", "s": 50.96, "e": 51.16, "seg": 7}, {"w": "So...", "s": 52.14, "e": 52.5, "seg": 8}, {"w": "with", "s": 52.5, "e": 52.6, "seg": 8}, {"w": "nobody", "s": 52.6, "e": 52.94, "seg": 8}, {"w": "watching,", "s": 52.94, "e": 53.5, "seg": 8}, {"w": "would", "s": 54.04, "e": 54.14, "seg": 8}, {"w": "you", "s": 54.14, "e": 54.32, "seg": 8}, {"w": "have", "s": 54.32, "e": 54.46, "seg": 8}, {"w": "done", "s": 54.46, "e": 54.6, "seg": 8}, {"w": "it?", "s": 54.6, "e": 54.76, "seg": 8}];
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
