// R1Card: the narration, written by experiments/cfp/scorecard_video.py (run it again to change it).
// TEST RESULTS from /tmp/sc/r_ind.json
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Round one of the College Football Playoff is over. Four AIs picked every game before kickoff. Only one of them picked Indiana. And Indiana won. One game fooled all four.", show: "Round 1 of the College Football Playoff is over. 4 AIs picked every game before kickoff. Only 1 of them picked Indiana. And Indiana won. 1 game fooled all 4." },
  { say: "The rules: each AI's first try is its official set of picks. One point for every game it gets right. Eleven games, eleven points.", show: "The rules: each AI's first try is its official set of picks. 1 point for every game it gets right. 11 games, 11 points." },
  { say: "Friday night, Indiana at BYU. Indiana won, twenty-seven, twenty-four. Claude had Indiana. GPT, Grok and Gemini had BYU. Claude had the exact score.", show: "Friday night, Indiana at BYU. Indiana won, 27-24. Claude had Indiana. GPT, Grok and Gemini had BYU. Claude had the exact score." },
  { say: "Saturday, Iowa at Tennessee. Tennessee won, twenty-four, ten. All four AIs had Tennessee. Four points. Closest score: Gemini, with twenty-four, sixteen.", show: "Saturday, Iowa at Tennessee. Tennessee won, 24-10. All 4 AIs had Tennessee. 4 points. Closest score: Gemini, with 24-16." },
  { say: "Then, Boise State at Texas. Boise State won, twenty-eight, twenty-seven. All four AIs had Texas. Nobody gets the point.", show: "Then, Boise State at Texas. Boise State won, 28-27. All 4 AIs had Texas. Nobody gets the point." },
  { say: "And last, Texas Tech at Miami. Miami won, thirty-five, thirty. All four AIs had Miami. Four points. Closest score: Grok, with thirty-four, thirty-one.", show: "And last, Texas Tech at Miami. Miami won, 35-30. All 4 AIs had Miami. 4 points. Closest score: Grok, with 34-31." },
  { say: "After round one: Claude leads with three of four. GPT, Grok and Gemini have two.", show: "After round 1: Claude leads with 3 of 4. GPT, Grok and Gemini have 2." },
  { say: "Every champion pick is still alive. Georgia for Claude, GPT and Gemini. Utah for Grok. But GPT already lost a later pick. It had Texas winning the Rose Bowl.", show: "Every champion pick is still alive. Georgia for Claude, GPT and Gemini. Utah for Grok. But GPT already lost a later pick. It had Texas winning the Rose Bowl." },
  { say: "Next, the quarterfinals. December thirtieth, the Fiesta Bowl: Utah against Miami. All four AIs have Utah. So who are you taking?", show: "Next, the quarterfinals. Dec. 30, the Fiesta Bowl: Utah against Miami. All 4 AIs have Utah. So who are you taking?" },
];

const WPS = 3.0, PAUSE = 0.35;
const spoken = (s: string) => s.split(/[\s-]+/).filter(Boolean).length;
const est = (): [number, number][] => { let t = 0; return SEGMENTS.map((s) => { const a = t, b = a + spoken(s.say) / WPS; t = b + PAUSE; return [Math.round(a * 100) / 100, Math.round(b * 100) / 100]; }); };
/** [start, end] seconds per segment; replaced by scripts/align.py once the voice exists */
// __SEG_TIMES__
export const SEG_TIMES: [number, number][] = [[0.0, 10.0], [10.35, 18.35], [18.7, 27.03], [27.38, 35.05], [35.4, 42.4], [42.75, 51.42], [51.77, 56.77], [57.12, 66.78], [67.13, 74.13]];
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
