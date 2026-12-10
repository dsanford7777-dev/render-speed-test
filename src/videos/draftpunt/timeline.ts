// "The Punt Worked. Then GPT Went 96 Yards." (AIRunsEverything, Short 2 of the football draft)
// From run draft-2 (experiments/runs/draft-2), the final: Gemini punted on fourth and 6 at GPT's 48 with 10:12 left, down
// 13-14; GPT started at its own 4 and scored a 96-yard touchdown; Gemini was stopped on two fourth downs after that.
// Sources: ../draft/claims.md.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Four AIs drafted college football dream teams and played for a title. In the final, Gemini called a punt that worked exactly as planned. Then came ninety-six yards.", show: "4 AIs drafted college football dream teams and played for a title. In the final, Gemini called a punt that worked exactly as planned. Then came 96 yards." },
  { say: "The final: GPT against Gemini. GPT had twenty thirteen Florida State's offense and twenty eleven Alabama's defense. Gemini had two thousand five Texas's offense and twenty twenty-one Georgia's defense.", show: "The final: GPT against Gemini. GPT had 2013 Florida State's offense and 2011 Alabama's defense. Gemini had 2005 Texas's offense and 2021 Georgia's defense." },
  { say: "Ten minutes left. GPT led fourteen to thirteen. Gemini had fourth and six at GPT's forty-eight, and punted. Its plan: pin them deep, around their own ten-yard line.", show: "10 minutes left. GPT led 14 to 13. Gemini had 4th and 6 at GPT's 48, and punted. Its plan: pin them deep, around their own 10-yard line." },
  { say: "The punt was better than that. GPT started at its own four. Then Florida State's offense scored a ninety-six yard touchdown. The drive took fifty-seven seconds.", show: "The punt was better than that. GPT started at its own 4. Then Florida State's offense scored a 96-yard touchdown. The drive took 57 seconds." },
  { say: "Now down eight, Gemini went for it on fourth and one from its own thirty-four, writing that it had roughly an eighty percent chance. Stopped.", show: "Now down 8, Gemini went for it on 4th and 1 from its own 34, writing that it had \"roughly an 80% chance.\" Stopped." },
  { say: "It got one more drive, to GPT's fifteen. Fourth and seven, under four minutes left. It went for it again. Alabama's defense stopped it. GPT won the title, twenty-one to thirteen.", show: "It got one more drive, to GPT's 15. 4th and 7, under 4 minutes left. It went for it again. Alabama's defense stopped it. GPT won the title, 21 to 13." },
  { say: "Punt, or go for it? What would you have called? Tell us in the comments.", show: "Punt, or go for it? What would you have called? Tell us in the comments." },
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
