// Short "Grok picked 2 scores" (AIRunsEverything, from the bowl picks episode): Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4 Hydrogen were
// each given both teams' full 2026 seasons for the 36 bowl games outside the playoff (experiments/cfp/bowls-2026/data-pack.md:
// results only; no rankings, polls or betting lines) and asked to pick a winner and a score for every bowl and to list the
// picks from surest to shakiest (experiments/cfp/prompt-bowls.md). Run bowl-picks-1, three tries each. Each AI's entry is
// its first valid answer (Claude try 2, GPT try 1, Grok try 3, Gemini try 1: experiments/cfp/bowls-2026/picks.json, rules
// in README-bowls.md). No pick is a result: the games are played Dec 15 to Jan 2. Every line below comes from the run's
// files or the data pack; the sources, line by line, are in claims.md and experiments/cfp/check_video_bowls.py.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Grok picked every bowl game this year. For thirty-four of thirty-six, it predicted one of two scores.", show: "Grok picked every bowl game this year. For 34 of 36, it predicted one of 2 scores." },
  { say: "We gave four AIs both teams' full seasons for all thirty-six bowls. No rankings. No betting lines. Pick a winner and a score, then list them from surest to shakiest.", show: "We gave 4 AIs both teams' full seasons for all 36 bowls. No rankings. No betting lines. Pick a winner and a score, then list them from surest to shakiest." },
  { say: "Grok needed three tries just to pick every game once. Its first answer skipped a bowl. Its second picked both teams to win the same game.", show: "Grok needed 3 tries just to pick every game once. Its first answer skipped a bowl. Its second picked both teams to win the same game." },
  { say: "Its scores? Twenty-eight to twenty-four, seventeen times. Twenty-four to twenty-one, seventeen times.", show: "Its scores? 28 to 24, 17 times. 24 to 21, 17 times." },
  { say: "Its order? After the top eight, it's just the bowl schedule. First game to last.", show: "Its order? After the top 8, it's just the bowl schedule. First game to last." },
  { say: "Its reasons are short. Liberty over New Mexico: an eleven and two record, over an eleven and two New Mexico.", show: "Its reasons are short. Liberty over New Mexico: an 11 and 2 record, over an 11 and 2 New Mexico." },
  { say: "Its upset special: Jacksonville State, ten and three, over nine and three Louisiana. The team with the better record.", show: "Its upset special: Jacksonville State, 10 and 3, over 9 and 3 Louisiana. The team with the better record." },
  { say: "And its surest pick of all, Toledo, is the game GPT and Gemini picked as their upset.", show: "And its surest pick of all, Toledo, is the game GPT and Gemini picked as their upset." },
  { say: "Grok, or the other three? We'll score every game. Leaderboard after Christmas.", show: "Grok, or the other 3? We'll score every game. Leaderboard after Christmas." },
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
