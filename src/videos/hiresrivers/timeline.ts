// "Philip Rivers is NC State's head coach. Four AIs graded the hire." (AIRunsEverything, a Short)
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
  { say: "Philip Rivers is NC State's new head coach. We had four AIs grade the hire. Nobody went higher than a C plus.", show: "Philip Rivers is NC State's new head coach. We had 4 AIs grade the hire. Nobody went higher than a C+." },
  { say: "The case for him. He was NC State's quarterback. Ninety-five touchdown passes there. Then eight Pro Bowls in the N-F-L.", show: "The case for him. He was NC State's quarterback. 95 touchdown passes there. Then 8 Pro Bowls in the NFL." },
  { say: "The case against. His only coaching job was at a high school in Alabama. Six seasons. Forty-nine and twenty. He has never coached in college or the N-F-L.", show: "The case against. His only coaching job was at a high school in Alabama. 6 seasons. 49 and 20. He has never coached in college or the NFL." },
  { say: "The grades. Claude: C minus. GPT: C minus. Grok: C plus. Gemini: D minus. Claude said the hire rests more on name and ties than on a proven record.", show: "The grades. Claude: C-. GPT: C-. Grok: C+. Gemini: D-. Claude said the hire rests more on name and ties than on a proven record." },
  { say: "Gemini called it the worst hire of all fourteen. And three of the four called it the biggest gamble on the list.", show: "Gemini called it the worst hire of all 14. And 3 of the 4 called it the biggest gamble on the list." },
  { say: "But a gamble can pay off. Gemini again: Rivers could either galvanize the fanbase with star power, or falter badly.", show: "But a gamble can pay off. Gemini again: Rivers could either galvanize the fanbase with star power, or falter badly." },
  { say: "We asked each AI three times. Twelve report cards. Rivers never got above a C plus. Too harsh? What grade would you give him?", show: "We asked each AI 3 times. 12 report cards. Rivers never got above a C+. Too harsh? What grade would you give him?" },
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
