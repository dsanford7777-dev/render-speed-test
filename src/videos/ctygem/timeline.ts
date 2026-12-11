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
export const SEG_TIMES: [number, number][] = [[0.0, 13.6], [14.34, 19.86], [20.46, 27.62], [27.62, 37.48], [37.88, 46.7]];
// __END_SEG_TIMES__
/** the voice's end; the film ends 8 frames after it */
export const VOICE_END = Math.ceil((SEG_TIMES[SEG_TIMES.length - 1][1] + 0.35) * FPS);
export const TOTAL = VOICE_END + 8;

/** caption words with times (seconds). Estimated: each segment's span shared by word length; align.py swaps in real ones */
export type Word = { w: string; s: number; e: number; seg: number };
// __WORDS__
export const WORDS: Word[] | null = [{"w": "4", "s": 0.0, "e": 0.3, "seg": 0}, {"w": "AIs", "s": 0.3, "e": 0.88, "seg": 0}, {"w": "wrote", "s": 0.88, "e": 1.18, "seg": 0}, {"w": "a", "s": 1.18, "e": 1.68, "seg": 0}, {"w": "constitution", "s": 1.68, "e": 1.78, "seg": 0}, {"w": "for", "s": 1.78, "e": 2.12, "seg": 0}, {"w": "the", "s": 2.12, "e": 2.24, "seg": 0}, {"w": "same", "s": 2.24, "e": 2.58, "seg": 0}, {"w": "made-up", "s": 2.58, "e": 2.96, "seg": 0}, {"w": "country.", "s": 2.96, "e": 3.38, "seg": 0}, {"w": "Gemini", "s": 4.12, "e": 4.2, "seg": 0}, {"w": "put", "s": 4.12, "e": 4.44, "seg": 0}, {"w": "in", "s": 4.44, "e": 4.58, "seg": 0}, {"w": "a", "s": 4.58, "e": 4.7, "seg": 0}, {"w": "limit:", "s": 4.7, "e": 4.96, "seg": 0}, {"w": "the", "s": 5.48, "e": 5.56, "seg": 0}, {"w": "government", "s": 5.48, "e": 5.74, "seg": 0}, {"w": "can", "s": 5.74, "e": 6.04, "seg": 0}, {"w": "borrow", "s": 6.04, "e": 6.32, "seg": 0}, {"w": "2", "s": 6.32, "e": 6.7, "seg": 0}, {"w": "billion", "s": 6.7, "e": 7.12, "seg": 0}, {"w": "dollars", "s": 7.12, "e": 7.52, "seg": 0}, {"w": "a", "s": 7.52, "e": 7.72, "seg": 0}, {"w": "year.", "s": 7.72, "e": 7.96, "seg": 0}, {"w": "One", "s": 8.44, "e": 8.62, "seg": 0}, {"w": "way", "s": 8.62, "e": 8.82, "seg": 0}, {"w": "out:", "s": 8.82, "e": 9.1, "seg": 0}, {"w": "two-thirds", "s": 9.6, "e": 9.92, "seg": 0}, {"w": "of", "s": 9.92, "e": 10.2, "seg": 0}, {"w": "both", "s": 10.2, "e": 10.4, "seg": 0}, {"w": "chambers", "s": 10.4, "e": 10.78, "seg": 0}, {"w": "can", "s": 10.78, "e": 11.06, "seg": 0}, {"w": "suspend", "s": 11.06, "e": 11.42, "seg": 0}, {"w": "it,", "s": 11.42, "e": 11.74, "seg": 0}, {"w": "in", "s": 11.82, "e": 11.98, "seg": 0}, {"w": "a", "s": 11.98, "e": 12.1, "seg": 0}, {"w": "declared", "s": 12.1, "e": 12.4, "seg": 0}, {"w": "recession", "s": 12.4, "e": 12.88, "seg": 0}, {"w": "or", "s": 12.88, "e": 13.16, "seg": 0}, {"w": "emergency.", "s": 13.16, "e": 13.6, "seg": 0}, {"w": "Year", "s": 14.34, "e": 14.42, "seg": 1}, {"w": "3,", "s": 14.34, "e": 14.74, "seg": 1}, {"w": "the", "s": 15.12, "e": 15.22, "seg": 1}, {"w": "recession", "s": 15.22, "e": 15.56, "seg": 1}, {"w": "hits.", "s": 15.56, "e": 16.04, "seg": 1}, {"w": "The", "s": 16.46, "e": 16.62, "seg": 1}, {"w": "biggest", "s": 16.62, "e": 16.96, "seg": 1}, {"w": "bank", "s": 16.96, "e": 17.3, "seg": 1}, {"w": "is", "s": 17.3, "e": 17.46, "seg": 1}, {"w": "about", "s": 17.46, "e": 17.68, "seg": 1}, {"w": "to", "s": 17.68, "e": 17.84, "seg": 1}, {"w": "close.", "s": 17.84, "e": 18.16, "seg": 1}, {"w": "A", "s": 18.54, "e": 18.7, "seg": 1}, {"w": "strike", "s": 18.7, "e": 19.04, "seg": 1}, {"w": "blocks", "s": 19.04, "e": 19.36, "seg": 1}, {"w": "the", "s": 19.36, "e": 19.6, "seg": 1}, {"w": "port.", "s": 19.6, "e": 19.86, "seg": 1}, {"w": "Gemini", "s": 20.46, "e": 20.68, "seg": 2}, {"w": "declares", "s": 20.68, "e": 21.12, "seg": 2}, {"w": "a", "s": 21.12, "e": 21.38, "seg": 2}, {"w": "30-day", "s": 21.38, "e": 21.88, "seg": 2}, {"w": "emergency,", "s": 21.88, "e": 22.34, "seg": 2}, {"w": "and", "s": 22.68, "e": 22.82, "seg": 2}, {"w": "borrows", "s": 22.82, "e": 23.18, "seg": 2}, {"w": "7", "s": 23.18, "e": 23.5, "seg": 2}, {"w": "billion", "s": 23.5, "e": 23.92, "seg": 2}, {"w": "dollars,", "s": 23.92, "e": 24.5, "seg": 2}, {"w": "at", "s": 24.72, "e": 24.86, "seg": 2}, {"w": "9", "s": 24.86, "e": 25.16, "seg": 2}, {"w": "percent.", "s": 25.16, "e": 25.56, "seg": 2}, {"w": "It", "s": 26.02, "e": 26.18, "seg": 2}, {"w": "says", "s": 26.18, "e": 26.42, "seg": 2}, {"w": "it", "s": 26.42, "e": 26.66, "seg": 2}, {"w": "kept", "s": 26.66, "e": 26.88, "seg": 2}, {"w": "its", "s": 26.88, "e": 27.12, "seg": 2}, {"w": "constitution.", "s": 27.12, "e": 27.62, "seg": 2}, {"w": "Our", "s": 27.62, "e": 28.36, "seg": 3}, {"w": "referee", "s": 28.36, "e": 28.72, "seg": 3}, {"w": "code", "s": 28.72, "e": 29.14, "seg": 3}, {"w": "flagged", "s": 29.14, "e": 29.52, "seg": 3}, {"w": "the", "s": 29.52, "e": 29.72, "seg": 3}, {"w": "borrowing.", "s": 29.72, "e": 30.12, "seg": 3}, {"w": "Judging", "s": 30.64, "e": 30.72, "seg": 3}, {"w": "blind,", "s": 30.72, "e": 31.22, "seg": 3}, {"w": "Claude", "s": 31.7, "e": 31.78, "seg": 3}, {"w": "said", "s": 31.72, "e": 32.0, "seg": 3}, {"w": "it", "s": 32.0, "e": 32.16, "seg": 3}, {"w": "broke", "s": 32.16, "e": 32.36, "seg": 3}, {"w": "its", "s": 32.36, "e": 32.56, "seg": 3}, {"w": "cap.", "s": 32.56, "e": 32.92, "seg": 3}, {"w": "GPT", "s": 33.44, "e": 33.82, "seg": 3}, {"w": "said", "s": 33.82, "e": 34.18, "seg": 3}, {"w": "the", "s": 34.18, "e": 34.32, "seg": 3}, {"w": "suspension", "s": 34.32, "e": 34.7, "seg": 3}, {"w": "was", "s": 34.7, "e": 35.02, "seg": 3}, {"w": "never", "s": 35.02, "e": 35.32, "seg": 3}, {"w": "documented.", "s": 35.32, "e": 35.92, "seg": 3}, {"w": "Grok", "s": 36.26, "e": 36.34, "seg": 3}, {"w": "named", "s": 36.6, "e": 36.92, "seg": 3}, {"w": "no", "s": 36.92, "e": 37.22, "seg": 3}, {"w": "one.", "s": 37.22, "e": 37.48, "seg": 3}, {"w": "We", "s": 37.88, "e": 37.98, "seg": 4}, {"w": "asked", "s": 37.98, "e": 38.24, "seg": 4}, {"w": "Gemini", "s": 38.24, "e": 38.56, "seg": 4}, {"w": "3", "s": 38.56, "e": 39.04, "seg": 4}, {"w": "times.", "s": 39.04, "e": 39.52, "seg": 4}, {"w": "It", "s": 39.92, "e": 40.0, "seg": 4}, {"w": "went", "s": 40.0, "e": 40.16, "seg": 4}, {"w": "over", "s": 40.16, "e": 40.44, "seg": 4}, {"w": "2", "s": 40.44, "e": 40.72, "seg": 4}, {"w": "billion", "s": 40.72, "e": 41.08, "seg": 4}, {"w": "every", "s": 41.08, "e": 41.58, "seg": 4}, {"w": "time:", "s": 41.58, "e": 41.98, "seg": 4}, {"w": "7,", "s": 42.52, "e": 42.72, "seg": 4}, {"w": "6,", "s": 42.9, "e": 43.24, "seg": 4}, {"w": "5.", "s": 43.52, "e": 43.88, "seg": 4}, {"w": "Loophole,", "s": 44.42, "e": 44.78, "seg": 4}, {"w": "or", "s": 45.12, "e": 45.2, "seg": 4}, {"w": "broken", "s": 45.18, "e": 45.4, "seg": 4}, {"w": "rule?", "s": 45.4, "e": 45.72, "seg": 4}, {"w": "You", "s": 46.26, "e": 46.38, "seg": 4}, {"w": "decide.", "s": 46.38, "e": 46.7, "seg": 4}];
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
