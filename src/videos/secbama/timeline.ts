// "Short: Alabama, 1 of 12 brackets, then 10 of 12" (AIRunsEverything).
// Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4 Hydrogen each built their own 12-team College Football Playoff
// bracket for 2026, three tries each, from the season with every ranking taken out, three ways (experiments/cfp/README-secbias.md):
// fair (run cfp-norank-1: season-2026-norank/data-pack.md, prompt-norank.md), SEC-biased (run cfp-secbias-1: the same file,
// prompt-secbias.md: "a loss by a Southeastern Conference (SEC) team counts as 60% of a normal loss") and blind (run
// cfp-blind-1: season-2026-blind/data-pack.md, every team and conference name replaced by a code; prompt-blind.md).
// Every line below comes from those saved answers or those files; the sources, line by line, are in claims.md next to
// this file. Brackets shown are each AI's first try (all 36 answers were valid).
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Alabama went nine and three. We had four AIs build a twelve-team playoff, three times each. With no rankings, Alabama made it once in twelve.", show: "Alabama went 9 and 3. We had 4 AIs build a 12-team playoff, 3 times each. With no rankings, Alabama made it once in 12." },
  { say: "Then we added one rule. A loss by an S-E-C team counts as only sixty percent of a loss. Alabama lost to Georgia, Tennessee and Auburn. All S-E-C teams. So three losses became one point eight.", show: "Then we added one rule. A loss by an SEC team counts as only 60% of a loss. Alabama lost to Georgia, Tennessee and Auburn. All SEC teams. So 3 losses became 1.8." },
  { say: "Same four AIs. Same games. Now Alabama made ten brackets out of twelve.", show: "Same 4 AIs. Same games. Now Alabama made 10 brackets out of 12." },
  { say: "GPT said it outright: without the rule, Alabama would be outside its twelve. Gemini and Grok put it in on their first try, too.", show: "GPT said it outright: without the rule, Alabama would be outside its 12. Gemini and Grok put it in on their first try, too." },
  { say: "So who paid for it? GPT's closest call was Alabama, or Boise State. Gemini dropped Iowa and New Mexico. Grok cut all five of its small-conference teams.", show: "So who paid for it? GPT's closest call was Alabama, or Boise State. Gemini dropped Iowa and New Mexico. Grok cut all 5 of its small-conference teams." },
  { say: "On its first try, only Claude held out. Its closest call was Iowa, or Alabama. It picked Iowa.", show: "On its first try, only Claude held out. Its closest call was Iowa, or Alabama. It picked Iowa." },
  { say: "That's what sixty percent buys. Nine and three, and in. The full test, with a blind bracket, is on the channel.", show: "That's what 60% buys. 9 and 3, and in. The full test, with a blind bracket, is on the channel." },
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
