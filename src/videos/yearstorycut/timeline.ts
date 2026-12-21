// Short (7 PM, Thu 31 December 2026) from run story-2026-1: which of the 32 stories least belongs on the list?
// Sources, line by line: claims.md.
// Names the voice could trip on are shown, never spoken (Khamenei); Panettiere is respelled in `say`.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "We gave four A.I.s thirty-two of the biggest stories of twenty twenty-six. Each one made the year-end lists of at least two publishers. Then we asked: which one least belongs?", show: "We gave 4 AIs 32 of the biggest stories of 2026. Each one made the year-end lists of at least 2 publishers. Then we asked: which one least belongs?" },
  { say: "Gemini, all three times: the Knicks winning the N-B-A title. Even after a fifty-three-year drought, it has negligible global impact.", show: "Gemini, all 3 times: the Knicks winning the NBA title. Even after a 53-year drought, it has negligible global impact." },
  { say: "Claude, in two of its three answers: Grand Theft Auto Six. A commercially huge launch, but a game changes no laws, borders, deaths or prices.", show: "Claude, in 2 of its 3 answers: Grand Theft Auto VI. A commercially huge launch, but a game changes no laws, borders, deaths or prices." },
  { say: "In their first answers, GPT and Grok both cut the death of Chuck Norris. GPT: it changed neither institutions nor the lives of populations at the scale of the other stories.", show: "In their first answers, GPT and Grok both cut the death of Chuck Norris. GPT: it changed neither institutions nor the lives of populations at the scale of the other stories." },
  { say: "GPT's other two answers cut the death of Hayden Pan-eh-tee-air. Grok's cut Dolly Parton's death and the World Cup. Which story would you cut?", show: "GPT's other 2 answers cut the death of Hayden Panettiere. Grok's cut Dolly Parton's death and the World Cup. Which story would you cut?" },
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
