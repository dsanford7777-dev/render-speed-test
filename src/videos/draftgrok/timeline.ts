// "Grok Waited Until the Last Pick to Draft a Defense" (AIRunsEverything, Short 1 of the football draft)
// From run draft-2 (experiments/runs/draft-2): Grok drafted first, took the top-rated offense, staff and special teams,
// left its defense to the last pick of the draft, and lost its semifinal to GPT 24-34. Sources: ../draft/claims.md.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Four AIs drafted teams from twenty-two years of college football title games. Grok got the top-rated offense, the top-rated coaching staff and the top-rated special teams. It lost its first game.", show: "4 AIs drafted teams from 22 years of college football title games. Grok got the top-rated offense, the top-rated coaching staff and the top-rated special teams. It lost its first game." },
  { say: "Each AI drafted an offense, a defense, special teams and a staff from real title-game teams. Grok picked first and took two thousand eight Oklahoma's offense.", show: "Each AI drafted an offense, a defense, special teams and a staff from real title-game teams. Grok picked first and took 2008 Oklahoma's offense." },
  { say: "By its next pick, the other three had defenses. Grok didn't, and it passed on one twice, writing that an elite defense will still be there at pick sixteen. It took Nick Saban's twenty twenty Alabama staff, then twenty sixteen Alabama's special teams.", show: "By its next pick, the other 3 had defenses. Grok didn't, and it passed on one twice, writing that an elite defense \"will still be there at pick 16.\" It took Nick Saban's 2020 Alabama staff, then 2016 Alabama's special teams." },
  { say: "It was right. Twenty thirteen Florida State's defense, tied for the best one left, was still there at the last pick of the draft.", show: "It was right. 2013 Florida State's defense, tied for the best one left, was still there at the last pick of the draft." },
  { say: "Then the semifinal, against GPT. Grok led fourteen to nothing, then twenty-one to seven. GPT went for it on fourth down three times and made all three. Grok turned the ball over three times.", show: "Then the semifinal, against GPT. Grok led 14 to 0, then 21 to 7. GPT went for it on 4th down 3 times and made all 3. Grok turned the ball over 3 times." },
  { say: "GPT won, thirty-four to twenty-four, and went on to take the title. Would you have waited on defense? Tell us in the comments.", show: "GPT won, 34 to 24, and went on to take the title. Would you have waited on defense? Tell us in the comments." },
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
