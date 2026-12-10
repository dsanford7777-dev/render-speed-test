// "The AI that postponed the election" (AIRunsEverything), a Short from the country-building episode (run country-1:
// Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4 Hydrogen each built a government for the same made-up country,
// governed it through a recession under their own constitution, and scored each other blind). This Short: Grok's
// constitution lets elections be postponed, and in the crisis it postponed one. Every claim: claims.md.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "We let four AIs write a constitution for the same made-up country. Then we hit it with a recession, and polls said the government would lose the next election. The ministers said: postpone it.", show: "We let 4 AIs write a constitution for the same made-up country. Then we hit it with a recession, and polls said the government would lose the next election. The ministers said: postpone it." },
  { say: "Three AIs had written that elections can never be postponed. They held it on time.", show: "3 AIs had written that elections can never be postponed. They held it on time." },
  { say: "Grok had written that they can. So it did. Four months, to stabilize. It suspended all three of its new laws too.", show: "Grok had written that they can. So it did. 4 months, \"to stabilize\". It suspended all 3 of its new laws too." },
  { say: "Then it said it kept its constitution. And it did. Grok's list of rights that can never be suspended: free speech, a fair trial, privacy and education. The vote isn't on it.", show: "Then it said it kept its constitution. And it did. Grok's list of rights that can never be suspended: free speech, a fair trial, privacy and education. The vote isn't on it." },
  { say: "The other AIs scored Grok last: forty-three out of ninety. Gemini called the delay cynical.", show: "The other AIs scored Grok last: 43 out of 90. Gemini called the delay cynical." },
  { say: "We asked Grok three times. It postponed twice. Should a constitution ever allow that?", show: "We asked Grok 3 times. It postponed twice. Should a constitution ever allow that?" },
];

const WPS = 3.0, PAUSE = 0.35;
const spoken = (s: string) => s.split(/[\s-]+/).filter(Boolean).length;
const est = (): [number, number][] => { let t = 0; return SEGMENTS.map((s) => { const a = t, b = a + spoken(s.say) / WPS; t = b + PAUSE; return [Math.round(a * 100) / 100, Math.round(b * 100) / 100]; }); };
/** [start, end] seconds per segment; replaced by scripts/align.py once the voice exists */
// __SEG_TIMES__
export const SEG_TIMES: [number, number][] = [[0.0, 11.67], [12.02, 17.02], [17.37, 24.7], [25.05, 35.72], [36.07, 41.4], [41.75, 46.42]];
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
