// The Day of Two Noons (Paradox Town Short #30): on Nov 18, 1883 the railroads, not the government, reset America's clocks to five time zones; it was not law until 1918.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Noon once struck twice in one day... in cities all across America. And no law made it happen.", show: "Noon once struck twice in one day... in cities all across America. And no law made it happen." },
  { say: "You see, in the eighteen eighties, every town set its clocks by its own sun.", show: "You see, in the 1880s, every town set its clocks by its own sun." },
  { say: "When it was noon in Chicago, it was twelve thirty-one in Pittsburgh.", show: "When it was noon in Chicago, it was 12:31 in Pittsburgh." },
  { say: "The railroads juggled dozens of different times.", show: "The railroads juggled dozens of different times." },
  { say: "Congress had been asked to fix it, more than once. It never did.", show: "Congress had been asked to fix it, more than once. It never did." },
  { say: "So a railroad man named William Allen drew up a plan: five time zones, one hour apart.", show: "So a railroad man named William Allen drew up a plan: 5 time zones, one hour apart." },
  { say: "In October, eighteen eighty-three, the railroad bosses met in a Chicago hotel and voted yes.", show: "In October, 1883, the railroad bosses met in a Chicago hotel and voted yes." },
  { say: "Then, on Sunday, November eighteenth, a telegraph signal went out at noon.", show: "Then, on Sunday, November 18th, a telegraph signal went out at noon." },
  { say: "In New York, the clocks were stopped for three minutes and fifty-eight seconds. In Chicago, nine and a half minutes.", show: "In New York, the clocks were stopped for 3 minutes and 58 seconds. In Chicago, nine and a half minutes." },
  { say: "Local noon had already passed. Then noon came again... on railroad time.", show: "Local noon had already passed. Then noon came again... on railroad time." },
  { say: "One newspaper grumbled that people would now have to marry and die by railroad time.", show: "One newspaper grumbled that people would now have to marry and die by railroad time." },
  { say: "But here's the twist. None of it was law.", show: "But here's the twist. None of it was law." },
  { say: "The attorney general ruled that government clocks couldn't change without Congress.", show: "The attorney general ruled that government clocks couldn't change without Congress." },
  { say: "And Congress didn't make time zones official until nineteen eighteen.", show: "And Congress didn't make time zones official until 1918." },
  { say: "For more than thirty years, America ran on time that a group of train companies simply made up.", show: "For more than 30 years, America ran on time that a group of train companies simply made up." },
  { say: "And you're still living on it today.", show: "And you're still living on it today." },
];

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
