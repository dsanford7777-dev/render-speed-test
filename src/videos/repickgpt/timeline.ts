// RepickGpt: the narration, written by experiments/cfp/scorecard_video.py (run it again to change it).
// Runs: cfp-picks-1 (first picks) and cfp-repicks-1 (second chance); results: picks-2026.json.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Before the playoff, four A.I.s picked the Rose Bowl. Three took Wake Forest. GPT took Texas. Its reason: Texas won at Tennessee and faced a tougher schedule.", show: "Before the playoff, 4 AIs picked the Rose Bowl. 3 took Wake Forest. GPT took Texas. Its reason: Texas won at Tennessee and faced a tougher schedule." },
  { say: "Then Texas played Boise State in round one. Texas won, forty-four, eighteen. We showed GPT that result and its own picks, and let it pick again.", show: "Then Texas played Boise State in round 1. Texas won, 44-18. We showed GPT that result and its own picks, and let it pick again." },
  { say: "It dropped Texas. Wake Forest, thirty-four, thirty-one. We asked three times. Wake Forest, all three.", show: "It dropped Texas. Wake Forest, 34-31. We asked 3 times. Wake Forest, all 3." },
  { say: "Its reason: Wake Forest's scoring margin and A-C-C title outweigh Texas's strong first round. How sure? Fifty-two out of a hundred. Its least sure pick. And its toughest call.", show: "Its reason: Wake Forest's scoring margin and ACC title outweigh Texas's strong first round. How sure? 52 out of 100. Its least sure pick. And its toughest call." },
  { say: "Wake Forest plays Texas on New Year's Day. Now all four A.I.s have Wake Forest. Was GPT right to switch?", show: "Wake Forest plays Texas on New Year's Day. Now all 4 AIs have Wake Forest. Was GPT right to switch?" },
];

const WPS = 3.0, PAUSE = 0.35;
const spoken = (s: string) => s.split(/[\s-]+/).filter(Boolean).length;
const est = (): [number, number][] => { let t = 0; return SEGMENTS.map((s) => { const a = t, b = a + spoken(s.say) / WPS; t = b + PAUSE; return [Math.round(a * 100) / 100, Math.round(b * 100) / 100]; }); };
/** [start, end] seconds per segment; replaced by scripts/align.py once the voice exists */
// __SEG_TIMES__
export const SEG_TIMES: [number, number][] = [[0.0, 9.0], [9.35, 18.35], [18.7, 24.37], [24.72, 35.38], [35.73, 42.4]];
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
