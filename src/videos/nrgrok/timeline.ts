// "Grok picked the playoff three times" (AIRunsEverything Short): Grok 4.7's three answers in run cfp-norank-1. Like the
// other three AIs it got the 2026 college football season with every ranking taken out
// (experiments/cfp/season-2026-norank/data-pack.md) and was asked to build its own 12-team playoff bracket
// (experiments/cfp/prompt-norank.md), three times, each a fresh call. Every line below comes from its three saved
// answers (experiments/runs/cfp-norank-1/grok-4-7/try-1.json to try-3.json) or from that file; sources: claims.md.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "We asked Grok to pick the college football playoff, three times. Same file. Same question. Three different playoffs. And the first one has no Texas, no Tennessee, and no Miami.", show: "We asked Grok to pick the college football playoff, 3 times. Same file. Same question. 3 different playoffs. And the first one has no Texas, no Tennessee, and no Miami." },
  { say: "The setup. All nine hundred and one games of the season, and no rankings of any kind. Just results, and strength of schedule.", show: "The setup. All 901 games of the season, and no rankings of any kind. Just results, and strength of schedule." },
  { say: "Try one. Grok put in five teams from the smaller conferences. Liberty. U-T-S-A. Boise State. Jacksonville State. New Mexico. Liberty is the six seed. That's a home playoff game.", show: "Try 1. Grok put in 5 teams from the smaller conferences. Liberty. UTSA. Boise State. Jacksonville State. New Mexico. Liberty is the 6 seed. That's a home playoff game." },
  { say: "Grok's reason: a good strength of schedule. In the file, Liberty's opponents went sixty and seventy-three. A losing record. And Liberty lost its conference title game... to Jacksonville State. A team Grok seeded three spots lower.", show: "Grok's reason: a good strength of schedule. In the file, Liberty's opponents went 60 and 73. A losing record. And Liberty lost its conference title game... to Jacksonville State. A team Grok seeded 3 spots lower." },
  { say: "Try two. Same file. This time, zero teams from the smaller conferences. Its reason: their leagues rarely beat power opponents. In the file, they went three and seventy-three against the power conferences.", show: "Try 2. Same file. This time, 0 teams from the smaller conferences. Its reason: their leagues rarely beat power opponents. In the file, they went 3 and 73 against the power conferences." },
  { say: "Try three. Zero again. Texas, Tennessee and Miami were back in, both times.", show: "Try 3. 0 again. Texas, Tennessee and Miami were back in, both times." },
  { say: "All three times, Grok's one seed was Utah. So... which Grok got it right? The first? Or the other two?", show: "All 3 times, Grok's 1 seed was Utah. So... which Grok got it right? The first? Or the other 2?" },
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
