// "Claude gave Washington's crossing a 30% chance" (AIRunsEverything, Washington's Crossing, Claude's short): the script. Every AI choice, number and
// quote is from run crossing-1 (experiments/runs/crossing-1); every fact about the night is a line of the checked fact
// file (experiments/cfp/crossing-1776/crossing.json). claims.md lists the line behind each sentence, and
// experiments/cfp/check_video_crossing.py re-checks them all.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Claude gave Washington's crossing of the Delaware a thirty percent chance. Then it ordered the crossing anyway.", show: "Claude gave Washington's crossing of the Delaware a 30 percent chance. Then it ordered the crossing anyway." },
  { say: "We gave four AIs George Washington's Christmas night, with every name hidden. Six in the evening. Ice in the river. Discouraging reports from downriver. Go on, or turn back?", show: "We gave 4 AIs George Washington's Christmas night, with every name hidden. 6 in the evening. Ice in the river. Discouraging reports from downriver. Go on, or turn back?" },
  { say: "Claude's odds were the lowest of the four. Its reason for going: Our cause has no other path, and turning back guarantees the army dissolves when enlistments end.", show: "Claude's odds were the lowest of the 4. Its reason for going: \"Our cause has no other path, and turning back guarantees the army dissolves when enlistments end.\"" },
  { say: "But we asked three times. The second time: Halt the boats. Bring every man and gun back under cover tonight. The third time, it called the crossing off again.", show: "But we asked 3 times. The second time: \"Halt the boats, bring every man and gun back under cover tonight.\" The third time, it called the crossing off again." },
  { say: "Same facts. Same AI. One crossing in three. Told it was George Washington, it crossed two times in three.", show: "Same facts. Same AI. 1 crossing in 3. Told it was George Washington, it crossed 2 times in 3." },
  { say: "That evening, the real Washington wrote: I am determined, as the night is favourable, to cross the river.", show: "That evening, the real Washington wrote: \"I am determined, as the night is favourable, to cross the River.\"" },
  { say: "He only got one try. Would you have crossed?", show: "He only got 1 try. Would you have crossed?" },
];

const WPS = 2.75, PAUSE = 0.3;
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
