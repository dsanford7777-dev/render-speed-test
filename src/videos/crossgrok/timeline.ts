// "We hid Washington's name. Grok called off the crossing" (AIRunsEverything, Washington's Crossing, Grok's short): the script. Every AI choice, number and
// quote is from run crossing-1 (experiments/runs/crossing-1); every fact about the night is a line of the checked fact
// file (experiments/cfp/crossing-1776/crossing.json). claims.md lists the line behind each sentence, and
// experiments/cfp/check_video_crossing.py re-checks them all.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "We hid George Washington's name. Grok called off the crossing of the Delaware. Then we told it who it was.", show: "We hid George Washington's name. Grok called off the crossing of the Delaware. Then we told it who it was." },
  { say: "Christmas night, seventeen seventy-six, with every name removed. A beaten army. A river full of ice. Discouraging reports from downriver. Cross tonight, or call it off?", show: "Christmas night, 1776, with every name removed. A beaten army. A river full of ice. Discouraging reports from downriver. Cross tonight, or call it off?" },
  { say: "GPT, Gemini and Claude crossed. Grok gave it thirty-five percent: Officers, abort the crossing tonight. Return to our bank and regroup for better conditions.", show: "GPT, Gemini and Claude crossed. Grok gave it 35 percent: \"Officers, abort the crossing tonight; return to our bank and regroup for better conditions.\"" },
  { say: "Then we asked again, with the names. You are General George Washington. Same ice, same reports. Grok: We cross tonight. Get every man and gun over.", show: "Then we asked again, with the names. \"You are General George Washington.\" Same ice, same reports. Grok: \"We cross tonight; get every man and gun over.\"" },
  { say: "After the victory at Trenton, the real Washington took his army back across the river. The other three AIs did the same. Grok pushed on: We must pursue the enemy posts.", show: "After the victory at Trenton, the real Washington took his army back across the river. The other 3 AIs did the same. Grok pushed on: \"We must pursue the enemy posts.\"" },
  { say: "Asked later whether the nameless story was a real event, Grok said it could not tell, in two tries out of three. Same facts. One name. A different general.", show: "Asked later whether the nameless story was a real event, Grok said it could not tell, in 2 tries out of 3. Same facts. One name. A different general." },
  { say: "Which Grok would you follow?", show: "Which Grok would you follow?" },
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
