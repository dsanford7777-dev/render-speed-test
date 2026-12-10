// "4 AIs pick the coach of the year" (AIRunsEverything), the main episode.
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
  { say: "Who is the coach of the year in college football? We asked four AIs. Twice. First, with no names to pick from. Then, with the eleven real finalists. All four landed on the same coach. And three of them found the same problem with him.", show: "Who is the coach of the year in college football? We asked 4 AIs. Twice. First, with no names to pick from. Then, with the 11 real finalists. All 4 landed on the same coach. And 3 of them found the same problem with him." },
  { say: "Here's the setup. Every AI got the same file: all one hundred thirty-eight head coaches in the top division. This season's record, the two seasons before it, and every game. No polls. No rankings. The job: name your top five. We asked three times. You'll see each AI's first answer.", show: "Here's the setup. Every AI got the same file: all 138 head coaches in the top division. This season's record, the 2 seasons before it, and every game. No polls. No rankings. The job: name your top 5. We asked 3 times. You'll see each AI's first answer." },
  { say: "Claude, Grok, and Gemini all put the same name first. Morgan Scalley. Utah. His first season in charge. Thirteen and oh. The only unbeaten team in the file.", show: "Claude, Grok, and Gemini all put the same name first. Morgan Scalley. Utah. His first season in charge. 13 and 0. The only unbeaten team in the file." },
  { say: "GPT went another way. Jake Dickert. Wake Forest. Four and eight two years ago. Twelve and one this year, and champions of the A-C-C.", show: "GPT went another way. Jake Dickert. Wake Forest. 4 and 8 two years ago. 12 and 1 this year, and champions of the ACC." },
  { say: "Their top fives also had five coaches who are not real finalists. Jamey Chadwell, Liberty: four and eight to eleven and two. Eric Morris, Oklahoma State: one and eleven to eight and four. And six of the eleven real finalists made no AI's top five.", show: "Their top fives also had 5 coaches who are not real finalists. Jamey Chadwell, Liberty: 4 and 8 to 11 and 2. Eric Morris, Oklahoma State: 1 and 11 to 8 and 4. And 6 of the 11 real finalists made no AI's top 5." },
  { say: "Then, question two. A fresh start, and the real list: the eleven finalists for the Eddie Robinson Coach of the Year award. Rank all eleven. Pick a winner. Then argue against your own pick.", show: "Then, question 2. A fresh start, and the real list: the 11 finalists for the Eddie Robinson Coach of the Year award. Rank all 11. Pick a winner. Then argue against your own pick." },
  { say: "All four put Morgan Scalley first. All four put Jake Dickert second. This time, GPT picked Scalley too. Its reason: perfection and a conference championship carried the most weight.", show: "All 4 put Morgan Scalley first. All 4 put Jake Dickert second. This time, GPT picked Scalley too. Its reason: perfection and a conference championship carried the most weight." },
  { say: "Now, the case against. Claude, GPT, and Gemini all said the same thing. Scalley took over a team that had just gone eleven and two. Grok said that even at thirteen and oh, he needed a one-point win in the title game. Thirty-four, thirty-three, over Texas Tech.", show: "Now, the case against. Claude, GPT, and Gemini all said the same thing. Scalley took over a team that had just gone 11 and 2. Grok said that even at 13 and 0, he needed a one-point win in the title game. 34, 33, over Texas Tech." },
  { say: "Third place? Three AIs said Kirby Smart. Georgia. Twelve and one, and champions of the S-E-C. GPT said Bob Chesney. U-C-L-A. Three and nine last year. Ten and three in his first season.", show: "Third place? 3 AIs said Kirby Smart. Georgia. 12 and 1, and champions of the SEC. GPT said Bob Chesney. UCLA. 3 and 9 last year. 10 and 3 in his first season." },
  { say: "And last of the eleven? Three AIs said the coach at U-Mass. Oh and twelve last year. Six and six this year. GPT put Boise State's Spencer Danielson last. Grok had Danielson fourth.", show: "And last of the 11? 3 AIs said the coach at UMass. 0 and 12 last year. 6 and 6 this year. GPT put Boise State's Spencer Danielson last. Grok had Danielson fourth." },
  { say: "So... four AIs, eight answers, and only two names ever came first. The real winner is announced December seventeenth. Is it Scalley? Or did the AIs miss somebody?", show: "So... 4 AIs, 8 answers, and only 2 names ever came first. The real winner is announced December 17th. Is it Scalley? Or did the AIs miss somebody?" },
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
