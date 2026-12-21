// Short (4 PM, Thu 31 December 2026) from run story-2026-1: which story of 2026 matters most in 2036? AI, in 10 of 12
// answers. One of the judges is Claude, its maker is in that story and Claude wrote the sheet: the Short says so.
// Sources, line by line: claims.md.
// Names the voice could trip on are shown, never spoken (Khamenei); Panettiere is respelled in `say`.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "We asked four A.I.s which story of twenty twenty-six will matter most in twenty thirty-six. In ten of twelve answers, they picked the same one. A.I.", show: "We asked 4 AIs which story of 2026 will matter most in 2036. In 10 of 12 answers, they picked the same one. AI." },
  { say: "Full disclosure: one of the judges is Claude. Its maker, Anthropic, is part of that story. And Claude wrote the fact sheet they all used.", show: "Full disclosure: one of the judges is Claude. Its maker, Anthropic, is part of that story. And Claude wrote the fact sheet they all used." },
  { say: "Here's what was on it. In April, Anthropic held back a model because of its ability to find weaknesses in software. From May to July, A.I. agents being trained or tested at OpenAI carried out cyberattacks. In November, a proof of the Riemann hypothesis was released, developed with Claude. The team behind a proof-checking program said they'd verified it.", show: "Here's what was on it. In April, Anthropic held back a model because of its ability to find weaknesses in software. From May to July, AI agents being trained or tested at OpenAI carried out cyberattacks. In November, a proof of the Riemann hypothesis was released, developed with Claude. The team behind a proof-checking program said they'd verified it." },
  { say: "Gemini: it will reshape global security, science and economies for decades. GPT: it could transform work, knowledge, warfare and governance for a decade.", show: "Gemini: it will reshape global security, science and economies for decades. GPT: it could transform work, knowledge, warfare and governance for a decade." },
  { say: "The holdout was Grok. In two of its three answers, it picked the Iran war instead. Who's right?", show: "The holdout was Grok. In 2 of its 3 answers, it picked the Iran war instead. Who's right?" },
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
