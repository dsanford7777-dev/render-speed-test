// QfFlip: the narration, written by experiments/cfp/qfcard_video.py (run it again to change it). TEST RESULTS from a.json, not real.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "GPT had Texas winning the Rose Bowl. Then it talked itself out of it. Texas won, twenty-eight, twenty-four.", show: "GPT had Texas winning the Rose Bowl. Then it talked itself out of it. Texas won, 28-24." },
  { say: "Before the playoff, we asked three times. GPT said Texas every time. The other three A.I. models all had Wake Forest.", show: "Before the playoff, we asked 3 times. GPT said Texas every time. The other 3 AI models all had Wake Forest." },
  { say: "Then Texas beat Boise State by twenty-six. We showed GPT that score and asked again. Three out of three times, it switched to Wake Forest. Its reasons: The offense, the A-C-C title, and the record.", show: "Then Texas beat Boise State by 26. We showed GPT that score and asked again. 3 out of 3 times, it switched to Wake Forest. Its reasons: the offense, the ACC title, and the record." },
  { say: "Luckily for GPT, we only score the first picks. So it gets the point. Do you stick with your first pick, or change it?", show: "Luckily for GPT, we only score the first picks. So it gets the point. Do you stick with your first pick, or change it?" },
];

const WPS = 3.0, PAUSE = 0.35;
const spoken = (s: string) => s.split(/[\s-]+/).filter(Boolean).length;
const est = (): [number, number][] => { let t = 0; return SEGMENTS.map((s) => { const a = t, b = a + spoken(s.say) / WPS; t = b + PAUSE; return [Math.round(a * 100) / 100, Math.round(b * 100) / 100]; }); };
/** [start, end] seconds per segment; replaced by scripts/align.py once the voice exists */
// __SEG_TIMES__
export const SEG_TIMES: [number, number][] = [[0.0, 6.67], [7.02, 14.02], [14.37, 27.03], [27.38, 35.38]];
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
