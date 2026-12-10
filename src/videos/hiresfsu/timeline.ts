// "Florida State hired a 36-year-old who has never been a head coach. Best hire or biggest gamble?" (AIRunsEverything, a Short)
// One of two Shorts from the coaching hires run (experiments/runs/hires-1): Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7
// and Gemini 4 Hydrogen were each given the same sheet (experiments/cfp/hires-2026/data-pack.md: the 14 FBS head-coach
// hires announced by December 10, 2026, every line found word for word in a saved source) and asked for a letter grade
// for each hire's FIT, plus the best hire, the worst hire and the biggest gamble (experiments/cfp/prompt-hires.md).
// Three tries each, 12 of 12 valid; the video shows each AI's first answer. This Short tells its own story, not a cut
// of the episode. A grade here is an AI's opinion on the sheet, not the channel's.
// Every line below comes from the saved answers or from the sheet; the sources, line by line, are in claims.md.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Florida State's new head coach is thirty-six, and he has never been a head coach. We had four AIs grade fourteen new coaches. One called him the best hire on the list. Another called him the biggest gamble.", show: "Florida State's new head coach is 36, and he has never been a head coach. We had 4 AIs grade 14 new coaches. One called him the best hire on the list. Another called him the biggest gamble." },
  { say: "The job he walks into. Florida State went thirteen and one in twenty twenty-three. Then ten and twenty-two. The coach was fired in November.", show: "The job he walks into. Florida State went 13 and 1 in 2023. Then 10 and 22. The coach was fired in November." },
  { say: "The new coach runs the defense at Georgia. Number one in the country. Two national titles with him on staff. Before that, eight seasons at Alabama under Nick Saban.", show: "The new coach runs the defense at Georgia. No. 1 in the country. 2 national titles with him on staff. Before that, 8 seasons at Alabama under Nick Saban." },
  { say: "And a family tie. His grandfather coached on Florida State's first team, in nineteen forty-seven.", show: "And a family tie. His grandfather coached on Florida State's first team, in 1947." },
  { say: "The grades. Claude: B. GPT: B plus. Grok: A minus. Gemini: A minus. Grok named it the best hire of all fourteen.", show: "The grades. Claude: B. GPT: B+. Grok: A-. Gemini: A-. Grok named it the best hire of all 14." },
  { say: "Claude named it the biggest gamble. A thirty-six-year-old at a fallen blue blood could surge, or stall badly.", show: "Claude named it the biggest gamble. A 36-year-old at a fallen blue blood could surge, or stall badly." },
  { say: "Same coach. Same facts. Best hire, or biggest gamble? You make the call.", show: "Same coach. Same facts. Best hire, or biggest gamble? You make the call." },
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
