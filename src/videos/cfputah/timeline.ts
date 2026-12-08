// "The unbeaten team that never wins" (AIRunsEverything short): Utah's path in all 11 valid answers of the 24-team run
// (experiments/runs/cfp-24team-1). Its own story, not a cut of the episode (src/videos/cfpbig). Every line: claims.md.
// Every score is an AI's own pick, not a real result.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Utah is the only unbeaten team in major college football. Thirteen and oh. Four AIs played out a twenty-four team playoff. Eleven playoffs in all. Utah won zero of them.", show: "Utah is the only unbeaten team in major college football. 13 and 0. 4 AIs played out a 24-team playoff. 11 playoffs in all. Utah won zero of them." },
  { say: "And it's not that Utah falls apart. In all eleven, Utah wins its first two games and reaches the semifinals.", show: "And it's not that Utah falls apart. In all 11, Utah wins its first 2 games and reaches the semifinals." },
  { say: "That's where GPT and Gemini stop it. Six semifinals against Notre Dame. Six losses. Every one of them by three points.", show: "That's where GPT and Gemini stop it. 6 semifinals against Notre Dame. 6 losses. Every one of them by 3 points." },
  { say: "Claude and Grok send Utah to the final. Five finals, all against Georgia. Georgia wins all five. Three of them by the same score: twenty-seven to twenty-four.", show: "Claude and Grok send Utah to the final. 5 finals, all against Georgia. Georgia wins all 5. 3 of them by the same score: 27 to 24." },
  { say: "One time, Claude even seeded Utah number one, ahead of Georgia. Georgia still won. Claude's reason? Utah's, quote, unbeaten but thinner schedule.", show: "One time, Claude even seeded Utah number 1, ahead of Georgia. Georgia still won. Claude's reason? Utah's, quote, unbeaten but thinner schedule." },
  { say: "Every score here is an AI's pick, not a real result. So... is thirteen and oh in the Big Twelve worth less than twelve and one in the S.E.C.?", show: "Every score here is an AI's pick, not a real result. So... is 13 and 0 in the Big 12 worth less than 12 and 1 in the SEC?" },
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
