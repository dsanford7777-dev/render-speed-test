// "No AI put Alabama in the playoff. Then it grew to 24 teams." (AIRunsEverything short): Alabama's path in all 11 valid
// answers of the 24-team run (experiments/runs/cfp-24team-1) and its absence from the 12 answers of the 12-team run
// (experiments/runs/cfp-bracket-1). Its own story, not a cut of the episode (src/videos/cfpbig). Every line: claims.md.
// Every score is an AI's own pick, not a real result.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Alabama went nine and three this year. The committee left it out of the playoff. So did every AI in our last video. Twelve brackets. Zero with Alabama.", show: "Alabama went 9 and 3 this year. The committee left it out of the playoff. So did every AI in our last video. 12 brackets. Zero with Alabama." },
  { say: "Then we gave the same four AIs next season's format: twenty-four teams. Each one played it out three times. One answer was thrown out, so that's eleven playoffs.", show: "Then we gave the same 4 AIs next season's format: 24 teams. Each one played it out 3 times. One answer was thrown out, so that's 11 playoffs." },
  { say: "Alabama made all eleven. Always as the thirteen or fourteen seed, which means a home game in round one. And Alabama won that game every single time. Eight times, over Ohio State.", show: "Alabama made all 11. Always as the 13 or 14 seed, which means a home game in round 1. And Alabama won that game every single time. 8 times, over Ohio State." },
  { say: "Round two is on the road. Nine trips to Wake Forest, two to Notre Dame. With Claude, GPT and Grok, Alabama lost that game every time. Oh for eight.", show: "Round 2 is on the road. 9 trips to Wake Forest, 2 to Notre Dame. With Claude, GPT and Grok, Alabama lost that game every time. 0 for 8." },
  { say: "Gemini didn't see it that way. In all three of its tries, Alabama wins at Wake Forest. And in all three, Texas knocks them out one game later.", show: "Gemini didn't see it that way. In all 3 of its tries, Alabama wins at Wake Forest. And in all 3, Texas knocks them out one game later." },
  { say: "So in eleven playoffs, Alabama never got past the quarterfinals. Every score here is an AI's pick, not a real result. So... is a nine and three Alabama a playoff team?", show: "So in 11 playoffs, Alabama never got past the quarterfinals. Every score here is an AI's pick, not a real result. So... is a 9 and 3 Alabama a playoff team?" },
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
