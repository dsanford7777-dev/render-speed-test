// The barcode drawn in the sand: Joe Woodland, Miami Beach, 1949, to the first UPC scan in Troy, Ohio, 1974.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "The first barcode was drawn in beach sand, by a man dragging four fingers toward himself.", show: "The first barcode was drawn in beach sand, by a man dragging four fingers toward himself." },
  { say: "The light it really needed, the laser, didn't exist yet.", show: "The light it really needed, the laser, didn't exist yet." },
  { say: "He had been thinking about the dots and dashes of Morse code.", show: "He had been thinking about the dots and dashes of Morse code." },
  { say: "Then he looked down, and saw that dots could stretch into stripes, some thin, some wide.", show: "Then he looked down, and saw that dots could stretch into stripes, some thin, some wide." },
  { say: "You see, a grocery boss had asked a college in Philadelphia for a faster way through checkout. The dean said no.", show: "You see, a grocery boss had asked a college in Philadelphia for a faster way through checkout. The dean said no." },
  { say: "But a student named Bernard Silver overheard, and told his friend, Joe Woodland.", show: "But a student named Bernard Silver overheard, and told his friend, Joe Woodland." },
  { say: "Woodland got so hooked, he quit graduate school and went to Miami Beach.", show: "Woodland got so hooked, he quit graduate school and went to Miami Beach." },
  { say: "There, with his fingers still in the sand, he swept those lines into a circle.", show: "There, with his fingers still in the sand, he swept those lines into a circle." },
  { say: "He and Silver patented that bull's-eye, readable from any direction.", show: "He and Silver patented that bull's-eye, readable from any direction." },
  { say: "Their test machine was as big as a desk, with a blazing five hundred watt bulb.", show: "Their test machine was as big as a desk, with a blazing 500-watt bulb." },
  { say: "It was too early for stores, so they sold the patent for fifteen thousand dollars, all they ever made.", show: "It was too early for stores, so they sold the patent for $15,000, all they ever made." },
  { say: "But printed circles had a flaw. The ink could smear.", show: "But printed circles had a flaw. The ink could smear." },
  { say: "So an engineer at I B M, where Woodland worked, chose straight lines again.", show: "So an engineer at IBM, where Woodland worked, chose straight lines again." },
  { say: "In nineteen seventy-four, an Ohio cashier scanned the first product with that new code: reportedly, a pack of gum.", show: "In 1974, an Ohio cashier scanned the first product with that new code: reportedly, a pack of gum." },
  { say: "Twenty-five years after four fingers in the sand.", show: "Twenty-five years after four fingers in the sand." },
  { say: "What was the last thing you scanned?", show: "What was the last thing you scanned?" },
];
// Word count (say): 219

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
