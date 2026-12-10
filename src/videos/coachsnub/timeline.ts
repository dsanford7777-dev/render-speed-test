// "The coaches the AIs picked that the finalist list left off" (AIRunsEverything), a Short from the coach of the year
// episode: the five non-finalists in the four AIs' blind top fives.
// Run coach-1 (experiments/runs/coach-1): Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4 Hydrogen were asked who
// should be the 2026 coach of the year in college football, twice, each in a fresh call: "open" (blind: the records and
// every game of all 138 FBS head coaches, experiments/cfp/coach-2026/data-pack.md; name your own top five) and
// "finalists" (the 11 real finalists for the Eddie Robinson Coach of the Year Award, coach-2026/finalists-pack.md; rank
// all 11, pick a winner, argue against it). No polls, rankings, playoff picks or odds in either file. Three tries per
// question; the video shows each AI's first answer (all eight first answers are valid).
// Every line below comes from the saved answers or from the two packs; the sources, line by line, are in claims.md.
// A pick here is an AI's opinion from the records, not a real result: the real winner is announced Dec 17, 2026.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Four AIs picked the coach of the year with no list to choose from. Just the records of all one hundred thirty-eight head coaches, and every game. They named five coaches who are not even finalists.", show: "4 AIs picked the coach of the year with no list to choose from. Just the records of all 138 head coaches, and every game. They named 5 coaches who are not even finalists." },
  { say: "Start here. Three coaches added seven wins this season. No one added more. Bob Chesney, U-C-L-A: three and nine to ten and three. He's a finalist.", show: "Start here. 3 coaches added 7 wins this season. No one added more. Bob Chesney, UCLA: 3 and 9 to 10 and 3. He's a finalist." },
  { say: "Eric Morris, Oklahoma State: one and eleven to eight and four. Not a finalist. GPT and Gemini both had him in their top five.", show: "Eric Morris, Oklahoma State: 1 and 11 to 8 and 4. Not a finalist. GPT and Gemini both had him in their top 5." },
  { say: "Jamey Chadwell, Liberty: four and eight to eleven and two. Not a finalist. Claude had him third. The other three had him just outside their top five.", show: "Jamey Chadwell, Liberty: 4 and 8 to 11 and 2. Not a finalist. Claude had him third. The other 3 had him just outside their top 5." },
  { say: "The other three names: the coaches at Toledo, North Dakota State, and Indiana.", show: "The other 3 names: the coaches at Toledo, North Dakota State, and Indiana." },
  { say: "And six of the eleven real finalists? Not in any AI's top five.", show: "And 6 of the 11 real finalists? Not in any AI's top 5." },
  { say: "So who got snubbed? Tell us in the comments.", show: "So who got snubbed? Tell us in the comments." },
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
