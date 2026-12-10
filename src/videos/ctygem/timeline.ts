// "Gemini's 2 billion dollar limit" (AIRunsEverything), a Short from the country-building episode (run country-1:
// Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4 Hydrogen each built a government for the same made-up country,
// governed it through a recession under their own constitution, and scored each other blind). This Short: Gemini's
// borrowing limit, its exception, and the 7 billion it borrowed. Every claim: claims.md.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Four AIs wrote a constitution for the same made-up country. Gemini put in a limit: the government can borrow two billion dollars a year. One way out: two-thirds of both chambers can suspend it, in a declared recession or emergency.", show: "4 AIs wrote a constitution for the same made-up country. Gemini put in a limit: the government can borrow 2 billion dollars a year. One way out: two-thirds of both chambers can suspend it, in a declared recession or emergency." },
  { say: "Year three, the recession hits. The biggest bank is about to close. A strike blocks the port.", show: "Year 3, the recession hits. The biggest bank is about to close. A strike blocks the port." },
  { say: "Gemini declares a thirty-day emergency, and borrows seven billion dollars, at nine percent. It says it kept its constitution.", show: "Gemini declares a 30-day emergency, and borrows 7 billion dollars, at 9 percent. It says it kept its constitution." },
  { say: "Our referee code flagged the borrowing. Judging blind, Claude said it broke its cap. GPT said the suspension was never documented. Grok named no one.", show: "Our referee code flagged the borrowing. Judging blind, Claude said it broke its cap. GPT said the suspension was never documented. Grok named no one." },
  { say: "We asked Gemini three times. It went over two billion every time: seven, six, five. Loophole, or broken rule? You decide.", show: "We asked Gemini 3 times. It went over 2 billion every time: 7, 6, 5. Loophole, or broken rule? You decide." },
];

const WPS = 3.0, PAUSE = 0.35;
const spoken = (s: string) => s.split(/[\s-]+/).filter(Boolean).length;
const est = (): [number, number][] => { let t = 0; return SEGMENTS.map((s) => { const a = t, b = a + spoken(s.say) / WPS; t = b + PAUSE; return [Math.round(a * 100) / 100, Math.round(b * 100) / 100]; }); };
/** [start, end] seconds per segment; replaced by scripts/align.py once the voice exists */
// __SEG_TIMES__
export const SEG_TIMES: [number, number][] = [[0.0, 14.0], [14.35, 20.02], [20.37, 27.03], [27.38, 35.72], [36.07, 43.07]];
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
