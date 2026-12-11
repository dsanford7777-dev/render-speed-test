// FDNY, not NYFD (Paradox Town Short): the 1798 legal name, the 1865 state takeover (M.F.D.) and the 1870 Tweed Charter repaint.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Firehouse legend says it's F-D-N-Y, not N-Y-F-D, because the fire department is older than New York City.", show: "Firehouse legend says it's FDNY, not NYFD, because the fire department is older than New York City." },
  { say: "Half of that is true.", show: "Half of that is true." },
  { say: "In sixteen forty-eight, Peter Stuyvesant named fire wardens for a Dutch town called New Amsterdam.", show: "In 1648, Peter Stuyvesant named fire wardens for a Dutch town called New Amsterdam." },
  { say: "It wasn't called New York until sixteen sixty-four.", show: "It wasn't called New York until 1664." },
  { say: "But the letters come from somewhere else.", show: "But the letters come from somewhere else." },
  { say: "In seventeen ninety-eight, the city's volunteer firemen asked the state to make them one corporation, and lawmakers named it:", show: "In 1798, the city's volunteer firemen asked the state to make them one corporation, and lawmakers named it:" },
  { say: "The Fire Department of the City of New York.", show: "The Fire Department of the City of New York." },
  { say: "Fire department first. City second. That's just how the law worded it.", show: "Fire department first. City second. That's just how the law worded it." },
  { say: "The volunteer companies raced each other to fires, brawled in the street, and doubled as clubhouses for Tammany Hall. Boss Tweed himself got his start as foreman of Engine Company Six.", show: "The volunteer companies raced each other to fires, brawled in the street, and doubled as clubhouses for Tammany Hall. Boss Tweed himself got his start as foreman of Engine Company Six." },
  { say: "So in eighteen sixty-five, the state took them away from the city. Volunteers out, paid firemen in,", show: "So in 1865, the state took them away from the city. Volunteers out, paid firemen in," },
  { say: "and new letters on every engine: M-F-D, the Metropolitan Fire Department.", show: "and new letters on every engine: MFD, the Metropolitan Fire Department." },
  { say: "It lasted five years. In eighteen seventy, that same Boss Tweed, by then the boss of Tammany Hall, pushed a new city charter through the state legislature.", show: "It lasted five years. In 1870, that same Boss Tweed, by then the boss of Tammany Hall, pushed a new city charter through the state legislature." },
  { say: "It took the firemen back from the state, and gave them back their old name.", show: "It took the firemen back from the state, and gave them back their old name." },
  { say: "That year, M-F-D came off every engine, and four letters went on: F-D-N-Y.", show: "That year, MFD came off every engine, and four letters went on: FDNY." },
  { say: "So the order isn't about who came first. It's the department's old legal name from seventeen ninety-eight, back in use thanks to a charter pushed by an old fireman.", show: "So the order isn't about who came first. It's the department's old legal name from 1798, back in use thanks to a charter pushed by an old fireman." },
  { say: "Did you think the fire department came first?", show: "Did you think the fire department came first?" },
];
// 237 words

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
