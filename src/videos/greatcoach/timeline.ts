// "4 AIs Ranked the Greatest College Football Coaches" (AIRunsEverything). Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and
// Gemini 4 Hydrogen rank 16 coaches from records and titles, then again with what each one inherited (run greatcoach-1).
// Try 1 is shown; counts say how many tries. Sources: claims.md.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Four A.I. models ranked sixteen of the greatest college football coaches. All four put Nick Saban first. Then we showed them what every coach inherited. And the man with the biggest turnaround on the list finished dead last.", show: "4 AI models ranked 16 of the greatest college football coaches. All 4 put Nick Saban first. Then we showed them what every coach inherited. And the man with the biggest turnaround on the list finished dead last." },
  { say: "Claude, GPT, Grok and Gemini got every coach's record and national titles. Then, starting fresh, we added one number: how much his school was winning in the ten seasons before he got there. Great coach, or great school?", show: "Claude, GPT, Grok and Gemini got every coach's record and national titles. Then, starting fresh, we added one number: how much his school was winning in the 10 seasons before he got there. Great coach, or great school?" },
  { say: "Start with Saban. In the ten years before him, Alabama won fifty-five percent. With him, eighty-eight. Six titles there, and one more at L-S-U. All four A.I. models still had him first.", show: "Start with Saban. In the 10 years before him, Alabama won 55%. With him, 88%. 6 titles there, and 1 more at LSU. All 4 AI models still had him first." },
  { say: "Bear Bryant did it at the same school. About fifty percent before him, eighty-two with him. With the new number, all four had him second. But Grok's first list, without it, had Bryant fourteenth. Its reason: six titles, but S-E-C schedule inflated. Asked again, it had him eighth, then second.", show: "Bear Bryant did it at the same school. About 50% before him, 82% with him. With the new number, all 4 had him second. But Grok's first list, without it, had Bryant 14th. Its reason: \"6 titles but SEC schedule inflated.\" Asked again, it had him 8th, then 2nd." },
  { say: "Now, Notre Dame fans. Knute Rockne won eighty-eight percent of the time. The ten seasons before him? Also eighty-eight. So he should fall, right? Claude and Gemini moved him up. All four had him third.", show: "Now, Notre Dame fans. Knute Rockne won 88% of the time. The 10 seasons before him? Also 88%. So he should fall, right? Claude and Gemini moved him up. All 4 had him third." },
  { say: "Tom Osborne inherited a machine too. Nebraska won eighty-three percent before him, and eighty-four with him, for twenty-five years. Grok noticed. It wrote: inheriting an already elite Nebraska. And it dropped him one spot.", show: "Tom Osborne inherited a machine too. Nebraska won 83% before him, and 84% with him, for 25 years. Grok noticed. It wrote: \"inheriting an already elite Nebraska.\" And it dropped him one spot." },
  { say: "Then there's Bill Snyder. In the ten seasons before him, Kansas State won twenty-three games. Total. Twenty-two percent. In his first stint, he took that to sixty-seven. Gemini called it the greatest turnaround in history. Grok called it the greatest rebuild here. And all four ranked him sixteenth, out of sixteen.", show: "Then there's Bill Snyder. In the 10 seasons before him, Kansas State won 23 games. Total. 22%. In his first stint, he took that to 67%. Gemini called it \"the greatest turnaround in history.\" Grok called it the \"greatest rebuild here.\" And all 4 ranked him 16th, out of 16." },
  { say: "A fluke? We asked each A.I. three times, with the number and without. Snyder was last in twenty-three of twenty-four rankings. The other time, he was fifteenth. What sank him was the zero: no national titles.", show: "A fluke? We asked each AI 3 times, with the number and without. Snyder was last in 23 of 24 rankings. The other time, he was 15th. What sank him was the zero: no national titles." },
  { say: "Last question. Both teams have equal players. One game. Who do you want? Saban, ten times out of twelve. And of everyone else, who would you least like to face? Urban Meyer, seven out of twelve.", show: "Last question. Both teams have equal players. One game. Who do you want? Saban, 10 times out of 12. And of everyone else, who would you least like to face? Urban Meyer, 7 out of 12." },
  { say: "So who's the better coach: the one with the most trophies, or the one who took the worst job on the list and won? Next, all sixteen, one by one.", show: "So who's the better coach: the one with the most trophies, or the one who took the worst job on the list and won? Next, all 16, one by one." },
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
