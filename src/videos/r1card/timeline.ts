// R1Card: the narration, written by experiments/cfp/scorecard_video.py (run it again to change it).
// Results: picks-2026.json.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Round one of the College Football Playoff is over. Four A.I.s picked every game before kickoff. Only one of them picked against BYU. BYU won. One game fooled all four.", show: "Round 1 of the College Football Playoff is over. 4 AIs picked every game before kickoff. Only 1 of them picked against BYU. BYU won. 1 game fooled all 4." },
  { say: "The rules: each A.I.'s first try is its official set of picks. One point for every game it gets right. Eleven games, eleven points.", show: "The rules: each AI's first try is its official set of picks. 1 point for every game it gets right. 11 games, 11 points." },
  { say: "Friday night, Indiana at BYU. BYU won, thirty-one, twenty-one. GPT, Grok and Gemini had BYU. Claude had Indiana. Closest score: Gemini, with twenty-seven, twenty-three.", show: "Friday night, Indiana at BYU. BYU won, 31-21. GPT, Grok and Gemini had BYU. Claude had Indiana. Closest score: Gemini, with 27-23." },
  { say: "Saturday, Iowa at Tennessee. Iowa won, twenty-five, twenty-four. All four A.I.s had Tennessee. Nobody gets the point.", show: "Saturday, Iowa at Tennessee. Iowa won, 25-24. All 4 AIs had Tennessee. Nobody gets the point." },
  { say: "Then, Boise State at Texas. Texas won, forty-four, eighteen. All four A.I.s had Texas. Four points. Closest score: GPT and Gemini, both with thirty-four, seventeen.", show: "Then, Boise State at Texas. Texas won, 44-18. All 4 AIs had Texas. 4 points. Closest score: GPT and Gemini, both with 34-17." },
  { say: "And last, Texas Tech at Miami. Miami won, thirty-five, thirty-three, in double overtime. All four A.I.s had Miami. Four points. Closest score: Grok, with thirty-four, thirty-one.", show: "And last, Texas Tech at Miami. Miami won, 35-33, in double overtime. All 4 AIs had Miami. 4 points. Closest score: Grok, with 34-31." },
  { say: "After round one: GPT, Grok and Gemini share the lead with three of four. Claude has two.", show: "After round 1: GPT, Grok and Gemini share the lead with 3 of 4. Claude has 2." },
  { say: "Every champion pick is still alive. Georgia for Claude, GPT and Gemini. Utah for Grok.", show: "Every champion pick is still alive. Georgia for Claude, GPT and Gemini. Utah for Grok." },
  { say: "Next, the quarterfinals. December thirtieth, the Fiesta Bowl: Utah against Miami. All four A.I.s have Utah. So who are you taking?", show: "Next, the quarterfinals. Dec. 30, the Fiesta Bowl: Utah against Miami. All 4 AIs have Utah. So who are you taking?" },
];

const WPS = 3.0, PAUSE = 0.35;
const spoken = (s: string) => s.split(/[\s-]+/).filter(Boolean).length;
const est = (): [number, number][] => { let t = 0; return SEGMENTS.map((s) => { const a = t, b = a + spoken(s.say) / WPS; t = b + PAUSE; return [Math.round(a * 100) / 100, Math.round(b * 100) / 100]; }); };
/** [start, end] seconds per segment; replaced by scripts/align.py once the voice exists */
// __SEG_TIMES__
export const SEG_TIMES: [number, number][] = [[0.0, 10.0], [10.35, 18.35], [18.7, 28.03], [28.38, 34.72], [35.07, 44.07], [44.42, 54.42], [54.77, 60.43], [60.78, 65.78], [66.13, 73.13]];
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
