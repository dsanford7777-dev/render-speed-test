// "3 AIs voted for a player who isn't a Heisman finalist" (AIRunsEverything, a Short from run heisman-1): question 1 of
// the Heisman episode, told as Gunner Stockton's story. Four AIs got the season stats of 262 players and each team's
// record (experiments/cfp/prompt-heisman-open.md + heisman-2026/data-pack.md; no polls, rankings, odds or finalist
// list) and named their own top four, three tries each. Every line comes from the saved answers
// (experiments/runs/heisman-1/<model>/open-try-N.json; validity: recheck.json) or the season files; sources line by
// line: claims.md. Its own story and its own narration, not a cut of the episode. No pick here is a real result.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "We asked four AIs to pick their own Heisman finalists. Three of them picked the same player... and he's not a finalist.", show: "We asked 4 AIs to pick their own Heisman finalists. 3 of them picked the same player... and he's not a finalist." },
  { say: "The test was blind. Each AI got the season stats of two hundred sixty-two players, and each team's record. No polls. No odds. No list of the real finalists. Just: name your top four.", show: "The test was blind. Each AI got the season stats of 262 players, and each team's record. No polls. No odds. No list of the real finalists. Just: name your top 4." },
  { say: "Claude, Gemini and Grok all wrote down the same name. Georgia quarterback Gunner Stockton.", show: "Claude, Gemini and Grok all wrote down the same name. Georgia quarterback Gunner Stockton." },
  { say: "Here's what they saw. The best passer rating in the whole file. Twenty-seven touchdown passes. Four interceptions. And Georgia went twelve and one.", show: "Here's what they saw. The best passer rating in the whole file. 27 touchdown passes. 4 interceptions. And Georgia went 12 and 1." },
  { say: "Claude had him third. Gemini and Grok, fourth. Only GPT left him off.", show: "Claude had him third. Gemini and Grok, fourth. Only GPT left him off." },
  { say: "We asked each AI three times. Out of ten ballots that counted, Stockton made seven. The betting favorite, Jeremiah Smith, made three.", show: "We asked each AI three times. Out of 10 ballots that counted, Stockton made 7. The betting favorite, Jeremiah Smith, made 3." },
  { say: "So did the real voters miss one? Or did the AIs?", show: "So did the real voters miss one? Or did the AIs?" },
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
