// "The hardest schedule" (AIRunsEverything, a Short of its own from the toughest-conference runs): the four AIs were also
// asked to name the one team in the country that played the hardest schedule (field hardest_schedule; runs
// conf-toughest-1 and conf-toughest-1b, three tries each, the same prompt and file: experiments/cfp/prompt-conference.md,
// conf-2026/data-pack.md). The video shows each AI's first answer. The counts of opponents' wins are ours, from the
// same games file (experiments/cfp/check_video_conf.py). Sources, line by line: claims.md.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Which team played the hardest schedule in college football this season? We asked four AIs. Three said Texas. One picked a team that went three and nine.", show: "Which team played the hardest schedule in college football this season? We asked 4 AIs. 3 said Texas. One picked a team that went 3 and 9." },
  { say: "Each AI got all nine hundred and one games of the season. No polls. No rankings. Just scores.", show: "Each AI got all 901 games of the season. No polls. No rankings. Just scores." },
  { say: "Claude, GPT and Grok said Texas. It played Georgia, Tennessee, Ohio State, Oklahoma, Florida and Ole Miss. And still finished ten and three.", show: "Claude, GPT and Grok said Texas. It played Georgia, Tennessee, Ohio State, Oklahoma, Florida and Ole Miss. And still finished 10 and 3." },
  { say: "Gemini said Purdue. Three and nine. Its reason: Purdue played five teams that won at least ten games. Wake Forest. Notre Dame. Indiana. U-C-L-A. And Iowa. It lost to all five.", show: "Gemini said Purdue. 3 and 9. Its reason: Purdue played 5 teams that won at least 10 games. Wake Forest. Notre Dame. Indiana. UCLA. And Iowa. It lost to all 5." },
  { say: "We asked Gemini two more times. Purdue. And Purdue.", show: "We asked Gemini 2 more times. Purdue. And Purdue." },
  { say: "So we counted. Texas's opponents won ninety-nine games. The most in the country. But Purdue's opponents won sixty-nine percent of theirs. The highest rate in the country.", show: "So we counted. Texas's opponents won 99 games. The most in the country. But Purdue's opponents won 69 percent of theirs. The highest rate in the country." },
  { say: "So... which schedule is harder? The one Texas survived? Or the one that buried Purdue?", show: "So... which schedule is harder? The one Texas survived? Or the one that buried Purdue?" },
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
