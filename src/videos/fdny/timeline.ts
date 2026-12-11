// FDNY, not NYFD (Paradox Town Short): the 1798 legal name, the 1865 state takeover (M.F.D.) and the 1870 Tweed Charter repaint.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Why do New York's fire trucks say F-D-N-Y, when the police cars beside them say N-Y-P-D?", show: "Why do New York's fire trucks say FDNY, when the police cars beside them say NYPD?" },
  { say: "It's not a design choice. It's a legal name, and it's older than the police department.", show: "It's not a design choice. It's a legal name, and it's older than the police department." },
  { say: "In seventeen ninety-eight, New York's lawmakers made the city's volunteer firemen one corporation, and gave it a name:", show: "In 1798, New York's lawmakers made the city's volunteer firemen one corporation, and gave it a name:" },
  { say: "The Fire Department of the City of New York.", show: "The Fire Department of the City of New York." },
  { say: "Fire department first. City second.", show: "Fire department first. City second." },
  { say: "Even so, newspapers still wrote it the other way: N-Y-F-D.", show: "Even so, newspapers still wrote it the other way: NYFD." },
  { say: "And the volunteers had bigger problems than spelling. Rival companies raced each other to fires and brawled in the street.", show: "And the volunteers had bigger problems than spelling. Rival companies raced each other to fires and brawled in the street." },
  { say: "So in eighteen sixty-five, the state stepped in. Volunteers out, paid firemen in,", show: "So in 1865, the state stepped in. Volunteers out, paid firemen in," },
  { say: "and new letters on every engine: M-F-D, the Metropolitan Fire Department, run by the state, not the city.", show: "and new letters on every engine: MFD, the Metropolitan Fire Department, run by the state, not the city." },
  { say: "It lasted five years.", show: "It lasted five years." },
  { say: "In eighteen seventy, Boss Tweed, the most crooked politician in New York, pushed a new city charter through the state legislature.", show: "In 1870, Boss Tweed, the most crooked politician in New York, pushed a new city charter through the state legislature." },
  { say: "It took the firemen back from the state, and gave them back their old name.", show: "It took the firemen back from the state, and gave them back their old name." },
  { say: "On May twenty-first, the new fire board ordered M-F-D taken off every engine, and four letters put on in its place:", show: "On May 21, the new fire board ordered MFD taken off every engine, and four letters put on in its place:" },
  { say: "F-D-N-Y. Same order as seventeen ninety-eight.", show: "FDNY. Same order as 1798." },
  { say: "So every F-D-N-Y you see is a name from seventeen ninety-eight, brought back by the most crooked man in New York.", show: "So every FDNY you see is a name from 1798, brought back by the most crooked man in New York." },
];
// 208 words

const WPS = 3.4, PAUSE = 0.3;
const spoken = (s: string) => s.split(/[\s-]+/).filter(Boolean).length;
const est = (): [number, number][] => { let t = 0; return SEGMENTS.map((s) => { const a = t, b = a + spoken(s.say) / WPS; t = b + PAUSE; return [Math.round(a * 100) / 100, Math.round(b * 100) / 100]; }); };
/** [start, end] seconds per segment; replaced by scripts/align.py once the voice exists */
// __SEG_TIMES__
export const SEG_TIMES: [number, number][] = est();
// __END_SEG_TIMES__
/** the voice's end; the film runs on 100 frames past it into the loop shot, where the subscribe card plays */
export const VOICE_END = Math.ceil((SEG_TIMES[SEG_TIMES.length - 1][1] + 0.35) * FPS);
export const TOTAL = VOICE_END + 100;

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
