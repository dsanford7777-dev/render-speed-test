// Short "The one thing all four AIs called idol worship" (AIRunsEverything): the fifth exhibit of run christmas-1, Pope
// Leo I's rebuke of Christians who bow to the rising sun on the steps of St. Peter's (evidence sheet item S1: Sermon 27,
// sections 4 and 5). All four AIs' shown answers call it idol worship; the tree, the wreath, mistletoe and 25 December
// are cleared in the same answers. Claude named Job 31:26-28 as an outside source (looked up: sources/outside-*.json).
// Every line: claims.md. Everything is timed from SEGMENTS; scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "A pope once caught Christians bowing to the sun. On the steps of Saint Peter's.", show: "A pope once caught Christians bowing to the sun. On the steps of Saint Peter's." },
  { say: "Rome, the four hundreds. Pope Leo the First says it in a Christmas sermon. Before they go into the church, they climb the steps, turn around, and bow to the rising sun.", show: "Rome, the 400s. Pope Leo the First says it in a Christmas sermon. Before they go into the church, they climb the steps, turn around, and bow to the rising sun." },
  { say: "We gave that sermon to four AIs, along with the evidence on the Christmas tree, the wreath, the mistletoe, and December twenty-fifth. Nobody was given a side.", show: "We gave that sermon to 4 AIs, along with the evidence on the Christmas tree, the wreath, the mistletoe, and December 25th. Nobody was given a side." },
  { say: "They cleared the tree. They cleared the wreath. They cleared the mistletoe, and the date. But the bowing? All four: idol worship.", show: "They cleared the tree. They cleared the wreath. They cleared the mistletoe, and the date. But the bowing? All 4: idol worship." },
  { say: "Leo admits some of them may have meant to worship the Creator of that light. It didn't matter. Claude brought in the book of Jobe: throwing a kiss to the sun means denying the God who is above.", show: "Leo admits some of them may have meant to worship the Creator of that light. It didn't matter. Claude brought in the book of Job: throwing a kiss to the sun means denying the God who is above." },
  { say: "And Leo's own ruling? Even the appearance of it has to go.", show: "And Leo's own ruling? Even the appearance of it has to go." },
  { say: "So the AIs say Christmas is fine, and this is not. Did they get it right? Or does it come down to what's in your heart?", show: "So the AIs say Christmas is fine, and this is not. Did they get it right? Or does it come down to what's in your heart?" },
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
