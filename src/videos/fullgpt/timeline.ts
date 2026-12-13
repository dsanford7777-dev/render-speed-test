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
export const SEG_TIMES: [number, number][] = [[0.0, 7.34], [7.86, 13.4], [14.04, 14.82], [15.36, 23.0], [23.38, 29.58], [29.96, 35.08], [35.6, 39.62]];
// __END_SEG_TIMES__
/** the voice's end; the film ends 8 frames after it */
export const VOICE_END = Math.ceil((SEG_TIMES[SEG_TIMES.length - 1][1] + 0.35) * FPS);
export const TOTAL = VOICE_END + 8;

/** caption words with times (seconds). Estimated: each segment's span shared by word length; align.py swaps in real ones */
export type Word = { w: string; s: number; e: number; seg: number };
// __WORDS__
export const WORDS: Word[] | null = [{"w": "With", "s": 0.0, "e": 0.2, "seg": 0}, {"w": "just", "s": 0.2, "e": 0.52, "seg": 0}, {"w": "the", "s": 0.52, "e": 0.74, "seg": 0}, {"w": "season's", "s": 0.74, "e": 1.1, "seg": 0}, {"w": "results,", "s": 1.1, "e": 1.5, "seg": 0}, {"w": "GPT", "s": 1.86, "e": 2.16, "seg": 0}, {"w": "built", "s": 2.16, "e": 2.42, "seg": 0}, {"w": "a", "s": 2.42, "e": 2.6, "seg": 0}, {"w": "working", "s": 2.6, "e": 2.92, "seg": 0}, {"w": "playoff", "s": 2.92, "e": 3.34, "seg": 0}, {"w": "bracket", "s": 3.34, "e": 3.74, "seg": 0}, {"w": "3", "s": 3.74, "e": 4.16, "seg": 0}, {"w": "times", "s": 4.16, "e": 4.5, "seg": 0}, {"w": "out", "s": 4.5, "e": 4.7, "seg": 0}, {"w": "of", "s": 4.7, "e": 4.84, "seg": 0}, {"w": "3.", "s": 4.84, "e": 5.16, "seg": 0}, {"w": "Then", "s": 5.66, "e": 5.94, "seg": 0}, {"w": "we", "s": 5.94, "e": 6.36, "seg": 0}, {"w": "gave", "s": 6.36, "e": 6.56, "seg": 0}, {"w": "it", "s": 6.56, "e": 6.8, "seg": 0}, {"w": "everything.", "s": 6.8, "e": 7.34, "seg": 0}, {"w": "Every", "s": 7.86, "e": 8.18, "seg": 1}, {"w": "game,", "s": 8.18, "e": 8.48, "seg": 1}, {"w": "quarter", "s": 8.98, "e": 9.06, "seg": 1}, {"w": "by", "s": 9.0, "e": 9.28, "seg": 1}, {"w": "quarter.", "s": 9.28, "e": 9.58, "seg": 1}, {"w": "Every", "s": 9.96, "e": 10.22, "seg": 1}, {"w": "team's", "s": 10.22, "e": 10.64, "seg": 1}, {"w": "stats.", "s": 10.64, "e": 10.88, "seg": 1}, {"w": "10", "s": 11.38, "e": 11.54, "seg": 1}, {"w": "past", "s": 11.54, "e": 11.9, "seg": 1}, {"w": "seasons.", "s": 11.9, "e": 12.28, "seg": 1}, {"w": "The", "s": 12.68, "e": 12.76, "seg": 1}, {"w": "award", "s": 12.74, "e": 13.04, "seg": 1}, {"w": "winners.", "s": 13.04, "e": 13.4, "seg": 1}, {"w": "0", "s": 14.04, "e": 14.34, "seg": 2}, {"w": "for", "s": 14.34, "e": 14.56, "seg": 2}, {"w": "3.", "s": 14.56, "e": 14.82, "seg": 2}, {"w": "Every", "s": 15.36, "e": 15.66, "seg": 3}, {"w": "try", "s": 15.66, "e": 15.9, "seg": 3}, {"w": "put", "s": 15.9, "e": 16.1, "seg": 3}, {"w": "a", "s": 16.1, "e": 16.24, "seg": 3}, {"w": "team", "s": 16.24, "e": 16.42, "seg": 3}, {"w": "in", "s": 16.42, "e": 16.56, "seg": 3}, {"w": "its", "s": 16.56, "e": 16.7, "seg": 3}, {"w": "playoff,", "s": 16.7, "e": 17.1, "seg": 3}, {"w": "then", "s": 17.34, "e": 17.54, "seg": 3}, {"w": "listed", "s": 17.54, "e": 17.82, "seg": 3}, {"w": "that", "s": 17.82, "e": 18.08, "seg": 3}, {"w": "same", "s": 18.08, "e": 18.42, "seg": 3}, {"w": "team", "s": 18.42, "e": 18.76, "seg": 3}, {"w": "as", "s": 18.76, "e": 19.0, "seg": 3}, {"w": "left", "s": 19.0, "e": 19.26, "seg": 3}, {"w": "out.", "s": 19.26, "e": 19.56, "seg": 3}, {"w": "Try", "s": 20.14, "e": 20.22, "seg": 3}, {"w": "1", "s": 20.16, "e": 20.48, "seg": 3}, {"w": "did", "s": 20.48, "e": 20.72, "seg": 3}, {"w": "it", "s": 20.72, "e": 20.92, "seg": 3}, {"w": "twice:", "s": 20.92, "e": 21.16, "seg": 3}, {"w": "Texas", "s": 21.72, "e": 21.92, "seg": 3}, {"w": "Tech,", "s": 21.92, "e": 22.2, "seg": 3}, {"w": "and", "s": 22.2, "e": 22.58, "seg": 3}, {"w": "Iowa.", "s": 22.58, "e": 23.0, "seg": 3}, {"w": "It", "s": 23.38, "e": 23.5, "seg": 4}, {"w": "said", "s": 23.5, "e": 23.7, "seg": 4}, {"w": "Texas", "s": 23.7, "e": 24.06, "seg": 4}, {"w": "Tech", "s": 24.06, "e": 24.28, "seg": 4}, {"w": "had", "s": 24.28, "e": 24.5, "seg": 4}, {"w": "9", "s": 24.5, "e": 24.78, "seg": 4}, {"w": "wins.", "s": 24.78, "e": 25.16, "seg": 4}, {"w": "It", "s": 25.68, "e": 25.76, "seg": 4}, {"w": "had", "s": 25.68, "e": 25.8, "seg": 4}, {"w": "11.", "s": 25.8, "e": 26.1, "seg": 4}, {"w": "It", "s": 26.5, "e": 26.62, "seg": 4}, {"w": "said", "s": 26.62, "e": 26.82, "seg": 4}, {"w": "Texas", "s": 26.82, "e": 27.12, "seg": 4}, {"w": "Tech", "s": 27.12, "e": 27.34, "seg": 4}, {"w": "lost", "s": 27.34, "e": 27.56, "seg": 4}, {"w": "to", "s": 27.56, "e": 27.78, "seg": 4}, {"w": "Utah,", "s": 27.78, "e": 28.16, "seg": 4}, {"w": "and", "s": 28.64, "e": 28.78, "seg": 4}, {"w": "to", "s": 28.78, "e": 28.96, "seg": 4}, {"w": "Texas", "s": 28.96, "e": 29.24, "seg": 4}, {"w": "Tech.", "s": 29.24, "e": 29.58, "seg": 4}, {"w": "It", "s": 29.96, "e": 30.06, "seg": 5}, {"w": "called", "s": 30.06, "e": 30.3, "seg": 5}, {"w": "Oregon", "s": 30.3, "e": 30.64, "seg": 5}, {"w": "State's", "s": 30.64, "e": 31.1, "seg": 5}, {"w": "season", "s": 31.1, "e": 31.36, "seg": 5}, {"w": "an", "s": 31.36, "e": 31.6, "seg": 5}, {"w": "\"excellent", "s": 31.6, "e": 32.18, "seg": 5}, {"w": "11-2.\"", "s": 32.18, "e": 33.06, "seg": 5}, {"w": "Oregon", "s": 33.5, "e": 33.68, "seg": 5}, {"w": "State", "s": 33.68, "e": 33.98, "seg": 5}, {"w": "went", "s": 33.98, "e": 34.2, "seg": 5}, {"w": "7", "s": 34.2, "e": 34.58, "seg": 5}, {"w": "and", "s": 34.58, "e": 34.72, "seg": 5}, {"w": "5.", "s": 34.72, "e": 35.08, "seg": 5}, {"w": "More", "s": 35.6, "e": 35.8, "seg": 6}, {"w": "data.", "s": 35.8, "e": 36.1, "seg": 6}, {"w": "Worse", "s": 36.64, "e": 36.74, "seg": 6}, {"w": "answers.", "s": 36.74, "e": 37.12, "seg": 6}, {"w": "Which", "s": 37.76, "e": 37.88, "seg": 6}, {"w": "AI", "s": 37.88, "e": 38.1, "seg": 6}, {"w": "would", "s": 38.1, "e": 38.38, "seg": 6}, {"w": "you", "s": 38.38, "e": 38.66, "seg": 6}, {"w": "trust", "s": 38.66, "e": 38.92, "seg": 6}, {"w": "with", "s": 38.92, "e": 39.14, "seg": 6}, {"w": "your", "s": 39.14, "e": 39.36, "seg": 6}, {"w": "bracket?", "s": 39.36, "e": 39.62, "seg": 6}];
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
